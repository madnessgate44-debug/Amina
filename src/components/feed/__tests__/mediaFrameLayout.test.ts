import assert from 'node:assert/strict';
import { reelMediaFrameClasses } from '../mediaFrameLayout';

const FORBIDDEN_SCROLL_CLASSES = new Set([
  'overflow-y-auto',
  'overflow-auto',
  'overflow-y-scroll',
]);

for (const hasMedia of [true, false]) {
  const classes = reelMediaFrameClasses(hasMedia);
  const tokens = classes.trim().split(/\s+/).filter(Boolean);

  for (const baseToken of [
    'rounded-3xl',
    'overflow-hidden',
    'shadow-2xl',
    'empty:hidden',
    '[&_figcaption]:hidden',
  ]) {
    assert.ok(tokens.includes(baseToken), `Expected token "${baseToken}" when hasMedia=${hasMedia}`);
  }

  if (hasMedia) {
    for (const mediaToken of ['bg-white', 'text-slate-900']) {
      assert.ok(tokens.includes(mediaToken), `Expected token "${mediaToken}" when hasMedia=true`);
    }
    for (const fallbackToken of ['bg-[#0b2a36]', 'text-white', 'border', 'border-white/20']) {
      assert.ok(!tokens.includes(fallbackToken), `Did not expect "${fallbackToken}" when hasMedia=true`);
    }
  } else {
    for (const fallbackToken of ['bg-[#0b2a36]', 'text-white', 'border', 'border-white/20']) {
      assert.ok(tokens.includes(fallbackToken), `Expected token "${fallbackToken}" when hasMedia=false`);
    }
    for (const mediaToken of ['bg-white', 'text-slate-900']) {
      assert.ok(!tokens.includes(mediaToken), `Did not expect "${mediaToken}" when hasMedia=false`);
    }
  }

  for (const token of tokens) {
    assert.ok(!token.startsWith('max-h-'), `Forbidden max-height class "${token}" when hasMedia=${hasMedia}`);
    assert.ok(
      !FORBIDDEN_SCROLL_CLASSES.has(token),
      `Forbidden inner scroll class "${token}" when hasMedia=${hasMedia}`,
    );
  }

  assert.equal(new Set(tokens).size, tokens.length, `Duplicate class tokens found when hasMedia=${hasMedia}`);
}

console.log('All mediaFrameLayout tests passed.');
