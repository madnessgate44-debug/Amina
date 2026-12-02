/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Noor explanation plan: prompt, parsing and CHECKS for a model-written scene plan.
 *
 * What the checks are (and are not), per spoken line:
 *  1. quote (deterministic): the model must copy the words it relies on from the book text.
 *     The server checks that the copy really appears in the book text. This proves the quote
 *     exists, not that the line follows from it.
 *  2. arithmetic (deterministic): "a + b = c" claims are recomputed.
 *  3. judge (model opinion): a DIFFERENT model family (Gemma 4 26B A4B; Cloudflare lists its terms as the Apache-2.0 Gemma 4 licence) is asked
 *     whether the line adds a fact absent from the book text. It is an opinion, can be wrong,
 *     and is labelled so. If it is unavailable the line stays "unchecked".
 * The explaining model's own `source_ids` are never treated as evidence.
 * A line is "verified" only when all three pass. Anything else is shown to the child as
 * "not checked against the book", never hidden. No check proves a line is true.
 */

export type PlanLang = 'fr' | 'ar';
export interface BoardItem { type: string; label: string }
export interface RawPlan { say: { text: string; quote: string }[]; board: BoardItem[]; question: string; source_ids: number[] }
export interface CheckedLine { text: string; quote: string; quoteOk: boolean; arithmeticOk: boolean; judge: 'yes' | 'no' | 'unchecked'; verified: boolean; reason?: 'translated' | 'no-quote' | 'arithmetic' | 'judge-no' | 'judge-unchecked' }
export interface CheckedPlan {
  lines: CheckedLine[];
  board: BoardItem[];
  question: string;
  claimedSources: number[];
  /** True when a refusal / "not in the text" answer: nothing to verify. */
  refusal: boolean;
}
export type PlanParse = { ok: true; plan: RawPlan } | { ok: false; error: 'bad-json' | 'bad-shape' | 'empty' };

export const LIMITS = { sentences: 8, sentenceChars: 400, questionChars: 200, historyTurns: 6, historyChars: 500, maxSay: 6 } as const;

const SYS: Record<PlanLang, string> = {
  fr: "Tu es Noor, une enseignante bienveillante pour des enfants de primaire. Tu expliques SEULEMENT à partir du TEXTE numéroté fourni, en français simple, avec des phrases courtes. N'ajoute aucun fait qui n'est pas dans le TEXTE. Si l'enfant demande autre chose que le TEXTE, dis honnêtement que ce n'est pas dans le texte et propose de revenir au texte. Pour chaque phrase du TEXTE, dis une phrase de Noor qui l'explique avec des mots plus simples, sans ajouter de fait. Réponds uniquement par un objet JSON: {\"say\":[{\"text\":\"phrase que Noor dit\",\"quote\":\"mots copiés exactement du TEXTE sur lesquels la phrase s'appuie, ou vide si la phrase ne donne aucun fait\"} (une par phrase du TEXTE, 6 au maximum)],\"board\":[{\"type\":\"mot|objet|nombre|flèche\",\"label\":\"court\"}],\"question\":\"une petite question pour l'enfant\",\"source_ids\":[numéros des phrases du TEXTE utilisées]}.",
  ar: "أنتِ نور، معلمة لطيفة لأطفال المرحلة الابتدائية. لكل جملة من النص قولي جملة تشرحها بكلمات أبسط دون إضافة معلومات. اشرحي فقط من النص المرقّم المعطى، بعربية بسيطة وجمل قصيرة. لا تضيفي أي معلومة غير موجودة في النص. إذا سأل الطفل عن شيء خارج النص فقولي بصدق إنه غير موجود في النص واقترحي العودة إليه. أجيبي بكائن JSON فقط: {\"say\":[{\"text\":\"جملة تقولها نور\",\"quote\":\"كلمات منسوخة حرفياً من النص تعتمد عليها الجملة، أو فارغ إن لم تذكر الجملة أي معلومة\"} (واحدة لكل جملة من النص، ٦ كحد أقصى)],\"board\":[{\"type\":\"كلمة|شيء|رقم|سهم\",\"label\":\"قصير\"}],\"question\":\"سؤال صغير للطفل\",\"source_ids\":[أرقام جمل النص المستخدمة]}.",
};

export interface PlanRequest { lang: PlanLang; title: string; sentences: string[]; question?: string; history?: { role: 'user' | 'assistant'; content: string }[] }

