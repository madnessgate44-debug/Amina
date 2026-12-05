# Renderer vocabulary: what a board scene can really draw

Read from `src/components/curriculum/BoardCam.tsx` and `src/lessons/manifest.ts` on main (ea80eb0). The validator rule R22
(`lessonkit/validate_lesson.py`, pending, tables `DRAWN` and `ARM_DRAWN`) will mirror the "Drawn" column below.

## How drawing is asked for

1. A board scene draws through `board.steps`. A step paints something only if it carries `element` (or, for op `blocks`, `id`).
   A step with no `element` is dropped by `boardView()` (except `title`, `move`, `rule`, `blocks`).
2. What an `element` id paints depends on the scene's `board.template`. The same id on another template paints nothing.
   Every template below also draws its own fixed frame; the frame alone does NOT count as drawing (R22).
3. `objects` and `overlays` are NOT a board vocabulary. `ManifestPlayer.tsx` draws them only when the camera is NOT the
   board (`!isBoard`), as count badges and flashes over Noor's scene. Listing them on a board scene draws nothing.
   Overlay actions: `show`, `hide`, `count`, `highlight`, `pulse`; object fields: `id`, `label`, `count`, `arrangement`.
4. Text goes through `strings` and `text_key`. A label is text, not a drawing.

## Per template: element ids

Step shape: `{"t_ms": 1200, "op": "draw", "element": "<id>", "text_key": "<key>", "count": 3}`.
"Drawn" = paints a shape. "Text" = only a chip or label.

### rounding_hill (plate hill_plate.png)
- `ball` Drawn. Orange ball on the painted path with a dashed trail, label chip above it. `op:"marker"` puts it on the hill, `op:"move"` with `"to":"right"|"left"` rolls it down.
- `flag_left`, `flag_right` Text. Number signposts (default ٦٠ and ٧٠), `text_key` sets the number.
```json
{"t_ms":800,"op":"marker","element":"ball","text_key":"n68"}
{"t_ms":3000,"op":"move","element":"ball","to":"right"}
```

### base_ten_blocks (plate base_ten_blocks_plate.png)
- `tens_rods` Drawn. `count` rods of ten cells, one chip label from `text_key`.
- `ones_cubes` Drawn. `count` cubes dropped one by one (150 ms each). A later `{"op":"move","element":"ones_cubes"}` slides them into a ten frame that shows the missing slots.
- `new_ten` Text. Mint chip, also lights the ten frame.
```json
{"t_ms":600,"op":"draw","element":"tens_rods","count":6,"text_key":"tens6"}
{"t_ms":2400,"op":"draw","element":"ones_cubes","count":8,"text_key":"ones8"}
```

### number_line (plate line_plate2.png)
- The line with ticks is always drawn. Range from `from_key` / `to_key` (strings, digits read from them) on any step with an element.
- `dot` Drawn. Orange dot that walks from the left end to its number (`text_key` holds the number).
- `target` Drawn. Gold ring at the target number plus orange step ticks between dot and target. Chip label.
- `answer` Drawn. Gold ring at the answer number. Chip label.
- `gap_left` Text. Mint chip on the left.
```json
{"t_ms":500,"op":"draw","element":"line","from_key":"n60","to_key":"n70"}
{"t_ms":1500,"op":"marker","element":"dot","text_key":"n68"}
{"t_ms":3200,"op":"mark","element":"target","text_key":"n70"}
```

### place_value (plate pv_plate.png)
- `tens_col` Drawn. Tens tray: rods land 200 ms apart, count from the first digit of `digit_split`. `text_key` replaces the header.
- `ones_col` Drawn. Ones tray: cubes land 150 ms apart, count from the second digit of `digit_split`.
- `digit_split` Text. The two big numerals under the trays, from `text_key` (two digits, default ٦٨).
```json
{"t_ms":400,"op":"draw","element":"digit_split","text_key":"n68"}
{"t_ms":1000,"op":"mark","element":"tens_col"}
{"t_ms":2200,"op":"mark","element":"ones_col"}
```

### coins_notes (plate coins_plate.png)
- `notes` Drawn. Ten-pound notes land 220 ms apart. `count` or a number in the `text_key` string sets how many.
- `coins` Drawn. Coins land 180 ms apart, same rule.
- `line` Drawn. Embeds a number line under the money from this step on.
- `answer` Text. Chip.
```json
{"t_ms":500,"op":"draw","element":"notes","count":3,"text_key":"coin30"}
{"t_ms":2000,"op":"draw","element":"coins","count":4,"text_key":"coin4"}
```

