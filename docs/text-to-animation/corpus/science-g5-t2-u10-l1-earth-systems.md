# Les systèmes de la Terre : hydrosphère et biosphère

- **المادة:** Sciences (français), Grade 5, Term 2
- **نوع الدرس:** system / process
- **ملف المصدر:** `src/data/curriculum/scienceFrTerm2Curriculum2026.ts`
- **الشكل:** مدخل المنهج كامل كما يقرأه التطبيق (TS object literal)، منسوخ حرفيًا.

> النص تحت هو نفسه اللي التطبيق بيقراه. مفيش تلخيص ومفيش إعادة صياغة.

```ts
{
    concept: '3.1', n: 3, unitNumber: 10, unitFr: U31.fr, unitEn: U31.en, unitAr: U31.ar,
    page: 11, pages: '11–13', status: 'VERIFIED-PAGES',
    fr: 'Les systèmes de la Terre : hydrosphère et biosphère',
    en: 'Earth’s systems: hydrosphere and biosphere',
    ar: 'أنظمة الأرض: الغلاف المائي والمحيط الحيوي',
    objectives: [
      'Nommer les quatre systèmes de la Terre : géosphère, hydrosphère, atmosphère, biosphère.',
      'Décrire l’hydrosphère (71 % de la surface, 96,5 % d’eau salée, 3,5 % d’eau douce) et la biosphère (êtres vivants, biomes).',
      'Donner un exemple d’interaction entre deux systèmes.',
    ],
    vocab: [
      ['géosphère', 'L’enveloppe rocheuse de la Terre : roches, minéraux, reliefs, sol.'],
      ['hydrosphère', 'Toute l’eau de la Terre, sous ses trois états : liquide, solide et gazeux.'],
      ['atmosphère', 'Tous les gaz qui entourent la Terre.'],
      ['biosphère', 'Tous les êtres vivants, y compris les humains.'],
      ['biome', 'Grande région caractérisée par sa végétation, son sol, son climat et sa vie sauvage.'],
      ['eau douce', 'Environ 3,5 % de l’hydrosphère ; la plupart est de l’eau congelée.'],
    ],
    question: 'Quelle part de la surface de la Terre l’eau recouvre-t-elle environ ?',
    options: ['Environ 21 %', 'Environ 50 %', 'Environ 71 %', 'Environ 96,5 %'],
    answer: 'Environ 71 %',
    why: 'L’eau recouvre environ 71 % de la surface de la Terre ; 96,5 % de cette eau est salée et 3,5 % est de l’eau douce.',
    exampleFr: 'Quand une plante pousse dans le sol, la biosphère (la plante) utilise la géosphère (le sol qui fournit des nutriments).',
    exampleEn: 'When a plant grows in soil, the biosphere (the plant) uses the geosphere (soil that supplies nutrients).',
    exampleAr: 'عندما ينمو نبات في التربة، يستفيد المحيط الحيوي (النبات) من الغلاف الصخري (التربة التي تمنحه المغذيات).',
    guide: guide(
      '11–13',
      'Les scientifiques classent ce qui existe sur Terre en quatre systèmes, appelés sphères parce que la Terre a la forme d’une sphère. La géosphère est l’enveloppe rocheuse. L’hydrosphère est toute l’eau de la Terre, sous ses trois états. L’atmosphère est l’ensemble des gaz qui entourent la Terre. La biosphère contient tous les êtres vivants, y compris les humains. Ensemble, ces quatre sphères forment le système terrestre. Les systèmes interagissent : l’hydrosphère et la géosphère produisent l’érosion et la formation de lacs ; l’atmosphère et la biosphère interagissent par la photosynthèse et la respiration des plantes ; la géosphère fournit des nutriments aux plantes. L’eau recouvre environ 71 % de la surface de la Terre, dont 96,5 % d’eau salée (océans, mers, golfes). L’eau douce représente environ 3,5 % de l’hydrosphère, et la plupart est de l’eau congelée. La biosphère est organisée en biomes (déserts, forêts, terres humides) et l’Homme, qui en fait partie, peut influencer tous les systèmes.',
      'Dessine quatre cercles : géosphère, hydrosphère, atmosphère, biosphère. Relie deux cercles par une flèche (par exemple biosphère et géosphère) et écris l’interaction à côté (le sol fournit des nutriments aux plantes). Demande à l’élève de choisir deux autres sphères et de dessiner leur interaction.',
      [
        { prompt: 'Quels sont les quatre systèmes de la Terre ?', expectedAnswer: 'La géosphère, l’hydrosphère, l’atmosphère et la biosphère.' },
        { prompt: 'Quelle part de l’eau de la Terre est de l’eau salée ?', expectedAnswer: 'Environ 96,5 %.' },
      ],
      [
        { prompt: 'Complète : l’hydrosphère renferme toute l’eau de la Terre sous ses trois états : ______, ______ et ______.', expectedAnswer: 'liquide, solide et gazeux.' },
        { prompt: 'Donne un exemple d’interaction entre la géosphère et la biosphère.', expectedAnswer: 'Le sol fournit des nutriments aux plantes.' },
      ],
      [
        { observedResponse: 'La biosphère, c’est seulement les animaux.', diagnosis: 'L’élève oublie les plantes et les humains.', correctivePrompt: 'Relis : la biosphère contient tous les êtres vivants. Les plantes et les humains sont-ils vivants ?' },
        { observedResponse: 'Il y a surtout de l’eau douce sur Terre.', diagnosis: 'L’élève ignore la répartition de l’eau.', correctivePrompt: 'Sur 100 parts d’eau, combien sont salées ? Combien sont douces ?' },
      ],
      [
        'Fais un tableau à deux colonnes : hydrosphère et biosphère, et note trois caractéristiques de chacune.',
        'Raconte à voix haute un exemple d’interaction entre l’hydrosphère et la biosphère (par exemple une plante qui absorbe de l’eau).',
      ],
      [
        { prompt: 'Que représente la biosphère ?', expectedAnswer: 'Tous les êtres vivants, y compris les humains.', successCriterion: 'L’élève inclut plantes, animaux et humains.' },
        { prompt: 'Cite deux caractéristiques de l’hydrosphère.', expectedAnswer: 'Par exemple : toute l’eau sous trois états ; elle recouvre environ 71 % de la surface ; 96,5 % est salée.', successCriterion: 'Deux caractéristiques correctes.' },
      ],
    ),
  }
```
