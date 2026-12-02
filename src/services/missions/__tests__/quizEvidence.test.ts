import test from 'node:test';
import assert from 'node:assert/strict';
import { quizAnswerEvidence as ev, quizScoreCredit } from '../quizEvidence';
import { computeEvidenceWeights } from '../../mastery/masteryEngine';

const w = (e: NonNullable<ReturnType<typeof ev>>) => computeEvidenceWeights({ correctness: e.correctness, difficulty: e.difficulty, independence: e.independence, modality: e.modality }).combinedWeight;

test('genuine first-attempt correct: full, unassisted', () => {
  const e = ev({ isCorrect: true, attempt: 0, hintShownBeforeAnswer: false, hardTier: false })!;
  assert.equal(e.correctness, 'full'); assert.equal(e.independence, 'unassisted');
});
test('first-attempt correct after opening the hint: full but hinted', () => {
  const e = ev({ isCorrect: true, attempt: 0, hintShownBeforeAnswer: true, hardTier: false })!;
  assert.equal(e.independence, 'hinted');
});
test('wrong first answer is "wrong", never "partial"', () => {
  const e = ev({ isCorrect: false, attempt: 0, hintShownBeforeAnswer: false, hardTier: false })!;
  assert.equal(e.correctness, 'wrong');
});
test('retry after the answer was shown is revealed, and weighs less than a genuine correct', () => {
  const first = ev({ isCorrect: true, attempt: 0, hintShownBeforeAnswer: false, hardTier: false })!;
  const retry = ev({ isCorrect: true, attempt: 1, hintShownBeforeAnswer: true, hardTier: true })!;
  assert.equal(retry.independence, 'revealed');
  assert.ok(w(retry) < w(first) / 2);
});
test('a wrong retry is recorded as wrong/revealed', () => {
  const e = ev({ isCorrect: false, attempt: 1, hintShownBeforeAnswer: false, hardTier: false })!;
  assert.equal(e.correctness, 'wrong'); assert.equal(e.independence, 'revealed');
});
test('third and later attempts (repeated clicks/retries) add no evidence', () => {
  for (const a of [2, 3, 9]) assert.equal(ev({ isCorrect: true, attempt: a, hintShownBeforeAnswer: false, hardTier: true }), null);
});
test('score credit: only a first-attempt correct answer counts', () => {
  assert.equal(quizScoreCredit(true, 0), 1);
  assert.equal(quizScoreCredit(true, 1), 0);
  assert.equal(quizScoreCredit(false, 0), 0);
});
