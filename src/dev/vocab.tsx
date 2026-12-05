// The visual system: one palette, one set of primitives, one set of composition rules.
// Every page in every lesson is built from what is in this file. Nothing here knows about a
// lesson, and no page is allowed to invent a colour or hand-draw a shape of its own.
//
// layer 1 (this file)  palette + math + primitives + composition rules
// layer 2 (scene.tsx)  the landscape: sky, sun, land, sea, river, vapour
// layer 3 (pages.tsx)  page types, each a composition of primitives with timing
// layer 4 (cycle.tsx)  the player: chip, caption card, end card, grain, plan resolution
import React from 'react';

export const W = 1080;
export const H = 1920;

// ---- palette: one source of truth -------------------------------------------
// name          hex        what it is for
export const PALETTE = {
  night:      { hex: '#0E1428', use: 'background, the whole ground of every page' },
  panel:      { hex: '#141C33', use: 'panels, cards and chips sitting on the dark ground' },
  panel2:     { hex: '#1A2340', use: 'a deeper panel: the answer card, the sky gradient top' },
  panel3:     { hex: '#1F2742', use: 'the deepest panel: the heat plate, inactive borders' },
  gold:       { hex: '#D98E4F', use: 'the accent: the cycle arc, card border, highlights, numbers' },
  sun:        { hex: '#F6B93B', use: 'the sun, its rays, heat: the warm light itself' },
  water:      { hex: '#4A6B9C', use: 'water body: the sea, the river, the water in a glass' },
  waterDeep:  { hex: '#33507C', use: 'water in shadow, and particles seen inside a solid' },
  waterLight: { hex: '#8FB0DC', use: 'water surface, crests, droplets, the glass outline' },
  rain:       { hex: '#5AC8A5', use: 'rain, and the green of an answer card' },
  earth:      { hex: '#7A4E2E', use: 'land, rock, soil' },
  earthLight: { hex: '#A9713F', use: 'the lit top of the land' },
  cloud:      { hex: '#F7EFE0', use: 'cloud body (the same cream as the card)' },
  cloudHeavy: { hex: '#4A6B9C', use: 'the underside of a cloud when it is heavy with water' },
  ice:        { hex: '#BFD8F2', use: 'ice, snow, cold matter' },
  iceLight:   { hex: '#EAF3FC', use: 'the lit face of ice, water shine' },
  cardLight:  { hex: '#F7EFE0', use: 'the caption card the sentence sits on' },
  cardInk:    { hex: '#2E1F18', use: 'text on the light card' },
  label:      { hex: '#F3E9D8', use: 'text on dark panels and chips' },
  second:     { hex: '#C9D2E8', use: 'secondary text: sub-labels, notes, steam' },
  white:      { hex: '#FFFFFF', use: 'the brightest highlight only, never a fill' },
} as const;

export const NIGHT = PALETTE.night.hex;
export const PANEL = PALETTE.panel.hex;
export const PANEL2 = PALETTE.panel2.hex;
export const PANEL3 = PALETTE.panel3.hex;
export const GOLD = PALETTE.gold.hex;
export const GOLD2 = PALETTE.sun.hex;
export const BLUE = PALETTE.water.hex;
export const BLUE_D = PALETTE.waterDeep.hex;
export const BLUE_L = PALETTE.waterLight.hex;
export const GREEN = PALETTE.rain.hex;
export const EARTH = PALETTE.earth.hex;
export const EARTH_L = PALETTE.earthLight.hex;
export const CLOUD = PALETTE.cloud.hex;
export const CLOUD_H = PALETTE.cloudHeavy.hex;
export const ICE = PALETTE.ice.hex;
export const ICE_L = PALETTE.iceLight.hex;
export const LIGHT = PALETTE.cardLight.hex;
export const CARD_INK = PALETTE.cardInk.hex;
export const LABEL = PALETTE.label.hex;
export const SECOND = PALETTE.second.hex;
export const WHITE = PALETTE.white.hex;

export const FA = 'Cairo, Tajawal, sans-serif';

