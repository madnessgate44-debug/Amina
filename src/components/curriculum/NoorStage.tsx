/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Noor in a lesson noor_cam scene, alive: the portrait keeps its push-in and drift, and on top
 * of that she breathes, blinks and her mouth moves while her line plays.
 *
 * The movement is made from the portrait's own pixels: a soft-masked copy of the same image is
 * squashed at the mouth box while she talks and at each eye box for a blink. Nothing foreign is
 * pasted on her face, so nothing can slide off it and no patch colour can disagree with the art.
 *
 * Feature boxes are measured on the 720x1280 pose bank and verified on screen per pose.
 */

import React, { useEffect, useRef, useState } from 'react';

const IMG_W = 720;
const IMG_H = 1280;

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

const BREATH_MS = 3500;
const BREATH_AMPLITUDE = 0.012;
const BLINK_MS = 150;
const BLINK_EVERY_MS = 4200;
const TALK_HZ = 4.5;

export const NoorStage: React.FC<{
  pose: string;
  src: string;
  t: number;
  talking: boolean;
  transform: string;
}> = ({ pose, src, t, talking, transform }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = POSE_FIT[pose] ?? POSE_FIT.talk_front;
  const scale = size.w > 0 && size.h > 0 ? Math.max(size.w / IMG_W, size.h / IMG_H) : 0;
  const offX = (size.w - IMG_W * scale) / 2;
  const offY = (size.h - IMG_H * scale) / 2;

  // Breathing: the whole portrait rises and settles from the bottom of the frame.
  const breath = 1 + BREATH_AMPLITUDE * Math.sin((t / BREATH_MS) * Math.PI * 2);

  // Talking: the mouth box opens and closes while her line plays.
  const syl = Math.abs(Math.sin((t / 1000) * Math.PI * TALK_HZ)) * (0.65 + 0.35 * Math.sin((t / 1000) * 2.1));
  const talk = talking ? 1 + 0.6 * syl : 1;

  // Blinking: a short squash of both eye boxes every few seconds, offset per pose so she does not
  // blink in lockstep with herself across scenes.
  const phase = (Object.keys(POSE_FIT).indexOf(pose) + 1) * 900;
  const blink = (t + phase) % BLINK_EVERY_MS < BLINK_MS ? 0.1 : 1;

  // Her head is the box around the eyes: wide enough to carry the jaw, tall enough to carry the hair
  // that moves with a tilt. Derived from the eye boxes so every pose gets one without new data.
  const head: NoorFeature = {
    cx: (fit.eyes[0].cx + fit.eyes[1].cx) / 2,
    cy: (fit.eyes[0].cy + fit.eyes[1].cy) / 2 - 55,
    w: Math.abs(fit.eyes[1].cx - fit.eyes[0].cx) * 2.9,
    h: Math.abs(fit.eyes[1].cx - fit.eyes[0].cx) * 3.6,
  };

  // She moves with her head and shoulders, not only her lips: a slow tilt and turn of the head on
  // top of a body that leans and shifts its weight, and a small nod while her line plays.
  const tilt = 1.6 * Math.sin((t / 2600) * Math.PI * 2 + (phase / 900));
  const turn = 0.9 * Math.sin((t / 3700) * Math.PI * 2 + 1.1);
  const nod = talking ? 0.5 * Math.sin((t / 1000) * Math.PI * 2 * 1.1) : 0;
  const lean = 0.5 * Math.sin((t / 5200) * Math.PI * 2);
  const shift = 0.4 * Math.sin((t / 4300) * Math.PI * 2 + 0.7);

  const feature = (f: NoorFeature, key: string, squash: number, feather: number) => {
    const cx = offX + f.cx * scale;
    const cy = offY + f.cy * scale;
    const rx = (f.w / 2) * scale;
    const ry = (f.h / 2) * scale;
    if (!rx || !ry) return null;
    return (
      <div
        key={key}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scaleY(${squash.toFixed(3)})`,
          transformOrigin: `${cx}px ${cy}px`,
          maskImage: `radial-gradient(ellipse ${rx * feather}px ${ry * feather}px at ${cx}px ${cy}px, #000 58%, rgba(0,0,0,0) 100%)`,
          WebkitMaskImage: `radial-gradient(ellipse ${rx * feather}px ${ry * feather}px at ${cx}px ${cy}px, #000 58%, rgba(0,0,0,0) 100%)`,
          willChange: 'transform',
        }}
      >
        <img src={src} alt="" draggable={false} decoding="sync" className="h-full w-full object-cover" />
      </div>
    );
  };

  return (
    <div
      ref={box}
      className="absolute inset-0"
      style={{ transform: `translateX(${shift.toFixed(2)}%) rotate(${lean.toFixed(2)}deg) scaleY(${breath.toFixed(4)})`, transformOrigin: 'center bottom', transition: 'transform 120ms linear' }}
    >
      <div className="absolute inset-0" style={{ transform, transformOrigin: 'left center', transition: 'transform 120ms linear' }}>
        <img src={src} alt="" draggable={false} decoding="sync" className="absolute inset-0 h-full w-full object-cover" />
        {size.w > 0 && (() => {
          const cx = offX + head.cx * scale;
          const cy = offY + head.cy * scale;
          const rx = (head.w / 2) * scale;
          const ry = (head.h / 2) * scale;
          if (!rx || !ry) return null;
          return (
            <div
              aria-hidden="true"
              data-testid="noor-head"
              style={{
                position: 'absolute',
                inset: 0,
                transform: `rotate(${tilt.toFixed(2)}deg) translate(${turn.toFixed(2)}%, ${nod.toFixed(2)}%)`,
                transformOrigin: `${cx}px ${cy + ry * 0.9}px`,
                maskImage: `radial-gradient(ellipse ${rx}px ${ry}px at ${cx}px ${cy}px, #000 62%, rgba(0,0,0,0) 100%)`,
                WebkitMaskImage: `radial-gradient(ellipse ${rx}px ${ry}px at ${cx}px ${cy}px, #000 62%, rgba(0,0,0,0) 100%)`,
                willChange: 'transform',
              }}
            >
              <img src={src} alt="" draggable={false} decoding="sync" className="h-full w-full object-cover" />
            </div>
          );
        })()}
        {size.w > 0 && feature(fit.mouth, 'mouth', talk, 1.45)}
        {size.w > 0 && feature(fit.eyes[0], 'eye-l', blink, 1.5)}
        {size.w > 0 && feature(fit.eyes[1], 'eye-r', blink, 1.5)}
      </div>
    </div>
  );
};
