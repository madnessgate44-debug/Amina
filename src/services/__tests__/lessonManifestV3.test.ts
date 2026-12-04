/**
 * Schema v3 manifest: two cameras, the board steps, and the graph adapter.
 * The fixture below is test data only: it never ships and it names no art.
 */
import assert from 'node:assert/strict';
import { manifestProblems, type LessonManifest } from '../../lessons/manifest';
import { boardView } from '../../components/curriculum/BoardCam';
import { toGraph } from '../../lessons/lessonGraphAdapter';
import { advance, answer, start, timeout } from '../../lessons/lessonEngine';

const scene = (id: string, kind: string, cam: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind,
  cam,
  line: 'خط نور',
  audio: `lessons/fixture/${id}.mp3`,
  duration_ms: 5000,
  visual: cam === 'board_cam' ? { kind: 'board' } : { kind: 'pose', pose: 'talk_front' },
  board: cam === 'board_cam' ? { template: 'tens_grouping', palette: 'slate_warm', steps: [{ t_ms: 300, op: 'title', text_key: 'round_to_ten' }] } : undefined,
  objects: [],
  overlays: [],
  expect: null,
  links: null,
  verify: { face_match: true, difference_test: true, objects_present: [] },
  ...extra,
});

const fixture = (): LessonManifest =>
  ({
    schema_version: 3,
    lesson_id: 'fixture-l1',
    subject: 'math',
    grade: 4,
    language: 'ar-EG',
    title: 'درس تجربة',
    method: 'grouping',
    sequence: ['hook', 'b1', 'explain', 'b2', 'ask', 'praise', 'reexplain', 'recall', 'close'],
    parts: [
      { id: 'p1', title: 'الجزء الأول', scene_ids: ['hook', 'b1', 'explain', 'b2', 'ask', 'praise', 'reexplain'] },
      { id: 'p2', title: 'الجزء التاني', scene_ids: ['recall', 'close'] },
    ],
    scenes: [
      scene('hook', 'hook', 'noor_cam'),
      scene('b1', 'explain', 'board_cam'),
      scene('explain', 'explain', 'noor_cam'),
      scene('b2', 'explain', 'board_cam'),
      scene('ask', 'ask', 'noor_cam', {
        expect: {
          mode: 'tap_or_voice',
          choices: [
            { id: 'fifty', label: 'خمسين', correct: true, accept_phrases: ['خمسين'], next: 'praise' },
            { id: 'forty', label: 'أربعين', correct: false, accept_phrases: ['أربعين'], next: 'reexplain' },
          ],
          retry_next: 'explain',
          timeout_ms: 9000,
          timeout_next: 'explain',
        },
      }),
      scene('praise', 'praise', 'noor_cam'),
      scene('reexplain', 'reexplain', 'board_cam'),
      scene('recall', 'recall', 'noor_cam', { links: { lesson_id: 'fixture-l0', scene_id: 's05' } }),
      scene('close', 'close', 'noor_cam'),
    ],
  }) as unknown as LessonManifest;

const expectProblem = (m: LessonManifest, needle: string) => {
  const p = manifestProblems(m);
  assert.ok(p.some((x) => x.includes(needle)), `expected a problem mentioning "${needle}", got ${JSON.stringify(p)}`);
};

// A whole lesson is valid, and every part is self-contained.
assert.deepEqual(manifestProblems(fixture()), []);

// 11: every scene has a cam, and a full lesson uses both.
{
  const m = fixture();
  delete (m.scenes[0] as unknown as { cam?: string }).cam;
  expectProblem(m, 'cam missing');
}
{
  const m = fixture();
  for (const s of m.scenes) if (s.cam === 'board_cam') { s.cam = 'noor_cam'; s.visual = { kind: 'pose', pose: 'talk_front' }; s.board = undefined; }
  expectProblem(m, 'no board_cam scene');
}

// 12: the board is drawn by the app, inside the scene, with no image.
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'b1')!.board!.steps.push({ t_ms: 9000, op: 'chip', value: 3 });
  expectProblem(m, 'outside the scene');
}
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'b1')!.visual = { kind: 'board', src: 'img/x.png' };
  expectProblem(m, 'names an image src');
}
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'b1')!.board = undefined;
  expectProblem(m, 'no board.steps');
}

// 13: a pose comes from the bank.
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'hook')!.visual = { kind: 'pose', pose: 'pointing_at_board' };
  expectProblem(m, 'not in the pose bank');
}

// 14: never three of the same camera in a row.
{
  const m = fixture();
  m.sequence = ['hook', 'explain', 'praise', 'b1', 'b2', 'ask', 'reexplain', 'recall', 'close'];
  expectProblem(m, 'three noor_cam scenes in a row');
}

// 15: a board tap only on a board ask.
{
  const m = fixture();
  m.scenes.find((s) => s.id === 'ask')!.expect!.surface = 'board_tap';
  expectProblem(m, 'board_tap surface on a noor_cam ask');
}

// A part that branches outside itself is rejected.
{
  const m = fixture();
  m.parts[0].scene_ids = ['hook', 'b1', 'explain', 'b2', 'ask', 'praise'];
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
  (m as unknown as { schema_version: number }).schema_version = 2;
  expectProblem(m, 'unsupported schema_version 2');
}

// The board draws only what its steps have reached, and a ten is a bar of ten cells.
{
  const board = {
    template: 'tens_grouping',
    steps: [
      { t_ms: 0, op: 'title' as const, text_key: 'round_to_ten' },
      { t_ms: 500, op: 'blocks' as const, id: 'tens', count: 4, unit: 10, stagger_ms: 350 },
      { t_ms: 2600, op: 'ghost' as const, id: 'gap', count: 3, next_to: 'tens' },
      { t_ms: 3000, op: 'chip' as const, value: 3, at: 'gap' },
    ],
  };
  let v = boardView(board, 0);
  assert.equal(v.title, 'نقرّب لأقرب عشرة');
  assert.equal(v.groups.length, 0, 'nothing before its step');
  v = boardView(board, 1200);
  assert.equal(v.groups[0].visible, 3, 'bars arrive staggered');
  v = boardView(board, 4000);
  assert.equal(v.groups[0].visible, 4);
  assert.equal(v.groups[1].ghost, true);
  assert.equal(v.chips[0].text, '٣');
}

// The adapter: sequence order is the default, an ask's choices carry their own branch.
{
  const g = toGraph(fixture());
  let c = start(g);
  c = advance(advance(advance(advance(c))));
  assert.equal(c.current, 'ask');
  assert.equal(advance(c).current, 'ask', 'a question waits for an answer');
  assert.equal(answer(c, 'fifty').cursor.current, 'praise');
  assert.equal(answer(c, 'forty').cursor.current, 'reexplain');
  assert.equal(timeout(c).current, 'explain', 'silence goes to the gentle retry');
}

// Partial selection plays the picked part only.
{
  const g = toGraph(fixture());
  const c = start(g, 'p2');
  assert.equal(c.current, 'recall');
  assert.equal(advance(advance(c)).done, true);
}

console.log('lessonManifestV3: ok');
