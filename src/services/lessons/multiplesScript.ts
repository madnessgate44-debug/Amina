/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Spoken script of the multiples lesson (French). One source for the on-screen caption AND the
 * pre-rendered audio (scripts/build-noor-voice.py), so what Noor says is what is written.
 * Every number comes from the parsed book spec; nothing is generated at runtime.
 */
import { MultiplesSpec } from './multiplesSpec';

export type ScriptLines = Record<string, string>;

export function multiplesScriptFr(spec: MultiplesSpec): ScriptLines {
  const { n, listed, questions } = spec;
  const demo = listed[2];
  const L: ScriptLines = {};
  L.hello = 'Bonjour ! Aujourd’hui, on regarde ensemble une leçon de ton livre.';
  L.intro = `Regarde : je saute de ${n} en ${n} sur la droite graduée.`;
  listed.forEach((m, i) => { L[`hop${i}`] = String(m); });
  L.groups = `${demo}, c’est ${demo / n} groupes de ${n}, et il reste 0. Donc ${demo} est un multiple de ${n}.`;
  questions.forEach((q, i) => {
    L[`q${i}_ask`] = `${q.value} est-il un multiple de ${n} ? Regarde les groupes de ${n}.`;
    L[`q${i}_right`] = q.isMultiple
      ? `Oui ! ${q.value}, c’est ${q.quotient} groupes de ${n}, et il reste 0.`
      : `Oui ! ${q.value}, c’est ${q.quotient} groupes de ${n}, et il reste ${q.remainder}. Ce n’est pas 0.`;
    L[`q${i}_wrong`] = q.isMultiple
      ? `Pas tout à fait. Partage ${q.value} en groupes de ${n} : ${q.quotient} groupes, et il ne reste rien.`
      : `Pas tout à fait. Partage ${q.value} en groupes de ${n} : il reste ${q.remainder}, ce n’est pas 0.`;
  });
  L.done = 'Bravo ! Tu as fini les trois.';
  return L;
}

const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const T = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
/** French words for 0..99 (the lesson never goes higher: MAX_DOTS = 60). */
export function numberToFr(n: number): string {
  if (n < 20) return U[n];
  if (n >= 100) return String(n);
  const t = Math.floor(n / 10), u = n % 10;
  if (t <= 6) return u === 0 ? T[t] : u === 1 ? `${T[t]} et un` : `${T[t]}-${U[u]}`;
  if (t === 7) return u === 1 ? 'soixante et onze' : `soixante-${U[10 + u]}`;
  if (t === 8) return u === 0 ? 'quatre-vingts' : `quatre-vingt-${U[u]}`;
  return `quatre-vingt-${U[10 + u]}`;
}
/** Text sent to the offline voice: same sentence, numbers written out so they are read cleanly. */
export const toSpokenFr = (s: string) => s.replace(/\d+/g, (m) => numberToFr(parseInt(m, 10)));