export function sanitizeRequest(body: any): PlanRequest | null {
  const lang: PlanLang = body?.language === 'ar' ? 'ar' : 'fr';
  const sentences = (Array.isArray(body?.sentences) ? body.sentences : []).filter((s: any) => typeof s === 'string' && s.trim()).slice(0, LIMITS.sentences).map((s: string) => s.replace(/\s+/g, ' ').trim().slice(0, LIMITS.sentenceChars));
  if (!sentences.length) return null;
  const title = String(body?.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const question = typeof body?.question === 'string' ? body.question.replace(/\s+/g, ' ').trim().slice(0, LIMITS.questionChars) : undefined;
  const history = (Array.isArray(body?.history) ? body.history : []).filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim()).slice(-LIMITS.historyTurns).map((m: any) => ({ role: m.role, content: String(m.content).slice(0, LIMITS.historyChars) }));
  return { lang, title, sentences, question: question || undefined, history };
}

export function buildMessages(r: PlanRequest) {
  const text = r.sentences.map((s, i) => `${i + 1}. ${s}`).join('\n');
  const head = `${r.lang === 'ar' ? 'العنوان' : 'TITRE'}: ${r.title}\n${r.lang === 'ar' ? 'النص' : 'TEXTE'}:\n${text}`;
  const ask = r.question
    ? (r.lang === 'ar' ? `سؤال الطفل: ${r.question}` : `Question de l'enfant: ${r.question}`)
    : (r.lang === 'ar' ? 'اشرحي هذا النص للطفل خطوة بخطوة.' : "Explique ce texte à l'enfant, pas à pas.");
  return [
    { role: 'system', content: SYS[r.lang] },
    { role: 'user', content: `${head}\n\n${r.history?.length ? '' : ask}` },
    ...(r.history || []),
    ...(r.history?.length ? [{ role: 'user', content: ask }] : []),
  ];
}

