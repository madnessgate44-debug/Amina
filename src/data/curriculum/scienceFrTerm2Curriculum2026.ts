/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Grade 5 Sciences en français, TERM 2 (second semester).
 *
 * STATUS: PROVISIONAL, because the 2026-2027 Term 2 book is not published (the
 * Ministry Grade 5 catalogue still lists Term 1 only, checked 2026-12-07), so
 * this file carries the 2025-2026 Term 2 book and must be swapped when the
 * 2026-2027 one appears. Entries come from the 2025-2026 edition of the Term 2
 * book (Discovery Education France edition, French medium). Every record carries a
 * status tag at the start of `sourceRef.notes`:
 *   [VERIFIED-PAGES]  book pages were rendered and checked by eye
 *   [PROVISIONAL]     taken from the book's table of contents only (none left: all 21 are page-verified)
 * Swap each entry when the real Term 2 book appears.
 *
 * Source (Egyptian Ministry of Education e-learning content server):
 * https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary5/Term2/StudentBook/Science_FR_prim5_TR2.pdf
 * "Cinquième Primaire, Sciences, 2ème Semestre, 2025 - 2026", 102 PDF pages.
 * Printed textbook page = PDF page - 10.
 *
 * Explanations are app-authored teaching adaptations, not an official
 * Ministry teacher guide.
 */
import type {
  CurriculumTeacherGuide,
  OfficialCurriculumLesson,
} from '../../types/teachingSession';

const EDITION_NOTE = 'Sciences en français, 5e primaire, semestre 2, édition 2025–2026 (PROVISOIRE : le manuel 2026–2027 n’est pas encore publié)';

const U31 = { fr: 'Terme 2 · Thème 3 · Concept 3.1 : Les interactions entre la biosphère et l’hydrosphère', en: 'Term 2 · Theme 3 · Concept 3.1: Biosphere and hydrosphere interactions', ar: 'الفصل الثاني · الموضوع 3 · المفهوم 3.1: التفاعل بين المحيط الحيوي والغلاف المائي' };
const U32 = { fr: 'Terme 2 · Thème 3 · Concept 3.2 : L’eau, une ressource naturelle précieuse', en: 'Term 2 · Theme 3 · Concept 3.2: Water as a precious natural resource', ar: 'الفصل الثاني · الموضوع 3 · المفهوم 3.2: الماء مورد طبيعي ثمين' };
const U41 = { fr: 'Terme 2 · Thème 4 · Concept 4.1 : Les effets de la gravité', en: 'Term 2 · Theme 4 · Concept 4.1: Effects of gravity', ar: 'الفصل الثاني · الموضوع 4 · المفهوم 4.1: آثار الجاذبية' };
const U42 = { fr: 'Terme 2 · Thème 4 · Concept 4.2 : Les motifs de mouvement dans le ciel', en: 'Term 2 · Theme 4 · Concept 4.2: Movement patterns in the sky', ar: 'الفصل الثاني · الموضوع 4 · المفهوم 4.2: أنماط الحركة في السماء' };

type Term2Spec = {
  /** Term 2 numbering: Thème/Unité 3 or 4, Concept 3.1, lesson n. */
  concept: '3.1' | '3.2' | '4.1' | '4.2';
  n: number;
  /** Registry unit number: Term 1 uses 1-9, so Term 2 concepts use 10-13. */
  unitNumber: number;
  unitFr: string;
  unitEn: string;
  unitAr: string;
  page: number;
  pages: string;
  status: 'VERIFIED-PAGES' | 'PROVISIONAL';
  fr: string;
  en: string;
  ar: string;
  objectives: string[];
  vocab: [string, string][];
  question: string;
  options: string[];
  answer: string;
  why: string;
  exampleFr: string;
  exampleEn: string;
  exampleAr: string;
  guide: CurriculumTeacherGuide;
};

const guide = (
  sourcePages: string,
  explanationFr: string,
  workedExampleFr: string,
  guidedPracticeFr: CurriculumTeacherGuide['guidedPracticeFr'],
  independentPracticeFr: CurriculumTeacherGuide['independentPracticeFr'],
  misconceptionDiagnosisFr: CurriculumTeacherGuide['misconceptionDiagnosisFr'],
  remediationFr: string[],
  masteryCheckFr: CurriculumTeacherGuide['masteryCheckFr'],
): CurriculumTeacherGuide => ({
  provenance: 'app_authored',
  sourceEdition: EDITION_NOTE,
  sourcePages,
  explanationFr,
  workedExampleFr,
  guidedPracticeFr,
  independentPracticeFr,
  answerKeyFr: independentPracticeFr.map((item) => item.expectedAnswer),
  misconceptionDiagnosisFr,
  remediationFr,
  masteryCheckFr,
});

