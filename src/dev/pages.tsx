// Page types. Each one takes the clock (t, t0, t1) and its own params from the plan and draws
// the subject: the water cycle for the five original types, states of matter for the three new
// ones. No page knows which lesson it is in.
import React from 'react';
import {
  W, H, NIGHT, PANEL, PANEL2, PANEL3, GOLD, GOLD2, LIGHT, CARD_INK, WHITE, LABEL, SECOND,
  BLUE, BLUE_D, BLUE_L, GREEN, CLOUD, CLOUD_H, ICE, ICE_L, FA, clamp, lerp, smooth, seg, rnd,
  bez, Pt, Glass, IceBlock, WaterBand, Particles, Text, Scene, Layer,
} from './vocab';
import { World, SeaBand, Vapour } from './scene';
import { val, Ramp } from './plan';
import { OBJECTS } from './objects';

// Call-site names for the vocabulary primitives. No drawing happens in this file.
// these are components, so they take a props object: calling them as plain functions passed the
// numbers in as props and drew NaN geometry (an empty beaker page). Wrapped as functions of their
// own arguments, every call site stays readable and the components get real props.
const glass = (x: number, y: number, w: number, h: number) => <Glass x={x} y={y} w={w} h={h} />;
const iceBlock = (cx: number, cy: number, w: number, h: number, t: number, drift = 0) => <IceBlock cx={cx} cy={cy} w={w} h={h} t={t} drift={drift} />;
const waterBand = (x: number, w: number, top: number, bottom: number, t: number, phase = 0) => <WaterBand x={x} w={w} top={top} bottom={bottom} t={t} phase={phase} />;
const particles = (x: number, y: number, w: number, h: number, state: 'solid' | 'liquid' | 'gas', t: number) =>
  <Particles x={x} y={y} w={w} h={h} state={state} t={t} />;
const label = (x: number, y: number, text: string, size = 40, fill: string = LABEL) =>
  <Text x={x} y={y} text={text} size={size} fill={fill} />;

// ---- 1. the water cycle: the loop, the landscape, the tags -------------------
type Tag = { label: string; x: number; y: number; dark?: boolean; at: number };
type CycleParams = {
  arc: number[][]; tags: Tag[]; draw?: Ramp; travel?: Ramp;
  world?: { [k: string]: Ramp | boolean | number };
};

const toSegs = (arc: number[][]): [Pt, Pt, Pt, Pt][] => arc.map((s) => ([
  { x: s[0], y: s[1] }, { x: s[2], y: s[3] }, { x: s[4], y: s[5] }, { x: s[6], y: s[7] },
]));
const segLens = (segs: [Pt, Pt, Pt, Pt][]) => segs.map(([a, b, c, d]) => {
  let len = 0; let prev = a;
  for (let i = 1; i <= 24; i += 1) {
    const q = bez(a, b, c, d, i / 24);
    len += Math.hypot(q.x - prev.x, q.y - prev.y);
    prev = q;
  }
  return len;
});
const pathAt = (segs: [Pt, Pt, Pt, Pt][], lens: number[], u: number): Pt => {
  let d = clamp(u) * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i += 1) {
    if (d <= lens[i] || i === segs.length - 1) {
      const [a, b, c, e] = segs[i];
      return bez(a, b, c, e, clamp(d / lens[i]));
    }
    d -= lens[i];
  }
  return segs[0][0];
};
const pathD = (segs: [Pt, Pt, Pt, Pt][]) => segs
  .map(([a, b, c, d], i) => `${i === 0 ? `M ${a.x} ${a.y} ` : ''}C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`)
  .join(' ');

