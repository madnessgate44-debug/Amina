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

import type { BoardScene } from '../../components/curriculum/board/AnimatedBoard';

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
  /**
   * Acted clip for this shot, per app language: Miss Noor on the space set with
   * the left half of the frame left clear, so the board is drawn over it. A shot
   * without a clip for the current language keeps the drawn plate.
   */
  clips?: { ar?: string; fr?: string; en?: string };
  /**
   * When the objects arrive, in the clip's own seconds: they land with her
   * voice, not on a timer of their own. Read off the clip's audio.
   */
  countWindow?: { start: number; end: number };
  /** Same, read off the Arabic clip. */
  countWindowAr?: { start: number; end: number };
  /**
   * The clip already carries its own count and number, so the app draws nothing
   * over it: a finished reel plays as it is.
   */
  baked?: boolean;
  surface?: { left: number; top: number; width: number; height: number };
  /**
   * What the board itself shows and animates for this shot. When a shot has a
   * scene, the board draws it live instead of resting on the drawn plate.
   */
  scene?: BoardScene;
  /** How this shot presents its explanation. Defaults to the smart screen in the room. */
  presentation?: 'ambient' | 'room' | 'space';
  lineAr: string;
  lineFr: string;
  lineEn: string;
}

export type Storyboard = StoryboardShot[];

