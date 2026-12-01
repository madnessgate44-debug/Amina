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

const NEW_FACES = ['talking', 'laughing', 'happy', 'angry'] as const;
const OLD_FACES = ['normal', 'curious', 'proud', 'encouraging'] as const;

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

  useEffect(() => {
    NEW_FACES.forEach((nf) => {
      const img = new Image();
      img.src = `/noor/${nf}.webp`;
    });
  }, []);

  // Real audio level (not lip-sync): gently moves Noor and her light while the clip is loud.
  useEffect(() => {
    let raf = 0; const buf = new Uint8Array(256);
    const tick = () => {
      let lvl = 0;
      const an = anRef.current;
      if (an && audioRef.current && !audioRef.current.paused) { an.getByteTimeDomainData(buf); let m = 0; for (let k = 0; k < buf.length; k++) m = Math.max(m, Math.abs(buf[k] - 128)); lvl = Math.min(1, m / 60); }
      worldRef.current?.style.setProperty('--lvl', lvl.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const hasAudio = !ar;
  const [t, setT] = useState(0);
  const seg = SEGS[i];
  const total = SEGS.reduce((a, s) => a + s.ms, 0);

  // Audio mode (fr): the audio element's currentTime drives the picture. Starts only after a tap.
  useEffect(() => {
    if (!hasAudio || !started) return;
    const a = new Audio(`/noor-audio-proto/fr_${seg.id}.wav`);
    audioRef.current = a;
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      acRef.current = acRef.current || new AC();
      const src = acRef.current.createMediaElementSource(a);
      const an = acRef.current.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(acRef.current.destination); anRef.current = an;
      acRef.current.resume().catch(() => {});
    } catch { anRef.current = null; }
    a.ontimeupdate = () => setT(Math.round(a.currentTime * 1000));
    a.onended = () => setT(seg.ms);
    if (playing) a.play().catch(() => setPlaying(false));
    return () => { a.pause(); audioRef.current = null; };
  }, [i, started, hasAudio]);
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (playing && !seg.listen && !a.ended) a.play().catch(() => {}); else if (!playing) a.pause();
  }, [playing]);
  // Clock mode (ar, no audio in this build)
  useEffect(() => {
    if (hasAudio || !playing || seg.listen) return;
    const id = window.setInterval(() => setT((x) => x + 100), 100);
    return () => window.clearInterval(id);
  }, [playing, seg.listen, hasAudio]);
  useEffect(() => {
    if (t >= seg.ms - (hasAudio ? 40 : 0) && i < SEGS.length - 1 && (!hasAudio || audioRef.current?.ended)) { setI(i + 1); setT(0); }
  }, [t, i, seg.ms]);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [busy, setBusy] = useState(false);
  const [reaction, setReaction] = useState<'flex' | 'ext' | 'unsure' | 'other' | null>(null);
  const releaseMic = () => { streamRef.current?.getTracks().forEach((tr) => tr.stop()); streamRef.current = null; };
  // Tap = stop: audio is recorded in this tab, transcribed on this device, never uploaded.
  const stopMic = () => { try { recorderRef.current?.state === 'recording' && recorderRef.current.stop(); } catch { /* */ } };
  const startMic = async () => {
    setMicNote(''); setHeard(''); setReaction(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setMicNote(ar ? 'الميكروفون مش متاح هنا.' : 'Le micro n’est pas disponible ici.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream; chunksRef.current = [];
      const rec = new MediaRecorder(stream); recorderRef.current = rec;
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        releaseMic(); setMic(false); setBusy(true);
        try {
          const text = await transcribeLocal(new Blob(chunksRef.current, { type: rec.mimeType }), ar ? 'ar' : 'fr');
          setHeard(text.slice(0, 120));
          setReaction(classify(text));
        } catch { setMicNote(ar ? 'التعرف على الصوت جوه الجهاز فشل. مفيش صوت اتبعت.' : 'La reconnaissance sur l’appareil a échoué. Aucun envoi de voix.'); }
        setBusy(false);
      };
      rec.start(); setMic(true);
      window.setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 8000);
    } catch { releaseMic(); setMic(false); setMicNote(ar ? 'الميكروفون مرفوض. مفيش تسجيل.' : 'Micro refusé. Aucun enregistrement.'); }
  };
  useEffect(() => () => { try { recorderRef.current?.state === 'recording' && recorderRef.current.stop(); } catch { /* */ } releaseMic(); }, []);
  const elapsed = SEGS.slice(0, i).reduce((a, s) => a + s.ms, 0) + Math.min(t, seg.ms);
  const speaking = playing && !seg.listen && !mic && (!hasAudio || started);
  const line = ar ? seg.ar : seg.fr;
  const status = mic ? (ar ? 'نور بتسمعك…' : 'Noor t’écoute…') : seg.listen ? (ar ? 'دورك: اتكلمي مع نور' : 'À toi de répondre') : speaking ? (ar ? 'نور بتشرح' : 'Noor explique') : (ar ? 'متوقف' : 'En pause');

  // ONE scene: Noor's world holds the lesson. The timeline drives the diagram, a light marks the muscle she names,
  // and the child can take the arm at any time. Nothing leaves the scene.
  const [seenLow, setSeenLow] = useState(false);
  const [seenHigh, setSeenHigh] = useState(false);
  useEffect(() => { setTouched(false); }, [i]);
  const pose = touched ? poseFromSlider(slider) : seg.pose;
  const earned = seenLow && seenHigh;
  const onSlide = (v: number) => { setSlider(v); setTouched(true); if (v < 0.3) setSeenLow(true); if (v > 0.7) setSeenHigh(true); };
  const react = slider < 0.35 ? (ar ? 'الدراع اتفرد: الباسطة (ورا) بتتقلص.' : 'Bras tendu : c’est l’extenseur, derrière, qui travaille.') : slider > 0.65 ? (ar ? 'الدراع اتثنى: المثنية (قدّام) بتتقلص.' : 'Bras plié : c’est le fléchisseur, devant, qui travaille.') : (ar ? 'كمّلي السحب في الاتجاهين.' : 'Continue dans les deux sens.');
  const caption = earned ? (ar ? 'برافو! لقيتي العضلتين بنفسك.' : 'Bravo ! Tu as trouvé les deux muscles toi-même.') : touched ? react : line;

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
    const id = window.setTimeout(() => setSternAngry(false), 1200);
    return () => window.clearTimeout(id);
  }, [reaction]);

  const baseFace: Face = earned
    ? (earnedLaughing ? 'laughing' : 'proud')
    : sternAngry
      ? 'angry'
      : touched
        ? (slider > 0.65 || slider < 0.35 ? 'encouraging' : 'curious')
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
    }, 350);
    return () => {
      window.clearInterval(id);
      setAltTalk(false);
    };
  }, [canAlternateTalk]);

  const face: Face = canAlternateTalk && altTalk ? 'talking' : baseFace;

  const wait = hasAudio && !started;
  const mark: 'flex' | 'ext' | null = touched ? (slider > 0.65 ? 'flex' : slider < 0.35 ? 'ext' : null) : seg.id === 'flex' ? 'flex' : seg.id === 'ext' ? 'ext' : null;
  const asking = seg.listen && !touched && !mic && !busy;
  const INK = '#12403F';

  // 1. BOOK PAGE TO LESSON intro + 2. TEXT TURNS INTO ANIMATION
  const [introRun, setIntroRun] = useState(0);
  const [pagePhase, setPagePhase] = useState<'idle' | 'reading' | 'turning' | 'chips' | 'done'>('idle');
  const [chipsLaunched, setChipsLaunched] = useState(false);
  const prevWaitRef = useRef<boolean>(wait);

  const triggerBookIntro = () => {
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setChipsLaunched(false);
    setIntroRun((n) => n + 1);
    if (reduced) {
      setPagePhase('turning');
      window.setTimeout(() => setPagePhase('done'), 450);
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
      const id = window.setTimeout(() => setPagePhase('turning'), 1600);
      return () => window.clearTimeout(id);
    }
    if (pagePhase === 'turning') {
      const id = window.setTimeout(() => setPagePhase('chips'), 650);
      return () => window.clearTimeout(id);
    }
    if (pagePhase === 'chips') {
      const raf = window.requestAnimationFrame(() => setChipsLaunched(true));
      const id = window.setTimeout(() => setPagePhase('done'), 850);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(id);
      };
    }
  }, [pagePhase, wait, introRun]);

  // 3. SEGMENT TRANSITIONS (450ms board slide/scale + diagonal light sweep)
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

  const showBookCard = !wait && (pagePhase === 'reading' || pagePhase === 'turning');
  const showChips = !wait && pagePhase === 'chips';
  const boardRevealed = pagePhase !== 'reading';

  // 4. CAPTION WORD REVEAL (staggered 40ms, max 25 words, instant under reduced motion)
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

  return (
    <div ref={worldRef} className="flex-1 min-h-0 relative overflow-hidden" dir={ar ? 'rtl' : 'ltr'} style={{ ['--lvl' as any]: 0, background: '#FBF4E6', color: INK }}>
      <style>{`@keyframes noorBreath{0%,100%{transform:scale(1.0) translateY(0)}50%{transform:scale(1.02) translateY(-3px)}}@keyframes noorRing{from{transform:scale(.8);opacity:.7}to{transform:scale(1.7);opacity:0}}@keyframes noorLean{0%,100%{transform:scale(1.04) translateY(2px)}50%{transform:scale(1.06) translateY(0)}}@keyframes noorPageTurn{0%{transform:perspective(900px) rotateY(0deg);opacity:1}100%{transform:perspective(900px) rotateY(-100deg);opacity:0}}@keyframes noorPageFade{0%{opacity:1}100%{opacity:0}}@keyframes noorBoardIn{0%{opacity:.25;transform:translateY(8px) scale(.985)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes noorBoardSweep{0%{transform:translateX(-130%) skewX(-22deg);opacity:0}25%{opacity:.32}100%{transform:translateX(220%) skewX(-22deg);opacity:0}}@keyframes noorWordUp{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion: reduce){.noor-anim-turn{animation:noorPageFade .35s ease forwards !important}.noor-anim-board{animation:none !important}.noor-anim-sweep{display:none !important}.noor-anim-word{animation:none !important;opacity:1 !important;transform:none !important}}`}</style>
      {/* Noor: she teaches from the top of the room. Breathing while explaining, leaning in while she asks. */}
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden" style={{ transformOrigin: '50% 100%', animation: asking ? 'noorLean 2.2s ease-in-out infinite' : 'noorBreath 5s ease-in-out infinite' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {OLD_FACES.map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none" style={{ height: 250, opacity: f === face ? 1 : 0, transition: 'opacity .35s ease', transform: 'translateX(-50%) translateY(calc(var(--lvl) * -3px)) scale(calc(1 + var(--lvl) * 0.012))', transformOrigin: '50% 100%' }} />
        ))}
        {NEW_FACES.map((f) => (
          <img key={f} src={`/noor/${f}.webp`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none rounded-3xl object-cover shadow-md" style={{ height: 250, opacity: f === face ? 1 : 0, transition: 'opacity .35s ease', transform: 'translateX(-50%) translateY(calc(var(--lvl) * -3px)) scale(calc(1 + var(--lvl) * 0.012))', transformOrigin: '50% 100%' }} />
        ))}
      </div>
      <div className="absolute inset-x-0 top-0 h-[250px] pointer-events-none" style={{ background: 'radial-gradient(60% 50% at 88% 40%, rgba(255,196,94,calc(.10 + var(--lvl) * .35)), transparent 70%), linear-gradient(180deg, transparent 88%, #FBF4E6 100%)' }} />

      <span className="absolute top-[194px] start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{ar ? 'نموذج بصري · مش ذكاء اصطناعي' : 'Maquette · voix pré-enregistrée · pas d’IA'}</span>
      <div className="absolute top-[206px] end-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-[#12403F]" aria-label="progression">
        {SEGS.map((_, k) => <span key={k} className={`w-2 h-2 rounded-full ${k <= i ? 'bg-amber-300' : 'bg-white/35'}`} />)}
        <Star className={`w-3.5 h-3.5 ms-1 ${earned ? 'fill-amber-300 text-amber-300' : 'text-white/50'}`} />
      </div>

      {/* The board: the lesson lives on it, in the same room. Real diagram only. */}
      {!wait && (
        <div
          key={`board-${introRun}-${segAnimKey}`}
          className="noor-anim-board absolute inset-x-3 touch-none select-none rounded-[1.25rem] border-[3px] overflow-hidden"
          style={{
            top: 226,
            height: 'min(296px, calc(100dvh - 48px - 226px - 210px))',
            background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)',
            borderColor: '#EADFC9',
            boxShadow: '0 10px 24px rgba(18,64,63,.28)',
            opacity: boardRevealed ? 1 : 0,
            animation: boardRevealed ? 'noorBoardIn 450ms cubic-bezier(0.22, 1, 0.36, 1) both' : undefined,
          }}
          onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (e.buttons !== 1) return; const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); onSlide(Math.max(0, Math.min(1, 1 - (e.clientY - r.top - 30) / (r.height - 80)))); }}
        >
          <div className="absolute inset-x-0 top-1 flex justify-center">
            <div style={{ width: 'min(318px, calc(max(120px, min(296px, calc(100dvh - 48px - 226px - 210px)) - 12px) * 1.14))' }}>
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
          {showChips && keyChips.map((chip) => {
            const targetTop = chip.target === 'flex' ? '18%' : '76%';
            const targetStart = '8%';
            return (
              <span
                key={`${introRun}-${chip.id}`}
                aria-hidden="true"
                className="absolute px-2 py-0.5 rounded-full text-[11px] font-extrabold pointer-events-none z-20"
                style={{
                  top: chipsLaunched ? targetTop : '54%',
                  insetInlineStart: chipsLaunched ? targetStart : '44%',
                  opacity: chipsLaunched ? 0 : 1,
                  transform: chipsLaunched ? 'translate(0, 0) scale(0.84)' : 'translate(0, 0) scale(1)',
                  transition: `top 700ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 90}ms, inset-inline-start 700ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 90}ms, opacity 700ms ease-out ${chip.idx * 90}ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ${chip.idx * 90}ms`,
                  background: '#FFD25E',
                  color: INK,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
                }}
              >
                {chip.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Book Page to Lesson intro card over the board area */}
      {showBookCard && (
        <div
          key={`book-${introRun}-${pagePhase}`}
          className={pagePhase === 'turning' ? 'noor-anim-turn absolute inset-x-3 rounded-[1.25rem] overflow-hidden z-20 pointer-events-none flex items-center justify-center px-6 py-5' : 'absolute inset-x-3 rounded-[1.25rem] overflow-hidden z-20 pointer-events-none flex items-center justify-center px-6 py-5'}
          style={{
            top: 226,
            height: 'min(296px, calc(100dvh - 48px - 226px - 210px))',
            background: 'linear-gradient(135deg, #FFFDF7 0%, #F7EEDB 55%, #EFE2C6 100%)',
            boxShadow: '0 12px 26px rgba(18,64,63,.26), inset 10px 0 16px -8px rgba(18,64,63,.28)',
            transformOrigin: ar ? '100% 50%' : '0% 50%',
            transform: pagePhase === 'reading' ? 'perspective(900px) rotateY(0deg)' : undefined,
            animation: pagePhase === 'turning' ? 'noorPageTurn 650ms cubic-bezier(0.4, 0, 0.2, 1) forwards' : undefined,
          }}
        >
          <p
            className="text-center text-[18px] leading-relaxed font-semibold"
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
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
                    background: 'rgba(255, 210, 94, 0.28)',
                    borderRadius: '2px',
                  }}
                >
                  {tok}
                </span>
              );
            })}
          </p>
        </div>
      )}

      {!wait && !touched && <span className="absolute inset-x-0 text-center text-[11px] font-bold opacity-70" style={{ top: 526 }}>{ar ? 'اسحبي الدراع لفوق وتحت' : 'Glisse le bras vers le haut et le bas'}</span>}
      <div className="absolute inset-x-0 bottom-0 pb-[88px] px-4 max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        {wait ? (
          <>
            <p className="text-[15px] font-bold">{ar ? 'نور مستنياكي' : 'Noor t’attend'}</p>
            <button type="button" onClick={() => setStarted(true)} aria-label="Écouter Noor" className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ background: '#FFD25E', color: INK }}>
              <span className="absolute inset-0 rounded-full border-2" style={{ borderColor: '#FFD25E', animation: 'noorRing 2s ease-out infinite' }} />
              <Play className="w-8 h-8" style={{ fill: INK }} />
            </button>
          </>
        ) : (
          <>
            <input type="range" min={0} max={1} step={0.01} value={touched ? slider : 0.5} aria-label={ar ? 'حرّكي الدراع' : 'Bouger le bras'} onChange={(e) => onSlide(Number(e.target.value))} className="w-full h-3" style={{ accentColor: '#0F6B67' }} />
            <div className="flex items-end gap-3 w-full">
              <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#FFD25E', background: INK }} />
              <p
                key={captionKey}
                className="flex-1 text-start text-[16px] font-extrabold leading-snug min-h-[3.2rem]"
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
                {seg.listen && !mic && !busy ? (
                  <button type="button" onClick={startMic} aria-label={ar ? 'اتكلمي مع نور' : 'Parle à Noor'} className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-md" style={{ background: '#FFD25E', color: INK }}><span className="absolute inset-0 rounded-full border-2" style={{ borderColor: '#FFD25E', animation: 'noorRing 1.8s ease-out infinite' }} /><Mic className="w-6 h-6" /></button>
                ) : mic ? (
                  <button type="button" onClick={stopMic} aria-label={ar ? 'وقّف الميكروفون' : 'Arrêter le micro'} className="relative w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md"><span className="absolute inset-0 rounded-full border-2 border-rose-400" style={{ animation: 'noorRing 1.2s ease-out infinite' }} /><Square className="w-5 h-5 fill-white" /></button>
                ) : (
                  <button type="button" aria-label={playing ? 'pause' : 'lecture'} onClick={() => setPlaying((p) => !p)} className="w-11 h-11 rounded-full flex items-center justify-center border" style={{ background: '#fff', borderColor: '#EADFC9' }}>{playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
                )}
              </div>
            </div>
            {busy && <p className="text-[12px] font-bold" role="status">{ar ? 'بتحوّل كلامك لنص جوه الجهاز…' : 'Transcription sur l’appareil…'}</p>}
            {micNote && <p className="text-[12px] font-bold text-rose-700" role="status">{micNote}</p>}
            {heard && <p className="text-[12px] font-bold" role="status">{ar ? 'التعرف سمع: ' : 'Reconnu : '}« {heard} » <span className="opacity-70">{ar ? '(كلمات مفتاحية، مش ذكاء اصطناعي)' : '(mots-clés, pas d’IA)'}</span></p>}
            {reaction && <p className="text-[14px] font-black" style={{ color: '#9a3412' }} role="status">{reaction === 'unsure' ? (ar ? 'مش متأكدة إني سمعت صح. قوليها تاني بكلمة واحدة: المثنية ولا الباسطة؟' : 'Je ne suis pas sûre d’avoir bien entendu. Redis-le en un mot : fléchisseur ou extenseur ?') : reaction === 'flex' ? (ar ? 'سمعت «المثنية»: صح، بتتقلص لما أثني الكوع.' : 'J’ai entendu « fléchisseur » : oui, il se contracte quand je plie le coude.') : reaction === 'ext' ? (ar ? 'قريب: الباسطة بتتقلص لما أفرد الدراع. جربي تاني.' : 'Presque : l’extenseur se contracte quand je tends le bras. Réessaie.') : (ar ? 'ما فهمتش الكلمة. جربي تاني.' : 'Je n’ai pas reconnu le mot. Réessaie.')}</p>}
            {earned ? (
              <button type="button" onClick={handleReplay} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E', color: INK }}>{ar ? 'تابعي' : 'Continuer'}</button>
            ) : (
              <p className="text-[11px] font-bold opacity-70" role="status">{asking ? (ar ? 'نور مستنية إجابتك…' : 'Noor attend ta réponse…') : status}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

