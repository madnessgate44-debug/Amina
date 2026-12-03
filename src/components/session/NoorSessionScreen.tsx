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
    closeLine: 'Bravo, tu as compris le mouvement du bras. Pour t’entraîner en t’amusant, va voir les mini-défis du Fil sur les muscles et les os.',
    again: 'Revoir au tableau',
    old: 'Ancien accueil',
    next: 'Autre leçon',
    scripted: 'Réplique préparée (pas d’IA en direct)',
    live: 'Réponse de l’IA (test, texte seulement)',
    askPh: 'Pose ta question à Noor…',
    send: 'Envoyer',
    aiDown: 'L’IA n’est pas disponible pour le moment. La leçon continue avec les répliques préparées.',
    askNoor: 'Poser une question à Noor',
  },
  ar: {
    hello: (n: string) => `أهلاً ${n}! أنا مادموزيل نور. نعمل إيه سوا النهارده؟`,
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
    closeLine: 'برافو، فهمتي حركة الدراع. عشان تتمرني وتتسلي، روحي لتحديات الموجز عن العضلات والعظام.',
    again: 'نشوفها على السبورة تاني',
    old: 'الرئيسية القديمة',
    next: 'درس تاني',
    scripted: 'جملة جاهزة (مش ذكاء اصطناعي مباشر)',
    live: 'رد الذكاء الاصطناعي (تجريبي، نص فقط)',
    askPh: 'اسألي نور…',
    send: 'إرسال',
    aiDown: 'الذكاء الاصطناعي مش متاح دلوقتي. الدرس مكمّل بالجمل الجاهزة.',
    askNoor: 'اسألي نور سؤال',
  },
} as const;

export const NoorSession: React.FC<{ onShowHome: () => void }> = ({ onShowHome }) => {
  const { language, student, setActiveTab } = useApp();
  const L = language === 'ar' ? 'ar' : 'fr';
  const t = T[L];
  const [phase, setPhase] = useState<Phase>('open');
  const [board, setBoard] = useState(false);
  const showOld = false;
  const [picked, setPicked] = useState<number | null>(null);
  const [talk, setTalk] = useState(false); // becomes true after the first tap (browser autoplay rules)
  const [muted, setMuted] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [aiLine, setAiLine] = useState('');
  useEffect(() => { setAiLine(''); }, [phase]);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState(false);
  const [qText, setQText] = useState('');
  const [hist, setHist] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const name = student?.name || (L === 'ar' ? 'صديقتي' : 'mon ami(e)');


  const face: Face = phase === 'right' || phase === 'close' ? 'proud' : phase === 'wrong' ? 'encouraging' : phase === 'ask' ? 'curious' : 'normal';
  const step = MUSCLE_STEPS[1];
  const line = aiLine ||
    (phase === 'open' ? t.hello(name)
    : phase === 'teach' ? (L === 'ar' ? step.ar : step.fr)
    : phase === 'ask' ? t.ask
    : phase === 'wrong' ? t.wrong
    : phase === 'right' ? t.right
    : t.closeLine);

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
  }, [talk, muted, phase, L, showOld, aiLine]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const sendQ = async () => {
    const q = qText.trim().slice(0, 300);
    if (!q || aiBusy) return;
    setTalk(true); setAiBusy(true); setAiErr(false);
    const next = [...hist, { role: 'user' as const, content: q }];
    try {
      const r = await fetch('/api/noor-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: L, messages: next }) });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (!j?.text) throw new Error('empty');
      setHist([...next, { role: 'assistant' as const, content: String(j.text) }].slice(-6)); setAiLine(j.text); setQText('');
    } catch { setAiErr(true); } finally { setAiBusy(false); }
  };
  const btn = 'w-full min-h-[56px] px-4 py-3 rounded-2xl text-start text-[16px] font-black bg-[#1D2A44] text-white border-2 border-white/10 active:scale-95 transition-transform';

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden text-white" dir={L === 'ar' ? 'rtl' : 'ltr'} style={{ background: 'linear-gradient(180deg,#161E34,#0f1e33)' }}>
      <div className="relative z-10 max-w-md mx-auto h-full flex flex-col px-3 pt-12 pb-24 gap-3 overflow-y-auto">
        <div className="flex items-end gap-3">
          <img key={face} src={`/noor/${face}.webp`} alt="" draggable={false} className="w-28 shrink-0 rounded-2xl object-contain bg-[#1b2750]" style={{ animation: 'feedFade .5s ease both' }} />
          <div className="relative flex-1 rounded-3xl bg-[#161E34] text-white border border-white/10 px-4 py-3 shadow-2xl">
            <p className="text-[16px] font-bold leading-snug" lang={L}>{line}</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="flex-1 text-[11px] font-bold text-slate-300">{aiLine ? `${t.live}${voiceNote ? ' · ' + voiceNote : ''}` : (voiceNote || t.scripted)}</p>
              <button type="button" aria-label={muted ? 'son' : 'muet'} onClick={() => { setTalk(true); setMuted((m) => !m); }} className="p-2 rounded-full bg-[#1D2A44] text-slate-200">{muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}</button>
            </div>
          </div>
        </div>
        {(phase === 'teach' || phase === 'ask' || phase === 'wrong') && (
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <input value={qText} maxLength={300} onChange={(e) => setQText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void sendQ(); }} placeholder={t.askPh} aria-label={t.askNoor} lang={L} className="flex-1 min-h-[48px] rounded-2xl px-3 text-[15px] font-bold bg-[#1D2A44] text-white" />
              <button type="button" onClick={() => void sendQ()} disabled={aiBusy || !qText.trim()} className="min-h-[48px] px-4 rounded-2xl font-black bg-[#D98E4F] text-[#1A2332] disabled:opacity-50">{aiBusy ? '…' : t.send}</button>
            </div>
            {aiErr && <div role="status" className="text-[12px] font-bold bg-[#1D2A44] text-slate-200 rounded-xl px-3 py-2">{t.aiDown}</div>}
          </div>
        )}
        {phase === 'open' && (
          <div className="space-y-2.5">
            <button type="button" className={btn} onClick={() => { setTalk(true); setPhase('teach'); }}>
              <div>{t.lesson}</div><div className="text-[12px] font-semibold text-slate-300">{t.lessonSub}</div>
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
            <button type="button" className={`${btn} !bg-[#D98E4F] !text-[#1A2332]`} onClick={listen}>{listening ? (L === 'ar' ? 'بسمعك…' : 'J’écoute…') : (L === 'ar' ? 'جاوبي بصوتك' : 'Réponds à voix haute')}</button>
            {micNote && <div role="status" className="text-[12px] font-bold bg-[#1D2A44] text-slate-200 rounded-xl px-3 py-2">{micNote}</div>}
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
            <button type="button" className={`${btn} !bg-[#D98E4F] !text-[#1A2332]`} onClick={() => setActiveTab('feed')}>{t.feed}</button>
            <button type="button" className={btn} onClick={() => setActiveTab('learn')}>{t.library}</button>
            <button type="button" className={btn} onClick={() => setPhase('open')}>{t.old.includes('Ancien') ? 'Recommencer' : 'من الأول'}</button>
          </div>
        )}
      </div>
      {board && <MuscleLessonAnimation onClose={() => setBoard(false)} />}
    </div>
  );
};
