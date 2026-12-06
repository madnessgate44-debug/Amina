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
  // The sheet runs past the photograph. The page is 2:3 and a phone is taller, so the paper itself is
  // continued above and below it: a patch of the page's own paper, mirrored into a seamless tile at
  // the same grain scale, sits behind the sheet. Nothing drawn is cropped or scaled to fit.
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [paper, setPaper] = useState<{ url: string; tile: number; tone: string; natW: number; natH: number } | null>(null);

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
      const src = document.createElement('canvas');
      src.width = W;
      src.height = H;
      const g = src.getContext('2d', { willReadFrequently: true });
      if (!g) return;
      g.drawImage(img, 0, 0);
      let px: Uint8ClampedArray;
      try {
        px = g.getImageData(0, 0, W, H).data;
      } catch {
        return;
      }
      const lum = (i: number) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      // The paper's own tone: the middle of the luminance histogram.
      const hist = new Uint32Array(256);
      for (let i = 0; i < px.length; i += 4) hist[Math.round(lum(i))] += 1;
      let acc = 0;
      let mid = 235;
      const half = (W * H) / 2;
      for (let v = 0; v < 256; v += 1) {
        acc += hist[v];
        if (acc >= half) {
          mid = v;
          break;
        }
      }
      // The flattest square of paper: lowest spread, and close to the page's tone.
      const P = 96;
      let best = { x: Math.floor((W - P) / 2), y: Math.floor((H - P) / 2), score: Infinity };
      for (let y = 8; y + P <= H - 8; y += 24) {
        for (let x = 8; x + P <= W - 8; x += 24) {
          let s = 0;
          let s2 = 0;
          let n = 0;
          for (let yy = y; yy < y + P; yy += 2) {
            for (let xx = x; xx < x + P; xx += 2) {
              const v = lum((yy * W + xx) * 4);
              s += v;
              s2 += v * v;
              n += 1;
            }
          }
          const mean = s / n;
          const sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
          const score = sd + Math.abs(mean - mid) * 2;
          if (score < best.score) best = { x, y, score };
        }
      }
      // Flatten the patch's own lighting before mirroring it. The paper carries a faint broad
      // gradient, and a mirrored tile of that gradient reads as a checkerboard; the grain around a
      // constant tone is what repeats as paper.
      const rowMean = new Float64Array(P);
      const colMean = new Float64Array(P);
      for (let j2 = 0; j2 < P; j2 += 1) {
        for (let i2 = 0; i2 < P; i2 += 1) {
          const v = lum(((best.y + j2) * W + best.x + i2) * 4);
          rowMean[j2] += v / P;
          colMean[i2] += v / P;
        }
      }
      const slopeOf = (means: Float64Array) => {
        let num = 0;
        let den = 0;
        for (let k = 0; k < P; k += 1) {
          const x = k - P / 2;
          num += x * means[k];
          den += x * x;
        }
        return den > 0 ? num / den : 0;
      };
      const rowSlope = slopeOf(rowMean);
      const colSlope = slopeOf(colMean);
      const flat = document.createElement('canvas');
      flat.width = P;
      flat.height = P;
      const fg = flat.getContext('2d');
      if (!fg) return;
      const pdat = fg.createImageData(P, P);
      for (let j2 = 0; j2 < P; j2 += 1) {
        for (let i2 = 0; i2 < P; i2 += 1) {
          const o = ((best.y + j2) * W + best.x + i2) * 4;
          const d = -(rowSlope * (j2 - P / 2) + colSlope * (i2 - P / 2));
          const q = (j2 * P + i2) * 4;
          pdat.data[q] = Math.max(0, Math.min(255, px[o] + d));
          pdat.data[q + 1] = Math.max(0, Math.min(255, px[o + 1] + d));
          pdat.data[q + 2] = Math.max(0, Math.min(255, px[o + 2] + d));
          pdat.data[q + 3] = 255;
        }
      }
      fg.putImageData(pdat, 0, 0);
      // Mirror the flattened patch into a 2x2 tile: every edge meets its own reflection, so the
      // tile repeats with no seam and the grain keeps its scale.
      const tile = document.createElement('canvas');
      tile.width = P * 2;
      tile.height = P * 2;
      const tg = tile.getContext('2d');
      if (!tg) return;
      const put = (dx: number, dy: number, sx: number, sy: number) => {
        tg.save();
        tg.translate(dx + (sx < 0 ? P * 2 : 0), dy + (sy < 0 ? P * 2 : 0));
        tg.scale(sx, sy);
        tg.drawImage(flat, 0, 0, P, P, 0, 0, P, P);
        tg.restore();
      };
      put(0, 0, 1, 1);
      put(P, 0, -1, 1);
      put(0, P, 1, -1);
      put(P, P, -1, -1);
      const cx = (best.y + P / 2) * W + best.x + P / 2;
      const tone = `rgb(${px[cx * 4]},${px[cx * 4 + 1]},${px[cx * 4 + 2]})`;
      setPaper({ url: tile.toDataURL('image/png'), tile: P * 2, tone, natW: W, natH: H });
    };
    img.src = plateSrc;
    return () => {
      cancelled = true;
    };
  }, [plateSrc]);

  // The paper behind the sheet is drawn at the sheet's own scale, so the grain does not jump at the edge.
  const paperScale =
    paper && box.w && box.h ? Math.min(box.w / paper.natW, box.h / paper.natH) : 0;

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
      style={{
        // The page is 2:3 and a phone is taller, so the sheet's own paper runs edge to edge behind it.
        backgroundColor: paper?.tone ?? '#EFEADA',
        backgroundImage: paper ? `url(${paper.url})` : undefined,
        backgroundSize: paper && paperScale ? `${paper.tile * paperScale}px ${paper.tile * paperScale}px` : undefined,
      }}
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
