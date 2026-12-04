import type { GraphQuestion, GraphScene, LessonGraph } from './lessonEngine';
import type { LessonManifest } from './manifest';

/** Maps a schema v2 manifest onto the engine's graph. A schema change touches this file only. */
export function toGraph(m: LessonManifest): LessonGraph {
  const scenes: LessonGraph['scenes'] = {};
  m.scenes.forEach((s, i) => {
    // A scene outside `sequence` with no explicit `next` falls through to the next scene in the file.
    const inSeq = m.sequence.includes(s.id);
    const fallback = inSeq ? undefined : m.scenes[i + 1]?.id;
    if (s.kind === 'ask' && s.expect) {
      const e = s.expect;
      const q: GraphQuestion = {
        id: s.id,
        kind: 'question',
        choices: e.choices.map((c) => ({ id: c.id, correct: c.correct, phrases: c.accept_phrases, next: c.next })),
        onRetry: e.retry_next,
        onWrong: e.retry_next,
        timeoutNext: e.timeout_next ?? e.retry_next,
        maxRetries: 1,
      };
      scenes[s.id] = q;
    } else {
      const g: GraphScene = { id: s.id, kind: 'scene', next: s.next ?? fallback };
      scenes[s.id] = g;
    }
  });
  const parts: LessonGraph['parts'] = {};
  for (const p of m.parts) parts[p.id] = p.scene_ids;
  return { sequence: m.sequence, scenes, parts };
}
