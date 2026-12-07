/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The board that carries the explanation.
 *
 * Miss Noor talks beside the board; the board is where the lesson happens. A
 * scene says what the board shows, and this component animates it in step with
 * her line: the objects arrive one at a time while she counts them, and the
 * numeral on the panel keeps up with what she has counted.
 *
 * The panel is one thing everywhere: a smart holographic screen with glowing
 * edges, drawn in light. What changes between worlds is the room around it - a
 * warm classroom, or a starfield - and that belongs to the caller, not here.
 * The only thing the caller sets is the panel's glow temperature, so the same
 * screen sits naturally in a warm room or in cold space.
 *
 * It is built to be reused across the app: a scene is data, the panel is one
 * component, and any lesson can put one on screen by giving its shot a scene.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Language } from '../../../types';
import { Orange, OrangeDefs } from './oranges';

/** What the board shows. New kinds are added here as lessons need them. */
export type BoardScene =
  | {
      /**
       * A board made of real text only. Every digit and word is drawn by the app
       * as text, never painted into an image: painted numerals are unreadable and
       * wrong the moment they are generated.
       */
      kind: 'text';
      ar: string;
      fr: string;
      en: string;
      /** The one number the beat turns on, drawn large above the line. */
      valueAr?: string;
      valueFr?: string;
      valueEn?: string;
    }
  | {
      kind: 'count';
      /** How many objects the board counts out. */
      total: number;
      /** What is being counted, per app language. */
      nounAr?: string;
      nounFr?: string;
      nounEn?: string;
    };

/**
 * How the same explanation is presented:
 *  - `ambient`: no board at all. The elements float in the scene around her,
 *    for the shots where she sits beside the child and teaches from there.
 *  - `room`: the smart screen hanging in the warm classroom.
 *  - `space`: the same smart screen out in the starfield.
 */
export type BoardMode = 'ambient' | 'room' | 'space';

/** The glow temperature that matches the room the panel hangs in. */
export type BoardTint = 'warm' | 'cool';

const TINT_FOR_MODE: Record<BoardMode, BoardTint> = { ambient: 'warm', room: 'warm', space: 'cool' };

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
/** Digits follow the app language: Arabic-Indic in Arabic, Latin elsewhere. */
export const boardNumber = (value: number, language: Language): string =>
  language === 'ar' ? String(value).replace(/\d/g, (d) => ARABIC_INDIC[Number(d)]) : String(value);
/** Arabic-Indic digits need an Arabic face to sit right; Latin digits keep the mono look. */
const NUMBER_FONT = (language: Language): string =>
  language === 'ar' ? "'Cairo', 'Tajawal', system-ui, sans-serif" : 'ui-monospace, SFMono-Regular, Menlo, monospace';

const nounFor = (scene: Extract<BoardScene, { kind: 'count' }>, language: Language): string =>
  language === 'ar' ? scene.nounAr || '' : language === 'fr' ? scene.nounFr || '' : scene.nounEn || '';

const GLOW: Record<
  BoardTint,
  { edge: string; shadow: string; ink: string; inkGlow: string; accent: string; orbRim: string; orbRimSoft: string }
> = {
  warm: {
    edge: 'linear-gradient(150deg, rgba(120,232,214,0.9) 0%, rgba(240,183,116,0.75) 55%, rgba(120,232,214,0.85) 100%)',
    shadow: '0 0 24px rgba(94,222,204,0.35), 0 0 44px rgba(240,183,116,0.22)',
    ink: '#f7f2e4',
    inkGlow: '0 0 12px rgba(120,232,214,0.55)',
    accent: '#f0b774',
    orbRim: '#8ff0dd',
    orbRimSoft: 'rgba(143,240,221,0.55)',
  },
  cool: {
    edge: 'linear-gradient(150deg, rgba(110,231,255,0.9) 0%, rgba(139,92,246,0.8) 55%, rgba(56,189,248,0.85) 100%)',
    shadow: '0 0 26px rgba(110,231,255,0.45), 0 0 52px rgba(139,92,246,0.35)',
    ink: '#dff4ff',
    inkGlow: '0 0 14px rgba(110,231,255,0.7)',
    accent: '#a78bfa',
    orbRim: '#9be8ff',
    orbRimSoft: 'rgba(155,232,255,0.5)',
  },
};

