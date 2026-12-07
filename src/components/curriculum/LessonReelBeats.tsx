/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The lesson page as a reel, beat by beat.
 *
 * The child sees scenes, not text boxes: each beat is a board, Miss Noor in
 * the scene, and the one line she says. Beats come from the existing reel
 * engine, so every scene is built from real curriculum fields.
 *
 * Drawn art drops in without code changes:
 *   /noor/board/<lessonId>-<beat>.webp   a drawn board frame for that beat
 *   /noor/board/<shot.boardAr>            that shot's Arabic plate, when it names one
 *   /noor/full/<pose>.webp               the full-figure Noor still
 *   /noor/full/beat-<n>.webp             the still for shot n of a storyboard
 * When a file is absent the beat falls back to the typographic board and the
 * approved cut bust, so the page never breaks on missing art.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { Reel, ReelKind } from '../../types/reel';
import { buildReelsForConcept, isValidReel, sourceLabelFor } from '../../services/reels/reelGenerator';
import { STORYBOARD_BY_LESSON, Storyboard } from '../../data/storyboards/roundingStoryboard';
import { Language } from '../../types';
import { displayName } from '../../utils/displayName';
import { AnimatedBoard, StageBackdrop, boardNumber } from './board/AnimatedBoard';

/** Which Noor pose belongs to each beat. Poses are the approved cutouts. */
const POSE_FOR_KIND: Record<ReelKind, string> = {
  hook_question: 'curious',
  story_analogy: 'normal',
  vocab_flash: 'talking',
  spot_the_mistake: 'curious',
  quick_choice: 'curious',
  teach_card: 'talking',
  win_closer: 'proud',
  treasure_hunt: 'encouraging',
};

const Figure: React.FC<{ pose: string; onTap: () => void; ariaLabel: string }> = ({ pose, onTap, ariaLabel }) => {
  const [fullBodyMissing, setFullBodyMissing] = useState(false);
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={ariaLabel}
      className="absolute -bottom-1 left-1/2 h-[186px] w-auto -translate-x-1/2 cursor-pointer"
    >
      <img
        src={fullBodyMissing ? `/noor/cut/${pose}.png` : `/noor/full/${pose}.png`}
        onError={() => setFullBodyMissing(true)}
        alt=""
        className="h-full w-auto object-contain"
        style={{
          maskImage: 'linear-gradient(to bottom, #000 92%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 92%, transparent 100%)',
        }}
      />
    </button>
  );
};

const Progress: React.FC<{ count: number; isAr: boolean; isFr: boolean; onOpenReel: () => void }> = ({
  count,
  isAr,
  isFr,
  onOpenReel,
}) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-1">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all ${i === 0 ? 'w-5 bg-[#D98E4F]' : 'w-1.5 bg-white/25'}`}
        />
      ))}
    </div>
    <button
      type="button"
      onClick={onOpenReel}
      title={isAr ? 'شغّلي الريل كامل' : isFr ? 'Lire le reel en entier' : 'Play the full reel'}
      className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:bg-white/10"
    >
      <Play className="w-3 h-3" />
      <span>{isAr ? 'الريل' : 'Reel'}</span>
    </button>
  </div>
);

const STAGE_CSS = `
@keyframes noorWalkBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-1.6%); } }
.noor-walking { animation: noorWalkBob 0.36s ease-in-out 3; }
@keyframes noorDriftIn { from { transform: scale(1.02) translate3d(0.6%, 0.5%, 0); } to { transform: scale(1.075) translate3d(-0.9%, -0.7%, 0); } }
@keyframes noorDriftOut { from { transform: scale(1.07) translate3d(-0.8%, -0.5%, 0); } to { transform: scale(1.02) translate3d(0.7%, 0.6%, 0); } }
@media (prefers-reduced-motion: reduce) {
  .noor-walking { animation: none; }
  .noor-stage-move, .noor-stage-fade { transition-duration: 1ms !important; }
  .noor-stage-drift { animation: none !important; }
}
`;

const MOVE_MS = 1100;

/**
 * The drawn storyboard as one continuous scene. The room stays put: the board
 * frame cross-fades from shot to shot, and Miss Noor travels between her
 * marks (close-up, then out to the board, then along it) instead of cutting.
 * While she moves she bobs, so a change of place reads as a walk. Her pose
 * cross-fades on arrival. Playback runs on its own and can be paused or
 * jumped; a missing still never breaks the scene.
 */
