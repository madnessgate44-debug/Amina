#!/usr/bin/env python3
"""Noor wakes up: closed eyes -> eyes open -> smile.

Base art: /downloads/noor-art/normal.png (360x517 painted pose, eyes open).
Two real layers are animated on top of it:
  * closed-eye patches built from the same eye pixels (skin + compressed lash line)
  * a corner-lift warp around the mouth for the smile
plus a small head lift/tilt. No logo, no text.
"""
import math
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = "/downloads/noor-art"
OUT = "/downloads/noor-wake-up.mp4"
WIDTH = 720
FPS = 25
DUR = 3.8
EYE_BOXES = {"l": (112, 211, 172, 255), "r": (211, 196, 271, 240)}
# measured lid travel inside each box: (top_frac, bottom_frac)
LID_TRAVEL = {"l": (0.05, 0.85), "r": (0.02, 0.88)}
MOUTH = (180, 336)          # mouth centre in normal.png
CORNER_DX = 34              # mouth corners sit this far from the centre
CORNER_DY = 4


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ramp(t, a, b):
    if b <= a:
        return 1.0 if t >= b else 0.0
    return ease((t - a) / (b - a))


def smile_warp(img, amount):
    """Lift the mouth corners; amount 0..1."""
    if amount <= 0.001:
        return img
    a = np.asarray(img).astype(np.float32)
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.zeros_like(xx)
    dy = np.zeros_like(yy)
    sigma = 20.0
    for sx in (-1, 1):
        cx = MOUTH[0] + sx * CORNER_DX
        cy = MOUTH[1] + CORNER_DY
        g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)))
        dy -= g * (8.2 * amount)
        dx += g * (1.8 * amount) * sx
    sx_map = np.clip(xx - dx, 0, w - 1)
    sy_map = np.clip(yy - dy, 0, h - 1)
    out = np.empty_like(a)
    for c in range(3):
        out[..., c] = a[..., c][sy_map.astype(np.int32), sx_map.astype(np.int32)]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def build_lid_layers(face, box):
    """Skin fill + lash strip for one eye, taken from that pose's own pixels."""
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    arr = np.asarray(face).astype(np.float32)

    band = arr[y1 + 4:y1 + 18, x0 + 4:x1 - 4].reshape(-1, 3)
    skin = np.median(band, axis=0)

    reg = arr[y0:y1, x0:x1].reshape(-1, 3)
    lum = reg.mean(axis=1)
    n_dark = max(10, len(lum) // 30)
    lash_col = reg[np.argsort(lum)[:n_dark]].mean(axis=0)

    # skin: slightly darker at the top, like the lid crease
    v = np.linspace(0.93, 1.02, bh)[:, None, None]
    skin_img = np.clip(skin[None, None, :] * v, 0, 255)
    skin_img = np.repeat(skin_img, bw, axis=1)

    ay = np.clip((np.minimum(np.arange(bh), bh - 1 - np.arange(bh)) + 1) / 6.0, 0, 1)[:, None]
    ax = np.clip((np.minimum(np.arange(bw), bw - 1 - np.arange(bw)) + 1) / 6.0, 0, 1)[None, :]
    alpha = ay * ax * 255.0
    skin_rgba = Image.fromarray(
        np.dstack([skin_img, np.repeat(alpha[:, :, None], 1, 2)]).astype(np.uint8), "RGBA")

    # lash strip: thin dark band, tapered at both ends, faint bow
    LH = 7
    lash = np.zeros((LH, bw, 4), np.float32)
    lash[..., :3] = lash_col[None, None, :]
    for xx in range(bw):
        u = xx / max(1, bw - 1)
        bow = 1.6 * (1.0 - (2 * u - 1) ** 2)
        taper = min(1.0, min(u, 1 - u) / 0.16)
        for yy in range(LH):
            d = abs(yy - (LH * 0.5 + bow))
            a = max(0.0, 1.0 - d / 2.4) * taper * 205.0
            lash[yy, xx, 3] = a
    lash_img = Image.fromarray(np.clip(lash, 0, 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(0.6))
    return skin_rgba, lash_img


def eye_open_amount(t):
    """0 = closed, 1 = open. A small flutter, then a real open."""
    if t < 0.55:
        return 0.0
    if t < 0.78:
        return 0.16 * ramp(t, 0.55, 0.78)          # a crack
    if t < 0.95:
        return 0.16 - 0.12 * ramp(t, 0.78, 0.95)   # settles back
    if t < 1.06:
        return 0.04 + 0.51 * ramp(t, 0.95, 1.06)   # lift
    if t < 1.38:
        return 0.55 + 0.45 * ramp(t, 1.06, 1.38)   # open
    return 1.0


def main():
    face = Image.open(f"{ART}/normal.png").convert("RGB")
    w, h = face.size
    layers = {k: build_lid_layers(face, b) for k, b in EYE_BOXES.items()}
    bg = face.getpixel((3, 3))
    out_w = WIDTH
    out_h = int(h * WIDTH / w)

    n = int(DUR * FPS)
    proc = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{out_w}x{out_h}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", OUT],
        stdin=subprocess.PIPE)

    for i in range(n):
        t = i / FPS
        frame = face.copy()

        # 1. eyes: the upper lid rises, its lash margin riding the seam
        open_amt = eye_open_amount(t)
        for key, box in EYE_BOXES.items():
            if open_amt >= 0.985:
                break
            skin_rgba, lash_img = layers[key]
            x0, y0, x1, y1 = box
            bw, bh = x1 - x0, y1 - y0
            top_f, bot_f = LID_TRAVEL[key]
            seam = bh * (bot_f + (top_f - bot_f) * open_amt)
            if seam > 0.5:
                rows = np.arange(bh)[:, None]
                cov = np.clip((seam - rows) / 4.0, 0, 1)
                a = np.asarray(skin_rgba)[:, :, 3].astype(np.float32) * cov
                skin_layer = skin_rgba.copy()
                skin_layer.putalpha(Image.fromarray(a.astype(np.uint8), "L"))
                frame.paste(skin_layer.convert("RGB"), (x0, y0), skin_layer.split()[-1])
            ly = y0 + seam - lash_img.size[1] * 0.55
            lash_fade = max(0.0, 1.0 - ramp(open_amt, 0.72, 0.97))
            if lash_fade > 0.02 and -lash_img.size[1] < ly - y0 < bh:
                la = lash_img.split()[-1].point(lambda v: int(v * lash_fade))
                frame.paste(lash_img.convert("RGB"), (x0, int(ly)), la)

        # 2. smile grows after the eyes are open
        smile = ramp(t, 1.35, 2.85)
        if smile > 0:
            frame = smile_warp(frame, smile)

        # 3. head: wakes up (small lift) then a gentle settle
        lift = -3.0 * (1 - ramp(t, 0.0, 1.6))
        angle = 1.1 * math.sin(2 * math.pi * (t - 0.9) / 4.2) * ramp(t, 0.8, 2.2)
        frame = frame.rotate(angle, resample=Image.BICUBIC,
                             center=(w * 0.52, h * 0.66), translate=(0, lift),
                             fillcolor=bg)

        # 4. a very slow push-in keeps the still art alive
        zoom = 1.0 + 0.025 * ramp(t, 0.0, DUR)
        zw, zh = int(w / zoom), int(h / zoom)
        cx, cy = int(w * 0.5), int(h * 0.45)
        left = max(0, min(w - zw, cx - zw // 2))
        top = max(0, min(h - zh, cy - zh // 2))
        frame = frame.crop((left, top, left + zw, top + zh)).resize((out_w, out_h), Image.LANCZOS)

        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    proc.wait()
    print(f"{n} frames -> {OUT}")


if __name__ == "__main__":
    main()
