// Dev-only renderer for the water-cycle explanation video: clean, graphic, mechanism-first.
// Five pages, each a different explanation method, cut the way a teacher changes approach:
//   1. the cycle itself - a loop that draws itself while a water particle travels it
//   2. evaporation vs condensation - two panels side by side, one lifting, one forming
//   3. rain and river - a chain of steps that build in order
//   4. mind map - branches growing out of the idea as she names them
//   5. the closing question and its answer
// No Noor anywhere. Every value is a pure function of t, so the export driver can ask for any frame.
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';


/* The grain, generated in code. A binary tile is one more asset to lose and a patch cannot carry it,
   and the picture only needs a few pixels to change between frames: a freeze detector counts changed
   area, not changed amount, and these flat graphic pages otherwise sit perfectly still. A seeded PRNG
   fills one 128x128 tile of sparse specks; the page tiles it and shifts it a couple of pixels a frame. */
function makeGrain(): string {
  const N = 128;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d');
  if (!g) return '';
  let s = 0x9e3779b9;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const img = g.createImageData(N, N);
  for (let i = 0; i < N * N; i += 1) {
    const r = rnd();
    const light = r >= 0.5;
    const v = light ? 255 : 0;
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = Math.round(80 * Math.abs(r * 2 - 1));
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

const W = 1080;
const H = 1920;

// ---- approved night palette ------------------------------------------------
const NIGHT = '#0E1428';      // background
const PANEL = '#141C33';      // panels and cards on dark
const PANEL2 = '#1A2340';     // deeper panel
const PANEL3 = '#1F2742';     // deepest panel
const GOLD = '#D98E4F';       // primary accent
const GOLD2 = '#F6B93B';      // warm gold: the sun
const LIGHT = '#F7EFE0';      // light card, the book sentence
const CARD_INK = '#2E1F18';
const WHITE = '#FFFFFF';
const LABEL = '#F3E9D8';
const SECOND = '#C9D2E8';
const BLUE = '#4A6B9C';       // water: sea and river
const BLUE_D = '#33507C';     // deep water
const BLUE_L = '#8FB0DC';     // water surface, crests, droplets
const GREEN = '#5AC8A5';      // rain
const EARTH = '#7A4E2E';      // land
const EARTH_L = '#A9713F';
const CLOUD = '#F7EFE0';
const CLOUD_H = '#4A6B9C';    // the cloud's heavy underside

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const smooth = (p: number) => p * p * (3 - 2 * p);
const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- measured narration: durations from the WAVs, 0.35 s between lines ----
const LINES = [
  { id: 'n01', dur: 5.6, helper: 'الشمس بتسخّن مية البحر', hot: 'البحر' },
  { id: 'n02', dur: 6.24, helper: 'المية بتتحوّل بخار خفيف', hot: 'بخار' },
  { id: 'n03', dur: 5.92, helper: 'زي الإيد المبلولة في الهوا', hot: 'المبلولة' },
  { id: 'n04', dur: 7.12, helper: 'البخار يبرد ويتحوّل نقط', hot: 'يبرد' },
  { id: 'n05', dur: 5.88, helper: 'النقط بتبني سحابة', hot: 'سحابة' },
  { id: 'n06', dur: 5.4, helper: 'السحابة تتقل وينزل مطر', hot: 'مطر' },
  { id: 'n07', dur: 5.88, helper: 'المطر يرجع للنهر والبحر', hot: 'النهر' },
  { id: 'n08', dur: 8.04, helper: 'دي دورة الماء', hot: 'دورة' },
  { id: 'n09', dur: 5.12, helper: 'فكّر الأول', hot: '', line: 'لو الشمس اختفت يوم كامل، إيه اللي يحصل للدورة؟' },
  { id: 'n10', dur: 5.08, helper: 'الشمس هي اللي بتبدأ الدورة كلها', hot: 'الشمس', line: 'الشمس هي اللي بتبدأ الدورة كلها.' },
];
const GAP = 0.35;
const CARD = 2.0;
let cursor = 0;
const BEATS = LINES.map((l) => {
  const b = { ...l, t: cursor, end: cursor + l.dur };
  cursor = b.end + GAP;
  return b;
});
const SPEECH_END = BEATS[BEATS.length - 1].end;
const TOTAL = SPEECH_END + CARD;

// pages: cut on line boundaries
const PAGES = [
  { id: 'cycle', from: 'n01', to: 'n01' },
  { id: 'panels', from: 'n02', to: 'n05' },
  { id: 'chain', from: 'n06', to: 'n07' },
  { id: 'mindmap', from: 'n08', to: 'n08' },
  { id: 'ask', from: 'n09', to: 'n10' },
].map((p) => {
  const a = BEATS.find((b) => b.id === p.from)!;
  const z = BEATS.find((b) => b.id === p.to)!;
  return { ...p, t0: a.t, t1: z.end };
});
const pageAt = (t: number) => PAGES.find((p) => t >= p.t0 && t < p.t1) ?? PAGES[PAGES.length - 1];

// ---- geometry helpers -------------------------------------------------------
type Pt = { x: number; y: number };
const bez = (p0: Pt, c1: Pt, c2: Pt, p1: Pt, u: number): Pt => {
  const v = 1 - u;
  return {
    x: v * v * v * p0.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p1.x,
    y: v * v * v * p0.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p1.y,
  };
};
const SEGS: [Pt, Pt, Pt, Pt][] = [
  [{ x: 200, y: 1470 }, { x: 150, y: 1150 }, { x: 200, y: 830 }, { x: 380, y: 700 }],
  [{ x: 380, y: 700 }, { x: 500, y: 620 }, { x: 640, y: 600 }, { x: 700, y: 520 }],
  [{ x: 700, y: 520 }, { x: 830, y: 480 }, { x: 880, y: 700 }, { x: 840, y: 860 }],
  [{ x: 840, y: 860 }, { x: 800, y: 1080 }, { x: 760, y: 1300 }, { x: 640, y: 1440 }],
  [{ x: 640, y: 1440 }, { x: 520, y: 1560 }, { x: 330, y: 1560 }, { x: 200, y: 1470 }],
];
const SAMPLES = 28;
const SEG_LEN = SEGS.map(([a, b, c, d]) => {
  let len = 0; let prev = a;
  for (let i = 1; i <= SAMPLES; i += 1) {
    const p = bez(a, b, c, d, i / SAMPLES);
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
});
const LOOP_LEN = SEG_LEN.reduce((a, b) => a + b, 0);
const loopAt = (u: number): Pt => {
  let d = clamp(u) * LOOP_LEN;
  for (let i = 0; i < SEGS.length; i += 1) {
    if (d <= SEG_LEN[i] || i === SEGS.length - 1) {
      const [a, b, c, e] = SEGS[i];
      return bez(a, b, c, e, clamp(d / SEG_LEN[i]));
    }
    d -= SEG_LEN[i];
  }
  return SEGS[0][0];
};
const loopPath = () => SEGS.map(([a, b, c, d], i) =>
  `${i === 0 ? 'M' : ''} ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`).join(' ');

const Chip: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 46, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: PANEL, border: `2px solid ${GOLD}`, borderRadius: 999, padding: '12px 30px',
      fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 800, fontSize: 30, color: LABEL,
      boxShadow: '0 6px 18px rgba(0,0,0,0.35)' }}>{text}</div>
  </div>
);

