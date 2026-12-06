#!/usr/bin/env python3
"""Join per-beat narration into the one track a lesson page ships.

The page contract has a single narration file per lesson and a stroke clock in milliseconds from
the start of that file. This stage makes the file and the clock: it converts every beat to
24 kHz mono, trims the silence the TTS baked in at each end, lays the beats out with a fixed lead
and a fixed gap, and writes the absolute window each beat occupies.

Trimming matters: the engine pads every line with about 0.2 s at the head and 0.9 s at the tail.
Left alone, a 450 ms gap becomes 1.5 s of dead air between two sentences.

Outputs, in --out:
  narration.wav   24 kHz mono 16-bit PCM, one file for the whole lesson
  narration.json  {audio, lead_ms, gap_ms, windows:{beat_id:[t0_ms,t1_ms]}, order, beats:[{id,raw_s,speech_s,trimmed_s}]}

Beats come either from --beats-json ({"beats":[{"id":"b1","audio":"b1.wav"}, ...]}) or from
--audio-dir, in natural sort order of the wav files found there.
"""
import argparse
import array
import json
import math
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

RATE = 24000
WIN_MS = 20
SILENCE_DB = -45.0


def natural(name):
    return [int(p) if p.isdigit() else p for p in re.split(r"(\d+)", name)]


def to_pcm(src, dst):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ar", str(RATE), "-ac", "1",
         "-c:a", "pcm_s16le", str(dst)],
        check=True,
    )


def read_pcm(path):
    with wave.open(str(path)) as w:
        if w.getframerate() != RATE or w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{path}: expected {RATE} Hz mono 16-bit, got "
                             f"{w.getframerate()} Hz / {w.getnchannels()} ch / {w.getsampwidth()*8} bit")
        return w.readframes(w.getnframes()), w.getnframes()


def speech_bounds(frames, nframes):
    """First and last 20 ms window above the silence floor, in frames."""
    samples = array.array("h")
    samples.frombytes(frames)
    win = int(RATE * WIN_MS / 1000)
    floor = 32768.0 * (10 ** (SILENCE_DB / 20.0))
    first = last = None
    for start in range(0, len(samples) - win + 1, win):
        block = samples[start:start + win]
        rms = math.sqrt(sum(s * s for s in block) / win)
        if rms > floor:
            if first is None:
                first = start
            last = start + win
    if first is None:
        return 0, nframes
    return first, min(last, nframes)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--beats-json")
    ap.add_argument("--audio-dir")
    ap.add_argument("--out", required=True)
    ap.add_argument("--lead-ms", type=int, default=1500, help="silence before the first beat")
    ap.add_argument("--gap-ms", type=int, default=450, help="silence between the trimmed beats")
    ap.add_argument("--tail-ms", type=int, default=600, help="silence after the last beat")
    ap.add_argument("--head-pad-ms", type=int, default=100, help="kept before speech in each beat")
    ap.add_argument("--tail-pad-ms", type=int, default=200, help="kept after speech in each beat")
    ap.add_argument("--no-trim", action="store_true", help="keep each beat's own lead and tail silence")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    if args.beats_json:
        spec = json.loads(Path(args.beats_json).read_text(encoding="utf-8"))
        beats = spec["beats"] if isinstance(spec, dict) else spec
        items = [(b["id"], Path(args.audio_dir or ".") / b["audio"]) for b in beats]
    elif args.audio_dir:
        d = Path(args.audio_dir)
        files = sorted([p for p in d.iterdir() if p.suffix.lower() == ".wav"], key=lambda p: natural(p.name))
        if not files:
            raise SystemExit(f"{d}: no wav files")
        items = [(p.stem, p) for p in files]
    else:
        raise SystemExit("give --beats-json or --audio-dir")

    for _, p in items:
        if not p.exists():
            raise SystemExit(f"missing beat audio: {p}")

    lead = int(RATE * args.lead_ms / 1000)
    gap = int(RATE * args.gap_ms / 1000)
    tail = int(RATE * args.tail_ms / 1000)
    head_pad = int(RATE * args.head_pad_ms / 1000)
    tail_pad = int(RATE * args.tail_pad_ms / 1000)

    chunks = [b"\x00\x00" * lead]
    windows, order, report = {}, [], []
    cursor = lead
    with tempfile.TemporaryDirectory() as td:
        for i, (beat_id, src) in enumerate(items):
            tmp = Path(td) / f"{i:03d}.wav"
            to_pcm(src, tmp)
            frames, n = read_pcm(tmp)
            if args.no_trim:
                lo, hi = 0, n
            else:
                s0, s1 = speech_bounds(frames, n)
                lo = max(0, s0 - head_pad)
                hi = min(n, s1 + tail_pad)
            kept = frames[lo * 2:hi * 2]
            kept_n = hi - lo
            t0 = int(cursor * 1000 / RATE)
            t1 = int((cursor + kept_n) * 1000 / RATE)
            windows[beat_id] = [t0, t1]
            order.append(beat_id)
            report.append({"id": beat_id, "raw_s": round(n / RATE, 3),
                           "speech_s": round((s1 - s0) / RATE, 3) if not args.no_trim else round(n / RATE, 3),
                           "kept_s": round(kept_n / RATE, 3)})
            chunks.append(kept)
            cursor += kept_n
            if i != len(items) - 1:
                chunks.append(b"\x00\x00" * gap)
                cursor += gap
    chunks.append(b"\x00\x00" * tail)
    cursor += tail

    track = out / "narration.wav"
    with wave.open(str(track), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(chunks))

    total_ms = int(cursor * 1000 / RATE)
    meta = {
        "audio": {"file": "narration.wav", "codec": "pcm_s16le 24k mono",
                  "duration_s": round(total_ms / 1000, 2), "total_ms": total_ms},
        "lead_ms": args.lead_ms, "gap_ms": args.gap_ms, "tail_ms": args.tail_ms,
        "head_pad_ms": args.head_pad_ms, "tail_pad_ms": args.tail_pad_ms, "trimmed": not args.no_trim,
        "windows": windows, "order": order, "beats": report,
    }
    (out / "narration.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{track}: {total_ms/1000:.2f}s, {len(items)} beats, lead {args.lead_ms} ms, gap {args.gap_ms} ms, "
          f"trim {'off' if args.no_trim else 'on'}")
    for b in report:
        t0, t1 = windows[b["id"]]
        print(f"  {b['id']}: raw {b['raw_s']:.2f}s speech {b['speech_s']:.2f}s kept {b['kept_s']:.2f}s "
              f"-> {t0} to {t1} ms")


if __name__ == "__main__":
    main()
