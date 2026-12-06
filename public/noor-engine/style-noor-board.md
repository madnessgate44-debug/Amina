# Noor Lesson — Style Prompt

> One continuous board, drawn by a pen while a teacher speaks. A single field is drawn in, the lesson's own
> elements are written and animated on it, and the shot closes on the brand mark. No panels, no cards, no
> slides. The picture is the explanation: what the paragraph says, the pen draws.
> Provenance: our own text. The eleven-section shape follows the format lemo-opuscar uses for its styles;
> none of their prose is copied and none of their STYLE.md text is reused. Code we ported from that repo is
> MIT; their STYLE.md files are CC BY-NC 4.0 and are not a source for our library.

## 1. Essence, and what it is not

A **lesson shot**, 15 to 25 seconds, made from one real paragraph of a Grade 5 book. One field, one camera,
one idea. The narration is the paragraph spoken in its own language; the drawing is the paragraph's own
entities, named in the text, moving through the change the text describes.

What makes a frame read as this style at a glance:
1. **One drawn field**, edge to edge: a river band, a desert floor, a water surface, a plain map ground. Drawn
   in, never faded in. The horizon sits high enough that the lower third stays clear for type.
2. **Entities the paragraph names**, drawn flat in a single line weight with round caps, in the brand palette,
   with a shadow only where an entity meets the ground.
3. **Type as part of the picture**: Cairo, heavy, placed on the field, never in a box.
4. **The pen never rests**: between two beats something is always being drawn, moved or transformed.

Mood: a patient teacher drawing on a clean board. Warm, flat, legible at arm's length on a phone.

Not a card grid, not three rectangles with a sentence in each, not an infographic, not a slideshow, not a
whiteboard with handwriting. Not a character animation: the presenter is a different camera.

## 2. Materials & rendering

- **Flat Canvas2D** on one 1280x720 board, rendered clean; grain and loudness only at mux time.
- **Line**: one weight family per shot, 3 to 3.5 px at 1280, round caps, brand primary for structure and
  brand dark for anything that must read as ink.
- **Fields**: a sky band, a ground band, and the field's own texture drawn with the pen (water lines, sand
  stipple, map grid). The field draws itself in over 0.4 to 6 s from one edge, then holds.
- **Entities**: flat fills, at most two tones each, silhouette readable at 60 px. A shape the paragraph does
  not name is not drawn, however decorative it would look.
- **Marks**: the brand mark and the lockup are drawn, not pasted, and both sit inside the frame with 96 px of
  margin.

## 3. Colour logic

- Palette, fixed: primary `#615bff`, accent `#ff6b6b`, warm `#ffd93d`, cool `#6bcb77`, neutral `#f8f9fa`,
  dark `#1a1a2e`.
- **One hue carries the shot**, chosen by subject: water lessons run primary, earth lessons warm, life lessons
  cool. The other hues appear only on the entities they belong to.
- **Text is dark on light or white on primary**, never a mid-tone on a mid-tone. No red on red, and no text on
  the water band without a 0.82 white plate behind it.
- Gradients only in the sky. Everywhere else flat colour.

## 4. Type & subtitles

This section is the reason an existing style library cannot simply be reused: theirs has no Arabic anywhere.

- **Face**: Cairo, weights 400 / 600 / 800, loaded as TTFs and verified by glyph metrics, not by the file
  existing. Tajawal is the only fallback face; no Latin face is used for Arabic. Measure a fixed string at 104 px and compare against the fallback: 716.25 px against 623.27 px is
  the check that Cairo is really the face drawing.
- **Size floor**: nothing below 40 px on the 1280-wide board. 40 px is 12.2 px at 390 px wide, the smallest
  that reads on a phone. A 30 px label is a defect, not a style choice.
- **Shaping**: Arabic is cursive. Lay out whole words and let the shaper join them; never place glyphs one by
  one, and never measure a word by summing per-character widths. The lam-alef ligature (لا) is mandatory and
  must not be switched off through `font-feature-settings`. No `letter-spacing` on Arabic: it breaks the joins.
- **Tashkeel**: none, unless a word is unreadable without it at this size. A letter plus its marks is still
  **one character** to a reader: count graphemes, not code points, when timing text, and a mark never buys a
  subtitle extra hold. Line height is at least 1.7x the size so marks and descenders never clip.
- **Numerals**: Arabic-Indic (٠١٢٣٤٥٦٧٨٩) everywhere inside Arabic text, including inside a predicate and a
  chain label. A number that exists only in Latin in the source is converted, not copied.
- **No italic and no synthetic slant**: emphasis is weight or the accent colour. A slanted Arabic label reads
  as an error. No case idiom either: Arabic has no capitals, so no all-caps, no small caps, no shouting size
  ladder. Hierarchy comes from size and weight.
- **No kashida** to justify a line.
- **Word budget per element**: a chain label at most 3 words, a caption at most 5, at most 2 lines each. A
  longer caption is cut at a clause, never shrunk below the type floor.