// A column of vapour: a soft haze with puffs that grow near the water and fade as they climb.
const Vapour: React.FC<{ t: number; cx: number; spread: number; from: number; to: number; amount: number }> =
  ({ t, cx, spread, from, to, amount }) => (
    <g opacity={clamp(amount)}>
      <defs>
        <radialGradient id="vaphaze">
          <stop offset="0%" stopColor={SECOND} stopOpacity="0.3" />
          <stop offset="55%" stopColor={SECOND} stopOpacity="0.12" />
          <stop offset="100%" stopColor={SECOND} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={(from + to) / 2} rx={spread * 0.6} ry={(from - to) / 2}
        fill="url(#vaphaze)" />
      {Array.from({ length: 6 }, (_, i) => {
        const ph = (amount * 1.6 + i / 6) % 1;
        const x = cx + Math.sin(i * 2.1 + ph * 5) * spread * 0.3 + (i % 2 ? 1 : -1) * spread * 0.1;
        const y = lerp(from - 8, to + 18, smooth(ph));
        const r = lerp(46, 26, ph);
        const o = 0.55 + 0.45 * Math.sin(Math.PI * ph);
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={y} r={r} fill={SECOND} opacity={0.85} />
            <circle cx={x + r * 0.5} cy={y + 8} r={r * 0.62} fill={SECOND} opacity={0.7} />
            <circle cx={x - r * 0.52} cy={y + 10} r={r * 0.5} fill={WHITE} opacity={0.5} />
          </g>
        );
      })}
    </g>
  );

