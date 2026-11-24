/**
 * Display titles for a French child. Several curriculum builders copy the
 * English string into the French field, so `titleFr || titleEn` shows English
 * on a "French" screen. When the French field is missing or identical to the
 * English one on a non-English lesson, show the Arabic source title (the
 * textbook's own language) instead of English.
 */
type Titled = { titleAr: string; titleEn: string; titleFr?: string };

export function titleForLanguage(item: Titled, lang: 'ar' | 'fr' | 'en', keepEnglish = false): string {
  if (lang === 'ar') return item.titleAr;
  if (lang === 'en') return item.titleEn;
  if (keepEnglish) return item.titleEn;
  if (item.titleFr && item.titleFr !== item.titleEn) return item.titleFr;
  return item.titleAr || item.titleEn;
}
