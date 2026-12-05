#!/usr/bin/env python3
"""Stage 7 of the Noor lesson pipeline: measure the finished video instead of trusting the renderer.

Every number below is read back from the encoded file, not from the recorder's own report:

  - container, codec, width, height, frame rate, frame count, duration, size (ffprobe)
  - audio present, its codec/rate/channels, and its level (volumedetect: not silent)
  - still frames (freezedetect: a lesson is never allowed to freeze)
  - one frame pulled from every explanation method the manifest uses, with the share of that frame
    taken by its single most common colour, so a board that failed to paint shows up here

Exit code 0 only if every check passes. Writes <out>/qa.json, <out>/qa.md and the frames under
<out>/frames/.
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

WIDTH, HEIGHT, FPS = 720, 1280, 25
MIN_DURATION_S = 5.0
SILENT_DB = -45.0
FLAT_SHARE = 0.55
SYNC_TOLERANCE_MS = 1500
# freezedetect at its default -60 dB finds a hold whenever less than 0.1% of the picture changes
# for a second. A lesson is not allowed to hold the picture at all: a hold is a frame that stopped
# moving, and the whole point of the pipeline is that it does not ship one.
FREEZE_MAX_S = 1.0


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def ffprobe_json(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)])
    if r.returncode != 0:
        raise SystemExit(f"ffprobe failed on {path}: {r.stderr.strip()}")
    return json.loads(r.stdout)


def parse_rate(text):
    if not text or text == "0/0":
        return 0.0
    num, _, den = text.partition("/")
    try:
        return float(num) / float(den or 1)
    except (ValueError, ZeroDivisionError):
        return 0.0


def audio_levels(path):
    r = run(["ffmpeg", "-hide_banner", "-i", str(path), "-map", "0:a:0", "-af", "volumedetect", "-f", "null", "-"])
    text = r.stderr
    mean = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?) dB", text)
    peak = re.search(r"max_volume:\s*(-?\d+(?:\.\d+)?) dB", text)
    return (float(mean.group(1)) if mean else None, float(peak.group(1)) if peak else None)


def freeze_events(path):
    """(start, duration) of every stretch freezedetect calls still, at its default -60 dB."""
    text = run(["ffmpeg", "-hide_banner", "-i", str(path), "-map", "0:v:0",
                "-vf", "freezedetect=n=-60dB:d=1.0", "-f", "null", "-"]).stderr
    starts = [float(m) for m in re.findall(r"freeze_start:\s*(\d+(?:\.\d+)?)", text)]
    durations = [float(m) for m in re.findall(r"freeze_duration:\s*(\d+(?:\.\d+)?)", text)]
    return list(zip(starts, durations))


def flat_share(path, t):
    """Share of the frame taken by its single most common quantised colour (same measure as
    scripts/check-empty-frames.mjs). A painted board is low; a blank or washed frame is high."""
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(t), "-i", str(path), "-frames:v", "1",
         "-vf", "scale=160:-1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    )
    raw = r.stdout
    if not raw:
        return None
    counts = {}
    for i in range(0, len(raw) - 2, 3):
        key = ((raw[i] >> 4) << 8) | ((raw[i + 1] >> 4) << 4) | (raw[i + 2] >> 4)
        counts[key] = counts.get(key, 0) + 1
    total = len(raw) / 3
    return max(counts.values()) / total


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--audio-timeline", required=True)
    ap.add_argument("--timeline", default=None)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    out = Path(args.out)
    frames_dir = out / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    placed = json.loads(Path(args.audio_timeline).read_text(encoding="utf-8"))
    info = ffprobe_json(args.video)

    video = next((s for s in info["streams"] if s.get("codec_type") == "video"), None)
    audio = next((s for s in info["streams"] if s.get("codec_type") == "audio"), None)
    if not video:
        raise SystemExit("QA FAIL: the file has no video stream")

    width, height = int(video["width"]), int(video["height"])
    fps = parse_rate(video.get("avg_frame_rate") or video.get("r_frame_rate"))
    frames = int(video.get("nb_frames") or 0)
    duration = float(info["format"].get("duration") or 0)
    size = int(info["format"].get("size") or 0)

    checks = []

    def check(name, ok, detail):
        checks.append({"check": name, "ok": bool(ok), "detail": detail})
        print(f"  {'PASS' if ok else 'FAIL'}  {name}: {detail}")

    print(f"== QA  {args.video}")
    check("video codec is h264", video.get("codec_name") == "h264", video.get("codec_name"))
    check(f"width x height is {WIDTH}x{HEIGHT}", (width, height) == (WIDTH, HEIGHT), f"{width}x{height}")
    check(f"frame rate is {FPS}", abs(fps - FPS) < 0.01, f"{fps:.3f} fps")
    check("duration is at least 5 s", duration >= MIN_DURATION_S, f"{duration:.2f} s")
    expected = duration * FPS
    check("frame count matches the duration", frames >= expected - 3, f"{frames} frames, expected about {expected:.0f}")
    check("video has an audio stream", audio is not None,
          f"{audio.get('codec_name')} {audio.get('sample_rate')} Hz {audio.get('channels')} ch" if audio else "none")

    mean_db = peak_db = None
    if audio:
        mean_db, peak_db = audio_levels(args.video)
        check("audio is not silent", peak_db is not None and peak_db > SILENT_DB,
              f"mean {mean_db} dB, peak {peak_db} dB (silent below {SILENT_DB} dB)")

    # A board step with no element id is dropped by the renderer silently: the board stays blank and
    # every numeric check above still passes. Count the steps that cannot paint, and the labels the
    # page actually painted for each board scene.
    paint = {}
    if args.timeline:
        paint = json.loads(Path(args.timeline).read_text(encoding="utf-8")).get("board_paint", {})
    dropped, board_rows = [], []
    for scene in manifest["scenes"]:
        if scene.get("cam") != "board_cam":
            continue
        steps = (scene.get("board") or {}).get("steps", [])
        lost = [s.get("op") for s in steps
                if not s.get("element") and s.get("op") not in ("title", "move", "rule", "blocks")]
        if lost:
            dropped.append(f"{scene['id']}: {len(lost)} step(s) without an element id ({', '.join(lost[:6])})")
        board_rows.append({"scene": scene["id"], "steps": len(steps),
                           "element_steps": sum(1 for s in steps if s.get("element")),
                           "painted_labels": (paint.get(scene["id"]) or {}).get("labels")})
    check("every board step names the element it draws", not dropped,
          "all board steps carry an element id" if not dropped else "; ".join(dropped))
    if paint:
        played = set(paint)
        blank = [r["scene"] for r in board_rows
                 if r["scene"] in played and r["element_steps"] and not (r["painted_labels"] or 0)]
        check("every board scene painted at least one label", not blank,
              f"{len(board_rows)} board scenes, painted labels " +
              ", ".join(f"{r['scene']}={r['painted_labels']}" for r in board_rows))

    freezes = freeze_events(args.video)
    longest = max((d for _, d in freezes), default=0.0)
    check(f"no held picture of {FREEZE_MAX_S:.0f} s or longer", longest < FREEZE_MAX_S,
          f"{len(freezes)} hold(s), longest {longest:.2f} s" if freezes else "none")

    audio_total = placed.get("total_ms", 0) / 1000.0
    check("video and audio track end together",
          abs(duration - audio_total) * 1000 <= SYNC_TOLERANCE_MS,
          f"video {duration:.2f} s vs audio {audio_total:.2f} s")

    # One frame from every explanation method the lesson actually uses.
    starts = {p["scene"]: p for p in placed["placed"]}
    by_method = {}
    for scene in manifest["scenes"]:
        method = scene.get("display_method")
        if not method or method == "noor_only" or scene["id"] not in starts:
            continue
        by_method.setdefault(method, scene["id"])

    frame_rows = []
    for method, scene_id in sorted(by_method.items()):
        start = starts[scene_id]["offset_ms"] / 1000.0
        dur = starts[scene_id]["duration_ms"] / 1000.0
        t = start + max(0.5, dur * 0.7)
        if t >= duration:
            t = max(0.0, duration - 0.3)
        name = f"{method}-{scene_id}.png"
        r = run(["ffmpeg", "-y", "-v", "error", "-ss", str(t), "-i", args.video, "-frames:v", "1", str(frames_dir / name)])
        share = flat_share(args.video, t) if r.returncode == 0 else None
        frame_rows.append({"method": method, "scene": scene_id, "at_s": round(t, 2), "frame": str(frames_dir / name), "flat_share": round(share, 3) if share is not None else None})
        check(f"frame for method {method}", share is not None and share <= FLAT_SHARE,
              f"{name} at {t:.2f}s, flat share {share:.2f}" if share is not None else "could not be pulled")

    declared = sorted({s.get("display_method") for s in manifest["scenes"] if s.get("display_method") and s.get("display_method") != "noor_only"})
    check("every explanation method has a frame", set(declared) <= set(by_method), f"{len(by_method)}/{len(declared)} methods")

    result = {
        "video": args.video,
        "lesson_id": manifest.get("lesson_id"),
        "width": width, "height": height, "fps": round(fps, 3), "frames": frames,
        "duration_s": round(duration, 3), "bytes": size,
        "video_codec": video.get("codec_name"),
        "audio": {"codec": audio.get("codec_name"), "sample_rate": int(audio.get("sample_rate") or 0),
                  "channels": int(audio.get("channels") or 0),
                  "mean_db": mean_db, "peak_db": peak_db} if audio else None,
        "freeze_events": [{"at_s": round(s, 2), "held_s": round(d, 2)} for s, d in freezes],
        "freeze_longest_s": round(longest, 2),
        "audio_total_s": round(audio_total, 3),
        "scenes_placed": len(placed["placed"]),
        "method_frames": frame_rows,
        "board_paint": board_rows,
        "board_steps_without_element": dropped,
        "checks": checks,
        "passed": all(c["ok"] for c in checks),
    }
    (out / "qa.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")

    md = [f"## QA — {result['lesson_id']}", "",
          f"- file: `{os.path.basename(args.video)}` ({size/1024/1024:.2f} MB)",
          f"- {width}x{height}, {fps:.0f} fps, {frames} frames, {duration:.2f} s, {video.get('codec_name')}",
          f"- audio: {result['audio']['codec'] if audio else 'none'}, {result['audio']['sample_rate'] if audio else 0} Hz, "
          f"mean {mean_db} dB, peak {peak_db} dB",
          f"- freeze events (freezedetect -60 dB, 1 s): {len(freezes)}, longest {longest:.2f} s",
          f"- scenes on the audio track: {len(placed['placed'])}",
          "", "| check | result | detail |", "|---|---|---|"]
    for c in checks:
        md.append(f"| {c['check']} | {'PASS' if c['ok'] else 'FAIL'} | {c['detail']} |")
    md.append("")
    md.append("| explanation method | scene | frame at | flat share |")
    md.append("|---|---|---|---|")
    for row in frame_rows:
        md.append(f"| {row['method']} | {row['scene']} | {row['at_s']}s | {row['flat_share']} |")
    md.append("")
    md.append("| board scene | steps | steps with element | labels painted |")
    md.append("|---|---|---|---|")
    for row in board_rows:
        md.append(f"| {row['scene']} | {row['steps']} | {row['element_steps']} | {row['painted_labels']} |")
    (out / "qa.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"  {sum(c['ok'] for c in checks)}/{len(checks)} checks passed")
    if not result["passed"]:
        print("QA FAILED", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
