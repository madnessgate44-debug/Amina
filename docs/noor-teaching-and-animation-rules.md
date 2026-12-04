> طرق عرض الشرح (البيئات والرندرات): `docs/design/EXPLANATION_PRESENTATION_MODES.md`.

> **اقرا الملف ده الأول.** أي شغل أنيميشن أو شرح لنور بيبدأ من هنا.
> أحمد طلب (3 ديسمبر 2026) إن الملف ده يبقى المرجع الوحيد، وإنه لو حصل تعارض بينه وبين أي ملف أو برومبت تاني، يبقى هو المتبع.

# Miss Noor — Teaching & Animation Rules (المرجع الوحيد)

Status: working reference requested by Ahmad · v2.0 · 3 December 2026
Requested by: Ahmad Ashraf (relayed 3 Dec 2026) · Applies to: كل درس، كل فيديو، كل شرح بصوت نور، كل سكريبت.


**الملفات اللي اتقرأت قبل كتابة القالب:**

| الملف | إيه اللي أخدته منه |
|---|---|
| `docs/animation/NOOR_ANIMATION_SYSTEM.md` | §2 حالات نور · §3 قواعد الأنيميشن التعليمي · §4 motion tokens وأزمنة · §5 الترجمة والوصولية · §6 شروط القبول · §7 الفجوات (مفيش rig) |
| `docs/design/EDUCATIONAL_MEDIA_SYSTEM.md` | قاعدة "ممنوع كلمات محروقة جوه الصورة"، والنص طبقة HTML منفصلة، والـ media contract (lessonId/conceptId/narration/legend) |
| `.agents/skills/miss-noor-design/SKILL.md` | الهدف: تطبيق دافي طفل عنده 10 سنين يحب يفتحه، مش داشبورد |
| `docs/curriculum/grade-5-science-fr-term1-verified-lesson-map.md` | عناوين الدروس الـ28 والمحتوى الإجباري لكل درس |
| `gemini-web-d3e9c6984e207c28.txt` (أرشيف) | تعريف نور وسلوكها: بتعلّم مش بترد، دورة 6 خطوات |
| NotebookLM (Gemini Notebook) بحساب أحمد، اتفتح فعلياً 3 ديسمبر | أشكال الإخراج الموجودة في الاستوديو: Mind Map · Video Overview · Slide Deck · Reports · Flashcards · Quiz · Infographic · Audio Overview |

**تلات قواعد حاكمة (من أحمد، 3 ديسمبر):**
1. **نور مش بتقرا.** السكريبت شرح مدرّس بكلامها، مش نص الكتاب.
2. **الأنيميشن مش رسم للكلمات.** كل لقطة مشهد بيشرح الفكرة بحركة.
3. **النص المكتوب طبقة مرجع منفصلة**، والهايلايت بيتزامن مع الصوت بالتايم كود.

---

## A. مخطط اللقطة (Shot Spec)

6–9 لقطات لكل درس، 25–35 ثانية.

