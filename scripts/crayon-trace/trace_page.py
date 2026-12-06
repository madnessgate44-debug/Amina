#!/usr/bin/env python3
"""Trace a crayon page into the stroke contract.

Input: a photograph of the finished page and a photograph of the same sheet
before anything was drawn on it (the plate). Output: the stroke JSON the app
draws, where every path is a piece of the crayon itself.

    python3 scripts/crayon-trace/trace_page.py \
        --page page.png --plate plate.png --out strokes.json

Why the mask is allowed to be loose: the app draws the plate and lets the page
through the mask on top. A path over blank paper reveals the same paper the
plate already shows, so it costs nothing, while crayon the mask never reaches
is crayon the learner never sees. The tracer therefore pushes coverage up and
refuses to write a file below --min-coverage (99% by default).

Nothing here is specific to one page: no coordinates, sizes, colours or stroke
counts are assumed. See README.md for what the two photographs must satisfy.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time

import cv2
import numpy as np

# Properties of crayon on paper, not of any one page.
DIFF_THRESHOLD = 18      # per-channel max |page - plate| that counts as crayon
OPEN_PX = 2              # remove single-pixel grain before tracing
CLOSE_PX = 3             # close pinholes inside a stroke
MIN_COMPONENT_PX = 40    # drop specks smaller than this before tracing
WIDTH_SCALE = 1.6        # pass width = 1.4x the crayon's own width, so passes meet
FILL_GRID = 12           # side of the square fill pass used on leftover crayon
FILL_MIN_W = 14
FILL_MAX_W = 20
FILL_ROUNDS = 14
MIN_COVERAGE = 0.99      # gate: fraction of crayon the mask must reach
MISREGISTER_FRACTION = 0.55  # difference bigger than this means the pair is wrong
SEED_FRACTION = 0.01     # a drawn object is at least this share of the crayon
MERGE_PX = 70            # crayon this close to an object belongs to that object
MIN_GROUP_SHARE = 0.005  # a group smaller than this merges into its nearest neighbour
GROUP_MS = 1200          # default time one drawn object takes
SIMPLIFY_PX = 1.2        # polyline tolerance, in page pixels

NEIGHBOURS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def load_pair(page_path: str, plate_path: str) -> tuple[np.ndarray, np.ndarray]:
    page = cv2.imread(page_path, cv2.IMREAD_COLOR)
    plate = cv2.imread(plate_path, cv2.IMREAD_COLOR)
    if page is None:
        raise SystemExit(f"cannot read page image: {page_path}")
    if plate is None:
        raise SystemExit(f"cannot read plate image: {plate_path}")
    if plate.shape[:2] != page.shape[:2]:
        ph, pw = page.shape[:2]
        sh, sw = plate.shape[:2]
        if abs(ph / pw - sh / sw) > 0.01:
            raise SystemExit(
                f"page is {pw}x{ph} and plate is {sw}x{sh}; the two photographs must share "
                "an aspect ratio, then the plate is rescaled to the page"
            )
        plate = cv2.resize(plate, (pw, ph), interpolation=cv2.INTER_AREA)
    return page, plate


def crayon_difference(page: np.ndarray, plate: np.ndarray) -> np.ndarray:
    diff = np.abs(page.astype(np.int16) - plate.astype(np.int16)).max(axis=2)
    return diff > DIFF_THRESHOLD


def build_mask(raw: np.ndarray) -> np.ndarray:
    mask = raw.astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((OPEN_PX, OPEN_PX), np.uint8))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((CLOSE_PX, CLOSE_PX), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    keep = np.zeros(count, bool)
    keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= MIN_COMPONENT_PX
    return np.where(keep[labels], 1, 0).astype(np.uint8)


def thin(img: np.ndarray) -> np.ndarray:
    """One-pixel skeleton, using whichever thinning is available."""
    binary = (img > 0).astype(np.uint8)
    if hasattr(cv2, "ximgproc") and hasattr(cv2.ximgproc, "thinning"):
        return (cv2.ximgproc.thinning(binary * 255) > 0).astype(np.uint8)
    try:
        from skimage.morphology import skeletonize
        return skeletonize(binary > 0).astype(np.uint8)
    except Exception:
        return zhang_suen(binary)


def zhang_suen(img: np.ndarray) -> np.ndarray:
    work = (img > 0).astype(np.uint8)

    def ring(a):
        return [
            np.roll(np.roll(a, -1, 0), -1, 1), np.roll(a, -1, 0), np.roll(np.roll(a, -1, 0), 1, 1),
            np.roll(a, 1, 1), np.roll(np.roll(a, 1, 0), 1, 1), np.roll(a, 1, 0),
            np.roll(np.roll(a, 1, 0), -1, 1), np.roll(a, -1, 1),
        ]

    for _ in range(200):
        changed = False
        for step in (0, 1):
            n = ring(work)
            neighbours = sum(n)
            transitions = sum(((n[i] == 0) & (n[(i + 1) % 8] == 1)).astype(np.uint8) for i in range(8))
            if step == 0:
                side = ((n[0] * n[2] * n[4]) == 0) & ((n[2] * n[4] * n[6]) == 0)
            else:
                side = ((n[0] * n[2] * n[6]) == 0) & ((n[0] * n[4] * n[6]) == 0)
            kill = (work == 1) & (neighbours >= 2) & (neighbours <= 6) & (transitions == 1) & side
            if kill.any():
                work[kill] = 0
                changed = True
        if not changed:
            break
    return work


def chains(skeleton: np.ndarray) -> list[list[tuple[int, int]]]:
    ys, xs = np.nonzero(skeleton)
    pixels = set(zip(ys.tolist(), xs.tolist()))

    def nb(p):
        y, x = p
        return [(y + dy, x + dx) for dy, dx in NEIGHBOURS if (y + dy, x + dx) in pixels]

    degree = {p: len(nb(p)) for p in pixels}
    used: set[tuple] = set()
    out: list[list[tuple[int, int]]] = []

    def walk(start, first):
        path = [start, first]
        used.add((start, first))
        used.add((first, start))
        prev, cur = start, first
        while degree.get(cur, 0) == 2:
            nxt = [r for r in nb(cur) if r != prev]
            if not nxt:
                break
            r = nxt[0]
            if (cur, r) in used:
                break
            used.add((cur, r))
            used.add((r, cur))
            path.append(r)
            prev, cur = cur, r
        out.append(path)

    for p in pixels:
        if degree[p] != 2:
            for q in nb(p):
                if (p, q) not in used:
                    walk(p, q)
    for p in pixels:
        for q in nb(p):
            if (p, q) not in used:
                walk(p, q)
    return [c for c in out if len(c) >= 2]


def simplify(path: list[tuple[int, int]]) -> np.ndarray:
    pts = np.array([[x, y] for y, x in path], np.int32).reshape(-1, 1, 2)
    approx = cv2.approxPolyDP(pts, SIMPLIFY_PX, False)
    return approx.reshape(-1, 2)


def paint(canvas: np.ndarray, poly: np.ndarray, width: float, offset: np.ndarray | None = None) -> None:
    """Paint a polyline into a canvas, touching only its own bounding box."""
    offset = np.zeros(2) if offset is None else offset
    local = poly.astype(np.int64) - offset
    pad = int(width) + 3
    x0 = max(0, int(local[:, 0].min()) - pad)
    y0 = max(0, int(local[:, 1].min()) - pad)
    x1 = min(canvas.shape[1], int(local[:, 0].max()) + pad + 1)
    y1 = min(canvas.shape[0], int(local[:, 1].max()) + pad + 1)
    if x1 <= x0 or y1 <= y0:
        return
    window = np.ascontiguousarray(canvas[y0:y1, x0:x1])
    for j in range(len(local) - 1):
        a = local[j].astype(float) - np.array([x0, y0])
        b = local[j + 1].astype(float) - np.array([x0, y0])
        v = b - a
        length = np.linalg.norm(v)
        if length < 1e-6:
            continue
        normal = np.array([-v[1], v[0]]) / length * (width / 2)
        cv2.fillConvexPoly(window, np.array([a + normal, b + normal, b - normal, a - normal], np.int32), 255)
    canvas[y0:y1, x0:x1] = window


def colour_of(page: np.ndarray, crayon: np.ndarray, poly: np.ndarray, width: float) -> str:
    """Mean colour of the darker half of the crayon under this path."""
    pad = int(width) + 3
    x0 = max(0, int(poly[:, 0].min()) - pad)
    y0 = max(0, int(poly[:, 1].min()) - pad)
    x1 = min(page.shape[1], int(poly[:, 0].max()) + pad + 1)
    y1 = min(page.shape[0], int(poly[:, 1].max()) + pad + 1)
    if x1 <= x0 or y1 <= y0:
        return "#808080"
    window = np.zeros((y1 - y0, x1 - x0), np.uint8)
    paint(window, poly, width, np.array([x0, y0]))
    sel = (window > 0) & (crayon[y0:y1, x0:x1] > 0)
    if sel.sum() < 4:
        sel = window > 0
    if sel.sum() < 4:
        return "#808080"
    pixels = page[y0:y1, x0:x1][sel].astype(float)
    luma = pixels @ np.array([0.114, 0.587, 0.299])
    darker = pixels[luma <= np.median(luma)]
    b, g, r = darker.mean(axis=0)
    return "#%02x%02x%02x" % (int(round(r)), int(round(g)), int(round(b)))


def trace_passes(page, mask, dist) -> list[dict]:
    strokes = []
    for chain in chains(thin(mask)):
        poly = simplify(chain)
        if len(poly) < 2:
            continue
        ys = np.clip(poly[:, 1], 0, mask.shape[0] - 1)
        xs = np.clip(poly[:, 0], 0, mask.shape[1] - 1)
        thickness = 2 * float(np.median(dist[ys, xs]))
        width = max(2.0, thickness * WIDTH_SCALE)
        strokes.append({
            "path": "M " + " L ".join(f"{int(x)} {int(y)}" for x, y in poly),
            "width": round(width, 1),
            "colour": colour_of(page, mask, poly, width),
            "_poly": poly,
            "kind": "pass",
        })
    return strokes


def fill_leftovers(page, mask, dist, strokes, shape, target) -> list[dict]:
    """Cover crayon no pass reached, with square passes sized to the crayon.

    Each pass is placed on a residual pixel that is still bare, so a patch of
    speckle is covered rather than a cell average of it: a fill lands exactly
    where crayon is, and every residual pixel within its footprint is settled.
    """
    canvas = np.zeros(shape, np.uint8)
    for s in strokes:
        paint(canvas, s["_poly"], s["width"])
    for _ in range(FILL_ROUNDS):
        residual = target & (canvas == 0)
        if not residual.any():
            break
        ys, xs = np.nonzero(residual)
        settled = np.zeros(len(xs), bool)
        for k in range(len(xs)):
            if settled[k]:
                continue
            y = int(ys[k])
            x = int(xs[k])
            width = float(np.clip(2 * dist[y, x] + 4.0, FILL_MIN_W, FILL_MAX_W))
            near = (np.abs(ys - y) <= width / 2) & (np.abs(xs - x) <= width) & (~settled)
            settled |= near
            poly = np.array([[x, y], [x + int(width), y]], np.int32)
            stroke = {
                "path": f"M {x} {y} L {x + int(width)} {y}",
                "width": round(width, 1),
                "colour": colour_of(page, mask, poly, width),
                "_poly": poly,
                "kind": "fill",
            }
            strokes.append(stroke)
            paint(canvas, poly, width)
    return strokes


def group_strokes(strokes, mask, shape) -> list[tuple[str, list[dict]]]:
    """Group = one drawn object.

    Crayon speckle fragments the mask into many components, so fragments are
    merged into the nearest object: every component big enough to be an object
    becomes a seed, and each remaining fragment joins the nearest seed within
    MERGE_PX or stands alone if it is further than that.
    """
    count, labels, stats, centroids = cv2.connectedComponentsWithStats(mask, 8)
    areas = {label: int(stats[label, cv2.CC_STAT_AREA]) for label in range(1, count)}
    total = sum(areas.values()) or 1
    seeds = [label for label, area in areas.items() if area >= SEED_FRACTION * total]
    if not seeds and areas:
        seeds = [max(areas, key=areas.get)]
    seed_centres = np.array([centroids[s] for s in seeds]) if seeds else np.zeros((0, 2))

    def nearest(point):
        if not seeds:
            return None, float("inf")
        d = np.hypot(seed_centres[:, 0] - point[0], seed_centres[:, 1] - point[1])
        j = int(d.argmin())
        return seeds[j], float(d[j])

    owner: dict[int, int] = {}
    for label in areas:
        if label in seeds:
            owner[label] = label
            continue
        seed, distance = nearest(centroids[label])
        owner[label] = seed if (seed is not None and distance <= MERGE_PX) else label

    members: dict[int, list] = {}
    for s in strokes:
        mid = s["_poly"].mean(axis=0)
        x = int(np.clip(mid[0], 0, shape[1] - 1))
        y = int(np.clip(mid[1], 0, shape[0] - 1))
        label = int(labels[y, x])
        if label == 0:
            seed, _ = nearest((x, y))
            root = seed if seed is not None else ("loose", x // 120, y // 120)
        else:
            root = owner.get(label, label)
        members.setdefault(root, []).append(s)

    # A drawn object is a share of the crayon, not a single speck: fold small
    # groups into their nearest neighbour until only real objects are left.
    def weight(items):
        return sum(len(st["_poly"]) for st in items)

    def centre(items):
        xs = [float(p[0]) for st in items for p in st["_poly"]]
        ys = [float(p[1]) for st in items for p in st["_poly"]]
        return float(np.mean(xs)), float(np.mean(ys))

    crayon_total = max(1, sum(len(st["_poly"]) for st in strokes))
    while len(members) > 1:
        smallest = min(members, key=lambda k: weight(members[k]))
        if weight(members[smallest]) / crayon_total >= MIN_GROUP_SHARE:
            break
        cx, cy = centre(members[smallest])
        others = [k for k in members if k != smallest]
        nearest = min(others, key=lambda k: (centre(members[k])[0] - cx) ** 2 + (centre(members[k])[1] - cy) ** 2)
        members[nearest].extend(members.pop(smallest))

    ordered = []
    for root, items in members.items():
        xs = [float(p[0]) for s in items for p in s["_poly"]]
        ys = [float(p[1]) for s in items for p in s["_poly"]]
        ordered.append((float(np.mean(ys)), float(np.mean(xs)), items))
    ordered.sort(key=lambda t: (round(t[0] / 60), t[1]))
    named = []
    for index, (_, _, items) in enumerate(ordered):
        name = f"c{index + 1:02d}"
        for s in items:
            s["_group"] = name
        named.append((name, items))
    return named


def pace(groups, target, shape, duration_ms) -> list[tuple[str, int, int]]:
    """Time follows the crayon each stroke newly shows, so the pen never idles
    and what the learner sees grows steadily from the first stroke to the last."""
    weights = []
    for name, items in groups:
        seen = np.zeros(shape, np.uint8)
        for s in items:
            poly = s["_poly"]
            pad = int(s["width"]) + 3
            x0 = max(0, int(poly[:, 0].min()) - pad)
            y0 = max(0, int(poly[:, 1].min()) - pad)
            x1 = min(shape[1], int(poly[:, 0].max()) + pad + 1)
            y1 = min(shape[0], int(poly[:, 1].max()) + pad + 1)
            before = seen[y0:y1, x0:x1].copy()
            paint(seen, poly, s["width"])
            after = seen[y0:y1, x0:x1]
            new = int(((after > 0) & (before == 0) & target[y0:y1, x0:x1]).sum())
            weights.append((name, s, max(1, new)))
    total = sum(w for _, _, w in weights) or 1
    clock = 0.0
    spans: dict[str, list[int]] = {}
    for name, s, weight in weights:
        span = duration_ms * weight / total
        s["t0_ms"] = int(round(clock))
        clock += span
        s["t1_ms"] = int(round(clock))
        spans.setdefault(name, [s["t0_ms"], s["t1_ms"]])[1] = s["t1_ms"]
    if weights:
        weights[-1][1]["t1_ms"] = int(duration_ms)
        spans[weights[-1][0]][1] = int(duration_ms)
    return [(name, bounds[0], bounds[1]) for name, bounds in spans.items()]


def main() -> int:
    ap = argparse.ArgumentParser(description="Trace a crayon page into the stroke contract.")
    ap.add_argument("--page", required=True, help="photograph of the finished page")
    ap.add_argument("--plate", required=True, help="photograph of the same blank sheet")
    ap.add_argument("--out", required=True, help="stroke JSON to write")
    ap.add_argument("--proof", help="optional PNG: page beside the final composite")
    ap.add_argument("--duration-ms", type=int, default=0,
                    help=f"length of the drawing in ms (default {GROUP_MS} ms per drawn object)")
    ap.add_argument("--min-coverage", type=float, default=MIN_COVERAGE,
                    help=f"fail below this coverage (default {MIN_COVERAGE:.0%})")
    ap.add_argument("--audio", help="optional narration file name to record in the JSON")
    ap.add_argument("--audio-ms", type=int, default=0, help="optional narration length in ms")
    ap.add_argument("--scene-windows", help="optional JSON file of lesson scene windows, copied in verbatim")
    ap.add_argument("--json-report", help="optional path for the machine-readable report")
    args = ap.parse_args()

    started = time.time()
    page, plate = load_pair(args.page, args.plate)
    shape = page.shape[:2]
    raw = crayon_difference(page, plate)          # every pixel that differs
    crayon_px = int(raw.sum())
    if crayon_px == 0:
        raise SystemExit("page and plate are identical: nothing is drawn on the page")
    if crayon_px > MISREGISTER_FRACTION * raw.size:
        raise SystemExit(
            f"the difference covers {crayon_px / raw.size:.0%} of the frame, so page and plate "
            "are not registered: same sheet, same light, same camera position"
        )
    mask = build_mask(raw)                        # cleaned: what the tracer follows
    dist = cv2.distanceTransform(raw.astype(np.uint8), cv2.DIST_L2, 5)

    strokes = trace_passes(page, mask, dist)
    strokes = fill_leftovers(page, mask, dist, strokes, shape, raw)
    groups = group_strokes(strokes, mask, shape)

    covered = np.zeros(shape, np.uint8)
    for s in strokes:
        paint(covered, s["_poly"], s["width"])
    covered = covered > 0
    coverage = float((covered & raw).sum()) / crayon_px
    spill = float((covered & ~raw).sum()) / max(1, int(covered.sum()))
    composite = np.where(covered[..., None], page, plate)
    error = np.abs(composite.astype(np.int16) - page.astype(np.int16)).max(axis=2)
    diff_px = int((error > DIFF_THRESHOLD).sum())

    duration_ms = args.duration_ms or max(8000, GROUP_MS * len(groups))
    plan = pace(groups, raw, shape, duration_ms)

    strokes.sort(key=lambda s: (s["t0_ms"], s["kind"] == "fill"))
    group_order = {name: number for number, (name, _, _) in enumerate(plan)}
    out_strokes = []
    counts: dict[str, int] = {}
    for index, s in enumerate(strokes):
        counts[s["_group"]] = counts.get(s["_group"], 0) + 1
        out_strokes.append({
            "i": index,
            "parent": group_order[s["_group"]],
            "group": s["_group"],
            "kind": s["kind"],
            "path": s["path"],
            "width": s["width"],
            "color": s["colour"],
            "t0_ms": s["t0_ms"],
            "t1_ms": s["t1_ms"],
        })

    document = {
        "page": {"image": os.path.basename(args.page), "plate": os.path.basename(args.plate),
                 "width": int(page.shape[1]), "height": int(page.shape[0])},
        "duration_ms": int(duration_ms),
        "note": ("one path per crayon pass. Passes are traced along the crayon itself and widened so "
                 "neighbouring passes meet; fill passes cover leftover speckle. The app draws the page "
                 "through this mask over the plate, so a path over blank paper shows the plate."),
        "groups": {name: {"strokes": counts.get(name, 0), "start_s": round(start / 1000, 2),
                          "end_s": round(end / 1000, 2)}
                   for name, start, end in plan},
        "strokes": out_strokes,
    }
    if args.audio:
        document["audio"] = {"file": args.audio, "duration_s": round(duration_ms / 1000, 2),
                             "total_ms": int(duration_ms)}
    if args.scene_windows:
        with open(args.scene_windows, encoding="utf-8") as handle:
            document["scene_windows"] = json.load(handle)

    payload = json.dumps(document, ensure_ascii=False, indent=1)
    report = {
        "page": args.page, "plate": args.plate, "out": args.out,
        "crayon_px": crayon_px, "coverage": round(coverage, 5), "spill": round(spill, 4),
        "strokes": len(out_strokes), "groups": len(plan),
        "file_bytes": len(payload.encode("utf-8")), "final_diff_px": diff_px,
        "seconds": round(time.time() - started, 1), "duration_ms": duration_ms,
    }

    if coverage < args.min_coverage:
        print(json.dumps(report, indent=1))
        if args.json_report:
            with open(args.json_report, "w", encoding="utf-8") as handle:
                json.dump(report, handle, indent=1)
        print(f"FAIL: the mask reaches {coverage:.2%} of the crayon, below {args.min_coverage:.2%}. "
              f"Nothing written to {args.out}.", file=sys.stderr)
        return 1

    with open(args.out, "w", encoding="utf-8") as handle:
        handle.write(payload)

    if args.proof:
        cv2.imwrite(args.proof, np.hstack([page, composite]))

    print(json.dumps(report, indent=1))
    if args.json_report:
        with open(args.json_report, "w", encoding="utf-8") as handle:
            json.dump(report, handle, indent=1)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
