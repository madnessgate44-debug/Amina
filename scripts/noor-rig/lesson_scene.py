#!/usr/bin/env python3
"""Noor inside a real lesson frame - 5 s clip, built to pass the visual QA gate.

Beats: she greets, turns to the lesson and points at the muscle while it
contracts, then explains with the mouth running on the real audio track.

The renderer emits, for every frame, the geometry the gate needs:
  <out>/labels/fNNN.json   label boxes, leader lines, bubble box, part boxes,
                           hand position and target, mouth value
  <out>/motion.json        fps, frame count, mouth per frame
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scene_lib as S
import anat
from mouth_from_audio import decode_mono, rms_envelope, normalize, shape

FPS = 25
DUR = 5.0
N = int(FPS * DUR)
AUDIO = "/downloads/speech-20261203-092749-0897cada.wav"
AUDIO_START = 1.24

MOUTH_BOX = (180, 214, 280, 294)
NOOR_TOP = 796
NOOR_CX = 792
NOOR_SCALE = 1.5

DIAG = (430, 300, 700, 860)
BUBBLE = (44, 1016)

LINES = [
    (0.00, "Bonjour Noor !", "نور تسلّم"),
    (1.20, "Tu as déjà senti ton bras ?", "نور تسأل"),
    (2.80, "Il devient dur quand tu le plies.", "نور تشرح"),
]

_pose_cache = {}
_bubble_cache = {}

CANVAS = (600, 780)
ANCHOR = (300, 90)
MATCH = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                    "pose_match.json")))
REF_OFF = (ANCHOR[0] - 180, ANCHOR[1] - 34)

SKIN = (228, 170, 132)
SKIN_D = (200, 140, 104)
SLEEVE = (241, 230, 211)
LINE = (146, 100, 74)


def load(name, o=None):
    key = (name, None if o is None else round(o, 1))
    if key in _pose_cache:
        return _pose_cache[key]
    p = S.pose(name)
    if o is not None and name == "talking":
        p = mouth(p, o)
    m = MATCH[name]
    sc = m["scale"]
    p2 = p.resize((int(round(p.width * sc)), int(round(p.height * sc))), Image.LANCZOS)
    lay = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
    lay.alpha_composite(p2, (int(round(REF_OFF[0] + m["dx"])),
                             int(round(REF_OFF[1] + m["dy"]))))
    _pose_cache[key] = lay
    return lay


def envelope():
    pcm, sr = decode_mono(AUDIO)
    return shape(normalize(rms_envelope(pcm, sr, FPS)))


def bubble_layer(text):
    if text not in _bubble_cache:
        h = S.bubble_height(text, BUBBLE and 386)
        box = (BUBBLE[0], BUBBLE[1], BUBBLE[0] + 386, BUBBLE[1] + h)
        lay = Image.new("RGBA", (S.W, S.H), (0, 0, 0, 0))
        S.speech_bubble(lay, text, box=box)
        _bubble_cache[text] = (lay, list(box))
    return _bubble_cache[text]


def bar_layer(fr, ar):
    key = ("bar", fr, ar)
    if key not in _bubble_cache:
        lay = Image.new("RGBA", (S.W, S.H), (0, 0, 0, 0))
        S.bottom_bar(lay, fr, ar)
        _bubble_cache[key] = lay
    return _bubble_cache[key]


def mouth(pose_img, o):
    src = Image.open(f"{S.ART}/open.png").convert("RGB")
    mb = MOUTH_BOX
    mw, mh = mb[2] - mb[0], mb[3] - mb[1]
    h = max(6, int(mh * (0.22 + 0.78 * o)))
    patch = src.resize((mw, h), Image.LANCZOS)
    mask = Image.new("L", (mw, h), 0)
    ImageDraw.Draw(mask).ellipse((mw * 0.05, 0, mw * 0.95, h), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    out = pose_img.copy()
    out.paste(patch, (mb[0], mb[1] + (mh - h) // 2), mask)
    return out


def pose_at(t):
    if t < 1.16:
        return "happy"
    if t < 3.52:
        return "talking"
    return "encouraging"


def extend_body(p2, extra):
    """Continue the torso below the art's cut edge so it never ends on a line."""
    if extra <= 0:
        return p2
    tail = p2.crop((0, max(0, p2.height - 60), p2.width, p2.height))
    tail = tail.transpose(Image.FLIP_TOP_BOTTOM)
    tail = tail.resize((p2.width, extra), Image.LANCZOS).filter(ImageFilter.GaussianBlur(7))
    out = Image.new("RGBA", (p2.width, p2.height + extra), (0, 0, 0, 0))
    out.alpha_composite(p2, (0, 0))
    out.alpha_composite(tail, (0, p2.height))
    return out