| الحقل | معناه | القاعدة | مصدر القاعدة |
|---|---|---|---|
| `shot` | رقم اللقطة | بالترتيب | — |
| `tc_in/tc_out` | البداية والنهاية | ثواني | — |
| `dur` | المدة | 2.5–5.0 ث (الحد الأعلى من "scene 850ms + teaching emphasis 450–900ms") | NOOR_ANIMATION_SYSTEM §4 |
| `question` | السؤال التعليمي الواحد للقطة | سؤال واحد بس، مكتوب كسؤال | §3 "Every lesson scene must answer one learning question" |
| `mechanism` | نوع الآلية البصرية | قيمة من registry الميكانيزمات في §F — **مجموعة مفتوحة**: الستة الأساسية من §3 (`sequence` / `anatomy` / `math` / `language` / `geography` / `recall`) + أي قيمة مضافة في الـ registry | §3 + §F |
| `scene` | المشهد | جملة واحدة. ممنوع وصف للكلمة المكتوبة | §3 + قاعدة أحمد 2 |
| `action` | اللي بيتحرك | **primary mover واحد** لكل منطقة بصرية | §4 "One primary mover per visual region" |
| `camera` | الكاميرا | `static` / `push_in` / `pull_out` / `pan_x` / `tilt_y` — حركة واحدة | §3 "No generic zoom-only slideshow" |
| `script_fr` | كلام نور | شرح مدرّس 8–14 كلمة، ضمير المخاطب، مثال أو تشبيه. ممنوع نسخ من الكتاب | قاعدة أحمد 1 + تعريف نور (دورة 6 خطوات) |
| `text_ref_fr/ar` | النص المرجعي المكتوب | مقطع من الكتاب 5–8 كلمات، بيتعرض في الطبقة الثابتة | قاعدة أحمد 3 + EDUCATIONAL_MEDIA_SYSTEM (نص مش محروق في الصورة) |
| `hl` | الهايلايت | الكلمة/المقطع اللي بيتقال، بالكلمة، بتايم كود من الـ voice track | قاعدة أحمد 3 |
| `noor_state` | حالة نور | `idle` / `talking` / `listening` / `thinking` / `encouraging` / `celebrating` / `gentle_correct` | §2 |
| `transition` | الانتقال | `cut` / `fade_300` / `reveal_850` | §4 motion tokens |

**قاعدة نور في الدرس:** أول وآخر لقطة `talking`. باقي اللقطات `listening` (سكون منتبه + ميل بسيط للراس + رمشة، مش بونس) — §2.
**قاعدة الحركة:** أي عنصر تعليمي ممنوع overshoot — §4.
**قاعدة "يفهم من غير صوت":** المفهوم لازم يكون مفهوم والفيديو ساكت — §6 acceptance.

---

## B. الستايل: motion tokens وألوان

**Motion tokens (منقولة حرفياً من §4):**

| الرمز | القيمة | الاستخدام |
|---|---|---|
| micro | 140ms | تغيير لون، هايلايت، feedback صغير |
| standard | 300ms | دخول كابشن، بطاقة، حركة واجهة |
| scene | 850ms | دخول مشهد أو انتقال مشهد |
| easing standard | `cubic-bezier(0.4, 0, 0.2, 1)` | الحركات العادية |
| easing enter | `cubic-bezier(0, 0, 0.2, 1)` | الدخول |
| easing gentle | `cubic-bezier(0.45, 0, 0.55, 1)` | حركة نور والحاجات الحسّاسة |
| teaching emphasis | 450–900ms | لحظة التأكيد على عنصر |
| idle cycle | 3.5–5.0 ث، سعة صغيرة | تنفس/وقفة نور |
| gestures | 450–850ms | إيماءة واحدة محدودة |

**ممنوع:** `transition: all`، دوران كامل، ارتداد، حركة مستمرة، فلاش، أي حركة بتحجب ليبل — §4 و§5.

**الألوان:** هوية نور دافية برتقالي/أصفر شمسي (كما في §1 من ملف الأنيميشن). الباليت التفصيلي اللي بيستخدمه خط الإنتاج بتاعنا (`#FFF7EC` `#14263F` `#17679E` `#5ED0C0` `#FFC24B` `#FF7A59` `#F2E7D5` `#E0CFB4`) لسه محتاج مطابقة رسمية مع هوية البراند قبل أي رندر نهائي.

**الكانفس:** 1080×1920 عمودي، 25fps، H.264، الصوت track منفصل.
**الطبقة المكتوبة:** شريط ثابت `y 1560–1700`، عرض 920، خلفية بيضاء 92%، حدود 2px، نصف قطر 24. فرنسي `Nunito Bold 34`، عربي `Cairo Bold 28`. الهايلايت: الكلمة تتحول `#14263F` على خلفية `#FFC24B` 45%، بدقة ±100ms مع الصوت.

---

## C. البرومبت النهائي

