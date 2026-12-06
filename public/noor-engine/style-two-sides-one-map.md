# Two Sides, One Map — Style Prompt

> Two things held against each other on one real map, each carrying its own sentence, with the difference drawn rather than said. Arabic is the first language of this style, not a translation of it: right-to-left layout, Cairo, Arabic-Indic numerals, and no Latin idiom anywhere on the board.
> Grammar references only, never content: a printed atlas spread that sets two regions side by side on one plate; a school wall map with two coloured overlays; the convention in Arabic textbooks of labelling from the right edge inward. Never copy another studio's map artwork, palette or lettering.

Suits geography, social studies, history and any lesson where two things are measured on the same map. **Comparison only.** It has no other method: it cannot tell a story, follow a route, or list facts.

## 1. Essence, and what it is not

- **One map, two marks.** The map is the only field. There is no second panel, no split screen, no card, no inset box. If a second rectangle appears, this is no longer this style.
- **Each side gets a pin and one sentence.** A label pin names the side in the paragraph's own words, and one predicate line says what that side does or is. Nothing else is written.
- **The difference is drawn, not stated.** A bracket, a band, or a shared point that only one side reaches. If the narration has to explain the difference, the drawing failed.
- **Arabic is the layout, not a setting.** Labels begin at their pin and run leftward, the first side sits on the right, and the type sizes are chosen for Arabic letterforms rather than inherited from a Latin design.
- **Flat and honest.** Vector only, no terrain, no satellite imagery, no invented coastline. A map we cannot license is a map we do not draw; the scene is labelled schematic instead.

Not a chart (no axes, no bars, no plot frame), not a diagram (no boxes and arrows), not a journey (nothing travels; the camera does not follow a route), not Noor's scene (she is camera A and never enters this frame).

## 2. Materials & rendering

- **The map plate**: 1280×720, flat fill, a 2 px edge line, an optional 1 px dashed graticule at 40 % of the ink colour. Latitude circles and longitude lines are generated, not drawn by hand, so their spacing is true to the declared projection.
- **Projection declared, always.** Equirectangular or Mercator, named in the scene data. A projection that is not declared is a defect, because the same map drawn two ways teaches two different things.
- **Two mark families**: a band or a region fill at 12 % with a 2 px stroke, and a pin (a dot with a 2 px leader and a rule). Each side uses one family for the whole segment.
- **No paper grain, no texture, no vignette.** Flat vector, reproducible: the same scene data renders the same frame.
- **Labels never sit on top of a mark.** A label that would overlap a band moves outward, and the leader grows to keep the connection.

## 3. Colour logic

- **Three roles on the map, plus ink and ground.** Side A takes the structure role, side B takes the accent role, and the difference takes the warm role. Ground is the board white, ink is the dark role.
- **The difference colour appears only when the difference appears.** It is not a decoration on either side.
- **No more than three colours on the plate at any moment.** A fourth colour means one of the three is doing two jobs.
- **Roles, never hexes.** Every colour resolves through the brand's role tokens, so a palette swap changes nothing in this specification.

## 4. Type & subtitles (Arabic first)

- **Faces**: Cairo, Bold for labels and the difference caption, Regular for predicates. Tajawal is the only fallback. No Latin face appears on the board except through the numerals rule below.
- **Numerals**: Arabic-Indic, ٠١٢٣٤٥٦٧٨٩, set in Cairo. Latin digits are forbidden, including inside a predicate and inside a source line. A number that exists only in Latin in the source is converted, not copied.
- **Direction**: every text block is right-to-left. A label begins at its pin and runs leftward; the first side of the comparison is placed on the right of the frame. A label that would cross the frame edge wraps at a clause boundary onto a second line, never mid-word, never with a hyphen.
- **No letter-spacing, at any value.** Arabic joins; tracking breaks the joins and turns a word into disconnected letters. This is the single most common way a Latin design system ruins Arabic.
- **No italic and no synthetic slant.** Emphasis is weight (Bold) or the accent role. A slanted Arabic label reads as an error, not as emphasis.
- **No case idiom.** Arabic has no capitals, so there is no small-caps, no all-caps label, and no "shouting" size ladder. Hierarchy comes from size and weight only.
- **Sizes at 1280×720**: label 34–40 px Bold, predicate 26–30 px Regular, difference caption 28 px Bold, source line 18 px Regular at 60 % ink.
- **Line budget**: label at most 3 words, predicate at most 5 words, at most 2 lines each. A longer predicate is cut at a clause, never shrunk below 24 px.
- **Tashkeel**: none, unless a word is unreadable without it at this size.
- **Kashida**: never used to justify a line.
- **No burned subtitles.** The text of this style is on the map. If the app needs captions they belong to the caption card, not here.

