/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The child's name in the language the page is reading in.
 *
 * The profile stores one name, in the script the family typed it in. Arabic copy
 * wants that name as written. French and English copy is set in Latin script, so
 * an Arabic-script name is transliterated there instead of dropping Arabic
 * letters into a French sentence. No name is ever stored here: the profile
 * remains the only source, and this only changes the letters it is written in.
 */
import { Language } from '../types';

/** Arabic letter to Latin letters, enough to read a first name aloud. */
const LETTER: Record<string, string> = {
  'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j',
  'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ch',
  'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': '', 'غ': 'gh', 'ف': 'f', 'ق': 'q',
  'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'ou', 'ي': 'i', 'ى': 'a',
  'ة': 'a', 'ء': '', 'ئ': 'i', 'ؤ': 'ou', 'ً': 'an', 'ٌ': 'oun', 'ٍ': 'in',
  'َ': 'a', 'ُ': 'ou', 'ِ': 'i', 'ّ': '', 'ْ': '',
};

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

/** The same name, written for the language being read. */
export const displayName = (name: string, language: Language): string => {
  const stored = (name || '').trim();
  if (!stored || language === 'ar') return stored;
  if (!ARABIC_SCRIPT.test(stored)) return stored;
  const latin = stored
    .split('')
    .map((c) => (LETTER[c] !== undefined ? LETTER[c] : /[A-Za-z' -]/.test(c) ? c : ''))
    .join('')
    .trim();
  if (!latin) return stored;
  return latin.charAt(0).toUpperCase() + latin.slice(1);
};
