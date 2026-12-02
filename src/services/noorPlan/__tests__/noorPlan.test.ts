import assert from 'node:assert/strict';
import { parsePlan, checkPlan, arithmeticError, sanitizeRequest, buildMessages, quoteInSource, parseJudge, judgeMessages } from '../noorPlan';

const SRC = ["Le Nil est un fleuve d'Égypte.", "Chaque année, la crue du Nil dépose du limon sur les champs.", "Le limon rend la terre fertile.", "Les paysans plantent après la crue."];
assert.equal(parsePlan('pas du json').ok, false);
assert.equal(parsePlan('{"say":[]}').ok, false);
const ok = parsePlan('```json\n{"say":[{"text":"Le limon rend la terre bonne pour les plantes.","quote":"Le limon rend la terre fertile"}],"board":[{"type":"mot","label":"limon"}],"question":"Que fait le limon ?","source_ids":[3,9]}\n```');
assert.equal(ok.ok, true);
if (ok.ok) {
  assert.equal(checkPlan(ok.plan, SRC, ['yes']).lines[0].verified, true);
  assert.deepEqual(checkPlan(ok.plan, SRC, ['yes']).claimedSources, [3]); // out-of-range id dropped
  assert.equal(checkPlan(ok.plan, SRC, []).lines[0].reason, 'judge-unchecked'); // no judge -> never "verified"
  assert.equal(checkPlan(ok.plan, SRC, ['no']).lines[0].reason, 'judge-no');
}
// invented quote is caught deterministically
const fake = parsePlan('{"say":[{"text":"Le limon contient des nutriments.","quote":"le limon contient des nutriments"}],"board":[],"question":"","source_ids":[3]}');
assert.equal(fake.ok && checkPlan(fake.plan, SRC, ['yes']).lines[0].reason, 'no-quote');
// no quote at all for a factual line
const nq = parsePlan('{"say":["Le limon est riche."],"board":[],"question":"","source_ids":[]}');
assert.equal(nq.ok && checkPlan(nq.plan, SRC, ['yes']).lines[0].reason, 'no-quote');
// stated gap: a real quote with a wrong claim passes the deterministic checks; only the judge could catch it
const wrong = parsePlan('{"say":[{"text":"Les paysans plantent avant la crue.","quote":"Les paysans plantent après la crue"}],"board":[],"question":"","source_ids":[4]}');
assert.equal(wrong.ok && checkPlan(wrong.plan, SRC, ['yes']).lines[0].verified, true);
assert.equal(wrong.ok && checkPlan(wrong.plan, SRC, ['no']).lines[0].verified, false);
// quotes: accents/case/punctuation insensitive, partial words not accepted
assert.equal(quoteInSource("le NIL est un fleuve d egypte", SRC), true);
assert.equal(quoteInSource('limo', SRC), false);
assert.equal(quoteInSource('Le Nil ... fleuve d egypte', SRC), true);
assert.equal(quoteInSource('Le Nil ... nutriments', SRC), false);
// refusal needs no quote
const ref = parsePlan('{"say":["Le texte ne parle pas du barrage d\'Assouan."],"board":[],"question":"","source_ids":[]}');
assert.equal(ref.ok && checkPlan(ref.plan, SRC, ['yes']).refusal, true);
assert.equal(ref.ok && checkPlan(ref.plan, SRC, ['yes']).lines[0].verified, true);
assert.equal(ref.ok && checkPlan(ref.plan, SRC, ['no']).lines[0].verified, true); // judge ignored for a refusal
// arithmetic
assert.equal(arithmeticError('4,7 + 3,2 = 7,9'), null);
assert.equal(arithmeticError('4,7 + 3,2 = 8'), '4,7 + 3,2 = 8');
const ar = parsePlan('{"say":[{"text":"On calcule 4 + 3 = 8.","quote":"On calcule avec 4 et 3"}],"board":[],"question":"","source_ids":[]}');
assert.equal(ar.ok && checkPlan(ar.plan, ['On calcule avec 4 et 3.'], ['yes']).lines[0].reason, 'arithmetic');
// judge parsing never upgrades garbage
assert.deepEqual(parseJudge('nonsense', 2), ['unchecked', 'unchecked']);
assert.deepEqual(parseJudge('{"results":[{"n":1,"ok":true},{"n":2,"ok":false},{"n":9,"ok":true}]}', 2), ['yes', 'no']);
assert.equal(judgeMessages({ lang: 'fr', title: 't', sentences: ['a'] }, ['x'])[0].role, 'system');
// request limits
assert.equal(sanitizeRequest({ sentences: [] }), null);
const r = sanitizeRequest({ language: 'ar', title: 'x', sentences: Array(20).fill('جملة قصيرة هنا'), question: 'y'.repeat(999), history: Array(30).fill({ role: 'user', content: 'z' }) })!;
assert.equal(r.sentences.length, 8); assert.equal(r.question!.length, 200); assert.equal(r.history!.length, 6);
assert.equal(buildMessages(r)[0].role, 'system');
console.log('noorPlan tests passed');

// Regression: real model output (eval 2026-11-25) said 'Mon' is for a boy or man; the book says masculine singular (Arabic source).
// The quote exists in the book, so quote+arithmetic alone would pass it. The script-mismatch guard must flag it.
{
  const src = ['Mon للمفرد المذكر (Mon père, mon livre).'];
  const bad = { say: [{ text: "On utilise 'Mon' pour les choses qui sont à un garçon ou un homme.", quote: 'Mon للمفرد المذكر' }], board: [], question: '', source_ids: [1] } as any;
  const c = checkPlan(bad, src, [], '', true).lines[0];
  assert.equal(c.verified, false);
  assert.equal(c.reason, 'translated');
}
