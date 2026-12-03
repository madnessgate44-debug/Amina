/**
 * Short interactive breaks mixed into the Feed between learning reels.
 * Content is authored/deterministic. Nothing here is AI generated, nothing is
 * sent anywhere, and no camera frame or answer leaves the device.
 */
export type PlayKind = 'skit' | 'joke' | 'maths' | 'tap_order' | 'hunt' | 'voice_repeat';

export interface PlayBreak {
  id: string;
  kind: PlayKind;
  /** Maths: question + options. */
  prompt?: string;
  options?: string[];
  answerIndex?: number;
  /** Tap-order: items in the right order (shown shuffled). */
  sequence?: string[];
  /** Joke / hunt / voice text. */
  text?: string;
  punchline?: string;
  /** Skit: short authored fiction, 3 beats. Pure play, not a curriculum claim. */
  beats?: { face: 'normal' | 'curious' | 'proud' | 'encouraging'; line: string }[];
  /** Where a curriculum-linked card comes from, in the UI language (subject, lesson, page). */
  source?: string;
}

export type PlayLang = 'ar' | 'fr' | 'en';

export const PLAY_ORDER: PlayKind[] = ['skit', 'joke', 'maths', 'skit', 'tap_order', 'hunt', 'skit', 'voice_repeat'];

