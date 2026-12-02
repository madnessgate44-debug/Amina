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

The approved art set contains separate full-portrait expression illustrations: normal, talking, curious, encouraging, proud, happy, laughing, and angry. These are complete images, not separated head/eye/mouth/arm layers. The current React renderer therefore uses the existing expression image for the requested state and applies restrained whole-portrait motion.

First implementation: idle float, speaking emphasis, listening tilt, thinking tilt, encouragement pulse, and one-shot celebration. The talking.webp illustration is selected for the speaking state. This is not phoneme-accurate lip-sync.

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

- Micro feedback: 120–180 ms.
- Standard interface transitions: 240–340 ms.
- Teaching emphasis: 450–900 ms.
- Scene changes: 500–900 ms, only when content needs a new focus.
- Character idle cycles: 3.5–5.0 s, low amplitude.
- Character gesture: 450–850 ms, finite and state-triggered.
- Easing: cubic-bezier(.2,.8,.2,1); avoid overshoot for instructional objects.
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

- Current character artwork is a set of full-portrait expression frames; no verified layered rig or viseme set exists yet.
- The existing science video uses placeholder local Piper narration.
- Three Feed clips are experimental and not wired into the production app.
- The photosynthesis MP4 is 2 fps and is a sequential diagram reveal, not smooth motion.
- 99 SVG diagrams are static source illustrations.
- The previous screen-transition recording is not proof of a production transition system.
- This first code pass has not yet been run through typecheck, tests, browser capture, or Android QA in this session.
