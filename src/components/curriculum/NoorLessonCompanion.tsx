/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Miss Noor as a companion inside the lesson: she stays on screen while the
 * learner moves between steps and her expression follows the step and the answer.
 *
 * Art: the locked-face transparent cutouts in /noor/cut (420x603), cropped from
 * the approved pose bank. There is no open-mouth frame in that bank, and the old
 * /noor/rig/mouth_open.png patch was cut from the pre-lock face (opaque, and a
 * different skin tone), so the talking state is carried by the pose itself
 * rather than by a mouth overlay. Rendered at 104 CSS px tall, so nothing is
 * upscaled.
 */

import React from 'react';

export type NoorPose = 'normal' | 'curious' | 'encouraging' | 'proud';

/** The locked cutouts all keep the 420x603 frame, so one aspect fits every pose. */
const BASE_W = 420;
const BASE_H = 603;

interface NoorLessonCompanionProps {
  pose: NoorPose;
  /** Kept for callers: the pose already reads as speaking, no mouth overlay is drawn. */
  speaking: boolean;
  label: string;
  tapHint: string;
  onTap: () => void;
}

export const NoorLessonCompanion: React.FC<NoorLessonCompanionProps> = ({ pose, label, tapHint, onTap }) => {
  return (
    <div className="flex flex-col items-center gap-1" data-testid="lesson-noor-companion">
      <button
        type="button"
        onClick={onTap}
        aria-label={tapHint}
        title={tapHint}
        className="relative block h-[104px] rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
        style={{ aspectRatio: `${BASE_W}/${BASE_H}` }}
      >
        <img
          src={`/noor/cut/${pose}.png`}
          alt={label}
          draggable={false}
          className="pointer-events-none h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0) 100%), linear-gradient(to right, rgba(0,0,0,0) 0, #000 18%, #000 82%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0) 100%), linear-gradient(to right, rgba(0,0,0,0) 0, #000 18%, #000 82%, rgba(0,0,0,0) 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        />
      </button>
    </div>
  );
};
