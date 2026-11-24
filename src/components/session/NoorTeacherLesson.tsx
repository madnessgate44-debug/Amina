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
            <button type="button" onClick={() => setMic(true)} className="w-full min-h-[56px] rounded-2xl bg-amber-300 text-slate-900 font-black text-[16px] flex items-center justify-center gap-2"><Mic className="w-5 h-5" />{ar ? 'اتكلمي مع نور' : 'Parle à Noor'}</button>
          )}
          {mic && (
            <button type="button" onClick={() => setMic(false)} className="w-full min-h-[56px] rounded-2xl bg-rose-500 text-white font-black text-[16px] flex items-center justify-center gap-2"><Square className="w-4 h-4 fill-white" />{ar ? 'وقّف الميكروفون' : 'Arrêter le micro'}</button>
          )}
          <div className="flex items-center gap-3">
            <button type="button" aria-label={playing ? 'pause' : 'lecture'} onClick={() => setPlaying((p) => !p)} className="p-3 rounded-2xl bg-white/15">{playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
            <div className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden" role="progressbar" aria-valuenow={Math.round((elapsed / total) * 100)}><div className="h-full bg-amber-300" style={{ width: `${(elapsed / total) * 100}%` }} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};
