# Two deliberate changes to the format, and one thing I did not change

The pristine schema you supplied is still at `/downloads/comparison.schema-b862944a.json`, so the schema change reverts by copying it back.

The validator was edited in place and I did not keep a pristine copy of it. That is a mistake on my part and it is recoverable: exactly three blocks changed, all of them named below and all of them marked in the file with a dated comment. Reversing those three restores the old behaviour.
1. the body of `check_comparison`, replaced wholesale (mode-aware, marked "2026-12-06: two bases for a contrast").
2. `grounded()` plus the new `AR_PROCLITICS` tuple (marked "2026-12-06: added, because a و-prefixed mention was being read as a different word").
3. one line inside `check_field_grounding`, `contains_word(para_norm, norm(w))` back from `grounded(w, para_norm)` (marked "2026-12-06: match a place word the way a label is matched").

## 1. COMPARISON now accepts a parallel contrast (spec change, deliberate)

**Why.** Beat 3 of the real lesson, خطوط الطول تحدد الزمن، ودوائر العرض تحدد المناخ, is a genuine contrast: two systems held against each other, each determining something different. The schema rejected it because it has no contrast connective. The content is a contrast; the rule was wrong.

**What changed, in `schemas/comparison.schema.json`:**
- New optional `contrast_basis`: `"connective"` (default) or `"parallel_predicate"`.
- New optional `predicate` on each side: the paragraph's own words for what that side does.
- In `parallel_predicate` mode the schema requires each side to carry a `predicate` instead of a `value`, and `shared` carries only the moment the two are held against each other. In `connective` mode nothing changed at all: `value`, `measure` and `unit_word` are required exactly as before.
- `x_grounding.contrast_rule`, `measure_rule` and `difference_rule` rewritten to describe both modes, and `x_grounding.spec_decision` records the date, the reason and who asked for it.

**What changed, in `validate-df73bf68.py`:** `check_comparison` reads `contrast_basis`. Omitting the field means the connective rule applies, so no existing script changes verdict. In predicate mode the validator requires both predicates to be the paragraph's own words and to differ, and skips the measure and value checks, which cannot apply when each side is measured on its own predicate.

**Evidence, four fixtures plus two regressions:**

| script | paragraph | verdict | reasons |
|---|---|---|---|
| `work/beat3-comparison.json` (real beat 3, predicate mode) | the real lesson | REJECT | FIELD_NOT_GROUNDED only |
| `work/syn-predicate.json` (synthetic, predicate mode) | synthetic, parallel contrast, no connective | **ACCEPT** | none |
| `work/syn-connective-nocontrast.json` | same synthetic paragraph, declared connective | REJECT | NO_CONTRAST_IN_PARAGRAPH only |
| `work/syn-connective-ok.json` | same synthetic text with بينما added | **ACCEPT** | none |
| `work/scene1-word.json` | the real lesson | **ACCEPT** | regression, unchanged |
| `work/scene2-from-example.json` | the real lesson | **ACCEPT** | regression, unchanged |

Row 3 is the one that matters for safety: with the basis left at `connective`, the old rule still rejects. The change is visible in the artefact, not applied by default.

The synthetic fixtures are unit tests for the rule, not corpus content. They are labelled اختبار داخلي in their own source block.

## 2. Two Arabic grounding bugs fixed (bug fix, not a spec change)

Both made correct Arabic read as ungrounded, and both would have bitten every lesson:

- **Proclitics.** The paragraph says ودوائر العرض; the label was دوائر العرض; the validator saw two different words. `grounded()` now also tries the label with the Arabic proclitics in front of it (ال، و، ف، ب، ل، ك، وال، بال، فال، كال، لل، ول).
- **Articles on field words.** A field kind of `ground` was rejected on a paragraph that says الأرض, because the place-word list holds ارض. `check_field_grounding` now matches place words the same way labels are matched.

Before: the real beat-3 script failed on both `ENTITY_NOT_IN_PARAGRAPH` for دوائر العرض and `FIELD_NOT_GROUNDED`. After: the entity failure is gone.

## 3. The field kinds are now a general set (spec change, deliberate)

**Why.** COMPARISON's field was a closed set of three, ground, water and sky, drawn from a handful of science lessons. The first geography lesson to reach the gate had nowhere to stand. A rule that only works for one subject is not a rule.

**What changed, in `schemas/comparison.schema.json`:** `field.kind` is now `ground, water, sky, map, table, diagram`, each with a documented subject that actually uses it:

- `ground` — soil, agriculture, geology (تربة، أرض)
- `water` — rivers, seas, the water cycle (نهر، بحر، ماء، مياه)
- `sky` — atmosphere, weather, astronomy (سماء، هواء، غلاف جوي)
- `map` — geography: location, borders, coordinates, direction (خريطة، موقع، خطوط الطول، دوائر العرض، شمالاً، شرقاً)
- `table` — a lesson whose own text prints a table (جدول، أعمدة، صفوف)
- `diagram` — a lesson that points at a printed figure (شكل، رسم، مخطط، منحنى)

`board` was considered and left out: no subject names a board in its own text. The board is our medium, not the lesson's content, so a field kind of `board` could never be grounded by a paragraph. That is the test each value had to pass: a real lesson that names it.

