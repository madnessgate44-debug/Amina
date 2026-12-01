/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Authored SVG of the arm for Grade 5 Science (French track) Chapter 1,
 * lesson 1 "Les os et les muscles". The forearm bone rotates about the elbow
 * joint and the two muscles are drawn between their attachment points on the
 * bones, so their length and thickness follow the real geometry: the flexor
 * (biceps) shortens and thickens when the arm bends, the extensor lengthens.
 * Everything is derived from the props; there is no stored frame data.
 *
 * Anatomy (simplified): both muscles start near the shoulder blade (scapula) and
 * cross the elbow. The flexor (biceps brachii) inserts on the radius just below
 * the elbow, in front. The extensor (triceps brachii) inserts on the olecranon of
 * the ulna, behind the elbow joint. Source: StatPearls, Anatomy, Shoulder and
 * Upper Limb, Muscles, https://www.ncbi.nlm.nih.gov/books/NBK482410/
 */

import React from 'react';

export interface ElbowPose {
  /** 0 = arm extended, 1 = elbow fully bent. */
  bend: number;
  /** Flexor state: -1 relaxed, 0 neutral, 1 contracted. */
  flexor: number;
  /** Extensor state: -1 relaxed, 0 neutral, 1 contracted. */
  extensor: number;
  /** 0..1 strength of the "muscle pulls the bone" arrows. */
  pullFlexor: number;
  pullExtensor: number;
  /** 0..1 emphasis ring on the elbow joint. */
  joint: number;
}

type Pt = { x: number; y: number };
export const MAX_BEND_DEG = 115;

const S: Pt = { x: 58, y: 118 }; // shoulder end of the upper-arm bone
const E: Pt = { x: 205, y: 168 }; // elbow joint
const FOREARM = 150;

const rot = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return { x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) };
};
const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Geometry shared with tests: attachment points for a given bend. */
export function elbowGeometry(bend: number) {
  const theta = -MAX_BEND_DEG * Math.min(1, Math.max(0, bend));
  const d = { x: E.x - S.x, y: E.y - S.y };
  const len = Math.hypot(d.x, d.y);
  const u = { x: d.x / len, y: d.y / len };
  const n = { x: u.y, y: -u.x }; // points to the front (up) side of the upper arm
  const flexorOrigin = add(add(S, { x: u.x * 6, y: u.y * 6 }), { x: n.x * 15, y: n.y * 15 });
  const extensorOrigin = add(add(S, { x: u.x * 10, y: u.y * 10 }), { x: -n.x * 15, y: -n.y * 15 });
  const flexorInsert = add(E, rot({ x: 34, y: -9 }, theta));
  const extensorInsert = add(E, rot({ x: -7, y: 11 }, theta));
  return { theta, flexorOrigin, extensorOrigin, flexorInsert, extensorInsert };
}

const mix = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
const muscleColor = (v: number) => (v >= 0 ? mix([232, 150, 140], [198, 52, 52], v) : mix([232, 150, 140], [244, 205, 200], -v));

function spindle(a: Pt, b: Pt, halfWidth: number) {
  const m = lerp(a, b, 0.5);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const c1 = { x: m.x + nx * halfWidth * 2, y: m.y + ny * halfWidth * 2 };
  const c2 = { x: m.x - nx * halfWidth * 2, y: m.y - ny * halfWidth * 2 };
  return { d: `M${a.x},${a.y} Q${c1.x},${c1.y} ${b.x},${b.y} Q${c2.x},${c2.y} ${a.x},${a.y}Z`, mid: m, len: l, nx, ny };
}

export const stateWord = (v: number, ar = false) =>
  ar ? (v > 0.35 ? 'تتقلص' : v < -0.35 ? 'ترتخي' : '') : v > 0.35 ? 'se contracte' : v < -0.35 ? 'se relâche' : '';

const Arrow: React.FC<{ from: Pt; to: Pt; opacity: number }> = ({ from, to, opacity }) => {
  if (opacity <= 0.02) return null;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const tip = to;
  const w1 = { x: tip.x - ux * 11 - uy * 6, y: tip.y - uy * 11 + ux * 6 };
  const w2 = { x: tip.x - ux * 11 + uy * 6, y: tip.y - uy * 11 - ux * 6 };
  return (
    <g opacity={opacity} stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" fill="#f59e0b">
      <line x1={from.x} y1={from.y} x2={tip.x} y2={tip.y} />
      <path d={`M${tip.x},${tip.y} L${w1.x},${w1.y} L${w2.x},${w2.y}Z`} stroke="none" />
    </g>
  );
};

