# ERROR_LOOP — إصلاح الـFAIL

**٣ محاولات كحد أقصى.** بعد كده وقف وبلّغ أحمد بالقاعدة وبنص الرسالة زي ما طلعت.

## كل محاولة

ابعت للموديل: الـJSON كامل + نص الـFAIL كامل (كوبي بيست، مش وصف) + «أصلح وارجع JSON خالص بس».

## جدول الأخطاء (أسماء القواعد الحقيقية)

| القاعدة | الرسالة | إيه اللي بيتصلح |
|---|---|---|
| S01 | matches manifest.schema.json | بنية ناقصة. أشهرها board: missing required 'plate' — كل board محتاج template وplate وsteps |
| S02 | schema_version is 3.2 | حط 3.2 |
| R01 | scene structure | audio, cam, plate, poses, خطوات اللوحة جوّا مدى المشهد |
| R02 | ask scenes | correct, wrong, retry, timeout, give-answer, accept_phrases بدون أرقام |
| R03 | targets exist / branch inside part | هدف مش موجود أو فرع طالع بره الجزء |
| R04 | every scene is reachable | ضيف next أو فرع |
| R05 | lesson shape | ask/reexplain/recall، الكاميرتين، مش أكتر من مشهدين بنفس الكاميرا، reexplain على board |
| R06 | talking on first and last | أول وآخر مشهد في الدرس وكل جزء |
| R07 | line is 8 to 14 words | طوّل أو قصّر |
| R08 | digits in a spoken line | اكتب الرقم كلمة |
| R09 | feminine address | شوف ← شوفي، خد ← خُدِي، بص ← بُصِّي، فكر ← فِكِّري |
| R10 | Noor never points | شيل أفعال الإشارة من السطر والكابشن والـstrings |
| R11 | caption is an explanation | الكابشن مش السطر، وممنوع النقطتين والزائد واليساوي |
| R12 | lines are unique | غيّر السطر المكرر |
| R13 | prop differs from previous | prop جديد (بيحتاج --previous) |
| R14 | display_method in registry | القيمة مش من الجدول، أو board.template ≠ display_method |
| R15 | at least 2 display methods | ضيف طريقة تانية |
| R16 | 2+ examples each with 2+ methods | مثال ناقص أو اتشرح بطريقة واحدة |
| R17 | reexplain uses a different method | غيّر طريقة الـreexplain |
| R18 | coverage keyword in cited scenes | الكلمة مش في المشهد المذكور، أو الادعاء أكبر من الشرح |
| R19 | board text only through strings | نص خام في خطوة، أو رقم لاتيني في strings |
| R20 | extension needs a note | ضيف note |
| R21 | duration within 200 ms | بعد الصوت بس: حط المدة الحقيقية |

## بعد ٣ محاولات

بلّغ أحمد: اسم الدرس، القاعدة، نص الرسالة، وعدد المحاولات. مفيش تسليم.

## مش أخطاء مانيفست
volumedetect ساكت أو freezedetect لقى تجميد = مشكلة رندر مش مانيفست. بلّغ بأرقام الأمرين.
