#!/usr/bin/env python3
"""Turn a word timing map into a per-frame mouth openness track.

Usage:
    python3 mouth_from_timing.py --timing line.json --fps 25 --out openness.json

line.json:
{
  "text": "Tu as déjà senti ton bras devenir dur quand tu le plies ?",
  "duration": 8.0,
  "words": [
    {"w": "Tu",    "start": 0.30, "end": 0.58},
    {"w": "as",    "start": 0.62, "end": 0.84},
    ...
  ]
}

Each word is split into syllables (by vowel groups) and each syllable gets one
open/close cycle, so the mouth moves at speech rhythm instead of per letter.
Same output shape as mouth_from_audio.py, so the renderer is identical.
"""
import argparse
import json
import re

VOWELS = "aàâeéèêëiîïoôuùûüy"


def syllables(word):
    w = re.sub(r"[^0-9A-Za-zÀ-ÿ']", "", word.lower())
    if not w:
        return 1
    groups = re.findall("[" + VOWELS + "]+", w)
    n = len(groups)
    if n == 0:
        return 1
    # French final silent -e usually does not open the mouth
    if n > 1 and w.endswith("e") and not w.endswith(("le", "re", "ne", "me", "te", "de")):
        n -= 1
    return max(1, n)


def track(timing, fps):
    dur = float(timing["duration"])
    frames = int(round(dur * fps))
    openness = [0.06] * frames

    for word in timing["words"]:
        s, e = float(word["start"]), float(word["end"])
        n = syllables(word["w"])
        span = max(1e-3, e - s)
        for i in range(frames):
            t = i / fps
            if t < s or t > e:
                continue
            phase = ((t - s) / span) * n          # which syllable we are in
            frac = phase - int(phase)             # 0..1 inside the syllable
            # one open/close cycle per syllable, peaks around 0.45 of the cycle
            amp = 0.55 + 0.45 * min(1.0, len(word["w"]) / 6.0)
            openness[i] = max(openness[i], 0.10 + amp * (0.5 - 0.5 * abs(2 * frac - 1)) ** 0.6)
    return openness


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing", required=True)
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--out", default="openness.json")
    a = ap.parse_args()
    timing = json.load(open(a.timing))
    op = track(timing, a.fps)
    data = {"source": "timing", "text": timing.get("text", ""), "fps": a.fps,
            "duration": timing["duration"], "frames": len(op),
            "openness": [round(v, 3) for v in op]}
    json.dump(data, open(a.out, "w"))
    print(f"{len(op)} frames from word timing -> {a.out}")


if __name__ == "__main__":
    main()
