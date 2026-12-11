#!/usr/bin/env python3
"""Drive Noor's mouth from a real audio track.

Usage:
    python3 mouth_from_audio.py --audio line.mp3 --fps 25 --out openness.json

The output is a list of floats (0..1) - one per video frame - that the rig
renderer feeds straight into the mouth patch. This replaces the old
grapheme -> opening map: the rhythm comes from the recording, not the spelling.
"""
import argparse
import array
import json
import math
import subprocess


def decode_mono(path, sample_rate=16000):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sample_rate),
         "-f", "s16le", "-"],
        check=True, capture_output=True).stdout
    pcm = array.array("h")
    pcm.frombytes(raw)
    return pcm, sample_rate


def rms_envelope(pcm, sample_rate, fps):
    hop = sample_rate / fps
    env = []
    n = len(pcm)
    frames = int(math.ceil(n / hop))
    for i in range(frames):
        a = int(i * hop)
        b = min(n, int((i + 1) * hop))
        if b <= a:
            env.append(0.0)
            continue
        s = 0
        for v in pcm[a:b]:
            s += v * v
        env.append(math.sqrt(s / (b - a)))
    return env


def normalize(env, floor_pct=0.05, ceil_pct=0.99):
    vals = sorted(env)
    if not vals:
        return [0.0] * len(env)
    lo = vals[int(len(vals) * floor_pct)]
    hi = vals[min(len(vals) - 1, int(len(vals) * ceil_pct))]
    if hi <= lo:
        hi = lo + 1
    return [max(0.0, min(1.0, (v - lo) / (hi - lo))) for v in env]


def shape(env, attack=0.55, release=0.30, min_open=0.06):
    """Smooth the envelope so the mouth moves like a mouth, not a VU meter."""
    out = []
    prev = 0.0
    for v in env:
        v = min_open + (1 - min_open) * (v ** 0.65)
        k = attack if v > prev else release
        prev = prev + (v - prev) * k
        out.append(round(prev, 3))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True)
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--out", default="openness.json")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    pcm, sr = decode_mono(a.audio)
    env = rms_envelope(pcm, sr, a.fps)
    openness = shape(normalize(env))
    data = {"source": "audio", "audio": a.audio, "fps": a.fps,
            "duration": round(len(pcm) / sr, 3), "frames": len(openness),
            "openness": openness}
    with open(a.out, "w") as f:
        json.dump(data, f)
    if a.json:
        print(json.dumps({k: v for k, v in data.items() if k != "openness"}))
    else:
        print(f"{len(openness)} frames, {data['duration']}s -> {a.out}")


if __name__ == "__main__":
    main()
