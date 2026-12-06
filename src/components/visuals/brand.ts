// The brand system from docs/NOOR_TEACHING_LIBRARY.md, BRAND SYSTEM section.
// Every visual template reads its colours, type and numerals from here, so a
// template cannot drift from the palette by hardcoding its own values.
export const BRAND = {
  primary: '#615bff',
  accent: '#ff6b6b',
  warm: '#ffd93d',
  cool: '#6bcb77',
  neutral: '#f8f9fa',
  dark: '#1a1a2e',
  white: '#ffffff',
} as const;

export const BOARD_W = 1280;
export const BOARD_H = 720;

export const FONT_AR = "'Cairo', 'Tajawal', system-ui, sans-serif";
export const FONT_NUM = "'Poppins', 'Cairo', system-ui, sans-serif";

const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
// Arabic-Indic numerals always: the library forbids 1 2 3 on the board.
export const arDigits = (n: number | string): string =>
  String(n).replace(/[0-9]/g, (d) => AR[Number(d)]);

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (p: number): number => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number): number =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

/** progress of a segment that starts at `start` and lasts `dur`, eased. */
export const seg = (t: number, start: number, dur: number, ease = easeOut): number =>
  ease(clamp01((t - start) / dur));

export const alpha = (p: number): number => p;