### C1 — نور المتكلمة
```
Character: warm Egyptian female teacher, late 20s, dark wavy hair tied back, coral cardigan over cream blouse,
friendly face, small gold earrings. Clean flat 2D illustration, thin outlines. Vertical 9:16, 20-30s.
Delivery: she is TEACHING, not reading. Her own words, one concrete example, a question to the child at the end.
Calm and encouraging; small head nods, natural lip-sync to the spoken track, one gentle gesture per sentence,
no continuous bouncing, no overshoot.
States to respect: idle (breathing, occasional blink), talking (visemes synced to audio), listening (attentive
stillness), encouraging (warm smile, small open hand), gentle_correct (reassuring nod).
No text overlays, no captions, no background music.
Spoken script (her own words, French): "{{SCRIPT_FR}}"
```

### C2 — المشهد المتحرك
```
Create a 9:16 vertical teaching animation, 25fps, flat vector, no gradients, no shadows.
Each shot answers ONE learning question and shows the idea through movement. Never illustrate the words.
Mechanism per shot: sequence (stages transform in causal order, state preserved), anatomy (parts stay spatially
anchored, highlight only the active structure), math (quantities move/group/split visibly), language (units
animate), geography (accurate geometry), recall (pause the scene, hand focus to the learner, then reveal).
No zoom-only slideshow. One primary mover per visual region. No overshoot on instructional objects.
Timing: scene entrance 850ms, teaching emphasis 450-900ms, micro changes 140ms.
Easing: cubic-bezier(0.4,0,0.2,1) standard, cubic-bezier(0,0,0.2,1) enter, cubic-bezier(0.45,0,0.55,1) gentle.
Keep the bottom band (y 1560-1700) empty; the text panel is added in post. No words inside the scene.
Sequence: {{SHOT_LIST}}
```

### C3 — طبقة النص المتزامن (post)
```
Overlay a fixed panel at y 1560-1700, width 920, centered: white 92%, 2px border, 24px radius.
French in Nunito Bold 34px, Arabic in Cairo Bold 28px under it. Both are app text, never baked into the video.
Highlight word by word exactly as spoken, using start/end times from the voice track: highlighted word to
#14263F on a #FFC24B 45% background, ±100ms accuracy. The panel is a reference layer, not a subtitle.
Text: FR "{{TEXT_REF_FR}}" / AR "{{TEXT_REF_AR}}" · Highlight map: {{HIGHLIGHT_MAP}}
```

---

## D. خط الإنتاج: من نص الدرس للانتجريشن النهائي

```
نص الدرس (كتاب الوزارة)
        ↓  استخراج المفاهيم والمتطلبات
knowledge base نور  (مفاهيم · متطلبات إجبارية · أخطاء شائعة · تشبيهات مسموحة · أسئلة)
        ↓  كتابة شرح مدرّس
سكريبت الشرح  (كلام نور بكلامها، كل سطر مربوط بـ kb_ref)
        ↓
ستوري بورد  (لقطات + مشاهد + آلية بصرية + تايم)
        ↓
أنيميشن  +  طبقة النص المتزامنة  (هايلايت بالكلمة)
        ↓
الانتجريشن النهائي
```

### D1. نص الكتاب على الشاشة + الهايلايت
- نص الدرس ظاهر في الطبقة الثابتة (شريط سفلي، y 1560–1700) وهو المرجع المكتوب الوحيد.
- الهايلايت بيتحرك مع تقدم الشرح، **بالكلمة**، ومصدر التايم هو الـ voice track مش التقدير.
- الهايلايت هو **الرابط الوحيد** بين اللي نور بتقوله واللي مكتوب. مش تكرار للنص، ومش كابشن.
- لو جزء من النص ما اتقالش، ما بيتهايلاتش. ولو جملة نور مالهاش مقطع مقابل، يبقى السكريبت خرج عن الدرس.

### D2. الأنيميشن مش تفسير حرفي — وإزاي نتأكد
قاعدة الفرق (Difference Test): **اكتب وصف المشهد من غير ما تستخدم ولا كلمة من نص الكتاب.** لو مش قادر تكتبه، المشهد ترجمة حرفية ومرفوض.
وكل مشهد لازم يحتوي عنصر مش موجود في الكتاب، واحد على الأقل من:
- تشبيه من حياة الطفل (حبل، باب، دراجة)،
- مقارنة بين حالتين،
- تجربة أو ملاحظة يعملها الطفل،
- سؤال بيتوقف عنده المشهد.
ممنوع: رسم الكلمة، رسم أيقونة الكلمة، أو تحويل الجملة لصورة حرفية.

