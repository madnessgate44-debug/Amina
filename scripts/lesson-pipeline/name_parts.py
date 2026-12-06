#!/usr/bin/env python3
"""Name the tracer's groups: turn connected crayon objects into the parts the narration talks about.

The tracer groups by connected crayon, which is right for the mask and wrong for the lesson. On the
1-1 sheet it found four groups for the title's words and one group holding the arm, the muscle and
the arrow together, because they touch. The lesson needs the parts by name.

This stage gives every stroke the name of the part it belongs to, from the colour of the crayon under
that stroke and the sheet's own palette. Where two parts share a colour (the pencil draws the title
and the arrow) a region decides, in page fractions.

  python3 name_parts.py --strokes traced.json --parts parts.json --page page.png --out named.json

parts.json:

  {"width": 720, "height": 1080, "paper": "#e9e2d1",
   "parts": [
     {"name": "title",  "colours": ["#4a4744"], "region": [0, 0, 1, 0.22]},
     {"name": "arm",    "colours": ["#d8ae55"]},
     {"name": "muscle", "colours": ["#6391bb"]},
     {"name": "arrows", "colours": ["#4a4744"], "region": [0, 0.22, 1, 1]}
   ]}

Regions are fractions of the page, as [x0, y0, x1, y1].

The colour comes from the page, not from the stroke: a thin crayon strand is mostly paper, so the
tracer's own sample of it drifts light and grey, and grey sits close to blue. Reading the most
saturated inked pixel beside the stroke instead keeps a dark ochre strand ochre and a pencil strand
neutral, and the palette is compared in hue-saturation-value so that a dark ochre is not mistaken for
pencil. On the 1-1 sheet that moved 1,512 arrow strokes out of the muscle and put the muscle's fill
back inside the muscle.

It fails when more than --max-unassigned percent of the strokes match no part, because that means the
palette is wrong, not the drawing, and it fails when a declared part gets no strokes at all.
"""
# Paths are read as M/L coordinate pairs, which is what the tracer emits. A curved path would draw
# fine in the app and be misread here.
import argparse
import colorsys
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def rgb(hexstr):
    h = hexstr.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def points(d):
    n = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]
    return list(zip(n[0::2], n[1::2]))


def hsv(c):
    r, g, b = (v / 255 for v in c)
    return colorsys.rgb_to_hsv(r, g, b)


def hsv_distance(a, b):
    """Distance between two colours as the eye sorts crayon: hue counts only when both are coloured."""
    dh = abs(a[0] - b[0])
    dh = min(dh, 1 - dh) * min(a[1], b[1]) * 2.0
    return (dh * 1.0) ** 2 + ((a[1] - b[1]) * 0.6) ** 2 + ((a[2] - b[2]) * 0.4) ** 2


class Page:
    """The crayon colour under a stroke, read from the page itself."""

    def __init__(self, path, paper, radius=5):
        self.img = np.asarray(Image.open(path).convert("RGB"), np.int16)
        self.h, self.w = self.img.shape[:2]
        self.paper = np.array(rgb(paper), np.int16)
        self.radius = radius

    def under(self, pts):
        best, best_score = None, -1.0
        if not pts:
            return None
        step = max(1, len(pts) // 5)
        for x, y in pts[::step][:5]:
            x0 = int(max(0, min(self.w - 1, x)))
            y0 = int(max(0, min(self.h - 1, y)))
            r = self.radius
            win = self.img[max(0, y0 - r):y0 + r + 1, max(0, x0 - r):x0 + r + 1].reshape(-1, 3)
            ink = np.abs(win - self.paper).sum(1) > 90
            if not ink.any():
                continue
            px = win[ink]
            mx, mn = px.max(1), px.min(1)
            sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0.0)
            i = int(np.argmax(sat * mx))
            if sat[i] * mx[i] > best_score:
                best_score = float(sat[i] * mx[i])
                best = tuple(int(v) for v in px[i])
        return best


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--strokes", required=True)
    ap.add_argument("--parts", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--page", help="the page image; the crayon colour is read from it")
    ap.add_argument("--max-unassigned", type=float, default=2.0)
    args = ap.parse_args()

    sheet = json.loads(Path(args.strokes).read_text(encoding="utf-8"))
    spec = json.loads(Path(args.parts).read_text(encoding="utf-8"))
    w = spec.get("width") or sheet.get("page", {}).get("width") or 720
    h = spec.get("height") or sheet.get("page", {}).get("height") or 1280
    parts = spec["parts"]
    for p in parts:
        p["_hsv"] = [hsv(rgb(c)) for c in p["colours"]]
    page = Page(args.page, spec.get("paper") or "#e9e2d1") if args.page else None

    counts = {p["name"]: 0 for p in parts}
    unassigned = 0
    for s in sheet["strokes"]:
        pts = points(s["path"])
        if not pts:
            unassigned += 1
            s["group"] = "unassigned"
            continue
        cx = sum(x for x, _ in pts) / len(pts)
        cy = sum(y for _, y in pts) / len(pts)
        col = (page.under(pts) if page else None) or rgb(s.get("color") or "#000000")
        c = hsv(col)
        best, bestd = None, 1e9
        for p in parts:
            region = p.get("region")
            if region:
                x0, y0, x1, y1 = region
                if not (x0 * w <= cx <= x1 * w and y0 * h <= cy <= y1 * h):
                    continue
            d = min(hsv_distance(c, pc) for pc in p["_hsv"])
            if d < bestd:
                best, bestd = p["name"], d
        s["group"] = best or "unassigned"
        if best:
            counts[best] += 1

    total = len(sheet["strokes"])
    Path(args.out).write_text(json.dumps(sheet, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"{args.out}: {total} strokes named by colour and region"
          f"{' (colour read from ' + args.page + ')' if page else ''}")
    for name, n in sorted(counts.items(), key=lambda kv: -kv[1]):
        print(f"  {name:<10}{n:>7} strokes")
    if unassigned:
        pct = 100 * unassigned / total
        print(f"  unassigned{unassigned:>7} strokes ({pct:.1f}%)")
        if pct > args.max_unassigned:
            print(f"STOP {pct:.1f}% of the strokes match no part, above the {args.max_unassigned}% limit: "
                  f"the palette does not describe this sheet")
            sys.exit(1)
    missing = [p["name"] for p in parts if counts.get(p["name"], 0) == 0]
    if missing:
        print(f"STOP these parts got no strokes at all: {', '.join(missing)}")
        sys.exit(1)


if __name__ == "__main__":
    main()
