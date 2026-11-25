/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable scene primitives for the Noor explainer. A model proposes a small "scene script"
 * (objects on a 100x60 canvas + one list of actions per spoken line); this file only checks
 * its STRUCTURE (known kinds, ids, bounds, caps). It cannot check that the picture is right.
 */
export const KINDS = ['bone', 'muscle', 'rect', 'circle', 'line', 'arrow', 'text', 'dot'] as const;
export type Kind = typeof KINDS[number];
export const COLORS = ['ink', 'red', 'blue', 'green', 'yellow', 'gray', 'brown'] as const;
export type Color = typeof COLORS[number];
export interface Attach { from: string; fromT: number; to: string; toT: number }
export interface Pin { to: string; t: number }
export interface SceneObject { pin?: Pin; side?: 1 | -1; id: string; kind: Kind; x: number; y: number; x2?: number; y2?: number; w?: number; h?: number; r?: number; label?: string; color: Color; hidden: boolean; attach?: Attach }
export type Action =
  | { do: 'show' | 'hide' | 'pulse'; ids: string[] }
  | { do: 'move'; ids: string[]; dx: number; dy: number }
  | { do: 'rotate'; ids: string[]; angle: number; px: number; py: number }
  | { do: 'scale'; ids: string[]; sx: number; sy: number }
  | { do: 'bend'; ids: string[]; angle: number }
  | { do: 'contract'; ids: string[]; amount: number }
  | { do: 'recolor'; ids: string[]; color: Color };
export interface Scene { objects: SceneObject[]; steps: Action[][] }
export const SCENE_LIMITS = { objects: 14, actionsPerStep: 4, labelChars: 24, idsPerAction: 6 } as const;

const num = (v: any, lo: number, hi: number): number | null => (typeof v === 'number' && isFinite(v) && v >= lo && v <= hi ? v : null);

