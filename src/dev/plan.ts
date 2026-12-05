// The plan format. A lesson is data: beats (audio + timing + the on-screen line) and pages
// (a type plus that type's params). Nothing about a particular lesson lives in the components.
//
// A ramp is written as data so a generator can emit it without writing code:
//   number                      -> that value
//   { t: [a, b] }               -> eases 0..1 over a..b seconds from the start of the page
//   { p: k, plus?, minus? }     -> clamped (p - minus) * k + plus, over the page's own progress
export type Ramp = number | { t: [number, number] } | { p: number; plus?: number; minus?: number };

export type Beat = {
  id: string;
  audio?: string;   // the file that speaks this beat, relative to the lesson's audio folder
  dur: number;      // seconds of speech
  helper: string;   // the line in the cream card
  hot?: string;     // the word in `helper` that lights up while it is spoken
  line?: string;    // optional full spoken line, for reference
};

export type PageType =
  | 'cycle' | 'panels' | 'chain' | 'mindmap' | 'ask'
  | 'states' | 'beaker' | 'flow';

export type PageSpec = {
  type: PageType;
  from: string;
  to: string;
  params?: Record<string, unknown>;
};

export type LessonPlan = {
  id: string;
  chip: string;
  end?: { title: string; sub: string };
  gap?: number;
  card?: number;
  beats: Beat[];
  pages: PageSpec[];
};

export type TimedBeat = Beat & { t: number; end: number };
export type TimedPage = PageSpec & { t0: number; t1: number };

export type TimedPlan = {
  beats: TimedBeat[];
  pages: TimedPage[];
  speechEnd: number;
  total: number;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (p: number) => p * p * (3 - 2 * p);
const seg = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));

// Evaluate a ramp. `p` is the page's progress 0..1, `tt` is seconds since the page started.
export const val = (spec: Ramp | undefined, p: number, tt: number, fallback = 0): number => {
  if (spec === undefined || spec === null) return fallback;
  if (typeof spec === 'number') return spec;
  if ('t' in spec) return seg(tt, spec.t[0], spec.t[1]);
  return clamp((p - (spec.minus ?? 0)) * spec.p + (spec.plus ?? 0));
};

// Lay a plan on the clock: beats in order with a gap between them, pages spanning their beats,
// the end card after the last beat. Audio and picture both come from these numbers.
export const timePlan = (plan: LessonPlan): TimedPlan => {
  const gap = plan.gap ?? 0.35;
  let cursor = 0;
  const beats: TimedBeat[] = plan.beats.map((b) => {
    const t = cursor;
    cursor = t + b.dur + gap;
    return { ...b, t, end: t + b.dur };
  });
  const byId = new Map(beats.map((b) => [b.id, b]));
  const pages: TimedPage[] = plan.pages.map((pg) => {
    const a = byId.get(pg.from);
    const z = byId.get(pg.to);
    if (!a || !z) throw new Error(`page ${pg.type}: unknown beat ${!a ? pg.from : pg.to}`);
    return { ...pg, t0: a.t, t1: z.end };
  });
  const speechEnd = beats[beats.length - 1].end;
  return { beats, pages, speechEnd, total: speechEnd + (plan.card ?? 2.0) };
};

export const pageAt = (pages: TimedPage[], t: number) =>
  pages.find((p) => t >= p.t0 && t < p.t1) ?? pages[pages.length - 1];
