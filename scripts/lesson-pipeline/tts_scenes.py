#!/usr/bin/env python3
"""Stage 2 of the Noor lesson pipeline: turn every spoken line into a WAV.

Free by design: no API key, no card, no paid service. Lines are spoken by the
public Microsoft Edge neural voices through `edge-tts` (pip install edge-tts).
Every lesson in the corpus is taught in Egyptian Arabic, so the default voice is
ar-EG-SalmaNeural.

The manifest is the plan; the audio is the truth. Each scene's duration_ms is set
to the length that was actually rendered, and that scene's board steps and
overlays are retimed with it. A line that comes out longer than the draft planned
therefore does not leave the board finishing early, and a line that comes out
shorter cannot push a step past the end of its scene (validator rule R01).

Writes:
  <out>/audio/<scene>.wav     24 kHz mono PCM, one file per scene
  <out>/manifest.build.json   the manifest with measured durations
  <out>/tts.json              what was rendered, per scene

Usage:
  python3 scripts/lesson-pipeline/tts_scenes.py <manifest.json> --out <dir>
      [--voice ar-EG-SalmaNeural] [--rate +0%] [--concurrency 3]
"""
import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path

VOICES = {"ar": "ar-EG-SalmaNeural", "fr": "fr-FR-DeniseNeural", "en": "en-GB-SoniaNeural"}
SAMPLE_RATE = 24000
SILENT_DB = -45.0
ATTEMPTS = 3


def pick_voice(language, override):
    if override:
        return override
    lang = (language or "ar").lower()
    for prefix, voice in VOICES.items():
        if lang.startswith(prefix):
            return voice
    return VOICES["ar"]


def wav_ms(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate() * 1000.0


def max_volume_db(path):
    """Peak level of the rendered file, so a service that returns silence fails here."""
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    m = re.search(r"max_volume:\s*(-?\d+(?:\.\d+)?) dB", out)
    return float(m.group(1)) if m else None


def to_wav(src_mp3, dst_wav):
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src_mp3),
         "-ar", str(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le", str(dst_wav)],
        check=True,
    )


async def render_one(scene, audio_dir, voice, rate, sem, results):
    import edge_tts

    name = os.path.basename(scene["audio"])
    stem = Path(name).stem
    mp3 = audio_dir / f"{stem}.mp3"
    wav = audio_dir / f"{stem}.wav"
    text = (scene.get("line") or "").strip()
    if not text:
        results[scene["id"]] = {"ok": False, "error": "scene has no line to speak"}
        return

    async with sem:
        last = None
        for attempt in range(1, ATTEMPTS + 1):
            try:
                await edge_tts.Communicate(text, voice, rate=rate).save(str(mp3))
                to_wav(mp3, wav)
                peak = max_volume_db(wav)
                if peak is None or peak < SILENT_DB:
                    raise RuntimeError(f"rendered audio is silent (max_volume {peak} dB)")
                ms = wav_ms(wav)
                if ms < 300:
                    raise RuntimeError(f"rendered audio is {ms:.0f} ms")
                mp3.unlink(missing_ok=True)
                results[scene["id"]] = {"ok": True, "file": name, "duration_ms": round(ms), "peak_db": peak}
                return
            except Exception as exc:  # noqa: BLE001 - the reason is reported, not swallowed
                last = exc
                await asyncio.sleep(1.5 * attempt)
        results[scene["id"]] = {"ok": False, "error": f"{type(last).__name__}: {last}"}


def retime(scene, old_ms, new_ms):
    """Keep every timed mark in a scene in the same relative place when its length changes."""
    if old_ms <= 0 or new_ms <= 0:
        return
    ratio = new_ms / old_ms

    def move(t):
        return max(0, min(new_ms - 1, int(round(t * ratio))))

    for step in (scene.get("board") or {}).get("steps", []):
        if "t_ms" in step:
            step["t_ms"] = move(step["t_ms"])
    for overlay in scene.get("overlays") or []:
        if "t_ms" in overlay:
            overlay["t_ms"] = move(overlay["t_ms"])


async def main_async(args):
    manifest_path = Path(args.manifest)
    out = Path(args.out)
    audio_dir = out / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if args.rate is None:
        args.rate = ((manifest.get("voice") or {}).get("rate") or "+0%")
    voice = pick_voice(manifest.get("language"), args.voice)
    scenes = [s for s in manifest.get("scenes", []) if s.get("audio")]

    print(f"== TTS  {manifest.get('lesson_id')}  {len(scenes)} scenes  voice {voice}  rate {args.rate}")
    sem = asyncio.Semaphore(max(1, args.concurrency))
    results = {}
    await asyncio.gather(*(render_one(s, audio_dir, voice, args.rate, sem, results) for s in scenes))

    failed = {sid: r for sid, r in results.items() if not r.get("ok")}
    if failed:
        print(f"TTS FAILED on {len(failed)} scene(s):", file=sys.stderr)
        for sid, r in failed.items():
            print(f"  {sid}: {r.get('error')}", file=sys.stderr)
        return 1

    old_total = 0
    new_total = 0
    for scene in scenes:
        r = results[scene["id"]]
        old_ms = int(scene.get("duration_ms") or 0)
        new_ms = int(r["duration_ms"])
        retime(scene, old_ms, new_ms)
        scene["duration_ms"] = new_ms
        scene["audio"] = os.path.basename(scene["audio"])
        old_total += old_ms
        new_total += new_ms
        delta = new_ms - old_ms
        print(f"  {scene['id']:<5} {scene['audio']:<14} {new_ms/1000:6.2f}s  ({delta:+6d} ms)  peak {r['peak_db']:.1f} dB")

    instructions = (manifest.get("voice") or {}).get("instructions")
    manifest["voice"] = {"engine": "edge-tts", "voice": voice, "instructions": instructions or ""}
    manifest["audio_status"] = "rendered"

    (out / "manifest.build.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "tts.json").write_text(json.dumps({
        "voice": voice, "rate": args.rate, "scenes": results,
        "declared_total_ms": old_total, "rendered_total_ms": new_total,
    }, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"  declared {old_total/1000:.2f}s -> rendered {new_total/1000:.2f}s")
    print(f"  wrote {out/'manifest.build.json'} and {len(scenes)} wav files in {audio_dir}")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("manifest")
    ap.add_argument("--out", required=True)
    ap.add_argument("--voice")
    ap.add_argument("--rate", default=None)
    ap.add_argument("--concurrency", type=int, default=3)
    args = ap.parse_args()
    raise SystemExit(asyncio.run(main_async(args)))


if __name__ == "__main__":
    main()
