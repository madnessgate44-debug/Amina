/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  OfficialCurriculumLesson,
  CurriculumLessonConcept,
  SourceRef,
} from '../../types/teachingSession';
import { FlatCurriculumConcept } from '../../types/curriculum';
import { OFFICIAL_CURRICULUM_LESSONS } from '../../data/officialCurriculum';
import { NOOR_CURRICULUM_CONTEXT } from '../../data/noorCurriculumConfig';
import { FRENCH_TRACK_CONTENT } from '../../data/curriculum/frenchTrackContent';

export interface SubjectCurriculumSummary {
  subjectId: string;
  subjectNameAr: string;
  subjectNameEn: string;
  subjectNameFr?: string;
  totalLessons: number;
  availableLessons: number;
  bookTitleAr: string;
  bookTitleEn: string;
  bookTitleFr?: string;
  icon: string;
  color: string;
  bgGradient: string;
  termLabel: string;
  badgeAr: string;
  badgeEn: string;
}

/**
 * French display names for subjects. Lessons that ship an explicit
 * `subjectNameFr` keep it; these fill the gaps so French mode never falls
 * back to an English subject label (ADF-008: search and labels must agree).
 */
export const FRENCH_SUBJECT_NAMES: Record<string, string> = {
  subj_arabic: 'Arabe',
  subj_french: 'Français',
  subj_math: 'Mathématiques',
  subj_math_fr: 'Mathématiques',
  subj_science: 'Sciences',
  subj_science_fr: 'Sciences',
  subj_social: 'Études sociales',
  subj_social_studies: 'Études sociales',
  subj_english: 'Anglais',
  subj_ict: 'Informatique',
  subj_islamic: 'Éducation islamique',
  subj_calligraphy: 'Calligraphie arabe',
  subj_libraries: 'Bibliothèque',
  subj_farming: 'Compétences agricoles',
  subj_family_management: 'Gestion familiale',
};

const FRENCH_BOOK_LABELS: Record<string, string> = {
  subj_arabic: 'Manuel d’arabe',
  subj_french: 'Manuel de français',
  subj_math: 'Manuel de mathématiques',
  subj_math_fr: 'Manuel de mathématiques',
  subj_science: 'Manuel de sciences',
  subj_science_fr: 'Manuel de sciences',
  subj_social: 'Manuel d’études sociales',
  subj_social_studies: 'Manuel d’études sociales',
  subj_english: 'Manuel d’anglais',
  subj_ict: 'Manuel d’informatique',
  subj_islamic: 'Manuel d’éducation islamique',
  subj_calligraphy: 'Manuel de calligraphie arabe',
  subj_libraries: 'Manuel de bibliothèque',
  subj_farming: 'Manuel de compétences agricoles',
  subj_family_management: 'Manuel de gestion familiale',
};

export interface UnitCurriculumSummary {
  unitNumber: number;
  unitNameAr: string;
  unitNameEn: string;
  unitNameFr?: string;
  lessons: OfficialCurriculumLesson[];
}

