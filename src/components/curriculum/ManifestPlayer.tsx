/**
 * Plays a complete lesson from a schema v2 manifest. Scenes play in the order
 * the engine gives; an `ask` scene pauses after her line and waits for a tap or
 * a spoken answer, then the engine branches (correct, wrong, gentle retry).
 * A part can be picked, and then only that part plays. Overlay state is derived
 * from the audio clock so what is drawn lands with her voice.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Pause, Play, RotateCcw } from 'lucide-react';
import { manifestProblems, type LessonManifest, type ManifestOverlay, type ManifestRect, type ManifestScene } from '../../lessons/manifest';
import { advance, answer, matchSpoken, start, timeout, type Cursor } from '../../lessons/lessonEngine';
import { toGraph } from '../../lessons/lessonGraphAdapter';
import { BoardCam } from './BoardCam';
import { NoorStage } from './NoorStage';

/** The approved pose bank. Every pose is 720x1280 from the canonical face. */
/** One AudioContext for the player; the analyser must share it with every scene's element. */
let audioCtx: AudioContext | null = null;
const getAudioContext = () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return audioCtx;
};

const POSE_SRC = (pose: string | undefined) => `noor/poses/${pose ?? 'talk_front'}.png`;

/** The pose she moves into and back from in a scene: her hands and shoulders change, not just her lips. */
const GESTURE_BEATS: Record<string, string[]> = {
  talk_front: ['encourage', 'gentle_correct'],
  listen_tilt: ['encourage', 'talk_front'],
  gentle_correct: ['encourage', 'talk_front'],
  encourage: ['gentle_correct', 'talk_front'],
  celebrate: ['encourage', 'talk_front'],
  wave_close: ['encourage', 'talk_front'],
  think: ['encourage', 'talk_front'],
};
const gesturesFor = (pose: string | undefined) => GESTURE_BEATS[pose ?? 'talk_front'] ?? GESTURE_BEATS.talk_front;

const COUNT_STEP_MS = 100;
const FLASH_MS = 1400;
/** The title of the lesson entry page is written on the same paper the board uses. */
const HAND_TITLE = { fontFamily: "'Aref Ruqaa','Cairo','Tajawal',serif", direction: 'rtl' as const };
const toIndic = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

interface ObjState { visible: boolean; count: number; rect?: ManifestRect; flashUntil: number }

export function overlayState(scene: ManifestScene, t: number): Record<string, ObjState> {
  const st: Record<string, ObjState> = {};
  for (const o of (scene.objects ?? [])) st[o.id] = { visible: false, count: 0, flashUntil: -1 };
  for (const ev of [...(scene.overlays ?? [])].sort((a, b) => a.t_ms - b.t_ms)) {
    if (ev.t_ms > t) break;
    const s = st[ev.object];
    if (s) applyEvent(s, ev, t);
  }
  return st;
}

function applyEvent(s: ObjState, ev: ManifestOverlay, t: number) {
  if (ev.rect) s.rect = ev.rect;
  if (ev.action === 'show') { s.visible = true; s.count = ev.count ?? Math.max(s.count, 1); }
  else if (ev.action === 'hide') s.visible = false;
  else if (ev.action === 'count') {
    s.visible = true;
    s.count = Math.min(ev.to ?? s.count, s.count + Math.max(0, Math.floor((t - ev.t_ms) / COUNT_STEP_MS)) + 1);
  } else { s.visible = true; s.flashUntil = Math.max(s.flashUntil, ev.t_ms + FLASH_MS); }
}


/* A still scene is a slideshow frame, not a freeze: the manifest's one camera move
   plays over the scene's own audio, eased, and stops at the cut. board_cam is drawn
   by the app, so camera motion never applies there. */
