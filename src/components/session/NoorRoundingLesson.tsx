/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Rounding on a number line (VISUAL PROTOTYPE). Questions and the feedback are computed
 * from the numbers (see roundingSpec.ts), so the answer and the distances shown are
 * always arithmetically right. Scripted shell, no model, no voice, no recognition.
 */
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { buildRoundingQuestions, fmt, fmt1 } from '../../services/lessons/roundingSpec';

const INK = '#12403F';
export const NoorRoundingLesson: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar'; const fr = language === 'fr';
  const qs = useMemo(() => buildRoundingQuestions(7, 3), []);
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<null | 'lo' | 'hi'>(null);
  const q = qs[k];
  const done = k >= qs.length;
  const right = picked !== null && picked === q?.answer;
  const face = done ? 'proud' : picked === null ? 'curious' : right ? 'proud' : 'encouraging';
  const dLo = q ? q.hundredths - Math.round(q.lo * 100) : 0; const dHi = q ? Math.round(q.hi * 100) - q.hundredths : 0;
  const n = (x: number) => fmt(x, fr || false).replace('.', ar ? '.' : '.');
  const n1 = (x: number) => fmt1(x, fr);
  const X0 = 36, X1 = 304; const px = q ? X0 + ((q.value - q.lo) / (q.hi - q.lo)) * (X1 - X0) : X0;
  const caption = done
    ? (ar ? 'برافو! خلصتي التلاتة.' : 'Bravo ! Tu as fini les trois.')
    : picked === null
      ? (ar ? `قرّبي ${fmt(q.value, false)} لأقرب عُشر. أنهي طرف أقرب؟` : `Arrondis ${n(q.value)} au dixième. Quel bout est le plus proche ?`)
      : (ar ? `${fmt(q.value, false)} بعيد ${dLo} عن ${fmt1(q.lo, false)} و${dHi} عن ${fmt1(q.hi, false)} (أجزاء من مية). الأقرب: ${fmt1(q[q.answer], false)}.` : `${n(q.value)} est à ${dLo} centième${dLo > 1 ? 's' : ''} de ${n1(q.lo)} et à ${dHi} de ${n1(q.hi)}. Le plus proche : ${n1(q[q.answer])}.`);
  const verdict = picked === null || done ? '' : right ? (ar ? 'صح!' : 'Oui !') : (ar ? 'مش دي. بُصي على المسافتين.' : 'Pas celui-là. Regarde les deux distances.');
  return (
    <div className="flex-1 min-h-0 relative overflow-hidden" dir={ar ? 'rtl' : 'ltr'} style={{ background: '#FBF4E6', color: INK }}>
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none" style={{ height: 250, opacity: f === face ? 1 : 0, transition: 'opacity .35s ease', transform: 'translateX(-50%)' }} />
        ))}
      </div>
      <span className="absolute top-[206px] start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{ar ? 'نموذج بصري · حساب مباشر' : 'Maquette · calcul vérifié'}</span>
      <div className="absolute inset-x-3 rounded-[1.25rem] border-[3px] overflow-hidden" style={{ top: 226, height: 296, background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)', borderColor: '#EADFC9' }} dir="ltr">
        {!done && (
          <>
            <p className="text-center text-amber-200 font-black text-[28px] mt-5">{n(q.value)}</p>
            <svg viewBox="0 0 340 110" className="w-full mt-3" aria-label="droite graduée">
              <line x1={X0} y1={60} x2={X1} y2={60} stroke="#EADFC9" strokeWidth={3} />
              {Array.from({ length: 11 }).map((_, i) => { const x = X0 + (i / 10) * (X1 - X0); return <line key={i} x1={x} x2={x} y1={i === 0 || i === 10 ? 44 : 52} y2={68} stroke="#EADFC9" strokeWidth={i === 0 || i === 10 ? 3 : 1.5} />; })}
              {picked !== null && (<>
                <line x1={X0} x2={px} y1={84} y2={84} stroke={q.answer === 'lo' ? '#FFD25E' : '#9bb'} strokeWidth={4} />
                <line x1={px} x2={X1} y1={92} y2={92} stroke={q.answer === 'hi' ? '#FFD25E' : '#9bb'} strokeWidth={4} />
              </>)}
              <circle cx={px} cy={60} r={9} fill="#FFD25E" stroke="#12403F" strokeWidth={3} />
            </svg>
            <div className="flex justify-between px-3 mt-1">
              {(['lo', 'hi'] as const).map((e) => (
                <button key={e} type="button" disabled={picked !== null && right} onClick={() => setPicked(e)} aria-label={`${n1(q[e])}`} className="min-w-[96px] min-h-[52px] rounded-2xl font-black text-[20px] shadow-md" style={{ background: picked === e ? (e === q.answer ? '#FFD25E' : 'rgba(255,255,255,.25)') : '#fff', color: INK }}>{n1(q[e])}</button>
              ))}
            </div>
            <p className="text-center text-white/80 text-[12px] font-bold mt-3">{ar ? 'المسي الطرف الأقرب' : 'Touche le bout le plus proche'}</p>
          </>
        )}
        {done && <p className="text-center text-amber-200 font-black text-[22px] mt-24">{ar ? 'تقريب صح ×٣' : 'Arrondis réussis × 3'}</p>}
      </div>
      <div className="absolute inset-x-0 bottom-0 pb-[88px] px-4 max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <div className="flex items-end gap-3 w-full">
          <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#FFD25E', background: INK }} />
          <p className="flex-1 text-start text-[15px] font-extrabold leading-snug min-h-[3.2rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{verdict ? `${verdict} ` : ''}{caption}</p>
        </div>
        {(done || right) && (
          <button type="button" onClick={() => { if (done) onDone?.(); else { setK(k + 1); setPicked(null); } }} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E', color: INK }}>{done ? (ar ? 'تابعي' : 'Continuer') : (ar ? 'اللي بعده' : 'Suivant')}</button>
        )}
      </div>
    </div>
  );
};