const CyclePage: React.FC<{ t: number; t0: number; t1: number; params: CycleParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const tt = t - t0;
    const segs = toSegs(params.arc);
    const lens = segLens(segs);
    const total = lens.reduce((a, b) => a + b, 0);
    const d = pathD(segs);
    const draw = smooth(val(params.draw ?? { p: 1 / 0.62 }, p, tt, 1));
    const travel = val(params.travel ?? { p: 1 / 0.88, minus: 0.12 }, p, tt, 0);
    const dot = pathAt(segs, lens, travel);
    const back = pathAt(segs, lens, clamp(travel - 0.035));
    const ang = Math.atan2(dot.y - back.y, dot.x - back.x);
    const w = params.world ?? {};
    const head = travel > 0.02 ? (
      <g transform={`translate(${dot.x} ${dot.y}) rotate(${(ang * 180) / Math.PI})`}>
        <path d="M 6 0 L -30 -19 L -30 19 Z" fill={GOLD} />
      </g>
    ) : null;
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <World t={t}
          sun={val(w.sun as Ramp, p, tt, 0)}
          sea={Boolean(w.sea)} land={Boolean(w.land)}
          vapour={val(w.vapour as Ramp, p, tt, 0)}
          cloud={val(w.cloud as Ramp, p, tt, 0)}
          heavy={val(w.heavy as Ramp, p, tt, 0)}
          rain={val(w.rain as Ramp, p, tt, 0)}
          river={val(w.river as Ramp, p, tt, 0)}
          seaTop={Number(w.seaTop ?? 1380)} landTop={Number(w.landTop ?? 1060)}
          landFrom={Number(w.landFrom ?? 520)}
          vapourCx={Number(w.vapourCx ?? 360)} vapourSpread={Number(w.vapourSpread ?? 240)}
          rainCx={Number(w.rainCx ?? 820)} rainSpread={Number(w.rainSpread ?? 420)} />
        <path d={d} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
          opacity={0.98} strokeDasharray={`${total} ${total}`} strokeDashoffset={total * (1 - draw)} />
        {draw > 0.99 && head}
        {travel > 0 && (
          <g>
            <circle cx={dot.x} cy={dot.y} r={32} fill={GOLD2} opacity={0.22} />
            <circle cx={dot.x} cy={dot.y} r={19} fill={NIGHT} stroke={GOLD2} strokeWidth={8} />
          </g>
        )}
        {params.tags.map((n) => (
          <g key={n.label} opacity={seg(p, n.at, n.at + 0.14)}>
            <rect x={n.x - 74} y={n.y - 30} width={148} height={60} rx={30}
              fill={n.dark ? PANEL : LIGHT} stroke={GOLD} strokeWidth={3} />
            {label(n.x, n.y + 13, n.label, 32, n.dark ? LABEL : CARD_INK)}
          </g>
        ))}
      </svg>
    );
  };

// ---- 2. two panels side by side, each holding a real sea and sky --------------
type PanelsParams = {
  left: { title: string }; right: { title: string; label?: string };
  condenseFrom?: number; condenseSpan?: number; evapActiveUntil?: number;
  waterTopFrom?: number; waterTopTo?: number; waterTopScale?: number; bot?: number;
};

