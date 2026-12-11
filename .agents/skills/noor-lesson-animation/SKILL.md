---
name: noor-lesson-animation
description: Turn a verified school lesson into an original, curriculum-grounded animated teaching experience for Miss Noor. Use when creating lesson explanations, visual storyboards, animation manifests, Noor performance clip plans, synchronized UI/content/character motion, or rendered educational videos. This is a standalone media workflow; it does not modify the Miss Noor app.
---

# Noor Lesson Animation

## Mission

Create a lesson that a child can understand because the concept itself is visibly explained through purposeful motion. Noor teaches; she does not read the textbook aloud. The source book grounds the facts and required coverage, but the animation is an original explanation, not a moving copy of the page.

This skill owns the **pedagogy, storyboard, layer contract, asset plan, validation, and review**. It uses an existing render engine through an adapter; it must not silently invent or assume a working renderer.

## Scope boundary

- Standalone media production only. Do not edit the Miss Noor app, app routes, components, curriculum runtime, player, or product UI unless the user separately requests that work.
- Do not create a second renderer just because a preferred tool is unavailable. Inspect existing renderer code and open PRs first.
- No paid services, paid trials, payment cards, quota purchases, or API calls that create cost.
- Do not use copyrighted textbook pages as video backgrounds. Read the source material, extract concepts, and use only short reference excerpts/word highlights where permitted by the project rules.
- Do not claim that a clip, voice, asset, render, test, or deployment exists unless the file/runtime evidence was inspected.

## Required context and reading order

Read these repository sources before making a lesson:

1. `ENGINEERING_EXECUTION_OS.md` and `AGENTS.md`.
2. `docs/noor-teaching-and-animation-rules.md` — controlling teaching/animation rules.
3. `lessonkit/manifest.schema.json` and `lessonkit/validate_lesson.py` — authoritative schema 3.2 and validator on main. Reuse them; do not create another full lesson schema or duplicate R01–R21.
4. `docs/text-to-animation/README.md`, then `DECISIONS.md`, `GENERATOR_PROMPT.md`, `EXPLANATION_METHODS.md`, `LESSON_CREATION_METHOD.md`, `LESSON_SCENE_MANIFEST.md`, and `PLAN.md`.
5. Read all nine complete source lessons in `docs/text-to-animation/corpus/` before generalizing teaching methods.
6. Read the nine paired schema 3.2 sample manifests in the same folder. Treat them as instructional design examples and draft scaffolds, not as proof of final animation or approved Noor footage.
7. Read `lessonkit/mk.py` and inspect the available lesson-specific builders: `lessonkit/lesson1_water_cycle.py`, `lessonkit/lesson2_reading_river.py`, `lessonkit/lesson3_decimals.py`, `lessonkit/lesson4_poetry.py`, `lessonkit/lesson6_french.py`, and `lessonkit/lesson8_earth_systems.py`. Reuse these project-native patterns where appropriate. Do not assume every corpus lesson has a builder: the current checked set has six lesson-specific builders, not nine, and `mk.py` is a manifest helper, not a renderer or a complete automatic curriculum-to-video system.
8. Read `docs/text-to-animation/TIMELINE-water-cycle.md` for the measured Arabic voice sample and timing pattern.
9. Inspect existing renderer assets, renderer README, manifests, open PRs, recent render logs, installed video Skills, and the current branch. In particular, PR #224 is a candidate renderer export, not proof that the renderer is merged or production-ready.

If any controlling source has moved, fetch the current path. Never rely on stale instructions or on a missing file described by another document.

## Operating model

Run this pipeline in order:

### 1. Inspect and classify the lesson

- Identify subject, grade, language track, unit, lesson, verified page range, source file, and source status.
- Classify the lesson type: process/cycle, system/interaction, mathematical rule, worked calculation, reading comprehension, poetry/metaphor, vocabulary/dialogue, geography/spatial knowledge, anatomy, or another evidence-supported type.
- Extract the concepts, prerequisites, learning objectives, required facts, examples, likely misconceptions, and vocabulary.
- Give every fact, teaching-script line, and educational scene a source reference. Distinguish source facts from analogy, inference, and optional extension.
- Do not fabricate a missing page, number, example, misconception, or correction. Mark it unresolved and do not render a false claim.

### 2. Build the teaching knowledge base

Create a compact knowledge base before writing narration:

- One concept per record, with its plain-language meaning and evidence references.
- Required learning objective(s) and the evidence that would show the learner understood them.
- Prerequisites and likely misconceptions grounded in the curriculum record or clearly labelled as hypotheses.
- A safe analogy or observable demonstration where it helps; reject analogies that need a second explanation.
- A check-for-understanding question that tests the concept, not memory of the textbook wording.

