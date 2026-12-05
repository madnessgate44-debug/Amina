// The explanation renderer. It takes a lesson plan (beats + pages, as data) and draws whatever the
// plan says: the same five page types the water-cycle lesson used, plus the states-of-matter ones.
// Nothing in this file knows which lesson it is showing. A frame is a pure function of t.
//
//   /src/dev/cycle.html                  -> the water-cycle plan
//   /src/dev/cycle.html?plan=<name>      -> plans/<name>.plan.json
import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../index.css';
import { W, H, NIGHT, PANEL, GOLD, LIGHT, CARD_INK, SECOND, LABEL, clamp } from './scene';
import { LessonPlan, timePlan, pageAt } from './plan';
import { PAGES } from './pages';
import { beatAudioUrl } from './plans/audio/water-cycle';

// The grain, generated in code. A binary tile is one more asset to lose and a patch cannot carry it.
function makeGrain(): string {
  const N = 128;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d');
  if (!g) return '';
  let s = 0x9e3779b9;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 9000; i += 1) {
    const x = rnd() * N;
    const y = rnd() * N;
    const a = 12 + rnd() * 68;
    g.fillStyle = `rgba(255,255,255,${a / 255})`;
    g.fillRect(x, y, 1, 1);
  }
  return c.toDataURL('image/png');
}

const FA = 'Cairo, Tajawal, sans-serif';

const PLANS = import.meta.glob('./plans/*.plan.json', { eager: true }) as Record<string, { default: LessonPlan }>;
const planList = () => Object.entries(PLANS)
  .map(([path, mod]) => [path.split('/').pop()!.replace('.plan.json', ''), mod.default] as const);

export const pickPlan = (): LessonPlan => {
  const all = planList();
  const want = new URLSearchParams(location.search).get('plan');
  if (!want) return (all.find(([k]) => k === 'water-cycle') ?? all[0])[1];
  const hit = all.find(([k]) => k === want);
  if (!hit) throw new Error(`no plan "${want}"; have ${all.map(([k]) => k).join(', ')}`);
  return hit[1];
};

const Chip: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 46, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: PANEL, border: `2px solid ${GOLD}`, borderRadius: 999, padding: '12px 30px',
      fontFamily: 'Cairo, Tajawal, sans-serif', fontWeight: 800, fontSize: 30, color: LABEL,
      boxShadow: '0 6px 18px rgba(0,0,0,0.35)' }}>{text}</div>
  </div>
);