export const SUBJECT_METADATA_MAP: Record<string, {
  icon: string;
  color: string;
  bgGradient: string;
  termLabel: string;
  badgeAr: string;
  badgeEn: string;
}> = {
  subj_arabic: {
    icon: '📖',
    color: 'sky',
    bgGradient: 'from-sky-600 to-indigo-800',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'لغة عربية',
    badgeEn: 'Arabic',
  },
  subj_french: {
    icon: '🥐',
    color: 'blue',
    bgGradient: 'from-blue-600 via-indigo-700 to-rose-700',
    termLabel: '1er semestre',
    badgeAr: 'لغة فرنسية',
    badgeEn: 'Français',
  },
  subj_math: {
    icon: '📐',
    color: 'emerald',
    bgGradient: 'from-emerald-600 to-teal-800',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'رياضيات',
    badgeEn: 'Mathematics',
  },
  subj_math_fr: {
    icon: '🔢',
    color: 'teal',
    bgGradient: 'from-teal-600 via-cyan-700 to-blue-800',
    termLabel: '1er semestre — Bilingue',
    badgeAr: 'ماث بالفرنسية',
    badgeEn: 'Maths Français',
  },
  subj_science: {
    icon: '🔬',
    color: 'purple',
    bgGradient: 'from-purple-600 to-indigo-900',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'علوم',
    badgeEn: 'Science',
  },
  subj_science_fr: {
    icon: '🧪',
    color: 'violet',
    bgGradient: 'from-violet-600 via-purple-700 to-pink-800',
    termLabel: '1er semestre — Bilingue',
    badgeAr: 'ساينس بالفرنسية',
    badgeEn: 'Sciences Français',
  },
  subj_social: {
    icon: '🌍',
    color: 'amber',
    bgGradient: 'from-amber-600 to-orange-800',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'دراسات',
    badgeEn: 'Social Studies',
  },
  subj_english: {
    icon: '🇬🇧',
    color: 'blue',
    bgGradient: 'from-blue-600 to-indigo-800',
    termLabel: 'Term 1',
    badgeAr: 'إنجليزي',
    badgeEn: 'English',
  },
  subj_ict: {
    icon: '💻',
    color: 'cyan',
    bgGradient: 'from-cyan-600 to-blue-800',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'تكنولوجيا',
    badgeEn: 'ICT',
  },
  subj_islamic: {
    icon: '🕌',
    color: 'emerald',
    bgGradient: 'from-emerald-700 to-green-900',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'تربية إسلامية',
    badgeEn: 'Islamic Education',
  },
  subj_calligraphy: {
    icon: '✒️',
    color: 'amber',
    bgGradient: 'from-amber-700 to-stone-900',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'خط عربي',
    badgeEn: 'Calligraphy',
  },
  subj_libraries: {
    icon: '📚',
    color: 'rose',
    bgGradient: 'from-rose-600 to-pink-900',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'مكتبات',
    badgeEn: 'Libraries',
  },
  subj_farming: {
    icon: '🌱',
    color: 'lime',
    bgGradient: 'from-lime-600 to-green-900',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'مهارات الزراعة',
    badgeEn: 'Farming Skills',
  },
  subj_family_management: {
    icon: '🏠',
    color: 'orange',
    bgGradient: 'from-orange-500 to-amber-800',
    termLabel: 'الفصل الدراسي الأول',
    badgeAr: 'إدارة الأسرة',
    badgeEn: 'Family Management',
  },
};

export class CurriculumService {
  private lessons: OfficialCurriculumLesson[] = [];

  constructor() {
    this.lessons = OFFICIAL_CURRICULUM_LESSONS.map((lesson) => {
      const config = NOOR_CURRICULUM_CONTEXT.subjectConfigs[lesson.subjectId];
      // The French subject name is filled unconditionally so French mode never
      // falls back to an English label; the rest depends on a subject config.
      const withFrenchName: OfficialCurriculumLesson = {
        ...lesson,
        subjectNameFr: lesson.subjectNameFr || FRENCH_SUBJECT_NAMES[lesson.subjectId],
        concepts: lesson.concepts.map((concept) => {
          const fr = FRENCH_TRACK_CONTENT[concept.id];
          if (!fr) return concept;
          return {
            ...concept,
            titleFr: concept.titleFr || fr.titleFr,
            sourceTextFr: concept.sourceTextFr || fr.sourceTextFr,
            keyPointsFr: concept.keyPointsFr || fr.keyPointsFr,
            dailyLifeExampleFr: concept.dailyLifeExampleFr || fr.dailyLifeExampleFr,
            storyAnalogyFr: concept.storyAnalogyFr || fr.storyAnalogyFr,
          };
        }),
      };
      if (!config) return withFrenchName;
      return {
        ...withFrenchName,
        curriculumSource: config.curriculumSource,
        instructionLanguage: config.instructionLanguage,
        contentLanguage: config.contentLanguage,
        assessmentLanguage: config.assessmentLanguage,
        track: config.track,
      };
    });
  }

  /**
   * Ingest a new official curriculum lesson
   */
  public ingest(lesson: OfficialCurriculumLesson): void {
    const existingIndex = this.lessons.findIndex((l) => l.id === lesson.id);
    if (existingIndex >= 0) {
      this.lessons[existingIndex] = lesson;
    } else {
      this.lessons.push(lesson);
    }
  }

