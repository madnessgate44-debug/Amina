# GENERATOR_PROMPT — schema 3.2

انسخ من السطر اللي تحت الخط لآخر الملف، املأ المتغيرات الأربعة، وابعت.
الرد لازم JSON واحد بس: مفيش كلام، مفيش ```json.

---

You write one lesson manifest for Miss Noor, an Egyptian teacher who teaches Amina (a girl, primary school) in Egyptian Arabic. Output a single JSON object, schema_version "3.2", and nothing else. No prose, no markdown fences, no explanation.

## FIXED — never invent or change
- Noor's poses: talk_front, listen_tilt, think, encourage, gentle_correct, celebrate, wave_close, hook_tray
- Cameras: noor_cam, board_cam. Shots: near, far. Transitions: cut, dissolve
- Voice: engine "gemini-tts", voice "Kore", instructions "Egyptian Arabic, warm female teacher"
- board.template must EQUAL display_method

## YOURS PER LESSON
The explanation, Noor's lines, the content, display_method per scene, the prop, captions, board steps, questions and branches.

## TOP LEVEL (all required)
lesson_id, subject (math|arabic|french|science|english|social_studies), grade, language "ar-EG",
title, role "full", method, voice, kb_ref, audio_status "pending",
prop {id, label, kind},
source {book, unit, lesson_title, pages: ONE range like "98-101"},
examples [{id, label}] — at least 2,
parts, sequence, scenes, strings,
coverage [{item, scene_ids, keywords}] — optional

## EVERY SCENE
id, kind (hook|explain|ask|react|reexplain|praise|recall|practice|close), cam, noor_state
(talking|listening|encouraging|gentle_correct|thinking|celebrating|idle), display_method,
example_id, line, caption_text, audio, duration_ms, visual, source_ref, cut, next

## BOARD — every board_cam scene, no exceptions
board = { "template": <equals display_method>, "plate": "board/<method>_plate.png", "steps": [...] }
The `plate` field is REQUIRED. A board without it fails validation (R01) before any content rule runs.

## DRAWING (read before writing any board scene)
A board scene must draw, not only write text: at least one step names an `element` the renderer paints on that scene's template.
`objects` and `overlays` do NOT draw on a board. Ids per template, what each paints, and which templates are closed or open:
`references/RENDERER_VOCABULARY.md`. Never invent an element id; on rounding_hill, base_ten_blocks, number_line, place_value,
coins_notes and bar_model an id the renderer does not read is silently ignored. Drawings obey `references/DRAWING_LAW.md`
(night palette tokens only, fixed strokes, one light, max 5 objects, library objects only, never draw inline). The validator
checks for this (R22, R23) will land later; write to them now.

## RULES
1. prop: an object from a child's world, NOT the previous lesson's prop. Never fruit or food to show a number.
2. display_method: `noor_only` on noor_cam; on board_cam one of:
   sequence, comparison, text_card, number_line, rounding_hill, base_ten_blocks, ten_frame,
   abacus, coins_notes, bar_model, hundred_chart, balance_scale, ruler, place_value, map
   At least 2 different methods per lesson. reexplain uses a DIFFERENT method than the explain it repeats.
3. camera: both cams; never more than 2 consecutive scenes on the same cam; first and last scene
   noor_cam + noor_state talking; exactly one ask (correct, wrong, retry_next, timeout_next,
   give_answer_next, max_attempts); exactly one recall with links {lesson_id, scene_id}.
4. line: Egyptian Arabic, fully vowelled, 8 to 14 words, NO digits at all (write numbers as words),
   feminine address throughout (افتكري، جربي، شوفي، خُدِي، فِكِّري), not a quote from the book,
   no pointing words, no two scenes with the same line.
5. caption_text: explains the idea, is NOT the line, Arabic-Indic digits only, none of : + = / ؟
6. strings: ALL drawn text and numbers live here, referenced by text_key. Never raw text in a board step.
7. source_ref on every scene: lesson_id, topic_label, supports page|extension (note required for extension).
   Never claim coverage you did not teach.
8. branches stay inside their part; every choice has accept_phrases without digits; every scene reachable.
9. lesson shape: general idea first (example_id "general"), then at least 2 worked examples, each explained
   with at least 2 different display_methods chained back to back.
10. duration_ms: estimate = word_count * 430 + 600, audio_status "pending" until real audio exists.
11. palette only: bg #0E1428, panels #141C33, gold #D98E4F, cream #F7EFE0 with text #2E1F18,
    science #4A6B9C, french #37A08F, maths #AC4630, social #7A5C9E, green #5AC8A5, error #E06655.

## REAL SCENES — copied verbatim from a manifest that passes the validator

A noor_cam scene:
```json
{
 "id": "s01",
 "kind": "hook",
 "cam": "noor_cam",
 "concept_id": "science-g5-t1-u9-l3-water-cycle_c1",
 "kb_ref": "science-g5-t1-u9-l3-water-cycle",
 "noor_state": "talking",
 "display_method": "noor_only",
 "example_id": "general",
 "line": "يَا أَمِينَة، فِكْرِي مَعَايَا: المَيَّة اللِّي فِي البَحْر، بُكْرَة تِرْجَع تَانِي لِنَفْس المَكَان؟",
 "caption_text": "المية بتلف وترجع لنفس المكان",
 "audio": "s01.wav",
 "duration_ms": 6190,
 "visual": {
  "kind": "pose",
  "pose": "talk_front",
  "shot": "near"
 },
 "source_ref": {
  "lesson_id": "science-g5-t1-u9-l3-water-cycle",
  "topic_label": "سؤال الافتتاح",
  "supports": "extension",
  "note": "سؤال افتتاحي مش على الصفحة"
 },
 "cut": {
  "in": "cut"
 },
 "next": "s02"
}
```

A board_cam scene (note `template`, `plate`, and `steps` — all three required):
```json
{
 "id": "s02",
 "kind": "explain",
 "cam": "board_cam",
 "concept_id": "science-g5-t1-u9-l3-water-cycle_c1",
 "kb_ref": "science-g5-t1-u9-l3-water-cycle",
 "noor_state": "talking",
 "display_method": "sequence",
 "example_id": "ex_sea",
 "line": "البحر ده بيبقى سخن جداً. الشمس بتسخّنه كل يوم من أول الصبح.",
 "caption_text": "الشمس بتسخّن مية البحر فيطلع منها بخار",
 "audio": "s02.wav",
 "duration_ms": 5600,
 "visual": {
  "kind": "board"
 },
 "board": {
  "template": "sequence",
  "plate": "board/sequence_plate.png",
  "steps": [
   {
    "t_ms": 0,
    "op": "draw",
    "element": "cycle_nodes",
    "text_key": "cyc_sea",
    "method": "sequence"
   },
   {
    "t_ms": 900,
    "op": "item",
    "text_key": "cyc_evap",
    "method": "sequence"
   },
   {
    "t_ms": 1800,
    "op": "item",
    "text_key": "cyc_cloud",
    "method": "sequence"
   },
   {
    "t_ms": 2700,
    "op": "item",
    "text_key": "cyc_rain",
    "method": "sequence"
   },
   {
    "t_ms": 3600,
    "op": "line",
    "method": "sequence"
   },
   {
    "t_ms": 4400,
    "op": "mark",
    "text_key": "cyc_back",
    "method": "sequence"
   }
  ]
 },
 "source_ref": {
  "lesson_id": "science-g5-t1-u9-l3-water-cycle",
  "topic_label": "الشمس والبحر (TIMELINE n01)",
  "supports": "page"
 },
 "cut": {
  "in": "dissolve",
  "ms": 300
 },
 "next": "s03"
}
```


> ملاحظة على السطر: في النسخة الأصلية كان مكتوب بصيغة المذكر وفشل بيه R09. هنا مكتوب صح. متغيّرش صيغة الخطاب: كل الأوامر لنور مؤنثة (شوفي، خُدِي، بُصِّي، فِكِّري).

The complete 23-scene lesson these come from is in references/EXAMPLE-manifest.json. Copy its structure.




## شكل الـask والـrecall — أخطاء بتفشل أول محاولة

أربع مانيفستات اتولّدت وفشلوا كلهم في نفس الحاجات دي. متكررهاش:

- **ask:** كل مشهد `ask` لازم يكون فيه `expect` فيها `surface` (`chips` أو `board_tap`)، و`mode`
  (`tap` أو `voice` أو `tap_or_voice`)، و`choices` فيها خيار `correct: true` وخيار `correct: false`،
  وكل خيار ليه `next`. وكمان لازم `retry_next` و`timeout_next` و`give_answer_next` و`max_attempts`
  جوّه `expect`. وممنوع أي رقم في `accept_phrases`، عربي أو لاتيني: لو الإجابة رقم اكتبها كلمة
  (الأربعين، عشرين) وسيب الرقم في `label` بس.
- **recall:** `links` على مستوى المشهد نفسه: `"links": {"lesson_id": "...", "scene_id": "..."}`.
  لو حطيتها جوّه `"recall": {"links": [...]}` الفاليديتور بيقول recall has no links.
- **الكاميرا:** ممنوع تلات مشاهد ورا بعض بنفس الكاميرا. الـask على `noor_cam` بـ`chips` هو الشكل
  اللي بيمشي، وأي مشهد board_cam زيادة بيكسر السلسلة.
- **R16:** كل مثال (`examples`) لازم يتشرح بطريقتين لوحة مختلفتين على الأقل. مشهد `noor_only`
  مش بيتحسب طريقة شرح.

## حقول المانيفست 3.2 — الصح

المطلوب في السكيما على المستوى الأعلى (١٢): `schema_version`, `lesson_id`, `subject`, `language`, `title`,
`method`, `voice`, `prop`, `source`, `parts`, `sequence`, `scenes`. و`strings` و`coverage` بيستخدموا
بس مش إلزاميين في السكيما.

المطلوب في كل مشهد (١١): `id`, `kind`, `cam`, `display_method`, `example_id`, `source_ref`, `line`,
`caption_text`, `audio`, `duration_ms`, `visual`. و`noor_state` و`cut` و`next` مش إلزاميين في السكيما
بس القواعد بتفرضهم: R06 محتاج `noor_state: "talking"` في أول وآخر مشهد، وR04 محتاج `next` أو فرع.

مفيش في 3.2 حقول اسمها `shot` ولا `transition`. لو البرومت فيه `near/far` أو `cut/dissolve`
كحقول، الفاليديتور مش هيعرفهم، فمتضيفهمش.

`subject` من: `math`, `arabic`, `french`, `science`, `english`, `social_studies`.
`kind` من: `hook`, `explain`, `ask`, `react`, `reexplain`, `praise`, `recall`, `practice`, `close`.
`noor_state` من: `talking`, `listening`, `encouraging`, `gentle_correct`, `thinking`, `celebrating`, `idle`.
الـposes: `talk_front`, `listen_tilt`, `think`, `encourage`, `gentle_correct`, `celebrate`, `wave_close`, `hook_tray`.

## طرق الشرح — البلَيت والبدايل

عشر طرق ليها بلَيت وبتترسم فعلاً. خمس طرق أسماؤها في الريجستري بس ملهاش بلَيت، وأي مشهد
لوحة يستخدمها يفشل R01 (template X has no painted plate): `ten_frame`, `abacus`,
`hundred_chart`, `balance_scale`, `ruler`.

| display_method | البلَيت بالظبط | بدايل |
|---|---|---|
| `sequence` | `board/sequence_plate.png` | `comparison`, `text_card` |
| `comparison` | `board/comparison_plate.png` | `sequence` |
| `text_card` | `board/text_card_plate.png` | `sequence` (وللخريطة الذهنية) |
| `number_line` | `board/line_plate2.png` | `rounding_hill` |
| `rounding_hill` | `board/hill_plate.png` | `number_line` |
| `base_ten_blocks` | `board/base_ten_blocks_plate.png` | `place_value` |
| `place_value` | `board/pv_plate.png` | `base_ten_blocks` |
| `coins_notes` | `board/coins_plate.png` | `bar_model`, `place_value` |
| `bar_model` | `board/bar_model_plate.png` | `comparison`, `text_card` |
| `map` | `board/map_plate.png` | `sequence`, `text_card` |
| `noor_only` | مفيش لوحة (كاميرا على نور) | — |
| `ten_frame` | مفيش بلَيت | `base_ten_blocks` |
| `abacus` | مفيش بلَيت | `place_value` |
| `hundred_chart` | مفيش بلَيت | `number_line` |
| `balance_scale` | مفيش بلَيت | `comparison` |
| `ruler` | مفيش بلَيت | `number_line` |

قاعدة: البلَيت لازم يطابق الطريقة بالظبط زي الجدول. أي اسم تاني = R01 FAIL، مش تحذير.

## خطوات اللوحة — الـ17 op

الخطوة مطلوب فيها `t_ms` و`op`. المسموح في السكيما زيادة `text_key` و`method` بس،
والتطبيق (`src/lessons/manifest.ts` → `BoardStep`) بيقرا كمان:
`element`, `count`, `text`, `from_key`, `to_key`, `to`, `id`, `stagger_ms`.

أي `op` برّه السبعتاشر = R14 FAIL.

| op | يرسم إيه | حقوله | إمتى تستخدمه | استخدامه في الكوربس |
|---|---|---|---|---|
| `draw` | بيرسم عنصر جديد على اللوحة: مسار، شريط، تعبئة | `element`, `from_key`/`to_key`, `count`, `text_key` | البناء الأساسي للشرح، أول حاجة بتحصل في المشهد | ٨٣ خطوة، ٩ templates |
| `item` | بيظهر عنصر مستقل بلافته | `text_key` | عنصر ثابت زي بطاقة أو صندوق، من غير حركة | ٦٣ |
| `mark` | بيعلّم على عنصر ظاهر أصلاً: تظليل، صح، لافتة | `text_key`, `element` | بعد ما العنصر يظهر، عشان تلفت النظر لليه | ٤٠ |
| `number` | بيكتب رقم جوّه عمود | `text_key` | في `place_value` بس | ٣ |
| `marker` | علامة على مسار أو تلة | `element`, `text_key` | `number_line` و`rounding_hill` | ٣ |
| `line` | خط بين نقطتين | `from_key`, `to_key`, `element` | `map` و`sequence`، لما تربط مكانين | ٣ |
| `arrow` | سهم اتجاه | `element` | `sequence`، لما الترتيب يهم | ٢ |
| `move` | بينقل العنصر يمين أو شمال | `element`, `to: left\|right` | `rounding_hill`، لما الكورة تنزل على الأقرب | ٢ |
| `caption_card` | كارت شرح على اللوحة | `text_key`, `method` | `sequence`، لما الكلام نفسه هو المطلوب | ١ |
| `title` | عنوان اللوحة | `text_key` | بداية مشهد فيه لوحة | ٠ |
| `blocks` | بلوكات متتابعة | `id`, `count`, `stagger_ms` | قيمة مكانية ببلوكات، وله بديل `base_ten_blocks` | ٠ |
| `rule` | سطر قاعدة | `text_key` | قاعدة ثابتة تحت العنوان | ٠ |
| `ghost` | نسخة شبح من عنصر | — | مقارنة قبل/بعد | ٠ |
| `chip` | شريحة صغيرة | `text_key` | خيارات على اللوحة | ٠ |
| `pulse` | نبضة تنبيه | `element` | تلفيت النظر لحاجة موجودة | ٠ |
| `erase` | بيمسح عنصر | `element` | تصحيح على اللوحة | ٠ |
| `hold` | بيثبّت العنصر | `element` | لما العنصر لازم يفضل مكانه | ٠ |

التمانينات اللي تحت الخط هي القيم اللي في الـenum بس، مفيش مثال شغال ليها في أي مانيفست.
لو محتاجها، استخدم بديلها الشغال (`base_ten_blocks` بدل `blocks`) أو اكتب الشرح بـ`draw` و`item` و`mark`.

**أربعة ops بس ليها سلوك خاص في الكود:** `title` بتحط العنوان، `move` بتنقل العنصر،
`rule` بتضيف سطر قاعدة، `blocks` بترسم بلوكات متتابعة. الباقي كله عنصر واحد generic:
بيظهر `element`، ويتكتب عليه label من `text_key`، ويتحدد عدّاده `count`.
اللي بيترسم فعلاً بيجي من `board.template` مش من اسم الـop، يعني `draw` على `number_line`
مش زي `draw` على `map`.


بدايل الـops، لما تحتاج نفس المعنى بطريقة تانية: `item` ← `draw`؛ `mark` ← `pulse` أو `caption_card`؛
`number` ← `item`؛ `marker` ← `move` أو `mark`؛ `line` ← `arrow`؛ `arrow` ← `line`؛ `move` ← `marker`؛
`caption_card` ← `mark` أو `rule`؛ `title` ← `draw` بـ`text_key`؛ `blocks` ← `base_ten_blocks`؛
`ghost` ← `draw`؛ `chip` ← `item`؛ `pulse` ← `mark`؛ `erase` ← مشهد جديد؛ `hold` ← `t_ms` بتاع الخطوة اللي بعدها.

أضمن طريق: خد خطوات اللوحة من مثال شغال بنفس الـtemplate (`references/EXAMPLE-manifest.json`)
وبدّل النصوص، متخترعش ops ولا حقول.

## YOUR TASK
Previous lesson prop id: {{PREVIOUS_PROP_ID}}
Source page text:
{{SOURCE_TEXT}}

Lesson id: {{LESSON_ID}}
Grade: {{GRADE}}

Output the manifest JSON now. Nothing else.
