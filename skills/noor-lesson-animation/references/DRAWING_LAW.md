# Drawing law (Noor board art)

Short on purpose. Every line is a yes or no a validator or a reviewer can check. Examples: `RENDERER_VOCABULARY.md` (ids), `OBJECT_GATE.md` (who accepts an object).

## 1. Palette: tokens only, nothing outside
bg #0E1428, panel #141C33, gold #D98E4F, cream #F7EFE0, ink #2E1F18, science #4A6B9C, french #37A08F, maths #AC4630,
social #7A5C9E, green #5AC8A5, error #E06655. Shades (the only way to get a darker tone): gold_shade #A8662F, green_shade #3E9C7F,
cream_shade #D4C7AE, science_shade #385580. Any other hex, any gradient, any opacity trick, any glow or blur = fail.
This night palette is the single source (decision 2026-12-05). BoardCam.tsx still paints with a legacy set (slate #14343b, chalk #f4efe1,
mint #7fc4a8, wood #8a5a33, ink #3b2a1a); that set is legacy and is to be replaced by the tokens above.

## 2. Lines
Stroke widths 2 (detail), 4 (outline), 8 (hero line). Cap and join: round, always. Outlines are cream on dark, ink on cream cards.
No other width, no butt or square caps, no dashes except the grid.

## 3. One view, one light
Front or flat side view only. No perspective, no ellipse rims, no ground shadow. Light comes from the top left. Form is shown by
one flat shade shape on the bottom right of each mass, in that fill's shade token. No highlights beyond one 2-wide cream line on glass.

## 4. Silhouette first
Fill the object solid black at 64 px: a child must still name it. If not, simplify. No faces on objects, no decoration inside a mass.

## 5. Grid and margins
Every object is drawn on a 200 by 200 grid, inside a 16 unit margin, snapped to 4. Nothing touches the margin or the safe zone of the plate.

## 6. Count
At most 5 drawn objects on a page. At most 2 colours of fill per object plus its shade. Text is not an object.

## 7. Missing means fail, never improvise
A page may only use objects from the library. A needed object that is not in the library is a hard FAIL that names the object. It is never
drawn inline in a manifest, a component or a prompt. The fix is to add the object to the library through the gate.

## 8. Hold: the picture stays still after each idea (OUR PROPOSAL, not a research result)
Research behind it: lessons split into pauses teach better than one continuous run (EXPLAINER_RULES E1, E2). The numbers below are our design choice.
- After every beat that draws or changes something, the board holds: the voice is silent, nothing moves, the last thing drawn stays lit.
- Plan format: a step `{ "t_ms": 4200, "op": "hold", "ms": 1200 }`. `hold` is already a board op and `ms` already a step field in `manifest.ts` and the schema;
  the app ignores both today. Rule: ms from 500 to 5000, the hold ends inside the scene, no other step starts inside it (validator R24).
- Default lengths (proposal): 1200 ms after a beat that draws, 2000 ms right before an ask, never under 800 ms for a beat that draws.
- `duration_ms` includes the hold, and the scene audio contains that silence, so the clock and the voice agree.
- Video-export renderer (`src/dev/cycle.tsx`): each beat gets `hold_s` in the plan, replacing the one fixed gap (`GAP = 0.35` s) between lines.
- What the renderer must do: BoardCam stretches step times to fill the line (`stretch` up to 3x); a scene that contains a hold step must NOT be stretched,
  or the hold lands at the wrong time. The lesson pipeline TTS step must write the hold as silence at that point in the scene audio.

## Enforcement
Validator rules R22 (a board scene must draw), R23 (ids the template does not read fail) and R24 (hold) are written and land with the drawing pieces, not before. To add when the library exists: R25 element id is a
library object; R26 at most 5 objects; R27 no inline drawing (no raw svg, path, hex in a scene). Sections 1 to 5 are checked on the object
file by the gate script, not by taste.
