/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * What a body line is written in, judged from the line itself. The passage lesson renders
 * book text on an Arabic child's screen; a line that is majority-French is not readable to
 * that child, so it must never reach the board. Same rule as the reel language guard, one
 * level down: at the lesson content, not at the exercise.
 */
import { splitSentences } from './passageSpec';

const AR = /[\u0600-\u06FF]/g;
const LAT = /[A-Za-z\u00C0-\u00FF]/g;
const FR_ACCENT = /[àâäçéèêëîïôöûùüÿœæ]/i;
const FR_WORDS =
  /\b(le|la|les|des|du|une|un|dans|avec|pour|est|et|sur|au|aux|par|que|qui|ce|cette|ces|ses|son|sa|nous|vous|ils|elles|pas|plus|entre|comme|leur|leurs|sont|être|peut|tout|tous)\b/i;

/**
 * True when the line reads as French to a reader who only knows Arabic: it carries more Latin
 * letters than Arabic ones and has French marks (accents or function words). A line that is
 * Arabic-dominant, or has no letters at all (digits, punctuation), is not French.
 */
export function isMajorityFrenchLine(line: string): boolean {
  const s = (line || '').trim();
  if (!s) return false;
  const ar = (s.match(AR) || []).length;
  const lat = (s.match(LAT) || []).length;
  if (ar > 0 && ar >= lat) return false;
  if (lat === 0) return false;
  return FR_ACCENT.test(s) || FR_WORDS.test(s);
}

/** The Arabic part of a text: its sentences, with every majority-French sentence dropped. */
export function arabicOnlyText(text: string): string {
  return splitSentences(text || '')
    .filter((s) => !isMajorityFrenchLine(s))
    .join(' ');
}
