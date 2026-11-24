/**
 * Mademoiselle Noor plan: animated lesson scenes, feed personalization, summon control.
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { curriculumService } from '../curriculum/curriculumService';
import { prioritizeLikedSubjects, buildFeedQueue } from '../reels/feedQueue';
import { Reel } from '../../types/reel';

let passed = 0;
const test = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log(`✅ [PASS] ${name}`); }
  catch (e: any) { console.error(`❌ [FAIL] ${name}: ${e.message}`); process.exitCode = 1; }
};

import { MUSCLE_STEPS, MUSCLE_LESSON_ID, poseFromSlider } from '../../components/animations/MuscleLessonAnimation';
import { elbowGeometry } from '../../components/animations/ElbowDiagram';
import { expressionForState } from '../../components/stage/NourCharacter';
import { existsSync } from 'node:fs';

const muscle = curriculumService.getAvailableLessons().find((l) => l.id === MUSCLE_LESSON_ID);

test('authored animation targets a real available lesson', () => {
  assert.ok(muscle, 'lesson missing');
  assert.strictEqual(muscle!.titleFr, 'Les os et les muscles');
});

test('every French caption is a sentence from the lesson text, not invented', () => {
  const text = (muscle!.readingText || '') + ' ' + muscle!.concepts.map((c) => c.sourceTextFr || '').join(' ');
  const norm = (x: string) => x.replace(/\s+/g, ' ').trim();
  for (const s of MUSCLE_STEPS.filter((x) => x.id !== 'try')) {
    assert.ok(norm(text).includes(norm(s.fr)), `caption not in lesson: ${s.id}`);
  }
});

test('geometry: bending shortens the flexor and lengthens the extensor', () => {
  const len = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
  const g0 = elbowGeometry(0);
  const g1 = elbowGeometry(1);
  assert.ok(len(g1.flexorOrigin, g1.flexorInsert) < len(g0.flexorOrigin, g0.flexorInsert) * 0.8);
  assert.ok(len(g1.extensorOrigin, g1.extensorInsert) > len(g0.extensorOrigin, g0.extensorInsert));
});

test('muscle states follow the lesson: flexion contracts flexor, extension reverses', () => {
  const f = MUSCLE_STEPS.find((s) => s.id === 'flexion')!.pose;
  const e = MUSCLE_STEPS.find((s) => s.id === 'extension')!.pose;
  assert.ok(f.flexor > 0 && f.extensor < 0 && f.bend === 1);
  assert.ok(e.extensor > 0 && e.flexor < 0 && e.bend === 0);
  assert.ok(poseFromSlider(1).flexor > 0 && poseFromSlider(0).extensor > 0);
});

test('Noor uses the approved expression images', () => {
  for (const n of ['normal', 'proud', 'curious', 'encouraging']) assert.ok(existsSync(new URL(`../../../public/noor/${n}.webp`, import.meta.url)), n);
  assert.strictEqual(expressionForState('thinking'), 'curious');
  assert.strictEqual(expressionForState('idle'), 'normal');
});

const mk = (id: string, subject: string, conceptId = id): Reel => ({ id, conceptId, subjectName: subject } as unknown as Reel);

test('liked subjects move ahead, current reel and closer stay put', () => {
  const q = [mk('a', 'Maths'), mk('b', 'Maths'), mk('c', 'Science'), mk('d', 'Arabic'), mk('z', 'x', 'closer')];
  const out = prioritizeLikedSubjects(q, 0, ['science']);
  assert.deepStrictEqual(out.map((r) => r.id), ['a', 'c', 'b', 'd', 'z']);
  assert.deepStrictEqual(prioritizeLikedSubjects(q, 0, []).map((r) => r.id), q.map((r) => r.id));
});

test('feed queue builder accepts likedSubjects and still returns reels', () => {
  const base = { studentId: 's1', language: 'ar' as const, mastery: {}, dueReviews: [], todaySubjects: [], sessionMinutes: 10, now: new Date('2026-11-24T10:00:00Z') };
  const a = buildFeedQueue(base);
  const b = buildFeedQueue({ ...base, likedSubjects: ['Science'] });
  assert.ok(a.reels.length > 0 && b.reels.length === a.reels.length);
});

test('feed renders the summonable Noor control and the shell keeps four tabs', () => {
  const feed = readFileSync(new URL('../../components/feed/FeedScreen.tsx', import.meta.url), 'utf8');
  assert.ok(feed.includes('<NoorSummon'));
  const nav = readFileSync(new URL('../../components/layout/BottomNav.tsx', import.meta.url), 'utf8');
  for (const id of ["'home'", "'feed'", "'learn'", "'companion'"]) assert.ok(nav.includes(`id: ${id}`));
});

test('Arabic brand name is the agreed one and the old one is gone from UI sources', () => {
  const nav = readFileSync(new URL('../../i18n/translations.ts', import.meta.url), 'utf8');
  assert.ok(nav.includes('مضموزيل نور'));
  assert.ok(!nav.includes('مس نور'));
});

import { clampPassage, requestStudyPassage, MAX_PASSAGE_PAGES } from '../myBooks/studyPageService';

test('passage selection is clamped, ordered and bounded', () => {
  assert.deepStrictEqual(clampPassage(3, 2, 10), { from: 3, to: 3 });
  assert.deepStrictEqual(clampPassage(3, 99, 10), { from: 3, to: 3 + MAX_PASSAGE_PAGES - 1 });
  assert.deepStrictEqual(clampPassage(0, 2, 10), { from: 1, to: 2 });
  assert.deepStrictEqual(clampPassage(9, 12, 10), { from: 9, to: 10 });
});

import { buildPlayBreak, shouldBreakAfter, PLAY_ORDER } from '../play/playBreaks';

test('feed play breaks: varied kinds, deterministic, valid maths answers', () => {
  const kinds = new Set(Array.from({ length: 10 }, (_, i) => buildPlayBreak(i).kind));
  assert.strictEqual(kinds.size, PLAY_ORDER.length);
  assert.deepStrictEqual(buildPlayBreak(7), buildPlayBreak(7));
  for (let i = 0; i < 40; i++) {
    const c = buildPlayBreak(i);
    if (c.kind === 'maths') {
      const [a, b] = c.prompt!.split('×').map((x) => parseInt(x, 10));
      assert.strictEqual(Number(c.options![c.answerIndex!]), a * b);
      assert.strictEqual(new Set(c.options).size, 3);
    }
  }
});

test('breaks come after every third reel, not at the start', () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5, 8].filter(shouldBreakAfter), [2, 5, 8]);
});

import { CHECKIN_REPLIES } from '../../components/home/NoorCheckIn';
test('check-in: every answer gets a reply and a valid next tab', () => {
  for (const k of ['great', 'ok', 'tired', 'stuck'] as const) {
    assert.ok(CHECKIN_REPLIES[k].reply.length > 5);
    assert.ok(['feed', 'library', 'companion'].includes(CHECKIN_REPLIES[k].action));
  }
});

(async () => {
  const sent: any[] = [];
  const fetchImpl = (async (_u: any, init: any) => {
    sent.push(JSON.parse(init.body));
    return { json: async () => ({ reply: 'r' + sent.length, cards: [] }) } as any;
  }) as any;
  const book: any = { id: 'b', title: 'T', kind: 'images', subject: 'Science', pages: [1, 2, 3, 4, 5].map((i) => ({ index: i, dataUrl: 'data:image/png;base64,AAAA' })) };
  try {
    const r = await requestStudyPassage({ book, from: 2, to: 4, totalPages: 5, language: 'ar', fetchImpl });
    assert.strictEqual(r.parts.length, 3);
    assert.deepStrictEqual(sent.map((b) => b.pageNumber), [2, 3, 4], 'each page sent on its own');
    assert.ok(sent.every((b) => !('pages' in b)), 'never the whole book');
    passed++; console.log('✅ [PASS] passage explain sends each selected page as its own request');
  } catch (e: any) { console.error(`❌ [FAIL] passage request: ${e.message}`); process.exitCode = 1; }
  console.log(`NOOR PLAN SUITE: ${passed} PASSED`);
})();
