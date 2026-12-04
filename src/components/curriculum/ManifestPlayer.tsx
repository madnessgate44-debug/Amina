/**
 * Plays a lesson from a scene manifest: her audio per scene, the clip or held
 * still for that scene, and the timed overlay events that draw the objects the
 * line talks about. Overlay state is derived from the audio clock, so what is
 * drawn always lands with her voice.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { validateManifest, type LessonManifest, type ManifestOverlay, type ManifestRect, type ManifestScene } from '../../lessons/manifest';

const COUNT_STEP_MS = 100;
const FLASH_MS = 1400;
const toIndic = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

interface ObjState { visible: boolean; count: number; rect?: ManifestRect; flashUntil: number }

export function overlayState(scene: ManifestScene, t: number): Record<string, ObjState> {
  const st: Record<string, ObjState> = {};
  for (const o of scene.objects) st[o.id] = { visible: false, count: 0, flashUntil: -1 };
  const evs = [...scene.overlays].sort((a, b) => a.t_ms - b.t_ms);
  for (const ev of evs) {
    if (ev.t_ms > t) break;
    const s = st[ev.object];
    if (!s) continue;
    applyEvent(s, ev, t);
  }
  return st;
}

function applyEvent(s: ObjState, ev: ManifestOverlay, t: number) {
  if (ev.rect) s.rect = ev.rect;
  switch (ev.action) {
    case 'show':
      s.visible = true;
      s.count = ev.count ?? Math.max(s.count, 1);
      break;
    case 'hide':
      s.visible = false;
      break;
    case 'count': {
      s.visible = true;
      const to = ev.to ?? s.count;
      s.count = Math.min(to, s.count + Math.max(0, Math.floor((t - ev.t_ms) / COUNT_STEP_MS)) + 1);
      break;
    }
    case 'highlight':
    case 'pulse':
      s.visible = true;
      s.flashUntil = Math.max(s.flashUntil, ev.t_ms + FLASH_MS);
      break;
  }
}

const Dots: React.FC<{ n: number; rect: ManifestRect; max: number }> = ({ n, rect, max }) => {
  const total = Math.max(max, n, 1);
  const aspect = rect.w / Math.max(rect.h, 1);
  const cols = Math.max(1, Math.ceil(Math.sqrt(total * aspect)));
  const rows = Math.ceil(total / cols);
  const size = Math.min(100 / cols, 100 / rows) * 0.8;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
      {Array.from({ length: n }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return (
          <circle key={i} cx={(c + 0.5) * (100 / cols)} cy={(r + 0.5) * (100 / rows)} r={size / 2} fill="#f08a2c" stroke="#b85c0f" strokeWidth={size / 12} />
        );
      })}
    </svg>
  );
};

export const ManifestPlayer: React.FC<{ manifest: LessonManifest; onClose?: () => void }> = ({ manifest: raw, onClose }) => {
  const { ok: manifest, skipped } = useMemo(() => validateManifest(raw), [raw]);
  const isAr = manifest.language.startsWith('ar');
  const [idx, setIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scene = manifest.scenes[idx];

  useEffect(() => {
    if (!started || !scene) return undefined;
    const a = audioRef.current;
    if (!a) return undefined;
    a.currentTime = 0;
    setT(0);
    if (videoRef.current) videoRef.current.currentTime = 0.04;
    if (playing) void a.play().catch(() => setPlaying(false));
    let raf = 0;
    const tick = () => {
      setT(a.currentTime * 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, started]);

  useEffect(() => {
    const a = audioRef.current;
    const v = videoRef.current;
    if (!started) return;
    if (playing) {
      void a?.play().catch(() => setPlaying(false));
      void v?.play().catch(() => undefined);
    } else {
      a?.pause();
      v?.pause();
    }
  }, [playing, started, idx]);

  if (!scene) {
    return <div className="p-6 text-center text-sm font-bold" dir={isAr ? 'rtl' : 'ltr'}>{isAr ? 'مفيش مشاهد جاهزة للدرس ده.' : 'No playable scenes yet.'}</div>;
  }

  const states = overlayState(scene, t);
  const next = () => {
    if (idx < manifest.scenes.length - 1) setIdx(idx + 1);
    else { setPlaying(false); setFinished(true); }
  };
  const restart = () => { setFinished(false); setIdx(0); setPlaying(true); setStarted(true); };

  return (
    <div className="mx-auto flex h-full w-full max-w-[430px] flex-col bg-[#f6ead2] text-slate-900" dir={isAr ? 'rtl' : 'ltr'} data-testid="manifest-player" data-skipped={skipped.length}>
      <div className="flex items-center justify-between px-4 py-3">
        <h1 className="text-base font-black">{manifest.title}</h1>
        {onClose && <button type="button" onClick={onClose} className="rounded-xl bg-white/70 px-3 py-1.5 text-xs font-bold">{isAr ? 'إغلاق' : 'Close'}</button>}
      </div>

      <div className="relative mx-3 overflow-hidden rounded-3xl bg-[#1d130c] shadow-lg" style={{ aspectRatio: '9 / 16', maxHeight: '62vh' }}>
        {scene.visual.kind === 'clip' ? (
          <video ref={videoRef} key={scene.id} src={`/${scene.visual.src}`} poster={scene.visual.poster ? `/${scene.visual.poster}` : undefined} muted playsInline disableRemotePlayback controlsList="nodownload nofullscreen noremoteplayback" onLoadedData={(e) => { if (e.currentTarget.currentTime < 0.04) e.currentTarget.currentTime = 0.04; }} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <img key={scene.id} src={`/${scene.visual.src}`} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        {scene.objects.map((o) => {
          const s = states[o.id];
          if (!s || !s.visible || !s.rect) return null;
          const flash = t < s.flashUntil;
          const many = (o.count ?? 0) > 1 || s.count > 1;
          return (
            <div key={o.id} className="pointer-events-none absolute" style={{ left: `${s.rect.x}%`, top: `${s.rect.y}%`, width: `${s.rect.w}%`, height: `${s.rect.h}%` }}>
              <div className={`h-full w-full ${flash ? 'animate-pulse rounded-xl ring-4 ring-amber-300' : ''}`}>
                {many || s.count >= 1 ? <Dots n={Math.max(s.count, 1)} rect={s.rect} max={o.count ?? s.count} /> : null}
              </div>
              {many && (
                <span className="absolute -top-7 start-0 rounded-full bg-[#fff7e8] px-2.5 py-0.5 text-xs font-black text-[#8a4a12] shadow">
                  {o.label ? `${o.label} ` : ''}{isAr ? toIndic(s.count) : s.count}
                </span>
              )}
            </div>
          );
        })}
        {!started && (
          <button type="button" onClick={() => { setStarted(true); setPlaying(true); }} className="absolute inset-0 z-20 flex items-center justify-center bg-black/30">
            <span className="flex items-center gap-2 rounded-full bg-[#fff7e8] px-5 py-2.5 text-sm font-black text-[#8a4a12]">
              <Play className="h-4 w-4" /> {isAr ? 'ابدئي مع نور' : 'Start with Miss Noor'}
            </span>
          </button>
        )}
      </div>

      <audio key={scene.id} ref={audioRef} src={`/${scene.audio}`} preload="auto" onEnded={next} />

      <div className="px-4 pt-3">
        <p className="min-h-[3.2rem] text-[15px] font-bold leading-relaxed">{scene.line}</p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex gap-1">
            {manifest.scenes.map((s, i) => (
              <span key={s.id} className={`h-1.5 rounded-full ${i === idx ? 'w-5 bg-[#d98e4f]' : 'w-1.5 bg-[#d98e4f]/40'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {finished ? (
              <button type="button" onClick={restart} className="flex items-center gap-1 rounded-full bg-[#d98e4f] px-3 py-1.5 text-xs font-black text-white"><RotateCcw className="h-3.5 w-3.5" />{isAr ? 'من الأول' : 'Replay'}</button>
            ) : started ? (
              <button type="button" onClick={() => setPlaying((p) => !p)} className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-xs font-black">
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{playing ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'كمّلي' : 'Resume')}
              </button>
            ) : null}
          </div>
        </div>
        {skipped.length > 0 && <p className="mt-2 text-[10px] text-slate-500">{skipped.length} scene(s) skipped: not verified.</p>}
      </div>
    </div>
  );
};