  /**
   * Return all ingested official lessons
   */
  public getAllLessons(): OfficialCurriculumLesson[] {
    return [...this.lessons];
  }

  /**
   * Return only available lessons (excluding unreadable / unavailable ones)
   */
  public getAvailableLessons(): OfficialCurriculumLesson[] {
    return this.lessons.filter((l) => l.isAvailable);
  }

  /**
   * Return primary proving lessons (one per main discipline)
   */
  public getProvingLessons(): OfficialCurriculumLesson[] {
    const provingIds = [
      'off_ar_u1_l2',
      'off_fr_u1_l1_salutations',
      'off_math_u1_l1',
      'off_mathfr_u1_l1_decimaux',
      'off_sci_u1_l1_plant_needs',
      'off_scifr_u1_l1_plantes',
      'off_en_u1_apple_tree',
      'off_soc_u1_l2_surface',
      'off_rel_abdurrahman_eid_nasr',
      'off_callig_alif_naskh_ruqaa',
    ];
    return this.lessons.filter((l) => provingIds.includes(l.id));
  }

  /**
   * Find a lesson by ID
   */
  public getLessonById(lessonId: string): OfficialCurriculumLesson | undefined {
    return this.lessons.find((l) => l.id === lessonId);
  }

  /**
   * Find all lessons for a specific subject
   */
  public getLessonsBySubject(subjectId: string): OfficialCurriculumLesson[] {
    return this.lessons.filter((l) => l.subjectId === subjectId);
  }

  /**
   * Find a specific concept by conceptId across all lessons
   */
  public getConceptById(conceptId: string): {
    concept: CurriculumLessonConcept;
    lesson: OfficialCurriculumLesson;
  } | null {
    for (const lesson of this.lessons) {
      const concept = lesson.concepts.find((c) => c.id === conceptId);
      if (concept) {
        return { concept, lesson };
      }
    }
    return null;
  }

  /**
   * Get all official subjects with lesson counts, virtual book metadata and badges
   */
  public getSubjectsSummary(): SubjectCurriculumSummary[] {
    const map = new Map<string, SubjectCurriculumSummary>();

    for (const l of this.lessons) {
      if (!map.has(l.subjectId)) {
        const meta = SUBJECT_METADATA_MAP[l.subjectId] || {
          icon: '📚',
          color: 'indigo',
          bgGradient: 'from-indigo-600 to-indigo-800',
          termLabel: 'الفصل الدراسي الأول',
          badgeAr: l.subjectNameAr,
          badgeEn: l.subjectNameEn,
        };

        map.set(l.subjectId, {
          subjectId: l.subjectId,
          subjectNameAr: l.subjectNameAr,
          subjectNameEn: l.subjectNameEn,
          subjectNameFr: l.subjectNameFr || FRENCH_SUBJECT_NAMES[l.subjectId],
          totalLessons: 0,
          availableLessons: 0,
          bookTitleAr: l.sourceRef.bookAr,
          bookTitleEn: l.sourceRef.bookEn,
          bookTitleFr: FRENCH_BOOK_LABELS[l.subjectId],
          icon: meta.icon,
          color: meta.color,
          bgGradient: meta.bgGradient,
          termLabel: meta.termLabel,
          badgeAr: meta.badgeAr,
          badgeEn: meta.badgeEn,
        });
      }
      const entry = map.get(l.subjectId)!;
      entry.totalLessons += 1;
      if (l.isAvailable) {
        entry.availableLessons += 1;
      }
    }

    return Array.from(map.values());
  }

