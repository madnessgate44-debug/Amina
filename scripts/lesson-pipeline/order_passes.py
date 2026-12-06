#!/usr/bin/env python3
"""Order each part's passes along the crayon, so a part fills the way a hand fills it.

The tracer emits one path per crayon pass, in an order that follows its own traversal of the crayon,
not the way a hand would draw the shape. Revealed on the narration's clock, that order shows as
patchy fill: a hole appears in the middle of a filled area and closes later, because the passes that
land there are scattered through the part's list.

This stage rewrites the order inside each part with a greedy nearest-neighbour chain: start at the
part's top-left corner, then always take the nearest pass not yet drawn. Consecutive passes are then
close together and the part fills in a compact region that grows, instead of appearing at random.

  python3 order_passes.py --strokes named.json --out ordered.json
  python3 order_passes.py --strokes named.json --out ordered.json --cell 20 --start top-right

It changes order only: the same strokes, with the same geometry, widths, colours and times. It prints
the mean and worst jump between consecutive passes for every part, before and after, so the change is
a measured one. Times are untouched; run retime_strokes.py afterwards to put them on the narration.

It refuses to write if the stroke multiset changes, which would mean the stage lost or duplicated
something.
"""
import argparse
import json
import re
import sys
import time
from collections import defaultdict
from pathlib import Path


def points(d):
    n = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]
    return list(zip(n[0::2], n[1::2]))


def centroid(pts):
    if not pts:
        return (0.0, 0.0)
    return (sum(x for x, _ in pts) / len(pts), sum(y for _, y in pts) / len(pts))


def chain(centroids, cell, start_corner):
    """Greedy nearest-neighbour order over points, accelerated with a uniform grid."""
    n = len(centroids)
    if n <= 1:
        return list(range(n))
    grid = defaultdict(list)
    for i, (x, y) in enumerate(centroids):
        grid[(int(x // cell), int(y // cell))].append(i)

    if start_corner == "top-right":
        first = min(range(n), key=lambda i: (centroids[i][1], -centroids[i][0]))
    elif start_corner == "first":
        first = 0
    else:
        first = min(range(n), key=lambda i: (centroids[i][1], centroids[i][0]))

    order = [first]
    grid[(int(centroids[first][0] // cell), int(centroids[first][1] // cell))].remove(first)
    cx, cy = centroids[first]
    remaining = n - 1
    max_ring = 1
    while remaining:
        gx, gy = int(cx // cell), int(cy // cell)
        best, bestd = None, None
        ring = 0
        while best is None:
            for ix in range(gx - ring, gx + ring + 1):
                for iy in range(gy - ring, gy + ring + 1):
                    if max(abs(ix - gx), abs(iy - gy)) != ring:
                        continue
                    for i in grid.get((ix, iy), ()):  # only the ring itself, so the search widens outward
                        d = (centroids[i][0] - cx) ** 2 + (centroids[i][1] - cy) ** 2
                        if bestd is None or d < bestd:
                            best, bestd = i, d
            ring += 1
            max_ring = max(max_ring, ring)
            if ring > 400:  # nothing left in a sane radius: take anything
                best = next(i for i in range(n) if (int(centroids[i][0] // cell), int(centroids[i][1] // cell)) in grid and i in grid[(int(centroids[i][0] // cell), int(centroids[i][1] // cell))])
                break
        order.append(best)
        grid[(int(centroids[best][0] // cell), int(centroids[best][1] // cell))].remove(best)
        cx, cy = centroids[best]
        remaining -= 1
    return order


def steps(centroids, order):
    if len(order) < 2:
        return 0.0, 0.0
    ds = []
    for a, b in zip(order, order[1:]):
        ax, ay = centroids[a]
        bx, by = centroids[b]
        ds.append(((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5)
    return sum(ds) / len(ds), max(ds)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--strokes", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--cell", type=int, default=24, help="grid cell in page pixels; smaller is more precise and slower")
    ap.add_argument("--start", choices=["top-left", "top-right", "first"], default="top-left")
    ap.add_argument("--groups", help="only reorder these parts, comma separated (default: all)")
    args = ap.parse_args()

    sheet = json.loads(Path(args.strokes).read_text(encoding="utf-8"))
    strokes = sheet["strokes"]
    wanted = [g.strip() for g in args.groups.split(",")] if args.groups else None

    parts = defaultdict(list)
    for s in strokes:
        parts[s.get("group") or "?"].append(s)

    before = {}
    after = {}
    new_strokes = []
    t0 = time.time()
    for g, group in parts.items():
        cents = [centroid(points(s["path"])) for s in group]
        if wanted and g not in wanted:
            order = list(range(len(group)))
        else:
            order = chain(cents, args.cell, args.start)
        before[g] = steps(cents, list(range(len(group))))
        after[g] = steps(cents, order)
        new_strokes.extend(group[i] for i in order)

    # same strokes, same order-independent content: only the sequence changed
    if len(new_strokes) != len(strokes):
        print(f"STOP the stage produced {len(new_strokes)} strokes from {len(strokes)}")
        sys.exit(1)
    key = lambda s: (s.get("i"), s.get("path"), s.get("width"), s.get("t0_ms"))
    if sorted(key(s) for s in new_strokes) != sorted(key(s) for s in strokes):
        print("STOP the stroke set changed: refusing to write")
        sys.exit(1)

    for n, s in enumerate(new_strokes):
        s["i"] = n
    sheet["strokes"] = new_strokes
    sheet["pass_order"] = f"nearest-neighbour, cell {args.cell}, start {args.start}"
    Path(args.out).write_text(json.dumps(sheet, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

    print(f"{args.out}: {len(new_strokes)} strokes reordered in {time.time()-t0:.1f} s")
    print(f"  {'part':<10}{'strokes':>8}{'mean jump before':>18}{'after':>8}{'worst before':>14}{'after':>8}")
    for g in sorted(parts, key=lambda g: -len(parts[g])):
        mb, xb = before[g]
        ma, xa = after[g]
        print(f"  {g:<10}{len(parts[g]):>8}{mb:>18.1f}{ma:>8.1f}{xb:>14.1f}{xa:>8.1f}")


if __name__ == "__main__":
    main()
