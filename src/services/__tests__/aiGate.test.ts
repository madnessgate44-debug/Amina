import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wrapFetchWithAiGate, AI_ROUTE_PATHS, TTS_ROUTE_PATHS } from '../../utils/aiGate';

const all = [...AI_ROUTE_PATHS, ...TTS_ROUTE_PATHS];
function forms(p: string): any[] {
  return [p, p + '/', p + '?x=1', p + '#h', p.toUpperCase(), 'http://localhost' + p, 'https://example.com' + p,
    '/x/..' + p, '//' + 'host' + p, p.replace('/api/', '/api//'), p.replace('api', '%61pi'),
    new URL('http://localhost' + p), new Request('http://localhost' + p, { method: 'POST', body: 'x' })];
}
test('every gated route and URL form makes no network call while off', async () => {
  let calls = 0;
  const real = (async () => { calls++; return new Response('{}'); }) as unknown as typeof fetch;
  const gated = wrapFetchWithAiGate(real, () => false, () => false);
  let n = 0;
  for (const p of all) for (const f of forms(p)) { n++; const r = await gated(f, { method: 'POST', body: 'synthetic' }); assert.equal(r.status, 503, String(p)); }
  assert.equal(calls, 0);
  assert.ok(n >= 130);
  await gated('/api/other'); await gated('/api/noor-ttsx-not'); 
  assert.equal(calls, 2);
});
test('flags pass through only their own group', async () => {
  let calls = 0;
  const real = (async () => { calls++; return new Response('{}'); }) as unknown as typeof fetch;
  await wrapFetchWithAiGate(real, () => true, () => false)('/api/study-page');
  assert.equal(calls, 1);
  const r = await wrapFetchWithAiGate(real, () => true, () => false)('/api/noor-tts');
  assert.equal(r.status, 503);
  await wrapFetchWithAiGate(real, () => false, () => true)('/api/noor-tts');
  assert.equal(calls, 2);
});