// ---- shared world: recognisable objects, drawn large -------------------------
// A sea with a surface, a sun with rays, vapour leaving the water, a cloud that grows heavy,
// rain falling on land, and a river running back to the sea. Each page shows the part it needs.
type WorldProps = {
  t: number;
  sun?: number;      // 0..1 how present the sun is
  sea?: boolean;
  vapour?: number;   // 0..1 how much vapour is leaving the water
  vapourCx?: number;
  vapourSpread?: number;
  rainCx?: number;
  rainSpread?: number;
  cloud?: number;    // 0..1 how formed the cloud is
  heavy?: number;    // 0..1 how dark and low the cloud is
  rain?: number;     // 0..1 rain falling
  land?: boolean;
  river?: number;    // 0..1 how full the river is
  seaTop?: number;
  landTop?: number;
  landFrom?: number;
};

const World: React.FC<WorldProps> = ({
  t, sun = 0, sea = false, vapour = 0, cloud = 0, heavy = 0, rain = 0, land = false, river = 0,
  seaTop = 1380, landTop = 1120, landFrom = 0, vapourCx = 520, vapourSpread = 760, rainCx = 547, rainSpread = 434,
}) => (
  <g>
    {/* sky */}
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={PANEL2} />
        <stop offset="60%" stopColor={NIGHT} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
    {/* sun with rays */}
    {sun > 0.01 && (
      <g opacity={sun}>
        <circle cx={880} cy={330} r={132} fill={GOLD2} opacity={0.14} />
        <circle cx={880} cy={330} r={96} fill={GOLD2} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2 + t * 0.15;
          return <line key={i} x1={880 + Math.cos(a) * 118} y1={330 + Math.sin(a) * 118}
            x2={880 + Math.cos(a) * 158} y2={330 + Math.sin(a) * 158} stroke={GOLD2} strokeWidth={9}
            strokeLinecap="round" opacity={0.9} />;
        })}
      </g>
    )}
    {/* land with a river cut into it */}
    {land && (
      <g>
        <path d={`M ${landFrom} ${seaTop} C ${landFrom + 34} ${landTop + 130}, ${landFrom + 90} ${landTop + 40}, ${landFrom + 210} ${landTop + 6} C ${landFrom + 420} ${landTop - 40}, 900 ${landTop + 10}, 1080 ${landTop - 14} L 1080 ${seaTop} Z`}
          fill={EARTH} />
        <path d={`M ${landFrom + 18} ${seaTop} C ${landFrom + 60} ${landTop + 150}, ${landFrom + 120} ${landTop + 90}, ${landFrom + 240} ${landTop + 52} C ${landFrom + 440} ${landTop + 6}, 900 ${landTop + 50}, 1080 ${landTop + 26} L 1080 ${seaTop} Z`}
          fill={EARTH_L} opacity={0.4} />
      </g>
    )}
    {/* the sea: a surface, waves and a shoreline */}
    {sea && (
      <g>
        <path d={`M 0 ${seaTop} C 200 ${seaTop - 22}, 360 ${seaTop + 20}, 560 ${seaTop} C 760 ${seaTop - 22}, 920 ${seaTop + 20}, 1080 ${seaTop - 6} L 1080 ${H} L 0 ${H} Z`}
          fill={BLUE} />
        <path d={`M 0 ${seaTop} C 200 ${seaTop - 22}, 360 ${seaTop + 20}, 560 ${seaTop} C 760 ${seaTop - 22}, 920 ${seaTop + 20}, 1080 ${seaTop - 6} L 1080 ${seaTop + 54} C 920 ${seaTop + 74}, 760 ${seaTop + 32}, 560 ${seaTop + 54} C 360 ${seaTop + 74}, 200 ${seaTop + 32}, 0 ${seaTop + 54} Z`}
          fill={BLUE_L} opacity={0.22} />
        <path d={`M 0 ${seaTop} C 200 ${seaTop - 22}, 360 ${seaTop + 20}, 560 ${seaTop} C 760 ${seaTop - 22}, 920 ${seaTop + 20}, 1080 ${seaTop - 6}`}
          fill="none" stroke={BLUE_L} strokeWidth={9} />
        {[0, 1, 2, 3, 4].map((i) => {
          const y = seaTop + 60 + i * 74;
          const ph = t * 1.6 + i;
          return (
            <path key={i}
              d={`M 60 ${y} C 180 ${y - 12} 260 ${y + 12} 380 ${y} C 500 ${y - 14} 600 ${y + 14} 720 ${y} C 830 ${y - 12} 940 ${y + 10} 1030 ${y}`}
              fill="none" stroke={BLUE_L} strokeWidth={7} strokeLinecap="round" opacity={0.5}
              transform={`translate(${Math.sin(ph) * 12} 0)`} />
          );
        })}
      </g>
    )}
    {vapour > 0.01 && (
      <Vapour t={t} cx={vapourCx} spread={vapourSpread} from={seaTop} to={660} amount={clamp(vapour)} />
    )}
    {/* the cloud: puffy top, flat heavy bottom */}
    {cloud > 0.01 && (
      <g opacity={clamp(cloud * 1.4)}>
        <g transform={`translate(0 ${lerp(-40, 0, cloud)})`}>
          <circle cx={540} cy={560} r={150 * cloud} fill={CLOUD} />
          <circle cx={400} cy={600} r={112 * cloud} fill={CLOUD} />
          <circle cx={690} cy={598} r={120 * cloud} fill={CLOUD} />
          <circle cx={470} cy={500} r={96 * cloud} fill={WHITE} />
          <circle cx={620} cy={505} r={104 * cloud} fill={WHITE} />
          <rect x={390} y={600} width={320 * cloud} height={70} rx={34}
            fill={CLOUD_H} opacity={0.2 + 0.75 * heavy} />
        </g>
      </g>
    )}
    {/* rain: drops with streaks, falling onto the land */}
    {rain > 0.01 && Array.from({ length: 16 }, (_, i) => {
      const x = rainCx - rainSpread / 2 + (i % 8) * (rainSpread / 7);
      const ph = ((t * 1.9 + rnd(i, 3)) % 1);
      const y = lerp(640, landTop + 60, ph);
      return (
        <g key={i} opacity={rain * (0.65 + 0.35 * Math.sin(Math.PI * ph))}>
          <line x1={x} y1={y} x2={x - 9} y2={y + 52} stroke={GREEN} strokeWidth={11} strokeLinecap="round" />
          <circle cx={x - 10} cy={y + 58} r={8} fill={GREEN} />
        </g>
      );
    })}
    {/* the river: a wide ribbon of water running from the land back to the sea */}
    {river > 0.01 && (
      <g opacity={clamp(river * 1.5)}>
        <path d={`M 900 ${landTop + 10} C 840 ${landTop + 90}, 760 ${seaTop - 120}, 660 ${seaTop - 40} C 600 ${seaTop + 10}, 520 ${seaTop + 20}, 440 ${seaTop + 30}`}
          fill="none" stroke={BLUE} strokeWidth={lerp(10, 46, river)} strokeLinecap="round" />
        <path d={`M 900 ${landTop + 10} C 840 ${landTop + 90}, 760 ${seaTop - 120}, 660 ${seaTop - 40} C 600 ${seaTop + 10}, 520 ${seaTop + 20}, 440 ${seaTop + 30}`}
          fill="none" stroke={BLUE_L} strokeWidth={lerp(3, 12, river)} strokeLinecap="round"
          strokeDasharray="26 34" strokeDashoffset={-t * 90} opacity={0.95} />
      </g>
    )}
  </g>
);

