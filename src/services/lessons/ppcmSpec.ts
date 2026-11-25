/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * PPCM (lowest common multiple) lesson spec. Source-grounded and computed, no model, no network.
 * The demo pair (a, b), the two listed multiple sequences and the stated PPCM are PARSED from the
 * official book text ("Pour 4 et 6, les multiples de 4 sont 4, 8, 12, 16… et ceux de 6 sont 6, 12,
 * 18… : le P.P.C.M. est 12."), then re-checked by arithmetic. Unparsed or wrong source: null.
 * One lesson type only.
 */
import { splitSentences } from './passageSpec';

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

export interface PpcmQuestion { a: number; b: number; lcm: number; options: number[] }
export interface PpcmSpec { id: string; title: string; a: number; b: number; lcm: number; listA: number[]; listB: number[]; sentenceDefine: string; sentenceExample: string; questions: PpcmQuestion[] }

const PAIRS: [number, number][] = [[3, 4], [2, 5], [6, 8], [4, 10], [6, 9], [3, 5], [8, 12]];

export function ppcmOptions(a: number, b: number): number[] {
  const L = lcm(a, b);
  const cand = [L, a * b, Math.max(a, b), L * 2, a + b].filter((x) => x > 0);
  const uniq = [...new Set(cand)];
  const out = [L, ...uniq.filter((x) => x !== L).slice(0, 2)];
  return out.sort((x, y) => x - y);
}
export function buildPpcmQuestions(excludeA: number, excludeB: number, count = 3): PpcmQuestion[] {
  return PAIRS.filter(([a, b]) => !(a === excludeA && b === excludeB) && lcm(a, b) <= 40 && ppcmOptions(a, b).length === 3)
    .slice(0, count).map(([a, b]) => ({ a, b, lcm: lcm(a, b), options: ppcmOptions(a, b) }));
}
export function ppcmHint(q: PpcmQuestion, o: number): { kind: 'notA' | 'notB' | 'notSmallest'; by: number; quotient: number; rem: number } {
  if (o % q.a) return { kind: 'notA', by: q.a, quotient: Math.floor(o / q.a), rem: o % q.a };
  if (o % q.b) return { kind: 'notB', by: q.b, quotient: Math.floor(o / q.b), rem: o % q.b };
  return { kind: 'notSmallest', by: q.lcm, quotient: 0, rem: 0 };
}

export function buildPpcmSpec(id: string, title: string, text: string): PpcmSpec | null {
  const t = (text || '').replace(/\s+/g, ' ');
  const m = /Pour\s+(\d{1,2})\s+et\s+(\d{1,2}),\s*les multiples de\s+\1\s+sont\s+((?:\d+\s*,\s*)+\d+)\s*…?\s*et ceux de\s+\2\s+sont\s+((?:\d+\s*,\s*)+\d+)\s*…?\s*:\s*le\s+P\.?P\.?C\.?M\.?\s+est\s+(\d+)/i.exec(t);
  if (!m) return null;
  const a = +m[1], b = +m[2], stated = +m[5];
  const la = m[3].split(',').map((x) => +x.trim()), lb = m[4].split(',').map((x) => +x.trim());
  if (a < 2 || b < 2 || a === b) return null;
  if (!la.every((v, i) => v === a * (i + 1)) || !lb.every((v, i) => v === b * (i + 1))) return null;
  if (stated !== lcm(a, b)) return null; // never trust the stated value
  const ss = splitSentences(t);
  const sentenceDefine = ss.find((s) => /plus petit commun multiple/i.test(s)) || '';
  const sentenceExample = ss.find((s) => /^Pour\s+\d/.test(s)) || '';
  if (!sentenceDefine || !sentenceExample) return null;
  const questions = buildPpcmQuestions(a, b);
  if (questions.length < 3) return null;
  return { id, title, a, b, lcm: stated, listA: la, listB: lb, sentenceDefine, sentenceExample, questions };
}
