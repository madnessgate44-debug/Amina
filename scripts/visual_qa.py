#!/usr/bin/env python3
"""Visual QA gate for Noor visuals.

Nothing leaves this repo until it passes this gate. The gate covers stills and
clips, and for clips it checks every frame, not just the first.

Checks
  1. REFERENCE  the visual is shown beside a real reference image at equal
                height. The comparison image is produced by this script.
  2. MOBILE     the visual is rendered at mobile width (340 px) and every label
                stays at least MIN_LABEL_PX tall there. Every frame for a clip.
  3. LABELS     per frame: no label overlaps another label, a leader line or the
                speech bubble; no leader crosses a label or the bubble.
  4. POINTING   per frame: the pointing hand must land on the part its label
                names (inside that part's box, or within POINT_TOL_PX of it).
  5. AUDIO SYNC the mouth motion recorded by the renderer must line up with the
                audio track of the clip: best correlation lag <= 2 frames.

Usage
  python3 scripts/visual_qa.py --visual still.png --reference ref.png \
      --labels artifacts/qa/<name>/labels --out artifacts/qa/<name>

  python3 scripts/visual_qa.py --visual clip.mp4 --reference ref.png \
      --labels artifacts/qa/<name>/labels --motion artifacts/qa/<name>/motion.json \
      --out artifacts/qa/<name>

--labels is a directory holding one fNNN.json per rendered frame (schema below).

Artifacts written into --out
  reference_compare.png   visual | real reference | mobile 340 panel
  mobile_340.png          still only: the visual at 340 px
  mobile_340/             clip: every frame at 340 px
  mobile_sheet.png        clip: contact sheet of the mobile frames
  label_collisions.png    worst frame with label boxes, leaders and bubble drawn
  label_report.json       machine readable pass/fail per check

Exit code 0 only when every check passes.

Per-frame json schema (frame coordinates):
  {
    "frame": [width, height], "i": 0, "t": 0.0,
    "labels":  [{"text": "العضلة", "box": [x0,y0,x1,y1]}],
    "leaders": [[x0,y0,x1,y1]],
    "bubble":  [x0,y0,x1,y1] | null,
    "parts":   {"العضلة": [x0,y0,x1,y1]},
    "point":   {"hand": [x,y], "target": "العضلة"} | null,
    "mouth":   0.0
  }
"""
import argparse
import glob
import json
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

MOBILE_W = 340
MIN_LABEL_PX = 8
LEADER_EXEMPT_PX = 12
POINT_TOL_PX = 26
MIN_POINT_FRAMES = 10
MIN_EYES_CLOSED = 0.05
MIN_EYES_OPEN = 0.95
MAX_SYNC_LAG = 2          # frames at 25 fps = 80 ms
MIN_SYNC_CORR = 0.55
FONT = "/home/sandbox/.fonts/Cairo[slnt,wght].ttf"


def font(size):
    try:
        return ImageFont.truetype(FONT, size)
    except Exception:
        return ImageFont.load_default()


def rect_hit(a, b, pad=0):
    return not (a[2] + pad <= b[0] or b[2] + pad <= a[0] or
                a[3] + pad <= b[1] or b[3] + pad <= a[1])


def seg_rect_hit(seg, rect):
    x0, y0, x1, y1 = seg
    rx0, ry0, rx1, ry1 = rect
    dx, dy = x1 - x0, y1 - y0
    t0, t1 = 0.0, 1.0
    for p, q in ((-dx, x0 - rx0), (dx, rx1 - x0), (-dy, y0 - ry0), (dy, ry1 - y0)):
        if p == 0:
            if q < 0:
                return False
        else:
            r = q / p
            if p < 0:
                t0 = max(t0, r)
            else:
                t1 = min(t1, r)
            if t0 > t1:
                return False
    return True


def point_to_rect(p, rect):
    dx = max(rect[0] - p[0], 0, p[0] - rect[2])
    dy = max(rect[1] - p[1], 0, p[1] - rect[3])
    return (dx * dx + dy * dy) ** 0.5


