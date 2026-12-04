/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The counting beat, with no panel and no board.
 *
 * She stands in the place - a warm room, a ledge in space - and the oranges
 * arrive on the surface in front of her, one at a time, as she counts. The one
 * she is on highlights; the numeral ticks up in the clear band above. Nothing
 * is drawn over the art except the fruit and the number, because the art is
 * the look.
 *
 * The plate's own pixels are the coordinate space: everything below is placed
 * in the plate's 720x1280, so a plate swap is a geometry change and nothing
 * else.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Language } from '../../../types';
import { boardNumber } from './AnimatedBoard';
import { Orange, OrangeDefs } from './oranges';

export type SurfaceKind = 'room' | 'space';

type Geometry = {
  /** Where the objects sit, in plate pixels. */
  baseY: number;
  /** Centre of the counting area. */
  centreX: number;
  /** How many objects go in the bottom row, and how far the pile may rise. */
  perRow: number;
  rows: number;
  pitch: number;
  /** The clear band where the number lives. */
  numeral: { x: number; y: number; size: number };
  label: { x: number; y: number };
  /** Where she stands: centre, the line her feet are on, and her height. */
  stand: { x: number; footY: number; height: number };
  accent: string;
  ink: string;
  glow: string;
};

/** Agreed with the art side, per plate. */
const PLATE: Record<SurfaceKind, Geometry> = {
  // Room plate: table top edge at y 656, running from x 320 right. Wall above
  // is clean from y 120 to 650, so the number sits there.
  room: {
    baseY: 712,
    centreX: 520,
    perRow: 10,
    rows: 5,
    pitch: 32,
    numeral: { x: 300, y: 300, size: 112 },
    label: { x: 300, y: 388 },
    stand: { x: 604, footY: 676, height: 424 },
    accent: '#8a4a1c',
    ink: '#6b3410',
    glow: '0 2px 10px rgba(255,246,222,0.9)',
  },
  // Space plate: floating stone ledge, top edge at y 740 from x 300 right.
  space: {
    baseY: 792,
    centreX: 505,
    perRow: 10,
    rows: 5,
    pitch: 34,
    numeral: { x: 300, y: 320, size: 112 },
    label: { x: 300, y: 408 },
    stand: { x: 604, footY: 764, height: 424 },
    accent: '#f0b774',
    ink: '#f7f2e4',
    glow: '0 0 22px rgba(120,232,214,0.45)',
  },
};

/** The pile: rows of oranges that grow upward from the surface as she counts. */
const heap = (g: Geometry, total: number): { x: number; y: number; r: number }[] => {
  const out: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < total; i += 1) {
    const row = Math.floor(i / g.perRow);
    const col = i % g.perRow;
    const inRow = Math.min(g.perRow, total - row * g.perRow);
    const stagger = row % 2 ? g.pitch * 0.5 : 0;
    const width = g.pitch * (inRow - 1);
    const x = g.centreX - width / 2 + col * g.pitch + stagger - g.pitch * 0.25;
    const y = g.baseY - row * g.pitch * 0.94;
    // Fruit sits a little smaller the further back it is on the surface.
    const r = (g.pitch * 0.5 - 1.5) * (1 - row * 0.02);
    out.push({ x, y, r });
  }
  return out;
};

export const SurfaceCount: React.FC<{
  kind: SurfaceKind;
  total: number;
  language: Language;
  noun: string;
  playing: boolean;
  /** Her still for this beat. */
  still: string;
  onTapFigure?: () => void;
  sceneKey?: string | number;
}> = ({ kind, total, language, noun, playing, still, onTapFigure, sceneKey = 0 }) => {
  const g = PLATE[kind];
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    if (!playing || total <= 0) return undefined;
    const reduced =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    if (reduced) {
      setShown(total);
      return undefined;
    }
    let n = 0;
    const step = Math.max(70, Math.min(170, 6200 / total));
    const id = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= total) window.clearInterval(id);
    }, step);
    return () => window.clearInterval(id);
  }, [sceneKey, playing, total]);

  const cells = useMemo(() => heap(g, total), [g, total]);
  const done = shown >= total && total > 0;

  return (
    <div className="absolute inset-0" style={{ containerType: 'inline-size' }}>
      {/* The place itself: the plate is the look, nothing is drawn over it. */}
      <img src={`/noor/env/surface-${kind}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" />

      {/* She stands where the plate leaves her room: behind the table in the
          room, on the ledge in space. */}
      <button
        type="button"
        onClick={onTapFigure}
        aria-label={language === 'ar' ? 'اسمعي نور تاني' : language === 'fr' ? 'Réécouter Miss Noor' : 'Hear Miss Noor again'}
        className="absolute cursor-pointer"
        style={{
          left: `${(g.stand.x / 720) * 100}%`,
          top: `${((g.stand.footY - g.stand.height) / 1280) * 100}%`,
          height: `${(g.stand.height / 1280) * 100}%`,
          aspectRatio: '420 / 728',
          transform: 'translateX(-50%)',
        }}
      >
        <img src={still} alt="" className="h-full w-full object-contain object-bottom drop-shadow-[0_8px_14px_rgba(60,32,8,0.28)]" />
      </button>

      <svg viewBox="0 0 720 1280" className="absolute inset-0 h-full w-full">
        {cells.map((c, i) =>
          i < shown ? <Orange key={`o-${i}`} cx={c.x} cy={c.y} r={c.r} seed={i} accent={g.accent} fresh={i === shown - 1} /> : null,
        )}
        <OrangeDefs />
      </svg>

      {/* The number ticks up in the clear band above the surface. */}
      <div
        className="noor-surface-value absolute text-center"
        style={{
          left: `${(g.numeral.x / 720) * 100}%`,
          top: `${(g.numeral.y / 1280) * 100}%`,
          transform: 'translate(-50%, -50%)',
          color: g.ink,
          textShadow: g.glow,
          fontSize: `${(g.numeral.size / 720) * 100}cqw`,
        }}
      >
        {boardNumber(shown, language)}
      </div>
      {noun ? (
        <div
          className="noor-surface-label absolute text-center"
          style={{
            left: `${(g.label.x / 720) * 100}%`,
            top: `${(g.label.y / 1280) * 100}%`,
            transform: 'translate(-50%, -50%)',
            color: g.accent,
            fontSize: '4.6cqw',
          }}
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          {noun}
        </div>
      ) : null}
      {done && (
        <div
          className="noor-surface-label absolute text-center"
          style={{
            left: `${(g.label.x / 720) * 100}%`,
            top: `${((g.label.y + 96) / 1280) * 100}%`,
            transform: 'translate(-50%, -50%)',
            color: g.accent,
            fontSize: '4cqw',
            opacity: 0.9,
          }}
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          {language === 'ar' ? 'خلصنا العدّ' : language === 'fr' ? 'On a fini de compter' : 'All counted'}
        </div>
      )}
      <style>{`.noor-surface-value { font: 900 96px/1 'Cairo', 'Tajawal', system-ui, sans-serif; }
.noor-surface-label { font: 800 30px/1 'Cairo', 'Tajawal', system-ui, sans-serif; }`}</style>
    </div>
  );
};

export default SurfaceCount;
