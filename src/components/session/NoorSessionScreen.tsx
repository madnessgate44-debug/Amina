/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Noor-led session (test build). One continuous screen where Miss Noor leads:
 * open -> pick -> teach at the board -> question -> re-explain on a wrong
 * answer -> retry -> close.
 *
 * HONESTY: every Noor line here is SCRIPTED from the lesson's own sentences
 * (MUSCLE_STEPS, the same ones the animation uses). There is no live AI, no
 * lip-sync and no full-body animation. Only the one prepared lesson
 * (Les os et les muscles) has a board animation. Question wording is derived
 * from that lesson's own step sentences.
 */

import React, { useEffect, useState } from 'react';
import { tutorSpeechService } from '../../services/voice/tutorSpeechService';
import { Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HomeScreen } from '../home/HomeScreen';
import { MuscleLessonAnimation, MUSCLE_STEPS } from '../animations/MuscleLessonAnimation';

type Phase = 'open' | 'teach' | 'ask' | 'wrong' | 'right' | 'close';
type Face = 'normal' | 'proud' | 'curious' | 'encouraging';

const T = {
  fr: {
    hello: (n: string) => `Bonjour ${n} ! Je suis Maîtresse Noor. Qu’est-ce qu’on fait ensemble aujourd’hui ?`,
    lesson: 'Les os et les muscles',
    lessonSub: 'Sciences · leçon préparée avec animation',
    library: 'Choisir une autre leçon',
    feed: 'Mini-défis du Fil',
    board: 'Regarder au tableau',
    understood: 'J’ai compris, pose-moi une question',
    ask: 'Question : quand tu plies le coude, quel muscle se contracte ?',
    optA: 'Le muscle fléchisseur (devant)',
    optB: 'Le muscle extenseur (derrière)',
    wrong: 'Pas tout à fait. Regarde encore : le fléchisseur est devant le bras, et c’est lui qui se contracte quand on plie. Essaie encore.',
    right: 'Oui ! Quand on plie le coude, le fléchisseur se contracte et l’extenseur se relâche.',
    retry: 'Réessayer',
    closeLine: 'Bravo, tu as compris le mouvement du bras. Prochaine étape : une autre leçon ou un mini-défi.',
    again: 'Revoir au tableau',
    old: 'Ancien accueil',
    next: 'Autre leçon',
    scripted: 'Réplique préparée (pas d’IA en direct)',
  },
  ar: {
    hello: (n: string) => `أهلاً ${n}! أنا مضموزيل نور. نعمل إيه سوا النهارده؟`,
    lesson: 'العظام والعضلات',
    lessonSub: 'العلوم · درس جاهز بأنيميشن',
    library: 'اختاري درس تاني',
    feed: 'تحديات الموجز',
    board: 'شوفي على السبورة',
    understood: 'فهمت، اسأليني سؤال',
    ask: 'سؤال: لما بتثني كوعك، أنهي عضلة بتتقلص؟',
    optA: 'العضلة المثنية (قدام الدراع)',
    optB: 'العضلة الباسطة (ورا الدراع)',
    wrong: 'قريب. بصي تاني: المثنية قدام الدراع، وهي اللي بتتقلص لما بنثني. جرّبي تاني.',
    right: 'أيوه! لما بنثني الكوع المثنية بتتقلص والباسطة بتسترخي.',
    retry: 'جرّبي تاني',
    closeLine: 'برافو، فهمتي حركة الدراع. الخطوة الجاية: درس تاني أو تحدٍّ صغير.',
    again: 'نشوفها على السبورة تاني',
    old: 'الرئيسية القديمة',
    next: 'درس تاني',
    scripted: 'جملة جاهزة (مش ذكاء اصطناعي مباشر)',
  },
} as const;

