/**
 * Schema v3 manifest: two cameras, the board steps, and the graph adapter.
 * The fixture below is test data only: it never ships and it names no art.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { manifestProblems, type LessonManifest } from '../../lessons/manifest';
import { boardView } from '../../components/curriculum/BoardCam';
import { BOARD_PLATES } from '../../lessons/boardPlates';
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
  board: cam === 'board_cam' ? { template: 'rounding_hill', plate: 'board/hill_plate.png', palette: 'slate_warm', steps: [{ t_ms: 300, op: 'title', text_key: 'round_to_ten' }] } : undefined,
  objects: [],
  overlays: [],
  expect: null,
  links: null,
  verify: { face_match: true, difference_test: true, objects_present: [] },
  ...extra,
});

const fixture = (): LessonManifest =>
  ({
    schema_version: 3.2,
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

// 16: a board scene must name the painted plate for its template, and the plate must be a real asset path.
{
  const m = fixture();
  delete (m.scenes[1].board as unknown as { plate?: string }).plate;
  expectProblem(m, 'board_cam has no plate');
}
{
  const m = fixture();
  (m.scenes[1].board as unknown as { plate: string }).plate = 'board/pv_plate.png';
  expectProblem(m, 'is not the plate for template rounding_hill');
}
{
  const m = fixture();
  (m.scenes[1].board as unknown as { template: string }).template = 'tens_grouping';
  expectProblem(m, 'has no painted plate');
}
{
  const m = fixture();
  (m.scenes[1].board as unknown as { plate: string }).plate = 'art/hill.png';
  expectProblem(m, 'is not a board/*.png path');
}

// 17: a drawn overlay stays inside the safe zone, clear of the title and caption bands.
{
  const m = fixture();
  (m.scenes[0] as unknown as { objects: unknown[] }).objects = [{ id: 'card' }];
  (m.scenes[0] as unknown as { verify: unknown }).verify = { face_match: true, difference_test: true, objects_present: ['card'] };
  (m.scenes[0] as unknown as { overlays: unknown[] }).overlays = [{ t_ms: 0, action: 'show', object: 'card', rect: { x: 10, y: 90, w: 40, h: 20 } }];
  expectProblem(m, 'leaves the safe zone');
}
{
  const m = fixture();
  (m.scenes[0] as unknown as { objects: unknown[] }).objects = [{ id: 'card' }];
  (m.scenes[0] as unknown as { verify: unknown }).verify = { face_match: true, difference_test: true, objects_present: ['card'] };
  (m.scenes[0] as unknown as { overlays: unknown[] }).overlays = [{ t_ms: 0, action: 'show', object: 'card', rect: { x: 10, y: 20, w: 40, h: 30 } }];
  assert.deepEqual(manifestProblems(m), []);
}

// 18: every plate a template names exists on disk, and every shipped lesson declares one that does.
{
  for (const [tpl, path] of Object.entries(BOARD_PLATES)) {
    assert.ok(existsSync(join('public', path)), `plate for ${tpl} is missing on disk: ${path}`);
  }
  const dir = 'public/lessons';
  for (const lesson of readdirSync(dir)) {
    const file = join(dir, lesson, 'manifest.json');
    if (!existsSync(file)) continue;
    const m = JSON.parse(readFileSync(file, 'utf8')) as LessonManifest;
    assert.deepEqual(manifestProblems(m), [], `${lesson} must validate`);
    for (const sc of m.scenes) {
      if (!sc.board) continue;
      assert.ok(existsSync(join('public', sc.board.plate)), `${lesson}/${sc.id}: plate ${sc.board.plate} is not on disk`);
    }
  }
}

// The board draws only what its steps have reached.
{
  const board = {
    template: 'rounding_hill',
    plate: 'board/hill_plate.png',
    steps: [
      { t_ms: 0, op: 'draw' as const, element: 'hill' },
      { t_ms: 400, op: 'draw' as const, element: 'flag_left', text_key: 'hill_left' },
      { t_ms: 1800, op: 'marker' as const, element: 'ball', text_key: 'n68' },
      { t_ms: 3600, op: 'move' as const, element: 'ball', to: 'right' },
    ],
  };
  let v = boardView(board, 0);
  assert.deepEqual(v.order, ['hill'], 'nothing before its step');
  v = boardView(board, 1000);
  assert.deepEqual(v.order, ['hill', 'flag_left']);
  assert.equal(v.labels.flag_left, '٦٠');
  v = boardView(board, 4000);
  assert.equal(v.labels.ball, '٦٨');
  assert.equal(v.side, 'right', 'the ball rolls to the nearer ten');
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