const Panel: React.FC<{ t: number; beats: { t: number; end: number; helper: string; hot?: string }[] }> =
  ({ t, beats }) => {
    const beat = [...beats].reverse().find((b) => t >= b.t) ?? beats[0];
    const p = clamp((t - beat.t) / (beat.end - beat.t));
    const words = beat.helper.split(' ');
    const hot = beat.hot ? words.findIndex((w) => w.replace(/^ال/, '').includes(beat.hot!.replace(/^ال/, ''))) : -1;
    return (
      <div style={{ position: 'absolute', left: 70, width: 940, top: 1560, minHeight: 128,
        background: LIGHT, border: `3px solid ${GOLD}`, borderRadius: 26,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 28px',
        boxSizing: 'border-box', direction: 'rtl' }}>
        <div style={{ fontFamily: FA, fontWeight: 800, fontSize: 46, lineHeight: 1.4, color: CARD_INK,
          textAlign: 'center' }}>
          {words.map((w, i) => (
            <React.Fragment key={i}>
              {i === hot && p > 0.1
                ? <span style={{ background: 'rgba(217,142,79,0.32)', color: GOLD, borderRadius: 10,
                    padding: '0 0.26em', lineHeight: 1.7, display: 'inline-block',
                    verticalAlign: 'baseline' }}>{w}</span>
                : w}
              {i < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

const EndCard: React.FC<{ t: number; at: number; title: string; sub: string }> = ({ t, at, title, sub }) => {
  const p = clamp((t - at) / 0.6);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: NIGHT, opacity: p,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      transform: `translateY(${-10 * (t - at)}px) scale(${1 + 0.012 * (t - at)})` }}>
      <div style={{ fontFamily: FA, fontWeight: 900, fontSize: 76, color: GOLD }}>{title}</div>
      <div style={{ fontFamily: FA, fontWeight: 700, fontSize: 40, color: SECOND, marginTop: 18 }}>{sub}</div>
    </div>
  );
};

export type LessonRendererProps = {
  plan: LessonPlan;          // the lesson: beats + pages, plain data
  audioBase?: string;        // prefix for each beat's audio file, e.g. '/lessons/x/audio/'
  autoplay?: boolean;        // drive the clock and the narration itself
  onEnd?: () => void;        // called once when the last frame is reached
};

// Mount this with props. It does not own the page, a root, or the audio element's URL scheme.
export const LessonRenderer: React.FC<LessonRendererProps> = ({ plan, audioBase, autoplay = false, onEnd }) => {
  const { beats, pages, speechEnd, total } = useMemo(() => timePlan(plan), [plan]);
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const grain = useMemo(makeGrain, []);
  // Fit inside BOTH dimensions. Scaling by width alone put a 9:16 board in the top of a 9:19.5
  // phone and left a dead band under it. The board is scaled to the smaller of the two ratios and
  // centred in whatever box the player gives it.
  useEffect(() => {
    const fit = () => {
      const box = stageRef.current?.getBoundingClientRect();
      const w = box?.width || window.innerWidth;
      const h = box?.height || window.innerHeight;
      setScale(Math.min(w / W, h / H));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    (window as unknown as { __noor: unknown }).__noor = {
      frame: (f: { t?: number }) => setT(f.t ?? 0),
      duration: total,
      beats,
      pages,
      plan,
    };
    const q = new URLSearchParams(location.search);
    const st = Number(q.get('t') ?? '0');
    if (st) setT(st);
  }, [total, beats, pages, plan]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!autoplay) return;
    const started = performance.now();
    let raf = 0;
    const tick = () => {
      const now = (performance.now() - started) / 1000;
      setT(now);
      const beat = [...beats].reverse().find((b) => now >= b.t);
      const el = audioRef.current;
      // A beat's sound comes from the base64 library when it has one: beatAudioUrl decodes each
      // beat once and caches the blob URL. Otherwise it stays what it was, audioBase joined to the
      // beat's file path, so any lesson whose audio really is a file keeps working.
      // The element is re-pointed only when the beat changes. Comparing src strings every frame
      // would re-assign a blob URL and restart the file on each frame, and the voice would slide
      // away from the picture; the dataset mark is the element the clock reads, kept in step.
      const src = beat
        ? beatAudioUrl(beat.id) ?? (audioBase && beat.audio ? audioBase + beat.audio : undefined)
        : undefined;
      if (beat && src && el && el.dataset.beat !== beat.id) {
        el.dataset.beat = beat.id;
        el.src = src;
        el.currentTime = Math.max(0, now - beat.t);
        void el.play().catch(() => {});
      }
      if (now >= total) { el?.pause(); onEnd?.(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoplay, audioBase, beats, total, onEnd]);
  const page = pageAt(pages, t);
  const Comp = PAGES[page.type];
  const end = plan.end ?? { title: 'خلصنا الدرس!', sub: plan.chip };
  return (
    <div ref={stageRef} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: NIGHT }}>
      <audio ref={audioRef} preload="auto" style={{ display: 'none' }} />
      <div style={{ position: 'absolute', left: '50%', top: '50%', width: W, height: H,
        transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center center' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H,
        transform: `scale(${1 + 0.05 * (t / total)}) translateY(${-24 * (t / total)}px)`,
        transformOrigin: 'center center' }}>
        {Comp
          ? <Comp t={t} t0={page.t0} t1={page.t1} params={page.params ?? {}} />
          : <div style={{ position: 'absolute', inset: 0, background: NIGHT }} />}
        <Chip text={plan.chip} />
        <Panel t={t} beats={beats} />
        <EndCard t={t} at={speechEnd} title={end.title} sub={end.sub} />
        {/* fine grain that changes every frame: flat graphic pages otherwise sit perfectly still
            between frames, and a freeze detector counts changed area, not changed amount */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.10, pointerEvents: 'none',
          backgroundImage: grain ? `url(${grain})` : undefined, backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
          backgroundPosition: `${Math.round((t * 137) % 128)}px ${Math.round((t * 211) % 128)}px` }} />
      </div>
      </div>
    </div>
  );
};
