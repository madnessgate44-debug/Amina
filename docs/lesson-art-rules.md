# Rule: what earns a drawing on a lesson page

Standing rule, applies to every lesson, not only this one.
Source: main, 2026-12-07 10:25:51, relaying the failure the last two lessons died on.

## The rule

1. A section earns a drawing only when the drawing carries a fact the sentence alone cannot:
   what a thing looks like, or a mark/count the ear cannot hear. If a child would learn nothing
   from the picture that the words did not already give, the section gets no picture.
2. A section about the shape of a sentence (word order, the two kinds of sentence, مبتدأ/خبر,
   which ending a word takes) gets the sentence itself, set well in the handwriting. No
   decoration. Main's words: "no picture of a thing can show them, so they get the sentence and
   not a decoration."
3. The test before drawing anything: say out loud what the drawing teaches that the sentence does
   not. "It looks nice" is the answer that killed the last two lessons. Cut it.
4. A drawing sits next to the handwriting, so it must share the page's ink and ground: ink
   #222a2c, ground #e8e2d1 (sampled off the real frame). A grey outline is the tell that two
   hands made the page.
5. One drawing per thing-word, and only where the example names a thing.

## Corollary: the drawing must match the grammatical form being taught

The picture is part of the lesson, so it has to agree with the ending on the word.

- المثنى and جمع المذكر السالم are masculine forms. الطالبان = two boys. المعلمون = men.
  A picture of a girl under مجتهدان, or of women under مخلصون, contradicts the very ending the
  section is teaching.
- Singular examples can be shown as the word's own gender: الشمس, النيل.

## How this lesson was laid out with it (five sections, main's list 10:23:48)

1. الجملة نوعان - the sentence splits into two kinds: sentence only.
2. الجملة الاسمية ولها ركنان - sentence only.
3. المبتدأ والخبر - the two pillars: sentence only; the sun is the example that shows them.
4. المبتدأ والخبر مرفوعان - الشمس مشرقة, one drawing of the sun: it shows the thing the example
   names, and the dammeh is carried by the sentence.
5. الضمة والألف والواو - three marks, one example each, so three drawings: النيل عذب (river),
   الطالبان مجتهدان (two boys), المعلمون مخلصون (men).

## Keying and file rules (learned on this lesson's four drawings)

1. The model draws on a lightly textured near-white paper, not flat white. Key on two cues,
   darkness and colour saturation, and ignore brightness: a brightness threshold leaves a faint
   grey rectangle around the drawing, which is the same "two hands made this page" tell as a grey
   outline. key_white.py does this.
2. If the model returns the drawing already carrying its own transparency, composite it onto white
   before keying. Converting straight to RGB drops that alpha onto black, black then reads as ink,
   and the drawing ships as a black box. This happened on the teachers and would have been found on
   the page, not here.
3. Say in the prompt that the drawing must not touch the edges of the picture and must leave plain
   white paper all around it. Without that line the model uses every pixel, and the key then
   produces a hard-edged rectangular panel that reads as a pasted photo block beside the cut-out
   drawings. This happened on the river.
4. A drawing of water needs visible evidence of the fact being taught. Reeds and grass on both banks
   are not decoration, they are what makes the water read as fresh rather than as the sea.
5. Delivery per drawing: at least 900 px on the long edge, transparent, sun square, the rest 4:3,
   ink #222a2c and ground #e8e2d1, checked at 370 px on the cream, never judged only at full size.