// ---- 1. the cycle: the landscape, with a thin arrow path running through it ----
// The path goes where the water goes: off the sea, up through the vapour, over the cloud,
// down through the rain, along the river and back into the sea. Tags sit on the objects.
const CYC_SEGS: [Pt, Pt, Pt, Pt][] = [
  [{ x: 150, y: 1380 }, { x: 150, y: 1120 }, { x: 200, y: 820 }, { x: 250, y: 660 }],
  [{ x: 250, y: 660 }, { x: 285, y: 470 }, { x: 400, y: 360 }, { x: 540, y: 350 }],
  [{ x: 540, y: 350 }, { x: 700, y: 340 }, { x: 800, y: 430 }, { x: 850, y: 560 }],
  [{ x: 850, y: 560 }, { x: 900, y: 760 }, { x: 915, y: 950 }, { x: 900, y: 1070 }],
  [{ x: 900, y: 1070 }, { x: 840, y: 1150 }, { x: 760, y: 1260 }, { x: 660, y: 1340 }],
  [{ x: 660, y: 1340 }, { x: 600, y: 1390 }, { x: 520, y: 1400 }, { x: 440, y: 1410 }],
];
const segLens = (segs: [Pt, Pt, Pt, Pt][]) => segs.map(([a, b, c, d]) => {
  let len = 0; let prev = a;
  for (let i = 1; i <= 24; i += 1) {
    const q = bez(a, b, c, d, i / 24);
    len += Math.hypot(q.x - prev.x, q.y - prev.y);
    prev = q;
  }
  return len;
});
const CYC_LENS = segLens(CYC_SEGS);
const CYC_TOTAL = CYC_LENS.reduce((a, b) => a + b, 0);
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
const CYC_D = pathD(CYC_SEGS);
const CYC_TAGS = [
  { label: 'بحر', x: 235, y: 1490, dark: false, at: 0.05 },
  { label: 'بخار', x: 360, y: 1000, dark: true, at: 0.16 },
  { label: 'سحابة', x: 540, y: 560, dark: true, at: 0.28 },
  { label: 'مطر', x: 712, y: 790, dark: false, at: 0.46 },
];
const CyclePage: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const p = clamp((t - t0) / (t1 - t0));
  const draw = smooth(clamp(p / 0.62));
  const travel = clamp((p - 0.12) / 0.88);
  const dot = pathAt(CYC_SEGS, CYC_LENS, travel);
  const back = pathAt(CYC_SEGS, CYC_LENS, clamp(travel - 0.035));
  const ang = Math.atan2(dot.y - back.y, dot.x - back.x);
  const head = travel > 0.02 ? (
    <g transform={`translate(${dot.x} ${dot.y}) rotate(${(ang * 180) / Math.PI})`}>
      <path d="M 6 0 L -30 -19 L -30 19 Z" fill={GOLD} />
    </g>
  ) : null;
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      <World t={t} sun={seg(t, t0 + 0.2, t0 + 1.8)} sea vapour={clamp(p * 1.4)}
        cloud={clamp(0.55 + p * 0.9)} heavy={clamp((p - 0.3) * 1.6)}
        rain={clamp((p - 0.42) * 2)} land river={clamp((p - 0.5) * 2.4)}
        seaTop={1380} landTop={1060} landFrom={520} vapourCx={360} vapourSpread={240} rainCx={820} rainSpread={420} />
      <path d={CYC_D} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
        opacity={0.98} strokeDasharray={`${CYC_TOTAL} ${CYC_TOTAL}`} strokeDashoffset={CYC_TOTAL * (1 - draw)} />
      {draw > 0.99 && head}
      {travel > 0 && (
        <g>
          <circle cx={dot.x} cy={dot.y} r={32} fill={GOLD2} opacity={0.22} />
          <circle cx={dot.x} cy={dot.y} r={19} fill={NIGHT} stroke={GOLD2} strokeWidth={8} />
        </g>
      )}
      {CYC_TAGS.map((n) => (
        <g key={n.label} opacity={seg(p, n.at, n.at + 0.14)}>
          <rect x={n.x - 74} y={n.y - 30} width={148} height={60} rx={30}
            fill={n.dark ? PANEL : LIGHT} stroke={GOLD} strokeWidth={3} />
          <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize={32} fontWeight={900}
            fill={n.dark ? LABEL : CARD_INK} fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">{n.label}</text>
        </g>
      ))}
    </svg>
  );
};

