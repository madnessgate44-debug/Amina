/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * A single reel card. Full-screen, snaps, plays IN the feed (no modal).
 *
 * Accessibility floor: body text is at least 14px (hard floor 12px for the
 * source line), every tap target is at least 44px, and animations are skipped
 * when the user prefers reduced motion.
 */

import { STAGE_ROW_CLASSES, STAGE_CONTENT_CLASSES, STAGE_RAIL_CLASSES } from './stripLayout';
import { focusScrollDelta } from './focusClearance';
import { reelMediaFrameClasses } from './mediaFrameLayout';
import { REEL_SCROLL_BOTTOM_PAD } from './reelLayout';
import { BOTTOM_FADE_STYLE } from './bottomFade';
import { useApp } from '../../context/AppContext';
import React, { useEffect, useRef, useState } from 'react';
import { Reel } from '../../types/reel';
import { NourState } from '../../types/stage';
import { Language } from '../../types';
import { NourCharacter } from '../stage/NourCharacter';
import { SaveLikeButton } from '../collections/SaveLikeButton';
import { voiceService } from '../../services/voice/voiceService';
import {
  HandsFreeState,
  initialHandsFreeState,
  reduceHandsFree,
} from '../../services/voice/handsFreeLoop';
import { VoiceInputControl } from '../voice/VoiceInputControl';
import { resolveReelResponse, matchSpokenOption } from '../../services/reels/reelResponse';
import { ReelVisual } from './ReelVisual';
import { ReelMedia } from './ReelMedia';
import { mediaForConcept } from '../../data/media/mediaCatalog';
import { EducationalMediaItem } from '../../types/media';
import { Laugh, PartyPopper, ThumbsUp, Sparkles, Check, X as XIcon, BookOpen, Volume2, VolumeX, ChevronsDown } from 'lucide-react';

interface ReelCardProps {
  reel: Reel;
  isAr: boolean;
  language: Language;
  reducedMotion: boolean;
  /** Mirrors settings.companionVoiceEnabled. */
  voiceEnabled: boolean;
  onAnswer: (correct: boolean) => void;
  /**
   * Fired once the answer has been resolved (the diagnosis has arrived). The
   * feed uses this to record the per-session learning signal, which needs the
   * named-misconception flag that only the resolution knows.
   */
  onAnswerOutcome?: (outcome: { correct: boolean; namedMisconception: boolean }) => void;
  onTeachMore: () => void;
  onSkip: () => void;
  /**
   * Fired by the end-of-session card. The closer has no next reel, so its
   * action must leave the feed rather than call the no-op `advance()`.
   */
  onFinish?: () => void;
  /** Enables the spoken turn: after Noor speaks, the microphone opens by itself. */
  handsFreeEnabled?: boolean;
  /**
   * Fired once Noor has finished speaking her reaction (or, when voice is off,
   * once the reaction text has been shown). The feed advances on this signal
   * instead of a fixed timer, so a longer explanation is never cut off and a
   * short one never leaves the child waiting in silence.
   */
  onReactionSpoken?: () => void;
}

const REASON_LABEL: Record<string, { ar: string; en: string; fr: string }> = {
  due_review: { ar: 'مراجعة سريعة', en: 'Quick review', fr: 'Révision rapide' },
  today_lesson: { ar: 'درس النهارده', en: "Today's lesson", fr: 'Leçon du jour' },
  exam_topic: { ar: 'مهم للامتحان', en: 'Exam focus', fr: 'Pour l’examen' },
  curiosity: { ar: 'حاجة جديدة', en: 'Something new', fr: 'Une découverte' },
  refill: { ar: 'نقوّي الأساس', en: 'Build the basics', fr: 'Renforcer les bases' },
  diagnosis: { ar: 'نلاقي الغلطة', en: 'Find the mix-up', fr: 'Trouver l’erreur' },
  closer: { ar: 'خلصنا!', en: 'All done!', fr: 'Terminé !' },
};

