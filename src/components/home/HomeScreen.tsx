/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Mission, OfficialCurriculumLesson, SchoolDayKey } from '../../types';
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
import { WelcomeHomeCard } from '../dayRecord/WelcomeHomeCard';
import { MissionRunnerModal } from '../missions/MissionRunnerModal';
import { MissionList } from '../missions/MissionList';
import { DailyReviewModal } from './DailyReviewModal';
import { Badge } from '../common/Badge';
import { getEffectiveTimeOfDay, localTimeStr } from '../../utils/time';
import {
  Sparkles,
  Clock,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Sun,
  Moon,
  PlusCircle,
  RotateCcw,
  Sliders,
  Shield,
  X,
  Bot,
  Play,
  Calendar,
  CheckCircle2,
  Heart,
  MessageCircle,
  Star,
  Flame,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const {
    t,
    language,
    student,
    timetable,
    settings,
    currentDayRecord,
    missionsForToday,
    activeMission,
    activeMissionRunnerOpen,
    plannerExplanation,
    startMission,
    closeMissionRunner,
    saveDayRecord,
    setActiveTab,
    currentDailyReview,
    isDailyReviewOpen,
    openDailyReview,
    closeDailyReview,
    dueReviewNudges,
    gentleCompanionNudge,
    dismissGentleNudge,
    setCompanionContext,
    gamification,
    upcomingExams,
  } = useApp();

  const isArabic = language === 'ar';
  const isFrench = language === 'fr';

  const [noorSessionOpen, setNoorSessionOpen] = useState(false);
  const [lessonPick, setLessonPick] = useState<'muscles' | 'os' | 'graines' | 'arrondi'>('muscles');
  const lessonSpecs = React.useMemo(() => {
    const mk = (lid: string) => { const l: any = SCIENCE_FR_CURRICULUM_2026_LESSONS.find((x: any) => x.id === lid); const c = l?.concepts?.[0]; return c ? buildPassageSpec(lid, c.titleFr || c.titleEn, c.sourceTextFr || c.sourceText, c.keyPointsFr || c.keyPoints || []) : null; };
    return { os: mk('off_scifr_2026_u1_l2'), graines: mk('off_scifr_2026_u3_l5') } as Record<string, ReturnType<typeof buildPassageSpec>>;
  }, []);
  const catalog = React.useMemo(() => buildCatalog(language === 'ar' ? 'ar' : 'fr'), [language]);
  const [bookOpen, setBookOpen] = useState(false);
  const [bookSubject, setBookSubject] = useState<string | null>(null);
  const [bookLesson, setBookLesson] = useState<string | null>(null);
  const { noorSceneLessonId, setNoorSceneLessonId } = useApp();
  // Library hand-off: a lesson picked in Bibliothèque opens straight in Noor's scene.
  useEffect(() => {
    if (!noorSceneLessonId) return;
    setBookLesson(noorSceneLessonId); setLessonPick('book' as any); setBookOpen(false); setNoorSessionOpen(true); setNoorSceneLessonId(null);
  }, [noorSceneLessonId]);
  const catalogSubjects = React.useMemo(() => { const m = new Map<string, string>(); catalog.forEach((l) => m.set(l.subjectId, l.subjectName)); return [...m.entries()]; }, [catalog]);
  const pickedBook = bookLesson ? catalog.find((l) => l.id === bookLesson) : undefined;
  const [showReconstructionModal, setShowReconstructionModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const studentName = student?.name || '';
  const isGrade5 = !student?.grade || /الخامس|Grade 5/.test(student.grade);
  const gradeLabel = !isGrade5 ? student!.grade : (isArabic ? 'الصف الخامس الابتدائي' : isFrench ? '5e année primaire' : 'Grade 5 Primary');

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

  // Phase 5d: nearest parent-entered exam, if any. No dates are invented.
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

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-5 max-w-lg mx-auto w-full pb-24 space-y-4" dir={isArabic ? 'rtl' : 'ltr'}>
      {noorSessionOpen && (
        <div className="fixed inset-x-0 top-12 bottom-0 z-40 mx-auto w-full max-w-lg flex flex-col bg-[#FBF4E6] h-[calc(100dvh-3rem)]">
          <div className={`absolute top-2 end-2 z-50 flex gap-1.5 ${(lessonPick as string) === 'book' ? 'hidden' : ''}`} dir={isArabic ? 'rtl' : 'ltr'}>
            {([['muscles', isArabic ? 'العضلات' : 'Muscles'], ['os', isArabic ? 'العظام' : 'Les os'], ['graines', isArabic ? 'البذور' : 'Graines'], ['arrondi', isArabic ? 'التقريب' : 'Arrondir']] as const).filter(([k]) => k === 'muscles' || k === 'arrondi' || lessonSpecs[k]).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setLessonPick(k)} aria-pressed={lessonPick === k} className={`px-2.5 py-2 min-h-[36px] rounded-full text-[12px] font-extrabold ${lessonPick === k ? 'bg-[#FFD25E] text-[#12403F]' : 'bg-[#12403F]/80 text-white'}`}>{label}</button>
            ))}
          </div>
          <button type="button" onClick={() => setBookOpen((v) => !v)} aria-expanded={bookOpen} className="absolute top-12 end-2 z-50 px-3 py-1.5 min-h-[36px] rounded-full bg-[#12403F] text-white text-[12px] font-extrabold">{isArabic ? '📖 دروس الكتاب' : '📖 Leçons du livre'}</button>
          {bookOpen && (
            <div className="absolute inset-x-3 top-[max(38%,330px)] bottom-24 z-50 flex flex-col rounded-[1.25rem] bg-white shadow-2xl border border-slate-200 overflow-hidden" dir={isArabic ? 'rtl' : 'ltr'}>
              <div className="sticky top-0 z-10 shrink-0 bg-white/95 backdrop-blur-sm px-3 pt-3 pb-2 border-b border-slate-100">
                {!bookSubject ? (
                  <p className="text-[13px] font-black text-[#12403F]">{isArabic ? 'اختاري المادة' : 'Choisis la matière'}</p>
                ) : (
                  <button type="button" onClick={() => setBookSubject(null)} className="text-[12px] font-bold text-[#12403F] underline">{isArabic ? 'رجوع' : '← Matières'}</button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-3 pt-2 space-y-2">
                {!bookSubject ? (
                  catalogSubjects.map(([id, name]) => (
                    <button key={id} type="button" onClick={() => setBookSubject(id)} className="block w-full text-start rounded-xl bg-[#FBF4E6] px-3 py-2.5 min-h-[44px] text-[14px] font-extrabold text-[#12403F]">{name} <span className="opacity-60 text-[12px]">({catalog.filter((l) => l.subjectId === id).length})</span></button>
                  ))
                ) : (
                  catalog.filter((l) => l.subjectId === bookSubject).map((l) => (
                    <button key={l.id} type="button" onClick={() => { setBookLesson(l.id); setLessonPick('book' as any); setBookOpen(false); }} className="block w-full text-start rounded-xl bg-[#FBF4E6] px-3 py-2.5 min-h-[44px] text-[13px] font-bold text-[#12403F]" dir={l.rtl ? 'rtl' : 'ltr'}>{l.title}{(l.multiples || l.ppcm) && <span className="ms-2 text-[12px] font-black bg-[#FFD25E] rounded-full px-2 py-0.5">{isArabic ? 'شرح بصري' : 'explication visuelle'}</span>}</button>
                  ))
                )}
              </div>
            </div>
          )}
          <button type="button" onClick={() => setNoorSessionOpen(false)} className="absolute top-2 start-2 z-50 px-3 py-1.5 rounded-full bg-black/45 text-white text-[12px] font-bold">{isArabic ? 'الرئيسية ←' : '← Accueil'}</button>
          {typeof window !== 'undefined' && window.location.search.includes('legacySession') ? <NoorSession onShowHome={() => setNoorSessionOpen(false)} /> : window.location.search.includes('concept=b') ? <ConceptB /> : window.location.search.includes('concept=c') ? <ConceptC /> : ((lessonPick as string) === 'book' && pickedBook?.ppcm ? <NoorPpcmLesson spec={pickedBook.ppcm} onDone={() => setNoorSessionOpen(false)} /> : (lessonPick as string) === 'book' && pickedBook?.multiples ? <NoorMultiplesLesson spec={pickedBook.multiples} onDone={() => setNoorSessionOpen(false)} /> : (lessonPick as string) === 'book' && pickedBook ? <NoorPassageOrAi spec={pickedBook.spec} rtl={pickedBook.rtl} onDone={() => setNoorSessionOpen(false)} /> : lessonPick === 'arrondi' ? <NoorRoundingLesson onDone={() => setNoorSessionOpen(false)} /> : lessonPick === 'muscles' || !lessonSpecs[lessonPick] ? <NoorTeacherLesson onDone={() => setNoorSessionOpen(false)} /> : <NoorPassageLesson spec={lessonSpecs[lessonPick]!} onDone={() => setNoorSessionOpen(false)} />)}
        </div>
      )}
      {/* Miss Noor is the centre of Home: a teacher, not a status dashboard. */}
      <section className="relative -mx-4 -mt-4 sm:-mx-5 sm:-mt-5">
        <div className="relative h-[250px] overflow-hidden">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
          <img src="/noor/cut/portrait.png" alt={isArabic ? 'نور' : 'Miss Noor'} draggable={false} className="absolute bottom-0 left-1/2 h-[240px] w-auto max-w-none -translate-x-1/2" />
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(251,244,230,0) 80%, #FBF4E6 100%)' }} />
          <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#12403F] px-3 py-1 text-xs font-extrabold tracking-wide text-white">{isArabic ? 'معلمتك' : isFrench ? 'TON ENSEIGNANTE' : 'MISS NOOR · YOUR TEACHER'}</span>
            <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-bold text-slate-900">{gradeLabel}</span>
          </div>
        </div>
        <div className="relative -mt-10 px-4 sm:px-5 space-y-3">
          <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4 shadow-lg shadow-teal-950/10 space-y-3">
            <div>
              <h1 className="text-xl font-black leading-tight text-slate-900">{isArabic ? 'أهلاً ' : isFrench ? 'Bonjour, ' : 'Hello, '}<bdi>{studentName}</bdi>{isFrench ? ' !' : isArabic ? '' : '!'}</h1>
              <p className="mt-0.5 text-[13px] font-bold text-slate-600">{isArabic ? 'أنا مضموزيل نور، معلمتك.' : isFrench ? 'Je suis Mademoiselle Noor, ta maîtresse.' : "I'm Miss Noor, your teacher."}</p>
            </div>
            <NoorCheckIn variant="light" lang={isArabic ? 'ar' : isFrench ? 'fr' : 'en'} onGo={(a) => setActiveTab(a === 'feed' ? 'feed' : a === 'library' ? 'learn' : 'companion')} />
          </div>
          {todaySchedule?.periods?.filter((period) => !period.isBreak).length ? (
            <div className="rounded-[1.25rem] border border-slate-200 bg-white p-3 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
                {isArabic ? 'جدول المدرسة اليوم' : isFrench ? "Aujourd'hui à l'école" : "Today's school timetable"}
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {todaySchedule.periods.filter((period) => !period.isBreak).slice(0, 5).map((period) => (
                  <div key={period.id} className="min-w-[104px] rounded-xl bg-slate-100 px-2.5 py-2">
                    <div className="text-xs font-bold text-slate-600">{period.startTime}–{period.endTime}</div>
                    <div className="mt-0.5 truncate text-xs font-extrabold">{period.subject}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => { setBookLesson(null); setBookSubject(null); setLessonPick('book' as any); setBookOpen(true); setNoorSessionOpen(true); }}
            className="w-full min-h-12 rounded-[1.25rem] bg-amber-300 px-4 py-3 text-[15px] font-black text-slate-900 shadow-lg shadow-black/10 active:scale-[0.99]"
          >
            {isArabic ? 'نذاكر درس مع نور' : isFrench ? 'Faire une leçon avec Noor' : 'Study a lesson with Noor'}
          </button>
          <button
            type="button"
            onClick={() => {
              const todayLessonsStr = currentDayRecord?.lessonsCovered?.map((l) => l.subject + ': ' + (l.topic || '')).join(', ') || '';
              setCompanionContext({
                source: nextPendingMission ? (nextPendingMission.type === 'homework' ? 'homework' : 'home_next_action') : 'general',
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
            className="w-full min-h-11 rounded-[1.25rem] border-2 border-teal-700 bg-transparent px-4 py-2.5 text-sm font-black text-teal-800 transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{isArabic ? 'ابدئي الحديث مع مضموزيل نور' : isFrench ? 'Parler avec Mademoiselle Noor' : 'Talk with Miss Noor'}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>{isArabic ? 'أنا هنا لأساعدك على الفهم، لا للحفظ فقط.' : isFrench ? 'Je suis là pour t’aider à comprendre, pas seulement à retenir.' : "I'll help you understand, not just memorise."}</span>
            {gamification ? <span>{gamification.xp} XP · {gamification.streak.currentDays} <Flame className="inline w-3.5 h-3.5 text-orange-300" aria-label="streak" /></span> : null}
          </div>
        </div>
      </section>

      <TodayTrail missions={missionsForToday} lang={isArabic ? 'ar' : isFrench ? 'fr' : 'en'} onStart={startMission} />

      {/* Phase 5d: Today with Noor + parent-entered exam countdown */}
      <section className="space-y-2">
        {nextExam && (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 flex items-center gap-3">
            <span className="p-2 rounded-2xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-slate-500 dark:text-slate-400">
                {isArabic ? 'امتحان قريب' : isFrench ? 'Examen à venir' : 'Upcoming exam'}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-slate-100 truncate">
                {nextExam.entry.topic || nextExam.entry.subjectId}
              </div>
            </div>
            <div className="text-end shrink-0">
              <div className="text-xl font-black text-rose-600 dark:text-rose-400 leading-none">{nextExam.daysUntil}</div>
              <div className="text-xs font-bold text-slate-500">
                {nextExam.daysUntil === 0
                  ? (isArabic ? 'النهاردة' : isFrench ? "aujourd'hui" : 'today')
                  : nextExam.daysUntil === 1
                  ? (isArabic ? 'يوم' : isFrench ? 'jour' : 'day')
                  : (isArabic ? 'يوم' : isFrench ? 'jours' : 'days')}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. THE MAIN "WHAT SHOULD I DO NOW?" HERO SECTION */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span>{isArabic ? 'ماذا أفعل الآن يا مضموزيل نور؟' : isFrench ? 'Que dois-je faire maintenant, Maîtresse Noor ?' : 'What Should I Do Now, Miss Noor?'}</span>
          </span>

        </div>

        {/* STATE A: Need School Day Reconstruction */}
        {isPostSchool && !hasConfirmedDayRecord && (
          <div className="rounded-[1.25rem] bg-white text-slate-950 p-4 sm:p-5 shadow-sm relative overflow-hidden space-y-3 border border-slate-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img src="/noor/cut/normal.png" alt="" draggable={false} className="h-14 w-12 shrink-0 object-contain object-bottom" />
                <div>
                  <span className="text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-300 text-slate-900">
                    {isArabic ? 'الخطوة الأولى والأهم' : isFrench ? 'Action prioritaire' : 'Top Priority Action'}
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-slate-950 mt-1">
                    {isArabic ? `حمد الله على سلامتك يا ${studentName}!` : isFrench ? `Bon retour, ${studentName} !` : `Welcome home, ${studentName}!`}
                  </h2>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/10 rounded-2xl p-3 backdrop-blur-xs text-xs sm:text-sm font-bold text-slate-950 leading-relaxed">
              <p>
                {isArabic
                  ? '«طمنيني يا بطلة.. إيه اللي حصل في المدرسة النهارده؟ أخدتي إيه في كل مادة؟ وإيه الواجب المطلوب؟»'
                  : isFrench ? `« Dis-moi ${studentName}, que s’est-il passé à l’école aujourd’hui ? Qu’as-tu vu dans chaque matière ? Des devoirs ? »` : `"Tell me ${studentName}, what happened at school today? What did you cover in each subject? Any homework?"`}
              </p>
            </div>

            <p className="text-xs text-slate-950/80 font-medium">
              {isArabic ? 'السبب: عشان أفهم يومك وأجهز لك خطة مذاكرة ذكية مخصصة ليكي توفر وقتك.' : isFrench ? 'Pourquoi : pour comprendre ta journée et préparer un plan d’étude adapté.' : 'Why: So I can build your personalized study plan and save your time.'}
            </p>

            <button
              type="button"
              onClick={() => setShowReconstructionModal(true)}
              className="w-full py-3.5 px-4 rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-[0.99] text-amber-400 font-black text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isArabic ? 'سجلي يومك مع نور صوتياً أو كتابةً ' : isFrench ? 'Raconte ta journée à Noor (voix ou texte)' : 'Report My Day with Noor (Voice/Text)'}</span>
              {isArabic ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* STATE B: Personalized Study Plan is Ready & Next Mission is Queued */}
        {(hasConfirmedDayRecord || !isPostSchool) && nextPendingMission && (
          <div className="rounded-3xl bg-indigo-900 text-white p-4 sm:p-5 shadow-xl border-2 border-indigo-400/50 space-y-3.5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-slate-950 shadow-xs">
                  {nextPendingMission.type === 'homework'
                    ? (isArabic ? 'واجب اليوم' : isFrench ? 'Devoirs du jour' : "Today's homework")
                    : nextPendingMission.type === 'understand_lesson'
                    ? (isArabic ? 'شرح درس' : isFrench ? 'Explication de leçon' : 'Lesson explanation')
                    : (isArabic ? 'تطبيق وتدريب' : isFrench ? 'Pratique et entraînement' : 'Practice and drill')}
                </span>
                <span className="text-xs font-bold text-indigo-200">
                  {nextPendingMission.subject}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-amber-300">
                <Clock className="w-3.5 h-3.5" />
                <span>{nextPendingMission.estimatedMinutes} {isArabic ? 'دقيقة' : 'min'}</span>
              </div>
            </div>

            {/* Teacher Voice Dialogue */}
            <div className="flex items-center gap-3">
              <img src="/noor/cut/proud.png" alt="" draggable={false} className="h-14 w-12 shrink-0 object-contain object-bottom" />
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                  {nextPendingMission.title}
                </h3>
                <p className="text-xs text-indigo-200 leading-snug">
                  {nextPendingMission.whyNow ? (
                    <span>{isArabic ? 'لماذا الآن؟ ' : isFrench ? 'Pourquoi maintenant ? ' : 'Why now? '}{nextPendingMission.whyNow}</span>
                  ) : (
                    <span>{nextPendingMission.type === 'homework'
                      ? (isArabic ? 'واجب تم تسجيله اليوم ويجب إنهاؤه لتفادي التراكم.' : 'Homework due soon to keep your progress clear.')
                      : (isArabic ? 'تثبيت هذا المفهوم خطوة حاسمة لفهم الدروس القادمة.' : 'Mastering this concept unlocks upcoming topics.')}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Primary Action Button */}
            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={() => startMission(nextPendingMission)}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-amber-400 hover:from-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>{isArabic ? 'ابدئي هذه المهمة الآن ' : isFrench ? 'Commencer cette mission ' : 'Start This Mission Now '}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const todayLessonsStr = currentDayRecord?.lessonsCovered?.map((l) => `${l.subject}: ${l.topic || ''}`).join(', ') || '';
                  setCompanionContext({
                    source: nextPendingMission.type === 'homework' ? 'homework' : 'home_next_action',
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
                className="px-3.5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                title={isArabic ? 'اسألي مضموزيل نور عن أي شيء' : 'Ask Miss Noor'}
              >
                <Bot className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STATE C: All Missions Done for Today */}
        {allMissionsDone && (
          <div className="rounded-3xl bg-emerald-600 text-white p-4 sm:p-5 shadow-xl border border-emerald-400/40 space-y-3 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center text-3xl shadow-sm">
              ⭐
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black">
                {isArabic ? `أحسنتِ يا بطلة يا ${studentName}! ` : isFrench ? `Bravo ${studentName} ! ` : `Awesome Job ${studentName}! `}
              </h3>
              <p className="text-xs text-emerald-100 max-w-sm mx-auto">
                {isArabic
                  ? 'أتممتِ كل مهام وخطة المذاكرة لليوم بنجاح رائع. مستعدة للملخص السريع لغلق اليوم بهدوء؟'
                  : isFrench ? 'Tu as terminé toutes les missions prévues aujourd’hui. Prête pour le petit bilan du jour ?' : 'You have completed all planned missions for today. Ready for our quick daily wrap-up?'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openDailyReview()}
              className="py-3 px-6 rounded-2xl bg-white text-emerald-950 font-black text-xs shadow-md hover:bg-emerald-50 transition-all inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{isArabic ? 'افتحي المراجعة الهادئة لليوم (Calm Review)' : isFrench ? 'Ouvrir la révision calme du jour' : 'Open Calm Daily Review'}</span>
            </button>
          </div>
        )}
      </section>

      {/* 3. CONFIRMED DAY SNAPSHOT (WHAT HAPPENED AT SCHOOL) */}
      {hasConfirmedDayRecord && currentDayRecord && (
        <ConfirmedDayRecordCard
          record={currentDayRecord}
          onEdit={() => setShowEditModal(true)}
        />
      )}

      {/* 4. TODAY'S STUDY PLAN QUEUE */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <span>{isArabic ? 'مضموزيل نور ترتب الخطوة التالية حسب واجباتك وتقدمك.' : isFrench ? 'Noor choisit la prochaine étape selon tes devoirs et tes progrès.' : 'Noor chooses the next step from your homework and learning progress.'}</span>
        </div>
        {/* Mission List */}
        <MissionList
          missions={missionsForToday}
          onStartMission={(m) => startMission(m)}
        />
      </section>

      {/* 5. VIRTUAL BOOKSHELF QUICK ENTRY */}
      <section className="p-4 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl"></span>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                {isArabic ? 'مدرستي — كتبي المدرسية' : isFrench ? 'Mon école — Manuels' : 'My School — Textbooks'}
              </h3>
              <p className="text-xs text-slate-500">
                {isArabic ? 'جميع كتب وزارة التربية والتعليم الرسمية والداعمة' : isFrench ? 'Tous les manuels officiels et complémentaires' : 'All official & supplementary curriculum books'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className="min-h-[44px] px-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>{isArabic ? 'تصفح الرف كاملاً' : isFrench ? 'Voir toute l’étagère' : 'View Shelf'}</span>
            <span>←</span>
          </button>
        </div>

        {/* Scrollable Bookshelf Row displaying ALL subjects without arbitrarily hiding any */}
        <div className="flex items-stretch gap-2 overflow-x-auto pb-2 pt-0.5 scrollbar-thin">
          {curriculumBooks.map((b) => (
            <div
              key={b.subjectId}
              onClick={() => setActiveTab('learn')}
              className="min-w-[125px] w-[125px] p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 bg-slate-50 dark:bg-slate-750 transition-all cursor-pointer flex flex-col justify-between shrink-0 group hover:shadow-md"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-2xl group-hover:scale-110 transition-transform"><BookOpen className="w-6 h-6" aria-hidden /></span>
                  <span className="text-xs font-bold px-1.5 py-0.2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-2xs">
                    {b.availableLessons} {isArabic ? 'دروس' : isFrench ? 'leçons' : 'lessons'}
                  </span>
                </div>
                <h4 className="text-xs font-black text-slate-900 dark:text-slate-100 truncate pt-1">
                  {isArabic ? b.subjectNameAr : isFrench && b.subjectNameFr ? b.subjectNameFr : b.subjectNameEn}
                </h4>
                <p className="text-xs text-slate-500 truncate">
                  {isArabic ? b.bookTitleAr : isFrench && b.bookTitleFr ? b.bookTitleFr : b.bookTitleEn}
                </p>
              </div>

              <div className="pt-2 mt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <span>{isArabic ? 'افتحي الكتاب' : isFrench ? 'Ouvrir' : 'Open'}</span>
                <span>←</span>
              </div>
            </div>
          ))}
        </div>
      </section>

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
