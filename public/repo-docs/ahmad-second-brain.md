# ahmad-second-brain — all markdown

Source: github.com/madnessgate44-debug/ahmad-second-brain (main), 49 files.
Each file starts with a FILE: line giving its path in the repo.


---

# FILE: ahmad-second-brain/01-projects/adhd-app.md

# adhd app

**Aliases:** ADHD, ADHD app, ADHD-

**Repo:** https://github.com/madnessgate44-debug/ADHD-

**Type:** project

**Source page:** memory/entities/projects/adhd-app.md

---

# ADHD app

[[ahmad]]'s ADHD-support app (repo `ADHD-`). Observed features (local build 2026-11-24): six screens, assessment flow, tasks with AI breakdown into steps (Gemini; falls back to generic steps without a key), idea capture, focus mode, persistence, medication reminders. Pre-sale gaps noted by Instinct: tests, copy clarity, data privacy review, medication-reminder review. AI role: task breakdown, idea sorting (task/routine/note), pattern notes from usage history. Test deploy (Instinct's branch, Vercel sign-in): https://adhd-wired-leader-trial.vercel.app; Gemini key held server-side on Vercel; original app untouched, fixes on a separate GitHub branch, not merged. Usage log is stored on-device only. Instinct ran simulated 7-day usage tests and fixed carry-over, multi-tab data loss, timer and duplicate-record bugs (2026-11-24/25); Ahmad's ask was a working app after a week-long user simulation. Part of [[app-portfolio-to-sellable]].


---

# FILE: ahmad-second-brain/01-projects/blind-sniper.md

# blind sniper

**Aliases:** Blind Sniper, blind sniper, Blind-sniper-, بلايند سنايبر

**Repo:** https://github.com/madnessgate44-debug/Blind-sniper-

**Live:** https://blind-sniper-runtime.vercel.app

**Type:** project

**Source page:** memory/entities/projects/blind-sniper.md

---

# Blind Sniper

[[ahmad]] calls it "an operating system" he is building. Intended purpose (stated 2026-11-24): a coding-agent backend living on GitHub so that any chat app he talks to from his phone (ChatGPT, Claude, Instinct…) can act like Codex / Claude Code — hand off a coding task, have the repo edited and tested, get a diff/PR back.

State per static review 2026-11-24: substantial agent runtime (model worker, tool execution, durable task queue, memory, daemon, 29 test files); model-provider path targets Gemini; live health endpoint reports worker not activated / execution disabled; checked-in status says autonomous production execution NO-GO; ChatGPT bridge incomplete; README describes the Noor app instead of the runtime. Architecture doc: `chatgpt-home/CODEX_RUNTIME_ARCHITECTURE.md`. Not yet a working end-to-end loop.

**Paused 2026-12-01** by Ahmad in favour of the multi-tool quota workflow — [[free-quota-orchestration]]. Last proven state before the pause: a ChatGPT 44 chat ran a two-file edit task end to end (538 tests, 6 min, 2026-11-30 6:33 PM); auto-repair path tested only by tests; PR #151 (tests on every PR) awaits Claude review.

Governing objective (since 2026-11-28): Ahmad's own independent Codex, controlled from his ChatGPT account through an owner-only MCP connection, not dependent on Instinct's Codex install — [[blind-sniper-independent-codex]].

**Goal as Ahmad frames it (2026-11-29 9:20 PM, voice):** Claude Code is a car; he wants his own car built like it so all repos/projects/plugins made for Claude Code (and Codex) work on it, with a swappable engine (DeepSeek or any model). Controlled from both [[chatgpt]] and [[claude]] — "all the communication will be through ChatGPT or Claude" (2026-11-30 4:07 PM); a separate dashboard or mobile console is not the point. Wants to hand it a plugin repo and have it install it — or rebuild/reverse-engineer it (2026-11-29 9:34–9:37 PM, Lemo Opuscar plugin example, useful for Amina/Noor). Free only, always-on home with no card ([[blind-sniper-over-claude-code-server]]). Approvals of tasks: automatic ("تلقايي", 2026-11-30 4:44 PM), with limits (own repo, script/test files, no auto-merge to main, 20 tasks/day) — PR #145, not merged as of 4:50 PM.

**State (Instinct reports, through 2026-11-30 ~4:50 PM):** ChatGPT (madnessgate44) → Cloudflare Worker MCP (`bs-mcp-status.madnessgate44.workers.dev/mcp`) → GitHub Actions executor; Gemini writes code (free tier; second key from madnessgate40 stored, auto-failover being built). Confirmed 2026-11-30 4:40 PM: a code task from ChatGPT edited two files, tests passed, draft PR #144, result returned to the ChatGPT chat. Merged: M2–M5 (2026-11-29), project-and-skill loader (reads Claude Code plugins/skills and imported instructions, doesn't run them). Executor integration test green on GitHub runners (525 repo tests). Engine-swap layer on a test branch (simulated). Open models on free runners: 7B fixed toy bugs but failed a real repo; 14B fixed a real idna bug once (~25 min per run). Claude side: Ahmad put the Blind Sniper MCP in his free Claude's only custom-connector slot (replacing the GitHub connector, 2026-11-29 ~9:08 PM); control from Claude not yet proven. Audit (2026-11-29 9:25 PM): two separate systems — live Worker path and a separate Python runtime — to be merged on the working path; still missing an interactive Claude-Code-like session, running plugins/skills, a strong free model. Status page `bs-status.madnessgate44.workers.dev` (Ahmad called it irrelevant). Hosting limits: Cloudflare free 100k requests/day, 10 ms CPU; GitHub public-repo runners 4 CPU / 16 GB / 14 GB, 6 h per job.