/**
 * The glass, in its own art space: 440 x 710, portrait, as agreed with the art
 * side. Text bands are fixed shares of the panel height so the layout never
 * shifts between shots: value at 28%, label at 36%, drawing 44%-84%, footer 92%.
 */
const W = 440;
const H = 710;
const BAND = { value: 0.28, label: 0.36, drawTop: 0.44, drawBottom: 0.84, footer: 0.92 };

/** Where each object sits, so counting reads left to right, row by row. */
/** Ambient mode scatters the same objects, so they read as floating in the scene. */
const scatterFor = (total: number): { x: number; y: number; r: number }[] =>
  gridFor(total).map((c, i) => ({
    x: c.x + (((i * 37) % 9) - 4),
    y: c.y + (((i * 53) % 9) - 4),
    r: c.r * 0.92,
  }));

const gridFor = (total: number): { x: number; y: number; r: number }[] => {
  const perRow = total > 40 ? 10 : total > 24 ? 8 : total > 12 ? 6 : 4;
  const rows = Math.max(1, Math.ceil(total / perRow));
  const r = Math.max(9, Math.min(19, 190 / perRow));
  const left = 24;
  const right = W - 24;
  const colGap = perRow > 1 ? (right - left) / (perRow - 1) : 0;
  const top = H * BAND.drawTop + 10;
  const bottom = H * BAND.drawBottom;
  const rowGap = rows > 1 ? (bottom - top) / (rows - 1) : 0;
  const out: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < total; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const inRow = Math.min(perRow, total - row * perRow);
    const rowWidth = colGap * (inRow - 1);
    const startX = (W - rowWidth) / 2;
    out.push({ x: startX + col * colGap, y: top + row * rowGap, r });
  }
  return out;
};

