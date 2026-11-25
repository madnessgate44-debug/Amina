import test from 'node:test';
import assert from 'node:assert/strict';
import { planDailyMissions, matchConcepts } from '../missionPlanner';
import { curriculumService } from '../../curriculum/curriculumService';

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
test('PPCM exists as two official editions with the same title: ambiguous, no edition chosen by order', () => {
  for (const t of ['PPCM', 'P.P.C.M.', 'ppcm', 'Plus petit commun multiple']) {
    const m = lesson(plan('Mathématiques', t));
    assert.equal(m.lessonId, undefined, `${t} must not open an arbitrary edition`);
    assert.equal(m.conceptId, undefined);
    assert.match(m.whyNow, /Plusieurs éditions/);
    assert.match(m.title, /^Leçon du jour : /);
  }
  assert.equal(lesson(plan('Mathématiques', 'PPCM', 'en')).lessonId, undefined);
  assert.match(lesson(plan('Mathématiques', 'PPCM', 'ar')).whyNow, /أكثر من نسخة/);
});
test('matchConcepts reports match / ambiguous / none', () => {
  const flat = curriculumService.getFlatConcepts();
  assert.equal(matchConcepts('subj_math', 'Identifier les multiples', flat).status, 'match');
  assert.equal(matchConcepts('subj_math', 'P.P.C.M.', flat).status, 'ambiguous');
  assert.equal(matchConcepts('subj_math', 'xyzzy plugh', flat).status, 'none');
  assert.equal(matchConcepts('subj_math', 'les de la', flat).status, 'none');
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
test('unmatched topic opens no arbitrary lesson (no lessonId), in every language', () => {
  for (const l of ['fr', 'ar', 'en'] as const) {
    const m = lesson(plan('Maths', 'xyzzy plugh', l));
    assert.equal(m.lessonId, undefined);
    assert.equal(m.conceptId, undefined);
  }
  assert.match(lesson(plan('Maths', 'xyzzy plugh', 'fr')).whyNow, /pas été trouvée/);
});
test('stop-word-only topic does not hit Arrondir or any lesson', () => {
  assert.equal(lesson(plan('Maths', 'les des la')).lessonId, undefined);
});
test('a mission from the planner carries no score or mastery fields', () => {
  for (const m of plan('Maths', 'Identifier les multiples').missions) assert.ok(!('score' in m) && !('masteryScore' in m));
});
