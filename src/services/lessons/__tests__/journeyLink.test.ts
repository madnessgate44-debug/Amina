import test from 'node:test';
import assert from 'node:assert/strict';
import { findCatalogLesson } from '../lessonCatalog';

test('mission lessonId -> explained template only for the two supported lessons', () => {
  assert.ok(findCatalogLesson('off_mathfr_2026_u2_l7', 'fr')?.ppcm);
  assert.ok(findCatalogLesson('off_mathfr_2026_u2_l6', 'ar')?.multiples);
  const sci = findCatalogLesson('off_scifr_2026_u1_l2', 'fr');
  assert.ok(sci && !sci.ppcm && !sci.multiples); // fallback board only
  assert.equal(findCatalogLesson('off_math_u2_l7', 'fr'), undefined); // no board at all
  assert.equal(findCatalogLesson('does_not_exist', 'fr'), undefined);
});
