# Explanation presentation modes

Status: design reference · 4 December 2026 · applies to every lesson surface.

The explanation is the lesson. Miss Noor talks beside it; she does not replace it.
One content model describes what the explanation shows, and the app renders that
same content in several presentations and environments. A lesson mixes
presentations across its beats instead of repeating one shape.

## Environments

Three environments, one for each kind of scene:

1. **Seated** — Noor sits beside Amina and teaches from there. There is no board;
   the explanation appears in the scene around her as floating elements.
2. **Library room** — the smart screen hangs in a classic, warm room.
3. **Space** — the same smart screen out in the starfield.

The smart screen is futuristic in every environment. What changes is the room
around it, never the screen itself. Each environment carries its own palette, and
the screen's glow temperature follows the room so the panel belongs where it hangs.

## Renderers

One content model, several renderers. Each beat picks the one that teaches its
idea:

| Renderer | Shows |
|---|---|
| Infographic | objects counted and grouped (47 oranges, one by one, then in tens) |
| Number line | a marked line with the value's marker travelling to its place |
| Equation / rule | an equation or a rule writing itself in the air |
| Step reveal | three or four stages appearing one after another |
| Mind map | the idea's parts and how they connect |
| Table or chart | the numbers laid out where the values suit a table |
| Diagram | the relationship drawn, such as the rounding arrow bending up or staying |

`AnimatedBoard` (`src/components/curriculum/board/`) is the first renderer on this
model. A shot opts in with a `scene`, and `presentation` selects the environment.
`?board=room|space|ambient` on the lesson URL renders the same beat all three ways
for review.

## Framing

Noor occupies the right 40% of the frame. The left 60% stays clear for the board,
and she gestures toward the clear side. A drawn clip keeps the same split, so the
board can be composited into the cleared area and the digits stay exact.

## Clips and language

Acted clips play per app language: French clips in French mode, an Arabic-audio
set in Arabic mode, English later. A language without clips keeps the drawn plate.
Tap starts playback, the shots then run through on clip end with a short
cross-fade, and a missing clip falls back to the current plate.

## The child's name

French and English copy prints the name in Latin ("Amina"); Arabic keeps «أمينة».
The profile stores one name, and `src/utils/displayName.ts` renders it for the
language being read.

## Numbers are text, never paint

Every number, digit and word on a board is drawn by the app as real text (DOM or
SVG). Nothing numeric is painted into an image: generated numerals come out
unreadable and can be wrong, and a board whose digits cannot be read teaches
nothing. This holds for Arabic-Indic digits and the Arabic decimal separator too.

The painted board plates that shipped earlier were removed from the lesson and
from the repo, with no image fallback behind them. A beat without a renderer yet
shows a plain panel with the real value typed on it.
