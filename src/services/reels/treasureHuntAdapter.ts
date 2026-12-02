import { Language } from '../../types';
import { Reel, TreasureHuntPayload } from '../../types/reel';

export interface TreasureHuntCatalogueEntry {
  unit: number;
  lesson: number;
  page: number;
  pages?: string;
  titleFr: string;
  titleAr: string;
  subjectNameFr: string;
  subjectNameAr: string;
}

export interface TreasureHuntIds {
  conceptId: string;
  lessonId: string;
  subjectId: string;
}

const COPY_BY_LANGUAGE: Record<
  'fr' | 'ar',
  {
    bookLabel: string;
    instruction: string;
    hint: string;
    pageLabel: string;
    doneLabel: string;
    hintLabel: string;
    sourcePrefix: string;
    pageShort: string;
    hookPrefix: string;
    noorLine: string;
    reactionCorrect: string;
    reactionWrong: string;
  }
> = {
  fr: {
    bookLabel: 'Manuel',
    instruction: 'Ouvre le livre à la page indiquée et cherche cette leçon.',
    hint: 'Regarde le titre et la numérotation en haut de la page.',
    pageLabel: 'Page',
    doneLabel: 'Je l’ai trouvé',
    hintLabel: 'Indice',
    sourcePrefix: 'p.',
    pageShort: 'p.',
    hookPrefix: 'Cherche dans ton livre :',
    noorLine: 'Dis-moi quand tu as trouvé la page dans ton livre.',
    reactionCorrect: 'Bien trouvé !',
    reactionWrong: 'Réessaie de vérifier le numéro de page dans ton livre.',
  },
  ar: {
    bookLabel: 'الكتاب المدرسي',
    instruction: 'افتح الكتاب على الصفحة المحددة وابحث عن هذا الدرس.',
    hint: 'انظر إلى العنوان ورقم الصفحة أعلى الصفحة.',
    pageLabel: 'صفحة',
    doneLabel: 'وجدته',
    hintLabel: 'تلميح',
    sourcePrefix: 'ص.',
    pageShort: 'ص.',
    hookPrefix: 'ابحث في كتابك عن:',
    noorLine: 'أخبرني عندما تجد الصفحة في كتابك.',
    reactionCorrect: 'أحسنت، لقد وجدته!',
    reactionWrong: 'حاول مرة أخرى وتأكد من رقم الصفحة في كتابك.',
  },
};

export function makeTreasureHuntReel(
  entry: TreasureHuntCatalogueEntry,
  language: Language,
  ids: TreasureHuntIds,
): Reel {
  const lang: 'fr' | 'ar' = language === 'ar' ? 'ar' : 'fr';
  const copy = COPY_BY_LANGUAGE[lang];
  const subjectName = lang === 'ar' ? entry.subjectNameAr : entry.subjectNameFr;
  const lessonTitle = lang === 'ar' ? entry.titleAr : entry.titleFr;
  const pageText = entry.pages ? `${copy.pageShort} ${entry.pages}` : `${copy.pageShort} ${entry.page}`;
  const sourceLabel = `${subjectName} ${pageText}`.trim();

  const hunt: TreasureHuntPayload = {
    bookLabel: copy.bookLabel,
    page: entry.page,
    ...(entry.pages !== undefined ? { pages: entry.pages } : {}),
    instruction: copy.instruction,
    hint: copy.hint,
    pageLabel: copy.pageLabel,
    doneLabel: copy.doneLabel,
    hintLabel: copy.hintLabel,
  };

  return {
    id: `treasure_hunt:${ids.conceptId}:${ids.lessonId}:${entry.page}`,
    kind: 'treasure_hunt',
    conceptId: ids.conceptId,
    lessonId: ids.lessonId,
    subjectId: ids.subjectId,
    subjectName,
    lessonTitle,
    hook: `${copy.hookPrefix} ${lessonTitle}`,
    show: sourceLabel,
    noorLine: copy.noorLine,
    reactionCorrect: copy.reactionCorrect,
    reactionWrong: copy.reactionWrong,
    sourceLabel,
    originTag: 'demo',
    language: lang,
    hunt,
  };
}
