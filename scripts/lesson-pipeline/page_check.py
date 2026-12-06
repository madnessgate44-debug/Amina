#!/usr/bin/env python3
"""Render a lesson page at a moment in time, and check the mask against the crayon.

  python3 page_check.py --page p.webp --plate pl.webp --strokes s.json --at 25000 --out frame.png

Draws every stroke whose t0_ms <= --at onto a mask, shows the page through that mask over the plate,
and prints how much of the crayon is visible at that moment. --at 0 shows the bare plate, --at the
duration shows the finished page, so a mid-frame is the interesting one: it should read as a page
half drawn, never as a rectangle of paper filling in.
"""
# Paths are read as M/L coordinate pairs, which is what the tracer emits. A curved path would draw
# fine in the app and be misread here.
import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


def parse_path(d):
    parts = d.replace(",", " ").split()
    pts, cur = [], []
    i = 0
    while i < len(parts):
        tok = parts[i]
        if tok in ("M", "L", "Z", "z"):
            # Only M and Z end a polyline. Splitting at L as well turned every "M a b L c d" into two
            # one-point polylines, drawn as two dots instead of a line, so long thin strokes (a title
            # underline, a thin circle outline) came out as dashes.
            if tok != "L" and cur:
                pts.append(cur)
                cur = []
            i += 1
        else:
            try:
                x = float(parts[i]); y = float(parts[i + 1])
            except (ValueError, IndexError):
                i += 1
                continue
            cur.append((x, y))
            i += 2
    if cur:
        pts.append(cur)
    return pts


def mask_of(strokes, size, upto=None):
    """Paint each stroke the way the tracer does: a rectangle of the stroke's width along every segment."""
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    for s in strokes:
        if upto is not None and s.get("t0_ms", 0) > upto:
            continue
        w = float(s.get("width", 4))
        for line in parse_path(s["path"]):
            for (x0, y0), (x1, y1) in zip(line, line[1:]):
                vx, vy = x1 - x0, y1 - y0
                n = (vx * vx + vy * vy) ** 0.5
                if n < 1e-6:
                    continue
                nx, ny = -vy / n * w / 2, vx / n * w / 2
                d.polygon([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)], fill=255)
            if len(line) == 1:
                x, y = line[0]
                d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255)
    return m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--page", required=True)
    ap.add_argument("--plate", required=True)
    ap.add_argument("--strokes", required=True)
    ap.add_argument("--at", type=int, required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    page = Image.open(args.page).convert("RGB")
    plate = Image.open(args.plate).convert("RGB")
    if page.size != plate.size:
        raise SystemExit(f"page {page.size} and plate {plate.size} differ")
    sheet = json.loads(Path(args.strokes).read_text(encoding="utf-8"))
    strokes = sheet["strokes"]
    total = sheet.get("duration_ms") or sheet.get("audio", {}).get("total_ms")

    crayon = (np.abs(np.asarray(page, np.int16) - np.asarray(plate, np.int16)).max(axis=2) > 18)
    m = mask_of(strokes, page.size, upto=args.at)
    mm = np.asarray(m) > 0
    seen = (crayon & mm).sum() / max(1, crayon.sum())

    comp = page.copy()
    comp.paste(plate, (0, 0), Image.fromarray(np.where(mm, 0, 255).astype(np.uint8)))
    comp.save(args.out)
    drawn = sum(1 for s in strokes if s.get("t0_ms", 0) <= args.at)
    print(f"at {args.at} ms of {total}: {drawn} of {len(strokes)} strokes drawn, "
          f"{seen*100:.1f}% of the crayon visible -> {args.out}")


if __name__ == "__main__":
    main()
