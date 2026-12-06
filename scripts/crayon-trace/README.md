# Crayon page tracer

Turns a photographed crayon page into the stroke JSON the lesson app draws.

The app puts the plate (the blank sheet) underneath and the page on top, and the
strokes are the mask that lets the page through. So a path that strays onto blank
paper reveals the same paper the plate already shows and nobody can see it, while
crayon the mask never reaches is crayon the learner never sees. That is why the
tracer pushes coverage up and does not try to keep the mask tight.

## One command

```bash
python3 scripts/crayon-trace/trace_page.py \
  --page  path/to/page.png \
  --plate path/to/plate.png \
  --out   path/to/strokes.json
```

It prints a report, writes the JSON, and exits non-zero if the mask covers less
than `--min-coverage` (99% by default). Nothing else to run.

Useful extras: `--proof out.png` writes the page beside the final composite so
you can look at what the app will end on; `--duration-ms` sets the drawing length
(default 1200 ms per drawn object); `--audio NAME` and `--scene-windows FILE` copy
the lesson-side keys into the same file; `--json-report FILE` saves the report.

## Command line and exit behaviour

This is the exact string to wire in, with absolute paths:

```
python3 scripts/crayon-trace/trace_page.py --page <page.png> --plate <plate.png> --out <strokes.json>
```

**Exit 0**: `--out` is written and one JSON report is printed on stdout.
**Exit 1**: nothing is written to `--out`. The reason is on stderr, and the run
fails in one of these ways:

| exit | stderr | when |
|---|---|---|
| 1 | `cannot read page image: ...` | the page path is wrong or not an image |
| 1 | `cannot read plate image: ...` | the plate path is wrong or not an image |
| 1 | `page and plate are identical: nothing is drawn on the page` | the two files are the same shot |
| 1 | `page is WxH and plate is WxH; the two photographs must share an aspect ratio ...` | different framing; the plate is not stretched to fit |
| 1 | `the difference covers N% of the frame, so page and plate are not registered ...` | different sheet, different light, or a different camera position |
| 1 | `FAIL: the mask reaches N% of the crayon, below 99%. Nothing written to <out>.` | the trace ran but missed crayon |

A run that exits 1 leaves no partial file behind, so a caller can treat the exit
code as the whole contract: `0` means `--out` exists and passed the gate. The
report is printed on stdout in every case except the four guards, which stop
before tracing and print only the message.

## What the two photographs must satisfy

The mask is the pixel difference between page and plate, so anything that differs
between the two photographs and is not crayon becomes strokes.

- **Same sheet, same camera position, same light, same resolution.** Shoot the
  plate first, then draw, then shoot the page without moving the camera or the
  paper. A hand-held reshoot is fine if the framing is identical; a different
  framing is not.
- **Do not rescale.** If the two images differ in size the plate is rescaled to
  the page, but that resampling puts a 1-2 px halo on every edge and the torn
  sheet edge enters the mask. Measured on one page: a plate at half the page's
  resolution gave a mask of 31,535 px where the same page against a matched plate
  gave 5,618 px, and 3,917 strokes where it should have been 441.
- **No shadow drift between the two shots.** A moving window shadow is a large
  soft difference and will be traced as if it were drawn.
- **The plate must be the same paper.** A different sheet has a different edge
  and a different grain.
- Any format OpenCV reads, colour, both the same aspect ratio. The sheet must be
  in the same place in both frames.

Two checks run before tracing: an identical pair fails with "nothing is drawn on
the page", and a difference covering more than 55% of the frame fails with "page
and plate are not registered".

## The trap: a reshoot that moves the paper

The guards above catch a pair that is obviously wrong. They do not catch the
common one. If the paper sits in a different place in the two shots, or the plate
is a different sheet, the difference stops being the crayon and becomes the torn
edge of the paper, the grain and the shadow. The tracer cannot tell the
difference: it still reaches 100% of what it was given, the gate passes, the
report looks healthy, and the file is wrong. On the water-cycle sheet a
half-resolution plate was enough to do this.

Two checks catch it before anyone wires the file:

- **Look at a mid-frame, not the end.** Render the strokes up to half the
  duration and look at it. A correct trace shows part of the drawing. A
  misregistered one shows a rectangle of the sheet's edge filling in first, which
  is unmistakable once you look and invisible in the report.
