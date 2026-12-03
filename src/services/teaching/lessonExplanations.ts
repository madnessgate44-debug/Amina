/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Building the four explanation segments Miss Noor teaches for a lesson.
 *
 * This used to live inline in the classroom component, which meant the text
 * could only be produced for the lesson already in state. Opening a lesson from
 * the library therefore could not narrate the *new* lesson (a stale closure), so
 * the explanation was never spoken. Extracting it makes the segments available
 * for any lesson at the moment it is chosen, and makes them unit testable.
 */
import { wrapGuillemets } from '../../utils/guillemets';
import { quotedLessonTitleFr } from '../teacher/quotedTitle';

export interface ExplanationLesson {
  id: string;
  titleAr: string;
  titleEn: string;
  titleFr?: string;
  readingText?: string | null;
  objectives: string[];
  sourceRef: { bookAr: string; bookEn: string };
}

export interface ExplanationContext {
  isArabic: boolean;
  isFrench: boolean;
  studentName: string;
  /** AI-refined segments keyed `${lessonId}_hook` etc.; override the defaults. */
  dynamicExplanations?: Record<string, string>;
}

export interface LessonExplanationSet {
  hook: string;
  chalkboard: string;
  analogy: string;
  discussion: string;
}

export function buildLessonExplanations(
  lesson: ExplanationLesson,
  ctx: ExplanationContext
): LessonExplanationSet {
  const { isArabic, isFrench, studentName } = ctx;
  const dynamic = ctx.dynamicExplanations || {};
  const frRef = quotedLessonTitleFr(lesson.titleFr || '');
  const title = isArabic ? lesson.titleAr : lesson.titleEn;
  const book = isArabic ? lesson.sourceRef.bookAr : lesson.sourceRef.bookEn;

  return {
    hook:
      dynamic[`${lesson.id}_hook`] ||
      (isArabic
        ? `يلا نبدأ درس «${title}» من ${book} يا ${studentName}.`
        : isFrench
        ? `On commence ${frRef} du manuel du Ministère, ${studentName}.`
        : `Let's start "${title}" from ${book}, ${studentName}.`),
    // Miss Noor explains in her own words. She never reads the textbook
    // aloud: the Ministry text stays on screen for the girl to read herself.
    chalkboard:
      dynamic[`${lesson.id}_core`] ||
      (isArabic
        ? `خلّيني أشرحلك الفكرة بكلامي يا ${studentName}: «${title}». مش هنقرا الكتاب سطر سطر — هنفهم الفكرة ونشوفها في حاجة من حياتنا، ونص الكتاب تحت على الشاشة تقرأيه بنفسك وقت ما تحبي.`
        : isFrench
        ? `Je t'explique l'idée avec mes mots, ${studentName} : ${frRef}. On ne récite pas le manuel — on comprend l'idée et on la retrouve dans la vie, et le texte du manuel reste affiché pour que tu le lises toi-même.`
        : `Let me explain the idea in my own words, ${studentName}: "${title}". We are not reading the book line by line — we understand the idea and find it in real life, and the textbook text stays on screen for you to read yourself.`),
    analogy:
      dynamic[`${lesson.id}_analogy`] ||
      (isArabic
        ? `جرّبي تفكري في مثال من يومك يشبه «${title}» يا ${studentName}.`
        : isFrench
        ? `Essaie de penser à un exemple de ta journée qui ressemble à ${frRef}, ${studentName}.`
        : `Try to think of an example from your day that looks like "${title}", ${studentName}.`),
    discussion:
      dynamic[`${lesson.id}_discussion`] ||
      (isArabic
        ? `يا ترى يا ${studentName}، لو سألتك: إيه أكتر فكرة لفتت نظرك في درس «${title}»؟ وإزاي نقدر نطبقها في حياتنا النهاردة؟ قولي لي رأيك بالصوت أو بالكتابة!`
        : isFrench
        ? `À ton avis ${studentName}, quel est le détail le plus marquant dans ${frRef}? Dis-le-moi à haute voix ou écris-le!`
        : `What do you think, ${studentName}: what was the most interesting part of "${title}"? Share your thought by voice or typing!`),
  };
}

/** The greeting Miss Noor says the moment a lesson is opened. */
export function buildLessonGreeting(
  lesson: ExplanationLesson,
  ctx: Pick<ExplanationContext, 'isArabic' | 'isFrench' | 'studentName'>
): string {
  const { isArabic, isFrench, studentName } = ctx;
  if (isArabic) {
    return `أهلاً يا ${studentName}! فتحنا درس ${wrapGuillemets(lesson.titleAr)} من ${lesson.sourceRef.bookAr}! تعالي أشرحلك الدرس كله بصوتي الأول، وبعدها هنسألك أسئلة نتأكد بيها إنك فهمتي!`;
  }
  if (isFrench) {
    return `Bienvenue ${studentName}! Nous avons ouvert ${quotedLessonTitleFr(lesson.titleFr || '')}. Je vais d'abord tout t'expliquer à voix haute, puis nous ferons les exercices ensemble!`;
  }
  return `Welcome ${studentName}! We opened "${lesson.titleEn}" from ${lesson.sourceRef.bookEn}! Let me explain the whole lesson out loud first, then we will do the questions together!`;
}