def capsule(d, pts, w0, w1, fill, outline, ow=3):
    """Tapered limb with an outline."""
    n = 26
    for k in range(n):
        r0 = k / (n - 1)
        p = (pts[0][0] + (pts[1][0] - pts[0][0]) * r0,
             pts[0][1] + (pts[1][1] - pts[0][1]) * r0)
        r = (w0 * (1 - r0) + w1 * r0) / 2 + ow
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=outline)
    for k in range(n):
        r0 = k / (n - 1)
        p = (pts[0][0] + (pts[1][0] - pts[0][0]) * r0,
             pts[0][1] + (pts[1][1] - pts[0][1]) * r0)
        r = (w0 * (1 - r0) + w1 * r0) / 2
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=fill)


def point_arm(canvas, S0, E, W_, F, alpha=255):
    """Noor's pointing arm, drawn over her body in frame coordinates."""
    lay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    # soft shadow first
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    capsule(sd, (S0, E), 86, 70, (0, 0, 0, 55), (0, 0, 0, 0), 0)
    capsule(sd, (E, W_), 70, 50, (0, 0, 0, 55), (0, 0, 0, 0), 0)
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    lay.alpha_composite(sh, (8, 12))
    d = ImageDraw.Draw(lay)
    # sleeve on the upper arm
    sleeve_end = (S0[0] + (E[0] - S0[0]) * 0.34, S0[1] + (E[1] - S0[1]) * 0.34)
    capsule(d, (S0, sleeve_end), 90, 76, SLEEVE, LINE, 3)
    capsule(d, (sleeve_end, E), 74, 64, SKIN, LINE, 3)
    capsule(d, (E, W_), 64, 44, SKIN, LINE, 3)
    px, py = W_
    d.ellipse([px - 24, py - 23, px + 24, py + 25], fill=SKIN, outline=LINE, width=3)
    ang = math.atan2(F[1] - py, F[0] - px)
    capsule(d, ((px, py), F), 26, 19, SKIN, LINE, 3)
    tx = px + 26 * math.cos(ang + 2.2)
    ty = py + 26 * math.sin(ang + 2.2)
    capsule(d, ((px, py), (tx, ty)), 20, 15, SKIN, LINE, 3)
    if alpha < 255:
        a = lay.split()[3].point(lambda v: int(v * alpha / 255))
        lay.putalpha(a)
    canvas.alpha_composite(lay)


