/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// Keyword classifier (NOT understanding). Praise only on an exact, un-negated word; near-misses and negations get a re-ask.
export const classify = (raw: string): 'flex' | 'ext' | 'unsure' | 'other' => {
  const t = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/ة/g, 'ه');
  const neg = /\b(pas|non|jamais|ni)\b|\bne\b|(^|\s)(لا|مش|ليس|ليست|مو)(\s|$)/.test(t);
  const flex = /\b(flechisseur|biceps)\b|المثنيه/.test(t);
  const ext = /\b(extenseur|triceps)\b|الباسطه/.test(t);
  if (neg && (flex || ext)) return 'unsure';
  if (flex && ext) return 'unsure';
  if (flex) return 'flex';
  if (ext) return 'ext';
  if (/flechi|flexi|extens|مثني|باسط|عضل/.test(t)) return 'unsure';
  return 'other';
};

