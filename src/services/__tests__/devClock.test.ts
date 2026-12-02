import { test } from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser stubs so devMode can run under node.
const store: Record<string, string> = {};
(globalThis as any).window = { location: { search: '' } };
(globalThis as any).window.localStorage = {
  getItem: (k: string) => (k in store ? store[k] : null),
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
};

import { isDevMode, effectiveSimOffset } from '../../utils/devMode';
import { computeConceptReviewSchedule } from '../review/spacedReviewScheduler';

test('dev=1 enables the simulated clock, dev=0 clears it and a stale offset is ignored', () => {
  assert.equal(effectiveSimOffset(14), 0, 'normal mode ignores a persisted offset');
  (globalThis as any).window.location.search = '?dev=1';
  assert.equal(isDevMode(), true);
  assert.equal(effectiveSimOffset(14), 14, 'dev mode honours the offset');
  (globalThis as any).window.location.search = '';
  assert.equal(effectiveSimOffset(14), 14, 'dev flag persists across reloads');
  (globalThis as any).window.location.search = '?dev=0';
  assert.equal(isDevMode(), false);
  (globalThis as any).window.location.search = '';
  assert.equal(effectiveSimOffset(14), 0, 'after dev=0 and reload, a leftover +14 offset has no effect');
});

test('devClock source: review scheduler and load path use the gated offset only', async () => {
  const { readFileSync } = await import('node:fs');
  const ctx = readFileSync('src/context/AppContext.tsx', 'utf8');
  assert.ok(!/const off = settings\.simulatedDaysOffset/.test(ctx), 'scheduler must not read the raw offset');
  assert.ok(ctx.includes('effectiveSimOffset(settings.simulatedDaysOffset)'));
  assert.ok(ctx.includes('effectiveSimOffset(effectiveSettings.simulatedDaysOffset)'));
  assert.ok(typeof computeConceptReviewSchedule === 'function');
});
