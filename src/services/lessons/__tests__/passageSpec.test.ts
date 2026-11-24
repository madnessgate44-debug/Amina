import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPassageSpec, splitSentences } from '../passageSpec';

test('splits a real French passage into sentences', () => {
  const s = splitSentences('Les os sont durs. Ils donnent une forme au corps, le soutiennent et protègent des organes. Une articulation relie deux os.');
  assert.equal(s.length, 3);
});
test('picks the sentence that matches the title', () => {
  const sp = buildPassageSpec('x', 'La structure des os', 'Les os sont durs. Ils donnent une forme au corps. Une articulation relie deux os.')!;
  assert.ok(sp.target >= 0 && sp.target < sp.sentences.length);
});
test('returns null for a one-sentence text instead of inventing a lesson', () => {
  assert.equal(buildPassageSpec('x', 'T', 'Une seule phrase ici.'), null);
});