export type SceneParse = { ok: true; scene: Scene; dropped: string[] } | { ok: false; error: string };
/** Structural validation. Unknown or out-of-range pieces are dropped and listed, never repaired by guessing. */
export function parseScene(raw: string, nLines: number): SceneParse {
  let j: any;
  try { j = JSON.parse(raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()); } catch { return { ok: false, error: 'bad-json' }; }
  if (!j || !Array.isArray(j.objects) || !Array.isArray(j.steps)) return { ok: false, error: 'bad-shape' };
  const dropped: string[] = []; const objects: SceneObject[] = []; const seen = new Set<string>();
  for (let o of j.objects.slice(0, SCENE_LIMITS.objects)) {
    const id = typeof o?.id === 'string' ? o.id.slice(0, 20) : '';
    if (!id || seen.has(id) || !KINDS.includes(o?.kind)) { dropped.push(`object:${id || '?'}`); continue; }
    let pin: Pin | undefined;
    if (typeof o.pin === 'string') {
      const P = objects.find((q) => q.id === o.pin && q.x2 !== undefined && q.kind !== 'muscle'); const pt_ = num(o.pinT ?? 1, 0, 1);
      if (!P || pt_ === null) { dropped.push(`object:${id}:pin`); continue; }
      pin = { to: P.id, t: pt_ };
      const sx = P.x + (P.x2! - P.x) * pt_, sy = P.y + (P.y2! - P.y) * pt_;
      // only the start is snapped to the joint; the end stays where the model put it
      o = { ...o, x: sx, y: sy };
    }
    let attach: Attach | undefined;
    if (o.kind === 'muscle' && typeof o.from === 'string' && typeof o.to === 'string') {
      const A = objects.find((q) => q.id === o.from && q.kind === 'bone'), B = objects.find((q) => q.id === o.to && q.kind === 'bone');
      const ft = num(o.fromT, 0, 1), tt = num(o.toT, 0, 1);
      if (A && B && ft !== null && tt !== null && A.id !== B.id) attach = { from: A.id, fromT: ft, to: B.id, toT: tt };
      else { dropped.push(`object:${id}:attach`); continue; }
      o = { ...o, x: A!.x, y: A!.y, x2: B!.x, y2: B!.y };
    }
    const x = num(o.x, -5, 105), y = num(o.y, -5, 65);
    if (x === null || y === null) { dropped.push(`object:${id}:xy`); continue; }
    const two = o.kind === 'bone' || o.kind === 'muscle' || o.kind === 'line' || o.kind === 'arrow';
    const x2 = two ? num(o.x2, -5, 105) : undefined, y2 = two ? num(o.y2, -5, 65) : undefined;
    if (two && (x2 === null || y2 === null)) { dropped.push(`object:${id}:xy2`); continue; }
    const w = num(o.w, 0.5, 60) ?? undefined, h = num(o.h, 0.5, 40) ?? undefined, r = num(o.r, 0.5, 20) ?? undefined;
    if ((o.kind === 'rect' && (w === undefined || h === undefined)) || ((o.kind === 'circle' || o.kind === 'dot') && r === undefined && o.kind === 'circle')) { dropped.push(`object:${id}:size`); continue; }
    const color: Color = COLORS.includes(o.color) ? o.color : 'ink';
    const label = typeof o.label === 'string' ? o.label.replace(/\s+/g, ' ').trim().slice(0, SCENE_LIMITS.labelChars) : undefined;
    if (o.kind === 'text' && !label) { dropped.push(`object:${id}:nolabel`); continue; }
    seen.add(id); objects.push({ id, kind: o.kind, x, y, x2: x2 ?? undefined, y2: y2 ?? undefined, w, h, r, label, color, hidden: o.hidden === true, attach, pin, side: o.side === -1 || o.side === 'back' ? -1 : 1 });
  }
  // one label per name: a text object repeating another object's label is dropped
  for (const o of [...objects]) {
    if (o.kind !== 'text' || !o.label) continue;
    const L = o.label.toLowerCase();
    if (objects.some((q) => q !== o && q.label && q.label.toLowerCase() === L && q.kind !== 'text')) { objects.splice(objects.indexOf(o), 1); seen.delete(o.id); dropped.push(`object:${o.id}:duplicate-label`); }
  }
  // bones are drawn without their own text; their names come from text objects
  if (!objects.length) return { ok: false, error: 'empty' };
  const steps: Action[][] = [];
  for (let i = 0; i < nLines; i++) {
    const acts: Action[] = [];
    const st = j.steps.find((x: any) => x && x.line === i + 1);
    for (const a of (Array.isArray(st?.actions) ? st.actions : []).slice(0, SCENE_LIMITS.actionsPerStep)) {
      const ids = (Array.isArray(a?.ids) ? a.ids : typeof a?.id === 'string' ? [a.id] : []).filter((x: any) => typeof x === 'string' && seen.has(x)).slice(0, SCENE_LIMITS.idsPerAction);
      if (!ids.length) { dropped.push(`step${i}:noids`); continue; }
      if (a.do === 'show' || a.do === 'hide' || a.do === 'pulse') acts.push({ do: a.do, ids });
      else if (a.do === 'move') { const dx = num(a.dx, -60, 60), dy = num(a.dy, -40, 40); if (dx === null || dy === null) dropped.push(`step${i}:move`); else acts.push({ do: 'move', ids, dx, dy }); }
      else if (a.do === 'rotate') { const an = num(a.angle, -180, 180), px = num(a.px, -5, 105), py = num(a.py, -5, 65); if (an === null || px === null || py === null) dropped.push(`step${i}:rotate`); else {
        const near = ids.some((q: string) => { const ob = objects.find((z) => z.id === q)!; return [[ob.x, ob.y], [ob.x2 ?? ob.x, ob.y2 ?? ob.y]].some(([ex, ey]) => Math.hypot(ex - px, ey - py) <= 8); });
        if (!near) dropped.push(`step${i}:pivot-off-object`); else acts.push({ do: 'rotate', ids, angle: an, px, py });
      } }
      else if (a.do === 'scale') { const sx = num(a.sx, 0.2, 3), sy = num(a.sy, 0.2, 3); if (sx === null || sy === null) dropped.push(`step${i}:scale`); else acts.push({ do: 'scale', ids, sx, sy }); }
      else if (a.do === 'bend') { const an = num(a.angle, -180, 180); const bones = ids.filter((q: string) => objects.find((z) => z.id === q)?.kind === 'bone'); if (an === null || !bones.length) dropped.push(`step${i}:bend`); else acts.push({ do: 'bend', ids: bones, angle: an }); }
      else if (a.do === 'contract') { const am = num(a.amount, 0, 1); if (am === null) dropped.push(`step${i}:contract`); else acts.push({ do: 'contract', ids, amount: am }); }
      else if (a.do === 'recolor' && COLORS.includes(a.color)) acts.push({ do: 'recolor', ids, color: a.color });
      else dropped.push(`step${i}:${String(a?.do).slice(0, 12)}`);
    }
    steps.push(acts);
  }
  return { ok: true, scene: { objects, steps }, dropped };
}