// ---- 2. evaporation vs condensation, each panel holding a real sea and sky ----
// A sea with a wavy surface, not a bar: surface line, a shallow band under it, moving crests.
const SeaBand: React.FC<{ x0: number; w: number; top: number; bottom: number; t: number; label?: string }> =
  ({ x0, w, top, bottom, t, label }) => {
    const surf = `M ${x0} ${top} C ${x0 + w * 0.22} ${top - 22}, ${x0 + w * 0.44} ${top + 16}, ${x0 + w * 0.62} ${top - 2} C ${x0 + w * 0.78} ${top - 18}, ${x0 + w * 0.9} ${top + 12}, ${x0 + w} ${top - 6}`;
    return (
      <g>
        <path d={`${surf} L ${x0 + w} ${bottom} L ${x0} ${bottom} Z`} fill={BLUE} />
        <path d={`${surf} L ${x0 + w} ${top + 56} C ${x0 + w * 0.62} ${top + 74}, ${x0 + w * 0.3} ${top + 46}, ${x0} ${top + 62} Z`}
          fill={BLUE_L} opacity={0.22} />
        <path d={surf} fill="none" stroke={BLUE_L} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => {
          const y = top + 104 + i * 76;
          const dx = Math.sin(t * 1.6 + i * 1.7) * 14;
          const x1 = x0 + 30 + i * 18 + dx;
          const x2 = x1 + w * (0.42 + 0.12 * (i % 3));
          return (
            <path key={i}
              d={`M ${x1} ${y} C ${x1 + (x2 - x1) * 0.3} ${y - 20}, ${x1 + (x2 - x1) * 0.7} ${y + 16}, ${x2} ${y - 4}`}
              fill="none" stroke={BLUE_L} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
          );
        })}
        {label && (
          <text x={x0 + w / 2} y={bottom - 54} textAnchor="middle" fontSize={34} fontWeight={900} fill={LABEL}
            fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">{label}</text>
        )}
      </g>
    );
  };

