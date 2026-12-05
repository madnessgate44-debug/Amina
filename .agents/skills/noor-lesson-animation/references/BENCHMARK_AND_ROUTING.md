# Noor Lesson Animation — Skills, Agents and Renderer Benchmark

**Checked:** 5 December 2026
**Scope:** targeted comparison of reusable agent Skills, agent runtimes, and render engines for a school lesson → teacher-led animated explanation. This is not a claim that every tool on the internet was enumerated.

## Findings

| Source | Skills / agents found | What it contributes | What it does not provide |
|---|---:|---|---|
| OpenAI-authored openai/skills | 0 end-to-end video-lesson Skills; 2 adjacent helpers reviewed | skill-creator authors a Skill; imagegen creates raster visual assets | No curriculum-to-original-teaching-script-to-layered-animation Skill was found in the official Skill repository search |
| OpenAI Agents SDK / Agents API | 2 agent-building/orchestration paths, not ready-made teaching agents | Specialist agents, tools, structured outputs, handoffs, agents-as-tools, durable sessions, managed sandbox | Framework/runtime only. Agents API and hosted execution have usage costs; not the default zero-cost path |
| Codex subagents | Native parallel delegation feature where the host supports it | Start specialist subagents, coordinate work, collect results | Not a prebuilt teaching team; current host availability must be confirmed |
| Project-local lessonkit on main | 1 schema 3.2 + 1 validator (R01–R21) | Existing lesson structure, board plates/steps, camera/pose rules, teaching lines, branching, methods/examples, coverage, audio-duration checks | Does not implement three independently replaceable tracks or prove actual rendered pixel movement/audio quality |
| OpenAI Codex plugin mirror: HyperFrames by HeyGen | 5 Skills | HTML/CSS/GSAP composition, CLI render/inspect, reusable registry, GSAP animation, website-to-video | Authored by HeyGen, not OpenAI; not curriculum-aware; documented Kokoro languages do not include Arabic |
| Remotion | 14 documented Skills | Composition, markup, studio, rendering, maps, elements, captions, SaaS, interactivity, docs, licensing, upgrades, multimedia | Strong render framework, not pedagogy or curriculum grounding. Free License can cover eligible individuals/teams up to three; larger automated video products may incur $0.01/render with a $100/month minimum |
| iart Explainer Video pack | 5 Skills | Explainer script/storyboard/render, diagrams/charts, whiteboard, isometric, data-driven recap | General explainer grammar; not Noor's character or curriculum method |
| iart Manim pack | 1 Skill | Mathematics, geometry, functions, physics/CS scenes | Specialist visual engine, not a complete teacher/video compositor |
| Givemotion | 1 Skill + MIT engine | HTML/CSS/SVG/canvas/WebGL, media clips, frame-exact timeline, check/review/render, UI motion and partial rerender | Does not create Noor footage or derive the lesson's teaching method |
| Motion Canvas community Skill | 1 relevant Skill located | Motion Canvas authoring and frame-capture review | Does not supply curriculum pedagogy or Noor's character system |
| Narrated Video Toolkit | Agent guide + scripts/templates | Word-level voice timing → visual cue sync → captions → video assembly; compares Manim, HyperFrames, Remotion, Motion Canvas | Toolkit/runtime requiring development environment; no Noor-specific teaching/character design |

## OpenAI: what is actually available

### Skills

- skill-creator: use it as the authoring pattern for a focused reusable Skill; it is not the lesson generator.
- imagegen: use only to create a required raster visual asset. It does not produce the animated lesson or real Noor character performance by itself.
- openai/plugins/plugins/hyperframes: the OpenAI plugins repository mirrors a Codex plugin with five Skills. Its own metadata names HeyGen as the developer/author. It is a third-party plugin in the OpenAI repository, not an OpenAI-authored Skill.

### Agents

- Agents SDK: a code-first framework in which the application defines specialist agents, their instructions, tools, guardrails, structured outputs, and handoffs. The SDK runs in the application environment.
- Agents API: a managed Codex agent harness with sessions, sandbox execution, orchestration, context management, and subagent delegation. Its model, tool, and hosted-sandbox usage is billed.
- Codex subagents: native Codex workflow supports spawning bounded specialists in parallel and collecting results when that capability exists in the active host. Documentation does not prove that every client/account has it enabled.
- None of these is a prebuilt curriculum analyst / storyboard director / animator / Noor performer team. The role definitions in this Skill become real agents only when a runtime actually starts them.

## Skills currently connected to ChatGPT in this session

The connected plugin-skill catalogue returned **107 entries** on 5 December 2026. These are third-party app/plugin Skills, not all authored by OpenAI. The relevant adjacent entries found in that catalogue are:

