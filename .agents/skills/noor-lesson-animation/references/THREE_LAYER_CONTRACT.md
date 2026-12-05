# Three-Layer Lesson Contract

**Package type:** `noor-animation-package`  
**Schema version:** `1.0`

The manifest is an orchestration contract. It is deliberately separate from any renderer's native schema. An adapter is required for Motion Canvas, Givemotion, HyperFrames, Remotion, or Manim.

## 1. Global clock

- One global timeline per lesson.
- Store all cue times in integer milliseconds.
- `timeline.duration_ms` is the measured final duration after audio is available.
- `timeline.fps`, width, and height are explicit; do not infer them from an engine default.
- All layers reference the same clock and may overlap intentionally.
- No layer may silently redefine the lesson's start time or duration.

## 2. Package structure

### Lesson and evidence

- `lesson_id`, subject, grade, output language, title.
- Source book, unit, lesson title, page range, curriculum file/record path.
- Source references use stable IDs and identify whether they support a fact, objective, vocabulary item, example, or misconception.
- Each knowledge-base concept, objective, script line, and educational visual has one or more source references.
- Unsupported additions are explicitly marked as extension with rationale; never merge them into verified source facts.

### Narration and timing

- Each spoken segment has an ID, text, language, concept ID, source references, and measured start/end.
- The audio asset has a stable ID/path, language, duration, and provenance.
- Word-level cues come from measured audio or a provided measured timing file. Estimated cues are draft-only.
- Textbook/reference text and word-highlight timing live in their own track. Captions are separate from the visual scene.

### Layer A — `application_motion`

Each cue contains:
- `id`, `target_id`, `kind`, `start_ms`, `end_ms`, and `motion`.
- An explicit purpose such as focus handoff, reveal, navigation, question state, answer feedback, transition, or progress.
- Optional source/asset reference if the UI animation uses a recorded interface clip.

The application layer describes presentation motion. It is not authorization to edit the real application.

### Layer B — `noor_performance`

Each cue contains:
- `id`, `asset_id`, approved `character_reference_id`, `performance_state`, `start_ms`, `end_ms`.
- The source must be an approved generated video clip from the Noor clip library.
- The selected clip's provenance, generation/approval status, licence, and actual file path must be present in the asset registry.
- A missing clip is a blocker, not an invitation to use a static portrait or code-driven mouth.

Allowed performance states: `talk_front`, `listen_tilt`, `encourage`, `gentle_correct`, `think`, `celebrate`, `wave_close`.

Forbidden source/technique: still image, PNG cutout, CSS face/eye/mouth rig, vector mouth drawing, generated mouth overlay, face warping, portrait pan/zoom used as character motion.

### Layer C — `educational_visuals`

Each scene contains:
- `id`, `concept_id`, optional `example_id`, `method`, `start_ms`, `end_ms`.
- A written visual intent that describes the relationship to be understood, not a literal redraw of the source sentence.
- One or more `motion_actions` with target ID, action, start/end, and from/to state or measurable path.
- One or more source references.
- A QA proof target identifying the key moving entity and the frames where its state must differ.

Approved method registry (extensible only when the new method is documented): `cycle`, `process_chain`, `system_map`, `mind_map`, `comparison_split`, `cutaway_anatomy`, `classification_tree`, `number_line`, `place_value`, `bar_model`, `balance_scale`, `ruler`, `timeline`, `map_route`, `dialogue_exchange`, `metaphor_reveal`, `experiment`, `question_reveal`, `geometry_transform`.

The method name alone does not prove motion. Every scene must define an object that changes state over time.

## 3. Coverage and timing invariants

1. All scene/cue IDs are unique within the manifest.
2. All timestamps are integers, non-negative, and end no later than `timeline.duration_ms`.
3. Every teaching script line references a known concept and at least one source reference.
4. Every educational scene references a known concept and at least one source reference.
5. Every educational scene has at least one motion action and a QA proof target.
6. The lesson uses at least two distinct educational explanation methods, unless the owner explicitly approves a one-method special case and the reason is recorded.
7. Each worked example is shown through at least two distinct methods.
8. Every spoken segment overlaps at least one educational scene that teaches the same concept.
9. Noor clip cues may not overlap with a different character identity/reference. If the scene needs Noor but no approved clip exists, mark the package `ASSET_BLOCKED`.
10. All three layers use the same global timeline; they are independently authored and replaceable.
11. The text-reference/highlight layer does not carry the educational explanation by itself.
12. Measured audio duration, narration timing, subtitles, and timeline duration agree within 100 ms where the audio source supports that precision; otherwise record the measured tolerance.
13. The rendered video must contain real audio for a narrated lesson. Silent fixture audio is never acceptable for final acceptance.

## 4. Status

- `DRAFT`: content/timing/assets are being authored; may contain estimated durations.
- `ASSET_BLOCKED`: required approved Noor or educational assets are unavailable.
- `RENDER_BLOCKED`: package is structurally ready but there is no verified compatible renderer/adapter.
- `RENDERED_UNVERIFIED`: MP4 exists but frame/audio/layer QA is incomplete.
- `VERIFIED`: manifest validation, real render, frame review, audio review, muted comprehension, and layer-synchronization gates all passed.

## 5. Renderer adapter boundary

An adapter must document:
- accepted manifest version;
- mapping of the three tracks to engine tracks/compositions;
- mapping of media paths and fonts;
- timeline/FPS/resolution policy;
- how audio and word timings are attached;
- exact render and probe commands;
- how frame-difference evidence is generated;
- known unsupported fields.

A renderer that accepts only a basic `hook/wonder/explain/diagram/question/recap` fixture does not automatically support this contract. Verify the adapter with a real lesson beat before claiming compatibility.
