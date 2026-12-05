#!/usr/bin/env python3
"""Stage 6a of the Noor lesson pipeline: lay the rendered scene audio on the timeline the player played.

The video file and the scene WAVs do not share a zero point, so this stage uses the timestamps the
recorder measured in the page: for every scene whose audio actually started, it places that scene's
WAV at (start - first start). A scene that never played audio leaves silence, an ask that waited for
a tap keeps its gap, and the voice stays on the picture.

Writes <out>/audio-track.wav (24 kHz mono PCM) and <out>/audio-timeline.json.
"""
import argparse
import json
import os
import sys
import wave
from pathlib import Path

TAIL_MS = 500


def read_wav(path):
    with wave.open(str(path)) as w:
        if w.getframerate() != 24000 or w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{path}: expected 24 kHz mono 16-bit PCM, got "
                             f"{w.getframerate()} Hz / {w.getnchannels()} ch / {w.getsampwidth()*8} bit")
        return w.readframes(w.getnframes()), w.getnframes()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--audio-dir", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    timeline = json.loads(Path(args.timeline).read_text(encoding="utf-8"))
    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    audio_dir = Path(args.audio_dir)

    by_file = {}
    for scene in manifest["scenes"]:
        if scene.get("audio"):
            by_file[os.path.basename(scene["audio"])] = scene

    events = []
    for ev in timeline.get("audio", []):
        name = os.path.basename(ev.get("src", "").split("?")[0])
        scene = by_file.get(name)
        if not scene:
            print(f"  (audio {name} does not belong to a scene, ignored)")
            continue
        events.append({"scene": scene["id"], "file": name, "start": float(ev["start"])})
    if not events:
        raise SystemExit("NO AUDIO: the recorder measured no playing scene audio, nothing to lay down")

    events.sort(key=lambda e: e["start"])
    t0 = events[0]["start"]
    placed = []
    chunks = []
    total_ms = 0.0
    for ev in events:
        path = audio_dir / ev["file"]
        if not path.is_file():
            raise SystemExit(f"missing rendered audio {path}")
        frames, count = read_wav(path)
        offset_ms = ev["start"] - t0
        ms = count / 24.0
        placed.append({"scene": ev["scene"], "file": ev["file"], "offset_ms": round(offset_ms), "duration_ms": round(ms)})
        chunks.append((offset_ms, frames))
        total_ms = max(total_ms, offset_ms + ms)
        print(f"  {ev['scene']:<5} {ev['file']:<14} at {offset_ms/1000:7.3f}s  {ms/1000:6.2f}s")

    total_ms += TAIL_MS
    buf = bytearray(int(round(total_ms * 24.0)) * 2)  # 24 frames per ms, 2 bytes per frame
    for offset_ms, frames in chunks:
        at = int(round(offset_ms * 24.0)) * 2
        end = at + len(frames)
        if end > len(buf):
            buf.extend(b"\x00" * (end - len(buf)))
        buf[at:end] = frames

    with wave.open(args.out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(24000)
        w.writeframes(bytes(buf))

    Path(args.out).with_name("audio-timeline.json").write_text(
        json.dumps({"placed": placed, "total_ms": round(total_ms)}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  audio track: {total_ms/1000:.2f}s, {len(placed)} scenes -> {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