const PanelsPage: React.FC<{ t: number; t0: number; t1: number; params: PanelsParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const evap = p;
    const cond = clamp((t - (t0 + (params.condenseFrom ?? 5.5))) / (params.condenseSpan ?? 16));
    const activeEvap = t < t0 + (params.evapActiveUntil ?? 12.5);
    const waterTop = (params.waterTopFrom ?? 1140)
      + ((params.waterTopTo ?? 1236) - (params.waterTopFrom ?? 1140)) * smooth(clamp(evap * (params.waterTopScale ?? 1.1)));
    const cloudSize = 0.76 + 0.24 * smooth(cond);
    const heavy = smooth(cond);
    const BOT = params.bot ?? 1540;
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        <g>
          <rect x={40} y={250} width={484} height={BOT - 250} rx={34} fill={PANEL} fillOpacity={0.9}
            stroke={activeEvap ? PANEL3 : GOLD} strokeWidth={activeEvap ? 4 : 7} />
          {label(282, 332, params.left.title, 44, activeEvap ? SECOND : WHITE)}
          <SeaBand x0={48} w={468} top={1140} bottom={BOT} t={t} />
          <Vapour t={t} cx={282} spread={190} from={1140} to={860} amount={clamp(evap * 1.6)} />
          <g>
            <circle cx={282} cy={690} r={148 * cloudSize} fill={CLOUD} />
            <circle cx={192} cy={742} r={104 * cloudSize} fill={CLOUD} />
            <circle cx={374} cy={738} r={108 * cloudSize} fill={CLOUD} />
            <circle cx={234} cy={626} r={90 * cloudSize} fill={WHITE} />
            <circle cx={336} cy={630} r={94 * cloudSize} fill={WHITE} />
            <rect x={182} y={742} width={204 * cloudSize} height={66} rx={33} fill={CLOUD_H}
              opacity={0.2 + 0.75 * heavy} />
          </g>
          {Array.from({ length: 10 }, (_, i) => {
            const s0 = 0.04 + (i / 10) * 0.52;
            const a = clamp((cond - s0) / 0.38);
            if (a <= 0.001) return null;
            const x0 = 150 + rnd(i, 4) * 280;
            const y0 = 1100 + rnd(i, 6) * 40;
            const x1 = 282 + (rnd(i, 8) - 0.5) * 160;
            const y1 = 828 + (rnd(i, 9) - 0.5) * 30;
            const px = lerp(x0, x1, smooth(a));
            const py = lerp(y0, y1, smooth(a));
            const b = clamp(a - 0.3);
            const bx = lerp(x0, x1, smooth(b));
            const by = lerp(y0, y1, smooth(b));
            return (
              <g key={i} opacity={a > 0.985 ? 0 : 1}>
                <line x1={bx} y1={by} x2={px} y2={py} stroke={BLUE_L} strokeWidth={8} strokeLinecap="round"
                  opacity={0.55} />
                <circle cx={px} cy={py} r={14} fill={BLUE_L} />
              </g>
            );
          })}
        </g>
        <g>
          <rect x={556} y={250} width={484} height={BOT - 250} rx={34} fill={PANEL} fillOpacity={0.9}
            stroke={activeEvap ? GOLD : PANEL3} strokeWidth={activeEvap ? 7 : 4} />
          {label(798, 332, params.right.title, 44, activeEvap ? WHITE : SECOND)}
          <circle cx={900} cy={470} r={84} fill={GOLD2} opacity={0.16} />
          <circle cx={900} cy={470} r={64} fill={GOLD2} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + t * 0.2;
            return <line key={i} x1={900 + Math.cos(a) * 82} y1={470 + Math.sin(a) * 82}
              x2={900 + Math.cos(a) * 110} y2={470 + Math.sin(a) * 110} stroke={GOLD2} strokeWidth={7}
              strokeLinecap="round" />;
          })}
          <Vapour t={t} cx={798} spread={230} from={waterTop} to={640} amount={clamp(evap * 1.8)} />
          <SeaBand x0={564} w={468} top={waterTop} bottom={BOT} t={t} label={params.right.label} />
          <line x1={564} y1={1140} x2={1032} y2={1140} stroke={BLUE_L} strokeWidth={4} strokeDasharray="16 16"
            opacity={0.55} />
        </g>
      </svg>
    );
  };

// ---- 3. numbered steps over the landscape ------------------------------------
type ChainParams = {
  steps: { n: string; x: number; y: number; at: number }[];
  world?: { [k: string]: Ramp | boolean | number };
};

const ChainPage: React.FC<{ t: number; t0: number; t1: number; params: ChainParams }> =
  ({ t, t0, t1, params }) => {
    const tt = t - t0;
    const p = clamp((t - t0) / (t1 - t0));
    const w = params.world ?? {};
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <World t={t} sea land
          cloud={val(w.cloud as Ramp, p, tt, 1)}
          heavy={val(w.heavy as Ramp, p, tt, 0)}
          rain={val(w.rain as Ramp, p, tt, 0)}
          river={val(w.river as Ramp, p, tt, 0)}
          seaTop={Number(w.seaTop ?? 1300)} landTop={Number(w.landTop ?? 980)} />
        {params.steps.map((b, i) => {
          const a = seg(t, t0 + b.at, t0 + b.at + 0.5);
          if (a <= 0.01) return null;
          return (
            <g key={i} opacity={a} transform={`translate(${b.x} ${b.y}) scale(${lerp(0.7, 1, a)})`}>
              <circle cx={0} cy={0} r={42} fill={GOLD} />
              {label(0, 15, b.n, 42, NIGHT)}
            </g>
          );
        })}
      </svg>
    );
  };