- **Direction**: the board is `dir="rtl"` for Arabic and `ltr` for English and French. Mixed runs are isolated:
  an Arabic-Indic number inside an Arabic sentence, a Latin term inside Arabic, a unit after a number. A range
  must not reorder, and a number must not jump to the wrong end of the line.
- **Line breaking**: break at word boundaries only. Never leave a single-letter conjunction (و، ب، ل) at the
  end of a line; never end a line on an opening bracket or a dash; never break a number from its unit.
- **Reading rate, measured on the voice that speaks**: Gemini Kore, Egyptian Arabic, over 4,702 graphemes of
  real lesson audio across 83 scenes: **7.81 characters per second** with leading and trailing silence
  trimmed, 7.36 including it. Timing uses **7.4**, the conservative one. edge-tts ar-EG measures 8.3 on the
  same counting and is a different engine; a rate borrowed from it is a proxy, not the rate. A subtitle is
  held at least `characters / rate + 1.5 s`, never less than 1.5 s, and never shorter than its spoken line +
  0.6 s. The Latin rate of 15 characters per second does not apply to Arabic and never did.
- **Subtitles** sit in the lower third, centred, on a white plate at 0.82 opacity, never over the subject and
  never over the chain row.

## 5. Motion quality

- **Every beat is a change**: a beat that starts where the previous beat ended is a still picture with a new
  word on it, and is rejected.
- **Nothing frozen over about 1.5 s.** The pen, the water, a bird, an entity's breath: something moves.
- **Anticipation, action, follow-through** on every meaningful move. An entity that enters does not slide; it
  arrives, settles, and reacts to what happens to it.
- **Easing**: ease-out for drawing, ease-in-out for travel. No linear moves except the camera.
- **Draw, don't fade**: lines grow, fills follow the line, arrows extend. Opacity is for the outro only.

## 6. Camera grammar

- **One camera per shot**, described as keys `{t, x, scale}`. It moves **between** beats and holds **inside**
  one; a beat that starts at the previous beat's position is a frozen picture.
- Two moves only: a lateral step of about 300 px per beat, and one widening to 0.72 scale before the outro.
- The camera stays inside the drawn world: `0 <= x <= world.w - 1280/scale`.
- **The shot declares itself**: `{id, camera: "B", t_in, t_out, fps, style}`. It is one camera's contribution
  and carries no presenter. Camera A is Noor's own clips; camera C is the app's motion. A cut list assembles
  them; this shot is never the whole film.

## 7. Sound palette

- Narration only, in the paragraph's language: one voice per language, spoken at the measured pace above.
- **Loudness**: -14 LUFS integrated, true peak no higher than -1.5 dBTP.
- One action, one sound, when sound effects arrive: a pen stroke for a drawn line, nothing for a fade.
- No music bed yet. When there is one, it locks to the same beat grid as the picture.

## 8. Native moves

- **The field draws first**, before any entity: the pen establishes the world, then the world fills.
- **The chain row assembles as the last sentence is spoken**, not after it: each label appears on its own beat
  with its arrow, and every label stays readable for at least 2.1 s.
- **The widening** at the end, one key, 0.72 scale, as the last label lands.
- **The mark draws**, the lockup settles inside the margin, and the shot ends on the mark, not on a fade.

## 9. Pitfalls of the medium

- Text too small at 390 px. It is the defect we shipped once and will not ship again.
- The chain row crammed: arrows wedged between labels, the row starting so late the last label got under a
  second. Both were real, both were caught by readcheck, not by eye.
- A lockup or caption box running off the frame edge.
- A caption that repeats the definition, or a caption that is a fragment of a sentence.
- Arabic laid out per character, or timed with the Latin rate.
- A frozen picture held while the voice talks.
- An entity drawn because it looked good, not because the paragraph named it.
- Text colliding with a drawn object: the sun behind the opening lockup, the palm behind the closing one.
- A picture we cannot license is a picture we do not draw.

## 10. Engine

- Page contract: `window.READY` (boolean), `render(t)`, `DUR`, `TEXTS(t)` returning `{id, text, x0, y0, x1,
  y1, pass}`, `EV`. The same contract the ported tools read.
- `tools/build_spec.py` turns the gate-passing script JSON into a shot spec. Nothing downstream knows what a
  lesson is.
- Tools: `core/render/still.mjs` (stills and ranges), `sheet.py` (contact sheet), `readcheck.mjs` (reading
  time, Arabic-aware), `asr_check.py` (transcribe-back), `mux.sh` (loudness and encode).

## 11. Variation space

- **Field kinds**: river, desert, sea, path, map ground, water surface. The field is chosen by a place word in
  the paragraph, never by taste.
- **Entity sets**: whatever the paragraph names. The drawing vocabulary is closed; an unknown shape is a
  rejection, not a new drawing.
- **Camera travel**: 2 to 4 lateral steps, one widening. More travel than that and the picture stops being one
  place.
- **Palette**: one hue per shot, chosen by subject as in section 3.
- **Length**: 15 to 25 s, set by the narration, never by the drawing.
- **What must not vary**: the type floor, the reading rates, the caption rule, the beat-change rule, the
  absence of panels, and the rule that every drawn thing is named by the paragraph.
