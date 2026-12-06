import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog, isRtlText, lessonLangOf } from '../lessonCatalog';

test('catalogue lists many official lessons, each with an answerable, checkable board', () => {
  for (const lang of ['fr', 'ar'] as const) {
    const c = buildCatalog(lang);
    assert.ok(c.length >= 100, `${lang}: ${c.length}`);
    for (const l of c) {
      assert.ok(l.spec.sentences.length >= 2);
      assert.ok(l.spec.sentences[l.spec.target].includes(l.spec.term), l.id);
      assert.equal(new Set(l.spec.sentences.filter((s) => s.includes(l.spec.term))).size, 1, l.id);
    }
  }
});
test('rtl detection follows the text, not the UI', () => {
  assert.equal(isRtlText('الفشل ليس نهاية'), true);
  assert.equal(isRtlText('Les os du corps'), false);
});

test('the sheet language comes from the sheet, not the interface', () => {
  assert.equal(lessonLangOf('Le squelette complet'), 'fr');
  assert.equal(lessonLangOf('Les os du corps humain'), 'fr');
  assert.equal(lessonLangOf('The structure of bones'), 'en');
  assert.equal(lessonLangOf('Bones and muscles'), 'en');
  assert.equal(lessonLangOf('الفشل ليس نهاية'), 'ar');
  const fr = buildCatalog('fr').find((l) => l.id === 'off_scifr_2026_u1_l3');
  assert.ok(fr);
  assert.equal(fr.lang, 'fr');
});
