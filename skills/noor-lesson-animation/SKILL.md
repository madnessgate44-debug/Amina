---
name: noor-lesson-animation
description: >
  تحويل درس من منهج Miss Noor إلى مانيفست أنيميشن JSON (schema 3.2) جاهز
  للفاليديتور، ثم إلى فيديو. تُقرأ قبل أي درس جديد.
---

# noor-lesson-animation

الريبو: `madnessgate44-debug/Amina`

## المدخلات

| الحقل | مثال |
|---|---|
| `lesson_text` | نص الدرس من المنهج |
| `lesson_id` | `science-g5-t1-u9-l3-water-cycle` |
| `grade` | `5` |
| `previous_prop_id` | `lake` |

---

## المراحل

### ١. البرومت
اقرأ `references/GENERATOR_PROMPT.md`. املأ `{{SOURCE_TEXT}}` و`{{LESSON_ID}}` و`{{GRADE}}` و`{{PREVIOUS_PROP_ID}}`. ابعت لموديل كتابة (Muse أو Gemini).

### ٢. المانيفست
الرد JSON خالص، مفيش نص ولا fences. احفظه في:
```
docs/text-to-animation/corpus/{{LESSON_ID}}.manifest.json
```

### ٣. الفاليديشن — البوابة الأولى
```bash
python3 lessonkit/validate_lesson.py \
  docs/text-to-animation/corpus/{{LESSON_ID}}.manifest.json \
  --previous docs/text-to-animation/corpus/{{PREVIOUS_LESSON_ID}}.manifest.json
```
PASS تكمّل. FAIL تروح `references/ERROR_LOOP.md`. مفيش رندر قبل PASS.

### ٤. الصوت
كل سطر ليه ملف WAV، والمدة الحقيقية بتتقاس منه وتتحط في `duration_ms` بدل التقدير، و`audio_status` بيبقى `ready`. بعد كده فاليديشن تاني بـ`--audio-dir`، لأن R21 بيقارن المدة بالملف.

### ٥. الفيديو
الريندرر بيقرا المانيفست ويرسم المشاهد: 720×1280، 25 إطار/ث، h264، crf 25.
**تحذير صريح:** مفيش `lessonkit/render_video.py` ولا `render_audio.py` ولا `extract_frames.py` على main لحد النهاردة. الرندر بيمشي من مسار مهمة الرندر، مش بأمر واحد من الريبو. متكتبش في أي مستند إنهم موجودين قبل ما يتعملوا.

### ٦. التحقق بالأرقام — البوابة الثانية
```bash
ffprobe -v error -select_streams v:0 \
  -show_entries stream=width,height,r_frame_rate,nb_frames,duration \
  -of default=nw=1 output/final.mp4
ffmpeg -i output/final.mp4 -af volumedetect -f null - 2>&1 | grep mean_volume
ffmpeg -i output/final.mp4 -vf freezedetect=n=0.0005:d=0.1 -f null - 2>&1 | grep freeze
```
المطلوب: 720×1280، 25/1، الصوت مش ساكت، **صفر** أحداث تجميد.

### ٧. الفريمات — البوابة الثالثة
اسحب فريم من كل طريقة شرح من الملف النهائي، وشوفهم بعينك. الأرقام مش كفاية: أول نسخة عدّت كل الأرقام وكانت الخريطة الذهنية ناقصة فرع والتظليل مايل.

### ٨. التسليم
لأحمد: الفيديو، نتيجة الفاليديشن، أرقام ffprobe/volumedetect/freezedetect، والفريمات. مفيش تسليم من غير الأربعة.

---

## القواعد اللي الفاليديتور بيرفضها

