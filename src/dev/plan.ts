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
  // silence after this beat, before the next one starts: the board holds, nothing moves, the
  // voice is quiet, and the last thing drawn stays lit. Written per beat; defaults below.
  hold_s?: number;
};

// The hold. A beat that draws holds long enough to be looked at; the beat before a question holds
// longer, so the question lands in silence; nothing holds for less than the floor. The hold is part
// of the page's duration and part of the narration track, so picture and voice agree.
export const HOLD = { draw: 1.2, ask: 2.0, min: 0.8 } as const;

export type PageType =
  | 'cycle' | 'panels' | 'chain' | 'mindmap' | 'ask'
  | 'states' | 'beaker' | 'flow';

export type PageSpec = {
  type: PageType;
  from: string;
  to: string;
  params?: Record<string, unknown>;
  // a re-explanation is a second telling of the same idea by a different method, not more words
  idea?: string;      // the idea id this page teaches, e.g. 'evaporation'
  method?: string;    // how this page tells it: 'animation' | 'comparison' | 'question' | 'side-by-side' | 'sequence' | 'zoom'
  telling?: number;   // 1 for the first telling of that idea, 2 for the re-explanation, and so on
};

export type LessonPlan = {
  id: string;
  chip: string;
  end?: { title: string; sub: string };
  gap?: number;      // legacy fixed gap, ignored when holds are in play
  hold?: { draw?: number; ask?: number; min?: number };
  card?: number;
  beats: Beat[];
  pages: PageSpec[];
};

export type TimedBeat = Beat & { t: number; end: number; hold_s: number };
// t0..t1 is the page's whole span, hold included. draw1 is where its drawing is finished and the
// hold begins: pages animate over t0..draw1 and sit still from draw1 to t1.
export type TimedPage = PageSpec & { t0: number; t1: number; draw1: number; hold_s: number };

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

// Lay a plan on the clock: beats in order, each followed by its own hold, pages spanning their
// beats and their holds, the end card after the last hold. Audio and picture both come from these
// numbers, so a hold is silence in the voice and stillness on the board at the same time.
export const timePlan = (plan: LessonPlan): TimedPlan => {
  const h = { draw: plan.hold?.draw ?? HOLD.draw, ask: plan.hold?.ask ?? HOLD.ask, min: plan.hold?.min ?? HOLD.min };
  const askFrom = new Set(plan.pages.filter((p) => p.type === 'ask').map((p) => p.from));
  let cursor = 0;
  const beats: TimedBeat[] = plan.beats.map((b, i) => {
    const t = cursor;
    const end = t + b.dur;
    const next = plan.beats[i + 1];
    const beforeAsk = !!next && askFrom.has(next.id);
    const hold_s = Math.max(h.min, b.hold_s ?? (beforeAsk ? h.ask : h.draw));
    cursor = end + hold_s;
    return { ...b, t, end, hold_s };
  });
  const byId = new Map(beats.map((b) => [b.id, b]));
  const pages: TimedPage[] = plan.pages.map((pg) => {
    const a = byId.get(pg.from);
    const z = byId.get(pg.to);
    if (!a || !z) throw new Error(`page ${pg.type}: unknown beat ${!a ? pg.from : pg.to}`);
    return { ...pg, t0: a.t, t1: z.end + z.hold_s, draw1: z.end, hold_s: z.hold_s };
  });
  const last = beats[beats.length - 1];
  const speechEnd = last.end + last.hold_s;
  return { beats, pages, speechEnd, total: speechEnd + (plan.card ?? 2.0) };
};

// A page's drawing progress: 0..1 over the spoken part of the page, pinned at 1 through the hold.
export const pageProgress = (pg: TimedPage, t: number) => clamp((t - pg.t0) / Math.max(0.001, pg.draw1 - pg.t0));

export const pageAt = (pages: TimedPage[], t: number) =>
  pages.find((p) => t >= p.t0 && t < p.t1) ?? pages[pages.length - 1];
