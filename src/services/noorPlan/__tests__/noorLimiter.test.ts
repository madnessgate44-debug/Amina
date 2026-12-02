import assert from 'node:assert/strict';
import { allow, __resetLimiter } from '../noorPlanRoute';
__resetLimiter();
const t0 = Date.UTC(2026, 10, 25, 10, 0, 0);
for (let i = 0; i < 12; i++) assert.equal(allow('1.1.1.1', t0 + i), true);
assert.equal(allow('1.1.1.1', t0 + 20), false);          // 13th in a minute is refused
assert.equal(allow('2.2.2.2', t0 + 20), true);           // other IP unaffected
assert.equal(allow('1.1.1.1', t0 + 61_000), true);       // window slides
__resetLimiter();
let ok = 0;
for (let i = 0; i < 400; i++) if (allow('ip' + i, t0 + i)) ok++;
assert.equal(ok, 300);                                   // global per-day guard (per instance only)
assert.equal(allow('fresh', t0 + 86_400_000), true);     // next UTC day resets
console.log('noorLimiter ok');
