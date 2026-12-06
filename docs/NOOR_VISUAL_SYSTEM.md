# MADEMOISELLE NOOR — Visual Teaching System
## Spec for Gemini | Version 1.0

---

## ما احنا بنبني

Miss Noor تطبيق مدرسي ذكاء اصطناعي للأطفال في مصر (مدارس المسار الفرنساوي، سن ٨–١٢).

**الـcore feature اللي بنبنيه دلوقتي:**
طالب بياخد نص من كتاب المنهج → التطبيق يفهمه → يختار طريقة شرح مناسبة → يطلع فيديو على السبورة مع Miss Noor بتشرح.

**الـpipeline:**
```
نص من كتاب (PDF أو نص خام)
        ↓
Gemini يحلل النص ويصنّفه
        ↓
يختار visual pattern من المكتبة دي
        ↓
يملا template البيانات (مش الشكل — الشكل ثابت)
        ↓
Miss Noor تشغّل الفيديو على السبورة
```

**القاعدة الأساسية:**
الشكل والألوان والحركة = ثابتين في كل template.
Gemini بيملا البيانات بس (النص، الأمثلة، الناريشن).

---

## Palette ثابتة — Miss Noor Brand

```
primary:  #615bff  (بنفسجي Miss Noor)
accent:   #ff6b6b  (أحمر دافي)
warm:     #ffd93d  (أصفر)
cool:     #6bcb77  (أخضر)
neutral:  #f8f9fa  (رمادي فاتح)
bg:       #ffffff  (أبيض)
```

الخطوط: Cairo (عربي) | Poppins (أرقام ورموز)
الأرقام: عربية هندية دايماً ١ ٢ ٣ — مش لاتينية.

---

## Layer 1 — أنواع الفهم (Gemini بيحددها)

Gemini يقرأ النص ويختار نوع واحد:

| code | النوع | السؤال اللي الدرس بيجاوبه |
|------|-------|--------------------------|
| `DEF` | تعريف | "إيه هو ده؟" |
| `PROC` | عملية / خطوات | "بيحصل إزاي؟" |
| `COMP` | مقارنة | "إيه الفرق؟" |
| `CAUSE` | سبب ونتيجة | "ليه؟ وفإيه؟" |
| `CLASS` | تصنيف | "أنواعه إيه؟" |
| `SEQ` | تسلسل زمني | "حصل إمتى وبالترتيب؟" |
| `RULE` | قاعدة + تطبيق | "الأساس إيه وإزاي نطبقه؟" |
| `PROB` | مسألة وحل | "السؤال إيه والحل إزاي؟" |

---

## Layer 2 — Visual Patterns (المكتبة الكاملة)

### 1. `WORD_REVEAL` ← يُستخدم مع `DEF`

**الوصف:** الكلمة تظهر كبيرة، تحتها رمز أو صورة، تحتها التعريف يتكتب.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│      ══[ الكلمة ]══             │  hero, center, accent
│                                 │
│         [ رمز / أيقونة ]        │  80px, center
│                                 │
│   [ التعريف يتكتب كلمة كلمة ]  │  medium, center, neutral bg
│                                 │
│   [ مثال من الحياة ]           │  small, warm color
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │  neutral bg, primary text
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. الكلمة الرئيسية → `scale_up` من 0 إلى 100% في 600ms
3. الرمز → `fade_in` 400ms
4. التعريف → `typewriter` كلمة كلمة، 80ms per word
5. المثال → `slide_up` 500ms
6. Caption card → `slide_up` 600ms

**Gemini بيملا:**
```json
{
  "pattern": "WORD_REVEAL",
  "word": "التمثيل الضوئي",
  "symbol": "🌿",
  "definition": "عملية تصنع فيها النباتات غذاءها من الضوء والماء وثاني أكسيد الكربون",
  "example": "زي الشجرة اللي في حديقة بيتك",
  "caption": "النباتات بتصنع أكلها بنفسها عن طريق الضوء"
}
```

---

### 2. `STEP_BUILD` ← يُستخدم مع `PROC`

**الوصف:** خطوات مرقّمة تتبني واحدة ورا التانية. كل خطوة تضيء لما بتتكلم عنها، الباقي بيخفت.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│  ① [ الخطوة الأولى ]  ✓        │  medium, right-aligned
│  ━━━━━━━━━━━━━━━━━━━━━━━        │  connector line, cool
│  ② [ الخطوة التانية ]           │  medium, dimmed حتى دورها
│  ━━━━━━━━━━━━━━━━━━━━━━━        │
│  ③ [ الخطوة التالتة ]           │  medium, dimmed
│  ━━━━━━━━━━━━━━━━━━━━━━━        │
│  ④ [ الخطوة الرابعة ]           │  medium, dimmed
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. كل خطوة → `slide_right` 500ms + رقمها يظهر بـ`scale_up`
3. لما خطوة تظهر: الخطوات السابقة تتحول cool color + ✓
4. Connector line بين الخطوات → `draw` 300ms
5. Caption card → `slide_up` 600ms