// ---- composition rules -------------------------------------------------------
// The frame never moves and never zooms. Every page draws inside the safe area; the chip and
// the caption card are the player's, not the page's, so no page may paint there.
export const FRAME = { w: W, h: H };
export const CHIP = { y: 46, h: 64 };                       // the lesson pill, player-owned
export const SAFE = { x0: 70, x1: 1010, y0: 150, y1: 1500 }; // a page may draw anywhere in here
export const CAPTION = { x: 70, y: 1560, w: 940, h: 128 };   // the sentence card, player-owned
export const CAMERA = { zoom: 1.05, driftY: 24 };            // the only motion of the frame: none

// ---- math -------------------------------------------------------------------
export type Pt = { x: number; y: number };
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (p: number) => p * p * (3 - 2 * p);
export const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
export const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const bez = (p0: Pt, c1: Pt, c2: Pt, p1: Pt, u: number): Pt => {
  const v = 1 - u;
  return {
    x: v * v * v * p0.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p1.x,
    y: v * v * v * p0.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p1.y,
  };
};

// ---- primitives -------------------------------------------------------------
// Each takes plain numbers from the palette. A page composes these; a generator can emit them.

export const Rect: React.FC<{ x: number; y: number; w: number; h: number; r?: number;
  fill?: string; stroke?: string; sw?: number; opacity?: number }> =
  ({ x, y, w, h, r = 0, fill = PANEL, stroke, sw = 4, opacity = 1 }) => (
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : undefined}
      opacity={opacity} />
  );

export const Circle: React.FC<{ cx: number; cy: number; r: number; fill: string;
  opacity?: number; stroke?: string; sw?: number }> =
  ({ cx, cy, r, fill, opacity = 1, stroke, sw }) => (
    <circle cx={cx} cy={cy} r={r} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={sw} />
  );

// a curve: a run of cubic segments, each [x0,y0, c1x,c1y, c2x,c2y, x1,y1]
export const Curve: React.FC<{ segs: number[][]; stroke?: string; sw?: number; fill?: string;
  opacity?: number; dash?: string; dashOffset?: number; closed?: boolean }> =
  ({ segs, stroke, sw = 8, fill = 'none', opacity = 1, dash, dashOffset, closed }) => {
    const d = segs.map((s, i) => `${i === 0 ? `M ${s[0]} ${s[1]} ` : ''}C ${s[2]} ${s[3]}, ${s[4]} ${s[5]}, ${s[6]} ${s[7]}`).join(' ')
      + (closed ? ' Z' : '');
    return <path d={d} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : undefined} opacity={opacity}
      strokeDasharray={dash} strokeDashoffset={dashOffset} strokeLinecap="round" strokeLinejoin="round" />;
  };

// a wave line: the surface of water, a heat ripple, a steam wisp
export const WaveLine: React.FC<{ x: number; y: number; w: number; amp?: number; phase?: number;
  stroke?: string; sw?: number; opacity?: number }> =
  ({ x, y, w, amp = 16, phase = 0, stroke = BLUE_L, sw = 8, opacity = 0.55 }) => {
    const dx = Math.sin(phase) * amp;
    return (
      <path d={`M ${x} ${y} C ${x + w * 0.3} ${y - amp + dx}, ${x + w * 0.7} ${y + amp + dx}, ${x + w} ${y - 4}`}
        fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" opacity={opacity} />
    );
  };

// a droplet: one unit of water, used for rain, condensation and the water icon
export const Droplet: React.FC<{ cx: number; cy: number; size?: number; fill?: string; opacity?: number }> =
  ({ cx, cy, size = 40, fill = BLUE, opacity = 1 }) => (
    <path d={`M ${cx} ${cy - size * 1.15} C ${cx + size} ${cy + size * 0.1}, ${cx + size * 1.1} ${cy + size},
      ${cx} ${cy + size * 1.05} C ${cx - size * 1.1} ${cy + size}, ${cx - size} ${cy + size * 0.1},
      ${cx} ${cy - size * 1.15} Z`} fill={fill} opacity={opacity} stroke={BLUE_L} strokeWidth={size * 0.12} />
  );

// an arrow: the one way a page shows movement or sequence
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string;
  sw?: number; opacity?: number }> =
  ({ x1, y1, x2, y2, color = GOLD, sw = 8, opacity = 1 }) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = sw * 3.2;
    return (
      <g opacity={opacity}>
        <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * h * 0.7} y2={y2 - Math.sin(a) * h * 0.7}
          stroke={color} strokeWidth={sw} strokeLinecap="round" />
        <path d={`M ${x2} ${y2} L ${x2 - Math.cos(a - 0.42) * h} ${y2 - Math.sin(a - 0.42) * h}
          L ${x2 - Math.cos(a + 0.42) * h} ${y2 - Math.sin(a + 0.42) * h} Z`} fill={color} />
      </g>
    );
  };

