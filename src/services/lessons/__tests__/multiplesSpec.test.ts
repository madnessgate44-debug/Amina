import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMultiplesSpec, buildMultiplesQuestions } from '../multiplesSpec';
import { curriculumService } from '../../curriculum/curriculumService';

const T = 'Un multiple d’un nombre s’obtient en multipliant ce nombre par un entier. Les multiples de 4 sont 4, 8, 12, 16, 20… Un nombre est multiple de 4 si l’on peut le partager en groupes de 4 sans reste. Les tables de multiplication donnent directement les multiples.';
test('parses N from the book text and verifies the listed multiples', () => {
  const s = buildMultiplesSpec('x', 't', T)!;
  assert.equal(s.n, 4); assert.deepEqual(s.listed, [4, 8, 12, 16, 20]);
  assert.match(s.sentenceGroups, /groupes de 4/);
});
test('wrong list in the source is rejected, not trusted', () => assert.equal(buildMultiplesSpec('x', 't', T.replace('12', '13')), null));
test('group size must match N', () => assert.equal(buildMultiplesSpec('x', 't', T.replace('groupes de 4', 'groupes de 5')), null));
test('unrelated text unsupported', () => assert.equal(buildMultiplesSpec('x', 't', 'Une phrase. Une autre phrase ici.'), null));
test('questions are arithmetically right, both answers occur, dots capped', () => {
  for (const n of [2, 3, 4, 6, 7, 9, 12]) {
    const qs = buildMultiplesQuestions(n, 7);
    assert.equal(qs.length, 3);
    for (const q of qs) { assert.equal(q.quotient * n + q.remainder, q.value); assert.equal(q.isMultiple, q.value % n === 0); assert.ok(q.value <= 60); }
    assert.ok(qs.some((q) => q.isMultiple) && qs.some((q) => !q.isMultiple));
  }
});
test('which official lessons are supported', () => {
  const ok = (curriculumService.getAllLessons() as any[]).filter((l) => l.concepts?.some((c: any) => buildMultiplesSpec(l.id, '', c.sourceTextFr || c.sourceText || '')));
  assert.deepEqual(ok.map((l) => l.id), ['off_mathfr_2026_u2_l6']);
});