| Connected Skill family | Relevant entry | Useful capability | Why it is not the Noor lesson engine |
|---|---|---|---|
| Canva | `canva-social-media-campaign` | Produces an editable social campaign including a 15-second vertical MP4 | A social/reel creative workflow, not curriculum analysis or a three-layer interactive lesson. Canva's AI/video allowance and rights must be checked at use time; no free quota is assumed. |
| Canva | `canva-agent-guide`, `canva-edit-design`, `canva-cli` | Canva workflow discovery, editable design changes, and API/asset operations | Useful production/editor tooling, but does not enforce Noor identity, curriculum sources, or real educational-object motion. |
| Figma | `figma-use-motion`, `figma-implement-motion` | Keyframes and motion context in Figma; translate design motion to application code | Design/UI motion only; not a standalone educational video renderer or curriculum explainer. |
| Vercel | `build-agents`, `eve` | Architect and implement agent systems, subagents, durable workflows | Agent-runtime/build guidance, not a prebuilt team of school-teaching/video agents. |

These connected Skills are useful as optional production or design helpers when their connected account and free-tier constraints permit. They are not OpenAI-authored video Skills. The native ChatGPT `image_gen` tool can create/transform images, but it is not a video renderer and cannot replace Noor's generated performance clips or the code-driven teaching animation.

## Project-local system already available on main

The current main branch contains lessonkit/manifest.schema.json (schema 3.2) and lessonkit/validate_lesson.py (standard-library validator with structural checks and rules R01–R21). This is authoritative for the lesson core. It checks audio/camera/board plate/pose and board-step structure; question branches and reachability; lesson shape; 8–14 word lines; digit and feminine-address/pointing rules; caption correctness; unique lines; previous-lesson prop; method diversity and worked examples; coverage; strings; extension notes; and audio duration within 200 ms.

Reuse it instead of duplicating those checks.

Known gaps for this Skill:
- It validates the scene description and board steps, but does not prove the rendered pixels actually move.
- visual.kind permits still and pose as well as clip; Noor's stronger generated-video-only rule is not enforced by that schema.
- It does not define three separately replaceable timeline tracks for app motion, Noor performance, and educational object motion.
- It does not perform actual MP4/frame/audio QA.

The supplemental sidecar schema and validator cover these missing layer and cross-reference checks without replacing the 3.2 lesson manifest.

## Nine corpus manifests and existing lesson builders

The latest main snapshot checked on 5 December 2026 includes nine schema 3.2 sample manifests paired with the nine source lessons:

| Sample manifest | Subject / form | Scenes | Noor / board scenes |
|---|---|---:|---:|
| science-g5-t1-u9-l3-water-cycle | Science / process cycle | 23 | 11 / 12 |
| science-g5-t2-u10-l1-earth-systems | Science / interacting systems | 16 | 8 / 8 |
| math-ar-u1-l1-decimals-place-value | Maths Arabic / place value | 16 | 8 / 8 |
| math-g5-t1-u1-l6-estimer-somme-decimaux | Maths French / estimation | 12 | 6 / 6 |
| arabic-g5-u1-l2-reading-river | Arabic / reading and grammar | 17 | 8 / 9 |
| arabic-g5-poetry-hikayat-ataa | Arabic / poetry and metaphor | 17 | 8 / 9 |
| french-g5-u1-l1-salutations | French / vocabulary and dialogue | 16 | 8 / 8 |
| english-g5-u1-l1-life-along-the-nile | English / reading and ecosystem | 12 | 7 / 5 |
| social-g5-u1-l1-astronomical-location | Social studies / geography | 11 | 6 / 5 |

Existing lesson-specific builder scripts were found for six of those examples: `lesson1_water_cycle.py`, `lesson2_reading_river.py`, `lesson3_decimals.py`, `lesson4_poetry.py`, `lesson6_french.py`, and `lesson8_earth_systems.py`. The shared `lessonkit/mk.py` provides reusable manifest-building helpers. The checked snapshot did not include one lesson-specific builder for every one of the nine manifests. These files are useful project-native starting material, not a finished renderer or a single automatic lesson-to-video Skill.

### Sample quality gate — important

The nine manifests were parsed and inspected. In that snapshot, **all Noor-camera scenes use `visual.kind: "pose"`**, not approved generated video clips. The core schema/validator permits poses; the stricter Noor sidecar in this Skill rejects pose-based Noor performance. The examples therefore help with script, scene structure, explanation-method selection, source mapping, and branching, but they are not yet compliant final character media.

