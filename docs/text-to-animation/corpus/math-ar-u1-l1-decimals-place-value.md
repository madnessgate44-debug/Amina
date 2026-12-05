# الكسور العشرية حتى الجزء من ألف

- **المادة:** الرياضيات (عربي)، الصف الخامس
- **نوع الدرس:** rule-based
- **ملف المصدر:** `src/data/curriculum/mathCurriculum.ts`
- **الشكل:** مدخل المنهج كامل كما يقرأه التطبيق (TS object literal)، منسوخ حرفيًا.

> النص تحت هو نفسه اللي التطبيق بيقراه. مفيش تلخيص ومفيش إعادة صياغة.

```ts
{
    id: 'off_math_u1_l1',
    subjectId: 'subj_math',
    subjectNameAr: 'الرياضيات',
    subjectNameEn: 'Mathematics (Maths)',
    unitNumber: 1,
    unitNameAr: 'الوحدة الأولى: القيمة المكانية للأعداد العشرية والحساب',
    unitNameEn: 'Unit 1: Decimals Place Value & Operations',
    lessonNumber: 1,
    titleAr: 'الكسور العشرية حتى الجزء من ألف',
    titleEn: 'Decimals up to Thousandths (Les nombres décimaux jusqu’aux millièmes)',
    titleFr: "Les nombres décimaux jusqu’aux millièmes",
    originTag: 'official',
    isAvailable: true,
    sourceRef: {
      book: 'كتاب الرياضيات — الفصل الدراسي الأول — الصف الخامس الابتدائي',
      bookAr: 'الرياضيات — كتاب الوزارة ص. 3-6',
      bookEn: 'Maths Ministry Techbook pp. 3-6',
      grade: 'الصف الخامس',
      term: 'الفصل الدراسي الأول',
      unit: 'الوحدة الأولى',
      lesson: 'الدرس الأول',
      page: 3,
      isAvailable: true,
    },
    objectives: [
      'Lire et écrire des nombres décimaux jusqu\'aux millièmes (قراءة وكتابة الأعداد العشرية حتى الأجزاء من ألف).',
      'Identifier la valeur de position : unités, dixièmes, centièmes, et millièmes.',
      'Résoudre des problèmes concrets sur les masses d\'oiseaux du lac Qarun au Fayoum (0,65 kg, 1,27 kg, 0,875 kg).',
    ],
    readingText: `Le Fayoum est une destination ornithologique très populaire en Égypte. Des oiseaux migrent vers l'oasis à la recherche des plantes et des eaux du lac Qarun. Le Héron pourpré est l'un des oiseaux observés : sa taille est de 70 à 90 centimètres et il pèse entre 0,50 et 1,35 kg.