**Gemini بيملا (٣ إلى ٦ خطوات):**
```json
{
  "pattern": "STEP_BUILD",
  "steps": [
    "تحضير التربة وريّها",
    "زرع البذرة على عمق ٢ سم",
    "الري بانتظام كل يومين",
    "انتظار الإنبات بعد ٧ أيام"
  ],
  "caption": "النبات بيحتاج ٤ خطوات من البذرة للإنبات"
}
```

---

### 3. `SPLIT_BOARD` ← يُستخدم مع `COMP`

**الوصف:** السبورة بتتقسم لنصين. كل جانب بيتبني لوحده. الفروق بتتلوّن بالأحمر، أوجه التشابه بالأخضر.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│  [ الأول ]     │    [ التاني ]  │  medium, accent | cool
│  ━━━━━━━━━━    │    ━━━━━━━━━━  │
│  • خاصية ١     │    • خاصية ١   │  small, right-aligned
│  • خاصية ٢     │    • خاصية ٢   │  items appear one by one
│  • خاصية ٣     │    • خاصية ٣   │
│                │                │
│  [ أوجه التشابه — وسط السبورة ] │  warm color, center
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. خط الفصل الوسطاني → `draw_vertical` 400ms
3. العنوانين → `slide_in` من كل جانب، 500ms
4. خصائص الأول → تظهر واحدة واحدة `fade_in` 300ms each
5. خصائص التاني → بالتزامن مع الأول
6. أوجه التشابه → `slide_up` من تحت 600ms، warm bg
7. Caption card → `slide_up` 600ms

**Gemini بيملا:**
```json
{
  "pattern": "SPLIT_BOARD",
  "left": {
    "label": "النباتات",
    "traits": ["بتصنع غذاءها", "مش بتتحرك", "بتحتاج ضوء"]
  },
  "right": {
    "label": "الحيوانات",
    "traits": ["بتاكل غيرها", "بتتحرك", "مش محتاجة ضوء"]
  },
  "shared": ["كائنات حية", "بتتنفس", "بتنمو"],
  "caption": "النباتات والحيوانات متشابهين في الحياة، مختلفين في التغذية"
}
```

---

### 4. `ARROW_FLOW` ← يُستخدم مع `CAUSE`

**الوصف:** سبب على اليمين، سهم بيتحرك، نتيجة على الشمال. لو في أسباب متعددة بتتجمع في نتيجة واحدة.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│  [ السبب ١ ]  ──┐               │  medium, accent
│  [ السبب ٢ ]  ──┼──►  [ النتيجة ]│  large, warm
│  [ السبب ٣ ]  ──┘               │  medium, accent
│                                 │
│  [ التأثير / الأثر ]            │  small, cool, below النتيجة
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. الأسباب → تظهر واحد واحد `slide_right` 500ms
3. السهم من كل سبب → `draw` animated stroke 600ms
4. النتيجة → `pulse` ثم `scale_up` 700ms، warm color
5. التأثير/الأثر → `fade_in` 400ms، cool color
6. Caption card → `slide_up` 600ms

**Gemini بيملا:**
```json
{
  "pattern": "ARROW_FLOW",
  "causes": [
    "قطع الأشجار",
    "حرق الوقود",
    "المصانع"
  ],
  "effect": "تلوث الهواء",
  "consequence": "أمراض تنفسية وتغيّر مناخي",
  "caption": "التلوث له أسباب كتير وكلها بتأدي لنفس الكارثة"
}
```

---

### 5. `BRANCH_TREE` ← يُستخدم مع `CLASS`

**الوصف:** شجرة بتتفرع من المفهوم الرئيسي للأنواع. كل فرع بيظهر بالترتيب.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│              │                  │
│       [ ROOT NODE ]             │  large, center, accent
│      ╱       │       ╲          │
│  [ فرع ١] [فرع ٢] [فرع ٣]     │  medium, cool
│     │         │        │        │
│ [تفصيل] [تفصيل] [تفصيل]       │  small, warm
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. Root node → `slide_up` 600ms، accent
3. Connector lines → `draw` SVG stroke 400ms per line
4. الفروع → `slide_down` واحد واحد مع delay 200ms بينهم
5. التفاصيل → `fade_in` تحت كل فرع 400ms
6. Caption card → `slide_up` 600ms