/** Small deterministic PRNG so a given slot always yields the same card. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}


type SkitBeats = NonNullable<PlayBreak['beats']>;
const SKITS: Record<'ar' | 'fr' | 'en', SkitBeats[]> = {
  ar: [
    [
      { face: 'curious', line: 'القلم الرصاص جه الحصة متأخر! نور سألته: إيه اللي أخّرك؟' },
      { face: 'normal', line: 'القلم قال: معلش يا مادموزيل نور، كان لازم أروح أتبري الأول.' },
      { face: 'encouraging', line: 'عشان أدخل في الموضوع على طول!' },
    ],
    [
      { face: 'curious', line: 'الساعة وقفت في نص الحصة. نور سألتها: مالك؟' },
      { face: 'normal', line: 'الساعة قالت: أنا تعبانة، دقّاتي كترت النهارده.' },
      { face: 'encouraging', line: 'نور ضحكت وقالتلها: استريحي خمس دقايق وارجعي.' },
    ],
    [
      { face: 'curious', line: 'الممحاة زعلانة وقاعدة لوحدها. نور سألتها: إيه الحكاية؟' },
      { face: 'normal', line: 'الممحاة قالت: كل ما أصلّح غلطة، أصغر شوية.' },
      { face: 'encouraging', line: 'نور قالتلها: بالعكس، الغلطة اللي اتصلحت بتخلّي صاحبها أشطر!' },
    ],
  ],
  fr: [
    [
      { face: 'curious', line: 'Le crayon arrive en retard en classe ! Noor lui demande : pourquoi ?' },
      { face: 'normal', line: 'Le crayon répond : Pardon Mademoiselle Noor, j\'avais mauvaise mine ce matin.' },
      { face: 'encouraging', line: 'Alors je suis allé me tailler pour arriver droit au but !' },
    ],
    [
      { face: 'curious', line: 'L\'horloge s\'arrête au milieu du cours. Noor lui demande : que se passe-t-il ?' },
      { face: 'normal', line: 'L\'horloge répond : Je suis fatiguée, j\'ai trop de secondes à porter aujourd\'hui.' },
      { face: 'encouraging', line: 'Noor sourit : repose-toi cinq minutes, on t\'attend !' },
    ],
    [
      { face: 'curious', line: 'La gomme boude dans son coin. Noor lui demande : qu\'est-ce qui ne va pas ?' },
      { face: 'normal', line: 'La gomme répond : à chaque erreur que j\'efface, je deviens un peu plus petite.' },
      { face: 'encouraging', line: 'Noor lui dit : une erreur corrigée rend l\'élève plus fort, tu es utile !' },
    ],
  ],
  en: [
    [
      { face: 'curious', line: 'The pencil walks in late! Noor asks: what happened?' },
      { face: 'normal', line: 'The pencil says: Sorry, Miss Noor, I had to stop and get sharpened first.' },
      { face: 'encouraging', line: 'I wanted to get straight to the point!' },
    ],
    [
      { face: 'curious', line: 'The clock stops in the middle of class. Noor asks: what is wrong?' },
      { face: 'normal', line: 'The clock says: I am worn out, I carried too many seconds today.' },
      { face: 'encouraging', line: 'Noor smiles: take five minutes to rest, we will wait!' },
    ],
    [
      { face: 'curious', line: 'The eraser sulks in the corner. Noor asks: what is the matter?' },
      { face: 'normal', line: 'The eraser says: every mistake I fix makes me a little smaller.' },
      { face: 'encouraging', line: 'Noor tells it: a fixed mistake makes a student stronger, you matter!' },
    ],
  ],
};

const JOKES_AR: { q: string; a: string }[] = [
  { q: 'ليه كتاب الحساب كان زعلان؟', a: 'لأن عنده مشاكل كتير!' },
  { q: 'إيه اللي بيمشي بالنهار وبالليل ومبيتحركش من مكانه؟', a: 'الطريق!' },
  { q: 'ليه القلم الرصاص دايمًا مبسوط؟', a: 'لأن عنده ممحاة تصلّح أي غلطة!' },
  { q: 'إيه الشيء اللي كل ما تاخد منه يكبر؟', a: 'الحفرة!' },
];

const HUNTS_AR: string[] = [
  'افتحي كتابك على أي صفحة ودوري على كلمة بتبدأ بحرف الميم. لقيتيها؟',
  'دوري في كتاب العلوم على صورة فيها حاجة بتتحرك. اقري اسمها بصوت عالي.',
  'دوري في كتاب الحساب على أكبر رقم تقدري تشوفيه في الصفحة المفتوحة.',
  'بصي حوالين الأوضة: لاقي حاجة شكلها دايرة وحاجة شكلها مستطيل.',
];

const SEQUENCES_AR: string[][] = [
  ['البذرة', 'النبتة الصغيرة', 'الشجرة', 'الثمرة'],
  ['الصبح', 'الضهر', 'العصر', 'الليل'],
  ['١', '٢', '٣', '٤'],
];

const VOICE_AR: string[] = [
  'قولي بصوت عالي: «٧ × ٨ = ٥٦».',
  'قولي بصوت عالي: «العضلات بتشدّ العظام، مش بتزقّها».',
  'قولي بصوت عالي اسم يوم من أيام الأسبوع.',
];

const JOKES_FR = [
  { q: 'Pourquoi le livre de maths est-il triste ?', a: "Parce qu'il a trop de problèmes !" },
  { q: 'Pourquoi le crayon est-il toujours content ?', a: 'Parce que la gomme répare toutes ses erreurs !' },
  { q: 'Quel est le comble pour une horloge ?', a: "De perdre son temps !" },
  { q: 'Qu\'est-ce qui monte et descend sans bouger ?', a: "L'escalier !" },
];
const JOKES_EN = [
  { q: 'Why was the math book sad?', a: 'It had too many problems!' },
  { q: 'Why is the pencil always happy?', a: 'Its eraser fixes every mistake!' },
  { q: 'What gets bigger the more you take away?', a: 'A hole!' },
  { q: 'What has hands but cannot clap?', a: 'A clock!' },
];
const HUNTS_FR = [
  "Ouvre ton livre à n'importe quelle page et trouve un mot qui commence par la lettre M. Tu l'as trouvé ?",
  "Dans ton livre de sciences, trouve une image avec quelque chose qui bouge. Lis son nom à voix haute.",
  "Dans ton livre de maths, trouve le plus grand nombre de la page ouverte.",
  "Regarde autour de toi : trouve quelque chose de rond et quelque chose de rectangulaire.",
];
const HUNTS_EN = [
  'Open your book to any page and find a word that starts with the letter M. Found one?',
  'In your science book, find a picture of something that moves. Read its name aloud.',
  'In your maths book, find the biggest number on the open page.',
  'Look around the room: find something round and something rectangular.',
];
const SEQ_FR = [['La graine', 'La petite plante', "L'arbre", 'Le fruit'], ['Le matin', 'Midi', "L'après-midi", 'Le soir'], ['1', '2', '3', '4']];
const SEQ_EN = [['Seed', 'Small plant', 'Tree', 'Fruit'], ['Morning', 'Noon', 'Afternoon', 'Night'], ['1', '2', '3', '4']];
const VOICE_FR = ['Dis à voix haute : « 7 × 8 = 56 ».', 'Dis à voix haute : « Les muscles tirent sur les os, ils ne les poussent pas ».', "Dis à voix haute le nom d'un jour de la semaine."];
const VOICE_EN = ['Say out loud: "7 × 8 = 56".', 'Say out loud: "Muscles pull on bones, they do not push them".', 'Say out loud the name of a day of the week.'];

type LessonLike = import('../../types/teachingSession').OfficialCurriculumLesson;

const isMaths = (l: LessonLike) => l.subjectId === 'subj_math';

function lessonLabel(l: LessonLike, lang: PlayLang): string {
  const subject = lang === 'ar' ? l.subjectNameAr : lang === 'fr' ? l.subjectNameFr || l.subjectNameEn : l.subjectNameEn;
  const title = lang === 'ar' ? l.titleAr : lang === 'fr' ? l.titleFr || l.titleEn : l.titleEn;
  const page = l.sourceRef?.page;
  const p = lang === 'ar' ? 'ص' : 'p.';
  return `${subject} · ${title}${page !== undefined && page !== '' ? ` · ${p} ${page}` : ''}`;
}

/** Real multiple-choice exercises from the registered curriculum, answer present in the options. */
export function curriculumMathsPool(lessons: LessonLike[]): { lesson: LessonLike; ex: NonNullable<LessonLike['exercises'][number]> }[] {
  const out: { lesson: LessonLike; ex: LessonLike['exercises'][number] }[] = [];
  for (const lesson of lessons) {
    if (!isMaths(lesson) || lesson.isAvailable === false) continue;
    for (const ex of lesson.exercises) {
      if (ex.type === 'multiple_choice' && ex.options && ex.options.length >= 2 && ex.expectedAnswer && ex.options.includes(ex.expectedAnswer)) {
        out.push({ lesson, ex });
      }
    }
  }
  return out;
}

