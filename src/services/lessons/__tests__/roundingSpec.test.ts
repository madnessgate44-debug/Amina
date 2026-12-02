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

test('exhaustive: every valid hundredth 1.01..8.99 (no ties) is consistent', () => {
  for (let whole = 1; whole <= 8; whole++) for (let t = 0; t <= 9; t++) for (let c = 1; c <= 9; c++) {
    if (c === 5) continue;
    const h = whole * 100 + t * 10 + c; const loH = whole * 100 + t * 10; const hiH = loH + 10;
    const answer = h - loH < hiH - h ? 'lo' : 'hi';
    const rounded = Math.round(h / 10) / 10;
    assert.equal(rounded, (answer === 'lo' ? loH : hiH) / 100, `h=${h}`);
    assert.ok(h > loH && h < hiH);
  }
});
test('distances shown sum to one tenth (10 hundredths) for every generated question', () => {
  for (let seed = 1; seed <= 200; seed++) for (const q of buildRoundingQuestions(seed, 5)) {
    const dLo = q.hundredths - Math.round(q.lo * 100); const dHi = Math.round(q.hi * 100) - q.hundredths;
    assert.equal(dLo + dHi, 10);
    assert.equal(Math.round((q.hi - q.lo) * 100), 10);
    assert.ok(q.value > q.lo && q.value < q.hi);
    assert.equal(q.answer === 'lo', dLo < dHi);
  }
});
