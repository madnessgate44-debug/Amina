# The stages I own in the page chain

The chain is: sheet (page + plate) -> tracer -> strokes -> **these stages** -> the four files the app
loads. Nothing here draws and nothing here invents an object.

The tracer draws in its own clock: on the water-cycle page it spaces the objects over 13.2 s, while
the lesson's narration runs 77.55 s. Shipped as they come out, the page would finish drawing in the
first fifth of the lesson and then sit still, so the strokes are retimed into the narration windows
before they ship.

## 1. join_narration.py: one track, one clock

    python3 join_narration.py --audio-dir <per-beat wavs> --out <dir>
    python3 join_narration.py --beats-json beats.json --audio-dir <dir> --out <dir>

Writes `narration.wav` (24 kHz mono PCM) and `narration.json` with the absolute window of every beat.
Defaults are the ones the shipped water-cycle page uses: 1.5 s lead, 450 ms gap.

Every TTS beat arrives padded with about 0.2 s of silence at the head and 0.9 s at the tail. The
stage measures the speech at -45 dB, keeps 100 ms before it and 200 ms after it, then applies the
gap. Without that trim the gap between two sentences is 1.5 s of dead air instead of 0.75 s.

Measured on three lessons' own audio: 1-1 removed 5.76 s of dead air, 4-2 removed 5.07 s, 8-1
removed 4.89 s, and in all 19 beats the kept slice still holds the source's audible head and tail at
-60 dB. The m4a conversion (`-c:a aac -b:a 64k -ac 1`) is 8 KB per second and decodes with no clock
shift.

## 2. assign_groups.py: which group is drawn during which beat

    python3 assign_groups.py --from-strokes strokes.json --narration narration.json --out assignment.json
    python3 assign_groups.py --from-map map.json --narration narration.json --out assignment.json

`--from-strokes` measures the assignment from the strokes themselves: each stroke carries `t0_ms`,
so the beat whose window holds it owns it. `--from-map` validates an assignment written by hand.

The rules came from the shipped water-cycle page, not from taste:

- a group may be drawn across several beats; what it may not do is stop and start again, so its
  beats must be contiguous;
- a stroke in the pause between two beats belongs to the beat before it, because the drawing carries
  on through the pause (390 of the water-cycle's 7,184 strokes land there);
- a beat that draws nothing is allowed and reported as talking only, not failed;
- the sheet's title group must be drawn in the last beat.

The gate fails loudly on: a group on the sheet that is never drawn, a group that comes back after
stopping, a group assigned that is not on the sheet's list, a title that is not last, overlapping
windows, and strokes outside the lesson's whole span. The shipped page passes; five broken variants
of it each fail with exit 1.

## 4. retime_strokes.py: put the tracer's strokes on the narration's clock

    python3 retime_strokes.py --strokes traced.json --narration narration.json --map map.json --out strokes.json

`map.json` says which beat talks about which drawn group: `{"groups": {"c11": "s03", "c07": ["s07","s08"]}}`.
A group may span several beats. Every stroke keeps its place in its group's own drawing order and
gets a slot inside the assigned window, each stroke lasting a little longer than its slot so the pen
does not blink between passes. It refuses to write if a group has no beat, a beat is not in the
narration, or a stroke would land outside it.

### Worked example: the tracer's groups against the named elements

The tracer's groups are connected crayon objects, not the named elements the narration talks about.
On the water-cycle page it finds 11 groups where the hand-built file had 7 named ones. Measured by
pixel overlap, each tracer group with the named group it mostly sits inside:

| tracer group | strokes | named element | share of its pixels inside |
| --- | --- | --- | --- |
| c01 | 197 | sun | 98% |
| c02 | 1,146 | sun | 81% |
| c03 | 664 | title | 70% |
| c04 | 124 | title | 99% |
| c05 | 699 | title | 74% |
| c06 | 1,489 | arrow_up | 59% |
| c09 | 901 | arrow_up | 59% |
| c07 | 4,289 | cloud | 77% |
| c08 | 269 | rain | 90% |
| c10 | 656 | arrow_down | 39% |
| c11 | 8,554 | sea | 94% |

So one named element can be several groups (the title is three, the sun two, the up arrow two), and
the map file is where a lesson's judgement goes: group to the beat that talks about it, then retime.

The gate's unit is the named element, not the tracer group: several groups may be drawn in the same
beat, and a beat may draw nothing at all (the water-cycle's first beat is talking only).

### Trace the lossless sheet pair, never the shipped WebP

On the shipped water-cycle pair (WebP, quality 92) the tracer still reports 100% coverage and
correct geometry, so the report looks healthy, and the file is wrong. Measured on that pair:
18,988 strokes and a 3.58 MB file, against 9,174 paths on the lossless originals. Re-encoding the
same pair to PNG does not help (20,159 strokes), so it is the lossiness, not the container.

The symptom is visible, and it is the one to look for: **pale rectangular or soft bands on the
half-drawn page**, a vertical smear beside an object or a wash across the middle, where the
finished page has plain paper. They are there because a lossy pair differs in more than the crayon:
paper texture and the light gradient between the two shots clear the difference threshold and get
traced as faint crayon. On the water-cycle pair, 22.6% of everything the tracer called crayon is a
difference of only 18 to 25 levels out of 255, which is exactly where paper and light live.

**Report spill next to coverage, always.** Coverage says the page completes; spill says how much of
what you drew was not crayon. On the lossy water-cycle pair: coverage 100%, spill 69.4%. On a
lossless pair the two numbers should look very different, and if spill stays high while the picture
looks clean, the pair is still not the same photograph.