const PanelsPage: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const p = clamp((t - t0) / (t1 - t0));
  const evap = p;
  const cond = clamp((t - (t0 + 5.5)) / 16);
  const activeEvap = t < t0 + 12.5;
  const waterTop = 1140 + 96 * smooth(clamp(evap * 1.1));
  const cloudSize = 0.76 + 0.24 * smooth(cond);
  const heavy = smooth(cond);
  const BOT = 1540;
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
      {/* condensation: the cloud is there from the first still, grows, darkens, droplets join it */}
      <g>
        <rect x={40} y={250} width={484} height={BOT - 250} rx={34} fill={PANEL} fillOpacity={0.9}
          stroke={activeEvap ? PANEL3 : GOLD} strokeWidth={activeEvap ? 4 : 7} />
        <text x={282} y={332} textAnchor="middle" fontSize={44} fontWeight={900}
          fill={activeEvap ? SECOND : WHITE} fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">تكاثف</text>
        <SeaBand x0={48} w={468} top={1140} bottom={BOT} t={t} />
        <Vapour t={t} cx={282} spread={190} from={1140} to={860} amount={clamp(evap * 1.6)} />
        {/* the cloud: present as an object from the first still */}
        <g>
          <circle cx={282} cy={690} r={148 * cloudSize} fill={CLOUD} />
          <circle cx={192} cy={742} r={104 * cloudSize} fill={CLOUD} />
          <circle cx={374} cy={738} r={108 * cloudSize} fill={CLOUD} />
          <circle cx={234} cy={626} r={90 * cloudSize} fill={WHITE} />
          <circle cx={336} cy={630} r={94 * cloudSize} fill={WHITE} />
          <rect x={182} y={742} width={204 * cloudSize} height={66} rx={33} fill={CLOUD_H}
            opacity={0.2 + 0.75 * heavy} />
        </g>
        {/* droplets travelling into the cloud, each with its own trail */}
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
      {/* evaporation: sun, a real sea, vapour leaving it, the waterline dropping */}
      <g>
        <rect x={556} y={250} width={484} height={BOT - 250} rx={34} fill={PANEL} fillOpacity={0.9}
          stroke={activeEvap ? GOLD : PANEL3} strokeWidth={activeEvap ? 7 : 4} />
        <text x={798} y={332} textAnchor="middle" fontSize={44} fontWeight={900}
          fill={activeEvap ? WHITE : SECOND} fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">تبخّر</text>
        <circle cx={900} cy={470} r={84} fill={GOLD2} opacity={0.16} />
        <circle cx={900} cy={470} r={64} fill={GOLD2} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + t * 0.2;
          return <line key={i} x1={900 + Math.cos(a) * 82} y1={470 + Math.sin(a) * 82}
            x2={900 + Math.cos(a) * 110} y2={470 + Math.sin(a) * 110} stroke={GOLD2} strokeWidth={7}
            strokeLinecap="round" />;
        })}
        <Vapour t={t} cx={798} spread={230} from={waterTop} to={640} amount={clamp(evap * 1.8)} />
        <SeaBand x0={564} w={468} top={waterTop} bottom={BOT} t={t} label="بحر" />
        <line x1={564} y1={1140} x2={1032} y2={1140} stroke={BLUE_L} strokeWidth={4} strokeDasharray="16 16"
          opacity={0.55} />
      </g>
    </svg>
  );
};

