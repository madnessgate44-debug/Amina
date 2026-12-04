/**
 * Lesson engine: a cursor over a graph of scenes. It knows nothing about the
 * manifest JSON; `toGraph` in lessonGraphAdapter.ts maps a manifest onto this
 * shape, so a schema bump changes the adapter, not the engine.
 *
 * Scene kinds: `scene` (explain, re-explain, praise, recall: they all just
 * play), and `question` (the player pauses and waits for an answer, then the
 * engine returns where to go: correct, wrong, or a gentle retry).
 */
export type SceneKind = 'scene' | 'question';

export interface GraphScene {
  id: string;
  kind: SceneKind;
  /** Where to go after this scene finishes; omitted means the next id in the sequence. */
  next?: string;
}

export interface GraphQuestion extends GraphScene {
  kind: 'question';
  choices: { id: string; correct: boolean; /** Accepted spoken phrases (Egyptian Arabic, numerals as words). */ phrases?: string[] }[];
  /** Targets by scene id. `retry` is the gentle retry, used before `wrong` when retries remain. */
  onCorrect?: string;
  onWrong?: string;
  onRetry?: string;
  maxRetries: number;
}

export interface LessonGraph {
  /** Full lesson order, scene ids. */
  sequence: string[];
  scenes: Record<string, GraphScene | GraphQuestion>;
  /** Named parts for partial selection: each is an ordered list of scene ids taken from the lesson. */
  parts: Record<string, string[]>;
}

export interface Cursor {
  graph: LessonGraph;
  /** The scenes the run is limited to, in order. The whole lesson unless a part was picked. */
  order: string[];
  current: string | null;
  retries: Record<string, number>;
  done: boolean;
}

export function start(graph: LessonGraph, partId?: string): Cursor {
  const order = partId ? graph.parts[partId] : graph.sequence;
  if (!order || order.length === 0) throw new Error(`Unknown or empty part: ${partId}`);
  return { graph, order, current: order[0], retries: {}, done: false };
}

/** Resolve a target into a scene id inside the run, or null when the run ends. A jump outside a picked part ends it. */
function resolve(c: Cursor, target: string | undefined, after: string): string | null {
  if (target) return c.order.includes(target) ? target : null;
  const i = c.order.indexOf(after);
  return i >= 0 && i + 1 < c.order.length ? c.order[i + 1] : null;
}

export function advance(c: Cursor): Cursor {
  if (!c.current) return c;
  const s = c.graph.scenes[c.current];
  if (s.kind === 'question') return c; // a question waits for answer()
  const to = resolve(c, s.next, c.current);
  return { ...c, current: to, done: to === null };
}

export type AnswerResult = 'correct' | 'retry' | 'wrong';

export function answer(c: Cursor, choiceId: string): { cursor: Cursor; result: AnswerResult } {
  const q = c.current ? (c.graph.scenes[c.current] as GraphQuestion) : null;
  if (!q || q.kind !== 'question') return { cursor: c, result: 'wrong' };
  const choice = q.choices.find((x) => x.id === choiceId);
  if (choice?.correct) {
    const to = resolve(c, q.onCorrect, q.id);
    return { cursor: { ...c, current: to, done: to === null }, result: 'correct' };
  }
  const used = c.retries[q.id] ?? 0;
  if (used < q.maxRetries && q.onRetry) {
    const to = resolve(c, q.onRetry, q.id);
    return { cursor: { ...c, current: to ?? q.id, retries: { ...c.retries, [q.id]: used + 1 } }, result: 'retry' };
  }
  const to = resolve(c, q.onWrong, q.id);
  return { cursor: { ...c, current: to, done: to === null }, result: 'wrong' };
}

/** Parts are self-contained: every branch and `next` target of a scene in a part must be a scene id in the same part. */
export function graphProblems(g: LessonGraph): string[] {
  const out: string[] = [];
  for (const [pid, ids] of Object.entries(g.parts)) {
    const inPart = new Set(ids);
    for (const id of ids) {
      const s = g.scenes[id];
      if (!s) { out.push(`part ${pid}: unknown scene ${id}`); continue; }
      const targets = [s.next, ...(s.kind === 'question' ? [(s as GraphQuestion).onCorrect, (s as GraphQuestion).onWrong, (s as GraphQuestion).onRetry] : [])];
      for (const t of targets) if (t && !inPart.has(t)) out.push(`part ${pid}: ${id} branches to ${t} outside the part`);
    }
  }
  for (const id of g.sequence) if (!g.scenes[id]) out.push(`sequence: unknown scene ${id}`);
  return out;
}

const INDIC = '٠١٢٣٤٥٦٧٨٩';
export function normalizeSpoken(t: string): string {
  return t
    .replace(/[٠-٩]/g, (d) => String(INDIC.indexOf(d)))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[.,!?؟،"«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Match a transcript to one choice by its accepted phrases. Null when none or several different choices match, so the app falls back to tap. */
export function matchSpoken(transcript: string, choices: GraphQuestion['choices']): string | null {
  const said = ` ${normalizeSpoken(transcript)} `;
  const hits = new Set<string>();
  for (const ch of choices) {
    for (const p of ch.phrases ?? []) {
      const n = normalizeSpoken(p);
      if (n && said.includes(` ${n} `)) hits.add(ch.id);
    }
  }
  return hits.size === 1 ? [...hits][0] : null;
}