const CAM_EASE = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
export function camTransform(cam: string | undefined, p: number): string {
  const e = CAM_EASE(Math.min(1, Math.max(0, p)));
  switch (cam) {
    case 'push_in': return `scale(${(1 + 0.12 * e).toFixed(4)})`;
    case 'pull_out': return `scale(${(1.12 - 0.12 * e).toFixed(4)})`;
    case 'pan_x': return `scale(1.08) translateX(${(-3.5 + 7 * e).toFixed(3)}%)`;
    case 'tilt_y': return `scale(1.08) translateY(${(-3 + 6 * e).toFixed(3)}%)`;
    default: return 'scale(1)';
  }
}

type SR = { new (): { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void } };

export const ManifestPlayer: React.FC<{ manifest: LessonManifest; autoStart?: boolean; onClose?: () => void }> = ({ manifest, autoStart, onClose }) => {
  const problems = useMemo(() => manifestProblems(manifest), [manifest]);
  const isAr = manifest.language.startsWith('ar');
  const graph = useMemo(() => (problems.length ? null : toGraph(manifest)), [manifest, problems]);
  const byId = useMemo(() => new Map(manifest.scenes.map((s) => [s.id, s])), [manifest]);
  // A plate that is still decoding when its scene starts shows the flat board for a second. Warm every
  // plate in the lesson while the first scene is still playing.
  useEffect(() => {
    for (const sc of manifest.scenes) {
      const path = sc.board?.plate;
      if (!path) continue;
      const img = new Image();
      img.src = `/${path}`;
      void img.decode?.().catch(() => undefined);
    }
  }, [manifest]);
  // `autoStart` is for the lesson the learner just tapped: it opens on the whole
  // lesson from the first scene instead of the part picker. The picker still comes
  // back at the end, and the capture aid (?scene=s08) still opens at that scene.
  const [cursor, setCursor] = useState<Cursor | null>(() => {
    if (!autoStart || !graph) return null;
    const c = start(graph);
    const at = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('scene') : null;
    return at && c.graph.scenes[at] ? { ...c, current: at } : c;
  });
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const [audioDone, setAudioDone] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  // Mouth opening measured from the narration that is actually playing, 0..1.
  const [mouth, setMouth] = useState(0);
  const mouthRef = useRef(0);
  const lastTickRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onEndedRef = useRef<() => void>(() => undefined);
  const scene = cursor?.current ? byId.get(cursor.current) : undefined;
  const isAsk = scene?.kind === 'ask' && !!scene.expect;
  const isBoard = scene?.cam === 'board_cam';
  const cutMs = scene ? (scene.cut?.in === 'cut' ? 0 : (scene.cut?.ms ?? (scene.cam === 'board_cam' ? 300 : 0))) : 0;

  useEffect(() => {
    setAudioDone(false); setHeard(null); setT(0);
    const a = audioRef.current;
    // Fixed-clock mode: a capture harness sets window.__fixedT (ms into the scene) and this
    // component draws that instant and nothing else. No audio element plays and no rAF clock
    // runs, so a frame sequence is reproducible and the picture cannot drift from the track.
    if (typeof window !== 'undefined' && (window as unknown as { __fixedT?: number }).__fixedT !== undefined) {
      // The element must be dead, not merely unplayed: if it plays, its end advances the scene and
      // the capture walks off the closing card into the completion screen mid-segment.
      if (a) { a.pause(); a.muted = true; a.removeAttribute('src'); a.load(); }
      let raf = requestAnimationFrame(function read() {
        setT((window as unknown as { __fixedT?: number }).__fixedT ?? 0);
        raf = requestAnimationFrame(read);
      });
      return () => cancelAnimationFrame(raf);
    }
    if (!a || !scene) return undefined;
    a.currentTime = 0;
    let raf = 0;
    // -1 means the voice is driving time; a timestamp means this scene is timing
    // itself (its audio is missing, or the browser refused to play it).
    let silentFrom = -1;
    const startSilentClock = () => { if (silentFrom < 0) silentFrom = performance.now(); };
    // The tap that opened the lesson is not always still fresh when this runs, and
    // iOS refuses play() then. The picture keeps time on the scene's own clock and the
    // next touch anywhere turns the voice back on, so the lesson never sits frozen.
    let resumeOnTap: (() => void) | null = null;
    if (playing) {
      void a.play().catch(() => {
        startSilentClock();
        resumeOnTap = () => { void a.play().then(() => { silentFrom = -1; }).catch(() => undefined); };
        document.addEventListener('pointerdown', resumeOnTap, { once: true });
      });
    }
    // The mouth follows the voice that is playing, not a loop: an analyser reads the same audio
    // element that carries the narration, and its loudness drives the mouth for this scene only.
    let analyser: AnalyserNode | null = null;
    let srcNode: MediaElementAudioSourceNode | null = null;
    try {
      const ctx = getAudioContext();
      void ctx.resume();
      srcNode = ctx.createMediaElementSource(a);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      srcNode.connect(analyser);
      analyser.connect(ctx.destination);
    } catch { analyser = null; }
    // A lesson whose audio is not recorded yet runs silent on its own duration clock.
    let ended = false;
    const onErr = () => startSilentClock();
    a.addEventListener('error', onErr);
    if (a.error) onErr();
    const tick = () => {
      if (silentFrom >= 0) {
        const el = performance.now() - silentFrom;
        setT(Math.min(el, scene.duration_ms));
        if (el >= scene.duration_ms && !ended) { ended = true; onEndedRef.current(); return; }
      } else {
        setT(a.currentTime * 1000);
        if (analyser) {
          const buf = new Uint8Array(analyser.fftSize);
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i += 1) { const d = (buf[i] - 128) / 128; sum += d * d; }
          const target = Math.min(1, Math.sqrt(sum / buf.length) * 3.2);
          // A face cannot jump between frames: smooth with an 80 ms attack and a 120 ms release and
          // clamp how far the mouth may travel in one frame, so the opening follows the voice instead
          // of flickering with the raw loudness of each buffer.
          const now = performance.now();
          const dt = Math.min(0.1, Math.max(0.001, (now - lastTickRef.current) / 1000));
          lastTickRef.current = now;
          const tau = target > mouthRef.current ? 0.08 : 0.12;
          const k = 1 - Math.exp(-dt / tau);
          const eased = mouthRef.current + (target - mouthRef.current) * k;
          mouthRef.current = Math.max(mouthRef.current - 0.18, Math.min(mouthRef.current + 0.18, eased));
          setMouth(mouthRef.current);
        } else { mouthRef.current = 0; setMouth(0); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      a.removeEventListener('error', onErr);
      if (resumeOnTap) document.removeEventListener('pointerdown', resumeOnTap);
      try { srcNode?.disconnect(); analyser?.disconnect(); } catch { /* already gone */ }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cursor?.current]);

  useEffect(() => {
    if (!scene) return;
    if (playing && !audioDone) { void audioRef.current?.play().catch(() => undefined); void videoRef.current?.play().catch(() => undefined); }
    else { audioRef.current?.pause(); videoRef.current?.pause(); }
  }, [playing, scene, audioDone]);

  // An unanswered question times out to its gentle retry.
  useEffect(() => {
    if (!isAsk || !audioDone || !cursor) return undefined;
    const ms = scene!.expect!.timeout_ms ?? 12000;
    const id = window.setTimeout(() => setCursor(timeout(cursor)), ms);
    return () => window.clearTimeout(id);
  }, [isAsk, audioDone, cursor, scene]);

  if (problems.length || !graph) {
    return <div className="p-6 text-center text-sm font-bold" dir={isAr ? 'rtl' : 'ltr'} data-problems={problems.length}>{isAr ? 'الدرس ده لسه مش جاهز.' : 'This lesson is not ready yet.'}</div>;
  }

  // Capture aid: ?scene=s08 opens the lesson at that scene. Nothing else about the run changes.
  const startScene = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('scene') : null;
  // Baseline look: the Dec 4 seated clip, full-bleed, no card, no caption bar, no page dots, and no
  // lip animation anywhere. The voice is narration over her; she works with her hands.
  const baseLook = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('look') === 'baseline' : false;
  // Capture mode: the frame-sequence renderer sets ?capture=1 and every control a finger would
  // touch disappears. A lesson video and a demo of the app are two different artifacts: the video
  // has nothing on it a child cannot press, the demo keeps its chrome. Only the capture sets this.
  const captureMode = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('capture') === '1' : false;
  // The seated clip stands in for her scenes only when asked for; it is a canned loop, so it is
  // never the default. Without it she is drawn and driven by the narration that is playing.
  const seatClip = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('noor') === 'seat' : false;
  const begin = (partId?: string) => {
    const c = start(graph, partId);
    setCursor(startScene && c.graph.scenes[startScene] ? { ...c, current: startScene } : c);
    setPlaying(true);
  };
  const finished = cursor?.done === true;

  if (!cursor || finished) {
    // The page a child sees before the first scene is the lesson itself, not a menu of two
    // buttons in an empty cream field. Her book line, the lesson's own title, how long it runs,
    // and one thing to tap. The part list only exists when there is a choice to make.
    const src = ((manifest as unknown as {
      source?: { book?: string; unit?: string; pages?: string; lesson_title?: string };
    }).source) ?? {};
    const bookTitle = src.lesson_title || manifest.title;
    // The hand face is an Arabic face. A Latin title set in it falls through to a serif,
    // so it is chosen by the lesson's own language, not by the interface's.
    const titleIsAr = /[\u0600-\u06FF]/.test(bookTitle);
    const topic = src.lesson_title && manifest.title.startsWith(src.lesson_title)
      ? manifest.title.slice(src.lesson_title.length).replace(/^[\s:：\-–]+/, '')
      : '';
    const bookLine = [src.book, src.unit, src.pages ? `${manifest.language.startsWith('ar') ? 'ص' : 'p.'} ${src.pages}` : ''].filter(Boolean).join(' · ');
    const totalSecs = Math.round(manifest.scenes.reduce((n, s) => n + (s.duration_ms || 0), 0) / 1000);
    const clock = `${Math.floor(totalSecs / 60)}:${String(totalSecs % 60).padStart(2, '0')}`;
    const onePart = manifest.parts.length === 1;
    return (
      <div
        className="relative mx-auto h-full w-full max-w-[430px] overflow-hidden bg-[#2a1a12]"
        dir={isAr ? 'rtl' : 'ltr'}
        data-testid="manifest-picker"
      >
        {/* She presents the lesson. The cover is Noor at her table, and the sheet in front of her
            carries the lesson's own title, so the screen has one thing to look at and one to tap. */}
        <img
          src={finished ? '/noor/poses/celebrate.png' : '/noor/poses/encourage.png'}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#221610]/55 via-transparent to-[#221610]/85" />

        <div className="relative flex h-full flex-col px-4 pb-5 pt-4">
          {bookLine && (
            <p className="self-start rounded-full bg-[#221610]/45 px-3 py-1 text-[11px] font-black text-[#F3E3C8] backdrop-blur">
              {bookLine}
            </p>
          )}

          <div className="flex-1" />

          <div className="rounded-[1.4rem] border border-[#E7D6B4]/70 bg-[#FFF9EF] px-4 py-4 shadow-[0_16px_36px_rgba(30,16,8,0.45)]">
            {finished ? (
              <div data-testid="lesson-finished-card" className="text-center">
                <p className="text-[20px] font-black text-[#8a4a12]">{isAr ? 'خلصنا الدرس!' : 'Lesson finished!'}</p>
                <p className="mt-1 text-[12px] font-bold text-[#8a4a12]/75">{manifest.parts.map((p) => p.title).join(' · ')}</p>
              </div>
            ) : (
              <>
                {/* Written on the same paper the lesson draws on. */}
                <div className="flex items-end justify-between gap-3" dir={titleIsAr ? 'rtl' : 'ltr'}>
                  <div className="min-w-0">
                    <h1 dir="auto" className="text-[30px] font-black leading-[1.3] tracking-tight" style={titleIsAr ? HAND_TITLE : undefined}>{bookTitle}</h1>
                    <svg viewBox="0 0 240 10" className="mt-0.5 h-2 w-36 text-[#B4693A]" aria-hidden="true">
                      <path d="M2 7c40-5 80-6 118-4 40 2 80 4 118 1" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                    </svg>
                    {topic && <p dir="auto" className="mt-2 text-[14px] font-bold leading-relaxed text-[#8a4a12]">{topic}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col items-center gap-1.5 pb-1">
                    {/* A clock is read left to right in both languages. Without an explicit LTR
                        isolate, right-to-left layout puts the minutes after the seconds and the
                        chip says 1:71 instead of 1:17. */}
                    <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="rounded-full bg-[#f0e0c4] px-3 py-1 text-[12px] font-black text-[#8a4a12]">{isAr ? toIndic(clock) : clock}</span>
                    {!onePart && (
                      <span className="rounded-full bg-[#f0e0c4] px-3 py-1 text-[12px] font-black text-[#8a4a12]">
                        {isAr ? `${toIndic(manifest.parts.length)} أجزاء` : `${manifest.parts.length} parts`}
                      </span>
                    )}
                  </div>
                </div>
                {!onePart && (
                  <div className="mt-3 space-y-2">
                    {manifest.parts.map((p) => (
                      <button key={p.id} type="button" onClick={() => begin(p.id)} className="w-full rounded-xl border border-[#ead9bd] bg-white px-3 py-2.5 text-start text-[13px] font-bold text-[#3A2A18]">
                        {p.title}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => begin()}
            className="mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#d98e4f] px-4 py-3 text-[16px] font-black text-white shadow-[0_10px_24px_rgba(217,142,79,0.45)]"
          >
            {finished ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {finished ? (isAr ? 'تاني' : 'Again') : (isAr ? 'ابدئي مع نور' : 'Start with Miss Noor')}
          </button>
        </div>
      </div>
    );
  }
  if (!scene) return null;

  const states = overlayState(scene, t);
  const pick = (choiceId: string) => setCursor(answer(cursor, choiceId).cursor);
  const onEnded = () => { setAudioDone(true); if (!isAsk) setCursor(advance(cursor)); };
  onEndedRef.current = onEnded;

  const listen = () => {
    const Ctor = ((window as unknown as { SpeechRecognition?: SR; webkitSpeechRecognition?: SR }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: SR }).webkitSpeechRecognition);
    if (!Ctor) { setHeard(''); return; }
    const r = new Ctor();
    r.lang = 'ar-EG';
    r.interimResults = false;
    setListening(true);
    r.onresult = (e) => {
      const said = e.results[0][0].transcript;
      const id = matchSpoken(said, scene.expect!.choices.map((c) => ({ id: c.id, correct: c.correct, phrases: c.accept_phrases })));
      if (id) pick(id); else setHeard('');
    };
    r.onerror = () => setHeard('');
    r.onend = () => setListening(false);
    r.start();
  };

  // A still scene never sits still: even with no camera move in the manifest, the frame keeps
  // pushing in and drifts a little, so the picture is alive for the whole line.
  const stillP = scene.duration_ms > 0 ? Math.min(1, Math.max(0, t / scene.duration_ms)) : 1;
  const stillE = CAM_EASE(stillP);
  const sway = `translate(${(0.6 * Math.sin(stillP * Math.PI * 2)).toFixed(3)}%, ${(0.4 * Math.sin(stillP * Math.PI * 2 + 1.2)).toFixed(3)}%)`;
  const stillTransform = scene.visual.kind === 'pose'
    ? (scene.visual.camera ? `scale(1.05) ${camTransform(scene.visual.camera, stillP)}` : `scale(${(1.08 + 0.1 * stillE).toFixed(4)}) ${sway}`)
    : camTransform(scene.visual.camera, stillP);

  return (
    <div className={baseLook ? 'relative h-full w-full overflow-hidden bg-[#f6ead2] text-slate-900' : 'mx-auto flex h-full w-full max-w-[430px] flex-col bg-[#f6ead2] text-slate-900'} dir={isAr ? 'rtl' : 'ltr'} data-testid="manifest-player" data-scene={scene.id} data-kind={scene.kind} data-cam={scene.cam}>
      <div className={baseLook ? 'hidden' : 'flex items-center justify-between gap-2 overflow-hidden px-4 py-3'}>
        {/* The picture prints the book's own lesson title; the compound internal name stays in manifest.title. */}
        <h1 className="min-w-0 flex-1 text-[13px] font-semibold leading-snug">{(manifest as any).source?.lesson_title || manifest.title}</h1>
        {onClose && <button type="button" onClick={onClose} className="rounded-xl bg-white/70 px-3 py-1.5 text-xs font-bold">{isAr ? 'إغلاق' : 'Close'}</button>}
      </div>

      {/* Every pose this lesson uses is decoded before its first frame: a scene that opens on Noor
          must never show an empty paper block while her portrait is still loading. */}
      <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" data-testid="pose-preload">
        {Array.from(new Set(manifest.scenes.flatMap((sc) => {
          const vis = sc.visual as { kind?: string; pose?: string } | undefined;
          if (!vis || vis.kind !== 'pose') return [];
          const p = vis.pose ?? 'talk_front';
          return [p, ...gesturesFor(p)];
        }))).map((pz) => <img key={pz} src={`/${POSE_SRC(pz)}`} alt="" decoding="sync" />)}
      </div>
      <div className={baseLook ? 'absolute inset-0 overflow-hidden bg-[#f6ead2]' : 'relative mx-3 min-h-[240px] flex-1 overflow-hidden rounded-3xl bg-[#f6ead2] shadow-lg'} data-testid="scene-frame">
        <style>{'@keyframes cam-in{from{transform:scale(1.015)}to{transform:scale(1)}}'}</style>
        <div key={scene.id} className="absolute inset-0" data-cam={scene.cam} style={{ animation: `${cutMs}ms ease-out cam-in` }}>
        {isBoard ? (
          /* A board scene used to hold the picture whenever its steps had all been drawn: that is
             the "still with words over it" the lessons were rejected for. The board now carries the
             same slow push-in and drift a still does, so the page keeps breathing for the whole line
             and no scene is a frozen frame. */
          <div className="absolute inset-0" style={{ transform: `scale(${(1.02 + 0.06 * stillE).toFixed(4)}) ${sway}`, transformOrigin: '50% 50%' }}>
            <BoardCam board={scene.board!} t={t} dur={scene.duration_ms} method={scene.display_method} methods={scene.display_methods} strings={manifest.strings} sceneId={scene.id} />
          </div>
        ) : scene.visual.kind === 'clip' ? (
          <video ref={videoRef} key={scene.id} src={`/${scene.visual.src}`} poster={scene.visual.poster ? `/${scene.visual.poster}` : undefined} muted playsInline disableRemotePlayback controlsList="nodownload nofullscreen noremoteplayback" className="absolute inset-0 h-full w-full object-cover" />
        ) : scene.visual.kind === 'pose' && seatClip ? (
          <video
            key={scene.id}
            src="/noor/seat-beat.mp4"
            muted
            playsInline
            autoPlay
            loop
            className="absolute inset-0 h-full w-full object-cover"
            data-testid="seat-clip"
          />
        ) : scene.visual.kind === 'pose' ? (
          <NoorStage
            key={scene.id}
            pose={scene.visual.pose ?? 'talk_front'}
            src={`/${POSE_SRC(scene.visual.pose)}`}
            gestures={gesturesFor(scene.visual.pose)}
            mouth={mouth}
            t={t}
            talking={playing && !audioDone}
            transform={stillTransform}
          />
        ) : scene.visual.src ? (
          <img
            key={scene.id}
            src={`/${scene.visual.src}`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ transform: stillTransform, transformOrigin: 'center', transition: 'transform 120ms linear' }}
          />
        ) : (
          // A scene that names no picture still gets Noor talking: an empty cream frame above the
          // question chips is the failure this replaces.
          <NoorStage key={scene.id} pose={'talk_front'} src={`/${POSE_SRC('talk_front')}`} gestures={gesturesFor('talk_front')} mouth={mouth} t={t} talking={playing && !audioDone} transform={stillTransform} />
        )}
        {!isBoard && (scene.objects ?? []).map((o) => {
          const s = states[o.id];
          if (!s || !s.visible || !s.rect) return null;
          const flash = t < s.flashUntil;
          return (
            <div key={o.id} className="pointer-events-none absolute" style={{ left: `${s.rect.x}%`, top: `${s.rect.y}%`, width: `${s.rect.w}%`, height: `${s.rect.h}%` }}>
              <div className={`h-full w-full ${flash ? 'animate-pulse rounded-xl ring-4 ring-amber-300' : ''}`} />
              {(o.count ?? 0) > 1 && (
                <span className="absolute -top-7 start-0 rounded-full bg-[#fff7e8] px-2.5 py-0.5 text-xs font-black text-[#8a4a12] shadow">
                  {o.label ? `${o.label} ` : ''}{isAr ? toIndic(s.count) : s.count}
                </span>
              )}
            </div>
          );
        })}
        </div>
      </div>

      <audio key={scene.id} ref={audioRef} src={`/${scene.audio.includes('/') ? scene.audio : `lessons/${manifest.lesson_id}/audio/${scene.audio}`}`} preload="auto" onEnded={onEnded} onCanPlay={() => { if (playing && !audioDone) void audioRef.current?.play().catch(() => undefined); }} />

      <div className={baseLook ? 'absolute inset-x-0 bottom-0 p-3' : 'px-4 pb-4 pt-3'}>
        {/* The closing beat says its own words on the page, so the band stays quiet there
            rather than repeating them a second time under the drawing. */}
        {!baseLook && scene.caption_band !== false && <p className="min-h-[3.2rem] px-5 text-center text-[15px] font-medium leading-relaxed">{scene.caption_text ?? scene.line}</p>}
        {isAsk && audioDone && (
          <div className={baseLook ? 'space-y-2 rounded-2xl bg-[#fff7e8]/95 p-2' : 'mt-2 space-y-2'} data-testid="ask-choices">
            {scene.expect!.choices.map((c) => (
              <button key={c.id} type="button" onClick={() => pick(c.id)} className="w-full rounded-2xl border border-[#ead9bd] bg-[#fff7e8] px-4 py-3 text-start text-[15px] font-bold">{c.label}</button>
            ))}
            {scene.expect!.mode !== 'tap' && (
              <button type="button" onClick={listen} className="flex items-center gap-2 rounded-full bg-[#d98e4f] px-4 py-2 text-xs font-black text-white">
                <Mic className="h-4 w-4" />{listening ? (isAr ? 'سامعاكي...' : 'Listening...') : (isAr ? 'جاوبي بصوتك' : 'Answer by voice')}
              </button>
            )}
            {heard === '' && <p className="text-xs font-bold text-[#8a4a12]">{isAr ? 'معرفتش سمعتك، اختاري من هنا.' : 'I did not catch that. Tap an answer.'}</p>}
          </div>
        )}
        <div className={baseLook || captureMode ? 'hidden' : 'mt-2 flex items-center justify-between'} data-testid="player-controls">
          <div className="flex gap-1">
            {cursor.order.map((id) => (
              <span key={id} className={`h-1.5 rounded-full ${id === scene.id ? 'w-5 bg-[#d98e4f]' : 'w-1.5 bg-[#d98e4f]/40'}`} />
            ))}
          </div>
          <button type="button" onClick={() => setPlaying((p) => !p)} className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-xs font-black">
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{playing ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'كمّلي' : 'Resume')}
          </button>
        </div>
      </div>
    </div>
  );
};
