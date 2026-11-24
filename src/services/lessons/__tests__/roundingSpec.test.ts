import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRoundingQuestions } from '../roundingSpec';
test('answers agree with Math.round to the tenth and no ties', () => {
  for (const seed of [1, 7, 42, 99, 12345]) for (const q of buildRoundingQuestions(seed, 5)) {
    const h = Math.round(q.value * 100);
    assert.notEqual(h % 10, 5);
    const rounded = Math.round(q.value * 10) / 10;
    assert.equal(rounded, q.answer === 'lo' ? q.lo : q.hi);
  }
});
test('deterministic and distinct', () => {
  const a = buildRoundingQuestions(7, 3); const b = buildRoundingQuestions(7, 3);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map((q) => q.value)).size, 3);
});
