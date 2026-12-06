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

The tracer's groups are connected crayon objects, not the named elements the narration talks about.
On the water-cycle page the tracer finds 11 groups where the hand-built file had 7 named ones, and
the mapping by pixel overlap is: c01+c02 = sun, c03+c04+c05 = title, c06+c09 = arrow_up, c07 = cloud,
c08 = rain, c10 = arrow_down, c11 = sea. So a named element can be several groups, and the mapping
file is where a lesson's judgement goes.

Trace the lossless sheet pair, not the app's WebP. On the shipped water-cycle pair (WebP, quality 92)
the tracer still reaches 100% coverage with correct geometry, but it reports 18,988 strokes and a
3.6 MB file instead of the 9,174 paths measured on the lossless originals, because the compression
noise differs between the two images and reads as crayon. Re-encoding that pair to PNG does not help
(20,159 strokes); only the lossless pair does.
