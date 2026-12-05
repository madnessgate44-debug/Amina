# التحيات والتعريف بالنفس

- **المادة:** Français, Grade 5
- **نوع الدرس:** language / vocabulary
- **ملف المصدر:** `src/data/curriculum/frenchCurriculum.ts`
- **الشكل:** مدخل المنهج كامل كما يقرأه التطبيق (TS object literal)، منسوخ حرفيًا.

> النص تحت هو نفسه اللي التطبيق بيقراه. مفيش تلخيص ومفيش إعادة صياغة.

```ts
{
    id: 'off_fr_u1_l1_salutations',
    subjectId: 'subj_french',
    subjectNameAr: 'اللغة الفرنسية',
    subjectNameEn: 'French Language',
    subjectNameFr: 'Français',
    unitNumber: 1,
    unitNameAr: 'الوحدة الأولى: مرحباً والتعارف',
    unitNameEn: 'Unit 1: Welcome & Introductions',
    unitNameFr: 'Unité 1: Bienvenue et Salutations',
    lessonNumber: 1,
    titleAr: 'التحيات والتعريف بالنفس',
    titleEn: 'Greetings & Introducing Oneself',
    titleFr: 'Les salutations et se présenter',
    originTag: 'official',
    language: 'fr',
    isAvailable: true,
    contentStatus: 'available',
    sourceRef: {
      book: 'كتاب اللغة الفرنسية — الصف الخامس الابتدائي — الفصل الدراسي الأول',
      bookAr: 'كتاب الوزارة للغة الفرنسية ص. 4-9',
      bookEn: 'Ministry French Book pp. 4-9',
      grade: 'الصف الخامس',
      term: 'الفصل الدراسي الأول',
      unit: 'Unité 1',
      lesson: 'Leçon 1',
      page: 4,
      isAvailable: true,
    },
    objectives: [
      'Saluer poliment selon le moment de la journée (Bonjour, Bonsoir, Bonne nuit).',
      'Se présenter et dire son prénom et son âge (Je m\'appelle Sara, j\'ai 10 ans).',
      'Poser des questions simples de présentation (Comment tu t\'appelles ? Quel âge as-tu ?).',
    ],
    readingText: `Dialogue en classe :
