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
import { Mic, Pause, Play, Square, Lock, Dumbbell, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ElbowDiagram, ElbowPose } from '../animations/ElbowDiagram';
import { classify } from '../../services/noorKeyword';
import { transcribeLocal } from '../../services/localWhisper';
import { MUSCLE_STEPS, poseFromSlider } from '../animations/MuscleLessonAnimation';

type Seg = { id: string; ms: number; face: 'normal' | 'curious' | 'proud' | 'encouraging'; pose: ElbowPose; fr: string; ar: string; listen?: boolean };

const P = (i: number) => MUSCLE_STEPS[i].pose;
const SEGS: Seg[] = [
  { id: 'hello', ms: 3605, face: 'normal', pose: P(0), fr: 'Regarde le tableau avec moi : ton bras bouge grâce à deux muscles.', ar: 'بصّي معايا على السبورة: دراعك بيتحرك بفضل عضلتين.' },
  { id: 'flex', ms: 3371, face: 'normal', pose: P(1), fr: 'Quand je plie le coude, le fléchisseur, devant, se contracte.', ar: 'لما أثني الكوع، المثنية اللي قدام بتتقلص.' },
  { id: 'ext', ms: 2624, face: 'encouraging', pose: P(3), fr: 'Et quand je tends le bras, c’est l’extenseur, derrière.', ar: 'ولما أفرد الدراع، الباسطة اللي ورا هي اللي بتتقلص.' },
  { id: 'ask', ms: 3093, face: 'curious', pose: poseFromSlider(0.5), fr: 'À ton avis, quel muscle se contracte quand tu plies ton bras ?', ar: 'تفتكري أنهي عضلة بتتقلص لما بتثني دراعك؟', listen: true },
];

