// Scene vocabulary for the explanation renderer: colours, timing helpers, and the shared
// landscape (sky, sun, land, sea, river) plus its parts (vapour, a sea band, a label chip).
// Everything here is a pure function of t, so a frame can be reproduced from its timestamp alone.
import React from 'react';

export const W = 1080;
export const H = 1920;

// ---- approved night palette ------------------------------------------------
export const NIGHT = '#0E1428';      // background
export const PANEL = '#141C33';      // panels and cards on dark
export const PANEL2 = '#1A2340';     // deeper panel
export const PANEL3 = '#1F2742';     // deepest panel
export const GOLD = '#D98E4F';       // primary accent
export const GOLD2 = '#F6B93B';      // warm gold: the sun
export const LIGHT = '#F7EFE0';      // light card, the book sentence
export const CARD_INK = '#2E1F18';
export const WHITE = '#FFFFFF';
export const LABEL = '#F3E9D8';
export const SECOND = '#C9D2E8';
export const BLUE = '#4A6B9C';       // water: sea and river
export const BLUE_D = '#33507C';     // deep water
export const BLUE_L = '#8FB0DC';     // water surface, crests, droplets
export const GREEN = '#5AC8A5';      // rain
export const EARTH = '#7A4E2E';      // land
export const EARTH_L = '#A9713F';
export const CLOUD = '#F7EFE0';
export const CLOUD_H = '#4A6B9C';    // the cloud's heavy underside

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (p: number) => p * p * (3 - 2 * p);
export const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
export const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- measured narration: durations from the WAVs, 0.35 s between lines ----

export type Pt = { x: number; y: number };
export const bez = (p0: Pt, c1: Pt, c2: Pt, p1: Pt, u: number): Pt => {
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

export const Chip: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 46, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: PANEL, border: `2px solid ${GOLD}`, borderRadius: 999, padding: '12px 30px',
      fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 800, fontSize: 30, color: LABEL,
      boxShadow: '0 6px 18px rgba(0,0,0,0.35)' }}>{text}</div>
  </div>
);

// A column of vapour: a soft haze with puffs that grow near the water and fade as they climb.
export const Vapour: React.FC<{ t: number; cx: number; spread: number; from: number; to: number; amount: number }> =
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

export type WorldProps = {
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

export const World: React.FC<WorldProps> = ({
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

export const SeaBand: React.FC<{ x0: number; w: number; top: number; bottom: number; t: number; label?: string }> =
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

