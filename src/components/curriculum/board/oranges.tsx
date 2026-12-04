/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Oranges, drawn once and used wherever the lesson counts them: on the glass
 * and on the table. Warm peel, a highlight that sits off centre, a little
 * bounce light off the surface, a leaf turned its own way, and a soft contact
 * shadow. Every orange is a slightly different size, so a counted row reads as
 * fruit rather than a stamped pattern.
 */
import React from 'react';

export const OrangeDefs: React.FC = () => (
  <defs>
    <radialGradient id="orbCore" cx="34%" cy="26%" r="82%">
      <stop offset="0%" stopColor="#ffd88f" />
      <stop offset="26%" stopColor="#ffab3e" />
      <stop offset="58%" stopColor="#ef7c12" />
      <stop offset="84%" stopColor="#c9580a" />
      <stop offset="100%" stopColor="#8e3606" />
    </radialGradient>
    <radialGradient id="orbSpec" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,249,232,0.85)" />
      <stop offset="58%" stopColor="rgba(255,240,205,0.32)" />
      <stop offset="100%" stopColor="rgba(255,235,190,0)" />
    </radialGradient>
    <radialGradient id="orbBounce" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,198,124,0.4)" />
      <stop offset="100%" stopColor="rgba(255,190,110,0)" />
    </radialGradient>
    <radialGradient id="contactShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(3,14,12,0.5)" />
      <stop offset="62%" stopColor="rgba(3,14,12,0.2)" />
      <stop offset="100%" stopColor="rgba(3,14,12,0)" />
    </radialGradient>
  </defs>
);

/** One orange. `seed` only varies the size and the leaf, never the position. */
export const Orange: React.FC<{
  cx: number;
  cy: number;
  r: number;
  seed: number;
  accent: string;
  fresh?: boolean;
}> = ({ cx, cy, r: base, seed, accent, fresh }) => {
  const r = base * (0.93 + (((seed * 37) % 11) / 10) * 0.14);
  const tilt = ((seed * 47) % 34) - 17;
  return (
    <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: 'orangeLand 420ms cubic-bezier(.2,1.4,.5,1) both' }}>
      <ellipse cx={cx + r * 0.12} cy={cy + r * 0.96} rx={r * 1.18} ry={r * 0.44} fill="url(#contactShadow)" />
      <circle cx={cx} cy={cy} r={r} fill="url(#orbCore)" stroke="rgba(118,46,6,0.42)" strokeWidth={Math.max(0.5, r * 0.045)} />
      <ellipse cx={cx + r * 0.3} cy={cy + r * 0.44} rx={r * 0.44} ry={r * 0.26} fill="url(#orbBounce)" />
      <ellipse
        cx={cx - r * 0.3}
        cy={cy - r * 0.38}
        rx={r * 0.34}
        ry={r * 0.21}
        fill="url(#orbSpec)"
        transform={`rotate(-26 ${cx - r * 0.3} ${cy - r * 0.38})`}
      />
      <g transform={`rotate(${tilt} ${cx} ${cy - r * 0.9})`}>
        <path
          d={`M ${cx} ${cy - r * 0.92} c ${r * 0.34} ${-r * 0.44} ${r * 0.86} ${-r * 0.36} ${r * 0.96} ${r * 0.02} c ${-r * 0.3} ${r * 0.22} ${-r * 0.76} ${r * 0.16} ${-r * 0.96} ${-r * 0.02} z`}
          fill="#4f9e57"
          stroke="rgba(22,72,30,0.5)"
          strokeWidth={Math.max(0.4, r * 0.03)}
        />
        <path
          d={`M ${cx} ${cy - r * 0.94} q ${r * 0.14} ${-r * 0.3} ${r * 0.38} ${-r * 0.36}`}
          stroke="#3d7c44"
          strokeWidth={Math.max(0.6, r * 0.06)}
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {fresh && <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke={accent} strokeWidth={1.6} opacity={0.6} />}
    </g>
  );
};
