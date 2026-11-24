/**
 * Short interactive breaks mixed into the Feed between learning reels.
 * Content is authored/deterministic. Nothing here is AI generated, nothing is
 * sent anywhere, and no camera frame or answer leaves the device.
 */
export type PlayKind = 'joke' | 'maths' | 'tap_order' | 'hunt' | 'voice_repeat';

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
}

export type PlayLang = 'ar' | 'fr' | 'en';

export const PLAY_ORDER: PlayKind[] = ['joke', 'maths', 'tap_order', 'hunt', 'voice_repeat'];

/** Small deterministic PRNG so a given slot always yields the same card. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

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

export function buildPlayBreak(slot: number, lang: PlayLang = 'ar'): PlayBreak {
  const JOKES = lang === 'fr' ? JOKES_FR : lang === 'en' ? JOKES_EN : JOKES_AR;
  const HUNTS = lang === 'fr' ? HUNTS_FR : lang === 'en' ? HUNTS_EN : HUNTS_AR;
  const SEQUENCES = lang === 'fr' ? SEQ_FR : lang === 'en' ? SEQ_EN : SEQUENCES_AR;
  const VOICE = lang === 'fr' ? VOICE_FR : lang === 'en' ? VOICE_EN : VOICE_AR;
  const kind = PLAY_ORDER[slot % PLAY_ORDER.length];
  const r = rng(slot + 11);
  const id = `play_${slot}_${kind}`;
  switch (kind) {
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

/** A break is offered after every third learning reel, never before the first two. */
export function shouldBreakAfter(cursorIndex: number): boolean {
  return cursorIndex >= 2 && (cursorIndex + 1) % 3 === 0;
}
