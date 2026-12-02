// NoorTeacherLesson.tsx
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Teacher-led lesson scene (VISUAL PROTOTYPE). Noor stands beside the board and the
 * animation runs in the same scene. The timeline is the single source of truth for
 * the picture: when a segment has an audio file, the audio element's currentTime
 * drives it; without audio (this build) a plain clock stands in and the scene says so.
 * No voice, no live AI and no recognition are claimed here. The microphone only opens
 * after the child taps "Parle à Noor", shows a clear listening state and can be stopped.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Square, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ElbowDiagram, ElbowPose } from '../animations/ElbowDiagram';
import { classify } from '../../services/noorKeyword';
import { transcribeLocal } from '../../services/localWhisper';
import { MUSCLE_STEPS, poseFromSlider } from '../animations/MuscleLessonAnimation';

type Face = 'normal' | 'curious' | 'proud' | 'encouraging' | 'talking' | 'laughing' | 'happy' | 'angry';
type Seg = { id: string; ms: number; face: Face; pose: ElbowPose; fr: string; ar: string; listen?: boolean };
type KeyTarget = 'flex' | 'ext' | 'both';

const ALL_FACES: readonly Face[] = ['normal', 'curious', 'proud', 'encouraging', 'talking', 'laughing', 'happy', 'angry'] as const;
const NEW_FACE_SET = new Set<Face>(['talking', 'laughing', 'happy', 'angry']);

const P = (i: number) => MUSCLE_STEPS[i].pose;
const SEGS: Seg[] = [
  { id: 'hello', ms: 3605, face: 'happy', pose: P(0), fr: 'Regarde le tableau avec moi : ton bras bouge grâce à deux muscles.', ar: 'بصّي معايا على السبورة: دراعك بيتحرك بفضل عضلتين.' },
  { id: 'flex', ms: 3371, face: 'normal', pose: P(1), fr: 'Quand je plie le coude, le fléchisseur, devant, se contracte.', ar: 'لما أثني الكوع، المثنية اللي قدام بتتقلص.' },
  { id: 'ext', ms: 2624, face: 'encouraging', pose: P(3), fr: 'Et quand je tends le bras, c’est l’extenseur, derrière.', ar: 'ولما أفرد الدراع، الباسطة اللي ورا هي اللي بتتقلص.' },
  { id: 'ask', ms: 3093, face: 'curious', pose: poseFromSlider(0.5), fr: 'À ton avis, quel muscle se contracte quand tu plies ton bras ?', ar: 'تفتكري أنهي عضلة بتتقلص لما بتثني دراعك؟', listen: true },
];

const KEY_WORD_MATCHERS: Array<{ pattern: RegExp; target: KeyTarget }> = [
  { pattern: /^fléchisseurs?$/i, target: 'flex' },
  { pattern: /^extenseurs?$/i, target: 'ext' },
  { pattern: /^المثنية$/, target: 'flex' },
  { pattern: /^الباسطة$/, target: 'ext' },
  { pattern: /^muscles?$/i, target: 'both' },
  { pattern: /^عضلتين$/, target: 'both' },
];

