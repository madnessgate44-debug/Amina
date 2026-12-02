# Miss Noor — Unified Animation System

Status: implementation started; this is the working animation contract.
Owner direction: animate the complete Miss Noor experience, including Mademoiselle Noor herself.
Brand constraint: preserve the approved contemporary Alexandrian teacher artwork and warm orange/sun-yellow product identity. No character redesign.

## 1. Animation layers

1. Character performance: expression selection, idle presence, listening, thinking, speaking, encouragement, celebration, and future head/eye/mouth/shoulder/arm/hand rigging.
2. Teaching visuals: concept-specific diagrams, processes, object transformations, comparisons, spatial relationships, and step-by-step demonstrations.
3. Lesson direction: scene entrances, focus shifts, visual reveals, question beats, recap, and transitions between explanation and learner interaction.
4. Product interaction: screen navigation, cards, tabs, progress, feedback, loading, success, errors, and Feed playback.
5. Media production: reusable scene templates, narration timing, captions, localization, posters, and export profiles.

## 2. Character performance

The approved art set contains transparent full-character pose cutouts at `public/noor/cut/`: normal, talking, curious, encouraging, proud, happy, laughing, and angry. These are complete poses, not separated head/eye/mouth/arm layers. The current React renderer uses these transparent PNGs for the requested state and applies restrained whole-portrait motion.

First implementation: idle float, speaking emphasis, listening tilt, thinking tilt, encouragement motion, and one-shot celebration. The transparent `talking.png` pose is selected for the speaking state. This is not phoneme-accurate lip-sync.

Next rig phase: inspect original source resolution and transparency; create a registered layered rig from the approved artwork (body, neck/head, hair front/back, eyes, brows, mouth visemes, shoulders, upper/lower arms, hands). Keep the same face proportions, hairstyle, clothing, palette and silhouette. Build a state machine driven by the existing NourState so callers do not need to change. If the original art cannot be separated cleanly, use a consistent frame-based sprite set rather than deforming the face.

Character states:
- idle: breathing/weight shift, occasional blink, relaxed neutral expression.
- talking: synchronized viseme sequence when audio timing is available; subtle gesture beats, no continuous bouncing.
- listening: attentive stillness, small head inclination, blink.
- thinking/confused: short gaze and head changes; never caricature.
- encouraging: warm smile, small open-hand gesture, controlled accent halo.
- celebrating: one brief, restrained positive gesture; no endless bounce.
- gentle_correct: reassuring expression and small nod; feedback remains clear in text and color.

## 3. Teaching animation grammar

Every lesson scene must answer one learning question. Choose the visual mechanism that explains the concept:
- Sequence/process: stages transform in causal order; preserve state between steps.
- Anatomy/biology: parts remain spatially anchored; highlight only the active structure.
- Mathematics: quantities move, group, split, align, or transform visibly; labels stay attached.
- Language: word order, sound, morphology, and sentence structure animate as meaningful units.
- Geography/social studies: maps, routes, regions and resource flows use accurate geometry.
- Question/recall: pause the scene, transfer focus to the learner, then reveal feedback.

No generic zoom-only slideshow. A still illustration may be a source layer, but the teaching event itself must visibly change.

## 4. Motion tokens

Implemented CSS tokens: micro 140 ms, standard 300 ms, scene 850 ms; standard easing `cubic-bezier(0.4, 0, 0.2, 1)`, enter easing `cubic-bezier(0, 0, 0.2, 1)`, gentle easing `cubic-bezier(0.45, 0, 0.55, 1)`. The app shell now applies a 16 px fade/rise on non-immersive tab changes; the immersive Feed is excluded. The loading state now uses the thinking-state Noor cutout and a calm indeterminate progress bar. Feed Noor caption/reaction bubbles enter with a 300 ms, 8 px rise after a 400 ms delay; media loading uses a calm pulse and hotspot state changes use color-only transitions. Existing global reduced-motion CSS collapses animation and transition durations; the loading bar becomes static and screen/caption entrance motion is disabled.

Remaining targets: teaching emphasis 450–900 ms; character idle cycles 3.5–5.0 s at low amplitude; finite character gestures 450–850 ms. Avoid overshoot for instructional objects.
- Animate named properties only. Avoid transition: all.
- One primary mover per visual region. Motion must teach, orient, or acknowledge.

## 5. Localization and accessibility

- UI copy and captions remain app text, not baked into video.
- Support Arabic RTL, French and English using one scene timeline and locale-specific text/audio tracks.
- Keep reading order and focus order stable when objects move.
- Respect prefers-reduced-motion: stop loops, remove travel and use static state changes with text/icon feedback.
- Avoid flashing, rapid oscillation, and motion that obscures labels.
- Character motion must never block controls or delay navigation.

## 6. Production and acceptance

Each animation asset must have: concept ID, lesson/source reference, learning objective, scene list, visual assets, motion events, audio timing, caption tracks (AR/FR/EN as required), poster, dimensions, frame rate, duration, and a reproducible build command.

