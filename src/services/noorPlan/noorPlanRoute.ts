/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * POST /api/noor-plan. Server-side only: the Cloudflare token (CF_AI_TOKEN) and account id
 * (CF_ACCOUNT_ID) never reach the client. Free plan only: when the daily Neuron allowance is
 * used Cloudflare refuses the call and this route returns 503. It sends the book text, the
 * (optional) question and short history. It sends no name, id, audio or account data, and it
 * logs none of the text. Best-effort limits are per server instance.
 */
import type { Request, Response } from 'express';
import { sanitizeRequest, buildMessages, parsePlan, checkPlan, JUDGE_MODEL, judgeMessages, parseJudge, Judge } from './noorPlan.js';

export const NOOR_PLAN_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const PER_IP_PER_MIN = 12;
const GLOBAL_PER_DAY = 300; // below the measured ~350 short turns, as a fail-closed guard (a sample, not a guarantee)
const hits = new Map<string, number[]>();
let day = ''; let dayCount = 0;

export function __resetLimiter() { hits.clear(); day = ''; dayCount = 0; }
export function allow(ip: string, now: number = Date.now()): boolean {
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) { day = d; dayCount = 0; }
  if (dayCount >= GLOBAL_PER_DAY) return false;
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= PER_IP_PER_MIN) { hits.set(ip, arr); return false; }
  arr.push(now); hits.set(ip, arr); dayCount++;
  if (hits.size > 2000) hits.clear();
  return true;
}

export async function noorPlanHandler(req: Request, res: Response) {
  const acc = process.env.CF_ACCOUNT_ID; const tok = process.env.CF_AI_TOKEN;
  if (!acc || !tok) return res.status(503).json({ error: 'noor-ai-not-configured' });
  const r = sanitizeRequest(req.body);
  if (!r) return res.status(400).json({ error: 'bad-input' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
  if (!allow(ip)) return res.status(429).json({ error: 'rate-limited' });
  const t0 = Date.now();
  let parsed: ReturnType<typeof parsePlan> = { ok: false, error: 'bad-json' }; let meta: any = null; let neurons = 0;
  try {
    // One retry only when the model's output is not usable JSON (observed in testing); both calls are counted.
    for (let attempt = 0; attempt < 2 && !parsed.ok; attempt++) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      try {
        const cf = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/${NOOR_PLAN_MODEL}`, {
          method: 'POST', signal: ctl.signal,
          headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: buildMessages(r), max_tokens: 700, temperature: 0.2, response_format: { type: 'json_object' } }),
        });
        if (!cf.ok) return res.status(503).json({ error: 'noor-ai-unavailable', status: cf.status });
        const j: any = await cf.json();
        const content = j?.result?.choices?.[0]?.message?.content ?? j?.result?.response;
        parsed = parsePlan(typeof content === 'string' ? content : JSON.stringify(content ?? ''));
        neurons += Number(j?.result?.usage?.neurons) || 0;
        meta = { model: String(j?.result?.model || NOOR_PLAN_MODEL), requestedModel: NOOR_PLAN_MODEL, neurons, attempts: attempt + 1, ms: Date.now() - t0 };
      } finally { clearTimeout(to); }
    }
    if (!parsed.ok) return res.status(502).json({ error: 'bad-model-output', reason: parsed.error, meta });
    // Second opinion from a different model family. A failure leaves the lines "unchecked", never "verified".
    let judge: Judge[] = []; let judgeMeta: any = { model: JUDGE_MODEL, ran: false, neurons: null };
    const JUDGE_ON = process.env.NOOR_JUDGE === '1'; // measured a rubber stamp (29/29 yes, missed a known wrong line): off by default
    if (JUDGE_ON) try {
      const jc = new AbortController(); const jt = setTimeout(() => jc.abort(), 12000);
      try {
        const jr = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/${JUDGE_MODEL}`, {
          method: 'POST', signal: jc.signal, headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: judgeMessages(r, parsed.plan.say.map((l) => l.text)), max_tokens: 200, temperature: 0, chat_template_kwargs: { enable_thinking: false } }),
        });
        if (jr.ok) {
          const jj: any = await jr.json();
          judge = parseJudge(String(jj?.result?.choices?.[0]?.message?.content ?? ''), parsed.plan.say.length);
          judgeMeta = { model: String(jj?.result?.model || JUDGE_MODEL), ran: true, neurons: jj?.result?.usage?.neurons ?? null };
        }
      } finally { clearTimeout(jt); }
    } catch { /* unchecked */ }
    return res.json({ plan: checkPlan(parsed.plan, r.sentences, judge, r.title, !JUDGE_ON), meta: { ...meta, judge: judgeMeta, ms: Date.now() - t0 }, checks: 'quote-in-source + arithmetic (deterministic); second-model opinion (not proof); not a guarantee of truth' });
  } catch (e: any) {
    return res.status(503).json({ error: e?.name === 'AbortError' ? 'noor-ai-timeout' : 'noor-ai-unavailable' });
  }
}