  /**
   * Group lessons of a subject by unit
   */
  public getUnitsForSubject(subjectId: string): UnitCurriculumSummary[] {
    const subjectLessons = this.getLessonsBySubject(subjectId);
    const unitMap = new Map<number, UnitCurriculumSummary>();

    for (const lesson of subjectLessons) {
      if (!unitMap.has(lesson.unitNumber)) {
        unitMap.set(lesson.unitNumber, {
          unitNumber: lesson.unitNumber,
          unitNameAr: lesson.unitNameAr,
          unitNameEn: lesson.unitNameEn,
          unitNameFr: lesson.unitNameFr,
          lessons: [],
        });
      }
      const unit = unitMap.get(lesson.unitNumber)!;
      // Several book lessons exist twice: a legacy extract and the record built
      // from the inspected book TOC. Both stay registered so old lesson ids still
      // resolve, but a unit list must show the position once, and must show the
      // usable record: a legacy extract that is unavailable, or that lacks the
      // title in the lesson's own language, is a dead end or a language leak.
      const index = unit.lessons.findIndex((existing) => existing.lessonNumber === lesson.lessonNumber);
      if (index < 0) {
        unit.lessons.push(lesson);
      } else if (lessonCompleteness(lesson) > lessonCompleteness(unit.lessons[index])) {
        unit.lessons[index] = lesson;
      }
    }

    return Array.from(unitMap.values()).sort((a, b) => a.unitNumber - b.unitNumber);
  }

  /**
   * Return all curriculum concepts in flat format for planning, mastery, and review
   * Derived 100% from Noor's authoritative official curriculum.
   */
  /** French title for a concept id when the book provides one; otherwise the fallback. */
  public getConceptNameFr(conceptId: string, fallback: string): string {
    for (const l of this.lessons) for (const c of l.concepts) if (c.id === conceptId && c.titleFr) return c.titleFr;
    return fallback;
  }

  public getFlatConcepts(): FlatCurriculumConcept[] {
    const flat: FlatCurriculumConcept[] = [];
    for (const l of this.lessons) {
      for (const c of l.concepts) {
        flat.push({
          id: c.id,
          parentId: l.id,
          subjectId: l.subjectId,
          subjectNameAr: l.subjectNameAr,
          subjectNameEn: l.subjectNameEn,
          unitId: `unit_${l.subjectId}_${l.unitNumber}`,
          unitNameAr: l.unitNameAr,
          unitNameEn: l.unitNameEn,
          lessonId: l.id,
          lessonNameAr: l.titleAr,
          lessonNameEn: l.titleEn,
          lessonNameFr: l.titleFr,
          nameAr: c.titleAr,
          nameEn: c.titleEn,
          nameFr: c.titleFr,
          descriptionAr: c.sourceText,
          descriptionEn: c.sourceText,
          descriptionFr: c.sourceTextFr,
          origin: 'official',
        });
      }
    }
    return flat;
  }

  /**
   * Authoritative Noor Curriculum API methods
   */
  public getNoorCurriculum(): OfficialCurriculumLesson[] {
    return this.getAllLessons().filter((lesson) => Boolean(NOOR_CURRICULUM_CONTEXT.subjectConfigs[lesson.subjectId]));
  }

  public getNoorCurriculumContext() {
    return NOOR_CURRICULUM_CONTEXT;
  }

  public getNoorSubjectConfig(id: string) {
    return NOOR_CURRICULUM_CONTEXT.subjectConfigs[id];
  }

  public getNoorSubjects(): SubjectCurriculumSummary[] {
    return this.getSubjectsSummary();
  }

  public getNoorSubject(id: string): SubjectCurriculumSummary | undefined {
    return this.getSubjectsSummary().find((s) => s.subjectId === id);
  }

  public getNoorLesson(id: string): OfficialCurriculumLesson | undefined {
    return this.getLessonById(id);
  }

  public getNoorConcept(id: string) {
    return this.getConceptById(id);
  }
}

export const curriculumService = new CurriculumService();
export const getNoorFlatConcepts = () => curriculumService.getFlatConcepts();


/**
 * Rank duplicate records of the same book lesson. An openable lesson always
 * beats an unavailable one, and a lesson titled in its own teaching language
 * beats one that would fall back to another language in the UI.
 */
const lessonCompleteness = (lesson: OfficialCurriculumLesson): number => {
  const nativeTitle =
    lesson.contentLanguage === 'fr'
      ? lesson.titleFr
      : lesson.contentLanguage === 'en'
        ? lesson.titleEn
        : lesson.titleAr;
  return (lesson.isAvailable ? 2 : 0) + ((nativeTitle ?? '').trim() ? 1 : 0);
};
