/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Drawn storyboards: the shot list a lesson plays as, when the plates exist.
 *
 * Each entry is one shot of the board the child watches: the drawn board frame
 * (`/noor/board/<lessonId>-<n>.webp`), Miss Noor's full-body still for that
 * shot (`/noor/full/beat-<n>.webp`), how the shot frames her, and the one line
 * she says. The lines come from the authored storyboard, in all three app
 * languages, so the shot never falls back to another language. The learner's
 * name is a `{name}` token, filled from the profile at render time.
 *
 * Camera grammar: the reel opens on her face while she talks to the child,
 * pulls back until she is a believable full figure standing at the board, and
 * closes in again for the last question. `camera` drives both the framing and
 * the direction of the slow zoom each shot plays.
 */

export type ShotCamera = 'close' | 'medium' | 'full' | 'wide';

export interface StoryboardShot {
  /** How the shot frames her: close-up, waist-up, full figure at the board, or wide. */
  camera: ShotCamera;
  /** Use another shot's still (1-based) when this shot's own still is a far pose. */
  stillIndex?: number;
  /** Which side of the frame she stands on; she faces the board content, so it follows where she points. */
  side?: 'left' | 'right' | 'center';
  /** Mirror the still so she faces the board. */
  flip?: boolean;
  /** Her height and foot offset as a share of the frame. */
  figureHeightPct: number;
  figureBottomPct: number;
  /** Her horizontal mark as a share of the frame width; overrides `side` when set. */
  figureLeftPct?: number;
  /** Plate file to use in Arabic instead of the shared one (the set with Arabic-Indic digits and Arabic wording). */
  boardAr?: string;
  lineAr: string;
  lineFr: string;
  lineEn: string;
}

export type Storyboard = StoryboardShot[];

/** Rounding decimals, U1 L5 — 10 shots, authored as the plate storyboard. */
export const ROUNDING_STORYBOARD: Storyboard = [
  {
    camera: 'close',
    boardAr: 'off_math_u1_l5-d-1.webp',
    stillIndex: 2,
    figureHeightPct: 104,
    figureBottomPct: -28,
    figureLeftPct: 50,
    lineAr: '{name}، شوفي: ٤٧ برتقالة على السطحة. هتعدّيهم واحدة واحدة؟',
    lineFr: '{name}, regarde : 47 oranges sur le stand. Tu les comptes une par une ?',
    lineEn: '{name}, look: 47 oranges on the stall. Are you counting them one by one?',
  },
  {
    camera: 'medium',
    boardAr: 'off_math_u1_l5-d-2.webp',
    side: 'right',
    figureHeightPct: 78,
    figureBottomPct: -6,
    figureLeftPct: 78,
    lineAr: 'التقريب يعني نسجّل العدد بقيمة قريبة وأبسط: حوالي ٥٠ برتقالة!',
    lineFr: "Arrondir, c'est remplacer un nombre par une valeur proche et plus simple : environ 50 oranges !",
    lineEn: 'Rounding means giving a number a nearby, simpler value: about 50 oranges!',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-d-3.webp',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'شوفي على خط الأعداد: ٤٧ بين ٤٠ و٥٠.',
    lineFr: 'Regarde la droite graduée : 47 est entre 40 et 50.',
    lineEn: 'Look at the number line: 47 sits between 40 and 50.',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-d-4.webp',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: '٤٧ بعد عن ٤٠ ٧ وعن ٥٠ ٣. الأقرب: ٥٠!',
    lineFr: '47 est à 7 de 40, et à 3 de 50. Le plus proche : 50 !',
    lineEn: '47 is 7 away from 40, and 3 away from 50. The closest is 50!',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-ar-5.webp',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'القاعدة: بنبص على الرقم اللي بعده. ٥ أو أكثر يرقى، أقل من ٥ نسيبه زي ما هو.',
    lineFr: 'La règle : on regarde le chiffre juste après. 5 ou plus, on monte ; moins de 5, on garde.',
    lineEn: 'The rule: look at the digit right after. 5 or more, we go up; under 5, we keep it.',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-d-6.webp',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'الشمام بـ ٦٫٤ جنيه. للمقرب لوحدة: رقم العشور ٤، أقل من ٥، يبقى ٦!',
    lineFr: "Le melon coûte 6,4 livres. À l'unité : le chiffre des dixièmes est 4, moins de 5, on garde 6 !",
    lineEn: 'The melon costs 6.4 pounds. To the nearest whole: the tenths digit is 4, under 5, so we keep 6!',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-d-7.webp',
    side: 'right',
    flip: true,
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'والبلح بـ ٦٫٥: ٥ أو أكثر يرقى لـ ٧!',
    lineFr: 'Et les dattes à 6,5 : 5 ou plus, on monte — 7 !',
    lineEn: 'And the dates at 6.5: 5 or more, we go up, 7!',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-ar-8.webp',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'و ٦٫٤٧؟ رقم العشور ٤، أقل من ٥: نسيبه ٦!',
    lineFr: 'Et 6,47 ? Le chiffre des dixièmes est 4, inférieur à 5 : on garde 6 !',
    lineEn: 'And 6.47? The tenths digit is 4, under 5: we keep 6!',
  },
  {
    camera: 'close',
    boardAr: 'off_math_u1_l5-d-9.webp',
    figureHeightPct: 104,
    figureBottomPct: -28,
    figureLeftPct: 50,
    lineAr: 'دورك يا {name}: قرّبي ٣٦ للعشرات... ٤٠، برافو!',
    lineFr: 'À toi, {name} : arrondis 36 à la dizaine ! ... 40, bravo !',
    lineEn: 'Your turn, {name}: round 36 to the nearest ten... 40, bravo!',
  },
  {
    camera: 'full',
    boardAr: 'off_math_u1_l5-ar-10.webp',
    stillIndex: 3,
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    lineAr: 'بقى تعرفي تقرّبي! في السوق هتقدري بسرعة: حوالي ٥٠ برتقالة. إلى اللقاء!',
    lineFr: 'Tu sais arrondir ! Au marché, tu estimes vite : environ 50 oranges. À demain !',
    lineEn: 'You can round now! At the market you will estimate fast: about 50 oranges. See you tomorrow!',
  },
];

/** Lesson id -> the drawn storyboard that replaces the generated beats. */
export const STORYBOARD_BY_LESSON: Record<string, Storyboard> = {
  off_math_u1_l5: ROUNDING_STORYBOARD,
};
