/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * PPCM lesson (VISUAL PROTOTYPE, one lesson type). The pair, the two multiple lists and the
 * stated PPCM come from the official book text (ppcmSpec.ts) and are re-checked by arithmetic.
 * Noor draws the multiples of each number on its own line; the first place both lines meet is
 * the PPCM. Questions, options and hints are computed. Scripted shell, no model, no voice.
 */
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PpcmSpec, ppcmHint } from '../../services/lessons/ppcmSpec';

const INK = '#12403F';
type Face = 'normal' | 'curious' | 'proud' | 'encouraging';

const Lines: React.FC<{ a: number; b: number; L: number; upTo: number; mark: boolean }> = ({ a, b, L, upTo, mark }) => {
  const X0 = 24, X1 = 316; const xOf = (v: number) => X0 + (v / (L + Math.max(a, b) / 2)) * (X1 - X0);
  const row = (n: number, y: number, color: string) => Array.from({ length: Math.floor(upTo / n) }, (_, i) => (i + 1) * n).map((m) => {
    const common = m % a === 0 && m % b === 0;
    return (<g key={`${n}-${m}`}><circle cx={xOf(m)} cy={y} r={common && mark ? 8 : 6} fill={common && mark ? '#FFD25E' : color} stroke={INK} strokeWidth={2} /><text x={xOf(m)} y={y + 20} textAnchor="middle" fontSize={11} fontWeight={800} fill="#FFF8E1" stroke="#12403F" strokeWidth={3} paintOrder="stroke">{m}</text></g>);
  });
  return (
    <div dir="ltr"><svg viewBox="0 0 340 118" className="w-full" aria-label="multiples">
      <text x={4} y={22} fontSize={12} fontWeight={900} fill="#EADFC9">{a}</text><line x1={X0} x2={X1} y1={26} y2={26} stroke="#EADFC9" strokeWidth={2} />
      <text x={4} y={82} fontSize={12} fontWeight={900} fill="#EADFC9">{b}</text><line x1={X0} x2={X1} y1={86} y2={86} stroke="#EADFC9" strokeWidth={2} />
      {mark && upTo >= L && <line x1={xOf(L)} x2={xOf(L)} y1={10} y2={104} stroke="#FFD25E" strokeWidth={3} strokeDasharray="5 4" />}
      {row(a, 26, '#8FD3C8').map((e) => e)}{row(b, 86, '#F6B6A0').map((e) => e)}
    </svg></div>
  );
};

