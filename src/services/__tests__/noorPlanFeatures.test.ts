/**
 * Mademoiselle Noor plan: animated lesson scenes, feed personalization, summon control.
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { curriculumService } from '../curriculum/curriculumService';
import { prioritizeLikedSubjects, buildFeedQueue } from '../reels/feedQueue';
import { Reel } from '../../types/reel';

let passed = 0;
const pending: Promise<void>[] = [];
const test = (name: string, fn: () => void | Promise<void>) => {
  const fail = (e: any) => { console.error(`❌ [FAIL] ${name}: ${e.message}`); process.exitCode = 1; };
  try {
    const r = fn();
    if (r && typeof (r as Promise<void>).then === 'function') {
      pending.push((r as Promise<void>).then(() => { passed++; console.log(`✅ [PASS] ${name}`); }, fail));
    } else { passed++; console.log(`✅ [PASS] ${name}`); }
  } catch (e: any) { fail(e); }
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

test('nav follows the Figma design: Noor is the Accueil surface itself, shell keeps four tabs', () => {
  const feed = readFileSync(new URL('../../components/feed/FeedScreen.tsx', import.meta.url), 'utf8');
  assert.ok(!feed.includes('<NoorSummon'));
  const home = readFileSync(new URL('../../components/home/HomeScreen.tsx', import.meta.url), 'utf8');
  // She used to float over Accueil as a summon button; HOME is now her own room,
  // so the rule is that she is present on Accueil (and only Accueil), not a chip.
  assert.ok(home.includes('/noor/canonical/portrait.png'));
  assert.ok(!home.includes('Floating Noor Avatar Button'));
  const nav = readFileSync(new URL('../../components/layout/BottomNav.tsx', import.meta.url), 'utf8');
  for (const id of ["'home'", "'feed'", "'learn'", "'profile'"]) assert.ok(nav.includes(`id: ${id}`));
});

test('Arabic brand name is the agreed one and the old one is gone from UI sources', () => {
  const nav = readFileSync(new URL('../../i18n/translations.ts', import.meta.url), 'utf8');
  assert.ok(nav.includes('مادموزيل نور'));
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
  assert.strictEqual(kinds.size, new Set(PLAY_ORDER).size);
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

test('mixed feed: a break after every other reel, starting after the first', () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5, 8].filter(shouldBreakAfter), [0, 2, 4, 8]);
});

import { CHECKIN_REPLIES } from '../../components/home/NoorCheckIn';
test('check-in: every answer gets a reply and a valid next tab', () => {
  for (const k of ['great', 'ok', 'tired', 'stuck'] as const) {
    assert.ok(CHECKIN_REPLIES[k].reply.length > 5);
    assert.ok(['feed', 'library', 'companion'].includes(CHECKIN_REPLIES[k].action));
  }
});

import { splitIntoBlocks, joinSelected, inferChaptersFromPages, findChapters } from '../myBooks/passages';

test('text items split into paragraph blocks by vertical gap', () => {
  const it = (str: string, y: number) => ({ str, transform: [1, 0, 0, 1, 0, y] });
  const blocks = splitIntoBlocks([it('Line one', 700), it('line two.', 688), it('Second paragraph', 650), it('continues here.', 638)]);
  assert.deepStrictEqual(blocks, ['Line one line two.', 'Second paragraph continues here.']);
  const few = splitIntoBlocks([it('Chapter 1', 780), it('Para line a', 730), it('para line b', 714), it('Next para', 660), it('more', 644)]);
  assert.deepStrictEqual(few, ['Chapter 1', 'Para line a para line b', 'Next para more']);
  assert.deepStrictEqual(splitIntoBlocks([]), []);
});

test('selected passages are joined in page order and bounded', () => {
  assert.strictEqual(joinSelected(['a', 'b', 'c'], [2, 0, 2]), 'a\n\nc');
  assert.strictEqual(joinSelected(['x'.repeat(5000)], [0]).length, 3000);
});

test('chapters are inferred only from heading-like lines, marked inferred, never invented', () => {
  const ch = inferChaptersFromPages([
    { page: 1, blocks: ['Just text about plants.'] },
    { page: 3, blocks: ['Chapter 2: Plants', 'Body'] },
    { page: 5, blocks: ['الوحدة الأولى: النبات', 'نص'] },
  ]);
  assert.deepStrictEqual(ch.map((c) => [c.page, c.source]), [[3, 'inferred'], [5, 'inferred']]);
  assert.deepStrictEqual(inferChaptersFromPages([{ page: 1, blocks: ['nothing here'] }]), []);
});

test('outline wins over inference and a missing outline falls back to scanning', async () => {
  const doc: any = {
    numPages: 2, getPage: async () => ({}), destroy: async () => {},
    getOutline: async () => [{ title: 'Intro', dest: [{ ref: 1 }] }],
    getPageIndex: async () => 1,
  };
  const a = await findChapters(doc, async () => ['Chapter 9']);
  assert.deepStrictEqual(a, [{ title: 'Intro', page: 2, source: 'outline' }]);
  const b = await findChapters({ numPages: 2, getPage: async () => ({}), destroy: async () => {} } as any, async (n) => (n === 2 ? ['Lesson 4 Light'] : []));
  assert.deepStrictEqual(b.map((c) => c.source), ['inferred']);
});

test('requestStudyPage with selected text sends only that text', async () => {
  const sent: any[] = [];
  const fetchImpl = (async (_u: any, init: any) => { sent.push(JSON.parse(init.body)); return { json: async () => ({ reply: 'ok', cards: [] }) } as any; }) as any;
  const { requestStudyPage } = await import('../myBooks/studyPageService');
  await requestStudyPage({ book: { id: 'b', title: 'T', kind: 'pdf', pageCount: 9, subject: 'x' } as any, pageNumber: 4, mode: 'explain', language: 'en', selectedText: ' picked ', fetchImpl });
  assert.strictEqual(sent[0].pageText, 'picked');
  assert.ok(!('imageBase64' in sent[0]));
  assert.strictEqual(sent[0].pageNumber, 4);
});

import { getPageBlocks } from '../myBooks/pdfService';

async function openSample(name: string): Promise<any> {
  const mod: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(readFileSync(new URL(`./fixtures/${name}`, import.meta.url)));
  return mod.getDocument({ data, isEvalSupported: false }).promise;
}

test('curriculum-linked maths and hunt cards use real lesson data', async () => {
  const { OFFICIAL_CURRICULUM_LESSONS: L } = await import('../../data/officialCurriculum');
  const { buildPlayBreak: build, curriculumMathsPool } = await import('../play/playBreaks');
  assert.ok(curriculumMathsPool(L).length > 10);
  for (const lang of ['ar', 'fr', 'en'] as const) {
    for (let slot = 0; slot < 40; slot++) {
      const c = build(slot, lang, L);
      if (c.kind === 'maths') {
        assert.ok(c.source && c.options![c.answerIndex!] !== undefined, 'maths has source and valid answer');
        const hit = curriculumMathsPool(L).find((x) => x.ex.question === c.prompt);
        assert.ok(hit && hit.ex.expectedAnswer === c.options![c.answerIndex!], 'answer equals the curriculum expectedAnswer');
      }
      if (c.kind === 'hunt' && c.source) assert.ok(/\d/.test(c.text!), 'hunt names a real page');
    }
  }
  assert.strictEqual(build(1, 'en').source, undefined, 'without lessons it stays the generic sample');
});

test('real Arabic PDF (glyph-per-item, presentation forms): blocks come out in reading order', async () => {
  const doc = await openSample('arabic_sample.pdf');
  const b1 = await getPageBlocks(doc, 1);
  assert.strictEqual(b1.length, 3);
  assert.strictEqual(b1[0], 'الوحدة الأولى: النبات');
  assert.ok(b1[1].startsWith('تحتاج النباتات إلى الماء والضوء لتنمو.') && b1[1].endsWith('وتعطي الثمار.'));
  assert.ok(b1[2].includes('لأنها') && b1[2].includes('الأكسجين') && b1[2].endsWith('في الهواء.'));
  const chapters = await findChapters(doc, (n) => getPageBlocks(doc, n));
  assert.deepStrictEqual(chapters.map((c) => [c.title, c.page, c.source]), [
    ['الوحدة الأولى: النبات', 1, 'inferred'],
    ['الوحدة الثانية: الحيوان', 2, 'inferred'],
  ]);
});

test('real English PDF: blocks and chapters', async () => {
  const doc = await openSample('english_sample.pdf');
  const b = await getPageBlocks(doc, 1);
  assert.strictEqual(b[0], 'Chapter 1: Plants');
  assert.ok(b[1].startsWith('Plants need water'));
  const chapters = await findChapters(doc, (n) => getPageBlocks(doc, n));
  assert.deepStrictEqual(chapters.map((c) => c.page), [1, 2]);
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
  await Promise.all(pending);
  console.log(`NOOR PLAN SUITE: ${passed} PASSED`);
})();
