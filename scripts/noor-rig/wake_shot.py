#!/usr/bin/env python3
"""Noor wakes up: closed eyes -> eyes open -> a small smile.

1080x1920, no logo, no text, framed exactly like the lesson clip so the cut
does not jump: same pose, same NOOR_CX / NOOR_TOP / scale / anchor.

The closed eyes are her own pixels: closed_eye.paint_closed() inpaints the eye
opening with a fitted skin surface and lays her real lash brushwork over it.
The opening is a feathered dissolve between that closed face and the open one,
inside a soft mask around each eye, so no straight line can appear on the face.
The smile is a corner-lift warp of her own mouth.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import closed_eye
import lesson_scene as L
import scene_lib as S
from wake_up import smile_warp, ramp

ART = "/downloads/noor-art"
FPS = 25
DUR = 3.5
N = int(DUR * FPS)

POSE = "normal"
NOOR_TOP, NOOR_CX, NOOR_SCALE = L.NOOR_TOP, L.NOOR_CX, L.NOOR_SCALE
ANCHOR = L.ANCHOR

# eye boxes in normal.png space, padded a little for the dissolve mask
EYE_BOXES = {"l": (101, 205, 166, 256), "r": (203, 186, 277, 240)}
EYE_MASK = {"l": (104, 208, 163, 253), "r": (206, 189, 274, 237)}


def eye_open(t):
    if t < 0.55:
        return 0.0
    if t < 0.80:
        return 0.10 * ramp(t, 0.55, 0.80)        # a crack of light
    if t < 0.95:
        return 0.10 - 0.08 * ramp(t, 0.80, 0.95)  # settles
    if t < 1.45:
        return 0.02 + 0.98 * ramp(t, 0.95, 1.45)  # the real open
    return 1.0


def soft_mask(size, box, feather=11.0):
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    d.ellipse(box, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(feather))).astype(np.float32) / 255.0


def main(out):
    os.makedirs(os.path.join(out, "frames"), exist_ok=True)
    os.makedirs(os.path.join(out, "labels"), exist_ok=True)
    _rgba = Image.open(f"{ART}/{POSE}.png").convert("RGBA")
    alpha = _rgba.split()[3]
    face = _rgba.convert("RGB")
    # paint_closed pastes its result back as a rectangle; feather that rectangle
    # away so the closed lid never shows a patch edge on the cheek or temple
    closed = face
    for k in closed_eye.EYES:
        painted = closed_eye.paint_closed(closed, k)
        mk = soft_mask(face.size, EYE_MASK[k], feather=9.0)[..., None]
        closed = Image.fromarray(np.clip(
            np.asarray(closed) * (1 - mk) + np.asarray(painted) * mk,
            0, 255).astype(np.uint8), "RGB")
    masks = {k: soft_mask(face.size, b) for k, b in EYE_MASK.items()}
    m_all = np.clip(sum(masks.values()), 0, 1)[..., None]
    open_a = np.asarray(face).astype(np.float32)
    closed_a = np.asarray(closed).astype(np.float32)

    for i in range(N):
        t = i / FPS
        e = eye_open(t)
        arr = open_a * e + closed_a * (1 - e)
        pose = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
        # a small smile that arrives after the eyes are open
        pose = smile_warp(pose, 0.85 * ramp(t, 1.55, 2.85)).convert("RGB")
        pose.putalpha(alpha)
        # the last frame matches the lesson clip's first frame: same sway, no bob
        settle = ramp(t, 1.2, 3.0)
        sway = 4.5 * math.sin(0.6) * (0.35 + 0.65 * settle)
        bob = -6.0 * (1 - settle)
        rot = 0.75 * math.sin(0.3) * (0.4 + 0.6 * settle)

        canvas = Image.new("RGBA", (S.W, S.H), S.CREAM + (255,))
        sc = NOOR_SCALE
        p2 = pose.resize((int(pose.width * sc), int(pose.height * sc)), Image.LANCZOS).convert("RGBA")
        p2 = L.extend_body(p2, max(0, 1930 - (int(NOOR_TOP - ANCHOR[1] * sc + bob) + p2.height)))
        big = Image.new("RGBA", (p2.width + 160, p2.height + 160), (0, 0, 0, 0))
        big.alpha_composite(p2, (80, 80))
        big = big.rotate(rot, resample=Image.BICUBIC,
                         center=(80 + p2.width / 2, 80 + p2.height))
        x = int(round(NOOR_CX - ANCHOR[0] * sc + sway))
        y = int(round(NOOR_TOP - ANCHOR[1] * sc + bob))
        canvas.alpha_composite(big, (x - 80, y - 80))
        img = canvas.convert("RGB")
        img.save(os.path.join(out, "frames", f"f{i:03d}.png"))

        ex0 = x + int(min(b[0] for b in EYE_BOXES.values()) * sc) - 20
        ey0 = y + int(min(b[1] for b in EYE_BOXES.values()) * sc) - 20
        ex1 = x + int(max(b[2] for b in EYE_BOXES.values()) * sc) + 20
        ey1 = y + int(max(b[3] for b in EYE_BOXES.values()) * sc) + 90
        meta = {"frame": [S.W, S.H], "i": i, "t": round(t, 3),
                "labels": [], "leaders": [], "bubble": None, "parts": {},
                "point": None, "mouth": 0.0, "eyes": round(float(e), 3),
                "face": [ex0, ey0, ex1, ey1]}
        json.dump(meta, open(os.path.join(out, "labels", f"f{i:03d}.json"), "w"),
                  ensure_ascii=False)
        if i % 25 == 0:
            print("frame", i, "eyes", round(e, 2))
    json.dump({"fps": FPS, "frames": N, "pointing_beat": False,
               "eyes": [round(float(eye_open(i / FPS)), 3) for i in range(N)],
               "mouth": [0.0] * N},
              open(os.path.join(out, "motion.json"), "w"))
    print("done", out)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/downloads/noor-rig/wake")