// ---- 4. mind map -------------------------------------------------------------
type MindParams = { center: string[]; branches: { label: string; x: number; y: number }[]; startAt?: number; step?: number };

const MindMapPage: React.FC<{ t: number; t0: number; t1: number; params: MindParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const startAt = params.startAt ?? 0.04;
    const step = params.step ?? 0.11;
    // The branch positions are the plan's, and the plan's box did not use the board: the map sat
    // high and left the space above the caption empty. Fit the whole map into the band between the
    // chip and the caption, scaled as far as the band allows, so every plan fills it the same way.
    const CX = 540; const CY = 880; const R = 205; const HALF_W = 168; const HALF_H = 58;
    const minX = Math.min(CX - R, ...params.branches.map((b) => b.x - HALF_W));
    const maxX = Math.max(CX + R, ...params.branches.map((b) => b.x + HALF_W));
    const minY = Math.min(CY - R, ...params.branches.map((b) => b.y - HALF_H));
    const maxY = Math.max(CY + R, ...params.branches.map((b) => b.y + HALF_H));
    const BAND_TOP = 200; const BAND_BOTTOM = 1510; const PAD = 40;
    const fit = Math.min(
      (W - 2 * PAD) / Math.max(1, maxX - minX),
      (BAND_BOTTOM - BAND_TOP) / Math.max(1, maxY - minY),
      1.2,
    );
    const shiftX = W / 2 - ((minX + maxX) / 2) * fit;
    const shiftY = (BAND_TOP + BAND_BOTTOM) / 2 - ((minY + maxY) / 2) * fit;
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        <g transform={`translate(${shiftX} ${shiftY}) scale(${fit})`}>
        {params.branches.map((b, i) => {
          const start = startAt + i * step;
          const a = seg(p, start, start + 0.14);
          if (a <= 0.001) return null;
          const cx = lerp(540, b.x, a); const cy = lerp(880, b.y, a);
          return (
            <g key={i}>
              <line x1={540} y1={880} x2={cx} y2={cy} stroke={BLUE} strokeWidth={11} strokeLinecap="round"
                opacity={0.8} />
              <g opacity={a} transform={`translate(${b.x} ${b.y}) scale(${lerp(0.6, 1, a)})`}>
                <rect x={-168} y={-58} width={336} height={116} rx={28} fill={PANEL} stroke={GOLD} strokeWidth={4} />
                {label(0, 18, b.label, 42)}
              </g>
            </g>
          );
        })}
        <g>
          <circle cx={540} cy={880} r={205} fill={GOLD} />
          {params.center.map((line, i) => (
            <text key={i} x={540} y={params.center.length === 1 ? 902 : 856 + i * 70} textAnchor="middle"
              fontSize={54} fontWeight={900} fill={NIGHT} fontFamily={FA} direction="rtl">{line}</text>
          ))}
        </g>
        </g>
      </svg>
    );
  };

// ---- 5. question and answer --------------------------------------------------
type AskParams = {
  question: string[];
  answer: { title: string; lines: string[]; note?: string };
  questionAt?: number; answerAt?: number;
};

