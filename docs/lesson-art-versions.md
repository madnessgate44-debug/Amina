# Version notes: grammar lesson example drawings

## Sampled off the lesson page (not typed from memory)
- main's crop c_mid.png (2026-12-07): paper #e8e2d1, ink #222a2c (cool near-black, not warm brown)
- lesson page preview-page5.png / page-8c24ae44.png: paper #ede4cf
  These two disagree by about 5 points; #ede4cf is what the two page files carry.

## sun-v1.png  (الشمس مشرقة)
- tool: tools image create, --model-mode smart, --aspect-ratio 1:1, --image-size 1K
- calls: 1
- post: key_white.py (chroma + luma key, no brightness threshold), trimmed to content, 1098x1146 RGBA
- exact prompt:
  "A coloured crayon drawing on plain flat white paper: one round sun with short uneven rays of
  light coming off it in every direction. Drawn by hand with a wax crayon and a soft thin pencil.
  The outline is a thin, slightly wobbly dark line, cool near-black, the way handwriting looks.
  The sun's body is filled flat with warm ochre and amber, the crayon grain visible in the fill,
  one tone per thing, no gradient. The rays are short and uneven, some longer and thicker than
  others, drawn with the same dark line, a little pale amber inside a few of them, and a few tiny
  flecks of amber between the rays. Flat muted colour, matte, paper grain showing through, nothing
  glossy. No face, no eyes, no smile. No glow, no shading, no cast shadow, no white keyline, no
  frame, no border, no ground, no horizon, no background scenery. No text, no letters, no numbers.
  Simple bold shapes that still read at 360 pixels wide."