const EXAMPLE = `{"objects":[{"id":"bar","kind":"bone","x":20,"y":38,"x2":80,"y2":38,"color":"brown","label":""},{"id":"pivot","kind":"dot","x":50,"y":38,"r":2.5,"color":"ink"},{"id":"w1","kind":"circle","x":24,"y":31,"r":5,"color":"blue","label":"lourd"},{"id":"t1","kind":"text","x":24,"y":18,"label":"lourd","color":"ink","hidden":true}],"steps":[{"line":1,"actions":[{"do":"show","ids":["t1"]}]},{"line":2,"actions":[{"do":"rotate","ids":["bar","w1"],"angle":-12,"px":50,"py":38},{"do":"pulse","ids":["pivot"]}]}]}`;

export function sceneMessages(r: { lang: 'fr' | 'ar'; title: string; sentences: string[]; lines: string[] }) {
  const sys = `You draw a tiny animated diagram for a teacher. Reply with ONE JSON object only: {"objects":[...],"steps":[...]}.
Canvas: x 0..100 (left to right), y 0..60 (TOP to bottom). Use at most ${SCENE_LIMITS.objects} objects.
Object kinds: bone (thick capsule from x,y to x2,y2), muscle (spindle: either x,y,x2,y2 or ATTACHED to two earlier bones with "from":boneId,"fromT":0..1,"to":boneId,"toT":0..1 so it follows them when they move; optional w=thickness), rect (x,y,w,h), circle (x,y=center,r), dot (x,y,r), line and arrow (x,y to x2,y2), text (x,y,label). Colors: ink red blue green yellow gray brown. Every object has a unique short id, and may have "hidden":true to appear later.
steps: an array with EXACTLY ${r.lines.length} items {"line":n,"actions":[...]}, one per spoken line (line 1..${r.lines.length}). actions (max ${SCENE_LIMITS.actionsPerStep}) happen while that line is spoken. Actions: {"do":"show"|"hide"|"pulse","ids":[...]}, {"do":"move","ids":[...],"dx":n,"dy":n}, {"do":"rotate","ids":[...],"angle":degrees (positive = clockwise on screen),"px":n,"py":n (pivot point)}, {"do":"scale","ids":[...],"sx":n,"sy":n} ; {"do":"contract","ids":[muscle ids],"amount":0..1} makes a muscle bulge (1 = fully contracted, 0 = relaxed), {"do":"recolor","ids":[...],"color":c}.
Draw the real objects and the real action the passage describes, not decoration. Every action in the passage must be VISIBLE: when a muscle contracts, the bone it pulls bends in the same step, and the muscle on the other side relaxes (contract amount 0) in that step; when something pulls, pushes or squeezes a part, that part moves (move or rotate) in the same step, and when the passage says the opposite happens, move it back the other way (use the opposite angle) in the next step. Put the main object visible from the start. Text labels use words from the passage (max 3 words, in the language of the passage lines). JOINTS: give a bone "pin":parentBoneId,"pinT":1 (0 = parent's start, 1 = parent's end) and its start is snapped to that point and it follows the parent whenever the parent moves. To flex a joint use {"do":"bend","ids":[the child bone],"angle":deg} (positive = clockwise on screen): the child bone turns about its pinned start; no pivot needed. A joint dot is also pinned. MUSCLES go alongside bones, not on top: use "side":1 or -1 (which side of the bone axis) and put opposite muscles on opposite sides (+1 and -1). Parts that move together must be listed together in one rotate.  The pivot of a rotate is the joint, and must lie on the objects it turns.
Attached muscle syntax (flat fields, ids as strings): {"id":"m1","kind":"muscle","from":"boneA","fromT":0.4,"to":"boneB","toT":0.6,"w":5,"color":"red","label":"..."}.
Example of the format, for a different topic (a seesaw), not to copy: ${EXAMPLE}`;
  const user = `${r.lang === 'ar' ? 'العنوان' : 'TITRE'}: ${r.title}\nPASSAGE:\n${r.sentences.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nSPOKEN LINES (one step each):\n${r.lines.map((l, i) => `${i + 1}. ${l}`).join('\n')}`;
  return [{ role: 'system', content: sys }, { role: 'user', content: user }];
}

