/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Which official lesson has a scene manifest behind it.
 *
 * The two sides use different ids: the curriculum lists `off_*` lesson ids, and a
 * manifest is a slug folder under public/lessons. Nothing derives one from the
 * other, so this map is the only join, and it is written by hand.
 *
 * A pairing goes in only when both sides name the same thing in their own data:
 * the same lesson title, the same unit and lesson number, and the same page range
 * in the same book. Anything weaker is left out on purpose. A lesson that is not
 * here keeps the old path; a guessed entry would play the wrong lesson, which is
 * worse than a tile that does nothing new.
 *
 * Two of these ids are not the record the library shows today: for a unit position
 * that holds both a legacy extract and the 2026 book record, getUnitsForSubject
 * keeps only the more complete one. arabic u1 l1 shows the legacy listening lesson
 * «أنا أستطيع» and social studies u1 l1-l2 show «موقع بلدي مصر الجغرافي والفلكي» and
 * «مظاهر سطح بلدي ووحداته التضاريسية», so those three pairings stay dormant until the
 * library shows the 2026 record. They are still the right pairings, so they stay
 * written down rather than being rediscovered later.
 */
export interface ManifestLesson {
  /** Folder under public/lessons/ that holds the manifest and its audio. */
  manifestId: string;
  /** What was compared on both sides, kept so the pairing can be re-checked. */
  evidence: string;
}

export const MANIFEST_LESSONS: Record<string, ManifestLesson> = {
  // Sciences en français 5e, Unité 1 Leçon 1, p. 6-7.
  // App: «العظام والعضلات». Manifest: «العظام والعضلات في حركة الذراع».
  off_scifr_2026_u1_l1: { manifestId: 'sci-g5-u1-01', evidence: 'U1 L1 · p. 6-7 · same book' },

  // اللغة العربية, الوحدة الأولى, ص. 7-8. Same title on both sides: «سر الحياة».
  off_ar_2026_u1_l1: { manifestId: 'ar-g5-u1-01', evidence: 'U1 L1 · p. 7-8 · same title' },

  // English Student Book Primary 5, Unit 1, pp. 8-10. Same title: Life Along The Nile.
  off_en_2026_u1_l1: { manifestId: 'en-g5-u1-01', evidence: 'U1 L1 · p. 8-10 · same title' },

  // Mathématiques en français 5e, Unité 1 Leçon 6, p. 20-21. Same title: تقدير مجموع الأعداد العشرية.
  off_mathfr_2026_u1_l6: { manifestId: 'mathfr-g5-u1-01', evidence: 'U1 L6 · p. 20-21 · same title' },

  // دراسات اجتماعية, الوحدة الأولى, ص. 9-14. Same title: «موقع مصر الفلكي».
  off_soc_2026_u1_l1: { manifestId: 'soc-g5-u1-01', evidence: 'U1 L1 · p. 9-14 · same title' },

  // دراسات اجتماعية, الوحدة الأولى, ص. 15-22. Same title: «مظاهر سطح مصر».
  off_soc_2026_u1_l2: { manifestId: 'soc-g5-u1-02', evidence: 'U1 L2 · p. 15-22 · same title' },
};

/**
 * Left out on purpose: ar-g4-rounding-01. Its own kb_ref names off_math_u1_l5 and
 * its pages (17-19) match that lesson, but the manifest teaches rounding to the
 * nearest ten (68 -> 70) while that lesson teaches rounding decimals to the unit,
 * tenth and hundredth. Someone has to decide which side is wrong before it is wired.
 */

/** Manifest path for an official lesson id, or null when that lesson has none. */
export const manifestPathFor = (lessonId: string | null | undefined): string | null => {
  if (!lessonId) return null;
  const entry = MANIFEST_LESSONS[lessonId];
  return entry ? `/lessons/${entry.manifestId}/manifest.json` : null;
};
