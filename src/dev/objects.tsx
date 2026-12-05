// Object art: named drawings, one per thing a lesson can put on screen. A scene composes these;
// no lesson ever draws its own. Adding an object here makes it available to every later lesson.
//
// Every object takes the same parameters: x, y (its anchor), size (1 = about 200 px tall),
// tint (a palette colour), opacity, and t for objects that move.
import React from 'react';
import {
  NIGHT, PANEL, PANEL3, GOLD, GOLD2, LIGHT, CARD_INK, WHITE, LABEL, SECOND, BLUE, BLUE_D, BLUE_L,
  GREEN, EARTH, EARTH_L, CLOUD, CLOUD_H, ICE, ICE_L, clamp, lerp, Sun, Cloud, IceBlock, Glass,
  WaterBand, Thermometer, Steam, Particles, Droplet,
} from './vocab';

export type ObjectProps = { x: number; y: number; size?: number; tint?: string; opacity?: number;
  t?: number; [k: string]: unknown };

const s = (p: ObjectProps) => p.size ?? 1;

// sun: a disc with eight rays that turn slowly
const SunArt: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1 }) => (
  <Sun cx={x} cy={y} r={96 * size} t={t} opacity={opacity} />
);

// moon: a crescent, cut with a disc of the ground colour
const Moon: React.FC<ObjectProps> = ({ x, y, size = 1, tint = LIGHT, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={86 * size} fill={tint} />
    <circle cx={x + 40 * size} cy={y - 26 * size} r={76 * size} fill={NIGHT} />
  </g>
);

// cloud: three lobes and a heavy underside
const CloudArt: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1 }) => (
  <Cloud cx={x} cy={y} size={size} opacity={opacity} />
);

// dune: a sand mound with a lit windward face
const Dune: React.FC<ObjectProps> = ({ x, y, size = 1, tint = EARTH, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M -260 90 C -170 -70, -60 -96, 40 -40 C 130 10, 210 40, 270 90 Z" fill={tint} />
    <path d="M -260 90 C -180 -30, -90 -70, 10 -34 C -40 10, -120 60, -260 90 Z" fill={EARTH_L} opacity={0.5} />
  </g>
);

// sea: a body of water with a surface and crests
const Sea: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1 }) => (
  <g opacity={opacity}>
    <WaterBand x={x} w={460 * size} top={y} bottom={y + 260 * size} t={t} />
  </g>
);