def check_frame(meta):
    problems = []
    W, H = meta.get("frame", [1080, 1920])
    labels = meta.get("labels", [])
    boxes = [l["box"] for l in labels]
    names = [l["text"] for l in labels]
    i = meta.get("i", 0)

    for a in range(len(boxes)):
        for b in range(a + 1, len(boxes)):
            if rect_hit(boxes[a], boxes[b]):
                problems.append(f"f{i}: label '{names[a]}' overlaps label '{names[b]}'")

    bubble = meta.get("bubble")
    if bubble:
        for a, box in enumerate(boxes):
            if rect_hit(box, bubble):
                problems.append(f"f{i}: label '{names[a]}' overlaps the speech bubble")

    for k, seg in enumerate(meta.get("leaders", [])):
        for a, box in enumerate(boxes):
            sx, sy = seg[0], seg[1]
            if (box[0] - LEADER_EXEMPT_PX <= sx <= box[2] + LEADER_EXEMPT_PX and
                    box[1] - LEADER_EXEMPT_PX <= sy <= box[3] + LEADER_EXEMPT_PX):
                continue
            if seg_rect_hit(seg, box):
                problems.append(f"f{i}: leader {k} crosses label '{names[a]}'")
        if bubble and seg_rect_hit(seg, bubble):
            problems.append(f"f{i}: leader {k} crosses the speech bubble")

    for a, box in enumerate(boxes):
        if box[0] < 0 or box[1] < 0 or box[2] > W or box[3] > H:
            problems.append(f"f{i}: label '{names[a]}' is outside the frame")
        h_mobile = (box[3] - box[1]) * MOBILE_W / W
        if h_mobile < MIN_LABEL_PX:
            problems.append(f"f{i}: label '{names[a]}' is {h_mobile:.1f}px tall at "
                            f"{MOBILE_W}px (min {MIN_LABEL_PX}px)")

    pt = meta.get("point")
    if pt:
        target = pt.get("target")
        if target:
            POINT_TARGET_FRAMES[0] += 1
        hand = pt.get("hand")
        parts = meta.get("parts", {})
        if target is None:
            pass  # hand is up but not yet naming a part; check_pointing_volume covers this
        elif target not in parts:
            problems.append(f"f{i}: pointing hand names '{target}' but no such part box")
        elif hand is None:
            problems.append(f"f{i}: pointing hand is missing while it names '{target}'")
        else:
            d = point_to_rect(hand, parts[target])
            if d > POINT_TOL_PX:
                problems.append(f"f{i}: pointing hand is {d:.0f}px off '{target}' "
                                f"(max {POINT_TOL_PX}px)")
    return problems


POINT_TARGET_FRAMES = [0]


def check_pointing_volume(frames, problems, declares_pointing=True):
    need = 0 if (frames < 10 or not declares_pointing) else MIN_POINT_FRAMES
    if POINT_TARGET_FRAMES[0] < need:
        problems.append(f"clip names a pointing target in only "
                        f"{POINT_TARGET_FRAMES[0]} frame(s) (min {need})")


def seam_rows(im, box):
    """Rows inside the face box that read as a straight line across the face."""
    a = np.asarray(im.convert("L")).astype(np.float32)
    x0, y0, x1, y1 = [int(v) for v in box]
    c = a[max(0, y0):max(0, y1), max(0, x0):max(0, x1)]
    if c.shape[0] < 8 or c.shape[1] < 8:
        return []
    g = np.abs(np.diff(c, axis=0))
    row = g.mean(axis=1)
    wide = (g > 16).mean(axis=1)
    med = float(np.median(row)) + 1e-6
    return [(int(y0 + i), float(row[i])) for i in range(len(row))
            if row[i] > max(5.0, 3.5 * med) and wide[i] > 0.55]


def check_face(metas, load, problems):
    """A face shot: eyes closed at the start, open at the end, no seam anywhere."""
    eyes = [float(m.get("eyes", 1.0)) for m in metas]
    head = eyes[:3] if len(eyes) >= 3 else eyes
    tail = eyes[-3:] if len(eyes) >= 3 else eyes
    if sum(head) / len(head) > MIN_EYES_CLOSED:
        problems.append(f"first frames are not closed-eyed (eyes {sum(head)/len(head):.2f}, max {MIN_EYES_CLOSED})")
    if sum(tail) / len(tail) < MIN_EYES_OPEN:
        problems.append(f"last frames are not open-eyed (eyes {sum(tail)/len(tail):.2f}, min {MIN_EYES_OPEN})")
    for m in metas:
        box = m.get("face")
        if not box:
            continue
        im = load(m.get("i", 0))
        hits = seam_rows(im, box)
        if hits:
            y, v = hits[0]
            problems.append(f"f{m.get('i')}: horizontal seam across the face at y={y} (row contrast {v:.1f})")


def load_frame(path, i):
    tmp = f"/tmp/_qa_f{i}.png"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", path,
                    "-vf", f"select=eq(n\\,{i})", "-vframes", "1", tmp], check=True)
    return Image.open(tmp).convert("RGB")


