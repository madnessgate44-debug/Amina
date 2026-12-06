#!/usr/bin/env python3
"""Assign the sheet's crayon groups to the lesson's narration beats, and refuse a bad assignment.

A lesson page is one sheet. The sheet's strokes are grouped by the drawn object (sun, sea, cloud,
title). The narration is a sequence of beats with absolute windows. This stage says which group is
drawn during which beat, and it fails loudly instead of shipping a page where a group is never
drawn or drawn in two separate stretches.

Rules, learned from the shipped water-cycle page rather than invented:
- a group may be drawn across several beats (the sea is drawn while the voice talks about clouds);
  what it may not do is stop and start again, so a group's beats must be contiguous;
- a stroke that lands in the pause between two beats belongs to the beat before it, because the
  drawing carries on through the pause;
- a beat that draws nothing is allowed and is reported as talking only, not failed.

Two ways in:

  --from-strokes STROKES.json   measure the assignment from the strokes themselves: every stroke
                                carries t0_ms, so the beat whose window contains it owns it. This is
                                what the tracer's output supports today.
  --from-map MAP.json           read an assignment someone wrote: {"beats":[{"id","window","groups"}]}
                                and validate it.

Exit code 1 means the page must not ship.

  python3 assign_groups.py --from-strokes wc_strokes.json --narration narration.json --out assignment.json
"""
import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path


def fail(problems):
    for p in problems:
        print(f"  FAIL {p}")
    sys.exit(1)


def load_narration(path):
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    beats = [{"id": b, "t0": d["windows"][b][0], "t1": d["windows"][b][1], "groups": [],
              "strokes": 0, "strokes_in_pause": 0}
             for b in d["order"]]
    return d, beats


def owner_of(beats, t):
    """The beat whose window holds t, else the last beat that started before it (drawing through a pause).

    Returns (beat, in_pause)."""
    for b in beats:
        if b["t0"] <= t < b["t1"]:
            return b, False
    before = [b for b in beats if b["t0"] <= t]
    return (before[-1], True) if before else (None, False)


def from_strokes(strokes_path, beats):
    sheet = json.loads(Path(strokes_path).read_text(encoding="utf-8"))
    strokes = sheet["strokes"]
    groups_in_sheet, seen = [], set()
    for s in strokes:
        g = s.get("group") or "ungrouped"
        if g not in seen:
            seen.add(g)
            groups_in_sheet.append(g)
    outside = []
    for s in strokes:
        b, in_pause = owner_of(beats, s.get("t0_ms", 0))
        if b is None:
            outside.append(s)
            continue
        g = s.get("group") or "ungrouped"
        if g not in b["groups"]:
            b["groups"].append(g)
        b["strokes"] += 1
        if in_pause:
            b["strokes_in_pause"] += 1
    return sheet, groups_in_sheet, outside


def from_map(map_path, beats):
    m = json.loads(Path(map_path).read_text(encoding="utf-8"))
    by_id = {b["id"]: b for b in beats}
    problems = []
    for entry in m["beats"]:
        b = by_id.get(entry["id"])
        if not b:
            problems.append(f"map names a beat the narration does not have: {entry['id']}")
            continue
        if entry.get("window") and list(entry["window"]) != [b["t0"], b["t1"]]:
            problems.append(f"{entry['id']}: map window {entry['window']} != narration window {[b['t0'], b['t1']]}")
        seen=[]
        for g in entry.get("groups") or []:
            if g not in seen:
                seen.append(g)
        b["groups"] = seen
    if problems:
        fail(problems)
    return list(m.get("groups") or [])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--from-strokes")
    ap.add_argument("--from-map")
    ap.add_argument("--narration", required=True)
    ap.add_argument("--draw-order", help="the sheet's own draw order, comma separated, e.g. title,arm,muscle,arrows")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    if not (args.from_strokes or args.from_map):
        raise SystemExit("give --from-strokes or --from-map")

    narration, beats = load_narration(args.narration)
    outside = []
    if args.from_strokes:
        sheet, groups_in_sheet, outside = from_strokes(args.from_strokes, beats)
        total_strokes = len(sheet["strokes"])
    else:
        groups_in_sheet = from_map(args.from_map, beats)
        total_strokes = None

    problems = []
    assigned = [g for b in beats for g in b["groups"]]
    missing = [g for g in groups_in_sheet if g not in assigned]
    if missing:
        problems.append(f"on the sheet but never drawn: {', '.join(missing)}")
    unknown = sorted({g for g in assigned if groups_in_sheet and g not in groups_in_sheet})
    if unknown:
        problems.append(f"assigned but not on the sheet's group list: {', '.join(unknown)}")

    spans = defaultdict(list)
    for i, b in enumerate(beats):
        for g in b["groups"]:
            spans[g].append(i)
    for g, idx in spans.items():
        if idx != list(range(min(idx), max(idx) + 1)):
            drawn = ", ".join(beats[i]["id"] for i in idx)
            problems.append(f"group '{g}' is drawn, stops, then comes back: {drawn}")

    if args.draw_order:
        order = [g.strip() for g in args.draw_order.split(",") if g.strip()]
        firsts = {}
        for i, b in enumerate(beats):
            for g in b["groups"]:
                firsts.setdefault(g, i)
        seen = [(g, firsts[g]) for g in order if g in firsts]
        for (g1, i1), (g2, i2) in zip(seen, seen[1:]):
            if i2 < i1:
                problems.append(f"the sheet draws {g1} before {g2}, but the beats draw {g2} first "
                                f"({beats[i2]['id']} against {beats[i1]['id']})")
        undrawn = [g for g in order if g not in firsts]
        if undrawn:
            problems.append(f"in the sheet's draw order but never drawn: {', '.join(undrawn)}")
    for a, b in zip(beats, beats[1:]):
        if b["t0"] < a["t1"]:
            problems.append(f"windows overlap: {a['id']} ends {a['t1']} but {b['id']} starts {b['t0']}")
    if outside:
        problems.append(f"{len(outside)} strokes fall before the first beat or after the last")

    quiet = [b["id"] for b in beats if not b["groups"]]
    out = {
        "audio": narration["audio"],
        "lead_ms": narration["lead_ms"],
        "gap_ms": narration["gap_ms"],
        "groups_on_sheet": groups_in_sheet,
        "beats": beats,
        "strokes_total": total_strokes,
        "strokes_outside_windows": len(outside),
        "talking_only_beats": quiet,
    }
    Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"{args.out}: {len(beats)} beats, {len(groups_in_sheet)} groups on the sheet, "
          f"{total_strokes if total_strokes is not None else '-'} strokes")
    for b in beats:
        pause = f" ({b['strokes_in_pause']} in the pause)" if b.get("strokes_in_pause") else ""
        print(f"  {b['id']} {b['t0']:>6} to {b['t1']:>6} ms  {b['strokes']:>5} strokes{pause}  {', '.join(b['groups']) or '-'}")
    if quiet:
        print(f"  talking only (draws nothing): {', '.join(quiet)}")
    if problems:
        fail(problems)
    print("  gate: pass")


if __name__ == "__main__":
    main()
