import React, { useMemo, useState } from 'react';
import { Laugh, PartyPopper, ThumbsUp } from 'lucide-react';
import { PlayBreak, PlayLang } from '../../services/play/playBreaks';

const T: Record<PlayLang, Record<string, string>> = {
  ar: { skit: 'مشهد للضحك', skitTag: 'حكاية متألّفة للتسلية', skitNext: 'وبعدين؟', joke: 'نكتة سريعة', maths: 'تحدّي حساب', tap_order: 'رتّبي بالترتيب', hunt: 'رحلة كنز في كتابك', voice_repeat: 'قوليها بصوتك', reveal: 'اعرفي الإجابة', right: 'برافو، صح!', wrong: 'قريبة. الإجابة الصح مظلّلة بالأخضر.', tap: 'اضغطي بالترتيب الصح من الأول للآخر:', ordered: 'تمام! الترتيب صح.', huntNote: 'دي لعبة بين إيديكي وكتابك. التطبيق مش بيصوّر ولا بيبعت حاجة.', voiceNote: 'التطبيق مش بيسجّل صوتك هنا. اللعبة بالنطق بس.', found: 'لقيتها!', said: 'قلتها!', next: 'كمّلي' },
  fr: { skit: 'Sketch', skitTag: 'Histoire inventée pour rire', skitNext: 'Et alors ?', joke: 'Blague rapide', maths: 'Défi de calcul', tap_order: 'Remets dans l\'ordre', hunt: 'Chasse au trésor dans ton livre', voice_repeat: 'Dis-le à voix haute', reveal: 'Voir la réponse', right: 'Bravo, c\'est juste !', wrong: 'Presque. La bonne réponse est en vert.', tap: 'Touche dans le bon ordre, du premier au dernier :', ordered: 'Bien joué ! L\'ordre est bon.', huntNote: "Ce jeu se joue avec ton livre. L'application ne prend aucune photo et n'envoie rien.", voiceNote: "L'application n'enregistre pas ta voix ici. Le jeu se fait à l'oral.", found: "Je l'ai trouvé !", said: "Je l'ai dit !", next: 'Continuer' },
  en: { skit: 'Skit', skitTag: 'Made-up story, just for fun', skitNext: 'And then?', joke: 'Quick joke', maths: 'Maths challenge', tap_order: 'Put them in order', hunt: 'Treasure hunt in your book', voice_repeat: 'Say it out loud', reveal: 'Show the answer', right: 'Well done, correct!', wrong: 'Close. The right answer is in green.', tap: 'Tap in the right order, first to last:', ordered: 'Nice! The order is right.', huntNote: 'This game is between you and your book. The app takes no photo and sends nothing.', voiceNote: "The app doesn't record your voice here. You just say it out loud.", found: 'Found it!', said: 'I said it!', next: 'Continue' },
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
  const [beat, setBeat] = useState(0);
  const [emoji, setEmoji] = useState<string | null>(null);
  const orderDone = card.sequence ? tapped.length === card.sequence.length : false;
  const btn = 'w-full min-h-[48px] px-4 py-3 rounded-2xl text-start text-[16px] font-bold bg-white/10 border-2 border-white/20 text-white';

  return (
    <section className="h-full snap-start px-5 pt-14 pb-36 relative flex flex-col justify-center" dir={lang === 'ar' ? 'rtl' : 'ltr'} data-testid="play-card" data-kind={card.kind}>
      {/* The same world as the lesson: a skit that sits in a flat brown wash
          reads as a different app from the teal-and-stars lesson. */}
      <div className="absolute inset-0 overflow-hidden">
        <img src="/noor/env/space.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'radial-gradient(80% 65% at 50% 42%, rgba(6,8,16,0.18) 0%, rgba(6,8,16,0.55) 62%, rgba(6,8,16,0.78) 100%)' }}
        />
      </div>
      <div className="relative z-10 max-w-md mx-auto w-full space-y-4 rounded-[2rem] bg-white/10 backdrop-blur border border-white/20 p-5 shadow-2xl text-white feed-rise">
        <div className="inline-block text-[12px] font-black text-slate-900 bg-amber-300 px-3 py-1 rounded-full">{t[card.kind]}</div>

        {card.kind === 'skit' && card.beats && (
          <>
            <p className="text-[12px] text-white/70">{t.skitTag}</p>
            <div className="relative h-[200px] mb-1 flex items-end justify-center overflow-hidden">
              {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
                <img key={f} src={`/noor/cut/${f}.png`} alt="" aria-hidden="true" draggable={false} className="absolute bottom-0 h-[190px] w-auto max-w-none" style={{ opacity: f === card.beats![beat].face ? 1 : 0, transition: 'opacity .3s ease', maskImage: 'radial-gradient(72% 64% at 50% 40%, #000 50%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.3) 86%, transparent 98%)', WebkitMaskImage: 'radial-gradient(72% 64% at 50% 40%, #000 50%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.3) 86%, transparent 98%)' }} />
              ))}
            </div>
            <p className="relative z-10 mt-3 rounded-[1.25rem] bg-[#FFF9EF] text-[#3A2A18] px-4 py-3 text-lg font-extrabold leading-snug border border-[#E7D6B4]" aria-live="polite">{card.beats[beat].line}</p>
            {beat < card.beats.length - 1 ? (
              <button type="button" className="w-full min-h-[48px] px-4 py-3 rounded-full text-center text-[16px] font-black bg-[#12403F] text-[#FFF6E4] border border-[#FFC478]/40 shadow-lg" onClick={() => setBeat(beat + 1)}>{t.skitNext} ›</button>
            ) : (
              <div className="flex items-center justify-center gap-3" data-testid="skit-reactions">
                {([['laugh', Laugh], ['wow', PartyPopper], ['like', ThumbsUp]] as const).map(([em, Icon]) => (
                  <button key={em} type="button" aria-label={em} aria-pressed={emoji === em} onClick={() => setEmoji(emoji === em ? null : em)} className={`w-12 h-12 rounded-full flex items-center justify-center bg-white/15 border border-white/25 text-white ${emoji === em ? '!bg-amber-300 !text-slate-900 scale-110' : ''}`}><Icon className="w-6 h-6" /></button>
                ))}
              </div>
            )}
          </>
        )}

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
                    className={`min-h-[48px] px-4 rounded-2xl font-bold ${done ? 'bg-emerald-300 text-slate-900' : 'bg-white/10 text-white border-2 border-white/25'}`}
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

        <button type="button" onClick={onDone} className="w-full min-h-[48px] rounded-[1.25rem] bg-amber-300 text-slate-900 font-black">
          {t.next}
        </button>
      </div>
    </section>
  );
};