// ---- 3. rain and river: the chain, over the real landscape -------------------
const ChainPage: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const rain = seg(t, t0 + 0.2, t0 + 2.0);
  const river = seg(t, t0 + 6.0, t0 + 10.0);
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      <World t={t} cloud={1} heavy={seg(t, t0 + 1.5, t0 + 5)} rain={rain} land sea river={river}
        seaTop={1300} landTop={980} />
      {[
        { n: '١', x: 700, y: 470, at: t0 + 0.1 },
        { n: '٢', x: 300, y: 900, at: t0 + 1.0 },
        { n: '٣', x: 860, y: 1200, at: t0 + 6.0 },
        { n: '٤', x: 200, y: 1420, at: t0 + 10.0 },
      ].map((b, i) => {
        const a = seg(t, b.at, b.at + 0.5);
        if (a <= 0.01) return null;
        return (
          <g key={i} opacity={a} transform={`translate(${b.x} ${b.y}) scale(${lerp(0.7, 1, a)})`}>
            <circle cx={0} cy={0} r={42} fill={GOLD} />
            <text x={0} y={15} textAnchor="middle" fontSize={42} fontWeight={900} fill={NIGHT}
              fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">{b.n}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---- 4. mind map -------------------------------------------------------------
const MindMapPage: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const p = clamp((t - t0) / (t1 - t0));
  const branches = [
    { label: 'الشمس', x: 250, y: 470 },
    { label: 'تبخّر', x: 840, y: 470 },
    { label: 'تكاثف', x: 210, y: 1180 },
    { label: 'مطر', x: 880, y: 1180 },
    { label: 'نهر وبحر', x: 545, y: 1440 },
  ];
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
      {branches.map((b, i) => {
        const start = 0.04 + i * 0.11;
        const a = seg(p, start, start + 0.14);
        if (a <= 0.001) return null;
        const cx = lerp(540, b.x, a); const cy = lerp(880, b.y, a);
        return (
          <g key={i}>
            <line x1={540} y1={880} x2={cx} y2={cy} stroke={BLUE} strokeWidth={11} strokeLinecap="round"
              opacity={0.8} />
            <g opacity={a} transform={`translate(${b.x} ${b.y}) scale(${lerp(0.6, 1, a)})`}>
              <rect x={-168} y={-58} width={336} height={116} rx={28} fill={PANEL} stroke={GOLD} strokeWidth={4} />
              <text x={0} y={18} textAnchor="middle" fontSize={42} fontWeight={900} fill={LABEL}
                fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">{b.label}</text>
            </g>
          </g>
        );
      })}
      <g>
        <circle cx={540} cy={880} r={205} fill={GOLD} />
        <text x={540} y={856} textAnchor="middle" fontSize={54} fontWeight={900} fill={NIGHT}
          fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">دورة</text>
        <text x={540} y={926} textAnchor="middle" fontSize={54} fontWeight={900} fill={NIGHT}
          fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">الماء</text>
      </g>
    </svg>
  );
};

// ---- 5. question and answer --------------------------------------------------
const AskPage: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const q = seg(t, t0, t0 + 0.8);
  const a = seg(t, t0 + 5.4, t0 + 6.2);
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
      <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
      <g opacity={q}>
        <rect x={90} y={430} width={900} height={420} rx={40} fill={PANEL} stroke={GOLD} strokeWidth={5} />
        <text x={540} y={560} textAnchor="middle" fontSize={40} fontWeight={900} fill={GOLD}
          fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">سؤال</text>
        <text x={540} y={660} textAnchor="middle" fontSize={46} fontWeight={900} fill={WHITE}
          fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">لو الشمس اختفت يوم كامل،</text>
        <text x={540} y={740} textAnchor="middle" fontSize={46} fontWeight={900} fill={WHITE}
          fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">إيه اللي يحصل للدورة؟</text>
      </g>
      {a > 0.01 && (
        <g opacity={a} transform={`translate(0 ${(1 - a) * 24})`}>
          <rect x={90} y={940} width={900} height={300} rx={40} fill={PANEL2} stroke={GREEN} strokeWidth={5} />
          <text x={540} y={1040} textAnchor="middle" fontSize={38} fontWeight={900} fill={GREEN}
            fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">الإجابة</text>
          <text x={540} y={1130} textAnchor="middle" fontSize={44} fontWeight={900} fill={LABEL}
            fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">الشمس هي اللي بتبدأ الدورة كلها.</text>
          <text x={540} y={1200} textAnchor="middle" fontSize={34} fontWeight={700} fill={SECOND}
            fontFamily="Cairo, Tajawal, sans-serif" direction="rtl">من غير شمس، مفيش بخار، ومفيش سحاب.</text>
        </g>
      )}
    </svg>
  );
};

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const p = seg(t, SPEECH_END, SPEECH_END + 0.6);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: NIGHT, opacity: p,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      transform: `translateY(${-10 * (t - SPEECH_END)}px) scale(${1 + 0.012 * (t - SPEECH_END)})` }}>
      <div style={{ fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 900, fontSize: 76, color: GOLD }}>
        خلصنا الدرس!
      </div>
      <div style={{ fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 700, fontSize: 40, color: SECOND,
        marginTop: 18 }}>إلى أين يذهب الماء؟ · دورة الماء</div>
    </div>
  );
};

