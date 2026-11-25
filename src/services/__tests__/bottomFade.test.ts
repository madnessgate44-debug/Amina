// src/services/__tests__/bottomFade.test.ts
import assert from 'node:assert/strict';
import { BOTTOM_FADE_STYLE } from '../../components/feed/bottomFade';

const mask = String(BOTTOM_FADE_STYLE.maskImage ?? '');
const webkitMask = String(BOTTOM_FADE_STYLE.WebkitMaskImage ?? '');

assert.ok(mask.includes('linear-gradient'), 'maskImage should contain linear-gradient');
assert.ok(mask.includes('transparent'), 'maskImage should contain transparent');
assert.ok(
  webkitMask.includes('linear-gradient'),
  'WebkitMaskImage should contain linear-gradient',
);
assert.ok(webkitMask.includes('transparent'), 'WebkitMaskImage should contain transparent');

console.log('All bottomFade tests passed.');
