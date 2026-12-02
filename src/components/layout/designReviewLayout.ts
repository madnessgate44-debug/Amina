export const BANNER_HEIGHT_PX = 36;
export const BANNER_WRAPPER_CLASS = 'design-review-app';

export function designReviewLayoutCss(): string {
  return `
#root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.${BANNER_WRAPPER_CLASS} {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  transform: translateZ(0);
}

.${BANNER_WRAPPER_CLASS} .h-screen {
  height: calc(100vh - ${BANNER_HEIGHT_PX}px);
}

.${BANNER_WRAPPER_CLASS} .min-h-screen {
  min-height: calc(100vh - ${BANNER_HEIGHT_PX}px);
}
`.trim();
}