### D3. نور بتشرح من الـknowledge base مش من الكتاب
- الـ KB هي مصدر الشرح: المفهوم، المتطلب الإجباري من خريطة الدروس، الأخطاء الشائعة عند الأطفال، التشبيهات المسموحة، والأسئلة.
- نص الكتاب مرجع للتحقق من التغطية، **مش مصدر للسكريبت**. ممنوع أي جملة منقولة حرفياً.
- كل سطر في السكريبت لازم يكون له سطر KB مصدر. سطر من غير مصدر = سطر بيتشال.

### D4. عقد الربط (Integration Contract) — الحقول الإلزامية لكل لقطة
| الحقل | معناه |
|---|---|
| `concept_id` | المفهوم الواحد اللي اللقطة بتخدمه |
| `kb_ref` | سطر الـ knowledge base اللي الشرح جاي منه |
| `script_line` | جملة نور المنطوقة |
| `text_span` | المقطع من نص الكتاب (أول كلمة → آخر كلمة) |
| `hl_words` | الكلمات اللي بتتهايلات في اللقطة |
| `t_start / t_end` | من الـ voice track |
| `scene_id` | المشهد والآلية البصرية |

**تحقق آلي قبل أي رندر:**
1. كل `text_span` في نص الدرس لازم يغطيه هايلايت مرة واحدة على الأقل — تغطية 100% للمحتوى الإجباري.
2. كل `script_line` لازم يكون له `kb_ref` و`text_span`.
3. أي كلمة في `hl_words` مش موجودة في `text_span` = خطأ.
4. أي مشهد بيفشل في Difference Test = مرفوض.

## E. الدرس 1-1 مطبّق (v2)

**المصدر:** كتاب الوزارة ص 6–7 — ثني وبسط الذراع، العضلة بتقصر وترتاح بالتبادل، العضلة بتشد العضم، الكوع مفصل.

| shot | tc | dur | question | mechanism | scene / action | camera | script_fr (كلام نور) | text_ref | hl | noor |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0–4.0 | 4.0 | إيه اللي بيحصل في دراعك لما تثنيه؟ | recall | نور بتسأل — إيماءة واحدة | static | Tu as déjà senti ton bras devenir dur quand tu le plies ? | Le mouvement de ton bras | mouvement | talking |
| 2 | 4–8.0 | 4.0 | مين بيتحرك الأول؟ | sequence | الذراع بتتني من الكوع | push_in | Regarde : quand je plie le bras, deux choses arrivent en même temps. | Le bras se plie | plie | listening |
| 3 | 8–12.5 | 4.5 | العضلة الأمامية بتعمل إيه؟ | anatomy | العضلة الأمامية بتقصر وبتتخن، والباقي ثابت في مكانه | static | Celle devant devient courte et dure : c'est elle qui travaille. | Le muscle se contracte | contracte | listening |
| 4 | 12.5–17 | 4.5 | والتانية بتعمل إيه؟ | anatomy | العضلة الخلفية بتطول وبتسترخي | static | Et celle derrière fait le contraire : elle s'allonge et se repose. | L'autre muscle se relâche | relâche | listening |
| 5 | 17–21.5 | 4.5 | العضلة بتزق العضم ولا بتشدّه؟ | sequence | سهم مرجاني بيشد العضم (مش بيزقه) | pan_x | Les muscles ne poussent pas : ils tirent l'os, comme une corde. | Le muscle tire l'os | tire | listening |
| 6 | 21.5–26 | 4.5 | اسم المكان اللي بيتحرك إيه؟ | anatomy | المفصل بيلف والعضلتين بيتبادلوا الدور | push_in | Et à chaque fois, les deux échangent leur rôle. Ça s'appelle une articulation. | Le coude est une articulation | articulation | listening |
| 7 | 26–30 | 4.0 | وأنت، أنهي عضلة بتشتغل؟ | recall | نور بتسأل وتستنى الإجابة | static | À ton avis, lequel des deux travaille quand tu tends le bras ? | Et toi, quel muscle travaille ? | muscle | talking |