/**
 * Generic relation checks on the scene itself (not on the passage meaning):
 *  - a contracting muscle must move a bone in the same step (pull implies motion);
 *  - muscles attached to the same pair of bones are antagonists: when one contracts the others relax in that step;
 *  - the bones must move in opposite directions when the two antagonists contract.
 * A scene can pass these and still be wrong about the topic. A violation means the picture contradicts itself.
 */
export function checkRelations(scene: Scene): string[] {
  const issues: string[] = [];
  const byId = new Map(scene.objects.map((o) => [o.id, o]));
  const chain = (id: string): string[] => { const out = [id]; for (const o of scene.objects) if (o.pin && out.includes(o.pin.to) && !out.includes(o.id)) out.push(o.id); return out; };
  const muscles = scene.objects.filter((o) => o.kind === 'muscle' && o.attach);
  const pairKey = (m: SceneObject) => [m.attach!.from, m.attach!.to].sort().join('|');
  const state = new Map<string, number>(muscles.map((m) => [m.id, 0]));
  const signs = new Map<string, number[]>(); // muscle id -> angle signs in steps where it contracts
  scene.steps.forEach((acts, si) => {
    const angle = acts.reduce((t, a) => t + (a.do === 'bend' || a.do === 'rotate' ? a.angle * a.ids.length : 0), 0);
    const movedIds = new Set(acts.flatMap((a) => (a.do === 'bend' || a.do === 'rotate' || a.do === 'move' ? a.ids.flatMap(chain) : [])));
    const next = new Map(state);
    for (const a of acts) if (a.do === 'contract') for (const id of a.ids) if (next.has(id)) next.set(id, a.amount);
    for (const m of muscles) {
      const was = state.get(m.id)!, now = next.get(m.id)!;
      if (now >= 0.5 && was < 0.5) {
        if (!movedIds.has(m.attach!.from) && !movedIds.has(m.attach!.to)) issues.push(`step${si + 1}:${m.id}:contracts-but-nothing-moves`);
        signs.set(m.id, [...(signs.get(m.id) || []), Math.sign(angle)]);
        for (const q of muscles) if (q !== m && pairKey(q) === pairKey(m) && (next.get(q.id)! >= 0.5)) issues.push(`step${si + 1}:${m.id}+${q.id}:both-contracted`);
      }
    }
    next.forEach((v, k) => state.set(k, v));
  });
  for (const a of muscles) for (const b of muscles) if (a.id < b.id && pairKey(a) === pairKey(b)) {
    const sa = signs.get(a.id) || [], sb = signs.get(b.id) || [];
    if (sa.some((x) => x !== 0) && sb.some((x) => x !== 0) && sa.some((x) => sb.some((y) => x !== 0 && y !== 0 && x === y))) issues.push(`${a.id}+${b.id}:same-direction`);
    if (!byId.has(a.id)) issues.push('x');
  }
  return issues;
}