export const AnimatedBoard: React.FC<{
  scene: BoardScene;
  mode?: BoardMode;
  language: Language;
  playing?: boolean;
  /** Changes when the board moves to another scene, so the animation restarts. */
  sceneKey?: string | number;
  /**
   * The clip's own clock, in seconds. When it is given, the count is read off
   * the voice instead of a timer: the objects and the number move with her.
   */
  clock?: number | null;
  /** The stretch of the clip in which the objects arrive. */
  countWindow?: { start: number; end: number };
}> = ({ scene, mode = 'room', language, playing = true, sceneKey = 0, clock = null, countWindow }) => {
  const glow = GLOW[TINT_FOR_MODE[mode]];
  const chrome = mode !== 'ambient';
  const total = scene.kind === 'count' ? scene.total : 0;
  const bodyText =
    scene.kind === 'text' ? (language === 'ar' ? scene.ar : language === 'fr' ? scene.fr : scene.en) : '';
  const valueText =
    scene.kind === 'text'
      ? language === 'ar'
        ? scene.valueAr || ''
        : language === 'fr'
          ? scene.valueFr || ''
          : scene.valueEn || ''
      : '';
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (clock != null && countWindow) return undefined;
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

  // On a clip, the count is a function of where the voice is. It never starts at
  // zero: a board that waits for the voice opens on an empty glowing panel, which
  // reads as broken rather than as a pause. The first object is already on the
  // board from the first frame, and the rest arrive with her voice.
  const onClock = clock != null && countWindow && total > 0;
  const synced = onClock
    ? Math.min(total, Math.ceil(((clock - countWindow.start) / (countWindow.end - countWindow.start)) * total))
    : shown;
  // Never an empty board: the first object and its number are on the panel from
  // the first frame, whether the count is driven by the clip clock or by the timer.
  const live = total > 0 ? Math.max(1, onClock ? synced : shown) : shown;

  const cells = useMemo(() => {
    const base = mode === 'ambient' ? scatterFor(total) : gridFor(total);
    // Arabic counts from the right: the first object belongs where the eye lands.
    return language === 'ar' ? base.map((c) => ({ ...c, x: W - c.x })) : base;
  }, [total, mode, language]);
  const stars = useMemo(
    () =>
      Array.from({ length: 52 }).map((_, i) => ({
        x: ((i * 97) % W) + ((i * 13) % 7),
        y: ((i * 53) % H) + ((i * 29) % 5),
        r: i % 5 === 0 ? 1.7 : 0.9,
        o: 0.2 + ((i * 37) % 45) / 100,
      })),
    [],
  );
  const noun = scene.kind === 'count' ? nounFor(scene, language) : '';
  const done = live >= total && total > 0;
  const isText = scene.kind === 'text';

  return (
    <div className="relative h-full w-full" style={{ containerType: 'inline-size' }}>
      {mode === 'space' && (
        <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: '18px' }} aria-hidden="true">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
            <rect width={W} height={H} fill="#05070f" />
            {stars.map((s, i) => (
              <circle key={`sky-${i}`} cx={s.x} cy={s.y} r={s.r} fill="#cfe4ff" opacity={s.o} />
            ))}
          </svg>
        </div>
      )}

      <div
        className="relative h-full w-full"
        style={
          chrome
            ? { borderRadius: '18px', padding: '1.5px', background: glow.edge, boxShadow: glow.shadow }
            : { borderRadius: '0px', padding: 0, background: 'transparent', boxShadow: 'none' }
        }
      >
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            borderRadius: chrome ? '16px' : '0px',
            background: chrome
              ? 'radial-gradient(120% 110% at 50% -10%, rgba(46,66,104,0.95) 0%, rgba(16,24,46,0.96) 45%, rgba(6,10,20,0.97) 100%)'
              : 'transparent',
            boxShadow: chrome ? 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -40px 60px rgba(0,0,0,0.35)' : 'none',
          }}
        >
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={isText ? bodyText : undefined}>
          {isText && valueText ? (
            <text
              x={W / 2}
              y={valueText.length > 8 ? H * BAND.value + 20 : H * BAND.value + 34}
              textAnchor="middle"
              fill={glow.ink}
              style={{ font: `900 ${valueText.length > 8 ? 240 : 340}px/1 ${NUMBER_FONT(language)}`, filter: `drop-shadow(${glow.inkGlow})` }}
            >
              {valueText}
            </text>
          ) : null}
          {/* The count on the panel keeps up with the counting. A one-digit count is
              drawn smaller, because a single Arabic-Indic 1 at 300px is a white bar
              and reads as a loading stripe rather than as a number. */}
          <text
            x={W / 2}
            y={H * BAND.value + 26}
            textAnchor="middle"
            fill={glow.ink}
            style={{ font: `900 ${live < 10 ? 104 : 300}px/1 ${NUMBER_FONT(language)}`, filter: `drop-shadow(${glow.inkGlow})` }}
          >
            {live < 10 && total > 0
              ? `${boardNumber(live, language)} ${
                  language === 'ar' ? 'من' : language === 'fr' ? 'sur' : 'of'
                } ${boardNumber(total, language)}`
              : boardNumber(live, language)}
          </text>

          {/* What the number is counting towards, so the panel reads as a count
              from the first frame instead of one lonely numeral. */}
          {total > 0 && live >= 10 && (
            <text
              x={W / 2}
              y={H * BAND.label + 10}
              textAnchor="middle"
              fill={glow.accent}
              opacity={0.9}
              style={{ font: `700 40px/1 ${NUMBER_FONT(language)}` }}
            >
              {language === 'ar'
                ? `من ${boardNumber(total, language)}`
                : language === 'fr'
                  ? `sur ${total}`
                  : `of ${total}`}
            </text>
          )}

          {cells.map((c, i) => {
            if (i >= live) {
              // The rest of the field is already on the board, faint: the frame
              // reads as counting up rather than one dot in an empty panel.
              return (
                <circle
                  key={`slot-${i}`}
                  cx={c.x}
                  cy={c.y}
                  r={c.r * 0.5}
                  fill="none"
                  stroke={glow.orbRim}
                  strokeOpacity={0.22}
                  strokeWidth={1.5}
                />
              );
            }
            return <Orange key={`cell-${i}`} cx={c.x} cy={c.y} r={c.r} seed={i} accent={glow.accent} fresh={i === live - 1} />;
          })}

          <OrangeDefs />
        </svg>

        {/* The words on the glass are real text laid over the art: Arabic joins
            properly here, and the bands never move between shots. */}
        {isText && bodyText ? (
          <div
            className="noor-board-body absolute inset-x-0 px-4 text-center"
            style={{
              top: valueText ? '52%' : '40%',
              transform: 'translateY(-50%)',
              color: glow.accent,
              whiteSpace: 'pre-line',
            }}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          >
            {bodyText}
          </div>
        ) : null}
      </div>

      </div>

      <style>{`
.noor-board-noun { font: 700 20px/1 'Cairo', 'Tajawal', system-ui, sans-serif; font-size: 4.4cqw; }
.noor-board-body { font: 700 24px/1.35 'Cairo', 'Tajawal', system-ui, sans-serif; font-size: 5.2cqw; }
.noor-board-footer { font: 800 16px/1 'Cairo', 'Tajawal', system-ui, sans-serif; font-size: 3.6cqw; letter-spacing: 0.01em; }
@keyframes orangeLand { 0% { transform: scale(0.3) translateY(-14px); opacity: 0; } 60% { transform: scale(1.08) translateY(0); opacity: 1; } 80% { transform: scale(0.97); } 100% { transform: scale(1); opacity: 1; } }
@keyframes boardPop { from { transform: scale(0.45); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { @keyframes boardPop { from { opacity: 1; transform: none; } to { opacity: 1; transform: none; } } }`}</style>
    </div>
  );
};

