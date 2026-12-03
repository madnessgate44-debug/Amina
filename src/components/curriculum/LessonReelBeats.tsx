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
 *   /noor/full/<pose>.webp               the full-figure Noor still
 *   /noor/full/beat-<n>.webp             the still for shot n of a storyboard
 * When a file is absent the beat falls back to the typographic board and the
 * approved cut bust, so the page never breaks on missing art.
 */

import React, { useMemo, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { Reel, ReelKind } from '../../types/reel';
import { buildReelsForConcept, isValidReel, sourceLabelFor } from '../../services/reels/reelGenerator';
import { STORYBOARD_BY_LESSON, Storyboard } from '../../data/storyboards/roundingStoryboard';
import { Language } from '../../types';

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

/**
 * The camera move each shot plays: she is pushed in while she talks to the
 * child, and the frame settles back while she stands at the board.
 */
const ZOOM_CLASS: Record<string, string> = {
  close: 'noor-shot-zoom-in',
  medium: 'noor-shot-zoom-in-soft',
  full: 'noor-shot-zoom-out',
  wide: 'noor-shot-zoom-out',
};

const SHOT_MOTION_CSS = `
@keyframes noorShotZoomIn { from { transform: scale(1); } to { transform: scale(1.07); } }
@keyframes noorShotZoomInSoft { from { transform: scale(1); } to { transform: scale(1.04); } }
@keyframes noorShotZoomOut { from { transform: scale(1.06); } to { transform: scale(1); } }
@keyframes noorBoardDrift { from { transform: scale(1.02); } to { transform: scale(1.07); } }
.noor-shot-zoom-in { animation: noorShotZoomIn ease-in-out both; }
.noor-shot-zoom-in-soft { animation: noorShotZoomInSoft ease-in-out both; }
.noor-shot-zoom-out { animation: noorShotZoomOut ease-in-out both; }
.noor-board-drift { animation: noorBoardDrift 16s ease-in-out both; }
@media (prefers-reduced-motion: reduce) {
  .noor-shot-zoom-in, .noor-shot-zoom-in-soft, .noor-shot-zoom-out, .noor-board-drift { animation: none; }
}
`;

/**
 * The drawn storyboard: one shot per beat. The board frame is the scene, Noor
 * stands in it at the authored size, and her line sits under the shot. Missing
 * art falls back per shot, so one absent file never breaks the reel.
 */
const StoryboardReel: React.FC<{
  lesson: OfficialCurriculumLesson;
  storyboard: Storyboard;
  language: Language;
  isAr: boolean;
  isFr: boolean;
  onSpeak: (text: string) => void;
  onOpenReel: () => void;
  studentName: string;
}> = ({ lesson, storyboard, language, isAr, isFr, onSpeak, onOpenReel, studentName }) => {
  const [boardMissing, setBoardMissing] = useState<Record<number, boolean>>({});
  const [figureMissing, setFigureMissing] = useState<Record<number, boolean>>({});
  const sourceLabel = useMemo(() => sourceLabelFor(lesson, language), [lesson, language]);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <style>{SHOT_MOTION_CSS}</style>
      <Progress count={storyboard.length} isAr={isAr} isFr={isFr} onOpenReel={onOpenReel} />
      {storyboard.map((shot, i) => {
        const raw = isAr ? shot.lineAr : isFr ? shot.lineFr : shot.lineEn;
        const line = raw.split('{name}').join(studentName);
        const boardSrc = `/noor/board/${lesson.id}-${i + 1}.webp`;
        const figureSrc = figureMissing[i] ? '/noor/cut/normal.png' : `/noor/full/beat-${shot.stillIndex ?? i + 1}.webp`;
        return (
          <section
            key={`${lesson.id}-shot-${i + 1}`}
            data-testid="lesson-beat"
            className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b1a2b]"
          >
            <div
              className="relative w-full overflow-hidden bg-gradient-to-b from-[#0d3b34] to-[#08251f]"
              style={{ aspectRatio: '620 / 915' }}
            >
              {!boardMissing[i] && (
                <img
                  src={boardSrc}
                  alt=""
                  onError={() => setBoardMissing((prev) => ({ ...prev, [i]: true }))}
                  className="absolute inset-0 h-full w-full object-cover noor-board-drift"
                />
              )}
              {/* Smart board: thin dark bezel over the plate's frame, cool screen tint and glare. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 rounded-[10px]"
                style={{
                  top: '4.2%',
                  height: '67.5%',
                  border: '9px solid #0b0f16',
                  boxShadow:
                    'inset 0 0 0 1.5px rgba(160,190,230,0.35), inset 0 0 42px rgba(60,120,220,0.28), 0 0 22px rgba(80,150,255,0.22)',
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 28%), linear-gradient(180deg, rgba(20,70,150,0.30), rgba(8,28,70,0.42))',
                }}
              >
                <span
                  className="absolute left-1/2 -translate-x-1/2 rounded-full"
                  style={{ bottom: '-7px', width: 5, height: 5, background: '#5ee6a8', boxShadow: '0 0 6px #5ee6a8' }}
                />
              </div>
              <div
                className="absolute -translate-x-1/2"
                style={{
                  left: shot.side === 'left' ? '27%' : shot.side === 'right' ? '73%' : '50%',
                  height: `${shot.figureHeightPct}%`,
                  bottom: `${shot.figureBottomPct}%`,
                  aspectRatio: '420 / 728',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSpeak(line)}
                  aria-label={isAr ? 'اسمعي نور تاني' : isFr ? 'Réécouter Miss Noor' : 'Hear Miss Noor again'}
                  className="block h-full w-full cursor-pointer"
                >
                  <img
                    src={figureSrc}
                    alt=""
                    onError={() => setFigureMissing((prev) => ({ ...prev, [i]: true }))}
                    className={`h-full w-full max-w-none object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] ${ZOOM_CLASS[shot.camera]}`}
                    style={{
                      transformOrigin: '50% 100%',
                      animationDuration: shot.camera === 'close' ? '11s' : shot.camera === 'wide' ? '13s' : '9s',
                    }}
                  />
                </button>
              </div>
              <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white/85">
                {i + 1}/{storyboard.length}
              </span>
            </div>

            <div className="space-y-1.5 px-4 pb-4 pt-3">
              <p className="text-sm font-bold leading-relaxed text-slate-100" dir={isAr ? 'rtl' : 'ltr'}>
                {line}
              </p>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[10px] font-semibold text-slate-300" dir={isAr ? 'rtl' : 'ltr'}>
                  {sourceLabel}
                </span>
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
          </section>
        );
      })}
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
      <StoryboardReel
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