const AskPage: React.FC<{ t: number; t0: number; t1: number; params: AskParams }> =
  ({ t, t0, t1, params }) => {
    const q0 = t0 + (params.questionAt ?? 0);
    const q = seg(t, q0, q0 + 0.8);
    const a = seg(t, t0 + (params.answerAt ?? 5.4), t0 + (params.answerAt ?? 5.4) + 0.8);
    // A card is as tall as its content, and the group of cards is centred in the band between the
    // chip and the caption. A card stretched to fill the band is a large empty box with a border
    // that draws the eye to the emptiness. The answer card joins the group on the same fade it
    // already used, so the pair settles with the voice and no timing value changes.
    const TOP = 200; const BOTTOM = 1510; const GAP = 40;
    const n = params.question.length;
    const m = params.answer.lines.length;
    const qH = 194 + (n - 1) * 84 + 60;
    const aH = 190 + (m - 1) * 74 + (params.answer.note ? 100 : 52);
    const groupH = qH + (GAP + aH) * a;
    const qY = (TOP + BOTTOM) / 2 - groupH / 2;
    const aY = qY + qH + GAP;
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        <g opacity={q}>
          <rect x={90} y={qY} width={900} height={qH} rx={40} fill={PANEL} stroke={GOLD} strokeWidth={5} />
          {label(540, qY + 102, 'سؤال', 40, GOLD)}
          {params.question.map((line, i) => (
            <text key={i} x={540} y={qY + 194 + i * 84} textAnchor="middle" fontSize={56}
              fontWeight={900} fill={WHITE} fontFamily={FA} direction="rtl">{line}</text>
          ))}
        </g>
        {a > 0.01 && (
          <g opacity={a} transform={`translate(0 ${(1 - a) * 24})`}>
            <rect x={90} y={aY} width={900} height={aH} rx={40} fill={PANEL2} stroke={GREEN} strokeWidth={5} />
            {label(540, aY + 100, params.answer.title, 38, GREEN)}
            {params.answer.lines.map((line, i) => (
              <text key={i} x={540} y={aY + 190 + i * 74} textAnchor="middle" fontSize={44} fontWeight={900}
                fill={LABEL} fontFamily={FA} direction="rtl">{line}</text>
            ))}
            {params.answer.note && (
              <text x={540} y={aY + 190 + (m - 1) * 74 + 56} textAnchor="middle" fontSize={34} fontWeight={700} fill={SECOND}
                fontFamily={FA} direction="rtl">{params.answer.note}</text>
            )}
          </g>
        )}
      </svg>
    );
  };

// ---- 6. states of matter: cells side by side, each with its own real matter ----
type Cell = { state: 'solid' | 'liquid' | 'gas'; label: string; sub?: string };
type StatesParams = { cells: Cell[]; startAt?: number; step?: number };

