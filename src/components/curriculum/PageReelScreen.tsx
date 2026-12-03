/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Page → Reel.
 *
 * The girl taps a page of her book and that page turns into a reel: a
 * full-screen, animated card where Miss Noor explains the page in her own
 * words (analogy + real-life example), with the Ministry line kept on screen
 * as the source. It is a real screen in the app, built from the same reel
 * engine the feed uses — not a video file.
 */

import React, { useMemo, useState } from 'react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { Reel } from '../../types/reel';
import { buildReelsForConcept, isValidReel } from '../../services/reels/reelGenerator';
import { ReelCard } from '../feed/ReelCard';
import { NourCharacter } from '../stage/NourCharacter';
import { useApp } from '../../context/AppContext';
import { X } from 'lucide-react';

export const PageReelScreen: React.FC<{
  lesson: OfficialCurriculumLesson;
  /** 1-based printed page the girl tapped, shown in the header. */
  page?: number;
  onClose: () => void;
}> = ({ lesson, page, onClose }) => {
  const { language, settings } = useApp();
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const voiceEnabled = Boolean(settings?.companionVoiceEnabled);
  const [reducedMotion] = useState(
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Every concept of the page becomes a reel, in page order.
  const reels = useMemo<Reel[]>(() => {
    const out: Reel[] = [];
    for (const concept of lesson.concepts || []) {
      for (const reel of buildReelsForConcept(lesson, concept, language, { reason: 'today_lesson' })) {
        if (isValidReel(reel)) out.push(reel);
      }
    }
    return out;
  }, [lesson, language]);

  const [index, setIndex] = useState(0);
  const current = reels[Math.min(index, Math.max(reels.length - 1, 0))];
  const advance = () => setIndex((i) => (i + 1 < reels.length ? i + 1 : i));

  const pageLabel = page
    ? isAr
      ? `صفحة ${page}`
      : isFr
      ? `Page ${page}`
      : `Page ${page}`
    : '';

  return (
    <div className="fixed inset-0 z-[70] bg-[#0f1e33] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between px-3 py-2 shrink-0">
        <span className="text-[11px] font-black text-amber-300">
          {isAr ? 'الريل بتاع الصفحة' : isFr ? 'Le reel de la page' : 'The page reel'}
          {pageLabel ? ` · ${pageLabel}` : ''}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 min-h-0 relative">
        {current ? (
          <ReelCard
            key={current.id}
            reel={current}
            isAr={isAr}
            language={language}
            reducedMotion={reducedMotion}
            voiceEnabled={voiceEnabled}
            handsFreeEnabled={voiceEnabled}
            onAnswer={() => undefined}
            onTeachMore={advance}
            onSkip={advance}
            onFinish={onClose}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
            <NourCharacter state="thinking" size="md" />
            <p className="text-sm font-bold text-white">
              {isAr
                ? 'الصفحة دي لسه مفيش فيها فكرة تتحول لريل. اختاري صفحة تانية.'
                : isFr
                ? "Cette page n'a pas encore d'idée à mettre en reel."
                : 'This page has no idea to turn into a reel yet.'}
            </p>
          </div>
        )}
      </div>

      {reels.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 pb-3 shrink-0" aria-hidden="true">
          {reels.map((reel, i) => (
            <span
              key={reel.id}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-amber-400' : 'w-1.5 bg-white/30'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