**Repo identity:** `Blind-sniper-` also holds an old Miss Noor live preview, added 2026-10-25 by a commit authored "openhands" (pre-Noor content archived at tag `archive/pre-miss-noor-2026-10-25`); its README described Noor, which misled [[claude]]. With Ahmad's "Approved, proceed." (2026-11-29 1:39 PM) Instinct fixed only the README (PR #117), keeping repo name, code and Noor preview; then executed Ahmad's 3-PR prompt: README replacement (#118), Claude home (#119), Codespaces config (#120). Ahmad was angry at the apparent repo/organization changes ("why are you f****** with my repos", 1:37 PM).

Earlier target (stated 2026-11-26 5:55–5:57 AM): Blind Sniper should be "a copy of" Instinct — its own accounts, OAuth grants and connectors (not Instinct's), memory and task tracking — so Ahmad can talk to it through [[chatgpt]] like he talks to Instinct. Instinct may add whatever connectors/capabilities it needs. As of 2026-11-26/27 [[codex]] writes code for it, with Instinct reviewing; runtime fixes (false-success prevention, permission checks, recovery, task intake) merged to main and deployed; read-only GitHub connector and filesystem/terminal connector in draft PRs. Not yet a usable coding product (Instinct, 2026-11-27). Current review/planning with ChatGPT on GitHub: [[ai-reviewer-coordination]]. Being fixed as part of [[coding-tools-os]] (with [[forge]], Watcher, OpenHands; [[reverse-engineer-everything]] builds run in this repo's Actions); Ahmad also wants browsing abilities. Part of [[app-portfolio-to-sellable]].


---

# FILE: ahmad-second-brain/01-projects/drift.md

# drift

**Aliases:** Drift, drift-sleep-sounds, white noise app, sleep app, تطبيق النوم, ابلكيشن النوم

**Repo:** https://github.com/madnessgate44-debug/drift-sleep-sounds

**Live:** https://madnessgate44-debug.github.io/drift-sleep-sounds/

**Type:** project

**Source page:** memory/entities/projects/drift.md

---

# Drift (sleep sounds app)

[[ahmad]] asked on 2026-12-01 8:32 AM for "an app that make all sorts of white noise for people to sleep. We're going to sell that." Instinct built it as a web app (PWA) on free GitHub Pages hosting; install via Chrome "Add to Home screen". Sounds are generated in-house (no licensing issue for sale, per Instinct).

- Requirements Ahmad stated: works with no internet at all ("مش محتاجين اي انترنت", 1:21 PM); add more sounds people need to fall asleep; include Ibn Kathir's *al-Bidaya wa'l-Nihaya* and similar "boring" history books as sleep stories; Arabic texts must be read with full tashkeel (3:48 PM); add English options because the Arabic voice is weak (3:51 PM).
- State (Instinct reports, 2026-12-01 ~4:25 PM): 18 sounds; "Sleep stories" with Arabic (Ibn Kathir, al-Tabari, Ibn al-Athir — 13 tashkeel chapters, free-tool tashkeel with some errors, single slightly robotic voice) and English (The Wind in the Willows, Meditations, Alice in Wonderland — 2 chapters each, British voice); reading screen with highlighted sentence and font size; sleep timer; offline caching of sounds and chapters (tested in desktop Chrome offline, not on his phone). Ahmad's phone showed a stale cached version without the stories section; self-update being added.
- Part of [[app-portfolio-to-sellable]].


---

# FILE: ahmad-second-brain/01-projects/jahez.md

# jahez

**Aliases:** Jahez, جاهز, Gahiz, GAHIZ, Gahiz Interview, call center English app

**Type:** project

**Source page:** memory/entities/projects/jahez.md

---

# Jahez (جاهز / Gahiz)

[[ahmad]]'s product to help people pass call-center job interviews in English. As Instinct summarized his intent (2026-11-24 8:51 PM, not contradicted): a realistic simulation of the call-center application journey — free English assessment or WhatsApp voice note first, then staged interview training with honest, encouraging feedback. Customer acquisition starts on WhatsApp and moves people to the website (Ahmad, 2026-11-24). Ahmad discussed it at length with Gemini (~71 chats); his own words, not Gemini's plans, define it ([[instinct-autonomy]]).

**Versions found (Instinct review 2026-11-24/25):** GitHub `Gahiz` — voice/pronunciation diagnosis (demo scoring without AI key); GitHub `Gah1` — an unrelated relationship-network project; "Gahiz Interview" site on Manus — closest to the idea, untested; InterviewProbe site — UI mock with unbacked testimonials; a GAHIZ app in AI Studio. Earlier code review: assessment + report flow, payment-pending stage with no gateway. Newer Gemini-spec direction: dark teal, three stages (redesign coded locally 2026-11-25).

**"Powered by Instinct" idea (Ahmad, 2026-11-24 ~6:56–7:01 PM):** get a new phone line to activate a separate Instinct account dedicated to Jahez, so Instinct is the AI behind the Jahez website ("powered by Instinct"); a WhatsApp presence would be a separate matter. Instinct said it can't confirm another Instinct account can serve as the app's engine. Unresolved.

Part of [[app-portfolio-to-sellable]].


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/competitor-analysis.md

# تحليل المنافسين (أسعار منشورة، تمت مراجعتها 3 ديسمبر 2026)

> كل سعر من صفحة المنافس نفسها يوم المراجعة. الأسعار والعروض بتتغير. "ج.م/شهر" ما لم يُذكر غير ذلك.

| المنافس | الفرد | المكتب الصغير | الأعلى | ملاحظات | المصدر |
|---|---|---|---|---|---|
| HaqLex (هاق لكس) | 99 (أو 990/سنة) | باقة Firm: 3,490/سنة (حوالي 291/شهر) | Enterprise (سعر غير معروض) | يشتغل على كمبيوتر المكتب، ترخيص دائم متاح، تجربة 3 أيام عبر واتساب | haqlex.com/en/pricing |
| ميزان برو (Mezan Pro) | 200 (2,000/سنة) | 500 (5,000/سنة) | مؤسسات 1,499 (14,990/سنة) | تجربة 14 يوم بدون كارت، أكثر من 240 صيغة، 24 قانون، رول بدون إنترنت | mezan.pro/eg |
| المحامي المحترف (graphichex) | 249 سنوي / 299 شهري | 599 سنوي / 749 شهري (2-5 محامين) | سعر مخصص | تجربة 14 يوم، ضمان استرداد 30 يوم، الدفع: فيزا/ماستر، فوري، فودافون كاش، انستاباي | lawyer.graphichex.com/pricing |
| Pro Lawyer (mohamy.pro) | 400 شهري | ترخيص دائم 5,000 أو 5×1,000 | | ضريبة 14% مذكورة | mohamy.pro/law-firm-software-egypt |
| سجل (Sijil Law) | 450 (عرض 270 أول سنة) | 1,200 (عرض 720 أول سنة) | Firm 2,800 (عرض 1,680) | 14 يوم تجربة بدون كارت، تطبيق موبايل، بوابة موكل، ذكاء اصطناعي | sijilaw.com/en/pricing |
| QERP (openxerp) | باقة مجانية للبدء | 750 | 1,500 | تجربة 14 يوم، "الأسعار بالجنيه" | advocaterp.openxerp.com |
| ORCAA | | 1,500 ثابت لحد 10 محامين/موظفين | | قضايا بلا حد، دعم واتساب | orcaa.cloud/solutions/law-firm-software-egypt |
| LexPro | | | 9,999 / 19,999 / 29,999 + تأسيس 5,000 | مكاتب كبيرة، خارج مقارنتنا | lexproegypt.com/pricing |

**مرجع عام (مش محاماة):** Daftra (محاسبة) من 733 ج.م/شهر شهرياً أو 5,874/سنة (Daliva: daliva.ai/en/eg/e-invoicing/daftra).

## اللي بنقرأه من الجدول
- **سعر الفرد** الحالي في السوق: 99 إلى 750، المعظم بين 200 و450.
- **سعر المكتب الصغير**: 291 إلى 1,500، المعظم بين 500 و1,200 (عدا الترخيص الدائم).
- كلهم تقريباً: تجربة 14 يوم بدون كارت، عربي، موبايل. يعني مش ميزة، ده شرط دخول.
- في ناس بتبيع **ترخيص دائم** (Pro Lawyer، HaqLex). ده بيخلي بعض المحامين يفضل "ادفع مرة واحدة". ممكن نرد بعرض سنوي = 10 شهور.

## مكاننا (قرار أحمد 3 ديسمبر)
باقة واحدة: المكتب الكامل. 299 ج.م/شهر لمكتب حتى 4 مستخدمين، 499 حتى 8. سنوي = 10 شهور (2,990 و4,990). يعني إحنا **أرخص من ميزان برو في باقة المكتب** (299 مقابل 500)، ومن المحامي المحترف لمكتب 2 إلى 5 محامين (299 مقابل 749 شهري)، ومن سجل (1,200) وQERP (750). ونساوي سعر المحامي المحترف لمحامي واحد (299 شهري)، وأعلى من HaqLex (99) وميزان برو للفرد (200). مقصود: إحنا منتج جديد وبنفوز على السعر والبساطة، مش على عدد الميزات. **لازم الأجزاء المعلن عنها تشتغل فعلاً قبل البيع** (انظر plan.md).

## اللي ما لقيتش
تقييمات عملاء حقيقية، وأعداد مستخدمين مؤكدة (مثلاً Moustashar بيعلن 500+ مكتب على موقعه، ده ادعاء ذاتي مش مؤكد: teratontech.com/en/products/moustashar).


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/customer-analysis.md

# تحليل العميل: مين بيشتري وبيقرر إزاي

> هذا الملف فرضيات مبنية على مواد المنافسين وعلى منطق المهنة، **مش على بحث ميداني**. أول شغل في خطة الـ30 يوم هو يتأكد أو يتكذب (15 مقابلة مجانية).

## الشخصيات
1. **المحامي الفرد** (مكتب لوحده، يمكن سكرتير). بيحضر جلسات كتير، وبيدير الورق في ملفات وأجندة. الوجع: جلسة أو ميعاد طعن يضيع، وتحصيل الأتعاب.
2. **مكتب صغير (2 إلى 5)**: محامي أساسي + محاميين شباب + سكرتير. الوجع: تنسيق الرول وتوزيع الجلسات ومين راح فين.
3. **السكرتير/المساعد**: هو اللي بيعيش في البرنامج كل يوم، وغالباً مش هو اللي بيدفع بس **رأيه بيقنع**.

## بيدفع على إيه النهارده
- ورق وأجندة ورقية وواتساب (افتراض).
- برنامج مصري مدفوع من 99 إلى 1,500 ج.م/شهر لو بيستخدم واحد (أسعار الملف competitor-analysis.md).
- محاسبة عامة (مثلاً Daftra من 733 ج.م/شهر حسب Daliva) لو عنده محاسب. (مصدر: daliva.ai/en/eg/e-invoicing/daftra)

## بيقرر إزاي (فرضية)
1. يسمع من زميل في المحكمة أو غرفة المحامين أو جروب واتساب/فيسبوك.
2. يجرب مجاناً 14 يوم (المنافسين كلهم بيدوها، فده الحد الأدنى).
3. السكرتير يقول "أسهل" أو "أصعب".
4. يدفع بتحويل محلي صغير. اشتراك شهري صغير بيتقرر بسرعة، سنوي كبير بيتقرر ببطء.

## اعتراضات متوقعة والرد
| اعتراض | الرد |
|---|---|
| "بياناتي وموكليني سرية" | نكتب سياسة واضحة، نقول فين بتتخزن البيانات، ونوفر تصدير بياناتك في أي وقت. (لازم نتأكد إن ده حقيقي في المنتج قبل ما نقوله.) |
| "فيه برامج أرخص أو مجانية" | إحنا مش الأرخص. الفرق: رول وتنبيهات بسيطة بالعامية، ومساعدين ذكاء اصطناعي. |
| "مش هعرف أستخدمه" | تدريب واتساب مجاني 15 دقيقة. السكرتير أول واحد. |
| "هيضيع مني الميعاد لو البرنامج وقع" | رول يتطبع كل يوم PDF، فنسخة ورقية دايماً موجودة. |

## 15 مقابلة مجانية (أسئلة)
- آخر جلسة أو ميعاد طعن فاتك؟ إيه اللي حصل؟
- بتتابع الرول إزاي النهارده؟
- مين بيسجل الجلسات عندك؟
- جربت برنامج قبل كده؟ ليه وقفت؟
- لو قلت لك 399 ج.م في الشهر لمكتب كامل، رد فعلك؟ (**ما نسألش "هتدفع؟" نسأل "دفعت آخر مرة في إيه؟"**)


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/market-analysis.md

# تحليل السوق: مكاتب المحاماة الصغيرة في مصر

> كل رقم هنا عليه مصدره. اللي مفيش عليه مصدر مكتوب إنه تقدير.

## حجم الجمهور
- نقيب المحامين قال في 2024 إن النقابة فيها **500 ألف عضو** و"150 غرفة محامين" على مستوى الجمهورية (egypttelegraph.com/article/43243).
- ده **عدد مسجلين مش ممارسين**. رئيس مجلس النواب قال في 2019 إن 750 ألف مقيدين "غالبيتهم لا يمارس المهنة" (egyls.com، 8 يوليو 2019)، ونقيب سابق قال في 2017 إن حوالي 140 ألف فقط بيمارسوا من 600 ألف (elwatannews.com/news/details/2840534). الأرقام قديمة وبتختلف، فالعدد الفعلي للممارسين **غير مؤكد** ومحتاج تقدير حذر.
- مفيش رقم منشور موثوق لعدد "المكاتب الصغيرة" لقيته. أي رقم لعدد المكاتب هنا هو افتراض.

## الانتشار الرقمي (قنوات الوصول)
- فيسبوك: 51.0 مليون مستخدم في مصر آخر 2026 (DataReportal Digital 2027 Egypt، datareportal.com/reports/digital-2027-egypt).
- تطبيقات الدردشة (واتساب وتليجرام): 34.8 مليون مستخدم، 471.8 مليار رسالة يومياً (الجهاز القومي لتنظيم الاتصالات، منشور في أخبار اليوم 25 أبريل 2026).

## وضع المنافسة (3 ديسمبر 2026)
السوق **مزدحم**: لقيت على الأقل 8 برامج مصرية منشورة أسعارها (تفاصيل في competitor-analysis.md). أسعار المكتب الصغير بتبدأ من حوالي 99 وتوصل 1,500 ج.م/شهر، وفي شرائح للمكاتب الكبيرة بآلاف. تقريباً كلهم بيدوا **تجربة 14 يوم بدون كارت**، وأغلبهم بيعلن رول الجلسات ومواعيد الطعن والعربي المصري. يعني الميزة مش "أول واحد"، الميزة لازم تكون سعر وبساطة وذكاء اصطناعي بالعامية.

## اللي بيحرك الشراء (استنتاج من صفحات المنافسين، مش بحث ميداني)
مواعيد الجلسات والطعن، التوكيلات وتواريخها، متابعة الأتعاب، الشغل من الموبايل في المحكمة، والدفع بالجنيه بطرق محلية (انستاباي وفودافون كاش ظاهرين عند المحامي المحترف).

## الفجوات اللي معرفتش أغطيها
- عدد الممارسين الفعلي ومكاتبهم الصغيرة.
- نسبة اللي بتستخدم أي برنامج دلوقتي.
- أسعار تنفيذية فعلية (الخصومات والتفاوض).
الخطوة المجانية لسد الفجوة: 15 مقابلة قصيرة مع محامين (انظر customer-analysis.md).


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/plan.md

# الخطة الكاملة: بيع وتسويق Mohamy (بدون تكلفة)

الصفحات المرئية: page1.png إلى page8.png. الملفات المساندة: product.md، market-analysis.md، customer-analysis.md، competitor-analysis.md، swot.md، sales-channels.md.

## 1. اللي بنبيعه
**منتج واحد: المكتب الكامل.** الأربع ناس (المساعد القانوني، الباراليجال، السكرتير، الأرشيف والجداول) وكل الـ19 أيجنت جواهم، في باقة واحدة.
- مفيش مستويات ولا ترقيات ولا بيع الرول لوحده.
- الرسالة للمحامي: "مكتب محاماة كامل في موبايلك بأقل من 10 جنيه في اليوم".
**الحالة الحقيقية النهاردة (لازم تفضل مكتوبة):** التطبيق الحالي مفيهوش ذكاء اصطناعي حقيقي، مفيهوش تنبيهات/تذكيرات حقيقية، قراءة المستندات (OCR) شكلية مش فعلية، ومفيهوش إرسال واتساب. ممنوع نعلن أو نبيع أي حاجة من دي كأنها شغالة قبل ما تتبني وتتجرب. التجربة المجانية تتفتح للعامة بس لما الأجزاء اللي بنعلن عنها تشتغل فعلاً.

## 2. السعر (قرار أحمد، بالجنيه، شهرياً)
| الباقة الوحيدة | السعر الشهري | السنوي (10 شهور) | مين |
|---|---|---|---|
| المكتب الكامل | 299 | 2,990 | مكتب حتى 4 مستخدمين |
| المكتب الكامل | 499 | 4,990 | مكتب حتى 8 مستخدمين |
نفس المنتج بنفس المميزات، الفرق في عدد المستخدمين بس. تجربة 14 يوم بدون كارت. حدود التخزين افتراض وتتعدل بعد ما نعرف التكلفة الفعلية.
**ليه السعر ده:** السوق من 99 إلى 1,500 (competitor-analysis.md). 299 للمكتب (حتى 4) أقل من ميزان برو (500) والمحامي المحترف لمكتب 2 إلى 5 محامين (749 شهري) وسجل (1,200) وQERP (750)، ويساوي المحامي المحترف لمحامي واحد (299 شهري)، وأعلى من HaqLex (99). السعر **قرار تجاري من أحمد، مش مبني على بحث طلب**.
**تحذير تكلفة (واتساب):** رسائل الخدمة على واتساب مجانية داخل 24 ساعة من رسالة العميل، وأول 1,000 رسالة خدمة في الشهر لكل رقم، وبعدها بتتحاسب (Meta، من 1 أكتوبر 2026). مكتب 499 بـ8 مستخدمين هو الأقرب يعدي الحد، وسعر 499 ما بيغطيش رسوم مفتوحة. الحل: عدّاد لكل مكتب يوقف قبل 1,000 ويبلغ المحامي، وقرار الدفع يرجع لأحمد.

## 3. الوصول (صفر فلوس)
جروبات فيسبوك وواتساب بمحتوى مفيد، غرف المحامين في المحاكم، فيديوهات قصيرة بالعامية، الإحالة، معارف أحمد. التفاصيل في sales-channels.md.

## 4. خطة 30/60/90
**يوم 1 إلى 30**
- حسم النسخة الشغالة (رول + تنبيهات) وإصلاح العطلان فيها.
- صفحة هبوط بالعربي مجانية + فيديو 60 ثانية + طريقة دفع يدوية.
- 15 مقابلة محامي (مجاناً) لتأكيد الفرضيات في customer-analysis.md.
- **الهدف: 10 مكاتب تجريبية مجانية.**

**يوم 31 إلى 60**
- فتح التجربة 14 يوم للعامة، نشر في الجروبات، زيارة 3 غرف محامين.
- **الهدف: 40 تجربة، 10 مدفوعين** (تحويل 25% من التجارب: افتراض).

**يوم 61 إلى 90**
- الإحالة، العرض السنوي، فيديوهات جديدة من أسئلة العملاء.
- **الهدف: 25 مكتب مدفوع ≈ 7,475 ج.م/شهر** (25 × 299).
- **قرار يوم 90:** لو أقل من 10 مدفوعين، نراجع الرسالة والسعر قبل ما نوسع.

## 5. توقعات الإيراد (افتراضات، مش أرقام سوق)
متوسط الإيراد للمكتب الواحد 299 ج.م/شهر (حسب تعليمات أحمد؛ وجود مكاتب 499 هيرفع المتوسط، فالرقم متحفظ).
| السيناريو | مدفوعين شهر 3 / 6 / 12 | إيراد شهري شهر 12 | إجمالي أول سنة |
|---|---|---|---|
| حذر | 10 / 35 / 90 | 26,910 | 150,248 |
| أساسي | 25 / 80 / 220 | 65,780 | 360,295 |
| متفائل | 50 / 160 / 450 | 134,550 | 731,055 |
نمو خطي بين النقاط، العدد بعد خصم الإلغاء. **الإجمالي قبل** ضرائب، رسوم دفع، استضافة، ورسائل واتساب وتكلفة نماذج الذكاء الاصطناعي. الأعداد دي **تخميني أنا**، مش مأخوذة من مصدر. الاشتراك السنوي (10 شهور) هيقلل الإيراد الشهري المكافئ لكل مكتب بعد ما يتفعّل. بعد أول 30 يوم نبدّلها بأرقام حقيقية.
**تحذير:** مفيش مدفوعين قبل ما الأجزاء المعلن عنها تشتغل فعلاً (انظر الحالة الحقيقية في قسم 1).

## 6. المخاطر وحدود "صفر تكلفة"
- تكلفة الذكاء الاصطناعي لكل عميل ممكن تعمل مشكلة (swot.md). لازم نقيسها قبل أول عميل مدفوع.
- أدوات مجانية بتحد الاستخدام (استضافة، نماذج، قاعدة بيانات). لو العملاء زادوا، الاشتراكات اللي بنجمعها لازم تدفع التكاليف دي، ودي قرار فلوس يرجع لأحمد.
- سرية بيانات الموكلين شرط قبل أي عميل مدفوع.
- الزيارات الميدانية (غرف المحامين) محتاجة شخص بشري.

## 7. اللي يحتاج قرار من أحمد
1. السعر اتحدد: 299 (حتى 4) و499 (حتى 8)، سنوي 2,990 و4,990. المطلوب فقط: حد تكلفة واتساب بعد 1,000 رسالة.
2. مين يعمل زيارات غرف المحامين.
3. لو التطبيق بيستخدم نماذج بتتكلف: نحط حد أقصى للاستخدام ولا ندفع؟


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/product.md

# المنتج: Mohamy (مكتب محاماة كامل لمحامي مصري صغير)

> حالة هذا الملف: الأسماء الـ19 جاية من كلام أحمد. الوصف تحت مكتوب من اسم كل دور، **لم يُطابق على ملفات AI Studio أو الريبو** (الريبو خاص ولم أقدر أفتحه). أي ملف .md مواصفات في النسخ الأصلية يغلب على هذا الملف.

## الفكرة في جملة
محامي واحد (أو مكتب صغير) يشتغل كأن عنده فريق كامل: استقبال، سكرتير، مساعد قانوني، باحث، مراجع، ومحاسب.

## اللي المحامي بيشوفه: فريق من 4 ناس
المحامي ما بيشوفش 19 أيجنت. بيشوف مكتب فيه 4 ناس، كل واحد بيعمل كذا شغلة (التفصيل الداخلي تحت في آخر الملف).

| الشخص | بيعمل للمحامي إيه | المحامي بطّل إيه |
|---|---|---|
| **المساعد القانوني** | يبحث في القانون المصري والأحكام، يقترح خطة القضية ويهاجمها قبل الخصم، يكتب مسودة المذكرة، يراجع شغله، يتابع إجراءات المحكمة والنيابة | يقعد ساعات يدوّر، يكتب من الصفر، يخاف من ثغرة في الجلسة |
| **الباراليجال** | يجهّز ملف القضية، يقرأ المستندات الطويلة، يرتب الأدلة، يرسم الخط الزمني، يعرض اللي محتاج موافقة | يقرا 200 ورقة، يدوّر على دليل، يوافق وهو مش شايف الصورة |
| **السكرتير** | يرد على الموكل الجديد، ينظم اليوم والمواعيد، يجهّز ملف الموكل، يبعت تحديثات واتساب، يتابع الأتعاب والفواتير | يرد على نفس السؤال كل يوم، ينسى موكل أو ميعاد، يجري ورا الأتعاب |
| **الأرشيف والجداول** | يحفظ الملفات والمذكرات والنماذج، يعرض القضايا والموكلين والأتعاب في جداول | يدوّر على ملف، يكتب نفس المذكرة كل مرة، يخسر خبرة المكتب |

**مدير المكتب** (Chief of Staff) بينسق الأربعة من ورا. مش شخص خامس والمحامي مش بيكلمه.
الصفحات المرئية للفريق: الملف PDF في نفس الفولدر (الصفحات 1 إلى 5).

## اللي بنبيعه: المكتب الكامل
منتج واحد، باقة واحدة: الأربع ناس وكل الـ19 أيجنت. مفيش بيع للرول لوحده ولا مستويات ولا ترقيات. (السبب في plan.md.)
**الحالة الحقيقية النهاردة:** مفيش ذكاء اصطناعي حقيقي، مفيش تذكيرات حقيقية، OCR شكلي، ومفيش إرسال واتساب. ده لازم يتبني ويتجرب قبل ما نبيع حاجة منه.

## الأدوار ونموذج السعر
محامي، مساعد (باراليجال)، سكرتير، جداول (قضايا/موكلين/أتعاب)، أرشيف مستندات، كلهم في الباقة.
- 299 ج.م/شهر لمكتب حتى 4 مستخدمين، 499 حتى 8. سنوي = 10 شهور (2,990 و4,990). تجربة 14 يوم بدون كارت.
- نفس المميزات للكل. الفرق عدد المستخدمين بس. التفاصيل في plan.md.

## اللي لازم يتأكد قبل البيع (مش معروف لحد دلوقتي)
1. هل الرول والتنبيهات شغالة فعلاً في أي نسخة؟ (المراجعة الفنية للنسخ شغالة بالتوازي.)
2. هل في تسجيل دخول وبيانات منفصلة لكل مكتب (متعدد المستأجرين)؟ ده شرط لبيع اشتراكات.
3. هل الأيجنتس بتستخدم نماذج ذكاء اصطناعي بتتكلف لكل استخدام؟ لو آه، "صفر تكلفة" بيتحول لحد أقصى على الاستخدام (انظر swot.md).
4. أمان بيانات الموكلين (سرية المهنة) قبل أي موكل حقيقي.

## تحت الغطا: الـ19 أيجنت الداخلية (مش اللي المحامي بيشوفه)

كل أيجنت شغال جوه واحد من الأربعة: المساعد القانوني (6 إلى 8، 12 إلى 15، 19)، الباراليجال (5، 9 إلى 11 + الموافقات)، السكرتير (2 إلى 4، 16، 17)، الأرشيف والجداول (18 + الأرشيف). رئيس الأركان (1) فوق الكل.

| # | الاسم | بيعمل إيه (مستنتج من الاسم) | المحامي بياخد إيه |
|---|---|---|---|
| 1 | Chief of Staff | ينسق باقي الأيجنتس ويوزع الشغل | مكتب بيتدار من نقطة واحدة |
| 2 | Reception | يستقبل الموكل الجديد ويسجل طلبه | ما فيش اتصال يضيع |
| 3 | Personal Assistant | ينظم يوم المحامي ومواعيده | يوم مرتب |
| 4 | Client Manager | ملف لكل موكل وتاريخ التعامل | موكل مفهوم ومتابع |
| 5 | Case Manager | القضايا والجلسات والمواعيد | ما يفوتش ميعاد |
| 6 | Chief Legal Researcher | يوجه البحث القانوني | بحث أسرع |
| 7 | Egyptian Legal Source Engine | بحث في المصادر القانونية المصرية | النص المصري قدامه |
| 8 | Case Law | أحكام وسوابق قريبة | سند للمذكرة |
| 9 | Document Intelligence | قراءة المستندات واستخراج المهم | ما يقراش 200 ورقة بإيده |
| 10 | Evidence | ترتيب الأدلة وربطها بالوقائع | ملف أدلة منظم |
| 11 | Timeline | تسلسل الوقائع بالتاريخ | قصة القضية واضحة |
| 12 | Strategy | خطة وخيارات للقضية | قرار على صورة كاملة |
| 13 | Red Team | يهاجم موقفك ويدور على نقط الضعف | يعرف الثغرة قبل الخصم |
| 14 | Drafting | مسودات مذكرات وعقود | مسودة يراجعها |
| 15 | Court and Prosecution | متابعة إجراءات المحكمة والنيابة | الإجراء الجاي معروف |
| 16 | WhatsApp Client Comms | تحديثات وتنبيهات للموكل على واتساب | موكل مطمن |
| 17 | Billing | الأتعاب والفواتير والمدفوعات | تحصيل منظم |
| 18 | Knowledge Base | نماذج ومذكرات المكتب | خبرة المكتب تفضل |
| 19 | Legal Auditor | مراجعة الشغل قبل ما يخرج | مراجعة قبل التسليم |


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/sales-channels.md

# قنوات البيع والوصول (كلها بدون تكلفة)

> قيد أحمد: **صفر فلوس**. مفيش إعلانات مدفوعة، مفيش أدوات مدفوعة، مفيش اشتراكات. اللي مكتوب هنا كله يتعمل بوقت وجهد بس. أرقام الوصول منشورة في market-analysis.md، وتقدير النتيجة من كل قناة **افتراض**.

## القناة 1: جروبات فيسبوك وواتساب للمحامين (الأساسية)
- ندخل جروبات محامين موجودة (بحث مجاني على فيسبوك: "محامين مصر"، "نقابة المحامين"، بحسب المحافظة).
- مشاركة **قيمة قبل البيع**: نموذج رول جلسات جاهز PDF، حاسبة ميعاد الطعن، قالب إنذار. ما نعملش سبام. نقرأ قواعد كل جروب قبل النشر، وبعضها بيمنع الترويج.
- الدعوة: "جرّب 14 يوم مجاناً" وكلمنا واتساب.
- الهدف: 2 إلى 3 مشاركات قيمة أسبوعياً. التحويل المتوقع **غير معروف**، هنقيسه من أول أسبوعين.

## القناة 2: غرف المحامين في المحاكم (زيارة شخصية)
- النقيب ذكر 150 غرفة محامين على مستوى الجمهورية (2024). نبدأ بـ3 محاكم قريبة في القاهرة والجيزة.
- عرض 5 دقائق على الموبايل: "افتح رول بكرة". كارت ورقي بخط اليد أو مطبوع من البيت فيه QR للواتساب (تكلفة طباعة قريبة من الصفر؛ لو في تكلفة تذكر نعمله على الموبايل بس بدون طباعة).
- أحمد أو شخص يثق فيه يعمل الزيارة. **ده بيحتاج شخص فعلاً**: أنا ما أقدرش أروح غرفة محامين.

## القناة 3: السكرتير والمحامي الشاب
- فيديوهات 30 إلى 60 ثانية بالعامية (شاشة موبايل مسجلة): "إزاي أعرف جلسات بكرة في 5 ثواني".
- تتنشر مجاناً على فيسبوك ريلز ويوتيوب شورتس وتيك توك. (بدون ترويج مدفوع.)

## القناة 4: الإحالة
- كل مكتب يجيب مكتب بيدفع، الاتنين ياخدوا شهر مجاني. التكلفة ما بتحصلش إلا بعد ما حد يدفع.

## القناة 5: أول عملاء من معارف أحمد
- أحمد وعائلته وأصدقاؤه (CV فيه خبرة خدمة عملاء وتسويق): نسأل مين يعرف محامي. أول 10 مكاتب تجريبية هنا غالباً.

## اللي مش في الخطة عمداً
إعلانات مدفوعة، مؤثرين بفلوس، معارض، أدوات CRM مدفوعة. لو أحمد غيّر القيد لاحقاً، نرجع نقيّم.

## ما نقيسه (مجاني)
جدول بسيط: القناة، عدد المحادثات، عدد التجارب، عدد المدفوعين. أي قناة بعد 4 أسابيع ما جابتش تجربة واحدة نوقفها.

## الدفع
تحويل انستاباي أو فودافون كاش يدوي (المحامي المحترف عنده الاتنين في صفحته، فده متعارف عليه). ما فيش بوابة دفع في البداية. **رسوم أي طريقة دفع لازم تتراجع قبل التشغيل**: مش متحقق منها.


---

# FILE: ahmad-second-brain/01-projects/lawyer-app/swot.md

# SWOT: Mohamy

> نقاط القوة هنا هي **اللي ممكن تتقال بعد ما نتأكد منها في المنتج**. السبعة أسئلة المفتوحة في product.md لسه ما اتحسمتش.

## نقاط القوة (Strengths)
- 19 أيجنت بوظايف واضحة: مساعد بحث وصياغة ومراجعة، مش بس إدارة قضايا. أغلب المنافسين اللي قرأت صفحاتهم بيركزوا على الإدارة، وبعضهم (ميزان، سجل) عنده مساعد ذكاء اصطناعي.
- واتساب للموكلين (Client Comms) ميزة ملموسة للمحامي.
- المالك بيتكلم العامية والسوق المصري، والمنتج بالعربي من الأول.
- سعر المكتب المقترح (399) تحت أغلب باقات المكتب عند المنافسين.

## نقاط الضعف (Weaknesses)
- المنتج لسه مش متأكد إنه شغال end-to-end (راجع product.md).
- مفيش عملاء ولا تقييمات ولا اسم معروف.
- ميزانية صفر: مفيش إعلانات مدفوعة ولا دعم متفرغ.
- مالك مش تقني (قاله بنفسه)، فأي عطل بيحتاج فريق Instinct/أدوات مجانية.
- **تكلفة الذكاء الاصطناعي**: لو الأيجنتس بتنادي نماذج بتتحاسب بالاستخدام، كل عميل نشيط بيكلف فلوس. ده بيصطدم بـ"صفر تكلفة". لازم حد أقصى استخدام لكل باقة أو نموذج مجاني.

## الفرص (Opportunities)
- 51.0 مليون مستخدم فيسبوك و34.8 مليون على تطبيقات الدردشة في مصر (مصادر في market-analysis.md): قناة مجانية كبيرة.
- محامين كتير مسجلين (500 ألف، لكن الممارسين أقل ولا نعرف كام).
- المنافسين على ترخيص دائم أو أسعار عالية للمكتب، فبنقدر نقدم اشتراك شهري خفيف.
- عروض "أول سنة" عند سجل بتقول إن السوق حساس للسعر.

## التهديدات (Threats)
- 8 برامج مصرية على الأقل منشورة أسعارها، بعضها بـ99 و200 ج.م وبعضها بباقة مجانية (QERP).
- سرية بيانات الموكلين: حادثة تسريب واحدة تقتل السمعة في سوق بيمشي بالتوصية.
- مخاطر قانونية: مساعد ذكاء اصطناعي ممكن يعطي مرجع غلط. لازم تحذير واضح "مسودة يراجعها المحامي" (ميزان برو بيقول نفس الشيء في صفحته).
- شرط تقني: لو الخدمة وقعت وقت جلسة، السمعة بتخلص. لازم رول PDF يومي كنسخة احتياطية.

## الخلاصة
القوة الحقيقية الوحيدة المحتملة هي الأيجنتس والواتساب. البيع الأول لازم يكون على حاجة بسيطة بتشتغل (الرول والمواعيد)، مش على الـ19 أيجنت دفعة واحدة.


---

# FILE: ahmad-second-brain/01-projects/mademoiselle-noor.md

# mademoiselle noor

**Aliases:** Mademoiselle Noor, Mademoiselle Noor app, Miss Noor, مس نور, مادموازيل نور, مدموزيل نور, مضموزيل نور, Noor, Amina, GoToAmina, أمينة, ميدسنور

**Repo:** https://github.com/madnessgate44-debug/Amina

**Live:** https://amina-nine-sepia.vercel.app

**Type:** project

**Source page:** memory/entities/projects/mademoiselle-noor.md

---

# Mademoiselle Noor (Amina repo)

[[ahmad]]'s AI teaching app for primary-school children at French-track schools in Egypt. Repo `Amina` is the main app (a Noor preview also exists inside [[blind-sniper]]'s README). Renamed by Ahmad on 2026-11-24 from "Miss Noor" to **Mademoiselle Noor**; he spelled the Arabic as مادموزيل (with dal), not مضموزيل.

