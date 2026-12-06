/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * A lesson page drawn in crayon, on a clock, with no video file.
 *
 * The page is a photograph of real crayon on real paper, so nothing here draws ink. Two pictures
 * carry the whole lesson: the empty plate at the bottom, and the finished page on top of it,
 * revealed through an SVG mask. The mask holds one path per stroke in white, and each stroke's
 * dash offset is driven by the same clock as the narration, so the photograph's own crayon appears
 * stroke by stroke, pixel for pixel, exactly as it was drawn.
 *
 * The clock is the narration audio's own currentTime, not a timer: a stall in the audio stalls the
 * drawing, and a pause resumes both together. A lesson with no audio falls back to wall time.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';

/** One stroke: an SVG path in the page's own coordinate space, its width, and when it is drawn. */
export type PageStroke = { d: string; w: number; t0: number; t1: number };

/** What the render side ships beside the two images. Times are milliseconds from the start. */
export type PageStrokes = {
  w: number;
  h: number;
  /** Narration file for the whole lesson, relative to this file. Optional: a silent page still draws. */
  audio?: string;
  durationMs: number;
  strokes: PageStroke[];
};

/**
 * The render side ships `{page:{width,height}, audio:{file,total_ms}, strokes:[{path,width,t0_ms,t1_ms}]}`;
 * the app wants the flat shape above. Read both, so the asset file is used exactly as it arrives.
 */
export const readSheet = (raw: any): PageStrokes => {
  const w = Number(raw?.w ?? raw?.page?.width ?? 1080);
  const h = Number(raw?.h ?? raw?.page?.height ?? 1920);
  const audio = typeof raw?.audio === 'string' ? raw.audio : raw?.audio?.file;
  const list: any[] = Array.isArray(raw?.strokes) ? raw.strokes : [];
  const strokes: PageStroke[] = list
    .map((s: any) => ({
      d: String(s?.d ?? s?.path ?? ''),
      w: Number(s?.w ?? s?.width ?? 4),
      t0: Number(s?.t0 ?? s?.t0_ms ?? 0),
      t1: Number(s?.t1 ?? s?.t1_ms ?? 0),
    }))
    .filter((s) => s.d.length > 0);
  const last = strokes.reduce((m, s) => (s.t1 > m ? s.t1 : m), 0);
  const durationMs = Number(raw?.durationMs ?? raw?.audio?.total_ms ?? 0) || last;
  return { w, h, audio: typeof audio === 'string' && audio ? audio : undefined, durationMs, strokes };
};

export interface PageDrawLessonProps {
  /** The empty paper and wood, with no crayon on it. */
  plateSrc: string;
  /** The finished page: the same paper with all of the crayon on it. */
  pageSrc: string;
  /** JSON with the stroke list, the audio and the true duration. */
  strokesPath: string;
  /** Opened from a link, so there was no tap: hold the plate until the learner taps. */
  gate: boolean;
  onEnd?: () => void;
  startLabel?: string;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export const PageDrawLesson: React.FC<PageDrawLessonProps> = ({
  plateSrc,
  pageSrc,
  strokesPath,
  gate,
  onEnd,
  startLabel = 'ابدأ الدرس',
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [sheet, setSheet] = useState<PageStrokes | null>(null);
  const [failed, setFailed] = useState(false);
  const [needsTap, setNeedsTap] = useState(gate);
  const [now, setNow] = useState(0);
  const endedRef = useRef(false);

  // The stroke list is the only thing fetched: the two pictures are plain images.
  useEffect(() => {
    let cancelled = false;
    fetch(strokesPath)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: any) => {
        const sheetIn = readSheet(data);
        if (!sheetIn.strokes.length) throw new Error('no strokes');
        if (!cancelled) setSheet(sheetIn);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [strokesPath]);

  const audioSrc = useMemo(() => {
    if (!sheet?.audio) return null;
    const base = strokesPath.slice(0, strokesPath.lastIndexOf('/') + 1);
    return sheet.audio.startsWith('/') ? sheet.audio : base + sheet.audio;
  }, [sheet, strokesPath]);

  // The clock. Audio when there is audio, wall time otherwise, so a silent page still draws.
  useEffect(() => {
    if (needsTap || !sheet) return undefined;
    let raf = 0;
    const startedAt = performance.now();
    const tick = () => {
      const audio = audioRef.current;
      const ms = audio && audioSrc ? audio.currentTime * 1000 : performance.now() - startedAt;
      setNow(ms);
      if (ms >= sheet.durationMs && !endedRef.current) {
        endedRef.current = true;
        onEnd?.();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [needsTap, sheet, audioSrc, onEnd]);

  const begin = () => {
    setNeedsTap(false);
    const audio = audioRef.current;
    if (audio && audioSrc) {
      const started = audio.play();
      if (started && typeof started.catch === 'function') {
        // A refusal lands back on the plate, never on a silent drawing.
        started.catch(() => setNeedsTap(true));
      }
    }
  };

  // The last stroke's window closing is the end of the drawing. From then on the page is shown
  // whole, with no mask at all, so a stroke that ends a millisecond early can never leave a piece
  // of the drawing missing at the end.
  const lastT1 = useMemo(
    () => (sheet ? sheet.strokes.reduce((m, s) => (s.t1 > m ? s.t1 : m), 0) : 0),
    [sheet],
  );
  const finished = Boolean(sheet) && now >= lastT1;

  const w = sheet?.w ?? 1080;
  const h = sheet?.h ?? 1920;
  const maskId = useMemo(() => `page-ink-${Math.random().toString(36).slice(2, 9)}`, []);
  const softId = useMemo(() => `page-soft-${Math.random().toString(36).slice(2, 9)}`, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0E1428]" data-testid="page-draw-lesson">
      {/*
        The paper is 9:16 and a phone is taller, so fitting the whole sheet leaves a band above and below.
        The plate photograph fills those bands instead of a bar: the same table, out of focus, running
        edge to edge behind the sheet. Nothing drawn is cropped to do it.
      */}
      <img
        src={plateSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-75"
      />

      {/* The empty plate: paper and wood, no crayon. */}
      <img
        src={plateSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {/* The finished page, revealed through the stroke mask. */}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          {/* A soft edge, so a wide stroke blooms onto the paper instead of stamping a hard band. */}
          <filter id={softId} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <rect x="0" y="0" width={w} height={h} fill="#000" />
            <g filter={`url(#${softId})`}>
            {(sheet?.strokes ?? []).map((s, i) => {
              const p = clamp01((now - s.t0) / Math.max(1, s.t1 - s.t0));
              return (
                <path
                  key={`${i}-${s.t0}`}
                  d={s.d}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={s.w}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - p}
                />
              );
            })}
            </g>
          </mask>
        </defs>
        <image
          href={pageSrc}
          x="0" y="0" width={w} height={h}
          preserveAspectRatio="xMidYMid meet"
          {...(finished ? {} : { mask: `url(#${maskId})` })}
        />
      </svg>

      {audioSrc && <audio ref={audioRef} src={audioSrc} preload="auto" playsInline />}

      {failed && (
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-bold text-[#F7EFE0]">
          تعذّر تحميل الصفحة
        </div>
      )}

      {needsTap && !failed && (
        <button
          type="button"
          onClick={begin}
          aria-label={startLabel}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0E1428]/45"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#12403F] shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
            <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
              <path d="M8 5v14l11-7z" fill="#FFD25E" />
            </svg>
          </span>
          <span className="text-lg font-black text-[#12403F] drop-shadow">{startLabel}</span>
        </button>
      )}
    </div>
  );
};
