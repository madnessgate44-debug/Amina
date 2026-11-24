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
  /** Index of the sentence that best answers the title question. */
  target: number;
  /** Words from the title found in the target sentence (drawn on the board). */
  terms: string[];
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
const words = (s: string) => norm(s).split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 3);

export function splitSentences(text: string): string[] {
  return (text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?؟])\s+(?=[A-ZÀ-ÖØ-ÞÉÈÊ«"\u0600-\u06FF])/).map((s) => s.trim()).filter((s) => s.length > 8);
}

export function buildPassageSpec(id: string, title: string, text: string, maxSentences = 5): PassageSpec | null {
  const all = splitSentences(text);
  if (all.length < 2) return null;
  const sentences = all.slice(0, maxSentences);
  const tw = new Set(words(title));
  let best = -1; let bestScore = 0; let terms: string[] = [];
  sentences.forEach((s, i) => {
    const hit = words(s).filter((w) => tw.has(w));
    const score = new Set(hit).size;
    if (score > bestScore) { best = i; bestScore = score; terms = [...new Set(hit)]; }
  });
  if (best < 0) best = sentences.length - 1;
  return { id, title, sentences, target: best, terms };
}
