/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Authored animated explanation for ONE lesson: Grade 5 Science (French track),
 * Chapter 1 lesson 1 "Les os et les muscles" (id off_scifr_2026_u1_l1).
 * The French captions are sentences from the lesson text in the app's own data.
 * The Arabic lines are app-authored glosses of those sentences.
 * This is a hand-built sample. It is NOT a general "book to animation" engine.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ElbowDiagram, ElbowPose } from './ElbowDiagram';
import { NourCharacter } from '../stage/NourCharacter';
import { tutorSpeechService } from '../../services/voice/tutorSpeechService';
import { useApp } from '../../context/AppContext';
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';

export const MUSCLE_LESSON_ID = 'off_scifr_2026_u1_l1';

export interface MuscleStep {
  id: string;
  fr: string;
  ar: string;
  pose: ElbowPose;
  noor: 'idle' | 'talking' | 'encouraging' | 'listening';
  interactive?: boolean;
}

const neutral: ElbowPose = { bend: 0, flexor: 0, extensor: 0, pullFlexor: 0, pullExtensor: 0, joint: 0 };

export const MUSCLE_STEPS: MuscleStep[] = [
  {
    id: 'intro',
    fr: 'Le bras bouge grâce à des muscles qui travaillent ensemble.',
    ar: 'دراعك بتتحرك بفضل عضلات شغالة مع بعض.',
    pose: neutral,
    noor: 'talking',
  },
  {
    id: 'flexion',
    fr: 'Quand tu plies le coude, le muscle fléchisseur situé à l’avant du bras se contracte et devient plus ferme, tandis que le muscle extenseur situé à l’arrière se relâche.',
    ar: 'لما بتثني كوعك: العضلة اللي قدام الدراع (المثنية) بتتقلص وتشد، والعضلة اللي ورا (الباسطة) بتسترخي.',
    pose: { bend: 1, flexor: 1, extensor: -1, pullFlexor: 0, pullExtensor: 0, joint: 0 },
    noor: 'talking',
  },
  {
    id: 'pull',
    fr: 'Les muscles tirent sur les os pour produire le mouvement ; ils ne poussent pas les os.',
    ar: 'العضلات بتشدّ العظام عشان تحرّكها، مش بتزقّها.',
    pose: { bend: 1, flexor: 1, extensor: -1, pullFlexor: 1, pullExtensor: 0, joint: 0 },
    noor: 'encouraging',
  },
  {
    id: 'extension',
    fr: 'Quand tu tends le bras, leurs rôles s’inversent : l’extenseur se contracte et le fléchisseur se relâche.',
    ar: 'لما بتفرد دراعك الأدوار بتتعكس: الباسطة بتتقلص والمثنية بتسترخي.',
    pose: { bend: 0, flexor: -1, extensor: 1, pullFlexor: 0, pullExtensor: 1, joint: 0 },
    noor: 'talking',
  },
  {
    id: 'joint',
    fr: 'Le coude est une articulation.',
    ar: 'الكوع مفصل: المكان اللي بتتقابل فيه عظمتين.',
    pose: { ...neutral, bend: 0.45, joint: 1 },
    noor: 'idle',
  },
  {
    id: 'try',
    fr: 'À toi : plie et tends le bras avec le curseur, et regarde quel muscle se contracte.',
    ar: 'دورك: حرّك الشريط وشوف أنهي عضلة بتتقلص.',
    pose: { ...neutral, bend: 0.5 },
    noor: 'listening',
    interactive: true,
  },
];

/** Pose for the interactive step from a single 0..1 slider value. */
export function poseFromSlider(bend: number): ElbowPose {
  const b = Math.min(1, Math.max(0, bend));
  return {
    bend: b,
    flexor: 2 * b - 1,
    extensor: 1 - 2 * b,
    pullFlexor: b > 0.6 ? (b - 0.6) / 0.4 : 0,
    pullExtensor: b < 0.4 ? (0.4 - b) / 0.4 : 0,
    joint: 0,
  };
}

const KEYS: (keyof ElbowPose)[] = ['bend', 'flexor', 'extensor', 'pullFlexor', 'pullExtensor', 'joint'];