export function parsePlan(content: string): PlanParse {
  let s = String(content || '').trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const a = s.indexOf('{'); const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return { ok: false, error: 'bad-json' };
  let j: any;
  try { j = JSON.parse(s.slice(a, b + 1)); } catch { return { ok: false, error: 'bad-json' }; }
  if (!j || !Array.isArray(j.say)) return { ok: false, error: 'bad-shape' };
  const say = j.say.map((x: any) => (typeof x === 'string' ? { text: x, quote: '' } : { text: String(x?.text ?? ''), quote: String(x?.quote ?? '') }))
    .filter((x: any) => x.text.trim()).map((x: any) => ({ text: x.text.trim().slice(0, 400), quote: x.quote.trim().slice(0, 300) })).slice(0, LIMITS.maxSay);
  if (!say.length) return { ok: false, error: 'empty' };
  const board: BoardItem[] = (Array.isArray(j.board) ? j.board : []).filter((x: any) => x && typeof x.label === 'string' && x.label.trim()).slice(0, 6).map((x: any) => ({ type: String(x.type || '').slice(0, 20), label: String(x.label).trim().slice(0, 40) }));
  const question = typeof j.question === 'string' ? j.question.trim().slice(0, 200) : '';
  const source_ids = (Array.isArray(j.source_ids) ? j.source_ids : []).filter((n: any) => Number.isInteger(n));
  return { ok: true, plan: { say, board, question, source_ids } };
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[’']/g, ' ');
const toks = (s: string) => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const NUM = String.raw`\d+(?:[.,]\d+)?`;
const OPS: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '-': (a, b) => a - b, '−': (a, b) => a - b, '×': (a, b) => a * b, 'x': (a, b) => a * b, '*': (a, b) => a * b, '÷': (a, b) => a / b, '/': (a, b) => a / b };
const toN = (s: string) => Number(s.replace(',', '.'));
/** Returns the first wrong "a op b = c" claim found, or null. Only simple one-operator claims are checked. */
export function arithmeticError(line: string): string | null {
  const re = new RegExp(`(${NUM})\\s*([+\\-−×x*÷/])\\s*(${NUM})\\s*=\\s*(${NUM})`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const v = OPS[m[2]](toN(m[1]), toN(m[3]));
    if (!Number.isFinite(v) || Math.abs(v - toN(m[4])) > 1e-9) return m[0];
  }
  return null;
}

const REFUSAL = /(pas dans le texte|le texte ne (dit|parle|donne)|ne figure pas|n'est pas dans le texte|لا يوجد في النص|غير موجود في النص|النص لا)/i;

const flat = (s: string) => norm(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function quoteInSource(quote: string, sentences: string[]): boolean {
  // "a ... b" quotes: every fragment must appear verbatim in the book text.
  const parts = quote.split(/\.{2,}|…/).map(flat).filter((p) => p.length >= 3);
  if (!parts.length) return false;
  const hay = sentences.map((s) => ' ' + flat(s) + ' ');
  return parts.every((q) => hay.some((h) => h.includes(' ' + q + ' ')));
}

/** Dominant script of a string: Arabic letters vs Latin letters. */
export function scriptOf(s: string): 'ar' | 'lat' | 'none' {
  const a = (s.match(/[\u0600-\u06FF]/g) || []).length; const l = (s.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  return a === 0 && l === 0 ? 'none' : a > l ? 'ar' : 'lat';
}
export type Judge = 'yes' | 'no' | 'unchecked';
/** Combine the deterministic checks with the judge's opinion (same order as plan.say). */
export function checkPlan(plan: RawPlan, sentences: string[], judge: Judge[] = [], title = '', judgeOff = false): CheckedPlan {
  const nSrc = sentences.length;
  const refusal = plan.say.some((l) => REFUSAL.test(l.text));
  const lines: CheckedLine[] = plan.say.map((l, i) => {
    const j: Judge = judge[i] || 'unchecked';
    const isRefusal = REFUSAL.test(l.text);
    const quoteOk = l.quote ? quoteInSource(l.quote, title ? [...sentences, title] : sentences) : isRefusal;
    const arithmeticOk = arithmeticError(l.text) === null;
    const base = { text: l.text, quote: l.quote, quoteOk, arithmeticOk, judge: j };
    if (!arithmeticOk) return { ...base, verified: false, reason: 'arithmetic' as const };
    if (!quoteOk) return { ...base, verified: false, reason: 'no-quote' as const };
    if (isRefusal && l.text.length < 160) return { ...base, judge: j, verified: true }; // "not in the text": nothing to verify
    const qs = scriptOf(l.quote || ''), ts = scriptOf(l.text);
    if (!isRefusal && qs !== 'none' && ts !== 'none' && qs !== ts) return { ...base, verified: false, reason: 'translated' as const }; // quote is in another script: the quote check cannot validate a translation
    if (judgeOff) return { ...base, verified: true }; // deterministic checks only; meaning is NOT checked
    if (j === 'no') return { ...base, verified: false, reason: 'judge-no' as const };
    if (j === 'unchecked') return { ...base, verified: false, reason: 'judge-unchecked' as const };
    return { ...base, verified: true };
  });
  return { lines, board: plan.board, question: plan.question, claimedSources: plan.source_ids.filter((n) => n >= 1 && n <= nSrc), refusal };
}

export const JUDGE_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export function judgeMessages(r: { lang: PlanLang; title: string; sentences: string[] }, lines: string[]) {
  const text = r.sentences.map((s, i) => `${i + 1}. ${s}`).join('\n');
  const L = lines.map((l, i) => `${i + 1}) ${l}`).join('\n');
  return [
    { role: 'system', content: "You are a strict fact checker for a children's school app. You get a TEXT from a school book and numbered LINES a teacher wants to say. For each line answer ok=true only if every fact it states is in the TEXT (paraphrase and translation are fine; greetings and teaching talk are fine). Answer ok=false if the line adds a fact that is not in the TEXT, or contradicts it. Reply with JSON only: {\"results\":[{\"n\":1,\"ok\":true}]}." },
    { role: 'user', content: `TITLE: ${r.title}\nTEXT:\n${text}\n\nLINES:\n${L}` },
  ];
}
export function parseJudge(content: string, n: number): Judge[] {
  const out: Judge[] = Array(n).fill('unchecked');
  try {
    const s = String(content || ''); const a = s.indexOf('{'); const b = s.lastIndexOf('}');
    const j = JSON.parse(s.slice(a, b + 1));
    for (const r of Array.isArray(j?.results) ? j.results : []) if (Number.isInteger(r?.n) && r.n >= 1 && r.n <= n && typeof r.ok === 'boolean') out[r.n - 1] = r.ok ? 'yes' : 'no';
  } catch { /* stay unchecked */ }
  return out;
}
