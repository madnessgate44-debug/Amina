export const REEL_SCROLL_BOTTOM_PAD = 'pb-48';
export const REEL_SCROLL_END_PAD = 'pe-16';

/**
 * The feed's nav floats over the reel. The card ends above it, so an answer
 * button is never half-hidden under the bar: the bar is 60px plus the device's
 * safe area, which is exactly what .safe-bottom reserves on the nav itself.
 */
export const REEL_NAV_CLEARANCE = 'calc(60px + max(0.5rem, env(safe-area-inset-bottom)))';

export function reelScrollClasses(extra?: string): string {
  const baseTokens = [REEL_SCROLL_BOTTOM_PAD, REEL_SCROLL_END_PAD];
  const extraTokens = extra ? extra.trim().split(/\s+/) : [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const token of [...baseTokens, ...extraTokens]) {
    if (!token || seen.has(token)) continue;
    seen.add(token);
    result.push(token);
  }

  return result.join(' ');
}
