# دورة الماء — the one cut of this lesson

Decision, 7 December 2026. Written so the production line stops finding four lessons where there is one.

## The decision

**The lesson is the 77.55 s narration cut**: `public/lessons/water-cycle/page/wc_narration.m4a`,
with its 14 sentence boundaries in `wc_narration.transcript.json` and its 12 draw windows in
`wc_strokes.json`. The machine-readable form is `public/lessons/water-cycle/beats.json`
(schema `noor.cut/1`): 14 beats, each with its start, its end, its duration and a transcript line to
recognise it by. That file is what a renderer reads. It carries no picture spec.

Everything else in the tree that calls itself a water-cycle lesson is history and must not be built
against.

## What this cut does and does not fix

It fixes the **timing and the beat boundaries**: one recording at 77.55 s, fourteen beats, twelve
draw windows, all on one clock. It does not fix the words. It fixes no look. The visual language of these lessons is being re-decided, and
`beats.json` carries no picture spec: the page, the plate, the strokes and the draw windows are
parked under `legacy_page_cut` as history, not as something to rebuild.

The `transcript_line` on each beat is an unchecked machine transcription of the recording. It is
there so a beat can be recognised by what is being said. It is **not caption copy**: captions have
to be written and checked, never lifted from it, because this goes in front of children.

## The four cuts, measured

| # | Where | Length | What it is | Now |
|---|---|---|---|---|
| 1 | `public/lessons/water-cycle/page/` (audio, transcript, strokes, page, plate) | **77.55 s** | the page cut: one recording, 14 sentences, 12 drawing passes | **the lesson** |
| 2 | `public/lessons/water-cycle/plan.json` | 34.25 s of beats (plus 0.35 s gaps and a 2 s end card) | ten beats n01-n10, helper lines, crayon page types | beats are not the lesson clock; kept only because the app fetches the file |
| 3 | `docs/text-to-animation/TIMELINE-water-cycle.md` | 65.43 s | ten written sentences, panels/chain/mind-map screen plan | superseded doc, kept for history |
| 4 | `docs/text-to-animation/corpus/science-g5-t1-u9-l3-water-cycle.manifest.json` | 131.29 s target, 23 scenes | schema 3.2, `caption_text` on every scene, its own `duration_target_s` | superseded corpus manifest, kept for corpus history |

## Why cut 1

- **It is the branch the app actually renders.** `src/lessons/planIndex.ts` gives
  `off_scifr_2026_u9_l3` a plan path and a plate/page/strokes triple, and no video path. In
  `src/components/home/HomeScreen.tsx` the page branch (line 472) is tested before the video branch
  (line 484) and before the manifest/renderer fallback, so the learner sees `PageDrawLesson`:
  the page drawn over its plate on the narration's clock. Nothing in the app plays the other three.
- **Its audio is in the repo.** `page/wc_narration.m4a` exists and measures 77.550 s. The plan's
  beats point at `audio/beats/n01.wav` … `n10.wav` and there is no `audio/` folder under
  `public/lessons/water-cycle/` at all, so cut 2 cannot play as shipped.
- **It is already aligned.** The sentence boundaries were placed by aligning the transcription to
  the recording (8.4 to 9.1 characters per second against an average of 8.8, about 150 ms of slack
  per boundary), and the strokes are timed to the same file. The other three carry their own
  clocks and would have to be re-aligned to this audio to be useful.

## The beats

| beat | from | to | transcript line (unchecked) | draw groups (legacy) |
|---|---|---|---|---|
| b01 | 0.00 | 2.36 | يا أمينة، فكري معايا. | — |
| b02 | 2.36 | 7.84 | المية اللي في البحر بكرة ترجع تاني لنفس المكان؟ | sun |
| b03 | 7.84 | 13.70 | الشمس بتسخن مية البحر كل يوم من أول ما تطلع الصبح. | sun، sea |
| b04 | 13.70 | 19.06 | المية اللي فوق بتطلع بخار خفيف ومش بنشوفه خالص. | sea، arrow_up |
| b05 | 19.06 | 25.18 | خلينا نمشي مع المية خطوة خطوة من لحظة ما الشمس تلمسها. | sea، arrow_up |
| b06 | 25.18 | 32.30 | زي إيدك المبلولة لما تنشف في الهوا، المية ما اختفتش، بقت بخار. | sea، rain |
| b07 | 32.30 | 39.06 | البخار بيطلع لفوق ولما يقابل برودة السما بيتحول لنقط صغيرة. | sea، rain |
| b08 | 39.06 | 46.02 | المية عمرها ما بتختفي، هي بس بتغير شكلها ودي أهم حاجة في الدرس. | sea، rain، cloud |
| b09 | 46.02 | 52.56 | النقط بتلم نفسها وبتبني سحابة والسحابة بتكبر وبتبقى تقيلة. | sea، rain، cloud، arrow_down |
| b10 | 52.56 | 57.80 | ولما تتقل خالص المية بترجع تنزل مطر على الأرض. | sea، rain |
| b11 | 57.80 | 64.22 | خدي بالك، المطر مش نهاية الحكاية، هو بس راجع للأرض تاني. | sea، rain |
| b12 | 64.22 | 71.12 | المطر بيمشي في الشريعات وفي النهر وبيرجع للبحر من حيث بدأ. | sea، rain، title |
| b13 | 71.12 | 73.42 | ودي اسمها دورة المية. | title |
| b14 | 73.42 | 77.55 | الشمس ترفع والسحابة ترجع والنهر يوصل. | title |

Two clocks live in this cut and both are real: the **14 sentence beats** above, and the
**12 drawing windows** `s01`-`s12` in `wc_strokes.json` (0-6.08, 6.53-12.25, 12.70-18.38,
18.83-24.03, 24.48-30.04, 30.49-37.09, 37.54-44.18, 44.63-50.95, 51.40-56.36, 56.81-62.29,
62.74-69.38, 69.83-77.55 s). A renderer that only needs beats reads `beats`; a renderer that
replays the strokes needs both.

The line text is a machine transcription of the recording, not a script. Do not quote it as the
lesson's wording without checking it against the audio.

## What the other three are now

- **`plan.json`** stays on disk because `HomeScreen` fetches it for the fallback renderer, but its
  ten beats are not the lesson's clock and its `dur` values must not be used to time anything.
  Its `helper` lines are the only authored Egyptian Arabic for this lesson in the tree; if the new
  cut needs captions, that is where they come from, retimed to cut 1, and that is a writing
  decision, not a rendering one.
- **`TIMELINE-water-cycle.md`** carries a superseded banner at its head.
- **The corpus manifest** carries a `_superseded` key naming this file and the cut of record.

Nothing here deletes anyone's work. The three are marked, not removed, so the history of how the
lesson was made survives.
