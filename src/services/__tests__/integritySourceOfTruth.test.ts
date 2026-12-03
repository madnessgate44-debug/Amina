/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { buildNormalizedTeacherContext, buildDiagnosticForConcept } from '../teacher/teacherContextEngine';
import { planDailyMissions } from '../missions/missionPlanner';
import { curriculumService } from '../curriculum/curriculumService';
import { createInitialMasteryRecord, addEvidenceToMastery, formatMasteryView } from '../mastery/masteryEngine';
import { getAllSpacedReviewSchedules, computeConceptReviewSchedule, getDueReviewConcepts } from '../review/spacedReviewScheduler';
import { reconcileDayWithTimetable } from '../reconstruction/dayRecordReconciliation';
import { processMissionCompletion } from '../missions/missionCompletion';
import { storageService } from '../storage';
import { Student, DayRecord, Timetable, Mission, MissionOutcome, MasteryRecord } from '../../types';
import { ensureDefaultCollections, saveItem } from '../collections/collectionService';
import { findConceptForHomework } from '../homework/homeworkGenerator';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`✅ [PASS] ${message}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${message}`);
    failed++;
  }
}

async function runIntegrityTests() {
  console.log('--- STARTING PHASE 3A: INTEGRITY & SOURCE-OF-TRUTH TEST SUITE ---\n');

  // =========================================================================
  // TEST 1: No student → no fake student created
  // =========================================================================
  console.log('Test 1: Student Identity Integrity');
  const teacherContextNoStudent = buildNormalizedTeacherContext({
    student: null,
    currentDayRecord: null,
    timetable: null,
    masteryRecords: {},
    nextPendingMission: null,
  });
  assert(teacherContextNoStudent.student === null, '1.1: Teacher context student is null when no student exists');
  assert(teacherContextNoStudent.studentName === 'صديقي', '1.2: Uses neutral fallback display name without creating synthetic DB user');

  const missionPlanNoStudent = planDailyMissions({
    student: null,
    masteryRecords: {},
  });
  assert(missionPlanNoStudent.missions.length === 0, '1.3: Mission planner creates 0 missions when student is null');
  assert(missionPlanNoStudent.explanation.emptyReason === 'no_student', '1.4: Safe empty reason "no_student" emitted');
  assert(missionPlanNoStudent.explanation.needsSchoolInformation === true, '1.5: Fails safely to onboarding / profile setup');

  // =========================================================================
  // TEST 2: No timetable → no fake timetable silently created
  // =========================================================================
  console.log('\nTest 2: Timetable Integrity');
  const reconNoTimetable = reconcileDayWithTimetable(
    {
      lessonsCovered: [{ subject: 'الرياضيات', topic: 'الكسور' }],
      homeworkAssigned: [],
      notes: 'درس رياضيات',
      detectedConfidence: 'high',
    },
    null,
    'sunday',
    'ar'
  );
  assert(reconNoTimetable.discrepancies.missingTimetableSubjects === undefined, '2.1: Reconciler does not invent timetable mismatch when timetable is null');
  assert(reconNoTimetable.discrepancies.unexpectedSubjects === undefined, '2.2: Reconciler does not flag unexpected subjects when timetable is null');

  // =========================================================================
  // TEST 3: No curriculum lesson → no synthetic lesson returned
  // =========================================================================
  console.log('\nTest 3: Curriculum Source of Truth');
  const nonExistentLesson = curriculumService.getLessonById('fake_non_existent_lesson_999');
  assert(nonExistentLesson === undefined, '3.1: Unknown lesson ID returns undefined, not a synthetic lesson object');

  const diagnosticNoLesson = buildDiagnosticForConcept(null, null, 'أمينة');
  assert(diagnosticNoLesson.conceptId === 'none', '3.2: Safe fallback diagnostic has conceptId none');
  assert(diagnosticNoLesson.options.length === 0, '3.3: Does not fabricate fake diagnostic options when lesson is missing');

  // =========================================================================
  // TEST 4: Unknown subject → does not become Science
  // =========================================================================
  console.log('\nTest 4: Review Subject Mapping & Metadata');
  const testStudentId = 'student_real_123';
  const realConcepts = curriculumService.getFlatConcepts();
  const mathConcept = realConcepts.find((c) => c.subjectId === 'subj_math');
  const frenchConcept = realConcepts.find((c) => c.subjectId === 'subj_french');
  const englishConcept = realConcepts.find((c) => c.subjectId === 'subj_english');
  const socialConcept = realConcepts.find((c) => c.subjectId === 'subj_social_studies');
  const ictConcept = realConcepts.find((c) => c.subjectId === 'subj_ict');
  const islamicConcept = realConcepts.find((c) => c.subjectId === 'subj_islamic');
  const calligConcept = realConcepts.find((c) => c.subjectId === 'subj_calligraphy');

  assert(Boolean(mathConcept), '4.1: Mathematics concept exists in authoritative curriculum');
  assert(Boolean(frenchConcept), '4.2: French concept exists in authoritative curriculum');
  assert(Boolean(englishConcept), '4.3: English concept exists in authoritative curriculum');
  assert(Boolean(socialConcept), '4.4: Social studies concept exists in authoritative curriculum');
  assert(Boolean(ictConcept), '4.5: ICT concept exists in authoritative curriculum');
  assert(Boolean(islamicConcept), '4.6: Islamic studies concept exists in authoritative curriculum');
  assert(Boolean(calligConcept), '4.7: Calligraphy concept exists in authoritative curriculum');

  // Test schedule metadata for distinct subjects
  if (mathConcept) {
    const initMath = createInitialMasteryRecord(testStudentId, mathConcept.id);
    const noEvidenceSched = computeConceptReviewSchedule(testStudentId, mathConcept, initMath);
    assert(noEvidenceSched === null, '4.8: Concept with zero evidence does not enter spaced review queue');

    const { updatedRecord: mathMastery } = addEvidenceToMastery(initMath, {
      correctness: 'full',
      difficulty: 0.5,
      independence: 'unassisted',
      modality: 'quiz',
    });
    const mathSched = computeConceptReviewSchedule(testStudentId, mathConcept, mathMastery, { language: 'ar' });
    assert(mathSched !== null && mathSched.subjectName.includes('الرياضيات'), '4.9: Mathematics displays Arabic Mathematics name, not Science');
  }

  if (englishConcept) {
    const initEng = createInitialMasteryRecord(testStudentId, englishConcept.id);
    const { updatedRecord: engMastery } = addEvidenceToMastery(initEng, {
      correctness: 'full',
      difficulty: 0.5,
      independence: 'unassisted',
      modality: 'quiz',
    });
    const engSched = computeConceptReviewSchedule(testStudentId, englishConcept, engMastery, { language: 'ar' });
    assert(engSched !== null && engSched.subjectName.includes('الإنجليزية'), '4.10: English displays English subject name, not Science');
  }

  if (islamicConcept) {
    const initIsl = createInitialMasteryRecord(testStudentId, islamicConcept.id);
    const { updatedRecord: islMastery } = addEvidenceToMastery(initIsl, {
      correctness: 'full',
      difficulty: 0.5,
      independence: 'unassisted',
      modality: 'quiz',
    });
    const islSched = computeConceptReviewSchedule(testStudentId, islamicConcept, islMastery, { language: 'ar' });
    assert(islSched !== null && (islSched.subjectName.includes('الدينية') || islSched.subjectName.includes('التربية')), '4.11: Islamic studies displays religious education name, not Science');
  }

  // Unknown subject test
  const fakeConcept: any = {
    id: 'unknown_c1',
    subjectId: 'subj_robotics_ai',
    nameAr: 'مقدمة في الروبوتات',
    nameEn: 'Intro to Robotics',
    origin: 'official',
  };
  const initFake = createInitialMasteryRecord(testStudentId, fakeConcept.id);
  const { updatedRecord: fakeMastery } = addEvidenceToMastery(initFake, {
    correctness: 'full',
    difficulty: 0.5,
    independence: 'unassisted',
    modality: 'quiz',
  });
  const unknownSched = computeConceptReviewSchedule(testStudentId, fakeConcept, fakeMastery, { language: 'ar' });
  assert(unknownSched !== null && !unknownSched.subjectName.includes('العلوم'), '4.12: Unknown subject does NOT silently become Science');
  assert(unknownSched !== null && unknownSched.subjectName === 'subj_robotics_ai', '4.13: Unknown subject safely defaults to subjectId identifier');

  // =========================================================================
  // TEST 5: No mastery evidence → does not imply mastery
  // =========================================================================
  console.log('\nTest 5: Mastery Integrity');
  const initialRecord = createInitialMasteryRecord(testStudentId, 'test_concept');
  assert(initialRecord.score === 0.5, '5.1: Initial mastery score is at baseline floor 0.5');
  assert(initialRecord.confidence === 0.0, '5.2: Initial confidence is exactly 0.0 (untested)');
  assert(initialRecord.evidenceLog.length === 0, '5.3: Initial evidenceLog has 0 entries');
  const view = formatMasteryView(initialRecord, 'ar');
  assert(view.hasEvidence === false, '5.4: Mastery view explicitly reports hasEvidence=false');
  assert(view.compositeLabel.includes('دون أدلة'), '5.5: Mastery label clearly indicates no evidence yet');

  // =========================================================================
  // TEST 6: Demo curriculum isolation
  // =========================================================================
  console.log('\nTest 6: Demo Curriculum Isolation');
  const allLessons = curriculumService.getAllLessons();
  const hasDemoLessons = allLessons.some((l) => (l.originTag as string) === 'demo' || l.id.startsWith('demo_'));
  assert(!hasDemoLessons, '6.1: Authoritative curriculum contains 0 demo-origin lessons');
  assert(allLessons.length >= 10, '6.2: Authoritative curriculum contains full set of official Egyptian lessons');

  // =========================================================================
  // TEST 7: Mission planner does NOT arbitrarily restrict subjects to 4
  // =========================================================================
  console.log('\nTest 7: Mission Planner Subject Breadth');
  const realStudent: Student = {
    id: 'student_noor_real',
    name: 'أمينة',
    age: 10,
    grade: 'الصف الخامس الابتدائي',
    country: 'Egypt',
    curriculum: 'Egyptian Bilingue',
    academicYear: '2026',
    preferredLanguage: 'ar',
    subjects: ['اللغة العربية', 'الرياضيات بالفرنسية', 'العلوم بالفرنسية'],
    interviewAnswers: {
      enjoyMost: 'العلوم',
      hardest: 'الرياضيات',
      learningStyle: 'games',
      sessionDuration: '30min',
      upcomingExams: '',
    },
    isOnboarded: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const dayRecordWithSixSubjects: DayRecord = {
    id: 'dr_multi_subj',
    studentId: realStudent.id,
    date: '2026-10-07',
    lessonsCovered: [
      { subject: 'اللغة العربية', topic: 'قراءة' },
      { subject: 'الرياضيات بالفرنسية (Maths)', topic: 'الكسور' },
      { subject: 'العلوم بالفرنسية (Sciences)', topic: 'النباتات' },
      { subject: 'اللغة الفرنسية', topic: 'حوار' },
      { subject: 'اللغة الإنجليزية', topic: 'قواعد' },
      { subject: 'الدراسات الاجتماعية', topic: 'مصر القديمة' },
    ],
    homeworkAssigned: [
      { id: 'hw_1', subject: 'اللغة العربية', description: 'حل تدريبات ص 20', status: 'pending' },
      { id: 'hw_2', subject: 'الرياضيات بالفرنسية (Maths)', description: 'Exercice p 15', status: 'pending' },
      { id: 'hw_3', subject: 'العلوم بالفرنسية (Sciences)', description: 'Schéma p 30', status: 'pending' },
      { id: 'hw_4', subject: 'اللغة الفرنسية', description: 'Vocabulaire', status: 'pending' },
      { id: 'hw_5', subject: 'اللغة الإنجليزية', description: 'Workbook Unit 1', status: 'pending' },
    ],
    confirmed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    origin: 'student_confirmed',
  };

  const planMulti = planDailyMissions({
    student: realStudent,
    dayRecord: dayRecordWithSixSubjects,
    masteryRecords: {},
    availableMinutes: 90,
  });

  const uniqueMissionSubjects = new Set(planMulti.missions.map((m) => m.subject));
  assert(uniqueMissionSubjects.size > 4, '7.1: Mission planner schedules more than 4 subjects when budget & day record warrant it (no arbitrary slice(0, 4))');

  // =========================================================================
  // TEST 8: Mission planner with no learning signal → safe onboarding state
  // =========================================================================
  console.log('\nTest 8: Mission Planner Empty / Safe Fallback');
  const planNoSignal = planDailyMissions({
    student: realStudent,
    dayRecord: null,
    timetable: null,
    masteryRecords: {},
  });
  assert(planNoSignal.missions.length === 0, '8.1: No missions generated when no school signal or history exists');
  assert(planNoSignal.explanation.needsSchoolInformation === true, '8.2: Returns needsSchoolInformation=true flag');
  assert(planNoSignal.explanation.emptyReason === 'needs_school_info', '8.3: Safe explanation reason is "needs_school_info"');

  // =========================================================================
  // TEST 9: Real student + real concept → mastery evidence works normally
  // =========================================================================
  console.log('\nTest 9: Real Evidence Recording Flow');
  if (mathConcept) {
    const initRec = createInitialMasteryRecord(realStudent.id, mathConcept.id);
    const { updatedRecord, newEntry } = addEvidenceToMastery(initRec, {
      correctness: 'full',
      difficulty: 0.5,
      independence: 'unassisted',
      modality: 'quiz',
      notes: 'Solved common fractions comparison independently',
    });
    assert(updatedRecord.score > initRec.score, '9.1: Mastery score increased after full correctness evidence');
    assert(updatedRecord.evidenceLog.length === 1, '9.2: Evidence log has 1 verified entry');
    assert(newEntry.correctness === 'full', '9.3: Evidence entry records full correctness');
    assert(updatedRecord.studentId === realStudent.id, '9.4: Evidence belongs strictly to real active student');
  }

  // =========================================================================
  // TEST 10: Miss Nour adaptive loop continues to work deterministically
  // =========================================================================
  console.log('\nTest 10: Miss Nour Adaptive Pedagogical Loop Continuity');
  const fractionLesson = allLessons.find((l) => l.id.includes('math') || l.id.includes('ar')) || allLessons[0];
  const targetConcept = fractionLesson.concepts[0];
  const diagnostic = buildDiagnosticForConcept(fractionLesson, targetConcept, realStudent.name);
  assert(diagnostic.options.length >= 2, '10.1: Diagnostic question constructed for concept');
  assert(diagnostic.conceptId === targetConcept.id, '10.2: Diagnostic question bound to real curriculum concept');

  // =========================================================================
  // TASK 3 REGRESSION TESTS: Mission Completion Integrity & evidenceAdded
  // =========================================================================
  console.log('\nTask 3 Regression Tests: Authoritative Student ID & Truthful evidenceAdded');

  const savedMissions: Mission[] = [];
  const savedOutcomes: MissionOutcome[] = [];
  const savedMastery: MasteryRecord[] = [];

  const testStorage: any = Object.create(storageService);
  testStorage.saveMission = async (m: Mission) => {
    savedMissions.push(m);
    return storageService.saveMission(m);
  };
  testStorage.saveMissionOutcome = async (o: MissionOutcome) => {
    savedOutcomes.push(o);
    return storageService.saveMissionOutcome(o);
  };
  testStorage.saveMasteryRecord = async (rec: MasteryRecord) => {
    savedMastery.push(rec);
    return storageService.saveMasteryRecord(rec);
  };

  // Test A: Attempt to complete a mission whose studentId belongs to a different student than the active student
  const activeStudent: Student = {
    id: 'student_active_authoritative',
    name: 'أمينة النشطة',
    age: 10,
    grade: 'الصف الخامس الابتدائي',
    country: 'Egypt',
    curriculum: 'Egyptian Bilingue',
    academicYear: '2026',
    preferredLanguage: 'ar',
    subjects: ['اللغة العربية'],
    interviewAnswers: {
      enjoyMost: 'العلوم',
      hardest: 'الرياضيات',
      learningStyle: 'games',
      sessionDuration: '30min',
      upcomingExams: '',
    },
    isOnboarded: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mismatchedMission: Mission = {
    id: 'mission_mismatched_001',
    studentId: 'student_foreign_imposter', // Different student from active student!
    date: '2026-10-08',
    subject: 'الرياضيات',
    title: 'تطبيق مقارنة الكسور',
    type: 'quiz',
    estimatedMinutes: 10,
    whyNow: 'اختبار تشخيصي',
    originTag: 'official',
    successCriterion: 'حل الأسئلة',
    status: 'pending',
    conceptId: mathConcept?.id,
  };

  const resultA = await processMissionCompletion({
    student: activeStudent,
    mission: mismatchedMission,
    outcomeParams: { score: 0.95, modality: 'quiz' },
    storage: testStorage,
  });

  assert(resultA.success === false, 'Test A.1: Completion is safely rejected when student IDs do not match');
  assert(resultA.rejectedReason === 'student_id_mismatch', 'Test A.2: Rejection reason is "student_id_mismatch"');
  assert(resultA.evidenceAdded === false, 'Test A.3: evidenceAdded is false for rejected mission');
  assert(resultA.gamificationAwarded === false, 'Test A.4: No gamification awarded for rejected mission');
  assert(savedMissions.length === 0, 'Test A.5: No completed mission persisted to storage');
  assert(savedOutcomes.length === 0, 'Test A.6: No MissionOutcome persisted to storage');
  assert(savedMastery.length === 0, 'Test A.7: No mastery evidence created for rejected mission');

  // Test B: Complete a mission with a valid conceptId but WITHOUT an evaluated score
  const validConceptMissionNoScore: Mission = {
    id: 'mission_concept_no_score_002',
    studentId: activeStudent.id,
    date: '2026-10-08',
    subject: 'الرياضيات',
    title: 'مراجعة المفهوم بدون تقييم',
    type: 'practice',
    estimatedMinutes: 10,
    whyNow: 'تصفح تدريبي',
    originTag: 'official',
    successCriterion: 'إتمام النشاط',
    status: 'pending',
    conceptId: mathConcept?.id,
  };

  const resultB = await processMissionCompletion({
    student: activeStudent,
    mission: validConceptMissionNoScore,
    outcomeParams: undefined, // WITHOUT evaluated score!
    storage: testStorage,
  });

  assert(resultB.success === true, 'Test B.1: Mission marked completed normally without score');
  assert(resultB.completedMission?.status === 'completed', 'Test B.2: Completed mission status is "completed"');
  assert(resultB.evidenceAdded === false, 'Test B.3: evidenceAdded === false when no evaluated score is provided');
  assert(resultB.outcome?.evidenceAdded === false, 'Test B.4: MissionOutcome.evidenceAdded === false in outcome record');
  assert(savedMastery.length === 0, 'Test B.5: No mastery evidence recorded when score is absent');

  // Test C: Complete a valid mission with active student, matching mission.studentId, authoritative conceptId, and actual evaluated score
  const validEvaluatedMission: Mission = {
    id: 'mission_evaluated_003',
    studentId: activeStudent.id,
    date: '2026-10-08',
    subject: 'الرياضيات',
    title: 'اختبار متقن على مفهوم الكسور',
    type: 'quiz',
    estimatedMinutes: 10,
    whyNow: 'تقييم رسمي للمفهوم',
    originTag: 'official',
    successCriterion: 'الحصول على درجة كاملة',
    status: 'pending',
    conceptId: mathConcept?.id,
  };

  const resultC = await processMissionCompletion({
    student: activeStudent,
    mission: validEvaluatedMission,
    outcomeParams: { score: 1.0, modality: 'quiz' },
    storage: testStorage,
  });

  assert(resultC.success === true, 'Test C.1: Valid mission completes successfully');
  assert(resultC.evidenceAdded === true, 'Test C.2: evidenceAdded === true when authoritative concept and score exist');
  assert(resultC.outcome?.evidenceAdded === true, 'Test C.3: MissionOutcome.evidenceAdded === true');
  assert(resultC.gamificationAwarded === true, 'Test C.4: Gamification awarded on legitimate evaluated completion');
  assert(savedMastery.length === 1, 'Test C.5: Mastery evidence successfully recorded and persisted');

  // --- Section D: T7 "flagged for review" must actually enter the review queue ---
  // The companion writes exactly this evidence when the tutor ladder ends in flag_for_review.
  if (mathConcept) {
    const flagStudentId = 'test_student_t7_flag';
    const before = computeConceptReviewSchedule(
      flagStudentId,
      mathConcept,
      createInitialMasteryRecord(flagStudentId, mathConcept.id)
    );
    assert(before === null, 'Test D.1: no evidence -> concept is not in the review queue');

    const flagRecord = addEvidenceToMastery(
      createInitialMasteryRecord(flagStudentId, mathConcept.id),
      {
        correctness: 'wrong',
        difficulty: 0.5,
        independence: 'revealed',
        modality: 'reel_check',
        notes: 'Flagged for review after repeated explanation attempts',
      }
    ).updatedRecord;

    assert(flagRecord.evidenceCount > 0, 'Test D.2: flagging persists a mastery record with evidence');
    assert(flagRecord.score < 0.6, `Test D.3: flagging lowers the score below 0.6 (got ${flagRecord.score.toFixed(3)})`);

    const after = computeConceptReviewSchedule(flagStudentId, mathConcept, flagRecord);
    assert(after !== null, 'Test D.4: flagged concept enters the review queue (was null before)');
    assert(after?.status === 'just_revealed', `Test D.5: revealed evidence is scheduled as just_revealed (got ${after?.status})`);
    assert(after?.intervalDays === 1, `Test D.6: retry interval is 1 day (got ${after?.intervalDays})`);

    const schedule = getAllSpacedReviewSchedules(flagStudentId, { [mathConcept.id]: flagRecord });
    const flaggedItem = schedule.items.find((i) => i.conceptId === mathConcept.id);
    assert(Boolean(flaggedItem), 'Test D.7: flagged concept is present in the review schedule');
    assert(flaggedItem?.isDue === false && flaggedItem?.status === 'just_revealed',
      'Test D.8: it is queued as upcoming (retry in 1 day), not claimed due immediately');

    const dueInTwoDays = getDueReviewConcepts(flagStudentId, { [mathConcept.id]: flagRecord }, {
      currentDate: new Date(Date.now() + 2 * 24 * 3600 * 1000),
    });
    assert(dueInTwoDays.some((i) => i.conceptId === mathConcept.id),
      'Test D.9: the flagged concept becomes due once its 1-day interval elapses');
  }

  // =========================================================================
  // TEST E: Strict typecheck regression guards
  // These assertions lock the three defects fixed in the strict-typecheck PR:
  // a misplaced (unreachable) diagnostic block, a missing 'practice' evidence
  // modality, and unguarded nullable lesson access in the teacher UI.
  // =========================================================================
  console.log('\nTest E: Strict Typecheck Regression Guards');

  // E.1: buildDiagnosticForConcept must return a live, non-empty diagnostic for a
  // sourced lesson. Before the fix, an unreachable duplicate block disabled
  // control-flow narrowing, so the returned shape could not be trusted.
  const sourcedLesson = allLessons.find((l) => l.exercises && l.exercises.length > 0) || allLessons[0];
  const sourcedDiagnostic = buildDiagnosticForConcept(sourcedLesson, sourcedLesson.concepts[0], 'أمينة');
  assert(sourcedDiagnostic.options.length >= 2,
    'E.1: Diagnostic from a sourced lesson returns real options (dead code removed)');
  assert(sourcedDiagnostic.conceptId === sourcedLesson.concepts[0].id,
    'E.2: Diagnostic stays bound to the requested concept');

  // E.3: 'practice' is a first-class EvidenceModality and is scored like the
  // default weight, so adding it did not change mastery numbers.
  const practiceRecord = addEvidenceToMastery(createInitialMasteryRecord(realStudent.id, mathConcept!.id), {
    correctness: 'full',
    difficulty: 0.5,
    independence: 'unassisted',
    modality: 'practice',
  });
  const defaultWeightRecord = addEvidenceToMastery(createInitialMasteryRecord(realStudent.id, mathConcept!.id), {
    correctness: 'full',
    difficulty: 0.5,
    independence: 'unassisted',
    modality: 'quiz',
  });
  assert(practiceRecord.newEntry.modality === 'practice',
    'E.3: Evidence entry accepts the practice modality');
  assert(Math.abs(practiceRecord.updatedRecord.score - defaultWeightRecord.updatedRecord.score) < 1e-9,
    'E.4: practice modality keeps the default 1.0 weight (no behaviour change)');

  // E.5: Mission completion with a practice modality still records evidence and
  // labels the outcome with the same modality value end to end.
  const practiceMission: Mission = {
    id: 'mission_practice_modality_005',
    studentId: realStudent.id,
    date: '2026-10-22',
    subject: 'الرياضيات',
    title: 'تدريب على الكسور',
    type: 'practice',
    estimatedMinutes: 10,
    whyNow: 'تدريب موجه',
    originTag: 'official',
    successCriterion: 'إتمام التدريب',
    status: 'pending',
    conceptId: mathConcept?.id,
  };
  const practiceResult = await processMissionCompletion({
    student: realStudent,
    mission: practiceMission,
    outcomeParams: { score: 0.8, modality: 'practice' },
    storage: testStorage,
  });
  assert(practiceResult.success === true && practiceResult.evidenceAdded === true,
    'E.5: practice-modality mission records evidence');
  assert(practiceResult.outcome?.modalityUsed === 'practice',
    'E.6: practice modality is preserved on the saved outcome');

  // =========================================================================
  // TEST F: Saving without a collection must never orphan an item
  // =========================================================================
  console.log('\nTest F: Save-to-Collection Integrity');
  {
    const saveStudent: Student = {
      id: 'student_save_integrity',
      name: 'تلميذة اختبار',
      age: 11,
      grade: 'الصف الخامس الابتدائي',
      country: 'Egypt',
      curriculum: 'Egyptian Bilingue',
      academicYear: '2026',
      preferredLanguage: 'ar',
      subjects: ['الرياضيات'],
      interviewAnswers: {
        enjoyMost: '', hardest: '', learningStyle: 'games', sessionDuration: '30min', upcomingExams: '',
      },
      isOnboarded: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await storageService.saveStudent(saveStudent);
    const cols = await ensureDefaultCollections(saveStudent.id, storageService);
    assert(cols.length > 0, 'F.1: default collections exist for a real student before any save');

    // Regression: an item saved with no collection must not be reported as filed.
    const orphan = await saveItem(saveStudent.id, storageService, {
      type: 'lesson',
      sourceId: 'src_orphan',
      title: 'عنصر بلا مجموعة',
      collectionIds: [],
    });
    const colsAfterOrphan = await storageService.getCollections(saveStudent.id);
    const filedAnywhere = colsAfterOrphan.some((c) => c.itemIds.includes(orphan.id));
    assert(filedAnywhere === false,
      'F.2: saving with an empty collection list files the item into no collection (the UI must therefore block this)');

    // The corrected behaviour: a save that names a collection is findable there.
    const target = cols[0];
    const filed = await saveItem(saveStudent.id, storageService, {
      type: 'lesson',
      sourceId: 'src_filed',
      title: 'عنصر محفوظ',
      collectionIds: [target.id],
    });
    const colsAfterFiled = await storageService.getCollections(saveStudent.id);
    const targetAfter = colsAfterFiled.find((c) => c.id === target.id);
    assert(Boolean(targetAfter?.itemIds.includes(filed.id)),
      'F.3: an item saved into a chosen collection is discoverable in that collection');
  }

  // ---- Phase G: branding and localization invariants ----
  console.log('\n--- PHASE G: BRANDING & LOCALIZATION INVARIANTS ---\n');

  {
    const { translations } = await import('../../i18n/translations');
    const locales = ['ar', 'en', 'fr'] as const;

    for (const loc of locales) {
      const t = (translations as Record<string, { app: { name: string } }>)[loc];
      // Owner said the name aloud on 2026-11-24, 2026-12-02 and 2026-12-03:
      // the Arabic UI name is «مادموزيل نور» (with a dal). An earlier note in
      // this file claimed «مضموزيل» was the owner's decision; that was wrong and
      // was corrected on 2026-12-03. The Latin
      // spelling for en/fr is still undecided, so those stay as they were.
      const expected = loc === 'ar' ? 'مادموزيل نور' : 'Miss Noor';
      assert(t.app.name === expected, `G.1.${loc}: product name is "${expected}" (got "${t.app.name}")`);
    }

    const subjects = curriculumService.getSubjectsSummary();
    const missingFr = subjects.filter((s) => !s.subjectNameFr);
    assert(missingFr.length === 0,
      `E.2: every subject has a French name (missing: ${missingFr.map((s) => s.subjectId).join(', ') || 'none'})`);

    const lessonsWithFr = curriculumService.getAllLessons().filter((l) => l.subjectNameFr);
    assert(lessonsWithFr.length === curriculumService.getAllLessons().length,
      'G.3: every lesson carries a French subject name for French mode');

    const mathSummary = subjects.find((s) => s.subjectId === 'subj_math');
    assert(mathSummary?.subjectNameFr === 'Mathématiques',
      `E.4: mathematics renders as "Mathématiques" in French (got "${mathSummary?.subjectNameFr}")`);

    // A locale that exists but is never selected, or is an untranslated copy of English,
    // is worse than a missing one: the UI silently shows the wrong language.
    const sections = (loc: string) => Object.keys((translations as Record<string, object>)[loc]).sort();
    const enSections = sections('en');
    for (const loc of locales) {
      assert(JSON.stringify(sections(loc)) === JSON.stringify(enSections),
        `G.5.${loc}: locale exposes the same sections as "en"`);
    }
    const enStrings = JSON.stringify(translations.en);
    const frStrings = JSON.stringify(translations.fr);
    assert(frStrings !== enStrings,
      'G.6: the French locale carries real translations, not an English copy');
    // The onboarding was rewritten as a Noor-led flow; the French title must
    // still be genuinely French (not an English copy) and must greet the child
    // as Mademoiselle Noor.
    assert(/Mademoiselle Noor/.test(translations.fr.onboarding.step1Title),
      `G.7: French onboarding title is localized (got "${translations.fr.onboarding.step1Title}")`);
  }

  // =========================================================================
  // TEST H: every subject the app teaches must be reachable by its Arabic and
  // English name. A subject whose display name resolves to an id that no lesson
  // carries silently loses homework linking, missions and mastery.
  // =========================================================================
  console.log('\nTest H: subject name routing reaches real curriculum concepts');
  const subjectNames: Array<[string, string]> = [
    ['الدراسات الاجتماعية', 'subj_social_studies'],
    ['Social Studies', 'subj_social_studies'],
    ['اللغة العربية', 'subj_arabic'],
    ['الرياضيات', 'subj_math'],
    ['العلوم', 'subj_science'],
    ['اللغة الإنجليزية', 'subj_english'],
    ['تكنولوجيا المعلومات', 'subj_ict'],
    ['التربية الإسلامية', 'subj_islamic'],
    ['الخط العربي', 'subj_calligraphy'],
  ];
  for (const [name, expectedId] of subjectNames) {
    const concept = findConceptForHomework(name, '');
    assert(
      concept !== null && concept.subjectId === expectedId,
      `H: "${name}" resolves to a real ${expectedId} concept (got ${concept ? concept.subjectId : 'null'})`
    );
  }

  console.log('\n=================================================================');
  console.log(`INTEGRITY TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runIntegrityTests().catch((err) => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
