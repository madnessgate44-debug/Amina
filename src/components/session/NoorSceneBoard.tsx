import { useEffect, useRef, useState } from 'react';
import type { Scene, SceneObject } from '../../services/noorScene/noorScene';
import { stateAt, ap, type SceneState } from '../../services/noorScene/sceneEngine';

const PAL: Record<string, string> = { ink: '#12403F', red: '#D64545', blue: '#2F6FD6', green: '#2E9E5B', yellow: '#E5A800', gray: '#8C98A4', brown: '#8B5E3C' };
const STEP_MS = 1600;

/** Draws a generated scene. `step` is the spoken line index; the step's actions tween over STEP_MS after it starts. */
export function NoorSceneBoard({ scene, step, at }: { scene: Scene; step: number; at?: { step: number; p: number } }) {
  const [st, setSt] = useState<SceneState>(() => stateAt(scene, 0, 0));
  const t0 = useRef(performance.now());
  const stepRef = useRef(step);
  useEffect(() => { stepRef.current = step; t0.current = performance.now(); }, [step]);
  useEffect(() => {
    if (at) { setSt(stateAt(scene, at.step, at.p)); return; }
    let raf = 0;
    const loop = () => { setSt(stateAt(scene, stepRef.current, (performance.now() - t0.current) / STEP_MS)); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scene, at?.step, at?.p]);
  const byId = new Map(scene.objects.map((o) => [o.id, o]));
  const pt = (o: SceneObject, which: 1 | 2): [number, number] => { const s = st[o.id]; return which === 1 ? ap(s.w, o.x, o.y) : ap(s.w, o.x2 ?? o.x, o.y2 ?? o.y); };
  const els = scene.objects.map((o) => {
    const s = st[o.id]; if (!s || s.opacity <= 0.01) return null;
    const col = PAL[s.color] || PAL.ink; const k = 1 + 0.25 * s.pulse;
    if (o.kind === 'bone') { const [x1, y1] = pt(o, 1), [x2, y2] = pt(o, 2); return <g key={o.id} opacity={s.opacity}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#12403F" strokeWidth={5.6 * k} strokeLinecap="round" /><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={s.color === 'ink' ? '#E9E1CF' : col} strokeWidth={4 * k} strokeLinecap="round" /></g>; }
    if (o.kind === 'muscle') {
      let a: [number, number], b: [number, number]; let ld: [number, number] = [0, 0];
      if (o.attach) { const A = byId.get(o.attach.from)!, B = byId.get(o.attach.to)!; const [a1, a2] = [pt(A, 1), pt(A, 2)], [b1, b2] = [pt(B, 1), pt(B, 2)]; const on = (p1: [number, number], p2: [number, number], tt: number): [number, number] => [p1[0] + (p2[0] - p1[0]) * tt, p1[1] + (p2[1] - p1[1]) * tt]; const pa = on(a1, a2, o.attach.fromT), pb = on(b1, b2, o.attach.toT); const cx = pb[0] - pa[0], cy = pb[1] - pa[1]; const cl = Math.hypot(cx, cy) || 1; const sd = (o.side ?? 1) * 5; const nx = (-cy / cl) * sd, ny = (cx / cl) * sd; // side is relative to the chord between the two attachment points, so opposite sides stay opposite when the joint bends
        a = [pa[0] + nx, pa[1] + ny]; b = [pb[0] + nx, pb[1] + ny]; ld = [Math.sign(nx) * 0 + nx / 5, ny / 5]; } else { a = pt(o, 1); b = pt(o, 2); }
      const dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; const nx = -dy / len, ny = dx / len; const th = ((o.w ?? 5) / 2) * (1 + 1.1 * s.contract) * k; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      return <g key={o.id} opacity={s.opacity}><path d={`M${a[0]} ${a[1]} Q${mx + nx * th * 2} ${my + ny * th * 2} ${b[0]} ${b[1]} Q${mx - nx * th * 2} ${my - ny * th * 2} ${a[0]} ${a[1]}Z`} fill={col} fillOpacity={0.55 + 0.4 * s.contract} stroke="#12403F" strokeWidth={0.6} />{o.label && <text x={mx + (ld[0] ? ld[0] * (th * 1.2 + 5) : nx * (th * 1.2 + 3))} y={my + (ld[1] ? ld[1] * (th * 1.2 + 5) : ny * (th * 1.2 + 3))} fontSize={3.2} fontWeight={800} fill="#12403F" textAnchor="middle" stroke="#FBF4E6" strokeWidth={0.8} paintOrder="stroke">{o.label}</text>}</g>;
    }
    if (o.kind === 'line' || o.kind === 'arrow') { const [x1, y1] = pt(o, 1), [x2, y2] = pt(o, 2); const L = Math.hypot(x2 - x1, y2 - y1) || 1; const ux = (x2 - x1) / L, uy = (y2 - y1) / L; return <g key={o.id} opacity={s.opacity} stroke={col} strokeWidth={1.2 * k} strokeLinecap="round"><line x1={x1} y1={y1} x2={x2} y2={y2} />{o.kind === 'arrow' && <><line x1={x2} y1={y2} x2={x2 - ux * 3 - uy * 1.6} y2={y2 - uy * 3 + ux * 1.6} /><line x1={x2} y1={y2} x2={x2 - ux * 3 + uy * 1.6} y2={y2 - uy * 3 - ux * 1.6} /></>}</g>; }
    if (o.kind === 'rect') { const c = [ap(s.w, o.x, o.y), ap(s.w, o.x + o.w!, o.y), ap(s.w, o.x + o.w!, o.y + o.h!), ap(s.w, o.x, o.y + o.h!)]; return <polygon key={o.id} opacity={s.opacity} points={c.map((q) => q.join(',')).join(' ')} fill={col} fillOpacity={0.35} stroke={col} strokeWidth={0.8 * k} />; }
    if (o.kind === 'circle' || o.kind === 'dot') { const [x, y] = pt(o, 1); const r = (o.r ?? 2) * k * Math.hypot(s.w[0], s.w[1]); return <circle key={o.id} opacity={s.opacity} cx={x} cy={y} r={r} fill={o.kind === 'dot' ? col : col} fillOpacity={o.kind === 'dot' ? 1 : 0.4} stroke={col} strokeWidth={0.8} />; }
    const [x, y] = pt(o, 1);
    return <text key={o.id} opacity={s.opacity} x={o.pin ? x + 6 : x} y={o.pin ? y + 5 : y} fontSize={3.8 * k} fontWeight={800} fill={col} textAnchor="middle" stroke="#FBF4E6" strokeWidth={0.9} paintOrder="stroke">{o.label}</text>;
  });
  return <svg viewBox="0 0 100 60" className="w-full rounded-[1.1rem] border-[3px]" style={{ background: '#FBF4E6', borderColor: '#FFD25E' }} data-testid="noor-scene" role="img" aria-label="scene">{els}</svg>;
}
