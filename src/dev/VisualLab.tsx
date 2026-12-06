// The preview page for the first three visual templates of docs/NOOR_TEACHING_LIBRARY.md.
//   /?visuals=1                     all three boards, stacked, each looping
//   /?visuals=1&only=WORD_REVEAL    one board, filling the viewport
//   /?visuals=1&only=WORD_REVEAL&t=4000   one board, frozen at 4s (used for stills)
// Nothing here is part of a lesson route; the four working lessons are untouched.
import React, { useEffect, useState } from 'react';
import '../index.css';
import { BRAND, BOARD_H, BOARD_W } from '../components/visuals/brand';
import { usePlayback } from '../components/visuals/usePlayback';
import { WordRevealBoard, wordRevealTiming } from '../components/visuals/WordRevealBoard';
import { StepBuildBoard, stepBuildTiming } from '../components/visuals/StepBuildBoard';
import { SplitBoardBoard, splitBoardTiming } from '../components/visuals/SplitBoardBoard';
import {
  SPLIT_BOARD_SAMPLE,
  STEP_BUILD_SAMPLE,
  WORD_REVEAL_SAMPLE,
} from '../components/visuals/samples';

const KINDS = ['WORD_REVEAL', 'STEP_BUILD', 'SPLIT_BOARD'] as const;
type Kind = (typeof KINDS)[number];

function useViewport() {
  const [size, setSize] = useState({ w: 1280, h: 720 });
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

function BoardHost({ kind, frozen, scale }: { kind: Kind; frozen: number | null; scale: number }) {
  if (kind === 'WORD_REVEAL') {
    const total = wordRevealTiming(WORD_REVEAL_SAMPLE).total;
    const t = usePlayback(total, frozen);
    return <WordRevealBoard payload={WORD_REVEAL_SAMPLE} t={t} scale={scale} />;
  }
  if (kind === 'STEP_BUILD') {
    const total = stepBuildTiming(STEP_BUILD_SAMPLE).total;
    const t = usePlayback(total, frozen);
    return <StepBuildBoard payload={STEP_BUILD_SAMPLE} t={t} scale={scale} />;
  }
  const total = splitBoardTiming(SPLIT_BOARD_SAMPLE).total;
  const t = usePlayback(total, frozen);
  return <SplitBoardBoard payload={SPLIT_BOARD_SAMPLE} t={t} scale={scale} />;
}

/** A board scaled down into a box whose size is the scaled board, so nothing overflows. */
function Fitted({ scale, children }: { scale: number; children: React.ReactNode }) {
  return (
    <div
      style={{
        width: BOARD_W * scale,
        height: BOARD_H * scale,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 10,
        boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
      }}
    >
      <div style={{ position: 'absolute', top: 0, right: 0 }}>{children}</div>
    </div>
  );
}

export default function VisualLab() {
  const { w, h } = useViewport();
  const q = new URLSearchParams(window.location.search);
  const only = (q.get('only') || '').toUpperCase() as Kind | '';
  const frozenRaw = q.get('t');
  const frozen = frozenRaw != null && frozenRaw !== '' ? Number(frozenRaw) : null;

  useEffect(() => {
    // Poppins for numerals; Cairo is already loaded by index.html.
    const id = 'visual-lab-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Cairo:wght@400;600;700;800;900&display=swap';
    document.head.appendChild(link);
  }, []);

  if (only && KINDS.includes(only)) {
    const scale = Math.min(w / BOARD_W, h / BOARD_H);
    return (
      <div
        style={{
          minHeight: '100vh',
          background: BRAND.dark,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
        }}
      >
        <Fitted scale={scale}>
          <BoardHost kind={only} frozen={frozen} scale={scale} />
        </Fitted>
      </div>
    );
  }

  const scale = Math.min(1, (w - 24) / BOARD_W);
  return (
    <div style={{ minHeight: '100vh', background: BRAND.dark, color: BRAND.white, padding: '18px 12px 40px' }}>
      <div style={{ maxWidth: BOARD_W, margin: '0 auto' }}>
        <div style={{ fontFamily: "'Cairo', sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>
          مكتبة الشرح البصري — أول ٣ قوالب
        </div>
        <div style={{ fontFamily: "'Cairo', sans-serif", fontSize: 15, opacity: 0.7, marginBottom: 18, lineHeight: 1.6 }}>
          السبورة ١٢٨٠×٧٢٠، اتجاه من اليمين للشمال، الألوان والأرقام من BRAND SYSTEM. كل قالب بيشتغل بالـ JSON بتاعه من المكتبة.
        </div>

        {KINDS.map((kind) => (
          <div key={kind} style={{ marginBottom: 26 }}>
            <div
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontSize: 13,
                letterSpacing: 1.4,
                opacity: 0.75,
                marginBottom: 8,
              }}
            >
              {kind}
            </div>
            <Fitted scale={scale}>
              <BoardHost kind={kind} frozen={frozen} scale={scale} />
            </Fitted>
          </div>
        ))}

        <div style={{ fontFamily: "'Cairo', sans-serif", fontSize: 13, opacity: 0.6, lineHeight: 1.8 }}>
          كل سبورة بتعيد من الأول لوحدها. لو عايز تشوف قالب واحد بحجمه الكامل: ?visuals=1&amp;only=WORD_REVEAL
        </div>
      </div>
    </div>
  );
}
