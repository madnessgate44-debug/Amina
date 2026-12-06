/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * CONCEPT C (static mock, nothing works): the animation IS the stage. Noor coaches from the corner.
 */
import React from 'react';
import { useApp } from '../../../context/AppContext';
import { ElbowDiagram } from '../../animations/ElbowDiagram';
import { MUSCLE_STEPS } from '../../animations/MuscleLessonAnimation';

export const ConceptC: React.FC = () => {
  const { language } = useApp();
  const ar = language === 'ar';
  return (
    <div className="flex-1 min-h-0 relative overflow-hidden text-white" dir={ar ? 'rtl' : 'ltr'} style={{ background: 'radial-gradient(120% 80% at 50% 30%, #1d4f6e 0%, #102a4a 55%, #0a1430 100%)' }}>
      <span className="absolute top-14 end-3 z-10 px-2 py-1 rounded-full bg-black/40 text-[10px] font-bold">CONCEPT C · {ar ? 'مجرد تصور، مش شغّال' : 'maquette, rien ne fonctionne'}</span>
      <div className="absolute inset-x-0 top-24 flex flex-col items-center">
        <div className="w-full px-2"><ElbowDiagram pose={MUSCLE_STEPS[2].pose} ar={ar} /></div>
        <div className="mt-2 w-[78%] h-9 rounded-full bg-white/10 relative">
          <div className="absolute inset-y-0 start-0 w-[58%] rounded-full bg-gradient-to-r from-amber-300 to-rose-400" />
          <div className="absolute top-1/2 -translate-y-1/2 start-[52%] w-12 h-12 rounded-full bg-white shadow-[0_0_24px_rgba(255,255,255,.8)] flex items-center justify-center text-[11px] font-black text-slate-900">{ar ? 'اسحبي' : 'Tire'}</div>
        </div>
        <p className="mt-2 text-[12px] opacity-80">{ar ? 'حرّكي الدراع وشوفي العضلة بتتغيّر' : 'Bouge le bras, vois le muscle changer'}</p>
      </div>
      <div className="absolute bottom-24 inset-x-0 px-3 flex items-end gap-2">
        <img src="/noor/canonical/face-encouraging.png" alt="" className="w-[30%] max-w-[120px] rounded-3xl border-4 border-white/90 shadow-xl object-cover object-top h-36" draggable={false} />
        <div className="relative mb-3 flex-1 rounded-3xl rounded-es-none bg-white/95 text-slate-900 px-4 py-3 text-[15px] font-extrabold leading-snug shadow-xl">
          {ar ? 'شوفتي؟ لما بتثني الكوع الأحمر بيتقلص. جربي بنفسك!' : 'Tu vois ? Quand tu plies le coude, le rouge se contracte. À toi d’essayer !'}
        </div>
      </div>
    </div>
  );
};
