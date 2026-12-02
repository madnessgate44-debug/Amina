import React from 'react';
import { Mission } from '../../types';

type Lang = 'ar' | 'fr' | 'en';
const L = {
  ar: { title: 'طريقك النهارده', of: (a: number, b: number) => `${a} من ${b}`, min: 'دقيقة', empty: 'لسه مفيش مهام اتجهزت النهارده.' },
  fr: { title: "Ton parcours d'aujourd'hui", of: (a: number, b: number) => `${a} sur ${b}`, min: 'min', empty: "Aucune mission prête pour aujourd'hui." },
  en: { title: "Today's path", of: (a: number, b: number) => `${a} of ${b}`, min: 'min', empty: 'No missions are ready for today yet.' },
};

/**
 * Vertical trail built only from today's real missions and their real status.
 * Nothing here is invented: no missions means an honest empty line.
 */
export const TodayTrail: React.FC<{ missions: Mission[]; lang: Lang; onStart: (m: Mission) => void }> = ({ missions, lang, onStart }) => {
  const t = L[lang];
  if (missions.length === 0) return null;
  const done = missions.filter((m) => m.status === 'completed').length;
  const currentId = missions.find((m) => m.status === 'pending' || m.status === 'started')?.id;
  return (
    <section data-testid="today-trail" className="rounded-3xl bg-[#162844]/85 border border-white/10 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-white">{t.title}</h2>
        <span className="text-xs font-bold text-slate-400">{t.of(done, missions.length)}</span>
      </div>
      <ol className="relative space-y-2 ps-7">
        <span aria-hidden className="absolute start-[9px] top-3 bottom-3 w-[3px] rounded bg-white/15" />
        {missions.slice(0, 5).map((m) => {
          const isDone = m.status === 'completed';
          const isNow = m.id === currentId;
          return (
            <li key={m.id} className="relative">
              <span aria-hidden className={`absolute -start-7 top-3 h-[22px] w-[22px] rounded-full border-[3px] border-[#162844] ${isDone ? 'bg-teal-500' : isNow ? 'bg-orange-500' : 'bg-white/20'}`} />
              <button
                type="button"
                disabled={isDone || !isNow}
                onClick={() => onStart(m)}
                className={`w-full text-start rounded-2xl px-3 py-2.5 ${isNow ? 'border-2 border-orange-500 bg-white/5' : 'border border-transparent'} ${isDone ? 'opacity-70' : ''}`}
              >
                <div className={`text-sm font-black ${isNow || isDone ? 'text-white' : 'text-slate-400'}`}>{m.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">{m.subject} · {m.estimatedMinutes} {t.min}</div>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
