/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Noor in a lesson noor_cam scene: the pose still, exactly as drawn.
 *
 * This used to bend the one picture: mouth, eye and head boxes were cut out of the still and
 * scaled or moved every frame from the narration envelope, with a blink squash, a head lean and a
 * breath on top. That never drew a second expression, it warped the only one, and it read as
 * horrifying rather than alive. It is gone. Nothing here transforms a part of the picture.
 *
 * What is left is placement: the scene's own camera transform, the cover fit, and the posture
 * change between stills from the same bank (a wipe between two whole pictures, never a bend of
 * one). The board drawing does not use this component.
 */

import React from 'react';

export type NoorFeature = { cx: number; cy: number; w: number; h: number };
type PoseFit = { mouth: NoorFeature; eyes: [NoorFeature, NoorFeature] };

/** Mouth and eye boxes in 720x1280 image pixels, one entry per pose in /noor/poses. */
export const POSE_FIT: Record<string, PoseFit> = {
  talk_front: {
    mouth: { cx: 344, cy: 505, w: 78, h: 46 },
    eyes: [{ cx: 267, cy: 407, w: 62, h: 30 }, { cx: 401, cy: 400, w: 66, h: 30 }],
  },
  listen_tilt: {
    mouth: { cx: 334, cy: 523, w: 62, h: 38 },
    eyes: [{ cx: 280, cy: 423, w: 60, h: 30 }, { cx: 384, cy: 411, w: 64, h: 30 }],
  },
  encourage: {
    mouth: { cx: 324, cy: 524, w: 68, h: 36 },
    eyes: [{ cx: 332, cy: 413, w: 58, h: 30 }, { cx: 423, cy: 431, w: 62, h: 30 }],
  },
  gentle_correct: {
    mouth: { cx: 339, cy: 526, w: 64, h: 38 },
    eyes: [{ cx: 271, cy: 429, w: 60, h: 30 }, { cx: 392, cy: 418, w: 64, h: 30 }],
  },
  celebrate: {
    mouth: { cx: 340, cy: 498, w: 72, h: 42 },
    eyes: [{ cx: 264, cy: 407, w: 60, h: 30 }, { cx: 385, cy: 396, w: 64, h: 30 }],
  },
  wave_close: {
    mouth: { cx: 342, cy: 520, w: 64, h: 38 },
    eyes: [{ cx: 266, cy: 427, w: 60, h: 30 }, { cx: 398, cy: 417, w: 64, h: 30 }],
  },
};

/** Gesture beats: home pose, then one gesture pose, then home, then the next gesture. */
const GESTURE_CYCLE_MS = 3600;
/** The change of posture is a wipe, not a dissolve: a soft edge crosses her in 260 ms, so only a
 *  thin band is ever between two poses and there is no double face. */
const WIPE_MS = 260;

/** Where the gesture pose starts being visible across the frame (0-100%), or null when it is off. */
export const gestureEdge = (t: number, index: number, count: number): number | null => {
  if (!count) return null;
  const slot = Math.floor(t / GESTURE_CYCLE_MS) % (count + 1);
  if (slot !== index + 1) return null;
  const local = t % GESTURE_CYCLE_MS;
  if (local < WIPE_MS) return 100 - (100 * local) / WIPE_MS;
  const tail = GESTURE_CYCLE_MS - local;
  if (tail < WIPE_MS) return 100 * (1 - tail / WIPE_MS);
  return 0;
};

export const NoorStage: React.FC<{
  pose: string;
  src: string;
  /** The scene clock. Kept in the API: the posture change is still on it. */
  t: number;
  /** Kept in the API for the player; a still does not animate with the voice. */
  talking: boolean;
  transform: string;
  /** Other poses from the same bank she moves into and back from, in order. */
  gestures?: string[];
  /** Kept in the API for the player; a still does not animate with the voice. */
  mouth?: number;
}> = ({ pose, src, t, transform, gestures }) => {
  const srcFor = (name: string) => src.replace(/\/poses\/[^/]+\.png$/, `/poses/${name}.png`);

  /** One whole still, drawn as it is: the picture and the scene's camera transform, nothing else. */
  const layer = (name: string, image: string, key: string, edge: number | null = null) => (
    <div
      key={key}
      data-pose={name}
      style={{
        position: 'absolute',
        inset: 0,
        transform,
        transformOrigin: 'left center',
        maskImage: edge === null ? undefined : `linear-gradient(90deg, rgba(0,0,0,0) ${edge.toFixed(1)}%, #000 ${Math.min(100, edge + 7).toFixed(1)}%)`,
        WebkitMaskImage: edge === null ? undefined : `linear-gradient(90deg, rgba(0,0,0,0) ${edge.toFixed(1)}%, #000 ${Math.min(100, edge + 7).toFixed(1)}%)`,
      }}
    >
      <img src={image} alt="" draggable={false} decoding="sync" className="absolute inset-0 h-full w-full object-cover" />
    </div>
  );

  const beats = (gestures ?? []).filter((g) => g !== pose && POSE_FIT[g]).slice(0, 2);
  const home = layer(pose, src, `home-${pose}`);

  return (
    <div className="absolute inset-0">
      {home}
      {beats.map((g, i) => {
        const edge = gestureEdge(t, i, beats.length);
        return edge === null ? null : layer(g, srcFor(g), `gesture-${g}`, edge);
      })}
    </div>
  );
};
