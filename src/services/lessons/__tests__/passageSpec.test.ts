import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPassageSpec, splitSentences } from '../passageSpec';

const T = 'Les os sont durs. Ils donnent une forme au corps, le soutiennent et protègent des organes importants. Dans certaines articulations, le cartilage forme un coussin entre les os.';
test('splits sentences', () => assert.equal(splitSentences(T).length, 3));
test('term appears in exactly one sentence and hint is non-empty', () => {
  const sp = buildPassageSpec('x', 'Les os', T)!;
  assert.ok(sp);
  const hits = sp.sentences.filter((s) => s.toLowerCase().includes(sp.term.toLowerCase()));
  assert.equal(hits.length, 1);
  assert.equal(sp.sentences[sp.target], hits[0]);
  assert.ok(sp.hint.length > 0);
});
test('unsupported when no answerable term', () => assert.equal(buildPassageSpec('x', 'T', 'Un os. Un os.'), null));
test('one sentence is unsupported', () => assert.equal(buildPassageSpec('x', 'T', 'Une seule phrase ici.'), null));
