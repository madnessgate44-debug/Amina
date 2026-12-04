# Lesson scene manifest, schema_version 3 (adds two cameras: noor_cam and board_cam)

Owner: scenes agent. Any change bumps `schema_version` and is announced to main and the sprint agent.
Target location in repo: `docs/LESSON_SCENE_MANIFEST.md` (spec) and `public/lessons/<lesson_id>/manifest.json` (data).
All paths in a manifest are relative to the repo `public/` root.

> Counted-scene standard (doc note, no schema change): for scenes that count objects, Muse makes a natural loosely grouped heap of real objects on trays plus a loose pile, camera close to the table with Noor visible above it; the app draws the exact grouping (rings per ten, count chips) over `overlays[].rect`. Generators cannot count, so never rely on the picture for exact numbers.

## 0. Non-negotiable look (Ahmad's design wins over older repo docs)

- Noor is LARGE and SEATED at a wooden table in the warm sunlit room (window and plants on the left). She is the one explaining, with her own hands.
- No board BESIDE a small Noor, no space/cosmos plate, no dot grids, no glass screen. (v3: a full-frame `board_cam` shot is allowed. It is a CUT to the explainer screen, never a board in the same frame as Noor.)
- The face is always `assets/noor/canonical-face.png`. Every still and clip is image-to-image / image-to-video from that file. Never text-only for the character.
- No text, digits, letters, prices or labels painted into any image or clip. Numbers and labels are drawn by the app as overlays.
- Clips carry no audio. Audio is rendered separately (TTS) and muxed or played by the app.
- In `noor_cam`, objects the line talks about are physically on the table (real fruit, not dots). In `board_cam` the idea is drawn by the app, step by step, exactly.

## 1. Lesson file

```json
{
  "schema_version": 3,
  "lesson_id": "ar-g4-rounding-01",
  "subject": "math",
  "grade": 4,
  "language": "ar-EG",
  "title": "التقريب لأقرب عشرة",
  "book": { "id": "math-g4-t2", "page": 42 },
  "character_ref": "assets/noor/canonical-face.png",
  "voice": { "engine": "gemini-tts", "voice": "Kore", "instructions": "Egyptian Arabic, warm female teacher" },
  "method": "grouping",
  "duration_target_s": 240,
  "sequence": ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09"],
  "parts": [
    { "id": "p1", "title": "ما هو التقريب", "scene_ids": ["s01", "s02", "s03"] },
    { "id": "p2", "title": "القاعدة", "scene_ids": ["s04", "s05", "s05r", "s06"] }
  ],
  "scenes": [ /* see section 2 */ ]
}
```

- `method`: the explanation method this lesson uses. One of `grouping`, `number_line`, `money`, `story`, `comparison`, `experiment`, `sequence`, `anatomy`, `map`. Pick the one that suits the idea and say it here.
- `sequence`: ordered scene ids of the full lesson. Only scenes of kind `reexplain`, retry branches or partial-only scenes may sit outside the main path, and every scene id must exist in `scenes`.
- `parts`: first-class partial selection. When Amina selects one part, ONLY that part plays (see section 4).
- A lesson is valid only if `sequence` contains at least one `ask` scene with branches, at least one `reexplain` scene, and at least one `recall` scene.

## 2. Scene

```json
{
  "id": "s01",
  "kind": "hook",
  "concept_id": "math.g4.rounding.nearest10",
  "kb_ref": "kb/math-g4-t2.md#L120",
  "mechanism": "math",
  "noor_state": "talking",
  "line": "أَمِينَة، شُوفِي: سَبْعَة وَأَرْبَعِينْ بُرْتُقَالَة عَلَى السَّطْحَة.",
  "text_span": { "book_id": "math-g4-t2", "page": 42, "start": 0, "end": 48 },
  "hl_words": [ { "word": "٤٧", "t_start_ms": 1200, "t_end_ms": 2100 } ],
  "audio": "audio/ar-g4-rounding-01/s01.ogg",
  "duration_ms": 7960,
  "t_start_ms": 0,
  "t_end_ms": 7960,
  "visual": {
    "kind": "still",
    "src": "img/ar-g4-rounding-01/s01.png",
    "poster": "img/ar-g4-rounding-01/s01.png",
    "camera": "static",
    "primary_mover": "finger"
  },
  "objects": [ { "id": "orange", "label": "برتقانة", "count": 47, "arrangement": "4 trays of 10 + 7 loose" } ],
  "overlays": [
    { "t_ms": 1200, "action": "show", "object": "orange", "count": 1, "rect": { "x": 8, "y": 86, "w": 84, "h": 12 } },
    { "t_ms": 3000, "action": "count", "object": "orange", "to": 47 }
  ],
  "expect": null,
  "links": null,
  "verify": {
    "face_match": true,
    "objects_present": ["orange"],
    "difference_test": true,
    "checked_by": "agent-id",
    "checked_at": "2026-12-04T13:40:00+02:00"
  }
}
```

