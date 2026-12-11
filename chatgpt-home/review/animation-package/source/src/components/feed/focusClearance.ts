export const FOCUS_BOTTOM_INSET_PX = 96;
export const FOCUS_TOP_INSET_PX = 56;

export interface RectLike {
  top: number;
  bottom: number;
}

function isFiniteRect(rect: RectLike | null | undefined): rect is RectLike {
  return (
    rect !== null &&
    rect !== undefined &&
    Number.isFinite(rect.top) &&
    Number.isFinite(rect.bottom)
  );
}

export function focusScrollDelta(
  container: RectLike,
  target: RectLike,
  topInset: number = FOCUS_TOP_INSET_PX,
  bottomInset: number = FOCUS_BOTTOM_INSET_PX
): number {
  if (
    !isFiniteRect(container) ||
    !isFiniteRect(target) ||
    !Number.isFinite(topInset) ||
    !Number.isFinite(bottomInset)
  ) {
    return 0;
  }

  const areaTop = container.top + topInset;
  const areaBottom = container.bottom - bottomInset;

  if (areaBottom <= areaTop) {
    return 0;
  }

  const targetHeight = target.bottom - target.top;
  const areaHeight = areaBottom - areaTop;

  if (targetHeight > areaHeight) {
    return Math.round(target.top - areaTop);
  }

  if (target.bottom > areaBottom) {
    return Math.round(target.bottom - areaBottom);
  }

  if (target.top < areaTop) {
    return Math.round(target.top - areaTop);
  }

  return 0;
}