Exemples de masses relevées :
- 1er oiseau : 0,65 kg (6 dixièmes, 5 centièmes).
- 2ème oiseau : 1,27 kg (1 unité, 2 dixièmes, 7 centièmes).
- 3ème oiseau : 0,875 kg (0 unité, 8 dixièmes, 7 centièmes, 5 millièmes).
Dans le tableau de valeur de position, la première case après la virgule représente les dixièmes (1/10), la deuxième les centièmes (1/100), et la troisième les millièmes (1/1000).`,
    vocabulary: [
      { word: 'Millièmes (أجزاء من ألف)', definition: 'La troisième position après la virgule, représentant un millième (1/1000 ou 0,001).' },
      { word: 'Centièmes (أجزاء من مئة)', definition: 'La deuxième position après la virgule, valant un centième (0,01).' },
      { word: 'Dixièmes (أجزاء من عشرة)', definition: 'La première position immédiatement après la virgule décimale (0,1).' },
    ],
    exercises: [
      {
        type: 'multiple_choice',
        question: 'في العدد 0,875 كجم، ما هو الرقم الموجود في خانة الأجزاء من ألف (Millièmes)؟',
        options: ['الرقم 5', 'الرقم 7', 'الرقم 8', 'الرقم 0'],
        expectedAnswer: 'الرقم 5',
        page: 3,
      },
      {
        type: 'multiple_choice',
        question: 'Quel chiffre représente les dixièmes dans le nombre décimal 1,27 kg ?',
        options: ['2', '7', '1', '0'],
        expectedAnswer: '2',
        page: 3,
      },
      {
        type: 'multiple_choice',
        question: 'وفقاً لأسعار الغاز في ص. 6 (80 octane: 6,75 LE - 92 octane: 8,00 LE - 95 octane: 9,00 LE)، ما هو النوع الأقل سعراً؟',
        options: ['L\'essence à 80 octane (6,75 LE)', 'L\'essence à 92 octane (8,00 LE)', 'L\'essence à 95 octane (9,00 LE)'],
        expectedAnswer: 'L\'essence à 80 octane (6,75 LE)',
        page: 6,
      },
    ],
    concepts: [
      {
        id: 'off_math_u1_l1_c1',
        conceptNumber: 1,
        titleAr: 'قراءة الأعداد العشرية وتحديد خانة الألف',
        titleEn: 'Decimals up to the Thousandths Place',
        sourceText: 'يتكون العدد العشري من جزء صحيح وفاصلة عشرية وأجزاء من عشرة ومئة وألف.',
        keyPoints: [
          '0,1 يعني جزء واحد من عشرة أجزاء.',
          '0,01 يعني جزء واحد من مئة جزء.',
          '0,001 يعني جزء واحد من ألف جزء متساوٍ.',
        ],
        dailyLifeExampleAr: 'عند وزن الفاكهة في الميزان الإلكتروني ويظهر 1,525 كجم، فالرقم 5 الأخير هو 5 جرامات (أجزاء من ألف من الكيلو).',
        dailyLifeExampleEn: 'On a supermarket electronic scale showing 1.525 kg, the final 5 represents 5 grams (thousandths of a kilogram).',
        storyAnalogyAr: 'تخيلي رغيف خبز قطعناه إلى 1000 قطعة صغيرة جداً متساوية، كل فتاتة هي جزء من ألف!',
        storyAnalogyEn: 'Imagine cutting a cake into 1,000 equal tiny crumbs: each crumb is one thousandth!',
        prerequisiteAr: 'معرفة الأعداد الصحيحة وخانة العشرات والمئات.',
        prerequisiteEn: 'Understanding whole numbers place values.',
        visualType: 'diagram',
        misconceptions: [
          {
            id: 'mis_ar_pv_tenths',
            trigger: 'الرقم 8',
            explanation: 'اخترتِ الرقم 8، وهو في خانة الأجزاء من عشرة، لكن السؤال عن خانة الأجزاء من ألف.',
            remediation: 'عدّي الخانات بعد الفاصلة بالترتيب: الأولى أجزاء من عشرة، الثانية أجزاء من مئة، الثالثة أجزاء من ألف. في 0,875 الرقم 5 هو الثالث.',
          },
          {
            id: 'mis_ar_pv_hundredths',
            trigger: 'الرقم 7',
            explanation: 'اخترتِ الرقم 7، وهو في خانة الأجزاء من مئة، لا خانة الأجزاء من ألف.',
            remediation: 'كل خانة لليمين تساوي عُشر التي قبلها؛ الرقم الثالث بعد الفاصلة هو الأجزاء من ألف وهو 5.',
          },
          {
            id: 'mis_ar_pv_units',
            trigger: 'الرقم 0',
            explanation: 'اخترتِ الرقم 0 وهو الجزء الصحيح قبل الفاصلة، وليس في الجزء العشري.',
            remediation: 'ابدئي العدّ بعد الفاصلة مباشرة، لا قبلها؛ الرقم الثالث بعد الفاصلة هو 5.',
          },
        ],
        distractors: ['الرقم 8|mis_ar_pv_tenths', 'الرقم 7|mis_ar_pv_hundredths', 'الرقم 0|mis_ar_pv_units'],
      },
    ],
  }
```
