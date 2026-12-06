/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * CONCEPT B (static mock, nothing works): game-style quest map with Noor as the guide.
 */
import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Star, Lock, Dumbbell } from 'lucide-react';

export const ConceptB: React.FC = () => {
  const { language } = useApp();
  const ar = language === 'ar';
  const nodes = [
    { x: 24, y: 78, t: ar ? 'العضلات' : 'Muscles', on: true, s: 3 },
    { x: 66, y: 62, t: ar ? 'الكوع' : 'Le coude', on: true, s: 2 },
    { x: 30, y: 46, t: ar ? 'العظام' : 'Les os', on: false, s: 0 },
    { x: 68, y: 30, t: ar ? 'القلب' : 'Le cœur', on: false, s: 0 },
  ];
  return (
    <div className="flex-1 min-h-0 relative overflow-hidden text-white" dir={ar ? 'rtl' : 'ltr'} style={{ background: 'linear-gradient(180deg,#ffb36b 0%,#ff8fa3 28%,#8a6bd6 62%,#2a2f6b 100%)' }}>
      <div className="absolute top-12 inset-x-0 flex items-center justify-between px-4 pt-3">
        <span className="px-3 py-1 rounded-full bg-white/25 text-[12px] font-black flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-300 text-yellow-300" /> 5</span>
        <span className="px-2 py-1 rounded-full bg-black/30 text-[10px] font-bold">CONCEPT B · {ar ? 'مجرد تصور، مش شغّال' : 'maquette, rien ne fonctionne'}</span>
      </div>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M24 78 C 40 74, 52 70, 66 62 S 40 52, 30 46 S 60 38, 68 30" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth=".9" strokeDasharray="2 2" strokeLinecap="round" />
      </svg>
      {nodes.map((n, i) => (
        <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${n.on ? 'bg-amber-300 border-white shadow-[0_0_28px_rgba(255,230,120,.8)]' : 'bg-white/20 border-white/40'}`}>
            {n.on ? <Dumbbell className="w-7 h-7 text-slate-900" /> : <Lock className="w-6 h-6 text-white/80" />}
          </div>
          <p className="mt-1 text-[12px] font-black drop-shadow">{n.t}</p>
          <p className="text-[11px]">{'★'.repeat(n.s)}{'☆'.repeat(3 - n.s)}</p>
        </div>
      ))}
      <div className="absolute bottom-24 inset-x-0 px-3 flex items-end gap-2">
        <img src="/noor/canonical/face-proud.png" alt="" className="w-[38%] max-w-[150px] rounded-3xl border-4 border-white shadow-xl object-cover object-top h-44" draggable={false} />
        <div className="relative mb-6 flex-1 rounded-3xl rounded-es-none bg-white text-slate-900 px-4 py-3 text-[15px] font-extrabold leading-snug shadow-xl">
          {ar ? 'يلا نكمّل مغامرة الكوع! اضغطي على العضلات وأنا هشرحلك.' : 'On continue l’aventure du coude ! Touche les muscles, je t’explique.'}
        </div>
      </div>
    </div>
  );
};