const T2: Term2Spec[] = [
  {
    concept: '3.1', n: 1, unitNumber: 10,
    unitFr: U31.fr, unitEn: U31.en, unitAr: U31.ar,
    page: 5, pages: '5–7', status: 'VERIFIED-PAGES',
    fr: 'Comment la biosphère interagit-elle avec l’hydrosphère ?',
    en: 'How does the biosphere interact with the hydrosphere?',
    ar: 'كيف تتفاعل المحيط الحيوي مع الغلاف المائي؟',
    objectives: [
      'Dire où se trouve l’eau sur Terre : lacs, fleuves, mers, océans et eau souterraine.',
      'Expliquer que l’eau change d’état (liquide, solide, vapeur) mais que sa quantité sur Terre ne change pas.',
      'Citer des utilisations de l’eau et dire pourquoi tous les êtres vivants en ont besoin.',
    ],
    vocab: [
      ['hydrosphère', 'L’ensemble de l’eau de la Terre.'],
      ['biosphère', 'L’ensemble des êtres vivants de la Terre.'],
    ],
    question: 'Que devient la quantité d’eau sur Terre quand l’eau change d’état ?',
    options: ['Elle augmente', 'Elle diminue', 'Elle reste la même', 'Elle disparaît'],
    answer: 'Elle reste la même',
    why: 'L’eau change d’état (liquide, glace, vapeur) mais sa quantité sur Terre reste toujours la même : on peut la recycler, pas en fabriquer de nouvelle.',
    exampleFr: 'Une flaque qui sèche au soleil devient de la vapeur : l’eau n’a pas disparu, elle a changé d’état.',
    exampleEn: 'A puddle drying in the sun turns into vapour: the water did not vanish, it changed state.',
    exampleAr: 'بركة ماء تجف تحت الشمس تتحول إلى بخار: الماء لم يختفِ بل غيّر حالته.',
    guide: guide(
      '5–8',
      'L’eau se trouve partout : dans les lacs, les fleuves, les mers, les océans et même sous la terre. Elle recouvre presque les trois quarts de la planète, c’est pourquoi la Terre vue de l’espace ressemble à une boule bleue. L’eau peut être liquide, solide (la glace) ou vapeur dans l’air, et elle passe d’un état à l’autre. La quantité d’eau sur Terre ne change jamais : on peut recycler l’eau, mais on ne peut pas en fabriquer de nouvelle. On utilise l’eau pour boire, préparer les aliments, se laver, faire le ménage, transporter des marchandises par bateau et pour l’industrie. Les animaux et les plantes ont besoin d’eau pour survivre.',
      'Montre une photo de la Terre vue de l’espace et demande pourquoi elle paraît bleue. Puis place un glaçon dans un verre : il fond en eau liquide, et l’eau garde la même quantité. Termine en demandant à l’élève de citer deux utilisations de l’eau dans sa journée.',
      [
        { prompt: 'Cite trois endroits où on trouve de l’eau sur Terre.', expectedAnswer: 'Par exemple : les lacs, les fleuves, les mers et les océans, l’eau souterraine.' },
        { prompt: 'Sous quelles trois formes trouve-t-on l’eau ?', expectedAnswer: 'Liquide, solide (glace) et vapeur.' },
      ],
      [
        { prompt: 'Écris deux façons dont tu utilises l’eau et explique pourquoi l’eau est importante.', expectedAnswer: 'Par exemple : boire et se laver ; l’eau est nécessaire à la survie de tous les êtres vivants.' },
        { prompt: 'La quantité d’eau sur Terre change-t-elle ? Explique.', expectedAnswer: 'Non. L’eau change d’état mais sa quantité reste la même ; on peut la recycler, pas en fabriquer.' },
      ],
      [
        { observedResponse: 'Quand l’eau s’évapore, elle disparaît.', diagnosis: 'L’élève confond changement d’état et disparition.', correctivePrompt: 'Où va l’eau d’une flaque qui sèche ? Dans quel état est-elle maintenant ?' },
        { observedResponse: 'On peut fabriquer de la nouvelle eau.', diagnosis: 'L’élève ignore que la quantité d’eau de la Terre est constante.', correctivePrompt: 'On peut recycler l’eau. Peut-on la fabriquer ? Relis la phrase clé de la leçon.' },
      ],
      [
        'Refais l’expérience du glaçon qui fond et dis dans quel état est l’eau avant et après.',
        'Dessine les trois états de l’eau (liquide, glace, vapeur) et écris une phrase pour chacun.',
      ],
      [
        { prompt: 'Que devient la quantité d’eau quand l’eau change d’état ?', expectedAnswer: 'Elle reste la même.', successCriterion: 'L’élève dit que la quantité ne change pas.' },
        { prompt: 'Pourquoi la Terre vue de l’espace paraît-elle bleue ?', expectedAnswer: 'Parce que l’eau recouvre presque les trois quarts de la planète.', successCriterion: 'L’élève relie la couleur à l’eau qui recouvre la majeure partie de la Terre.' },
      ],
    ),
  },
  {
    concept: '3.1', n: 2, unitNumber: 10, unitFr: U31.fr, unitEn: U31.en, unitAr: U31.ar,
    page: 8, pages: '8–10', status: 'VERIFIED-PAGES',
    fr: 'Les plans d’eau et les ressources renouvelables',
    en: 'Bodies of water and renewable resources',
    ar: 'أنواع المسطحات المائية والموارد المتجددة',
    objectives: [
      'Associer lac, fleuve, océan (ou mer) et eau souterraine à leur description.',
      'Expliquer pourquoi les plantes et l’eau sont des ressources renouvelables.',
      'Classer des êtres vivants et des objets non vivants de son environnement.',
    ],
    vocab: [
      ['lac', 'Plan d’eau entouré de terre de toutes les directions, souvent douce et parfois salée.'],
      ['fleuve', 'Eau qui s’écoule d’une région de haute altitude vers une région d’altitude plus basse.'],
      ['océan (ou mer)', 'Un énorme plan d’eau salée.'],
      ['eau souterraine', 'Eau qui se trouve sous la surface de la terre et s’infiltre à travers des roches poreuses.'],
    ],
    question: 'Quel plan d’eau est un énorme plan d’eau salée ?',
    options: ['Le lac', 'Le fleuve', 'L’océan (ou la mer)', 'L’eau souterraine'],
    answer: 'L’océan (ou la mer)',
    why: 'Un lac est entouré de terre ; un fleuve s’écoule d’une région haute vers une région plus basse ; l’eau souterraine est sous la surface ; l’océan (ou la mer) est un énorme plan d’eau salée.',
    exampleFr: 'Dans la cour de l’école, une plante, un oiseau et un ballon sont différents : les deux premiers sont vivants, le ballon est non vivant.',
    exampleEn: 'In the school yard a plant, a bird and a ball differ: the first two are living, the ball is not.',
    exampleAr: 'في فناء المدرسة: النبات والعصفور كائنان حيّان، أما الكرة فغير حيّة.',
    guide: guide(
      '8–10',
      'Il existe plusieurs genres de plans d’eau. Un lac est un plan d’eau entouré de terre de toutes les directions, souvent d’eau douce et parfois salée. Un fleuve est de l’eau qui s’écoule d’une région de haute altitude vers une région d’altitude plus basse. L’océan (ou la mer) est un énorme plan d’eau salée. L’eau souterraine se trouve sous la surface de la terre et s’infiltre à travers des roches poreuses. Les plantes et l’eau sont des ressources renouvelables : elles se renouvellent au fil du temps. Dans une enquête sur ton environnement, tu observes, tu listes puis tu classes les êtres vivants et les objets non vivants, et tu cherches comment ils sont nécessaires les uns aux autres.',
      'Écris les quatre mots (eau souterraine, lac, océan ou mer, fleuve) au tableau et lis les quatre descriptions à voix haute. L’élève associe chaque mot à sa description. Ensuite, dans la cour ou le jardin, il liste cinq êtres vivants et cinq objets non vivants et les classe.',
      [
        { prompt: 'Quel plan d’eau est entouré de terre de toutes les directions ?', expectedAnswer: 'Le lac.' },
        { prompt: 'Où se trouve l’eau souterraine ?', expectedAnswer: 'Sous la surface de la terre, à travers des roches poreuses.' },
      ],
      [
        { prompt: 'Associe : (1) entouré de terre, (2) s’écoule d’une région haute vers une région plus basse, (3) énorme plan d’eau salée, (4) sous la surface.', expectedAnswer: '(1) lac ; (2) fleuve ; (3) océan ou mer ; (4) eau souterraine.' },
        { prompt: 'Cite un être vivant et un objet non vivant que tu peux observer près de ton école.', expectedAnswer: 'Par exemple : un arbre (vivant) et une pierre (non vivant).' },
      ],
      [
        { observedResponse: 'Un fleuve est un énorme plan d’eau salée.', diagnosis: 'L’élève confond fleuve et océan.', correctivePrompt: 'Quel plan d’eau coule d’un endroit haut vers un endroit plus bas ? Lequel est salé ?' },
        { observedResponse: 'L’eau souterraine est un lac sous une maison.', diagnosis: 'L’élève imagine une cavité remplie d’eau au lieu d’une eau dans des roches poreuses.', correctivePrompt: 'Imagine une éponge : l’eau s’infiltre dans les petits trous. Comment l’eau souterraine est-elle dans la terre ?' },
      ],
      [
        'Relis les quatre descriptions et souligne le mot clé de chacune (entouré, s’écoule, salée, sous la surface).',
        'Refais le classement vivant / non vivant avec cinq objets de la maison.',
      ],
      [
        { prompt: 'Quel plan d’eau est un énorme plan d’eau salée ?', expectedAnswer: 'L’océan (ou la mer).', successCriterion: 'L’élève nomme l’océan ou la mer.' },
        { prompt: 'Les plantes sont-elles une ressource renouvelable ? Justifie en une phrase.', expectedAnswer: 'Oui : elles se renouvellent, par exemple en repoussant ou à partir de graines. Réponse type rédigée par l’app, le manuel ne donne pas de corrigé.', successCriterion: 'L’élève répond oui et donne une raison de renouvellement.' },
      ],
    ),
  },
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
  },
  {
    concept: '3.1', n: 4, unitNumber: 10, unitFr: U31.fr, unitEn: U31.en, unitAr: U31.ar,
    page: 14, pages: '14', status: 'VERIFIED-PAGES',
    fr: 'Les types d’écosystèmes aquatiques',
    en: 'Types of aquatic ecosystems',
    ar: 'أنواع النظم البيئية المائية',
    objectives: [
      'Classer les écosystèmes aquatiques en écosystèmes d’eau salée et écosystèmes d’eau douce.',
      'Décrire les écosystèmes d’eau salée : océans, mers, régions des coraux et des marées, lacs salés.',
      'Décrire les écosystèmes d’eau douce : étangs, lacs comme le lac Nasser, ruisseaux et fleuves.',
    ],
    vocab: [
      ['écosystème aquatique', 'Un écosystème qui se trouve dans l’eau ; on peut les classer de différentes façons.'],
      ['région des marées', 'Une région le long de la plage : à la marée haute elle est immergée, à la marée basse l’eau se retire.'],
      ['lac salé', 'Un lac qui renferme une grande concentration de sels minéraux, comme le lac Bardawil en Égypte ou le lac Assal à Djibouti.'],
    ],
    question: 'Pourquoi les poissons ne peuvent-ils pas vivre dans un lac salé comme le lac Bardawil ?',
    options: ['Parce que l’eau y est trop froide', 'Parce que le lac renferme une très grande concentration de sels minéraux', 'Parce que l’eau y est douce', 'Parce que le lac se dessèche en été'],
    answer: 'Parce que le lac renferme une très grande concentration de sels minéraux',
    why: 'Les lacs salés renferment une grande concentration de sels minéraux ; ils sont trop salés pour les poissons et la plupart des animaux aquatiques, et seules quelques plantes et des bactéries y vivent.',
    exampleFr: 'Le lac Bardawil en Égypte et le lac Assal à Djibouti sont des lacs salés ; le lac Nasser en Égypte est un écosystème d’eau douce.',
    exampleEn: 'Lake Bardawil in Egypt and Lake Assal in Djibouti are salt lakes; Lake Nasser in Egypt is a freshwater ecosystem.',
    exampleAr: 'بحيرة البردويل في مصر وبحيرة عسل في جيبوتي بحيرتان مالحتان، أما بحيرة ناصر في مصر فهي نظام بيئي للمياه العذبة.',
    guide: guide(
      '14',
      'Il y a différents types d’écosystèmes aquatiques et on peut les classer de différentes façons. Les écosystèmes de l’eau salée recouvrent une grande partie de la surface de la terre : les océans et les mers renferment une quantité énorme d’êtres vivants, avec des régions peu profondes comme les régions des coraux et des marées, et des régions trop profondes pour que la lumière du Soleil y arrive. Certains lacs, comme le lac Bardawil en Égypte et le lac Assal à Djibouti, sont salés : ils renferment une grande concentration de sels minéraux et sont trop salés pour les poissons et la plupart des animaux aquatiques. Les écosystèmes de l’eau douce renferment les étangs et la plupart des lacs, comme le lac Nasser en Égypte ; certains étangs et lacs se dessèchent aux mois d’été chauds et leurs plantes et animaux doivent s’adapter. Il y a aussi des écosystèmes d’eau douce dans les plans d’eau courante, comme les ruisseaux et les fleuves.',
      'Trace deux colonnes : eau salée et eau douce. Lis chaque description de la page (océan, région des marées, lac salé, étang, ruisseau) et place-la dans la bonne colonne en soulignant la caractéristique qui la définit.',
      [
        { prompt: 'Cite deux écosystèmes d’eau salée.', expectedAnswer: 'Par exemple : les océans et les mers, les régions des coraux et des marées, les lacs salés.' },
        { prompt: 'Cite un lac d’eau douce en Égypte.', expectedAnswer: 'Le lac Nasser.' },
      ],
      [
        { prompt: 'Classe : lac Bardawil, ruisseau, océan, étang (eau salée ou eau douce ?).', expectedAnswer: 'Eau salée : lac Bardawil, océan. Eau douce : ruisseau, étang.' },
        { prompt: 'Que doivent faire les plantes et les animaux des lacs qui se dessèchent en été ?', expectedAnswer: 'Ils doivent s’adapter à ce changement.' },
      ],
      [
        { observedResponse: 'Tous les lacs sont d’eau douce.', diagnosis: 'L’élève ignore l’existence des lacs salés.', correctivePrompt: 'Relis le paragraphe sur le lac Bardawil : que renferme-t-il en grande concentration ?' },
        { observedResponse: 'Les écosystèmes aquatiques sont tous pareils.', diagnosis: 'L’élève ne classe pas selon le genre d’eau.', correctivePrompt: 'Quelle différence y a-t-il entre l’eau d’un océan et l’eau d’un ruisseau ?' },
      ],
      [
        'Relis le texte en soulignant la caractéristique qui définit chaque écosystème, comme le demande l’activité.',
        'Fais un tableau à deux colonnes (eau salée / eau douce) et place-y cinq écosystèmes de la leçon.',
      ],
      [
        { prompt: 'Quels sont les deux grands types d’écosystèmes aquatiques ?', expectedAnswer: 'Les écosystèmes d’eau salée et les écosystèmes d’eau douce.', successCriterion: 'L’élève nomme les deux types.' },
        { prompt: 'Pourquoi peu d’êtres vivants vivent-ils dans un lac salé ?', expectedAnswer: 'Parce que la concentration de sels minéraux y est très grande.', successCriterion: 'L’élève relie la salinité à la rareté des êtres vivants.' },
      ],
    ),
  },
  {
    concept: '3.1', n: 5, unitNumber: 10, unitFr: U31.fr, unitEn: U31.en, unitAr: U31.ar,
    page: 15, pages: '15–17', status: 'VERIFIED-PAGES',
    fr: 'Les écosystèmes aquatiques et l’importance de l’eau',
    en: 'Aquatic ecosystems and the importance of water',
    ar: 'النظم البيئية المائية وأهمية الماء',
    objectives: [
      'Comparer l’étang, le ruisseau et la mer (ou l’océan) : genre de l’eau, mouvement de l’eau et êtres vivants.',
      'Expliquer que chaque être vivant a son milieu qui lui convient.',
      'Écrire une interprétation scientifique (hypothèse, preuves, raisonnement) sur l’importance de l’eau pour les êtres vivants.',
    ],
    vocab: [
      ['étang', 'Plan d’eau douce et stagnante ; les plantes de lotus y poussent, les salamandres, les grenouilles et certains vers y vivent.'],
      ['ruisseau', 'Écosystème d’eau douce, froide, à écoulement rapide ; le saumon et le poisson-chat y vivent.'],
      ['courants de l’océan', 'Les motifs de mouvement de l’eau des océans, qui tournent autour du monde.'],
    ],
    question: 'Quel écosystème renferme de l’eau douce, froide, à écoulement rapide, où vivent le saumon et le poisson-chat ?',
    options: ['L’étang', 'Le ruisseau', 'La mer', 'Le lac salé'],
    answer: 'Le ruisseau',
    why: 'L’étang est d’eau douce mais stagnante ; la mer est salée ; le ruisseau est un écosystème d’eau douce, froide, dont l’écoulement est rapide, et le saumon et le poisson-chat y vivent.',
    exampleFr: 'Les baleines vivent dans les océans seulement et les méduses ne peuvent pas vivre dans les étangs : chaque être vivant a son milieu qui lui convient.',
    exampleEn: 'Whales live only in oceans and jellyfish cannot live in ponds: each living thing has the environment that suits it.',
    exampleAr: 'الحيتان تعيش في المحيطات فقط وقناديل البحر لا تستطيع العيش في البرك: لكل كائن حي بيئة تناسبه.',
    guide: guide(
      '15–17',
      'Pourquoi les baleines vivent-elles dans les océans seulement ? Parce que les écosystèmes des étangs et des océans sont très différents, et chaque être vivant a son milieu qui lui convient. L’eau des étangs est douce et stagnante ; les plantes de lotus y poussent, et les salamandres, les grenouilles et certains vers y vivent. Les ruisseaux sont des écosystèmes d’eau douce, froide, à écoulement rapide ; le saumon et le poisson-chat y vivent. Les mers et les océans sont les plus grands écosystèmes aquatiques salés : l’eau y est en mouvement continuel, et l’eau des océans tourne autour du monde dans des motifs nommés courants de l’océan ; on y trouve les dauphins, l’étoile de mer, le varech et les poissons aplatis comme le poisson de Moïse. Pour terminer le concept, tu rédiges une interprétation scientifique : d’abord ton hypothèse, puis des preuves qui la supportent, puis ton interprétation avec ton raisonnement, pour expliquer comment la biosphère réagit avec l’hydrosphère et décrire l’importance de l’eau pour les êtres vivants.',
      'Remplis une ligne du tableau des idées pour l’étang : genre de l’eau (douce), mouvement de l’eau (stagnante), êtres vivants (lotus, salamandres, grenouilles, vers). Puis fais de même pour le ruisseau et la mer.',
      [
        { prompt: 'Quelle est la différence entre le genre de l’eau des mers et celui des ruisseaux ?', expectedAnswer: 'L’eau des mers est salée, l’eau des ruisseaux est douce.' },
        { prompt: 'Comment l’eau de l’océan se déplace-t-elle ?', expectedAnswer: 'En mouvement continuel, dans des motifs nommés courants de l’océan.' },
      ],
      [
        { prompt: 'Complète le tableau : étang / ruisseau / océan-mer (genre de l’eau, mouvement, êtres vivants).', expectedAnswer: 'Étang : douce, stagnante, lotus-salamandres-grenouilles-vers. Ruisseau : douce, froide et rapide, saumon et poisson-chat. Océan-mer : salée, mouvement continuel (courants), dauphins-étoile de mer-varech-poisson de Moïse.' },
        { prompt: 'Cite un exemple d’interaction entre l’hydrosphère et la biosphère dans un écosystème aquatique.', expectedAnswer: 'Par exemple : les plantes et les animaux sont adaptés au genre d’eau de leur milieu ; chaque être vivant vit dans le milieu qui lui convient.' },
      ],
      [
        { observedResponse: 'N’importe quel animal peut vivre dans n’importe quel plan d’eau.', diagnosis: 'L’élève ignore que chaque être vivant a son milieu.', correctivePrompt: 'La méduse peut-elle vivre dans un étang ? Pourquoi ?' },
        { observedResponse: 'L’eau de l’océan est immobile.', diagnosis: 'L’élève ignore les courants de l’océan.', correctivePrompt: 'Relis : dans quels motifs l’eau des océans tourne-t-elle autour du monde ?' },
      ],
      [
        'Refais le tableau des idées sans regarder la leçon, puis vérifie-le.',
        'Écris les trois étapes d’une interprétation scientifique : hypothèse, preuves, raisonnement.',
      ],
      [
        { prompt: 'Pourquoi la baleine vit-elle dans l’océan seulement ?', expectedAnswer: 'Parce que chaque être vivant a son milieu qui lui convient.', successCriterion: 'L’élève relie l’être vivant à son milieu.' },
        { prompt: 'Cite les trois parties d’une interprétation scientifique.', expectedAnswer: 'L’hypothèse, les preuves et l’interprétation avec le raisonnement.', successCriterion: 'Les trois parties sont nommées dans l’ordre.' },
      ],
    ),
  },
  {
    concept: '3.2', n: 1, unitNumber: 11, unitFr: U32.fr, unitEn: U32.en, unitAr: U32.ar,
    page: 19, pages: '19–22', status: 'VERIFIED-PAGES',
    fr: 'L’eau, la plus importante des ressources naturelles',
    en: 'Water, the most important natural resource',
    ar: 'الماء أهم الموارد الطبيعية',
    objectives: [
      'Expliquer pourquoi l’eau est considérée la plus importante ressource naturelle sur la surface de la terre.',
      'Citer des utilisations de l’eau en Égypte : boire, laver, l’agriculture, produire l’électricité au Haut Barrage à Assouan, la pêche et le transport.',
      'Décrire les plans d’eau : fleuves, lacs, terres humides, estuaires, eau souterraine et océans.',
    ],
    vocab: [
      ['ressources naturelles', 'Des ressources qui varient sur la surface de la terre, comme les minéraux (l’or, l’argent, l’aluminium) et l’eau.'],
      ['terres humides', 'Des régions où le niveau de l’eau est plus élevé que la surface de la terre, comme les étangs et les marécages.'],
      ['estuaire', 'Le lieu de rencontre du fleuve avec l’océan ou la mer, où l’eau salée se mélange à l’eau douce.'],
      ['eau souterraine', 'L’eau stockée dans les fissures et les pores des roches souterraines ; il y en a plus que toutes les eaux des fleuves et des lacs.'],
    ],
    question: 'Laquelle de ces actions ne permet PAS d’économiser la consommation de l’eau ?',
    options: ['Fermer le robinet pendant que tu te brosses les dents', 'Prendre une douche rapide', 'Boire de plus grandes quantités de jus plutôt que d’eau', 'Fermer le robinet pendant que tu te laves les cheveux'],
    answer: 'Boire de plus grandes quantités de jus plutôt que d’eau',
    why: 'Fermer le robinet pendant le brossage des dents ou le lavage des cheveux et prendre une douche rapide économisent l’eau ; boire plus de jus ne réduit pas la consommation d’eau.',
    exampleFr: 'En Égypte, on dépend de l’eau pour produire l’électricité dans le Haut Barrage à Assouan et aussi pour l’agriculture.',
    exampleEn: 'In Egypt, people depend on water to produce electricity at the Aswan High Dam and for agriculture.',
    exampleAr: 'في مصر نعتمد على الماء لإنتاج الكهرباء من السد العالي في أسوان وللزراعة أيضاً.',
    guide: guide(
      '19–22',
      'Les ressources naturelles varient sur la surface de la terre, comme les minéraux (l’or, l’argent, l’aluminium). L’eau est considérée parmi les plus importantes ressources naturelles : l’Homme dépend de l’eau dans de nombreux aspects de sa vie, comme boire, laver le visage et laver les légumes. En Égypte, on dépend de l’eau pour produire l’électricité dans le Haut Barrage à Assouan, et on l’utilise dans l’agriculture, la pêche et le transport des marchandises. Pas toute source d’eau est potable. Les plans d’eau sont variés : le fleuve s’écoule des montagnes vers une mer ou un autre fleuve ; le lac est un grand plan d’eau entouré par la terre, formé quand l’eau se rassemble dans une basse région ; les terres humides (étangs, marécages) ont un niveau d’eau plus élevé que la surface ; l’estuaire est le lieu de rencontre du fleuve avec l’océan ou la mer, où l’eau salée se mélange à l’eau douce ; l’eau souterraine est stockée dans les fissures et les pores des roches ; les océans sont de grandes surfaces d’eau salée qui entourent les continents. Pour économiser l’eau : ferme le robinet en te brossant les dents ou en te lavant les cheveux, et prends une douche rapide.',
      'Remplis la première ligne du tableau des sources d’eau : choisis la source d’eau de ta vie quotidienne (par exemple le robinet, alimenté par un fleuve) et marque si c’est de l’eau douce ou salée. Puis complète une ligne du tableau des plans d’eau, par exemple l’estuaire : eau mélangée (salée + douce), lieu de rencontre du fleuve avec l’océan, habitat de milliers de plantes et d’animaux.',
      [
        { prompt: 'Pourquoi l’eau est-elle une ressource naturelle précieuse ? Cite deux utilisations.', expectedAnswer: 'Par exemple : boire et l’agriculture ; l’Homme dépend de l’eau dans de nombreux aspects de sa vie.' },
        { prompt: 'Qu’est-ce qu’un estuaire ?', expectedAnswer: 'Le lieu de rencontre du fleuve avec l’océan ou la mer, où l’eau salée se mélange à l’eau douce.' },
      ],
      [
        { prompt: 'Complète le tableau des plans d’eau pour : le fleuve, le lac, les terres humides.', expectedAnswer: 'Fleuve : eau douce, s’écoule des montagnes vers une mer ou un autre fleuve. Lac : eau douce (la plupart), entouré de terre, formé dans une basse région. Terres humides : eau douce, niveau d’eau plus élevé que la surface (étangs, marécages).' },
        { prompt: 'Choisis trois façons pratiques d’économiser l’eau.', expectedAnswer: 'Fermer le robinet en se brossant les dents, prendre une douche rapide, fermer le robinet en se lavant les cheveux.' },
      ],
      [
        { observedResponse: 'Toute l’eau de la Terre est potable.', diagnosis: 'L’élève ignore que pas toute source d’eau est potable.', correctivePrompt: 'Relis : peut-on boire l’eau de n’importe quelle source ? Qu’en dit la leçon ?' },
        { observedResponse: 'Il y a peu d’eau souterraine.', diagnosis: 'L’élève sous-estime l’eau souterraine.', correctivePrompt: 'Compare : y a-t-il plus d’eau souterraine ou plus d’eau dans les fleuves et les lacs ?' },
      ],
      [
        'Refais le tableau des plans d’eau avec les six lignes : fleuves, lacs, terres humides, estuaires, eau souterraine, océans.',
        'Raconte deux utilisations de l’eau en Égypte et une façon de l’économiser.',
      ],
      [
        { prompt: 'Pourquoi l’eau est-elle considérée la plus importante ressource naturelle ?', expectedAnswer: 'Parce que l’Homme et tous les êtres vivants dépendent d’elle dans de nombreux aspects de la vie.', successCriterion: 'L’élève donne une raison et un exemple d’utilisation.' },
        { prompt: 'Où l’eau souterraine est-elle stockée ?', expectedAnswer: 'Dans les fissures et les pores des roches souterraines.', successCriterion: 'L’élève nomme les fissures et les pores des roches.' },
      ],
    ),
  },
  {
    concept: '3.2', n: 2, unitNumber: 11, unitFr: U32.fr, unitEn: U32.en, unitAr: U32.ar,
    page: 23, pages: '23–24', status: 'VERIFIED-PAGES',
    fr: 'Les plans d’eau douce sur la surface de la Terre',
    en: 'Freshwater bodies on the surface of the Earth',
    ar: 'مسطحات المياه العذبة على سطح الأرض',
    objectives: [
      'Expliquer l’importance de l’eau douce : boisson, irrigation, agriculture, industrie et production de l’énergie.',
      'Nommer les deux craintes principales : la rareté des ressources et le manque de qualité.',
      'Décrire un bassin versant et expliquer quand une inondation ou une sécheresse a lieu.',
    ],
    vocab: [
      ['rareté des ressources', 'L’eau devient rare ou limitée dans de nombreuses régions du monde.'],
      ['bassin versant', 'Une région où l’eau de différentes sources se rassemble et se dirige dans un seul sens vers une région commune, comme un lac, un golfe, un océan ou une région basse.'],
      ['inondation', 'Elle a lieu quand la précipitation augmente plus que le fleuve ou le cours d’eau ne peut contenir.'],
      ['sécheresse', 'Quand la quantité de pluie est trop petite : le niveau de l’eau s’abaisse et le cours d’eau peut sécher.'],
    ],
    question: 'Quelles sont les deux craintes principales pour l’eau douce ?',
    options: ['La rareté des ressources et le manque de qualité', 'Le froid et la chaleur', 'Les poissons et les bateaux', 'La couleur et le goût'],
    answer: 'La rareté des ressources et le manque de qualité',
    why: 'L’eau devient rare ou limitée dans de nombreuses régions, et la mauvaise qualité de l’eau mène à la perte de vie des milliers chaque an et expose beaucoup de poissons et d’amphibiens au danger de l’extinction.',
    exampleFr: 'Environ 10 % des différents genres des animaux du monde vivent dans les habitats de l’eau douce, et nombreux sont menacés par l’extinction.',
    exampleEn: 'About 10% of the world’s animal kinds live in freshwater habitats, and many are threatened with extinction.',
    exampleAr: 'حوالي 10% من أنواع حيوانات العالم تعيش في مواطن المياه العذبة، والكثير منها مهدد بالانقراض.',
    guide: guide(
      '23–24',
      'Il est devenu plus important que jamais de protéger les milieux de l’eau douce. L’eau douce est utilisée dans la boisson, l’irrigation, l’agriculture, l’industrie et la production de l’énergie. Environ 10 % des différents genres des animaux du monde vivent dans les habitats de l’eau douce, et nombreux sont menacés par l’extinction. Il y a deux craintes principales : la rareté des ressources (l’eau devient rare ou limitée dans de nombreuses régions) et le manque de qualité (la mauvaise qualité de l’eau mène à la perte de vie des milliers chaque an et expose les poissons et les amphibiens à l’extinction). L’eau douce est une ressource précieuse : l’homme et l’animal ne dépendent que de l’eau douce pour boire, et les plantes ont besoin d’eau pour survivre. L’homme conserve l’eau en construisant des barrages, mais beaucoup de gens ne peuvent pas accéder à l’eau douce à cause de la sécheresse. Les bassins versants sont des régions où l’eau de différentes sources se rassemble et se dirige dans un seul sens vers une région commune, comme un lac, un golfe ou un océan. Quand la précipitation augmente plus que le fleuve ne peut contenir, des inondations ont lieu ; si la pluie est trop petite, le niveau de l’eau s’abaisse et le cours d’eau peut sécher.',
      'Dessine le schéma du bassin versant de la page et étiquette-le : courants d’eau, fleuve, sens d’écoulement, lac, bassin versant. Explique à voix haute où va l’eau.',
      [
        { prompt: 'Cite trois utilisations de l’eau douce.', expectedAnswer: 'Par exemple : la boisson, l’irrigation, l’agriculture, l’industrie, la production de l’énergie.' },
        { prompt: 'Qu’est-ce qu’un bassin versant ?', expectedAnswer: 'Une région où l’eau de différentes sources se rassemble et se dirige dans un seul sens vers une région commune.' },
      ],
      [
        { prompt: 'Quand une inondation a-t-elle lieu ? Et quand le cours d’eau peut-il sécher ?', expectedAnswer: 'Inondation : quand la précipitation dépasse ce que le fleuve peut contenir. Sécher : quand la quantité de pluie est trop petite.' },
        { prompt: 'Pourquoi l’eau douce est-elle une ressource précieuse ?', expectedAnswer: 'Parce que l’homme et l’animal ne dépendent que de l’eau douce pour boire, et les plantes en ont besoin pour survivre et grandir.' },
      ],
      [
        { observedResponse: 'L’eau douce est illimitée.', diagnosis: 'L’élève ignore la rareté des ressources.', correctivePrompt: 'Relis : dans combien de régions l’eau devient-elle rare ou limitée ?' },
        { observedResponse: 'Un bassin versant est un bâtiment.', diagnosis: 'L’élève confond le mot avec un ouvrage.', correctivePrompt: 'Regarde le schéma : le bassin versant est une région de la terre. Vers où l’eau s’écoule-t-elle ?' },
      ],
      [
        'Souligne dans le texte deux raisons qui montrent l’importance de l’eau, comme le demande l’activité.',
        'Explique avec tes mots la différence entre une inondation et une sécheresse.',
      ],
      [
        { prompt: 'Nomme les deux craintes principales pour l’eau douce.', expectedAnswer: 'La rareté des ressources et le manque de qualité.', successCriterion: 'Les deux craintes sont nommées.' },
        { prompt: 'Comment l’homme conserve-t-il l’eau ? Cite un moyen de la leçon.', expectedAnswer: 'Par exemple : la construction des barrages pour réserver l’eau.', successCriterion: 'Un moyen correct est cité.' },
      ],
    ),
  },
  {
    concept: '3.2', n: 3, unitNumber: 11, unitFr: U32.fr, unitEn: U32.en, unitAr: U32.ar,
    page: 25, pages: '25–26', status: 'VERIFIED-PAGES',
    fr: 'Les bassins versants : faire des prédictions',
    en: 'Watersheds: making predictions',
    ar: 'أحواض التصريف: وضع التوقعات',
    objectives: [
      'Définir le bassin versant et le rôle des ruisseaux comme affluents de la rivière.',
      'Expliquer que les plans d’eau sont reliés : ce qui se passe à la source influence l’estuaire.',
      'Utiliser la carte des bassins versants pour prédire les plans d’eau affectés par un événement.',
    ],
    vocab: [
      ['bassin versant', 'N’importe quelle surface de la terre où l’eau s’écoule et se rassemble de différentes sources et se dirige dans un seul sens dans une région commune déterminée.'],
      ['affluents de la rivière', 'Les ruisseaux qui s’écoulent dans d’autres fleuves plus grands en volume, ce qui forme de plus grands plans d’eau comme les golfes et les océans.'],
      ['prédire', 'Dire ce qui va se passer avant que cela arrive, à partir d’informations comme la carte des bassins versants.'],
    ],
    question: 'Si l’eau de la source diminue, que se passe-t-il à l’estuaire ?',
    options: ['L’eau de l’estuaire augmente', 'L’eau de l’estuaire diminuera', 'Rien ne change', 'L’estuaire devient un lac'],
    answer: 'L’eau de l’estuaire diminuera',
    why: 'Les plans d’eau sont reliés ensemble : ce qui se passe à la source influence les cours d’eau dans la direction de l’estuaire.',
    exampleFr: 'Sur la carte des bassins versants du Nil, une usine construite près d’un affluent affecte les plans d’eau en suivant le sens d’écoulement.',
    exampleEn: 'On the Nile watershed map, a factory built near a tributary affects the water bodies along the flow direction.',
    exampleAr: 'على خريطة أحواض تصريف النيل، مصنع يُبنى قرب أحد الروافد يؤثر في المسطحات المائية على امتداد اتجاه الجريان.',
    guide: guide(
      '25–26',
      'Le bassin versant est n’importe quelle surface de la terre où l’eau s’écoule et se rassemble de différentes sources et se dirige dans un seul sens dans une région commune déterminée. Les ruisseaux sont les affluents de la rivière : ils s’écoulent dans des fleuves plus grands en volume, ce qui mène à la formation de plus grands plans d’eau comme les golfes et les océans. Les plans d’eau sont reliés ensemble : ce qui se passe à la source influence les cours d’eau dans la direction de l’estuaire ; si l’eau de la source diminue, l’eau de l’estuaire diminuera. Sur la carte des bassins versants, tu cherches les différents repères de l’eau, puis tu prédis l’effet de l’intervention de l’homme : une usine près de la lettre A, un barrage près de la lettre F, une ferme avec un troupeau de bovins près de la lettre D, ou un dépôt de déchets près de la lettre I — à chaque fois, tu suis l’écoulement de l’eau avec un crayon de couleur pour trouver les plans d’eau affectés.',
      'Prends le scénario 1 (usine près de la lettre A) : pose ton crayon sur A et suis le sens d’écoulement de l’eau sur la carte ; chaque plan d’eau sur ce trajet sera affecté par les déchets de l’usine.',
      [
        { prompt: 'Qu’est-ce qu’un bassin versant ?', expectedAnswer: 'Une surface de la terre où l’eau s’écoule, se rassemble de différentes sources et se dirige dans un seul sens dans une région commune.' },
        { prompt: 'Comment la carte nous aide-t-elle à prédire ?', expectedAnswer: 'On y suit l’écoulement de l’eau pour trouver les plans d’eau qui seront affectés par un événement.' },
      ],
      [
        { prompt: 'Une ferme avec un troupeau de bovins est construite près de la lettre D. Comment trouves-tu le trajet des déchets ?', expectedAnswer: 'On suit l’écoulement de l’eau depuis D sur la carte des bassins versants pour voir vers quel cours d’eau les déchets s’écoulent.' },
        { prompt: 'Pourquoi la diminution de l’eau à la source change-t-elle l’estuaire ?', expectedAnswer: 'Parce que les plans d’eau sont reliés : ce qui se passe à la source influence les cours d’eau jusqu’à l’estuaire.' },
      ],
      [
        { observedResponse: 'Un événement à la source ne change rien ailleurs.', diagnosis: 'L’élève ignore que les plans d’eau sont reliés.', correctivePrompt: 'Si l’eau de la source diminue, que dit la leçon pour l’estuaire ?' },
        { observedResponse: 'Les ruisseaux coulent vers les montagnes.', diagnosis: 'L’élève inverse le sens d’écoulement.', correctivePrompt: 'Les ruisseaux sont les affluents de la rivière : vers quels plans d’eau plus grands s’écoulent-ils ?' },
      ],
      [
        'Refais le scénario 4 (dépôt de déchets près de I) en suivant l’écoulement avec ton doigt.',
        'Écris ton propre scénario et demande à un camarade de trouver les plans d’eau affectés.',
      ],
      [
        { prompt: 'Définis le bassin versant en une phrase.', expectedAnswer: 'Une surface où l’eau s’écoule et se rassemble de différentes sources dans un seul sens vers une région commune.', successCriterion: 'La définition contient rassemblement et un seul sens.' },
        { prompt: 'Cite un exemple d’intervention de l’homme qui affecte un bassin versant.', expectedAnswer: 'Par exemple : une usine, un barrage, une ferme ou un dépôt de déchets près d’un cours d’eau.', successCriterion: 'Un exemple des scénarios est cité.' },
      ],
    ),
  },
  {
    concept: '3.2', n: 4, unitNumber: 11, unitFr: U32.fr, unitEn: U32.en, unitAr: U32.ar,
    page: 27, pages: '27–30', status: 'VERIFIED-PAGES',
    fr: 'Conservation, préservation et durabilité des ressources',
    en: 'Conservation, preservation and sustainability of resources',
    ar: 'حفظ الموارد وصونها واستدامتها',
    objectives: [
      'Expliquer la conservation et la préservation des ressources, avec des exemples comme les réserves de Ras Mohamed et de Wadi Hitan.',
      'Expliquer que renouvelable ne veut pas dire illimité (surpêche, puits qui se tarissent, déforestation, érosion).',
      'Définir la durabilité et calculer la quantité d’eau utilisée par jour.',
    ],
    vocab: [
      ['préservation des ressources naturelles', 'Réduire la possibilité d’accéder aux ressources ou leur utilisation, comme dans les zones préservées.'],
      ['conservation des ressources', 'Utiliser les ressources avec plus de prudence pour les protéger et en avoir assez quand on en a besoin.'],
      ['durabilité', 'Utiliser une ressource d’une manière qui n’affecte pas négativement sa disponibilité future.'],
    ],
    question: 'Laquelle est un exemple de préservation des ressources naturelles ?',
    options: ['La surpêche des poissons', 'Attribuer des zones préservées comme la réserve de Ras Mohamed', 'Couper tous les arbres d’une forêt', 'Laisser le robinet ouvert'],
    answer: 'Attribuer des zones préservées comme la réserve de Ras Mohamed',
    why: 'La préservation réduit la possibilité d’accéder aux ressources ou leur utilisation ; les réserves de Ras Mohamed au Sud de Sinaï et de Wadi Hitan au Fayoum interdisent l’épuisement des ressources.',
    exampleFr: 'L’herbe pousse lentement : si les vaches mangent toute l’herbe avant qu’elle ne repousse, la situation est indurable ; avec assez d’espace pour que l’herbe repousse, elle devient durable.',
    exampleEn: 'Grass grows slowly: if cows eat it all before it regrows the situation is unsustainable; with enough space for regrowth it becomes sustainable.',
    exampleAr: 'العشب ينمو ببطء: إذا أكلت الأبقار كل العشب قبل أن ينمو من جديد فالوضع غير مستدام، ومع مساحة كافية لإعادة النمو يصبح مستداماً.',
    guide: guide(
      '27–30',
      'De nombreuses choses qu’on utilise chaque jour sont fabriquées de ressources naturelles : le papier des arbres, le plastique des produits pétroliers, les vêtements des produits végétaux et animaux. La conservation des ressources veut dire leur protection. La préservation des ressources naturelles veut dire réduire la possibilité d’accéder aux ressources ou leur utilisation, comme dans les réserves de Ras Mohamed et de Wadi Hitan où l’épuisement est interdit. Renouvelable ne veut pas dire illimité : la surpêche rend le poisson plus rare, l’eau des puits s’épuise quand les pluies ne la compensent pas, la pollution rend une grande partie de l’eau non potable, la déforestation détruit les forêts et l’érosion emporte le sol. La durabilité signifie utiliser une ressource d’une manière qui n’affecte pas négativement sa disponibilité future, avec une gestion de son utilisation ; la surpopulation, la surconsommation, la répartition inégale et la pollution affectent la durabilité. Dans l’activité « Quelle quantité d’eau utilises-tu ? », tu calcules : se doucher 9,5 litres/min, se brosser les dents robinet ouvert 8,25 litres/min, se laver les mains 2 litres/min, la chasse d’eau 13 litres/fois, la baignoire 150 litres/fois, se brosser les dents robinet fermé 1,75 litre/fois.',
      'Calcule l’eau d’une douche de 4 minutes : 4 × 9,5 = 38 litres. Compare avec se brosser les dents robinet fermé : 1,75 litre. Lequel économise le plus d’eau ?',
      [
        { prompt: 'Cite un exemple d’épuisement des ressources.', expectedAnswer: 'Par exemple : la surpêche des poissons ou les puits qui se tarissent.' },
        { prompt: 'Quelle est la différence entre préservation et utilisation durable ?', expectedAnswer: 'La préservation réduit l’accès aux ressources ; l’utilisation durable continue à les utiliser mais de façon modérée.' },
      ],
      [
        { prompt: 'Calcule : tu te brosses les dents 2 minutes robinet ouvert (8,25 litres/min). Combien de litres ? Et robinet fermé ?', expectedAnswer: '2 × 8,25 = 16,5 litres ; robinet fermé : 1,75 litre. Économie : environ 14,75 litres.' },
        { prompt: 'Pourquoi est-il important de pratiquer une utilisation durable des ressources ?', expectedAnswer: 'Pour ne pas affecter la disponibilité future de la ressource ; réponse type rédigée par l’app, le manuel ne donne pas de corrigé.' },
      ],
      [
        { observedResponse: 'Une ressource renouvelable ne peut pas s’épuiser.', diagnosis: 'L’élève confond renouvelable et illimité.', correctivePrompt: 'Rappelle l’exemple de l’eau : que se passe-t-il quand on puise plus vite que les pluies ne compensent ?' },
        { observedResponse: 'Préserver, c’est utiliser plus.', diagnosis: 'L’élève inverse le sens.', correctivePrompt: 'Dans une réserve comme Ras Mohamed, l’épuisement est interdit : accède-t-on plus ou moins à la ressource ?' },
      ],
      [
        'Note trois habitudes que tu peux changer pour économiser l’eau pendant le jour.',
        'Explique l’exemple des vaches et de l’herbe : quand la situation est-elle durable ?',
      ],
      [
        { prompt: 'Définis la durabilité.', expectedAnswer: 'Utiliser une ressource d’une manière qui n’affecte pas négativement sa disponibilité future.', successCriterion: 'La définition mentionne la disponibilité future.' },
        { prompt: 'Cite deux facteurs qui affectent la durabilité.', expectedAnswer: 'Par exemple : la surpopulation, la surconsommation, la répartition inégale des ressources, la pollution.', successCriterion: 'Deux facteurs corrects.' },
      ],
    ),
  },
  {
    concept: '3.2', n: 5, unitNumber: 11, unitFr: U32.fr, unitEn: U32.en, unitAr: U32.ar,
    page: 31, pages: '31–35', status: 'VERIFIED-PAGES',
    fr: 'L’eau potable et le traitement des eaux usées',
    en: 'Drinking water and wastewater treatment',
    ar: 'مياه الشرب ومعالجة مياه الصرف',
    objectives: [
      'Expliquer l’importance de l’eau potable propre et concevoir un filtre à eau (bouteille, charbon, sable, coton).',
      'Écrire une interprétation scientifique (hypothèse, preuves, raisonnement) sur l’eau comme ressource la plus importante.',
      'Décrire le travail des ingénieurs en traitement des eaux usées.',
    ],
    vocab: [
      ['eau potable', 'L’eau propre qu’on peut boire ; l’eau est une ressource naturelle limitée dont dépendent l’homme et tous les êtres vivants.'],
      ['eaux usées', 'Des eaux qui ont été déjà utilisées, par exemple dans un processus industriel ou à la maison.'],
      ['traitement des eaux usées', 'Le travail des ingénieurs qui conçoivent des outils pour fournir de l’eau propre et vérifient l’absence de substances nocives.'],
    ],
    question: 'Que ne faut-il jamais faire pendant l’expérience du filtre à eau ?',
    options: ['Observer l’eau filtrée', 'Goûter l’eau polluée, même l’échantillon filtré', 'Dessiner le filtre', 'Noter ce qui a fonctionné'],
    answer: 'Goûter l’eau polluée, même l’échantillon filtré',
    why: 'Le manuel le rappelle clairement : ne goûte jamais de l’eau polluée, même pas ton échantillon filtré.',
    exampleFr: 'Les ingénieurs en traitement des eaux usées testent l’eau traitée avant qu’elle ne soit rejetée dans les rivières et les lacs, pour s’assurer qu’elle est sécuritaire.',
    exampleEn: 'Wastewater treatment engineers test treated water before it is released into rivers and lakes, to make sure it is safe.',
    exampleAr: 'مهندسو معالجة مياه الصرف يختبرون الماء المعالج قبل إطلاقه في الأنهار والبحيرات للتأكد من أنه آمن.',
    guide: guide(
      '31–35',
      'Les gens dans le monde entier utilisent l’eau tous les jours pour boire, nettoyer et se laver. L’eau est une ressource naturelle limitée dont dépendent l’homme et tous les autres êtres vivants. Dans l’enquête « L’eau potable », tu construis un filtre à eau avec une bouteille en plastique, du charbon, du sable et des boules de coton, tu testes ta conception, et tu réponds : qu’est-ce qui a fonctionné, qu’est-ce qui n’a pas fonctionné, qu’est-ce qui pourrait mieux fonctionner ? Rappelle-toi : ne goûte jamais de l’eau polluée, même pas ton échantillon filtré. L’eau à la Terre est recyclée et réutilisée grâce à l’énergie solaire, le moteur du cycle de l’eau, et l’homme aide aussi au mouvement de l’eau. Les eaux usées sont des eaux déjà utilisées ; les ingénieurs en traitement des eaux usées conçoivent des outils qui fournissent de l’eau propre, surveillent la qualité de l’eau et vérifient l’absence de substances nocives. Ils testent l’eau traitée avant qu’elle ne soit rejetée dans les rivières et les lacs ou utilisée par les humains, et ils peuvent concevoir des moyens de protéger une communauté contre les inondations. Pour terminer le concept, tu écris une interprétation scientifique : ton hypothèse, des preuves qui la soutiennent, puis ton explication avec ton raisonnement, pour répondre : pourquoi l’eau est-elle considérée comme la ressource naturelle la plus importante ?',
      'Planifie ton filtre : dessine la bouteille coupée et place les couches (coton, sable, charbon). Prédis ce que chaque couche retient, puis compare avec ton échantillon filtré — sans jamais le goûter.',
      [
        { prompt: 'Quels matériaux utilise-t-on pour fabriquer le filtre à eau ?', expectedAnswer: 'Une bouteille en plastique avec couvercle, du charbon, du sable, des boules de coton, un récipient, de l’eau.' },
        { prompt: 'Que sont les eaux usées ?', expectedAnswer: 'Des eaux qui ont été déjà utilisées.' },
      ],
      [
        { prompt: 'Cite deux choses que font les ingénieurs en traitement des eaux usées.', expectedAnswer: 'Par exemple : ils conçoivent des outils pour fournir de l’eau propre, surveillent la qualité de l’eau, testent l’eau traitée, aident à décider où construire les installations.' },
        { prompt: 'Écris les trois parties de ton interprétation scientifique sur l’importance de l’eau.', expectedAnswer: 'Mon hypothèse ; les preuves qui la soutiennent ; l’explication scientifique avec le raisonnement.' },
      ],
      [
        { observedResponse: 'On peut goûter l’eau filtrée si elle paraît propre.', diagnosis: 'L’élève ignore la consigne de sécurité.', correctivePrompt: 'Que rappelle le manuel ? Même filtrée, l’eau de l’expérience ne se goûte jamais.' },
        { observedResponse: 'L’eau utilisée disparaît.', diagnosis: 'L’élève ignore le recyclage de l’eau.', correctivePrompt: 'L’eau à la Terre est recyclée et réutilisée : quel est le moteur du cycle de l’eau ?' },
      ],
      [
        'Liste trois questions à te poser après le test du filtre : qu’est-ce qui a fonctionné, n’a pas fonctionné, pourrait mieux fonctionner ?',
        'Cherche une autre carrière qui aide à gérer la consommation de l’eau et note-la.',
      ],
      [
        { prompt: 'Pourquoi l’eau est-elle considérée comme la ressource naturelle la plus importante ?', expectedAnswer: 'Parce que c’est une ressource limitée dont dépendent l’homme et tous les autres êtres vivants pour survivre.', successCriterion: 'L’élève relie eau et survie des êtres vivants.' },
        { prompt: 'Que vérifient les ingénieurs avant de rejeter l’eau traitée dans les rivières ?', expectedAnswer: 'Ils testent l’eau traitée pour s’assurer qu’elle est sécuritaire.', successCriterion: 'L’élève mentionne le test de sécurité.' },
      ],
    ),
  },
  {
    concept: '4.1', n: 1, unitNumber: 12, unitFr: U41.fr, unitEn: U41.en, unitAr: U41.ar,
    page: 55, pages: '55–57', status: 'VERIFIED-PAGES',
    fr: 'Pourquoi les corps tombent-ils ?',
    en: 'Why do objects fall?',
    ar: 'لماذا تسقط الأجسام؟',
    objectives: [
      'Prédire ce qui se passera à l’atterrissage des parachutistes et dire pourquoi les corps tombent au sol.',
      'Identifier les éléments communs entre des photos de mouvement (une fille qui tombe de son vélo, verser de l’huile).',
      'Observer l’effet de la gravité terrestre sur le mouvement des objets, sur Terre et dans le ciel.',
    ],
    vocab: [
      ['gravité', 'La force qui fait tomber les corps en direction de la surface de la Terre.'],
    ],
    question: 'Pourquoi le mouvement du garçon qui glisse est-il dirigé vers le sol ?',
    options: ['À cause du vent', 'À cause de la gravité terrestre', 'À cause de la rotation de la Terre', 'Par hasard'],
    answer: 'À cause de la gravité terrestre',
    why: 'La gravité terrestre attire les corps vers le sol ; sans force gravitationnelle, le mouvement du garçon ne continuerait pas vers le bas.',
    exampleFr: 'Une fille tombe de son vélo et l’huile versée coule vers le bas : dans les deux photos, la gravité attire vers la Terre.',
    exampleEn: 'A girl falls off her bike and poured oil flows downward: in both photos gravity pulls toward the Earth.',
    exampleAr: 'فتاة تسقط عن دراجتها والزيت المسكوب ينساب نحو الأسفل: في الصورتين تجذب الجاذبية نحو الأرض.',
    guide: guide(
      '55–57',
      'Regarde la photo des parachutistes amateurs : à leur atterrissage, ils se dirigent vers la surface de la Terre. As-tu déjà remarqué des corps qui tombent d’un endroit élevé vers la surface de la terre ? Les corps tombent au sol à cause de la gravité. Dans les photos « une fille tombe de son vélo » et « verser de l’huile », l’élément commun est le mouvement vers le bas, dont la raison est la gravité. On voit l’effet de la gravité partout autour de nous, dans les grands et les petits phénomènes : le garçon qui glisse est dirigé vers le sol, et c’est aussi la gravité qui fait que la Lune tourne autour de la Terre. Sans force gravitationnelle, le mouvement du garçon ne continuerait pas vers le bas.',
      'Observe les deux photos (la fille et l’huile) avec un camarade : liste deux similitudes, puis nomme la raison du mouvement dans chaque photo. Termine en citant deux effets de la gravité autour de toi.',
      [
        { prompt: 'Pourquoi les corps tombent-ils au sol ?', expectedAnswer: 'À cause de la gravité, qui les attire vers la surface de la Terre.' },
        { prompt: 'Qu’est-ce qui fait que la Lune tourne autour de la Terre ?', expectedAnswer: 'La gravité (la force gravitationnelle de la Terre).' },
      ],
      [
        { prompt: 'Prédis ce qui se passera à l’atterrissage des parachutistes.', expectedAnswer: 'Ils descendront en direction de la surface de la Terre, attirés par la gravité.' },
        { prompt: 'Cite un grand et un petit phénomène où l’on voit l’effet de la gravité.', expectedAnswer: 'Par exemple : la Lune qui tourne autour de la Terre (grand) et un objet qui tombe de la table (petit).' },
      ],
      [
        { observedResponse: 'Les corps tombent par hasard.', diagnosis: 'L’élève ne relie pas la chute à une force.', correctivePrompt: 'Observe l’huile versée : dans quel sens coule-t-elle toujours ? Quelle force la tire ?' },
        { observedResponse: 'La gravité n’agit que sur les objets lourds.', diagnosis: 'L’élève limite la gravité aux gros objets.', correctivePrompt: 'L’huile est légère : coule-t-elle vers le bas ? La Lune est immense : que fait-elle autour de la Terre ?' },
      ],
      [
        'Liste trois objets qui tombent dans ta journée et dis quelle force les attire.',
        'Explique à voix haute pourquoi le garçon qui glisse est dirigé vers le sol.',
      ],
      [
        { prompt: 'Qu’est-ce que la gravité ?', expectedAnswer: 'La force qui attire les corps vers la surface de la Terre.', successCriterion: 'L’élève nomme une force d’attraction vers la Terre.' },
        { prompt: 'Le mouvement du garçon continuerait-il vers le bas sans force gravitationnelle ?', expectedAnswer: 'Non : sans gravité, il ne continuerait pas vers le bas.', successCriterion: 'L’élève répond non et justifie.' },
      ],
    ),
  },
  {
    concept: '4.1', n: 2, unitNumber: 12, unitFr: U41.fr, unitEn: U41.en, unitAr: U41.ar,
    page: 58, pages: '58–59', status: 'VERIFIED-PAGES',
    fr: 'Que sais-tu des effets de la gravité ?',
    en: 'What do you know about the effects of gravity?',
    ar: 'ماذا تعرف عن آثار الجاذبية؟',
    objectives: [
      'Choisir les phrases correctes sur la gravité : elle attire vers le centre de la Terre et agit même sans contact.',
      'Expliquer que la force gravitationnelle augmente avec la masse et diminue avec la distance.',
      'Distinguer les forces : traction, poussée, magnétisme, gravité, frottement, vent.',
    ],
    vocab: [
      ['force de traction', 'Une force qui tire un corps ; les corps se déplacent sous l’effet de la traction et de la poussée.'],
      ['force de poussée', 'Une force qui pousse un corps ; certaines poussées sont faibles (camion jouet), d’autres puissantes (camion réel).'],
      ['force magnétique', 'La force avec laquelle l’aimant tire les trombones vers lui ou pousse un autre aimant.'],
    ],
    question: 'Si la distance entre la Terre et la Lune se dédoublait, la force de gravitation entre elles…',
    options: ['restera la même', 'sera nulle', 'augmentera', 'diminuera'],
    answer: 'diminuera',
    why: 'L’effet de la force de gravité diminue quand la distance entre les corps augmente ; il augmente quand la masse augmente.',
    exampleFr: 'L’aimant tire les trombones vers lui par une force magnétique, et la gravité tire le verre glissé de ta main vers le sol.',
    exampleEn: 'A magnet pulls paper clips with a magnetic force, and gravity pulls a glass slipped from your hand to the floor.',
    exampleAr: 'المغناطيس يجذب مشابك الورق بقوة مغناطيسية، والجاذبية تجذب الكوب المنزلق من يدك نحو الأرض.',
    guide: guide(
      '58–59',
      'Évalue tes idées sur la gravité : la gravité attire les objets vers le centre de la Terre (correct), et l’effet de la gravité demeure même si aucun contact ne se produit entre deux corps (correct). La gravité ne pousse pas un corps vers un autre, elle attire ; elle ne résulte pas de la rotation de la Terre ; et son effet diminue à mesure que le corps s’élève au-dessus de la surface. La masse et la distance changent la force gravitationnelle : si la masse de la Lune se dédoublait, la force gravitationnelle entre la Terre et la Lune augmenterait ; si la distance se dédoublait, elle diminuerait. Les corps se déplacent sous l’effet de deux forces : la force de traction et la force de poussée, qui s’exercent dans différents sens. Il existe différents genres de forces : l’aimant provoque des forces de poussée ou de traction (il tire les trombones par une force magnétique), la gravité tire le verre vers le sol, ton pied exerce une force de frottement avec la terre, et les forces du vent poussent les pales des turbines éoliennes.',
      'Remplis une ligne du tableau Cause | Conséquences : cause = la gravité attire le verre glissé de ta main ; conséquence = le verre tombe vers le sol. Ajoute une ligne pour l’aimant et les trombones.',
      [
        { prompt: 'Quelles phrases sur la gravité sont correctes ?', expectedAnswer: 'La gravité attire les objets vers le centre de la Terre ; son effet demeure même sans contact entre deux corps.' },
        { prompt: 'Que se passerait-il si la masse de la Lune se dédoublait ?', expectedAnswer: 'La force gravitationnelle entre la Terre et la Lune augmenterait.' },
      ],
      [
        { prompt: 'Cite deux genres de forces et un exemple de chacune.', expectedAnswer: 'Par exemple : force magnétique (l’aimant tire les trombones) ; force de poussée (le vent pousse les pales des turbines) ; frottement (le pied frotte la terre).' },
        { prompt: 'La gravité agit-elle sans contact ? Donne un exemple.', expectedAnswer: 'Oui : la Lune tourne autour de la Terre sans la toucher.' },
      ],
      [
        { observedResponse: 'La gravité pousse les corps.', diagnosis: 'L’élève confond poussée et attraction.', correctivePrompt: 'Quand un verre glisse de ta main, est-il poussé ou tiré vers le sol ?' },
        { observedResponse: 'La gravité augmente quand on s’élève.', diagnosis: 'L’élève inverse la relation avec la distance.', correctivePrompt: 'Si la distance Terre-Lune double, la force diminue : que se passe-t-il donc quand on s’éloigne de la Terre ?' },
      ],
      [
        'Refais l’évaluation des cinq phrases et explique pourquoi chacune est correcte ou fausse.',
        'Trouve à la maison un exemple de traction et un exemple de poussée, et note-les.',
      ],
      [
        { prompt: 'Comment la masse change-t-elle la force gravitationnelle ?', expectedAnswer: 'Plus la masse est grande, plus la force gravitationnelle est grande.', successCriterion: 'L’élève relie masse et force dans le bon sens.' },
        { prompt: 'Comment la distance change-t-elle la force gravitationnelle ?', expectedAnswer: 'Plus la distance est grande, plus la force diminue.', successCriterion: 'L’élève relie distance et diminution.' },
      ],
    ),
  },
  {
    concept: '4.1', n: 3, unitNumber: 12, unitFr: U41.fr, unitEn: U41.en, unitAr: U41.ar,
    page: 60, pages: '60–63', status: 'VERIFIED-PAGES',
    fr: 'Que veut-on dire par la gravité ?',
    en: 'What do we mean by gravity?',
    ar: 'ماذا نقصد بالجاذبية؟',
    objectives: [
      'Définir la gravité comme la force d’attraction qui se produit entre les corps.',
      'Expliquer que tout corps élevé vers le haut tombe par l’action de la gravité, avec l’exemple de la balle.',
      'Mener l’enquête sur l’angle de chute des corps et expliquer pourquoi on calcule une moyenne des mesures.',
    ],
    vocab: [
      ['gravité', 'La force d’attraction qui se produit entre les corps ; plus la masse d’un corps est grande, plus sa force de gravitation est grande.'],
      ['chute', 'Le mouvement d’un corps qui tombe vers le sol par l’effet de la force de gravité.'],
      ['orbite', 'La trajectoire fixe dans laquelle la force de gravitation fait tourner les planètes autour du Soleil.'],
    ],
    question: 'Tu lances une balle vers le haut. Que se passe-t-il ensuite, et pourquoi ?',
    options: ['Elle monte pour toujours', 'Elle change de direction et tombe vers le sol à cause de la gravité', 'Elle reste immobile dans l’air', 'Elle disparaît'],
    answer: 'Elle change de direction et tombe vers le sol à cause de la gravité',
    why: 'La direction du mouvement de la balle change à cause de la force de gravité terrestre, qui la tire vers la Terre : d’abord vers le haut, puis elle retombe.',
    exampleFr: 'Un œuf peut glisser de ta main et tomber par terre : la gravité contrôle nos mouvements et nous empêche de flotter comme des astronautes.',
    exampleEn: 'An egg can slip from your hand and fall: gravity controls our movements and keeps us from floating like astronauts.',
    exampleAr: 'بيضة قد تنزلق من يدك وتسقط على الأرض: الجاذبية تتحكم في حركاتنا وتمنعنا من الطفو مثل رواد الفضاء.',
    guide: guide(
      '60–63',
      'La gravité est définie comme la force d’attraction qui se produit entre les corps. On sait que c’est une force parce qu’on voit ses effets autour de nous, comme la chute des corps vers la terre : un œuf glisse de ta main, une balle ou un livre tombent. La force de gravité contrôle nos mouvements et notre équilibre sur la Terre et nous empêche de flotter dans l’air comme des astronautes. Tout corps qui s’élève vers le haut tombe par l’action de la gravité : quand tu lances une balle en l’air, son mouvement est d’abord dirigé vers le haut, puis la direction change et elle tombe vers le sol, parce que la force de gravité terrestre la tire vers la Terre. Une force gravitationnelle apparaît pour tous les corps en raison de leur masse : plus la masse du corps est grande, plus la force qui tire les corps qui l’entourent est importante. La Terre possède une force gravitationnelle plus grande que la Lune ; la Lune tourne autour de la Terre dans une orbite fixe en raison de la gravité terrestre. Dans l’enquête « Que veut-on dire par la chute ? », tu mesures avec un fil, un poids et un rapporteur l’angle de chute du corps vers le sol, avec la règle horizontale puis inclinée, et tu répètes les mesures : les scientifiques prennent de nombreuses mesures et calculent leur moyenne pour être plus précis.',
      'Réalise le montage : attache un fil et un poids à la règle, vérifie avec le niveau à bulle qu’elle est horizontale, puis mesure l’angle entre la règle et le fil. Incline la règle vers le haut puis vers le bas et mesure à nouveau. Note les trois essais dans le tableau.',
      [
        { prompt: 'Définis la gravité.', expectedAnswer: 'La force d’attraction qui se produit entre les corps.' },
        { prompt: 'Pourquoi la Lune tourne-t-elle autour de la Terre ?', expectedAnswer: 'En raison de la gravité terrestre : la Terre, plus massive, exerce une force gravitationnelle plus grande.' },
      ],
      [
        { prompt: 'Qu’observes-tu pour l’angle de chute quand la règle est horizontale puis inclinée ?', expectedAnswer: 'Le fil et le poids restent dirigés vers le sol ; l’angle mesuré avec la règle change quand on l’incline, car la direction de la chute reste vers la Terre. Réponse guidée par l’expérience, le manuel ne donne pas de corrigé.' },
        { prompt: 'Pourquoi les scientifiques prennent-ils de nombreuses mesures puis calculent-ils la moyenne ?', expectedAnswer: 'Pour obtenir des résultats plus précis et réduire l’effet des erreurs de mesure. Réponse type rédigée par l’app.' },
      ],
      [
        { observedResponse: 'Une balle lancée monte sans jamais retomber.', diagnosis: 'L’élève ignore que la gravité change la direction du mouvement.', correctivePrompt: 'Lance la balle : que fait-elle après être montée ? Quelle force l’a tirée vers le bas ?' },
        { observedResponse: 'La Lune tomberait sur la Terre sans la gravité.', diagnosis: 'L’élève inverse : c’est la gravité qui maintient la Lune en orbite.', correctivePrompt: 'Relis : grâce à quelle force la Lune tourne-t-elle dans une orbite fixe ?' },
      ],
      [
        'Refais l’expérience du fil et du poids et vérifie que la direction de la chute reste vers le sol.',
        'Écris deux exemples de la relation de cause et conséquence avec la gravité.',
      ],
      [
        { prompt: 'Quelle est la relation entre la masse et la force de gravitation ?', expectedAnswer: 'Plus la masse d’un corps est grande, plus sa force de gravitation est grande.', successCriterion: 'Relation correcte dans le bon sens.' },
        { prompt: 'Qu’est-ce qui empêche les corps de flotter dans l’air comme des astronautes ?', expectedAnswer: 'La force de gravité, qui contrôle nos mouvements et notre équilibre sur la Terre.', successCriterion: 'L’élève nomme la gravité.' },
      ],
    ),
  },
  {
    concept: '4.1', n: 4, unitNumber: 12, unitFr: U41.fr, unitEn: U41.en, unitAr: U41.ar,
    page: 64, pages: '64–66', status: 'VERIFIED-PAGES',
    fr: 'Les forces de traction et de gravité autour de nous',
    en: 'Pulling forces and gravity around us',
    ar: 'قوى الشد والجاذبية من حولنا',
    objectives: [
      'Expliquer que la force de traction résulte de la gravité et augmente avec la masse.',
      'Distinguer magnétisme, frottement et résistance de l’air, avec les exemples des freins de vélo et du parachute.',
      'Mener l’enquête sur la chute de balles différentes et discuter la résistance de l’air.',
    ],
    vocab: [
      ['frottement', 'La force qui se produit entre les surfaces de deux corps en contact et qui conduit à ralentir le mouvement.'],
      ['résistance de l’air', 'La force de l’air emprisonné par le parachute, qui tire le parachutiste dans le sens contraire de la gravité et ralentit sa chute.'],
      ['attraction magnétique', 'Un type de force qui attire les objets métalliques en fer, en nickel ou en cobalt.'],
    ],
    question: 'Quelle force ralentit la chute d’un parachutiste ?',
    options: ['Le frottement des freins', 'La résistance de l’air', 'La force magnétique', 'La poussée du vent en montagne'],
    answer: 'La résistance de l’air',
    why: 'Les parachutes emprisonnent l’air qui circule vers le haut ; cela provoque une résistance de l’air qui tire le parachutiste dans le sens contraire de la gravité et ralentit sa chute.',
    exampleFr: 'Les freins de vélo gênent le mouvement des pneus en se frottant à eux dans un sens contraire au mouvement : c’est le frottement.',
    exampleEn: 'Bike brakes slow the tyres by rubbing against them opposite to the motion: that is friction.',
    exampleAr: 'فرامل الدراجة تعيق حركة العجلات بالاحتكاك بها في اتجاه معاكس للحركة: هذا هو الاحتكاك.',
    guide: guide(
      '64–66',
      'La force de traction résulte de la gravité : plus la masse d’un corps est grande, plus sa force de traction est grande pour les corps de masses plus petites. Le Soleil a une force d’attraction gravitationnelle qui crée une distance fixe entre lui et les planètes, et sur Terre la gravité attire tous les corps vers le centre de la Terre, y compris les parachutistes. L’attraction magnétique attire les objets en fer, nickel ou cobalt. Le frottement est la force qui se produit entre les surfaces de deux corps en contact et ralentit le mouvement : les freins de vélo frottent les pneus dans le sens contraire du mouvement. Les parachutes emprisonnent l’air : cela provoque une résistance de l’air qui ralentit la chute. On retrouve l’effet de la gravité partout : elle maintient les tables, les chaises, les roches, les animaux et les plans d’eau à la surface de la Terre. Tu ne peux pas voir la gravité, mais tu sais qu’elle existe parce que tu remarques ses effets. Dans l’enquête « La gravité et le mouvement », tu mesures la masse de balles différentes, tu les laisses tomber d’une hauteur de 1,5 mètre et tu observes l’ordre de leur chute, puis tu discutes la résistance de l’air (la plume et le trombone).',
      'Choisis deux balles de masses différentes, laisse-les tomber en même temps d’une hauteur de 1,5 m et note laquelle arrive au sol en premier. Répète avec d’autres balles et compare avec tes prédictions.',
      [
        { prompt: 'Qu’est-ce que le frottement ? Donne un exemple.', expectedAnswer: 'La force entre deux surfaces en contact qui ralentit le mouvement ; par exemple les freins de vélo sur les pneus.' },
        { prompt: 'Comment la résistance de l’air aide-t-elle le parachutiste ?', expectedAnswer: 'Elle tire dans le sens contraire de la gravité et ralentit la vitesse de sa chute.' },
      ],
      [
        { prompt: 'Cite trois effets de la gravité autour de toi.', expectedAnswer: 'Par exemple : les corps tombent au sol, les tables et chaises restent stables, les plans d’eau restent à la surface de la Terre.' },
        { prompt: 'Classe ces forces : magnétisme, frottement, résistance de l’air (qu’est-ce que chacune fait ?).', expectedAnswer: 'Magnétisme : attire le fer, le nickel, le cobalt. Frottement : ralentit le mouvement entre surfaces en contact. Résistance de l’air : ralentit la chute dans l’air.' },
      ],
      [
        { observedResponse: 'On peut voir la gravité.', diagnosis: 'L’élève confond la force et ses effets.', correctivePrompt: 'Tu ne peux pas voir la gravité : comment sais-tu qu’elle existe ?' },
        { observedResponse: 'Sans résistance de l’air, la plume et le trombone tombent différemment.', diagnosis: 'L’élève garde l’idée que le plus lourd tombe toujours plus vite.', correctivePrompt: 'Rappelle la démonstration de l’enseignant : qu’est-ce qui empêche la plume d’atteindre le sol en même temps que le trombone ?' },
      ],
      [
        'Refais le tableau cause et conséquence avec trois exemples de la leçon.',
        'Explique pourquoi les parachutistes relâchent leurs sangles pour ralentir leur descente.',
      ],
      [
        { prompt: 'D’où résulte la force de traction ?', expectedAnswer: 'De la gravité ; elle augmente avec la masse du corps.', successCriterion: 'L’élève relie traction, gravité et masse.' },
        { prompt: 'Quelle force s’oppose à la chute du parachutiste ?', expectedAnswer: 'La résistance de l’air.', successCriterion: 'L’élève nomme la résistance de l’air.' },
      ],
    ),
  },
  {
    concept: '4.1', n: 5, unitNumber: 12, unitFr: U41.fr, unitEn: U41.en, unitAr: U41.ar,
    page: 67, pages: '67–69', status: 'VERIFIED-PAGES',
    fr: 'Le mouvement des planètes',
    en: 'The movement of the planets',
    ar: 'حركة الكواكب',
    objectives: [
      'Expliquer que les planètes tournent autour du Soleil dans des orbites fixes grâce à la force de gravité.',
      'Citer Copernic (1543) et la vitesse de la Terre autour du Soleil : 107 000 km/h.',
      'Rédiger une interprétation scientifique (hypothèse, évidences, raisonnement) sur la gravité.',
    ],
    vocab: [
      ['orbite', 'Le trajet de forme ovale dans lequel une planète tourne autour du Soleil.'],
      ['système solaire', 'Le Soleil et le groupe de planètes qui tournent autour de lui.'],
      ['hypothèse', 'La réponse en une seule phrase à la question cherchée ; elle ne commence ni par oui ni par non.'],
    ],
    question: 'Qu’est-ce qui maintient les planètes en révolution dans des orbites fixes autour du Soleil ?',
    options: ['Le vent solaire', 'La forte force gravitationnelle du Soleil', 'La rotation de la Terre', 'Le magnétisme des planètes'],
    answer: 'La forte force gravitationnelle du Soleil',
    why: 'La forte force gravitationnelle du Soleil maintient les planètes en révolution dans des orbites fixes ; si la gravité s’annulait, les planètes flotteraient dans l’espace d’une façon aléatoire.',
    exampleFr: 'En 1543, Nicolas Copernic affirma que la Terre tourne autour du Soleil ; aujourd’hui on sait que la Terre y tourne à 107 000 km/h.',
    exampleEn: 'In 1543 Nicolaus Copernicus stated that the Earth orbits the Sun; today we know the Earth travels at 107,000 km/h.',
    exampleAr: 'في عام 1543 أكد نيكولاس كوبرنيك أن الأرض تدور حول الشمس، واليوم نعلم أن الأرض تدور بسرعة 107000 كم/ساعة.',
    guide: guide(
      '67–69',
      'Pendant que tu lis, notre planète se déplace dans une orbite autour du Soleil. En 1543, Nicolas Copernic affirma que la Terre tourne autour du Soleil. Les planètes tournent autour du Soleil dans un trajet appelé orbite, de forme ovale ; la planète Terre tourne autour du Soleil avec une vitesse de 107 000 km/h. Il existe une force invisible qui régit le mouvement de toutes les planètes : la force de gravité, définie comme la force d’attraction ou de traction qui se produit entre les corps. La forte force gravitationnelle du Soleil maintient les planètes en révolution dans des orbites fixes ; si la gravité s’annulait, les planètes flotteraient dans l’espace d’une façon aléatoire. Le Soleil et le groupe de planètes qui tournent autour de lui sont appelés le système solaire (Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Neptune). Pour terminer le concept, tu rédiges une interprétation scientifique : une hypothèse en une seule phrase (qui ne commence ni par oui ni par non), les évidences qui la soutiennent, puis ton explication scientifique avec la raison, pour répondre : comment la gravité affecte-t-elle le mouvement des corps ?',
      'Modélise une orbite avec les matériaux fournis : fais tourner un corps autour d’un autre et observe le motif du mouvement. Puis réponds : pourquoi le Soleil est-il le centre du mouvement des planètes ?',
      [
        { prompt: 'Qu’est-ce qu’une orbite ? Quelle est sa forme ?', expectedAnswer: 'Le trajet d’une planète autour du Soleil ; il est de forme ovale.' },
        { prompt: 'Que se passerait-il si la gravité s’annulait ?', expectedAnswer: 'Les planètes flotteraient dans l’espace d’une façon aléatoire.' },
      ],
      [
        { prompt: 'Pourquoi le Soleil est-il le centre du mouvement des planètes du système solaire ?', expectedAnswer: 'Parce que sa forte force gravitationnelle maintient les planètes en orbite autour de lui.' },
        { prompt: 'Écris les trois étapes de ton interprétation scientifique sur la gravité.', expectedAnswer: 'Mon hypothèse ; les évidences qui la soutiennent ; l’explication scientifique avec la raison.' },
      ],
      [
        { observedResponse: 'Les planètes bougent au hasard dans l’espace.', diagnosis: 'L’élève ignore le rôle de la gravité du Soleil.', correctivePrompt: 'Quelle force invisible régit le mouvement de toutes les planètes ?' },
        { observedResponse: 'La Terre est immobile.', diagnosis: 'L’élève ignore la révolution de la Terre.', correctivePrompt: 'Relis : à quelle vitesse la Terre tourne-t-elle autour du Soleil ?' },
      ],
      [
        'Nomme les planètes du système solaire citées dans la leçon.',
        'Écris une hypothèse en une phrase sur la gravité, sans commencer par oui ou non.',
      ],
      [
        { prompt: 'Qui a affirmé en 1543 que la Terre tourne autour du Soleil ?', expectedAnswer: 'Nicolas Copernic.', successCriterion: 'L’élève nomme Copernic.' },
        { prompt: 'Comment la gravité affecte-t-elle le mouvement des corps ?', expectedAnswer: 'Elle les attire : les corps tombent vers la Terre et les planètes restent en orbite autour du Soleil.', successCriterion: 'L’élève donne un effet sur Terre et un effet dans l’espace.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 1, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 71, pages: '71–74', status: 'VERIFIED-PAGES',
    fr: 'Les objets dans le ciel, le jour et la nuit',
    en: 'Objects in the sky, day and night',
    ar: 'الأجسام في السماء والليل والنهار',
    objectives: [
      'Partager ses observations des corps dans le ciel pendant le jour et la nuit.',
      'Expliquer que l’alternance du jour et de la nuit est due à la rotation de la Terre autour de son axe en 24 heures.',
      'Situer le soleil dans le ciel : le matin à l’Est, à midi au-dessus, le soir à l’Ouest.',
    ],
    vocab: [
      ['alternance du jour et de la nuit', 'Le phénomène dû à la rotation de la Terre autour de son axe : il fait jour dans l’hémisphère exposé au soleil et nuit dans l’autre.'],
      ['axe de la Terre', 'Une ligne imaginaire qui passe à travers la Terre du pôle Nord au pôle Sud.'],
      ['révolution orbitale', 'Le mouvement de la Terre autour du soleil, à distinguer de la rotation sur son axe.'],
    ],
    question: 'Combien de temps la Terre prend-elle pour effectuer un tour complet autour de son axe ?',
    options: ['12 heures', '24 heures', 'Un mois', 'Une année'],
    answer: '24 heures',
    why: 'La Terre prend un jour entier, ou 24 heures, pour effectuer un tour complet autour de son axe ; c’est ce mouvement qui produit l’alternance du jour et de la nuit.',
    exampleFr: 'Le soleil semble se déplacer dans le ciel, mais en réalité c’est la rotation de la Terre qui donne l’impression que le soleil se déplace.',
    exampleEn: 'The sun seems to move across the sky, but in reality it is Earth’s rotation that gives the impression the sun is moving.',
    exampleAr: 'تبدو الشمس وكأنها تتحرك في السماء، لكن في الحقيقة دوران الأرض هو ما يعطي هذا الانطباع.',
    guide: guide(
      '71–74',
      'Sens-tu la Terre tourner autour d’elle-même en ce moment ? Non. Alors comment sait-on qu’elle tourne ? Grâce à la régularité de l’alternance du jour et de la nuit : le soleil se couche chaque soir et se lève chaque matin. Le phénomène de l’alternance du jour et de la nuit est dû à la rotation de la Terre autour de son axe, une ligne imaginaire qui passe à travers la Terre du pôle Nord au pôle Sud. La Terre prend un jour entier, ou 24 heures, pour un tour complet. À tout moment, un hémisphère fait face au soleil (il fait jour) et l’autre est loin du soleil (il fait nuit). Le soleil semble se déplacer dans le ciel, mais c’est la rotation de la Terre qui donne cette impression. Si tu es orienté vers le sud : le matin le soleil est à ta gauche (l’Est), à midi directement au-dessus, et en fin d’après-midi à ta droite (l’Ouest). Ne confonds pas les deux mouvements : la rotation sur son axe (24 heures) et la révolution orbitale autour du soleil (une année).',
      'Complète la phrase : la Terre tourne sur son axe chaque 24 heures ; ce mouvement fait que n’importe quel endroit à la surface de la Terre est dans le jour lorsqu’il fait face au soleil et dans la nuit lorsqu’il est loin du soleil.',
      [
        { prompt: 'Quelle est la raison de l’alternance du jour et de la nuit ?', expectedAnswer: 'La rotation de la Terre autour de son axe.' },
        { prompt: 'Où est le soleil le matin si tu es orienté vers le sud ? Et en fin d’après-midi ?', expectedAnswer: 'Le matin à ta gauche (l’Est) ; en fin d’après-midi à ta droite (l’Ouest).' },
      ],
      [
        { prompt: 'Nomme chaque photo par le terme correct : révolution orbitale ou rotation sur l’axe.', expectedAnswer: 'La Terre qui tourne autour du soleil : la révolution orbitale. La Terre qui tourne autour d’elle-même : la rotation sur l’axe.' },
        { prompt: 'Pourquoi sait-on que la Terre tourne alors qu’on ne le sent pas ?', expectedAnswer: 'Grâce à la régularité de l’alternance du jour et de la nuit.' },
      ],
      [
        { observedResponse: 'Le soleil tourne autour de la Terre chaque jour.', diagnosis: 'L’élève prend le mouvement apparent pour un mouvement réel.', correctivePrompt: 'Relis : qu’est-ce qui donne l’impression que le soleil se déplace dans le ciel ?' },
        { observedResponse: 'Un tour de la Terre sur son axe prend une année.', diagnosis: 'L’élève confond rotation et révolution orbitale.', correctivePrompt: 'Compare : 24 heures pour un tour sur l’axe, une année pour le tour du soleil. Lequel produit le jour et la nuit ?' },
      ],
      [
        'Dessine la Terre, son axe du pôle Nord au pôle Sud, et indique l’hémisphère de jour et celui de nuit.',
        'Note trois questions que tu te demandes sur l’alternance du jour et de la nuit.',
      ],
      [
        { prompt: 'Qu’est-ce que l’axe de la Terre ?', expectedAnswer: 'Une ligne imaginaire qui passe à travers la Terre du pôle Nord au pôle Sud.', successCriterion: 'L’élève dit ligne imaginaire entre les pôles.' },
        { prompt: 'À tout moment, que voit l’hémisphère qui fait face au soleil ?', expectedAnswer: 'Il fait jour dans cet hémisphère, et nuit dans l’autre.', successCriterion: 'L’élève relie exposition au soleil et jour.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 2, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 75, pages: '75–77', status: 'VERIFIED-PAGES',
    fr: 'La rotation de la Terre sur son axe',
    en: 'Earth’s rotation on its axis',
    ar: 'دوران الأرض حول محورها',
    objectives: [
      'Définir la rotation sur l’axe et expliquer que la Terre tourne d’Ouest en Est en 24 heures.',
      'Expliquer pourquoi la Terre semble immobile alors qu’elle tourne à plus de 1 600 km/h.',
      'Construire un cadran solaire et mesurer la longueur et l’angle de l’ombre au fil de la journée.',
    ],
    vocab: [
      ['rotation sur l’axe', 'La rotation d’un corps autour de son axe ; la Terre accomplit un tour complet toutes les 24 heures, c’est un jour.'],
      ['mouvement apparent', 'Le soleil, la lune et les étoiles semblent se lever et se coucher à cause de la rotation de la Terre.'],
      ['cadran solaire', 'Un instrument qui projette une ombre pour suivre le mouvement apparent du soleil au fil du temps.'],
    ],
    question: 'Dans quel sens la Terre tourne-t-elle sur son axe ?',
    options: ['De l’Est vers l’Ouest', 'De l’Ouest vers l’Est', 'Du Nord vers le Sud', 'Elle ne tourne pas'],
    answer: 'De l’Ouest vers l’Est',
    why: 'La Terre tourne dans le sens inverse des aiguilles d’une montre, d’Ouest à l’Est ; c’est pourquoi le soleil se lève à l’Est et se couche à l’Ouest.',
    exampleFr: 'C’est comme voyager en avion au-dessus des nuages : tu voyages à des centaines de kilomètres par heure, mais tu as du mal à sentir que tu te déplaces.',
    exampleEn: 'It is like flying in a plane above the clouds: you travel at hundreds of kilometres per hour yet hardly feel you are moving.',
    exampleAr: 'الأمر يشبه السفر بالطائرة فوق الغيوم: أنت تسافر بمئات الكيلومترات في الساعة ومع ذلك بالكاد تشعر أنك تتحرك.',
    guide: guide(
      '75–77',
      'La rotation sur l’axe, c’est la rotation d’un corps autour de son axe, une ligne imaginaire qui passe par son centre. La Terre tourne sur son axe, qui passe perpendiculairement par les deux pôles, et elle accomplit un tour complet toutes les 24 heures : c’est un jour. Les planètes tournent à des vitesses différentes ; Jupiter est la planète la plus rapide du système solaire. La Terre tourne d’Ouest en Est : le côté qui fait face au soleil est dans le jour, l’autre dans la nuit, et la lune et les étoiles semblent se lever et se coucher. Notre planète tourne à plus de 1 600 kilomètres par heure, mais il nous semble qu’elle est immobile parce qu’on se déplace avec elle, comme en avion. Dans l’enquête « Que peut-on déduire de la présence de l’ombre ? », tu fabriques un cadran solaire (carton, paille, pâte à modeler, boussole), tu le diriges vers le Nord, et tu mesures chaque heure la longueur et l’angle de l’ombre pour réaliser un graphique : le changement de position des ombres montre que le soleil semble se déplacer au long de la journée.',
      'Fabrique le cadran solaire : carton avec lignes de référence, pâte à modeler au centre, paille plantée, orientation vers le Nord avec la boussole. Trace l’ombre chaque heure avec une couleur différente et remplis le tableau (jour, temps, angle, longueur).',
      [
        { prompt: 'Pourquoi ne sentons-nous pas la rotation de la Terre ?', expectedAnswer: 'Parce qu’on se déplace avec la Terre, comme en avion à grande vitesse.' },
        { prompt: 'Que devient la longueur et l’angle de l’ombre au cours de la journée ?', expectedAnswer: 'Ils changent avec la position apparente du soleil ; on les suit avec le cadran solaire. Réponse guidée par l’expérience.' },
      ],
      [
        { prompt: 'Quelle preuve les ombres donnent-elles du mouvement apparent du soleil ?', expectedAnswer: 'Le changement de la position, de la longueur et de l’angle des ombres au fil de la journée.' },
        { prompt: 'Pourquoi faut-il garder le cadran solaire à la même position chaque jour ?', expectedAnswer: 'Pour que les mesures soient comparables ; sinon l’ombre indiquerait des résultats faussés.' },
      ],
      [
        { observedResponse: 'La Terre est vraiment immobile.', diagnosis: 'L’élève se fie à sa sensation.', correctivePrompt: 'Rappelle l’exemple de l’avion : pourquoi ne sens-tu pas ta vitesse ? À quelle vitesse la Terre tourne-t-elle ?' },
        { observedResponse: 'Le soleil se lève à l’Ouest.', diagnosis: 'L’élève inverse le sens de rotation.', correctivePrompt: 'La Terre tourne d’Ouest en Est : de quel côté le soleil se lève-t-il ?' },
      ],
      [
        'Trace le graphique longueur de l’ombre contre l’heure et décris le motif.',
        'Explique pourquoi la lune et les étoiles semblent se lever et se coucher.',
      ],
      [
        { prompt: 'Définis la rotation sur l’axe et donne sa durée pour la Terre.', expectedAnswer: 'La rotation d’un corps autour de son axe ; 24 heures pour un tour complet.', successCriterion: 'Définition et durée correctes.' },
        { prompt: 'Quelle planète est la plus rapide du système solaire ?', expectedAnswer: 'Jupiter.', successCriterion: 'L’élève nomme Jupiter.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 3, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 78, pages: '78–80', status: 'VERIFIED-PAGES',
    fr: 'Que veut-on dire par les étoiles ?',
    en: 'What do we mean by the stars?',
    ar: 'ماذا نقصد بالنجوم؟',
    objectives: [
      'Expliquer que le Soleil est une étoile de taille moyenne, la seule de notre système solaire, et qu’il paraît grand car il est proche.',
      'Décrire les étoiles : des corps célestes gigantesques composés de gaz, principalement de l’hydrogène et de l’hélium.',
      'Expliquer comment la technologie (jumelles, télescopes comme Hubble) aide à étudier les étoiles.',
    ],
    vocab: [
      ['étoile', 'Un corps céleste gigantesque composé de gaz fortement explosifs, principalement de l’hydrogène et de l’hélium, qui produit chaleur et lumière.'],
      ['télescope', 'Un instrument, comme le télescope spatial Hubble, qui nous aide à observer les corps célestes éloignés.'],
      ['jumelles binoculaires', 'Un instrument comme les jumelles de Galilée, pour observer la Lune et les objets proches de plus près.'],
    ],
    question: 'Pourquoi le Soleil paraît-il beaucoup plus grand que les autres étoiles ?',
    options: ['Parce qu’il est la plus grande étoile', 'Parce qu’il est plus proche de la Terre', 'Parce qu’il est le centre de la galaxie', 'Parce qu’il est le plus chaud'],
    answer: 'Parce qu’il est plus proche de la Terre',
    why: 'Le Soleil est une étoile de taille moyenne ; il paraît beaucoup plus grand parce qu’il est plus proche de la Terre, alors que les autres étoiles sont beaucoup plus éloignées.',
    exampleFr: 'Les jumelles de Galilée et le télescope spatial Hubble nous aident à observer la Lune, les planètes proches et les étoiles situées dans et hors de notre galaxie.',
    exampleEn: 'Galileo’s binoculars and the Hubble Space Telescope help us observe the Moon, nearby planets and stars inside and outside our galaxy.',
    exampleAr: 'مناظير غاليليو وتلسكوب هابل الفضائي يساعداننا على مراقبة القمر والكواكب القريبة والنجوم داخل مجرتنا وخارجها.',
    guide: guide(
      '78–80',
      'Au 16e siècle après J.-C., le savant Copernic a prouvé que le Soleil est le centre de notre système solaire. Le Soleil paraît beaucoup plus grand que les autres étoiles parce qu’il est plus proche de la Terre : c’est une étoile de taille moyenne, et la seule étoile de notre système solaire. Le Soleil, comme les autres étoiles, tire son énergie de réactions entre les gaz pour produire de la chaleur et de la lumière. Les étoiles sont des corps célestes gigantesques composés de gaz fortement explosifs, principalement de l’hydrogène et de l’hélium. On peut voir à l’œil nu des comètes, des météores et des satellites artificiels comme la Station spatiale internationale, mais la plupart des corps sont trop éloignés pour être vus sans assistance, et on ne peut pas y envoyer des astronautes. C’est pourquoi on s’appuie sur la technologie : les jumelles binoculaires (comme celles de Galilée) et les télescopes (comme le télescope spatial Hubble) nous aident à observer la Lune, les planètes proches et les étoiles, mais leurs capacités restent limitées. Notre atmosphère agit comme une couverture protectrice : elle laisse passer certaines ondes lumineuses et en bloque d’autres.',
      'Surligne dans le texte chaque phrase qui montre comment la technologie aide à étudier les étoiles, puis rédige une brève réponse à « Que veut-on dire par les étoiles ? » avec tes camarades.',
      [
        { prompt: 'De quoi les étoiles sont-elles composées ?', expectedAnswer: 'De gaz fortement explosifs, principalement de l’hydrogène et de l’hélium.' },
        { prompt: 'Cite deux instruments qui aident à observer les corps célestes.', expectedAnswer: 'Les jumelles binoculaires (jumelles de Galilée) et les télescopes (télescope spatial Hubble).' },
      ],
      [
        { prompt: 'Pourquoi ne peut-on pas envoyer des astronautes étudier les étoiles ?', expectedAnswer: 'Parce qu’elles sont beaucoup trop éloignées ; on s’appuie donc sur les instruments.' },
        { prompt: 'Quel rôle joue notre atmosphère pour l’observation ?', expectedAnswer: 'Elle agit comme une couverture protectrice : elle laisse passer certaines ondes lumineuses et en bloque d’autres.' },
      ],
      [
        { observedResponse: 'Le Soleil est la plus grande étoile de l’univers.', diagnosis: 'L’élève confond apparence et taille réelle.', correctivePrompt: 'Pourquoi le Soleil paraît-il si grand ? Quelle est sa vraie taille comparée aux étoiles ?' },
        { observedResponse: 'On peut tout voir à l’œil nu.', diagnosis: 'L’élève ignore les limites de l’œil.', correctivePrompt: 'Relis : pourquoi la plupart des corps célestes sont-ils impossibles à voir sans assistance ?' },
      ],
      [
        'Compare le Soleil et les autres étoiles en deux phrases (taille, distance).',
        'Liste trois corps célestes visibles à l’œil nu cités dans la leçon.',
      ],
      [
        { prompt: 'Que veut-on dire par les étoiles ?', expectedAnswer: 'Des corps célestes gigantesques composés de gaz (hydrogène et hélium) qui produisent chaleur et lumière.', successCriterion: 'L’élève cite corps célestes, gaz, lumière.' },
        { prompt: 'Pourquoi la technologie est-elle indispensable pour étudier les étoiles ?', expectedAnswer: 'Parce que les corps sont très éloignés et impossibles à voir de près ou à visiter.', successCriterion: 'L’élève relie distance et instruments.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 4, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 81, pages: '81–82', status: 'VERIFIED-PAGES',
    fr: 'Les constellations au cours des saisons',
    en: 'Constellations through the seasons',
    ar: 'الأبراج النجمية عبر الفصول',
    objectives: [
      'Définir la constellation et citer l’exemple d’Orion « le Chasseur ».',
      'Expliquer que l’apparition des constellations est liée aux saisons, à cause de la révolution de la Terre autour du Soleil.',
      'Expliquer que les étoiles émettent leur propre lumière alors que la Lune réfléchit celle du soleil.',
    ],
    vocab: [
      ['constellation', 'Un groupe d’étoiles qui forment ensemble une figure particulière dans le ciel, comme Orion « le Chasseur ».'],
      ['mouvement des constellations', 'Les étoiles semblent se déplacer le soir, mais c’est la rotation de la Terre qui donne cette impression.'],
      ['étoile polaire', 'Une étoile proche du pôle, dont la position change légèrement au cours de l’année.'],
    ],
    question: 'Qu’est-ce qui fait que la lune apparaît brillante dans le ciel ?',
    options: ['Elle émet sa propre lumière', 'Elle réfléchit la lumière du soleil', 'Elle brûle comme une étoile', 'Elle est éclairée par les étoiles'],
    answer: 'Elle réfléchit la lumière du soleil',
    why: 'Les étoiles émettent leur propre lumière car elles sont constituées de gaz chauds ; les lunes et les planètes n’émettent pas leur propre lumière : la lune réfléchit la lumière du soleil.',
    exampleFr: 'En été, pendant la nuit, tu vois une face des constellations dans le ciel, différente de celle que tu as vue en hiver.',
    exampleEn: 'On a summer night you see one face of the constellations, different from the one you saw in winter.',
    exampleAr: 'في ليلة صيفية ترى وجهاً من الأبراج في السماء يختلف عن الذي رأيته في الشتاء.',
    guide: guide(
      '81–82',
      'Par une nuit très sombre, tu peux voir des milliers d’étoiles, et certaines forment une figure particulière appelée constellation : un groupe d’étoiles dont les motifs ressemblent à des personnes, des animaux ou d’autres corps, comme la constellation d’Orion « le Chasseur », nommée par les Grecs de l’Antiquité. Ces étoiles sont très loin de la Terre et séparées les unes des autres. L’apparition des constellations est liée aux saisons : au fur et à mesure que la Terre tourne autour du Soleil, différentes parties du ciel apparaissent, car la direction des constellations change progressivement vers l’Ouest. Les étoiles semblent se déplacer le soir, mais leur position ne change pas : c’est la rotation de la Terre qui donne cette impression. Après une révolution complète de la Terre autour du Soleil (un an), le ciel du soir est orienté dans la même direction et le cycle recommence. Les étoiles émettent leur propre lumière, car elles sont constituées de gaz chauds ; certaines sont plus grandes que le Soleil, d’autres plus petites. Les lunes et les planètes n’émettent pas leur propre lumière : la lune réfléchit la lumière du soleil. Certaines constellations sont généralement visibles, d’autres seulement à certaines saisons.',
      'Surligne les preuves que les constellations apparaissent à différentes périodes de l’année, puis réponds : comment la connaissance de l’emplacement des constellations peut-elle aider quelqu’un qui s’est perdu ?',
      [
        { prompt: 'Qu’est-ce qu’une constellation ? Donne un exemple.', expectedAnswer: 'Un groupe d’étoiles qui forment une figure particulière dans le ciel, comme Orion « le Chasseur ».' },
        { prompt: 'Pourquoi le ciel du soir apparaît-il différent selon les saisons ?', expectedAnswer: 'À cause de la trajectoire (révolution) de la Terre autour du Soleil : la direction qui fait face au ciel le soir change.' },
      ],
      [
        { prompt: 'La position des étoiles change-t-elle vraiment le soir ? Explique.', expectedAnswer: 'Non : c’est la rotation de la Terre sur son axe qui donne l’impression que les étoiles se déplacent.' },
        { prompt: 'Quelle différence y a-t-il entre la lumière des étoiles et celle de la lune ?', expectedAnswer: 'Les étoiles émettent leur propre lumière ; la lune réfléchit la lumière du soleil.' },
      ],
      [
        { observedResponse: 'Les constellations disparaissent en été.', diagnosis: 'L’élève ignore qu’elles existent toujours mais ne sont pas visibles.', correctivePrompt: 'Relis : pourquoi ne voit-on pas les mêmes constellations en hiver et en été ?' },
        { observedResponse: 'La lune brille de sa propre lumière.', diagnosis: 'L’élève confond émission et réflexion.', correctivePrompt: 'Compare : les étoiles émettent leur lumière. Et la lune, d’où vient sa lumière ?' },
      ],
      [
        'Dessine une constellation imaginaire et nomme-la, comme les Grecs avec Orion.',
        'Explique en deux phrases pourquoi le ciel du soir change avec les saisons.',
      ],
      [
        { prompt: 'Définis une constellation.', expectedAnswer: 'Un groupe d’étoiles qui forment ensemble une figure particulière dans le ciel.', successCriterion: 'Définition correcte avec un exemple.' },
        { prompt: 'Au bout de combien de temps le ciel du soir retrouve-t-il la même orientation ?', expectedAnswer: 'Après une révolution complète de la Terre autour du Soleil, soit un an.', successCriterion: 'L’élève relie cycle et révolution annuelle.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 5, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 83, pages: '83–85', status: 'VERIFIED-PAGES',
    fr: 'Les phases de la Lune',
    en: 'The phases of the Moon',
    ar: 'أطوار القمر',
    objectives: [
      'Expliquer que les phases de la lune sont dues à sa révolution sur une trajectoire elliptique autour de la Terre.',
      'Nommer les phases : croissant, premier quartier, gibbeuse croissante, pleine lune, gibbeuse décroissante, dernier quartier, dernier croissant, nouvelle lune.',
      'Construire un modèle Soleil-Terre-Lune (lampe, crayon, boule en foam) pour observer les phases.',
    ],
    vocab: [
      ['phases de la lune', 'Les formes apparentes de la lune, qui changent selon la taille de sa partie illuminée au cours de son orbite autour de la Terre.'],
      ['pleine lune', 'La phase où le côté de la lune face à la Terre est entièrement éclairé, au milieu du mois lunaire.'],
      ['nouvelle lune', 'La phase où le disque de la lune orienté vers la Terre est complètement obscur, à la fin du mois lunaire.'],
    ],
    question: 'Pourquoi la lune apparaît-elle sous différentes formes au cours du mois lunaire ?',
    options: ['Parce qu’elle change de taille', 'Parce que sa partie illuminée visible change au cours de sa révolution autour de la Terre', 'Parce que les nuages la cachent', 'Parce qu’elle tourne autour du Soleil en un mois'],
    answer: 'Parce que sa partie illuminée visible change au cours de sa révolution autour de la Terre',
    why: 'Au cours de son orbite autour de la Terre, la lune passe par des phases : sa forme apparente change en fonction de la taille de sa partie illuminée.',
    exampleFr: 'La forme de la lune varie du premier croissant à la pleine lune, puis au dernier croissant et à la nouvelle lune, où le disque orienté vers la Terre est complètement obscur.',
    exampleEn: 'The Moon’s shape varies from first crescent to full moon, then last crescent and new moon, when the face toward Earth is completely dark.',
    exampleAr: 'يتغير شكل القمر من الهلال الأول إلى البدر، ثم إلى الهلال الأخير فالمحاق حيث يكون وجه القمر المقابل للأرض مظلماً تماماً.',
    guide: guide(
      '83–85',
      'Au cours de son orbite autour de la Terre, la lune passe par un certain nombre de phases, au cours desquelles sa forme apparente change en fonction de la taille de sa partie illuminée. Ces phases sont dues à sa révolution sur une trajectoire elliptique autour de la Terre pendant un mois lunaire complet : premier croissant, premier quartier, gibbeuse croissante, pleine lune, gibbeuse décroissante, dernier quartier, dernier croissant, puis nouvelle lune, où le disque orienté vers la Terre est complètement obscur, et le cycle recommence. Le croissant est la première phase, un minuscule croissant brillant qui augmente progressivement ; la pleine lune apparaît au milieu du mois lunaire, quand le côté face à la Terre est entièrement éclairé ; la nouvelle lune apparaît le dernier jour du mois. La lumière qu’on voit en observant la lune vient du soleil : la lune la réfléchit. Dans l’enquête, tu construis un modèle : une lampe (le soleil), une boule en foam sur un crayon (la lune), et ton corps (la Terre) ; en te déplaçant vers la gauche à environ 45 degrés puis en continuant à tourner, tu observes les différentes formes de la partie éclairée.',
      'Réalise le modèle : allume la lampe (soleil), tiens la boule (lune) au bout du bras face à la lampe, puis tourne lentement vers la gauche. Note à chaque étape la forme de la partie éclairée que tu vois.',
      [
        { prompt: 'D’où vient la lumière qu’on voit en observant la lune ?', expectedAnswer: 'Du soleil : la lune réfléchit sa lumière.' },
        { prompt: 'Cite trois phases de la lune avec leur description.', expectedAnswer: 'Croissant : minuscule croissant brillant qui augmente. Pleine lune : côté face à la Terre entièrement éclairé, au milieu du mois. Nouvelle lune : côté face à la Terre entièrement obscur, à la fin du mois.' },
      ],
      [
        { prompt: 'Range les phases dans l’ordre : nouvelle lune, pleine lune, premier croissant, dernier quartier.', expectedAnswer: 'Premier croissant, pleine lune, dernier quartier, nouvelle lune.' },
        { prompt: 'Explique avec ton modèle pourquoi on voit une pleine lune au milieu du mois.', expectedAnswer: 'Quand la lune est de l’autre côté de la Terre par rapport au soleil, tout son côté éclairé fait face à la Terre. Réponse guidée par le modèle.' },
      ],
      [
        { observedResponse: 'La lune change vraiment de forme.', diagnosis: 'L’élève confond forme réelle et forme apparente.', correctivePrompt: 'Dans le modèle, la boule change-t-elle de forme ? Qu’est-ce qui change : la partie illuminée que tu vois.' },
        { observedResponse: 'La nouvelle lune, c’est quand la lune disparaît.', diagnosis: 'L’élève ignore que le disque est toujours là mais obscur.', correctivePrompt: 'Relis : que voit-on à la nouvelle lune ? Le disque est-il toujours orienté vers la Terre ?' },
      ],
      [
        'Dessine les huit phases dans l’ordre et étiquette-les.',
        'Observe la lune ce soir et nomme sa phase.',
      ],
      [
        { prompt: 'Nomme les phases de la lune dans l’ordre du mois lunaire.', expectedAnswer: 'Premier croissant, premier quartier, gibbeuse croissante, pleine lune, gibbeuse décroissante, dernier quartier, dernier croissant, nouvelle lune.', successCriterion: 'Au moins cinq phases dans le bon ordre.' },
        { prompt: 'Quelle est la cause des phases de la lune ?', expectedAnswer: 'Sa révolution sur une trajectoire elliptique autour de la Terre, qui change la partie illuminée visible.', successCriterion: 'L’élève relie révolution et partie illuminée.' },
      ],
    ),
  },
  {
    concept: '4.2', n: 6, unitNumber: 13, unitFr: U42.fr, unitEn: U42.en, unitAr: U42.ar,
    page: 86, pages: '86–88', status: 'VERIFIED-PAGES',
    fr: 'L’alternance du jour et de la nuit : synthèse et le cadran solaire',
    en: 'Day and night synthesis and the sundial',
    ar: 'تعاقب الليل والنهار: خلاصة والمزولة الشمسية',
    objectives: [
      'Rédiger une interprétation scientifique (hypothèse, évidences, justification) sur l’alternance du jour et de la nuit.',
      'Décrire le planétarium et le métier d’astronome projectionniste (exemple : planétarium d’Alexandrie).',
      'Expliquer le fonctionnement d’un cadran solaire : le style projette une ombre sur le disque (projet de l’unité).',
    ],
    vocab: [
      ['planétarium', 'Une sorte de théâtre spatial où un projecteur projette des images d’étoiles, de planètes et de constellations sur un plafond en dôme.'],
      ['astronome', 'Un scientifique qui étudie les propriétés et le mouvement des corps célestes ; au planétarium, on l’appelle projectionniste.'],
      ['style (gnomon)', 'Le bâton au centre du disque d’un cadran solaire, qui projette une ombre pour indiquer l’heure.'],
    ],
    question: 'Pourquoi le cadran solaire doit-il toujours rester au même endroit ?',
    options: ['Pour qu’il soit joli', 'Parce qu’avec le changement de sa position, l’ombre indiquera une heure erronée', 'Pour qu’il capte le vent', 'Parce que le style est fragile'],
    answer: 'Parce qu’avec le changement de sa position, l’ombre indiquera une heure erronée',
    why: 'La rotation de la Terre provoque le mouvement de l’ombre du style sur le disque ; une fois les repères correctement positionnés, changer la position du cadran fausse l’heure indiquée.',
    exampleFr: 'Dans un cadran solaire humain, une personne se met debout au centre à la place du gnomon et lit l’heure grâce à la marque sombre de son ombre.',
    exampleEn: 'In a human sundial, a person stands in the centre in place of the gnomon and reads the time from the dark mark of their shadow.',
    exampleAr: 'في المزولة البشرية يقف شخص في المنتصف مكان المؤشر ويقرأ الوقت من علامة ظله الداكنة.',
    guide: guide(
      '86–88',
      'Pour clore le concept, tu rédiges une interprétation scientifique qui répond à « Quelle est la raison de l’alternance du jour et de la nuit et du mouvement apparent du soleil, des planètes et des étoiles ? » : commence par ton hypothèse (une phrase qui ne commence ni par oui ni par non), ajoute les évidences qui la soutiennent, puis ton interprétation avec une justification. Le planétarium est une sorte de théâtre spatial : un projecteur projette des images d’étoiles, de planètes et de constellations sur un plafond en dôme, et des logiciels permettent de voir le ciel à différentes périodes de l’année ou d’il y a plusieurs années ; le planétarium d’Alexandrie en Égypte en est un exemple. Les astronomes, appelés projectionnistes de planétarium, étudient les propriétés et le mouvement des corps célestes. Pour le projet de l’unité : l’homme utilise les cadrans solaires depuis des milliers d’années ; ce sont souvent des disques plats avec un bâton au centre, le style, qui projette une ombre sur le disque ; l’ombre change quand le soleil semble se déplacer de l’Est vers l’Ouest, à cause de la rotation de la Terre. À 10 heures du matin, l’ombre tombe sur le repère 10, et à 14 heures sur le repère 2. Le cadran solaire doit rester au même endroit, sinon l’ombre indique une heure erronée. Dans le défi du cadran solaire humain, la personne au centre joue le rôle du gnomon. Sécurité : ne jamais regarder directement le soleil.',
      'Planifie le défi : choisis un emplacement dans la cour orienté vers le nord, dessine le plan de ton cadran solaire humain en étiquetant le disque, les repères des heures et la place du gnomon humain, puis explique comment tu testeras sa précision.',
      [
        { prompt: 'Comment un cadran solaire indique-t-il l’heure ?', expectedAnswer: 'Le style projette une ombre sur le disque ; l’ombre tombe sur les repères des heures au fil de la journée.' },
        { prompt: 'Que fait un projectionniste de planétarium ?', expectedAnswer: 'C’est un astronome qui étudie les corps célestes et projette des images du ciel sous le dôme du planétarium.' },
      ],
      [
        { prompt: 'Pourquoi l’ombre du style se déplace-t-elle au long de la journée ?', expectedAnswer: 'À cause de la rotation de la Terre, qui fait que le soleil semble se déplacer de l’Est vers l’Ouest.' },
        { prompt: 'Écris les trois parties de ton interprétation scientifique sur l’alternance du jour et de la nuit.', expectedAnswer: 'Mon hypothèse ; les évidences qui la soutiennent ; l’interprétation scientifique avec justification.' },
      ],
      [
        { observedResponse: 'Le cadran solaire marche grâce au mouvement du soleil autour de la Terre.', diagnosis: 'L’élève prend le mouvement apparent pour réel.', correctivePrompt: 'Relis : quel mouvement de la Terre fait que le soleil semble se déplacer ?' },
        { observedResponse: 'On peut déplacer le cadran solaire sans problème.', diagnosis: 'L’élève ignore le réglage des repères.', correctivePrompt: 'Que se passe-t-il pour l’heure indiquée si la position du cadran change ?' },
      ],
      [
        'Dessine un cadran solaire et étiquette le disque, le style et l’ombre.',
        'Note les réponses du tableau : qu’est-ce qui a réussi, qu’est-ce qui n’a pas réussi, quelles améliorations ?',
      ],
      [
        { prompt: 'Quelle est la raison de l’alternance du jour et de la nuit ?', expectedAnswer: 'La rotation de la Terre autour de son axe en 24 heures.', successCriterion: 'L’élève nomme la rotation et sa durée.' },
        { prompt: 'Cite les parties d’un cadran solaire.', expectedAnswer: 'Le disque plat et le style (bâton central) qui projette l’ombre.', successCriterion: 'Les deux parties sont nommées.' },
      ],
    ),
  },
];

function makeLesson(s: Term2Spec): OfficialCurriculumLesson {
  const id = `off_scifr_2026_t2_u${s.unitNumber}_l${s.n}`;
  const conceptId = `conc_scifr_2026_t2_u${s.unitNumber}_l${s.n}`;
  const lesson = `Concept ${s.concept} · Leçon ${s.n}`;
  const statusTag = s.status === 'VERIFIED-PAGES'
    ? `[VERIFIED-PAGES] Pages du manuel rendues et vérifiées visuellement (pages ${s.pages}).`
    : '[PROVISIONAL] Tiré de la table des matières du manuel seulement.';
  const sourceRef = {
    book: `Manuel de Sciences 5e Primaire, Terme 2 — édition 2025–2026 (PROVISOIRE)`,
    bookAr: 'كتاب العلوم بالفرنسية — الصف الخامس — الفصل الدراسي الثاني (نسخة مؤقتة 2025–2026)',
    bookEn: 'Grade 5 Science in French, Term 2 (provisional 2025–2026 edition)',
    grade: 'Primary 5 / Grade 5',
    term: 'Term 2 — provisional (2025–2026 edition; 2026–2027 not yet released)',
    unit: s.unitFr,
    lesson,
    page: s.page,
    pageRange: s.pages,
    notes: `${statusTag} ${EDITION_NOTE}. Numéros de page provisoires tant que l’édition finale n’est pas confirmée.`,
    isAvailable: true,
  };
  const concept = {
    id: conceptId, conceptNumber: 1, titleAr: s.ar, titleEn: s.en, titleFr: s.fr,
    sourceText: s.guide.explanationFr, sourceTextFr: s.guide.explanationFr,
    keyPoints: s.objectives, keyPointsFr: s.objectives,
    misconceptions: s.guide.misconceptionDiagnosisFr.map((item, index) => ({
      id: `mis_${conceptId}_${index + 1}`, trigger: item.observedResponse,
      explanation: item.diagnosis, remediation: item.correctivePrompt,
      explanationFr: item.diagnosis, remediationFr: item.correctivePrompt,
    })),
    dailyLifeExampleAr: s.exampleAr, dailyLifeExampleEn: s.exampleEn, dailyLifeExampleFr: s.exampleFr,
    storyAnalogyAr: 'تخيّل مثالاً من الحياة اليومية يساعدك على فهم ' + s.ar,
    storyAnalogyEn: 'Use a familiar everyday situation to understand ' + s.en + '.',
    storyAnalogyFr: 'Relie cette idée à une situation familière de la vie quotidienne.',
    prerequisiteAr: 'راجع الملاحظة والمقارنة والمفردات العلمية الأساسية.',
    prerequisiteEn: 'Review observation, comparison and basic science vocabulary.',
    prerequisiteFr: 'Révise l’observation, la comparaison et le vocabulaire scientifique de base.',
    visualType: 'diagram' as const,
    visualPrompt: 'Schéma pédagogique en français sur ' + s.fr + '. Montrer les éléments cités dans la leçon, sans ajouter de faits non vérifiés.',
  };
  const mc = { type: 'multiple_choice' as const, question: s.question, options: s.options, expectedAnswer: s.answer, page: s.page };
  const qa = { type: 'qa' as const, question: 'Explique avec tes propres mots : ' + s.objectives[1], expectedAnswer: s.why, page: s.page };
  return {
    id, subjectId: 'subj_science_fr', subjectNameAr: 'العلوم (بالفرنسية)', subjectNameEn: 'Science (French section)', subjectNameFr: 'Sciences',
    unitNumber: s.unitNumber, unitNameAr: s.unitAr, unitNameEn: s.unitEn, unitNameFr: s.unitFr, lessonNumber: s.n,
    titleAr: s.ar, titleEn: s.en, titleFr: s.fr, originTag: 'official', language: 'fr',
    instructionLanguage: 'fr', contentLanguage: 'fr', assessmentLanguage: 'fr',
    curriculumSource: 'egyptian_national', track: 'french_bilingual',
    isAvailable: true, contentStatus: 'available', sourceRef,
    objectives: s.objectives,
    readingText: s.guide.explanationFr + '\n\nDémonstration : ' + s.guide.workedExampleFr + '\n\nExplique ensuite cette idée avec tes propres mots.',
    teacherGuide: s.guide,
    vocabulary: s.vocab.map(([word, definition]) => ({ word, definition })),
    exercises: [mc, qa], exercisesByLanguage: { fr: [mc, qa] }, concepts: [concept],
  };
}


export const SCIENCE_FR_TERM2_CURRICULUM_2026_LESSONS: OfficialCurriculumLesson[] = [
  ...T2.map(makeLesson),
];
