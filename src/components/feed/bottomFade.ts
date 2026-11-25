// src/components/feed/bottomFade.ts
import type React from 'react';

const FADE_GRADIENT =
  'linear-gradient(to top, transparent 0px, transparent 64px, black 100px, black 100%)';

export const BOTTOM_FADE_STYLE: React.CSSProperties = {
  maskImage: FADE_GRADIENT,
  WebkitMaskImage: FADE_GRADIENT,
};