Fields:

| field | rule |
| --- | --- |
| `kind` | `hook`, `explain`, `ask`, `react`, `reexplain`, `praise`, `recall`, `practice`, `close` |
| `concept_id` | the single curriculum concept this scene serves. Mandatory |
| `kb_ref` | the knowledge base line the script comes from. A line without a source is removed |
| `mechanism` | one of `sequence`, `anatomy`, `math`, `language`, `geography`, `recall`, `overview`, `classification`, `infographic`, `slide` |
| `noor_state` | `talking` (first and last scene of a lesson or part), `listening` (attentive, small head tilt, blink) in the middle, plus `encouraging`, `gentle_correct`, `thinking`, `celebrating`, `idle` where the kind calls for it |
| `line` | spoken text, fully vowelled, numbers as words. 8 to 14 words, second person, teacher voice, one concrete example or analogy. Not a quote from the book |
| `text_span` | span of the book text this line covers |
| `hl_words` | words highlighted in the shown book text while she speaks, each with `t_start_ms` and `t_end_ms` from the voice track. Every word must exist in `text_span` |
| `duration_ms` | MUST equal the audio length (within 200 ms). Clips are generated to this length, not to a fixed 10 s |
| `visual.kind` | `clip` (carries its own motion, silent) or `still` (held frame plus overlays) |
| `visual.camera` | `static`, `push_in`, `pull_out`, `pan_x`, `tilt_y`. One move only |
| `visual.primary_mover` | exactly one element that moves in the shot |
| `objects` | every object the line names, with `arrangement` (grouping in tens, never a dot grid) |
| `overlays` | `show`, `hide`, `count`, `highlight`, `pulse`. Each names an object id from `objects`. `rect` is percent of the frame, origin top-left, x/y top-left corner, w/h size |
| `verify` | `face_match` true, `objects_present` lists every object the line names, `difference_test` true |

### Ask scenes: `expect`

```json
"expect": {
  "mode": "tap_or_voice",
  "prompt_overlay": "choices",
  "choices": [
    { "id": "a", "label": "خمسين", "correct": true,  "accept_phrases": ["خمسين", "خمسين برتقالة", "حوالي خمسين"], "next": "s05" },
    { "id": "b", "label": "أربعين", "correct": false, "accept_phrases": ["أربعين", "اربعين"], "next": "s04r" }
  ],
  "retry_next": "s04r2",
  "timeout_ms": 12000,
  "timeout_next": "s04r2"
}
```

- `mode`: `tap`, `voice` or `tap_or_voice`. Voice answers are matched against `accept_phrases` (Egyptian Arabic, numerals as words, no diacritics needed). If the transcript matches none, the app falls back to showing the tap choices. Never fail a child on a speech miss.
- Branches: correct goes to a `react` or `praise` scene, wrong goes to a gentle `react` and then a `reexplain` of the same idea by a different method, then one retry `ask`.
- Every `ask` must have a correct branch, a wrong branch and a gentle retry.

### Recall scenes: `links`

```json
"links": { "lesson_id": "ar-g4-numbers-100-01", "scene_id": "s05" }
```

The lesson and scene being recalled. Must exist. The recalled scene may be shown as a short poster frame.

## 2b. Two cameras (NEW in v3)

Every scene has a `cam`:

