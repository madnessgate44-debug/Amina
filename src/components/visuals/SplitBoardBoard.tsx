import React from 'react';
import { BRAND, FONT_AR, seg } from './brand';
import { BoardFrame, CaptionCard, TitleLine } from './BoardFrame';

export type SplitBoardPayload = {
  template: 'SPLIT_BOARD';
  title?: string;
  left: { label: string; traits: string[] };
  right: { label: string; traits: string[] };
  shared: string[];
  caption: string;
};

// Animation line from the library: divider -> draw_vertical 400ms | both titles -> slide_in
// from their own side | traits -> fade_in one at a time | shared -> slide_up from below |
// caption -> slide_up
const DIVIDER_START = 700;
const DIVIDER_MS = 400;
const TITLES_START = 1150;
const TRAITS_START = 1650;
const TRAIT_STEP = 300;

export function splitBoardTiming(p: SplitBoardPayload) {
  const most = Math.max(p.left.traits.length, p.right.traits.length);
  const sharedStart = TRAITS_START + most * TRAIT_STEP + 150;
  const captionStart = sharedStart + 500 + 120;
  return { sharedStart, captionStart, total: captionStart + 600 + 700 };
}

function Trait({ text, p, tint }: { text: string; p: number; tint: string }) {
  return (
    <div
      style={{
        fontFamily: FONT_AR,
        fontSize: 28,
        fontWeight: 600,
        color: BRAND.dark,
        background: `${tint}18`,
        border: `2px solid ${tint}55`,
        borderRadius: 14,
        padding: '16px 18px',
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
      }}
    >
      {text}
    </div>
  );
}

export function SplitBoardBoard({
  payload,
  t,
  scale = 1,
}: {
  payload: SplitBoardPayload;
  t: number;
  scale?: number;
}) {
  const { sharedStart, captionStart } = splitBoardTiming(payload);
  const titleP = seg(t, 0, 600);
  const dividerP = seg(t, DIVIDER_START, DIVIDER_MS);
  const rightTitleP = seg(t, TITLES_START, 500);
  const leftTitleP = seg(t, TITLES_START + 120, 500);
  const sharedP = seg(t, sharedStart, 500);
  const captionP = seg(t, captionStart, 600);

  const columnTop = 118;

  return (
    <BoardFrame scale={scale}>
      <TitleLine text={payload.title ?? ''} p={titleP} />

      {/* the divider, drawn top to bottom in two runs, with the shared list in the gap */}
      {[
        { top: columnTop, height: 78 },
        { top: 418, height: 152 },
      ].map((run, i) => (
        <div
          key={`divider-${i}`}
          style={{
            position: 'absolute',
            top: run.top,
            height: run.height,
            left: '50%',
            width: 4,
            marginLeft: -2,
            background: `${BRAND.dark}22`,
            borderRadius: 2,
            transform: `scaleY(${dividerP})`,
            transformOrigin: i === 0 ? 'top center' : 'bottom center',
          }}
        />
      ))}

      {/* the right-hand column in reading order (first side of the comparison) */}
      <div
        style={{
          position: 'absolute',
          top: columnTop,
          right: 70,
          width: 420,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: FONT_AR,
            fontSize: 40,
            fontWeight: 800,
            color: BRAND.accent,
            textAlign: 'center',
            opacity: rightTitleP,
            transform: `translateX(${(1 - rightTitleP) * 60}px)`,
            marginBottom: 8,
          }}
        >
          {payload.left.label}
        </div>
        {payload.left.traits.map((trait, i) => (
          <Trait key={`${trait}-${i}`} text={trait} p={seg(t, TRAITS_START + i * TRAIT_STEP, 320)} tint={BRAND.accent} />
        ))}
      </div>

      {/* the left-hand column */}
      <div
        style={{
          position: 'absolute',
          top: columnTop,
          left: 70,
          width: 420,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: FONT_AR,
            fontSize: 40,
            fontWeight: 800,
            color: BRAND.cool,
            textAlign: 'center',
            opacity: leftTitleP,
            transform: `translateX(${(1 - leftTitleP) * -60}px)`,
            marginBottom: 8,
          }}
        >
          {payload.right.label}
        </div>
        {payload.right.traits.map((trait, i) => (
          <Trait
            key={`${trait}-${i}`}
            text={trait}
            p={seg(t, TRAITS_START + 150 + i * TRAIT_STEP, 320)}
            tint={BRAND.cool}
          />
        ))}
      </div>

      {/* what both sides share, warm, in the middle */}
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: '50%',
          width: 250,
          marginLeft: -125,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          alignItems: 'center',
          opacity: sharedP,
          transform: `translateY(${(1 - sharedP) * 40}px)`,
          zIndex: 3,
        }}
      >
        <div
          style={{
            fontFamily: FONT_AR,
            fontSize: 24,
            fontWeight: 700,
            color: BRAND.dark,
            opacity: 0.65,
            marginBottom: 2,
            background: BRAND.white,
            padding: '2px 10px',
            borderRadius: 8,
          }}
        >
          الاتنين فيهم
        </div>
        {payload.shared.map((item, i) => (
          <div
            key={`${item}-${i}`}
            style={{
              fontFamily: FONT_AR,
              fontSize: 26,
              fontWeight: 700,
              color: BRAND.dark,
              background: BRAND.warm,
              borderRadius: 999,
              padding: '10px 20px',
              boxShadow: '0 8px 18px rgba(255,217,61,0.35)',
              width: '100%',
              textAlign: 'center',
            }}
          >
            {item}
          </div>
        ))}
      </div>

      <CaptionCard text={payload.caption} p={captionP} />
    </BoardFrame>
  );
}