The script must be Noor's original teacher explanation in her own words. It must not quote or paraphrase the book sentence-by-sentence. Apply the Difference Test: describe each visual without reusing the textbook sentence. If the scene description collapses into a literal illustration of a sentence or keyword, redesign it.

### 3.0 Respect the requested delivery units

If the user specifies a number of pages, parts, scenes, or teaching units, preserve that exact output count and label what each unit means. Do not silently reinterpret "four pages" as four scenes, four methods, or four slides. If the user does not specify a segmentation count, produce a coherent whole-lesson package with concept-driven scenes; do not force an arbitrary four-part structure. The number of scenes is determined by the concepts, narration beats, and meaningful changes in the teaching visual, not by a fixed template.

### 3. Design the visual teaching method

Select **2–4 different visual explanation forms** for the lesson, based on the type of knowledge. Do not use one template for the whole lesson. Reuse the forms only when the second use teaches a genuinely different relationship or angle.

Candidate forms include:

- cycle / causal process chain;
- progressive system map or mind map;
- comparison / before-and-after split;
- cutaway / anatomy with spatially anchored parts;
- classification tree;
- number line, place-value blocks, bars, abacus, balance, or ruler;
- accurate map with a route drawn over time;
- vocabulary or dialogue exchange with meaningful turn-taking;
- metaphor/poetry image that transforms to reveal the meaning;
- question pause followed by a reasoned reveal;
- experiment or observable simulation.

### 3.1 Interpret the current schema 3.2 sample manifests correctly

The nine paired manifest examples currently in the corpus are useful for lesson structure, narration, method selection, and curriculum coverage, but they are not accepted final media:
- In the checked 5 December 2026 snapshot, every `noor_cam` scene in all nine sample manifests uses `visual.kind: "pose"`, not an approved generated video clip. The core schema 3.2 validator permits poses for Noor; this Skill deliberately applies a stricter character gate. A sample pose does not satisfy the final Noor Performance layer.
- The board steps across the samples are predominantly `draw`, `item`, and `mark` reveal operations. Those operations can help construct a diagram, but a sequence of reveals is not, by itself, proof that the learning object moved or transformed.
- Only the French-decimals sample contains explicit `move` operations in its board-step list (two occurrences in the checked snapshot). Even that does not prove a rendered object visibly moves.
- Manifest `audio` values are asset path references; the presence of a path in JSON does not prove the WAV file exists, contains speech, or matches the timing.

Use those manifests to reuse sound pedagogical structures. Re-check the current repository on each task. For final acceptance, a `noor_cam` scene must reference an approved generated Noor video clip, and each explanatory board scene must show an actual concept-bearing object/quantity changing state, with before/after frame evidence. Missing clips or movement evidence means `ASSET_BLOCKED` or `RENDER_BLOCKED`, not an accepted video.

Every educational scene must identify:
1. the single concept it teaches;
2. the visual relationship the learner should notice;
3. the actual object/quantity/structure that moves;
4. what state changes from start to end;
5. the source facts it relies on;
6. a silent-viewing cue that keeps the explanation understandable with sound off.

At least two different methods must appear in a lesson. When a worked example is used, explain that same example through at least two distinct methods, back-to-back, while preserving the correct quantities and state. Reading, poetry, vocabulary, or geography lessons may use their own concept-appropriate examples; do not force irrelevant arithmetic examples into them.

### 4. Build the storyboard and a shared timeline

Create a shot list with exact start/end times. The core manifest is a branching scene graph, not necessarily one linear film. Each scene therefore has a local clock starting at zero; narration, Noor, app motion, educational visuals, and reference highlights inside that scene share the same scene-local clock. A renderer computes cumulative offsets for whichever valid branch path it composes.

Keep three layers separately authored and independently replaceable:

**Layer A — Application Motion**
- Scene transitions, focus changes, reveal of interface panels, progress, controls, question/answer states, and UI response.
- UI movement must communicate where the learner should look or what action is expected.
- Do not add fake controls or imply the app is being modified. This is a media layer describing the presentation, not permission to change the app.

**Layer B — Noor Character Performance**
- Use only an existing approved, generated Noor video clip from the approved character/clip library.
- Preserve the canonical face, hairstyle, proportions, clothing identity rules, and reference ID.
- Performance may include talking, listening, thinking, gentle correction, encouragement, celebration, and a closing wave, but only where an approved clip exists.
- Never animate Noor's face or mouth in code. Never draw a mouth, fake lip-sync, rig a still image, animate a portrait, or substitute a static cutout with camera movement.
- If a needed clip is missing, mark the performance asset as missing. Do not invent an asset or quietly replace it with a still image.