// stacked bars: the bar model, and any quantity comparison
export const Bars: React.FC<{ x: number; y: number; w: number; h: number; values: number[];
  color?: string; gap?: number; opacity?: number }> =
  ({ x, y, w, h, values, color = GOLD, gap = 14, opacity = 1 }) => {
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let cursor = y;
    return (
      <g opacity={opacity}>
        {values.map((v, i) => {
          const hh = (v / total) * (h - gap * (values.length - 1));
          const bar = <Rect key={i} x={x} y={cursor} w={w} h={hh} r={12} fill={i % 2 ? color : BLUE} />;
          cursor += hh + gap;
          return bar;
        })}
      </g>
    );
  };

// a chip: a label that attaches to the shape it names
export const Chip: React.FC<{ x: number; y: number; text: string; dark?: boolean; size?: number }> =
  ({ x, y, text, dark = false, size = 32 }) => (
    <g>
      <rect x={x - 74} y={y - 30} width={148} height={60} rx={30}
        fill={dark ? PANEL : LIGHT} stroke={GOLD} strokeWidth={3} />
      <text x={x} y={y + 13} textAnchor="middle" fontSize={size} fontWeight={900}
        fill={dark ? LABEL : CARD_INK} fontFamily={FA} direction="rtl">{text}</text>
    </g>
  );

// a card: a panel with a line of text, for the question, the answer and the closing note
export const Card: React.FC<{ x: number; y: number; w: number; h: number; lines: string[];
  title?: string; fill?: string; stroke?: string; size?: number; titleColor?: string }> =
  ({ x, y, w, h, lines, title, fill = PANEL, stroke = GOLD, size = 46, titleColor = GOLD }) => (
    <g>
      <Rect x={x} y={y} w={w} h={h} r={40} fill={fill} stroke={stroke} sw={5} />
      {title && <text x={x + w / 2} y={y + 110} textAnchor="middle" fontSize={40} fontWeight={900}
        fill={titleColor} fontFamily={FA} direction="rtl">{title}</text>}
      {lines.map((line, i) => (
        <text key={i} x={x + w / 2} y={y + (title ? 210 : 130) + i * 78} textAnchor="middle" fontSize={size}
          fontWeight={900} fill={LABEL} fontFamily={FA} direction="rtl">{line}</text>
      ))}
    </g>
  );

export const Text: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string;
  weight?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; halo?: boolean }> =
  ({ x, y, text, size = 44, fill = LABEL, weight = 900, anchor = 'middle', opacity = 1, halo = false }) => (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill}
      fontFamily={FA} direction="rtl" opacity={opacity}
      {...(halo ? { stroke: NIGHT, strokeWidth: size * 0.22, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {})}>{text}</text>
  );

// ---- assemblies: primitives already arranged, so pages never redraw them ------

// a glass or beaker: the container everything liquid and solid is shown in
export const Glass: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <path d={`M ${x} ${y} L ${x + 12} ${y + h - 26} Q ${x + 14} ${y + h} ${x + 40} ${y + h}
    L ${x + w - 40} ${y + h} Q ${x + w - 14} ${y + h} ${x + w - 12} ${y + h - 26}
    L ${x + w} ${y}`}
    fill="rgba(143,176,220,0.06)" stroke={BLUE_L} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
);

