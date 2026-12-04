/**
 * Schema v2 manifest: the validator and the graph adapter. The fixture below is
 * test data only: it never ships and it names no art.
 */
import assert from 'node:assert/strict';
import { manifestProblems, type LessonManifest } from '../../lessons/manifest';
import { toGraph } from '../../lessons/lessonGraphAdapter';
import { advance, answer, start, timeout } from '../../lessons/lessonEngine';

const scene = (id: string, kind: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  line: 'خط نور',
  audio: `lessons/fixture/${id}.mp3`,
  duration_ms: 3000,
  visual: { kind: 'clip', src: `lessons/fixture/${id}.mp4` },
  objects: [{ id: 'tray', label: 'برتقال', count: 10, arrangement: 'tray' }],
  overlays: [{ t_ms: 500, action: 'count', object: 'tray', to: 10, rect: { x: 10, y: 40, w: 30, h: 20 } }],
  expect: null,
  links: null,
  verify: { face_match: true, difference_test: true, objects_present: ['tray'] },
  ...extra,
});

const fixture = (): LessonManifest =>
  ({
    schema_version: 2,
    lesson_id: 'fixture-l1',
    subject: 'math',
    grade: 1,
    language: 'ar',
    title: 'درس تجربة',
    method: 'cpa',
    sequence: ['hook', 'explain', 'ask', 'praise', 'recall', 'close'],
    parts: [
      { id: 'p1', title: 'الجزء الأول', scene_ids: ['hook', 'explain', 'ask', 'retry', 'reexplain', 'praise'] },
      { id: 'p2', title: 'الجزء التاني', scene_ids: ['recall', 'close'] },
    ],
    scenes: [
      scene('hook', 'hook'),
      scene('explain', 'explain'),
      scene('ask', 'ask', {
        expect: {
          mode: 'tap_or_voice',
          choices: [
            { id: 'ten', label: 'عشرة', correct: true, accept_phrases: ['عشرة'], next: 'praise' },
            { id: 'nine', label: 'تسعة', correct: false, accept_phrases: ['تسعة'], next: 'reexplain' },
          ],
          retry_next: 'retry',
          timeout_ms: 9000,
          timeout_next: 'retry',
        },
      }),
      scene('praise', 'praise'),
      scene('recall', 'recall'),
      scene('close', 'close'),
      scene('retry', 'explain', { next: 'ask' }),
      scene('reexplain', 'reexplain', { next: 'ask' }),
    ],
  }) as unknown as LessonManifest;

const expectProblem = (m: LessonManifest, needle: string) => {
  const p = manifestProblems(m);
  assert.ok(p.some((x) => x.includes(needle)), `expected a problem mentioning "${needle}", got ${JSON.stringify(p)}`);
};

// A whole lesson is valid, and every part is self-contained.
assert.deepEqual(manifestProblems(fixture()), []);

// A part that branches outside itself is rejected.
{
  const m = fixture();
  m.parts[0].scene_ids = ['hook', 'explain', 'ask', 'retry', 'praise'];
  expectProblem(m, 'outside the part');
}

// The required kinds are required.
{
  const m = fixture();
  m.scenes = m.scenes.filter((s) => s.kind !== 'reexplain');
  expectProblem(m, 'no reexplain');
}
{
  const m = fixture();
  m.sequence = m.sequence.filter((id) => id !== 'recall');
  m.parts[1].scene_ids = ['close'];
  expectProblem(m, 'no recall');
}
{
  const m = fixture();
  const ask = m.scenes.find((s) => s.id === 'ask')!;
  ask.expect!.choices = ask.expect!.choices.filter((c) => c.correct);
  expectProblem(m, 'no wrong branch');
}

// A dangling target, a v1 file, and an unverified scene all fail.
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'ask')!.expect!.retry_next = 'ghost';
  expectProblem(m, 'does not exist');
}
{
  const m = fixture();
  (m as unknown as { schema_version: number }).schema_version = 1;
  expectProblem(m, 'unsupported schema_version 1');
}
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'hook')!.verify!.difference_test = false;
  expectProblem(m, 'difference_test');
}

// The adapter: sequence order is the default, an ask's choices carry their own branch.
{
  const m = fixture();
  const g = toGraph(m);
  assert.equal(g.parts.p1.length, 6);
  let c = start(g);
  c = advance(advance(c));
  assert.equal(c.current, 'ask');
  assert.equal(advance(c).current, 'ask', 'a question waits for an answer');
  assert.equal(answer(c, 'ten').cursor.current, 'praise', 'the correct choice follows its own next');
  assert.equal(answer(c, 'nine').cursor.current, 'reexplain', 'the wrong choice goes to the re-explain');
  assert.equal(timeout(c).current, 'retry', 'silence goes to the gentle retry, never a failure');
  c = advance(answer(c, 'ten').cursor); assert.equal(c.current, 'recall');
}

// Partial selection plays the picked part only.
{
  const g = toGraph(fixture());
  const c = start(g, 'p2');
  assert.equal(c.current, 'recall');
  assert.equal(advance(c).current, 'close');
  assert.equal(advance(advance(c)).done, true);
}

// A reel is a different mode: it needs no ask, re-explain or recall.
{
  const m = fixture();
  m.mode = 'reel';
  m.scenes = m.scenes.filter((s) => ['hook', 'explain', 'close'].includes(s.id));
  m.sequence = ['hook', 'explain', 'close'];
  m.parts = [{ id: 'p1', title: 'الكل', scene_ids: m.sequence }];
  assert.deepEqual(manifestProblems(m), []);
}

console.log('lessonManifestV2: ok');
