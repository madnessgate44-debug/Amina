import React, { useMemo, useState } from 'react';
import { PlayBreak, PlayLang } from '../../services/play/playBreaks';

const T: Record<PlayLang, Record<string, string>> = {
  ar: { joke: 'نكتة سريعة', maths: 'تحدّي حساب', tap_order: 'رتّبي بالترتيب', hunt: 'رحلة كنز في كتابك', voice_repeat: 'قوليها بصوتك', reveal: 'اعرفي الإجابة', right: 'برافو، صح!', wrong: 'قريبة. الإجابة الصح مظلّلة بالأخضر.', tap: 'اضغطي بالترتيب الصح من الأول للآخر:', ordered: 'تمام! الترتيب صح.', huntNote: 'دي لعبة بين إيديكي وكتابك. التطبيق مش بيصوّر ولا بيبعت حاجة.', voiceNote: 'التطبيق مش بيسجّل صوتك هنا. اللعبة بالنطق بس.', found: 'لقيتها!', said: 'قلتها!', next: 'كمّلي' },
  fr: { joke: 'Blague rapide', maths: 'Défi de calcul', tap_order: 'Remets dans l\'ordre', hunt: 'Chasse au trésor dans ton livre', voice_repeat: 'Dis-le à voix haute', reveal: 'Voir la réponse', right: 'Bravo, c\'est juste !', wrong: 'Presque. La bonne réponse est en vert.', tap: 'Touche dans le bon ordre, du premier au dernier :', ordered: 'Bien joué ! L\'ordre est bon.', huntNote: "Ce jeu se joue avec ton livre. L'application ne prend aucune photo et n'envoie rien.", voiceNote: "L'application n'enregistre pas ta voix ici. Le jeu se fait à l'oral.", found: "Je l'ai trouvé !", said: "Je l'ai dit !", next: 'Continuer' },
  en: { joke: 'Quick joke', maths: 'Maths challenge', tap_order: 'Put them in order', hunt: 'Treasure hunt in your book', voice_repeat: 'Say it out loud', reveal: 'Show the answer', right: 'Well done, correct!', wrong: 'Close. The right answer is in green.', tap: 'Tap in the right order, first to last:', ordered: 'Nice! The order is right.', huntNote: 'This game is between you and your book. The app takes no photo and sends nothing.', voiceNote: "The app doesn't record your voice here. You just say it out loud.", found: 'Found it!', said: 'I said it!', next: 'Continue' },
};

/** One interactive break. Full-screen, same dark style as the reels. Everything stays on the device. */
export const PlayCard: React.FC<{ card: PlayBreak; lang?: PlayLang; onDone: () => void }> = ({ card, lang = 'ar', onDone }) => {
  const t = T[lang];
  const [picked, setPicked] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [tapped, setTapped] = useState<string[]>([]);
  const shuffled = useMemo(
    () => (card.sequence ? [...card.sequence].sort((a, b) => ((a.length * 31 + a.charCodeAt(0)) % 7) - ((b.length * 31 + b.charCodeAt(0)) % 7)) : []),
    [card.sequence],
  );
  const orderDone = card.sequence ? tapped.length === card.sequence.length : false;
  const btn = 'w-full min-h-[48px] px-4 py-3 rounded-2xl text-start text-[16px] font-bold bg-slate-50 border-2 border-slate-200 text-slate-900';

  return (
    <section className="h-full snap-start px-5 pt-14 pb-36 relative flex flex-col justify-center" dir={lang === 'ar' ? 'rtl' : 'ltr'} data-testid="play-card" data-kind={card.kind}>
      <div className="absolute inset-0 feed-stage-bg" />
      <div className="relative z-10 max-w-md mx-auto w-full space-y-4 rounded-[2rem] bg-white/10 backdrop-blur border border-white/20 p-5 shadow-2xl text-white feed-rise">
        <div className="inline-block text-[12px] font-black text-slate-900 bg-amber-300 px-3 py-1 rounded-full">{t[card.kind]}</div>

        {card.kind === 'joke' && (
          <>
            <p className="text-2xl font-black leading-snug">{card.text}</p>
            {shown ? <p className="text-2xl font-black text-amber-300 feed-pop">{card.punchline}</p> : (
              <button type="button" className={btn} onClick={() => setShown(true)}>{t.reveal}</button>
            )}
          </>
        )}

        {card.kind === 'maths' && (
          <>
            {card.source && <p className="text-[12px] text-white/70 text-center">{card.source}</p>}
            <p className={`${(card.prompt || '').length > 18 ? 'text-xl leading-snug' : 'text-4xl'} font-black text-center`} dir="ltr">{card.prompt}</p>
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
            {picked !== null && <p className="font-bold">{picked === card.answerIndex ? t.right : t.wrong}</p>}
          </>
        )}

        {card.kind === 'tap_order' && (
          <>
            <p className="font-bold">{t.tap}</p>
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
                    className={`min-h-[48px] px-4 rounded-2xl font-bold ${done ? 'bg-emerald-300 text-slate-900' : 'bg-white text-slate-900 border-2 border-white'}`}
                  >
                    {done ? `${tapped.indexOf(it) + 1}. ` : ''}{it}
                  </button>
                );
              })}
            </div>
            {orderDone && <p className="font-bold">{t.ordered}</p>}
          </>
        )}

        {(card.kind === 'hunt' || card.kind === 'voice_repeat') && (
          <>
            {card.source && <p className="text-[12px] text-white/70">{card.source}</p>}
            <p className="text-xl font-bold leading-relaxed">{card.text}</p>
            {card.kind === 'hunt' && <p className="text-[12px] text-white/70">{t.huntNote}</p>}
            {card.kind === 'voice_repeat' && <p className="text-[12px] text-white/70">{t.voiceNote}</p>}
            {!shown && <button type="button" className={btn} onClick={() => setShown(true)}>{card.kind === 'hunt' ? t.found : t.said}</button>}
          </>
        )}

        <button type="button" onClick={onDone} className="w-full min-h-[48px] rounded-2xl bg-orange-600 text-white font-black">
          {t.next}
        </button>
      </div>
    </section>
  );
};