**Gemini بيملا (٢ إلى ٤ فروع، كل فرع تفصيل واحد):**
```json
{
  "pattern": "BRANCH_TREE",
  "root": "الكائنات الحية",
  "branches": [
    { "label": "النباتات", "detail": "بتصنع غذاءها من الضوء" },
    { "label": "الحيوانات", "detail": "بتاكل كائنات تانية" },
    { "label": "الفطريات", "detail": "بتحلل المواد الميتة" }
  ],
  "caption": "الكائنات الحية ٣ أنواع رئيسية حسب طريقة التغذية"
}
```

---

### 6. `TIMELINE` ← يُستخدم مع `SEQ`

**الوصف:** خط زمني أفقي. الأحداث بتظهر بالترتيب من اليمين لليسار (عربي RTL).

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│  ●━━━━━━●━━━━━━●━━━━━━●        │  timeline line, primary
│  │       │       │       │      │
│ [حدث١] [حدث٢] [حدث٣] [حدث٤]  │  medium, alternating up/down
│ [تاريخ] [تاريخ] [تاريخ] [تاريخ]│  small, cool
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. الخط الأفقي → `draw_horizontal` من اليمين لليسار 800ms
3. كل نقطة على الخط → `pulse` 300ms
4. كل حدث → `slide_up` أو `slide_down` بالتناوب 500ms
5. التواريخ → `fade_in` تحت كل حدث 300ms
6. Caption card → `slide_up` 600ms

**Gemini بيملا (٣ إلى ٦ أحداث):**
```json
{
  "pattern": "TIMELINE",
  "events": [
    { "label": "بناء الأهرامات", "date": "٢٥٠٠ ق.م" },
    { "label": "توحيد مصر العليا والسفلى", "date": "٣١٠٠ ق.م" },
    { "label": "الفتح الإسلامي", "date": "٦٤١ م" },
    { "label": "الحملة الفرنسية", "date": "١٧٩٨ م" }
  ],
  "caption": "مصر عندها تاريخ ضارب في القِدَم بيمتد لآلاف السنين"
}
```

---

### 7. `RULE_EXAMPLE` ← يُستخدم مع `RULE`

**الوصف:** القاعدة في إطار فوق. أمثلة بتبني تحتها. آخر مثال تطبيق تفاعلي.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│ ┌─────────────────────────────┐ │
│ │      [ القاعدة ]            │ │  medium, primary bg, white text
│ └─────────────────────────────┘ │  framed box
│                                 │
│  مثال ①: [ نص ]  ✓             │  small, cool
│  مثال ②: [ نص ]  ✓             │  small, cool
│  مثال ③: [ نص ]  ✓             │  small, cool
│                                 │
│ ┌─────────────────────────────┐ │
│ │  طبّق: [ سؤال تطبيقي ]     │ │  warm bg، تطبيق
│ └─────────────────────────────┘ │
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. إطار القاعدة → `slide_down` 600ms، primary bg
3. القاعدة → `typewriter` 80ms per word
4. الأمثلة → تظهر واحد واحد `slide_right` 400ms + ✓ بعد كل واحد
5. إطار التطبيق → `pulse` ثم `fade_in` 600ms، warm bg
6. Caption card → `slide_up` 600ms

**Gemini بيملا:**
```json
{
  "pattern": "RULE_EXAMPLE",
  "rule": "الفعل المضارع بيبدأ بحرف من أحرف المضارعة: أ ن ي ت",
  "examples": [
    "أنا أَكتب الدرس",
    "نحن نَلعب في الفسحة",
    "هو يَذهب إلى المدرسة"
  ],
  "apply": "أكمّل: هي ___ الكتاب",
  "caption": "كل فعل مضارع لازم يبدأ بـ أ أو ن أو ي أو ت"
}
```

---

### 8. `SOLVE_STEPS` ← يُستخدم مع `PROB`

**الوصف:** السؤال يظهر كامل فوق. بعدين يتفكك. الحل يتبني خطوة خطوة مع تظليل لكل خطوة.

**Layout:**
```
┌─────────────────────────────────┐
│         [ TITLE ]               │  hero, center, primary
│                                 │
│ ┌─────────────────────────────┐ │
│ │  [ السؤال كامل ]            │ │  medium, accent bg
│ └─────────────────────────────┘ │
│                                 │
│  المعطيات:                      │  small, cool
│  • معطى ١                       │
│  • معطى ٢                       │
│                                 │
│  الحل:                          │  medium, primary
│  خطوة ① ══════════════         │  highlighted أثناء الشرح
│  خطوة ② ══════════════         │  dimmed حتى دورها
│  خطوة ③ ══════════════         │  dimmed
│                                 │
│  [ الإجابة النهائية ]           │  large, warm, framed
│                                 │
│ ══════════════════════════════  │
│ [ CAPTION CARD ]                │
└─────────────────────────────────┘
```

