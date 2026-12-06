// The six narration lines and their cue windows, in seconds.
// Windows come from the recorded narration (28.84 s total):
//   line1 0.00-5.80 | line2 5.80-11.56 | line3 11.56-17.32
//   line4 17.32-21.00 | line5 21.00-25.04 | line6 25.04-28.84
// The Arabic here is a draft drawn from the lesson's own paragraph
// (docs/text-to-animation/corpus/english-g5-u1-l1-life-along-the-nile.md).
// Replace `ar` with the approved six lines; nothing else has to change.
window.NILE_CUES = [
  { i: 1, t0: 0.00,  t1: 5.80,  ar: 'النيل بيجري في مصر، وفي مياهه بيعيش كائنات كتير.' },
  { i: 2, t0: 5.80,  t1: 11.56, ar: 'أول حاجة في السلسلة: أعشاب المية اللي بتطلع من القاع.' },
  { i: 3, t0: 11.56, t1: 17.32, ar: 'الأسماك الصغيرة بتاكل الأعشاب دي.' },
  { i: 4, t0: 17.32, t1: 21.00, ar: 'والطيور بتاكل الأسماك الصغيرة والحشرات.' },
  { i: 5, t0: 21.00, t1: 25.04, ar: 'والتمساح بياكل الأسماك والطيور والحيوانات الكبيرة.' },
  { i: 6, t0: 25.04, t1: 28.84, ar: 'كل واحد ليه دور، عشان كده لازم نحافظ على نظافة النهر.' },
];
window.NILE_DUR = 28.84;
