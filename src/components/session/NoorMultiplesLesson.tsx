/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Multiples lesson (VISUAL PROTOTYPE, one lesson type). N, the listed multiples and the two
 * book sentences come from the official book text (multiplesSpec.ts); every number on screen
 * and every verdict is computed. Noor hops along a number line, shows "groups of N, rest 0",
 * then asks "is X a multiple of N ?" and answers from the arithmetic. Scripted shell, no model,
 * no voice, no recognition of the child's work beyond the tapped answer.
 */
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MultiplesSpec } from '../../services/lessons/multiplesSpec';

const INK = '#12403F';
type Face = 'normal' | 'curious' | 'proud' | 'encouraging';

export const NoorMultiplesLesson: React.FC<{ spec: MultiplesSpec; onDone?: () => void }> = ({ spec, onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const { n, listed, questions } = spec;
  const [stage, setStage] = useState<'hops' | 'groups' | 'ask'>('hops');
  const [hop, setHop] = useState(0); // multiples revealed on the line
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<null | boolean>(null);
  const [wrong, setWrong] = useState(false);
  useEffect(() => { setStage('hops'); setHop(0); setK(0); setPicked(null); setWrong(false); }, [spec.id]);
  useEffect(() => {
    if (stage === 'hops') {
      if (hop < listed.length) { const id = window.setTimeout(() => setHop((h) => h + 1), 900); return () => window.clearTimeout(id); }
      const id = window.setTimeout(() => setStage('groups'), 1600); return () => window.clearTimeout(id);
    }
    if (stage === 'groups') { const id = window.setTimeout(() => setStage('ask'), 4200); return () => window.clearTimeout(id); }
  }, [stage, hop, listed.length]);

  const done = k >= questions.length;
  const q = questions[Math.min(k, questions.length - 1)];
  const right = picked !== null && picked === q.isMultiple;
  const face: Face = done ? 'proud' : stage !== 'ask' ? 'normal' : picked === null ? 'curious' : right ? 'proud' : 'encouraging';
  const demo = listed[2]; // 3rd multiple from the book list, e.g. 12

  let caption = '';
  if (done) caption = ar ? 'برافو! خلصتي التلاتة.' : 'Bravo ! Tu as fini les trois.';
  else if (stage === 'hops') caption = ar ? `باقفز ${n} ${n} على الخط: ${listed.slice(0, Math.max(hop, 1)).join('، ')}…` : `Je saute de ${n} en ${n} : ${listed.slice(0, Math.max(hop, 1)).join(', ')}…`;
  else if (stage === 'groups') caption = ar ? `${demo} = ${demo / n} مجموعات من ${n}، ومفيش باقي. يبقى ${demo} من مضاعفات ${n}.` : `${demo} = ${demo / n} groupes de ${n}, reste 0. Donc ${demo} est un multiple de ${n}.`;
  else if (picked === null) caption = ar ? `هل ${q.value} من مضاعفات ${n}؟ وزّعي النقط مجموعات من ${n}.` : `${q.value} est-il un multiple de ${n} ? Regarde les groupes de ${n}.`;
  else if (right) caption = ar ? (q.isMultiple ? `صح! ${q.value} = ${q.quotient} × ${n}، الباقي صفر.` : `صح! ${q.value} = ${q.quotient} × ${n} + ${q.remainder}، الباقي ${q.remainder} مش صفر.`) : (q.isMultiple ? `Oui ! ${q.value} = ${q.quotient} × ${n}, reste 0.` : `Oui ! ${q.value} = ${q.quotient} × ${n} + ${q.remainder} : le reste est ${q.remainder}, pas 0.`);
  else caption = ar ? `مش دي. اعدّي الباقي بعد مجموعات الـ${n}: ${q.remainder}.` : `Pas celui-là. Compte ce qui reste après les groupes de ${n} : ${q.remainder}.`;

  const answer = (v: boolean) => { if (picked !== null && right) return; setPicked(v); setWrong(v !== q.isMultiple); };
  const next = () => { setK((x) => x + 1); setPicked(null); setWrong(false); };

  // number line geometry
  const X0 = 20, X1 = 320, top = listed[listed.length - 1] + n; const xOf = (v: number) => X0 + (v / top) * (X1 - X0);
  const showDots = stage === 'groups' || (stage === 'ask' && !done);
  const v = stage === 'groups' ? demo : q.value;
  // One boxed row per group of n dots: every full group looks the same; only a real remainder is coral and dashed.
  const R = n > 8 ? 5 : 7; const gap = R * 2 + 3; const gw = n * gap + 8; const W = 320;
  const perRow = Math.max(1, Math.floor(W / (gw + 6)));
  const groups = Math.floor(v / n); const rem = v % n; const nGroups = groups + (rem ? 1 : 0);
  const rows = Math.ceil(nGroups / perRow); const gh = gap + 8;
  const hopShown = stage === 'hops' ? hop : listed.length;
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
          <span className="font-black text-amber-300">{ar ? 'من الكتاب: ' : 'Du livre : '}</span>
          {stage === 'hops' || done ? spec.sentenceDefine : spec.sentenceGroups}
        </p>
        {!done && (
          <div dir="ltr"><svg viewBox="0 0 340 64" className="w-full mt-1" aria-label="droite graduée">
            <line x1={X0} x2={X1} y1={40} y2={40} stroke="#EADFC9" strokeWidth={3} />
            {listed.slice(0, hopShown).map((m, i) => (
              <g key={m}>
                <path d={`M ${xOf(i === 0 ? 0 : listed[i - 1])} 38 Q ${(xOf(i === 0 ? 0 : listed[i - 1]) + xOf(m)) / 2} 6 ${xOf(m)} 38`} fill="none" stroke="#FFD25E" strokeWidth={2.5} />
                <circle cx={xOf(m)} cy={40} r={6} fill="#FFD25E" stroke={INK} strokeWidth={2} />
                <text x={xOf(m)} y={58} textAnchor="middle" fontSize={11} fontWeight={800} fill="#FFF8E1">{m}</text>
              </g>
            ))}
            <circle cx={xOf(0)} cy={40} r={4} fill="#EADFC9" /><text x={xOf(0)} y={58} textAnchor="middle" fontSize={11} fill="#EADFC9">0</text>
          </svg></div>
        )}
        {showDots && (
          <div className="flex flex-col items-center" dir="ltr">
            <p className="text-amber-200 font-black text-[20px]">{v}</p>
            <svg viewBox={`0 0 ${W} ${rows * (gh + 6)}`} className="mt-1" style={{ width: '100%', maxHeight: 150 }} aria-label={`${v} points en groupes de ${n}`}>
              {Array.from({ length: nGroups }, (_, g) => {
                const isRem = g >= groups; const cnt = isRem ? rem : n; const x0 = (g % perRow) * (gw + 6) + 2; const y0 = Math.floor(g / perRow) * (gh + 6) + 2;
                return (
                  <g key={g}>
                    <rect x={x0} y={y0} width={cnt * gap + 8} height={gh} rx={8} fill={isRem ? 'rgba(255,138,101,.15)' : 'rgba(255,210,94,.12)'} stroke={isRem ? '#FF8A65' : '#FFD25E'} strokeWidth={1.5} strokeDasharray={isRem ? '4 3' : undefined} />
                    {Array.from({ length: cnt }, (_, i) => <circle key={i} cx={x0 + 4 + i * gap + R + 1} cy={y0 + gh / 2} r={R} fill={isRem ? '#FF8A65' : '#FFD25E'} stroke={INK} strokeWidth={1.2} />)}
                  </g>
                );
              })}
            </svg>
            <p className="text-[11px] font-bold text-amber-100 mt-1">{stage === 'groups' || picked !== null ? `${v} = ${Math.floor(v / n)} × ${n}${v % n ? ` + ${v % n}` : ''}` : ar ? `مجموعات من ${n}` : `groupes de ${n}`}</p>
          </div>
        )}
        {done && <p dir="ltr" className="text-center text-amber-200 font-black text-[22px] mt-8">{listed.join(' · ')}…</p>}
      </div>
      <div className="absolute inset-x-0 bottom-0 pb-[88px] px-4 max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <div className="flex items-end gap-3 w-full">
          <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#EADFC9' }} />
          <p className="flex-1 text-start text-[15px] font-extrabold leading-snug min-h-[3.2rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{caption}</p>
        </div>
        {done ? (
          <button type="button" onClick={() => onDone?.()} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'تابعي' : 'Continuer'}</button>
        ) : stage === 'ask' && picked !== null && right ? (
          <button type="button" onClick={next} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'التالي' : 'Suivant'}</button>
        ) : stage === 'ask' ? (
          <div className="flex gap-3 w-full">
            {[true, false].map((b) => (
              <button key={String(b)} type="button" onClick={() => answer(b)} className="flex-1 min-h-[46px] rounded-[1.25rem] font-black text-[15px] border-2" style={{ background: picked === b && wrong ? '#FFE0D6' : '#fff', borderColor: INK }}>{b ? (ar ? 'أيوه' : 'Oui') : (ar ? 'لأ' : 'Non')}</button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] font-bold opacity-70" role="status">{ar ? 'نور بتشرح…' : 'Noor explique…'}</p>
        )}
      </div>
    </div>
  );
};
