import assert from 'node:assert/strict';
import {
  DESIGN_REVIEW_WARNING,
  isDesignReviewBuild,
  warningFor,
  type WarnLang,
} from '../designReviewWarning';

const langs: WarnLang[] = ['fr', 'ar', 'en'];

for (const lang of langs) {
  const text = DESIGN_REVIEW_WARNING[lang];
  assert.ok(text.length > 0, `${lang} warning should be non-empty`);
  assert.ok(text.length <= 150, `${lang} warning exceeds 150 chars (${text.length})`);
  assert.ok(!text.includes('AI off'), `${lang} warning must not contain 'AI off'`);
  assert.ok(!text.includes('voice off'), `${lang} warning must not contain 'voice off'`);
  assert.ok(!text.includes('désactiv'), `${lang} warning must not contain 'désactiv'`);
}

assert.ok(DESIGN_REVIEW_WARNING.fr.startsWith('Maquette de design.'));
assert.ok(DESIGN_REVIEW_WARNING.ar.startsWith('نموذج تصميم أولي.'));
assert.ok(DESIGN_REVIEW_WARNING.en.startsWith('Design prototype.'));

assert.equal(isDesignReviewBuild('1'), true);
assert.equal(isDesignReviewBuild('0'), false);
assert.equal(isDesignReviewBuild(undefined), false);
assert.equal(isDesignReviewBuild('true'), false);

assert.equal(warningFor('xx'), DESIGN_REVIEW_WARNING.fr);

console.log('All designReviewWarning checks passed.');

