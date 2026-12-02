export type WarnLang = 'fr' | 'ar' | 'en';

export const DESIGN_REVIEW_WARNING: Record<WarnLang, string> = {
  fr: "Maquette de design. Contenu de cours et manuels non vérifiés ; aucun enseignant IA en direct n'est revendiqué.",
  ar: 'نموذج تصميم أولي. محتوى الدرس ومصادر الكتب المدرسية غير مُتحقق منها؛ ولا يُدّعى وجود معلم ذكاء اصطناعي مباشر.',
  en: 'Design prototype. Lesson content and textbook sources are NOT verified; no live AI teacher is claimed.',
};

export function isDesignReviewBuild(value: unknown): boolean {
  return value === '1';
}

export function warningFor(lang: string): string {
  if (lang === 'fr' || lang === 'ar' || lang === 'en') {
    return DESIGN_REVIEW_WARNING[lang];
  }
  return DESIGN_REVIEW_WARNING.fr;
}