function classifyKeyToken(rawToken: string): KeyTarget | null {
  const cleaned = rawToken.replace(/[.,!?;:،؛؟«»"’'()]/g, '').trim();
  if (!cleaned) return null;
  for (const m of KEY_WORD_MATCHERS) {
    if (m.pattern.test(cleaned)) return m.target;
  }
  return null;
}

export const NoorTeacherLesson: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [mic, setMic] = useState(false);
  const [mode, setMode] = useState<'world' | 'stage' | 'map'>('world');
  const [slider, setSlider] = useState(0.5);
  const [touched, setTouched] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [heard, setHeard] = useState('');
  const recRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const acRef = useRef<AudioContext | null>(null);
  const anRef = useRef<AnalyserNode | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);

  // Preload all 8 transparent cutout faces
  useEffect(() => {
    ALL_FACES.forEach((f) => {
      const img = new Image();
      img.src = `/noor/cut/${f}.png`;
    });
  }, []);

  // Real audio level: gently moves Noor and her light while the clip is loud.
  useEffect(() => {
    let raf = 0;
    const buf = new Uint8Array(256);
    const tick = () => {
      let lvl = 0;
      const an = anRef.current;
      if (an && audioRef.current && !audioRef.current.paused) {
        an.getByteTimeDomainData(buf);
        let m = 0;
        for (let k = 0; k < buf.length; k++) m = Math.max(m, Math.abs(buf[k] - 128));
        lvl = Math.min(1, m / 60);
      }
      worldRef.current?.style.setProperty('--lvl', lvl.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hasAudio = !ar;
  const [t, setT] = useState(0);
  const seg = SEGS[i];

  // Audio mode (fr): the audio element's currentTime drives the picture. Starts only after a tap.
  useEffect(() => {
    if (!hasAudio || !started) return;
    const a = new Audio(`/noor-audio-proto/fr_${seg.id}.wav`);
    audioRef.current = a;
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      acRef.current = acRef.current || new AC();
      const src = acRef.current.createMediaElementSource(a);
      const an = acRef.current.createAnalyser();
      an.fftSize = 512;
      src.connect(an);
      an.connect(acRef.current.destination);
      anRef.current = an;
      acRef.current.resume().catch(() => {});
    } catch {
      anRef.current = null;
    }
    a.ontimeupdate = () => setT(Math.round(a.currentTime * 1000));
    a.onended = () => setT(seg.ms);
    if (playing) a.play().catch(() => setPlaying(false));
    return () => {
      a.pause();
      audioRef.current = null;
    };
  }, [i, started, hasAudio]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (playing && !seg.listen && !a.ended) a.play().catch(() => {});
    else if (!playing) a.pause();
  }, [playing]);

  // Clock mode (ar, no audio in this build)
  useEffect(() => {
    if (hasAudio || !playing || seg.listen) return;
    const id = window.setInterval(() => setT((x) => x + 100), 100);
    return () => window.clearInterval(id);
  }, [playing, seg.listen, hasAudio]);

  useEffect(() => {
    if (t >= seg.ms - (hasAudio ? 40 : 0) && i < SEGS.length - 1 && (!hasAudio || audioRef.current?.ended)) {
      setI(i + 1);
      setT(0);
    }
  }, [t, i, seg.ms]);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [busy, setBusy] = useState(false);
  const [reaction, setReaction] = useState<'flex' | 'ext' | 'unsure' | 'other' | null>(null);
  const releaseMic = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  };
  const stopMic = () => {
    try {
      recorderRef.current?.state === 'recording' && recorderRef.current.stop();
    } catch {
      /* */
    }
  };
  const startMic = async () => {
    setMicNote('');
    setHeard('');
    setReaction(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      return setMicNote(ar ? 'الميكروفون مش متاح هنا.' : 'Le micro n’est pas disponible ici.');
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        releaseMic();
        setMic(false);
        setBusy(true);
        try {
          const text = await transcribeLocal(new Blob(chunksRef.current, { type: rec.mimeType }), ar ? 'ar' : 'fr');
          setHeard(text.slice(0, 120));
          setReaction(classify(text));
        } catch {
          setMicNote(ar ? 'التعرف على الصوت جوه الجهاز فشل. مفيش صوت اتبعت.' : 'La reconnaissance sur l’appareil a échoué. Aucun envoi de voix.');
        }
        setBusy(false);
      };
      rec.start();
      setMic(true);
      window.setTimeout(() => {
        if (rec.state === 'recording') rec.stop();
      }, 8000);
    } catch {
      releaseMic();
      setMic(false);
      setMicNote(ar ? 'الميكروفون مرفوض. مفيش تسجيل.' : 'Micro refusé. Aucun enregistrement.');
    }
  };

  useEffect(
    () => () => {
      try {
        recorderRef.current?.state === 'recording' && recorderRef.current.stop();
      } catch {
        /* */
      }
      releaseMic();
    },
    []
  );

  const speaking = playing && !seg.listen && !mic && (!hasAudio || started);
  const line = ar ? seg.ar : seg.fr;
  const status = mic
    ? ar
      ? 'نور بتسمعك…'
      : 'Noor t’écoute…'
    : seg.listen
      ? ar
        ? 'دورك: اتكلمي مع نور'
        : 'À toi de répondre'
      : speaking
        ? ar
          ? 'نور بتشرح'
          : 'Noor explique'
        : ar
          ? 'متوقف'
          : 'En pause';

  const [seenLow, setSeenLow] = useState(false);
  const [seenHigh, setSeenHigh] = useState(false);
  useEffect(() => {
    setTouched(false);
  }, [i]);
  const pose = touched ? poseFromSlider(slider) : seg.pose;
  const earned = seenLow && seenHigh;
  const onSlide = (v: number) => {
    setSlider(v);
    setTouched(true);
    if (v < 0.3) setSeenLow(true);
    if (v > 0.7) setSeenHigh(true);
  };
  const react =
    slider < 0.35
      ? ar
        ? 'الدراع اتفرد: الباسطة (ورا) بتتقلص.'
        : 'Bras tendu : c’est l’extenseur, derrière, qui travaille.'
      : slider > 0.65
        ? ar
          ? 'الدراع اتثنى: المثنية (قدّام) بتتقلص.'
          : 'Bras plié : c’est le fléchisseur, devant, qui travaille.'
        : ar
          ? 'كمّلي السحب في الاتجاهين.'
          : 'Continue dans les deux sens.';
  const caption = earned
    ? ar
      ? 'برافو! لقيتي العضلتين بنفسك.'
      : 'Bravo ! Tu as trouvé les deux muscles toi-même.'
    : touched
      ? react
      : line;

  // Expression timers (minimum 700ms hold; talking alternation 750ms per state, 450ms cross-fade)
  const [earnedLaughing, setEarnedLaughing] = useState(false);
  useEffect(() => {
    if (!earned) {
      setEarnedLaughing(false);
      return;
    }
    setEarnedLaughing(true);
    const id = window.setTimeout(() => setEarnedLaughing(false), 2500);
    return () => window.clearTimeout(id);
  }, [earned]);

  const [sternAngry, setSternAngry] = useState(false);
  useEffect(() => {
    if (reaction !== 'ext') {
      setSternAngry(false);
      return;
    }
    setSternAngry(true);
    const id = window.setTimeout(() => setSternAngry(false), 1400);
    return () => window.clearTimeout(id);
  }, [reaction]);

  const baseFace: Face = earned
    ? earnedLaughing
      ? 'laughing'
      : 'proud'
    : sternAngry
      ? 'angry'
      : touched
        ? slider > 0.65 || slider < 0.35
          ? 'encouraging'
          : 'curious'
        : seg.listen
          ? 'curious'
          : seg.face;

  const canAlternateTalk = speaking && (baseFace === 'normal' || baseFace === 'encouraging' || baseFace === 'happy');
  const [altTalk, setAltTalk] = useState(false);

  useEffect(() => {
    if (!canAlternateTalk) {
      setAltTalk(false);
      return;
    }
    const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAltTalk(false);
      return;
    }
    const id = window.setInterval(() => {
      setAltTalk((prev) => !prev);
    }, 750);
    return () => {
      window.clearInterval(id);
      setAltTalk(false);
    };
  }, [canAlternateTalk]);

  const desiredFace: Face = canAlternateTalk && altTalk ? 'talking' : baseFace;

  // Enforce >= 700ms minimum interval between any face change
  const [face, setFace] = useState<Face>(desiredFace);
  const lastFaceChangeRef = useRef<number>(Date.now());
  useEffect(() => {
    if (desiredFace === face) return;
    const now = Date.now();
    const elapsedSinceChange = now - lastFaceChangeRef.current;
    const waitMs = Math.max(0, 700 - elapsedSinceChange);
    const id = window.setTimeout(() => {
      lastFaceChangeRef.current = Date.now();
      setFace(desiredFace);
    }, waitMs);
    return () => window.clearTimeout(id);
  }, [desiredFace, face]);

  const wait = hasAudio && !started;
  const mark: 'flex' | 'ext' | null = touched
    ? slider > 0.65
      ? 'flex'
      : slider < 0.35
        ? 'ext'
        : null
    : seg.id === 'flex'
      ? 'flex'
      : seg.id === 'ext'
        ? 'ext'
        : null;
  const asking = seg.listen && !touched && !mic && !busy && !earned;
  const INK = '#12403F';

  // Strictly sequential book-page turn (total ~1.4s after reading: 800ms turn, board appears at ~70% = 560ms, 300ms crossfade, card unmounts at 860ms, chips 540ms -> ~1.4s)
  const [introRun, setIntroRun] = useState(0);
  const [pagePhase, setPagePhase] = useState<'idle' | 'reading' | 'turning' | 'crossfade' | 'chips' | 'done'>('idle');
  const [chipsLaunched, setChipsLaunched] = useState(false);
  const prevWaitRef = useRef<boolean>(wait);

  const triggerBookIntro = () => {
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setChipsLaunched(false);
    setIntroRun((n) => n + 1);
    if (reduced) {
      setPagePhase('crossfade');
      window.setTimeout(() => setPagePhase('done'), 300);
      return;
    }
    setPagePhase('reading');
  };

  useEffect(() => {
    if (prevWaitRef.current && !wait) {
      triggerBookIntro();
    } else if (!wait && pagePhase === 'idle') {
      triggerBookIntro();
    }
    prevWaitRef.current = wait;
  }, [wait]);

  useEffect(() => {
    if (wait) return;
    if (pagePhase === 'reading') {
      const id = window.setTimeout(() => setPagePhase('turning'), 900);
      return () => window.clearTimeout(id);
    }
    if (pagePhase === 'turning') {
      // 70% of 800ms rotation = 560ms -> start 300ms crossfade while card finishes rotating
      const id = window.setTimeout(() => setPagePhase('crossfade'), 560);
      return () => window.clearTimeout(id);
    }
    if (pagePhase === 'crossfade') {
      // 300ms cross-fade completes -> unmount card and launch key-word chips
      const id = window.setTimeout(() => setPagePhase('chips'), 300);
      return () => window.clearTimeout(id);
    }
    if (pagePhase === 'chips') {
      const raf = window.requestAnimationFrame(() => setChipsLaunched(true));
      const id = window.setTimeout(() => setPagePhase('done'), 540);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(id);
      };
    }
  }, [pagePhase, wait, introRun]);

  // Segment transitions (450ms board slide/scale + diagonal light sweep)
  const [segAnimKey, setSegAnimKey] = useState(0);
  const firstSegRenderRef = useRef(true);
  useEffect(() => {
    if (firstSegRenderRef.current) {
      firstSegRenderRef.current = false;
      return;
    }
    if (!wait) {
      setSegAnimKey((k) => k + 1);
    }
  }, [i, wait]);

  const introText = ar ? SEGS[0].ar : SEGS[0].fr;
  const introTokens = introText.split(/(\s+)/);
  const keyChips: Array<{ id: string; label: string; target: 'flex' | 'ext'; idx: number }> = [];
  introTokens.forEach((tok, idx) => {
    const tType = classifyKeyToken(tok);
    const clean = tok.replace(/[.,!?;:،؛؟«»"’'()]/g, '').trim();
    if (!tType || !clean) return;
    if (tType === 'both') {
      keyChips.push({ id: `${idx}-flex`, label: clean, target: 'flex', idx: keyChips.length });
      keyChips.push({ id: `${idx}-ext`, label: clean, target: 'ext', idx: keyChips.length });
    } else {
      keyChips.push({ id: `${idx}-${tType}`, label: clean, target: tType, idx: keyChips.length });
    }
  });

  // Strict non-overlapping visibility:
  // reading & turning (0..70%): card opacity 1, board opacity 0
  // crossfade (70%..100% + 300ms): card fades 1->0, board fades 0->1
  // chips & done: card unmounted, board opacity 1
  const showBookCard = !wait && (pagePhase === 'reading' || pagePhase === 'turning' || pagePhase === 'crossfade');
  const cardIsRotating = pagePhase === 'turning' || pagePhase === 'crossfade';
  const cardFadingOut = pagePhase === 'crossfade';
  const showChips = !wait && pagePhase === 'chips';
  const boardVisible = pagePhase === 'crossfade' || pagePhase === 'chips' || pagePhase === 'done';

  // Caption word reveal (staggered 40ms, max 25 words, instant under reduced motion)
  const captionWords = caption.trim().split(/\s+/).filter(Boolean).slice(0, 25);
  const reducedMotionPref = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const captionKey = `${i}-${earned ? 'earned' : touched ? 'touched' : 'seg'}-${caption}`;

  const handleReplay = () => {
    if (onDone) {
      onDone();
    } else {
      setI(0);
      setT(0);
      setTouched(false);
      triggerBookIntro();
    }
  };

  // Layout geometry derived from --stageH so small (360x640) and tall (390x844, 412x915) phones fit cleanly without gaps or overlap
  const stageHExpr = 'var(--stageH)';
  const boardTopExpr = `calc(${stageHExpr} - 18px)`;
  // Reserve space below board: hint (20px) + bottom controls (~168px including pb-[84px]) = ~188px
  const boardHeightExpr = `clamp(180px, calc(100% - (${stageHExpr} - 18px) - 188px), 360px)`;
  const hintTopExpr = `calc(${stageHExpr} - 18px + ${boardHeightExpr} + 3px)`;

  const shoulderMask = 'linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)';

  return (
    <div
      ref={worldRef}
      className="flex-1 min-h-0 relative overflow-hidden"
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        ['--lvl' as any]: 0,
        ['--stageH' as any]: 'clamp(160px, 30dvh, 250px)',
        background: '#FBF4E6',
        color: INK,
      }}
    >
      <style>{`
        @keyframes noorBreath{0%,100%{transform:scale(1.0) translateY(0)}50%{transform:scale(1.02) translateY(-3px)}}
        @keyframes noorRing{from{transform:scale(.8);opacity:.7}to{transform:scale(1.7);opacity:0}}
        @keyframes noorLean{0%,100%{transform:scale(1.04) translateY(2px)}50%{transform:scale(1.06) translateY(0)}}
        @keyframes noorPageRotate{0%{transform:perspective(1000px) rotateY(0deg)}100%{transform:perspective(1000px) rotateY(-95deg)}}
        @keyframes noorBoardIn{0%{transform:translateY(8px) scale(.985)}100%{transform:translateY(0) scale(1)}}
        @keyframes noorBoardSweep{0%{transform:translateX(-130%) skewX(-22deg);opacity:0}25%{opacity:.32}100%{transform:translateX(220%) skewX(-22deg);opacity:0}}
        @keyframes noorWordUp{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
        @media (prefers-reduced-motion: reduce){
          .noor-anim-turn{animation:none !important;transform:none !important}
          .noor-anim-board{animation:none !important}
          .noor-anim-sweep{display:none !important}
          .noor-anim-word{animation:none !important;opacity:1 !important;transform:none !important}
        }
      `}</style>

      {/* Noor stage: height driven by --stageH, image scaled to 92% of stage height for headroom */}
      <div
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{
          height: stageHExpr,
          transformOrigin: '50% 100%',
          animation: asking ? 'noorLean 2.2s ease-in-out infinite' : 'noorBreath 5s ease-in-out infinite',
        }}
      >
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {ALL_FACES.map((f) => {
          const isNew = NEW_FACE_SET.has(f);
          return (
            <img
              key={f}
              src={`/noor/cut/${f}.png`}
              alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''}
              aria-hidden={f !== face}
              draggable={false}
              className="absolute bottom-0 left-1/2 w-auto max-w-none"
              style={{
                height: '92%',
                opacity: f === face ? 1 : 0,
                transition: 'opacity 450ms ease',
                transform: 'translateX(-50%) translateY(calc(var(--lvl) * -3px)) scale(calc(1 + var(--lvl) * 0.012))',
                transformOrigin: '50% 100%',
                WebkitMaskImage: isNew ? shoulderMask : undefined,
                maskImage: isNew ? shoulderMask : undefined,
              }}
            />
          );
        })}
      </div>
      <div
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{
          height: stageHExpr,
          background: 'radial-gradient(60% 50% at 88% 40%, rgba(255,196,94,calc(.10 + var(--lvl) * .35)), transparent 70%), linear-gradient(180deg, transparent 88%, #FBF4E6 100%)',
        }}
      />

      {/* Dev badge & progress dots positioned relative to --stageH */}
      <span
        className="absolute start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white"
        style={{ top: `calc(${stageHExpr} - 46px)` }}
      >
        {ar ? 'نموذج بصري · مش ذكاء اصطناعي' : 'Maquette · voix pré-enregistrée · pas d’IA'}
      </span>
      <div
        className="absolute end-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-[#12403F]"
        style={{ top: `calc(${stageHExpr} - 40px)` }}
        aria-label="progression"
      >
        {SEGS.map((_, k) => (
          <span key={k} className={`w-2 h-2 rounded-full ${k <= i ? 'bg-amber-300' : 'bg-white/35'}`} />
        ))}
        <Star className={`w-3.5 h-3.5 ms-1 ${earned ? 'fill-amber-300 text-amber-300' : 'text-white/50'}`} />
      </div>

      {/* The board: stays at opacity 0 until page turn passes 70%, then 300ms cross-fade */}
      {!wait && (
        <div
          key={`board-${introRun}-${segAnimKey}`}
          className="noor-anim-board absolute inset-x-3 touch-none select-none rounded-[1.25rem] border-[3px] overflow-hidden"
          style={{
            top: boardTopExpr,
            height: boardHeightExpr,
            background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)',
            borderColor: '#EADFC9',
            boxShadow: '0 10px 24px rgba(18,64,63,.28)',
            opacity: boardVisible ? 1 : 0,
            transition: 'opacity 300ms ease',
            animation: boardVisible ? 'noorBoardIn 450ms cubic-bezier(0.22, 1, 0.36, 1) both' : undefined,
          }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            onSlide(Math.max(0, Math.min(1, 1 - (e.clientY - r.top - 24) / Math.max(40, r.height - 48))));
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center p-1.5">
            <div className="h-full flex items-center justify-center" style={{ width: `min(100%, calc(${boardHeightExpr} * 1.12))` }}>
              <ElbowDiagram pose={pose} ar={ar} bare big highlight={mark} />
            </div>
          </div>

          {/* Segment transition light sweep */}
          <div
            key={`sweep-${segAnimKey}`}
            className="noor-anim-sweep absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)',
              animation: 'noorBoardSweep 450ms ease-out forwards',
            }}
          />

          {/* Detaching amber chips flying from page position to diagram labels region */}
          {showChips &&
            keyChips.map((chip) => {
              const targetTop = chip.target === 'flex' ? '14%' : '76%';
              const targetStart = '7%';
              return (
                <span
                  key={`${introRun}-${chip.id}`}
                  aria-hidden="true"
                  className="absolute px-2.5 py-1 rounded-full text-[13px] font-extrabold pointer-events-none z-20"
                  style={{
                    top: chipsLaunched ? targetTop : '50%',
                    insetInlineStart: chipsLaunched ? targetStart : '40%',
                    opacity: chipsLaunched ? 0 : 1,
                    transform: chipsLaunched ? 'scale(0.88)' : 'scale(1)',
                    transition: `top 520ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 70}ms, inset-inline-start 520ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 70}ms, opacity 520ms ease-out ${chip.idx * 70}ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 70}ms`,
                    background: '#FFD25E',
                    color: INK,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.32)',
                  }}
                >
                  {chip.label}
                </span>
              );
            })}
        </div>
      )}

      {/* Book Page card: opaque throughout rotation, backface-visibility hidden, stacked-pages edge, ruling lines, ribbon, page number */}
      {showBookCard && (
        <div
          key={`book-${introRun}`}
          className={`${cardIsRotating ? 'noor-anim-turn ' : ''}absolute inset-x-3 rounded-[1.25rem] overflow-hidden z-20 pointer-events-none flex items-center justify-center px-6 py-5`}
          style={{
            top: boardTopExpr,
            height: boardHeightExpr,
            backgroundColor: '#FBF5E8',
            backgroundImage: [
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(18,64,63,0.08) 27px, rgba(18,64,63,0.08) 28px)',
              'linear-gradient(135deg, #FFFDF7 0%, #F7EEDB 55%, #EFE2C6 100%)',
            ].join(', '),
            border: '1px solid #DFD1B5',
            boxShadow: ar
              ? '-4px 4px 0 #EFE4CC, -5px 5px 0 #D5C5A3, -8px 8px 0 #E7D9BC, -9px 9px 0 #CBB994, 0 12px 24px rgba(18,64,63,0.28), inset -12px 0 18px -8px rgba(18,64,63,0.25)'
              : '4px 4px 0 #EFE4CC, 5px 5px 0 #D5C5A3, 8px 8px 0 #E7D9BC, 9px 9px 0 #CBB994, 0 12px 24px rgba(18,64,63,0.28), inset 12px 0 18px -8px rgba(18,64,63,0.25)',
            transformOrigin: ar ? '100% 50%' : '0% 50%',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
            opacity: cardFadingOut ? 0 : 1,
            transition: cardFadingOut ? 'opacity 300ms ease' : undefined,
            animation: cardIsRotating ? 'noorPageRotate 800ms cubic-bezier(0.4, 0, 0.2, 1) forwards' : undefined,
          }}
        >
          {/* Red bookmark ribbon at the top */}
          <div
            aria-hidden="true"
            className="absolute top-0"
            style={{
              insetInlineEnd: 22,
              width: 14,
              height: 28,
              background: 'linear-gradient(180deg, #DC2626 0%, #991B1B 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            }}
          />

          {/* Page number in the bottom corner opposite spine */}
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 text-[11px] font-semibold tracking-wide opacity-65"
            style={{
              insetInlineEnd: 16,
              fontFamily: 'Georgia, "Times New Roman", serif',
              color: INK,
            }}
          >
            p. 6
          </span>

          <p
            className="text-center text-[20px] leading-[1.6] font-semibold"
            lang={ar ? 'ar' : 'fr'}
            style={{
              fontFamily: ar ? "'Amiri', 'Noto Naskh Arabic', serif" : 'Georgia, "Times New Roman", serif',
              color: INK,
            }}
          >
            {introTokens.map((tok, idx) => {
              const isKey = classifyKeyToken(tok) !== null;
              if (!isKey) return <React.Fragment key={idx}>{tok}</React.Fragment>;
              return (
                <span
                  key={idx}
                  style={{
                    borderBottom: '2.5px solid #F59E0B',
                    paddingBottom: '1px',
                    background: 'rgba(255, 210, 94, 0.34)',
                    borderRadius: '3px',
                  }}
                >
                  {tok}
                </span>
              );
            })}
          </p>
        </div>
      )}

      {!wait && !touched && (
        <span
          className="absolute inset-x-0 text-center text-[11px] font-bold opacity-75 pointer-events-none"
          style={{ top: hintTopExpr }}
        >
          {ar ? 'اسحبي الدراع لفوق وتحت' : 'Glisse le bras vers le haut et le bas'}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 pb-[84px] px-4 max-w-md mx-auto flex flex-col items-center gap-1.5 text-center">
        {wait ? (
          <>
            <p className="text-[15px] font-bold">{ar ? 'نور مستنياكي' : 'Noor t’attend'}</p>
            <button
              type="button"
              onClick={() => setStarted(true)}
              aria-label="Écouter Noor"
              className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
              style={{ background: '#FFD25E', color: INK }}
            >
              <span
                className="absolute inset-0 rounded-full border-2"
                style={{ borderColor: '#FFD25E', animation: 'noorRing 2s ease-out infinite' }}
              />
              <Play className="w-8 h-8" style={{ fill: INK }} />
            </button>
          </>
        ) : (
          <>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={touched ? slider : 0.5}
              aria-label={ar ? 'حرّكي الدراع' : 'Bouger le bras'}
              onChange={(e) => onSlide(Number(e.target.value))}
              className="w-full h-3"
              style={{ accentColor: '#0F6B67' }}
            />
            <div className="flex items-end gap-3 w-full">
              <img
                src={`/noor/${face}.webp`}
                alt=""
                draggable={false}
                className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2"
                style={{ borderColor: '#FFD25E', background: INK }}
              />
              <p
                key={captionKey}
                className="flex-1 text-start text-[16px] font-extrabold leading-snug min-h-[3.1rem]"
                lang={ar ? 'ar' : 'fr'}
                aria-live="polite"
                aria-label={caption}
              >
                {captionWords.map((word, wIdx) => (
                  <React.Fragment key={`${wIdx}-${word}`}>
                    <span
                      className="noor-anim-word inline-block"
                      style={{
                        opacity: reducedMotionPref ? 1 : 0,
                        animation: reducedMotionPref ? 'none' : `noorWordUp 240ms ease-out ${wIdx * 40}ms forwards`,
                      }}
                    >
                      {word}
                    </span>
                    {wIdx < captionWords.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </p>
              <div className="shrink-0">
                {seg.listen && !earned && !mic && !busy ? (
                  <button
                    type="button"
                    onClick={startMic}
                    aria-label={ar ? 'اتكلمي مع نور' : 'Parle à Noor'}
                    className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-md"
                    style={{ background: '#FFD25E', color: INK }}
                  >
                    <span
                      className="absolute inset-0 rounded-full border-2"
                      style={{ borderColor: '#FFD25E', animation: 'noorRing 1.8s ease-out infinite' }}
                    />
                    <Mic className="w-6 h-6" />
                  </button>
                ) : mic ? (
                  <button
                    type="button"
                    onClick={stopMic}
                    aria-label={ar ? 'وقّف الميكروفون' : 'Arrêter le micro'}
                    className="relative w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md"
                  >
                    <span
                      className="absolute inset-0 rounded-full border-2 border-rose-400"
                      style={{ animation: 'noorRing 1.2s ease-out infinite' }}
                    />
                    <Square className="w-5 h-5 fill-white" />
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={playing ? 'pause' : 'lecture'}
                    onClick={() => setPlaying((p) => !p)}
                    className="w-11 h-11 rounded-full flex items-center justify-center border"
                    style={{ background: '#fff', borderColor: '#EADFC9' }}
                  >
                    {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                )}
              </div>
            </div>
            {busy && (
              <p className="text-[12px] font-bold" role="status">
                {ar ? 'بتحوّل كلامك لنص جوه الجهاز…' : 'Transcription sur l’appareil…'}
              </p>
            )}
            {micNote && (
              <p className="text-[12px] font-bold text-rose-700" role="status">
                {micNote}
              </p>
            )}
            {heard && (
              <p className="text-[12px] font-bold" role="status">
                {ar ? 'التعرف سمع: ' : 'Reconnu : '}« {heard} »{' '}
                <span className="opacity-70">{ar ? '(كلمات مفتاحية، مش ذكاء اصطناعي)' : '(mots-clés, pas d’IA)'}</span>
              </p>
            )}
            {reaction && (
              <p className="text-[14px] font-black" style={{ color: '#9a3412' }} role="status">
                {reaction === 'unsure'
                  ? ar
                    ? 'مش متأكدة إني سمعت صح. قوليها تاني بكلمة واحدة: المثنية ولا الباسطة؟'
                    : 'Je ne suis pas sûre d’avoir bien entendu. Redis-le en un mot : fléchisseur ou extenseur ?'
                  : reaction === 'flex'
                    ? ar
                      ? 'سمعت «المثنية»: صح، بتتقلص لما أثني الكوع.'
                      : 'J’ai entendu « fléchisseur » : oui, il se contracte quand je plie le coude.'
                    : reaction === 'ext'
                      ? ar
                        ? 'قريب: الباسطة بتتقلص لما أفرد الدراع. جربي تاني.'
                        : 'Presque : l’extenseur se contracte quand je tends le bras. Réessaie.'
                      : ar
                        ? 'ما فهمتش الكلمة. جربي تاني.'
                        : 'Je n’ai pas reconnu le mot. Réessaie.'}
              </p>
            )}
            {earned ? (
              <button
                type="button"
                onClick={handleReplay}
                className="w-full min-h-[44px] rounded-[1.25rem] font-black text-[15px] shadow-md"
                style={{ background: '#FFD25E', color: INK }}
              >
                {ar ? 'تابعي' : 'Continuer'}
              </button>
            ) : (
              <p className="text-[11px] font-bold opacity-70" role="status">
                {asking ? (ar ? 'نور مستنية إجابتك…' : 'Noor attend ta réponse…') : status}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};
