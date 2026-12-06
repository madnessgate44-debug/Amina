import React from 'react';
import { BRAND, FONT_AR, FONT_NUM, arDigits, seg } from './brand';
import { BoardFrame, CaptionCard, TitleLine } from './BoardFrame';

export type StepBuildPayload = {
  template: 'STEP_BUILD';
  title?: string;
  steps: string[];
  caption: string;
};

// Animation line from the library: each step -> slide_right 500ms + its number scale_up |
// previous steps turn cool with a tick | caption -> slide_up 600ms
const STEP_MS = 500;
const FIRST_STEP = 800;

export function stepBuildTiming(p: StepBuildPayload) {
  const n = p.steps.length;
  const captionStart = FIRST_STEP + n * STEP_MS + 300;
  return { n, captionStart, total: captionStart + 600 + 700 };
}

export function StepBuildBoard({
  payload,
  t,
  scale = 1,
}: {
  payload: StepBuildPayload;
  t: number;
  scale?: number;
}) {
  const { captionStart } = stepBuildTiming(payload);
  const titleP = seg(t, 0, 600);
  const captionP = seg(t, captionStart, 600);
  const active = Math.max(0, Math.min(payload.steps.length - 1, Math.floor((t - FIRST_STEP) / STEP_MS)));
  const started = t >= FIRST_STEP;

  return (
    <BoardFrame scale={scale}>
      <TitleLine text={payload.title ?? ''} p={titleP} />

      <div style={{ position: 'absolute', top: 128, left: 120, right: 120 }}>
        {payload.steps.map((text, i) => {
          const start = FIRST_STEP + i * STEP_MS;
          const p = seg(t, start, STEP_MS);
          const isPast = started && i < active;
          const isActive = started && i === active;
          const isFuture = !started || i > active;
          const numberP = seg(t, start, 300);
          const bg = isPast ? `${BRAND.cool}22` : isActive ? `${BRAND.primary}14` : 'transparent';
          const border = isPast ? BRAND.cool : isActive ? BRAND.primary : `${BRAND.dark}18`;
          const badgeBg = isPast ? BRAND.cool : isActive ? BRAND.primary : `${BRAND.dark}14`;
          return (
            <React.Fragment key={`${text}-${i}`}>
              {i > 0 ? (
                <div
                  style={{
                    height: 22,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    paddingRight: 46,
                    opacity: isFuture ? 0.16 : 0.9,
                  }}
                >
                  <div
                    style={{
                      width: 0,
                      height: 0,
                      borderLeft: '9px solid transparent',
                      borderRight: '9px solid transparent',
                      borderTop: `12px solid ${isPast ? BRAND.cool : BRAND.primary}`,
                    }}
                  />
                </div>
              ) : null}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '10px 20px',
                  borderRadius: 16,
                  background: bg,
                  border: `2px solid ${border}`,
                  opacity: isFuture ? 0.28 : 1,
                  transform: `translateX(${(1 - p) * 70}px)`,
                  boxShadow: isActive ? '0 10px 26px rgba(97,91,255,0.16)' : 'none',
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: '50%',
                    background: badgeBg,
                    color: BRAND.white,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_NUM,
                    fontSize: 26,
                    fontWeight: 700,
                    transform: `scale(${0.55 + 0.45 * numberP})`,
                  }}
                >
                  {isPast ? '✓' : arDigits(i + 1)}
                </div>
                <div
                  style={{
                    fontFamily: FONT_AR,
                    fontSize: 30,
                    fontWeight: isActive ? 800 : 600,
                    color: BRAND.dark,
                  }}
                >
                  {text}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <CaptionCard text={payload.caption} p={captionP} />
    </BoardFrame>
  );
}