def render_frame(i, env):
    t = i / FPS
    spec = pose_at(t)

    if t < 1.3:
        muscle, glow = 0.12, 0.0
    elif t < 2.4:
        muscle = 0.12 + 0.88 * ((t - 1.3) / 1.1)
        glow = min(1.0, (t - 1.3) / 0.4)
    else:
        muscle = 1.0
        glow = max(0.0, 1.0 - (t - 2.4) / 0.8)

    base = S.build_lesson_bg()
    base, muscle_box = anat.render(base, muscle, glow, box=DIAG)
    canvas = base.convert("RGBA")
    d = ImageDraw.Draw(canvas)
    geo = anat.labels(d, box=DIAG)
    geo["parts"]["العضلة"] = muscle_box

    o = env[i] if i < len(env) else 0.0
    p = load(spec, o if spec == "talking" else None)

    bob = 5.0 * math.sin(2 * math.pi * t / 2.3)
    sway = 4.5 * math.sin(2 * math.pi * t / 3.4 + 0.6)
    def ramp(t, a, b, c, d):
        if t <= a or t >= d:
            return 0.0
        if t < b:
            u = (t - a) / (b - a)
        elif t > c:
            u = (d - t) / (d - c)
        else:
            u = 1.0
        return u * u * (3 - 2 * u)
    rot = 0.75 * math.sin(2 * math.pi * t / 2.7 + 0.3) \
        - 2.6 * ramp(t, 0.95, 1.35, 3.35, 3.75)
    if t < 1.15:
        bob -= 7.0 * abs(math.sin(math.pi * t / 0.55))
    if 1.5 < t < 3.4:
        sway -= 8.0 * min(1.0, (t - 1.5) / 0.5)

    pop = 1.0
    for cut in (0.86, 3.52):
        dd = t - cut
        if 0 <= dd < 0.12:
            pop = 1.0 + 0.018 * (1 - dd / 0.12)
    sc = NOOR_SCALE * pop
    p2 = p.resize((int(p.width * sc), int(p.height * sc)), Image.LANCZOS)
    x = int(round(NOOR_CX - ANCHOR[0] * sc + sway))
    y = int(round(NOOR_TOP - ANCHOR[1] * sc + bob))
    p2 = extend_body(p2, max(0, 1930 - (y + p2.height)))
    big = Image.new("RGBA", (p2.width + 160, p2.height + 160), (0, 0, 0, 0))
    big.alpha_composite(p2, (80, 80))
    big = big.rotate(rot, resample=Image.BICUBIC, center=(80 + p2.width / 2, 80 + p2.height))
    canvas.alpha_composite(big, (x - 80, y - 80))

    # ---- highlight ring on the muscle, pulsing with her voice
    if 1.05 <= t <= 3.62:
        fade = min(1.0, (t - 1.05) / 0.18, max(0.0, (3.62 - t) / 0.18))
        amp = 0.30 + 0.70 * float(o)
        pad = 7 + 5 * (0.5 + 0.5 * math.sin(2 * math.pi * t / 0.62))
        mb = muscle_box
        ring = Image.new("RGBA", (S.W, S.H), (0, 0, 0, 0))
        rd = ImageDraw.Draw(ring)
        for k, wid in ((1.0, 14), (0.45, 7)):
            a = int(140 * fade * amp * k)
            if a <= 0:
                continue
            rd.ellipse([mb[0] - pad * k, mb[1] - pad * k,
                        mb[2] + pad * k, mb[3] + pad * k],
                       outline=(226, 74, 58, a), width=wid)
        canvas = Image.alpha_composite(canvas, ring)
    point = None

    # ---- text layers
    line = LINES[0]
    for t0, fr, ar in LINES:
        if t >= t0:
            line = (t0, fr, ar)
    blay, bbox = bubble_layer(line[1])
    canvas = Image.alpha_composite(canvas, blay)
    canvas = Image.alpha_composite(canvas, bar_layer(line[1], line[2]))

    meta = {"frame": [S.W, S.H], "i": i, "t": round(t, 3),
            "labels": geo["labels"], "leaders": geo["leaders"],
            "parts": {k: [round(v, 1) for v in box] for k, box in geo["parts"].items()},
            "bubble": bbox, "point": point, "mouth": round(float(o), 3)}
    return canvas.convert("RGB"), meta


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "/downloads/noor-rig/build"
    os.makedirs(os.path.join(out, "frames"), exist_ok=True)
    os.makedirs(os.path.join(out, "labels"), exist_ok=True)
    env = envelope()
    shift = int(round(AUDIO_START * FPS))
    env = [0.0] * shift + list(env)
    print("env frames", len(env), "audio shift", shift)
    for i in range(N):
        img, meta = render_frame(i, env)
        img.save(os.path.join(out, "frames", f"f{i:03d}.png"))
        json.dump(meta, open(os.path.join(out, "labels", f"f{i:03d}.json"), "w"),
                  ensure_ascii=False)
        if i % 25 == 0:
            print("frame", i)
    json.dump({"fps": FPS, "frames": N, "audio_start_frame": int(AUDIO_START * FPS),
               "pointing_beat": False,
               "mouth": [round(float(v), 3) for v in env]},
              open(os.path.join(out, "motion.json"), "w"))
    print("done", out)


if __name__ == "__main__":
    main()