- what it gets right: crayon grain, hand-drawn uneven rays, no face, no text, keys clean
- what it gets wrong: the outline came out graphite grey (~#5a5f63), lighter than the page ink
  #222a2c, so at 360 px it reads softer than the handwriting it sits beside. The fill is a little
  more saturated orange than the page's muted ochre.
  Fix for the next three: "the outline is as dark as ink, near black, the same dark as the
  handwriting" and "muted ochre, not bright orange".

## sun-v2.png  (الشمس مشرقة, section 4) - the keeper
- tool: tools image create, --model-mode smart, --aspect-ratio 1:1, --image-size 1K
- calls: 1 (the fix main ordered at 10:25:51)
- post: key_white.py (rewritten: chroma + luma key, because the old brightness threshold left a
  grey box on the model's textured near-white paper), trimmed to 1199x1198 RGBA
- exact prompt:
  "A coloured crayon drawing on plain flat white paper: one round sun with short uneven rays of
  light coming off it in every direction. Drawn by hand with a wax crayon and a soft thin pencil.
  The outline is a thin, slightly wobbly line in near black, as dark as ink and as dark as
  handwriting, the same darkness as the letters on a school exercise book. The sun's body is
  filled flat with a dusty muted ochre-amber, crayon grain clearly visible in the fill, one tone
  per thing, no gradient, not bright orange and not yellow. The rays are short and uneven, some
  longer and thicker than others, drawn with the same dark line, a little pale ochre inside a few
  of them, and a few tiny flecks of ochre between the rays. Flat muted colour, matte, paper grain
  showing through, nothing glossy. No face, no eyes, no smile. No glow, no shading, no cast
  shadow, no white keyline, no frame, no border, no ground, no horizon, no background scenery, no
  lighter background rectangle. No text, no letters, no numbers. Simple bold shapes that still
  read at 360 pixels wide."
- measured on the keyed file: darkest 0.5% of opaque pixels = rgb(36,30,30) against page ink
  #222a2c (34,42,44); most saturated fill mean rgb(210,143,30)
- what it gets right: the outline now reads as the same ink as the handwriting; the fill is dusty
  and sits inside the page's palette; key is clean, no grey box; reads clearly at 360 px on
  #e8e2d1
- what is still imperfect: the fill carries a touch more red than the page's ochre, and the line
  is slightly heavier than the fine pencil line elsewhere on the page. Both hold at 360 px.

## students-v1.png  (الطالبان مجتهدان, section 5)
- tool: tools image create, --model-mode smart, --aspect-ratio 1:1, --image-size 1K
- calls: 1
- post: key_white.py, trimmed to 1254x1131 RGBA; also a cropped page version students-v1-crop.png
  (0,0,1254,892) that drops the desk legs and front rail, which took half the frame at 360 px
- exact prompt:
  "A coloured crayon drawing on plain flat white paper of two children sitting side by side at a
  plain wooden desk, both leaning over one open exercise book, each holding a pencil, both clearly
  working and concentrating. A boy on the left and a girl on the right, seen from the front, upper
  bodies only. Drawn by hand with a wax crayon and a soft thin pencil: the outline is a thin wobbly
  line in near black, as dark as ink and as dark as handwriting, flat muted fills with the crayon
  grain clearly visible, clothes in dusty ochre, muted teal and cream, simple school-textbook faces
  with small features and calm expressions, not cartoonish, no oversized eyes, no exaggerated
  expressions, no big smiles. Exactly two children. The exercise book lies open and blank between
  them: no writing, no letters, no numbers, no ruled lines of text on it. No background, no wall,
  no window, no floor, no scenery, no lighter background rectangle. No shading, no cast shadow, no
  white keyline, no frame, no border. No text, no letters, no numbers anywhere. Simple bold shapes
  that still read at 360 pixels wide."
- measured on the keyed file: darkest 0.5% = rgb(31,23,16) (page ink is a cooler 34,42,44);
  most saturated 5% = rgb(226,154,29)
- what it gets right: crayon grain, the same ochre family as the sun, both children actually
  writing with a pencil in hand, the book open and blank, no text anywhere, keys clean, reads at
  360 px on #e8e2d1
- what it gets wrong: the prompt asked for a boy and a girl, and الطالبان مجتهدان is the masculine
  dual, so a girl under مجتهدان contradicts the ending the section teaches. It needs to be two
  boys. The same mistake is drafted into prompt 4: المعلمون is جمع مذكر سالم, so the teachers must
  be men, not a mixed group.
- also: the drawing is a notch more rendered than the sun (finer line, more detail in the faces),
  and the desk arrived as a heavy brown mass. The crop fixes the mass; the finer line still reads
  as the same hand at 360 px (see hand-compare.png).

## students-v2.png  (الطالبان مجتهدان) - final
- tool: tools image create, smart, 1:1, 1K. calls: 1 (the redraw main approved 10:28)
- the only change from v1: two boys instead of a boy and a girl (الطالبان is the masculine dual),
  plus "the desk appears only as a narrow band beneath the book, no legs, no floor", which stopped
  the model filling the bottom half with table
- post: key_white.py, trimmed to 1254x986, then cropped to exactly 4:3 = 1254x940 as main asked
- measured: darkest 0.5% rgb(34,27,22); most saturated 5% rgb(213,144,30)
- checked at 370 px on #e8e2d1: both pencils and the blank open book survive; the two heads read
  as two boys

## river-v1.png  (النيل عذب) - REJECTED, needs one more call
- tool: tools image create, smart, 1:1, 1K. calls: 1
- post: key_white.py, trimmed to 1254x913
- measured: darkest 0.5% rgb(23,22,22); most saturated 5% rgb(206,140,45)
- what it gets wrong: the model filled the frame edge to edge, so the keyed file is a hard-edged
  rectangular panel of water with a diagonal sand bank, not a drawing sitting on the paper. Beside
  the sun and the students it reads as a photo block. The bank and the wide blue expanse read as a
  beach by the sea, not a river. The blue is a bright cyan, not the muted dusty blue-green asked
  for. The prompt never said to leave paper around the drawing, and the model used every pixel.
- fix for the next prompt: say the drawing must not touch the edges of the picture and must leave
  plain white paper all around it; both banks visible as strips so it reads as a river and not a
  sea; muted blue-green, not cyan.

## teachers-v1.png  (المعلمون مخلصون) - final
- tool: tools image create, smart, 1:1, 1K. successful calls: 1. failed attempts: 3
  The first three attempts died on a network timeout in the tool gateway, not on the prompt; the
  same prompt with --timeout 300 went through. Three figures is a heavier render than one or two,
  and the default request timeout is shorter than the render.
- post: key_white.py, trimmed to 1112x1169, then cropped to 4:3 = 1112x834 (cut at mid-thigh)
- measured: darkest 0.5% rgb(37,31,28)
- bug found and fixed here: this image came back from the model already carrying its own alpha.
  key_white.py converted to RGB first, which dropped that alpha onto black, and black then reads as
  ink, so the first key produced a solid black rectangle behind the three men. key_white.py now
  composites any existing alpha onto white before keying. Without that, this drawing would have
  shipped as a black box on the lesson page.
- three men, all adults, one with a rolled sheet, one with a book, one with a pencil, nothing
  written anywhere. The hand is a little finer and more literal than the students, and the crop
  cuts at the thigh rather than showing feet; at 370 px it reads as three adult men.

## river-v2.png  (النيل عذب) - final
- tool: tools image create, smart, 4:3, 1K, --timeout 300. calls: 1 (main approved it 10:33:10)
- the change that mattered, from main: the picture has to show the water is fresh, not salt, so
  green reeds and grass on both banks, both banks in view, no open water to a horizon. That is the
  fact the drawing exists to carry, not decoration.
- post: key_white.py, trimmed to 1015x451, then padded with transparency to exactly 4:3 = 1015x761
  with the drawing across the full width. The subject is a horizontal band, so 4:3 means
  transparent margin above and below rather than a squashed drawing.
- measured: darkest 0.5% rgb(8,20,8) (the reeds); water mean rgb(95,155,165), mean saturation 70.7.
  The students' teal for comparison is rgb(69,137,145) at 76.1, so the water sits inside the same
  palette and is not the bright cyan of v1, which was my first read of it before measuring.
- what it gets right: a river and not a sea, reeds and cattails on both banks, both banks visible,
  paper all round the drawing so it keys as a cut-out, muted water with crayon grain, no text
- what is still imperfect: it is a wide band, so at 370 px it carries less visual weight than the
  other three; the water reads slightly bluer than the students' teal even though the numbers are
  close.

## teachers-v3.png  (المعلمون مخلصون) - final, replaces teachers-v1/v2
- tool: tools image create, smart, 4:3, 1K, --timeout 300. calls: 1 (main ordered the redraw 10:49)
- why: on one page the four drawings read as four hands. The first teachers was a loose hatched
  sketch with saturated teal and blue trousers, the weakest of the set. This one is drawn in the
  students' hand instead: soft rounded faces with small visible eyes, pale muted skin, thin
  confident outline, crayon grain in flat fills, palette of dusty ochre, muted blue-green and cream.
- composition: three men, waist up, spaced with clear gaps so no two overlap, each in a different
  muted colour so the number three reads at a glance; one with a rolled sheet, one with a book, one
  with a pencil; nothing written anywhere
- post: key_white.py, trimmed to 1371x593, padded with transparency to exactly 4:3 = 1371x1028
- measured: darkest 0.5% rgb(48,41,36) against page ink #222a2c and the students' rgb(34,27,22), so
  the outline is a little lighter than the students' but reads as ink at 175 and 370 px; most
  saturated 5% rgb(206,155,53)
- checked at 175 px beside the students (hand-check-small.png) and at 370 px in the set grid

### teachers-v3 exact prompt
"A coloured crayon drawing on plain flat white paper of three adult men standing in a row, spaced
apart with clear gaps between them so that no two of them overlap: the man on the left holds a
rolled sheet of paper, the man in the middle holds an open book, the man on the right holds a
pencil. Waist up, seen from the front, all three facing the reader. They are grown men, clearly
older than schoolboys: one with short dark hair and a short beard, one with glasses and no beard,
one with greying hair. Drawn by hand with a wax crayon and a soft thin pencil, in the same hand as
the two boys on the page: a thin confident wobbly outline in near black, as dark as ink and as dark
as handwriting, flat pale muted fills with the crayon grain clearly visible, soft rounded faces with
small but visible eyes, noses and mouths, calm attentive expressions, not cartoonish, no oversized
eyes, no exaggerated expressions, no big smiles. Each man wears a different plain muted colour so
the three are told apart at a glance: dusty ochre, muted blue-green, and soft cream. Nothing is
written anywhere: no blackboard, no letters on the book, no letters on the rolled paper. Exactly
three people, all men, all adults. The drawing sits in the middle of the paper with a wide margin of
empty white paper all around it and does not touch any edge of the picture. No background, no wall,
no window, no floor, no scenery, no lighter background rectangle. No shading, no cast shadow, no
white keyline, no frame, no border. No text, no letters, no numbers anywhere. Simple bold shapes
that still read when the picture is small on a page."

## The set in the lesson (main approved 2026-12-07 10:51:01)
These four files are the ones in the lesson. teachers-v3 is the one in the lesson; teachers-v1 and
teachers-v2 are rejected and kept only as history.

| section | example | file | size |
|---|---|---|---|
| 4 | الشمس مشرقة | sun-v2.png | 1199x1198, square |
| 5, الضمة | النيل عذب | river-v2.png | 1015x761, 4:3 |
| 5, الألف | الطالبان مجتهدان | students-v2.png | 1254x940, 4:3 |
| 5, الواو | المعلمون مخلصون | teachers-v3.png | 1371x1028, 4:3 |

Calls spent on this lesson in total: 8 successful image generations (sun-v1, sun-v2,
students-v1, students-v2, river-v1, river-v2, teachers-v1, teachers-v3), plus 3 failed attempts on
the teachers that produced no image. Main approved every call before it was spent.
