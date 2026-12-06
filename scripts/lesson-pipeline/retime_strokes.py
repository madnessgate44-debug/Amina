#!/usr/bin/env python3
"""Put the tracer's strokes on the narration's clock.

The tracer draws in its own time: on the water-cycle page it spaces the objects over 13.2 s,
because it knows nothing about the voice. The lesson's narration is 77.55 s. Shipped as they come
out, the page would finish drawing in the first fifth of the lesson and then sit still.

This stage takes the mapping from a drawn group to the beat that talks about it and rewrites every
stroke's slot inside that beat's window, keeping each group's own drawing order and keeping the pen
moving: strokes are spread evenly across the window and each one lasts a little longer than its
slot, so consecutive strokes overlap instead of blinking.

  python3 retime_strokes.py --strokes traced.json --narration narration.json --map map.json --out strokes.json

map.json:  {"groups": {"c11": "s03", "c07": ["s07", "s08"]}}   a group may span several beats.

It refuses to write when a group in the strokes has no beat, a beat id is not in the narration, or a
stroke would land outside the narration.
"""
import argparse
import json
import sys
from pathlib import Path


def stop(msg):
    print(f"STOP {msg}")
    sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--strokes", required=True)
    ap.add_argument("--narration", required=True)
    ap.add_argument("--map", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--min-ms", type=int, default=40, help="shortest slot a stroke gets")
    args = ap.parse_args()

    sheet = json.loads(Path(args.strokes).read_text(encoding="utf-8"))
    narration = json.loads(Path(args.narration).read_text(encoding="utf-8"))
    mapping = json.loads(Path(args.map).read_text(encoding="utf-8"))["groups"]
    windows = narration["windows"]
    total = narration["audio"]["total_ms"]

    groups = {}
    for s in sheet["strokes"]:
        groups.setdefault(s.get("group") or "?", []).append(s)

    missing = [g for g in groups if g not in mapping]
    if missing:
        stop(f"no beat assigned for group(s): {', '.join(sorted(missing))}")
    bad = sorted({b for beats in mapping.values() for b in (beats if isinstance(beats, list) else [beats])
                  if b not in windows})
    if bad:
        stop(f"beat id(s) not in the narration: {', '.join(bad)}")

    report = []
    for g, strokes in groups.items():
        beats = mapping[g] if isinstance(mapping[g], list) else [mapping[g]]
        t0 = windows[beats[0]][0]
        t1 = windows[beats[-1]][1]
        n = len(strokes)
        span = t1 - t0
        slot = span / n
        for i, s in enumerate(strokes):
            a = int(round(t0 + i * slot))
            b = int(round(min(t1, a + max(args.min_ms, slot * 1.3))))
            if b <= a:
                b = min(t1, a + args.min_ms)
            s["t0_ms"] = a
            s["t1_ms"] = b
        report.append((g, beats, n, t0, t1, slot))

    outside = [s for s in sheet["strokes"] if s["t0_ms"] < 0 or s["t1_ms"] > total]
    if outside:
        stop(f"{len(outside)} strokes land outside the narration")

    sheet["duration_ms"] = total
    sheet.setdefault("audio", {})
    sheet["audio"] = {**sheet["audio"], "file": narration["audio"]["file"],
                      "duration_s": narration["audio"]["duration_s"], "total_ms": total}
    sheet["timing"] = "retimed to the narration windows"
    Path(args.out).write_text(json.dumps(sheet, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

    print(f"{args.out}: {len(sheet['strokes'])} strokes over {total/1000:.2f} s")
    for g, beats, n, t0, t1, slot in sorted(report, key=lambda r: r[3]):
        print(f"  {g:<6} {n:>6} strokes  {t0/1000:>6.2f} to {t1/1000:>6.2f} s  "
              f"({', '.join(beats)}, {slot:.1f} ms a stroke)")


if __name__ == "__main__":
    main()
