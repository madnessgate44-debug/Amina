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
| `mechanism` | نوع الآلية البصرية | واحدة من: `sequence` / `anatomy` / `math` / `language` / `geography` / `recall` | §3 |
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

## D. الدرس 1-1 مطبّق (v2)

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

## E. شروط القبول (من §6 + قواعد أحمد)
1. السكريبت فيه جملة منقولة حرفياً من الكتاب.
2. المشهد بيرسم الكلمة بدل ما يحكي الفكرة.
3. المفهوم مش مفهوم والفيديو ساكت.
4. الهايلايت مش متزامن مع الصوت (±100ms)، أو النص محروق جوه الصورة.
5. أكتر من primary mover في المنطقة، أو overshoot على عنصر تعليمي.
6. لون/حركة خارج البلوك B، أو `transition: all`.
7. نور بتتكلم من غير ليب-سينك متزامن، أو الوش متشوّه.
8. الدرس ناقص محتوى إجباري من خريطة الدروس.

## F. الفجوة الحقيقية (من §7)
مفيش rig طبقات ولا viseme set لنور — اللي موجود قصاصات poses كاملة الشفافية. عشان كده أي "نور بتتكلم" دلوقتي إما talking avatar خارجي، أو sprite ثابت مع حركة محافظة. الـ lip-sync الحقيقي محتاج الـ rig، وده محتاج أرت طبقات معتمد.