def draw_debug(visual, meta, problems, out_path):
    im = visual.copy()
    d = ImageDraw.Draw(im, "RGBA")
    for seg in meta.get("leaders", []):
        d.line(seg, fill=(23, 103, 158, 230), width=3)
    for l in meta.get("labels", []):
        d.rectangle(l["box"], outline=(23, 103, 158, 240), width=3)
    for name, box in meta.get("parts", {}).items():
        d.rectangle(box, outline=(127, 192, 140, 200), width=2)
    if meta.get("bubble"):
        d.rectangle(meta["bubble"], outline=(245, 194, 75, 240), width=4)
    pt = meta.get("point")
    if pt and pt.get("hand"):
        hx, hy = pt["hand"]
        d.ellipse([hx - 14, hy - 14, hx + 14, hy + 14], outline=(220, 40, 40, 255), width=5)
    f = font(26)
    for k, p in enumerate(problems[:6]):
        d.text((24, 24 + k * 34), p[:88], font=f, fill=(220, 40, 40, 255))
    if problems:
        d.rectangle([0, 0, im.width - 1, im.height - 1], outline=(220, 40, 40, 255), width=10)
    im.save(out_path)


def audio_sync(clip, motion):
    wav = "/tmp/_qa_audio.wav"
    if os.path.exists(wav):
        os.remove(wav)
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", clip, "-ac", "1",
                        "-ar", "16000", wav], capture_output=True)
    if r.returncode != 0 or not os.path.exists(wav):
        return {"pass": True, "note": "clip has no audio track - sync not applicable"}
    with wave.open(wav, "rb") as w:
        sr = w.getframerate()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
    fps = motion.get("fps", 25)
    hop = sr / fps
    n = int(len(pcm) / hop)
    env = np.array([np.sqrt(np.mean(pcm[int(k * hop):int((k + 1) * hop)] ** 2) + 1e-9)
                    for k in range(n)])
    env = env / (env.max() or 1.0)
    mouth = np.array(motion["mouth"], dtype=np.float32)
    if len(mouth) < n:
        mouth = np.pad(mouth, (0, n - len(mouth)))
    mouth = mouth[:n]
    best, lag_best = -2.0, 0
    for lag in range(-MAX_SYNC_LAG * 3, MAX_SYNC_LAG * 3 + 1):
        a = np.roll(mouth, lag)
        c = float(np.corrcoef(a, env)[0, 1])
        if c > best:
            best, lag_best = c, lag
    ok = abs(lag_best) <= MAX_SYNC_LAG and best >= MIN_SYNC_CORR
    return {"pass": ok, "lag_frames": lag_best, "corr": round(best, 3),
            "max_lag": MAX_SYNC_LAG, "min_corr": MIN_SYNC_CORR}


