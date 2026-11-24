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
import { Mic, Pause, Play, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ElbowDiagram, ElbowPose } from '../animations/ElbowDiagram';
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

// Keyword classifier (NOT understanding). Praise only on an exact, un-negated word; near-misses and negations get a re-ask.
const classify = (raw: string): 'flex' | 'ext' | 'unsure' | 'other' => {
  const t = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/ة/g, 'ه');
  const neg = /\b(pas|non|jamais|ni)\b|\bne\b|(^|\s)(لا|مش|ليس|ليست|مو)(\s|$)/.test(t);
  const flex = /\b(flechisseur|biceps)\b|المثنيه/.test(t);
  const ext = /\b(extenseur|triceps)\b|الباسطه/.test(t);
  if (neg && (flex || ext)) return 'unsure';
  if (flex && ext) return 'unsure';
  if (flex) return 'flex';
  if (ext) return 'ext';
  if (/flechi|flexi|extens|مثني|باسط|عضل/.test(t)) return 'unsure';
  return 'other';
};

export const NoorTeacherLesson: React.FC = () => {
  const { language } = useApp();
  const ar = language === 'ar';
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [mic, setMic] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [heard, setHeard] = useState('');
  const recRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAudio = !ar;
  const [t, setT] = useState(0);
  const seg = SEGS[i];
  const total = SEGS.reduce((a, s) => a + s.ms, 0);

  // Audio mode (fr): the audio element's currentTime drives the picture. Starts only after a tap.
  useEffect(() => {
    if (!hasAudio || !started) return;
    const a = new Audio(`/noor-audio-proto/fr_${seg.id}.wav`);
    audioRef.current = a;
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

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden text-white" dir={ar ? 'rtl' : 'ltr'} style={{ background: 'linear-gradient(180deg,#14532d 0%,#0f3d4a 55%,#0b2a36 100%)' }}>
      <div className="max-w-md mx-auto h-full flex flex-col px-3 pt-12 pb-28 gap-2 overflow-y-auto">
        <div className="relative rounded-3xl border-[5px] border-[#b98b53] bg-[#10404c] shadow-2xl">
          <div className="px-2 pt-2"><ElbowDiagram pose={seg.pose} ar={ar} /></div>
          <div className="mx-3 mb-3 mt-1 flex items-center gap-3" aria-live="polite">
            <img key={seg.face} src={`/noor/${seg.face}.webp`} alt="" draggable={false} className="shrink-0 w-[4.6rem] h-[5.6rem] rounded-2xl object-cover object-top border-2 border-white/90 bg-[#1b2750] shadow-xl" style={{ animation: 'feedFade .4s ease both' }} />
            <div className="flex-1 rounded-xl bg-black/35 px-3 py-2">
            <p className="text-[13px] font-bold leading-snug" lang={ar ? 'ar' : 'fr'}>{line}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4 ps-1">
          <div className="flex items-end gap-[3px] h-5 w-8 shrink-0" aria-hidden>
            {[0, 1, 2, 3, 4].map((b) => (
              <span key={b} className={`w-[4px] rounded-full ${mic ? 'bg-rose-400' : 'bg-amber-300'}`} style={{ height: speaking || mic ? `${40 + ((b * 37 + i * 13) % 60)}%` : '25%', transition: 'height .3s' }} />
            ))}
          </div>
          <p className="text-[14px] font-black" role="status">{status}</p>
          <span className="ms-auto text-[10px] font-bold px-2 py-1 rounded-full bg-white/15">{ar ? 'نموذج بصري · بدون صوت' : 'Test : voix pré-enregistrée · pas d’IA'}</span>
        </div>

        <div className="mt-auto space-y-2">
          {hasAudio && !started && (
            <button type="button" onClick={() => setStarted(true)} className="w-full min-h-[56px] rounded-2xl bg-amber-300 text-slate-900 font-black text-[16px] flex items-center justify-center gap-2"><Play className="w-5 h-5" />Écouter Noor</button>
          )}
          {seg.listen && !mic && (
            <button type="button" onClick={startMic} className="w-full min-h-[56px] rounded-2xl bg-amber-300 text-slate-900 font-black text-[16px] flex items-center justify-center gap-2"><Mic className="w-5 h-5" />{ar ? 'اتكلمي مع نور' : 'Parle à Noor'}</button>
          )}
          {micNote && <p className="text-[12px] font-bold text-amber-200" role="status">{micNote}</p>}
          {busy && <p className="text-[12px] font-bold" role="status">{ar ? 'بتحوّل كلامك لنص جوه الجهاز…' : 'Transcription sur l’appareil…'}</p>}
          {heard && <p className="text-[12px] font-bold" role="status">{ar ? 'التعرف سمع: ' : 'Reconnu : '}« {heard} » <span className="opacity-70">{ar ? '(رد بكلمات مفتاحية، مش ذكاء اصطناعي)' : '(réaction par mots-clés, pas d’IA)'}</span></p>}
          {reaction && <p className="text-[13px] font-black text-amber-200" role="status">{reaction === 'unsure' ? (ar ? 'مش متأكدة إني سمعت صح. قوليها تاني بكلمة واحدة: المثنية ولا الباسطة؟' : 'Je ne suis pas sûre d’avoir bien entendu. Redis-le en un mot : fléchisseur ou extenseur ?') : reaction === 'flex' ? (ar ? 'سمعت «المثنية»: صح، بتتقلص لما أثني الكوع.' : 'J’ai entendu « fléchisseur » : oui, il se contracte quand je plie le coude.') : reaction === 'ext' ? (ar ? 'قريب: الباسطة بتتقلص لما أفرد الدراع. جربي تاني.' : 'Presque : l’extenseur se contracte quand je tends le bras. Réessaie.') : (ar ? 'ما فهمتش الكلمة. جربي تاني.' : 'Je n’ai pas reconnu le mot. Réessaie.')}</p>}
          {mic && (
            <button type="button" onClick={stopMic} className="w-full min-h-[56px] rounded-2xl bg-rose-500 text-white font-black text-[16px] flex items-center justify-center gap-2"><Square className="w-4 h-4 fill-white" />{ar ? 'وقّف الميكروفون' : 'Arrêter le micro'}</button>
          )}
          {(!hasAudio || started) && <div className="flex items-center gap-3">
            <button type="button" aria-label={playing ? 'pause' : 'lecture'} onClick={() => setPlaying((p) => !p)} className="p-3 rounded-2xl bg-white/15">{playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
            <div className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden" role="progressbar" aria-valuenow={Math.round((elapsed / total) * 100)}><div className="h-full bg-amber-300" style={{ width: `${(elapsed / total) * 100}%` }} /></div>
          </div>}
        </div>
      </div>
    </div>
  );
};