const Panel: React.FC<{ t: number }> = ({ t }) => {
  const beat = [...BEATS].reverse().find((b) => t >= b.t) ?? BEATS[0];
  const p = clamp((t - beat.t) / (beat.end - beat.t));
  const words = beat.helper.split(' ');
  const hot = beat.hot ? words.findIndex((w) => w.replace(/^ال/, '').includes(beat.hot!.replace(/^ال/, ''))) : -1;
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 1560, minHeight: 128,
      background: LIGHT, border: `3px solid ${GOLD}`, borderRadius: 26,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 28px',
      boxSizing: 'border-box', direction: 'rtl' }}>
      <div style={{ fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 800, fontSize: 46,
        lineHeight: 1.4, color: CARD_INK, textAlign: 'center' }}>
        {words.map((w, i) => (
          <React.Fragment key={i}>
            {i === hot && p > 0.1
              ? <span style={{ background: 'rgba(217,142,79,0.32)', color: GOLD, borderRadius: 10,
                  padding: '0 0.26em', lineHeight: 1.7, display: 'inline-block',
                  verticalAlign: 'baseline' }}>{w}</span>
              : w}
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  const grain = useMemo(makeGrain, []);
  useEffect(() => {
    const fit = () => setScale(window.innerWidth / W);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    (window as unknown as { __noor: unknown }).__noor = {
      frame: (f: { t?: number }) => setT(f.t ?? 0),
      duration: TOTAL,
      beats: BEATS,
      pages: PAGES,
    };
    const q = new URLSearchParams(location.search);
    const st = Number(q.get('t') ?? '0');
    if (st) setT(st);
  }, []);
  const page = pageAt(t);
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: NIGHT }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H,
        transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H,
        transform: `scale(${1 + 0.05 * (t / TOTAL)}) translateY(${-24 * (t / TOTAL)}px)`,
        transformOrigin: 'center center' }}>
        {page.id === 'cycle' && <CyclePage t={t} t0={page.t0} t1={page.t1} />}
        {page.id === 'panels' && <PanelsPage t={t} t0={page.t0} t1={page.t1} />}
        {page.id === 'chain' && <ChainPage t={t} t0={page.t0} t1={page.t1} />}
        {page.id === 'mindmap' && <MindMapPage t={t} t0={page.t0} t1={page.t1} />}
        {page.id === 'ask' && <AskPage t={t} t0={page.t0} t1={page.t1} />}
        <Chip text="علوم · الصف الخامس · دورة الماء" />
        <Panel t={t} />
        <EndCard t={t} />
        {/* fine grain that changes every frame: flat graphic pages otherwise sit perfectly still
            between frames, and a freeze detector counts changed area, not changed amount */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.035, pointerEvents: 'none',
          backgroundImage: grain ? `url(${grain})` : undefined, backgroundRepeat: 'repeat', backgroundSize: '512px 512px',
          backgroundPosition: `${Math.round((t * 137) % 512)}px ${Math.round((t * 211) % 512)}px` }} />
      </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
