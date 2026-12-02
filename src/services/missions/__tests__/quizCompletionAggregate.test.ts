import test from 'node:test';
import assert from 'node:assert/strict';
import { processMissionCompletion } from '../missionCompletion';
import { curriculumService } from '../../curriculum/curriculumService';
import { storageService } from '../../storage';

const student: any = { id: 'student_agg', name: 'TEST', age: 10, grade: '5', country: 'EG', curriculum: 'x', academicYear: '2026', preferredLanguage: 'fr', subjects: [], interviewAnswers: {}, isOnboarded: true, createdAt: '', updatedAt: '' };
const conceptId = curriculumService.getAllLessons().find((l) => l.concepts.length > 0)!.concepts[0].id;
const mission = (type: string): any => ({ id: `m_${type}_${Math.random()}`, studentId: student.id, date: '2026-11-25', subject: 'Maths', title: 't', type, estimatedMinutes: 8, whyNow: 'w', originTag: 'official', successCriterion: 's', status: 'pending', conceptId });
const run = async (outcomeParams: any) => {
  let calls = 0;
  const storage: any = Object.create(storageService);
  const r = await processMissionCompletion({ student, mission: mission('quiz'), outcomeParams, storage, onRecordEvidence: async () => { calls += 1; return {} as any; } });
  return { r, calls };
};

test('default (no flag): score still adds the aggregate evidence entry (other callers unchanged)', async () => {
  const { r, calls } = await run({ score: 0.8, modality: 'quiz' });
  assert.equal(calls, 1); assert.equal(r.evidenceAdded, true);
});
test('opt-in flag: no aggregate entry, outcome/score/XP path unchanged, evidenceAdded true', async () => {
  const { r, calls } = await run({ score: 0.8, modality: 'quiz', questionEvidenceRecorded: true });
  assert.equal(calls, 0);
  assert.equal(r.success, true);
  assert.equal(r.evidenceAdded, true);
  assert.equal(r.outcome?.score, 0.8);
  assert.equal(r.gamificationAwarded, true);
});
test('flag without a concept adds nothing and claims nothing', async () => {
  const m = mission('quiz'); delete m.conceptId;
  const r = await processMissionCompletion({ student, mission: m, outcomeParams: { score: 0.8, modality: 'quiz', questionEvidenceRecorded: true }, storage: Object.create(storageService) });
  assert.equal(r.evidenceAdded, false);
});
test('no score and no flag: no evidence (existing behaviour)', async () => {
  const { r, calls } = await run({ modality: 'homework' });
  assert.equal(calls, 0); assert.equal(r.evidenceAdded, false);
});
