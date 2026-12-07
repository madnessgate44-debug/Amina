/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonStudyModal } from '../curriculum/LessonStudyModal';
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
import { PAGE_DRAW_LESSON_ENABLED } from '../../services/lessons/pageDrawFlag';
import { passageEntryForLesson } from '../../services/lessons/lessonCatalog';
import { buildCatalog } from '../../services/lessons/lessonCatalog';
import { manifestPathFor } from '../../lessons/manifestIndex';
import { planFor, resolvePlanLessonId } from '../../lessons/planIndex';
import { LessonRenderer } from '../cycle/renderer';
import type { LessonRendererProps } from '../cycle/renderer';
import type { LessonManifest } from '../../lessons/manifest';
import { ManifestPlayer } from '../curriculum/ManifestPlayer';
import { SCIENCE_FR_CURRICULUM_2026_LESSONS } from '../../data/curriculum/scienceFrCurriculum2026';
import { NoorCheckIn } from './NoorCheckIn';
import { TodayTrail } from './TodayTrail';
import { DayRecordFlowModal } from '../dayRecord/DayRecordFlowModal';
import { EditDayRecordModal } from '../dayRecord/EditDayRecordModal';
import { ConfirmedDayRecordCard } from '../dayRecord/ConfirmedDayRecordCard';
import { MissionRunnerModal } from '../missions/MissionRunnerModal';
import { LessonPlayer } from '../lesson/LessonPlayer';
import { LessonVideo } from '../lesson/LessonVideo';
import { PageDrawLesson } from '../lesson/PageDrawLesson';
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

  // A link can name the lesson it wants: ?lesson=<id>, in either id space. A lesson that ships as
  // a rendered video opens on a poster rather than playing straight away, because a link carries
  // no tap for the browser to allow sound with; the poster's tap is that gesture.
  const linkedLesson = React.useMemo(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('lesson');
    return raw ? resolvePlanLessonId(raw) : null;
  }, []);
  const linkedPlan = linkedLesson ? planFor(linkedLesson) : null;
  const linkedVideo = linkedPlan?.videoPath ?? null;
  const linkedPage = linkedPlan?.pagePath && linkedPlan?.platePath && linkedPlan?.strokesPath ? linkedPlan : null;
  // A page lesson opens from a link the same way a file does: both have something to show.
  const linkedPlayable = Boolean(linkedVideo || linkedPage);

  const [noorSessionOpen, setNoorSessionOpen] = useState(!!linkedPlayable);
  const [lessonPick, setLessonPick] = useState((linkedPlayable ? 'book' : 'muscles') as 'muscles' | 'os' | 'graines' | 'arrondi' | 'book');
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
  const [bookLesson, setBookLesson] = useState((linkedPlayable ? linkedLesson : null) as string | null);
  // True while the lesson on screen was opened by a link and has not been started by a tap yet.
  const [videoGate, setVideoGate] = useState(!!linkedPlayable);

  // Library hand-off: a lesson picked in Bibliothèque opens straight in Noor's scene.
  useEffect(() => {
    if (!noorSceneLessonId) return;
    setBookLesson(noorSceneLessonId);
    setLessonPick('book');
    setVideoGate(false);
    setBookOpen(false);
    setNoorSessionOpen(true);
    setNoorSceneLessonId(null);
  }, [noorSceneLessonId, setNoorSceneLessonId]);

  const catalogSubjects = React.useMemo(() => {
    const m = new Map() as Map<string, string>;
    catalog.forEach((l) => m.set(l.subjectId, l.subjectName));
    return [...m.entries()];
  }, [catalog]);

  // The library can hand over a lesson that the cached catalogue does not list (its Arabic board
  // may be built from fields the catalogue's first pass skipped). Build it on demand so the scene
  // opens that lesson's own book text instead of falling through to the canned lesson.
  const pickedBook = bookLesson
    ? catalog.find((l) => l.id === bookLesson) || passageEntryForLesson(bookLesson, language === 'ar' ? 'ar' : 'fr')
    : undefined;

  // A lesson that has a manifest plays it in this same overlay, so the tile the
  // learner tapped turns into the explanation without another screen or choice.
  const bookManifestPath = lessonPick === 'book' ? manifestPathFor(bookLesson) : null;
  const [bookManifest, setBookManifest] = useState(null as LessonManifest | null);
  const [bookManifestFailed, setBookManifestFailed] = useState(false);
  useEffect(() => {
    setBookManifest(null);
    setBookManifestFailed(false);
    if (!bookManifestPath) return undefined;
    let live = true;
    void fetch(bookManifestPath)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((m) => { if (live) setBookManifest(m as LessonManifest); })
      .catch(() => { if (live) setBookManifestFailed(true); });
    return () => { live = false; };
  }, [bookManifestPath]);

  // A lesson with a cycle plan plays the explanation renderer; the manifest player below
  // stays as the fallback for every lesson that has no plan yet.
  const bookPlan = lessonPick === 'book' ? planFor(bookLesson) : null;
  const [bookPlanData, setBookPlanData] = useState(null as LessonRendererProps['plan'] | null);
  const [bookPlanFailed, setBookPlanFailed] = useState(false);
  useEffect(() => {
    setBookPlanData(null);
    setBookPlanFailed(false);
    const planPath = bookPlan?.planPath;
    if (!planPath) return undefined;
    let live = true;
    void fetch(planPath)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((p) => { if (live) setBookPlanData(p as LessonRendererProps['plan']); })
      .catch(() => { if (live) setBookPlanFailed(true); });
    return () => { live = false; };
  }, [bookPlan]);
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
      ? 'التقريب'
      : isFrench
      ? 'Arrondir les nombres'
      : 'Rounding numbers');

  const resumeProgress =
    missionsForToday.length > 0
      ? Math.max(15, Math.round((completedMissionsCount / missionsForToday.length) * 100))
      : 65;

  // One real lesson per subject from her own books, so the screen ends on
  // something she can open instead of empty page below the word of the day.
  const nextLessons = React.useMemo(() => {
    const seen = new Set<string>();
    return curriculumService
      .getAvailableLessons()
      .filter((lesson) => {
        const title = isArabic ? lesson.titleAr : isFrench ? lesson.titleFr || lesson.titleEn : lesson.titleEn;
        if (!title || title === resumeTitle) return false;
        if (seen.has(lesson.subjectId)) return false;
        seen.add(lesson.subjectId);
        return true;
      })
      .slice(0, 6);
  }, [isArabic, isFrench, resumeTitle]);

  React.useEffect(() => {
    if (!noorSessionOpen) return;
    document.body.classList.add('lesson-open');
    return () => document.body.classList.remove('lesson-open');
  }, [noorSessionOpen]);
  const [lessonPlayerOpen, setLessonPlayerOpen] = useState(false);
  const [reelLessonOpen, setReelLessonOpen] = useState(null as ReturnType<typeof curriculumService.getAllLessons>[number] | null);
  const handleResumeLesson = () => {
    // The one action opens the real next thing: the pending mission if there is
    // one, else the book she is on with Noor, else Noor's own lesson scene.
    if (nextPendingMission) {
      startMission(nextPendingMission);
      return;
    }
    if (pickedBook && (pickedBook.ppcm || pickedBook.multiples)) {
      setLessonPick('book');
      setNoorSessionOpen(true);
      return;
    }
    // Default path: her rounding lesson, played as reels in the lesson screen.
    const reelLesson = curriculumService.getAllLessons().find((l) => l.id === 'off_math_u1_l5');
    if (reelLesson) {
      setReelLessonOpen(reelLesson);
      return;
    }
    setLessonPick('arrondi');
    setNoorSessionOpen(true);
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
      className="relative flex-1 w-full min-h-full bg-[#221610] text-slate-100 overflow-x-hidden"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Warm light from the room, the same world the lesson beats live in. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 0%, rgba(255,196,120,0.22) 0%, rgba(120,70,35,0.18) 42%, rgba(34,22,16,0) 75%)',
        }}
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
        <div className={`fixed inset-x-0 top-0 bottom-0 z-[60] mx-auto w-full max-w-lg flex flex-col bg-[#FBF4E6] h-[100dvh] ${lessonPick === 'book' ? '' : 'pt-[5.4rem]'}`}>
          <div
            className={`absolute top-2 end-2 z-50 flex gap-1.5 max-w-[calc(100%-11.5rem)] overflow-x-auto ${
              lessonPick === 'book' ? 'hidden' : ''
            }`}
            dir={isArabic ? 'rtl' : 'ltr'}
          >
            {(
              [
                ['arrondi', isArabic ? 'التقريب' : 'Arrondir'],
                ['muscles', isArabic ? 'العضلات' : 'Muscles'],
                ['os', isArabic ? 'العظام' : 'Les os'],
                ['graines', isArabic ? 'البذور' : 'Graines'],
              ] as const
            )
              .filter(([k]) => k === 'muscles' || k === 'arrondi' || lessonSpecs[k])
              .map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLessonPick(k)}
                  aria-pressed={lessonPick === k}
                  className={`shrink-0 px-2.5 py-2 min-h-[36px] rounded-full text-[12px] font-extrabold ${
                    lessonPick === k
                      ? 'bg-[#FFD25E] text-[#12403F]'
                      : 'bg-[#12403F]/80 text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
          </div>
          {!bookManifest && !bookPlanData && !bookPlan?.videoPath && !bookPlan?.pagePath && (
            <button
              type="button"
              onClick={() => setBookOpen((v) => !v)}
              aria-expanded={bookOpen}
              aria-label={isArabic ? 'دروس الكتاب' : 'Leçons du livre'}
              className="absolute top-2 start-[6.25rem] z-50 w-9 h-9 flex items-center justify-center rounded-full bg-[#12403F] text-white"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          )}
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
                            setVideoGate(false);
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
          {/* The player carries its own close control, and this floating one sits on top of
              its title; so it steps aside while a manifest lesson is on screen. */}
          {!bookManifest && !bookPlanData && (
            <button
              type="button"
              onClick={() => setNoorSessionOpen(false)}
              className="absolute top-2 start-2 z-50 px-3 py-1.5 rounded-full bg-black/45 text-white text-[12px] font-bold"
            >
              {isArabic ? 'الرئيسية' : 'Accueil'}
            </button>
          )}
          {typeof window !== 'undefined' &&
          window.location.search.includes('legacySession') ? (
            <NoorSession onShowHome={() => setNoorSessionOpen(false)} />
          ) : typeof window !== 'undefined' &&
            window.location.search.includes('concept=b') ? (
            <ConceptB />
          ) : typeof window !== 'undefined' &&
            window.location.search.includes('concept=c') ? (
            <ConceptC />
          ) : lessonPick === 'book' && PAGE_DRAW_LESSON_ENABLED && bookPlan?.pagePath && bookPlan?.platePath && bookPlan?.strokesPath ? (
            <PageDrawLesson
              plateSrc={bookPlan.platePath}
              pageSrc={bookPlan.pagePath}
              strokesPath={bookPlan.strokesPath}
              gate={videoGate}
              // The start button speaks the lesson's language, not the interface's: a French sheet
              // says Commencer, an Arabic one says ابدأ الدرس, an English one says Start.
              startLabel={
                pickedBook?.lang === 'ar' ? 'ابدأ الدرس' : pickedBook?.lang === 'fr' ? 'Commencer' : 'Start'
              }
            />
          ) : lessonPick === 'book' && !PAGE_DRAW_LESSON_ENABLED && bookPlan?.pagePath && bookPlan?.platePath && bookPlan?.strokesPath && pickedBook ? (
            /* The traced sheet is parked, so this lesson opens as the book-text lesson the other
               subjects use rather than falling through to the manifest or a stuck "preparing". */
            <NoorPassageOrAi
              spec={pickedBook.spec}
              rtl={pickedBook.rtl}
              onDone={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'book' && bookPlan?.videoPath ? (
            <LessonVideo
              src={bookPlan.videoPath}
              gate={videoGate}
              onClose={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'book' && bookPlan && bookPlanData ? (
            <div className="relative h-full w-full">
              <LessonRenderer
                plan={bookPlanData}
                audioBase={bookPlan.audioBase}
                autoplay
                onEnd={() => setNoorSessionOpen(false)}
              />
              {/* The renderer owns no chrome of its own, so the way out lives here. */}
              <button
                type="button"
                onClick={() => setNoorSessionOpen(false)}
                aria-label={isArabic ? 'إغلاق الدرس' : 'Fermer la leçon'}
                className="absolute top-3 start-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-lg font-black text-white"
              >
                ✕
              </button>
            </div>
          ) : lessonPick === 'book' && bookPlan?.planPath && !bookPlanFailed ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm font-bold text-[#12403F]">
              {isArabic ? 'بنجهّز الدرس…' : isFrench ? 'On prépare la leçon…' : 'Preparing the lesson…'}
            </div>
          ) : lessonPick === 'book' && bookManifest ? (
            <ManifestPlayer
              manifest={bookManifest}
              autoStart
              onClose={() => setNoorSessionOpen(false)}
            />
          ) : lessonPick === 'book' && bookManifestPath && !bookManifestFailed ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm font-bold text-[#12403F]">
              {isArabic ? 'بنجهّز الدرس…' : isFrench ? 'On prépare la leçon…' : 'Preparing the lesson…'}
            </div>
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
      <div className="relative z-10 max-w-lg mx-auto w-full px-4 sm:px-5 pt-5 pb-24 space-y-4">
        {/* HOME is Miss Noor herself: she greets the child in her room, says what
            the day holds, and offers the one next thing. No dashboard tiles. */}
        <section className="relative -mx-4 sm:-mx-5 -mt-6">
          <img
            src="/noor/env/room.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3a2416]/50 via-[#5a3a22]/10 to-[#221610]"
          />
          <div
            className="relative px-4 sm:px-5 pt-7"
            style={{ paddingTop: 'calc(1.75rem + env(safe-area-inset-top, 0px))' }}
          >
            <div className="relative rounded-[1.4rem] rounded-ss-sm border border-[#E7D6B4]/80 bg-[#FFF9EF]/95 px-4 py-3.5 shadow-[0_12px_28px_rgba(40,20,8,0.28)]">
              <p
                className="text-[15px] font-bold leading-relaxed text-[#3A2A18]"
                dir={isArabic ? 'rtl' : 'ltr'}
              >
                {isArabic
                  ? `أهلاً ${studentName || 'يا قمر'}! أنا معاكي النهاردة. عندك «${resumeTitle}» — نبدأه مع بعض؟`
                  : isFrench
                  ? `Bonjour ${studentName || ''} ! Je suis là aujourd'hui. Tu as « ${resumeTitle} » — on le commence ensemble ?`
                  : `Hello ${studentName || ''}! I am here today. You have “${resumeTitle}” — shall we start it together?`}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-black text-[#B4693A]">
                {isArabic ? 'مادموزيل نور' : isFrench ? 'Mademoiselle Noor' : 'Miss Noor'}
              </span>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent via-[#2a1a12]/70 to-[#221610]"
          />
          <div className="relative mt-1 flex justify-center">
            <img
              src="/noor/hero-portrait.png"
              alt={isArabic ? 'مادموزيل نور' : 'Mademoiselle Noor'}
              draggable={false}
              className="h-[16.5rem] w-auto object-contain object-bottom drop-shadow-[0_18px_30px_rgba(40,20,8,0.45)]"
              style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)' }}
            />
          </div>
        </section>

        {/* The one obvious thing to do next, said the way she would say it. */}
        <section className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={handleResumeLesson}
            className="w-[88%] max-w-[20rem] min-h-[56px] rounded-full bg-[#12403F] hover:bg-[#0e332f] active:scale-[0.99] transition-all px-5 py-3 flex items-center justify-center gap-3 shadow-[0_10px_24px_rgba(18,64,63,0.4)]"
          >
            <span className="text-[15px] font-black text-[#FFF6E4] text-start leading-snug">
              {isArabic ? `نبدأ «${resumeTitle}»` : isFrench ? `On commence « ${resumeTitle} »` : `Let us start “${resumeTitle}”`}
            </span>
            <span className="shrink-0 text-[12px] font-black text-[#FFD25E]">{resumeProgress}%</span>
          </button>
        </section>

        {/* Subjects she can open for the child: one even row, not a grid. */}
        <section>
          <div className="grid grid-cols-4 gap-2">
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
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#E7D6B4]/25 bg-[#FFF9EF]/10 px-1 py-2.5 min-h-[64px] text-[12px] font-bold leading-tight text-[#F3E3C8] active:scale-[0.98] transition-all"
              >
                <Icon className="w-[18px] h-[18px] text-[#FFC478]" strokeWidth={2} />
                <span className="text-center">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Word of the day, given real size so she can actually teach it. */}
        <section>
          <div className="rounded-3xl border border-[#E7D6B4]/25 bg-[#FFF9EF]/12 px-4 py-4 flex items-center gap-4">
            <img
              src="/noor/cut/portrait.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-16 w-16 shrink-0 rounded-full object-cover object-top ring-2 ring-[#FFC478]/50"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[12px] font-black uppercase tracking-wide text-[#FFC478]">
                {isArabic ? 'كلمة اليوم' : isFrench ? 'Le mot du jour' : 'Word of the day'}
              </span>
              <p className="text-2xl font-black leading-tight text-[#FFF6E4] mt-0.5">
                {isArabic ? '« حمم »' : isFrench ? '« lave »' : '"lava"'}
              </p>
              <p className="text-[13px] leading-relaxed text-[#E3D3B8] mt-1">
                {isArabic
                  ? 'صخر منصهر يتدفق من بركان ثائر.'
                  : isFrench
                  ? "La roche fondue qui coule d'un volcan en éruption."
                  : 'Molten rock that flows from an erupting volcano.'}
              </p>
            </div>
          </div>
        </section>

        {/* Her own books, one lesson per subject: what she can open next. */}
        <section data-testid="home-next-lessons">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-black text-[#FFF6E4]">
              {isArabic ? 'دروس جاية' : isFrench ? 'Prochaines leçons' : 'Next lessons'}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="text-[12px] font-black text-[#FFC478]"
            >
              {isArabic ? 'كل الدروس' : isFrench ? 'Tout voir' : 'See all'}
            </button>
          </div>
          <div className="-mx-4 sm:-mx-5 px-4 sm:px-5 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {nextLessons.map((lesson) => {
              const title = isArabic ? lesson.titleAr : isFrench ? lesson.titleFr || lesson.titleEn : lesson.titleEn;
              const subject = isArabic
                ? lesson.subjectNameAr
                : isFrench
                ? lesson.subjectNameFr || lesson.subjectNameEn
                : lesson.subjectNameEn;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setReelLessonOpen(lesson)}
                  className="w-[9.75rem] shrink-0 min-h-[112px] rounded-2xl border border-[#E7D6B4]/25 bg-[#FFF9EF]/10 px-3 py-3 text-start flex flex-col justify-between active:scale-[0.98] transition-all"
                >
                  <span className="text-[12px] font-black uppercase tracking-wide text-[#FFC478]">
                    {subject}
                  </span>
                  <span className="mt-2 text-[13px] font-bold leading-snug text-[#FFF6E4] line-clamp-3">
                    {title}
                  </span>
                  <span className="mt-2 text-[12px] font-bold text-[#C9B79A]">
                    {isArabic ? `وحدة ${lesson.unitNumber} · درس ${lesson.lessonNumber}` : isFrench ? `Unité ${lesson.unitNumber} · Leçon ${lesson.lessonNumber}` : `Unit ${lesson.unitNumber} · Lesson ${lesson.lessonNumber}`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

      </div>

      {reelLessonOpen && (
        <LessonStudyModal lesson={reelLessonOpen} onClose={() => setReelLessonOpen(null)} />
      )}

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