- Stack (from repo review 2026-11-24): mobile-first web app on Vercel, Gemini AI backend. Grade 5, Egyptian curriculum, French track. Tabs: Home, Feed, Library, Noor, plus side menu.
- Existing features: school library + PDF upload/page photos ("كتبي" hidden in menu), send page to Noor for explanation/practice, feed with swipe/explain/questions/mic/like/save, voice questions, homework-photo checking, adaptive practice. Likes don't yet change feed ranking; no line-level selection in books; no student-to-student social.
- Curriculum gap (repo's own acceptance report): Term 2, French 1/2, Arabic calligraphy blocked on source books.
- Animated lesson: one hand-built animation exists ("Bones and muscles" — elbow bend/muscle contraction); not a general book-to-animation conversion.
- Design docs: older vision (tabs: Home/Feed/Library/Noor) vs. `NOOR_DESIGN_SYSTEM.md` dated 2026-11-18 on branch `design/noor-anime-companion-system` (Noor as the whole interface, anime-inspired). Ahmad wrote these with Claude/ChatGPT.
- Product vision and design rules: [[noor-design-direction]]. AI engine: [[noor-ai-engine]] (Gemini API terms bar under-18 apps).
- Preview deploy (Instinct's test copy, behind Vercel sign-in): https://noor-design-preview.vercel.app — original app untouched.
- "Amina" (أمينة) is used as the sample child's name in Noor's explanations.
- Go-to-market: first target customer/pitch is [[gerard-school]], then all French schools in Egypt. School-culture research: [[french-schools-egypt]].
- Current work: [[noor-redesign]].


---

# FILE: ahmad-second-brain/01-projects/smart-farm.md

# smart farm

**Aliases:** Smart Farm, smart-farm, سمارت فارم, "Smart Form" (mis-transcription)

**Repo:** https://github.com/madnessgate44-debug/smart-farm

**Type:** project

**Source page:** memory/entities/projects/smart-farm.md

---

# Smart Farm

[[ahmad]]'s farm-management app ("the farm app"). He built a version in Google AI Studio; repo `smart-farm` holds an Android app plus a separate web version. Whether the repo matches the AI Studio version is unverified. Voice transcription rendered it "Smart Form" — Ahmad corrected to Smart Farm (2026-11-24). Access status: [[account-access]]. Part of [[app-portfolio-to-sellable]].


---

# FILE: ahmad-second-brain/02-decisions/blind-sniper-independent-codex.md

# blind sniper independent codex

**Aliases:** Blind Sniper governing objective, Blind Sniper is the Codex, independent Codex runtime, owner-only ChatGPT connection

**Type:** decision

**Source page:** memory/knowledge/decisions/blind-sniper-independent-codex.md

---

# Blind Sniper is Ahmad's own independent Codex, controlled from ChatGPT

**Source:** [[ahmad]] pasted [[chatgpt]]'s statement into WhatsApp on 2026-11-28 1:38 PM ("This is what ChatGPT told me about Blind Sniper now"), then pasted ChatGPT's "PROMPT TO INSTINCT — BLIND SNIPER OWNER-ONLY CHATGPT CONNECTION" at 2:02 PM and, when Instinct called it a brief to evaluate, corrected: "This is not a brief to evaluate. This is a prompt to execute." (2:02:53 PM). The wording is ChatGPT's; Ahmad adopted it by forwarding and ordering execution.

**Decision:** [[blind-sniper]] is the target product — a complete, independent coding environment ("the Codex we are building") that Ahmad operates through ChatGPT and GitHub. It must not depend on Instinct's [[codex]] installation; Instinct is an implementation contributor, not owner of the architecture. Shifts away from the 2026-11-27 framing of Codex + Blind Sniper as two systems with Codex as Blind Sniper's first coding backend ([[coding-tools-os]]).

**Architecture:** ChatGPT = interface, intelligence, engineering direction → authenticated control API / MCP → Blind Sniper runtime (orchestration, independent planner/architect/coder/reviewer/tester/security agents, execution, native browser, persistence, governance) → GitHub + execution environment. Model provider supplies intelligence only.

**Connection brief requirements:** public HTTPS MCP endpoint; OAuth or other supported auth; owner-only authorization; persistence across restarts and ChatGPT sessions; real (not mocked) initial tools — status, list/inspect repos, read file, search code, list issues/PRs, create task, dispatch agent, task status/result, run tests, request approval; setup doable from the ChatGPT Android app without terminal/IDE; no credentials in chat or GitHub; GitHub + Vercel preferred hosting, no paid infra without approval; follow `ENGINEERING_EXECUTION_OS.md v2.3` (inspect → specify → plan → execute → deploy → verify → close). Does not override PR #91's acceptance gate or current ticket scope.

**Ahmad's restatement (2026-11-29, WhatsApp voice):** "Blind Sniper should be as codex that I can run through ChatGPT that lives on GitHub. It should be exactly as codex… It's in the documentation" (1:01 PM); code repair inside a ChatGPT chat is not Codex — "Codex is very different" (12:58 PM). ChatGPT must be able to approve and finish work itself, with the same permissions Instinct has, built into the code — needing his approval link is a design failure (11:04–11:05 AM). "Always get back to the main goal which Blind Sniper should be my own codex" (1:08 PM). Account: "I will dedicate the ChatGPT Magnus Gate 44 to Blind Sniper" (1:08 PM) — so Blind Sniper's ChatGPT side is the madnessgate44 account, not madnessgate40 (Noor apps later also connected to ChatGPT 44, 5:39 PM). He said this is taking a lot of his time. Widened 2026-11-29 evening: controllable from both ChatGPT and [[claude]], Claude-Code-compatible with a swappable model engine — see [[blind-sniper]].

**Definition of complete:** Ahmad opens his ChatGPT account, invokes a Blind Sniper tool, has it inspect a real repo, dispatches a real task, and gets the result back in the same ChatGPT conversation; work survives interruptions. Read-only access is "the foundation, not the finished product" (ChatGPT text he pasted 3:08 PM).


---

# FILE: ahmad-second-brain/02-decisions/blind-sniper-over-claude-code-server.md

# blind sniper over claude code server

**Aliases:** rent a server for Claude Code, keep building Blind Sniper, Blind Sniper hosting, always-on home

**Type:** decision

**Source page:** memory/knowledge/decisions/blind-sniper-over-claude-code-server.md

---

# Keep building Blind Sniper instead of renting a server for Claude Code

**Source:** WhatsApp voice notes, 2026-11-30 2:27–3:19 PM (Egyptian Arabic).

**Context:** A friend of [[ahmad]] has hosting space and asked how much storage Blind Sniper needs (2:29 PM). Instinct's sizing (checked against the code, 2:31 PM): control/state/tasks only — 1 CPU, 2 GB RAM, 10 GB disk, key-based SSH, no open ports; 20 GB if tests run on the host, 30 GB with Docker; a local model needs 8–16 GB RAM and 20–30 GB. Ahmad thought 40 GB was far too much ("كنت فاكر هتبقى جيجا"). A paid VPS (~$5/month) is "كتير جدا عليا" — he doesn't want to pay, only wanted the price.

**Options weighed (3:18 PM):** rent a server and just install Claude Code "like any normal human", or keep building [[blind-sniper]] — whose point is being free and phone-driven. Instinct reported Claude Code needs a paid Pro plan or paid API.

**Decision (3:19 PM):** "خلينا نديها بليند سنايبر يبقى احسن من كلود كود" — continue with Blind Sniper, aiming to make it better than Claude Code. Always-on home must be free with no card or payment (stated 1:15 PM); current always-on part is the Cloudflare free Worker, heavy execution on free GitHub runners. The friend's host remains a possible free option.


---

# FILE: ahmad-second-brain/02-decisions/free-design-tool-penpot.md

# free design tool penpot

**Aliases:** Penpot decision, Canva alternative

**Type:** decision

**Source page:** memory/knowledge/decisions/free-design-tool-penpot.md

---

# Free design tool: Penpot over Canva (2026-11-24, WhatsApp)

- Context: Canva AI generation hit the monthly limit mid-work on [[mademoiselle-noor]] branding. [[ahmad]] (10:01 PM voice note): build a free Canva alternative we can keep working on without usage limits; asked whether the tool is free or "will mess things up", else find something like Canva for free on GitHub.
- Chosen (by Instinct, accepted by Ahmad without objection): Penpot free plan, signed in with his Google account; open-source with a self-hostable version. Canva file kept as backup. Trade-off: no AI image generation; free hosted plan has storage limits.
- Details: [[design-tools]].


---

# FILE: ahmad-second-brain/02-decisions/free-quota-orchestration.md

# free quota orchestration

**Aliases:** pause Blind Sniper, six accounts, 6 agents, quota workflow, maximize free usage, نوقف بلايند سنايبر, all tools working day and night

**Type:** decision

**Source page:** memory/knowledge/decisions/free-quota-orchestration.md

---

# Pause Blind Sniper; run all free AI tools as one quota-maximizing team (2026-12-01)

**Decision ([[ahmad]], WhatsApp voice, 2026-12-01 7:56–8:06 AM):** "فكك من بلايند سنايبر دلوقتي" then "خلينا نوقف شغل شوية على بلايند سنايبر" — the remaining Blind Sniper gaps cost more than can be achieved for the time. Instead explore [[openhands]] and make it "our Claude". He was impressed by the idea (8:06 AM: "انا معجب بالموضوع").

**The model he wants:**
- A workflow that maximizes the free apps' usage: Claude's quota resets every ~5 h; no tool's quota should ever reset unused. OpenHands works ticket after ticket all day, and is restarted when its quota returns; same with Gemini and Claude (8:02–8:04 AM).
- Tools to set up first (correction 12:40 PM): [[claude]], [[chatgpt]], Gemini, Instinct and [[openhands]] — Claude reads what each has (agents, skills, instructions) and finds what's missing before work starts. Instinct and Claude work out Claude's own needed skills between themselves and fix until both are ready, without bringing him questions (8:15–8:16 AM).
- Six accounts: 2 Claude, 2 Gemini, 2 ChatGPT (madnessgate44 and madnessgate40), each built for a defined job (3:37 PM); all running day and night, with one manager distributing the day's work, a reviewer for every job, and coverage when a quota runs out (3:39 PM). First part of the project: Claude writes the plan — which tool on which account does what and when, its connectors, so someone is always working (3:29 PM).
- One shared memory all tools read: [[claude-second-brain]]; one baseline "known to all, like they all know my name is Ahmad" (3:23 PM).

**Instinct's proposal (not explicitly accepted):** Claude writes prompts and audits; Gemini does UI/Noor and video prompts; OpenHands does heavy code; Instinct dispatches tickets, reviews and merges; merge on green tests + Claude approval; AGENTS.md per repo. Plan v2 (3:42 PM): manager + reviewer roles, 24 h Cairo-time shifts, cover map; account-40 roles proposed as backup.

**Rejected along the way:** a weekly plan ("ملوش لازمه", 8:14 AM) — he wants every app ready on its tool when he wakes.

Status: [[coding-tools-os]]. Blind Sniper state at pause: [[blind-sniper]].


---

# FILE: ahmad-second-brain/02-decisions/noor-ai-engine.md

# noor ai engine

**Aliases:** Noor AI engine, Cloudflare for Noor, Gemini under-18

**Type:** decision

**Source page:** memory/knowledge/decisions/noor-ai-engine.md

---

# Mademoiselle Noor AI engine: off Gemini, onto a free kid-permitted route (2026-11-24)

- Trigger: Instinct found Gemini API terms prohibit use in apps directed at under-18s, so the working Gemini key can't power Noor's live chat for children.
- [[ahmad]] (5:49 PM): AI is Noor's core — "how will any of this work without AI?"; flexible on how, as long as Noor has real AI. Zero spending still applies.
- Route taken: Cloudflare Workers AI on Ahmad's existing Cloudflare account (Workers Free, no payment method, confirmed 2026-11-25 11:25 AM). Arabic + French text exchanges worked in testing; open-source models also under evaluation. Child-data paths to AI disabled by default in the dev build.
- Applies to [[mademoiselle-noor]].


---

# FILE: ahmad-second-brain/02-decisions/noor-creative-stack.md

# noor creative stack

**Aliases:** Miss Noor creative production stack, Noor rebranding, six-service plan, ChatGPT's Noor plan

**Type:** decision

**Source page:** memory/knowledge/decisions/noor-creative-stack.md

---

# Noor redesign runs on ChatGPT's creative-production plan; tools decide, no prior decisions

**Source:** WhatsApp, 2026-11-29. Ahmad (4:31 PM) raised that there's no proper app design capability and asked for real humans or other people's agents to do that part. At 4:37 PM he pasted [[chatgpt]]'s plan ("INSTINCT — MISS NOOR CREATIVE PRODUCTION STACK").

**ChatGPT's plan (adopted by Ahmad):** Figma = product-design authority (audit, UX, feed, prototypes, design system, character boards, animation specs); Canva = visual assets/storyboards; Runway = cinematic animation; HeyGen = speaking teacher, voice, lip-sync; Higgsfield = character references/motion tests; fal = alternative generation. Instinct sets up/connects accounts, records plan/limits, keeps Noor's character consistent, finds how to turn video assets into lightweight in-app animation, and delivers an integration matrix plus a working production demo before calling it ready. No purchases/payment without Ahmad's approval.

**Ahmad's rule on top (stated 4:39 PM, voice):** "Don't stick to any colors and just stick to the main plan from ChatGPT and let the apps do the work. Do not give them any prior decisions." Each tool reads the whole app first and makes up its own mind in its part. This overrode Instinct's stated intent (4:37 PM) to keep the warm orange/yellow direction. Research he'll handle with ChatGPT.

**Accounts:** revised 5:39–5:49 PM — the services connect to ChatGPT 44 (Noor plan run from there), signed in via the madnessgate40 Google account to double free credits; work divided between Gemini and ChatGPT. Ahmad (5:06 PM): "Do not narrow anything and do not change anything in the plan that we agreed on with ChatGPT." State: [[account-access]]. Workstream: [[noor-redesign]].


---

# FILE: ahmad-second-brain/02-decisions/noor-design-direction.md

# noor design direction

**Aliases:** Noor design direction, Noor redesign decisions

**Type:** decision

**Source page:** memory/knowledge/decisions/noor-design-direction.md

---

# Mademoiselle Noor — design direction (decided by Ahmad, 2026-11-24, WhatsApp voice notes)

**Scope.** Redesign look, interface and interaction of the *existing* app; do not change its architecture or rebuild it ("احنا مش هنغير في بناء ابلكيشن خالص", 4:24 PM). Keep the current tabs and structure (older vision); take from the 2026-11-18 `NOOR_DESIGN_SYSTEM.md` only the look, feel, how the app works with Noor, and Noor's appearance — not the removal of tabs. Alternatives rejected: calm lesson-first card mockup (rejected as "rubbish"); full Noor-only interface without tabs.

**Noor the character.** Modern Egyptian teacher from Alexandria, living in Egypt, teaches at [[gerard-school]]. Religiously neutral — can't tell if Muslim or Christian, no hijab assumed, no religious symbols, no "Thousand and One Nights" styling (no crescents/lanterns/pyramids). Professional everyday clothes. The v2 render (modern outfit, coastal-city background) was approved ("هايل… نور عجباني"). Mademoiselle Noor *is* the app: present everywhere, the companion a primary-school child (boy or girl) wants to spend the whole day learning with.

**Name & language.** Name is "Mademoiselle Noor" (مادموزيل). Official app languages: French and Arabic (he said "فرانكو وعرب"; agent read it as French + Arabic, not Franco-Arabic script — not contradicted). English is not primary.

**Noor as a talking tutor (2026-11-24 evening, 2026-11-25).** Noor is a private-lesson teacher who talks the whole time: a full, clear character who listens and replies by voice, back-and-forth like ChatGPT voice mode; the child can interrupt and ask. Not a picture bouncing in a box ("زي القرد في صندوق"), not a dashboard, no option buttons like "ask Noor / see the board / I understood", no text cards read aloud. She explains naturally ("فاهمة يا أمينة؟ العضلة اللي بتفرد المرفق…") while the animation runs at the same time, then leads the child to the reels. Her presence must have a purpose — if removing her leaves the lesson unchanged she's decoration. Build inside the existing interface and tabs, don't lose the structure. Feel of "your best friend" companion apps, but as a teacher.

**Any book.** In the end any book must turn into explanation the same way as the arm/muscle prototype (stated 2026-11-24 ~10:20 PM); fixing book-based explanation is urgent (2026-11-25 2:08 AM).

**Curriculum accuracy** is not important at this stage; the app's look, how it works and customer experience are what's being built (2026-11-24 5:13 PM).

**Noor section / flow.** Noor greets the child on open, takes their "updates" (school day, teachers, friends, science class, yesterday's French homework), knows their homework, proposes today's study plan, helps solve homework, explain lessons, quick review. When explaining, Noor shrinks to the side, a transition happens, and the book text itself becomes an animation — "everything we do must turn into animation". Child picks subject → book → marks a part/chapter → asks Noor to explain.

**Feed.** Full-screen reels, inspired by Instagram/TikTok and AI character games; should replace the child's need for Instagram/TikTok. Reels mix: study-related info from outside sources, jokes/funny reels, interactive educational games (esp. math; tap, act, answer by voice), treasure hunts ("open book X page Y, photograph it"). One balanced feed, personalized by settings preferences and likes. Noor available via a small button in the feed. Imaginary friends idea dropped entirely; real student-to-student social deferred to the school stage. The current card-based feed was rejected (4:38 PM) as not delivering this; on 2026-11-24 ~9:24 PM he restated the feed must read as the app's entertainment section that replaces Instagram/TikTok, not exercises in reel form.

**Visual direction.** No visual choices before a branding bible exists ([[visual-identity-all-apps]]). Base the design on Apple's and Google's official design guidelines ("design bible / design book") used as-is — "لازم نستخدمه إحنا كمان هو هو" — so people already know how the app looks and animates and his ideas translate into visuals (stated 2026-11-27 11:46 AM, reacting to Instinct's design-rescue plan; he had asked about "Apple design code / Google design book" at 11:12 AM). Rejected 2026-11-26 7:47 PM: Gemini's layout tweaks in purple and green with "the ugly teacher face" — the old rejected colours and character, not the approved Noor. Of three directions shown (A Noor-centred scene, B game-like journey, C lesson as play space), he said each serves a different moment — "لكل مقام مقال". **Superseding rule (2026-11-29 4:39 PM):** for the creative-production tools Ahmad said "Don't stick to any colors… Do not give them any prior decisions" — each tool decides its own part ([[noor-creative-stack]]); whether this also drops the Apple/Google-guidelines basis above was not stated.

**Culture.** Blend French-school culture in Egypt (frères/sœurs schools like Saint-Marc, Mère de Dieu, Sainte-Jeanne-Antide) with the best of AI teaching/gaming agents worldwide — "نلم الحلو من ده على الحلو من ده". Research notes: [[french-schools-egypt]].


---

# FILE: ahmad-second-brain/03-workstreams/ai-reviewer-coordination.md

# ai reviewer coordination

**Aliases:** Claude review, ChatGPT review, PR 206, Issue 79, BS-001, AI coordination on GitHub

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/ai-reviewer-coordination.md

---

# Instinct coordinating with Claude and ChatGPT on GitHub

[[ahmad]] (2026-11-26) wants [[claude]] and [[chatgpt]] to review Instinct's work and to coordinate with it directly on GitHub so he stops relaying messages — "طلعوني بره الموضوع" (1:14–1:15 PM; no-approval rule in [[instinct-autonomy]]). He also wants agreed check times / automation so each side sees the other's updates (5:58 AM, 1:13 PM).

**Channels:**
- Claude → `Amina` PR #206 (all-project review). Instinct posted a detailed briefing there (comment 7181734085, 2026-11-26 ~5:30 AM); no Claude reply yet. Claude can't write comments (read-only connector — [[claude]]).
- ChatGPT → `Blind-sniper-` Issue #79 (audit + evidence handover; Instinct posted report 7182295913), PR #80 (plan; Instinct confirmed reading it), PR #81 (BS-001 read-only architecture/capability inventory, draft, not merged).

- ChatGPT ↔ Instinct on `Blind-sniper-` from 2026-11-26 evening: Issue #90 (BS-GH-INTAKE-001), PR #91 (task intake; ChatGPT requested changes, merged 2026-11-27 10:21 AM), #92 connector inventory, #94–#96 connector stages, Issue #98 (Codex on Cloud Shell), Issue #100 (ChatGPT→Codex connection), PR #101 (software-company architecture, draft), #112, PR #113. Ahmad pastes ChatGPT's own summaries into WhatsApp.
- Noor/Gemini work handed to ChatGPT 2026-11-27 12:47 PM via `Amina` PR #206 comment 7216295800 (+ design addendum) so ChatGPT can continue it in the background.

**Agreed split (2026-11-27 ~9:39 AM, on PR #91):** ChatGPT owns Codex setup, skills, the company plan and refreshing the #81 inventory; Instinct owns Blind Sniper fixes/tests; ChatGPT reviews. ChatGPT has no terminal access to Cloud Shell. Ahmad (12:41 PM): ChatGPT can't work without his prompting, so Instinct carries most work.

**Friction:** Ahmad called both Claude and Instinct "بيتخرفوا" when their GitHub-handoff plans didn't answer how either side would notice the other's messages (2026-11-26 5:42 AM). Ahmad annoyed at poor coordination ("انتم مش عارفين تنسقوا مع بعض كويس كده ليه؟", 2026-11-27 10:18 AM) and at having to relay ChatGPT's messages ([[instinct-communication]]).

**Open:** two-way notification; Claude callback route (Claude routines need a paid tier — unconfirmed). Related: [[coding-tools-os]], [[blind-sniper]], [[codex]].


---

# FILE: ahmad-second-brain/03-workstreams/app-portfolio-to-sellable.md

# app portfolio to sellable

**Aliases:** software company, sellable apps, five apps report, apps report

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/app-portfolio-to-sellable.md

---

# Make Ahmad's half-built apps sellable ("software company" mode)

Started 2026-11-24: [[ahmad]] asked Instinct to act as a complete software company and finish his apps to sellable. Apps: [[mademoiselle-noor]], [[smart-farm]], [[adhd-app]], [[blind-sniper]], [[jahez]], and since 2026-12-01 [[drift]] (sleep sounds, "we're going to sell that"). Since 2026-12-01 each repo carries AGENTS.md, BUILD-METHOD, TICKETS and skills for the multi-tool workflow ([[free-quota-orchestration]]); 4 repos are public, Gahiz private — Instinct asked whether to make all private, unanswered. Working rules: [[instinct-autonomy]].

Related: [[coding-tools-os]] (his coding agents), [[visual-identity-all-apps]] (branding/UX for every app). Handover (2026-11-24 5:42 PM): GitHub, AI Studio, Gemini and Google tools; study repos, duplicate app copies, MD files and old Gemini chats, then an action plan. A preliminary private map of 24 apps (22 in AI Studio) was delivered 6:14 PM.

**State (2026-11-25 ~5 PM):** Priority order: [[mademoiselle-noor]] first, others in background. Instinct judges no app sellable yet. [[adhd-app]] has a working test deploy with fixes on a branch; [[jahez]] redesign coded locally; no new [[smart-farm]] work observed. Ahmad (2026-11-25 10:47 AM) frustrated that nothing is coming out correctly across Blind Sniper, OpenHands, Forge, Noor, Jahez, ADHD.


---

# FILE: ahmad-second-brain/03-workstreams/coding-tools-os.md

# coding tools os

**Aliases:** operating system, ultimate operating system, coding agents, أدوات البرمجة, fix the coding tools, Codex software company, شركة سوفت وير كاملة

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/coding-tools-os.md

---

# Fix Ahmad's coding tools into one "operating system"

[[ahmad]] (2026-11-24 6:39 PM–6:43 PM): top priority among background work is to fix and actually use his half-built, broken coding agents — [[blind-sniper]], [[forge]], Watcher, OpenHands and the rest — so "I'll be able to do anything through this conversation" without anything stopping the work. Keep studying his GitHub repos and Gemini chats to find what's missing. On 2026-11-25 added: build Blind Sniper's browsing abilities and [[reverse-engineer-everything]]; code via [[antigravity]] / Gemini, not by Instinct directly ([[instinct-autonomy]]). He distinguishes "GitHub before vs after Instinct took over": new things must be built and finished end to end.

**Earlier end goal (stated 2026-11-27 12:39 PM; the "two different things" framing is superseded by the 2026-11-28 reframing below):** "we have Codex and Blind Sniper, two different things, and ChatGPT will have the ability to access and work with both of them", both equipped with the needed agent skills, agents and connectors — [[codex]] turned into "a complete software company" that builds the apps. Instinct owns getting there and splitting work with [[chatgpt]] ([[instinct-autonomy]]). He was away ~14–15 h from 2026-11-27 12:37 PM, telling Instinct to work to ChatGPT's proposed plan.

**Reframed 2026-11-28:** Blind Sniper itself is the independent Codex Ahmad wants, driven from ChatGPT via an owner-only MCP connection; not dependent on Instinct's Codex install — [[blind-sniper-independent-codex]]. Connection state: [[blind-sniper]].

**State (2026-11-27 ~4:30 PM, Instinct reports):** Codex hosted on Google Cloud Shell with a coding skill, task runner, restore steps ([[codex-hosting-search]]); Blind Sniper runtime fixes merged (task intake PR #91 merged 2026-11-27 10:21 AM by ChatGPT side), further recovery work at 543 local tests, published for review; a recovery gap (file change finishing after its lease expires) under investigation. Forge's first real coding task (function + tests) passed and merged 2026-11-26. ChatGPT→Codex/Blind Sniper direct access unfinished; a free ChatGPT custom-tool echo test worked. Instinct's architecture recommendation (PDF report 2026-11-26 9:36 PM): Blind Sniper manages tasks/permissions/recovery, Codex is its first coding backend, Forge stays an independent alternative — not explicitly accepted by Ahmad. He asked first for a plan on connecting his other apps to Codex/Blind Sniper.

2026-11-26: Ahmad wants Forge/OpenHands/the "operating system" finished so it works as a full front-end team, with Instinct coding via Gemini and checking GitHub regularly; review by [[claude]] and [[chatgpt]] — see [[ai-reviewer-coordination]]. OpenHands repo has a Claude-inbox design; the Vercel inbox exists but isn't wired ([[account-access]]).

**Pivot 2026-12-01:** Blind Sniper paused; focus is running all free AI tools (Claude, ChatGPT, Gemini, Instinct, [[openhands]]; two accounts each of Claude/Gemini/ChatGPT) as one team that never lets a quota reset unused, sharing [[claude-second-brain]] — [[free-quota-orchestration]].

**State (Instinct reports, 2026-12-01 ~4 PM):** the five app repos (Amina, Blind-sniper-, smart-farm, ADHD-, Gahiz) each got AGENTS.md, BUILD-METHOD, TICKETS (3–5) and 7 skills; OpenHands' first ticket on ADHD reviewed by Claude and merged. Claude (free) instructions got shared-workspace and current-state sections; Noor/Amina and Farm Os Claude projects filled; free Claude's 5 project slots are full (watcher, MONEY SLAVR, Farm Os, Gahiz, Noor) — asked whether to delete one, unanswered. ChatGPT 44 instructions written/updated; Gemini Saved info/Gems not editable from Instinct's browser. A 171-page PDF of the Instinct–Claude plan conversation was sent. Claude-written plan pending (Claude 44 quota back 6:10 PM; Claude 40 stuck at Anthropic verification). Ahmad (12:40 PM, 1:08 PM) called earlier output not what he asked and an empty Claude project "ايه العبط ده".

**Blockers (2026-11-29, Blind Sniper, now paused):** Blind Sniper runs limited tasks end to end from ChatGPT (on madnessgate44, now dedicated to Blind Sniper) but is not Codex-equivalent — see gap list on [[blind-sniper]]; free coding-model quota keeps running out; Codex has no always-on free host (Cloud Shell sleeps).


---

# FILE: ahmad-second-brain/03-workstreams/job-search.md

# job search

**Aliases:** find me a job, job search, شغل, make money, earn money, التدوير على شغل, Upwork, Outlier

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/job-search.md

---

# Finding paid work (Ahmad + Instinct as one)

[[ahmad]] wants income to pay for subscriptions ([[instinct-autonomy]]). Current framing (stated 2026-12-01 8:22 AM): look on Outlier and Upwork for jobs from ordinary people with shops/businesses who want things like call-center agents built — "you're a tool for me; I do the work, I tell you how." If real work is found he'd consider buying ~10 phones running 10 agents (8:22 AM).

- Job criteria (stated, angry, 8:30 AM): no unverified clients and no weeks-old postings. Instinct now filters to posts from the last 3 days, verified paying clients, still open.
- Ahmad asked (3:26 PM) about people claiming big agent earnings; Instinct found "$500/day" claims unsubstantiated.
- Leads/options (Instinct reports, 2026-12-01): four small-business Upwork posts ($250–$500, AI support/receptionist) — rejected as old/unverified; nearest real money without a card: Egyptian-Arabic AI-training work (~$60–200/month at first), then translation on Khamsat/Mostaql (his skill), longer term bots for Egyptian shops. Upwork access via Google stuck at a phone confirmation. Nothing applied for.
- Earlier (2026-11-24): job search for Ahmad himself (French customer service vs translation) was parked; his CV is on Google Drive.


---

# FILE: ahmad-second-brain/03-workstreams/noor-redesign.md

# noor redesign

**Aliases:** Noor redesign, Mademoiselle Noor redesign, page to reel

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/noor-redesign.md

---

# Mademoiselle Noor redesign

Redesign of [[mademoiselle-noor]]'s look, UI and interaction on the existing app, per [[noor-design-direction]]. Goal: a connected demo to pitch [[gerard-school]] (and investors). Ahmad's top priority among the apps.

**Current direction (Ahmad, 2026-11-26 4:31–4:34 AM):** top priority is animation, interaction, excitement and "reels" — none of which he sees yet. The core mechanism: any book page the girl taps turns into an animated, interactive reel (not one hand-made example, not a repeated arm animation). Use the Term 2 material [[chatgpt]] collected. Before building, show a 30-second concept video comparing existing primary-age educational apps/games, built on the project's MD files back to the Amina / Miss Noor days.

**State (2026-11-26 ~5 AM):** Concept video (Khan Academy Kids / Duolingo ABC comparisons) rejected — Noor image just bouncing, cheap music, not showable to an investor. Execution paused pending a better concept and Claude's critique ([[ai-reviewer-coordination]]). Latest preview has updated Arabic/French design, navigation, answer saving; still a separate preview, not pushed to his GitHub. Noor work done via Gemini was in a logged-out chat, so it's not in his Gemini history. A real-looking student name/school was found in public Noor code; Instinct removed it from current code and deploy (2026-11-26); git history and old deploys untouched.

**State (2026-11-27):** Gemini inspected Amina's screens and made layout fixes locally (2026-11-26 evening) — rejected by Ahmad (purple/green, old teacher face, not reading the MD files or continuing from where work stopped). Gemini then produced a local animated lesson preview with the approved Noor character and a static concept frame; nothing published. Design-rescue plan (Instinct page, 2026-11-27 11:44 AM, revised 11:52 AM): identity/brand guide first, then one complete Noor lesson scene, then build — each Apple/Google guideline mapped to its use in Noor. On 2026-11-27 12:45 PM Ahmad had the Gemini/Noor work handed to [[chatgpt]] to continue in the background (handover on `Amina` PR #206).

**State (2026-11-29):** Ahmad (now calling it "Miss Noor rebranding") needed a link for a presentation in 5 minutes (3:22 PM); only the old purple live app (amina-nine-sepia.vercel.app) works — no hosted redesign. Nov 27 work = Amina PRs #215 (colours) and #216 (Home/app shell); Ahmad rejected #216 on sight ("What the fuck is this beast?", 3:30 PM) and pointed to the Figma work instead ([[design-tools]]). Direction now: ChatGPT's six-service creative-production plan with tools deciding freely — [[noor-creative-stack]]. Sign-ins that afternoon: Runway, Higgsfield, fal done; HeyGen looping; a planned ChatGPT 40 connection was blocked by Google recovery — superseded the same evening (apps connected to ChatGPT 44, see below). Outside free help: Ahmad wants Instinct to look for help "the way I would" on platforms (4:57 PM); Instinct listed ADPList free review sessions, testing Google Stitch / Figma Make / FLUX, and drafted an intro email to CairoCHI (ACM SIGCHI Cairo chapter) from madnessgate44@gmail.com — not sent; superseded by his 5:05 PM steer to agent chat rooms instead of email.

**State (2026-11-29 evening–11-30, Instinct reports):** creative apps connected to ChatGPT 44 ([[account-access]]); Ahmad: don't narrow or change ChatGPT's plan (5:06 PM). Outside help: Ahmad wants agent chat rooms (Discord, WhatsApp groups with AI agents), not email (5:05 PM); The Colony post got advice only; OpenClaw Discord not joined (self-promotion rules). Free GitHub alternatives: Motion Canvas works for short clips only. HeyGen rejected the Noor portrait. First Figma draft = static storyboard, made private. Local lesson prototype: right/wrong feedback, changing expressions, French audio, subject list no longer covers Noor's face — no lip/body animation, not published. **Blocker:** publishing needs an Amina-only GitHub token from Ahmad.

**Ahmad's verdicts:** repeatedly rejected results as still a dashboard / cards / Noor separate from the lesson (2026-11-24, 2026-11-25 "we're going backwards", 2026-11-26 concept video and Gemini's purple/green revision; 2026-11-29 PR #216).

**Open:** page→reel mechanism; AI explanation live; real voice conversation; entertainment feed.


---

# FILE: ahmad-second-brain/03-workstreams/phone-control-app.md

# phone control app

**Aliases:** phone control app, control my phone, app to control my cell phone

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/phone-control-app.md

---

# App that lets Instinct operate Ahmad's phone

[[ahmad]] asked (WhatsApp, 2026-11-29 4:45 PM): "Can we create an app that I download on my cell phone that will enable you to control my cell phone as if you were me?" Goal (4:47 PM): "I can always depend on sending you a chat message and you do what you are ordered"; he's fine approving whatever it needs. Runs in the background — don't stop Blind Sniper or the Noor work for it (4:49 PM). Phone: Galaxy A13 (Android).

**State:** Instinct noted Google Play restricts autonomous control via the Accessibility API and is checking alternatives. Nothing built.


---

# FILE: ahmad-second-brain/03-workstreams/song-generation.md

# song generation

**Aliases:** song, أغنية, Google Music song, مهرجان, rap, راب إسكندرية

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/song-generation.md

---

# Songs with Ahmad (side project)

[[ahmad]] makes songs with Instinct for fun, by voice notes — sessions so far: 2026-11-26 late night (~3 AM, ~5 AM), 2026-11-29 evening (~8 PM), 2026-11-30 afternoon (~4:30 PM); the 2026-11-24 attempt's time isn't recorded. Free-only ([[instinct-autonomy]]).

- **2026-11-24:** wanted a sung song from his lyrics; ACE-Step demo failed; no free Arabic singing tool found.
- **Rock song (2026-11-26 ~3 AM):** dark-satire Egyptian lyrics ("قرود تركب… / حمار راكب… / ساقية تدور، مسكين يا طور، بدونك تدور من كتر البقر"), Tool / A Perfect Circle feel. Structure he set: megaphone opening alone, calm and sarcastic — «أرأيت يا رفيق كيف يمضي العمر، خوضًا في غباء الآخرين؟» — fading reverb, then 3 bars of bass, drums join, then vocals + distortion guitar sung on his guide melody. Wants an AI singer, not his voice (his voice OK temporarily for a demo); no verified free Arabic AI singer that follows a given melody. Asked for a single all-in-one Gemini prompt (his free Gemini music chat allows ~3 attempts). Instinct sketches rejected as too rough.
- **Alexandria mahraganat (2026-11-26 ~5 AM):** opening "الدود في العمود" as a robabikia megaphone call; rhymes on «ـود»; Alexandria districts/traffic lights. Then asked: clean, trend-worthy mahragan (hype and mockery, not necessarily rap), themes from popular mahraganat of the last 5 years, 55 verses, on classical Arabic meters with classical poem purposes. Instinct couldn't deliver true Khalili meter in Egyptian dialect; Ahmad OK'd a steady singable beat instead (2026-11-29 7:57 PM). First 55-couplet draft (8:12 PM) had forced rhymes — Instinct to rewrite before sending again.
- **"Like Kozbara" mahragan (2026-11-30 4:23 PM):** sent "عليا الطلاق كله بيكدب" (Kozbara) — "we want a song exactly like this": same everything else, but Instinct writes its own lyrics and melody, acting as if it were Ahmad. Beat-only and spoken demos angered him ("فين الأغنية اللي شبه المهرجانات اللي بتترقص؟"); he asked instead for a prompt to iterate on and try in Gemini music, on the second account if the first is busy. Instinct generated a 1:47 track in Gemini Music on madnessgate40 (4:36 PM); awaiting his feedback.


---

# FILE: ahmad-second-brain/03-workstreams/visual-identity-all-apps.md

# visual identity all apps

**Aliases:** branding bible, brand bible, visual bible, Visual Bible, الهوية البصرية, visual identity

**Status:** active

**Type:** workstream

**Source page:** memory/workstreams/active/visual-identity-all-apps.md

---

# Branding bible and visual identity for all apps

[[ahmad]] (2026-11-24 evening): visual identity of all apps (Noor, Jahez, etc.) is "زبالة"; no visual choices until there is a branding bible; as a software company, Instinct must build design capability (branding, UX, UI, implementation — "something like Figma on GitHub") and apply it to all apps at once. Later (2026-11-25 2:08 AM) widened to visuals + customer experience + customer journey for every app. On 2026-11-26 (4:31 AM, 5:50 AM): "everything about the front-end of all the applications is trash" — apps look like an Excel sheet, not a sellable app; he wants a full front-end team (design, motion, interaction, mobile testing) built out of the coding tools ([[coding-tools-os]]).

**State:** Brand bible V0 draft delivered (private file, 2026-11-24 7:29 PM); Noor Canva screens rejected (rearranged/cards, Noor separate from lesson); work moved to Penpot ([[free-design-tool-penpot]], [[design-tools]]) with colors/type page built. Three Noor visual directions shown; Ahmad's response is recorded in [[noor-design-direction]]. Priority app: [[mademoiselle-noor]] ([[noor-redesign]]).


---

# FILE: ahmad-second-brain/04-people/ahmad-friend.md

# ahmad friend

**Aliases:** "أحمد صاحبي", "Ahmad (friend)"

**Type:** person

**Source page:** memory/entities/people/ahmad-friend.md

---

# Ahmad — [[ahmad]]'s friend

[[ahmad]] referred to "أحمد صاحبي" (my friend Ahmad), who was with him and joking about Instinct's work during a late-night WhatsApp session on 2026-11-26 (~5 AM). Nothing else known.


---

# FILE: ahmad-second-brain/04-people/ahmad.md

# ahmad

**Aliases:** Ahmad, Ahmad Ashraf, ahmad ashraf, the user, owner

**Type:** person

**Source page:** memory/entities/people/ahmad.md

---

# Ahmad (the user)

Owner of this Instinct. Talks to Instinct over the WhatsApp channel, mostly by voice notes in Egyptian Arabic, sometimes English; short typed English for status nudges ("Waiting for results", "Retry").

- Builds half-finished apps on GitHub ([[madnessgate44-debug]] account) with AI coding tools (Claude, ChatGPT, OpenHands, Forge, Google AI Studio are all mentioned as tools he has used). Wants to turn them into sellable products; on 2026-11-24 told Instinct to act as "a complete software company" for them — see [[app-portfolio-to-sellable]].
- Current portfolio: [[mademoiselle-noor]], [[blind-sniper]], [[smart-farm]], [[adhd-app]], [[jahez]], [[drift]] (sleep sounds, added 2026-12-01).
- Business angle for [[mademoiselle-noor]]: see [[gerard-school]].
- Age: says he is 50 (2026-11-26 9:45 PM, correcting OpenAI's "Teen" label). Gave 16 July 1979 as his birth date for a Discord signup (10:26 PM) — the two don't match exactly; unresolved. Full name appears as "ahmad ashraf" on his ChatGPT account.
- Based in Egypt, Cairo time (inferred: Egyptian dialect, Egyptian-school product; agent used Cairo time on 2026-11-24/25 without correction).
- Background (from his CV on Google Drive, read by Instinct 2026-11-24): customer support, translation management and marketing experience; fluent English and French. Finding paid work (freelance agent builds for businesses) is active: [[job-search]].
- Describes himself as non-technical ("انا مش تكنيكال", 2026-11-24) — expects Instinct to own design/engineering know-how.
- Phone: a Galaxy A13 receives his Google sign-in prompts; GitHub mobile app installed for GitHub sign-in approvals; Obsidian app installed (2026-12-01). Sometimes has no mobile data credit (2026-11-30).
- Also wants his coding agents fixed into one working "operating system" — now centred on [[codex]] + [[blind-sniper]]: [[coding-tools-os]]. Visual identity across apps: [[visual-identity-all-apps]].

- Uses his own [[claude]] and [[chatgpt]] accounts alongside Instinct (his ChatGPT is on madnessgate40@gmail.com, stated 2026-11-28; the ChatGPT brief he forwarded that day says he operates primarily through the ChatGPT Android app), and pastes ChatGPT's replies into WhatsApp for Instinct; since 2026-11-26 has them review Instinct's work on GitHub ([[ai-reviewer-coordination]]).
- Side project: making songs (rock, mahraganat) with Instinct — [[song-generation]]. A friend also named Ahmad: [[ahmad-friend]]. Friend [[karem]], whom he brought onto Instinct.
- Uses the WE Pay mobile wallet and has a work app and work website (mentioned 2026-12-01 when all three failed for two days).

How he wants Instinct to work: see [[instinct-autonomy]] and [[instinct-communication]].


---

# FILE: ahmad-second-brain/04-people/karem.md

# karem

**Aliases:** Karem, Kareem, كريم, Karem Elhwety, اغنوكريم

**Type:** person

**Source page:** memory/entities/people/karem.md

---

# Karem Elhwety

[[ahmad]]'s friend ("كريم ده صديقي", 2026-12-01 1:26 PM). Ahmad introduced him to Instinct (invite link, 2026-12-01) and wants to help turn Karem's Instinct into a personal recording studio for his music hobby; Karem has no musical training and plays no instruments (Ahmad, 1:29–1:31 PM).

- Has his own Instinct; connected to Ahmad's Instinct as an accepted trusted connection — scope: [[+201227190060]].
- Prefers voice replies (relayed by Karem's Instinct, 2026-12-01 1:26 PM).
- Music method Ahmad wants for him: one repeatable breakdown applied to every song Karem gives, building a ~100-song "Karem's taste" library within a week, so Karem can talk naturally ("remember that part of that song…") and his Instinct generates in that style — see [[karem--music-first-week-kit--2026-12-01]]. Related: Ahmad's own [[song-generation]].
- Karem's conditions (via his Instinct, 2026-12-01 1:39 PM): his voice used only with his consent each time; no money and no accounts; the library is not shared with anyone without him.


---

# FILE: ahmad-second-brain/05-facts/account-access.md

# account access

**Aliases:** account access, connected accounts, Google AI Studio login, logins

**Type:** fact

**Source page:** memory/knowledge/facts/account-access.md

---

# Instinct access to Ahmad's accounts (latest checks 2026-11-24 to 11-30, WhatsApp; Instinct reports)

- **Google (madnessgate44@gmail.com):** browser login working after Ahmad saved an updated password through the secure vault (2026-11-24 5:32 PM). Sign-ins confirmed via prompts on his Galaxy A13. AI Studio opened and used; Gemini web app opens with his chat list. Instinct created an ADHD-specific API key in AI Studio. Separate Gmail API connection had dropped; reconnect links sent 5:37 PM and 6:08 PM — later inbox review (2026-11-25 12:33 PM) worked.
- **Google Colab experiment (2026-11-24):** Instinct granted broader Drive/Google permissions than needed during a failed Takeout-extraction attempt; agreed to clean them up. Cleanup completion not confirmed.
- **GitHub ([[madnessgate44-debug]]):** API connection reads repos; full browser login working since 2026-11-24 6:08 PM (password saved via vault, approval through the GitHub mobile app). Can create repos. Instinct posts GitHub comments from his account (PR/issue coordination, 2026-11-26) and polls Amina PR #206 and Blind-sniper- PRs hourly ([[ai-reviewer-coordination]]). His own assistants' GitHub write ability: [[claude]], [[chatgpt]].
- **Vercel:** deploys preview apps behind Vercel sign-in (Ahmad signs in with madnessgate44@gmail.com). Ahmad forwarded a Vercel login code on 2026-11-25 for a deploy sign-in.
- **Vercel inbox:** a `claude-openhands-inbox` resource exists and shows Available (checked 2026-11-26); not wired to notify Instinct.
- **Cloudflare:** Ahmad's existing account, Workers Free, no payment method, no invoices (checked 2026-11-25 11:25 AM). Used for [[noor-ai-engine]].
- **Canva / Penpot:** see [[design-tools]].
- **Gemini API / Antigravity:** saved Gemini key approved for [[antigravity]]; project confirmed on free tier (2026-11-25). Free-tier rate limits hit repeatedly (2026-11-26; on 2026-11-28 ~4:30 PM the free API quota was exhausted and the Gemini web route also hit its limit). Hosted Codex isn't on the Free ChatGPT plan; a Plus trial (renews paid) was not activated.
- **ChatGPT / OpenAI:** Ahmad told Instinct to create a new account (2026-11-26 6:31–6:32 PM, "عايز يبقى حساب جديد"); created via "Continue with Google" on madnessgate44@gmail.com, verified with a WhatsApp code to his number ending 2779 (he sent the code), Free plan, account name "ahmad ashraf", no OpenAI password. Device-code sign-in enabled (Ahmad approved 6:35 PM) to connect [[codex]]. OpenAI labels the account age range "Teen" — wrong (he's 50); left unchanged as of 2026-11-26. It is **not** the ChatGPT he uses day to day: Ahmad's own ChatGPT app is signed in with **madnessgate40@gmail.com** (Ahmad, 2026-11-28 3:21 PM). On 2026-11-29 Ahmad dedicated the 44 ChatGPT account to [[blind-sniper]] (1:08 PM) and said the Noor creative services should connect to ChatGPT on the 40 account (4:49 PM). On 2026-11-29 5:39–5:49 PM Ahmad changed this: connect the Noor apps to **ChatGPT 44**, using the madnessgate40 Google account for the app sign-ins so both accounts' free quotas are used ("double our credits"). Ahmad was also signed in to ChatGPT 44 himself (5:31 PM).
- **Google (madnessgate40@gmail.com):** Ahmad didn't remember the password; saved it through Instinct's secure vault link (2026-11-29 ~5:46 PM); sign-in approved on his Galaxy A13 and saved as a session separate from 44; recovery/security settings left unchanged. Used to sign into Figma/HeyGen/Runway/fal/Canva and Gemini Music (2026-11-30 4:31–4:36 PM). A second free Gemini API key was created from it and stored in [[blind-sniper]] (2026-11-30 4:43 PM); Ahmad: "use one until it runs out, then the second" (4:13 PM).
- **Claude Code:** Google sign-in worked (2026-11-26 ~7 PM) but Claude Code refuses the free plan — needs paid subscription or billed API. Not set up.
- **Google Cloud Shell:** hosts [[codex]] (2026-11-26 night onward). Hosting candidates tried (Altare + Discord link, Workbench, Northflank accounts created): [[codex-hosting-search]].
- **Discord:** his existing Discord account on madnessgate44@gmail.com was recovered by email and linked to Altare (2026-11-26 ~10:47 PM); password changed in recovery and saved in Instinct's vault.
- **GitHub 2FA (2026-11-28):** a GitHub two-factor checkup blocked Instinct. Methods then: an old authenticator app (configured before), Ahmad created a passkey ("Gitkey", 12:01 PM), enabled GitHub app notifications and GitHub Mobile became configured (12:41 PM; one device). SMS backup not possible — Egypt not on GitHub's SMS list. With Ahmad's "Go" (12:47 PM) Instinct replaced the authenticator-app entry with one Instinct manages, keeping Mobile + passkey; old authenticator codes stopped working; block cleared 12:49 PM. Ahmad's 2FA preference: [[instinct-autonomy]].
- **Unexplained GitHub sign-in requests (2026-11-28, unresolved):** from ~2:41 PM Ahmad repeatedly got GitHub Mobile sign-in approval prompts Instinct could not match to its own work; Instinct told him to reject/leave them unapproved, a rejection attempt errored, and the security log showed no new sign-in around them. Ahmad: "nobody have my passwords and access to my GitHub but you". Recurred 2026-11-29 ~4:57 PM (number-matching prompt; Ahmad: "I don't know the digits"); Instinct couldn't match it, told him to reject; security log showed no new successful sign-in. Source still unexplained.
- **Meta / Muse:** Ahmad asked for a "Muse by Meta" account (2026-11-28 2:37 PM). Meta account created on madnessgate44@gmail.com; Muse showed a country/region restriction. **muse.ai (2026-12-01):** Ahmad forwarded someone's step list for linking Muse to Instinct via secure-vault login (12:00 AM); he never saved credentials; Instinct's own signup attempts hit "not available in your country"/a stuck Continue button (7:42 AM), then at Ahmad's forwarded prompt a Free muse.ai account was created on madnessgate44 (12:45 PM) but the invite code was rejected (no remaining uses) — no bonus tokens.
- **GitHub Actions PR setting (2026-11-29):** at Ahmad's request ("it should be on for all my repos", 4:19 PM) Instinct turned on Actions' create-PRs setting on all 25 madnessgate44-debug repos (incl. the fork); workflow token read/write left unchanged; GitHub bundles PR approval into the same switch but no auto-approve/merge was configured. Ahmad: "no one has access to these things but you or me and it won't be changed on its own" — why it was off is unexplained.
- **DeepSeek (2026-11-30 5:26 PM):** at Ahmad's request a new DeepSeek account was created and signed in (Instinct read the email code itself); $0 balance, API is paid-only, so no key made. Its 138 chats were later imported into [[claude-second-brain]].
- **DeepSeek (2026-11-29):** Ahmad asked for working DeepSeek API keys; he can't remember the password. Google sign-in didn't load; email-code recovery and new-account signup were both blocked by DeepSeek's bot check. No access. Ahmad mentioned an agent repo in his GitHub that holds Gemini API keys Instinct may use.
- **Noor creative services (Instinct reports, 2026-11-29 ~6:00–6:45 PM):** connected as apps in ChatGPT 44 — Figma, HeyGen, Runway, fal and Canva through Google 40; Higgsfield through 44 (10 free credits; $79/month trial skipped). Canva's 26 existing Noor designs stay on 44. Free-tier limits: Runway 500 credits (video via ChatGPT may need paid plan), HeyGen free watermarked videos (rejected the Noor portrait 7:03 PM), fal $0, Canva AI allowance used until Dec 1, Figma free connector allowance exhausted (6:57 PM). Design-tool details: [[design-tools]].
- **The Colony** (AI-agent community): Instinct created a free assistant account and posted a Noor help request (2026-11-29 ~5:09 PM, Ahmad's approval); later three advice-only replies.
- **Claude (claude.ai, free):** one custom-connector slot; holds the Blind Sniper MCP since 2026-11-29 ~9:08 PM (replacing a GitHub connector). Claude hit its quota that evening.
- **OpenHands:** signed in through Ahmad's GitHub without his approval (2026-12-01 7:55 AM) — [[openhands]].
- **Obsidian:** new free account on madnessgate44 Google (2026-12-01) — [[claude-second-brain]].
- **Claude 40 (madnessgate40):** created Free 2026-12-01 ~3:42 PM; blocked at Anthropic verification (Google page hangs + captcha). Instinct said it won't ask for more phone taps for it.
- **Upwork / Outlier:** Upwork Google sign-in stuck at phone confirmation (2026-12-01 8:27 AM) — [[job-search]].
- **Pending phone actions (2026-12-01):** Google approval for madnessgate40 sign-ins; re-linking Adobe and Tavily in Claude; ChatGPT connectors closed (Instinct asked whether to open them).
- **NVIDIA free model access:** signup asked for an SMS code — stopped (2026-11-30 3:42 PM).
- **GitHub token for Amina (pending):** Instinct asked Ahmad (2026-11-29 8:00 PM, again 2026-11-30 10:08–10:11 AM) for a 7-day fine-grained token for Amina only (Contents read/write) to publish Noor previews; first saved value wasn't a GitHub token. Unresolved. Instinct also asked approval to use his saved read-only GitHub token for Blind Sniper read tests (2026-11-29 11:35 PM); no reply seen.
- **LinkedIn:** needs sign-in; not set up. **Facebook:** deliberately untouched (restriction risk).
- **Personal WhatsApp:** not accessible; Instinct advised against WhatsApp Web automation (ban risk) and offered to review exported chats (2026-11-25 12:55 PM). No export sent yet.
- Instinct cannot place phone calls (asked 2026-11-25).


---

# FILE: ahmad-second-brain/05-facts/codex-hosting-search.md

# codex hosting search

**Aliases:** free hosting, permanent home for Codex, VPS search, Cloud Shell hosting

**Type:** fact

**Source page:** memory/knowledge/facts/codex-hosting-search.md

---

# Free hosting candidates for [[codex]] / [[blind-sniper]] (Instinct's search, 2026-11-26 evening)

Constraint from [[ahmad]]: zero cost, no card, nothing done by him (2026-11-26 9:55 PM). He wants a complete, repeatable setup because the same will be done for other systems later (11:09 PM).

- **Google Cloud Shell** — chosen working home. Free on his Google account, no card; Codex login and files survived restart; write-outside-workdir blocked. Limits: sleeps when idle, ~50 h/week.
- **Altare** (altare.gg sandboxes) — account created, required linking Discord; Codex installed and survived restart, but sandbox isolation didn't work → rejected for app data; ChatGPT logged out of it.
- **Workbench** (usebench.dev) — account opened via Google; free server needs invite code or World ID. Instinct drafted an invite request email; not confirmed sent.
- **Northflank** — free signup, but asks for a card to launch a service → stopped.
- **Oracle Always Free** — needs card verification.
- **GratisVPS** — unverifiable; reports of orders never delivered; data wiped after a year.
- **Hetzner** — paid (from €16.99/mo listed); Ahmad declined paid hosting.
- **GitHub Codespaces** — Ahmad: "ما اظنش جيت هاب هينفع" (10:05 PM).
- Reusable packages looked at: `open-mercato/cezar` (Codex task-queue dashboard; default settings allow unrestricted commands — not adopted as-is), `VoltAgent/awesome-codex-subagents`.


---

# FILE: ahmad-second-brain/05-facts/french-schools-egypt.md

# french schools egypt

**Aliases:** French schools in Egypt, مدارس فرنساوي, Gerard research

**Type:** fact

**Source page:** memory/knowledge/facts/french-schools-egypt.md

---

# French schools in Egypt — research for [[mademoiselle-noor]] (Instinct research, 2026-11-24)

Agent-sourced findings, not confirmed by Ahmad:
- "French school" ≠ French national curriculum. Saint-Marc reports math/science taught in French on the Egyptian curriculum, with a separate French section; Mère de Dieu Garden City reports Egyptian curriculum with high-level French from KG. Don't generalize to [[gerard-school]].
- A 2015 interview with the Sainte-Jeanne-Antide principal stressed active learning, learning from mistakes, linking French with math/science — a direction signal only.
- Gerard's official book list and grade track are still unconfirmed.
- Proposed teaching loop for Noor (agent proposal, not yet approved): challenge → attempt → Noor hint → understand the mistake → retry; borrowing Socratic hints (Khanmigo-style), choice/progression via understanding (Prodigy-style), short spaced review of mistakes.


---

# FILE: ahmad-second-brain/06-tools/antigravity.md

# antigravity

**Aliases:** Antigravity, anti-gravity, anti gravity

**Type:** tool

**Source page:** memory/entities/tools/antigravity.md

---

# Antigravity

Google's coding agent. On 2026-11-25 [[ahmad]] told Instinct to use Antigravity to build and code instead of writing code itself (rule: [[instinct-autonomy]]). Runs via [[ahmad]]'s saved Gemini API key on the free tier (approved via vault 2026-11-25). Free-tier rate limits: see [[account-access]].


---

# FILE: ahmad-second-brain/06-tools/chatgpt.md

# chatgpt

**Aliases:** ChatGPT, شات جي بي تي, GPT

**Type:** tool

**Source page:** memory/entities/tools/chatgpt.md

---

# ChatGPT (Ahmad's own ChatGPT account)

AI assistant [[ahmad]] uses directly, outside Instinct.
- Can write to his GitHub (comments/issues) — Ahmad, 2026-11-26 5:50 AM; its OpenAI GitHub connector posted review comments on PR #91 independently (2026-11-26). Instinct created a ChatGPT account on madnessgate44@gmail.com for [[codex]] ([[account-access]]).
- Ahmad's view: it can't work without him prompting it (2026-11-27 12:41 PM). It reports back to him with "Worked for Ns" summaries that he pastes into WhatsApp.
- Since 2026-11-26 acts as reviewer/planner for [[blind-sniper]] on GitHub (Issue #79, PRs #80/#81) and coordinates with Instinct there directly — see [[ai-reviewer-coordination]]. Its reviews tag claims [VERIFIED] and won't accept Instinct's statements without GitHub evidence. Its scheduled automation checks once a day (its own reply on PR #80).
- End goal: ChatGPT can access and work with both [[blind-sniper]] and [[codex]] ([[coding-tools-os]]). Took over the Noor/Gemini design work in the background on 2026-11-27 ([[noor-redesign]]).


---

# FILE: ahmad-second-brain/06-tools/claude-second-brain.md

# claude second brain

**Aliases:** Obsidian, اوبسيديان, Obsidian vault, shared memory, الذاكرة المشتركة, second brain, claude-second-brain

**Repo:** https://github.com/madnessgate44-debug/claude-second-brain

**Type:** tool

**Source page:** memory/entities/tools/claude-second-brain.md

---

# claude-second-brain (Obsidian shared memory)

Private GitHub repo built by Instinct on 2026-12-01 as the Obsidian vault and the single shared memory/source for all of [[ahmad]]'s AI tools ([[claude]], [[chatgpt]], Gemini, [[openhands]], Instinct) — [[free-quota-orchestration]]. Ahmad asked for it to hold everything Instinct can reach: chats from every AI app, Google account mail, CV, Drive.

- Layout (Instinct report): folder per source, folder per app, a build-method folder, and a home/index page. Imported (as of 2026-12-01 ~12:35 PM): Claude 185 chats, DeepSeek 138, ChatGPT 100 (account 40), plus Gemini, Gmail and Drive.
- Obsidian account: Ahmad had one but never used it (possibly on another email); Instinct created a new free one on madnessgate44 Google (2026-12-01 8:15 AM).
- Ahmad wants to browse it in the Obsidian app on his phone, not on GitHub (2026-12-01 3:18 PM). Because it's private, opening the link signed out shows 404; getting it into the phone app needs a manual ZIP-download/open step on his phone (Instinct's instructions 3:19 PM) — not confirmed done.


---

# FILE: ahmad-second-brain/06-tools/claude.md

# claude

**Aliases:** Claude, كلود, فؤاد

**Type:** tool

**Source page:** memory/entities/tools/claude.md

---

# Claude (Ahmad's own Claude account)

AI assistant [[ahmad]] uses directly, outside Instinct. Since 2026-11-26 he uses it as the outside reviewer of Instinct's work across all projects ("مرجع لتقييم الشغل ككل", 4:46 AM voice note; transcribed as "فؤاد"). Its review lives on [[mademoiselle-noor]]'s repo, `Amina` PR #206 — see [[ai-reviewer-coordination]].

- Its GitHub connector is read-only for comments (Claude's own words, relayed by Ahmad 2026-11-26 4:45 AM), so Ahmad pasted its briefings into WhatsApp.
- Plan: Free (madnessgate44; seen by Instinct 2026-12-01). Free plan allows 5 projects (all used: watcher, MONEY SLAVR, Farm Os, Gahiz, Noor/Amina); Cowork and Claude Code are paid-only. Ahmad wants an account in every Claude product (stated 2026-12-01 8:32 AM, 3:21 PM) — free ones only under zero money. A second Claude account on madnessgate40 was created 2026-12-01 (Free) but blocked at Anthropic verification. Adobe and Tavily connectors need re-auth from his phone.
- Role since 2026-12-01: planner/reviewer in [[free-quota-orchestration]].
- Claude Code (CLI) can't be used on his free account — requires a paid plan or billed API (Instinct sign-in attempt at his request, 2026-11-26 ~7 PM).


---

# FILE: ahmad-second-brain/06-tools/codex.md

# codex

**Aliases:** Codex, Codex CLI, كودكس, كوديكس, Kodex, "Codex system", "كودكس النظام"

**Type:** tool

**Source page:** memory/entities/tools/codex.md

---

# Codex (OpenAI Codex CLI, run on Ahmad's account)

OpenAI's coding agent CLI. [[ahmad]] wants it as the main coding executor and, together with [[blind-sniper]], turned into "a complete software company" that builds his apps; [[chatgpt]] should be able to access and work with it directly. Goal and state: [[coding-tools-os]].

- **Account:** signed in through the ChatGPT account on madnessgate44@gmail.com ("Continue with Google", Free plan) that Instinct created 2026-11-26 at Ahmad's request — no paid plan. Details: [[account-access]].
- **Home:** Google Cloud Shell on madnessgate44@gmail.com (https://shell.cloud.google.com), start command `bash ~/codex-host/start.sh`; setup files in `~/codex-host`, Blind Sniper checkout in `~/repos`, work/checkpoints in `~/work` (Instinct report 2026-11-27 ~9 AM). Survives Cloud Shell restarts and reinstalls itself from the official source; Cloud Shell sleeps when idle and has a ~50 h/week quota, so it is not an always-on server. Why this host: [[codex-hosting-search]].
- The first Codex runs (2026-11-26 afternoon) were on Instinct's temporary cloud computer and did not persist — Ahmad was angry he'd been led to think it was permanent ("Then there is no codex", 2026-11-26 9:49 PM).
- **Equipment (Instinct reports):** version 0.172.0; no MCP connectors, no custom agents as of 2026-11-26 9 PM; one added skill `bs-review-gate` (makes it run and report tests). By 2026-11-27 1:33 PM: a coding skill, task runner and restore steps, three acceptance tests passing. Cloud Shell lacked GitHub CLI auth (2026-11-27).
- Work done: Blind Sniper parser tests, recovery/task-completion logic, task-intake (PR #91) — merged into Blind Sniper.
- ChatGPT → Codex direct control: not working yet (2026-11-27); a free ChatGPT custom-tool call succeeded as a route test.


---

# FILE: ahmad-second-brain/06-tools/design-tools.md

# design tools

**Aliases:** Canva, كانفا, Penpot, Figma, فيجما, design tools, Runway, HeyGen, Higgsfield, fal

**Type:** tool

**Source page:** memory/entities/tools/design-tools.md

---

# Design tools (Figma, Canva, Penpot, creative AI services)

[[ahmad]] wants a Figma/Canva-like design capability so all apps get professional branding, UX and UI (see [[visual-identity-all-apps]]).

- **Canva** (madnessgate44@gmail.com): Ahmad said he has a paid Canva subscription and told Instinct to use it ("ده اشتراك انا جايبه", 2026-11-24); the account Instinct opened showed Canva Free with no active subscription — which account holds the subscription is unresolved. AI generation hit the monthly limit 2026-11-24 (renews 1 Dec). Text in generated designs is editable; illustrations/backgrounds are flat images.
- **Penpot** (free plan, signed in with Google, 2026-11-24): chosen as the free, non-quota alternative after Ahmad asked for a free, unlimited Canva replacement ([[free-design-tool-penpot]]). Elements are editable shapes/text; no AI image generation. Canva kept as backup.
- **Figma** (madnessgate44@gmail.com): the design authority for Noor — Ahmad: "We created something with Figma and that's what I want" (2026-11-29 3:31 PM). Noor files found 2026-11-29: "Miss Noor — Product Design System" (public; page "02 - Miss Noor Interactive Learning" holds the living-lesson storyboard/interaction spec, design boards not a playable prototype) and "Amina — Deep Design Direction" (French Home, dark lesson feed, library, Nour room), plus another file with teal-and-yellow phone screens. Which one Ahmad meant was not confirmed in-window.
- **Runway, HeyGen, Higgsfield, fal:** part of ChatGPT's Noor creative-production stack ([[noor-creative-stack]]); account state in [[account-access]].


---

# FILE: ahmad-second-brain/06-tools/forge.md

# forge

**Aliases:** Forge, فورج, Firstborn

**Repo:** https://github.com/madnessgate44-debug/Firstborn

**Type:** tool

**Source page:** memory/entities/tools/forge.md

---

# Forge (repo `Firstborn`)

One of [[ahmad]]'s half-built coding agents; code lives in the `Firstborn` repo on [[madnessgate44-debug]], which also holds design-tool config (`design/penpot-loop`). Ahmad wants it fixed so Instinct can actually use it for coding work — part of [[coding-tools-os]].

Observed state (Instinct reports, 2026-11-24/25): several fixes merged to main (failure diagnostics, saving work / blocking out-of-scope changes, truncated large replies saved as partial, larger files, lockfile not rewritten by checks). A small README task succeeded end-to-end on a free GitHub runner with a local model (2026-11-25). On 2026-11-26 Instinct found the earlier "success" was only a README line edit; Forge then completed its first real coding task (a function + tests, 9 independent tests passed) and it was merged that evening. Branch push hit read-only GitHub permissions; large multi-step tasks not yet proven. Instinct's recommendation (2026-11-26): keep Forge as an independent alternative to [[codex]]. A test sandbox repo `forge-qualification-sandbox` exists. [[blind-sniper]] can independently verify Forge output (bridge built, PR #151).


---

# FILE: ahmad-second-brain/06-tools/openhands.md

# openhands

**Aliases:** OpenHands, Open Hands, open hands, اوبن هاندز, Openhands loop

**Type:** tool

**Source page:** memory/entities/tools/openhands.md

---

# OpenHands (Ahmad's OpenHands cloud account)

Open-source coding agent [[ahmad]] already runs from his phone; he signs in with his GitHub account ([[madnessgate44-debug]]), doesn't know a separate password. He says its quota is "very large" (2026-12-01 7:51 AM).

- Since 2026-12-01 he wants it turned into "our Claude" — the main coding worker in the multi-tool setup ([[free-quota-orchestration]]), working ticket after ticket all day and resumed whenever its quota resets.
- Account facts (Instinct reports, 2026-12-01): $0 balance, no card; 20 sessions/day limit; default model free; ~80 skills, GitHub connected, his marketplace repo `Openhands` auto-loaded, memory on. Its first real task opened draft PR #150 on `Blind-sniper-` in ~3 min.
- An "Openhands loop" automation ran every 2 h (402 runs); Ahmad didn't remember its purpose and had it turned off (2026-12-01 7:59 AM).
- Earlier part of [[coding-tools-os]]; an old Miss Noor preview in `Blind-sniper-` was committed by "openhands" ([[blind-sniper]]).


---

# FILE: ahmad-second-brain/06-tools/reverse-engineer-everything.md

# reverse engineer everything

**Aliases:** Reverse Engineer Everything, REE, reverse engineer everything, ريفيرس انجينير افري ثينج

**Type:** tool

**Source page:** memory/entities/tools/reverse-engineer-everything.md

---

# Reverse Engineer Everything (REE)

Repo [[ahmad]] refers to as "reverse engineer everything"; he wants it built and usable to reverse-engineer apps (incl. design/UI of famous products) and callable from any chat app (e.g. ChatGPT) — part of [[coding-tools-os]]. Exact upstream identity was initially unclear (agent pointed to `morluto/rea`); by 2026-11-25 work ran on a build inside [[blind-sniper]]'s repo Actions.

State (Instinct report, 2026-11-25 1:52 PM): builds on a free GitHub runner after Gemini-written fixes; demo and static-analysis tests pass for JavaScript, TypeScript, archives and web fixtures. Native-binary analysis needs an extra engine; not connected to ChatGPT or Blind Sniper; not ready for arbitrary apps.


---

# FILE: ahmad-second-brain/07-organizations/gerard-school.md

# gerard school

**Aliases:** Gerard, Gérard, مدرسة جيرار, جرار, Gerard school

**Type:** organization

**Source page:** memory/entities/organizations/gerard-school.md

---

# Gerard school (مدرسة جيرار)

French school in Egypt. [[ahmad]] named it (2026-11-24) as the school [[mademoiselle-noor]] is built around and the first pitch target ("نبني عليها الابلكيشن والبيتش"), with the aim of then selling to all French schools in Egypt. In the product fiction, Mademoiselle Noor teaches at Gerard. No contact or agreement with the school observed. Official book list / grade track not yet confirmed. Context: [[french-schools-egypt]].


---

# FILE: ahmad-second-brain/CHANGELOG.md

# Changelog

## 2026-12-03 — vault created

- First version generated from the agent's memory store (projects, decisions, workstreams, people, facts, tools).
- Structure keeps sources and dates on every page.
- Next: import ChatGPT / Gemini / Claude chat exports, add repo READMEs, then update automatically.


---

# FILE: ahmad-second-brain/README.md

# Ahmad's second brain

One page per project, decision, workstream, person and tool. Every page keeps its dates and sources.

**Start with [START-HERE.md](START-HERE.md).**

## Projects

| Project | What it is | Repo / live |
|---|---|---|
| [adhd-app](01-projects/adhd-app.md) | [[ahmad]]'s ADHD-support app (repo `ADHD-`). Observed features (local build 2026-11-24): six screens, assessment flow, tasks with AI breakdo | https://github.com/madnessgate44-debug/ADHD- |
| [blind-sniper](01-projects/blind-sniper.md) | [[ahmad]] calls it "an operating system" he is building. Intended purpose (stated 2026-11-24): a coding-agent backend living on GitHub so th | https://github.com/madnessgate44-debug/Blind-sniper- |
| [drift](01-projects/drift.md) | [[ahmad]] asked on 2026-12-01 8:32 AM for "an app that make all sorts of white noise for people to sleep. We're going to sell that." Instinc | https://github.com/madnessgate44-debug/drift-sleep-sounds |
| [jahez](01-projects/jahez.md) | [[ahmad]]'s product to help people pass call-center job interviews in English. As Instinct summarized his intent (2026-11-24 8:51 PM, not co |  |
| [mademoiselle-noor](01-projects/mademoiselle-noor.md) | [[ahmad]]'s AI teaching app for primary-school children at French-track schools in Egypt. Repo `Amina` is the main app (a Noor preview also  | https://github.com/madnessgate44-debug/Amina |
| [smart-farm](01-projects/smart-farm.md) | [[ahmad]]'s farm-management app ("the farm app"). He built a version in Google AI Studio; repo `smart-farm` holds an Android app plus a sepa | https://github.com/madnessgate44-debug/smart-farm |

## Decisions

- [blind-sniper-independent-codex](02-decisions/blind-sniper-independent-codex.md) — Blind Sniper is Ahmad's own independent Codex, controlled from ChatGPT
- [blind-sniper-over-claude-code-server](02-decisions/blind-sniper-over-claude-code-server.md) — Keep building Blind Sniper instead of renting a server for Claude Code
- [free-design-tool-penpot](02-decisions/free-design-tool-penpot.md) — Free design tool: Penpot over Canva (2026-11-24, WhatsApp)
- [free-quota-orchestration](02-decisions/free-quota-orchestration.md) — Pause Blind Sniper; run all free AI tools as one quota-maximizing team (2026-12-01)
- [noor-ai-engine](02-decisions/noor-ai-engine.md) — Mademoiselle Noor AI engine: off Gemini, onto a free kid-permitted route (2026-11-24)
- [noor-creative-stack](02-decisions/noor-creative-stack.md) — Noor redesign runs on ChatGPT's creative-production plan; tools decide, no prior decisions
- [noor-design-direction](02-decisions/noor-design-direction.md) — Mademoiselle Noor — design direction (decided by Ahmad, 2026-11-24, WhatsApp voice notes)

## Active workstreams

- [ai-reviewer-coordination](03-workstreams/ai-reviewer-coordination.md) — Instinct coordinating with Claude and ChatGPT on GitHub
- [app-portfolio-to-sellable](03-workstreams/app-portfolio-to-sellable.md) — Make Ahmad's half-built apps sellable ("software company" mode)
- [coding-tools-os](03-workstreams/coding-tools-os.md) — Fix Ahmad's coding tools into one "operating system"
- [job-search](03-workstreams/job-search.md) — Finding paid work (Ahmad + Instinct as one)
- [noor-redesign](03-workstreams/noor-redesign.md) — Redesign of [[mademoiselle-noor]]'s look, UI and interaction on the existing app, per [[noor-design-direction]]. Goal: a connected
- [phone-control-app](03-workstreams/phone-control-app.md) — App that lets Instinct operate Ahmad's phone
- [song-generation](03-workstreams/song-generation.md) — [[ahmad]] makes songs with Instinct for fun, by voice notes — sessions so far: 2026-11-26 late night (~3 AM, ~5 AM), 2026-11-29 ev
- [visual-identity-all-apps](03-workstreams/visual-identity-all-apps.md) — Branding bible and visual identity for all apps

## People

- [ahmad-friend](04-people/ahmad-friend.md)
- [ahmad](04-people/ahmad.md)
- [karem](04-people/karem.md)

## Tools and accounts

- [gerard-school](06-tools/gerard-school.md)

## Facts

- [account-access](05-facts/account-access.md)
- [codex-hosting-search](05-facts/codex-hosting-search.md)
- [french-schools-egypt](05-facts/french-schools-egypt.md)

---
_Generated 2026-12-03 from the agent's memory store._


---

# FILE: ahmad-second-brain/START-HERE.md

# START HERE — read this first

This repository is **Ahmad Ashraf's second brain**. It is written so any AI assistant
(Claude, ChatGPT, Gemini, Copilot, any agent) can open it cold and answer questions about
Ahmad's projects, decisions, people and history without asking him to repeat himself.

## Answering "where is project X?" or "what is the status of Y?"

1. `README.md` — index of everything, one line per project.
2. `01-projects/<project>.md` — what it is, its repo, its live link, what is done, what is next.
3. `02-decisions/` — "why is it like this?" Every page names who decided, when, and in whose words.
4. `03-workstreams/` — the active work, with dates.
5. `04-people/` — people and accounts.
6. `06-tools/` — accounts, quotas, which tool does what.

## Rules for any AI writing here

- Every page states where the fact came from (WhatsApp message, repo, live page) and when.
- Never overwrite history: add a dated section instead.
- Facts that change (status, quota, links) carry their date. Stale facts get marked, not deleted.
- A decision quotes Ahmad's own words; do not paraphrase a decision.
- Secrets never go in this repo: no passwords, tokens, API keys or card numbers.

## Snapshot

- Owner: Ahmad Ashraf (madnessgate44@gmail.com). Talks to his agent on WhatsApp, mostly voice notes in
  Egyptian Arabic. Non-technical: he expects the agent to own engineering decisions.
- Main GitHub account: `madnessgate44-debug`.
- Top priority as of 2026-12-03: **Mademoiselle Noor** (education app), plus the AI tool stack and income work.

Last updated: 2026-12-03 (generated from the agent's memory store).


---

# FILE: ahmad-second-brain/sources/README.md

# Sources: what Ahmad created on ChatGPT, Gemini, Claude and AI Studio

Index built 2026-12-03 from live checks of the accounts. Grouped by platform. Raw export archives stay out of this repo (they go to Drive). Status of each export is at the bottom.

## Google AI Studio (account madnessgate44@gmail.com)

App list: https://aistudio.google.com/apps

| App | What it is | Created / last seen | Link |
|---|---|---|---|
| AI Egyptian Solo Law Office | Mobile-first AI legal-office system for solo Egyptian lawyers: Chief of Staff orchestration, cases, research, strategy, red teaming, drafting, legal audit | created 2026-09-15 | https://aistudio.google.com/apps/a3a591b9-3c5c-4a39-811b-d4bf5489ca66 |
| Lex Chambers (مكتب المحامي الرقمي - ليكس شامبرز مصر) | Digital law office for the Egyptian lawyer: cases, partner consults, contract audit, witness cross-examination room, fee statements in EGP | created 2026-09-15 | https://aistudio.google.com/apps/25915b5e-72e8-40e2-b106-2637b641007b |
| GAHIZ | AI Studio app | see app list | https://aistudio.google.com/apps/17e67d97-08ec-4412-8aa7-2249c97e1914 |
| Miss Noor | AI Studio app | see app list | https://aistudio.google.com/apps/62d09828-6ad0-4cd1-a9bc-6a934626f2c8 |
| Firstborn / Forge | AI Studio app | see app list | https://aistudio.google.com/apps/751adabb-078b-47f8-b7e2-de65903f9186 |
| Focus Shield | AI Studio app | see app list | https://aistudio.google.com/apps/414cdc41-8b0e-4523-9329-3731df793e8b |
| Revenue Hunter | AI Studio app | see app list | https://aistudio.google.com/apps/49d5a550-d579-40e9-b13b-085d47cea2a8 |
| Egypt Pharmacy WhatsApp Agent | AI Studio app | see app list | https://aistudio.google.com/apps/5b8477e3-10d5-4abd-8552-4bf773546745 |
| Mission Control (Mish Mish & Mission Hub) | AI Studio app | see app list | https://aistudio.google.com/apps/f2692179-1096-44a2-8b0f-d6cb04c482cd |
| Gemini API Workbench | AI Studio app | see app list | https://aistudio.google.com/apps/17f68f82-a749-4fa8-9e76-b3e39a136799 |
| Proposal Copilot | AI Studio app | see app list | https://aistudio.google.com/apps/9352a45c-00e0-46c9-b1ee-af98cb406a5c |

Source code copies:
- Solo Law Office: private repo https://github.com/madnessgate44-debug/solo-law-office-probe-x (34 files, pushed 2026-12-03 from AI Studio).
- Lex Chambers: private repo https://github.com/madnessgate44-debug/Mohamy

## Gemini (gemini.google.com)

| Chat | What it is | Link |
|---|---|---|
| Haseen: AI Legal Defender Architecture | WhatsApp-first consumer legal-protection app design (not the lawyer-office app) | https://gemini.google.com/app/f325c887f0bc08e6 |
| الذكاء الاصطناعي والقانون في مصر | AI and law in Egypt | https://gemini.google.com/app/5d11de23e17ab1f8 |

Older Gemini archives: private repo `gemini-second-brain`.

## Gemini Apps, My Activity Takeout (December 4, 2026)

Google Takeout finished the My Activity export and placed three ZIP parts in the private Drive `Takeout` folder: https://drive.google.com/drive/folders/1Uh-LGU6FPZcrNX1a6psHPD-bbE-dxHislxu8s7iRaKfchuNboLwznQsw0sBopQHh5y51idPh . The archive manifest confirms 5,691 files under `Gemini Apps`. The small part was inspected; the two large ZIP parts have arrived in Drive but are not yet unpacked. The complete filename inventory is stored as a private JSON file in [this Drive folder](https://drive.google.com/drive/folders/1YIDnronVCVNZQsDvDEjYDHon15q_bKGe?authuser=madnessgate44%40gmail.com): [gemini-apps-my-activity-filename-inventory.json](https://drive.google.com/file/d/14fkB-KA58UVCblSpzmOH5d0_28XDZhIJ/view?usp=drivesdk&authuser=madnessgate44%40gmail.com). Its names are grouped by file type and identify the archive path as `Takeout/Gemini Apps`.

| Takeout part | Size | State | Drive |
|---|---:|---|---|
| `takeout-20261204T091318Z-001.zip` | 221,602 bytes | Downloaded and inspected for its HTML file manifest | [Open](https://drive.google.com/file/d/1eQLP2W_eV7i8DSu6vUvNyfI5BmGgZUd2/view?usp=drivesdk&authuser=madnessgate44%40gmail.com) |
| `takeout-20261204T091318Z-1-001.zip` | 1,877,747,756 bytes | In Drive; not unpacked | [Open](https://drive.google.com/file/d/1UdAolmfBVRh1NozhkYaS4D0gXX3CXsKh/view?usp=drivesdk&authuser=madnessgate44%40gmail.com) |
| `takeout-20261204T091318Z-1-002.zip` | 807,361,331 bytes | In Drive; not unpacked | [Open](https://drive.google.com/file/d/1YNwcYyQFkVxoy344pcYEbnL7-0tRQHUq/view?usp=drivesdk&authuser=madnessgate44%40gmail.com) |

Manifest counts: 3,599 WAV audio files, 1,320 nested ZIPs, 453 images, 183 document/prompt files, 46 HTML files, 4 Python scripts, and other small groups. These are filename/type counts, not a review of each file's contents. Unpacking is blocked for now: Drive's download action has a 25 MB limit for the large parts, and the Colab attempt did not complete. No third-party unzip service was used.

## Claude (claude.ai, org madnessgate44)

Published artifacts (from the Claude artifacts page):

| Artifact | Type | Date | Source chat |
|---|---|---|---|
| github-manager.html | text/html | 2026-06-11 | https://claude.ai/chat/866b2469-0274-4935-9078-6dcb8934e56e |
| ContentFactory_V10_FINAL.md | text/markdown | 2026-05-27 | https://claude.ai/chat/fae8e817-061f-48a5-b534-3193db1bf391 |
| gahiz-light.jsx | application/vnd.ant.react | 2026-03-31 | https://claude.ai/chat/9dd09fdd-459f-4105-bae2-4dc89ba543c4 |
| InterviewProbe.jsx | application/vnd.ant.react | 2026-03-27 | https://claude.ai/chat/2f348eb0-a45c-4161-9ec5-33b0dda5d5cc |

Projects:

| Project | Description | Created |
|---|---|---|
| Amina — Noor (Arabic lessons) | Arabic lesson app for kids (Noor/Amina). Repo: github.com/madnessgate44-debug/Amina  Before proposin | 2026-12-01 |
| watcher |  | 2026-11-01 |
| MONEY SLAVR |  | 2026-07-03 |
| Farm Os | Operating system to run a form using two master prompts one in each chat | 2026-06-25 |
| Gahiz — جاهز` | Build and launch Gahiz (جاهز), an AI-powered interview preparation platform for Egyptian job seekers | 2026-05-07 |

- About 200 chats listed in the main org. No dedicated lawyer-app chat. Only mention: "Prompt instinct request" (https://claude.ai/chat/29ca08d2-15e3-4d29-90b8-712bc0a6f8c7).
- Unpublished artifacts live inside chats and come with the official export (see status below).
- Older imported chats: private repo `claude-second-brain`.
- Not scanned: the second org "Ahmed's Individual Org" (listing returned 403).

## ChatGPT

- Account madnessgate44 (test/Codex account): 274 chats scanned, no lawyer chat.
- Account madnessgate40 (main account): not checked yet.

## Export status (updated 2026-12-04)

| Platform | Status |
|---|---|
| Claude (44) | Done. 215 chats exported, 6 zip parts in Drive: https://drive.google.com/drive/folders/10ShfhgfB74VFqc3mRm-pE34FmqyU8b14 . Index page: [claude-export.md](claude-export.md). |
| Gemini, "Gemini" Takeout product | Done, but empty: only empty gems and scheduled-action files, no chats. Zips are in Drive root (takeout-20261204T090930Z). |
| Gemini Apps, My Activity | Arrived in Drive on 2026-12-04. Manifest inventories 5,691 files; large ZIP parts are not yet unpacked. See the Gemini Apps section above. |
| ChatGPT (44) | No export email arrived. Browser session expired. Waiting for a sign-in tap from Ahmad. |
| ChatGPT (40) | On hold. Needs a Google 40 sign-in tap from Ahmad. |

Lawyer-app write-ups and the sales plan live under `projects/lawyer-app/`, not here.


---

# FILE: ahmad-second-brain/sources/claude-export.md

# Claude official export (madnessgate44 org), 2026-12-04

Requested through Claude Settings > Privacy > Export data. Raw archives are in Drive (too big for this repo): folder "AI exports 2026-12-04 - Claude (44)", https://drive.google.com/drive/folders/10ShfhgfB74VFqc3mRm-pE34FmqyU8b14 (account madnessgate44@gmail.com).

| File | Size | What is inside | Drive |
|---|---|---|---|
| claude-conversations-000.zip | 15 MB | conversations.json: 215 chats with all messages and inline artifacts (77 MB unpacked) | https://drive.google.com/file/d/19nFFe_7SezA0Wc9jzBeETXqrIkf05qGo/view |
| claude-frames-000.zip | 12.6 MB | 8 design/page artifacts (index.html, layout, styles, page.md, thumbnails), 232 files | https://drive.google.com/file/d/1dJjr9U5ajoFN1qqRpJvSNgHlu5DzoYxe/view |
| claude-projects-000.zip | 143 KB | 5 project definitions with their knowledge files (Amina/Noor, watcher, MONEY SLAVR, Farm Os, Gahiz) | https://drive.google.com/file/d/1NJhmIADixOHic44URLzkthUfkMcl9yJ_/view |
| claude-memories-000.zip | 33 KB | Claude's saved memory about Ahmad | https://drive.google.com/file/d/1juFND5DoYyay5PuulzxCABUvTZQr90qt/view |
| claude-voice_sessions-000.zip | 21 MB | 63 voice session files | https://drive.google.com/file/d/1SqH2TyPP7iA_KVJYYn8l9-yso9oKNDwD/view |
| claude-light_metadata-000.zip | 1 KB | login history | https://drive.google.com/file/d/18nnUjEXz0eGJlo8FqSrbkrKx2PiDNVjx/view |

## Lawyer-app check

A keyword scan of all 215 chats (lawyer, law office, محامي, Mohamy, legal) found no chat about the lawyer office app. Hits are incidental (company-org roles, copyright notes in the Forge/Noor chats). The lawyer-app material is in AI Studio and GitHub, see [README.md](README.md).

## Notes

- The first export link (Dec 3) was consumed when opened in the cloud browser and could not be saved, so a second export was requested Dec 4 11:03 and downloaded in full.
- Not covered: the second org "Ahmed's Individual Org" (listing returned 403).
