// The three sample payloads exactly as docs/NOOR_TEACHING_LIBRARY.md gives them.
// The only addition is `title`: the brand system requires the lesson title as the
// first step of every template, and the library's payload shape has no field for it.
import type { WordRevealPayload } from './WordRevealBoard';
import type { StepBuildPayload } from './StepBuildBoard';
import type { SplitBoardPayload } from './SplitBoardBoard';

export const WORD_REVEAL_SAMPLE: WordRevealPayload = {
  template: 'WORD_REVEAL',
  title: 'إيه هو التمثيل الضوئي؟',
  word: 'التمثيل الضوئي',
  symbol: '🌿',
  definition: 'عملية تصنع فيها النباتات غذاءها من الضوء والماء وثاني أكسيد الكربون',
  example: 'زي الشجرة اللي في حديقة بيتك بتعمل أكلها من الشمس',
  caption: 'النباتات بتصنع أكلها بنفسها عن طريق الضوء',
};

export const STEP_BUILD_SAMPLE: StepBuildPayload = {
  template: 'STEP_BUILD',
  title: 'إزاي الورقة بتعمل أكلها؟',
  steps: [
    'الورقة بتمص ضوء الشمس بالكلوروفيل',
    'الجذور بتسحب الماء من التربة',
    'الأوراق بتمص ثاني أكسيد الكربون من الهواء',
    'بيتعمل سكر وأكسجين جوه الورقة',
  ],
  caption: 'التمثيل الضوئي ٤ خطوات من الضوء للسكر',
};

export const SPLIT_BOARD_SAMPLE: SplitBoardPayload = {
  template: 'SPLIT_BOARD',
  title: 'النبات والحيوان',
  left: { label: 'النباتات', traits: ['بتصنع غذاءها', 'مش بتتحرك', 'بتحتاج ضوء'] },
  right: { label: 'الحيوانات', traits: ['بتاكل غيرها', 'بتتحرك', 'مش محتاجة ضوء'] },
  shared: ['كائنات حية', 'بتتنفس', 'بتنمو'],
  caption: 'النباتات والحيوانات متشابهين في الحياة مختلفين في التغذية',
};
