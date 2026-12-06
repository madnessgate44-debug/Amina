/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * A lesson page drawn in crayon, on a clock, with no video file.
 *
 * The page is a photograph of real crayon on real paper, so nothing here draws ink. Two pictures
 * carry the whole lesson: the empty plate at the bottom, and the finished page on top of it,
 * revealed through an SVG mask. The mask holds one white path per stroke, and each stroke's dash
 * offset is driven by the same clock as the narration, so the photograph's own crayon appears
 * stroke by stroke, pixel for pixel, exactly as it was drawn.
 *
 * The clock is the narration audio's own currentTime, not a timer: a stall in the audio stalls the
 * drawing, and a pause resumes both together. A lesson with no audio falls back to wall time.
 *
 * A real page arrives with thousands of short strokes, so nothing here goes through React per
 * frame: the paths are built once, and the clock writes the dash offset straight onto the handful
 * of paths whose window is open. Strokes that share a window and a width animate identically, so
 * they are merged into one path.
 *
 * The page is also cut into a grid of tiles, each with its own mask over its own patch of the same
 * photograph. Changing one stroke then costs one patch, not the whole page: measured on a 4x4 grid
 * a full-page mask held 21 fps and the same mask split sixteen ways holds 60.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

/** Strokes that share a window and a width animate identically, so they become one path. */
type InkWindow = { d: string; w: number; t0: number; t1: number };

const groupWindows = (strokes: PageStroke[]): InkWindow[] => {
  const map = new Map<string, InkWindow>();
  for (const s of strokes) {
    const key = `${s.t0}|${s.t1}|${s.w}`;
    const found = map.get(key);
    if (found) found.d += ` ${s.d}`;
    else map.set(key, { d: s.d, w: s.w, t0: s.t0, t1: s.t1 });
  }
  return [...map.values()].sort((a, b) => a.t0 - b.t0);
};

/** The tile grid the page is cut into. 4x4 measured at a steady 60 fps on the real page. */
const TILE_COUNT = 16;

type Tile = { x: number; y: number; w: number; h: number; windows: number[] };

