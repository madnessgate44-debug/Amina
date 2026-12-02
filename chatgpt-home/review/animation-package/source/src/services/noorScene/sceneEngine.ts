/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure scene evaluation: state of every object at (step index, progress 0..1 inside that step).
 * Steps before `step` are applied fully, the current one partially, later ones not at all.
 */
import type { Scene, SceneObject, Action } from './noorScene';
export type M = [number, number, number, number, number, number]; // a b c d e f
export const I: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const T = (x: number, y: number): M => [1, 0, 0, 1, x, y];
const R = (deg: number): M => { const a = (deg * Math.PI) / 180; return [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]; };
const S = (sx: number, sy: number): M => [sx, 0, 0, sy, 0, 0];
export const ap = (m: M, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export interface OState { w: M; m: M; opacity: number; color: string; contract: number; pulse: number }
export type SceneState = Record<string, OState>;

export function stateAt(scene: Scene, step: number, p: number): SceneState {
  const st: SceneState = {};
  for (const o of scene.objects) st[o.id] = { w: I, m: I, opacity: o.hidden ? 0 : 1, color: o.color, contract: 0, pulse: 0 };
  const center = (o: SceneObject, m: M): [number, number] => {
    const [x1, y1] = ap(m, o.x, o.y); if (o.x2 !== undefined && o.y2 !== undefined) { const [x2, y2] = ap(m, o.x2, o.y2); return [(x1 + x2) / 2, (y1 + y2) / 2]; }
    return o.w ? ap(m, o.x + o.w / 2, o.y + (o.h || 0) / 2) : [x1, y1];
  };
  const byId = new Map(scene.objects.map((o) => [o.id, o]));
  const apply = (a: Action, q: number) => {
    for (const id of a.ids) {
      const s = st[id]; const o = byId.get(id); if (!s || !o) continue;
      if (a.do === 'show') s.opacity = Math.max(s.opacity, q);
      else if (a.do === 'hide') s.opacity = Math.min(s.opacity, 1 - q);
      else if (a.do === 'pulse') s.pulse = Math.sin(Math.PI * q);
      else if (a.do === 'move') s.m = mul(T(a.dx * q, a.dy * q), s.m);
      else if (a.do === 'rotate') s.m = mul(mul(T(a.px, a.py), mul(R(a.angle * q), T(-a.px, -a.py))), s.m);
      else if (a.do === 'scale') { const [cx, cy] = center(o, s.m); s.m = mul(mul(T(cx, cy), mul(S(1 + (a.sx - 1) * q, 1 + (a.sy - 1) * q), T(-cx, -cy))), s.m); }
      else if (a.do === 'bend') s.m = mul(mul(T(o.x, o.y), mul(R(a.angle * q), T(-o.x, -o.y))), s.m);
      else if (a.do === 'contract') s.contract = s.contract + (a.amount - s.contract) * q;
      else if (a.do === 'recolor' && q >= 0.5) s.color = a.color;
    }
  };
  for (let i = 0; i < Math.min(step, scene.steps.length); i++) for (const a of scene.steps[i]) apply(a, 1);
  if (step < scene.steps.length) for (const a of scene.steps[step]) apply(a, Math.max(0, Math.min(1, p)));
  for (const o of scene.objects) { const s = st[o.id]; s.w = o.pin ? mul(st[o.pin.to].w, s.m) : s.m; }
  return st;
}
