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

## Enforcement
Validator rules R22 (a board scene must draw) and R23 (ids the template does not read fail) are written and land with the drawing pieces, not before. To add when the library exists: R24 element id is a
library object; R25 at most 5 objects; R26 no inline drawing (no raw svg, path, hex in a scene). Sections 1 to 5 are checked on the object
file by the gate script, not by taste.
