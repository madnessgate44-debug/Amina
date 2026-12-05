#!/usr/bin/env python3
"""Fill in the beat timings of a cycle plan from the measured narration WAVs.

Usage: cycle_timeline.py <audio_dir> <plan.json> [gap]

Reads <audio_dir>/<beat id>.wav for every beat in the plan, writes t / end / dur on each beat and the
total on the plan, and drops a timeline.json beside the plan for the capture driver. The plan is the
only source of page structure: this script never invents a page.
"""
import json, subprocess, sys, os

audio, plan_path = sys.argv[1], sys.argv[2]
gap = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
plan = json.load(open(plan_path, encoding="utf-8"))

def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", path], capture_output=True, text=True).stdout.strip()
    return float(out)

t = 0.0
for b in plan["beats"]:
    wav = os.path.join(audio, f'{b["id"]}.wav')
    if not os.path.exists(wav):
        raise SystemExit(f"missing {wav}")
    d = dur(wav)
    b["t"] = round(t, 3)
    b["end"] = round(t + d, 3)
    b["dur"] = round(d, 3)
    t = b["end"] + gap
total = round(t - gap + plan.get("end_card_s", 2.0), 3)
plan["total"] = total
json.dump(plan, open(plan_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

fps = plan.get("fps", 25)
frames = int(round(total * fps))
timeline = {"fps": fps, "blocks": [{"scene": 0, "frames": frames, "ms": int(total * 1000)}], "cardFrames": 0}
json.dump(timeline, open(os.path.join(os.path.dirname(plan_path) or ".", "timeline.json"), "w"))
print(f'{len(plan["beats"])} beats, total {total:.2f}s, {frames} frames at {fps}fps')
for b in plan["beats"]:
    print(f'  {b["id"]:5s} {b["t"]:6.2f} -> {b["end"]:6.2f}  ({b["dur"]:.2f}s)  {b.get("type", "")}')
