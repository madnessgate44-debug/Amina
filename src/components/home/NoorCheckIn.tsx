import React, { useState } from 'react';

export type CheckInMood = 'great' | 'ok' | 'tired' | 'stuck';
export type CheckInLang = 'ar' | 'fr' | 'en';

/** Noor's reply and the one next step for each answer. Authored, fixed, no AI call. */
type Reply = { reply: string; action: 'feed' | 'library' | 'companion'; actionLabel: string };
export const CHECKIN_REPLIES_AR: Record<CheckInMood, Reply> = {
  great: { reply: 'حلو أوي! خلينا نستغل الحماس في تحدّي سريع.', action: 'feed', actionLabel: 'افتحي الموجز' },
  ok: { reply: 'تمام. نبدأ بحاجة صغيرة ونشوف.', action: 'feed', actionLabel: 'ابدئي بتحدّي صغير' },
  tired: { reply: 'معلش. نخليها خفيفة النهارده: دقيقتين بس وبعدين ترتاحي.', action: 'feed', actionLabel: 'دقيقتين بس' },
  stuck: { reply: 'مفيش مشكلة، قوليلي إيه اللي مش واضح وأنا هشرحهولك خطوة خطوة.', action: 'companion', actionLabel: 'كلّمي مادموزيل نور' },
};

export const CHECKIN_REPLIES_FR: Record<CheckInMood, Reply> = {
  great: { reply: "Super ! Profitons de cet élan avec un petit défi.", action: 'feed', actionLabel: 'Ouvrir le fil' },
  ok: { reply: "D'accord. Commençons par quelque chose de petit.", action: 'feed', actionLabel: 'Un petit défi' },
  tired: { reply: "Pas de souci. Aujourd'hui, on fait léger : deux minutes, puis tu te reposes.", action: 'feed', actionLabel: 'Deux minutes' },
  stuck: { reply: "Aucun problème. Dis-moi ce qui n'est pas clair et je t'explique pas à pas.", action: 'companion', actionLabel: 'Parler à Maîtresse Noor' },
};
export const CHECKIN_REPLIES_EN: Record<CheckInMood, Reply> = {
  great: { reply: "Great! Let's use that energy on a quick challenge.", action: 'feed', actionLabel: 'Open the feed' },
  ok: { reply: "Okay. Let's start with something small.", action: 'feed', actionLabel: 'Start a small challenge' },
  tired: { reply: "That's fine. We'll keep it light today: two minutes, then rest.", action: 'feed', actionLabel: 'Just two minutes' },
  stuck: { reply: "No problem. Tell me what isn't clear and I'll explain it step by step.", action: 'companion', actionLabel: 'Talk to Miss Noor' },
};
export const CHECKIN_REPLIES = CHECKIN_REPLIES_AR;

const CHOICES_BY_LANG: Record<CheckInLang, { mood: CheckInMood; label: string }[]> = {
  ar: [
    { mood: 'great', label: 'مبسوطة ومستعدة' },
    { mood: 'ok', label: 'عادي' },
    { mood: 'tired', label: 'تعبانة شوية' },
    { mood: 'stuck', label: 'في حاجة مش فاهماها' },
  ],
  fr: [
    { mood: 'great', label: 'Contente et prête' },
    { mood: 'ok', label: 'Ça va' },
    { mood: 'tired', label: 'Un peu fatiguée' },
    { mood: 'stuck', label: "Je n'ai pas compris" },
  ],
  en: [
    { mood: 'great', label: 'Happy and ready' },
    { mood: 'ok', label: 'Okay' },
    { mood: 'tired', label: 'A bit tired' },
    { mood: 'stuck', label: "Something's unclear" },
  ],
};
const QUESTION: Record<CheckInLang, string> = { ar: 'إزاي يومك النهارده؟', fr: 'Comment va ta journée ?', en: 'How is your day going?' };

/**
 * Daily Noor check-in. The answer only changes what Noor says next and which
 * tab she suggests. It is not saved or sent anywhere.
 */
export const NoorCheckIn: React.FC<{ lang?: CheckInLang; onGo: (a: 'feed' | 'library' | 'companion') => void; variant?: 'card' | 'chat' | 'light' }> = ({ lang = 'ar', onGo, variant = 'card' }) => {
  const [mood, setMood] = useState<CheckInMood | null>(null);
  const replies = lang === 'fr' ? CHECKIN_REPLIES_FR : lang === 'en' ? CHECKIN_REPLIES_EN : CHECKIN_REPLIES_AR;
  const r = mood ? replies[mood] : null;
  if (variant === 'light') {
    return (
      <div className="space-y-2" data-testid="noor-checkin">
        <div className="text-[15px] font-extrabold text-slate-900">{QUESTION[lang]}</div>
        {!r ? (
          <div className="grid grid-cols-2 gap-2">
            {CHOICES_BY_LANG[lang].map((c) => (
              <button key={c.mood} type="button" onClick={() => setMood(c.mood)} className="min-h-11 rounded-[1.25rem] border border-slate-200 bg-slate-50 px-2 py-2 text-[13px] font-bold text-slate-900 active:scale-[0.98]">{c.label}</button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[14px] font-bold leading-relaxed text-slate-900">{r.reply}</p>
            <button type="button" onClick={() => onGo(r.action)} className="min-h-11 w-full rounded-[1.25rem] bg-teal-600 px-3 text-sm font-black text-white">{r.actionLabel}</button>
          </div>
        )}
      </div>
    );
  }
  if (variant === 'chat') {
    return (
      <div className="space-y-2.5" data-testid="noor-checkin">
        <div className="flex items-end gap-2">
          <img src="/noor/canonical/face-normal.png" alt="" draggable={false} className="h-10 w-10 shrink-0 rounded-full border-2 border-amber-300 object-cover object-[50%_18%]" />
          <div className="rounded-2xl rounded-es-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold leading-relaxed text-slate-900">{QUESTION[lang]}</div>
        </div>
        {!r ? (
          <div className="flex flex-wrap gap-2 ps-12">
            {CHOICES_BY_LANG[lang].map((c) => (
              <button key={c.mood} type="button" onClick={() => setMood(c.mood)} className="min-h-11 rounded-full bg-teal-100 px-4 text-sm font-black text-teal-800">
                {c.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-end gap-2">
              <img src="/noor/canonical/face-proud.png" alt="" draggable={false} className="h-10 w-10 shrink-0 rounded-full border-2 border-amber-300 object-cover object-[50%_18%]" />
              <div className="rounded-2xl rounded-es-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold leading-relaxed text-slate-900">{r.reply}</div>
            </div>
            <div className="ps-12">
              <button type="button" onClick={() => onGo(r.action)} className="min-h-11 rounded-full bg-orange-600 px-5 text-sm font-black text-white">{r.actionLabel}</button>
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 space-y-2" data-testid="noor-checkin">
      <div className="text-sm font-extrabold">{QUESTION[lang]}</div>
      {!r ? (
        <div className="grid grid-cols-2 gap-2">
          {CHOICES_BY_LANG[lang].map((c) => (
            <button
              key={c.mood}
              type="button"
              onClick={() => setMood(c.mood)}
              className="min-h-11 rounded-xl bg-white/15 px-2 py-2 text-xs font-bold text-white"
            >
              {c.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm leading-relaxed text-indigo-50">{r.reply}</p>
          <button type="button" onClick={() => onGo(r.action)} className="min-h-11 w-full rounded-xl bg-orange-600 px-3 text-sm font-black text-white">
            {r.actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};