/** Rounding decimals, U1 L5 — 10 shots, authored as the plate storyboard. */
export const ROUNDING_STORYBOARD: Storyboard = [
  {
    camera: 'medium',
    scene: { kind: 'count', total: 47, nounAr: 'برتقالة', nounFr: 'oranges', nounEn: 'oranges' },
    clips: { ar: 'ar-beat-01.mp4', fr: 'beat-01.mp4' },
    countWindow: { start: 2.1, end: 8.6 },
    countWindowAr: { start: 2.9, end: 7.6 },
    baked: true,
    stillIndex: 2,
    figureHeightPct: 74,
    figureBottomPct: -2,
    figureLeftPct: 78,
    lineAr: '{name}، شوفي: ٤٧ برتقالة على السطحة. هتعدّيهم واحدة واحدة؟',
    lineFr: '{name}, regarde : 47 oranges sur le stand. Tu les comptes une par une ?',
    lineEn: '{name}, look: 47 oranges on the stall. Are you counting them one by one?',
  },
  {
    camera: 'medium',
    side: 'right',
    figureHeightPct: 78,
    figureBottomPct: -6,
    figureLeftPct: 78,
    scene: { kind: 'text', valueAr: '٤٧ ≈ ٥٠', valueFr: '47 ≈ 50', valueEn: '47 ≈ 50', ar: 'التقريب: قيمة قريبة وأبسط', fr: 'Arrondir : une valeur proche et plus simple', en: 'Rounding: a nearby, simpler value' },
    surface: { left: 52.8, top: 78.9, width: 45.3, height: 9.2 },
    clips: { ar: 'ar-beat-02.mp4', fr: 'beat-02.mp4' },
    lineAr: 'التقريب يعني نسجّل العدد بقيمة قريبة وأبسط: حوالي ٥٠ برتقالة!',
    lineFr: "Arrondir, c'est remplacer un nombre par une valeur proche et plus simple : environ 50 oranges !",
    lineEn: 'Rounding means giving a number a nearby, simpler value: about 50 oranges!',
  },
  {
    camera: 'full',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٤٧', valueFr: '47', valueEn: '47', ar: 'بين ٤٠ و٥٠', fr: 'entre 40 et 50', en: 'between 40 and 50' },
    surface: { left: 9.58, top: 15.83, width: 50.8, height: 48.8 },
    clips: { ar: 'ar-beat-03.mp4', fr: 'beat-03.mp4' },
    lineAr: 'شوفي على خط الأعداد: ٤٧ بين ٤٠ و٥٠.',
    lineFr: 'Regarde la droite graduée : 47 est entre 40 et 50.',
    lineEn: 'Look at the number line: 47 sits between 40 and 50.',
  },
  {
    camera: 'full',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٥٠', valueFr: '50', valueEn: '50', ar: 'أقرب لـ ٥٠: ٣ مقابل ٧', fr: 'plus proche de 50 : 3 contre 7', en: 'closer to 50: 3 against 7' },
    surface: { left: 48, top: 78, width: 44, height: 13 },
    clips: { ar: 'ar-beat-04.mp4', fr: 'beat-04.mp4' },
    lineAr: '٤٧ بعد عن ٤٠ ٧ وعن ٥٠ ٣. الأقرب: ٥٠!',
    lineFr: '47 est à 7 de 40, et à 3 de 50. Le plus proche : 50 !',
    lineEn: '47 is 7 away from 40, and 3 away from 50. The closest is 50!',
  },
  {
    camera: 'full',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: {
      kind: 'text',
      ar: '٥ أو أكثر: يرقى\nأقل من ٥: يبقى',
      fr: '5 ou plus : on monte\nmoins de 5 : on garde',
      en: '5 or more: go up\nunder 5: keep',
    },
    surface: { left: 62, top: 77, width: 38, height: 12 },
    clips: { ar: 'ar-beat-05.mp4', fr: 'beat-05.mp4' },
    lineAr: 'القاعدة: بنبص على الرقم اللي بعده. ٥ أو أكثر يرقى، أقل من ٥ نسيبه زي ما هو.',
    lineFr: 'La règle : on regarde le chiffre juste après. 5 ou plus, on monte ; moins de 5, on garde.',
    lineEn: 'The rule: look at the digit right after. 5 or more, we go up; under 5, we keep it.',
  },
  {
    camera: 'full',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٦٫٤ ≈ ٦', valueFr: '6,4 ≈ 6', valueEn: '6.4 ≈ 6', ar: 'العشور ٤، أقل من ٥', fr: 'dixièmes 4, moins de 5', en: 'tenths 4, under 5' },
    surface: { left: 9.58, top: 15.83, width: 50.8, height: 48.8 },
    clips: { ar: 'ar-beat-06.mp4', fr: 'beat-06.mp4' },
    lineAr: 'الشمام بـ ٦٫٤ جنيه. للمقرب لوحدة: رقم العشور ٤، أقل من ٥، يبقى ٦!',
    lineFr: "Le melon coûte 6,4 livres. À l'unité : le chiffre des dixièmes est 4, moins de 5, on garde 6 !",
    lineEn: 'The melon costs 6.4 pounds. To the nearest whole: the tenths digit is 4, under 5, so we keep 6!',
  },
  {
    camera: 'full',
    side: 'right',
    flip: true,
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٦٫٥ ≈ ٧', valueFr: '6,5 ≈ 7', valueEn: '6.5 ≈ 7', ar: '٥ أو أكثر: يرقى', fr: '5 ou plus : on monte', en: '5 or more: go up' },
    surface: { left: 9.58, top: 15.83, width: 50.8, height: 48.8 },
    clips: { ar: 'ar-beat-07.mp4' },
    lineAr: 'والبلح بـ ٦٫٥: ٥ أو أكثر يرقى لـ ٧!',
    lineFr: 'Et les dattes à 6,5 : 5 ou plus, on monte — 7 !',
    lineEn: 'And the dates at 6.5: 5 or more, we go up, 7!',
  },
  {
    camera: 'full',
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٦٫٤٧ ≈ ٦', valueFr: '6,47 ≈ 6', valueEn: '6.47 ≈ 6', ar: 'العشور ٤، أقل من ٥', fr: 'dixièmes 4, moins de 5', en: 'tenths 4, under 5' },
    surface: { left: 9.58, top: 15.83, width: 50.8, height: 48.8 },
    clips: { ar: 'ar-beat-08.mp4' },
    lineAr: 'و ٦٫٤٧؟ رقم العشور ٤، أقل من ٥: نسيبه ٦!',
    lineFr: 'Et 6,47 ? Le chiffre des dixièmes est 4, inférieur à 5 : on garde 6 !',
    lineEn: 'And 6.47? The tenths digit is 4, under 5: we keep 6!',
  },
  {
    camera: 'close',
    figureHeightPct: 74,
    figureBottomPct: -2,
    figureLeftPct: 78,
    scene: { kind: 'text', valueAr: '٣٦ ≈ ٤٠', valueFr: '36 ≈ 40', valueEn: '36 ≈ 40', ar: 'للعشرات', fr: 'à la dizaine', en: 'to the nearest ten' },
    surface: { left: 48, top: 78, width: 44, height: 13 },
    clips: { ar: 'ar-beat-09.mp4' },
    lineAr: 'دورك يا {name}: قرّبي ٣٦ للعشرات... ٤٠، برافو!',
    lineFr: 'À toi, {name} : arrondis 36 à la dizaine ! ... 40, bravo !',
    lineEn: 'Your turn, {name}: round 36 to the nearest ten... 40, bravo!',
  },
  {
    camera: 'full',
    stillIndex: 3,
    side: 'right',
    figureHeightPct: 66,
    figureBottomPct: 9,
    figureLeftPct: 82,
    scene: { kind: 'text', valueAr: '٤٧ ≈ ٥٠', valueFr: '47 ≈ 50', valueEn: '47 ≈ 50', ar: '٦٫٤ ≈ ٦ · ٦٫٥ ≈ ٧', fr: '6,4 ≈ 6 · 6,5 ≈ 7', en: '6.4 ≈ 6 · 6.5 ≈ 7' },
    surface: { left: 9.58, top: 15.83, width: 50.8, height: 48.8 },
    clips: { ar: 'ar-beat-10.mp4' },
    lineAr: 'بقى تعرفي تقرّبي! في السوق هتقدري بسرعة: حوالي ٥٠ برتقالة. إلى اللقاء!',
    lineFr: 'Tu sais arrondir ! Au marché, tu estimes vite : environ 50 oranges. À demain !',
    lineEn: 'You can round now! At the market you will estimate fast: about 50 oranges. See you tomorrow!',
  },
];

/** Lesson id -> the drawn storyboard that replaces the generated beats. */
export const STORYBOARD_BY_LESSON: Record<string, Storyboard> = {
  off_math_u1_l5: ROUNDING_STORYBOARD,
};
