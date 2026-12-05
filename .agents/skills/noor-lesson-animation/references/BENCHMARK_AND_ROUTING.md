# Noor Lesson Animation — Skills and Renderer Benchmark

**Checked:** 5 December 2026  
**Scope:** external agent Skills and render engines relevant to a school-lesson → animated teaching video workflow. This is a focused benchmark, not a claim that every available tool on the internet was enumerated.

## Findings

| Source | Skills found | What it contributes | What it does not provide |
|---|---:|---|---|
| OpenAI-authored `openai/skills` | 0 end-to-end video-lesson Skills; 2 adjacent helpers reviewed | `skill-creator` helps author a skill; `imagegen` creates raster art assets | No curriculum-to-teaching-script-to-layered-animation pipeline was found in the searched official skill repository |\n| OpenAI Agents SDK / Agents API | 2 agent-building/orchestration paths (not ready-made education agents) | Define specialists, tools, handoffs, agent-as-tool patterns, durable sessions, managed sandbox | Framework/runtime only; the Agents API and hosted execution have usage costs, so not the default zero-cost option |\n| Codex subagents | Native parallel delegation feature, subject to host availability | Spawn specialist subagents, coordinate, collect results | Not a predefined teaching team; the current session must confirm the feature before claiming it ran |
| OpenAI Codex plugin mirror: HyperFrames by HeyGen | 5 | HTML/CSS/GSAP composition, CLI render/inspect, reusable registry, GSAP reference, website-to-video workflow | Authored by HeyGen, not OpenAI; not curriculum-aware; built-in Kokoro TTS language list excludes Arabic |
| Remotion official agent Skills | 14 listed on 4 Dec 2026 | Create/markup/studio/render/maps/elements/captions/SaaS/interactivity/docs/licensing/multimedia | Renderer and React authoring expertise, not pedagogy or curriculum grounding |
| iart Explainer Video pack | 5 | Explainer script/storyboard/render, diagrams/charts, whiteboard, isometric, data-driven recap | General short-form explainer grammar; not a school curriculum knowledge base or a Noor character system |
| iart Manim pack | 1 | Mathematical, geometric, function, physics, and CS animation | Specialized math/technical visuals, not a full lesson compositor or teacher-character engine |
| Givemotion | 1 Skill + MIT engine | HTML/CSS/SVG/canvas/WebGL, video/audio clips, frame-exact timeline, check/review/render, UI motion and partial rerender | Does not generate footage or derive the educational content from a curriculum |
| Motion Canvas community skill | 1 relevant skill located | Authoring and frame-capture verification for the same family as the current Noor renderer | Not the education/pedagogy workflow; source availability and maintenance must be checked before adoption |
| Narrated Video Toolkit | Agent guide + reusable scripts/templates | Shared narration → word timings → visuals → subtitles → assembly workflow; compares Manim, HyperFrames, Remotion, and Motion Canvas | A local toolkit requiring a development runtime; no Noor-specific character or curriculum methodology |

## Exact reuse candidates

### 1. OpenAI

- `openai/skills`: use `skill-creator` as the pattern for authoring a focused reusable skill. Use `imagegen` only for new raster assets where raster art is genuinely needed.
- `openai/plugins/plugins/hyperframes`: a Codex plugin mirrored in OpenAI's repository. Its own metadata identifies HeyGen as the author/developer and Apache-2.0 as the plugin license. Treat it as a third-party plugin in OpenAI's plugin repository, not an OpenAI-authored skill.
- HyperFrames requires Node.js 22+ and FFmpeg. Its local Kokoro TTS is documented for eight languages, not Arabic. Do not select it as the Egyptian-Arabic voice solution.

### 2. Givemotion

Repository: https://github.com/givemotion/givemotion

- MIT-licensed, free local HTML-to-video engine with a Codex-compatible `.agents/skills/givemotion/` install path.
- Its documented workflow is direction → style frames → animate → check → review beats/motion strips → render.
- It can compose video clips and audio with code-built visuals, UI demos, charts, paths, captions, and a deterministic shared timeline.
- It is a strong alternative to benchmark against PR #224 because it may carry all three visual layers in one deterministic composition.
- It cannot generate Noor footage. Noor clips must already exist as approved source media. It also does not decide whether a visual teaches the curriculum concept.

### 3. iart Explainer and Manim

- Reuse `explainer-video` for the script/storyboard/narration timing discipline, not its product-marketing arc. School lessons need learning objectives, prerequisites, misconception handling, source-grounded facts, and a check for understanding.
- Reuse `diagram-animation` for progressive reveal of diagrams and data; `whiteboard-animation` only where draw-on genuinely helps; `isometric-animation` where 2.5D improves the concept.
- Use `manim` for appropriate math/science scenes, not as an all-purpose UI or character compositor.

### 4. Remotion

Remotion currently documents 14 agent Skills and supports Codex, Claude Code, Cursor, Kimi Code, and OpenCode. It is a credible deterministic React video renderer. Its licensing has a free-license path for individuals and eligible teams of up to three, but automation/product use must be evaluated against the current terms for the entity operating it. Do not assume every commercial company qualifies.

### 5. Existing project renderer

PR #224 exports the project's Motion Canvas renderer. It remains open/Draft on the check date. Its existence is not proof that it is ready. Reproduce its fixture from the exact PR head, inspect every frame, verify actual audio and scene motion, and record the exact command/output before selecting it.

## Recommendation

Do **not** create a competing video engine inside this Skill. The custom Noor Skill should be the orchestration and pedagogy layer and speak a renderer-neutral manifest. It should then use:

1. PR #224's Motion Canvas renderer only if its fixture and a real animated lesson scene are reproduced successfully.
2. Givemotion as the first alternative benchmark because it supports deterministic timeline composition of generated Noor video clips, app/UI motion, and code-built teaching visuals.
3. Manim only for scenes where mathematical/physical notation or geometry is the strongest explanation.
4. HyperFrames or Remotion only when already installed and their licensing, tool availability, and language support are suitable.

Benchmark the same 8–12 second lesson beat in at most two candidate engines, with identical voice, script, Noor clip, visual action, dimensions, and frame rate. Score actual educational object motion, Noor asset fidelity, three-layer timing, muted comprehension, Arabic readability, render reproducibility, elapsed render time, and ease of changing one layer without rerendering the others.

## Sources

- https://github.com/openai/skills\n- https://developers.openai.com/api/docs/guides/agents/sdk\n- https://developers.openai.com/api/docs/guides/agents/orchestration\n- https://developers.openai.com/api/docs/guides/agents-api/overview\n- https://learn.chatgpt.com/docs/agent-configuration/subagents
- https://github.com/openai/plugins/tree/main/plugins/hyperframes
- https://github.com/heygen-com/hyperframes
- https://www.remotion.dev/docs/agents/skills
- https://www.remotion.dev/docs/license/pricing
- https://github.com/iart-ai/explainer-video-skills
- https://github.com/iart-ai/manim-skills
- https://github.com/givemotion/givemotion
- https://github.com/dandavison/agent-skills
- https://github.com/Chupps1110111/narrated-video-toolkit
