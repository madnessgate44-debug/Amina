// src/services/__tests__/bottomFade.test.ts
import assert from 'node:assert/strict';
import { BOTTOM_FADE_STYLE } from '../../components/feed/bottomFade';

assert.equal(BOTTOM_FADE_STYLE.maskImage, undefined, 'maskImage should not be set');
assert.equal(
  BOTTOM_FADE_STYLE.WebkitMaskImage,
  undefined,
  'WebkitMaskImage should not be set',
);

console.log('All bottomFade tests passed.');
