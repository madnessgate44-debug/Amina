#!/usr/bin/env python3
"""One command that turns a sheet pair plus per-beat narration into the four files the app loads.

The chain, in order, with a loud stop at the first thing that is wrong:

  sheet pair (page + plate)  --tracer-->  strokes.json
  per-beat audio             --join-->    narration.wav + narration.json
  strokes + narration        --assign-->  assignment.json (which group is drawn in which beat)
  all of it                  --emit-->    page.webp, plate.webp, narration.m4a, strokes.json

Every step is a separate script in this folder, so each one can be run and checked on its own:

  python3 build_page_chain.py --page p.png --plate pl.png --beats-dir beats/ --out out/
  python3 build_page_chain.py --page p.webp --plate pl.webp --strokes strokes.json \
      --narration narration.json --out out/

The tracer is not in this repo yet; pass --tracer-cmd when it is, for example
  --tracer-cmd "python3 scripts/crayon-trace/trace_page.py --page {page} --plate {plate} --out {strokes}"
and the placeholders are filled with the real paths. Without strokes and without a tracer command,
the chain stops and says so rather than drawing anything itself.
"""
import argparse
import json
import shutil
import subprocess
import sys
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent


def stop(msg):
    print(f"STOP {msg}")
    sys.exit(1)


def run(cmd, what):
    print(f"  {what}", flush=True)
    r = subprocess.run(cmd, shell=isinstance(cmd, str))
    if r.returncode != 0:
        stop(f"{what} failed with exit {r.returncode}")


def check_strokes(path):
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    for k in ("page", "audio", "strokes"):
        if k not in d:
            stop(f"{path} has no '{k}' key; it is not the contract-shape stroke file")
    if not d["strokes"]:
        stop(f"{path} has no strokes")
    for k in ("image", "plate", "width", "height"):
        if k not in d["page"]:
            stop(f"{path}: page is missing '{k}'")
    if "file" not in d["audio"]:
        stop(f"{path}: audio is missing 'file'")
    return d


def emit_assets(page, plate, narration_wav, strokes, out):
    ff = lambda args: subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=False)
    out.mkdir(parents=True, exist_ok=True)

    def image(src, stem):
        src = Path(src)
        dst = out / f"{stem}.webp"
        if src.suffix.lower() == ".webp":
            shutil.copyfile(src, dst)
        else:
            r = ff(["-i", str(src), "-c:v", "libwebp", "-quality", "92", "-compression_level", "6", str(dst)])
            if r.returncode != 0:
                stop(f"could not encode {src} to WebP")
        return dst

    page_out = image(page, "page")
    plate_out = image(plate, "plate")

    audio_out = out / "narration.m4a"
    r = ff(["-i", str(narration_wav), "-c:a", "aac", "-b:a", "64k", "-ac", "1", str(audio_out)])
    if r.returncode != 0:
        stop(f"could not encode {narration_wav} to m4a")

    strokes["page"] = {**strokes["page"], "image": page_out.name, "plate": plate_out.name}
    strokes["audio"] = {**strokes["audio"], "file": audio_out.name}
    strokes_out = out / "strokes.json"
    strokes_out.write_text(json.dumps(strokes, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    return [page_out, plate_out, audio_out, strokes_out]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--page")
    ap.add_argument("--plate")
    ap.add_argument("--strokes")
    ap.add_argument("--tracer-cmd")
    ap.add_argument("--beats-dir", help="folder of per-beat wav files")
    ap.add_argument("--beats-json")
    ap.add_argument("--narration", help="an existing narration.json from join_narration.py")
    ap.add_argument("--draw-order", help="the sheet's own draw order, comma separated")
    ap.add_argument("--out", required=True)
    ap.add_argument("--lead-ms", type=int, default=1500)
    ap.add_argument("--gap-ms", type=int, default=450)
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    work = out / "_work"
    work.mkdir(exist_ok=True)

    if not args.strokes:
        if not args.tracer_cmd:
            stop("no strokes and no --tracer-cmd: the sheet has not been traced, and this chain does not trace it itself")
        if not (args.page and args.plate):
            stop("tracing needs both --page and --plate")
        strokes_path = work / "strokes.json"
        cmd = args.tracer_cmd.format(page=args.page, plate=args.plate, strokes=strokes_path)
        run(cmd, "trace the sheet")
        args.strokes = str(strokes_path)

    strokes = check_strokes(args.strokes)

    if args.narration:
        narration_path = Path(args.narration)
        nar = json.loads(narration_path.read_text(encoding="utf-8"))
        src_audio = narration_path.parent / nar["audio"]["file"]
        if not src_audio.exists():
            stop(f"{narration_path} points at {src_audio}, which is not there")
        if src_audio.suffix.lower() == ".wav":
            narration_wav = src_audio
        else:
            narration_wav = work / "narration.wav"
            r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src_audio), "-ar", "24000",
                                "-ac", "1", "-c:a", "pcm_s16le", str(narration_wav)])
            if r.returncode != 0:
                stop(f"could not decode {src_audio} to wav")
    else:
        if not (args.beats_dir or args.beats_json):
            stop("give --narration, or --beats-dir / --beats-json so the narration can be joined")
        cmd = [sys.executable, str(HERE / "join_narration.py"), "--out", str(work),
               "--lead-ms", str(args.lead_ms), "--gap-ms", str(args.gap_ms)]
        if args.beats_json:
            cmd += ["--beats-json", args.beats_json, "--audio-dir", args.beats_dir or "."]
        else:
            cmd += ["--audio-dir", args.beats_dir]
        run(cmd, "join the narration")
        narration_path = work / "narration.json"
        narration_wav = work / "narration.wav"

    assign_cmd = [sys.executable, str(HERE / "assign_groups.py"), "--from-strokes", args.strokes,
                  "--narration", str(narration_path), "--out", str(out / "assignment.json")]
    if args.draw_order:
        assign_cmd += ["--draw-order", args.draw_order]
    run(assign_cmd, "assign groups to beats")

    files = emit_assets(args.page or "", args.plate or "", narration_wav, strokes, out)

    print("\nwhat the app loads:")
    total = 0
    for f in files:
        n = f.stat().st_size
        total += n
        print(f"  {f.name:<18} {n:>9} bytes")
    gz = len(zlib.compress(files[-1].read_bytes(), 6))
    transfer = total - files[-1].stat().st_size + gz
    print(f"  {'total':<18} {total:>9} bytes on disk, about {transfer/1024:.0f} KB transferred "
          f"(strokes gzip to {gz/1024:.0f} KB)")


if __name__ == "__main__":
    main()
