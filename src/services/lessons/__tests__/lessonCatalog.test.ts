import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog, isRtlText, lessonLangOf } from '../lessonCatalog';
import { isMajorityFrenchLine } from '../lessonLanguage';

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

// 22.4 — the lesson-content language guard. An Arabic child's board is built from Arabic words
// only; the French sheet is never a candidate for her, and a French key point never joins her
// board. Before this, maths lesson 1 showed one Arabic line followed by three French ones and
// asked her to find «additionnant» — a question with no right answer for the child in front of it.
test('22.4 an Arabic child never gets a majority-French body line', () => {
  const ar = buildCatalog('ar');
  assert.ok(ar.length >= 150, `arabic catalogue shrank to ${ar.length}`);
  for (const l of ar) {
    for (const s of l.spec.sentences) {
      assert.equal(isMajorityFrenchLine(s), false, `${l.id}: ${s}`);
    }
  }
});

// 22.5 — the two lessons a school would open first: maths lesson 1 and science lesson 1 both
// reach an Arabic child as an Arabic board with an answerable question.
test('22.5 the maths and science first lessons are Arabic boards', () => {
  for (const id of ['off_math_u1_l1', 'off_scifr_2026_u1_l1']) {
    const l = buildCatalog('ar').find((x) => x.id === id);
    assert.ok(l, `${id} missing from the Arabic catalogue`);
    assert.equal(l.lang, 'ar', id);
    assert.ok(l.spec.sentences.length >= 2, `${id}: ${l.spec.sentences.length} lines`);
    assert.ok(l.spec.sentences[l.spec.target].includes(l.spec.term), id);
    assert.equal(l.spec.sentences.filter((s) => s.includes(l.spec.term)).length, 1, id);
  }
});

// 22.6 — the question must be answerable from the body only. A word the title already carries is
// not a question: the child taps the title and is right without reading. A word carrying its و is
// not a word she can pick out either. Asserted over every generated question, not fixed by hand.
test('22.6 no question asks for a word the title already gives away', () => {
  for (const lang of ['ar', 'fr'] as const) {
    for (const l of buildCatalog(lang)) {
      const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[’']/g, ' ');
      assert.equal(norm(l.spec.title).includes(norm(l.spec.term)), false, `${lang}/${l.id}: term «${l.spec.term}» is in the title «${l.spec.title}»`);
      assert.equal(/^و./.test(l.spec.term.trim()), false, `${lang}/${l.id}: term «${l.spec.term}» carries its و`);
      assert.ok(l.spec.sentences[l.spec.target].includes(l.spec.term), l.id);
    }
  }
});
