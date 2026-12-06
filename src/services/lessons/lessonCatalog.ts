/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Official-book lesson catalogue for the passage lesson. Every lesson whose real source
 * text can be turned into an answerable board by the deterministic splitter is listed;
 * the rest are NOT listed (never an arbitrary sentence). No model, no network.
 */
import { curriculumService } from '../curriculum/curriculumService';
import { buildPassageSpec, PassageSpec } from './passageSpec';
import { buildMultiplesSpec, MultiplesSpec } from './multiplesSpec';
import { buildPpcmSpec, PpcmSpec } from './ppcmSpec';

export interface CatalogLesson {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  spec: PassageSpec;
  /** Script of the board text (the book's own language), independent of the UI language. */
  rtl: boolean;
  /** The language the sheet itself is written in: an Arabic sheet, a French sheet or an English one. */
  lang: LessonLang;
  /** Set only when the book text parses into the one supported explained lesson type. */
  multiples?: MultiplesSpec;
  ppcm?: PpcmSpec;
}

export type LessonLang = 'ar' | 'fr' | 'en';

/** The language the sheet is written in, from the sheet's own words. French markers are letters and
 *  words that English does not use, so an English sheet never reads as French. */
export function lessonLangOf(text: string): LessonLang {
  if (isRtlText(text)) return 'ar';
  if (/[\u00e0\u00e2\u00e7\u00e9\u00e8\u00ea\u00eb\u00ee\u00ef\u00f4\u00fb\u00f9\u00fc\u00ff\u0153\u00e6]/i.test(text)) return 'fr';
  if (/\b(le|la|les|des|du|une|dans|avec|pour|est|et|sur)\b/i.test(text)) return 'fr';
  return 'en';
}

export const isRtlText = (s: string) => (s.match(/[\u0600-\u06FF]/g) || []).length > (s.match(/[A-Za-z\u00C0-\u00FF]/g) || []).length;

export function buildCatalog(lang: 'ar' | 'fr' | 'en'): CatalogLesson[] {
  const out: CatalogLesson[] = [];
  for (const l of curriculumService.getAllLessons() as any[]) {
    const c = l.concepts?.[0];
    if (!c) continue;
    const frText: string = c.sourceTextFr || '';
    const baseText: string = c.sourceText || '';
    // Prefer the text in the UI language when the book has it; otherwise the other one.
    const texts = lang === 'ar' ? [baseText, frText] : [frText, baseText];
    for (const t of texts) {
      if (!t) continue;
      const rtl = isRtlText(t);
      const title = rtl ? (c.titleAr || l.titleAr || '') : (c.titleFr || c.titleEn || l.titleEn || '');
      const kp: string[] = (rtl ? c.keyPoints : c.keyPointsFr || c.keyPoints) || [];
      let spec = buildPassageSpec(l.id, title || l.titleAr || l.titleEn, t, kp);
      if (!spec) {
        // Fallback for lessons whose book text alone cannot form a board (ICT and
        // similar): retry with the source text plus the lesson's own key points.
        // Still nothing authored — every sentence is the book's text or a key point
        // that already exists in the curriculum data.
        const allKp: string[] = [...(c.keyPoints || []), ...(c.keyPointsFr || [])].filter(Boolean);
        const fallbackText = [t, ...allKp]
          .map((x) => String(x).trim().replace(/[.\s]+$/, ''))
          .filter(Boolean)
          .join('. ');
        spec = buildPassageSpec(l.id, title || l.titleAr || l.titleEn, fallbackText, allKp.length ? allKp : kp, 8);
      }
      if (spec) {
        const subjectName = lang === 'ar' ? l.subjectNameAr : (l.subjectNameFr || l.subjectNameEn || l.subjectNameAr);
        out.push({ id: l.id, subjectId: l.subjectId, subjectName, title: spec.title, spec, rtl, lang: lessonLangOf(t), multiples: buildMultiplesSpec(l.id, spec.title, t) || undefined, ppcm: buildPpcmSpec(l.id, spec.title, t) || undefined });
        break;
      }
    }
  }
  return out;
}

const _cache: Partial<Record<'ar' | 'fr' | 'en', CatalogLesson[]>> = {};
/** Catalogue entry for one official lesson id, or undefined when no board can be built from its text. */
export function findCatalogLesson(lessonId: string, lang: 'ar' | 'fr' | 'en'): CatalogLesson | undefined {
  const key = lang === 'ar' ? 'ar' : 'fr';
  return (_cache[key] ||= buildCatalog(key)).find((l) => l.id === lessonId);
}