const NoorSession: React.FC<{ onShowHome: () => void }> = ({ onShowHome }) => {
  const { language, student, setActiveTab } = useApp();
  const L = language === 'ar' ? 'ar' : 'fr';
  const t = T[L];
  const [phase, setPhase] = useState<Phase>('open');
  const [board, setBoard] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [talk, setTalk] = useState(false); // becomes true after the first tap (browser autoplay rules)
  const [muted, setMuted] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const name = student?.name || (L === 'ar' ? 'صديقتي' : 'mon ami(e)');

  if (showOld) {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <button type="button" onClick={() => setShowOld(false)} className="m-2 self-start px-3 py-2 rounded-xl bg-teal-700 text-white text-sm font-black">← Noor</button>
        <HomeScreen />
      </div>
    );
  }

  const face: Face = phase === 'right' || phase === 'close' ? 'proud' : phase === 'wrong' ? 'encouraging' : phase === 'ask' ? 'curious' : 'normal';
  const step = MUSCLE_STEPS[1];
  const line =
    phase === 'open' ? t.hello(name)
    : phase === 'teach' ? (L === 'ar' ? step.ar : step.fr)
    : phase === 'ask' ? t.ask
    : phase === 'wrong' ? t.wrong
    : phase === 'right' ? t.right
    : t.closeLine;

  useEffect(() => {
    if (!talk || muted || showOld) return;
    setVoiceNote('');
    void tutorSpeechService.speakTaskInstruction(line, name, {
      language: L,
      playSoundFx: false,
      onError: () => {
        try {
          const ss = window.speechSynthesis;
          const v = ss?.getVoices().find((x) => x.localService && x.lang.toLowerCase().startsWith(L)); // local voices only: remote voices may send text off-device
          if (ss && v) { const u = new SpeechSynthesisUtterance(line); u.voice = v; u.lang = v.lang; ss.cancel(); ss.speak(u); setVoiceNote(L === 'ar' ? 'صوت الجهاز (مش صوت نور الأصلي)' : 'Voix de l’appareil (pas la voix de Noor)'); return; }
        } catch { /* fall through */ }
        setVoiceNote(L === 'ar' ? 'الصوت مش متاح على الجهاز ده، اقرئي الجملة.' : 'La voix n’est pas disponible sur cet appareil. Lis la phrase.');
      },
    });
    return () => tutorSpeechService.stopSpeaking();
  }, [talk, muted, phase, L, showOld]); // eslint-disable-line react-hooks/exhaustive-deps

  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [micNote, setMicNote] = useState('');
  const SR = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;
  const noMic = (msg: string) => { setListening(false); setMicNote(msg); };
  const listen = async () => {
    const offMsg = L === 'ar' ? 'التعرف على الصوت جوه الجهاز مش متاح هنا، اختاري إجابة. (الصوت ما بيتبعتش لأي خدمة.)' : 'La reconnaissance vocale sur l’appareil n’est pas disponible ici. Choisis une réponse. (Aucun envoi de voix.)';
    if (!SR || typeof SR.available !== 'function' || !('processLocally' in SR.prototype)) return noMic(offMsg);
    const langs = [L === 'ar' ? 'ar-EG' : 'fr-FR'];
    try {
      let st = await SR.available({ langs, processLocally: true });
      if (st === 'downloadable') {
        setMicNote(L === 'ar' ? 'بنحمّل لغة الميكروفون على الجهاز…' : 'Téléchargement de la langue du micro sur l’appareil…');
        if (typeof SR.install !== 'function' || !(await SR.install({ langs, processLocally: true }))) return noMic(offMsg);
        st = await SR.available({ langs, processLocally: true });
      }
      if (st !== 'available') return noMic(offMsg);
    } catch { return noMic(offMsg); }
    tutorSpeechService.stopSpeaking();
    const r = new SR(); r.lang = langs[0]; r.interimResults = false; r.processLocally = true;
    r.onresult = (e: any) => {
      const said: string = e.results[0][0].transcript; setHeard(said);
      const ok = /fl[ée]chisseur|biceps|مثني/i.test(said); const bad = /extenseur|triceps|باسط/i.test(said);
      if (ok) { setPicked(0); setPhase('right'); } else if (bad) { setPicked(1); setPhase('wrong'); }
    };
    r.onerror = (e: any) => noMic(e?.error === 'not-allowed' ? (L === 'ar' ? 'الميكروفون مرفوض. اختاري إجابة.' : 'Micro refusé. Choisis une réponse.') : (L === 'ar' ? 'مسمعتش، جربي تاني أو اختاري.' : 'Je n’ai pas entendu. Réessaie ou choisis.'));
    r.onend = () => setListening(false);
    setListening(true); try { r.start(); } catch { noMic(offMsg); }
  };
  const btn = 'w-full min-h-[56px] px-4 py-3 rounded-2xl text-start text-[16px] font-black bg-white/95 text-slate-900 border-2 border-white active:scale-95 transition-transform';

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden text-white" dir={L === 'ar' ? 'rtl' : 'ltr'} style={{ background: 'linear-gradient(180deg,#0f4c5c,#0b2a36)' }}>
      <img
        key={face}
        src={`/noor/${face}.webp`}
        alt=""
        draggable={false}
        className="absolute inset-x-0 top-0 mx-auto h-[56%] w-full max-w-md object-cover object-top"
        style={{ WebkitMaskImage: 'linear-gradient(#000 70%, transparent)', maskImage: 'linear-gradient(#000 70%, transparent)', animation: 'feedFade .5s ease both' }}
      />

      <div className="absolute inset-x-0 bottom-0 z-10 max-w-md mx-auto px-4 pb-24 pt-2 space-y-3 max-h-[58%] overflow-y-auto">
        <div className="rounded-3xl bg-white text-slate-900 px-4 py-3 shadow-2xl">
          <p className="text-[16px] font-bold leading-snug" lang={L}>{line}</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="flex-1 text-[11px] font-bold text-slate-500">{voiceNote || t.scripted}</p>
            <button type="button" aria-label={muted ? 'son' : 'muet'} onClick={() => { setTalk(true); setMuted((m) => !m); }} className="p-2 rounded-full bg-slate-100 text-slate-800">{muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}</button>
          </div>
        </div>

        {phase === 'open' && (
          <div className="space-y-2.5">
            <button type="button" className={btn} onClick={() => { setTalk(true); setPhase('teach'); }}>
              <div>{t.lesson}</div><div className="text-[12px] font-semibold text-slate-600">{t.lessonSub}</div>
            </button>
            <button type="button" className={btn} onClick={() => setActiveTab('learn')}>{t.library}</button>
            <button type="button" className={btn} onClick={() => setActiveTab('feed')}>{t.feed}</button>
          </div>
        )}
        {phase === 'teach' && (
          <div className="space-y-2.5">
            <button type="button" className={btn} onClick={() => setBoard(true)}>{t.board}</button>
            <button type="button" className={btn} onClick={() => { setPicked(null); setPhase('ask'); }}>{t.understood}</button>
          </div>
        )}
        {(phase === 'ask' || phase === 'wrong') && (
          <div className="space-y-2.5">
            {[t.optA, t.optB].map((o, i) => (
              <button key={i} type="button" className={`${btn} ${phase === 'wrong' && picked === i ? '!bg-rose-500 !text-white !border-rose-300' : ''}`} onClick={() => { setPicked(i); setPhase(i === 0 ? 'right' : 'wrong'); }}>{o}</button>
            ))}
            <button type="button" className={`${btn} !bg-teal-600 !text-white`} onClick={listen}>{listening ? (L === 'ar' ? 'بسمعك…' : 'J’écoute…') : (L === 'ar' ? 'جاوبي بصوتك' : 'Réponds à voix haute')}</button>
            {micNote && <div role="status" className="text-[12px] font-bold bg-white/90 text-slate-900 rounded-xl px-3 py-2">{micNote}</div>}
            {heard && <div className="text-[12px] font-bold opacity-80">« {heard} »</div>}
            {phase === 'wrong' && <button type="button" className={btn} onClick={() => setBoard(true)}>{t.again}</button>}
          </div>
        )}
        {phase === 'right' && (
          <div className="space-y-2.5">
            <div className={`${btn} !bg-emerald-500 !text-white !border-emerald-300`}>{t.optA}</div>
            <button type="button" className={btn} onClick={() => setPhase('close')}>{t.next}</button>
          </div>
        )}
        {phase === 'close' && (
          <div className="space-y-2.5">
            <button type="button" className={btn} onClick={() => setActiveTab('learn')}>{t.library}</button>
            <button type="button" className={btn} onClick={() => setActiveTab('feed')}>{t.feed}</button>
            <button type="button" className={btn} onClick={() => setPhase('open')}>{t.old.includes('Ancien') ? 'Recommencer' : 'من الأول'}</button>
          </div>
        )}
      </div>
      {board && <MuscleLessonAnimation onClose={() => setBoard(false)} />}
    </div>
  );
};