Board-step lists across the examples are predominantly `draw`, `item`, and `mark` operations. Those may progressively reveal components, but they do not automatically prove that the educational object itself moves. Only the French-decimals sample showed explicit `move` operations in the inspected board-step lists (two occurrences); this still does not prove the rendered pixels move. The Skill must require a primary instructional mover, a genuine from/to state change, and actual before/after frame-difference evidence.

The `audio` fields in the manifests are path references. Their presence does not prove the referenced WAV files exist, contain real speech, or match measured timings. Check the actual files.

**Decision:** reuse these nine manifests and six builders to learn the repository's existing lesson grammar. Do not accept a `pose` as Noor video, a reveal-only board sequence as educational animation, or an audio path as proof of a recorded voice. Keep the existing schema 3.2 and core validator; extend only the separate media-layer/timeline checks.

## Reuse and routing

### 1. OpenAI

Use skill-creator to author and maintain this Skill. Use imagegen only for new raster assets that cannot be produced more accurately as code/SVG.

Use native Codex subagents only when the current environment confirms support. Do not build an Agents API service under the zero-cost constraint. The Agents SDK is a framework if a future approved local orchestration runtime is built; it is not itself a free hosted agent.

### 2. HyperFrames by HeyGen

The Codex plugin in openai/plugins contains five Skills: hyperframes, hyperframes-cli, hyperframes-registry, gsap, and website-to-hyperframes.

It is useful for HTML+CSS+GSAP composition, audio tracks, captions, transitions, reusable scene blocks, and visual inspection. Requirements include Node.js 22+ and FFmpeg. Its built-in Kokoro voice catalog is not a solution for Egyptian Arabic. Use only if installed and commercial-use terms meet the project constraints.

### 3. Givemotion

Repository: https://github.com/givemotion/givemotion

- MIT-licensed local HTML-to-video framework and a compatible Skill.
- Supports deterministic frame/timeline work, media clips, CSS/SVG/canvas visuals, UI animation, review, snapshots, and partial rerender.
- It can compose an approved generated Noor clip with separately coded teaching visuals and app/presentation motion.
- It cannot generate Noor footage or author the pedagogy. It is the leading alternative to benchmark against Motion Canvas.

### 4. iart Explainer and Manim

- Reuse explainer-video for script/storyboard/narration timing discipline, not the product-marketing narrative formula.
- Reuse diagram-animation for progressive diagrams and charts, whiteboard-animation only where draw-on helps, and isometric-animation only where 2.5D improves comprehension.
- Use Manim for appropriate mathematics/geometry/science scenes, not as the master character/UI compositor.

### 5. Remotion and Motion Canvas

- Remotion is a credible deterministic React video renderer with 14 agent Skills. Its current Free License includes creation and automation for eligible individuals and teams of up to three; the separate Automators pricing lists $0.01/render with a $100/month minimum for entities outside that free eligibility. Confirm the actual operator/entity qualifies before choosing it.
- PR #224 exports the existing Motion Canvas renderer. It remains a separate open Draft PR on the check date. Reproduce the fixture from its exact head and inspect the frames/audio before adopting it.

## Recommendation

Do not create a replacement curriculum schema or a replacement full-manifest validator. The custom Noor Skill should:
1. Create the repository's schema 3.2 manifest and run lessonkit/validate_lesson.py.
2. Create a separate layer-timeline sidecar and run this Skill's supplementary validator.
3. Use the existing Motion Canvas renderer only if it passes an independent real-motion/audio reproduction.
4. Benchmark Givemotion as the alternative compositor on the same 8–12 second lesson beat.
5. Use Manim only for scenes where mathematical/scientific notation materially improves the lesson.

Benchmark no more than two renderers on identical script, voice, approved Noor clip, teaching visual, dimensions, frame rate, and timing. Score real object motion, face/asset fidelity, layer timing, muted comprehension, Arabic readability, reproducibility, rerender independence, and render time.

## Sources

- https://github.com/openai/skills
- https://developers.openai.com/api/docs/guides/agents/sdk
- https://developers.openai.com/api/docs/guides/agents/orchestration
- https://developers.openai.com/api/docs/guides/agents-api/overview
- https://learn.chatgpt.com/docs/agent-configuration/subagents
- https://github.com/openai/plugins/tree/main/plugins/hyperframes
- https://github.com/heygen-com/hyperframes
- https://www.remotion.dev/docs/agents/skills
- https://www.remotion.dev/docs/license/pricing
- https://convert.remotion.dev/docs/license/faq
- https://learn.chatgpt.com/docs/build-skills?kbid=111697
- https://github.com/iart-ai/explainer-video-skills
- https://github.com/iart-ai/manim-skills
- https://github.com/givemotion/givemotion
- https://github.com/dandavison/agent-skills
- https://github.com/Chupps1110111/narrated-video-toolkit