---

## F. مكتبة أشكال الشرح (Visual Explanation Forms)

**القاعدة:** كل درس يستخدم **2–4 أشكال مختلفة** على السبورة، مش شكل واحد طول الدرس. الشكل بيتختار حسب نوع المحتوى، مش حسب الذوق.

الأشكال دي متأكد منها فعلياً من حساب أحمد على NotebookLM (Gemini Notebook) — استوديو المذكرات فيه: Audio Overview · Slide Deck · Video Overview · Mind Map · Reports · Flashcards · Quiz · Infographic. والآليات البصرية من `NOOR_ANIMATION_SYSTEM.md` §3 (sequence / anatomy / math / language / geography / recall).

| الشكل | `mechanism` | إمتى نستخدمه | القاعدة | الحركة | المصدر |
|---|---|---|---|---|---|
| **Mind map** | `overview` | نظرة عامة، تلخيص آخر الدرس، ربط مفهوم بأجزائه | عقدة مركزية + 3–6 فروع، كل فرع كلمة واحدة. ممنوع فروع متقاطعة | الفروع بتطلع من المركز واحدة واحدة، 850ms لكل فرع، المركز ثابت | NotebookLM Mind Map |
| **Timeline** | `sequence` | تسلسل زمني، دورة موسمية، تاريخ | محور أفقي ثابت، 3–5 نقاط، النقطة الحالية بس هي الملوّنة | علامة بتتحرك على المحور، اللي فات يفضل ثابت وبيبهت | sequence (§3) |
| **Comparison / split** | `sequence` | حالتين (قبض/ارتخاء، حار/بارد، قبل/بعد) | نصين جنب بعض، نفس الحجم، فاصل واحد في النص | النصين بيتحركوا مع بعض، حركة أساسية واحدة لكل نص | sequence (§3) |
| **Flow / process chain** | `sequence` | خطوات سبب→نتيجة | 3–5 صناديق، سهم واحد بين كل اتنين | كل خطوة بتتحول والتانية بتفضل زي ما هي (state preserved) | sequence (§3) |
| **Cycle** | `sequence` | دورة ماء، فصول، دورة حياة | حلقة مقفولة، 4–6 عقد، اتجاه واحد | عنصر بيلف على الحلقة بسرعة ثابتة وبطيئة، بدون تسريع | sequence (§3) |
| **Cutaway / diagram** | `anatomy` | تشريح، طبقات، تركيب عضم | الأجزاء ثابتة في مكانها، اللي بيتكلم عنه بس بيتهايلات | هايلايت بس، مفيش تحريك للأجزاء | anatomy (§3) |
| **Classification tree** | `classification` | تصنيف، مجموعات | أب واحد + فروع، ممنوع أعمق من مستويين | فرع واحد بينزل في المرة | §3 (مركّب من anatomy + sequence) |
| **Number line / bars** | `math` | كميات، كسور، مقارنة أرقام | الأرقام مربوطة بالرسم، والليبلز بتتحرك معاها | الكمية بتكبر/بتنقسم بشكل مرئي | math (§3) |
| **Map** | `geography` | جغرافيا، مسارات، مناخ | شكل جغرافي دقيق، مسار واحد | المسار بيترسم (draw-on)، مفيش زوم عام | geography (§3) |
| **Question card** | `recall` | سؤال في النص أو آخر الدرس | سؤال واحد، 3 اختيارات كحد أقصى | المشهد بيتوقف، التركيز بيتنقل للطفل، وبعدها الإجابة بتتكشف | recall (§3) |
| **Infographic frame** | `infographic` | مقدمة أو تقفيلة | 3–5 عناصر، عنوان واحد، مساحة بيضا كفاية | عنصر واحد بيتحرك بس، الباقي ثابت | NotebookLM Infographic |
| **Slide frame** | `slide` | انتقال بين فكرتين | عنوان قصير + عنصر واحد | fade/rise 300ms، مفيش حركة تانية | NotebookLM Slide Deck |