export const NoorSessionScreen: React.FC = () => {
  const { language, student } = useApp();
  const L = language === 'ar' ? 'ar' : 'fr';
  const [open, setOpen] = useState(false);
  const name = student?.name || '';
  if (open) {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <button type="button" onClick={() => setOpen(false)} className="absolute top-2 start-2 z-30 px-3 py-1.5 rounded-full bg-black/45 text-white text-[12px] font-bold">{L === 'ar' ? 'الرئيسية ←' : '← Accueil'}</button>
        <NoorSession onShowHome={() => setOpen(false)} />
      </div>
    );
  }
  return (
    <div className="flex-1 min-h-0 flex flex-col" dir={L === 'ar' ? 'rtl' : 'ltr'}>
      <button type="button" onClick={() => setOpen(true)} className="shrink-0 relative h-[150px] overflow-hidden text-start text-white" style={{ background: 'linear-gradient(90deg,#0f4c5c,#0b2a36)' }}>
        <img src="/noor/normal.webp" alt="" draggable={false} className="absolute top-0 end-0 h-full w-[55%] object-cover object-top" style={{ WebkitMaskImage: 'linear-gradient(to left,#000 60%,transparent)', maskImage: 'linear-gradient(to left,#000 60%,transparent)' }} />
        <div className="relative z-10 p-4 w-[58%]">
          <div className="text-[15px] font-black leading-snug">{L === 'ar' ? `أهلاً ${name}، تعالي نذاكر مع نور` : `Salut ${name} ! Viens travailler avec Miss Noor`}</div>
          <div className="mt-2 inline-block px-3 py-2 rounded-xl bg-white text-slate-900 text-[13px] font-black">{L === 'ar' ? 'كلمي نور' : 'Parler avec Noor'}</div>
        </div>
      </button>
      <div className="flex-1 min-h-0 flex flex-col"><HomeScreen /></div>
    </div>
  );
};
