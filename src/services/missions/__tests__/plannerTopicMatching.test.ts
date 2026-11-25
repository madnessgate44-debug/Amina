import test from 'node:test';
import assert from 'node:assert/strict';
import { planDailyMissions } from '../missionPlanner';

const student: any = { id: 'fx', name: 'TEST', grade: '5e année primaire' };
const plan = (subject: string, topic: string, language: 'fr' | 'ar' | 'en' = 'fr') => {
  const dayRecord: any = { id: 'd', studentId: 'fx', date: '2026-11-25', confirmed: true, lessonsCovered: [{ subject, topic }], homeworkAssigned: [], createdAt: '', updatedAt: '', origin: 'student_confirmed' };
  return planDailyMissions({ student, dayRecord, timetable: null, masteryRecords: {}, date: '2026-11-25', language });
};
const lesson = (r: ReturnType<typeof plan>) => r.missions.find((m) => m.type === 'understand_lesson')!;

test('French topic names reach their own lesson, not a lesson containing "les"', () => {
  assert.equal(lesson(plan('Maths', 'Identifier les multiples')).lessonId, 'off_mathfr_2026_u2_l6');
  assert.equal(lesson(plan('الرياضيات بالفرنسية (Maths)', 'Identifier les multiples', 'ar')).lessonId, 'off_mathfr_2026_u2_l6');
  assert.equal(lesson(plan('Maths', 'Facteurs ou multiples')).lessonId, 'off_mathfr_2026_u2_l8');
  assert.equal(lesson(plan('Maths', 'Arrondir les nombres décimaux')).lessonId, 'off_math_u1_l5');
});
test('PPCM spellings (dots, case, accents) reach a PPCM lesson, never an unrelated one', () => {
  for (const t of ['PPCM', 'P.P.C.M.', 'ppcm', 'Plus petit commun multiple']) {
    const id = lesson(plan('Mathématiques', t)).lessonId!;
    assert.ok(['off_math_u2_l7', 'off_mathfr_2026_u2_l7'].includes(id), `${t} -> ${id}`);
  }
});
test('different multiples topics are NOT forced onto one lesson', () => {
  const ids = new Set(['Identifier les multiples', 'Facteurs ou multiples', 'Plus petit commun multiple'].map((t) => lesson(plan('Maths', t)).lessonId));
  assert.equal(ids.size, 3);
});
test('mission title and reason are in the UI language', () => {
  const fr = lesson(plan('Maths', 'Identifier les multiples', 'fr'));
  assert.match(fr.title, /^Comprendre : /); assert.match(fr.whyNow, /Vu à l’école/); assert.match(fr.successCriterion, /Suivre/);
  assert.doesNotMatch(fr.title + fr.whyNow, /Understand|Covered/);
  const en = lesson(plan('Maths', 'Identifier les multiples', 'en')); assert.match(en.title, /^Understand: /);
  const ar = lesson(plan('Maths', 'Identifier les multiples', 'ar')); assert.match(ar.title, /^فهم واستيعاب/);
});
test('unmatched topic keeps the existing fallback (first subject concept), no crash', () => {
  assert.ok(lesson(plan('Maths', 'xyzzy plugh')).lessonId);
});
test('a mission from the planner carries no score or mastery fields', () => {
  for (const m of plan('Maths', 'Identifier les multiples').missions) assert.ok(!('score' in m) && !('masteryScore' in m));
});