function useTweenedPose(target: ElbowPose, ms: number, reduced: boolean) {
  const [pose, setPose] = useState<ElbowPose>(target);
  const from = useRef<ElbowPose>(target);
  const cur = useRef<ElbowPose>(target);
  cur.current = pose;
  useEffect(() => {
    if (reduced) {
      setPose(target);
      return;
    }
    from.current = cur.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const next = { ...target };
      for (const key of KEYS) next[key] = from.current[key] + (target[key] - from.current[key]) * e;
      setPose(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target.bend, target.flexor, target.extensor, target.pullFlexor, target.pullExtensor, target.joint]); // eslint-disable-line react-hooks/exhaustive-deps
  return pose;
}

const READ_MS = 7000;

export const MuscleLessonAnimation: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { student, language } = useApp();
  const isAr = language === 'ar';
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(false);
  const [slider, setSlider] = useState(0.5);
  const step = MUSCLE_STEPS[index];
  const reduced = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const target = step.interactive ? poseFromSlider(slider) : step.pose;
  const pose = useTweenedPose(target, step.interactive ? 120 : 1600, reduced);

  useEffect(() => {
    if (!playing || step.interactive) return;
    const t = window.setTimeout(() => {
      if (index < MUSCLE_STEPS.length - 1) setIndex(index + 1);
      else setPlaying(false);
    }, READ_MS);
    return () => window.clearTimeout(t);
  }, [playing, index, step.interactive]);

  useEffect(() => {
    if (!voice) return;
    void tutorSpeechService.speakTaskInstruction(step.fr, student?.name || '', { language: 'fr', playSoundFx: false });
  }, [voice, index]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2" role="dialog" dir={isAr ? 'rtl' : 'ltr'} aria-label={isAr ? 'شرح متحرك: العظام والعضلات' : 'Explication animée : Les os et les muscles'}>
      <div className="relative w-full max-w-md max-h-[96vh] overflow-y-auto rounded-[26px] bg-gradient-to-b from-[#0f4c5c] to-[#0b2a36] text-white shadow-2xl">
        <div className="flex gap-1 px-4 pt-3">
          {MUSCLE_STEPS.map((s, i) => (
            <button key={s.id} type="button" onClick={() => setIndex(i)} aria-label={isAr ? `الخطوة ${i + 1}` : `étape ${i + 1}`} className={`h-1.5 flex-1 rounded-full cursor-pointer ${i <= index ? 'bg-amber-300' : 'bg-white/20'}`} />
          ))}
        </div>
        <div className="flex items-center justify-between px-4 pt-2">
          <div>
            <div className="text-xs font-black text-amber-200">{isAr ? 'شرح متحرك · العلوم' : 'Explication animée · Sciences'}</div>
            <div className="text-sm font-black">{isAr ? 'العظام والعضلات' : 'Les os et les muscles'}</div>
          </div>
          <button type="button" onClick={onClose} aria-label="close" className="p-2 rounded-xl bg-white/10 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-3 pt-3 relative">
          <ElbowDiagram pose={pose} ar={isAr} />
          <div className="absolute right-4 bottom-2 w-14 h-20 pointer-events-none">
            <NourCharacter state={playing ? step.noor : 'idle'} size="sm" className="!w-14 !h-20" />
          </div>
        </div>

        <div key={step.id} className="px-4 pt-3 space-y-2 animate-in fade-in duration-500">
          {isAr ? (
            <>
              <p dir="rtl" className="text-[16px] leading-relaxed font-bold text-white">{step.ar}</p>
              <p lang="fr" dir="ltr" className="text-[12px] leading-relaxed font-semibold text-amber-100/80">Texte de la leçon : {step.fr}</p>
            </>
          ) : (
            <p lang="fr" dir="ltr" className="text-[15px] leading-relaxed font-bold text-white">{step.fr}</p>
          )}
          {step.interactive && (
            <div className="pt-1">
              <input type="range" min={0} max={100} value={Math.round(slider * 100)} onChange={(e) => setSlider(Number(e.target.value) / 100)} className="w-full accent-amber-300 h-8" aria-label={isAr ? 'ثني الذراع ومدّها' : 'plie et tends le bras'} />
              <div className="flex justify-between text-[12px] font-bold text-white/70" dir="ltr"><span>{isAr ? 'الذراع ممدودة' : 'bras tendu'}</span><span>{isAr ? 'الذراع مثنية' : 'bras plié'}</span></div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 p-3">
          <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} aria-label="précédent" className="p-2.5 rounded-xl bg-white/10 cursor-pointer"><SkipBack className="w-5 h-5" /></button>
          <button type="button" onClick={() => { if (!playing && index === MUSCLE_STEPS.length - 1) setIndex(0); setPlaying((p) => !p); }} aria-label={playing ? 'pause' : 'lecture'} className="p-3 rounded-2xl bg-amber-300 text-slate-900 cursor-pointer">{playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}</button>
          <button type="button" onClick={() => setIndex((i) => Math.min(MUSCLE_STEPS.length - 1, i + 1))} aria-label="suivant" className="p-2.5 rounded-xl bg-white/10 cursor-pointer"><SkipForward className="w-5 h-5" /></button>
          <button type="button" onClick={() => setVoice((v) => !v)} aria-label="voix" className={`p-2.5 rounded-xl cursor-pointer ${voice ? 'bg-white/30' : 'bg-white/10'}`}>{voice ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}</button>
        </div>
        <p className="px-4 pb-3 text-[11px] text-white/70 text-center">{isAr
            ? 'رسم مبسّط مصنوع يدويًا لهذا الدرس فقط. الجمل الفرنسية من نص الدرس، والشرح العربي صياغة التطبيق. العضلتان تبدآن من عظمة الكتف وتعبران الكوع: ذات الرأسين في الأمام وتتثبّت في الكعبرة، وثلاثية الرؤوس في الخلف وتتثبّت في زائدة الزند.'
            : 'Schéma simplifié, dessiné à la main pour cette seule leçon. Les phrases viennent du texte de la leçon. Le biceps (devant) s’attache au radius, le triceps (derrière) à l’olécrane du cubitus.'}</p>
      </div>
    </div>
  );
};
