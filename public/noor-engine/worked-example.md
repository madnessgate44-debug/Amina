# One lesson, end to end: `social-g5-u1-l1`

The real paragraph from the corpus, run through the selector prompt by hand. Output: `worked-example.json`. Both camera B scripts inside it pass the real gate with no reasons: cut 2 (`work/scene2-from-example.json`, WORD) and cut 3 (`work/scene3-comparison.json`, COMPARISON).

Two segments, two methods, two styles, 46.4 s.

## The paragraph

> الموقع الفلكى هو موقع المكان بالنسبة لخطوط الطول ودوائر العرض. تقع مصر بين دائرتي عرض ٢٢ و٣٢ شمالاً، وبين خطي طول ٢٥ و٣٦ شرقاً. خطوط الطول تحدد الزمن، ودوائر العرض تحدد المناخ. يمر مدار السرطان في جنوب مصر.

The source block that came with this paragraph says *English Student Book, Primary 5 / Life Along The Nile / pages 8-10*. That is wrong: this is an Arabic social-studies lesson. The script bodies use الدراسات الاجتماعية، الصف الخامس، الوحدة الأولى، الدرس الأول، ٩–١٤, and the mismatch is logged in `warnings`.

## Step 1 — the beats

| # | beat | kind |
|---|---|---|
| 1 | الموقع الفلكى هو موقع المكان بالنسبة لخطوط الطول ودوائر العرض | definition |
| 2 | تقع مصر بين دائرتي عرض ٢٢ و٣٢ شمالاً، وبين خطي طول ٢٥ و٣٦ شرقاً | example |
| 3 | خطوط الطول تحدد الزمن، ودوائر العرض تحدد المناخ | contrast |
| 4 | يمر مدار السرطان في جنوب مصر | fact |

## Step 2 — methods

Beat 1 is the only sentence with a term and its definition in one breath, so **WORD** takes it, and beat 2 joins it as the example inside the same scene.

Beat 3 is a real contrast: two systems held against each other, each determining something different. It has no connective, which is why the schema used to reject it. That is fixed (see `/downloads/DECISIONS.md`), and it becomes a **COMPARISON**.

Beat 4 is a separate fact. It earns no scene and goes to `dropped`.

**Two methods, so two segments.** Not one long reel.

## Step 3 — who speaks

| cut | speaker | why |
|---|---|---|
| 1 | Noor | she opens the lesson |
| 2 | narrator | it explains; a board should do this, not a person |
| 3 | narrator | it compares; same reason |
| 4 | Noor | she closes and hands the child to the task |
| 5 | none | the app moves the child into the practice question |

No `both` cut. Nothing here needs the voice to change hands mid-sentence. Noor's two lines are 7 and 5 words, Egyptian, and neither reads the board.

## Step 4 — the cut list, in two segments

**Segment 1, WORD, 24.6 s, 7 shots**

| # | t | dur | speaker | camera | what happens |
|---|---|---|---|---|---|
| 1 | 0.0-3.4 | 3.4 s | noor | A | "تعالى نبدأ من أول كلمة في الدرس." `talking` |
| 2 | 3.4-24.6 | 21.2 s | narrator | B | WORD scene, style `whiteboard`, 6 internal beats |

**Segment 2, COMPARISON, 21.8 s, 6 shots**

| # | t | dur | speaker | camera | what happens |
|---|---|---|---|---|---|
| 3 | 24.6-42.6 | 18.0 s | narrator | B | COMPARISON scene, style `two-sides-one-map`, 4 internal beats |
| 4 | 42.6-45.2 | 2.6 s | noor | A | "بقى عندك فكرة؟ يلا نجرب." `talking` |
| 5 | 45.2-46.4 | 1.2 s | none | C | sheet closes, practice question opens |

The lesson opens on A and closes on A. Each segment carries one method, one style and one camera B scene. Both segments land just under the 25 s floor (24.6 and 21.8), because the paragraph is four sentences and padding to reach 25 would be filler. Segments are read as roughly 25-35 s.

## Step 5 — the two style choices

**Segment 1, WORD.** The scene carries Arabic text, so the first filter removes 42 of the 99 lemo styles on Arabic score alone.

| style | serves | AR | verdict |
|---|---|---|---|
| `whiteboard` | WORD, JOURNEY, FACTS | 3 | **chosen.** Fills one board region by region with the pen leading the camera, and one region is 15-30 s, which is this cut's 21.2 s. Its `does_not` bites only on length, and length is fine at one region. |
| `marker-paper` | WORD | 3 | runner-up. Its `does_not` starts "anything that is not a problem with a known and an unknown". This scene has a question and an answer but no givens and no unknown, so it partly bites. The more beautiful style and the wrong one here. |
| `iso-infographic` | JOURNEY | 3 | rejected. Its `needs` list asks for a system, stations, counts and a route. None of that can be filled from a term and a definition. |
| `sketchnote` | WORD, JOURNEY, FACTS | 3 | rejected. Built for four or five key facts on a page; this beat is one term with two parts, and the page would be mostly empty. |

