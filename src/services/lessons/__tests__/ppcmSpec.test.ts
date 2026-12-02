import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPpcmSpec, buildPpcmQuestions, ppcmOptions, ppcmHint, lcm } from '../ppcmSpec';
import { curriculumService } from '../../curriculum/curriculumService';

const T = 'Le plus petit commun multiple de deux nombres est le plus petit nombre qui est à la fois multiple des deux. Pour 4 et 6, les multiples de 4 sont 4, 8, 12, 16… et ceux de 6 sont 6, 12, 18… : le P.P.C.M. est 12. Avec les facteurs premiers, on prend tous les facteurs avec le plus grand exposant.';
test('parses pair, lists and PPCM from the book text', () => {
  const s = buildPpcmSpec('x', 't', T)!;
  assert.equal(s.a, 4); assert.equal(s.b, 6); assert.equal(s.lcm, 12); assert.deepEqual(s.listB, [6, 12, 18]);
});
test('a wrong stated PPCM or wrong list is rejected', () => {
  assert.equal(buildPpcmSpec('x', 't', T.replace('est 12', 'est 24')), null);
  assert.equal(buildPpcmSpec('x', 't', T.replace('6, 12, 18', '6, 12, 17')), null);
  assert.equal(buildPpcmSpec('x', 't', 'Rien ici. Autre phrase ici.'), null);
});
test('questions: lcm is the smallest common multiple and is in the options once', () => {
  for (const q of buildPpcmQuestions(4, 6)) {
    assert.equal(q.lcm, lcm(q.a, q.b)); assert.equal(q.options.length, 3); assert.equal(q.options.filter((o) => o === q.lcm).length, 1);
    for (let x = 1; x < q.lcm; x++) assert.ok(x % q.a || x % q.b);
    assert.ok(q.lcm % q.a === 0 && q.lcm % q.b === 0);
    for (const o of q.options.filter((o) => o !== q.lcm)) { const h = ppcmHint(q, o); assert.ok(h.kind !== 'notSmallest' || (o % q.a === 0 && o % q.b === 0 && o > q.lcm)); }
  }
  assert.equal(ppcmOptions(2, 4).length, 3);
});
test('only the PPCM lesson of the 2026 book is supported', () => {
  const ok = (curriculumService.getAllLessons() as any[]).filter((l) => l.concepts?.some((c: any) => buildPpcmSpec(l.id, '', c.sourceTextFr || c.sourceText || '')));
  assert.deepEqual(ok.map((l) => l.id), ['off_mathfr_2026_u2_l7']);
});