**Animation sequence:**
1. Title → `fade_in` 800ms
2. إطار السؤال → `slide_down` 600ms، accent bg
3. المعطيات → تظهر واحدة واحدة `fade_in` 300ms
4. كل خطوة حل → `highlight` + تظهر 500ms، الباقي يخفت
5. الإجابة النهائية → `scale_up` + `pulse` 700ms، warm bg
6. Caption card → `slide_up` 600ms

**Gemini بيملا:**
```json
{
  "pattern": "SOLVE_STEPS",
  "question": "عندي ٢٤ تفاحة، قسّمتها بالتساوي على ٦ أطفال. كل طفل أخد قد إيه؟",
  "givens": [
    "عدد التفاح = ٢٤",
    "عدد الأطفال = ٦"
  ],
  "steps": [
    "نحدد العملية: قسمة",
    "٢٤ ÷ ٦ = ؟",
    "الناتج = ٤"
  ],
  "answer": "كل طفل أخد ٤ تفاحات",
  "caption": "القسمة بتوزع الكمية بالتساوي على العدد المطلوب"
}
```

---

## قواعد Gemini الثابتة

### تحليل النص
1. اقرأ النص كامل قبل ما تختار أي حاجة
2. لو النص مختلط الأنواع، اختار النوع الغالب
3. استخلص المفاهيم الأساسية بس — مش كل التفاصيل

### الناريشن (Miss Noor بتتكلم)
1. **مصري بسيط دايماً** — مش فصحى مش إنجليزي
2. **جملة واحدة لكل board step** — max ١٥ كلمة
3. **بتشرح مش بتقرأ** — السبورة بتقول "النباتات"، هي بتقول "النباتات دي بتعمل أكلها من الشمس!"
4. **تبدأ بـ intro** (٢٠ كلمة max) وتخلص بـ **summary** (١٥ كلمة max)
5. ممنوع: "وبناءً على ذلك" / "نلاحظ أن" / أي لغة كتاب مدرسي

### النص على السبورة
1. **فصيح مختصر** — max ٥ كلمات لكل عنصر
2. **أرقام عربية هندية** دايماً: ١ ٢ ٣ وليس 1 2 3
3. **مش جمل** — كلمات ومصطلحات بس

### الـJSON output
1. Output JSON فقط — مفيش markdown مفيش شرح برّاه
2. اختار الـpattern الصح ثم املا fields البتاعته بس
3. مش مسموح تخترع fields جديدة
4. مش مسموح تغير الـanimation sequence — ده ثابت في الكود

---

## الـprompt الكامل لـGemini

```
You are the lesson animation engine for Mademoiselle Noor.

Read the lesson text below. Then:

1. Identify: subject, grade, main concept, understanding type (DEF/PROC/COMP/CAUSE/CLASS/SEQ/RULE/PROB)
2. Select the matching visual pattern from the system spec
3. Fill ONLY the data fields for that pattern
4. Write Miss Noor's narration in simple Egyptian Arabic

Output a single JSON object using this structure:

{
  "lesson_id": "<slug>",
  "subject": "",
  "grade": "",
  "main_concept": "",
  "understanding_type": "",
  "visual_pattern": "",
  "narration": {
    "intro": "",
    "steps": [],
    "summary": ""
  },
  "data": { <pattern fields only — see spec> }
}

Rules:
- All narration in Egyptian Arabic, max 15 words per step
- All board text in formal Arabic, max 5 words per element  
- Numbers always Arabic-Indic: ١ ٢ ٣
- JSON only — no markdown, no explanation outside the JSON
- Do not invent new fields or change animation sequences

LESSON TEXT:
"""
{{LESSON_TEXT}}
"""
```

---

## شغل Gemini (UI) — المطلوب منه

بناءً على الـspec دي، Gemini (UI/design) المطلوب منه:

1. **يرسم كل pattern** كـSVG أو React component بالأبعاد والألوان المحددة فوق
2. **الـanimation sequences** بالظبط زي ما متحددة — مش يخترع
3. **الـboard** بيكون ثابت الحجم: 1280×720px (16:9)
4. **RTL دايماً** — العربي من اليمين لليسار
5. **الـfonts:** Cairo للعربي، Poppins للأرقام والرموز
6. كل pattern يتسلم الـdata JSON ويعرضه بالشكل المحدد

---

*هذا الملف هو المصدر الوحيد للحقيقة لنظام الـvisual teaching في Miss Noor.*
*أي تغيير في الـpatterns أو الـpalette يبدأ من هنا.*
