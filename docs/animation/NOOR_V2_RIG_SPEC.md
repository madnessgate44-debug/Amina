# Noor v2 Character Rig Specification

**Status:** PROVISIONAL — rig architecture and motion contract are defined; pixel-level pivots and layer extraction are blocked on the approved Noor v2 source artwork in editable/layered form.

**Authority:** Issue #218; approved Noor v2 artwork only. This document does not authorize redesign, redraw, generated substitutes, palette changes, outfit changes, or facial-identity changes.

## 1. Source-art gate

The repository handoff states that the approved v2 portrait is currently a flattened image and that the expected assets were not present in the inspected `main` tree. The linked Figma workspace was inspected at the page-list and selected-page metadata level; the available reads did not establish that a layered Noor character exists. Further Figma reads were blocked by the Starter-plan MCP call limit.

Before production rigging, obtain the original editable source (preferred order):

1. Original layered PSD/Krita/Procreate file from the artist.
2. Original Figma character frame with independently editable parts.
3. A source-quality transparent artwork export plus artist-approved separated parts.

### Current repository assets (verified on main)

The repository currently has these transparent RGBA full-character pose exports under `public/noor/cut/`:

| File | Canvas dimensions | Verified format | Appropriate use |
|---|---:|---|---|
| `normal.png` | 360×517 | PNG RGBA | Neutral pose/expression |
| `talking.png` | 428×520 | PNG RGBA | Speaking expression pose only |
| `curious.png` | 360×517 | PNG RGBA | Listening/thinking expression pose |
| `encouraging.png` | 360×517 | PNG RGBA | Encouraging pose |
| `proud.png` | 360×517 | PNG RGBA | Positive/achievement pose |
| `happy.png` | 428×520 | PNG RGBA | Happy pose |
| `laughing.png` | 428×520 | PNG RGBA | Laughing pose |
| `angry.png` | 428×520 | PNG RGBA | Angry pose (not a default learner-feedback state) |
| `portrait.png` | 560×603 | PNG RGBA | Larger portrait/host image |

These files have transparency, but each is still a complete pose. The canvas sizes differ (360×517 vs 428×520, plus 560×603 portrait), so they are not a registered sprite sheet and do not provide independent face/limb controls. They may be used for state-based pose selection while the rig is blocked, but they must not be mistaken for rig layers or used to infer missing anatomy.

Do not auto-cut, inpaint, or generatively reconstruct hidden anatomy and call it original artwork. If only a flattened image is available, use it unchanged for portrait/idle presence and request the editable source for articulated motion.

## 2. Required layer package

All parts must retain the exact approved v2 appearance, proportions, face, hairstyle, clothing, accessories, linework, and colors.

| Layer ID | Required content | Notes |
|---|---|---|
| `noor_bg` | Original background / transparency | Separate from character |
| `noor_back_hair` | Hair behind head/torso | Preserve original silhouette |
| `noor_torso` | Torso and clothing | Neutral base pose |
| `noor_neck` | Neck | Overlap hidden under head and collar |
| `noor_head` | Face/head base | No facial features baked in if separable |
| `noor_front_hair` | Foreground hair/fringe | Must overlap forehead naturally |
| `noor_brow_L`, `noor_brow_R` | Independent eyebrows | Preserve exact shape |
| `noor_eye_L_open`, `noor_eye_R_open` | Open eyes | Separate pupils only if source supports it |
| `noor_eye_L_closed`, `noor_eye_R_closed` | Closed-eye artwork | Artist-approved; do not synthesize from a crop |
| `noor_mouth_neutral` | Neutral mouth | Rest state |
| `noor_mouth_MBP` | Closed/lips-together viseme | /m/, /b/, /p/ |
| `noor_mouth_A` | Open broad vowel | /a/ family |
| `noor_mouth_E` | Spread vowel | /e/, /i/ family |
| `noor_mouth_O` | Rounded vowel | /o/, /u/ family |
| `noor_mouth_FV` | Lower lip/upper teeth | /f/, /v/ |
| `noor_upperarm_L`, `noor_upperarm_R` | Upper arms | Shoulder pivots |
| `noor_forearm_L`, `noor_forearm_R` | Forearms | Elbow pivots |
| `noor_hand_open_L/R` | Open hands | Only where supported by original pose |
| `noor_hand_point_L/R` | Pointing hands | Artist-approved alternate pose |
| `noor_accessories` | Any separate accessories | Preserve original position and details |

