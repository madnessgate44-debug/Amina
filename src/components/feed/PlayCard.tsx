import React, { useMemo, useState } from 'react';
import { PlayBreak } from '../../services/play/playBreaks';

const LABEL: Record<string, string> = {
  joke: 'نكتة سريعة',
  maths: 'تحدّي حساب',
  tap_order: 'رتّبي بالترتيب',
  hunt: 'رحلة كنز في كتابك',
  voice_repeat: 'قوليها بصوتك',
};

/** One interactive break. Full-screen, same dark style as the reels. Everything stays on the device. */
export const PlayCard: React.FC<{ card: PlayBreak; onDone: () => void }> = ({ card, onDone }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [tapped, setTapped] = useState<string[]>([]);
  const shuffled = useMemo(
    () => (card.sequence ? [...card.sequence].sort((a, b) => ((a.length * 31 + a.charCodeAt(0)) % 7) - ((b.length * 31 + b.charCodeAt(0)) % 7)) : []),
    [card.sequence],
  );
  const orderDone = card.sequence ? tapped.length === card.sequence.length : false;
  const btn = 'w-full min-h-[48px] px-4 py-3 rounded-2xl text-start text-[16px] font-bold bg-white/10 text-white';

  return (
    <section className="h-full snap-start px-5 pt-14 pb-28 relative flex flex-col justify-center" dir="rtl" data-testid="play-card" data-kind={card.kind}>
      <div className="absolute inset-0 bg-linear-to-br from-slate-950 via-teal-950/50 to-slate-950" />
      <div className="relative z-10 max-w-md mx-auto w-full space-y-4">
        <div className="inline-block text-[12px] font-black text-teal-300 bg-teal-400/15 px-3 py-1 rounded-full">{LABEL[card.kind]}</div>

        {card.kind === 'joke' && (
          <>
            <p className="text-2xl font-black leading-snug">{card.text}</p>
            {shown ? <p className="text-xl font-bold text-amber-300">{card.punchline}</p> : (
              <button type="button" className={btn} onClick={() => setShown(true)}>اعرفي الإجابة</button>
            )}
          </>
        )}

        {card.kind === 'maths' && (
          <>
            <p className="text-4xl font-black text-center" dir="ltr">{card.prompt}</p>
            <div className="space-y-2.5 pe-16">
              {card.options!.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => setPicked(i)}
                  className={`${btn} ${picked === null ? '' : i === card.answerIndex ? '!bg-emerald-500/40' : i === picked ? '!bg-rose-500/40' : 'opacity-50'}`}
                >
                  {o}
                </button>
              ))}
            </div>
            {picked !== null && <p className="font-bold">{picked === card.answerIndex ? 'برافو، صح!' : 'قريبة. الإجابة الصح مظلّلة بالأخضر.'}</p>}
          </>
        )}

        {card.kind === 'tap_order' && (
          <>
            <p className="font-bold">اضغطي بالترتيب الصح من الأول للآخر:</p>
            <div className="flex flex-wrap gap-2.5 pe-16">
              {shuffled.map((it) => {
                const done = tapped.includes(it);
                return (
                  <button
                    key={it}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      if (it === card.sequence![tapped.length]) setTapped([...tapped, it]);
                    }}
                    className={`min-h-[48px] px-4 rounded-2xl font-bold ${done ? 'bg-emerald-500/40' : 'bg-white/10'}`}
                  >
                    {done ? `${tapped.indexOf(it) + 1}. ` : ''}{it}
                  </button>
                );
              })}
            </div>
            {orderDone && <p className="font-bold">تمام! الترتيب صح.</p>}
          </>
        )}

        {(card.kind === 'hunt' || card.kind === 'voice_repeat') && (
          <>
            <p className="text-xl font-bold leading-relaxed">{card.text}</p>
            {card.kind === 'hunt' && <p className="text-[12px] text-slate-300">دي لعبة بين إيديكي وكتابك. التطبيق مش بيصوّر ولا بيبعت حاجة.</p>}
            {card.kind === 'voice_repeat' && <p className="text-[12px] text-slate-300">التطبيق مش بيسجّل صوتك هنا. اللعبة بالنطق بس.</p>}
            {!shown && <button type="button" className={btn} onClick={() => setShown(true)}>{card.kind === 'hunt' ? 'لقيتها!' : 'قلتها!'}</button>}
          </>
        )}

        <button type="button" onClick={onDone} className="w-full min-h-[48px] rounded-2xl bg-amber-400 text-slate-950 font-black">
          كمّلي
        </button>
      </div>
    </section>
  );
};
