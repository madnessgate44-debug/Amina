import assert from 'node:assert/strict';
import {
  BANNER_HEIGHT_PX,
  BANNER_WRAPPER_CLASS,
  designReviewLayoutCss,
} from '../designReviewLayout';

assert.equal(BANNER_HEIGHT_PX, 36);
assert.equal(BANNER_WRAPPER_CLASS, 'design-review-app');

const css = designReviewLayoutCss();

assert.ok(css.includes('#root'), 'expected CSS to include #root');
assert.ok(css.includes('flex-direction: column'), 'expected CSS to include flex-direction: column');
assert.ok(css.includes('translateZ(0)'), 'expected CSS to include translateZ(0)');
assert.ok(css.includes('.design-review-app .h-screen'), 'expected CSS to include .design-review-app .h-screen');
assert.ok(css.includes('.design-review-app .min-h-screen'), 'expected CSS to include .design-review-app .min-h-screen');
assert.ok(css.includes('calc(100vh - 36px)'), 'expected CSS to include calc(100vh - 36px)');
assert.ok(!css.includes('position: fixed'), 'expected CSS not to use position: fixed');

console.log('designReviewLayout tests passed');