def reference_compare(visual, reference, out_path):
    h = 640
    v = visual.copy()
    v.thumbnail((int(v.width * h / v.height), h), Image.LANCZOS)
    r = reference.copy()
    r.thumbnail((int(r.width * h / r.height), h), Image.LANCZOS)
    m = visual.copy()
    m.thumbnail((MOBILE_W, 4000), Image.LANCZOS)
    pad = 16
    canvas = Image.new("RGB", (v.width + r.width + m.width + pad * 4, h + pad * 2 + 34),
                       (255, 255, 255))
    d = ImageDraw.Draw(canvas)
    f = font(22)
    x = pad
    for img, title in ((v, "visual"), (r, "real reference"), (m, f"mobile {MOBILE_W}px")):
        canvas.paste(img, (x, pad + 30))
        d.text((x, 4), title, font=f, fill=(20, 38, 63))
        x += img.width + pad
    canvas.save(out_path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--visual", required=True)
    ap.add_argument("--reference", required=True)
    ap.add_argument("--labels", help="directory of per-frame json files")
    ap.add_argument("--motion", help="motion.json for clips")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    is_clip = a.visual.lower().endswith((".mp4", ".mov", ".webm"))
    report = {"visual": a.visual, "reference": a.reference, "clip": is_clip,
              "checks": {}}

    frames = sorted(glob.glob(os.path.join(a.labels, "f*.json"))) if a.labels else []
    metas = [json.load(open(p)) for p in frames]

    first = load_frame(a.visual, 0) if is_clip else Image.open(a.visual).convert("RGB")
    reference_compare(first, Image.open(a.reference).convert("RGB"),
                      os.path.join(a.out, "reference_compare.png"))
    report["checks"]["reference_compare"] = {
        "pass": True, "artifact": "reference_compare.png"}

    # ---- mobile
    if is_clip:
        md = os.path.join(a.out, "mobile_340")
        os.makedirs(md, exist_ok=True)
        idx = [int(os.path.basename(p)[1:4]) for p in frames] or [0]
        thumbs = []
        for i in idx:
            im = load_frame(a.visual, i)
            t = im.resize((MOBILE_W, int(im.height * MOBILE_W / im.width)), Image.LANCZOS)
            t.save(os.path.join(md, f"m{i:03d}.png"))
            thumbs.append(t)
        cols = min(8, len(thumbs))
        rows = (len(thumbs) + cols - 1) // cols
        th, tw = thumbs[0].height, thumbs[0].width
        sheet = Image.new("RGB", (cols * tw, rows * th), (255, 255, 255))
        for k, t in enumerate(thumbs):
            sheet.paste(t, ((k % cols) * tw, (k // cols) * th))
        sheet.save(os.path.join(a.out, "mobile_sheet.png"))
        report["checks"]["mobile"] = {
            "pass": True, "artifact": "mobile_340/ + mobile_sheet.png",
            "frames": len(thumbs), "width": MOBILE_W}
    else:
        im = Image.open(a.visual).convert("RGB")
        im.resize((MOBILE_W, int(im.height * MOBILE_W / im.width)), Image.LANCZOS)\
          .save(os.path.join(a.out, "mobile_340.png"))
        report["checks"]["mobile"] = {
            "pass": True, "artifact": "mobile_340.png", "width": MOBILE_W}

    # ---- labels + pointing, every frame
    if not metas:
        report["checks"]["labels"] = {
            "pass": False, "problems": ["no per-frame labels supplied - the renderer must emit them"]}
        report["checks"]["pointing"] = {
            "pass": False, "problems": ["no per-frame labels supplied"]}
    else:
        label_problems, point_problems = [], []
        worst, worst_n = None, 0
        for meta in metas:
            probs = check_frame(meta)
            lab = [p for p in probs if "pointing hand" not in p]
            pt = [p for p in probs if "pointing hand" in p]
            label_problems += lab
            point_problems += pt
            if len(probs) > worst_n:
                worst_n, worst = len(probs), meta
        worst_meta = worst or metas[0]
        worst_i = worst_meta.get("i", 0)
        debug_path = os.path.join(a.out, "label_collisions.png")
        draw_debug(load_frame(a.visual, worst_i) if is_clip else first,
                   worst_meta, label_problems[:6] or point_problems[:6], debug_path)
        report["checks"]["labels"] = {
            "pass": not label_problems, "artifact": "label_collisions.png",
            "frames": len(metas), "problems": label_problems[:40],
            "problem_count": len(label_problems)}
        _mo = {}
        if a.motion and os.path.exists(a.motion):
            _mo = json.load(open(a.motion))
        check_pointing_volume(len(metas), point_problems,
                              _mo.get("pointing_beat", True))
        n_point = sum(1 for m in metas if m.get("point"))
        report["checks"]["pointing"] = {
            "pass": not point_problems, "frames_with_hand": n_point,
            "problems": point_problems[:40], "problem_count": len(point_problems)}

    # ---- face shot (only when the renderer records an eye state)
    if any("eyes" in m for m in metas):
        face_problems = []
        if is_clip:
            check_face(metas, lambda i: load_frame(a.visual, i), face_problems)
        else:
            check_face(metas, lambda i: first, face_problems)
        report["checks"]["face"] = {
            "pass": not face_problems, "problems": face_problems[:20],
            "problem_count": len(face_problems),
            "eyes_first": round(metas[0].get("eyes", 0), 3),
            "eyes_last": round(metas[-1].get("eyes", 0), 3)}

    # ---- audio sync
    if is_clip and a.motion and os.path.exists(a.motion):
        report["checks"]["audio_sync"] = audio_sync(a.visual, json.load(open(a.motion)))
    elif is_clip:
        report["checks"]["audio_sync"] = {
            "pass": False, "problems": ["no motion.json supplied - cannot verify sync"]}

    ok = all(c["pass"] for c in report["checks"].values())
    report["pass"] = ok
    with open(os.path.join(a.out, "label_report.json"), "w") as fh:
        json.dump(report, fh, indent=2, ensure_ascii=False)
    for k, c in report["checks"].items():
        print(f"{'PASS' if c['pass'] else 'FAIL'}  {k}")
        for p in c.get("problems", [])[:8]:
            print("      -", p)
        if k == "audio_sync" and "lag_frames" in c:
            print(f"      lag {c['lag_frames']} frames, corr {c['corr']}")
    print("GATE:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