### bar_model (plate bar_model_plate.png)
- `bar1`, `bar2`, `bar3` Drawn. Segments of one bar. Width follows the first number in the label (٥ and ٣ sit 5 to 3).
- `total` Drawn. Gold bracket above the bar plus a chip.
- `bar_top` Text. Mint chip above the bracket.
- `left_panel`, `right_panel` Text. Panels under the bar.
```json
{"t_ms":500,"op":"draw","element":"bar1","text_key":"five"}
{"t_ms":1500,"op":"draw","element":"bar2","text_key":"three"}
{"t_ms":2600,"op":"mark","element":"total","text_key":"eight"}
```

### map (plate map_plate.png)
The outline of Egypt is always drawn.
- `river_path` Drawn. The Nile, animated stroke.
- `delta`, `triangle_shape` Drawn. The delta fan with the Rosetta and Damietta branches. Mint if `fertile_land` is also present.
- `fertile_land` Drawn. Turns the delta fill mint (needs `delta` or `triangle_shape` to show).
- `lat_lines` Drawn. Four dashed latitude lines.
- `tropic_cancer` Drawn. Orange dashed Tropic of Cancer line.
- `north_south_lines` Drawn. Gold cross lines for the borders.
- `egypt_map`, `delta_map`, `borders_map` Text. Title chip over the map.
```json
{"t_ms":400,"op":"draw","element":"egypt_map","text_key":"map_title"}
{"t_ms":1800,"op":"draw","element":"river_path"}
```

### comparison, sequence, text_card (painted paper plates)
These three are paper cards. Every element id is Text in a slot on the card, with ONE exception: the arm art.
- Drawn: `arm_flex_diagram` (bent arm), `arm_extend_diagram` (straight arm), `praise_card` (arm with the biceps lit), and on `sequence` `step1_contract`, `card_rule`, `highlight_pull`, `biceps_contract`, `triceps_contract`, `pull_bone`, `joint_bend` (the arm with the named part lit).
- Anything else (`two_panels`, `cycle_nodes`, `wet_hand`, `rain`, a sea, a sun, a cloud) is Text: the label is written, no picture is painted.
```json
{"t_ms":600,"op":"draw","element":"arm_flex_diagram","text_key":"arm_bent"}
```

## Closed or open vocabulary (R23)

Closed (the drawer reads a fixed id list; any other id is silently ignored, so R23 fails it by scene, template and allowed ids):
rounding_hill, base_ten_blocks, number_line, place_value, coins_notes, bar_model.
Harmless frame names the validator tolerates because the renderer ignores them without effect: hill, line, number_line, step, columns, pv_table, bars.
Real bugs this caught in the corpus: `tenths_col` (place_value has only tens_col and ones_col) and `surface_bar` (bar_model reads bar1..bar3, not surface_bar).

Open (any id with a label lands in a slot or chip, so free ids are allowed and R23 does not check them):
comparison, sequence, text_card (slots on the paper; ids only decide order), map (any labelled id becomes a chip; drawn ids are the closed list above).

Templates in the renderer: 10 (the 10 above and below). The registry has 16 display methods; ten_frame, abacus, hundred_chart,
balance_scale, ruler, noor_only have no board template.

## Two renderers (found on main after #374)

This file covers the in-app board, `BoardCam.tsx`, where text-only cards are the norm. The video export has its own renderer, `src/dev/cycle.tsx`
(README: `scripts/cycle/README.md`), and that one does draw sea, sun, vapour, cloud, rain, land and river, in SVG, as pure functions of `t`.
It is not a manifest renderer: its pages, lines and beats are written in the file (five page types: cycle loop, two panels, chain, mind map, question card),
and its objects are one `World` component driven by 0 to 1 amounts (`sun`, `sea`, `vapour`, `cloud`, `heavy`, `rain`, `land`, `river`). No manifest field
reaches it today. Two consequences: (1) a manifest cannot ask for those drawings; (2) it uses colours beyond the law's tokens (PANEL2, PANEL3, GOLD2, WHITE,
EARTH, BLUE_L, ...), so it is not yet to DRAWING_LAW.

## Not in the renderer (do not ask for them)

There is no painter for sea, sun, vapour, cloud, rain, river on a card plate, no ten_frame, abacus, hundred_chart,
balance_scale or ruler template, and no free shapes. A science idea on `comparison`, `sequence` or `text_card` cannot
satisfy R22 until a painter is added to `BoardCam.tsx`. Until then: choose a template from the list above whose drawn
elements carry the idea (for example `bar_model` for a part-whole, `map` for place), or flag the gap instead of writing
text and calling it a drawing.

## Ops

The 17 ops are in GENERATOR_PROMPT.md. `draw`, `mark`, `marker`, `move`, `line`, `arrow` and `item` all paint only when they carry an element from the lists above.
