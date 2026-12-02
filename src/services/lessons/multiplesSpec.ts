/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * "Multiples" lesson spec. Source-grounded and computed, no model, no network. The number N is
 * PARSED from the official book text ("Les multiples de 4 sont 4, 8, 12..."), the listed
 * multiples are re-checked by arithmetic, and the book sentences used on screen are picked from
 * the same text. Anything that does not parse returns null (unsupported), never a guess.
 * Supports one lesson type only: "list the multiples of N / is X a multiple of N".
 */
import { splitSentences } from './passageSpec';

export interface MultiplesQuestion { value: number; quotient: number; remainder: number; isMultiple: boolean }
export interface MultiplesSpec {
  id: string; title: string; n: number; listed: number[];
  /** Book sentences shown on screen, verbatim from the source text. */
  sentenceDefine: string; sentenceGroups: string;
  questions: MultiplesQuestion[];
}

const MAX_DOTS = 60;
const lcg = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

export function buildMultiplesQuestions(n: number, seed = 1, count = 3): MultiplesQuestion[] {
  const r = lcg(seed + n);
  const qMax = Math.max(3, Math.floor(MAX_DOTS / n) - 1);
  const mk = (value: number): MultiplesQuestion => ({ value, quotient: Math.floor(value / n), remainder: value % n, isMultiple: value % n === 0 });
  const out: MultiplesQuestion[] = [];
  const used = new Set<number>();
  // Alternate: multiple, non-multiple, non-multiple/multiple, so both answers occur.
  for (let i = 0; out.length < count && i < 60; i++) {
    const wantMultiple = out.length % 2 === 0;
    const q = 3 + Math.floor(r() * (qMax - 2));
    const rem = wantMultiple ? 0 : 1 + Math.floor(r() * (n - 1));
    const v = n * q + rem;
    if (v > MAX_DOTS || used.has(v)) continue;
    used.add(v); out.push(mk(v));
  }
  return out;
}

export function buildMultiplesSpec(id: string, title: string, text: string): MultiplesSpec | null {
  const m = /multiples? d[e’']\s*(\d{1,2})\s+sont\s+((?:\d+\s*,\s*)+\d+)/i.exec((text || '').replace(/\s+/g, ' '));
  if (!m) return null;
  const n = parseInt(m[1], 10);
  const listed = m[2].split(',').map((x) => parseInt(x.trim(), 10));
  if (n < 2 || n > 12 || listed.length < 3) return null;
  if (!listed.every((v, i) => v === n * (i + 1))) return null; // verified by arithmetic, not trusted
  const ss = splitSentences(text);
  const sentenceDefine = ss.find((s) => /multipli/i.test(s)) || '';
  const sentenceGroups = ss.find((s) => /groupes? de\s*\d+/i.test(s)) || '';
  const mg = /groupes? de\s*(\d+)/i.exec(sentenceGroups);
  if (!sentenceDefine || !sentenceGroups || !mg || parseInt(mg[1], 10) !== n) return null;
  const questions = buildMultiplesQuestions(n, 7);
  if (questions.length < 3 || !questions.some((q) => q.isMultiple) || !questions.some((q) => !q.isMultiple)) return null;
  return { id, title, n, listed, sentenceDefine, sentenceGroups, questions };
}
