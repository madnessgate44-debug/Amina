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
 *   /noor/board/<lessonId>-<beat>.png   a drawn board frame for that beat
 *   /noor/full/<pose>.png               the full-figure Noor still
 * When a file is absent the beat falls back to the typographic board and the
 * approved cut bust, so the page never breaks on missing art.
 */

import React, { useMemo, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { Reel, ReelKind } from '../../types/reel';
import { buildReelsForConcept, isValidReel } from '../../services/reels/reelGenerator';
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

export const LessonReelBeats: React.FC<{
  lesson: OfficialCurriculumLesson;
  language: Language;
  isAr: boolean;
  isFr: boolean;
  onSpeak: (text: string) => void;
  onOpenReel: () => void;
}> = ({ lesson, language, isAr, isFr, onSpeak, onOpenReel }) => {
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

  if (!beats.length) return null;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {beats.map((b, i) => (
            <span
              key={b.id}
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

      {beats.map((beat, beatIndex) => {
        const pose = POSE_FOR_KIND[beat.kind] || 'normal';
        const sceneSrc = `/noor/board/${lesson.id}-${beatIndex + 1}.png`;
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