// river: a band of water running down the page, curving
const River: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1 }) => {
  const w = 54 * size;
  return (
    <g opacity={opacity}>
      <path d={`M ${x - 120 * size} ${y} C ${x + 120 * size} ${y + 150 * size}, ${x - 120 * size} ${y + 300 * size}, ${x + 40 * size} ${y + 460 * size}`}
        fill="none" stroke={BLUE} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${x - 120 * size} ${y} C ${x + 120 * size} ${y + 150 * size}, ${x - 120 * size} ${y + 300 * size}, ${x + 40 * size} ${y + 460 * size}`}
        fill="none" stroke={BLUE_L} strokeWidth={w * 0.35} strokeLinecap="round" opacity={0.55}
        strokeDasharray={`${26 * size} ${30 * size}`} strokeDashoffset={-(t * 40) % 56} />
    </g>
  );
};

// tree: trunk and canopy
const Tree: React.FC<ObjectProps> = ({ x, y, size = 1, tint = GREEN, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-14} y={10} width={28} height={110} rx={10} fill={EARTH} />
    <circle cx={0} cy={-30} r={78} fill={tint} />
    <circle cx={-56} cy={10} r={54} fill={tint} />
    <circle cx={58} cy={6} r={58} fill={tint} />
    <circle cx={-20} cy={-56} r={40} fill={WHITE} opacity={0.12} />
  </g>
);

// dinosaur: a long-necked sauropod, standing
const Dinosaur: React.FC<ObjectProps> = ({ x, y, size = 1, tint = GREEN, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M -150 30 C -150 -30, -60 -50, 20 -40 C 60 -36, 90 -10, 110 10 L 190 60 L 160 80 L 90 44
      C 40 60, -40 66, -90 60 L -110 120 L -140 120 L -132 56 C -144 48, -150 40, -150 30 Z" fill={tint} />
    <path d="M 20 -40 C 30 -90, 40 -140, 70 -170 C 90 -190, 120 -186, 128 -166 C 134 -150, 120 -140, 106 -142
      C 86 -146, 76 -120, 66 -80 C 58 -48, 52 -40, 20 -40 Z" fill={tint} />
    <circle cx={112} cy={-168} r={7} fill={NIGHT} />
    <path d="M -150 30 C -190 -10, -230 -6, -246 24 C -220 20, -190 34, -150 54 Z" fill={tint} />
    {[-96, -60, -20, 24].map((lx, i) => (
      <rect key={i} x={lx} y={56} width={26} height={66} rx={12} fill={tint} />
    ))}
  </g>
);

// box: a carton with a folded top
const Box: React.FC<ObjectProps> = ({ x, y, size = 1, tint = EARTH_L, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-90} y={-70} width={180} height={160} rx={12} fill={tint} />
    <path d="M -90 -70 L -46 -104 L 134 -104 L 90 -70 Z" fill={EARTH} />
    <path d="M -46 -104 L -46 -6 M 134 -104 L 134 -6" stroke={EARTH} strokeWidth={8} opacity={0.6} />
    <rect x={-14} y={-70} width={28} height={160} fill={GOLD} opacity={0.35} />
  </g>
);

// factory: a shed with a sawtooth roof, a chimney and smoke
const Factory: React.FC<ObjectProps> = ({ x, y, size = 1, tint = PANEL3, t = 0, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-140} y={-40} width={280} height={140} rx={10} fill={tint} stroke={BLUE_L} strokeWidth={4} />
    {[-140, -70, 0, 70].map((sx, i) => (
      <path key={i} d={`M ${sx} -40 L ${sx + 70} -40 L ${sx + 70} -90 Z`} fill={tint} stroke={BLUE_L} strokeWidth={4} />
    ))}
    <rect x={70} y={-160} width={38} height={120} rx={8} fill={tint} stroke={BLUE_L} strokeWidth={4} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={89 + Math.sin(t * 1.6 + i) * 14} cy={-180 - i * 46} r={20 - i * 3} fill={SECOND} opacity={0.3} />
    ))}
    {[-110, -40, 30, 100].map((wx, i) => (
      <rect key={i} x={wx} y={10} width={34} height={34} rx={6} fill={GOLD2} opacity={0.75} />
    ))}
  </g>
);

// machine: a gear and a body
const Machine: React.FC<ObjectProps> = ({ x, y, size = 1, tint = PANEL3, t = 0, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-150} y={-30} width={300} height={120} rx={18} fill={tint} stroke={BLUE_L} strokeWidth={4} />
    <g transform={`translate(-80 -70) rotate(${(t * 40) % 360})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={-10} y={-64} width={20} height={30} rx={4} fill={GOLD}
          transform={`rotate(${i * 45})`} />
      ))}
      <circle r={46} fill={GOLD} />
      <circle r={16} fill={NIGHT} />
    </g>
    <circle cx={70} cy={30} r={22} fill={GREEN} opacity={0.9} />
  </g>
);

