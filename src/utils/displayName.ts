/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The child's name in the language the page is reading in.
 *
 * The profile stores one name, in the script the family typed it in. Arabic
 * copy wants that name as written; French and English copy is set in Latin
 * script, so an Arabic-script name is shown in its Latin form there instead of
 * dropping Arabic letters into a French sentence.
 */
import { Language } from '../types';

/** Latin forms of the names we know. Anything else falls back to the stored name. */
const LATIN_FORM: Record<string, string> = {
  'أمينة': 'Amina',
  'أمينه': 'Amina',
  'امينه': 'Amina',
  'امين': 'Amin',
  'أمين': 'Amin',
  'مريم': 'Mariam',
  'سلمى': 'Salma',
  'يوسف': 'Youssef',
  'عمر': 'Omar',
  'نور': 'Noor',
};

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

export const displayName = (name: string, language: Language): string => {
  const stored = (name || '').trim();
  if (!stored || language === 'ar') return stored;
  if (!ARABIC_SCRIPT.test(stored)) return stored;
  return LATIN_FORM[stored] || stored;
};
