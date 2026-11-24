import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wrapFetchWithAiGate } from '../../utils/aiGate';

test('gated Gemini routes make no network call while AI is off', async () => {
  let calls = 0;
  const real = (async () => { calls++; return new Response('{}'); }) as unknown as typeof fetch;
  const gated = wrapFetchWithAiGate(real, () => false);
  for (const path of ['/api/study-page', '/api/stt', '/api/check-homework', '/api/chat', '/api/tutor-explain', '/api/teach-turn', '/api/reconstruct-day']) {
    const r = await gated(path, { method: 'POST', body: 'child-data' });
    assert.equal(r.status, 503, path);
  }
  assert.equal(calls, 0, 'nothing reached the network');
  await gated('/api/something-else');
  assert.equal(calls, 1, 'non-AI routes pass through');
});

test('when explicitly enabled the request passes through', async () => {
  let calls = 0;
  const real = (async () => { calls++; return new Response('{}'); }) as unknown as typeof fetch;
  await wrapFetchWithAiGate(real, () => true)('/api/study-page', { method: 'POST' });
  assert.equal(calls, 1);
});