**قواعد حاكمة على كل الأشكال:**
- الشكل الواحد بيخدم **مفهوم واحد**. لو محتاج شكلين، يبقى لقطتين.
- ممنوع شكل بلا حركة: كل شكل لازم يكون فيه حركة واحدة على الأقل بتوضح العلاقة (ترتيب، سببية، مقارنة، أو مسار).
- ممنوع نعيد نفس الشكل مرتين ورا بعض بنفس التخطيط — التغيير في الشكل نفسه جزء من الشرح.
- الشكل لازم يتقري من غير صوت (شرط §6)، والليبلز في الطبقة النصية مش محروقة في الرسم.

### F1. registry الميكانيزمات (مجموعة مفتوحة)

`mechanism` في §A مش قائمة مقفولة. الستة الأساسية جاية من §3، وأي شكل جديد بيضيف قيمة هنا. القاعدة: **ممنوع أي قيمة مش موجودة في الجدول ده**، وكل قيمة لازم يكون لها شكل واحد على الأقل في الجدول فوق.

| `mechanism` | بيخدم إيه | الأشكال اللي بتستخدمه | مصدره |
|---|---|---|---|
| `sequence` | ترتيب، تسلسل، دورة، خطوات | Timeline · Comparison/split · Flow/process chain · Cycle | §3 |
| `anatomy` | أجزاء وطبقات وتركيب | Cutaway/diagram | §3 |
| `math` | كميات وأرقام وكسور | Number line / bars | §3 |
| `language` | كلمة، معنى، فرق بين كلمتين | Comparison / split (لما المقارنة تكون بين كلمتين أو معنيين) | §3 |
| `geography` | مكان، مسار، مناخ | Map | §3 |
| `recall` | سؤال وتذكّر وتقفيلة | Question card | §3 |
| `overview` | نظرة عامة وتلخيص وربط مفهوم بأجزائه | Mind map | مضاف 3 ديسمبر (من NotebookLM) |
| `classification` | تصنيف ومجموعات | Classification tree | مضاف 3 ديسمبر |
| `infographic` | مقدمة/تقفيلة برسم معلوماتي | Infographic frame | مضاف 3 ديسمبر (من NotebookLM) |
| `slide` | انتقال بين فكرتين | Slide frame | مضاف 3 ديسمبر (من NotebookLM) |

**الشكل ممكن يخدم أكتر من ميكانيزم:** عمود `mechanism` في جدول فوق بيسجّل الميكانيزم الأساسي للشكل، وأي استخدام تاني بيتسجل هنا في عمود "الأشكال اللي بتستخدمه".

**إزاي تضيف ميكانيزم جديد:** سطر جديد في الجدول ده + شكل جديد في جدول §F فوق، في نفس الـ commit. القيمة من غير شكل = قيمة ميتة، والشكل من غير قيمة = مخالف لعقد §A.

## G. شروط القبول (من §6 + قواعد أحمد)
1. السكريبت فيه جملة منقولة حرفياً من الكتاب.
2. المشهد بيرسم الكلمة بدل ما يحكي الفكرة.
3. المفهوم مش مفهوم والفيديو ساكت.
4. الهايلايت مش متزامن مع الصوت (±100ms)، أو النص محروق جوه الصورة.
5. أكتر من primary mover في المنطقة، أو overshoot على عنصر تعليمي.
6. لون/حركة خارج البلوك B، أو `transition: all`.
7. نور بتتكلم من غير ليب-سينك متزامن، أو الوش متشوّه.
8. الدرس ناقص محتوى إجباري من خريطة الدروس.

## H. الفجوة الحقيقية (من §7)
مفيش rig طبقات ولا viseme set لنور — اللي موجود قصاصات poses كاملة الشفافية. عشان كده أي "نور بتتكلم" دلوقتي إما talking avatar خارجي، أو sprite ثابت مع حركة محافظة. الـ lip-sync الحقيقي محتاج الـ rig، وده محتاج أرت طبقات معتمد.
