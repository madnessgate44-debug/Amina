# Object gate: how a drawing enters the library

An object is in the library only after a reviewer opens a rendered frame of it (the real file, 3x size, on the real plate colour, plus
the same image shrunk to 64 px) and answers every line below YES. One NO = rejected, with the line number written in the review.
Taste is not a reason to accept or reject. Only these lines are.

1. Palette: every colour in the file is a token from DRAWING_LAW section 1 (the gate script lists the hexes it found).
2. Lines: every stroke is 2, 4 or 8 and every cap and join is round.
3. Light: each mass has its shade shape on the bottom right, and nothing is lit from another side.
4. View: front or flat side, no ellipse rim, no ground shadow, no gradient, blur or opacity.
5. Silhouette: filled black at 64 px, the reviewer can still name the object without being told.
6. Grid: fits inside the 16 unit margin on the 200 grid, coordinates snapped to 4.
7. Honest: no text, no face, no digits painted into the picture (labels come from strings).
8. Same family: put it next to the sun, tree and glass reference sheet. Same line weight, same shade depth, same size feel.
9. Named: it has an id, a template that can place it, and a one line note on what idea it teaches.

Record: object id, file path, reviewer, date, the frame path, nine YES marks. No record, not in the library.
