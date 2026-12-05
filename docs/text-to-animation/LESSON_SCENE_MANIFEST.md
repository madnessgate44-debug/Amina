# LESSON_SCENE_MANIFEST v3.1

v3.1 = v3 (LESSON_SCENE_MANIFEST_v3.md) plus the changes below. Machine-readable: lessonkit/manifest.schema.json. Gate: lessonkit/validate_lesson.py. Worked example: lessonkit/ar-g4-rounding-01.manifest.json.

## Added or changed
- `schema_version` "3.1".
- Top level, required: `prop` {id,label,kind}, `source` {book, unit, lesson_title, pages as ONE range, e.g. "17-19"}, `examples` [{id,label}] (at least 2 recommended), optional `coverage` [{item, scene_ids, keywords}].
- Scene, required: `display_method` (one of number_line, rounding_hill, base_ten_blocks, ten_frame, abacus, coins_notes, bar_model, hundred_chart, balance_scale, ruler, place_value, map, sequence, comparison, text_card; `noor_only` for noor_cam), `example_id` ("general" or an id from `examples`), `source_ref` {lesson_id, topic_label, supports: page|extension, note required for extension}, `caption_text`.
- Scene, optional: `display_methods` (chain of 2+ different methods in one board scene; first equals `display_method`; each board step may carry `method`).
- Board: `board.template` must equal `display_method`. New ops: draw, mark, move (with `element`). Text only through `text_key` into `strings` (Arabic-Indic digits).
- Per-scene page numbers are dropped: the page range lives at lesson level, scenes carry a topic label.

## Rules the validator enforces
Fixed things stay in code (Noor, poses, cameras, transitions, board templates, voice); per lesson only explanation, lines, content, methods, prop. No digits in spoken lines; 8 to 14 words; feminine address; no pointing; caption is an explanation, not the line; lines unique within the lesson and not copied from the previous lesson; prop differs from the previous lesson (`--previous`); at least 2 display methods per lesson and each example explained through at least 2 different methods; coverage claims need a keyword in the cited scenes; both cameras, at most 2 same cam in a row, reexplain on board_cam; branches stay inside the part; durations within 200 ms of the audio (`--audio-dir`).

## Lesson shape
General idea, then several worked examples, each explained more than once with different methods back to back. See EXPLANATION_METHODS.md.