// A beaker outline, drawn once and reused by every state.
const StatesPage: React.FC<{ t: number; t0: number; t1: number; params: StatesParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const n = params.cells.length;
    const startAt = params.startAt ?? 0.03;
    const step = params.step ?? 0.12;
    const top = n >= 3 ? 300 : 330;
    const bottom = 1420;
    const cellH = Math.min(520, (bottom - top - (n - 1) * 40) / n);
    const TX = 716;                     // the label column: clear of the glass, right of centre
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        {params.cells.map((cell, i) => {
          const a = seg(p, startAt + i * step, startAt + i * step + 0.16);
          if (a <= 0.001) return null;
          const y = top + i * (cellH + 40);
          const gx = 140; const gy = y + 66; const gw = 268; const gh = cellH - 132;
          const iceW = 200; const iceH = 160;
          const iceY = gy + gh - 96;
          return (
            <g key={i} opacity={a} transform={`translate(0 ${(1 - a) * 22})`}>
              <rect x={70} y={y} width={940} height={cellH} rx={38} fill={PANEL} stroke={GOLD} strokeWidth={4} />
              {glass(gx, gy, gw, gh)}
              {cell.state === 'solid' && (
                <g>
                  {iceBlock(gx + gw / 2, iceY, iceW, iceH, t, i)}
                  {<Particles x={gx + gw / 2 - iceW / 2} y={iceY - iceH / 2} w={iceW} h={iceH} state="solid" t={t} />}
                </g>
              )}
              {cell.state === 'liquid' && (
                <g>
                  {waterBand(gx + 14, gw - 28, gy + gh * 0.4, gy + gh - 12, t, i * 1.3)}
                  {particles(gx + 8, gy + 10, gw - 16, gh - 20, 'liquid', t)}
                </g>
              )}
              {cell.state === 'gas' && (
                <g>
                  {particles(gx + 8, gy + 10, gw - 16, gh - 20, 'gas', t)}
                  {[0, 1, 2].map((k) => (
                    <path key={k} d={`M ${gx + 60 + k * 60} ${gy + gh - 40} C ${gx + 40 + k * 60} ${gy + gh * 0.6}, ${gx + 90 + k * 60} ${gy + gh * 0.4}, ${gx + 66 + k * 60} ${gy + 30}`}
                      fill="none" stroke={SECOND} strokeWidth={6} opacity={0.26} strokeLinecap="round" />
                  ))}
                </g>
              )}
              <text x={TX} y={y + cellH / 2 - (cell.sub ? 20 : -16)} textAnchor="middle" fontSize={56}
                fontWeight={900} fill={LABEL} fontFamily={FA} direction="rtl">{cell.label}</text>
              {cell.sub && (
                <text x={TX} y={y + cellH / 2 + 58} textAnchor="middle" fontSize={36} fontWeight={700}
                  fill={SECOND} fontFamily={FA} direction="rtl">{cell.sub}</text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

// ---- 7. one beaker on a heat plate, with a thermometer and steam -------------
type BeakerParams = {
  label?: string; sub?: string;
  ice?: Ramp; water?: Ramp; heat?: Ramp; steam?: Ramp;
};

const BeakerPage: React.FC<{ t: number; t0: number; t1: number; params: BeakerParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const tt = t - t0;
    const ice = val(params.ice, p, tt, 0);
    const water = val(params.water, p, tt, 0);
    const heat = val(params.heat, p, tt, 0);
    const steam = val(params.steam, p, tt, 0);
    const gx = 330; const gw = 400; const gy = 560; const gh = 620;
    const gBottom = gy + gh;
    const level = lerp(gBottom - 70, gy + gh * 0.38, water);
    const iceW = 250 * Math.max(ice, 0.001); const iceH = 210 * Math.max(ice, 0.001);
    const iceY = level - iceH * 0.34;
    // the thermometer: a tube with a bulb, the column following the heat
    const tx = 900; const tTop = 620; const tBot = 1120;
    const col = tBot - (tBot - tTop) * clamp(0.12 + 0.82 * heat);
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        {/* the heat plate */}
        <rect x={300} y={gBottom + 26} width={480} height={46} rx={20} fill={PANEL3} stroke={GOLD}
          strokeWidth={heat > 0.02 ? 6 : 3} opacity={0.55 + 0.45 * heat} />
        {heat > 0.02 && (
          <g opacity={heat}>
            <ellipse cx={540} cy={gBottom + 20} rx={260} ry={26} fill={GOLD2} opacity={0.18} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 320 + i * 88;
              const wob = Math.sin(t * 3 + i * 1.4) * 9;
              return <path key={i} d={`M ${x} ${gBottom + 22} C ${x - 16 + wob} ${gBottom - 30}, ${x + 16 + wob} ${gBottom - 76}, ${x + wob} ${gBottom - 124}`}
                fill="none" stroke={GOLD2} strokeWidth={7} opacity={0.65} strokeLinecap="round" />;
            })}
          </g>
        )}
        {/* the thermometer, its column rising with the heat */}
        <g>
          <rect x={tx - 22} y={tTop - 26} width={44} height={tBot - tTop + 52} rx={22} fill={PANEL}
            stroke={BLUE_L} strokeWidth={5} opacity={0.9} />
          <circle cx={tx} cy={tBot + 26} r={36} fill={PANEL} stroke={BLUE_L} strokeWidth={5} />
          <circle cx={tx} cy={tBot + 26} r={22} fill={heat > 0.35 ? GOLD : BLUE_L} />
          <rect x={tx - 11} y={col} width={22} height={tBot + 26 - col} rx={11}
            fill={heat > 0.35 ? GOLD : BLUE_L} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={tx + 24} y1={tTop + 40 + i * 120} x2={tx + 46} y2={tTop + 40 + i * 120}
              stroke={SECOND} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
          ))}
        </g>
        {/* the glass and what is in it */}
        {glass(gx, gy, gw, gh)}
        {water > 0.005 && waterBand(gx + 16, gw - 32, level, gBottom - 14, t)}
        {ice > 0.01 && iceBlock(gx + gw / 2, iceY, iceW, iceH, t)}
        {/* steam leaving the surface */}
        {steam > 0.02 && (
          <g opacity={steam}>
            {[0, 1, 2, 3].map((i) => {
              const x0 = gx + 90 + i * 74;
              const wob = Math.sin(t * 2.2 + i * 1.7) * 18;
              const rise = 30 + i * 26;
              return (
                <path key={i} d={`M ${x0} ${level - 30} C ${x0 - 30 + wob} ${level - 140}, ${x0 + 30 + wob} ${level - 220 - rise}, ${x0 + wob * 0.6} ${level - 330 - rise}`}
                  fill="none" stroke={SECOND} strokeWidth={9} opacity={0.5} strokeLinecap="round" />
              );
            })}
          </g>
        )}
        {params.label && (
          <g>
            <rect x={540 - 210} y={1330} width={420} height={88} rx={44} fill={PANEL} stroke={GOLD} strokeWidth={4} />
            {label(540, 1389, params.label, 46)}
          </g>
        )}
        {params.sub && (
          <text x={540} y={1462} textAnchor="middle" fontSize={36} fontWeight={700} fill={SECOND}
            fontFamily={FA} direction="rtl">{params.sub}</text>
        )}
      </svg>
    );
  };

