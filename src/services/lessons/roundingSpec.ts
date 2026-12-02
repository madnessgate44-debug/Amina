/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Rounding to the tenth on a number line. Every question is computed, never authored from
 * memory: x = a.bc with c in {1..4,6..9}, the two ends are a.b and a.(b+1), the nearer end
 * is found by arithmetic on integers (hundredths). No ties are generated.
 */
export interface RoundQ { value: number; lo: number; hi: number; answer: 'lo' | 'hi'; hundredths: number }

export function buildRoundingQuestions(seed = 7, n = 3): RoundQ[] {
  let s = seed >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const out: RoundQ[] = [];
  while (out.length < n) {
    const whole = 1 + Math.floor(rnd() * 8);
    const tenth = Math.floor(rnd() * 9);
    const c = [1, 2, 3, 4, 6, 7, 8, 9][Math.floor(rnd() * 8)];
    const h = whole * 100 + tenth * 10 + c; // hundredths as an integer
    const loH = whole * 100 + tenth * 10; const hiH = loH + 10;
    const answer = h - loH < hiH - h ? 'lo' : 'hi';
    if (out.some((q) => Math.round(q.value * 100) === h)) continue;
    out.push({ value: h / 100, lo: loH / 100, hi: hiH / 100, answer, hundredths: h });
  }
  return out;
}
export const fmt = (x: number, fr: boolean) => (fr ? x.toFixed(2).replace('.', ',') : x.toFixed(2));
export const fmt1 = (x: number, fr: boolean) => (fr ? x.toFixed(1).replace('.', ',') : x.toFixed(1));
