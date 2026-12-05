/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Which official lesson has a plan (the night renderer's beats + pages) behind it.
 *
 * A plan is served from public/lessons/<folder>/plan.json, beside its audio when the lesson
 * has narration. The curriculum lesson id and the folder are two different id spaces, so the
 * join is written by hand and only where the pairing is proved (same title, same unit, same
 * subject). A lesson that is not here falls back to its manifest, and then to the old lesson
 * path, so adding an entry is always additive.
 */
export interface LessonPlanRef {
  /** plan.json path, relative to the site root. */
  planPath: string;
  /** Prefix joined with each beat's audio file name. Omit when the plan has no narration. */
  audioBase?: string;
  /** What was compared on both sides, kept so the pairing can be re-checked. */
  evidence: string;
}

export const PLAN_LESSONS: Record<string, LessonPlanRef> = {
  // Sciences 5e, Unité 9 Leçon 3: «إلى أين يذهب الماء؟ دورة الماء» — the water-cycle lesson.
  // The plan is the renderer's own water-cycle plan: its end card reads
  // «إلى أين يذهب الماء؟ · دورة الماء», the same lesson, so the join is on the lesson itself.
  // Its beats carry audio/beats/nNN.wav and the narration sits under public/lessons/water-cycle/audio/beats/.
  off_scifr_2026_u9_l3: {
    planPath: '/lessons/water-cycle/plan.json',
    audioBase: '/lessons/water-cycle/',
    evidence: 'U9 L3 · plan end card «إلى أين يذهب الماء؟ · دورة الماء» matches the lesson title',
  },
};

/** Plan for an official lesson id, or null when that lesson has none yet. */
export const planFor = (lessonId: string | null | undefined): LessonPlanRef | null => {
  if (!lessonId) return null;
  return PLAN_LESSONS[lessonId] ?? null;
};
