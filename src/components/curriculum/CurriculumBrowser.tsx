/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { unitNameForLanguage, bookLabelFr } from '../../services/curriculum/frenchLabels';
import { titleForLanguage } from '../../services/curriculum/frenchDisplay';
import { findCatalogLesson } from '../../services/lessons/lessonCatalog';
import { manifestPathFor } from '../../lessons/manifestIndex';
import { planFor } from '../../lessons/planIndex';
import React, { useState, useMemo, useEffect } from 'react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { curriculumService, SubjectCurriculumSummary } from '../../services/curriculum/curriculumService';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';
import { BookRef } from '../ui/BookRef';
import { TeachingSessionModal } from '../teaching/TeachingSessionModal';
import { LessonStudyModal } from './LessonStudyModal';
import { QuizRunner } from '../missions/QuizRunner';
import { HomeworkRunner } from '../missions/HomeworkRunner';
import { SaveLikeButton } from '../collections/SaveLikeButton';
import { Mission } from '../../types';
import {
  BookOpen,
  Search,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  FileText,
  FlaskConical,
  Sigma,
  PenLine,
  Feather,
  Scroll,
  Landmark,
  Heart,
  X,
  Bookmark,
  Compass,
} from 'lucide-react';
import { localDateStr } from '../../utils/time';

const FAVORITE_BOOKS_STORAGE_KEY = 'noor_biblio_favorite_books';

function loadFavoriteBookIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(FAVORITE_BOOKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function getSubjectKeyText(b: SubjectCurriculumSummary): string {
  return `${b.subjectId} ${b.subjectNameEn} ${b.subjectNameFr || ''} ${b.subjectNameAr}`.toLowerCase();
}

function renderSubjectIcon(b: SubjectCurriculumSummary, colorClass: string) {
  const key = getSubjectKeyText(b);
  const props = {
    className: `w-11 h-11 ${colorClass}`,
    strokeWidth: 1.5,
    'aria-hidden': true as const,
  };

  if (key.includes('math') || key.includes('رياضيات')) {
    return <Sigma {...props} />;
  }
  if (key.includes('sci') || key.includes('علوم')) {
    return <FlaskConical {...props} />;
  }
  if (key.includes('hist') || key.includes('geo') || key.includes('géo') || key.includes('social') || key.includes('دراسات') || key.includes('تاريخ') || key.includes('جغرافيا')) {
    return <Landmark {...props} />;
  }
  if (key.includes('eng') || key.includes('anglais') || key.includes('إنجليز') || key.includes('انجليز')) {
    return <Feather {...props} />;
  }
  if (key.includes('arab') || key.includes('subj_ar') || key.includes('عرب')) {
    return <Scroll {...props} />;
  }
  if (key.includes('fran') || key.includes('french') || key.includes('subj_fr') || key.includes('فرنس')) {
    return <PenLine {...props} />;
  }
  return <BookOpen {...props} />;
}

function isStorySubject(b: SubjectCurriculumSummary, lessons: OfficialCurriculumLesson[]): boolean {
  const key = getSubjectKeyText(b);
  const subjectMatch =
    key.includes('arab') ||
    key.includes('subj_ar') ||
    key.includes('عرب') ||
    key.includes('fran') ||
    key.includes('french') ||
    key.includes('subj_fr') ||
    key.includes('فرنس') ||
    key.includes('eng') ||
    key.includes('anglais') ||
    key.includes('hist') ||
    key.includes('social') ||
    key.includes('story') ||
    key.includes('قص');
  if (subjectMatch) return true;
  return lessons.some((l) => l.subjectId === b.subjectId && Boolean(l.readingText));
}

export const CurriculumBrowser: React.FC = () => {
  const {
    language,
    setSelectedCurriculumLessonId,
    setActiveTab,
    setNoorSceneLessonId,
    student,
    setCompanionContext,
    librarySubjectRequest,
    setLibrarySubjectRequest,
  } = useApp();
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const termText = (t: string) => (isFr ? (t === 'Term 1' || t.includes('الأول') ? '1er semestre' : t) : t);

  const [activeFilter, setActiveFilter] = useState('all' as 'all' | 'stories' | 'lessons' | 'favorites');
  const [showUnitsExplorer, setShowUnitsExplorer] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [selectedBookForDetail, setSelectedBookForDetail] = useState(null as SubjectCurriculumSummary | null);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteBookIds, setFavoriteBookIds] = useState(loadFavoriteBookIds);
  const [expandedLessons, setExpandedLessons] = useState({
    off_ar_u1_l1_ana_astatee: true,
    off_ar_u1_l2: true,
    off_fr_u1_l1_salutations: true,
    off_math_u1_l1: true,
    off_mathfr_u1_l1_decimaux: true,
    off_sci_u1_l1_plant_needs: true,
    off_scifr_u1_l1_plantes: true,
  } as Record<string, boolean>);

  const [activeTeachingLessonId, setActiveTeachingLessonId] = useState(null as string | null);
  const [activeStudyLesson, setActiveStudyLesson] = useState(null as OfficialCurriculumLesson | null);
  const [activePracticeMission, setActivePracticeMission] = useState(null as Mission | null);

  // Home subject cards request the library pre-filtered on a subject; consume once.
  useEffect(() => {
    if (librarySubjectRequest) {
      setSelectedSubjectId(librarySubjectRequest);
      setShowUnitsExplorer(true);
      setLibrarySubjectRequest(null);
    }
  }, [librarySubjectRequest, setLibrarySubjectRequest]);

  const officialLessons = useMemo(() => curriculumService.getAllLessons(), []);
  const officialSubjectsSummary = useMemo(() => curriculumService.getSubjectsSummary(), []);

  const toggleFavoriteBook = (e: React.MouseEvent, subjectId: string) => {
    e.stopPropagation();
    setFavoriteBookIds((prev) => {
      const next = prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId];
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(FAVORITE_BOOKS_STORAGE_KEY, JSON.stringify(next));
        }
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const toggleLesson = (lessonId: string) => {
    setExpandedLessons((prev) => ({ ...prev, [lessonId]: !prev[lessonId] }));
  };

  const getBookTitle = (b: SubjectCurriculumSummary) => {
    if (isAr) return b.bookTitleAr || b.subjectNameAr;
    if (isFr) return b.bookTitleFr || b.bookTitleEn || b.subjectNameFr || b.subjectNameEn;
    return b.bookTitleEn || b.subjectNameEn;
  };

  const getBookSubtitle = (b: SubjectCurriculumSummary) => {
    const subjectLabel = isAr
      ? b.subjectNameAr
      : isFr
        ? b.subjectNameFr || b.subjectNameEn
        : b.subjectNameEn;

    const firstLesson = officialLessons.find((l) => l.subjectId === b.subjectId);
    const refText = `${firstLesson?.sourceRef?.bookEn || ''} ${firstLesson?.sourceRef?.bookAr || ''} ${b.bookTitleEn || ''} ${b.bookTitleFr || ''}`.toLowerCase();

    let publisher = isAr ? 'الوزارة' : isFr ? 'Ministère' : 'Ministry';
    if (refText.includes('alex') || refText.includes('zoé') || refText.includes('zoe') || refText.includes('sam')) {
      publisher = isAr ? 'دار سام' : isFr ? 'Sam Éd.' : 'Sam Ed.';
    } else if (refText.includes('adwaa') || refText.includes('أضواء')) {
      publisher = isAr ? 'الأضواء' : 'Al-Adwaa';
    } else if (refText.includes('selah') || refText.includes('سلاح')) {
      publisher = isAr ? 'سلاح التلميذ' : 'Selah El-Telmeez';
    }

    return `${subjectLabel} · ${publisher}`;
  };

  const filteredBooks = useMemo(() => {
    let list = officialSubjectsSummary;

    if (selectedSubjectId !== 'all') {
      list = list.filter((b) => b.subjectId === selectedSubjectId);
    }

    if (activeFilter === 'stories') {
      list = list.filter((b) => isStorySubject(b, officialLessons));
    } else if (activeFilter === 'lessons') {
      list = list.filter((b) => b.totalLessons > 0);
    } else if (activeFilter === 'favorites') {
      list = list.filter((b) => favoriteBookIds.includes(b.subjectId));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((b) => {
        const bookFields = [
          b.bookTitleAr,
          b.bookTitleEn,
          b.bookTitleFr || '',
          b.subjectNameAr,
          b.subjectNameEn,
          b.subjectNameFr || '',
        ]
          .join(' ')
          .toLowerCase();
        if (bookFields.includes(q)) return true;
        return officialLessons.some(
          (l) =>
            l.subjectId === b.subjectId &&
            (l.titleAr.toLowerCase().includes(q) ||
              l.titleEn.toLowerCase().includes(q) ||
              (l.titleFr && l.titleFr.toLowerCase().includes(q)))
        );
      });
    }

    return list;
  }, [officialSubjectsSummary, officialLessons, activeFilter, favoriteBookIds, searchQuery, selectedSubjectId]);

  // Filter official lessons
  const filteredOfficialLessons = useMemo(() => {
    let list = officialLessons;
    if (selectedSubjectId !== 'all') {
      list = list.filter((l) => l.subjectId === selectedSubjectId);
    }
    if (activeFilter === 'stories') {
      list = list.filter((l) => Boolean(l.readingText) || l.subjectId === 'subj_arabic' || l.subjectId === 'subj_french' || l.subjectId === 'subj_english');
    } else if (activeFilter === 'favorites') {
      list = list.filter((l) => favoriteBookIds.includes(l.subjectId));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (l) =>
          l.titleAr.toLowerCase().includes(q) ||
          l.titleEn.toLowerCase().includes(q) ||
          (l.titleFr && l.titleFr.toLowerCase().includes(q)) ||
          l.subjectNameAr.toLowerCase().includes(q) ||
          l.subjectNameEn.toLowerCase().includes(q) ||
          (l.subjectNameFr && l.subjectNameFr.toLowerCase().includes(q)) ||
          l.sourceRef.bookAr.toLowerCase().includes(q) ||
          l.sourceRef.bookEn.toLowerCase().includes(q) ||
          (l.readingText && l.readingText.toLowerCase().includes(q))
      );
    }
    return list;
  }, [officialLessons, selectedSubjectId, activeFilter, favoriteBookIds, searchQuery]);

  // Group lessons of current selected subject by unit
  const activeSubjectUnits = useMemo(() => {
    if (selectedSubjectId === 'all') return null;
    return curriculumService.getUnitsForSubject(selectedSubjectId);
  }, [selectedSubjectId]);

  const handleLaunchPracticeQuiz = (lesson: OfficialCurriculumLesson) => {
    if (!student?.id) return;
    const dummyMission: Mission = {
      id: 'mission_quiz_' + lesson.id,
      studentId: student.id,
      date: localDateStr(),
      subject: isAr ? lesson.subjectNameAr : lesson.subjectNameEn,
      title: (isAr ? 'تمارين وتطبيق: ' : isFr ? 'Exercices : ' : 'Practice Quiz: ') + (isAr ? lesson.titleAr : lesson.titleEn),
      type: 'quiz',
      estimatedMinutes: 10,
      whyNow: isAr ? 'تطبيق وتدريب لتثبيت المفهوم' : isFr ? 'S’entraîner pour bien retenir la notion' : 'Practice to solidify concept',
      originTag: 'official_curriculum',
      successCriterion: isAr ? 'حل التمارين بنجاح' : isFr ? 'Terminer les exercices' : 'Complete practice quiz',
      status: 'pending',
      conceptId: lesson.concepts[0]?.id,
      lessonId: lesson.id,
    };
    setActivePracticeMission(dummyMission);
  };

  const handleLaunchHomework = (lesson: OfficialCurriculumLesson) => {
    if (!student?.id) return;
    const dummyMission: Mission = {
      id: 'mission_hw_' + lesson.id,
      studentId: student.id,
      date: localDateStr(),
      subject: isAr ? lesson.subjectNameAr : lesson.subjectNameEn,
      title: (isAr ? 'واجب كتاب الوزارة: ' : isFr ? 'Devoir : ' : 'Homework: ') + (isAr ? lesson.titleAr : lesson.titleEn),
      type: 'homework',
      estimatedMinutes: 15,
      whyNow: isAr ? 'واجب مدرسي لتثبيت الدرس' : isFr ? 'Devoir du manuel pour la leçon' : 'Textbook homework for the lesson',
      originTag: 'official_curriculum',
      successCriterion: isAr ? 'إنهاء وحل مسائل الواجب' : isFr ? 'Terminer les exercices du devoir' : 'Complete homework exercises',
      status: 'pending',
      conceptId: lesson.concepts[0]?.id,
      lessonId: lesson.id,
    };
    setActivePracticeMission(dummyMission);
  };

  const filterChips = [
    { id: 'all' as const, label: isAr ? 'الكل' : isFr ? 'Tout' : 'All' },
    { id: 'stories' as const, label: isAr ? 'قصص' : isFr ? 'Histoires' : 'Stories' },
    { id: 'lessons' as const, label: isAr ? 'دروس' : isFr ? 'Leçons' : 'Lessons' },
    { id: 'favorites' as const, label: isAr ? 'مفضلة' : isFr ? 'Favoris' : 'Favorites' },
  ];

  return (
    <div
      className="flex-1 flex flex-col relative min-h-full w-full pb-28"
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        background: 'linear-gradient(180deg, #3A2416 0%, #221610 100%)',
      }}
    >
      {/* Subtle night-sky star texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 18% 9%, rgba(255,255,255,0.75) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 74% 6%, rgba(255,255,255,0.6) 50%, transparent 51%), radial-gradient(1px 1px at 88% 18%, rgba(255,255,255,0.7) 50%, transparent 51%), radial-gradient(1px 1px at 32% 24%, rgba(255,255,255,0.5) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 58% 14%, rgba(255,255,255,0.65) 50%, transparent 51%), radial-gradient(1px 1px at 10% 42%, rgba(255,255,255,0.5) 50%, transparent 51%), radial-gradient(1px 1px at 91% 48%, rgba(255,255,255,0.55) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 44% 64%, rgba(255,255,255,0.45) 50%, transparent 51%)',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15 bg-no-repeat bg-top"
        style={{ backgroundImage: "url('/design/lesson-hero.png')", backgroundSize: '100% auto' }}
      />
      <div className="relative z-10 flex-1 flex flex-col px-4 pt-5 space-y-4 max-w-lg mx-auto w-full">
        {/* 1. Header */}
        <header className="space-y-1 pt-1">
          <h1 className="text-[28px] font-extrabold tracking-tight text-white leading-tight">
            {isAr ? 'مكتبتي' : isFr ? 'Ma Bibliothèque' : 'My Library'}
          </h1>
        </header>

        {/* 2. Search Bar */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-300 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحثي عن قصة...'
                : isFr
                  ? 'Chercher une histoire...'
                  : 'Search for a story...'
            }
            className="w-full py-3 ps-11 pe-10 text-sm rounded-full bg-[#2E1E14] text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-[#D98E4F]/70 border border-white/5"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={isAr ? 'مسح البحث' : isFr ? 'Effacer la recherche' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-3.5 p-1 rounded-full text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 3. Filter Chips Row */}
        {!selectedBookForDetail && (
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {filterChips.map((chip) => {
              const isActive = activeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(chip.id);
                    if (chip.id === 'lessons') {
                      setShowUnitsExplorer(true);
                    }
                  }}
                  className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D98E4F] text-[#1A2332] font-bold shadow-sm'
                      : 'bg-[#2E1E14] text-slate-300 font-medium hover:bg-[#2E1E14]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}

        {/* 4. 2-COLUMN GRID OF BOOK CARDS (Figma "05 Ma Bibliothèque") */}
        {!selectedBookForDetail && (
          <div className="space-y-4">
            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5">
                {filteredBooks.map((b, idx) => {
                  const isWarm = idx % 2 === 0;
                  const isFav = favoriteBookIds.includes(b.subjectId);

                  return (
                    <div
                      key={b.subjectId}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedSubjectId(b.subjectId);
                        setSelectedBookForDetail(b);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedSubjectId(b.subjectId);
                          setSelectedBookForDetail(b);
                        }
                      }}
                      className={`group rounded-3xl overflow-hidden flex flex-col cursor-pointer transition-transform active:scale-[0.98] shadow-lg ${
                        'bg-[#2E1E14] border border-[#E7D6B4]/15'
                      }`}
                    >
                      {/* Top Zone (~60% height) */}
                      <div className="relative h-[126px] w-full flex items-center justify-center bg-white/[0.02]">
                        {/* Thin 4px accent bar at top-left */}
                        <span
                          aria-hidden="true"
                          className={`absolute top-4 start-4 w-7 h-1 rounded-full ${
                            'bg-[#D98E4F]'
                          }`}
                        />
                        <img
                          src="/noor/cut/portrait.png"
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          className="pointer-events-none absolute bottom-0 end-1 h-[104px] w-auto object-contain opacity-35"
                          style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 45%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 45%, transparent 100%)' }}
                        />
                        <span className="relative">{renderSubjectIcon(b, 'text-[#D98E4F]')}</span>
                      </div>

                      {/* Bottom Zone (~40% height) */}
                      <div className="px-3.5 pb-3.5 pt-2.5 flex-1 flex flex-col justify-between gap-2 min-h-[84px]">
                        <h2 className="text-[13px] font-bold text-white leading-snug line-clamp-2">
                          <BookRef text={getBookTitle(b)} />
                        </h2>

                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-[#D98E4F] leading-snug line-clamp-2">
                            {getBookSubtitle(b)}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => toggleFavoriteBook(e, b.subjectId)}
                            aria-label={
                              isAr
                                ? isFav
                                  ? 'إزالة من المفضلة'
                                  : 'إضافة للمفضلة'
                                : isFr
                                  ? isFav
                                    ? 'Retirer des favoris'
                                    : 'Ajouter aux favoris'
                                  : isFav
                                    ? 'Remove from favorites'
                                    : 'Add to favorites'
                            }
                            className="p-1 -m-1 rounded-full hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                          >
                            <Heart
                              strokeWidth={2}
                              className={
                                isFav
                                  ? 'w-4 h-4 fill-[#D98E4F] text-[#D98E4F]'
                                  : 'w-4 h-4 text-white/60'
                              }
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : activeFilter === 'favorites' ? (
              <div className="py-16 px-4 flex flex-col items-center text-center space-y-6">
                <div className="w-40 h-40 rounded-full bg-white/5 flex items-center justify-center">
                  <Bookmark
                    className="w-12 h-12 text-[#D98E4F] fill-[#D98E4F]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-3 flex flex-col items-center">
                  <h2 className="text-xl font-extrabold text-white text-center leading-snug whitespace-nowrap">
                    {isAr
                      ? 'لسه مفيش حكايات هنا'
                      : isFr
                        ? "Aucune histoire ici... pour l'instant"
                        : 'No stories here... yet'}
                  </h2>
                  <p className="text-base font-medium text-slate-300 text-center max-w-xs leading-relaxed">
                    {isAr
                      ? 'دوسي على العلامة اللي على أي حكاية عشان تتحفظ في مكتبتك.'
                      : isFr
                        ? 'Touche le marque-page sur une histoire pour la garder dans ta Biblio.'
                        : 'Tap the bookmark on any story to keep it in your Biblio.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchQuery('');
                  }}
                  className="rounded-full bg-[#D98E4F] text-[#1A2332] font-extrabold text-lg px-8 py-4 flex items-center justify-center gap-2 shadow-lg hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Compass className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'اكتشفي حكايات'
                      : isFr
                        ? 'Découvrir des histoires'
                        : 'Discover stories'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="rounded-3xl bg-[#2E1E14]/80 border border-white/10 p-6 text-center space-y-2">
                <p className="text-sm font-bold text-white">
                  {isAr
                    ? 'لم يتم العثور على كتب مطابقة'
                    : isFr
                      ? 'Aucun livre trouvé'
                      : 'No matching books found'}
                </p>
                <p className="text-xs text-slate-300">
                  {isAr
                    ? 'جرّبي كلمة بحث أخرى أو عرض الكل.'
                    : isFr
                      ? 'Essaie un autre mot-clé ou affiche tout.'
                      : 'Try another search term or view all books.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 5. OPENED VIRTUAL BOOK DETAIL VIEW (Dark-restyled) */}
        {selectedBookForDetail && (
          <div className="space-y-4">
            {/* Book Top Banner */}
            <div className="p-4 rounded-3xl bg-[#2E1E14] border border-white/10 text-white shadow-lg space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedBookForDetail(null)}
                  className="px-3 py-1.5 rounded-full bg-[#2E1E14] hover:bg-[#2E1E14] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                  <span>{isAr ? 'العودة للمكتبة' : isFr ? 'Retour à la bibliothèque' : 'Back to Library'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#2E1E14] text-slate-200">
                    {termText(selectedBookForDetail.termLabel)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D98E4F] text-[#1A2332]">
                    {isAr ? 'كتاب رسمي معتمد' : isFr ? 'Manuel officiel' : 'Official Book'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="w-14 h-14 rounded-2xl bg-[#2E1E14] flex items-center justify-center shrink-0">
                  {renderSubjectIcon(selectedBookForDetail, 'text-[#D98E4F]')}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-white leading-snug">
                    <BookRef text={getBookTitle(selectedBookForDetail)} />
                  </h2>
                  <p className="text-xs font-semibold text-[#D98E4F] mt-0.5">
                    {getBookSubtitle(selectedBookForDetail)}
                  </p>
                </div>
              </div>
            </div>

            {/* Units Navigation for this book */}
            {activeSubjectUnits && (
              <div className="space-y-3">
                {activeSubjectUnits.map((u) => (
                  <div
                    key={u.unitNumber}
                    className="rounded-3xl bg-[#2E1E14] border border-white/10 shadow-sm overflow-hidden"
                  >
                    {/* Unit Title Header */}
                    <div className="p-3.5 bg-[#2E1E14] border-b border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-[#D98E4F] text-[#1A2332] font-extrabold text-xs flex items-center justify-center">
                          {u.unitNumber}
                        </span>
                        <h3 className="text-xs font-bold text-white">
                          {unitNameForLanguage(u as any, isAr ? 'ar' : isFr ? 'fr' : 'en')}
                        </h3>
                      </div>
                      <span className="text-xs text-slate-300 font-semibold">
                        {u.lessons.length} {isAr ? 'دروس' : isFr ? 'leçons' : 'lessons'}
                      </span>
                    </div>

                    {/* Lessons list inside unit */}
                    <div className="p-3 space-y-2.5">
                      {u.lessons.map((lesson) => {
                        const isExpanded = Boolean(expandedLessons[lesson.id]);

                        return (
                          <div
                            key={lesson.id}
                            className="rounded-2xl border border-white/10 bg-[#2E1E14] p-3 space-y-2.5"
                          >
                            {/* Lesson Head */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2E1E14] text-[#D98E4F]">
                                    {isAr ? `الدرس ${lesson.lessonNumber}` : isFr ? `Leçon ${lesson.lessonNumber}` : `Lesson ${lesson.lessonNumber}`}
                                  </span>
                                  {lesson.contentStatus === 'pending_materials' ? (
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2E1E14] text-amber-200">
                                      {isAr ? 'قيد رفع مواد الوزارة' : isFr ? 'Contenus à venir' : 'Materials Pending'}
                                    </span>
                                  ) : (
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                                      {isAr ? 'كامل التمارين والأهداف' : isFr ? 'Complet' : 'Complete'}
                                    </span>
                                  )}
                                </div>

                                {/* A lesson with a manifest opens its explanation straight from its
                                    title; the chevron beside it still opens the details. */}
                                {manifestPathFor(lesson.id) || planFor(lesson.id) ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNoorSceneLessonId(lesson.id);
                                      setActiveTab('home');
                                    }}
                                    className="block w-full text-start text-xs font-bold text-white pt-0.5 hover:underline cursor-pointer"
                                  >
                                    {titleForLanguage(lesson, isAr ? 'ar' : isFr ? 'fr' : 'en', lesson.subjectId === 'subj_english')}
                                  </button>
                                ) : (
                                  <h4 className="text-xs font-bold text-white pt-0.5">
                                    {titleForLanguage(lesson, isAr ? 'ar' : isFr ? 'fr' : 'en', lesson.subjectId === 'subj_english')}
                                  </h4>
                                )}
                                <p className="text-xs text-slate-300">
                                  <BookRef text={isAr ? lesson.sourceRef.bookAr : isFr ? bookLabelFr(lesson.sourceRef.bookEn) : lesson.sourceRef.bookEn} />
                                </p>
                              </div>

                              {/* Save/Like & Toggle */}
                              <div className="flex items-center gap-1">
                                <SaveLikeButton
                                  sourceId={lesson.id}
                                  type="lesson"
                                  title={isAr ? lesson.titleAr : lesson.titleEn}
                                  subject={isAr ? lesson.subjectNameAr : lesson.subjectNameEn}
                                  snippet={lesson.readingText?.slice(0, 100) || undefined}
                                />
                                <button
                                  type="button"
                                  onClick={() => toggleLesson(lesson.id)}
                                  className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>

                            {/* Expanded Lesson View */}
                            {isExpanded && (
                              <div className="pt-2.5 border-t border-white/10 space-y-3">
                                {/* Learning Objectives */}
                                {lesson.objectives && lesson.objectives.length > 0 && (
                                  <div className="p-2.5 rounded-xl bg-[#2E1E14] text-xs space-y-1">
                                    <span className="font-bold text-[#D98E4F] block text-xs">
                                      {isAr ? 'أهداف التعلم الوزارية:' : isFr ? 'Objectifs d’apprentissage :' : 'Learning Objectives:'}
                                    </span>
                                    <ul className="list-disc list-inside space-y-0.5 text-slate-300 text-xs">
                                      {lesson.objectives.map((obj, oIdx) => (
                                        <li key={oIdx}>{obj}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {/* Reading Text Preview */}
                                {lesson.readingText && (
                                  <div className="p-2.5 rounded-xl bg-[#2E1E14] border border-white/10 text-xs space-y-1">
                                    <span className="font-bold text-white block text-xs">
                                      {isAr ? 'نص الدرس من كتاب الوزارة:' : isFr ? 'Extrait du manuel :' : 'Textbook Passage:'}
                                    </span>
                                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                                      {lesson.readingText}
                                    </p>
                                  </div>
                                )}

                                {/* Supplementary Learning Resources */}
                                {lesson.supplementaryResources && lesson.supplementaryResources.length > 0 && (
                                  <div className="p-2.5 rounded-xl bg-[#2E1E14] border border-[#D98E4F]/30 space-y-1.5">
                                    <span className="text-xs font-bold text-[#D98E4F] flex items-center gap-1">
                                      <span>{isAr ? 'مصادر خارجية داعمة (تمارين وإثراء):' : isFr ? 'Ressources complémentaires :' : 'Supplementary Learning Resources:'}</span>
                                    </span>
                                    <div className="space-y-1">
                                      {lesson.supplementaryResources.map((supp) => (
                                        <div
                                          key={supp.id}
                                          className="flex items-center justify-between text-xs text-slate-200 bg-[#2E1E14] p-1.5 rounded-lg"
                                        >
                                          <div className="flex items-center gap-1.5">
                                            <Badge variant="demo">{supp.sourceType === 'al_adwaa' ? 'الأضواء' : 'سلاح التلميذ'}</Badge>
                                            <span className="font-semibold">{isAr ? supp.sourceNameAr : supp.sourceNameEn}</span>
                                          </div>
                                          {supp.page && <span className="text-slate-300">صـ {supp.page}</span>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Interactive Modalities for this Lesson */}
                                <div className="grid grid-cols-3 gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (manifestPathFor(lesson.id) || planFor(lesson.id) || findCatalogLesson(lesson.id, isAr ? 'ar' : 'fr')) {
                                        setNoorSceneLessonId(lesson.id);
                                        setActiveTab('home');
                                        return;
                                      }
                                      setSelectedCurriculumLessonId(lesson.id);
                                      setCompanionContext({
                                        source: 'lesson',
                                        lessonId: lesson.id,
                                        topic: titleForLanguage(lesson, isAr ? 'ar' : isFr ? 'fr' : 'en', lesson.subjectId === 'subj_english'),
                                      });
                                      setActiveTab('companion');
                                    }}
                                    className="p-2 rounded-xl bg-[#D98E4F] hover:opacity-95 text-[#1A2332] font-bold text-xs shadow-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <span>{isAr ? 'اشرحي لي يا نور' : isFr ? 'Avec Noor' : 'With Noor'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleLaunchPracticeQuiz(lesson)}
                                    className="p-2 rounded-xl bg-[#2E1E14] hover:bg-[#3A2718] text-white font-bold text-xs border border-white/10 flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <span>{isAr ? 'تدريبات' : isFr ? 'Exercices' : 'Practice'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleLaunchHomework(lesson)}
                                    className="p-2 rounded-xl bg-[#2E1E14] hover:bg-[#2E1E14] text-slate-200 font-bold text-xs border border-white/10 flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <span>{isAr ? 'الواجب' : isFr ? 'Devoir' : 'Homework'}</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. EXTRA SECTION BELOW THE GRID: Units & Lessons Explorer (Restyled Dark, All Features Preserved) */}
        {!selectedBookForDetail && !(activeFilter === 'favorites' && filteredOfficialLessons.length === 0) && (
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={() => setShowUnitsExplorer((prev) => !prev)}
              className="w-full py-3 px-4 rounded-2xl bg-[#2E1E14] hover:bg-[#2E1E14] border border-white/10 text-slate-200 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#D98E4F]" aria-hidden="true" />
                <span>
                  {isAr
                    ? `فهرس الوحدات والدروس (${filteredOfficialLessons.length})`
                    : isFr
                      ? `Index des unités et leçons (${filteredOfficialLessons.length})`
                      : `Units & Lessons Index (${filteredOfficialLessons.length})`}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${showUnitsExplorer || Boolean(searchQuery.trim()) ? 'rotate-180' : ''}`}
              />
            </button>

            {(showUnitsExplorer || Boolean(searchQuery.trim())) && (
              <div className="space-y-3">
                {/* Subject Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedSubjectId('all')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      selectedSubjectId === 'all'
                        ? 'bg-[#D98E4F] text-[#1A2332] shadow-xs'
                        : 'bg-[#2E1E14] text-slate-300 hover:bg-[#2E1E14]'
                    }`}
                  >
                    {isAr
                      ? `جميع المواد (${officialLessons.length})`
                      : isFr
                        ? `Toutes les matières (${officialLessons.length})`
                        : `All Subjects (${officialLessons.length})`}
                  </button>

                  {officialSubjectsSummary.map((s) => {
                    const isSelected = selectedSubjectId === s.subjectId;
                    return (
                      <button
                        key={s.subjectId}
                        type="button"
                        onClick={() => setSelectedSubjectId(s.subjectId)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[#D98E4F] text-[#1A2332] shadow-xs'
                            : 'bg-[#2E1E14] text-slate-300 hover:bg-[#2E1E14]'
                        }`}
                      >
                        <span>
                          {isAr
                            ? s.badgeAr
                            : isFr
                              ? officialLessons.find((l) => l.subjectId === s.subjectId)?.subjectNameFr || s.badgeEn
                              : s.badgeEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Lessons List */}
                <div className="space-y-2.5">
                  {filteredOfficialLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="p-3.5 rounded-2xl bg-[#2E1E14] border border-white/10 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2E1E14] text-[#D98E4F]">
                              {isAr ? lesson.subjectNameAr : isFr ? lesson.subjectNameFr || lesson.subjectNameEn : lesson.subjectNameEn}
                            </span>
                            <span className="text-xs text-slate-300">
                              {isAr ? `الوحدة ${lesson.unitNumber}` : isFr ? `Unité ${lesson.unitNumber}` : `Unit ${lesson.unitNumber}`}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-white pt-0.5">
                            {titleForLanguage(lesson, isAr ? 'ar' : isFr ? 'fr' : 'en', lesson.subjectId === 'subj_english')}
                          </h4>
                          <p className="text-xs text-slate-300">
                            <BookRef text={isAr ? lesson.sourceRef.bookAr : isFr ? bookLabelFr(lesson.sourceRef.bookEn) : lesson.sourceRef.bookEn} />
                          </p>
                        </div>

                        <SaveLikeButton
                          sourceId={lesson.id}
                          type="lesson"
                          title={isAr ? lesson.titleAr : lesson.titleEn}
                          subject={isAr ? lesson.subjectNameAr : lesson.subjectNameEn}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setActiveStudyLesson(lesson)}
                          className="text-xs font-bold text-slate-200 hover:text-white hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isAr ? 'عرض تفاصيل الدرس' : isFr ? 'Voir la leçon' : 'View Lesson'}</span>
                          <span>{isAr ? '←' : '→'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (manifestPathFor(lesson.id) || planFor(lesson.id) || findCatalogLesson(lesson.id, isAr ? 'ar' : 'fr')) {
                              setNoorSceneLessonId(lesson.id);
                              setActiveTab('home');
                              return;
                            }
                            setActiveTeachingLessonId(lesson.id);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#D98E4F] text-[#1A2332] text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <GraduationCap className="inline w-4 h-4" />
                          <span>{isAr ? 'اشرحي يا مادموزيل نور' : isFr ? 'Apprendre avec Noor' : 'Teach with Noor'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Modal Runners */}
      {activeTeachingLessonId && (
        <TeachingSessionModal
          lessonId={activeTeachingLessonId}
          onClose={() => setActiveTeachingLessonId(null)}
        />
      )}

      {activeStudyLesson && (
        <LessonStudyModal
          lesson={activeStudyLesson}
          onClose={() => setActiveStudyLesson(null)}
        />
      )}

      {activePracticeMission && (
        activePracticeMission.type === 'homework' ? (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl h-[88vh] overflow-hidden">
              <HomeworkRunner
                mission={activePracticeMission}
                onComplete={() => setActivePracticeMission(null)}
                onSkip={() => setActivePracticeMission(null)}
                onClose={() => setActivePracticeMission(null)}
              />
            </div>
          </div>
        ) : (
          /* Full-bleed quiz: QuizRunner is min-h-[100dvh], so it needs a
             scrolling full-screen host. An 88vh overflow-hidden frame cut off
             options C/D under the bottom bar on phones. Same pattern as
             MissionRunnerModal. */
          <div className="fixed inset-0 z-50 overflow-y-auto bg-[#221610]">
            <QuizRunner
              mission={activePracticeMission}
              onComplete={() => setActivePracticeMission(null)}
              onSkip={() => setActivePracticeMission(null)}
              onExplainDifferently={() => {
                setActivePracticeMission(null);
                if (activePracticeMission.lessonId) setActiveTeachingLessonId(activePracticeMission.lessonId);
              }}
            />
          </div>
        )
      )}
    </div>
  );
};
