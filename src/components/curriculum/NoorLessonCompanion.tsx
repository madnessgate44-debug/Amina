/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Miss Noor as a companion inside the lesson: she stays on screen while the
 * learner moves between steps, her expression follows the step and the answer,
 * and her mouth opens and closes while she is speaking.
 *
 * Art: the approved transparent cutouts in /noor/cut (360x517) plus the
 * existing /noor/rig/mouth_open.png patch, which was authored for this face.
 * Rendered at 190 CSS px tall (380 device px at 2x), so nothing is upscaled.
 */

import React, { useEffect, useState } from 'react';

export type NoorPose = 'normal' | 'curious' | 'encouraging' | 'proud';

/** Where the mouth patch sits on each 360x517 pose (measured from the art). */
const MOUTH_BOX: Record<NoorPose, { x: number; y: number }> = {
  normal: { x: 158, y: 251 },
  curious: { x: 146, y: 243 },
  encouraging: { x: 126, y: 250 },
  proud: { x: 178, y: 213 },
};
const BASE_W = 360;
const BASE_H = 517;
const MOUTH_W = 100;
const MOUTH_H = 80;
const EDGE_MASK = 'radial-gradient(ellipse 52% 52% at 50% 50%, #000 62%, rgba(0,0,0,0) 100%)';

interface NoorLessonCompanionProps {
  pose: NoorPose;
  speaking: boolean;
  label: string;
  tapHint: string;
  onTap: () => void;
}

export const NoorLessonCompanion: React.FC<NoorLessonCompanionProps> = ({ pose, speaking, label, tapHint, onTap }) => {
  const [mouthOpen, setMouthOpen] = useState(false);

  useEffect(() => {
    if (!speaking) {
      setMouthOpen(false);
      return;
    }
    const id = window.setInterval(() => setMouthOpen((v) => !v), 115);
    return () => window.clearInterval(id);
  }, [speaking]);

  const box = MOUTH_BOX[pose];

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
            maskImage: 'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0) 100%), linear-gradient(to right, rgba(0,0,0,0) 0, #000 10%, #000 90%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0) 100%), linear-gradient(to right, rgba(0,0,0,0) 0, #000 10%, #000 90%, rgba(0,0,0,0) 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        />
        {mouthOpen && (
          <img
            src="/noor/rig/mouth_open.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute"
            style={{
              left: `${(box.x / BASE_W) * 100}%`,
              top: `${(box.y / BASE_H) * 100}%`,
              width: `${(MOUTH_W / BASE_W) * 100}%`,
              height: `${(MOUTH_H / BASE_H) * 100}%`,
              maskImage: EDGE_MASK,
              WebkitMaskImage: EDGE_MASK,
            }}
          />
        )}
      </button>
    </div>
  );
};