Madame Noor : Bonjour les enfants ! Bienvenue en 5e primaire !
Sara : Bonjour Madame !
Madame Noor : Comment tu t'appelles ?
Sara : Je m'appelle Sara. Je suis égyptienne et j'ai 10 ans.
Madame Noor : Enchantée, Sara ! Et toi, comment tu t'appelles ?
Omar : Moi, c'est Omar. J'ai aussi 10 ans et j'aime beaucoup l'école !
Madame Noor : Très bien les enfants. Ouvrez vos livres à la page 4 s'il vous plaît.`,
    vocabulary: [
      { word: 'Bonjour', definition: 'تحية الصباح وتستخدم للترحيب نهاراً (Good morning / Hello).' },
      { word: 'Je m\'appelle...', definition: 'تعبير لذكر الاسم بمعنى: اسمي أو أدعى... (My name is...).' },
      { word: 'Enchanté(e)', definition: 'تعبير ترحيب بمعنى: فرصة سعيدة أو سررت بلقائك (Pleased to meet you).' },
      { word: 'Comment tu t\'appelles ?', definition: 'سؤال التعارف بمعنى: ما اسمك؟ (What is your name?).' },
    ],
    exercises: [
      {
        type: 'multiple_choice',
        question: 'Pour saluer le matin en français, on dit :',
        options: ['Bonne nuit', 'Bonjour', 'Au revoir', 'Merci'],
        expectedAnswer: 'Bonjour',
        page: 6,
      },
      {
        type: 'fill_blank',
        question: 'Complète : Je __________ Sara.',
        options: ['m\'appelle', 'est', 'as', 'avons'],
        expectedAnswer: 'm\'appelle',
        page: 7,
      },
      {
        type: 'qa',
        question: 'Comment réponds-tu à la question : "Quel âge as-tu ?"',
        expectedAnswer: 'J\'ai 10 ans.',
        page: 8,
      },
    ],
    concepts: [
      {
        id: 'conc_fr_u1_l1_salutations',
        conceptNumber: 1,
        titleAr: 'صيغ التحية والوداع بالفرنسية',
        titleEn: 'French Greetings and Farewells',
        sourceText: 'Bonjour (نهاراً), Bonsoir (مساءً), Salut (بين الأصدقاء), Au revoir (إلى اللقاء), À bientôt (أراك قريباً).',
        keyPoints: [
          'Bonjour تقال نهاراً لكل الناس باحترام.',
          'Salut تقال كتحية غير رسمية بين الأصدقاء والزملاء.',
          'Au revoir تقال عند المغادرة والوداع.',
        ],
        dailyLifeExampleAr: 'عندما تقابل سارة زملاءها صباحاً في حوش المدرسة تقول: Bonjour ! وعندما تودعهم تقول: Au revoir !',
        dailyLifeExampleEn: 'When Sara meets friends in the morning she says Bonjour, and when leaving she says Au revoir.',
        storyAnalogyAr: 'التحيات مثل مفاتيح القلوب السحرية؛ كل وقت له مفتاحه المناسب.',
        storyAnalogyEn: 'Greetings are like magic keys; each time of day has its own key.',
        prerequisiteAr: 'معرفة حروف الأبجدية الفرنسية ونطقها.',
        prerequisiteEn: 'Basic French alphabet pronunciation.',
      },
      {
        id: 'conc_fr_u1_l1_presentation',
        conceptNumber: 2,
        titleAr: 'فعل يُسمى (S\'appeler) والتقديم الذاتي',
        titleEn: 'Verb S\'appeler and Self Introduction',
        sourceText: 'Je m\'appelle [Nom]. Tu t\'appelles [Nom]. Il / Elle s\'appelle [Nom].',
        keyPoints: [
          'مع الضمير Je نستخدم m\'appelle مع علامة النبرة الصوتية.',
          'مع الضمير Tu نستخدم t\'appelles مع حرف s في النهاية.',
        ],
        dailyLifeExampleAr: 'Je m\'appelle Sara. Tu t\'appelles Omar.',
        dailyLifeExampleEn: 'Je m\'appelle Sara. Tu t\'appelles Omar.',
        storyAnalogyAr: 'جملة "Je m\'appelle" تشبه بطاقتك التعريفية الملونة التي تقدمها للملأ.',
        storyAnalogyEn: 'Je m\'appelle is like presenting your colorful student ID card.',
        prerequisiteAr: 'الضمائر الشخصية (Je, Tu).',
        prerequisiteEn: 'Personal pronouns.',
      },
    ],
    supplementaryResources: [
      {
        id: 'supp_fr_adwaa_1',
        sourceType: 'al_adwaa',
        sourceNameAr: 'سلسلة الأضواء للغة الفرنسية ٥ ابتدائي',
        sourceNameEn: 'Al-Adwaa French Grade 5',
        unit: 'الوحدة الأولى',
        lesson: 'الدرس الأول',
        page: 12,
        notes: 'تدريبات إضافية على النطق والتحيات اليومية مع تسجيلات صوتية مرافقة.',
        isAvailable: true,
      },
      {
        id: 'supp_fr_selah_1',
        sourceType: 'selah_el_telmeez',
        sourceNameAr: 'سلاح التلميذ — الفرنساوي المبسط',
        sourceNameEn: 'Selah El-Telmeez French Primer',
        unit: 'Unité 1',
        lesson: 'Les salutations',
        page: 8,
        notes: 'تمارين وصل وبطاقات مصورة للتحيات.',
        isAvailable: true,
      },
    ],
  }
```