| # | القاعدة |
|---|---|
| R01 | كل board ليه `template` و`plate` و`steps` — الـ`plate` إلزامي في 3.2 |
| R02 | مشهد ask فيه correct, wrong, retry, timeout, give-answer, accept_phrases بدون أرقام |
| R03 | كل هدف موجود، وكل فرع جوّا الجزء بتاعه |
| R04 | كل مشهد موصول |
| R05 | ask واحد، reexplain واحد، recall واحد، الكاميرتين، مش أكتر من مشهدين ورا بعض بنفس الكاميرا، reexplain على board |
| R06 | أول وآخر مشهد في الدرس وفي كل جزء: talking |
| R07 | السطر من ٨ لـ١٤ كلمة |
| R08 | مفيش أرقام في السطر، لا عربية ولا لاتينية |
| R09 | خطاب مؤنث: ممنوع شوف، افتكر، جرب، بص، ركز، قول، خد، حاول، اعمل، فكر، استنى، اسمع، اكتب، ارسم، لاحظ، تعال |
| R10 | نور ما بتشاورش: ممنوع أفعال الإشارة في السطر والكابشن والـstrings |
| R11 | الكابشن شرح مش السطر، أرقام عربية-هندية، وممنوع : + = / ؟ |
| R12 | مفيش سطرين متطابقين |
| R13 | مش نفس الدرس اللي قبله، والـprop مختلف (بيحتاج `--previous`) |
| R14 | display_method من الريجستري، و`board.template` = display_method |
| R15 | طريقتين مختلفتين على الأقل في الدرس |
| R16 | مثالين على الأقل، وكل مثال بأكتر من طريقة |
| R17 | reexplain بطريقة مختلفة عن اللي بيكررها |
| R18 | كل كلمة في coverage موجودة في المشاهد المذكورة |
| R19 | نص اللوحة من `strings` بس، وأرقام عربية-هندية |
| R20 | مشهد extension لازم يكون فيه note |
| R21 | duration_ms جوّا ٢٠٠ مللي من الصوت (بيحتاج `--audio-dir`) |

الـSKIP مش نجاح.

---

## البالِت (ثابت)

| العنصر | الكود |
|---|---|
| خلفية | `#0E1428` |
| بانلات | `#141C33` |
| جولد | `#D98E4F` |
| كارت كريمي | `#F7EFE0` والنص `#2E1F18` |
| علوم | `#4A6B9C` |
| فرنساوي | `#37A08F` |
| رياضيات | `#AC4630` |
| اجتماعيات | `#7A5C9E` |
| أخضر | `#5AC8A5` |
| خطأ | `#E06655` |

قاعدة: كل عنصر لازم يبان منفصل عن اللي جنبه.

---

## مسارات على main (متأكد منها)

```
lessonkit/validate_lesson.py       الفاليديتور
lessonkit/manifest.schema.json     السكيما
lessonkit/mk.py                    الباني المشترك
lessonkit/lesson*_*.py             باني كل درس
docs/text-to-animation/            المستندات
docs/text-to-animation/corpus/     الدروس التسعة + مانيفست كل درس
public/lessons/                    الدروس الشغالة في التطبيق
```

كل الكوربس مرة واحدة:
```bash
python3 lessonkit/validate_lesson.py docs/text-to-animation/corpus
```

> متشغّلش الفاليديتور على فولدر السكيل ده نفسه: الملفات المرجعية .md هتتحسب دروس وتفشل S00.
> الفاليديشن على ملف المانيفست بس. مثال شغال ومتأكد منه:
> `python3 lessonkit/validate_lesson.py skills/noor-lesson-animation/references/EXAMPLE-manifest.json`
> (٢١ PASS، واتنين SKIP لأنهم محتاجين `--previous` و`--audio-dir`).

---

## المرفقات

| الملف | الغرض |
|---|---|
| `references/GENERATOR_PROMPT.md` | البرومت + مقاطع حقيقية من مانيفست شغّال |
| `references/EXAMPLE-manifest.json` | المانيفست الكامل الحقيقي (٢٣ مشهد) — ده المرجع |
| `references/EXPLANATION_METHODS.md` | جدول الطرق |
| `references/ERROR_LOOP.md` | إصلاح الـFAIL |

---

## معيار القبول

- [ ] الفاليديتور PASS قبل الصوت وبعده
- [ ] 720×1280 و25 fps
- [ ] الصوت مش ساكت
- [ ] صفر تجميد
- [ ] أحمد شاف الفريمات

## ملاحظات
- ٣ محاولات فاليديشن وبعدها وقف وبلّغ.
- `previous.json` = آخر درس في نفس الصف والمادة.
- `schema_version` لازم `"3.2"`.
- لو الموديل مش متاح، استخدم التاني بنفس البرومت.