export const NoorTeacherLesson: React.FC = () => {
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

  const badge = (face: string) => <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[76px] h-[92px] rounded-[1.6rem] object-cover object-top border-[3px] border-amber-300/90 shadow-[0_0_24px_rgba(252,211,77,.35)] bg-[#1b2750]" />;
  const shell = 'flex-1 min-h-0 relative overflow-hidden text-white bg-[#0b1530]';
  const shellBg = { background: 'radial-gradient(120% 70% at 50% 18%, #1c3a66 0%, #0f1f45 52%, #0b1530 100%)' } as const;
  const sayStyle = 'flex-1 rounded-3xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-[16px] font-extrabold leading-snug';
  if (mode === 'stage') {
    const pose = poseFromSlider(slider);
    const said = !touched ? (ar ? 'جرّبي: اسحبي الشريط وشوفي العضلة.' : 'À toi : tire la barre et regarde le muscle.') : slider < 0.35 ? (ar ? 'الدراع اتفرد: الباسطة (ورا) بتتقلص.' : 'Bras tendu : c’est l’extenseur, derrière, qui travaille.') : slider > 0.65 ? (ar ? 'الدراع اتثنى: المثنية (قدّام) بتتقلص.' : 'Bras plié : c’est le fléchisseur, devant, qui travaille.') : (ar ? 'كمّلي السحب في الاتجاهين.' : 'Continue dans les deux sens.');
    return (
      <div className={shell} dir={ar ? 'rtl' : 'ltr'} style={shellBg}>
        <span className="absolute top-12 start-3 text-[10px] font-bold px-2 py-1 rounded-full bg-black/40">{ar ? 'نموذج بصري · تفاعل حقيقي بالسحب · بدون ذكاء اصطناعي' : 'Maquette · glisser fonctionne · pas d’IA'}</span>
        <div className="absolute inset-x-0 top-20 px-2"><ElbowDiagram pose={pose} ar={ar} /></div>
        <div className="absolute inset-x-0 top-[47%] px-6">
          <input type="range" min={0} max={1} step={0.01} value={slider} aria-label={ar ? 'حرّكي الدراع' : 'Bouger le bras'} onChange={(e) => { setSlider(Number(e.target.value)); setTouched(true); }} className="w-full h-3 accent-amber-300" />
        </div>
        <div className="absolute inset-x-0 bottom-0 pb-24 px-4 max-w-md mx-auto">
          <div className="flex items-end gap-3">{badge(!touched ? 'curious' : slider > 0.65 || slider < 0.35 ? 'encouraging' : 'normal')}<p className={sayStyle} aria-live="polite">{said}</p></div>
          <button type="button" onClick={() => setMode('map')} className="mt-3 w-full min-h-[48px] rounded-2xl bg-amber-300 text-slate-900 font-black text-[15px]">{ar ? 'خلصت، نكمّل' : 'J’ai compris, on continue'}</button>
        </div>
      </div>
    );
  }
  if (mode === 'map') {
    const nodes = [{ x: 28, y: 74, t: ar ? 'العضلات' : 'Muscles', on: true, s: 3 }, { x: 68, y: 56, t: ar ? 'الكوع' : 'Le coude', on: true, s: 2 }, { x: 30, y: 38, t: ar ? 'العظام' : 'Les os', on: false, s: 0 }, { x: 68, y: 22, t: ar ? 'القلب' : 'Le cœur', on: false, s: 0 }];
    return (
      <div className={shell} dir={ar ? 'rtl' : 'ltr'} style={shellBg}>
        <span className="absolute top-12 start-3 text-[10px] font-bold px-2 py-1 rounded-full bg-black/40">{ar ? 'نموذج بصري · الخريطة ثابتة' : 'Maquette · carte non interactive'}</span>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d="M28 74 C 42 70, 54 66, 68 56 S 42 46, 30 38 S 60 30, 68 22" fill="none" stroke="rgba(252,211,77,.55)" strokeWidth=".8" strokeDasharray="2 2" strokeLinecap="round" /></svg>
        {nodes.map((n, i) => (
          <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center border-[3px] ${n.on ? 'bg-amber-300 border-white/90 shadow-[0_0_30px_rgba(252,211,77,.6)]' : 'bg-white/10 border-white/25'}`}>{n.on ? <Dumbbell className="w-7 h-7 text-slate-900" /> : <Lock className="w-6 h-6 text-white/70" />}</div>
            <p className="mt-1 text-[12px] font-black">{n.t}</p>
            <p className="text-[11px] text-amber-200 flex justify-center">{[0, 1, 2].map((k) => <Star key={k} className={`w-3 h-3 ${k < n.s ? 'fill-amber-300 text-amber-300' : 'text-white/30'}`} />)}</p>
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 pb-24 px-4 max-w-md mx-auto">
          <div className="flex items-end gap-3">{badge('proud')}<p className={sayStyle}>{ar ? 'برافو! خلصنا الكوع. الخطوة الجاية: العظام.' : 'Bravo ! Le coude est fait. Prochaine étape : les os.'}</p></div>
          <button type="button" onClick={() => { setMode('world'); setI(0); setT(0); setMic(false); setReaction(null); setHeard(''); }} className="mt-3 w-full min-h-[44px] rounded-2xl bg-white/12 border border-white/20 font-bold text-[14px]">{ar ? 'رجوع لنور' : 'Revoir avec Noor'}</button>
        </div>
      </div>
    );
  }
  const wait = hasAudio && !started;
  return (
    <div ref={worldRef} className="flex-1 min-h-0 relative overflow-hidden text-white bg-[#0b1530]" dir={ar ? 'rtl' : 'ltr'} style={{ ['--lvl' as any]: 0 }}>
      <style>{`@keyframes noorBreath{0%,100%{transform:scale(1.0) translateY(0)}50%{transform:scale(1.02) translateY(-3px)}}@keyframes noorRing{from{transform:scale(.8);opacity:.7}to{transform:scale(1.7);opacity:0}}@keyframes noorFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`}</style>
      {/* Noor's world: her study at night. The approved art fills the scene; she is the centre of it. */}
      <div className="absolute inset-x-0 top-0" style={{ transformOrigin: '50% 100%', animation: 'noorBreath 5s ease-in-out infinite' }}>
        <img src="/noor/portrait.webp" alt={ar ? 'نور' : 'Miss Noor'} draggable={false} className="w-full h-auto block" style={{ transform: 'translateY(calc(var(--lvl) * -3px)) scale(calc(1 + var(--lvl) * 0.012))', transformOrigin: '50% 100%' }} />
      </div>
      <div className="absolute inset-x-0 top-0 h-[52%] pointer-events-none" style={{ background: 'radial-gradient(60% 50% at 88% 40%, rgba(255,196,94,calc(.10 + var(--lvl) * .35)), transparent 70%)' }} />
      <div className="absolute inset-x-0 top-[34%] bottom-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(8,16,38,.9) 38%, #0b1530 62%)' }} />

      {/* The lesson lives in her world: a light projection beside her, not a board or card. */}
      {!wait && (
        <div className="absolute left-1/2 top-[41%] w-[176px] h-[176px]" style={{ marginLeft: -88, animation: 'noorFloat 6s ease-in-out infinite' }}>
          <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(120,200,255,.32) 0%, rgba(120,200,255,.12) 55%, transparent 72%)', boxShadow: '0 0 calc(24px + var(--lvl) * 40px) rgba(140,210,255,.55)' }} />
          <div className="absolute inset-[4%] rounded-full overflow-hidden" style={{ WebkitMaskImage: 'radial-gradient(circle, #000 52%, transparent 70%)', maskImage: 'radial-gradient(circle, #000 52%, transparent 70%)' }}>
            <div className="absolute inset-0 flex items-center justify-center scale-[.92]"><ElbowDiagram pose={seg.pose} ar={ar} /></div>
          </div>
        </div>
      )}

      <span className="absolute top-12 start-3 text-[10px] font-bold px-2 py-1 rounded-full bg-black/40 backdrop-blur">{ar ? 'نموذج بصري · صوت مسجّل · مش ذكاء اصطناعي' : 'Maquette · voix pré-enregistrée · pas d’IA'}</span>

      <div className="absolute inset-x-0 bottom-0 pb-24 px-5 max-w-md mx-auto flex flex-col items-center gap-3 text-center">
        {wait ? (
          <>
            <p className="text-[15px] font-bold opacity-90">{ar ? 'نور مستنياكي' : 'Noor t’attend'}</p>
            <button type="button" onClick={() => setStarted(true)} aria-label="Écouter Noor" className="relative w-20 h-20 rounded-full bg-amber-300 text-slate-900 flex items-center justify-center shadow-[0_0_40px_rgba(252,211,77,.5)]">
              <span className="absolute inset-0 rounded-full border-2 border-amber-300" style={{ animation: 'noorRing 2s ease-out infinite' }} />
              <Play className="w-8 h-8 fill-slate-900" />
            </button>
          </>
        ) : (
          <>
            <p className="text-[19px] font-extrabold leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,.8)] min-h-[3.4rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{line}</p>
            {busy && <p className="text-[12px] font-bold opacity-90" role="status">{ar ? 'بتحوّل كلامك لنص جوه الجهاز…' : 'Transcription sur l’appareil…'}</p>}
            {micNote && <p className="text-[12px] font-bold text-amber-200" role="status">{micNote}</p>}
            {heard && <p className="text-[12px] font-bold opacity-90" role="status">{ar ? 'التعرف سمع: ' : 'Reconnu : '}« {heard} » <span className="opacity-70">{ar ? '(كلمات مفتاحية، مش ذكاء اصطناعي)' : '(mots-clés, pas d’IA)'}</span></p>}
            {reaction && <p className="text-[15px] font-black text-amber-200" role="status">{reaction === 'unsure' ? (ar ? 'مش متأكدة إني سمعت صح. قوليها تاني بكلمة واحدة: المثنية ولا الباسطة؟' : 'Je ne suis pas sûre d’avoir bien entendu. Redis-le en un mot : fléchisseur ou extenseur ?') : reaction === 'flex' ? (ar ? 'سمعت «المثنية»: صح، بتتقلص لما أثني الكوع.' : 'J’ai entendu « fléchisseur » : oui, il se contracte quand je plie le coude.') : reaction === 'ext' ? (ar ? 'قريب: الباسطة بتتقلص لما أفرد الدراع. جربي تاني.' : 'Presque : l’extenseur se contracte quand je tends le bras. Réessaie.') : (ar ? 'ما فهمتش الكلمة. جربي تاني.' : 'Je n’ai pas reconnu le mot. Réessaie.')}</p>}
            <div className="flex items-center gap-4 h-[76px]">
              {seg.listen && !mic && !busy ? (
                <button type="button" onClick={startMic} aria-label={ar ? 'اتكلمي مع نور' : 'Parle à Noor'} className="relative w-[72px] h-[72px] rounded-full bg-amber-300 text-slate-900 flex items-center justify-center shadow-[0_0_36px_rgba(252,211,77,.55)]">
                  <span className="absolute inset-0 rounded-full border-2 border-amber-300" style={{ animation: 'noorRing 1.8s ease-out infinite' }} />
                  <Mic className="w-8 h-8" />
                </button>
              ) : mic ? (
                <button type="button" onClick={stopMic} aria-label={ar ? 'وقّف الميكروفون' : 'Arrêter le micro'} className="relative w-[72px] h-[72px] rounded-full bg-rose-500 text-white flex items-center justify-center shadow-[0_0_36px_rgba(244,63,94,.6)]">
                  <span className="absolute inset-0 rounded-full border-2 border-rose-400" style={{ animation: 'noorRing 1.2s ease-out infinite' }} />
                  <Square className="w-6 h-6 fill-white" />
                </button>
              ) : (
                <button type="button" aria-label={playing ? 'pause' : 'lecture'} onClick={() => setPlaying((p) => !p)} className="w-11 h-11 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">{playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
              )}
            </div>
            <p className="text-[12px] font-bold opacity-80" role="status">{status}</p>
            {seg.listen && <button type="button" onClick={() => { stopMic(); setMode('stage'); }} className="text-[13px] font-black px-4 py-2 rounded-full bg-white/12 border border-white/20">{ar ? 'جرّبي بالدراع ←' : 'Essayer avec le bras →'}</button>}
          </>
        )}
      </div>
    </div>
  );
};
