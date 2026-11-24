/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Small summonable Noor for the full-screen feed. Closed it is a 56px avatar
 * at the screen edge; open it offers three actions. It never covers the reel
 * unless the learner asks.
 */

import React, { useState } from 'react';
import { BookOpen, MessageCircle, SkipForward, X } from 'lucide-react';

export const NoorSummon: React.FC<{
  isAr: boolean;
  isFr: boolean;
  canExplain: boolean;
  onExplain: () => void;
  onNext: () => void;
  onTalk: () => void;
}> = ({ isAr, isFr, canExplain, onExplain, onNext, onTalk }) => {
  const [open, setOpen] = useState(false);
  const t = {
    call: isAr ? 'نادي مضموزيل نور' : isFr ? 'Appeler Noor' : 'Call Noor',
    explain: isAr ? 'اشرحي لي الفكرة دي' : isFr ? 'Explique-moi cette idée' : 'Explain this idea',
    next: isAr ? 'حاجة تانية' : isFr ? 'Autre chose' : 'Something else',
    talk: isAr ? 'عايزة أكلمها' : isFr ? 'Parler avec Noor' : 'Talk to Noor',
  };
  const run = (fn: () => void) => () => { setOpen(false); fn(); };
  return (
    <div className="fixed bottom-24 end-2 z-30 flex flex-col items-end gap-2">
      {open && (
        <div className="rounded-2xl bg-slate-900/95 text-white border border-white/15 p-2 flex flex-col gap-1.5 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          {canExplain && (
            <button type="button" onClick={run(onExplain)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 text-sm font-black cursor-pointer min-h-[44px]">
              <BookOpen className="w-4 h-4 text-amber-300" /> {t.explain}
            </button>
          )}
          <button type="button" onClick={run(onNext)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 text-sm font-black cursor-pointer min-h-[44px]">
            <SkipForward className="w-4 h-4 text-amber-300" /> {t.next}
          </button>
          <button type="button" onClick={run(onTalk)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 text-sm font-black cursor-pointer min-h-[44px]">
            <MessageCircle className="w-4 h-4 text-amber-300" /> {t.talk}
          </button>
        </div>
      )}
      <button
        type="button"
        aria-label={open ? 'close' : t.call}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full bg-gradient-to-b from-[#e8eef7] to-[#b9cfea] border-2 border-white/80 shadow-lg overflow-hidden flex items-center justify-center cursor-pointer"
      >
        {open ? <X className="w-5 h-5 text-slate-800" /> : <img src="/noor/normal.webp" alt="" draggable={false} className="h-full w-full object-cover object-[50%_18%] scale-125 pointer-events-none" />}
      </button>
    </div>
  );
};
