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
import { MANIFEST_LESSONS } from './manifestIndex';

export interface LessonPlanRef {
  /** plan.json path, relative to the site root. Omitted when the lesson ships as a video. */
  planPath?: string;
  /** Prefix joined with each beat's audio file name. Omit when the plan has no narration. */
  audioBase?: string;
  /**
   * A rendered mp4 of the whole lesson, played full screen instead of the live renderer. The demo
   * plays this: a file cannot drop frames, drift from its narration or start late.
   */
  videoPath?: string;
  /**
   * A lesson drawn as a crayon page instead of a file: the empty plate, the finished page, and the
   * stroke list that reveals the page's own pixels through an SVG mask on the narration's clock.
   * Takes precedence over videoPath when all three are present.
   */
  platePath?: string;
  pagePath?: string;
  strokesPath?: string;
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
    // The page the app draws itself: the plate, the finished page and the stroke list, on the
    // narration's own clock. There is no video path for this lesson any more, and no mp4 in the
    // repo, so nothing can play a file for it.
    platePath: '/lessons/water-cycle/page/wc_page_plate.webp',
    pagePath: '/lessons/water-cycle/page/wc_page.webp',
    strokesPath: '/lessons/water-cycle/page/wc_strokes.json',
    evidence: 'U9 L3 · plan end card «إلى أين يذهب الماء؟ · دورة الماء» matches the lesson title',
  },

  // Sciences en français 5e, Unité 1 Leçon 1: «العظام والعضلات في حركة الذراع» — the sheet the
  // pipeline traced at 720x1080. There is no narration for this lesson yet, so the sheet carries
  // the lesson's total duration and no audio file, and the player draws it on wall time.
  off_scifr_2026_u1_l1: {
    platePath: '/lessons/1-1/page/plate.webp',
    pagePath: '/lessons/1-1/page/page.webp',
    strokesPath: '/lessons/1-1/page/strokes.json',
    evidence: 'U1 L1 · p. 6-7 · «العظام والعضلات في حركة الذراع», the sheet in public/lessons/1-1',
  },

  // اللغة العربية, الوحدة الأولى, الدرس الأول: «سر الحياة» — manifest folder ar-g5-u1-01.
  // Its explanation is a rendered video, so the render agent only has to drop the file at this
  // path: the app plays whatever sits there.
  off_ar_2026_u1_l1: {
    videoPath: '/lessons/ar-g5-u1-01/lesson.mp4',
    evidence: 'U1 L1 · p. 7-8 · same title (manifest ar-g5-u1-01)',
  },
};

/**
 * Resolve the lesson id a link names to the id this map is keyed by. Both spaces are accepted,
 * because a link may carry the curriculum id or the manifest slug the folder is named after.
 */
export const resolvePlanLessonId = (raw: string): string => {
  const id = raw.trim();
  if (PLAN_LESSONS[id]) return id;
  const byManifest = Object.entries(MANIFEST_LESSONS).find(([, m]) => m.manifestId === id);
  return byManifest ? byManifest[0] : id;
};

/** Plan for an official lesson id, or null when that lesson has none yet. */
export const planFor = (lessonId: string | null | undefined): LessonPlanRef | null => {
  if (!lessonId) return null;
  return PLAN_LESSONS[lessonId] ?? null;
};