// ---- 8. a flow of stages, each drawn as its own little object ----------------
type Icon = 'ice' | 'heat' | 'water' | 'steam' | 'cloud' | 'sun';
type FlowParams = { numbered?: boolean; nodes: { label: string; icon?: Icon; at?: number }[] };

// OBJECTS.icon is a component: call it as JSX, never as a function (a function call returns
// ReactNode | Promise<ReactNode>, which does not typecheck, and it skips React's hooks).
const IconArt = OBJECTS.icon;
const icon = (kind: Icon | undefined, cx: number, cy: number, t: number, _k?: number) =>
  <IconArt kind={kind} x={cx} y={cy} t={t} />;

const FlowPage: React.FC<{ t: number; t0: number; t1: number; params: FlowParams }> =
  ({ t, t0, t1, params }) => {
    const p = clamp((t - t0) / (t1 - t0));
    const n = params.nodes.length;
    const h = n <= 3 ? 210 : 170;
    const gap = n <= 3 ? 90 : 60;
    const blockH = n * h + (n - 1) * gap;
    const top = 960 - blockH / 2;
    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
        {params.nodes.map((node, i) => {
          const at = node.at ?? 0.04 + i * 0.2;
          const a = seg(p, at, at + 0.14);
          if (a <= 0.001) return null;
          const y = top + i * (h + gap);
          const nextA = seg(p, at + 0.1, at + 0.24);
          return (
            <g key={i}>
              <g opacity={a} transform={`translate(${(1 - a) * -26} 0)`}>
                <rect x={110} y={y} width={860} height={h} rx={36} fill={PANEL} stroke={GOLD} strokeWidth={4} />
                {params.numbered && (
                  <g>
                    <circle cx={196} cy={y + h / 2} r={38} fill={GOLD} />
                    {label(196, y + h / 2 + 15, String(i + 1), 40, NIGHT)}
                  </g>
                )}
                {node.icon && icon(node.icon, params.numbered ? 330 : 196, y + h / 2, t, i)}
                <text x={930} y={y + h / 2 + 16} textAnchor="start" fontSize={46}
                  fontWeight={900} fill={LABEL} fontFamily={FA} direction="rtl">{node.label}</text>
              </g>
              {i < n - 1 && nextA > 0.01 && (
                <g opacity={nextA}>
                  <line x1={540} y1={y + h + 10} x2={540} y2={y + h + gap - 16} stroke={GOLD} strokeWidth={8}
                    strokeLinecap="round" />
                  <path d={`M 540 ${y + h + gap - 4} L 518 ${y + h + gap - 28} L 562 ${y + h + gap - 28} Z`}
                    fill={GOLD} />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

// ---- 9. named pieces (the piece library) land in a follow-up patch -------------
// The `piece` page type will render { name, ...params } from src/dev/pieces.tsx. It is kept out of
// this patch until every piece renders; nine of ten do today, waterCycle does not yet.

export const PAGES: Record<string, React.FC<{ t: number; t0: number; t1: number; params: any }>> = {
  cycle: CyclePage as any,
  panels: PanelsPage as any,
  chain: ChainPage as any,
  mindmap: MindMapPage as any,
  ask: AskPage as any,
  states: StatesPage as any,
  beaker: BeakerPage as any,
  flow: FlowPage as any,
};