export const ReelCard: React.FC<ReelCardProps> = ({
  reel,
  isAr,
  language,
  reducedMotion,
  voiceEnabled,
  onAnswer,
  onAnswerOutcome,
  onTeachMore,
  onSkip,
  onFinish,
  handsFreeEnabled = false,
  onReactionSpoken,
}) => {
  const [chosen, setChosen] = useState<number | null>(null);
  const [xpPop, setXpPop] = useState(false);
  const [muted, setMuted] = useState(false);
  // Guard so the advance signal fires exactly once per reel.
  const advancedRef = useRef(false);
  // Always call the latest parent callback without re-running the speech effect.
  const onReactionSpokenRef = useRef(onReactionSpoken);
  onReactionSpokenRef.current = onReactionSpoken;
  // The one place that moves the feed on. Both paths that finish a reel — the
  // spoken reaction to an answer, and a narration reel Noor has finished
  // reading — funnel through here, so a reel can never advance twice.
  const fireAdvance = () => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    onReactionSpokenRef.current?.();
  };
  // The live reaction to the child's answer, once it arrives.
  const [reaction, setReaction] = useState<string | null>(null);
  // Emoji reaction: local to this card, no counts, not stored or shared.
  const [emoji, setEmoji] = useState<string | null>(null);
  const [namedMisconception, setNamedMisconception] = useState(false);
  const [offlineTeacher, setOfflineTeacher] = useState(false);
  const [isReacting, setIsReacting] = useState(false);

  // The educational media this reel should show, if any. Real media wins over
  // the text-derived canvas: a curriculum illustration, animation or narration
  // teaches better than a schematic drawn from the reel's own words. Reels with
  // no catalogued media keep the canvas visual, so nothing regresses.
  const mediaItem: EducationalMediaItem | null = React.useMemo(() => {
    const items = mediaForConcept(reel.lessonId, reel.conceptId);
    if (items.length === 0) return null;
    return items.find((m) => m.reelKind === reel.kind) || items[0];
  }, [reel.lessonId, reel.conceptId, reel.kind]);

  // Hands-free turn taking: the microphone opens on its own once Noor has
  // stopped speaking, so a young learner can answer without finding a button.
  // Same state machine the teaching modal uses, so the two cannot drift.
  const [handsFree, setHandsFree] = useState<HandsFreeState>(() => initialHandsFreeState());
  const { settings: appSettings } = useApp();
  const micDenied = appSettings.micPermissionStatus === 'denied';
  const handsFreeOn = handsFreeEnabled && voiceEnabled && !muted && handsFree.enabled && !micDenied;
  const dispatchHandsFree = (event: Parameters<typeof reduceHandsFree>[1]) =>
    setHandsFree((prev) => reduceHandsFree(prev, event));

  // Noor's narration is a real audio element, not just a hidden player: the
  // child can replay her line, and the reel genuinely carries audio media.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasAudio, setHasAudio] = useState(false);
  const markAudio = () => setHasAudio(true);

  // Narrate the reel as it appears, unless voice is off or muted. When the reel
  // asks a question and hands-free is on, the turn passes to the child only once
  // Noor has finished speaking — the microphone must never cut her off. The
  // ReelCard is keyed by reel id in the feed, so each question starts fresh.
  useEffect(() => {
    const asksQuestion = Boolean(reel.options?.length);
    if (!voiceEnabled || muted) {
      // No narration. A reel that asks nothing must still not sit still: hold
      // it long enough to read, then move on. (A question reel waits for the
      // child instead — silence there is a prompt, not a dead end.)
      if (!asksQuestion) {
        const readMs = Math.min(6000, 1800 + reel.noorLine.length * 40);
        const t = window.setTimeout(fireAdvance, readMs);
        return () => window.clearTimeout(t);
      }
      return;
    }
    const spoken = `${reel.noorLine}`;
    if (handsFreeOn && reel.options?.length) {
      dispatchHandsFree({ type: 'tutor_turn_added' });
      let settled = false;
      const handOver = () => {
        if (settled) return;
        settled = true;
        dispatchHandsFree({ type: 'speech_finished' });
      };
      void voiceService.speak(spoken, language, markAudio, handOver, handOver, audioRef.current ?? undefined);
      // Safety net: if the engine never reports end, still open the microphone.
      const t = window.setTimeout(handOver, 9000);
      return () => {
        window.clearTimeout(t);
        voiceService.cancelSpeech();
      };
    }
    // Noor narrates. When the reel asks no question there is nothing for the
    // child to do, so the feed advances the moment she stops speaking — this is
    // what keeps a narration reel (teach card, story, vocabulary) from sitting
    // still forever. A question reel waits for the child, so it does not advance
    // here. The 12s net means a silent speech engine cannot wedge the feed.
    let narrationDone = false;
    const onNarrationEnd = () => {
      if (narrationDone) return;
      narrationDone = true;
      if (!asksQuestion) fireAdvance();
    };
    void voiceService.speak(spoken, language, markAudio, onNarrationEnd, onNarrationEnd, audioRef.current ?? undefined);
    const t = asksQuestion ? undefined : window.setTimeout(onNarrationEnd, 12000);
    return () => {
      if (t) window.clearTimeout(t);
      voiceService.cancelSpeech();
    };
  }, [reel.id, voiceEnabled, muted, language, reel.noorLine, handsFreeOn, reel.options?.length]);

  /**
   * Match what the child said against the reel's own options before it counts as
   * a spoken answer. A free-form transcript ("شمال") must not be graded as
   * wrong just because it is not a verbatim option ("الرقم 5"), and Noor should
   * never name a misconception for an answer the child did not give.
   */
  const resolveSpokenAnswer = (transcript: string): number | null =>
    matchSpokenOption(transcript, reel.options);

  const reason = reel.reason ? REASON_LABEL[reel.reason] : null;
  const reasonText = reason ? (isAr ? reason.ar : reel.language === 'fr' ? reason.fr : reason.en) : '';
  const isCloser = reel.conceptId === 'closer';
  const correctIndex = reel.options ? reel.options.findIndex((o) => o.isCorrect) : -1;

  const handlePick = (index: number) => {
    if (chosen !== null) return;
    setChosen(index);
    const correct = index === correctIndex;
    if (correct) {
      setXpPop(true);
      if (!reducedMotion) window.setTimeout(() => setXpPop(false), 1200);
    }
    onAnswer(correct);

    // React to the answer the child actually gave. A correct answer reuses the
    // reel's praise line; a wrong one is diagnosed against curriculum
    // misconceptions first, and only then asks the model.
    const answerText = reel.options?.[index]?.text || '';
    setIsReacting(true);
    void resolveReelResponse({
      reel,
      answerText,
      correct,
      language,
    })
      .then((result) => {
        setReaction(result.text);
        setNamedMisconception(result.namedMisconception);
        setOfflineTeacher(result.degraded);
        onAnswerOutcome?.({ correct, namedMisconception: result.namedMisconception });
      })
      .catch(() => {
        setReaction(reel.reactionWrong);
        setOfflineTeacher(true);
        onAnswerOutcome?.({ correct, namedMisconception: false });
      })
      .finally(() => setIsReacting(false));
  };

  // Speak Noor's reaction once it arrives, then hand control back to the feed on
  // speech-end instead of a fixed timer (owner ask: advance "after she stops
  // speaking"). The same signal is the hook for voice turn-taking in the feed.
  useEffect(() => {
    if (!reaction) return;
    if (advancedRef.current) return;

    if (!voiceEnabled || muted) {
      // No audio: hold the reaction long enough to read, then move on.
      const readMs = Math.min(6000, 1400 + reaction.length * 45);
      const t = window.setTimeout(fireAdvance, readMs);
      return () => window.clearTimeout(t);
    }

    let settled = false;
    const onSpoken = () => {
      if (settled) return;
      settled = true;
      fireAdvance();
    };
    void voiceService.speak(reaction, language, markAudio, onSpoken, onSpoken, audioRef.current ?? undefined);
    // Safety net: if the engine never reports end, still advance.
    const t = window.setTimeout(onSpoken, 12000);
    return () => window.clearTimeout(t);
  }, [reaction, voiceEnabled, muted, language]);

  // The reel asks a question: the microphone opens only after Noor has finished
  // speaking (see the narration effect above), so there is no timer here. The
  // card is keyed by reel id in the feed, so each question starts with a fresh
  // turn state.

  // A spoken answer resolves through the same path as a tap, so the diagnosis,
  // the quota rules and the feed's evidence stay identical.
  const handleSpokenAnswer = (transcript: string) => {
    if (chosen !== null) return;
    const index = resolveSpokenAnswer(transcript);
    if (index === null) {
      dispatchHandsFree({ type: 'transcript_empty' });
      return;
    }
    dispatchHandsFree({ type: 'student_answered' });
    handlePick(index);
  };

  const noorState: NourState = chosen === null
    ? 'talking'
    : chosen === correctIndex
    ? 'celebrating'
    : 'gentle_correct';

  // Until the reaction arrives, keep showing Noor's own line.
  const shownReaction = reaction ?? (chosen === null ? reel.noorLine : reel.reactionWrong);

  const isQuestion = Boolean(reel.options && reel.options.length > 0);
  const compactOptions = isQuestion && reel.options!.every((o) => o.text.length <= 22) && reel.options!.length <= 4;
  const motion = !reducedMotion;
  const words = reel.hook.split(/\s+/).filter(Boolean);
  const confetti = React.useMemo(
    () => Array.from({ length: 16 }, (_, k) => ({
      dx: Math.round(Math.cos((k / 16) * Math.PI * 2) * (70 + (k % 3) * 28)),
      dy: Math.round(Math.sin((k / 16) * Math.PI * 2) * (70 + (k % 3) * 28)) - 20,
      color: ['#fbbf24', '#34d399', '#f97316', '#38bdf8', '#f472b6'][k % 5],
      delay: (k % 4) * 30,
    })),
    []
  );
  const railBtn = 'w-12 h-12 [@media(max-height:700px)]:w-11 [@media(max-height:700px)]:h-11 rounded-full bg-white/15 backdrop-blur text-white flex items-center justify-center border border-white/25 active:scale-90 transition-transform';

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState<boolean>(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const updateScrollState = () => {
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
      setHasMoreBelow(remaining > 2);
    };

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null;
    resizeObserver?.observe(el);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, []);

  const scrollCueLabel = isAr ? 'المزيد' : language === 'fr' ? 'Plus bas' : 'More';

  const handleScrollDown = () => {
    const el = sectionRef.current;
    if (!el) return;
    el.scrollBy({
      top: Math.round(el.clientHeight * 0.6),
      behavior: motion ? 'smooth' : 'auto',
    });
  };

  return (
    <section
      className="h-full snap-start relative text-white flex flex-col"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        ref={sectionRef}
        className="flex-1 min-h-0 overflow-y-auto relative"
        onFocusCapture={(e) => {
          const container = e.currentTarget;
          const delta = focusScrollDelta(container.getBoundingClientRect(), (e.target as HTMLElement).getBoundingClientRect());
          if (delta) container.scrollBy({ top: delta });
        }}
      >
        <div className="absolute inset-0 feed-stage-bg" />
      <div className={`relative z-10 max-w-md mx-auto w-full min-h-full flex flex-col px-4 pt-12 ${REEL_SCROLL_BOTTOM_PAD}`}>
        {/* Topic strip */}
        <div className="flex items-center gap-2 mb-2">
          {reasonText && (
            <span className="text-[12px] font-black bg-amber-300 text-slate-900 px-2.5 py-1 rounded-full">
              {reasonText}
            </span>
          )}
          <span className="text-[12px] font-bold text-white/80 truncate">{reel.subjectName}</span>
        </div>

        {/* The stage: kinetic hook, then the lesson visual */}
        <div key={reel.id} className={`${STAGE_ROW_CLASSES} [@media(max-height:700px)]:flex-col [@media(max-height:700px)]:items-stretch [@media(max-height:700px)]:gap-3 ${motion ? 'feed-rise' : ''}`}>
          <div className={STAGE_CONTENT_CLASSES}>
          <h2 dir="auto" className={`${reel.hook.length > 110 ? 'text-[18px]' : reel.hook.length > 60 ? 'text-[22px]' : 'text-[28px]'} font-black leading-[1.2]`} aria-label={reel.hook}>
            {words.map((w, k) => (
              <span
                key={k}
                aria-hidden="true"
                className={`me-[0.28em] ${motion ? 'feed-word' : 'inline-block'}`}
                style={motion ? { animationDelay: `${120 + k * 60}ms` } : undefined}
              >
                {w}
              </span>
            ))}
          </h2>
          {reel.show && reel.show !== reel.hook && !mediaItem && (
            <p className={`text-[14px] text-white/80 mt-2 leading-relaxed line-clamp-3 ${motion ? 'feed-fade' : ''}`} style={motion ? { animationDelay: `${200 + words.length * 70}ms` } : undefined}>
              {reel.show}
            </p>
          )}
          <div className={`mt-3 ${motion ? 'feed-pop' : ''}`} style={motion ? { animationDelay: '350ms' } : undefined}>
            <div className={reelMediaFrameClasses(Boolean(mediaItem))}>
              {mediaItem ? (
                <ReelMedia item={mediaItem} language={language} isAr={isAr} reducedMotion={reducedMotion} className="!mt-0 !border-0 !rounded-none" />
              ) : isQuestion ? null : (
                <ReelVisual reel={reel} isAr={isAr} reducedMotion={reducedMotion} className="!mt-0 !border-0 !rounded-none !bg-transparent" />
              )}
            </div>
          </div>

          </div>
          {/* Action rail: a flex sibling of the content, not overlaid */}
          <div className={`${STAGE_RAIL_CLASSES} [@media(max-height:700px)]:!w-full [@media(max-height:700px)]:!flex-row [@media(max-height:700px)]:!flex-wrap [@media(max-height:700px)]:!items-center [@media(max-height:700px)]:!justify-center [@media(max-height:700px)]:!gap-2.5 [@media(max-height:700px)]:!self-auto`}>
            <div className="w-12 [@media(max-height:700px)]:w-auto flex flex-col items-center [&_.flex]:!flex-col [&_.flex]:!gap-0 [@media(max-height:700px)]:[&_.flex]:!flex-row [@media(max-height:700px)]:[&_.flex]:!flex-wrap [@media(max-height:700px)]:[&_.flex]:!items-center [@media(max-height:700px)]:[&_.flex]:!justify-center [@media(max-height:700px)]:[&_.flex]:!gap-2.5 [&_button]:!min-h-0 [&_button]:!min-w-0 [&_button]:!w-12 [&_button]:!h-12 [@media(max-height:700px)]:[&_button]:!w-11 [@media(max-height:700px)]:[&_button]:!h-11 [&_button]:!rounded-full [&_button]:!bg-white/15 [&_button]:!border [&_button]:!border-white/25 [&_button]:!text-white">
              <SaveLikeButton
                sourceId={reel.id}
                type="reel"
                title={reel.hook}
                subject={reel.subjectName}
                snippet={reel.show}
                showLabels
              />
            </div>
            <div className="flex flex-col items-center gap-0.5 [@media(max-height:700px)]:gap-0.5">
              <div className="flex flex-col items-center gap-1 [@media(max-height:700px)]:flex-row [@media(max-height:700px)]:gap-1.5 rounded-full bg-white/10 border border-white/20 py-1.5 px-1 [@media(max-height:700px)]:py-1 [@media(max-height:700px)]:px-1.5" data-testid="emoji-reactions">
                {([['laugh', Laugh, isAr ? 'ضحك' : language === 'fr' ? 'Rire' : 'Laugh'], ['wow', PartyPopper, isAr ? 'واو' : language === 'fr' ? 'Waouh' : 'Wow'], ['like', ThumbsUp, isAr ? 'إعجاب' : language === 'fr' ? "J'aime" : 'Like']] as const).map(([em, Icon, label]) => (
                  <button key={em} type="button" onClick={() => setEmoji((cur) => (cur === em ? null : em))} aria-pressed={emoji === em} aria-label={label} className={`w-9 h-9 [@media(max-height:700px)]:w-11 [@media(max-height:700px)]:h-11 rounded-full flex items-center justify-center text-white transition-transform active:scale-90 ${emoji === em ? '!bg-amber-300 !text-slate-900 scale-110' : ''}`}><Icon className="w-5 h-5 [@media(max-height:700px)]:w-4 [@media(max-height:700px)]:h-4" /></button>
                ))}
              </div>
              <span className="max-w-[60px] text-center text-[10px] [@media(max-height:700px)]:text-[9px] font-black text-white/90 leading-tight">
                {isAr ? 'تفاعل' : language === 'fr' ? 'Réagir' : 'React'}
              </span>
            </div>
            {voiceEnabled && (
              <div className="flex flex-col items-center gap-0.5 [@media(max-height:700px)]:gap-0.5">
                <button
                  type="button"
                  aria-label={muted ? (isAr ? 'تشغيل صوت نور' : language === 'fr' ? 'Activer la voix' : 'Unmute Noor') : (isAr ? 'كتم صوت نور' : language === 'fr' ? 'Couper la voix' : 'Mute Noor')}
                  onClick={() => {
                    setMuted((m) => {
                      if (!m) voiceService.cancelSpeech();
                      return !m;
                    });
                  }}
                  className={railBtn}
                >
                  {muted ? <VolumeX className="w-5 h-5 [@media(max-height:700px)]:w-4 [@media(max-height:700px)]:h-4" /> : <Volume2 className="w-5 h-5 [@media(max-height:700px)]:w-4 [@media(max-height:700px)]:h-4" />}
                </button>
                <span className="max-w-[60px] text-center text-[10px] [@media(max-height:700px)]:text-[9px] font-black text-white/90 leading-tight">
                  {isAr ? 'الصوت' : language === 'fr' ? 'Voix' : 'Voice'}
                </span>
              </div>
            )}
            {!isCloser && (
              <div className="flex flex-col items-center [@media(max-height:700px)]:gap-0.5">
                <button type="button" onClick={onTeachMore} aria-label={isAr ? 'علّمني أكتر' : reel.language === 'fr' ? 'Explique-moi plus' : 'Teach me more'} className={`${railBtn} !bg-teal-400 !text-slate-900`}>
                  <Sparkles className="w-5 h-5 [@media(max-height:700px)]:w-4 [@media(max-height:700px)]:h-4" />
                </button>
                <span className="-mt-2 [@media(max-height:700px)]:mt-0 max-w-[64px] text-center text-[10px] [@media(max-height:700px)]:text-[9px] font-black text-white/90 leading-tight">{isAr ? 'اسأل نور' : reel.language === 'fr' ? 'Demander à Noor' : 'Ask Noor'}</span>
              </div>
            )}
            {!isCloser && chosen === null && (
              <div className="flex flex-col items-center gap-0.5 [@media(max-height:700px)]:gap-0.5">
                <button type="button" onClick={onSkip} aria-label={isAr ? 'تخطّي' : reel.language === 'fr' ? 'Passer' : 'Skip'} className={railBtn}>
                  <ChevronsDown className="w-5 h-5 [@media(max-height:700px)]:w-4 [@media(max-height:700px)]:h-4" />
                </button>
                <span className="max-w-[60px] text-center text-[10px] [@media(max-height:700px)]:text-[9px] font-black text-white/90 leading-tight">
                  {isAr ? 'تخطّي' : reel.language === 'fr' ? 'Passer' : 'Skip'}
                </span>
              </div>
            )}
          </div>
          
        </div>

        <audio
          ref={audioRef}
          controls={hasAudio}
          preload="none"
          className={hasAudio ? 'mt-3 w-full h-9' : 'hidden'}
          aria-label={isAr ? 'صوت مضموزيل نور' : 'Miss Noor audio'}
        />

        {/* Noor caption: her line is a short speech bubble over the stage */}
        <div className="flex items-end gap-2 mt-3">
          <div className="shrink-0 -mb-1"><NourCharacter state={noorState} outfit="arabic" size="sm" /></div>
          <div key={shownReaction} className={`flex-1 min-w-0 rounded-2xl rounded-bs-md bg-white text-slate-900 px-3.5 py-2.5 shadow-xl ${motion ? 'feed-pop' : ''}`}>
            <p className="text-[15px] font-bold leading-snug">
              {isReacting && chosen !== null ? '…' : shownReaction.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim()}
            </p>
            {(namedMisconception || offlineTeacher) && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {namedMisconception && (
                  <span className="text-[12px] font-black text-violet-700 bg-violet-100 px-2 py-0.5 rounded-lg">
                    {isAr ? 'عرفنا الغلطة' : reel.language === 'fr' ? 'Erreur identifiée' : 'Misconception named'}
                  </span>
                )}
                {offlineTeacher && (
                  <span className="text-[12px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg">
                    {isAr ? 'معلمة بدون إنترنت' : reel.language === 'fr' ? 'Maîtresse hors ligne' : 'Offline teacher'}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Answers: big tiles that pop in one by one */}
        {isQuestion && (
          <div className={`mt-3 ${compactOptions ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'} relative`}>
            {reel.options!.map((opt, i) => {
              const isChosen = chosen === i;
              const revealCorrect = chosen !== null && i === correctIndex;
              const revealWrong = isChosen && i !== correctIndex;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePick(i)}
                  disabled={chosen !== null}
                  style={motion ? { animationDelay: `${500 + i * 90}ms` } : undefined}
                  className={`relative w-full min-h-[56px] px-4 py-3 rounded-2xl text-start text-[16px] font-black flex items-center justify-between gap-2 ${motion ? 'feed-tile' : ''} ${
                    revealCorrect
                      ? 'bg-emerald-500 text-white ' + (motion ? 'feed-correct' : '')
                      : revealWrong
                      ? 'bg-rose-500 text-white ' + (motion ? 'feed-shake' : '')
                      : chosen !== null
                      ? 'bg-white/10 text-white/50 border-2 border-white/10'
                      : 'bg-white/95 text-slate-900 border-2 border-white active:scale-95 transition-transform'
                  }`}
                >
                  <span dir={/[\u0600-\u06FF]/.test(opt.text) ? 'rtl' : 'ltr'} className="flex-1 text-start">{opt.text}</span>
                  {revealCorrect && <Check className="w-5 h-5 shrink-0" />}
                  {revealWrong && <XIcon className="w-5 h-5 shrink-0" />}
                  {revealCorrect && motion && (
                    <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
                      {confetti.map((c, k) => (
                        <i key={k} className="feed-confetti" style={{ ['--dx' as string]: `${c.dx}px`, ['--dy' as string]: `${c.dy}px`, background: c.color, animationDelay: `${c.delay}ms` }} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
            {chosen !== null && chosen === correctIndex && xpPop && (
              <div className={`absolute -top-8 start-1/2 -translate-x-1/2 text-amber-300 font-black text-[18px] ${motion ? 'feed-xp' : ''}`}>
                +XP
              </div>
            )}
          </div>
        )}

        {isQuestion && chosen === null && voiceEnabled && (
          <div className="mt-3 flex items-center gap-3">
            <VoiceInputControl
              buttonSize="md"
              handsFree={handsFreeOn}
              listenSignal={handsFree.listenToken}
              onTranscriptConfirmed={handleSpokenAnswer}
              onTranscriptUnusable={() => dispatchHandsFree({ type: 'transcript_empty' })}
            />
            <span className="text-[13px] text-white/80">
              {micDenied
                ? isAr
                  ? 'الميكروفون مقفول. اختاري إجابتك من الأزرار.'
                  : reel.language === 'fr'
                  ? 'Le micro est désactivé. Choisis ta réponse avec les boutons.'
                  : 'The microphone is off. Choose your answer with the buttons.'
                : handsFreeOn
                ? isAr
                  ? 'قولي إجابتك بصوتك — أنا سامعاك'
                  : reel.language === 'fr'
                  ? 'Dis ta réponse à voix haute — je t’écoute'
                  : 'Say your answer out loud — I am listening'
                : isAr
                ? 'أو اضغطي المايك وقولي إجابتك'
                : reel.language === 'fr'
                ? 'Ou appuie sur le micro et réponds'
                : 'Or tap the mic and say your answer'}
            </span>
          </div>
        )}

        {isCloser && (
          <button type="button" onClick={onFinish} className="mt-4 min-h-[52px] px-4 py-3 rounded-2xl bg-orange-500 text-white text-[16px] font-black">
            {isAr ? 'خلصنا — نرجع للرئيسية' : reel.language === 'fr' ? 'Terminé — retour à l’accueil' : 'Done — back home'}
          </button>
        )}

        <div className="mt-3 text-[12px] text-white/70 flex items-start gap-1.5 pe-16">
          <BookOpen className="w-3 h-3 shrink-0 mt-0.5" />
          <span dir="auto" className="min-w-0 line-clamp-2">{reel.sourceLabel}</span>
        </div>
      </div>
      </div>
      <div className={`shrink-0 flex justify-center items-center transition-all ${hasMoreBelow ? 'h-9 min-h-[2.25rem] px-2' : 'h-0 overflow-hidden pointer-events-none'}`}>
        {hasMoreBelow && (
          <button
            type="button"
            onClick={handleScrollDown}
            aria-label={scrollCueLabel}
            className={`min-w-[44px] min-h-[36px] inline-flex items-center justify-center gap-1 rounded-full bg-slate-900/85 border border-white/25 px-3 py-1 text-[11px] font-black text-white/95 shadow-md backdrop-blur-sm ${
              motion ? 'animate-bounce' : ''
            }`}
          >
            <ChevronsDown className="w-3.5 h-3.5" />
            <span>{scrollCueLabel}</span>
          </button>
        )}
      </div>
    </section>
  );
};
