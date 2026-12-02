/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * POST /api/noor-scene. Server side only (CF_AI_TOKEN never reaches the client). Adult test route.
 */
import type { Request, Response } from 'express';
import { sceneMessages, parseScene, checkRelations } from './noorScene.js';
// Both options have terms listed in Cloudflare's model metadata: Gemma 4 (Apache-2.0) and Llama 3.3 (Llama 3.3 Community Licence).
const SCENE_MODEL = process.env.NOOR_SCENE_MODEL === 'gemma' ? '@cf/google/gemma-4-26b-a4b-it' : '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const hits = new Map<string, number[]>();
export async function noorSceneHandler(req: Request, res: Response) {
  const acc = process.env.CF_ACCOUNT_ID; const tok = process.env.CF_AI_TOKEN;
  if (!acc || !tok) return res.status(503).json({ error: 'noor-ai-not-configured' });
  const b = req.body || {};
  const lang = b.language === 'ar' ? 'ar' : 'fr';
  const clean = (a: any, n: number, c: number) => (Array.isArray(a) ? a : []).filter((s: any) => typeof s === 'string' && s.trim()).slice(0, n).map((s: string) => s.replace(/\s+/g, ' ').trim().slice(0, c));
  const sentences = clean(b.sentences, 8, 400), lines = clean(b.lines, 6, 300);
  if (!sentences.length || !lines.length) return res.status(400).json({ error: 'bad-input' });
  const title = String(b.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 8) return res.status(429).json({ error: 'rate-limited' });
  arr.push(now); hits.set(ip, arr); if (hits.size > 2000) hits.clear();
  const t0 = Date.now(); let neurons = 0; let last = 'bad-json'; let model = SCENE_MODEL;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 30000);
    try {
      const cf = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/${SCENE_MODEL}`, {
        method: 'POST', signal: ctl.signal, headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: sceneMessages({ lang, title, sentences, lines }), max_tokens: 1400, temperature: 0.2 }),
      });
      if (!cf.ok) return res.status(503).json({ error: 'noor-ai-unavailable', status: cf.status });
      const j: any = await cf.json();
      neurons += Number(j?.result?.usage?.neurons) || 0; model = String(j?.result?.model || model);
      const content = j?.result?.choices?.[0]?.message?.content ?? j?.result?.response;
      const p = parseScene(typeof content === 'string' ? content : JSON.stringify(content ?? ''), lines.length);
      if (p.ok) { const rel = checkRelations(p.scene); if (rel.length) { last = 'relation:' + rel.slice(0, 3).join(','); continue; } }
      if (p.ok) return res.json({ scene: p.scene, dropped: p.dropped, meta: { model, neurons, attempts: attempt + 1, ms: Date.now() - t0 }, checks: 'structure only (kinds, ids, bounds, caps); the drawing may be wrong' });
      last = p.error;
    } catch (e: any) { if (e?.name === 'AbortError') return res.status(503).json({ error: 'noor-ai-timeout' }); last = 'fetch-failed'; } finally { clearTimeout(to); }
  }
  return res.status(502).json({ error: 'bad-model-output', reason: last, meta: { model, neurons, ms: Date.now() - t0 } });
}