// ice: a faceted slab, the thing itself, not a square
export const IceBlock: React.FC<{ cx: number; cy: number; w: number; h: number; t: number; drift?: number }> =
  ({ cx, cy, w, h, t, drift = 0 }) => (
    <g transform={`translate(${cx} ${cy + Math.sin(t * 1.4 + drift) * 3})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={ICE} />
      <path d={`M ${-w / 2 + 10} ${-h / 2 + 8} L ${-w / 2 + 10} ${h / 2 - 10} L ${w * 0.1} ${h / 2 - 10} L ${-w * 0.05} ${-h / 2 + 8} Z`}
        fill={ICE_L} opacity={0.75} />
      <path d={`M ${w / 2 - 14} ${-h / 2 + 12} L ${w / 2 - 14} ${h / 2 - 14} L ${w * 0.25} ${h / 2 - 14}`}
        fill="none" stroke={WHITE} strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      <path d={`M ${-w * 0.12} ${-h / 2 + 16} L ${w * 0.34} ${-h / 2 + 16}`} stroke={WHITE} strokeWidth={6}
        opacity={0.55} strokeLinecap="round" />
    </g>
  );

// water in a container: a band with a moving surface and crests
export const WaterBand: React.FC<{ x: number; w: number; top: number; bottom: number; t: number; phase?: number }> =
  ({ x, w, top, bottom, t, phase = 0 }) => {
    const surf = `M ${x} ${top} C ${x + w * 0.22} ${top - 20}, ${x + w * 0.44} ${top + 16}, ${x + w * 0.62} ${top - 2}
      C ${x + w * 0.78} ${top - 18}, ${x + w * 0.9} ${top + 12}, ${x + w} ${top - 6}`;
    return (
      <g>
        <path d={`${surf} L ${x + w} ${bottom} L ${x} ${bottom} Z`} fill={BLUE} />
        <path d={`${surf} L ${x + w} ${top + 52} C ${x + w * 0.62} ${top + 70}, ${x + w * 0.3} ${top + 44}, ${x} ${top + 58} Z`}
          fill={BLUE_L} opacity={0.2} />
        <path d={surf} fill="none" stroke={BLUE_L} strokeWidth={9} strokeLinecap="round" />
        {[0, 1, 2].map((i) => (
          <WaveLine key={i} x={x + 26 + i * 16 + Math.sin(t * 1.6 + i * 1.7 + phase) * 12}
            y={top + 92 + i * 62} w={w * (0.4 + 0.1 * (i % 3))} amp={14} phase={t + i} sw={6} opacity={0.5} />
        ))}
      </g>
    );
  };

// particles: the same atoms in three arrangements, the vocabulary of a state of matter
export const Particles: React.FC<{ x: number; y: number; w: number; h: number;
  state: 'solid' | 'liquid' | 'gas'; t: number; color?: string }> =
  ({ x, y, w, h, state, t, color }) => {
    if (state === 'solid') {
      const out = [];
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          const jx = Math.sin(t * 9 + r * 2.1 + c * 1.7) * 1.2;
          const jy = Math.cos(t * 8 + r * 1.3 + c * 2.3) * 1.2;
          out.push(<circle key={`${r}-${c}`} cx={x + w * 0.2 + c * (w * 0.2) + jx}
            cy={y + h * 0.22 + r * (h * 0.28) + jy} r={8} fill={color ?? BLUE_D} opacity={0.55} />);
        }
      }
      return <g>{out}</g>;
    }
    if (state === 'liquid') {
      return (
        <g>
          {Array.from({ length: 14 }, (_, i) => {
            const px = x + w * 0.14 + rnd(i, 3) * w * 0.72;
            const drift = Math.sin(t * 1.3 + i) * 16;
            const py = y + h * 0.55 + rnd(i, 5) * h * 0.34 + Math.cos(t * 1.1 + i * 1.9) * 6;
            return <circle key={i} cx={clamp(px + drift, x + 16, x + w - 16)} cy={py} r={9}
              fill={color ?? BLUE_L} opacity={0.85} />;
          })}
        </g>
      );
    }
    return (
      <g>
        {Array.from({ length: 12 }, (_, i) => {
          const bx = x + w * 0.1 + rnd(i, 7) * w * 0.8;
          const by = y + h * 0.12 + rnd(i, 11) * h * 0.76;
          const px = bx + Math.sin(t * 1.9 + i * 2.4) * 34;
          const py = by + Math.cos(t * 1.5 + i * 1.8) * 30;
          return <circle key={i} cx={clamp(px, x + 14, x + w - 14)} cy={clamp(py, y + 14, y + h - 14)}
            r={8} fill={color ?? SECOND} opacity={0.8} />;
        })}
      </g>
    );
  };

export const Cloud: React.FC<{ cx: number; cy: number; size?: number; heavy?: number; opacity?: number }> =
  ({ cx, cy, size = 1, heavy = 0, opacity = 1 }) => (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={148 * size} fill={CLOUD} />
      <circle cx={cx - 90 * size} cy={cy + 52 * size} r={104 * size} fill={CLOUD} />
      <circle cx={cx + 92 * size} cy={cy + 48 * size} r={108 * size} fill={CLOUD} />
      <circle cx={cx - 48 * size} cy={cy - 64 * size} r={90 * size} fill={WHITE} />
      <circle cx={cx + 54 * size} cy={cy - 60 * size} r={94 * size} fill={WHITE} />
      <rect x={cx - 100 * size} y={cy + 52 * size} width={204 * size} height={66 * size} rx={33 * size}
        fill={CLOUD_H} opacity={0.2 + 0.75 * heavy} />
    </g>
  );

export const Sun: React.FC<{ cx: number; cy: number; r?: number; rays?: number; t?: number; opacity?: number }> =
  ({ cx, cy, r = 96, rays = 8, t = 0, opacity = 1 }) => (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={r * 1.38} fill={GOLD2} opacity={0.14} />
      <circle cx={cx} cy={cy} r={r} fill={GOLD2} />
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + t * 0.15;
        return <line key={i} x1={cx + Math.cos(a) * r * 1.23} y1={cy + Math.sin(a) * r * 1.23}
          x2={cx + Math.cos(a) * r * 1.65} y2={cy + Math.sin(a) * r * 1.65} stroke={GOLD2}
          strokeWidth={r * 0.09} strokeLinecap="round" opacity={0.9} />;
      })}
    </g>
  );

export const Steam: React.FC<{ x: number; y: number; n?: number; spread?: number; rise?: number;
  t: number; opacity?: number }> =
  ({ x, y, n = 4, spread = 74, rise = 300, t, opacity = 0.5 }) => (
    <g opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = x + i * spread;
        const wob = Math.sin(t * 2.2 + i * 1.7) * 18;
        return <path key={i} d={`M ${x0} ${y} C ${x0 - 30 + wob} ${y - rise * 0.45}, ${x0 + 30 + wob} ${y - rise * 0.7},
          ${x0 + wob * 0.6} ${y - rise}`} fill="none" stroke={SECOND} strokeWidth={9} strokeLinecap="round" />;
      })}
    </g>
  );

export const Thermometer: React.FC<{ x: number; top: number; bottom: number; value: number; t?: number }> =
  ({ x, top, bottom, value }) => {
    const col = bottom - (bottom - top) * clamp(0.12 + 0.82 * value);
    const hot = value > 0.35;
    return (
      <g>
        <rect x={x - 22} y={top - 26} width={44} height={bottom - top + 52} rx={22} fill={PANEL}
          stroke={BLUE_L} strokeWidth={5} opacity={0.9} />
        <circle cx={x} cy={bottom + 26} r={36} fill={PANEL} stroke={BLUE_L} strokeWidth={5} />
        <circle cx={x} cy={bottom + 26} r={22} fill={hot ? GOLD : BLUE_L} />
        <rect x={x - 11} y={col} width={22} height={bottom + 26 - col} rx={11} fill={hot ? GOLD : BLUE_L} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={x + 24} y1={top + 40 + i * 120} x2={x + 46} y2={top + 40 + i * 120}
            stroke={SECOND} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
        ))}
      </g>
    );
  };

// ---- the generic scene: a page built straight from primitive instances -------
// A generator that does not want a page type can emit this instead:
//   { "type": "scene", "params": { "layers": [ {"p":"WaterBand","x":150,...}, ... ] } }
export type Layer = { p: string; [k: string]: unknown };

export const PRIMITIVES: Record<string, React.FC<any>> = {
  Rect, Circle, Curve, WaveLine, Droplet, Arrow, Bars, Chip, Card, Text,
  Glass, IceBlock, WaterBand, Particles, Cloud, Sun, Steam, Thermometer,
};

export const Scene: React.FC<{ layers: Layer[]; t: number }> = ({ layers, t }) => (
  <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
    <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
    {layers.map((layer, i) => {
      const { p, ...params } = layer;
      const Comp = PRIMITIVES[p];
      if (!Comp) return <g key={i} />;
      return <g key={i}>{React.createElement(Comp, { ...(params as any), t: (params as any).t ?? t })}</g>;
    })}
  </svg>
);
