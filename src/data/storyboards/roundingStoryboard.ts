/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Drawn storyboards: the shot list a lesson plays as, when the plates exist.
 *
 * Each entry is one shot of the board the child watches: the drawn board frame
 * (`/noor/board/<lessonId>-<n>.webp`), Miss Noor's full-body still for that
 * shot (`/noor/full/beat-<n>.webp`), where she stands in the frame, and the one
 * line she says. The lines come from the authored storyboard, in all three app
 * languages, so the shot never falls back to another language. The learner's
 * name is a `{name}` token, filled from the profile at render time.
 */

export interface StoryboardShot {
  /** Where she stands: height and foot offset as a share of the frame. */
  figureHeightPct: number;
  figureBottomPct: number;
  lineAr: string;
  lineFr: string;
  lineEn: string;
}

export type Storyboard = StoryboardShot[];

/** Rounding decimals, U1 L5 — 10 shots, authored as the plate storyboard. */
export const ROUNDING_STORYBOARD: Storyboard = [
  {
    figureHeightPct: 34,
    figureBottomPct: 1,
    lineAr: '{name}، شوفي: ٤٧ برتقالة على السطحة. هتعدّيهم واحدة واحدة؟',
    lineFr: '{name}, regarde : 47 oranges sur le stand. Tu les comptes une par une ?',
    lineEn: '{name}, look: 47 oranges on the stall. Are you counting them one by one?',
  },
  {
    figureHeightPct: 46,
    figureBottomPct: 1,
    lineAr: 'التقريب يعني نسجّل العدد بقيمة قريبة وأبسط: حوالي ٥٠ برتقالة!',
    lineFr: "Arrondir, c'est remplacer un nombre par une valeur proche et plus simple : environ 50 oranges !",
    lineEn: 'Rounding means giving a number a nearby, simpler value: about 50 oranges!',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: 'شوفي على خط الأعداد: ٤٧ بين ٤٠ و٥٠.',
    lineFr: 'Regarde la droite graduée : 47 est entre 40 et 50.',
    lineEn: 'Look at the number line: 47 sits between 40 and 50.',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: '٤٧ بعد عن ٤٠ ٧ وعن ٥٠ ٣. الأقرب: ٥٠!',
    lineFr: '47 est à 7 de 40, et à 3 de 50. Le plus proche : 50 !',
    lineEn: '47 is 7 away from 40, and 3 away from 50. The closest is 50!',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: 'القاعدة: بنبص على الرقم اللي بعده. ٥ أو أكثر يرقى، أقل من ٥ نسيبه زي ما هو.',
    lineFr: 'La règle : on regarde le chiffre juste après. 5 ou plus, on monte ; moins de 5, on garde.',
    lineEn: 'The rule: look at the digit right after. 5 or more, we go up; under 5, we keep it.',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: 'الشمام بـ ٦٫٤ جنيه. للمقرب لوحدة: رقم العشور ٤، أقل من ٥، يبقى ٦!',
    lineFr: "Le melon coûte 6,4 livres. À l'unité : le chiffre des dixièmes est 4, moins de 5, on garde 6 !",
    lineEn: 'The melon costs 6.4 pounds. To the nearest whole: the tenths digit is 4, under 5, so we keep 6!',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: 'والبلح بـ ٦٫٥: ٥ أو أكثر يرقى لـ ٧!',
    lineFr: 'Et les dattes à 6,5 : 5 ou plus, on monte — 7 !',
    lineEn: 'And the dates at 6.5: 5 or more, we go up, 7!',
  },
  {
    figureHeightPct: 52,
    figureBottomPct: 1,
    lineAr: 'و ٦٫٤٧؟ رقم العشور ٤، أقل من ٥: نسيبه ٦!',
    lineFr: 'Et 6,47 ? Le chiffre des dixièmes est 4, inférieur à 5 : on garde 6 !',
    lineEn: 'And 6.47? The tenths digit is 4, under 5: we keep 6!',
  },
  {
    figureHeightPct: 68,
    figureBottomPct: -6,
    lineAr: 'دورك يا {name}: قرّبي ٣٦ للعشرات... ٤٠، برافو!',
    lineFr: 'À toi, {name} : arrondis 36 à la dizaine ! ... 40, bravo !',
    lineEn: 'Your turn, {name}: round 36 to the nearest ten... 40, bravo!',
  },
  {
    figureHeightPct: 38,
    figureBottomPct: 1,
    lineAr: 'بقى تعرفي تقرّبي! في السوق هتقدري بسرعة: حوالي ٥٠ برتقالة. إلى اللقاء!',
    lineFr: 'Tu sais arrondir ! Au marché, tu estimes vite : environ 50 oranges. À demain !',
    lineEn: 'You can round now! At the market you will estimate fast: about 50 oranges. See you tomorrow!',
  },
];

/** Lesson id -> the drawn storyboard that replaces the generated beats. */
export const STORYBOARD_BY_LESSON: Record<string, Storyboard> = {
  off_math_u1_l5: ROUNDING_STORYBOARD,
};