- **Compare the mask's pixel count with the same pair at matched resolution.**
  The measured signature is a factor of 5.6: 31,535 px when the plate was half
  the page's resolution, 5,618 px for the same page at matched resolution. A
  sparse drawing reporting tens of thousands of crayon pixels is telling you the
  two photographs disagree, not that the drawing is rich.

The report prints `crayon_px` for exactly this comparison.

## Output

```json
{
  "page":   {"image": "page.png", "plate": "plate.png", "width": 720, "height": 1280},
  "duration_ms": 77550,
  "note":   "one path per crayon pass ...",
  "groups": {"c01": {"strokes": 822, "start_s": 0.0, "end_s": 7.23}, "...": {}},
  "strokes": [
    {"i": 0, "parent": 0, "group": "c01", "kind": "pass",
     "path": "M 92 194 L 91 193", "width": 3.8, "color": "#ecdabf",
     "t0_ms": 0, "t1_ms": 3}
  ]
}
```

- `path` is an SVG path in page pixels; `width` is the stroke width in page pixels.
- `kind` is `pass` (traced along the crayon) or `fill` (a short pass over crayon
  speckle no pass reached).
- `group` is one drawn object; `parent` is that group's ordinal.
- `t0_ms`/`t1_ms` are the stroke's slot, in order, with no gaps.
- `color` is the mean of the darker half of the crayon under the path.

## The gate

The file is refused below 99% coverage. The number that matters is coverage of
the crayon; spill onto blank paper costs nothing in this design, and the report
prints both so the trade is visible.

The final-frame diff is printed too. Note that it is a restatement of coverage,
not an independent check: once every crayon pixel is covered, the composite is the
page by construction. What it does catch is a stroke drawn in the wrong place,
because that shows page where the page has paper.

## Measured

| page | resolution | paths | file | coverage | final diff | time |
|---|---|---|---|---|---|---|
| water-cycle page | 720x1280, matched plate | 9,174 | 1.66 MB | 100% | 0 px | 3.8 s |
| water-cycle page (hand-tuned file, for comparison) | same | 7,184 | 1.13 MB | 100% | 3 px | manual |
| page v2 draft, plate at half resolution | 720x1280 page, 360x640 plate | 3,917 | 0.70 MB | 100% | 0 px | 1.5 s |
| page v2 draft, both at plate resolution | 640x360 | 441 | 74 KB | 100% | 0 px | 0.3 s |

Same constants on both pages; nothing was tuned per page.

## What it does not do

- **It does not name elements or set narration windows.** Groups are the objects
  the crayon makes (connected crayon, with speckle folded into its nearest
  object); on the water-cycle page that is 10 groups where the hand-built file had
  7 named ones. The lesson step still maps groups to narration windows.
- **It does not guarantee a new outline in every ten seconds.** Time follows the
  crayon each stroke newly shows, so what the learner sees grows steadily and the
  pen never idles, but which object is being drawn when follows the group order
  (top of the page first). Narration-aligned ordering is the lesson step.
- **It does not decide colours by name.** `color` is sampled, not classified.
- **It does not add anything to the page.** The reveal shows what is in the
  photograph; a new element means a new photo of the sheet.

## Constants

They are properties of crayon on paper, not of a page. They were set on two pages
and are not expected to need changing.

| constant | value | what it does |
|---|---|---|
| `DIFF_THRESHOLD` | 18 | per-channel max difference that counts as crayon |
| `OPEN_PX`, `CLOSE_PX` | 2, 3 | despeckle before tracing |
| `MIN_COMPONENT_PX` | 40 | drop specks smaller than this |
| `WIDTH_SCALE` | 1.6 | pass width as a multiple of the crayon's own width |
| `FILL_MIN_W`, `FILL_MAX_W` | 14, 20 | bounds on a fill pass |
| `MIN_COVERAGE` | 0.99 | the gate |
| `SEED_FRACTION` | 0.01 | a component this big is an object in its own right |
| `MERGE_PX` | 70 | speckle this close belongs to that object |
| `MIN_GROUP_SHARE` | 0.005 | groups smaller than this fold into their neighbour |
