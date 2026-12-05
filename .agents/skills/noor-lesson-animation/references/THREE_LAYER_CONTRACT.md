# Three-Layer Animation Tracks — Sidecar Contract

Core lesson schema: lessonkit/manifest.schema.json (schema 3.2).
Core validator: lessonkit/validate_lesson.py.
Supplemental schema: schemas/animation-tracks.schema.json.

This sidecar supplements the core lesson manifest. It is not a second curriculum schema and must not duplicate lesson text, objectives, scene content, or the source coverage map.

## One lesson, one scene graph, one local clock per scene

The core manifest is an interactive scene graph. Its `sequence` is the default route; `expect.choices`, `retry_next`, `timeout_next`, `give_answer_next`, and each scene's `next` can expose additional branches. The default sequence is therefore not guaranteed to enumerate every scene.

- The schema 3.2 manifest owns the curriculum, the full set of scenes, branch logic, scene durations, and educational board instructions.
- The sidecar owns the three independently replaceable animation tracks and reference/highlight timing.
- Every cue uses integer milliseconds relative to the start of its own `scene_id`. Every scene-local clock starts at zero.
- `timeline.scene_durations_ms` maps every core scene ID, including branch-only scenes, to the same `duration_ms` as the core manifest.
- All three motion layers and the reference/highlight track use the same local clock within a scene.
- A renderer calculates cumulative offsets for the selected path through the scene graph when it builds a linear MP4. It must not rewrite the sidecar's scene-local cue times.
- Every cue references a valid core scene ID and must fall inside that scene's local interval.
- Replacing a Noor clip must not require reauthoring board movement; replacing board movement must not require regenerating Noor footage.

## Track A — application_motion

Represents presentation movement in the rendered media: transitions, focus handoffs, reveal/hide of panels, progress cues, question/answer presentation, and feedback states.

Each cue has a target, explicit purpose, action, from/to state, scene ID, and exact time range. Motion must help teaching or navigation; decoration alone is not a purpose. This media layer does not authorize changing the actual Miss Noor application.

## Track B — noor_performance

- A cue must reference an approved generated Noor video clip.
- Record clip path, canonical character reference ID, provenance, approval reference, performance state, and timing.
- Allowed states: talking, listening, thinking, gentle_correct, encouraging, celebrating, wave_close.
- Forbidden: still portraits, PNG cutouts, CSS/SVG face rigs, code-drawn mouths, lip-sync overlays, face warps, or camera pan/zoom over a still.
- Missing approved footage is ASSET_BLOCKED, not permission to substitute a still.
- For every core noor_cam scene, the core visual must be kind clip and a corresponding sidecar performance cue must exist.

The core schema 3.2 and its validator allow pose visuals, which is why the current nine corpus sample manifests can pass the core lesson structure gate while still failing this stricter Noor media contract. In the checked 5 December 2026 snapshot, all nine sample manifests used pose visuals for every Noor-camera scene. Treat them as draft teaching/storyboard examples, not approved character footage. Do not downgrade this sidecar rule to make the samples pass.

## Track C — educational_visuals

Every educational cue references a schema 3.2 board_cam scene and specifies:
- concept ID and registered explanation method;
- primary_mover and the teaching relationship the learner should notice;
- action, from/to state, and time range;
- before/after sample times that can be inspected.

Every board_cam scene must have at least one educational cue with a primary mover. A plate/background alone does not count as movement. The actual learning object must move or transform in a way that teaches the concept. A sequence of draw/item/mark reveal operations alone is not sufficient unless it produces an explicit, concept-relevant state change of the instructional object. Require before/after frame evidence and measured frame difference on the primary mover.

## Separate text-reference/highlight track

The short permitted book excerpt and measured word highlights are separate from the explanatory graphics. They support source grounding but are not the visual explanation. Never bake fake handwriting or the full textbook page into the board.

## Validation

First run the repository's core validator:

~~~bash
python3 lessonkit/validate_lesson.py lesson.manifest.json --previous previous.manifest.json --audio-dir audio/
~~~

Then run the sidecar validator:

~~~bash
python3 .agents/skills/noor-lesson-animation/scripts/validate_animation_tracks.py lesson.animation-tracks.json --manifest lesson.manifest.json
~~~

Use --require-ready only when real audio, approved Noor clips, and the renderer are available. The sidecar validator is additive and does not replace any R01–R21 rule.

## Proof boundary

A schema validator can check cue references, allowed source types, timing bounds, required actions, and requested sample frames. It cannot prove that rendered pixels changed or that a visual teaches effectively.

Final VERIFIED status also needs actual MP4 inspection, audio/word-timing inspection, before/middle/after frame evidence for every key action, measured frame-difference proof on the moving object, muted-viewing comprehension, and review of the synchronized layers.