- `noor_cam`: Noor seated in the warm room, large, talking, listening or reacting. Asset: a still from the shared Noor pose bank (see below) plus app micro-motion; a Muse clip only where the scene list marks one. Ask scenes put their choice chips on the bare wood strip.
- `board_cam`: full-frame explainer screen, "the board in her imagination". No Noor in the frame. Drawn entirely by the app from `board` steps (exact numbers, no Muse call, no image file). Her voice carries on over it.

```json
{
  "id": "s02", "cam": "board_cam", "kind": "explain",
  "cut": { "in": "dissolve", "ms": 300 },
  "visual": { "kind": "board" },
  "board": {
    "template": "tens_grouping",
    "palette": "slate_warm",
    "steps": [
      { "t_ms": 300,  "op": "title",   "text_key": "round_to_ten" },
      { "t_ms": 800,  "op": "blocks",  "id": "tens", "count": 4, "unit": 10, "stagger_ms": 350 },
      { "t_ms": 2600, "op": "blocks",  "id": "ones", "count": 7, "unit": 1,  "stagger_ms": 150 },
      { "t_ms": 4000, "op": "ghost",   "id": "gap",  "count": 3, "next_to": "ones" },
      { "t_ms": 5000, "op": "chip",    "value": 3, "at": "gap" }
    ]
  }
}
```

`cut.in`: `cut` (hard, 0 ms) or `dissolve` (150 to 400 ms). Audio never cuts: each scene has its own voice file and the next scene's voice starts on the cut. Default: `dissolve` 300 ms into `board_cam`, `cut` back to `noor_cam`.

### noor_cam fields

`visual`: `{ "kind": "pose", "pose": "<pose id>", "motion": "slow_push" | "none" | "blink_loop" }` or `{ "kind": "clip", "src": "..." }`. `pose` ids come from `assets/noor/poses/` (the pose bank, made once with Muse from the canonical face, reused by every lesson): `talk_front`, `listen_tilt`, `think`, `encourage`, `gentle_correct`, `celebrate`, `wave_close`, plus `hook_tray` (one tray of fruit on the table) per lesson if the hook needs a prop. Noor never points at a board. All poses: both hands inside the frame, chair out, bare wood strip, no text.

### board_cam fields

