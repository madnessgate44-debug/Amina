import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateStudentAnswer } from '../homework/homeworkGenerator';

const q = (type: any, correctAnswer: any, extra: any = {}) => ({
  id: 'q', homeworkItemId: 'h', type, prompt: 'p', correctAnswer, hint: '', workedStep: '', explanation: '', ...extra,
});

test('short and fill answers need an exact normalised match, not a substring', () => {
  const fill = q('fill_in_the_blank', 'sun', { blanks: { beforeText: 'The', blankAnswer: 'sun', afterText: 'is bright.' } });
  assert.equal(evaluateStudentAnswer(fill as any, 'sun').isCorrect, true);
  assert.equal(evaluateStudentAnswer(fill as any, '  Sun ').isCorrect, true);
  for (const bad of ['s', 'su', 'msunon', 'sunset', 'moon']) {
    assert.equal(evaluateStudentAnswer(fill as any, bad).isCorrect, false, bad);
  }
  const num = q('short_answer', '25');
  assert.equal(evaluateStudentAnswer(num as any, '5').isCorrect, false);
  assert.equal(evaluateStudentAnswer(num as any, '25').isCorrect, true);
});

test('matching and ordering need every item right', () => {
  const m = q('matching', 'x', { matchingPairs: [{ id: 'a', left: 'one', right: '1' }, { id: 'b', left: 'two', right: '2' }] });
  assert.equal(evaluateStudentAnswer(m as any, ['1', '2']).isCorrect, true);
  assert.equal(evaluateStudentAnswer(m as any, ['2', '1']).isCorrect, false);
  assert.equal(evaluateStudentAnswer(m as any, ['1', '']).isCorrect, false);
  const o = q('ordering', ['a', 'b', 'c']);
  assert.equal(evaluateStudentAnswer(o as any, ['a', 'b', 'c']).isCorrect, true);
  assert.equal(evaluateStudentAnswer(o as any, ['c', 'b', 'a']).isCorrect, false);
});