If the source does not contain alternate hands, eye states, or mouth shapes, mark those assets **missing** and request them. Do not fabricate them without explicit art approval.

## 3. Coordinate and pivot convention

Use a single character canvas with the original artwork's aspect ratio and a shared origin. Keep every exported layer at the same canvas dimensions and registration; do not tightly crop individual layers unless the rig importer preserves an explicit offset.

Record pivots as normalized coordinates `(u, v)`, where `u = x / canvasWidth` and `v = y / canvasHeight`. The following are semantic anchor definitions, not guessed pixel coordinates:

| Rig control | Pivot anchor | Calibration rule |
|---|---|---|
| `root` | Character ground/contact point | Keep fixed during idle and gestures |
| `torso` | Center of upper torso | Must not drift relative to clothing |
| `neck` | Neck center at collar | Hidden overlap prevents gaps |
| `head` | Neck/head joint | Head rotation must not expose cut edges |
| `hair_front` | Scalp attachment region | Secondary motion only after head calibration |
| `shoulder_L/R` | Anatomical shoulder center | Match visible shoulder seam |
| `elbow_L/R` | Anatomical elbow center | Forearm rotates around this point |
| `wrist_L/R` | Wrist joint | Hand follows forearm |
| `eye_L/R` | Eye center | Blink swaps artwork; no vertical squash by default |
| `mouth` | Mouth center | Viseme swaps preserve identical registration |

Measure and record the actual normalized values only after the layered source is imported. Maintain overlap/bleed under joints so no transparent seams appear at maximum rotation.

## 4. Rig hierarchy and draw order

Recommended parent hierarchy:

```text
root
├── back_hair
├── torso
│   ├── neck
│   │   └── head
│   │       ├── eyes
│   │       ├── brows
│   │       ├── mouth
│   │       └── front_hair
│   ├── upperarm_L -> forearm_L -> hand_L
│   └── upperarm_R -> forearm_R -> hand_R
└── accessories (only where their original overlap requires it)
```

Actual draw order must follow the approved artwork's occlusion: back hair behind head; neck behind jaw and collar; forearms/hands in front or behind torso according to the source pose; fringe in front of forehead. Validate at every extreme pose.

## 5. Motion states and transitions

| State | Character behavior | Entry / exit |
|---|---|---|
| `idle` | Low-amplitude breathing, occasional blink | Default; no continuous head bob |
| `listening` | Breathing; slight attentive head angle; blink | Enter on learner turn |
| `speaking` | Audio-synchronised visemes; restrained brow/hand emphasis | Enter on voice start; exit on audio end |
| `explaining` | One controlled hand gesture; optional small head turn | Gesture only when lesson visual needs emphasis |
| `pointing` | Arm raises toward a specified on-screen target | Target must be supplied by lesson scene |
| `encouraging` | Brief open-hand gesture and approved smile/expression | Return to idle/listening |
| `correcting` | Calm attentive expression; small corrective gesture | No angry, shaming, or exaggerated expression |

Transitions must be interruptible and return to a valid neutral pose. Do not stack simultaneous gesture clips on the same joints.

## 6. Initial timing and range envelope

These are conservative starting limits for a first animation pass. Calibrate against the real artwork and review at phone size before acceptance.

