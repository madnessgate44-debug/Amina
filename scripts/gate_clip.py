#!/usr/bin/env python3
"""Encode a clip only after the visual QA gate passes on it.

The gate is not a step after the clip exists: this wrapper encodes to a temp
file, runs scripts/visual_qa.py on it, and only publishes the final mp4 when the
gate exits 0. On failure it deletes the temp file, prints GATE: FAIL loudly and
exits 1, so no ungated clip can reach the owner.

Usage
  python3 scripts/gate_clip.py \
      --frames /downloads/noor-rig/build/frames \
      --labels /downloads/noor-rig/build/labels \
      --motion /downloads/noor-rig/build/motion.json \
      --audio /downloads/speech.wav --delay-ms 1240 \
      --reference artifacts/qa/references/ref_biceps.png \
      --out artifacts/qa/lesson-clip \
      --mp4 /downloads/noor-lesson-clip-v2.mp4
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))


def fail(msg):
    bar = "!" * 64
    print(f"\n{bar}\nGATE: FAIL - {msg}\n{bar}\n", file=sys.stderr)
    sys.exit(1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", required=True, help="directory of fNNN.png")
    ap.add_argument("--labels", required=True, help="directory of fNNN.json")
    ap.add_argument("--motion", required=True, help="motion.json for the clip")
    ap.add_argument("--audio", required=True, help="wav/mp3 track for the clip")
    ap.add_argument("--delay-ms", type=int, default=0, help="audio start offset")
    ap.add_argument("--reference", required=True, help="real reference image")
    ap.add_argument("--out", required=True, help="gate artifact directory")
    ap.add_argument("--mp4", required=True, help="final clip path")
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--crf", type=int, default=19)
    a = ap.parse_args()

    n = len([f for f in os.listdir(a.frames) if f.endswith(".png")])
    if n == 0:
        fail(f"no frames in {a.frames}")
    os.makedirs(a.out, exist_ok=True)

    tmpdir = tempfile.mkdtemp(prefix="gateclip-")
    tmp_mp4 = os.path.join(tmpdir, "candidate.mp4")
    delay = f"adelay={a.delay_ms}|{a.delay_ms},apad" if a.delay_ms else "apad"
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-framerate", str(a.fps), "-i", os.path.join(a.frames, "f%03d.png"),
           "-i", a.audio,
           "-filter_complex", f"[1:a]{delay}[a]",
           "-map", "0:v", "-map", "[a]",
           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", str(a.crf),
           "-c:a", "aac", "-b:a", "128k", "-shortest", tmp_mp4]
    if subprocess.run(cmd).returncode != 0:
        fail("ffmpeg could not encode the candidate clip")

    gate = [sys.executable, os.path.join(HERE, "visual_qa.py"),
            "--visual", tmp_mp4, "--reference", a.reference,
            "--labels", a.labels, "--motion", a.motion, "--out", a.out]
    rc = subprocess.run(gate).returncode
    if rc != 0:
        shutil.rmtree(tmpdir, ignore_errors=True)
        fail(f"gate rejected the clip ({n} frames) - see {a.out}/label_report.json")

    os.makedirs(os.path.dirname(os.path.abspath(a.mp4)) or ".", exist_ok=True)
    shutil.copyfile(tmp_mp4, a.mp4)
    shutil.rmtree(tmpdir, ignore_errors=True)
    print(f"GATE: PASS - {n} frames, published {a.mp4}")


if __name__ == "__main__":
    main()