`board.template` and `board.steps[]`. Every step has `t_ms` (inside the scene's `duration_ms`) and an `op`:

| op | what the app draws |
| --- | --- |
| `title` | the one-line header chip (text from an Arabic string table, digits allowed) |
| `number` | a big number; `digits` highlight per digit: `{ "op":"number","value":47,"look_at":1 }` boxes the digit being looked at |
| `blocks` | `count` blocks of `unit` (ten = a bar of ten cells, one = a single cell), staggered in. This is exact, not a picture of fruit |
| `ghost` | dashed outline blocks showing what is missing to complete a group |
| `line` | number line from `from` to `to` with ticks; `half` shows the midpoint |
| `marker` | a dot at a value on the line; `move_to` animates it |
| `arrow` | an arc between two values with a step count chip; `style` solid or dashed |
| `chip` | a count or rule chip |
| `rule` | the bottom rule bar (e.g. five or more goes up) |
| `pulse`, `erase`, `hold` | emphasis, clear an element, do nothing for `ms` |

Palette `slate_warm`: deep teal slate, chalk white, gold for the thing being looked at, orange for the child's number, mint for the midpoint, wooden frame border. Same palette in every lesson so the board is one place the child learns to recognise.

### Ask on board_cam

`expect.surface`: `chips` (default, chips on the wood strip in noor_cam) or `board_tap` (tap a tick or a block on the board, e.g. tap 40 or 50 on the number line; `choices[].target` names the board element). Voice answers match `accept_phrases` as before.

### Sequence rules

- A full lesson contains BOTH cams. On the main path no more than two scenes of the same cam in a row.
- Interaction crosses the cut: an `ask` is `noor_cam` (she asks, listens, reacts) or `board_cam` with `board_tap`; its `react` is `noor_cam`.
- `reexplain` is `board_cam` by a different template than the `explain` it repeats (grouping then number line, or the reverse).
- `recall` and `practice` may use either.
- Muse is used for the pose bank and at most two optional clips per lesson (hook and close). Everything else is a still or app-drawn.

### Validator additions (v3)

11. Every scene has `cam`; lesson has at least one of each.
12. `board_cam` scenes have `board.steps`, all `t_ms` < `duration_ms`, and no `visual.src`.
13. `noor_cam` scenes name a `pose` that exists in the pose bank, or a clip.
14. No more than two consecutive scenes of the same `cam` on the main path.
15. `expect.surface` is `board_tap` only on a `board_cam` ask.
16. Post-render check for `board_cam`: screenshot at 0, 50, 100 percent of duration; numbers exact, digit boxed is the digit the line talks about, nothing overlaps, readable on a small phone, no Latin digits where Arabic-Indic is the house style.

## 3. Teaching flow (the teacher behaviour)

A complete lesson follows this arc. It is a minimum, not a template to pad:

1. `hook`: Noor says something concrete the child can picture (fruit on a tray).
2. `explain`: the idea, with the method chosen for it.
3. `ask`: one question; the app waits for tap or voice.
4. `react`: she answers the child's answer (right or wrong), in her own words.
5. `reexplain`: the same idea again, a different way (different method or different objects).
6. `praise`: specific praise for what the child just did.
7. `recall`: ties back to something from an earlier lesson (`links`).
8. `practice`: one more `ask` on a new example.
9. `close`: short goodbye, one line recap.

Reels are a separate mode, not a full lesson. A reel is a one-scene or two-scene `lesson_id` with `"mode": "reel"` and is exempt from the ask/reexplain/recall rule.

## 4. Partial selection (first-class)

When Amina selects one part of a lesson, only that part plays, using the same scene kinds:

- A `part` is a list of scene ids. Boundaries are in `parts[]`.
- A part MUST be self-contained: it contains its own `explain`, `ask`, retry and `reexplain` scenes. Every `next`, `retry_next` and `timeout_next` target must be a scene id inside the SAME part. The validator rejects a part whose branch leaves it.
- Playing a part: start at its first scene, follow `next` within the part, end at its last scene. No recall to scenes outside the part is required; a `recall` inside a part may link out via `links` (shown as a poster only).

## 5. Validator (runs before any render and before shipping)

Pre-render (automated, on manifest + script, no media needed):

1. Every scene has `kind`, `concept_id`, `kb_ref`, `mechanism`, `noor_state`, `line`, `text_span`.
2. Mandatory book text coverage: every span of the lesson's mandatory text is covered by at least one `hl_words` entry. `hl_words` words exist verbatim in their `text_span`.
3. `line` has 8 to 14 words.
4. `noor_state`: first and last scene of the lesson (and of each part) is `talking`; middle scenes `listening` unless the kind requires another state.
5. Difference Test: the scene description (stored in the storyboard, not the manifest) uses no word from the book text and contains at least one element absent from the book: analogy from the child's life, comparison, experiment, or a question where the scene stops.
6. `mechanism` is in the registry.
7. Lesson has at least one `ask` with correct, wrong and retry branches, at least one `reexplain`, at least one `recall` with a valid `links`.
8. All branch targets exist; part branches stay inside the part.
9. `duration_ms` equals the audio file length within 200 ms.
10. Every overlay names an object id from `objects`.

Post-render (per scene, by looking at frames, never by trusting a generator's summary):

- Face matches `noor-canonical-face.png` at the same size: same age, same semi-realistic look, same hair and clothing. If younger, rounder or more cartoonish: redo.
- Every object the line names is visible. Counts and arrangement match `arrangement` (count them).
- Noor large, seated, both hands inside the frame, no chair edge, no hand cropped by the frame edge, nothing else in the picture.
- No text, digits, letters, glyphs or numerals anywhere; the foreground wood strip is clear for overlays.
- No space plate, board, dot grid.
- Clip: `ffprobe` duration within 200 ms of `duration_ms`, 30 fps, 720x1280, no audio track. Source verified as image-to-video from the canonical still.
- Understandable with the sound off.

A scene that fails any line is redone, not shipped.

## 6. Production order for Muse (quota-aware)

Muse allows 4 image calls per message and returns HTTP 429 on video after a 24 h limit. So per lesson:

1. Storyboard brief first (Muse writes it, no render): scene description, line, primary mover, camera, duration, framing. The Difference Test runs on that text.
2. Stills for every scene (cheap), checked against the checklist.
3. Clips only for the scenes that need motion, image-to-video from the approved still, duration = TTS length, no audio. Queue them in priority order and stop on the first 429.
4. App plays `still` scenes as held frames with overlays; clips replace stills as they arrive.

## 7. Muse prompts

### Part A: storyboard brief (send first; Muse answers in writing, no render)

```
STORYBOARD BRIEF. Write this before you generate anything.
Lesson: {{TITLE}}   Subject: {{SUBJECT}}   Grade: {{GRADE}}   Language: {{LANGUAGE}}
Method for this lesson: {{METHOD}}  (grouping | number_line | money | story | comparison | experiment)
Book idea (do NOT reuse its words): "{{TEXT_REF}}"
Scene kind: {{KIND}}   Noor state: {{NOOR_STATE}}   Duration: {{DURATION_MS}} ms (the length of the voice file)
Noor's line (8 to 14 words, fully vowelled Egyptian Arabic, numbers as words): {{LINE}}

Write for this scene:
1. SCENE: one sentence about what is physically on the table and what Noor's hands do. Include at least one thing that is not in the book (a child's-life analogy, a comparison, a small experiment, or a question where she stops).
2. OBJECTS in frame, how many, how arranged (tens grouped in trays, never dot grids).
3. PRIMARY MOVER: exactly one thing that moves.
4. CAMERA: one of static, push_in, pull_out, pan_x, tilt_y.
5. FRAMING CONFIRMATION: Noor large and seated at the wooden table in the warm sunlit room (window and plants left), both hands fully inside the frame, chair out of frame, nothing else in the picture, a clear bare strip of wood in the foreground, NO text, digits, letters, prices or labels anywhere.
Do not render until I confirm this storyboard.
```

### Part B: render (after confirmation)

```
RENDER. Use the attached noor-canonical-face.png as the source image. Generate from it (image-to-image for a still, image-to-video for a clip). Do not regenerate the face from text. If image-to-video is unavailable, say so and stop; do not fall back to text-to-video.
Character: the woman in the source image (semi-realistic, young adult, black wavy hair, cream blouse, navy skirt), NOT younger, NOT more cartoonish.
Room: the same warm sunlit room, wooden table, window and plants on the left.
Format: 720x1280, 30 fps, exactly {{DURATION_MS}} ms, silent (no audio track). Still: 720x1280 PNG.
Scene: {{CONFIRMED_SCENE}}   Noor state: {{NOOR_STATE}}   Primary mover: {{PRIMARY_MOVER}}   Camera: {{CAMERA}}
Hard rules: Noor large and seated, both hands inside the frame, chair out of frame, no one else, no board, no space background, no dot grids, no text/digits/letters/labels anywhere, bare wood strip in the foreground.
Then check frames at 0, 25, 50, 75 and 100 percent against the canonical face and these rules, count every object, and tell me honestly what fails.
```

## 8. Changes from v1

Added: `kind`, `concept_id`, `kb_ref`, `mechanism`, `noor_state`, `text_span`, `hl_words`, `t_start_ms`, `t_end_ms`, `visual.camera`, `visual.primary_mover`, `objects[].arrangement`, `expect` (tap or voice, `accept_phrases`), `links`, `parts`, `sequence`, `method`, `duration_target_s`, `verify.difference_test`. v1 files are invalid under v2 until migrated.

## 9. Changes from v2 (v3)

Added `cam` (`noor_cam`, `board_cam`), `cut`, `board` (template, palette, steps), `visual.kind` values `pose` and `board`, `visual.pose`, `visual.motion`, `expect.surface` and `choices[].target`. Rule 0 now allows a full-frame board shot by cut. Validator rules 11 to 16. Existing v2 manifests are valid v3 if every scene gets `cam: "noor_cam"`.
