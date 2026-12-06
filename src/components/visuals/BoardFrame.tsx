import React from 'react';
import { BOARD_H, BOARD_W, BRAND, FONT_AR } from './brand';

/** The board itself: 1280x720, RTL, white, and the only place the size is decided. */
export function BoardFrame({
  children,
  scale = 1,
  innerRef,
}: {
  children: React.ReactNode;
  scale?: number;
  innerRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={innerRef}
      dir="rtl"
      data-board="1280x720"
      style={{
        width: BOARD_W,
        height: BOARD_H,
        background: BRAND.white,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: FONT_AR,
        color: BRAND.dark,
        transform: `scale(${scale})`,
        transformOrigin: 'top right',
        flex: '0 0 auto',
      }}
    >
      {children}
    </div>
  );
}

/** The closing step every template ends on: the concept, on a neutral card in primary ink. */
export function CaptionCard({ text, p }: { text: string; p: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        bottom: 34,
        padding: '20px 32px',
        borderRadius: 18,
        background: BRAND.neutral,
        border: `2px solid ${BRAND.primary}22`,
        boxShadow: '0 8px 24px rgba(26,26,46,0.08)',
        textAlign: 'center',
        fontFamily: FONT_AR,
        fontSize: 30,
        fontWeight: 700,
        color: BRAND.primary,
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
      }}
    >
      {text}
    </div>
  );
}

/** The lesson title, which the brand system makes the first step of every template. */
export function TitleLine({ text, p }: { text: string; p: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 18,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: FONT_AR,
        fontSize: 44,
        fontWeight: 800,
        color: BRAND.primary,
        opacity: p,
        transform: `scale(${0.92 + 0.08 * p})`,
      }}
    >
      {text}
    </div>
  );
}