| Motion | Initial duration | Initial range |
|---|---:|---:|
| Breathing cycle | 3.5–4.5 s | Torso scale Y 0.5–1.0%; vertical offset ≤ 1% character height |
| Blink | 100–160 ms | Swap open/closed eye art; no scaling |
| Head turn | 350–600 ms | ±4° to ±6° from neutral |
| Head settle | 250–400 ms | Ease-out; no overshoot beyond ±1° |
| Shoulder raise | 400–650 ms | ±8° to ±15°, subject to art overlap |
| Elbow bend | 350–600 ms | Calibrate to pose; avoid joint gaps |
| Point gesture hold | 500–1,200 ms | Hold only while target is relevant |
| Return to neutral | 300–550 ms | Smooth, no bounce |
| Brow expression | 120–220 ms | Swap or small rotation only if separate art exists |

Use ease-in-out for intentional movement and ease-out for settling. Avoid elastic/bouncy easing, rapid repeated movement, sparkle bursts, and constant idle loops that compete with reading.

## 7. Viseme and audio synchronisation

Use six minimum mouth groups plus neutral:

- `REST`: silence / pause.
- `MBP`: /m/, /b/, /p/.
- `FV`: /f/, /v/.
- `A`: open vowel family.
- `E`: spread vowel family.
- `O`: rounded vowel family.
- `LTH`: optional tongue/teeth family only if a matching approved drawing is supplied.

Map phonemes to viseme groups using the final French/Arabic/English audio transcript and actual audio timestamps. Do not use one language's phoneme map as a substitute for another. Coalesce adjacent identical visemes; preserve closures for plosives; keep silence at `REST`. Use audio playback time as the clock, not independent JavaScript timers.

Required data shape:

```json
{
  "audio": "lesson-audio-fr.wav",
  "language": "fr",
  "durationMs": 0,
  "visemes": [
    { "startMs": 0, "endMs": 0, "shape": "REST" }
  ]
}
```

The zero values are schema placeholders and must be replaced from the real audio analysis. The current robotic test voice is not the final child voice; do not lock lip-sync timings to it.

## 8. Implementation boundary

- Keep the original layered artwork as the single source of truth.
- Use a 2D cut-out rig (e.g. OpenToonz Plastic Tool or another free local rigging workflow) for articulated character motion.
- Export transparent, registered layers or rendered transparent clips for the React lesson player.
- Use the app's existing motion layer for screen/UI transitions; character rig motion and UI motion remain separate systems.
- Pre-render expensive character/lesson sequences where needed for Android performance.
- Keep captions and lesson controls independent of the character animation.
- Respect `prefers-reduced-motion`: stop breathing, head turns, idle loops, and decorative movement; keep static Noor art and all learning controls usable.

## 9. Acceptance gates

The rig is not accepted until all are true:

1. Every source layer is traceable to the approved Noor v2 artwork or explicitly approved artist-supplied alternate.
2. Neutral composite is visually identical to the approved source at 100% overlay (no changed face, outfit, palette, proportions, or linework).
3. No transparent gaps or detached-looking joints appear across the full motion envelope.
4. Idle, listening, speaking, explaining, pointing, encouraging, and correcting can be entered/exited without pose corruption.
5. Blink and viseme swaps do not jump position or scale.
6. Lip-sync follows actual audio timestamps in French, Arabic, and English independently.
7. Reduced-motion mode disables nonessential character motion.
8. Android phone-size preview remains smooth and does not block captions, controls, or lesson interactions.
9. Deliverables include source project, layer exports, pivot map, animation clips, viseme timeline, and a short phone-size QA recording.

## 10. Current blocker and next action

**Blocked:** source artwork is not currently available to this task as an editable/layered character file. The Figma MCP read limit prevented confirming whether the character exists on another page or component in the linked file.

**Next action:** obtain the artist's original layered file or restore the exact approved character source into the Figma workspace/repository. Then:
1. Inventory actual layer names and dimensions.
2. Create the normalized pivot map from measured joints.
3. Build and screenshot a neutral composite overlay against approved v2.
4. Rig idle and blink first; review before gestures.
5. Add hand poses and body motion only from approved source parts.
6. Record final voice audio, generate language-specific viseme timestamps, then implement lip-sync.

No generated replacement character, AI inpainting, guessed pivot coordinates, invented voice timing, or unverified claim of completed rigging is permitted.