Acceptance requires:
- Character identity matches approved source art in every state.
- Speaking animation is synchronized to audio before it is called lip-sync.
- No distorted face, extra fingers/limbs, clothing drift, or inconsistent scale.
- The educational concept is understandable with audio muted.
- Captions are accurate and synchronized.
- Real device/browser playback is smooth and does not block interaction.
- 390×844 and 1365×900 screenshots/video evidence in Arabic, French and English.
- Reduced-motion behavior is verified.
- Source assets and build inputs are committed or reproducibly available.

## 7. Current known gaps

- [V] Instinct identified the Figma source as `Mademoiselle Noor — App Design`, file key `opFaCjLw04tFVn139mdl6z`, URL https://www.figma.com/design/opFaCjLw04tFVn139mdl6z/. The 30 ordered 390×844 comps are on page `02 — Écrans (FR)`, container `Frame 1` (node `14:12`), as a 6×5 grid. All are single flat PNG fills; Noor, tab bar and icons are baked into the images. The 30 node IDs are recorded in the source inventory below.
- [V] Instinct confirms no editable Noor v2 PSD/AI/Figma component is currently recovered. Available art is `public/noor/*.webp` expression portraits and `public/noor/cut/*.png` transparent full-pose cutouts. Artist-approved layered export remains a hard dependency for articulated rigging and accurate visemes. No redraw, inpainting or generated anatomy.
- [V] The L1–L3 lesson-film renderer is not in the repo; its render script and scene/narration sources remain on the pipeline agent's machine. The manifest schema and pilot output are documented below; `animations/motion-canvas-generic-test/` and `animations/build-media.sh` are separate tools and must not be represented as the lesson renderer.
- [V] The three Feed clips all map to manifest `sci-g5t2-l1` (Science FR G5 Term 2, Concept 3.1 Leçon 1). They remain draft-only, unwired and unmerged. Do not render another batch until a new lesson ID is selected.

### Figma screen-composition inventory (reported by Instinct; not yet independently re-read due Figma MCP Starter call limit)

File: `Mademoiselle Noor — App Design` — https://www.figma.com/design/opFaCjLw04tFVn139mdl6z/
Page: `02 — Écrans (FR)`; container: `Frame 1`, node `14:12`; 30 frames, 390×844, 6×5 grid. Every frame is a single flat PNG fill, not layered UI or character artwork.

| Screen | FR | EN | AR |
|---|---:|---:|---:|
| 01-splash | `9:2` | `12:4` | `12:5` |
| 02-hero | `12:2` | `9:3` | `9:4` |
| 03-feed | `9:5` | `9:6` | `9:7` |
| 04-accueil | `9:8` | `9:9` | `9:10` |
| 05-biblio | `9:11` | `12:6` | `12:7` |
| 06-profil | `12:8` | `12:9` | `12:10` |
| 07-question | `12:11` | `12:3` | `14:2` |
| 08-loading | `14:4` | `14:5` | `14:6` |
| 09-empty | `14:7` | `14:8` | `14:9` |
| 10-error | `14:10` | `14:11` | `14:3` |

### Existing lesson-film manifest contract (reported by Instinct; renderer implementation not yet exported)

Example manifest: `chatgpt-home/review/animation-package/metadata/noor-lesson-manifest.json` on branch `review/animation-media-package`. Top-level fields: `id`, `title`, `language`, `voice`, `voiceLabel`, `size: [540,960]`, `scenes`. Scene types: `hook`, `wonder`, `explain`, `diagram`, `question`, `recap`. Voice pilot: local offline Piper `fr_FR-siwis-medium`, labelled `placeholder-local-piper`; audio timing is computed from synthesized audio. Pipeline contract: manifest → per-scene MP4 parts → assembled film + SRT captions; pilot outputs `videos/sci-g5t2-l1.mp4` (540×960, 20fps, AAC, 88s) and `subtitles/sci-g5t2-l1.srt`; ffprobe JSON in `metadata/ffprobe/`.

The actual renderer script and scene-image/narration sources have not been committed/exported. Instinct has been asked to package the real renderer, dependencies, fixture and deterministic build command without changing the existing L1–L3 outputs.
- The existing science video uses placeholder local Piper narration.
- Three Feed clips are experimental and not wired into the production app.
- The photosynthesis MP4 is 2 fps and is a sequential diagram reveal, not smooth motion.
- 99 SVG diagrams are static source illustrations.
- Only the app-shell tab-enter transition is implemented so far; the full ten-screen transition system and Feed motion still need implementation/verification.
- First slice verification: TypeScript check, production build and targeted suites pass; repository CI #812 passed blocking typecheck, full `npm test` and build. A 22-second browser preview is hosted at https://noor-motion-preview-forge-fe22.vercel.app/.
- Android QA, 390×844 / 1365×900 visual matrix and language-specific visual QA remain outstanding.