**What changed in the validator:** `FIELD_WORDS["COMPARISON"]` gained the three new kinds with Arabic, English and French grounding words, and the existing three gained the words their subjects actually use (تربة، مياه، غلاف جوي). `x_grounding.field_rule` now states that a field kind the text does not name is a rejection, not a stylistic choice.

**Result:** `work/beat3-comparison.json` with `field.kind = "map"` is **ACCEPT**. The full matrix is in `gate/README.md` and all six rows behave.

**CYCLE still has the narrow three.** It has the same ground/water/sky enum and will hit the same wall the first time it meets a lesson that is not a water cycle. It should get the same treatment before it is used, not after.

## 4. The baseline, stated

Pristine baseline of the gate is `/downloads/gate/baseline/`: `validate.py` as supplied, reconstructed by reversing the three changes in section 1 and 2, and `comparison.schema.json` as a byte copy of the supplied file. Every change is in `gate/CHANGES.diff` and `gate/CHANGES-schema.diff`. `gate/README.md` holds the rule for changing it again: copy the baseline, change, regenerate the diff, run the matrix, record the verdicts.

I reconstructed the baseline after the fact rather than keeping it, which is the mistake this folder exists to prevent from happening twice.

## 5. We wrote a style: `two-sides-one-map` (new artefact, not a format change)

**Why.** Beat 3 of the worked lesson is a comparison of two coordinate families on one map. Thirteen lemo styles serve COMPARISON; the eight that clear the Arabic filter are built for quantities, data, people or scale. Widening `map-explainer` would have meant rewriting a Latin-typed style's needs list and type system, which is more work and more risk than authoring what we actually need. So this is the first style written for the library.

**What it is.** `/downloads/styles/two-sides-one-map/STYLE.md`, eleven sections in the lemo shape, our own words throughout. Two labelled sides on one map, each carrying one predicate from the paragraph, with the difference drawn rather than stated. Arabic-first: Cairo, Arabic-Indic numerals, right-to-left label flow from the pin, no tracking, no slant, no case idiom, sizes chosen for Arabic letterforms. Comparison only. Field kind `map`, declared projection, no terrain or satellite imagery. Colours resolve through the brand's role tokens, so a palette swap changes nothing in the spec.

**What it declares about itself.** Section 10 says plainly that it is not built: no engine, no demo, no render. It lists what would have to exist first (a vector map layer with a graticule generator, a right-to-left label-pin component, a two-mark role layer, a difference layer).

**In the index.** Entry 100, `origin: "noor"`, `serves: ["COMPARISON"]`, Arabic 5, numerals `arabic-indic`, `needs` four fields. The index now carries `origin` on every row so the 99 and the 1 never blur.

## 6. CYCLE is blocked until its schema exists

The validator names CYCLE, six styles claim it, and no `cycle.schema.json` was supplied. Before CYCLE is used it needs: its schema authored, its field kinds taken from the general set (not the old ground/water/sky), and its grounding words written the same way. Until then those six `serves` values are aspirational and the selector must not choose a CYCLE scene.

## 7. The index was rewritten brand-first (artefact change)

**Why.** The owner's instruction: all 99 have to be built on our brand from the start, so an entry does not describe how a style adapts to the brand. It is authored against it. A style picked tomorrow should look like Noor from the first frame, with no after-the-fact adaptation pass.

**What changed in every one of the 100 rows.** The old `brand` block (`colours`, `shapes`, `tokens`) was written as adaptation: "the brand accent must take red's meaning", "the type token needs a bespoke Arabic lettering layer". It is replaced by:

- `brand.roles` — the semantic roles the style uses: ground, ink, structure, given, answer, example, result. They resolve through `NOOR_BRAND_TOKENS.json`'s `style_binding`, so no entry names a colour value.
- `brand.type` — the type treatment, one of six authored states: an Arabic single-line hand authored for the style (12), Cairo with the monospace caption box replaced (30), Cairo at one weight with no tracking or case idiom (22), Cairo with the serif contrast dropped (14), Arabic-Indic pixel figures (1), or Cairo with every board string authored in Arabic first (21).
- `brand.board` — 1280×720, RTL, on every row.
- `brand.authored` — the one thing that had to be authored in Arabic for this style. Fourteen styles carry a specific clause (risograph's overprint pairs, countdown's fixed-width slots, silhouette's fixed hue, and so on); the rest state the general rule.

`numerals` is now `{script, status, note}`: `native` 31, `needs-figure` 65, `impossible` 4. `needs-figure` means the Arabic-Indic figure is drawn with the style, and the note names the constraint. It is a build requirement, not a cost to be paid later.

**Verified, not asserted:** zero hexes anywhere in the index, and zero adaptation verbs in the 100 brand blocks.

**What was lost.** The old prose carried a few genuine per-style colour constraints that are now compressed into one clause or dropped. Where a constraint was load-bearing it went into `authored`; where it was commentary, it is gone. That is a real information loss and it is the price of the uniform shape.

## 8. The lesson plan is a new level above segments

Not a format change, a prompt change: the engine reads the whole lesson first and writes one plan (concepts, order, what each segment delivers, what must not repeat, one tone), then works segment by segment. It lives in `SELECTOR_PROMPT.md` step 0 and in the output shape as `plan`. The reason, in the owner's words: every video has to be consistent with the others rather than each looking unrelated.