/** Lessons with a vocabulary word and a numeric book page, for a find-it-in-your-book hunt. */
export function curriculumHuntPool(lessons: LessonLike[]): { lesson: LessonLike; word: string }[] {
  const out: { lesson: LessonLike; word: string }[] = [];
  for (const lesson of lessons) {
    if (lesson.isAvailable === false) continue;
    const page = Number(lesson.sourceRef?.page);
    if (!Number.isFinite(page) || page <= 0) continue;
    const v = lesson.vocabulary?.[0];
    if (v?.word) out.push({ lesson, word: v.word.replace(/\s*\(.*\)\s*$/, '').trim() });
  }
  return out;
}

export function buildPlayBreak(slot: number, lang: PlayLang = 'ar', lessons?: LessonLike[]): PlayBreak {
  const base = buildGenericBreak(slot, lang);
  if (!lessons || lessons.length === 0) return base;
  if (base.kind === 'maths') {
    const pool = curriculumMathsPool(lessons);
    if (pool.length) {
      const { lesson, ex } = pool[(slot * 7 + 3) % pool.length];
      const options = ex.options!;
      return { id: `${base.id}_cur`, kind: 'maths', prompt: ex.question, options, answerIndex: options.indexOf(ex.expectedAnswer!), source: lessonLabel(lesson, lang) };
    }
  }
  if (base.kind === 'hunt') {
    const pool = curriculumHuntPool(lessons);
    if (pool.length) {
      const { lesson, word } = pool[(slot * 5 + 1) % pool.length];
      const subject = lang === 'ar' ? lesson.subjectNameAr : lang === 'fr' ? lesson.subjectNameFr || lesson.subjectNameEn : lesson.subjectNameEn;
      const page = lesson.sourceRef.page;
      const text =
        lang === 'ar'
          ? `افتحي كتاب ${subject} على صفحة ${page} (${lesson.titleAr}). دوري على كلمة «${word}» واقريها بصوت عالي. لقيتيها؟`
          : lang === 'fr'
            ? `Ouvre ton livre de ${subject} à la page ${page} (${lesson.titleFr || lesson.titleEn}). Cherche le mot « ${word} » et lis-le à voix haute. Tu l'as trouvé ?`
            : `Open your ${subject} book at page ${page} (${lesson.titleEn}). Find the word "${word}" and read it aloud. Found it?`;
      return { id: `${base.id}_cur`, kind: 'hunt', text, source: lessonLabel(lesson, lang) };
    }
  }
  return base;
}

function buildGenericBreak(slot: number, lang: PlayLang): PlayBreak {
  const JOKES = lang === 'fr' ? JOKES_FR : lang === 'en' ? JOKES_EN : JOKES_AR;
  const HUNTS = lang === 'fr' ? HUNTS_FR : lang === 'en' ? HUNTS_EN : HUNTS_AR;
  const SEQUENCES = lang === 'fr' ? SEQ_FR : lang === 'en' ? SEQ_EN : SEQUENCES_AR;
  const VOICE = lang === 'fr' ? VOICE_FR : lang === 'en' ? VOICE_EN : VOICE_AR;
  const kind = PLAY_ORDER[slot % PLAY_ORDER.length];
  const r = rng(slot + 11);
  const id = `play_${slot}_${kind}`;
  switch (kind) {
    case 'skit': {
      const list = SKITS[lang];
      return { id, kind, beats: list[(Math.floor(slot / PLAY_ORDER.length) * PLAY_ORDER.filter((k) => k === 'skit').length + PLAY_ORDER.slice(0, slot % PLAY_ORDER.length).filter((k) => k === 'skit').length) % list.length] };
    }
    case 'joke': {
      const j = JOKES[slot % JOKES.length];
      return { id, kind, text: j.q, punchline: j.a };
    }
    case 'maths': {
      const a = 3 + Math.floor(r() * 7);
      const b = 3 + Math.floor(r() * 7);
      const correct = a * b;
      const wrong = new Set<number>();
      while (wrong.size < 2) {
        const w = correct + (Math.floor(r() * 5) + 1) * (r() > 0.5 ? 1 : -1);
        if (w !== correct && w > 0) wrong.add(w);
      }
      const opts = [correct, ...wrong].sort((x, y) => ((x * 7919) % 13) - ((y * 7919) % 13));
      return { id, kind, prompt: `${a} × ${b} = ?`, options: opts.map(String), answerIndex: opts.indexOf(correct) };
    }
    case 'tap_order':
      return { id, kind, sequence: SEQUENCES[slot % SEQUENCES.length] };
    case 'hunt':
      return { id, kind, text: HUNTS[slot % HUNTS.length] };
    default:
      return { id, kind, text: VOICE[slot % VOICE.length] };
  }
}

/** Mixed feed: a play break (skit, joke or game) after every learning reel. */
export function shouldBreakAfter(cursorIndex: number): boolean {
  return cursorIndex >= 0 && cursorIndex % 2 === 0;
}
