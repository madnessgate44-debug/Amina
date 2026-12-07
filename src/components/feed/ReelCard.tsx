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

import { STAGE_ROW_CLASSES, STAGE_ROW_QUIET_CLASSES, STAGE_CONTENT_CLASSES, STAGE_RAIL_CLASSES } from './stripLayout';
import { focusScrollDelta } from './focusClearance';
import { reelMediaFrameClasses } from './mediaFrameLayout';
import { REEL_SCROLL_BOTTOM_PAD, REEL_NAV_CLEARANCE } from './reelLayout';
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
import { Heart, Bookmark, Share2, Laugh, PartyPopper, ThumbsUp, Sparkles, Check, X as XIcon, BookOpen, Volume2, VolumeX, ChevronsDown } from 'lucide-react';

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

function formatDurationLabel(reel: Reel): string {
  const rawSec =
    typeof (reel as { durationSeconds?: number }).durationSeconds === 'number'
      ? (reel as { durationSeconds?: number }).durationSeconds!
      : typeof (reel as { durationSec?: number }).durationSec === 'number'
      ? (reel as { durationSec?: number }).durationSec!
      : 34;
  const totalSec = Math.max(1, Math.round(rawSec));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatCountDisplay(count: number, isAr: boolean): string {
  if (!isAr) return String(count);
  return String(count).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)] ?? d);
}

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
  const [chosen, setChosen] = useState(null as number | null);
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
  const [reaction, setReaction] = useState(null as string | null);
  // Emoji reaction: local to this card, no counts, not stored or shared.
  const [emoji, setEmoji] = useState(null as 'laugh' | 'wow' | 'like' | null);
  const [namedMisconception, setNamedMisconception] = useState(false);
  const [offlineTeacher, setOfflineTeacher] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const [bookmarkedLocal, setBookmarkedLocal] = useState(false);
  const [shareCount, setShareCount] = useState(12);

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
  const [handsFree, setHandsFree] = useState(() => initialHandsFreeState());
  const { settings: appSettings, savedItems, toggleLikeContent, setActiveTab } = useApp();
  const micDenied = appSettings.micPermissionStatus === 'denied';
  const handsFreeOn = handsFreeEnabled && voiceEnabled && !muted && handsFree.enabled && !micDenied;
  const dispatchHandsFree = (event: Parameters<typeof reduceHandsFree>[1]) =>
    setHandsFree((prev) => reduceHandsFree(prev, event));

  const existingSavedItem = React.useMemo(
    () => (savedItems || []).find((item) => item.sourceId === reel.id && item.type === 'reel'),
    [savedItems, reel.id]
  );
  const isLiked = Boolean(existingSavedItem?.isLiked);
  const isBookmarked = existingSavedItem
    ? existingSavedItem.collectionIds.length > 0 || bookmarkedLocal
    : bookmarkedLocal;

  const baseLikes = 128;
  const baseSaves = 45;
  const displayLikesCount = baseLikes + (isLiked ? 1 : 0);
  const displaySavesCount = baseSaves + (isBookmarked ? 1 : 0);

  const handleHeartPress = () => {
    void toggleLikeContent(reel.id, {
      type: 'reel',
      title: reel.hook,
      subject: reel.subjectName,
      snippet: reel.show,
    });
  };

  const handleBookmarkPress = () => {
    setBookmarkedLocal((prev) => !prev);
  };

  const handleSharePress = async () => {
    const shareText = reel.show ? `${reel.hook} — ${reel.show}` : reel.hook;
    const shareUrl = typeof window !== 'undefined' ? window.location.href : undefined;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: reel.hook,
          text: shareText,
          url: shareUrl,
        });
        setShareCount((c) => c + 1);
        return;
      }
    } catch {
      // Fall back to clipboard or count increment below.
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl ? `${shareText}\n${shareUrl}` : shareText);
      }
    } catch {
      // No-op fallback if clipboard is unavailable.
    }
    setShareCount((c) => c + 1);
  };

  // Noor's narration is a real audio element, not just a hidden player: the
  // child can replay her line, and the reel genuinely carries audio media.
  const audioRef = useRef(null as HTMLAudioElement | null);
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
  const hasArtwork = Boolean(mediaItem) || !isQuestion;
  const compactOptions = isQuestion && reel.options!.every((o) => o.text.length <= 22) && reel.options!.length <= 4;
  const motion = !reducedMotion;
  const words = reel.hook.split(/\s+/).filter(Boolean);
  const confetti = React.useMemo(
    () => Array.from({ length: 16 }, (_, k) => ({
      dx: Math.round(Math.cos((k / 16) * Math.PI * 2) * (70 + (k % 3) * 28)),
      dy: Math.round(Math.sin((k / 16) * Math.PI * 2) * (70 + (k % 3) * 28)) - 20,
      color: ['#fbbf24', '#34d399', '#e8923e', '#38bdf8', '#f472b6'][k % 5],
      delay: (k % 4) * 30,
    })),
    []
  );
  const railCircleBtn =
    'w-12 h-12 rounded-full bg-[#2a1b11]/80 backdrop-blur-md text-white flex items-center justify-center border border-white/15';

  const sectionRef = useRef(null as HTMLDivElement | null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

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
  const screenTitle = isAr ? 'اكتشف' : language === 'fr' ? 'Découvertes' : 'Discoveries';
  const durationLabel = formatDurationLabel(reel);
  const metaChipText = isAr
    ? `${reel.subjectName} • ${formatCountDisplay(Number(durationLabel.split(':')[0]), true)}:${formatCountDisplay(Number(durationLabel.split(':')[1]), true)}`
    : `${reel.subjectName} • ${durationLabel}`;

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
      className="h-full snap-start relative text-white flex flex-col overflow-hidden"
      style={{ paddingBottom: REEL_NAV_CLEARANCE }}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, #4a3020 0%, #2e1d12 55%, #1d130c 100%)' }}
      />
      {!hasArtwork && (
        <img
          src="/noor/cut/portrait.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-44 end-4 h-40 w-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1a100a]/80 via-[#1a100a]/35 to-[#1a100a]/40 pointer-events-none"
      />

      <div
        ref={sectionRef}
        className="relative z-10 flex-1 min-h-0 overflow-y-auto"
        onFocusCapture={(e) => {
          const container = e.currentTarget;
          const delta = focusScrollDelta(container.getBoundingClientRect(), (e.target as HTMLElement).getBoundingClientRect());
          if (delta) container.scrollBy({ top: delta });
        }}
      >
        <div className="pointer-events-none sticky top-0 z-20 flex justify-center pt-3 pb-2 bg-gradient-to-b from-[#1a100a] via-[#1a100a]/90 to-transparent">
          <h1
            className="text-lg font-extrabold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
          >
            {screenTitle}
          </h1>
        </div>

        <div className={`relative z-10 max-w-md mx-auto w-full min-h-full flex flex-col justify-between px-4 pt-2 ${REEL_SCROLL_BOTTOM_PAD}`}>
          {/* Middle stage: media, rail, caption, reaction row, and quiz/answer controls */}
          <div className="my-auto flex flex-col">
            <div key={reel.id} className={`${hasArtwork ? STAGE_ROW_CLASSES : STAGE_ROW_QUIET_CLASSES} ${motion ? 'feed-rise' : ''}`}>
              <div className={STAGE_CONTENT_CLASSES}>
                <div className={`${motion ? 'feed-pop' : ''}`} style={motion ? { animationDelay: '350ms' } : undefined}>
                  {!hasArtwork ? (
                    /* A question whose concept has no picture yet: Noor stands in the
                       media slot, above her line, instead of half a screen of empty
                       stage with her portrait stranded behind the answers. */
                    <img
                      src="/noor/cut/portrait.png"
                      alt=""
                      aria-hidden="true"
                      className="mx-auto h-40 w-auto max-w-none object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)]"
                      style={{ maskImage: 'linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.35) 86%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.35) 86%, transparent 100%)' }}
                    />
                  ) : (
                  <div className={reelMediaFrameClasses(Boolean(mediaItem))}>
                    {mediaItem ? (
                      <ReelMedia item={mediaItem} language={language} isAr={isAr} reducedMotion={reducedMotion} className="!mt-0 !border-0 !rounded-none" />
                    ) : (
                      <ReelVisual reel={reel} isAr={isAr} reducedMotion={reducedMotion} className="!mt-0 !border-0 !rounded-none !bg-transparent" />
                    )}
                  </div>
                  )}
                </div>
              </div>

              {/* Action rail: end side in LTR, start side in RTL via logical layout */}
              <div className={`${STAGE_RAIL_CLASSES} items-center gap-3.5`}>
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={handleHeartPress}
                    aria-pressed={isLiked}
                    aria-label={isAr ? 'إعجاب' : language === 'fr' ? "J'aime" : 'Like'}
                    className={railCircleBtn}
                  >
                    <Heart
                      className="w-5 h-5 text-white"
                      strokeWidth={2}
                      fill={isLiked ? '#e8923e' : 'none'}
                    />
                  </button>
                  <span className="text-xs font-semibold text-white tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                    {formatCountDisplay(displayLikesCount, isAr)}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={handleBookmarkPress}
                    aria-pressed={isBookmarked}
                    aria-label={isAr ? 'حفظ' : language === 'fr' ? 'Enregistrer' : 'Bookmark'}
                    className={railCircleBtn}
                  >
                    <Bookmark
                      className="w-5 h-5 text-white"
                      strokeWidth={2}
                      fill={isBookmarked ? '#e8923e' : 'none'}
                    />
                  </button>
                  <span className="text-xs font-semibold text-white tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                    {formatCountDisplay(displaySavesCount, isAr)}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={handleSharePress}
                    aria-label={isAr ? 'مشاركة' : language === 'fr' ? 'Partager' : 'Share'}
                    className={railCircleBtn}
                  >
                    <Share2 className="w-5 h-5 text-white" strokeWidth={2} />
                  </button>
                  <span className="text-xs font-semibold text-white tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                    {formatCountDisplay(shareCount, isAr)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('companion')}
                  aria-label={isAr ? 'كلمي نور' : language === 'fr' ? 'Parler à Noor' : 'Talk to Noor'}
                  className="relative w-11 h-11 rounded-full ring-1 ring-white bg-[#2a1b11]/80 shrink-0 shadow-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8923e]"
                >
                  <span className="block w-full h-full rounded-full overflow-hidden">
                    <img
                      src="/noor/cut/portrait.png"
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 end-0.5 w-3 h-3 rounded-full bg-[#e8923e] ring-2 ring-[#2a1b11]"
                  />
                </button>
              </div>
            </div>

            <audio
              ref={audioRef}
              controls={hasAudio}
              preload="none"
              className={hasAudio ? 'mt-3 w-full h-9' : 'hidden'}
              aria-label={isAr ? 'صوت مادموزيل نور' : 'Miss Noor audio'}
            />

            {/* Noor caption & reaction strip */}
            <div className="flex items-end gap-2.5 mt-3">
              {hasArtwork && (
                <div className="shrink-0 -mb-1">
                  <NourCharacter state={noorState} outfit="arabic" size="sm" />
                </div>
              )}
              <div
                key={shownReaction}
                className={`flex-1 min-w-0 rounded-2xl rounded-bs-md bg-[#fff7e8] border border-[#ead9bd] text-slate-900 px-3.5 py-2.5 shadow-lg ${motion ? 'noor-caption-enter' : ''}`} style={motion ? { animationDelay: '400ms' } : undefined}
              >
                <p className="text-sm font-bold leading-snug text-slate-900">
                  {isReacting && chosen !== null ? '…' : shownReaction.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim()}
                </p>
                {(namedMisconception || offlineTeacher) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {namedMisconception && (
                      <span className="text-xs font-bold text-[#8a4a12] bg-[#ffe9c9] border border-[#e8923e]/50 px-2 py-0.5 rounded-full">
                        {isAr ? 'عرفنا الغلطة' : reel.language === 'fr' ? 'Erreur identifiée' : 'Misconception named'}
                      </span>
                    )}
                    {offlineTeacher && (
                      <span className="text-xs font-bold text-slate-800 bg-[#f2e6cf] border border-[#ead9bd] px-2 py-0.5 rounded-full">
                        {isAr ? 'معلمة بدون إنترنت' : reel.language === 'fr' ? 'Maîtresse hors ligne' : 'Offline teacher'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Reaction & utility row: preserves laugh/wow/like, voice mute, ask Noor, and skip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-full bg-[#2a1b11]/80 backdrop-blur-md border border-white/15 p-1"
                data-testid="emoji-reactions"
              >
                {(
                  [
                    ['laugh', Laugh, isAr ? 'ضحك' : language === 'fr' ? 'Rire' : 'Laugh'],
                    ['wow', PartyPopper, isAr ? 'واو' : language === 'fr' ? 'Waouh' : 'Wow'],
                    ['like', ThumbsUp, isAr ? 'إعجاب' : language === 'fr' ? "J'aime" : 'Like'],
                  ] as const
                ).map(([em, Icon, label]) => {
                  const active = emoji === em;
                  return (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setEmoji((cur) => (cur === em ? null : em))}
                      aria-pressed={active}
                      aria-label={label}
                      className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white ${
                        active ? 'bg-[#e8923e] text-slate-950' : 'hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2} />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {voiceEnabled && (
                  <button
                    type="button"
                    aria-label={
                      muted
                        ? isAr
                          ? 'تشغيل صوت نور'
                          : language === 'fr'
                          ? 'Activer la voix'
                          : 'Unmute Noor'
                        : isAr
                        ? 'كتم صوت نور'
                        : language === 'fr'
                        ? 'Couper la voix'
                        : 'Mute Noor'
                    }
                    onClick={() => {
                      setMuted((m) => {
                        if (!m) voiceService.cancelSpeech();
                        return !m;
                      });
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#2a1b11]/80 backdrop-blur-md border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    {muted ? <VolumeX className="w-4 h-4" strokeWidth={2} /> : <Volume2 className="w-4 h-4" strokeWidth={2} />}
                    <span>{isAr ? 'الصوت' : language === 'fr' ? 'Voix' : 'Voice'}</span>
                  </button>
                )}

                {!isCloser && (
                  <button
                    type="button"
                    onClick={onTeachMore}
                    aria-label={isAr ? 'علّمني أكتر' : reel.language === 'fr' ? 'Explique-moi plus' : 'Teach me more'}
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#2a1b11]/85 backdrop-blur-md border border-[#e8923e]/60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-[#e8923e]" strokeWidth={2} />
                    <span>{isAr ? 'اسأل نور' : reel.language === 'fr' ? 'Demander à Noor' : 'Ask Noor'}</span>
                  </button>
                )}

                {!isCloser && chosen === null && (
                  <button
                    type="button"
                    onClick={onSkip}
                    aria-label={isAr ? 'تخطّي' : reel.language === 'fr' ? 'Passer' : 'Skip'}
                    className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#2a1b11]/80 backdrop-blur-md border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <ChevronsDown className="w-4 h-4" strokeWidth={2} />
                    <span>{isAr ? 'تخطّي' : reel.language === 'fr' ? 'Passer' : 'Skip'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Answers: dark navy chips, white bold labels, orange accents */}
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
                      className={`relative w-full min-h-[56px] px-4 py-3 rounded-2xl text-start text-[15px] font-bold flex items-center justify-between gap-2 backdrop-blur-md ${motion ? 'feed-tile' : ''} ${
                        revealCorrect
                          ? 'bg-[#e8923e] text-slate-950 border-2 border-[#e8923e] ' + (motion ? 'feed-correct' : '')
                          : revealWrong
                          ? 'bg-rose-100 text-rose-950 border-2 border-rose-400 ' + (motion ? 'feed-shake' : '')
                          : chosen !== null
                          ? 'bg-[#fff7e8]/60 text-slate-500 border border-[#ead9bd]'
                          : 'bg-[#fff7e8] text-slate-900 border border-[#ead9bd] hover:border-[#e8923e]'
                      }`}
                    >
                      <span dir={/[\u0600-\u06FF]/.test(opt.text) ? 'rtl' : 'ltr'} className="flex-1 text-start">
                        {opt.text}
                      </span>
                      {revealCorrect && <Check className="w-5 h-5 shrink-0" strokeWidth={2.5} />}
                      {revealWrong && <XIcon className="w-5 h-5 shrink-0 text-rose-700" strokeWidth={2.5} />}
                      {revealCorrect && motion && (
                        <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
                          {confetti.map((c, k) => (
                            <i
                              key={k}
                              className="feed-confetti"
                              style={{
                                ['--dx' as string]: `${c.dx}px`,
                                ['--dy' as string]: `${c.dy}px`,
                                background: c.color,
                                animationDelay: `${c.delay}ms`,
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
                {chosen !== null && chosen === correctIndex && xpPop && (
                  <div className={`absolute -top-8 start-1/2 -translate-x-1/2 text-[#e8923e] font-extrabold text-[18px] ${motion ? 'feed-xp' : ''}`}>
                    +XP
                  </div>
                )}
              </div>
            )}

            {isQuestion && chosen === null && voiceEnabled && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#2a1b11]/80 backdrop-blur-md border border-white/15 px-3 py-2">
                <VoiceInputControl
                  buttonSize="md"
                  handsFree={handsFreeOn}
                  listenSignal={handsFree.listenToken}
                  onTranscriptConfirmed={handleSpokenAnswer}
                  onTranscriptUnusable={() => dispatchHandsFree({ type: 'transcript_empty' })}
                />
                <span className="text-[13px] text-white/85">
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
              <button
                type="button"
                onClick={onFinish}
                className="mt-4 min-h-[52px] px-4 py-3 rounded-2xl bg-[#e8923e] text-slate-950 text-[16px] font-extrabold"
              >
                {isAr ? 'خلصنا — نرجع للرئيسية' : reel.language === 'fr' ? 'Terminé — retour à l’accueil' : 'Done — back home'}
              </button>
            )}
          </div>

          {/* Bottom-anchored info block: subject-duration chip, bold title, max-2-line subtitle */}
          <div className="w-full text-start mt-6 mb-3">
            <div className="mb-2 flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center rounded-full bg-[#2a1b11]/85 backdrop-blur-md border border-white/10 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                {metaChipText}
              </span>
              {reasonText && (
                <span className="inline-flex items-center rounded-full bg-[#2a1b11]/80 backdrop-blur-md border border-[#e8923e]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#e8923e]">
                  {reasonText}
                </span>
              )}
            </div>

            <h2
              dir="auto"
              className="w-full text-start text-2xl font-extrabold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
              aria-label={reel.hook}
            >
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

            {reel.show && reel.show !== reel.hook && (
              <p
                className={`w-full text-start text-sm text-white/85 mt-1.5 leading-relaxed line-clamp-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] ${motion ? 'feed-fade' : ''}`}
                style={motion ? { animationDelay: `${200 + words.length * 70}ms` } : undefined}
              >
                {reel.show}
              </p>
            )}

            <div className="mt-2.5 text-xs text-white/75 flex items-start gap-1.5 pe-16">
              <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#e8923e]" strokeWidth={2} />
              <span dir="auto" className="min-w-0 text-[11px] leading-snug line-clamp-3">{reel.sourceLabel}</span>
              <SaveLikeButton
                sourceId={reel.id}
                type="reel"
                title={reel.hook}
                subject={reel.subjectName}
                snippet={reel.show}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`relative z-10 shrink-0 flex justify-center items-center ${
          hasMoreBelow ? 'h-9 min-h-[2.25rem] px-2' : 'h-0 overflow-hidden pointer-events-none'
        }`}
      >
        {hasMoreBelow && (
          <button
            type="button"
            onClick={handleScrollDown}
            aria-label={scrollCueLabel}
            className="min-w-[44px] min-h-[36px] inline-flex items-center justify-center gap-1 rounded-full bg-[#2a1b11]/85 border border-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-md"
          >
            <ChevronsDown className="w-3.5 h-3.5 text-[#e8923e]" strokeWidth={2} />
            <span>{scrollCueLabel}</span>
          </button>
        )}
      </div>
    </section>
  );
};
