# EXPLANATION_METHODS.md (v3.1)

Every board scene picks ONE display method from this library. The manifest field `display_method` is required on every scene; for a board_cam scene `board.template` must equal it, for a noor_cam scene it is `noor_only`. No method is the default. Real-world props (fruit, trays, money) are never the way to show a number: the app draws it, with real text digits (Arabic-Indic, written by code, never painted in an image).

Rules for all methods
- Consecutive lessons must not use the same lesson prop (`prop.id`). The validator rejects it with `--previous`.
- A lesson uses at least two distinct display methods.
- Noor never points at the board. Where the method needs a marker, the app moves a ball, flag or ring.
- The sample frames are in `frames/` and `methods-sheet.png`. They are drawn by `draw_methods.py` from the same board code the app uses.

| # | display_method | Use it when | How the app draws it (board_cam, text from `strings`) | Noor |
|---|---|---|---|---|
| 1 | number_line | order, distance, rounding to the nearest ten or hundred, adding or subtracting small steps | line with ticks, labelled end points, a moving dot, a gap bracket | voice only, no frame |
| 2 | rounding_hill | rounding: a number "rolls" to the nearer of two tens | hill with two flags (left and right ten), a ball at the number, ball moves down to the nearer flag | voice only |
| 3 | base_ten_blocks | place value, regrouping, why 8 ones make a new ten | rods for tens, cubes for ones, ones slide into a new rod | voice only |
| 4 | ten_frame | numbers up to twenty, making ten, doubles and near doubles | 2 by 5 grid filled with counters, extra counters in a second frame | voice only |
| 5 | abacus | place value to hundreds and thousands, carrying | rods with beads, labelled places (آحاد عشرات مئات) | voice only |
| 6 | coins_notes | money, decimals as pounds and piasters, change | drawn notes and coins with value chips, grouped to the target amount | voice only |
| 7 | bar_model | word problems, part and whole, comparison, fractions | one or two bars split into labelled segments, brace for the total | voice only |
| 8 | hundred_chart | patterns, skip counting, multiples, tens and ones | 10 by 10 grid with highlighted cells and a ring on the target | voice only |
| 9 | balance_scale | equality, equations, comparing, missing numbers | two pans with value chips, the beam tilts or levels | voice only |
| 10 | ruler | length, measuring, decimals in cm and mm | ruler with ticks and a bar of the measured object | voice only |

Also allowed (not in the ten): place_value (column table), map, sequence, comparison, text_card.

Lesson shape and chaining (user direction 2:53)
- General idea first, then several worked examples. Each example is explained more than once, using different methods back to back (e.g. number_line, then rounding_hill, then base_ten_blocks) so one concept is explained completely.
- Manifest: top-level `examples` [{id,label}]; every scene has `example_id` ("general" or an example id). Chain methods as consecutive board scenes with the same example_id, or inside one board scene with `display_methods` (2+ different methods, the first equals `display_method`) and a `method` on each board step.
- Validator: each example must appear through at least 2 different display methods; warns if the lesson has fewer than 2 examples.
- Worked example: ar-g4-rounding-01.manifest.json (ex68: hill, blocks, number line; ex34: coins then number line in one chained scene).

Choosing the method (decision order)
1. What is the idea? rounding or nearness (rounding_hill, number_line), place value or regrouping (base_ten_blocks, abacus, place_value), money (coins_notes), sharing or comparing (bar_model, balance_scale), measuring (ruler), patterns (hundred_chart), small numbers (ten_frame).
2. Pick a second method for the reexplain scene, different from the first.
3. Pick a lesson prop from the child's world that is not the one in the previous lesson (price of a storybook, a lake area, a bus ticket, a football score).

Sample frames: frames/01_number_line.png to frames/10_ruler.png.
Known minor flaws in the samples: the abacus place label sits near the right edge; the balance scale label overlaps the pan arc.
