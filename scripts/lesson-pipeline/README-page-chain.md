# The stages I own in the page chain

The chain is: sheet (page + plate) -> tracer -> strokes -> **these stages** -> the four files the app
loads. Nothing here draws and nothing here invents an object.

In order:

| stage | what it does | needs |
| --- | --- | --- |
| `name_parts.py` | gives each stroke the name of the part it belongs to | the sheet's palette and page |
| `order_passes.py` | orders each part's passes along the crayon | nothing |
| `retime_strokes.py` | puts the strokes on the narration's clock | narration windows, group-to-beat map |
| `assign_groups.py` | checks the assignment before anything ships | narration windows, the sheet's draw order |
| `build_page_chain.py` | runs the chain and emits the four files | all of the above |

`name_parts.py` and `order_passes.py` are optional: a sheet whose tracer groups already carry the
lesson's names can go straight to `retime_strokes.py`, and a part that fills evenly does not need
re-ordering. Everything else is required.

`order_passes.py` has to run **before** `retime_strokes.py`. Run on an already-timed file it changes
nothing a learner sees: every time is kept and the frame at any moment is identical, because the app
decides what is visible from `t0_ms` alone and the order only decides which pass gets which slot.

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

## 5. name_parts.py: the parts by name, not by connected crayon

    python3 name_parts.py --strokes traced.json --parts parts.json --page page.png --out named.json

The tracer groups by connected crayon. On the 1-1 sheet ("العظام والعضلات في حركة الذراع") that gave
four groups for the title's four words and **one** group holding the arm, the muscle and the arrow
together, because on that sheet they touch. Grouping by connection cannot separate them, so the names
come from the sheet's own palette: each part declares its colours and, where two parts share one, a
region in page fractions.

The colour comes from the page, not from the stroke. A thin crayon strand is mostly paper, so the
tracer's own sample of it drifts light and grey, and light grey sits closer to blue than to pencil: on
the first run of this sheet that put 1,512 arrow strokes into the muscle, and the arrow started
drawing itself in the middle of the muscle's window. Reading the most saturated inked pixel beside the
stroke instead, and comparing colours in hue-saturation-value so a dark ochre strand is not mistaken
for pencil, fixed it. Same stage, same inputs, 3,600 strokes in the muscle and none of them on the
arrow.

Measured on the 1-1 sheet at 720x1080: title 1,170 strokes, arm 22,609, muscle 3,600, arrows 381,
nothing unassigned. It fails above 2% unassigned strokes, and it fails if a declared part gets no
strokes at all, because either means the palette does not describe the sheet.

## 6. order_passes.py: fill a part the way a hand fills it

    python3 order_passes.py --strokes named.json --out ordered.json --cell 24 --start top-left

The tracer emits passes in the order of its own traversal, so a filled area revealed on the clock
shows holes that close later: at 25 s the 1-1 muscle was patchy while the arm was continuous. Two
cheap re-orderings were tried first and both looked worse than the tracer's own order: a banded sweep
left a white hole inside the arm where the sweep had passed but the fill passes had not, and a
Hilbert curve order split the arm with a vertical white gap.

What works is a greedy nearest-neighbour chain inside each part: start at the part's top-left corner,
then always take the nearest pass not yet drawn, so consecutive passes are close and the part fills in
a compact region that grows. It changes order only: same strokes, same geometry, widths, colours and
times; the stroke multiset is checked and the stage refuses to write if it changed.

Measured on the shipped water-cycle page, 7,184 strokes in 0.14 s, mean jump between consecutive
passes before and after:

| part | strokes | mean jump before | after | worst before | after |
| --- | --- | --- | --- | --- | --- |
| sea | 2,341 | 39.1 px | 7.7 px | 660 px | 616 px |
| cloud | 1,310 | 23.7 | 8.7 | 252 | 196 |
| title | 1,190 | 33.4 | 12.1 | 555 | 445 |
| arrow_up | 890 | 25.2 | 9.0 | 357 | 174 |
| sun | 790 | 30.4 | 9.9 | 367 | 187 |
| rain | 384 | 24.3 | 12.4 | 171 | 233 |
| arrow_down | 279 | 31.2 | 11.2 | 216 | 165 |

The worst jump stays large for parts with disconnected lobes (the sea wraps the page), which is
honest: a chain that visits every pass of a part must cross the gap between its lobes once.

## 7. The draw-order gate

The first version of the gate required the title to be drawn in the last beat, which was true of the
water-cycle page and false of the 1-1 sheet, where the title is written first. It now takes the
sheet's own draw order (`--draw-order title,arm,muscle,arrows`) and fails only when the beats draw a
later part before an earlier one, or leave a part undrawn.

The water-cycle's real order is `sun, sea, arrow_up, rain, cloud, arrow_down, title`: rain is drawn
from 30.5 s and the cloud from 44.6 s, which is not the order the parts read in on the page. Both the
shipped file and the re-ordered file pass the gate with that order, which is the check that ordering
passes does not disturb the assignment.

## A note on the parsers

`name_parts.py` and `page_check.py` read path data as M/L coordinate pairs, which is what the tracer
emits (`M x y L x y`). A tracer that emitted curves would still draw correctly in the app - SVG
renders them - while these two scripts would silently misread the geometry. Check the path commands
before trusting either on a new tracer.

## 8. Measured on the 1-1 sheet

The same chain, run on the new centred 1-1 pair at 720x1080, one pass, lossless:

- tracer: 27,760 strokes, coverage 100%, spill 23.1%, 7 groups, 10.7 s, 5.19 MB of stroke JSON
- name_parts: title 1,170, arm 22,609, muscle 3,600, arrows 381, nothing unassigned
- order_passes: mean jump between passes, arm 156.1 -> 1.5 px, muscle 50.3 -> 1.7, title 26.5 -> 3.0,
  arrows 35.8 -> 4.0
- gate: pass, with the sheet's draw order `title,arm,muscle,arrows` and the assignment
  title b1, arm b2-b3, muscle b4-b5, arrows b6, b7 talking only
- the four files: strokes.json 3.84 MB, gzip 474 KB; page.webp 151 KB; plate.webp 33 KB; about 660 KB
  transferred
- frames: 25 s shows the title and the arm finished and the muscle a fifth drawn, 36 s the muscle
  nearly solid, the end frame the whole sheet at 99.8% of the crayon visible