## 5. Motion quality

- **Four moves, in this order**: the plate settles (graticule draw-in, 850 ms), side A draws (300 ms per element), side B draws (300 ms per element), the difference draws last (450–900 ms).
- **Easing**: `cubic-bezier(0.4, 0, 0.2, 1)` for every element. No overshoot, no bounce, no spring, no elastic, on anything a child is meant to learn from.
- **One primary mover at a time.** While a label is being placed, nothing else moves.
- **Labels appear with their pin, fully.** No half-faded text, ever: a label is in or out.
- **The map itself never moves.** No rotation, no tilt, no drift. Only the camera moves, and only within the limits in section 6.

## 6. Camera grammar

- **One move per shot**: static, `push_in` to at most 1.15×, or `pan_x` between the two sides. No `tilt_y` on a map, no orbit, no zoom-out below the declared extent.
- **No cut inside a comparison beat.** A cut ends the comparison; a second comparison needs its own segment.
- **Push in only to the difference**, never to a label, and never so far that the other side leaves the frame. A comparison with one side off screen is not a comparison.

## 7. Sound palette

- **No score of its own.** The app supplies music, and this style does not dictate a family.
- **If a sound is used at all**: one soft tick per element drawn, nothing on text, nothing on the difference. No whoosh, no riser, no impact.

## 8. Native moves

- **The bracket**: both sides drawn, then one bracket between them with the measure written on it.
- **The band**: a band that one side crosses and the other does not, drawn last.
- **The shared point**: both sides touch one place; the difference is what each brings to it.
- **The graticule reveal**: one family of lines draws first, the other second, and each side attaches to one family. This is the move for coordinates.
- **The same region twice**: one region shown under each side's rule, one after the other, on the same plate. Never a literal 3D flip.

## 9. Pitfalls of the medium

- A second panel appearing "just for the label". That is the end of this style.
- Geography that is wrong or unlicensed. A wrong map teaches a wrong fact with more authority than a wrong sentence.
- Arabic tracked out, slanted, or set in a Latin face because "it looked cleaner".
- Latin digits in the middle of an Arabic predicate.
- The difference written as a caption instead of drawn.
- Four colours on the plate.
- Labels shrunk below 24 px to make a long predicate fit.
- Noor composited into the frame. She is camera A; this is camera B.

## 10. Engine

**Not built.** Declared here so nobody assumes it renders. What it needs, in order: a vector map layer (path data plus a graticule generator that takes a projection and a step), a label-pin component with right-to-left text flow and edge wrapping, a two-mark layer that binds each side to a role token, and a difference layer with the four native moves. Until those exist this style is a specification and nothing more.

## 11. Variation space

You decide the map's extent and projection, the graticule density, which side takes which role, the difference device, the camera move, the opening and the closing.

All far from any demo, because there is no demo:

- **Two coordinate families on one map**: latitude circles drawn first, then longitude lines, each side attached to one family (the lesson this style was written for).
- **Two climate bands on one country**: one band crossing the north, one not.
- **Two trade routes on one sea**: one route reaching a port, the other stopping short.
- **Two countries on one region**: a border that one side crosses.
- **Before and after on one plate**: the same region twice, one rule each.

Openings: the plate empty, then the graticule drawing itself; a single pin landing on an empty plate. Endings: the bracket closing on the difference; the losing side fading to 40 % ink while the other holds full.