export default AnimatedBoard;

/**
 * The room the board hangs in, drawn in code so it never carries a painted
 * numeral. Warm classroom for the room and seated environments, starfield for
 * space. It sits behind the panel and behind Miss Noor.
 */
export const StageBackdrop: React.FC<{ mode: BoardMode }> = ({ mode }) => {
  // The plate is the look: the drawn room and starfield only fill in when the
  // art for that world has not arrived.
  const [plateMissing, setPlateMissing] = useState(false);
  if (mode !== 'ambient' && !plateMissing) {
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={`/noor/env/${mode}.webp`}
          alt=""
          onError={() => setPlateMissing(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    );
  }
  if (mode === 'space') {
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#070b1c 0%,#0a1030 45%,#05070f 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 40% at 22% 18%, rgba(110,231,255,0.18) 0%, rgba(110,231,255,0) 70%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(55% 45% at 78% 72%, rgba(139,92,246,0.22) 0%, rgba(139,92,246,0) 70%)' }} />
        <svg viewBox="0 0 100 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {Array.from({ length: 70 }).map((_, i) => (
            <circle
              key={`bd-${i}`}
              cx={((i * 37) % 100) + ((i * 7) % 3)}
              cy={((i * 53) % 200) + ((i * 11) % 3)}
              r={i % 6 === 0 ? 0.55 : 0.3}
              fill="#cfe4ff"
              opacity={0.2 + ((i * 29) % 50) / 100}
            />
          ))}
        </svg>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-x-0 top-0" style={{ bottom: '26%', background: 'linear-gradient(180deg,#f7e6cb 0%,#eed6b4 55%,#e2c49c 100%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(55% 45% at 12% 12%, rgba(255,222,168,0.55) 0%, rgba(255,222,168,0) 70%)' }} />
      <div className="absolute inset-x-0 bottom-0" style={{ height: '26%', background: 'linear-gradient(180deg,#c39a6d 0%,#a97f52 45%,#8a6339 100%)' }} />
      <div className="absolute inset-x-0" style={{ bottom: '26%', height: '2px', background: 'rgba(90,62,36,0.35)' }} />
      <div
        className="absolute"
        style={{
          right: '6%',
          bottom: '20%',
          width: '58%',
          height: '7%',
          background: 'radial-gradient(50% 50% at 50% 50%, rgba(60,38,18,0.38) 0%, rgba(60,38,18,0) 70%)',
          filter: 'blur(2px)',
        }}
      />
    </div>
  );
};