const StoryboardStage: React.FC<{
  lesson: OfficialCurriculumLesson;
  storyboard: Storyboard;
  language: Language;
  isAr: boolean;
  isFr: boolean;
  onSpeak: (text: string) => void;
  onOpenReel: () => void;
  studentName: string;
}> = ({ lesson, storyboard, language, isAr, isFr, onSpeak, onOpenReel, studentName }) => {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [moving, setMoving] = useState(false);
  const [stillMissing, setStillMissing] = useState<Record<number, boolean>>({});
  const [screenMissing, setScreenMissing] = useState<Record<number, boolean>>({});
  const [clipFailed, setClipFailed] = useState<Record<number, boolean>>({});
  const [audioStarted, setAudioStarted] = useState(false);
  const [mountedClips, setMountedClips] = useState<number[]>([0]);
  const [clipClock, setClipClock] = useState(0);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const sourceLabel = useMemo(() => sourceLabelFor(lesson, language), [lesson, language]);

  const lineOf = (i: number): string => {
    const s = storyboard[i];
    const raw = isAr ? s.lineAr : isFr ? s.lineFr : s.lineEn;
    return raw.split('{name}').join(displayName(studentName, language));
  };
  const line = lineOf(idx);
  const shot = storyboard[idx];

  /** The acted clip for a shot in this app language, when the storyboard has one. */
  const clipSrc = (i: number): string | null => {
    const name = storyboard[i]?.clips?.[language];
    return name ? `/noor/clips/${name}` : null;
  };
  const clipMode = Boolean(clipSrc(idx)) && !clipFailed[idx];
  // The Arabic clips are all on the glass panel plate with the panel empty, so
  // in Arabic the numeral and the count go inside the panel, big and centred.
  // The board is the subject: it covers the glass and a little more, so the
  // panel leads and the clip is the room behind it.
  const PANEL = { left: 4.7, top: 11.2, width: 60.5, height: 58.0 };
  const arClip = isAr && clipMode;
  const surfaceRect = arClip ? PANEL : shot.surface;
  const shotBaked = Boolean(shot.baked) && !isAr;
  const windowOf = arClip && shot.countWindowAr ? shot.countWindowAr : shot.countWindow;
  /**
   * How the board is presented: on the smart screen in the room, out in space,
   * or floating in the scene with no board at all. The storyboard decides; a
   * `?board=` query lets the same beat be shown all three ways for review.
   */
  const boardMode: 'ambient' | 'room' | 'space' = (() => {
    const asked = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('board') : null;
    if (asked === 'space' || asked === 'ambient' || asked === 'room') return asked;
    return storyboard[idx]?.presentation || 'room';
  })();
  const screenSrc = `/noor/board/screen-${lesson.id}-${idx + 1}.webp`;

  // Walk bob for the length of each move.
  useEffect(() => {
    setClipClock(0);
    setMoving(true);
    const t = window.setTimeout(() => setMoving(false), MOVE_MS);
    return () => window.clearTimeout(t);
  }, [idx]);

  // Only the current clip and the one before it stay mounted: the cross-fade
  // needs both frames, and the page must never pull all ten clips at once.
  useEffect(() => {
    setMountedClips((prev) => (prev.includes(idx) ? prev : [...prev.slice(-1), idx]));
  }, [idx]);

  // A clip carries its beat: it waits for one tap, plays, and hands over to the
  // next shot when it ends.
  useEffect(() => {
    const v = videoRefs.current[idx];
    if (!clipMode || !v) return;
    if (playing && audioStarted) void v.play().catch(() => undefined);
    else v.pause();
  }, [idx, playing, audioStarted, clipMode, mountedClips]);

  const advance = () => {
    if (idx >= storyboard.length - 1) {
      setPlaying(false);
      return;
    }
    setIdx((n) => n + 1);
  };

  const startSound = () => {
    setAudioStarted(true);
    setPlaying(true);
  };

  // Reading time for the line, only where no clip is playing.
  useEffect(() => {
    if (clipMode || !playing) return undefined;
    if (idx >= storyboard.length - 1) {
      const stop = window.setTimeout(() => setPlaying(false), 4500);
      return () => window.clearTimeout(stop);
    }
    const ms = Math.min(9000, Math.max(4800, 2600 + line.length * 70));
    const t = window.setTimeout(() => setIdx((n) => n + 1), ms);
    return () => window.clearTimeout(t);
  }, [idx, playing, line, storyboard.length, clipMode]);

  const left = shot.figureLeftPct ?? (shot.side === 'left' ? 18 : shot.side === 'right' ? 82 : 50);
  const ease = 'cubic-bezier(0.45, 0.05, 0.25, 1)';

  return (
    <div className="space-y-3 animate-in fade-in duration-200">
      <style>{STAGE_CSS}</style>
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center gap-1 pe-3">
          {storyboard.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}/${storyboard.length}`}
              onClick={() => {
                setIdx(i);
                startSound();
              }}
              className="flex h-4 flex-1 items-center"
            >
              <span className={`h-1.5 w-full rounded-full transition-colors ${i === idx ? 'bg-[#D98E4F]' : i < idx ? 'bg-white/50' : 'bg-white/20'}`} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenReel}
          title={isAr ? 'شغّلي الريل كامل' : isFr ? 'Lire le reel en entier' : 'Play the full reel'}
          className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:bg-white/10"
        >
          <Play className="w-3 h-3" />
          <span>{isAr ? 'الريل' : 'Reel'}</span>
        </button>
      </div>

      <section
        data-testid="lesson-beat"
        data-shot={idx + 1}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b1a2b]"
      >
        <div
          className="relative w-full overflow-hidden bg-gradient-to-b from-[#0d3b34] to-[#08251f]"
          style={{ aspectRatio: '9 / 16', width: '76%', maxHeight: '64vh', marginLeft: 'auto', marginRight: 'auto', containerType: 'inline-size' }}
        >
          <StageBackdrop mode={boardMode} />
          {/* The acted clip: Miss Noor plays the beat on the space set, with the
              left half of the frame left clear for the board below. */}
          {mountedClips.map((i) => {
            const src = clipSrc(i);
            if (!src || clipFailed[i]) return null;
            return (
              <video
                key={`clip-${i}`}
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                src={src}
                playsInline
                disableRemotePlayback
                controlsList="nodownload nofullscreen noremoteplayback"
                muted={false}
                preload={i === idx ? 'auto' : 'metadata'}
                className="noor-stage-fade absolute inset-0 h-full w-full object-cover"
                style={{
                  objectPosition: 'right center',
                  opacity: i === idx ? 1 : 0,
                  transition: 'opacity 700ms ease-in-out',
                }}
                onLoadedData={(e) => {
                  // Frame 0 of some clips carries a stray card; start a hair in.
                  if (e.currentTarget.currentTime < 0.04) e.currentTarget.currentTime = 0.04;
                }}
                onTimeUpdate={(e) => {
                  if (i === idx) setClipClock(e.currentTarget.currentTime);
                }}
                onError={() => setClipFailed((prev) => ({ ...prev, [i]: true }))}
                onEnded={() => {
                  if (i === idx) advance();
                }}
              />
            );
          })}

          {/* The clip is the room, not the lesson: a scrim pushes the galaxy back
              so the counting on the panel is what the eye lands on first. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(78% 62% at 38% 40%, rgba(6,8,16,0.10) 0%, rgba(6,8,16,0.48) 62%, rgba(6,8,16,0.70) 100%)',
            }}
          />

          {/* Over the clip, the board is drawn where she left room for it: the
              digits stay exact because they are ours, not the video's. */}
          {clipMode && !isAr && !screenMissing[idx] && (
            <img
              src={screenSrc}
              alt=""
              onError={() => setScreenMissing((prev) => ({ ...prev, [idx]: true }))}
              className="noor-stage-drift pointer-events-none absolute"
              style={{
                left: '4%',
                top: '19%',
                width: '58%',
                borderRadius: '18px',
                boxShadow: '0 0 26px rgba(72, 224, 208, 0.35)',
                animation: 'noorDriftIn 11s ease-out both',
              }}
            />
          )}
          {/* The glass is drawn in perspective, so the words sit on its optical
              centre and stay narrower than the rim: the lean never shows up as
              text drifting off the panel. */}
          {clipMode && shot.scene && shot.scene.kind === 'text' && !shotBaked && surfaceRect && (
            <div
              className="pointer-events-none absolute flex items-center justify-center"
              style={{
                left: `${surfaceRect.left}%`,
                top: `${surfaceRect.top}%`,
                width: `${surfaceRect.width}%`,
                height: `${surfaceRect.height}%`,
              }}
            >
              {arClip && shot.scene.kind === 'text' && !shot.scene.valueAr && shot.scene.ar ? (
                <span
                  dir="rtl"
                  style={{
                    font: "900 6.4cqw/1.6 'Cairo', 'Tajawal', system-ui, sans-serif",
                    color: '#f7fbff',
                    textAlign: 'center',
                    whiteSpace: 'pre-line',
                    textShadow: '0 2px 18px rgba(72,224,208,0.55), 0 1px 2px rgba(0,0,0,0.55)',
                  }}
                >
                  {shot.scene.ar}
                </span>
              ) : (
              <span
                style={{
                  font: `900 ${Math.min(25, 44 / (0.55 * Math.max(1, (shot.scene.kind === 'text' ? (language === 'ar' ? shot.scene.valueAr : language === 'fr' ? shot.scene.valueFr : shot.scene.valueEn) || '' : '').length)))}cqw/1 'Cairo', 'Tajawal', system-ui, sans-serif`,
                  color: '#f7fbff',
                  textShadow: '0 2px 18px rgba(72,224,208,0.55), 0 1px 2px rgba(0,0,0,0.55)',
                  whiteSpace: 'nowrap',
                }}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                {shot.scene.kind === 'text'
                  ? language === 'ar'
                    ? shot.scene.valueAr || ''
                    : language === 'fr'
                      ? shot.scene.valueFr || ''
                      : shot.scene.valueEn || ''
                  : ''}
              </span>
              )}
            </div>
          )}
          {(!clipMode || (isAr && shot.scene?.kind === 'count')) && shot.scene && !shotBaked && surfaceRect && (
            <div
              className="absolute"
              style={{
                left: `${surfaceRect.left}%`,
                top: `${surfaceRect.top}%`,
                width: `${surfaceRect.width}%`,
                height: `${surfaceRect.height}%`,
              }}
            >
              <AnimatedBoard
                scene={shot.scene}
                mode={clipMode ? 'ambient' : boardMode}
                language={language}
                playing={clipMode ? audioStarted && playing : playing}
                sceneKey={idx}
                clock={clipMode ? clipClock : null}
                countWindow={windowOf}
              />
            </div>
          )}

          {!clipMode && (
          <div
            className="noor-stage-move absolute -translate-x-1/2"
            style={{
              left: `${left}%`,
              height: `${shot.figureHeightPct}%`,
              bottom: `${shot.figureBottomPct}%`,
              aspectRatio: '420 / 728',
              transition: `left ${MOVE_MS}ms ${ease}, height ${MOVE_MS}ms ${ease}, bottom ${MOVE_MS}ms ${ease}`,
            }}
          >
            <button
              type="button"
              onClick={() => onSpeak(line)}
              aria-label={isAr ? 'اسمعي نور تاني' : isFr ? 'Réécouter Miss Noor' : 'Hear Miss Noor again'}
              className={`relative block h-full w-full cursor-pointer ${moving ? 'noor-walking' : ''}`}
            >
              {storyboard.map((s, i) => {
                const still = s.stillIndex ?? i + 1;
                return stillMissing[i] ? null : (
                  <img
                    key={`still-${i}`}
                    src={`/noor/full/beat-${still}.webp`}
                    alt=""
                    onError={() => setStillMissing((prev) => ({ ...prev, [i]: true }))}
                    className="noor-stage-fade absolute inset-0 h-full w-full max-w-none object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
                    style={{
                      opacity: i === idx ? 1 : 0,
                      transform: s.flip ? 'scaleX(-1)' : undefined,
                      transition: 'opacity 450ms ease-in-out',
                    }}
                  />
                );
              })}
            </button>
          </div>
          )}

          {clipMode && !audioStarted && (
            <button
              type="button"
              onClick={startSound}
              aria-label={isAr ? 'شغّلي الريل بالصوت' : isFr ? 'Lire le reel avec le son' : 'Play the reel with sound'}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/30"
            >
              <span className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur">
                <Play className="h-4 w-4" />
                <span>{isAr ? 'ابدئي مع نور' : isFr ? 'Commence avec Miss Noor' : 'Start with Miss Noor'}</span>
              </span>
            </button>
          )}

          {/* The app's own beat chip. It was Latin digits, so an Arabic child saw
              a second counter in the wrong script beside the board's count. */}
          <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white/85">
            {boardNumber(idx + 1, language)}/{boardNumber(storyboard.length, language)}
          </span>
        </div>

        <div className="space-y-1.5 px-4 pb-4 pt-3">
          <p key={idx} className="min-h-[2.75rem] text-sm font-bold leading-relaxed text-slate-100 animate-in fade-in duration-500" dir={isAr ? 'rtl' : 'ltr'}>
            {line}
          </p>
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[10px] font-semibold text-slate-300" dir={isAr ? 'rtl' : 'ltr'}>
              {sourceLabel}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (playing) setPlaying(false);
                  else startSound();
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-slate-200"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? (isAr ? 'إيقاف' : isFr ? 'Pause' : 'Pause') : isAr ? 'شغّلي' : isFr ? 'Lecture' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSpeak(line)}
                className="flex items-center gap-1 text-[11px] font-bold text-[#f0b27a]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'اسمعيها' : isFr ? 'Écouter' : 'Listen'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const LessonReelBeats: React.FC<{
  lesson: OfficialCurriculumLesson;
  language: Language;
  isAr: boolean;
  isFr: boolean;
  onSpeak: (text: string) => void;
  onOpenReel: () => void;
  studentName: string;
}> = ({ lesson, language, isAr, isFr, onSpeak, onOpenReel, studentName }) => {
  const beats = useMemo<Reel[]>(() => {
    const out: Reel[] = [];
    for (const concept of lesson.concepts || []) {
      for (const reel of buildReelsForConcept(lesson, concept, language, { reason: 'today_lesson' })) {
        if (isValidReel(reel)) out.push(reel);
      }
    }
    return out;
  }, [lesson, language]);

  // A board shows the thing, not a paragraph. When the engine's cue is a full
  // sentence, the board carries the concept's name and Noor's line carries the
  // sentence, so nothing on the board reads like a text box.
  const conceptTitleById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of lesson.concepts || []) {
      map[c.id] = (isAr ? c.titleAr : isFr ? c.titleFr || c.titleEn : c.titleEn) || c.titleAr || '';
    }
    return map;
  }, [lesson, isAr, isFr]);

  const boardText = (beat: Reel): string => {
    const cue = (beat.show || '').trim();
    const title = conceptTitleById[beat.conceptId] || '';
    if (cue.length > 42 && title) return title;
    return cue || title;
  };

  const [sceneMissing, setSceneMissing] = useState<Record<number, boolean>>({});

  const storyboard = STORYBOARD_BY_LESSON[lesson.id];
  if (storyboard && storyboard.length) {
    return (
      <StoryboardStage
        lesson={lesson}
        storyboard={storyboard}
        language={language}
        isAr={isAr}
        isFr={isFr}
        onSpeak={onSpeak}
        onOpenReel={onOpenReel}
        studentName={studentName}
      />
    );
  }

  if (!beats.length) return null;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <Progress count={beats.length} isAr={isAr} isFr={isFr} onOpenReel={onOpenReel} />

      {beats.map((beat, beatIndex) => {
        const pose = POSE_FOR_KIND[beat.kind] || 'normal';
        const sceneSrc = `/noor/board/${lesson.id}-${beatIndex + 1}.webp`;
        const hasScene = !sceneMissing[beatIndex];
        return (
          <section
            key={beat.id}
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b1a2b]"
            data-testid="lesson-beat"
          >
            {/* The scene: a drawn board when the art exists, otherwise the cue. */}
            <div className="relative min-h-[248px] overflow-hidden bg-gradient-to-b from-[#0d3b34] to-[#08251f] px-4 pt-4 pb-6">
              {hasScene && (
                <img
                  src={sceneSrc}
                  alt=""
                  onError={() => setSceneMissing((prev) => ({ ...prev, [beatIndex]: true }))}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="relative flex min-h-[84px] items-center justify-center rounded-2xl border border-[#e8d9b8]/25 bg-[#0a2f2a]/60 px-3 py-3 text-center">
                <p className="text-lg font-black leading-snug text-[#f3e6c8]" dir={isAr ? 'rtl' : 'ltr'}>
                  {boardText(beat)}
                </p>
              </div>

              <Figure
                pose={pose}
                onTap={() => onSpeak(beat.noorLine)}
                ariaLabel={isAr ? 'اسمعي نور تاني' : isFr ? 'Réécouter Miss Noor' : 'Hear Miss Noor again'}
              />
            </div>

            {/* What she says */}
            <div className="space-y-1.5 px-4 pb-4 pt-2">
              <p className="text-sm font-bold leading-relaxed text-slate-100" dir={isAr ? 'rtl' : 'ltr'}>
                {beat.noorLine}
              </p>
              {beat.options && beat.options.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {beat.options.map((opt, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-slate-200"
                    >
                      {opt.text}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[10px] font-semibold text-slate-300">{beat.sourceLabel}</span>
                <button
                  type="button"
                  onClick={() => onSpeak(beat.noorLine)}
                  className="flex items-center gap-1 text-[11px] font-bold text-[#f0b27a]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'اسمعيها' : isFr ? 'Écouter' : 'Listen'}</span>
                </button>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default LessonReelBeats;