**Layer C — Educational Content Animation**
- The learning object itself must move or transform: water evaporates/condenses/flows, a muscle contracts, quantities regroup, graph values change, branches connect, or a route is drawn. A board-step list containing only draw/item/mark reveals does not pass unless the instructional object itself changes state in a visible, concept-relevant way.
- A moving camera, moving caption, animated dots unrelated to the concept, or a slideshow does not count as educational animation.
- Keep one primary instructional mover per visual region. Supporting motion must reinforce it, not compete with it.

A fourth, separate text-reference track may show a small permitted textbook excerpt and highlight the referenced words in sync with the voice. It is not the visual explanation and must never be baked into an image as fake handwriting.

### 5. Character clips, narration, and captions

- Prefer measured, already-recorded voice assets where they exist, especially the measured Egyptian-Arabic water-cycle WAV timeline.
- If new speech is needed, use only a free local or already-approved no-cost voice path that supports the required language and can produce usable audio. Confirm language support before choosing a voice. Do not assume Kokoro supports Arabic; its documented language list does not include Arabic.
- Do not call a paid cloud TTS/video API. Do not send narration or student data to an external service without explicit approval.
- Measure word/segment timings from the actual audio or a supplied measured timing file. Estimated timings are draft-only.
- Keep the narration, audio track, reference highlights, and caption data separate. Never burn the textbook text into the scene graphics.
- For Arabic, follow the project's Egyptian-Arabic script rules: feminine address where appropriate, no digits in spoken text, and 8–14 words per teaching line where this does not distort natural speech. For French/English language lessons, preserve the target-language learning objective and do not translate away the thing being taught.
- The lesson must remain understandable when muted. Captions/reference highlights are not a substitute for moving explanatory content.

### 6. Create the core manifest and three-layer sidecar

The lesson manifest MUST use the repository's existing schema 3.2 at lessonkit/manifest.schema.json. Do not use the earlier proposed standalone lesson-animation schema 1.0, and do not duplicate lessonkit/validate_lesson.py.

Run the authoritative core validator:

~~~bash
python3 lessonkit/validate_lesson.py <lesson.manifest.json> --previous <previous.manifest.json> --audio-dir <audio-directory>
~~~

Record each PASS/FAIL/SKIP. A SKIP is not a pass. Preserve R01–R21; correct lesson data rather than weakening the validator.

Create one supplemental sidecar using schemas/animation-tracks.schema.json. It references the core manifest scene IDs and stores the independently replaceable tracks: Application Motion, Noor Performance, Educational Content Animation, and the separate reference/highlight track.

The sidecar must not duplicate the teaching knowledge base, curriculum text, objectives, or scene definitions. It stores cue IDs, scene IDs, scene-local start/end times, action/state transitions, Noor clip provenance and approval references, and frame-proof targets. It includes every core scene, including retry, timeout, wrong-answer, and give-answer branch scenes; the core manifest sequence is only the default route, not the complete scene list.

Validate the sidecar against the core manifest:

~~~bash
python3 .agents/skills/noor-lesson-animation/scripts/validate_animation_tracks.py <lesson.animation-tracks.json> --manifest <lesson.manifest.json>
~~~

The core lesson schema remains the source of truth for teaching content, spoken lines, scenes, methods, examples, branch logic, and curriculum coverage. The sidecar adds only the missing three-layer timing and provenance contract.

### 7. Choose and verify the renderer

Inspect the repository and installed tools first. Select a renderer by measured fit, not by brand preference:

1. **Existing Noor Motion Canvas renderer** — first candidate because the project already has a renderer export in PR #224. It is usable only after independently reproducing a clean fixture render from the exact branch/commit and checking actual frames, audio, and output dimensions. PR open/draft status is not a pass.
2. **Givemotion** — strongest free alternative candidate for HTML/CSS/SVG/canvas educational animation, app/UI motion, clip composition, frame-exact timelines, review, and partial rerender. It does not generate Noor footage or teach the curriculum. Use its Skill/CLI only after confirming Node, Chrome, FFmpeg, and local runtime requirements.
3. **Manim Community Edition** — use for scenes where mathematical notation, geometry, functions, plots, or precise transformations materially improve the teaching. It is not the master interface/character compositor.
4. **HyperFrames** — use only if its installed plugin/CLI is available and its commercial-use terms fit the user's zero-cost constraints. It is strong for HTML+CSS+GSAP composition, caption/audio tracks, reusable blocks, and visual inspection. Its built-in Kokoro TTS is not an Arabic voice solution.
5. **Remotion** — use only when it is already available or when its current licence conditions are satisfied. It is strong for deterministic React-based scene timelines and timed media; it is not a curriculum/pedagogy engine.

