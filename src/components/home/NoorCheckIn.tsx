import React, { useState } from 'react';

export type CheckInMood = 'great' | 'ok' | 'tired' | 'stuck';

/** Noor's reply and the one next step for each answer. Authored, fixed, no AI call. */
export const CHECKIN_REPLIES: Record<CheckInMood, { reply: string; action: 'feed' | 'library' | 'companion'; actionLabel: string }> = {
  great: { reply: 'حلو أوي! خلينا نستغل الحماس في تحدّي سريع.', action: 'feed', actionLabel: 'افتحي الموجز' },
  ok: { reply: 'تمام. نبدأ بحاجة صغيرة ونشوف.', action: 'feed', actionLabel: 'ابدئي بتحدّي صغير' },
  tired: { reply: 'معلش. نخليها خفيفة النهارده: دقيقتين بس وبعدين ترتاحي.', action: 'feed', actionLabel: 'دقيقتين بس' },
  stuck: { reply: 'مفيش مشكلة، قوليلي إيه اللي مش واضح وأنا هشرحهولك خطوة خطوة.', action: 'companion', actionLabel: 'كلّمي مضموزيل نور' },
};

const CHOICES: { mood: CheckInMood; label: string }[] = [
  { mood: 'great', label: 'مبسوطة ومستعدة' },
  { mood: 'ok', label: 'عادي' },
  { mood: 'tired', label: 'تعبانة شوية' },
  { mood: 'stuck', label: 'في حاجة مش فاهماها' },
];

/**
 * Daily Noor check-in. The answer only changes what Noor says next and which
 * tab she suggests. It is not saved or sent anywhere.
 */
export const NoorCheckIn: React.FC<{ onGo: (a: 'feed' | 'library' | 'companion') => void }> = ({ onGo }) => {
  const [mood, setMood] = useState<CheckInMood | null>(null);
  const r = mood ? CHECKIN_REPLIES[mood] : null;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 space-y-2" data-testid="noor-checkin">
      <div className="text-sm font-extrabold">إزاي يومك النهارده؟</div>
      {!r ? (
        <div className="grid grid-cols-2 gap-2">
          {CHOICES.map((c) => (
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
          <button type="button" onClick={() => onGo(r.action)} className="min-h-11 w-full rounded-xl bg-amber-300 px-3 text-sm font-black text-slate-950">
            {r.actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};
