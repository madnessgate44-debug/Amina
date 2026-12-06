import React from 'react';
import { BRAND, FONT_AR, easeOut, seg } from './brand';
import { BoardFrame, CaptionCard, TitleLine } from './BoardFrame';

export type WordRevealPayload = {
  template: 'WORD_REVEAL';
  title?: string;
  word: string;
  symbol: string;
  definition: string;
  example: string;
  caption: string;
};

// Animation line from the library: word -> scale_up 600ms | symbol -> fade_in 400ms |
// definition -> typewriter 80ms/word | example -> slide_up 500ms | caption -> slide_up 600ms
const WORD_START = 700;
const WORD_MS = 600;
const SYMBOL_START = 1350;
const SYMBOL_MS = 400;
const DEF_START = 1800;
const TYPE_MS = 80;

export function wordRevealTiming(p: WordRevealPayload) {
  const words = p.definition.trim().split(/\s+/).filter(Boolean).length;
  const defDur = Math.max(1, words) * TYPE_MS;
  const exampleStart = DEF_START + defDur + 250;
  const captionStart = exampleStart + 500 + 120;
  return { words, defDur, exampleStart, captionStart, total: captionStart + 600 + 700 };
}

export function WordRevealBoard({
  payload,
  t,
  scale = 1,
}: {
  payload: WordRevealPayload;
  t: number;
  scale?: number;
}) {
  const { words, exampleStart, captionStart } = wordRevealTiming(payload);
  const titleP = seg(t, 0, 600);
  const wordP = seg(t, WORD_START, WORD_MS);
  const symbolP = seg(t, SYMBOL_START, SYMBOL_MS);
  const typed = Math.max(0, Math.min(words, Math.floor((t - DEF_START) / TYPE_MS) + 1));
  const exampleP = seg(t, exampleStart, 500);
  const captionP = seg(t, captionStart, 600);

  const tokens = payload.definition.trim().split(/\s+/).filter(Boolean);

  return (
    <BoardFrame scale={scale}>
      <TitleLine text={payload.title ?? payload.word} p={titleP} />

      <div
        style={{
          position: 'absolute',
          top: 108,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_AR,
          fontSize: 92,
          fontWeight: 900,
          lineHeight: 1.1,
          color: BRAND.accent,
          opacity: Math.min(1, wordP * 1.6),
          transform: `scale(${0.62 + 0.38 * wordP})`,
        }}
      >
        {payload.word}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 238,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 80,
          lineHeight: 1,
          opacity: symbolP,
          transform: `translateY(${(1 - symbolP) * 10}px)`,
        }}
      >
        {payload.symbol}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 348,
          left: 130,
          right: 130,
          textAlign: 'center',
          fontFamily: FONT_AR,
          fontSize: 34,
          fontWeight: 600,
          lineHeight: 1.65,
          color: BRAND.dark,
        }}
      >
        {tokens.map((w, i) => (
          <span
            key={`${w}-${i}`}
            style={{ opacity: i < typed ? 1 : 0, display: 'inline-block', marginLeft: 8 }}
          >
            {w}
          </span>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 148,
          left: 150,
          right: 150,
          padding: '18px 26px',
          borderRadius: 16,
          background: BRAND.warm,
          color: BRAND.dark,
          fontFamily: FONT_AR,
          fontSize: 28,
          fontWeight: 700,
          textAlign: 'center',
          opacity: exampleP,
          transform: `translateY(${(1 - exampleP) * 34}px)`,
          boxShadow: '0 10px 24px rgba(255,217,61,0.35)',
        }}
      >
        {payload.example}
      </div>

      <CaptionCard text={payload.caption} p={captionP} />
    </BoardFrame>
  );
}
