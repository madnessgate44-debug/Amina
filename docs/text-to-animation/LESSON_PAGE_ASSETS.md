# A lesson page the app draws itself

A lesson is a photographed page of crayon on paper, drawn on screen in step with the narration. No
video file. The app reveals the finished page through a mask whose strokes open on the narration's
own clock, so the crayon that appears is the crayon that was photographed, pixel for pixel.

## What the render side ships, per page

| file | what it is | format and size |
| --- | --- | --- |
| page | the finished page: paper, wood, all the crayon | WebP, quality 92, 720x1280 (about 280 KB) |
| plate | the same photograph with no crayon on it | WebP, quality 92, 720x1280 (about 210 KB) |
| narration | the lesson's voice, one file for the whole page | m4a, AAC 64k mono (about 620 KB for 78 s) |
| strokes | the drawing order and the timing | JSON (about 900 KB, 110 KB gzipped) |

The plate and the page must be the same shot, aligned to the pixel, so that the only difference
between them is the crayon. Everything that shows through the mask is the page's own pixels.

### The stroke file

```json
{
  "page": { "image": "wc_page.webp", "plate": "wc_page_plate.webp", "width": 720, "height": 1280 },
  "audio": { "file": "wc_narration.m4a", "duration_s": 77.55, "total_ms": 77550 },
  "strokes": [
    { "i": 0, "group": "sun", "path": "M 39 294 L 42 294 L 44 292", "width": 11.8,
      "t0_ms": 1500, "t1_ms": 1560 }
  ]
}
```

- `path` is an SVG path in page pixels, one per stroke, in drawing order.
- `width` is the stroke's width in page pixels, and it has to match the crayon's own width.
- `t0_ms`/`t1_ms` are milliseconds from the start of the narration.
- The handwritten title is strokes like everything else, so it is written on at the end.

## The one number that matters: coverage

The mask only ever reveals crayon. Anything the strokes never reach stays as the plate, so the page
is left looking like a line drawing of itself. The plate and the page are the same photograph, so a
stroke that spills onto blank paper reveals blank paper and nobody sees it. Spill is free, coverage
is everything.

Check it before shipping a page: rasterise every stroke at its width onto a 720x1280 canvas,
subtract the plate from the page to get the crayon, and measure how much of that crayon the strokes
reach. It should be above 99%. A first attempt with 141 strokes reached 22%: the sea was crest lines
with no fill, and the cloud was an outline.

A page of real crayon is about 6,000 to 7,000 short strokes. That is normal and it is cheap.

## What the app does with it

`src/components/lesson/PageDrawLesson.tsx`.

- The plate is at the bottom, the page is on top inside an SVG mask, one white path per stroke,
  with `pathLength={1}`, `strokeDasharray="1 1"` and `strokeDashoffset={1 - progress}`.
- The clock is the narration audio's `currentTime`, not a timer: a stall in the audio stalls the
  drawing, and a pause resumes both together. A page with no audio falls back to wall time.
- Strokes that share a window and a width animate identically, so they are merged into one path
  before they reach the DOM.
- The clock writes the dash offset straight onto the paths whose window is open. React never renders
  per frame, so a frame costs the same at 20 strokes and at 6,389.
- The page is cut into a 4x4 grid of tiles, each with its own mask over its own patch of the same
  photograph. One stroke then costs one patch instead of the whole page: a full-page mask held 21
  fps and the same mask split sixteen ways holds 60.
- When the last stroke's window closes, or the narration ends, whichever comes first, the mask is
  dropped and the page is simply the photograph, so a stroke that ends a millisecond early can never
  leave a piece of the drawing missing.

## Turning a delivery into what the app loads

The render side ships the formats above directly. If a page arrives as PNG and wav, convert it once
and commit the result:

```
node scripts/lesson-page-assets.mjs <srcDir> <outDir>
```

It emits WebP at quality 92 and AAC 64k mono, and rewrites the stroke file's own `page.image`,
`page.plate` and `audio.file` to the names it emitted, so the app always loads what is on disk. It
needs ffmpeg on PATH and it is not part of the build.

A lesson that weighs: 1.19 MB transferred, against 8.1 MB for the same page as PNG and wav.

## The words that are spoken

`wc_narration.transcript.json` beside the audio holds the sentence-by-sentence text with its
time window, and `wc_narration.transcript.md` is the same as a readable table. The wording is a
machine transcription of the shipped recording, not a script from the session that recorded it,
and the boundaries were placed by aligning it to the audio's own pauses (constant speaking rate
8.4-9.1 characters per second against an average of 8.8, so about 150 ms of slack per boundary).
Confirm the wording against the recording before quoting it as the lesson script.