export const ElbowDiagram: React.FC<{ pose: ElbowPose; className?: string; ar?: boolean; bare?: boolean; big?: boolean; highlight?: 'flex' | 'ext' | null }> = ({ pose, className = '', ar = false, bare = false, big = false, highlight = null }) => {
  const g = elbowGeometry(pose.bend);
  const fw = 13 + 9 * pose.flexor;
  const ew = 12 + 9 * pose.extensor;
  const fx = spindle(g.flexorOrigin, g.flexorInsert, fw);
  const ex = spindle(g.extensorOrigin, g.extensorInsert, ew);
  const bone = '#f6ecd6';
  const boneEdge = '#c9b891';
  const dir = (a: Pt, b: Pt, k: number) => {
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: a.x + ((b.x - a.x) / l) * k, y: a.y + ((b.y - a.y) / l) * k };
  };
  const labelF: Pt = { x: 14, y: -30 };
  const labelE: Pt = { x: 14, y: 262 };
  return (
    <svg viewBox="0 -50 400 350" direction="ltr" style={{ direction: "ltr" }} className={`w-full h-auto ${className}`} role="img" aria-label="Le bras : os, muscles et articulation du coude">
      <rect width="400" height="300" rx="22" fill={bare ? "none" : "#1b2e4f"} />

      {/* shoulder blade (scapula), simplified */}
      <path d={`M${S.x - 30},${S.y - 36} Q${S.x - 6},${S.y - 52} ${S.x + 6},${S.y - 30} Q${S.x + 12},${S.y - 6} ${S.x - 6},${S.y + 10} Q${S.x - 26},${S.y - 8} ${S.x - 30},${S.y - 36}Z`} fill="#efe3c6" stroke={boneEdge} strokeWidth="3" />
      {/* upper-arm bone */}
      <line x1={S.x} y1={S.y} x2={E.x} y2={E.y} stroke={boneEdge} strokeWidth="27" strokeLinecap="round" />
      <line x1={S.x} y1={S.y} x2={E.x} y2={E.y} stroke={bone} strokeWidth="21" strokeLinecap="round" />
      <circle cx={S.x - 4} cy={S.y - 4} r="17" fill={bone} stroke={boneEdge} strokeWidth="3" />

      {/* muscles */}
      <path d={ex.d} fill={muscleColor(pose.extensor)} stroke="#7f1d1d" strokeOpacity=".5" strokeWidth="2" opacity={highlight === 'flex' ? 0.35 : 1} />
      <path d={fx.d} fill={muscleColor(pose.flexor)} stroke="#7f1d1d" strokeOpacity=".5" strokeWidth="2" opacity={highlight === 'ext' ? 0.35 : 1} />
      {[-0.35, 0, 0.35].map((k, i) => (
        <g key={i} stroke="#7f1d1d" strokeOpacity=".28" strokeWidth="1.5" fill="none">
          <path d={`M${g.flexorOrigin.x},${g.flexorOrigin.y} Q${fx.mid.x + fx.nx * fw * 2 * k},${fx.mid.y + fx.ny * fw * 2 * k} ${g.flexorInsert.x},${g.flexorInsert.y}`} />
          <path d={`M${g.extensorOrigin.x},${g.extensorOrigin.y} Q${ex.mid.x + ex.nx * ew * 2 * k},${ex.mid.y + ex.ny * ew * 2 * k} ${g.extensorInsert.x},${g.extensorInsert.y}`} />
        </g>
      ))}

      {/* forearm bone and hand rotate about the elbow */}
      <g transform={`rotate(${g.theta} ${E.x} ${E.y})`}>
        <line x1={E.x} y1={E.y} x2={E.x + FOREARM} y2={E.y} stroke={boneEdge} strokeWidth="23" strokeLinecap="round" />
        <line x1={E.x} y1={E.y} x2={E.x + FOREARM} y2={E.y} stroke={bone} strokeWidth="17" strokeLinecap="round" />
        <ellipse cx={E.x + FOREARM + 16} cy={E.y} rx="24" ry="15" fill="#e8b48f" stroke="#c98261" strokeWidth="3" />
      </g>

      {[g.flexorOrigin, g.flexorInsert, g.extensorOrigin, g.extensorInsert].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4.5" fill="#fff7ed" stroke="#7f1d1d" strokeWidth="2" />
      ))}

      {/* elbow joint */}
      <circle cx={E.x} cy={E.y} r={21 + 3 * pose.joint} fill="none" stroke="#fbbf24" strokeWidth="4" opacity={pose.joint} />
      <circle cx={E.x} cy={E.y} r="12" fill={bone} stroke={boneEdge} strokeWidth="3" />

      <Arrow from={g.flexorInsert} to={dir(g.flexorInsert, g.flexorOrigin, 38)} opacity={pose.pullFlexor} />
      <Arrow from={g.extensorInsert} to={dir(g.extensorInsert, g.extensorOrigin, 38)} opacity={pose.pullExtensor} />

      {highlight && (() => { const c = highlight === 'flex' ? fx.mid : ex.mid; return (
        <circle cx={c.x} cy={c.y} r="30" fill="none" stroke="#FFD25E" strokeWidth="4"><animate attributeName="r" values="26;38;26" dur="1.4s" repeatCount="indefinite" /><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite" /></circle>); })()}
      {/* labels with leader lines to the live muscle position */}
      <g fontWeight="800">
        <line x1={labelF.x + 60} y1={labelF.y + 22} x2={fx.mid.x} y2={fx.mid.y} stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={Math.min(labelF.x, 195)} y={Math.max(labelF.y, 18)} fill="#fecaca" fontSize={15*(big?1.3:1)}>{ar ? 'العضلة المثنية' : 'muscle fléchisseur'}</text>
        <text x={labelF.x} y={labelF.y + 17} fill="#fff" fontSize={13*(big?1.3:1)} opacity=".9">{stateWord(pose.flexor, ar)}</text>
        <line x1={labelE.x + 60} y1={labelE.y - 14} x2={ex.mid.x} y2={ex.mid.y} stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={labelE.x} y={labelE.y} fill="#fecaca" fontSize={15*(big?1.3:1)}>{ar ? 'العضلة الباسطة' : 'muscle extenseur'}</text>
        <text x={labelE.x} y={labelE.y + 17} fill="#fff" fontSize={13*(big?1.3:1)} opacity=".9">{stateWord(pose.extensor, ar)}</text>
        <text x="386" y="18" textAnchor="end" fill="#fde68a" fontSize={14*(big?1.3:1)}>{ar ? 'المفصل (الكوع)' : 'articulation (coude)'}</text>
        <line x1="320" y1="38" x2={E.x + 8} y2={E.y - 14} stroke="#fde68a" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="14" y="168" fill="#e9dfc2" fontSize={14*(big?1.3:1)}>{ar ? 'العظم (العضد)' : 'os (humérus)'}</text>
      </g>
    </svg>
  );
};
