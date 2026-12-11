# NOOR_MOTION_SYSTEM.md

Motion system for the Mademoiselle Noor app: durations, easing, distances, states,
transition rules and reduced-motion variants for the ten screens, the Noor
character, the lesson films and the Feed.

Status: v1 proposal, 2 December 2026. Numbers marked [measured] come from the
rendered pilot (Science G5 T2 L1 + 3 feed clips, 540x960 @20fps). Everything else
is a starting value to validate on a real Android device.

---

## 1. Motion tokens

| Token | Value | Use |
|---|---|---|
| `dur.micro` | 120-180ms | button press, toggle, icon state change |
| `dur.standard` | 250-350ms | card enter/exit, tab change, sheet open |
| `dur.scene` | 600-1200ms | hero entrance, lesson scene intro [measured: 600ms fade + staggered 450-550ms per element] |
| `dur.breath` | 3000ms cycle | Noor idle breathing [measured] |
| `dur.push` | 6000ms | cinematic push-in on key art [measured] |
| `ease.standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | default move/fade |
| `ease.enter` | `cubic-bezier(0, 0, 0.2, 1.2)` (easeOutBack-like) | elements that pop in (icons, cards) [measured] |
| `ease.exit` | `cubic-bezier(0.4, 0, 1, 1)` | elements leaving |
| `ease.gentle` | `cubic-bezier(0.45, 0, 0.55, 1)` (sine in-out) | loops, breathing, parallax [measured] |
| `dist.xs` | 4px | press feedback |
| `dist.sm` | 8-16px | list/card enter offset |
| `dist.md` | 24-32px | sheet/hero travel |
| `stagger.item` | 120-180ms | star fields, grids [measured: 120ms stars, 450-550ms lesson elements] |
| `opacity.mute` | 0.5 -> 0.18 | twinkle loop range [measured] |

## 2. Global rules

1. Every moving element has a reason (feedback, orientation, teaching). No
   decoration-only motion.
2. One primary mover at a time per screen region; secondary elements fade only.
3. Never `transition: all`. Animate named properties only (the audit found 34
   `transition-all` occurrences to fix).
4. Sparkles are an identity accent, never a default state change effect.
5. No flashes, no rapid oscillation (>3/s), nothing that can trigger
   photosensitivity.
6. Interface text never lives inside video/animation; it is an app layer
   (RTL/LTR, translations, accessibility).
7. Respect `prefers-reduced-motion` everywhere (the audit found 18 missing
   guards). Every motion below lists its reduced variant.
8. Video and live scenes never block navigation or button response.

## 3. Screen-by-screen

| # | Screen | Elements and motion | Tokens | Reduced-motion variant |
|---|---|---|---|---|
| 01 | Splash | Logo + wordmark fade up dist.sm; star field twinkle loop; Noor portrait breathing once visible | dur.scene enter, breath loop | Static logo + portrait, no twinkle |
| 02 | Lesson Hero | Noor enters from below (dist.md, ease.enter); lesson card fades 200ms later; film starts on tap only | dur.scene | Both appear instantly, no enter travel |
| 03 | Feed | Vertical snap between videos (dur.standard, ease.standard); play/pause crossfade dur.micro; like/comment buttons pop ease.enter | dur.standard | Instant cuts, no slide; autoplay off |
| 04 | Home | Floating Noor button: 3s gentle bob (dist.xs, ease.gentle); cards enter stagger.item; progress bar fills ease.standard | dur.standard | Static button, instant cards |
| 05 | Biblio | Category cards fade+rise dist.sm staggered; book open = scale 0.96->1 dur.standard | dur.standard | Instant, fade only |
| 06 | Profile | Stats count up over dur.scene; badges pop ease.enter one at a time | dur.scene | Final values shown, no counting |
| 07 | Question | Question card rises dist.sm; choices stagger in; correct = single gold pulse 400ms; wrong = 1 gentle shake (dist.xs, 2 cycles, 300ms) | dur.micro/standard | Fade only; result shown by color + text, no pulse/shake |
| 08 | Loading | Calm pulse of the Noor mark (opacity 0.6-1, 1600ms); optional progress bar | ease.gentle | Static mark + determinate bar |
| 09 | Empty | Illustration fades in; one slow float loop (dist.sm, 4s) | ease.gentle | Static illustration |
| 10 | Error | Message fades in; illustration single nod (rotation 2deg, 400ms once); retry button standard press | dur.micro | Fade only, no nod |

## 4. Noor character states

Delivery today: flat approved portrait (breathing + travel only). Layered rig
unlocks the rest; states marked (rig) must not be faked from the flat image.

| State | Motion | Today (flat) | With rig |
|---|---|---|---|
| `noor-idle` | breathing 3s cycle, scaleY +/-0.8% anchored at chest [measured] | yes | + hair/cloth sway |
| `noor-listening` | breathing + slight lean-in 2% scale over 600ms | partial (scale) | + head tilt, eyes |
| `noor-speaking` | breathing continues; mouth | NO (no lip sync from flat image) | lip sync (Rhubarb visemes or rig) |
| `noor-explaining` | breathing + slow travel toward the element discussed (dist.md over dur.scene) | partial | + arm point, hand open |
| `noor-pointing` | - | NO | arm raise + point, 350ms ease.standard |
| `noor-encouraging` | gold halo pulse 1s behind portrait [measured] | yes (halo) | + nod, smile morph |
| `noor-correcting` | gentle shake of the answer element (not of Noor) | yes | + thoughtful expression |

## 5. Lesson film motion (per scene template) [all measured]

| Template | Motion | Duration |
|---|---|---|
| hook | visual card push-in 1.0->1.07 | whole scene |
| wonder | photo parallax drift 36px peak-to-peak; drip elements fall 460px over 1.9s | loop per scene |
| explain / water-fill | fill rises to target fraction over 2.4s ease.gentle | once |
| explain / states-cycle | icons pop staggered 450ms ease.enter; arrows fade 400ms; gold halo visits each icon (250ms in, 350ms out) | ~2.5s cycle |
| explain / balance | beam settles -8deg -> +5 -> -2 -> 0 over 2.2s | once |
| explain / uses | 4 glyphs pop, 500ms stagger, ease.enter | once |
| diagram (panels) | panels slide in from x=540 to grid, 550ms each, 550ms stagger, ease.enter | once |
| question | halo pulse 1s on / 1s off; mic button steady | loop |
| recap | cards rise 620px->place, 600ms ease.enter, 500ms stagger; then 1.04 slow zoom | once + hold |
| all scenes | Noor breathing; star twinkle; narration starts 500ms into the scene; scene length = voice + 1.3s | per manifest |

Interaction points: the film pauses at the scene end; the app shows the
interaction layer; resume = standard 300ms fade. Never mid-scene cuts.

## 6. Feed motion

- Vertical full-screen snap; 250-350ms slide; preload neighbours; poster frame
  shown before play.
- Noor caption bubble: fade + 8px rise, 300ms, after 400ms of playback.
- Rail buttons (like/comment/share): dur.micro pop on tap.
- Scrubber: immediate, no animation.
- Rule (from the plan): no feed video made of stills with zoom only - every clip
  needs real motion (process, transition, explanation or interaction). The three
  pilot feed clips follow this.

## 7. Transition rules

- Screen changes: 250-350ms, ease.standard; forward = new screen rises 16px +
  fade; back = reverse. No lateral slides between tabs (tab order is stable).
- Lesson start: hero crossfade to film first frame (300ms) - never a cut to
  black.
- Lesson end: recap holds; return sheet slides up dist.md.
- Element exit before enter when both share a region; never overlap two primary
  movers.

## 8. Reduced motion (global contract)

When `prefers-reduced-motion` (or the in-app toggle) is on:
- All travels become fades (same duration).
- Loops stop after one cycle (breathing, twinkle, bob).
- Parallax and push-in become static framing.
- Feedback shown by color/shape/text, not pulses or shakes.
- Autoplay off everywhere; video starts on tap with a static poster.
- The lesson films still play (they are content), but the app chrome around
  them is still.

## 9. Implementation notes

- Tokens live in one TS module (`motion.ts`), consumed by Motion for React and
  by the Motion Canvas templates (same numbers both sides).
- The lesson/feed templates already implement sections 5-6 with these values;
  change the token, re-render, done.
- Fix list from the audit: replace the 34 `transition-all` with named
  properties; add the 18 missing reduced-motion guards.
- Validate on a mid-range Android at 390x844 before raising any duration.
