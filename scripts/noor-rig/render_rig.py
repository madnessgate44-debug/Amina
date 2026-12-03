#!/usr/bin/env python3
"""Render the Noor head rig from an openness track.

Usage:
    python3 render_rig.py --openness openness.json --out noor.mp4 \
        [--audio line.mp3] [--width 720]

openness.json comes from mouth_from_audio.py (real recording) or
mouth_from_timing.py (word timing map). Everything else is the same: head tilt,
blinks and the mouth patch are all driven per frame here.
"""
import argparse
import json
import math
import subprocess

from PIL import Image, ImageDraw, ImageFilter

ART = "/downloads/noor-art"
MOUTH_BOX = (180, 214, 280, 294)     # where the open patch sits in talking.png
EYE_BOXES = {"l": (139, 168, 196, 214), "r": (236, 156, 293, 202)}
TILT_DEG = 2.5


def closed_eye(face, box):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    crop = face.crop(box)
    base = crop.filter(ImageFilter.GaussianBlur(6))
    comp = crop.resize((w, int(h * 0.45)), Image.LANCZOS)
    base.paste(comp, (0, int(h * 0.28)))
    base = base.filter(ImageFilter.GaussianBlur(0.4))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).ellipse((w * 0.22, h * 0.26, w * 0.78, h * 0.74), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(6))
    base.putalpha(mask)
    return base


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--openness", required=True)
    ap.add_argument("--out", default="noor-rig.mp4")
    ap.add_argument("--audio", default=None)
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--blink-every", type=float, default=2.6)
    a = ap.parse_args()

    track = json.load(open(a.openness))
    fps = int(track.get("fps", a.fps))
    openness = track["openness"]

    face = Image.open(f"{ART}/talking.png").convert("RGB")
    mouth_src = Image.open(f"{ART}/open.png").convert("RGB")
    W, H = face.size
    scale = a.width / W
    out_w, out_h = int(W * scale), int(H * scale)

    eyes = {k: closed_eye(face, b) for k, b in EYE_BOXES.items()}
    mb = MOUTH_BOX
    mouth_w, mouth_h = mb[2] - mb[0], mb[3] - mb[1]
    bg = face.getpixel((4, 4))

    ff = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
          "-s", f"{out_w}x{out_h}", "-r", str(fps), "-i", "-"]
    if a.audio:
        ff += ["-i", a.audio]
    ff += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"]
    if a.audio:
        ff += ["-c:a", "aac", "-b:a", "128k", "-shortest"]
    ff += [a.out]
    proc = subprocess.Popen(ff, stdin=subprocess.PIPE)

    n = len(openness)
    for i in range(n):
        t = i / fps
        frame = face.copy()

        # mouth: scale the real open patch around its centre
        o = max(0.0, min(1.0, openness[i]))
        h = int(mouth_h * (0.30 + 0.70 * o))
        if o > 0.12:
            patch = mouth_src.resize((mouth_w, h), Image.LANCZOS)
            mask = Image.new("L", (mouth_w, h), 0)
            ImageDraw.Draw(mask).ellipse((mouth_w * 0.06, 0, mouth_w * 0.94, h), fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(2))
            frame.paste(patch, (mb[0], mb[1] + (mouth_h - h) // 2), mask)

        # blink: cross-fade to the narrowed-eye patches
        phase = (t % a.blink_every)
        if phase < 0.16:
            k = 1.0 - abs(phase - 0.08) / 0.08
            for key, box in EYE_BOXES.items():
                patch = eyes[key]
                blended = Image.blend(frame.crop(box).convert("RGB"), patch.convert("RGB"), k * 0.9)
                frame.paste(blended, (box[0], box[1]), patch.split()[-1].point(lambda v: int(v * k)))

        # head tilt: gentle sine, rotating the whole frame
        angle = TILT_DEG * math.sin(2 * math.pi * t / 6.0)
        frame = frame.rotate(angle, resample=Image.BICUBIC, center=(W * 0.52, H * 0.62),
                             fillcolor=bg)

        frame = frame.resize((out_w, out_h), Image.LANCZOS)
        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    proc.wait()
    print(f"{n} frames -> {a.out}")


if __name__ == "__main__":
    main()