// book: an open book, two pages and a spine
const Book: React.FC<ObjectProps> = ({ x, y, size = 1, tint = LIGHT, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M -160 -60 C -80 -90, -20 -90, 0 -70 C 20 -90, 80 -90, 160 -60 L 160 70 C 80 40, 20 40, 0 60
      C -20 40, -80 40, -160 70 Z" fill={tint} />
    <path d="M 0 -70 L 0 60" stroke={CARD_INK} strokeWidth={6} opacity={0.4} />
    {[-46, -14, 18].map((ly, i) => (
      <line key={i} x1={-130} y1={ly} x2={-30} y2={ly - 6} stroke={CARD_INK} strokeWidth={5} opacity={0.25} />
    ))}
    {[-46, -14, 18].map((ly, i) => (
      <line key={`r${i}`} x1={30} y1={ly - 6} x2={130} y2={ly} stroke={CARD_INK} strokeWidth={5} opacity={0.25} />
    ))}
  </g>
);

// pencil: a body, a tip and an eraser
const Pencil: React.FC<ObjectProps> = ({ x, y, size = 1, tint = GOLD2, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${size}) rotate(-35)`}>
    <rect x={-130} y={-26} width={220} height={52} rx={8} fill={tint} />
    <path d="M 90 -26 L 150 0 L 90 26 Z" fill={EARTH_L} />
    <path d="M 132 -8 L 150 0 L 132 8 Z" fill={CARD_INK} />
    <rect x={-150} y={-26} width={24} height={52} rx={8} fill={BLUE_L} />
  </g>
);

// beaker: a glass with water in it, the container of every liquid and solid
const Beaker: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1, fill = 0.6 }) => {
  const w = 320 * size; const h = 420 * size;
  const x0 = x - w / 2; const y0 = y - h / 2;
  const level = y0 + h * (1 - clamp(fill as number) * 0.72);
  return (
    <g opacity={opacity}>
      <Glass x={x0} y={y0} w={w} h={h} />
      {(fill as number) > 0.005 && <WaterBand x={x0 + 14 * size} w={w - 28 * size} top={level} bottom={y0 + h - 14 * size} t={t} />}
    </g>
  );
};

// ice: a block of ice
const Ice: React.FC<ObjectProps> = ({ x, y, size = 1, t = 0, opacity = 1 }) => (
  <g opacity={opacity}><IceBlock cx={x} cy={y} w={220 * size} h={186 * size} t={t} /></g>
);

// thermometer: a tube whose column follows the heat
const ThermometerArt: React.FC<ObjectProps> = ({ x, y, size = 1, value = 0.2, opacity = 1 }) => (
  <g opacity={opacity}>
    <Thermometer x={x} top={y - 240 * size} bottom={y + 220 * size} value={clamp(value as number)} />
  </g>
);

// the small icons a flow node or a chip can carry
const Icon: React.FC<ObjectProps & { kind?: string }> = ({ kind, x, y, t = 0, size = 1 }) => {
  switch (kind) {
    case 'ice': return <IceBlock cx={x} cy={y} w={96 * size} h={84 * size} t={t} />;
    case 'heat': return (
      <g>{[0, 1, 2].map((i) => {
        const wob = Math.sin(t * 3 + i * 1.5) * 6;
        const px = x - 34 * size + i * 34 * size;
        return <path key={i} d={`M ${px} ${y + 40 * size} C ${px - 14 + wob} ${y + 6 * size}, ${px + 14 + wob} ${y - 16 * size}, ${px + wob} ${y - 44 * size}`}
          fill="none" stroke={GOLD2} strokeWidth={8 * size} strokeLinecap="round" />;
      })}</g>
    );
    case 'water': return <Droplet cx={x} cy={y} size={42 * size} />;
    case 'steam': return <Steam x={x - 18 * size} y={y + 44 * size} n={2} spread={36 * size} rise={92 * size} t={t} opacity={0.75} />;
    case 'cloud': return <Cloud cx={x} cy={y} size={0.34 * size} />;
    case 'sun': return <Sun cx={x} cy={y} r={38 * size} t={t} />;
    default: return <Sun cx={x} cy={y} r={38 * size} t={t} />;
  }
};

export const OBJECTS: Record<string, React.FC<any>> = {
  sun: SunArt, moon: Moon, cloud: CloudArt, dune: Dune, sea: Sea, river: River, tree: Tree,
  dinosaur: Dinosaur, box: Box, factory: Factory, machine: Machine, book: Book, pencil: Pencil,
  beaker: Beaker, ice: Ice, thermometer: ThermometerArt, icon: Icon,
};
