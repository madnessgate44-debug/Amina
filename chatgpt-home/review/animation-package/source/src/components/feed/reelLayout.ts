export const REEL_SCROLL_BOTTOM_PAD = 'pb-48';
export const REEL_SCROLL_END_PAD = 'pe-16';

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