export const NoorPpcmLesson: React.FC<{ spec: PpcmSpec; onDone?: () => void }> = ({ spec, onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const [stage, setStage] = useState<'demo' | 'ask'>('demo');
  const [upTo, setUpTo] = useState(0);
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setStage('demo'); setUpTo(0); setK(0); setPicked(null); }, [spec.id]);
  useEffect(() => {
    if (stage !== 'demo') return;
    const step = Math.min(spec.a, spec.b);
    if (upTo < spec.lcm) { const id = window.setTimeout(() => setUpTo((u) => Math.min(u + step, spec.lcm)), 800); return () => window.clearTimeout(id); }
    const id = window.setTimeout(() => setStage('ask'), 3500); return () => window.clearTimeout(id);
  }, [stage, upTo, spec]);

  const done = k >= spec.questions.length;
  const q = spec.questions[Math.min(k, spec.questions.length - 1)];
  const right = picked !== null && picked === q.lcm;
  const face: Face = done ? 'proud' : stage === 'demo' ? 'normal' : picked === null ? 'curious' : right ? 'proud' : 'encouraging';
  const A = stage === 'demo' ? spec.a : q.a; const B = stage === 'demo' ? spec.b : q.b; const L = stage === 'demo' ? spec.lcm : q.lcm;
  const shown = stage === 'demo' ? upTo : right ? L : L - 1;
  const h = picked !== null && !right ? ppcmHint(q, picked) : null;

  let caption = '';
  if (done) caption = ar ? 'برافو! خلصتي التلاتة.' : 'Bravo ! Tu as fini les trois.';
  else if (stage === 'demo') caption = upTo >= spec.lcm
    ? (ar ? `أول مكان الخطين يتقابلوا فيه هو ${spec.lcm}. ده الـ PPCM لـ ${spec.a} و${spec.b}.` : `Le premier endroit où les deux lignes se rejoignent est ${spec.lcm}. C’est le P.P.C.M. de ${spec.a} et ${spec.b}.`)
    : (ar ? `باكتب مضاعفات ${spec.a} ومضاعفات ${spec.b}…` : `J’écris les multiples de ${spec.a} et ceux de ${spec.b}…`);
  else if (picked === null) caption = ar ? `إيه الـ PPCM لـ ${q.a} و${q.b}؟ أول رقم موجود على الخطين.` : `Quel est le P.P.C.M. de ${q.a} et ${q.b} ? Le premier nombre sur les deux lignes.`;
  else if (right) caption = ar ? `صح! ${q.lcm} = ${q.lcm / q.a} × ${q.a} = ${q.lcm / q.b} × ${q.b}.` : `Oui ! ${q.lcm} = ${q.lcm / q.a} × ${q.a} = ${q.lcm / q.b} × ${q.b}.`;
  else if (h && h.kind !== 'notSmallest') caption = ar ? `${picked} مش من مضاعفات ${h.by}: ${picked} = ${h.quotient} × ${h.by} + ${h.rem}.` : `${picked} n’est pas un multiple de ${h.by} : ${picked} = ${h.quotient} × ${h.by} + ${h.rem}.`;
  else caption = ar ? `${picked} مضاعف للاتنين، بس فيه أصغر منه.` : `${picked} est multiple des deux, mais il y en a un plus petit.`;

  const pick = (o: number) => { if (right) return; setPicked(o); };
  const next = () => { setK((x) => x + 1); setPicked(null); };
  return (
    <div className="flex-1 min-h-0 relative overflow-hidden" dir={ar ? 'rtl' : 'ltr'} style={{ background: '#FBF4E6', color: INK }}>
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 transition-opacity duration-300" style={{ height: 240, opacity: f === face ? 1 : 0 }} />
        ))}
      </div>
      <span className="absolute top-[206px] start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{ar ? 'نموذج بصري · نص الكتاب + حساب' : 'Maquette · texte du livre + calcul'}</span>
      <div className="absolute inset-x-3 rounded-[1.25rem] border-[3px] overflow-hidden" style={{ top: 226, height: 296, background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)', borderColor: '#EADFC9' }}>
        <p className="px-3 pt-2.5 text-[10.5px] leading-snug text-amber-100/90" dir="ltr" lang="fr">
          <span className="font-black text-amber-300">{ar ? 'من الكتاب: ' : 'Du livre : '}</span>{stage === 'demo' && upTo < spec.lcm ? spec.sentenceExample : spec.sentenceDefine}
        </p>
        {!done ? (<>
          <p className="text-center text-amber-200 font-black text-[18px] mt-1" dir="ltr">{A} · {B}</p>
          <Lines a={A} b={B} L={L} upTo={shown} mark={stage === 'demo' ? upTo >= spec.lcm : right} />
          {stage === 'demo' && upTo >= spec.lcm && <p className="text-center text-[12px] font-extrabold text-amber-100" dir="ltr">PPCM({spec.a}, {spec.b}) = {spec.lcm}</p>}
        </>) : <p dir="ltr" className="text-center text-amber-200 font-black text-[14px] mt-10 px-2 leading-relaxed">{spec.questions.map((x) => `PPCM(${x.a}, ${x.b}) = ${x.lcm}`).join('  ·  ')}</p>}
      </div>
      <div className="absolute inset-x-0 bottom-0 pb-[88px] px-4 max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <div className="flex items-end gap-3 w-full">
          <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#EADFC9' }} />
          <p className="flex-1 text-start text-[15px] font-extrabold leading-snug min-h-[3.2rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{caption}</p>
        </div>
        {done ? (
          <button type="button" onClick={() => onDone?.()} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'تابعي' : 'Continuer'}</button>
        ) : stage === 'ask' && right ? (
          <button type="button" onClick={next} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'التالي' : 'Suivant'}</button>
        ) : stage === 'ask' ? (
          <div className="flex gap-3 w-full" dir="ltr">
            {q.options.map((o) => (
              <button key={o} type="button" onClick={() => pick(o)} aria-label={String(o)} className="flex-1 min-h-[46px] rounded-[1.25rem] font-black text-[17px] border-2" style={{ background: picked === o ? '#FFE0D6' : '#fff', borderColor: INK }}>{o}</button>
            ))}
          </div>
        ) : <p className="text-[11px] font-bold opacity-70" role="status">{ar ? 'نور بتشرح…' : 'Noor explique…'}</p>}
      </div>
    </div>
  );
};
