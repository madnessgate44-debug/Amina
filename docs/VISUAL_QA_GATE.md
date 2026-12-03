# Visual QA gate (Noor)

Nothing visual leaves this repository until it passes this gate. No diagram, no
frame, no clip, no screenshot of the app. The gate is a script, not a promise:
`scripts/visual_qa.py`. If it does not exit 0, the visual is not sent.

The owner's rule, in his words: **learn from the mistakes and put it in the
system so it does not repeat**, and **any animation must be made so that it
submits to the gate from the start, not corrected after**. So the renderer is
built to emit the geometry the gate needs on every frame; the gate is not
bolted on at the end.

## The gate runs before the clip exists

The gate is not a correction step at the end. `scripts/gate_clip.py` is the only
way a clip is produced: it encodes a candidate, runs `scripts/visual_qa.py` on
it, and copies it to its final path **only** when the gate exits 0. On failure it
deletes the candidate, prints `GATE: FAIL` and the reason, and exits non-zero.
No final mp4 exists unless the gate passed on that exact file.

The renderer is built the same way round: it emits the geometry the gate needs
(label boxes, leader lines, bubble, part boxes, hand position and target, mouth
value) on every frame as it draws, so the clip can be gated the moment it is
encoded. Motion is designed to pass, not repaired to pass.

## What failed before this gate existed

- A diagram whose "muscle" was a rounded rectangle. It was never compared to a
  real muscle, so nothing caught it.
- A speech bubble that covered a label. Nobody checked label boxes.
- A clip checked by eye on the first frame only. The defect was on frame 0 and
  in the layout, not in the middle of the clip.
- A character whose torso ended on a hard horizontal line, visible at phone
  size but easy to miss at 1080 px.

Each of those is now a failing check.

## The checks

### 1. Reference comparison (stills and clips)
Every visual is placed beside a real reference image at equal height, and the
comparison image is produced by `scripts/visual_qa.py`. Never by hand, never by
pasting two screenshots together. If a part of the visual claims to be anatomy,
the reference must be real anatomy. If it claims to be the app's own screen, the
reference is the app's own screenshot.

Output: `reference_compare.png` (visual | real reference | mobile panel).

### 2. Mobile width, 340 px
Every visual is rendered at 340 px wide, the width it will actually be seen at.
For a clip, **every frame** is rendered at 340 px (`mobile_340/`, plus
`mobile_sheet.png`). Any label smaller than 8 px tall at 340 px fails.

### 3. Label collisions, every frame
Per frame, with label boxes, leader lines and the speech bubble supplied by the
renderer:

- no label box may overlap another label box;
- no label box may overlap the speech bubble;
- no leader line may cross a label box (other than the label it starts from);
- no leader line may cross the speech bubble;
- no label may sit outside the frame.

Output: `label_collisions.png` (the worst frame, with every box, leader and the
bubble drawn, and the failures listed on the image).

### 4. Pointing hand lands on the part it names, every frame
When the character points at a labelled part, the renderer records the hand
position and the target part on every frame. The gate checks the hand is inside
that part's box or within 26 px of it. A hand pointing at empty space, or at a
different part than the label names, fails.

Two further rules:

- a frame may not name a target while the hand is still travelling. The renderer
  writes `"target": null` until the fingertip has landed; naming a part mid-reach
  is the defect this check exists to catch.
- a clip that contains a pointing beat must name a target on at least 10 frames
  (`MIN_POINT_FRAMES`), so a scene cannot pass by never naming anything. A clip
  with no pointing beat says so in `motion.json` (`"pointing_beat": false`);
  frames that do name a target are still checked one by one either way.

### 5. Audio sync
For clips, the renderer writes `motion.json` with the mouth value it drew on each
frame. The gate extracts the clip's own audio track, computes its envelope at the
clip's frame rate, and correlates the two. The best lag must be within 2 frames
(80 ms at 25 fps) and the correlation at least 0.55. Motion that does not belong
to its audio fails.

## How to run it

```bash
# still
python3 scripts/visual_qa.py \
  --visual artifacts/qa/lesson-diagram/still.png \
  --reference /downloads/noor-art/ref_biceps.png \
  --labels artifacts/qa/lesson-diagram/labels \
  --out artifacts/qa/lesson-diagram

# clip
python3 scripts/visual_qa.py \
  --visual artifacts/qa/lesson-clip/clip.mp4 \
  --reference /downloads/noor-art/ref_biceps.png \
  --labels artifacts/qa/lesson-clip/labels \
  --motion artifacts/qa/lesson-clip/motion.json \
  --out artifacts/qa/lesson-clip
```

Exit code 0 means pass. Any failure prints the frame number and the reason,
writes them into `label_report.json`, and prints a loud `GATE: FAIL` block on
stderr. A failed gate is a stop, not a warning.

## What the renderer must emit

For every frame, into `labels/fNNN.json`:

```json
{
  "frame": [1080, 1920], "i": 42, "t": 1.68,
  "labels":  [{"text": "العضلة", "box": [300, 470, 452, 512]}],
  "leaders": [[464, 492, 520, 500]],
  "bubble":  [44, 1024, 430, 1192],
  "parts":   {"العضلة": [470, 420, 560, 620]},
  "point":   {"hand": [520, 500], "target": "العضلة"},
  "mouth":   0.62
}
```

Coordinates are in the rendered frame's pixels. `parts` holds the box of the
real drawn shape for each labelled part, not the label's box. `point` is `null`
on frames where the character is not pointing. `mouth` is the openness actually
drawn on that frame (0..1).

For clips, also write `motion.json`:

```json
{"fps": 25, "frames": 125, "audio_start_frame": 31, "mouth": [0.0, 0.1, ...]}
```

## Rules for agents

1. Run the gate before sending anything visual, and attach the gate artifacts
   (`reference_compare.png`, `label_collisions.png`, `label_report.json`, and for
   a clip `mobile_sheet.png`) with the visual.
2. Never edit an artifact to make it pass. Fix the renderer.
3. Never run the gate on a still when a clip is going out, and never check only
   the first frame of a clip.
4. If the gate cannot run because the renderer does not emit geometry, that is a
   renderer bug: emit the geometry, do not skip the check.
5. A visual that fails the gate is not "almost done". It is not sent.

## Reference images

- Anatomy: `/downloads/noor-art/ref_biceps.png` (Wikimedia Commons,
  `Biceps_brachii_muscle01.png`, biceps brachii highlighted in red on the
  skeleton, front view). Copy kept in the repo at
  `artifacts/qa/references/ref_biceps.png`.
- App screens: `/downloads/noor/screen-lesson.png`, `screen-home.png`,
  `screens.png`.