Do not introduce all engines into one project. Benchmark at most two candidates on the exact same short lesson scene and choose the one that passes the user-facing gates. Do not create a parallel rendering engine before testing the existing renderer.

### 8. Validation and visual QA gates

Run both validators before rendering: lessonkit/validate_lesson.py for the schema 3.2 lesson manifest, then validate_animation_tracks.py for the sidecar and cross-references. Reject any FAIL. Record SKIP as unverified, never as a pass.

After rendering, verify the actual video, not just the build log:

- The educational object changes state visibly. Provide frame-difference or start/middle/end image evidence for every major educational action.
- Noor footage comes from an approved generated clip; face and mouth are not code-animated.
- App/interface movement has a clear purpose and does not obscure the teaching visual or Noor.
- Within each scene, all three motion layers use the same scene-local clock and overlap as intended; the renderer adds path offsets when composing the chosen branch. Changing one layer must not require regenerating the other two.
- Audio, narration, captions, and word highlights are aligned to measured timing. No silent audio placeholder is allowed for a real lesson.
- The lesson remains understandable muted.
- No static slideshow, still textbook page, camera shake over a still, lip-moving portrait, meaningless moving particles, illegible labels, or unsupported factual claim.
- Inspect frame 0, each scene transition, each major state change, a midpoint inside each important motion, and the end frame. Create a contact sheet or motion strip.
- Check aspect ratio, safe areas, Arabic shaping/RTL, French/English diacritics, number formatting, clipping, contrast, and mobile readability.
- Play the complete MP4 and inspect its audio track and subtitles. Use ffprobe/renderer metadata to verify duration, dimensions, FPS, codecs, and that audio is actually present.
- A render is not accepted until an independent QA pass has inspected the evidence. A sub-agent may act as critic only if the host actually supports sub-agent delegation; otherwise perform a separate review pass and label it as such.

## Optional agent roles

If the host platform supports real sub-agent delegation, assign bounded, non-overlapping tasks:

- Curriculum Analyst: source map, concepts, objectives, fact checks, misconceptions.
- Teaching Designer: original teacher script, examples, method selection, muted comprehension.
- Storyboard Director: scene beats, visual metaphors, camera/focus, layer cue plan.
- Asset Curator: approved Noor clip inventory, provenance/licensing, audio assets.
- Motion Engineer: renderer adapter and educational object animation.
- Independent QA Critic: reviews the rendered frames and audio against the acceptance gates.

These are role descriptions, not evidence that agents exist. Prefer the host's native Codex subagents only when the current runtime confirms that delegation is available. OpenAI's Agents SDK and Agents API are frameworks/runtimes for building and orchestrating agents, not a prebuilt Noor-teaching agent team; the Agents API and its hosted sandbox carry usage costs, so do not use them by default under the zero-cost constraint. If the host cannot delegate, execute the same roles sequentially in one agent. Do not split shared scene files across agents or claim parallel work that did not run.

## Output and handoff

Save all work in a standalone lesson output folder selected for the task; do not write to the app's `src/` or `public/` by default.

Required deliverables:
1. schema 3.2 lesson manifest and source/coverage map;
2. storyboard and three-layer timeline;
3. audio + measured word timings (or an explicit blocker);
4. all referenced assets with provenance and approval status;
5. rendered MP4 and caption/reference track when rendering is possible;
6. QA frames/contact sheet and validator output;
7. short report stating what passed, failed, was not run, and the exact renderer/branch/commit used.

Never call a lesson "complete" if only the storyboard/manifest exists. Use statuses: `DRAFT`, `ASSET_BLOCKED`, `RENDER_BLOCKED`, `RENDERED_UNVERIFIED`, or `VERIFIED`.

## Non-negotiable rejection list

Reject: static slideshow; book-page video; moving text over a static illustration; camera shake/zoom on a still; still Noor image with animated lips; code-drawn Noor mouth/face; fake or unlicensed character assets; silent placeholder audio described as narration; unsupported curriculum facts; and a visual that merely draws a word instead of explaining the concept.

## References

- `references/THREE_LAYER_CONTRACT.md` — timing and sidecar contract that extends the schema 3.2 core manifest.
- `references/BENCHMARK_AND_ROUTING.md` — existing Skills and renderer comparison with reuse decisions.
- `schemas/animation-tracks.schema.json` — structural schema for the supplemental tracks sidecar only.
- `scripts/validate_animation_tracks.py` — validates the supplemental tracks against schema 3.2 scene references.
- Core lesson schema and validator: `lessonkit/manifest.schema.json` and `lessonkit/validate_lesson.py`.
