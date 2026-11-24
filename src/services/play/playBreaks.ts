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

export const PLAY_ORDER: PlayKind[] = ['joke', 'maths', 'tap_order', 'hunt', 'voice_repeat'];

/** Small deterministic PRNG so a given slot always yields the same card. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const JOKES: { q: string; a: string }[] = [
  { q: 'ليه كتاب الحساب كان زعلان؟', a: 'لأن عنده مشاكل كتير!' },
  { q: 'إيه اللي بيمشي بالنهار وبالليل ومبيتحركش من مكانه؟', a: 'الطريق!' },
  { q: 'ليه القلم الرصاص دايمًا مبسوط؟', a: 'لأن عنده ممحاة تصلّح أي غلطة!' },
  { q: 'إيه الشيء اللي كل ما تاخد منه يكبر؟', a: 'الحفرة!' },
];

const HUNTS: string[] = [
  'افتحي كتابك على أي صفحة ودوري على كلمة بتبدأ بحرف الميم. لقيتيها؟',
  'دوري في كتاب العلوم على صورة فيها حاجة بتتحرك. اقري اسمها بصوت عالي.',
  'دوري في كتاب الحساب على أكبر رقم تقدري تشوفيه في الصفحة المفتوحة.',
  'بصي حوالين الأوضة: لاقي حاجة شكلها دايرة وحاجة شكلها مستطيل.',
];

const SEQUENCES: string[][] = [
  ['البذرة', 'النبتة الصغيرة', 'الشجرة', 'الثمرة'],
  ['الصبح', 'الضهر', 'العصر', 'الليل'],
  ['١', '٢', '٣', '٤'],
];

const VOICE: string[] = [
  'قولي بصوت عالي: «٧ × ٨ = ٥٦».',
  'قولي بصوت عالي: «العضلات بتشدّ العظام، مش بتزقّها».',
  'قولي بصوت عالي اسم يوم من أيام الأسبوع.',
];

export function buildPlayBreak(slot: number): PlayBreak {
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
