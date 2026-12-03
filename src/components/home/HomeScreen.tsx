/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Mission, SchoolDayKey } from '../../types';
import { curriculumService } from '../../services/curriculum/curriculumService';
import { NoorSession } from '../session/NoorSessionScreen';
import { ConceptB } from '../session/concepts/ConceptB';
import { ConceptC } from '../session/concepts/ConceptC';
import { NoorTeacherLesson } from '../session/NoorTeacherLesson';
import { NoorRoundingLesson } from '../session/NoorRoundingLesson';
import { NoorPpcmLesson } from '../session/NoorPpcmLesson';
import { NoorMultiplesLesson } from '../session/NoorMultiplesLesson';
import { NoorPassageLesson } from '../session/NoorPassageLesson';
import { NoorPassageOrAi } from '../session/NoorPassageOrAi';
import { buildPassageSpec } from '../../services/lessons/passageSpec';
import { buildCatalog } from '../../services/lessons/lessonCatalog';
import { SCIENCE_FR_CURRICULUM_2026_LESSONS } from '../../data/curriculum/scienceFrCurriculum2026';
import { NoorCheckIn } from './NoorCheckIn';
import { TodayTrail } from './TodayTrail';
import { DayRecordFlowModal } from '../dayRecord/DayRecordFlowModal';
import { EditDayRecordModal } from '../dayRecord/EditDayRecordModal';
import { ConfirmedDayRecordCard } from '../dayRecord/ConfirmedDayRecordCard';
import { MissionRunnerModal } from '../missions/MissionRunnerModal';
import { LessonPlayer } from '../lesson/LessonPlayer';
import { MissionList } from '../missions/MissionList';
import { DailyReviewModal } from './DailyReviewModal';
import { getEffectiveTimeOfDay } from '../../utils/time';
import {
  Sparkles,
  Clock,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Bot,
  Play,
  Calendar,
  MessageCircle,
  Star,
  Flame,
  FlaskConical,
  Sigma,
  PenLine,
  Landmark,
  Mic,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const {
    language,
    student,
    timetable,
    settings,
    currentDayRecord,
    missionsForToday,
    activeMission,
    activeMissionRunnerOpen,
    startMission,
    closeMissionRunner,
    saveDayRecord,
    setActiveTab,
    setLibrarySubjectRequest,
    currentDailyReview,
    isDailyReviewOpen,
    openDailyReview,
    closeDailyReview,
    setCompanionContext,
    gamification,
    upcomingExams,
    noorSceneLessonId,
    setNoorSceneLessonId,
  } = useApp();

  const isArabic = language === 'ar';
  const isFrench = language === 'fr';

  const [noorSessionOpen, setNoorSessionOpen] = useState(false);
  const [lessonPick, setLessonPick] = useState('muscles' as 'muscles' | 'os' | 'graines' | 'arrondi' | 'book');
  const lessonSpecs = React.useMemo(() => {
    const mk = (lid: string) => {
      const l: any = SCIENCE_FR_CURRICULUM_2026_LESSONS.find((x: any) => x.id === lid);
      const c = l?.concepts?.[0];
      return c
        ? buildPassageSpec(
            lid,
            c.titleFr || c.titleEn,
            c.sourceTextFr || c.sourceText,
            c.keyPointsFr || c.keyPoints || []
          )
        : null;
    };
    return {
      os: mk('off_scifr_2026_u1_l2'),
      graines: mk('off_scifr_2026_u3_l5'),
    } as Record<string, ReturnType<typeof buildPassageSpec>>;
  }, []);

  const catalog = React.useMemo(() => buildCatalog(language === 'ar' ? 'ar' : 'fr'), [language]);
  const [bookOpen, setBookOpen] = useState(false);
  const [bookSubject, setBookSubject] = useState(null as string | null);
  const [bookLesson, setBookLesson] = useState(null as string | null);

  // Library hand-off: a lesson picked in Bibliothèque opens straight in Noor's scene.
  useEffect(() => {
    if (!noorSceneLessonId) return;
    setBookLesson(noorSceneLessonId);
    setLessonPick('book');
    setBookOpen(false);
    setNoorSessionOpen(true);
    setNoorSceneLessonId(null);
  }, [noorSceneLessonId, setNoorSceneLessonId]);

  const catalogSubjects = React.useMemo(() => {
    const m = new Map() as Map<string, string>;
    catalog.forEach((l) => m.set(l.subjectId, l.subjectName));
    return [...m.entries()];
  }, [catalog]);

  const pickedBook = bookLesson ? catalog.find((l) => l.id === bookLesson) : undefined;
  const [showReconstructionModal, setShowReconstructionModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const studentName = (student?.name || '').trim();

  // Determine current day of week
  const currentDayIndex = new Date().getDay();
  const dayKeyMap: Record<number, SchoolDayKey> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
  };
  const todayKey: SchoolDayKey | null = dayKeyMap[currentDayIndex] ?? null;
  const todaySchedule = todayKey ? timetable?.days.find((d) => d.day === todayKey) : undefined;

  // Nearest parent-entered exam, if any
  const nextExam = upcomingExams[0];

  const isPostSchool = getEffectiveTimeOfDay(settings) === 'after_school';
  const hasConfirmedDayRecord = Boolean(currentDayRecord && currentDayRecord.confirmed);

  // Compute Next Action Mission
  const nextPendingMission: Mission | undefined = missionsForToday.find(
    (m) => m.status === 'pending' || m.status === 'started'
  );
  const completedMissionsCount = missionsForToday.filter((m) => m.status === 'completed').length;
  const allMissionsDone = missionsForToday.length > 0 && completedMissionsCount === missionsForToday.length;

  const curriculumBooks = curriculumService.getSubjectsSummary();

  // Night Accueil view values (real state when available, sensible demo fallback)
  const streakDays = gamification?.streak?.currentDays ?? 5;
  const levelLabel = isArabic
    ? 'مستوى المستكشفة'
    : isFrench
    ? 'Niveau Exploratrice'
    : 'Explorer level';

  const resumeTitle =
    nextPendingMission?.title ||
    pickedBook?.title ||
    currentDayRecord?.lessonsCovered?.[0]?.topic ||
    (isArabic
      ? 'البركان يستيقظ'
      : isFrench
      ? 'Le volcan qui se réveille'
      : 'The volcano wakes up');

  const resumeProgress =
    missionsForToday.length > 0
      ? Math.max(15, Math.round((completedMissionsCount / missionsForToday.length) * 100))
      : 65;

  const [lessonPlayerOpen, setLessonPlayerOpen] = useState(false);
  const handleResumeLesson = () => {
    setLessonPlayerOpen(true);
  };
  const handleLessonQuestionScene = () => {
    setLessonPlayerOpen(false);
    if (nextPendingMission) {
      startMission(nextPendingMission);
    }
  };

  const subjectCards = [
    {
      id: 'sciences',
      label: isArabic ? 'العلوم' : isFrench ? 'Sciences' : 'Science',
      Icon: FlaskConical,
    },
    {
      id: 'maths',
      label: isArabic ? 'الرياضيات' : isFrench ? 'Maths' : 'Maths',
      Icon: Sigma,
    },
    {
      id: 'french',
      label: isArabic ? 'الفرنسية' : isFrench ? 'Français' : 'French',
      Icon: PenLine,
    },
    {
      id: 'history',
      label: isArabic ? 'التاريخ' : isFrench ? 'Histoire' : 'History',
      Icon: Landmark,
    },
  ];

  // Home subject cards open the library pre-filtered on the matching curriculum subject.
  const SUBJECT_CARD_TO_LIBRARY_SUBJECT: Record<string, string> = {
    sciences: 'subj_science',
    maths: 'subj_math',
    french: 'subj_french',
    history: 'subj_social_studies',
  };

  return (
    <div
      className="relative flex-1 w-full min-h-full bg-[#0f1e33] text-slate-100 overflow-x-hidden"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Starry night sky texture layer */}
      <img
        src="/design/night-sky.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-35"
      />
      {/* Subtle CSS crescent moon top-end */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 end-6 w-11 h-11 rounded-full opacity-40"
        style={{
          boxShadow: isArabic
            ? 'inset 9px 4px 0 0 rgba(253, 230, 138, 0.55)'
            : 'inset -9px 4px 0 0 rgba(253, 230, 138, 0.55)',
        }}
      />

      {/* Fullscreen Noor interactive lesson overlay */}
      {noorSessionOpen && (
        <div className="fixed inset-x-0 top-12 bottom-0 z-40 mx-auto w-full max-w-lg flex flex-col bg-[#FBF4E6] h-[calc(100dvh-3rem)]">
          <div
            className={`absolute top-2 end-2 z-50 flex gap-1.5 ${
              lessonPick === 'book' ? 'hidden' : ''
            }`}
            dir={isArabic ? 'rtl' : 'ltr'}
          >
            {(
              [
                ['muscles', isArabic ? 'العضلات' : 'Muscles'],
                ['os', isArabic ? 'العظام' : 'Les os'],
                ['graines', isArabic ? 'البذور' : 'Graines'],
                ['arrondi', isArabic ? 'التقريب' : 'Arrondir'],
              ] as const
            )
              .filter(([k]) => k === 'muscles' || k === 'arrondi' || lessonSpecs[k])
              .map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLessonPick(k)}
                  aria-pressed={lessonPick === k}
                  className={`px-2.5 py-2 min-h-[36px] rounded-full text-[12px] font-extrabold ${
                    lessonPick === k
                      ? 'bg-[#FFD25E] text-[#12403F]'
                      : 'bg-[#12403F]/80 text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
          </div>
          <button
            type="button"
            onClick={() => setBookOpen((v) => !v)}
            aria-expanded={bookOpen}
            className="absolute top-12 end-2 z-50 px-3 py-1.5 min-h-[36px] rounded-full bg-[#12403F] text-white text-[12px] font-extrabold"
          >
            {isArabic ? '📖 دروس الكتاب' : '📖 Leçons du livre'}
          </button>
          {bookOpen && (
            <div
              className="absolute inset-x-3 top-[max(38%,330px)] bottom-24 z-50 flex flex-col rounded-[1.25rem] bg-white shadow-2xl border border-slate-200 overflow-hidden"
              dir={isArabic ? 'rtl' : 'ltr'}
            >
              <div className="sticky top-0 z-10 shrink-0 bg-white/95 backdrop-blur-sm px-3 pt-3 pb-2 border-b border-slate-100">
                {!bookSubject ? (
                  <p className="text-[13px] font-black text-[#12403F]">
                    {isArabic ? 'اختاري المادة' : 'Choisis la matière'}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBookSubject(null)}
                    className="text-[12px] font-bold text-[#12403F] underline"
                  >
                    {isArabic ? 'رجوع' : '← Matières'}
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-3 pt-2 space-y-2">
                {!bookSubject
                  ? catalogSubjects.map(([id, name]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setBookSubject(id)}
                        className="block w-full text-start rounded-xl bg-[#FBF4E6] px-3 py-2.5 min-h-[44px] text-[14px] font-extrabold text-[#12403F]"
                      >
                        {name}{' '}
                        <span className="opacity-60 text-[12px]">
                          ({catalog.filter((l) => l.subjectId === id).length})
                        </span>
                      </button>
                    ))
                  : catalog
                      .filter((l) => l.subjectId === bookSubject)
                      .map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setBookLesson(l.id);
                            setLessonPick('book');
                            setBookOpen(false);
                          }}
                          className="block w-full text-start rounded-xl bg-[#FBF4E6] px-3 py-2.5 min-h-[44px] text-[13px] font-bold text-[#12403F]"
                          dir={l.rtl ? 'rtl' : 'ltr'}
                        >
                          {l.title}
                          {(l.multiples || l.ppcm) && (
                            <span className="ms-2 text-[12px] font-black bg-[#FFD25E] rounded-full px-2 py-0.5">
                              {isArabic ? 'شرح بصري' : 'explication visuelle'}
                            </span>
                          )}
                        </button>
                      ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setNoorSessionOpen(false)}
            className="absolute top-2 start-2 z-50 px-3 py-1.5 rounded-full bg-black/45 text-white text-[12px] font-bold"
          >
            {isArabic ? 'الرئيسية ←' : '← Accueil'}
          </button>
          {typeof window !== 'undefined' &&
          window.location.search.includes('legacySession') ? (
            <NoorSession onShowHome={() => setNoorSessionOpen(false)} />
          ) : typeof window !== 'undefined' &&
            window.location.search.includes('concept=b') ? (
            <ConceptB />
          ) : typeof window !== 'undefined' &&
            window.location.search.includes('concept=c') ? (
            <ConceptC />
          ) : lessonPick === 'book' && pickedBook?.ppcm ? (
            <NoorPpcmLesson
              spec={pickedBook.ppcm}
              onDone={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'book' && pickedBook?.multiples ? (
            <NoorMultiplesLesson
              spec={pickedBook.multiples}
              onDone={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'book' && pickedBook ? (
            <NoorPassageOrAi
              spec={pickedBook.spec}
              rtl={pickedBook.rtl}
              onDone={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'arrondi' ? (
            <NoorRoundingLesson onDone={() => setNoorSessionOpen(false)} />
          ) : lessonPick === 'muscles' || !lessonSpecs[lessonPick] ? (
            <NoorTeacherLesson onDone={() => setNoorSessionOpen(false)} />
          ) : (
            <NoorPassageLesson
              spec={lessonSpecs[lessonPick]!}
              onDone={() => setNoorSessionOpen(false)}
            />
          )}
        </div>
      )}

      {/* Main Accueil Content */}
      <div className="relative z-10 max-w-lg mx-auto w-full px-4 sm:px-5 pt-6 pb-28 space-y-6">
        {/* 1. Header: Greeting + Subtitle + Streak & Level Pills (NO top app bar) */}
        <header className="space-y-3.5">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isArabic ? (
                studentName ? (
                  <>
                    أهلاً <bdi>{studentName}</bdi>!
                  </>
                ) : (
                  'أهلاً بكِ!'
                )
              ) : isFrench ? (
                studentName ? (
                  <>
                    Bonjour, <bdi>{studentName}</bdi> !
                  </>
                ) : (
                  'Bonjour !'
                )
              ) : studentName ? (
                <>
                  Hello, <bdi>{studentName}</bdi>!
                </>
              ) : (
                'Hello!'
              )}
            </h1>
            <p className="text-sm font-medium text-slate-300">
              {isArabic
                ? 'جاهزة لاكتشاف جديد؟'
                : isFrench
                ? 'Prête pour une nouvelle découverte ?'
                : 'Ready for a new discovery?'}
            </p>
          </div>

          {/* Two dark pills: Streak + Level */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#162844]/95 border border-white/10 px-3.5 py-1.5 text-xs font-bold text-slate-100 shadow-sm">
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
              <span>
                {isArabic
                  ? (streakDays === 1 ? 'يوم واحد على التوالي' : `${streakDays} أيام على التوالي`)
                  : isFrench
                  ? `${streakDays} ${streakDays > 1 ? 'jours' : 'jour'} de suite`
                  : `${streakDays}-day streak`}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#162844]/95 border border-white/10 px-3.5 py-1.5 text-xs font-bold text-slate-100 shadow-sm">
              <Star className="w-4 h-4 text-orange-400 shrink-0" />
              <span>{levelLabel}</span>
            </div>
          </div>
        </header>

        {/* 2. "Reprendre la leçon" Hero Card */}
        <section>
          <div className="rounded-3xl bg-[#162844]/95 border border-white/10 overflow-hidden shadow-xl">
            <img
              src="/design/lesson-hero.png"
              alt={resumeTitle}
              draggable={false}
              className="w-full h-40 object-cover"
            />
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
                  {isArabic
                    ? 'أكملي الدرس'
                    : isFrench
                    ? 'Reprendre la leçon'
                    : 'Resume lesson'}
                </div>
                <h2 className="text-base sm:text-lg font-black text-white leading-snug truncate">
                  {resumeTitle}
                </h2>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{ width: `${resumeProgress}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleResumeLesson}
                aria-label={
                  isArabic
                    ? 'أكملي الدرس'
                    : isFrench
                    ? 'Reprendre la leçon'
                    : 'Resume lesson'
                }
                className="shrink-0 w-12 h-12 rounded-full bg-orange-500 hover:bg-orange-400 active:scale-95 transition-all flex items-center justify-center text-white shadow-lg shadow-orange-500/30 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. "Matières" 2x2 Grid */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-white px-0.5">
            {isArabic ? 'المواد' : isFrench ? 'Matières' : 'Subjects'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {subjectCards.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  const subjectId = SUBJECT_CARD_TO_LIBRARY_SUBJECT[id];
                  if (subjectId) {
                    setLibrarySubjectRequest(subjectId);
                  }
                  setActiveTab('learn');
                }}
                className="rounded-2xl bg-[#162844]/90 hover:bg-[#1c3254] border border-white/10 p-3.5 flex items-center gap-3 text-start transition-all active:scale-[0.98] cursor-pointer shadow-sm"
              >
                <span className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-400/20 flex items-center justify-center shrink-0 text-orange-400">
                  <Icon className="w-5 h-5" strokeWidth={2} />
                </span>
                <span className="text-sm font-extrabold text-white truncate">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. "Le mot du jour" Card */}
        <section>
          <div className="rounded-3xl bg-[#162844]/95 border border-white/10 p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden shadow-lg">
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
                {isArabic
                  ? 'كلمة اليوم'
                  : isFrench
                  ? 'Le mot du jour'
                  : 'Word of the day'}
              </div>
              <div className="text-xl sm:text-2xl font-black text-white">
                {isArabic ? '« حمم »' : isFrench ? '« lave »' : '"lava"'}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {isArabic
                  ? 'صخر منصهر يتدفق من بركان ثائر.'
                  : isFrench
                  ? "La roche fondue qui coule d'un volcan en éruption."
                  : 'Molten rock that flows from an erupting volcano.'}
              </p>
            </div>
            <img
              src="/noor/cut/portrait.png"
              alt={isArabic ? 'نور' : 'Noor'}
              draggable={false}
              className="h-36 w-auto object-contain shrink-0 self-end -mb-4 sm:-mb-5"
            />
          </div>
        </section>

        {/* 5. Existing Interactive Sections (Restyled Dark, Never Removed) */}
        <div className="pt-2 space-y-4">
          {/* Noor Check-In + Quick Book Session Entry */}
          <section className="hidden rounded-3xl bg-[#162844]/85 border border-white/10 p-4 space-y-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <NoorCheckIn
                lang={isArabic ? 'ar' : isFrench ? 'fr' : 'en'}
                onGo={(a) =>
                  setActiveTab(
                    a === 'feed' ? 'feed' : a === 'library' ? 'learn' : 'companion'
                  )
                }
              />
            </div>

            {todaySchedule?.periods?.filter((period) => !period.isBreak).length ? (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wide text-slate-300">
                  {isArabic
                    ? 'جدول المدرسة اليوم'
                    : isFrench
                    ? "Aujourd'hui à l'école"
                    : "Today's school timetable"}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {todaySchedule.periods
                    .filter((period) => !period.isBreak)
                    .slice(0, 5)
                    .map((period) => (
                      <div
                        key={period.id}
                        className="min-w-[104px] rounded-xl bg-white/10 px-2.5 py-2"
                      >
                        <div className="text-xs font-bold text-slate-300">
                          {period.startTime}–{period.endTime}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-extrabold text-white">
                          {period.subject}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setBookLesson(null);
                  setBookSubject(null);
                  setLessonPick('book');
                  setBookOpen(true);
                  setNoorSessionOpen(true);
                }}
                className="flex-1 min-h-11 rounded-2xl bg-orange-500 hover:bg-orange-400 px-4 py-2.5 text-sm font-black text-white shadow-md active:scale-[0.99] cursor-pointer"
              >
                {isArabic
                  ? 'نذاكر درس مع نور'
                  : isFrench
                  ? 'Faire une leçon avec Noor'
                  : 'Study a lesson with Noor'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const todayLessonsStr =
                    currentDayRecord?.lessonsCovered
                      ?.map((l) => l.subject + ': ' + (l.topic || ''))
                      .join(', ') || '';
                  setCompanionContext({
                    source: nextPendingMission
                      ? nextPendingMission.type === 'homework'
                        ? 'homework'
                        : 'home_next_action'
                      : 'general',
                    missionId: nextPendingMission?.id,
                    lessonId: nextPendingMission?.lessonId,
                    conceptId: nextPendingMission?.conceptId,
                    subjectName: nextPendingMission?.subject,
                    topic: nextPendingMission?.title,
                    notes: nextPendingMission?.whyNow,
                    whyNow: nextPendingMission?.whyNow,
                    schoolDaySummary: todayLessonsStr,
                    reasonWhyRecommended: nextPendingMission?.whyNow,
                  });
                  setActiveTab('companion');
                }}
                className="flex-1 min-h-11 rounded-2xl border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-sm font-bold text-slate-100 transition-transform active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-orange-400" />
                <span>
                  {isArabic
                    ? 'ابدئي الحديث مع نور'
                    : isFrench
                    ? 'Parler avec Noor'
                    : 'Talk with Noor'}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </section>

          {/* Today Trail */}
          <div className="rounded-3xl bg-[#162844]/85 border border-white/10 p-3">
            <TodayTrail
              missions={missionsForToday}
              lang={isArabic ? 'ar' : isFrench ? 'fr' : 'en'}
              onStart={startMission}
            />
          </div>

          {/* Upcoming Exam Countdown */}
          {false && nextExam && (
            <section className="rounded-3xl bg-[#162844]/85 border border-white/10 p-4 flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-rose-500/20 text-rose-300 shrink-0">
                <Calendar className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-slate-500">
                  {isArabic
                    ? 'امتحان قريب'
                    : isFrench
                    ? 'Examen à venir'
                    : 'Upcoming exam'}
                </div>
                <div className="text-sm font-black text-white truncate">
                  {nextExam.entry.topic || nextExam.entry.subjectId}
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="text-xl font-black text-rose-400 leading-none">
                  {nextExam.daysUntil}
                </div>
                <div className="text-xs font-bold text-slate-500">
                  {nextExam.daysUntil === 0
                    ? isArabic
                      ? 'النهاردة'
                      : isFrench
                      ? "aujourd'hui"
                      : 'today'
                    : nextExam.daysUntil === 1
                    ? isArabic
                      ? 'يوم'
                      : isFrench
                      ? 'jour'
                      : 'day'
                    : isArabic
                    ? 'يوم'
                    : isFrench
                    ? 'jours'
                    : 'days'}
                </div>
              </div>
            </section>
          )}

          {/* What Should I Do Now? (Day Reconstruction / Next Mission / All Done) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                <span>
                  {isArabic
                    ? 'ماذا أفعل الآن يا مادموزيل نور؟'
                    : isFrench
                    ? 'Que dois-je faire maintenant, Maîtresse Noor ?'
                    : 'What Should I Do Now, Miss Noor?'}
                </span>
              </span>
            </div>

            {/* STATE A: Need School Day Reconstruction */}
            {isPostSchool && !hasConfirmedDayRecord && (
              <div className="rounded-3xl bg-[#162844]/90 border border-white/10 p-4 sm:p-5 shadow-lg space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/noor/cut/normal.png"
                    alt=""
                    draggable={false}
                    className="h-14 w-12 shrink-0 object-contain object-bottom"
                  />
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/25">
                      {isArabic
                        ? 'الخطوة الأولى والأهم'
                        : isFrench
                        ? 'Action prioritaire'
                        : 'Top Priority Action'}
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white mt-1">
                      {isArabic
                        ? `حمد الله على سلامتك يا ${studentName || 'بطلة'}!`
                        : isFrench
                        ? `Bon retour, ${studentName || 'Exploratrice'} !`
                        : `Welcome home, ${studentName || 'Explorer'}!`}
                    </h3>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-xs sm:text-sm font-semibold text-slate-200 leading-relaxed">
                  <p>
                    {isArabic
                      ? '«طمنيني يا بطلة.. إيه اللي حصل في المدرسة النهارده؟ أخدتي إيه في كل مادة؟ وإيه الواجب المطلوب؟»'
                      : isFrench
                      ? `« Dis-moi ${studentName || ''}, que s’est-il passé à l’école aujourd’hui ? Qu’as-tu vu dans chaque matière ? Des devoirs ? »`
                      : `"Tell me ${studentName || ''}, what happened at school today? What did you cover in each subject? Any homework?"`}
                  </p>
                </div>

                <p className="text-xs text-slate-300">
                  {isArabic
                    ? 'السبب: عشان أفهم يومك وأجهز لك خطة مذاكرة ذكية مخصصة ليكي توفر وقتك.'
                    : isFrench
                    ? 'Pourquoi : pour comprendre ta journée et préparer un plan d’étude adapté.'
                    : 'Why: So I can build your personalized study plan and save your time.'}
                </p>

                <button
                  type="button"
                  onClick={() => setShowReconstructionModal(true)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-[0.99] text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {isArabic
                      ? 'سجلي يومك مع نور صوتياً أو كتابةً'
                      : isFrench
                      ? 'Raconte ta journée à Noor (voix ou texte)'
                      : 'Report My Day with Noor (Voice/Text)'}
                  </span>
                  {isArabic ? (
                    <ArrowLeft className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}

            {/* STATE B: Next Pending Mission */}
            {(hasConfirmedDayRecord || !isPostSchool) && nextPendingMission && (
              <div className="rounded-3xl bg-[#1b2f50] border border-orange-400/30 text-white p-4 sm:p-5 shadow-xl space-y-3.5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-orange-500 text-white">
                      {nextPendingMission.type === 'homework'
                        ? isArabic
                          ? 'واجب اليوم'
                          : isFrench
                          ? 'Devoirs du jour'
                          : "Today's homework"
                        : nextPendingMission.type === 'understand_lesson'
                        ? isArabic
                          ? 'شرح درس'
                          : isFrench
                          ? 'Explication de leçon'
                          : 'Lesson explanation'
                        : isArabic
                        ? 'تطبيق وتدريب'
                        : isFrench
                        ? 'Pratique et entraînement'
                        : 'Practice and drill'}
                    </span>
                    <span className="text-xs font-bold text-slate-300">
                      {nextPendingMission.subject}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-orange-300">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {nextPendingMission.estimatedMinutes}{' '}
                      {isArabic ? 'دقيقة' : 'min'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src="/noor/cut/proud.png"
                    alt=""
                    draggable={false}
                    className="h-14 w-12 shrink-0 object-contain object-bottom"
                  />
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                      {nextPendingMission.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-snug">
                      {nextPendingMission.whyNow ? (
                        <span>
                          {isArabic
                            ? 'لماذا الآن؟ '
                            : isFrench
                            ? 'Pourquoi maintenant ? '
                            : 'Why now? '}
                          {nextPendingMission.whyNow}
                        </span>
                      ) : (
                        <span>
                          {nextPendingMission.type === 'homework'
                            ? isArabic
                              ? 'واجب تم تسجيله اليوم ويجب إنهاؤه لتفادي التراكم.'
                              : 'Homework due soon to keep your progress clear.'
                            : isArabic
                            ? 'تثبيت هذا المفهوم خطوة حاسمة لفهم الدروس القادمة.'
                            : 'Mastering this concept unlocks upcoming topics.'}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startMission(nextPendingMission)}
                    className="flex-1 py-3.5 px-4 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-black text-xs sm:text-sm shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>
                      {isArabic
                        ? 'ابدئي هذه المهمة الآن'
                        : isFrench
                        ? 'Commencer cette mission'
                        : 'Start This Mission Now'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const todayLessonsStr =
                        currentDayRecord?.lessonsCovered
                          ?.map((l) => `${l.subject}: ${l.topic || ''}`)
                          .join(', ') || '';
                      setCompanionContext({
                        source:
                          nextPendingMission.type === 'homework'
                            ? 'homework'
                            : 'home_next_action',
                        missionId: nextPendingMission.id,
                        lessonId: nextPendingMission.lessonId,
                        conceptId: nextPendingMission.conceptId,
                        subjectName: nextPendingMission.subject,
                        topic: nextPendingMission.title,
                        notes: nextPendingMission.whyNow,
                        whyNow: nextPendingMission.whyNow,
                        schoolDaySummary: todayLessonsStr,
                        reasonWhyRecommended: nextPendingMission.whyNow,
                      });
                      setActiveTab('companion');
                    }}
                    className="px-3.5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                    title={isArabic ? 'اسألي مادموزيل نور عن أي شيء' : 'Ask Miss Noor'}
                  >
                    <Bot className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STATE C: All Missions Done for Today */}
            {allMissionsDone && (
              <div className="rounded-3xl bg-emerald-950/75 text-white p-4 sm:p-5 shadow-xl border border-emerald-400/30 space-y-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 mx-auto flex items-center justify-center text-3xl">
                  ⭐
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-black">
                    {isArabic
                      ? `أحسنتِ يا بطلة يا ${studentName || 'صغيرتي'}!`
                      : isFrench
                      ? `Bravo ${studentName || ''} !`
                      : `Awesome Job ${studentName || ''}!`}
                  </h3>
                  <p className="text-xs text-emerald-100/90 max-w-sm mx-auto">
                    {isArabic
                      ? 'أتممتِ كل مهام وخطة المذاكرة لليوم بنجاح رائع. مستعدة للملخص السريع لغلق اليوم بهدوء؟'
                      : isFrench
                      ? 'Tu as terminé toutes les missions prévues aujourd’hui. Prête pour le petit bilan du jour ?'
                      : 'You have completed all planned missions for today. Ready for our quick daily wrap-up?'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDailyReview()}
                  className="py-3 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isArabic
                      ? 'افتحي المراجعة الهادئة لليوم'
                      : isFrench
                      ? 'Ouvrir la révision calme du jour'
                      : 'Open Calm Daily Review'}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* Confirmed Day Snapshot */}
          {false && (hasConfirmedDayRecord && currentDayRecord && (
            <ConfirmedDayRecordCard
              record={currentDayRecord!}
              onEdit={() => setShowEditModal(true)}
            />
          ))}

          {/* Today's Study Plan Queue */}
          <section className="hidden rounded-3xl bg-[#162844]/85 border border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Sparkles className="h-4 w-4 text-orange-400 shrink-0" />
              <span>
                {isArabic
                  ? 'مادموزيل نور ترتب الخطوة التالية حسب واجباتك وتقدمك.'
                  : isFrench
                  ? 'Noor choisit la prochaine étape selon tes devoirs et tes progrès.'
                  : 'Noor chooses the next step from your homework and learning progress.'}
              </span>
            </div>
            <MissionList
              missions={missionsForToday}
              onStartMission={(m) => startMission(m)}
            />
          </section>

          {/* Virtual Bookshelf Quick Entry */}
          <section className="hidden p-4 rounded-3xl bg-[#162844]/85 border border-white/10 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-white">
                  {isArabic
                    ? 'مدرستي — كتبي المدرسية'
                    : isFrench
                    ? 'Mon école — Manuels'
                    : 'My School — Textbooks'}
                </h3>
                <p className="text-xs text-slate-300">
                  {isArabic
                    ? 'جميع كتب وزارة التربية والتعليم الرسمية والداعمة'
                    : isFrench
                    ? 'Tous les manuels officiels et complémentaires'
                    : 'All official & supplementary curriculum books'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('learn')}
                className="min-h-[44px] px-1 text-xs font-bold text-orange-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {isArabic
                    ? 'تصفح الرف كاملاً'
                    : isFrench
                    ? 'Voir toute l’étagère'
                    : 'View Shelf'}
                </span>
                <span>{isArabic ? '←' : '→'}</span>
              </button>
            </div>

            <div className="flex items-stretch gap-2 overflow-x-auto pb-2 pt-0.5">
              {curriculumBooks.map((b) => (
                <div
                  key={b.subjectId}
                  onClick={() => setActiveTab('learn')}
                  className="min-w-[125px] w-[125px] p-2.5 rounded-2xl border border-white/10 hover:border-orange-400/50 bg-white/5 transition-all cursor-pointer flex flex-col justify-between shrink-0 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-orange-400 group-hover:scale-110 transition-transform">
                        <BookOpen className="w-5 h-5" aria-hidden />
                      </span>
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-slate-200">
                        {b.availableLessons}{' '}
                        {isArabic ? 'دروس' : isFrench ? 'leçons' : 'lessons'}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-white truncate pt-1">
                      {isArabic
                        ? b.subjectNameAr
                        : isFrench && b.subjectNameFr
                        ? b.subjectNameFr
                        : b.subjectNameEn}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">
                      {isArabic
                        ? b.bookTitleAr
                        : isFrench && b.bookTitleFr
                        ? b.bookTitleFr
                        : b.bookTitleEn}
                    </p>
                  </div>

                  <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between text-xs font-bold text-orange-400">
                    <span>
                      {isArabic ? 'افتحي الكتاب' : isFrench ? 'Ouvrir' : 'Open'}
                    </span>
                    <span>{isArabic ? '←' : '→'}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Floating Noor Avatar Button (Accueil ONLY) */}
      <button
        type="button"
        onClick={() => setActiveTab('companion')}
        aria-label={
          isArabic
            ? 'تحدثي مع نور'
            : isFrench
            ? 'Parler avec Noor'
            : 'Talk with Noor'
        }
        className="fixed bottom-20 end-4 z-30 group cursor-pointer active:scale-95 transition-transform"
      >
        <div className="relative w-14 h-14 rounded-full ring-2 ring-orange-400 bg-[#162844] shadow-xl shadow-black/50 overflow-hidden">
          <img
            src="/noor/cut/portrait.png"
            alt={isArabic ? 'نور' : 'Noor'}
            draggable={false}
            className="w-full h-full object-cover object-top"
          />
        </div>
        <span className="absolute -bottom-0.5 -end-0.5 w-6 h-6 rounded-full bg-orange-500 border-2 border-[#0f1e33] flex items-center justify-center text-white shadow-md">
          <Mic className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* Modals */}
      {showReconstructionModal && (
        <DayRecordFlowModal onClose={() => setShowReconstructionModal(false)} />
      )}

      {showEditModal && currentDayRecord && (
        <EditDayRecordModal
          record={currentDayRecord}
          onClose={() => setShowEditModal(false)}
          onSave={async (updated) => {
            await saveDayRecord(updated);
            setShowEditModal(false);
          }}
        />
      )}

      {lessonPlayerOpen && (
        <LessonPlayer
          videoSrc="/lessons/sci-g5t2-l1.mp4"
          captionsSrc="/lessons/sci-g5t2-l1.srt"
          language={isArabic ? 'ar' : isFrench ? 'fr' : 'en'}
          questionEndSec={78.0}
          onQuestionScene={handleLessonQuestionScene}
          onClose={() => setLessonPlayerOpen(false)}
        />
      )}
      {activeMissionRunnerOpen && activeMission && (
        <MissionRunnerModal
          mission={activeMission}
          onClose={() => closeMissionRunner()}
        />
      )}

      {isDailyReviewOpen && currentDailyReview && (
        <DailyReviewModal
          review={currentDailyReview}
          onClose={() => closeDailyReview()}
        />
      )}
    </div>
  );
};