/** The bounding box of a path, read from its numbers: every command here is M/L. */
const boxOf = (d: string): [number, number, number, number] => {
  const nums = d.match(/-?\d+(?:\.\d+)?/g);
  if (!nums) return [0, 0, 0, 0];
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = Number(nums[i]);
    const y = Number(nums[i + 1]);
    if (x < x1) x1 = x;
    if (x > x2) x2 = x;
    if (y < y1) y1 = y;
    if (y > y2) y2 = y;
  }
  return [x1, y1, x2, y2];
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
  const pathRefs = useRef<Array<SVGPathElement[] | undefined>>([]);
  const [sheet, setSheet] = useState<PageStrokes | null>(null);
  const [failed, setFailed] = useState(false);
  // A track that will not load must not stop the page: the drawing moves to wall time instead.
  // The switch happens in the error handler itself, so it costs one frame, not a stall.
  const audioDeadRef = useRef(false);
  const fallbackRef = useRef<{ wall: number; ms: number } | null>(null);
  const lastMsRef = useRef(0);
  const markAudioDead = useCallback(() => {
    if (audioDeadRef.current) return;
    audioDeadRef.current = true;
    fallbackRef.current = { wall: performance.now(), ms: lastMsRef.current };
  }, []);
  // The sheet runs past the photograph. The page is 2:3 and a phone is taller, so the bands above and
  // below it are painted the page's own paper colour, the sheet's top and bottom edges are feathered
  // into it, and one noise layer covers the whole player so the flat paper and the photograph read as
  // one sheet. No bitmap is copied to do it: a stretched webp shows its block edges as a grid.
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [sheetSize, setSheetSize] = useState<{ w: number; h: number } | null>(null);
  const [paperTone, setPaperTone] = useState<string | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const W = img.naturalWidth;
      const H = img.naturalHeight;
      if (!W || !H) return;
      setSheetSize({ w: W, h: H });
      // The paper's own colour: the median of four corner patches, so neither crayon nor the sheet's
      // edge can pull it.
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) return;
      g.drawImage(img, 0, 0);
      const P = 12;
      const corners: Array<[number, number]> = [
        [2, 2],
        [W - P - 2, 2],
        [2, H - P - 2],
        [W - P - 2, H - P - 2],
      ];
      const vals: number[][] = [[], [], []];
      for (const [x, y] of corners) {
        let data: ImageData;
        try {
          data = g.getImageData(x, y, P, P);
        } catch {
          return;
        }
        for (let i = 0; i < data.data.length; i += 4) {
          vals[0].push(data.data[i]);
          vals[1].push(data.data[i + 1]);
          vals[2].push(data.data[i + 2]);
        }
      }
      const med = (a: number[]) => {
        a.sort((q, r) => q - r);
        return a[Math.floor(a.length / 2)];
      };
      setPaperTone(`rgb(${med(vals[0])},${med(vals[1])},${med(vals[2])})`);
    };
    img.src = pageSrc;
    return () => {
      cancelled = true;
    };
  }, [pageSrc]);

  // The sheet's own rectangle inside the player, so the feather sits on the page's edge and not on the
  // player's.
  const pageBox =
    sheetSize && box.w && box.h
      ? (() => {
          const sc = Math.min(box.w / sheetSize.w, box.h / sheetSize.h);
          const pw = sheetSize.w * sc;
          const ph = sheetSize.h * sc;
          return { left: (box.w - pw) / 2, top: (box.h - ph) / 2, width: pw, height: ph };
        })()
      : null;

  // 32 px of alpha at each end of the sheet: the paper fades into the flat colour instead of ending on
  // a line. The drawing keeps 30 px of margin, so nothing drawn is softened.
  const feather =
    'linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,1) 32px, rgba(0,0,0,1) calc(100% - 32px), rgba(0,0,0,0) 100%)';

  const [needsTap, setNeedsTap] = useState(gate);
  const [finished, setFinished] = useState(false);
  const finishedRef = useRef(false);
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

  const windows = useMemo(() => (sheet ? groupWindows(sheet.strokes) : []), [sheet]);

  // The last stroke's window closing is the end of the drawing. From then on the page is shown
  // whole, with no mask at all, so a stroke that ends a millisecond early can never leave a piece
  // of the drawing missing at the end.
  const lastT1 = useMemo(
    () => windows.reduce((m, s) => (s.t1 > m ? s.t1 : m), 0),
    [windows],
  );

  // Whichever comes first: the last stroke's window closing, or the narration ending. A stroke list
  // can run a few tens of milliseconds past the audio, and the page must not be left with a piece
  // missing when the narration stops.
  const endAt = sheet?.durationMs ? Math.min(lastT1, sheet.durationMs) : lastT1;

  const idBase = useMemo(() => `page-ink-${Math.random().toString(36).slice(2, 9)}`, []);
  const softId = `${idBase}-soft`;
  const grainId = `${idBase}-grain`;

  const w = sheet?.w ?? 1080;
  const h = sheet?.h ?? 1920;

  // The grid. A window goes into every tile its box touches, so a stroke that crosses a seam is
  // drawn in both and clipped by each: the two halves meet exactly.
  const tiles = useMemo<Tile[]>(() => {
    const cols = Math.ceil(Math.sqrt(TILE_COUNT));
    const rows = Math.ceil(TILE_COUNT / cols);
    const tw = w / cols;
    const th = h / rows;
    const grid: Tile[] = [];
    for (let t = 0; t < cols * rows; t += 1) {
      grid.push({ x: (t % cols) * tw, y: Math.floor(t / cols) * th, w: tw, h: th, windows: [] });
    }
    windows.forEach((win, i) => {
      const [x1, y1, x2, y2] = boxOf(win.d);
      for (const tile of grid) {
        if (x1 <= tile.x + tile.w && x2 >= tile.x && y1 <= tile.y + tile.h && y2 >= tile.y) {
          tile.windows.push(i);
        }
      }
    });
    return grid;
  }, [windows, w, h]);

  // The mask paths never change after the sheet lands, so they are built once and React is kept
  // out of the animation entirely.
  const tileNodes = useMemo(
    () =>
      tiles.map((tile, t) => {
        const maskId = `${idBase}-m${t}`;
        const clipId = `${idBase}-c${t}`;
        return (
          <g key={t}>
            <defs>
              <clipPath id={clipId}>
                <rect x={tile.x} y={tile.y} width={tile.w} height={tile.h} />
              </clipPath>
              <mask id={maskId} maskUnits="userSpaceOnUse" x={tile.x} y={tile.y} width={tile.w} height={tile.h}>
                <rect x={tile.x} y={tile.y} width={tile.w} height={tile.h} fill="#000" />
                <g filter={`url(#${softId})`}>
                  {tile.windows.map((i) => (
                    <path
                      key={i}
                      ref={(el) => {
                        if (!pathRefs.current[i]) pathRefs.current[i] = [];
                        const list = pathRefs.current[i] as SVGPathElement[];
                        if (el && !list.includes(el)) list.push(el);
                      }}
                      d={windows[i].d}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={windows[i].w}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1}
                    />
                  ))}
                </g>
              </mask>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <image
                href={pageSrc}
                x={0}
                y={0}
                width={w}
                height={h}
                preserveAspectRatio="xMidYMid meet"
                mask={`url(#${maskId})`}
              />
            </g>
          </g>
        );
      }),
    [tiles, windows, idBase, pageSrc, softId, w, h],
  );

  // The clock. Audio when there is audio, wall time otherwise, so a silent page still draws - and
  // wall time too when the track errors or never starts, so a missing file degrades instead of
  // freezing the page on currentTime 0.
  // It writes the dash offset straight onto the open paths: no state, no render, no frame cost
  // that grows with the number of strokes on the page.
  useEffect(() => {
    if (needsTap || !sheet || !windows.length) return undefined;
    let raf = 0;
    let head = 0;
    const active: number[] = [];
    const startedAt = performance.now();
    const tick = () => {
      const audio = audioRef.current;
      let ms: number;
      if (audio && audioSrc && !audioDeadRef.current) {
        ms = audio.currentTime * 1000;
        // A missing file reports an error, and a track that never reaches its first frame does not
        // move the clock at all: both fall back to wall time rather than sitting at zero.
        const stuck = ms <= 0 && performance.now() - startedAt > 3000 && audio.readyState < 2;
        if (audio.error || stuck) {
          markAudioDead();
          ms = fallbackRef.current ? fallbackRef.current.ms + (performance.now() - fallbackRef.current.wall) : ms;
        }
      } else if (audio && audioSrc && audioDeadRef.current) {
        if (!fallbackRef.current) fallbackRef.current = { wall: performance.now(), ms: lastMsRef.current };
        ms = fallbackRef.current.ms + (performance.now() - fallbackRef.current.wall);
      } else {
        ms = performance.now() - startedAt;
      }
      lastMsRef.current = ms;
      while (head < windows.length && windows[head].t0 <= ms) {
        active.push(head);
        head += 1;
      }
      for (let k = active.length - 1; k >= 0; k -= 1) {
        const i = active[k];
        const win = windows[i];
        const p = clamp01((ms - win.t0) / Math.max(1, win.t1 - win.t0));
        const els = pathRefs.current[i];
        if (els) {
          const value = String(1 - p);
          for (const el of els) el.setAttribute('stroke-dashoffset', value);
        }
        if (p >= 1) active.splice(k, 1);
      }
      if (ms >= endAt && !finishedRef.current) {
        finishedRef.current = true;
        setFinished(true);
      }
      if (ms >= sheet.durationMs && !endedRef.current) {
        endedRef.current = true;
        onEnd?.();
      }
    };
    // The loop re-arms in a finally: one bad frame must not stop the drawing for good.
    const step = () => {
      try {
        tick();
      } finally {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [needsTap, sheet, windows, audioSrc, endAt, onEnd, markAudioDead]);

  // Mounted without the gate there is no button to press, so the page has to start itself. Try the
  // track on mount; if the browser refuses it, or the clock has not moved within half a second,
  // show the button instead. No route may ever land on a blank sheet with no way in.
  useEffect(() => {
    if (needsTap || !sheet || !audioSrc || audioDeadRef.current) return undefined;
    const audio = audioRef.current;
    if (!audio) return undefined;
    let cancelled = false;
    const started = audio.play();
    if (started && typeof started.catch === 'function') {
      started.catch(() => {
        if (!cancelled) setNeedsTap(true);
      });
    }
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const el = audioRef.current;
      if (el && !audioDeadRef.current && (el.paused || el.currentTime <= 0)) setNeedsTap(true);
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [needsTap, sheet, audioSrc]);

  const begin = () => {
    setNeedsTap(false);
    const audio = audioRef.current;
    if (audio && audioSrc && !audioDeadRef.current) {
      const started = audio.play();
      if (started && typeof started.catch === 'function') {
        // A refusal lands back on the plate, never on a silent drawing.
        started.catch(() => setNeedsTap(true));
      }
    }
  };

  return (
    <div
      ref={boxRef}
      className="relative h-full w-full overflow-hidden"
      data-testid="page-draw-lesson"
      style={{ backgroundColor: paperTone ?? '#EDE4CF' }}
    >
      {/* The sheet, with its top and bottom edges feathered into the paper colour. */}
      <div
        className="absolute"
        style={
          pageBox
            ? {
                left: pageBox.left,
                top: pageBox.top,
                width: pageBox.width,
                height: pageBox.height,
                WebkitMaskImage: feather,
                maskImage: feather,
              }
            : { inset: 0 }
        }
      >
      {/* The empty plate: paper and wood, no crayon. */}
      <img
        src={plateSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {/* Once the last stroke's window has closed the page is simply the photograph. */}
      {finished && (
        <img
          src={pageSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}

      {/* The finished page, revealed through the stroke mask, one patch at a time. */}
      {!finished && (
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
        </defs>
        {tileNodes}
      </svg>
      )}

      </div>

      {/* One grain over the whole player: the flat paper and the photograph read as one sheet. At 0.04
          it does not touch the crayon. */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
        style={{ opacity: 0.04 }}
      >
        <filter id={grainId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="auto"
          playsInline
          onError={markAudioDead}
        />
      )}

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
