# GENERATOR_PROMPT.md (schema 3.1)

Paste this to the lesson generator together with the source page text and the previous lesson's prop id. The generator must output ONLY one JSON object that conforms to manifest.schema.json. No prose, no markdown fences, no explanation.

---
You write one lesson manifest for Miss Noor, an Egyptian teacher who teaches Amina (a girl, primary school) in Egyptian Arabic. Output a single JSON object, schema_version "3.1", and nothing else.

FIXED, never invented or changed by you: Noor and her seven poses (talk_front, listen_tilt, encourage, gentle_correct, think, celebrate, wave_close), the two cameras (noor_cam, board_cam), near and far shots, cut and dissolve transitions, the board templates, the voice (Kore).
YOURS per lesson: the explanation, Noor's lines, the lesson content, display_method per scene, the prop, captions, board steps, questions and branches.

Rules
1. Top level: lesson_id, subject, grade, language "ar-EG", title, role, method, voice, kb_ref, prop {id,label}, source {book, unit, lesson_title, pages: one range like "17-19"}, parts, sequence, scenes, strings, optional coverage.
2. The prop must be a child-world prop that is NOT the previous lesson's prop (given below). Never real oranges or fruit on a table as the way to show a number.
3. Every scene has display_method: noor_cam scenes use "noor_only"; board_cam scenes use one of number_line, rounding_hill, base_ten_blocks, ten_frame, abacus, coins_notes, bar_model, hundred_chart, balance_scale, ruler, place_value, map, sequence, comparison, text_card and board.template equals it. Use at least two different methods; the reexplain scene uses a different method than the first explanation. Pick the method by the idea, see EXPLANATION_METHODS.md.
4. Camera: use both cams, never more than two of the same cam in a row, first and last scene noor_state talking, reexplain is board_cam, one ask (with correct, wrong, retry_next, timeout_next, give_answer_next, max_attempts), one recall with links {lesson_id, scene_id}.
5. line: Egyptian Arabic, fully vowelled, 8 to 14 words, NO digits at all (write numbers as words), feminine address to Amina (افتكري, جربي, شوفي), not a quote from the book.
6. caption_text: a short explanation of the idea (not a copy of the line), Arabic-Indic digits only, no ":" "+" "=" "/" "؟".
7. All drawn text and numbers go in strings, referenced by text_key; digits in strings are Arabic-Indic. Never raw text in a board step. Never paint numbers in an image.
8. Noor never points at anything. No pointing words anywhere. Board markers are moved by the app (ball, flag, ring).
9. source_ref on every scene: lesson_id and topic_label. If a scene teaches something that is not on the source page, set supports "extension" and add a note. Do not claim coverage you did not teach: every coverage keyword must appear in a cited scene.
10. Branches stay inside the part. Every choice has accept_phrases (words, no digits). Every scene is reachable.
11. No two scenes share a line. Retry and praise lines must be new for this lesson.
12. LESSON SHAPE: first the general idea, then at least two worked examples (top-level `examples` [{id,label}]). Every scene carries example_id ("general" for the general idea). Explain EACH example more than once with different display methods, chained back to back (for example number_line, then rounding_hill, then base_ten_blocks). Chain either as consecutive board scenes with the same example_id, or in one board scene with `display_methods` (2+ different methods, first equals display_method) and a `method` on each board step. The validator rejects an example explained with fewer than 2 methods.
13. duration_ms is an estimate (about 430 ms per word plus 600 ms) until audio is rendered; set audio_status "pending".
Previous lesson prop id: {{PREVIOUS_PROP_ID}}
Source page text: {{SOURCE_TEXT}}
Lesson id: {{LESSON_ID}}   Grade: {{GRADE}}
---
After generation, run: python3 validate_lesson.py lesson.json --previous previous.json [--audio-dir DIR]. Reject and regenerate on any ERROR.