**Segment 2, COMPARISON.** Thirteen lemo styles serve COMPARISON. Eight clear the Arabic filter, and every one is built for something that is not this: `dataviz`, `spreadsheet`, `data-physical` and `bauhaus-shapes` for quantities and data; `flat-space-explainer` and `microscope` for scale and specimens; `isometric-picture-book` for people following a rule, and it forbids a map view; `scifi-toon` for dialogue comedy. `transit-map` is the only one whose `needs` mention a comparison, but its vocabulary is stops and lines and latitude circles are not stops. `map-explainer` has the right surface but is built for a route, and its type system is a Latin grotesque.

So the style is the one we wrote today: **`two-sides-one-map`**, `/downloads/styles/two-sides-one-map/STYLE.md`. Arabic score 5, because its type system is Arabic-first and ours. Numerals Arabic-Indic. Comparison only. It exists because no lemo style could hold two dimensions on one map, which is the concrete content behind "99 styles that feel like 4".

## Step 6 — the styles' fields, filled

`whiteboard` asks for three things:

- **the explanation and its regions** — three, filled right to left: الكلمة on the right third, التعريف in the middle with the two-part split inside it, المثال on the left third.
- **the three marker meanings** — structure: the term and the arrows into its two parts. Given: the labels خطوط الطول and دوائر العرض. Answer: the defining sentence, written last and held to the end of the cut.
- **the derivation order** — ١ the term, ٢ the defining sentence, ٣ the sentence split into its two parts with a glyph each, ٤ the book's example with Arabic-Indic digits.

`two-sides-one-map` asks for four:

- **the two sides and their labels** — خطوط الطول on the right of the frame, دوائر العرض on the left, each a pin with a leader, Cairo Bold 36 px, running right to left from the pin.
- **each side's predicate, in the paragraph's words** — تحدد الزمن and تحدد المناخ, Cairo Regular 28 px, one line each.
- **the map extent and its projection** — the box the paragraph itself gives: ٢٢ to ٣٢ north, ٢٥ to ٣٦ east. Equirectangular, declared in the scene data. Egypt inside it, flat, labelled schematic.
- **the difference device** — the graticule reveal: latitude circles draw first and side B attaches, then longitude lines and side A. A bracket closes between the two families carrying both predicates, so the difference is drawn before the narration names it.

**Numerals, answered in both segments:** Arabic-Indic. ٢٢ و٣٢ و٢٥ و٣٦, never Latin digits.

**Brand, in both segments:** roles only, no hexes. Every style in the index is authored on the brand, so there is no adaptation pass: the entries state which roles a style uses, what its type treatment is, and the one thing that had to be authored in Arabic for it.

## Step 7 — the words

The narrator's four lines in segment 1 are 4, 10, 9 and 12 words, and three in segment 2 are 5, 6 and 9. The board never repeats the narration: the board says the term, the definition, two labels and the numbers; the narration says why and then what it means. Noor's two lines are the only place the register drops to Egyptian.

## What is assumed, and what does not exist

- **Camera A: 4 of 18 clips.** The two Noor cuts name a state (`talking`) and a `null` clip id. Nothing here has been performed or recorded.
- **Camera B: not built.** `whiteboard` is a specification from the lemo library. `two-sides-one-map` is a specification we authored today: no demo, no engine, no render. Both cuts' durations are declared, not measured.
- **Camera C: not recorded or measured.** The 1.2 s is an estimate.

## Four things this run turned up

1. **The supplied WORD script's runtime does not match its narration.** `runtime_s` is 21.2 but the last line ends at 15.0, leaving 6.2 s of silence with the drawing already finished.
2. **One step gap is below the brand's shot minimum.** The definition appears at 4.0 s and its first part at 5.0 s: a 1.0 s beat, while the brand's shot rule says 2.5-5.0 s.
3. **Cairo collides with the hand-lettered styles.** The brand says board text is Cairo; every style in Sketch & Board is a drawn hand. The prompt now states the exception (colours bend, hand stays, Cairo only for separately set type) instead of letting a model pick silently.
4. **The segment floor is not always reachable.** A four-sentence paragraph yields 24.6 s and 21.8 s segments. Either the floor is "roughly 25" or short paragraphs produce short segments; padding is the only way to hit 25 exactly.
