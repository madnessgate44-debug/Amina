/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Deterministic book-passage -> lesson spec. No model, no network. Takes the real
 * source text of a curriculum concept, splits it into sentences for the board, and
 * picks the sentence that best matches the concept title as the thing Noor asks about.
 * Limits: text only (no diagram is invented), one tap question, sentence-level only.
 */
export interface PassageSpec {
  id: string;
  title: string;
  sentences: string[];
  /** Index of the sentence that contains `term` (and no other sentence does). */
  target: number;
  /** A word that appears in exactly one sentence. The child is asked to find it. */
  term: string;
  /** Opening words of the target sentence, used as the hint. Never empty. */
  hint: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[’']/g, ' ');
const tok = (s: string) => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const rawWords = (s: string) => s.split(/[\s,;:.!?؟،()«»"]+/).filter(Boolean);

export function splitSentences(text: string): string[] {
  // A sentence may also start with a digit: Arabic book text runs "…وألف. 0,1 يعني جزء…", and
  // without this the whole paragraph stayed one line while the French lines split around it.
  return (text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?؟])\s+(?=[0-9A-ZÀ-ÖØ-ÞÉÈÊ«"\u0600-\u06FF])/).map((s) => s.trim()).filter((s) => s.length > 8);
}

/**
 * Returns a spec only when the question is answerable and checkable: the chosen term
 * (6+ letters, from the title or key points when possible) appears in exactly one
 * sentence. Otherwise null (unsupported), never an arbitrary sentence.
 */
export function buildPassageSpec(id: string, title: string, text: string, keyPoints: string[] = [], maxSentences = 5): PassageSpec | null {
  const sentences = splitSentences(text).slice(0, maxSentences);
  if (sentences.length < 2) return null;
  const ns = sentences.map(norm);
  const count = (w: string) => Math.max(ns.filter((x) => tok(x).includes(norm(w))).length, ns.filter((x) => x.includes(norm(w))).length);
  // The answer word is taken from the body only. A word the title already carries is not a
  // question: a child reads the title, taps it, and is right without reading anything. A word
  // carrying its و is not a word she can pick out either. Both are excluded, not hand-picked.
  const titleFlat = norm(title);
  const preferred = new Set(rawWords(keyPoints.join(' ')).map(norm));
  // Arabic words are shorter than French ones: «متساوٍ» is five letters and a perfectly good
  // word to find. Six letters for a Latin word, five for an Arabic one.
  const minLen = (w: string) => (/[\u0600-\u06FF]/.test(w) ? 5 : 6);
  const cands = [...new Set(sentences.flatMap(rawWords))]
    .filter((w) => norm(w).length >= minLen(w) && count(w) === 1)
    .filter((w) => !titleFlat.includes(norm(w)))
    .filter((w) => !/^و./.test(w.trim()));
  if (!cands.length) return null;
  cands.sort((a, b) => Number(preferred.has(norm(b))) - Number(preferred.has(norm(a))) || norm(b).length - norm(a).length);
  const term = cands[0];
  const target = sentences.findIndex((_, k) => tok(ns[k]).includes(norm(term)));
  if (target < 0) return null;
  const hint = sentences[target].split(' ').slice(0, 3).join(' ');
  if (!hint) return null;
  return { id, title, sentences, target, term, hint };
}
