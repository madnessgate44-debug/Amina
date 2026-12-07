/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Passage lesson (VISUAL PROTOTYPE). The board is built from the real source text of a
 * curriculum concept by a deterministic splitter (no model, no network). Noor points at
 * each sentence in turn, then asks the child to touch the sentence that answers the title.
 * Text only: no diagram is invented. No voice is claimed in this scene.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PassageSpec } from '../../services/lessons/passageSpec';

type Face = 'normal' | 'curious' | 'proud' | 'encouraging';
const INK = '#12403F';
const MS_PER_CHAR = 20;

export const NoorPassageLesson: React.FC<{ spec: PassageSpec; rtl?: boolean; onDone?: () => void }> = ({ spec, rtl, onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const [i, setI] = useState(0); // sentence being read; === length means asking
  const [playing, setPlaying] = useState(true);
  const [wrong, setWrong] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const asking = i >= spec.sentences.length;
  useEffect(() => { setI(0); setWrong([]); setWon(false); setPlaying(true); }, [spec.id]);
  useEffect(() => {
    if (!playing || asking) return;
    const id = window.setTimeout(() => setI((x) => x + 1), 900 + spec.sentences[i].length * MS_PER_CHAR);
    return () => window.clearTimeout(id);
  }, [i, playing, asking, spec]);

  const face: Face = won ? 'proud' : wrong.length ? 'encouraging' : asking ? 'curious' : i === 0 ? 'normal' : 'normal';
  const tapSentence = (k: number) => {
    if (!asking || won) return;
    if (k === spec.target) setWon(true); else setWrong((w) => (w.includes(k) ? w : [...w, k]));
  };
  const caption = won
    ? (ar ? `برافو! «${spec.term}» في الجملة دي.` : `Bravo ! « ${spec.term} » est dans cette phrase.`)
    : wrong.length
      ? (ar ? `لسه. الجملة بتبدأ بـ «${spec.hint}…»` : `Pas encore. La phrase commence par « ${spec.hint}… »`)
      : asking
        ? (ar ? `فين كلمة «${spec.term}»؟ المسي الجملة اللي فيها.` : `Où est le mot « ${spec.term} » ? Touche la phrase.`)
        : (ar ? 'اقري معايا الجملة اللي منوّرة.' : 'Lis avec moi la phrase qui brille.');
  const step = useMemo(() => spec.sentences.length, [spec]);

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden" dir={ar ? 'rtl' : 'ltr'} style={{ background: '#FBF4E6', color: INK }}>
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden" style={{ transformOrigin: '50% 100%', animation: asking && !won ? 'noorLean 2.2s ease-in-out infinite' : 'noorBreath 5s ease-in-out infinite' }}>
        <style>{`@keyframes noorBreath{0%,100%{transform:scale(1.0) translateY(0)}50%{transform:scale(1.02) translateY(-3px)}}@keyframes noorLean{0%,100%{transform:scale(1.04) translateY(2px)}50%{transform:scale(1.06) translateY(0)}}`}</style>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none" style={{ height: 250, opacity: f === face ? 1 : 0, transition: 'opacity .35s ease', transform: 'translateX(-50%)', transformOrigin: '50% 100%' }} />
        ))}
      </div>
      <span className="absolute top-[206px] start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{ar ? 'نموذج بصري · نص من الكتاب · مش ذكاء اصطناعي' : 'Maquette · texte du livre · pas d’IA'}</span>
      <div className="absolute top-[206px] end-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-[#12403F]">
        {Array.from({ length: step + 1 }).map((_, k) => <span key={k} className={`w-2 h-2 rounded-full ${k <= i ? 'bg-amber-300' : 'bg-white/35'}`} />)}
      </div>

      {/* The card and the question are one column, centred in the space under the portrait: the
          panel fits its text and the question sits with it, instead of the card hugging the top
          and the question pinned to the bottom with a dead cream gap between them. */}
      <div className="absolute inset-x-0 top-[236px] bottom-0 flex flex-col justify-center gap-4 px-3">
      <div className="rounded-[1.25rem] border-[3px] overflow-y-auto p-2.5 space-y-1.5" style={{ maxHeight: 296, background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)', borderColor: '#EADFC9', boxShadow: '0 10px 24px rgba(18,64,63,.28)' }} dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'ar' : 'fr'}>
        <p dir={rtl === undefined ? undefined : rtl ? 'rtl' : 'ltr'} className="text-[11px] font-black tracking-wide text-amber-200 uppercase">{spec.title}</p>
        {spec.sentences.map((s, k) => {
          const boardDir = rtl === undefined ? undefined : rtl ? 'rtl' : 'ltr';
          const lit = !asking && k === i;
          const done = won && k === spec.target;
          const bad = wrong.includes(k);
          return (
            <button key={k} dir={boardDir} type="button" disabled={!asking || won} onClick={() => tapSentence(k)} aria-label={`Phrase ${k + 1}`}
              className="block w-full text-start rounded-xl px-3 py-1.5 text-[12.5px] leading-[1.3] font-semibold transition-all"
              style={{ background: done ? '#FFD25E' : lit ? 'rgba(255,210,94,.95)' : bad ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.14)', color: done || lit ? INK : bad ? 'rgba(255,255,255,.45)' : '#fff', opacity: !asking && k > i ? 0.35 : 1, transform: lit ? 'scale(1.015)' : 'none' }}>
              {s}
            </button>
          );
        })}
      </div>
      <div className="px-1 w-full max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <div className="flex items-end gap-3 w-full">
          <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#FFD25E', background: INK }} />
          <p className="flex-1 text-start text-[16px] font-extrabold leading-snug min-h-[3.2rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{caption}</p>
          {!asking && (
            <button type="button" aria-label={playing ? 'pause' : 'lecture'} onClick={() => setPlaying((p) => !p)} className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center border" style={{ background: '#fff', borderColor: '#EADFC9' }}>{playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
          )}
        </div>
        {won ? (
          <button type="button" onClick={() => onDone?.()} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E', color: INK }}>{ar ? 'تابعي' : 'Continuer'}</button>
        ) : (
          <p className="text-[11px] font-bold opacity-70" role="status">{asking ? (ar ? 'نور مستنية إجابتك…' : 'Noor attend ta réponse…') : (ar ? 'نور بتشرح' : 'Noor lit avec toi')}</p>
        )}
      </div>
      </div>
    </div>
  );
};
