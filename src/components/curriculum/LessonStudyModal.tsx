/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { wrapGuillemets } from '../../utils/guillemets';
import { titleForLanguage } from '../../services/curriculum/frenchDisplay';
import React, { useState, useEffect, useMemo } from 'react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { useApp } from '../../context/AppContext';
import { BookRef } from '../ui/BookRef';
import { displayName } from '../../utils/displayName';
import { MuscleLessonAnimation, MUSCLE_LESSON_ID } from '../animations/MuscleLessonAnimation';
import { PageReelScreen } from './PageReelScreen';
import { LessonReelBeats } from './LessonReelBeats';
import { NoorLessonCompanion, NoorPose } from './NoorLessonCompanion';
import { TaskInstructionSpeaker } from '../voice/TaskInstructionSpeaker';
import { buildLessonExplanations } from '../../services/teaching/lessonExplanations';
import { tutorSpeechService, EncouragementType } from '../../services/voice/tutorSpeechService';
import { soundEffects } from '../../services/sound/soundEffects';
import {
  X,
  BookOpen,
  HelpCircle,
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Layers,
  FileText,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface LessonStudyModalProps {
  lesson: OfficialCurriculumLesson;
  onClose: () => void;
}

// True when the text is mainly Latin letters (French), not Arabic.
const mostlyLatin = (t: string): boolean => {
  const ar = (t.match(/[\u0600-\u06FF]/g) || []).length;
  const lat = (t.match(/[A-Za-z\u00C0-\u00FF]/g) || []).length;
  return lat > ar;
};

// One language per vocab title: Arabic mode shows the Arabic gloss, other modes drop it.
const vocabTitle = (word: string, isAr: boolean): string => {
  const m = word.match(/\(([^)]*[\u0600-\u06FF][^)]*)\)/);
  if (isAr) return m ? m[1].trim() : word;
  return m ? word.replace(m[0], '').trim() : word;
};

const toIndic = (s: string): string =>
  s.replace(/(\d),(\d)/g, '$1٫$2').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const isMostlyLatin = (t: string): boolean =>
  (t.match(/[A-Za-z\u00C0-\u00FF]/g) || []).length > (t.match(/[\u0600-\u06FF]/g) || []).length;

export const LessonStudyModal: React.FC<LessonStudyModalProps> = ({ lesson, onClose }) => {
  const { language, student } = useApp();
  const isAr = language === 'ar';
  const srcDir = (txt?: string) => (isAr && txt && !/[\u0600-\u06FF]/.test(txt) ? ({ dir: 'ltr' as const, lang: 'fr', className: 'text-left' }) : ({} as { dir?: 'ltr'; lang?: string; className?: string }));
  const frNote = isAr && !/[\u0600-\u06FF]/.test(lesson.readingText || lesson.objectives?.[0] || 'x') ? 'نص الكتاب الأصلي بالفرنسية، وعناوين التطبيق بالعربية.' : '';
  const isFr = language === 'fr';
  // The exercise set follows the app language; Arabic never shows a French item.
  const exercises = useMemo(() => {
    const own = lesson.exercisesByLanguage?.[language as 'ar' | 'fr' | 'en'] ?? lesson.exercises;
    return isAr ? own.filter((e) => !isMostlyLatin(e.question)) : own;
  }, [lesson, language, isAr]);
  const showNum = (s: string) => (isAr ? toIndic(s) : s);
  const [focusedEx, setFocusedEx] = useState(0);
  const speechLanguage = lesson.instructionLanguage || lesson.contentLanguage || language;
  const teacherGuide = lesson.teacherGuide;
  const studentName = student?.name || (isAr ? 'صديقي' : isFr ? 'ami' : 'friend');
  const nameForText = displayName(studentName, language);

  React.useEffect(() => {
    document.body.classList.add('lesson-open');
    return () => document.body.classList.remove('lesson-open');
  }, []);
  const [animatedOpen, setAnimatedOpen] = useState(false);
  const [pageReelOpen, setPageReelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'explanation' | 'vocab' | 'practice' | 'resources' | 'exercises'>('explanation');
  const [noorSpeaking, setNoorSpeaking] = useState(false);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [revealedGuideAnswers, setRevealedGuideAnswers] = useState<Record<string, boolean>>({});
  const toggleGuideAnswer = (key: string) => setRevealedGuideAnswers((previous) => ({ ...previous, [key]: !previous[key] }));
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<number, { isCorrect: boolean; message: string }>>({});
  const [speakingConceptId, setSpeakingConceptId] = useState<string | null>(null);
  const walkthroughActiveRef = React.useRef(false);
  const lessonHook = buildLessonExplanations(lesson, {
    isArabic: isAr,
    isFrench: isFr,
    studentName,
  }).hook;
  // Miss Noor never reads the textbook aloud. For each concept she says the
  // idea in her own words: the concept title, her analogy, and a real-life
  // example. `sourceText` is the Ministry text and stays on screen only.
  const conceptSpeechText = (concept: (typeof lesson.concepts)[number]): string => {
    const title = isAr ? concept.titleAr : isFr ? concept.titleFr || concept.titleEn : concept.titleEn;
    const analogy = isAr
      ? concept.storyAnalogyAr
      : isFr
      ? concept.storyAnalogyFr || concept.storyAnalogyEn
      : concept.storyAnalogyEn;
    const example = isAr
      ? concept.dailyLifeExampleAr
      : isFr
      ? concept.dailyLifeExampleFr || concept.dailyLifeExampleEn
      : concept.dailyLifeExampleEn;
    const parts = [title];
    if (analogy) parts.push(isAr ? `شبهها لك بـ: ${analogy}` : isFr ? `Je te la compare à : ${analogy}` : `Think of it like this: ${analogy}`);
    if (example) parts.push(isAr ? `وده بيبان في حياتنا: ${example}` : isFr ? `Et dans la vie de tous les jours : ${example}` : `And in everyday life: ${example}`);
    return parts.join(' ');
  };

  // Miss Noor EXPLAINS the lesson in her own words, concept by concept; the
  // card being explained stays highlighted in sync with her voice. The
  // textbook text stays on screen as a reference and is never read aloud.
  const speakNoorExplanation = async () => {
    soundEffects.playPop();
    if (walkthroughActiveRef.current) {
      walkthroughActiveRef.current = false;
      tutorSpeechService.stopSpeaking();
      setSpeakingConceptId(null);
      return;
    }
    walkthroughActiveRef.current = true;
    for (const concept of lesson.concepts) {
      if (!walkthroughActiveRef.current) break;
      setSpeakingConceptId(concept.id);
      await tutorSpeechService.speakTaskInstruction(conceptSpeechText(concept), studentName, {
        language: speechLanguage,
      });
    }
    walkthroughActiveRef.current = false;
    setSpeakingConceptId(null);
  };
  const [encouragingFeedback, setEncouragingFeedback] = useState<{
    type: EncouragementType;
    customNote?: string;
  } | null>(null);

  // Announce lesson entrance on mount
  useEffect(() => {
    const welcomeText = isAr
      ? `أهلاً يا ${nameForText}! فتحنا درس: ${wrapGuillemets(lesson.titleAr)} من ${lesson.sourceRef.bookAr}. أنا جاهزة أشرحلك كل فكرة ونحل التمارين سوا!`
      : isFr
      ? `Bonjour ${nameForText} ! Nous étudions « ${lesson.titleFr || lesson.titleEn} ». Lis l’explication, observe l’exemple et réponds aux exercices.`
      : `Welcome ${nameForText}! We opened the lesson: "${lesson.titleEn}" from ${lesson.sourceRef.bookEn}. Ready to explore together!`;

    tutorSpeechService.speakEncouragingFeedback('welcome', studentName, welcomeText, {
      language,
    });
  }, [lesson, studentName, language, isAr, isFr]);

  const handleSelectOption = (exerciseIdx: number, optionIdx: number, expectedAnswer?: string, options?: string[]) => {
    if (selectedAnswers[exerciseIdx] !== undefined) return; // already answered

    soundEffects.playPop();
    setSelectedAnswers((prev) => ({ ...prev, [exerciseIdx]: optionIdx }));

    const chosenOption = options ? options[optionIdx] : '';
    const isCorrect = chosenOption === expectedAnswer;

    if (isCorrect) {
      soundEffects.playSuccess();
      soundEffects.playStarEarned();
      const praiseNote = isAr
        ? `إجابة عبقرية يا ${nameForText}! «${chosenOption}» هي الإجابة الصحيحة تماماً.`
        : isFr
        ? `Bonne réponse, ${nameForText} ! « ${chosenOption} » est correct.`
        : `Brilliant, ${nameForText}! "${chosenOption}" is the correct answer.`;

      setExerciseFeedback((prev) => ({
        ...prev,
        [exerciseIdx]: { isCorrect: true, message: praiseNote },
      }));

      setEncouragingFeedback({
        type: 'correct',
        customNote: praiseNote,
      });
    } else {
      soundEffects.playBounce();
      const encouragementNote = isAr
        ? `محاولة كويسة يا ${nameForText}! الإجابة الصحيحة هي: «${expectedAnswer}». ركزي في النقطة دي!`
        : isFr
        ? `Bonne tentative, ${nameForText}. La réponse attendue est : « ${expectedAnswer} ». Reprenons l’idée ensemble.`
        : `Good try, ${nameForText}! The expected answer is: "${expectedAnswer}".`;

      setExerciseFeedback((prev) => ({
        ...prev,
        [exerciseIdx]: { isCorrect: false, message: encouragementNote },
      }));

      setEncouragingFeedback({
        type: 'almost',
        customNote: encouragementNote,
      });
    }
  };

  const stepInstruction =
              activeTab === 'explanation'
                ? isAr
                  ? `${lessonHook} هشرحلك كل فكرة بكلامي وبأمثلة من حياتنا — ونص الكتاب تحت لو حابة ترجعي له.`
                  : isFr
                  ? `${lessonHook} Je t’explique chaque notion avec des exemples concrets — le texte du manuel reste visible comme référence.`
                  : `${lessonHook} I'll explain every concept in my own words with real-life examples — the textbook text stays below as a reference.`
                : activeTab === 'vocab'
                ? isAr
                  ? `اضغطي على أي كلمة تاريخية أو مصطلح علمي لتستمعي لنطقه وشرح معناه بصوت مادموزيل نور.`
                  : isFr
                  ? `Écoute chaque mot de vocabulaire et lis sa définition en français.`
                  : `Tap any vocabulary word to hear Miss Noor pronounce and explain its definition.`
                : activeTab === 'practice'
                ? isAr
                  ? 'تدريب خطوة بخطوة، ثم حاولي وحدك واكشفي الإجابة بعد المحاولة.'
                  : isFr
                  ? 'Suis la pratique guidée, essaie seule, puis révèle la réponse pour te corriger.'
                  : 'Follow the guided practice, try independently, then reveal the answer to check your work.'
                : activeTab === 'resources'
                ? isAr
                  ? 'افتحي الموارد الإضافية لمراجعة صفحات الإثراء وطرق البحث العلمي.'
                  : isFr
                  ? 'Consulte les pages d’enrichissement, la révision et les méthodes scientifiques associées à cette leçon.'
                  : 'Explore the enrichment pages, review and scientific-method resources linked to this lesson.'
                : isAr
                ? `والآن مع التحدي والتمارين التفاعلية! اختاري الإجابة الصحيحة واستمعي للتشجيع!`
                : isFr
                ? `Passe aux exercices de Miss Noor, puis vérifie ta réponse avec l’explication.`
                : `Now for Miss Noor’s exercises! Select the best answer and listen to feedback.`;
  // Miss Noor's expression follows the step and the last answer she gave feedback on.
  const lastAnswerWasWrong = Object.values(exerciseFeedback).length
    ? !Object.values(exerciseFeedback)[Object.values(exerciseFeedback).length - 1].isCorrect
    : false;
  const noorPose: NoorPose =
    activeTab === 'vocab'
      ? 'curious'
      : activeTab === 'practice'
      ? 'encouraging'
      : activeTab === 'exercises'
      ? lastAnswerWasWrong
        ? 'encouraging'
        : 'proud'
      : 'normal';

  const noorStepLine =
    activeTab === 'explanation'
      ? isAr
        ? 'هشرحلك الفكرة بكلامي، ونص الكتاب تحت لو حابة ترجعي له.'
        : isFr
        ? 'Je t’explique la notion, le texte du manuel reste en dessous.'
        : 'I explain the idea; the textbook text stays below.'
      : activeTab === 'vocab'
      ? isAr
        ? 'اضغطي على أي كلمة تسمعي نطقها ومعناها.'
        : isFr
        ? 'Touche un mot pour l’entendre.'
        : 'Tap any word to hear it.'
      : activeTab === 'practice'
      ? isAr
        ? 'تعالي نتدرب خطوة بخطوة، وبعدين جربي لوحدك.'
        : isFr
        ? 'On s’entraîne pas à pas, puis tu essaies seule.'
        : 'We practise step by step, then you try alone.'
      : activeTab === 'resources'
      ? isAr
        ? 'دي صفحات إضافية لو حابة توسعي في الدرس.'
        : isFr
        ? 'Des pages en plus pour aller plus loin.'
        : 'Extra pages if you want to go further.'
      : exerciseFeedback[focusedEx]
      ? !exerciseFeedback[focusedEx].isCorrect
        ? isAr
          ? 'مفيش مشكلة. اقري الإجابة الصحيحة تحت وكمّلي.'
          : isFr
          ? 'Pas de souci. Lis la bonne réponse en dessous et continue.'
          : 'No worries. Read the right answer below and keep going.'
        : isAr
        ? 'برافو! كمّلي على السؤال اللي بعده.'
        : isFr
        ? 'Bravo ! Passe à la question suivante.'
        : 'Well done! On to the next question.'
      : isAr
      ? 'اختاري إجابة وأنا هقولك صح ولا لأ.'
      : isFr
      ? 'Choisis une réponse, je te dis si c’est juste.'
      : 'Pick an answer and I tell you if it is right.';

  // She explains the step she is on, and her mouth moves while she speaks.
  useEffect(() => {
    if (!stepInstruction || activeTab === 'explanation') return;
    tutorSpeechService.speakTaskInstruction(stepInstruction, studentName, {
      language,
      onStart: () => setNoorSpeaking(true),
      onEnd: () => setNoorSpeaking(false),
      onError: () => setNoorSpeaking(false),
    });
    return () => setNoorSpeaking(false);
  }, [activeTab]);

  // The dock line follows the question in view, so it resets on a fresh question.
  useEffect(() => {
    if (activeTab !== 'exercises') return undefined;
    const cards = Array.from(document.querySelectorAll('[data-ex]'));
    if (!cards.length || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) setFocusedEx(Number((best.target as HTMLElement).dataset.ex));
      },
      { threshold: [0.3, 0.6, 0.9] }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [activeTab, exercises.length]);

  const handleNoorTap = () => {
    setNoorSpeaking(true);
    tutorSpeechService.replayLast(language).finally(() => setNoorSpeaking(false));
  };


  return (
    <div
      className="dark fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 pb-20 sm:p-4 select-none animate-in fade-in duration-200"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {animatedOpen && lesson.id === MUSCLE_LESSON_ID && <MuscleLessonAnimation onClose={() => setAnimatedOpen(false)} />}
      {pageReelOpen && <PageReelScreen lesson={lesson} onClose={() => setPageReelOpen(false)} />}
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 relative flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Header */}
        <div className="bg-indigo-700 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shadow-xs">
              📚
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                <span>{isAr ? lesson.subjectNameAr : isFr ? (lesson.subjectNameFr || lesson.subjectNameEn) : lesson.subjectNameEn}</span>
                <span>•</span>
                <BookRef text={isAr ? lesson.sourceRef.bookAr : isFr ? lesson.sourceRef.book : lesson.sourceRef.bookEn} />
              </span>
              <h2 className="text-sm sm:text-base font-black leading-tight text-white">
                {titleForLanguage(lesson, isAr ? 'ar' : isFr ? 'fr' : 'en', lesson.subjectId === 'subj_english')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {lesson.id === MUSCLE_LESSON_ID && <button
              type="button"
              onClick={() => setAnimatedOpen(true)}
              className="px-3 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-900 text-xs font-black transition-colors cursor-pointer"
            >
              {isAr ? 'شرح متحرك مع نور' : isFr ? 'Explication animée' : 'Animated explanation'}
            </button>}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* On the explanation tab Noor says her line inside the beats, so the written box is gone. */}
        {activeTab !== 'explanation' && (
          <div className="p-3 bg-indigo-50/70 dark:bg-slate-800/60 border-b border-indigo-100 dark:border-slate-800 shrink-0">
            <TaskInstructionSpeaker
              instructionText={stepInstruction}
              studentName={studentName}
              language={language}
              encouragingFeedback={encouragingFeedback}
            />
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 shrink-0 p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              setActiveTab('explanation');
              setEncouragingFeedback(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'explanation'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'الشرح' : isFr ? 'Explication' : 'Explanation'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              setActiveTab('vocab');
              setEncouragingFeedback(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'vocab'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isAr ? `المفردات (${lesson.vocabulary.length})` : isFr ? `Vocabulaire (${lesson.vocabulary.length})` : `Vocab (${lesson.vocabulary.length})`}</span>
          </button>

          {teacherGuide && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playPop();
                setActiveTab('practice');
                setEncouragingFeedback(null);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'practice'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isAr ? 'التدريب والإتقان' : isFr ? 'Pratique' : 'Practice'}</span>
            </button>
          )}

          {lesson.supplementarySections && lesson.supplementarySections.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playPop();
                setActiveTab('resources');
                setEncouragingFeedback(null);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'resources'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isAr ? `الموارد (${lesson.supplementarySections.length})` : isFr ? `Ressources (${lesson.supplementarySections.length})` : `Resources (${lesson.supplementarySections.length})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              setActiveTab('exercises');
              setEncouragingFeedback(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'exercises'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>{isAr ? `التمارين (${exercises.length})` : isFr ? `Exercices (${exercises.length})` : `Exercises (${exercises.length})`}</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 pb-28 space-y-4">
          {/* TAB 1: EXPLANATION & CONCEPTS */}
          {activeTab === 'explanation' && (
            <>
            <LessonReelBeats
              lesson={lesson}
              language={language}
              isAr={isAr}
              isFr={isFr}
              onOpenReel={() => {
                soundEffects.playPop();
                setPageReelOpen(true);
              }}
              onSpeak={(text) => {
                void tutorSpeechService.speakTaskInstruction(text, studentName, { language: speechLanguage });
              }}
              studentName={studentName}
            />

            {lesson.readingText && !(isAr && mostlyLatin(lesson.readingText)) && (
              <details className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-bold text-slate-700">
                  <BookOpen className="h-3.5 w-3.5" />
                  {isAr ? 'من الكتاب' : isFr ? 'Du manuel' : 'From the book'}
                </summary>
                <p
                  {...srcDir(lesson.readingText)}
                  className={`pt-2 text-sm leading-relaxed text-slate-800 whitespace-pre-line ${srcDir(lesson.readingText).className || ''}`}
                >
                  {lesson.readingText}
                </p>
              </details>
            )}
            </>
          )}

          {/* SUPPLEMENTARY TEXTBOOK PAGES AND SCIENTIFIC-METHOD APPENDIX */}
          {activeTab === 'resources' && lesson.supplementarySections && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <section className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/20 p-3 space-y-1">
                <p className="text-xs font-black text-indigo-800 dark:text-indigo-200">
                  {isAr ? 'موارد إضافية من كتاب الطالب' : isFr ? 'Pages complémentaires du manuel' : 'Additional student-book pages'}
                </p>
                <p className="text-[11px] text-slate-700 dark:text-slate-300">
                  {isAr
                    ? 'هذه ملخصات تعليمية من إعداد مادموزيل نور، وليست نصوصاً منقولة أو دليلاً رسمياً للمعلم.'
                    : isFr
                    ? 'Ces résumés sont créés par Miss Noor à partir des pages indiquées. Ils ne sont ni des reproductions du manuel ni un guide officiel du ministère.'
                    : 'These are Miss Noor-authored summaries of the cited pages, not reproduced textbook text or an official Ministry teacher guide.'}
                </p>
              </section>

              {lesson.supplementarySections.map((section) => (
                <section key={section.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wide text-indigo-600 dark:text-indigo-300">
                        {section.kind === 'enrichment'
                          ? (isAr ? 'إثراء' : isFr ? 'Enrichissement' : 'Enrichment')
                          : section.kind === 'review'
                          ? (isAr ? 'مراجعة' : isFr ? 'Révision' : 'Review')
                          : section.kind === 'practice'
                          ? (isAr ? 'تدريبات' : isFr ? 'Exercices du manuel' : 'Textbook exercises')
                          : (isAr ? 'مهارة علمية' : isFr ? 'Méthode scientifique' : 'Scientific method')}
                      </span>
                      <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">{section.titleFr}</h3>
                    </div>
                    <span className="shrink-0 rounded-lg bg-slate-100 dark:bg-slate-700 px-2 py-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {isAr ? 'صفحات' : isFr ? 'Pages' : 'Pages'} {section.sourcePages}
                    </span>
                  </div>
                  <p lang="fr" className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {section.summaryFr}
                  </p>
                  {section.practiceItemsFr && section.practiceItemsFr.length > 0 && (
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-2">
                      <h4 className="text-xs font-black text-indigo-700 dark:text-indigo-300">
                        {isAr ? 'أسئلة المراجعة' : isFr ? 'Questions de révision' : 'Review questions'}
                      </h4>
                      {section.practiceItemsFr.map((item, index) => {
                        const key = `resource-${section.id}-${index}`;
                        return (
                          <div key={key} className="rounded-xl bg-slate-50 dark:bg-slate-700/50 p-3 space-y-2">
                            <p lang="fr" className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                              {index + 1}. {item.prompt}
                            </p>
                            <button
                              type="button"
                              onClick={() => toggleGuideAnswer(key)}
                              className="text-xs font-bold text-indigo-600 dark:text-indigo-300 underline"
                            >
                              {revealedGuideAnswers[key]
                                ? (isFr ? 'Masquer la réponse' : isAr ? 'إخفاء الإجابة' : 'Hide answer')
                                : (isFr ? 'Voir la réponse attendue' : isAr ? 'إظهار الإجابة المتوقعة' : 'Reveal expected answer')}
                            </button>
                            {revealedGuideAnswers[key] && (
                              <p lang="fr" className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 p-2 text-xs leading-relaxed text-slate-800 dark:text-slate-100">
                                {item.expectedAnswer}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {/* TAB 2: VOCABULARY BANK */}
          {activeTab === 'vocab' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isAr
                  ? 'هذه هي المفردات والمصطلحات الأساسية الواردة في كتاب الوزارة لهذا الدرس. اضغطي على أي بطاقة لتستمعي لنطقها وشرحها:'
                  : isFr
                  ? 'Vocabulaire scientifique de cette leçon. Écoute chaque mot et lis sa définition :'
                  : 'Key lesson terminology. Tap any card to hear pronunciation and meaning:'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lesson.vocabulary.map((v, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      soundEffects.playPop();
                      const spoken = isAr
                        ? `مصطلح: «${vocabTitle(v.word, true)}»، معناه: ${v.definition}. ${v.example ? `مثال: ${v.example}` : ''}`
                        : isFr
                        ? `Mot : ${vocabTitle(v.word, false)}. Définition : ${v.definition}. ${v.example ? `Exemple : ${v.example}` : ''}`
                        : `Word: ${v.word}. Definition: ${v.definition}`;
                      tutorSpeechService.speakTaskInstruction(spoken, studentName, { language: speechLanguage });
                    }}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 shadow-2xs hover:shadow-sm transition-all cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
                        {vocabTitle(v.word, isAr)}
                      </span>
                      <Volume2 className="w-4 h-4 text-indigo-500" />
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {v.definition}
                    </p>
                    {v.example && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        {isAr ? `مثال: «${v.example}»` : isFr ? `Exemple : « ${v.example} »` : `Example: "${v.example}"`}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: APP-AUTHORED TEACHING SEQUENCE */}
          {activeTab === 'practice' && teacherGuide && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <section className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/20 p-3 space-y-1">
                <p className="text-xs font-black text-indigo-800 dark:text-indigo-200">
                  {isFr ? 'Support pédagogique créé par Miss Noor' : isAr ? 'مادة تعليمية من إعداد مادموزيل نور' : 'Miss Noor-authored teaching material'}
                </p>
                <p className="text-[11px] text-slate-700 dark:text-slate-300">
                  {isFr
                    ? 'Ce contenu est une adaptation pédagogique de l’application, et non un guide officiel du ministère.'
                    : isAr
                    ? 'هذا المحتوى إعداد تعليمي خاص بالتطبيق، وليس دليلاً رسمياً للمعلم من الوزارة.'
                    : 'This is app-authored teaching support, not an official Ministry teacher guide.'}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {teacherGuide.sourceEdition} · {isFr ? 'Pages du manuel :' : isAr ? 'صفحات كتاب الطالب:' : 'Student-book pages:'} {teacherGuide.sourcePages}
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 space-y-2">
                <h3 className="text-sm font-black text-indigo-700 dark:text-indigo-300">
                  {isFr ? 'Explication de Miss Noor' : isAr ? 'شرح مادموزيل نور' : 'Miss Noor explanation'}
                </h3>
                <p lang="fr" className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-line">
                  {teacherGuide.explanationFr}
                </p>
              </section>

              <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/15 p-4 space-y-2">
                <h3 className="text-sm font-black text-emerald-700 dark:text-emerald-300">
                  {isFr ? 'Exemple guidé / démonstration' : isAr ? 'مثال محلول / تجربة توضيحية' : 'Worked example / demonstration'}
                </h3>
                <p lang="fr" className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-line">
                  {teacherGuide.workedExampleFr}
                </p>
              </section>
              <section className="space-y-3">
                <h3 className="text-sm font-black text-indigo-700 dark:text-indigo-300">{isAr ? 'التدريب الموجّه' : isFr ? 'Pratique guidée' : 'Guided practice'}</h3>
                {teacherGuide.guidedPracticeFr.map((item, index) => {
                  const key = `guided-${index}`;
                  return (
                    <div key={key} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{index + 1}. {item.prompt}</p>
                      <button type="button" onClick={() => toggleGuideAnswer(key)} className="text-xs font-bold text-indigo-600 dark:text-indigo-300 underline">
                        {revealedGuideAnswers[key] ? (isFr ? 'Masquer la réponse' : isAr ? 'إخفاء الإجابة' : 'Hide answer') : (isFr ? 'Voir la réponse attendue' : isAr ? 'إظهار الإجابة المتوقعة' : 'Reveal expected answer')}
                      </button>
                      {revealedGuideAnswers[key] && <p className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-3 text-sm leading-relaxed">{item.expectedAnswer}</p>}
                    </div>
                  );
                })}
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-black text-indigo-700 dark:text-indigo-300">{isAr ? 'التدريب المستقل' : isFr ? 'Pratique autonome' : 'Independent practice'}</h3>
                {teacherGuide.independentPracticeFr.map((item, index) => {
                  const key = `independent-${index}`;
                  return (
                    <div key={key} className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{index + 1}. {item.prompt}</p>
                      <button type="button" onClick={() => toggleGuideAnswer(key)} className="text-xs font-bold text-indigo-600 dark:text-indigo-300 underline">
                        {revealedGuideAnswers[key] ? (isFr ? 'Masquer la correction' : isAr ? 'إخفاء التصحيح' : 'Hide answer key') : (isFr ? 'Révéler la correction' : isAr ? 'إظهار التصحيح' : 'Reveal answer key')}
                      </button>
                      {revealedGuideAnswers[key] && <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm leading-relaxed">{teacherGuide.answerKeyFr[index]}</p>}
                    </div>
                  );
                })}
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-black text-amber-700 dark:text-amber-300">{isAr ? 'تشخيص الأخطاء الشائعة' : isFr ? 'Comprendre les erreurs fréquentes' : 'Common misconception diagnosis'}</h3>
                {teacherGuide.misconceptionDiagnosisFr.map((item, index) => (
                  <div key={index} className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-3 space-y-1.5">
                    <p className="text-xs font-bold">{isFr ? 'Réponse observée :' : isAr ? 'الإجابة التي قد تظهر:' : 'Possible learner response:'} {item.observedResponse}</p>
                    <p className="text-xs">{isFr ? 'Diagnostic :' : isAr ? 'التشخيص:' : 'Diagnosis:'} {item.diagnosis}</p>
                    <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{isFr ? 'Question corrective :' : isAr ? 'سؤال التصحيح:' : 'Corrective prompt:'} {item.correctivePrompt}</p>
                  </div>
                ))}
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-indigo-700 dark:text-indigo-300">{isAr ? 'خطوات إعادة الشرح' : isFr ? 'Remédiation' : 'Remediation'}</h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  {teacherGuide.remediationFr.map((step, index) => <li key={index}>{step}</li>)}
                </ol>
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-black text-emerald-700 dark:text-emerald-300">{isAr ? 'التحقق من الإتقان' : isFr ? 'Vérification de la maîtrise' : 'Mastery check'}</h3>
                {teacherGuide.masteryCheckFr.map((item, index) => {
                  const key = `mastery-${index}`;
                  return (
                    <div key={key} className="rounded-2xl border border-emerald-200 dark:border-emerald-900 p-3 space-y-2">
                      <p className="text-sm font-semibold">{item.prompt}</p>
                      <p className="text-xs text-slate-500">{isFr ? 'Critère de réussite :' : isAr ? 'معيار النجاح:' : 'Success criterion:'} {item.successCriterion}</p>
                      <button type="button" onClick={() => toggleGuideAnswer(key)} className="text-xs font-bold text-emerald-700 dark:text-emerald-300 underline">
                        {revealedGuideAnswers[key] ? (isFr ? 'Masquer la réponse' : isAr ? 'إخفاء الإجابة' : 'Hide answer') : (isFr ? 'Voir la réponse attendue' : isAr ? 'إظهار الإجابة المتوقعة' : 'Reveal expected answer')}
                      </button>
                      {revealedGuideAnswers[key] && <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm">{item.expectedAnswer}</p>}
                    </div>
                  );
                })}
              </section>
            </div>
          )}

          {/* TAB 4: INTERACTIVE EXERCISES */}
          {activeTab === 'exercises' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isAr
                  ? 'تمارين وتدريبات مطابقة تماماً لأسئلة كتاب الوزارة. كل إجابة صحيحة تمنحك نجماً وتشجيعاً من مادموزيل نور!'
                  : isFr
                  ? 'Exercices de Miss Noor rédigés à partir des notions du manuel. Réponds et écoute le retour.'
                  : 'Miss Noor exercises based on the lesson. Answer each question to receive audio feedback!'}
              </p>

              {exercises.map((ex, exIdx) => {
                const answered = selectedAnswers[exIdx] !== undefined;
                const feedback = exerciseFeedback[exIdx];

                return (
                  <div
                    key={exIdx}
                    data-ex={exIdx}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        <span>{isAr ? `تمرين ${exIdx + 1}` : isFr ? `Exercice ${exIdx + 1}` : `Exercise ${exIdx + 1}`}</span>
                        {ex.page && <span>{isAr ? `(ص. ${ex.page})` : `(p. ${ex.page})`}</span>}
                      </span>
                      {answered && feedback?.isCorrect && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تم الحل بنجاح ⭐' : isFr ? 'Réussi ⭐' : 'Solved ⭐'}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <p dir="auto" className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed flex-1 text-start">
                        {showNum(ex.question)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEffects.playPop();
                          tutorSpeechService.speakTaskInstruction(ex.question, studentName, { language: speechLanguage });
                        }}
                        className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer shrink-0"
                        title={isAr ? 'استمع للسؤال' : isFr ? 'Écouter la question' : 'Read Question'}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Options if multiple choice */}
                    {ex.options && (
                      <div className="space-y-1.5">
                        {ex.options.map((opt, optIdx) => {
                          const isSelected = selectedAnswers[exIdx] === optIdx;
                          const isCorrect = opt === ex.expectedAnswer;

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleSelectOption(exIdx, optIdx, ex.expectedAnswer, ex.options)}
                              className={`w-full p-2.5 px-3 rounded-xl border text-sm font-bold text-start transition-all flex items-center justify-between cursor-pointer ${
                                !answered
                                  ? 'bg-slate-50 dark:bg-slate-700/60 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-600 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-slate-700'
                                  : isCorrect
                                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                                  : isSelected
                                  ? 'bg-rose-500 text-white border-rose-600'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 opacity-60'
                              }`}
                            >
                              <span dir="auto">{showNum(opt)}</span>
                              {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-white" />}
                              {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-white" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Feedback Note if answered */}
                    {feedback && (
                      <div
                        ref={(el) => {
                          if (el && !el.dataset.seen) {
                            el.dataset.seen = '1';
                            el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 animate-in zoom-in-95 duration-200 ${
                          feedback.isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-950 dark:text-emerald-200'
                            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-200'
                        }`}
                      >
                        <span dir="auto" className="text-start">{showNum(feedback.message)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playPop();
                            tutorSpeechService.speakEncouragingFeedback(
                              feedback.isCorrect ? 'correct' : 'almost',
                              studentName,
                              feedback.message,
                              { language }
                            );
                          }}
                          className="p-1 rounded-lg text-current hover:opacity-80"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Miss Noor stays with the learner: pose follows the step and the answer, tap her to hear it again */}
        {activeTab !== 'explanation' && (
        <div className="shrink-0 border-t border-[#ead9bd] bg-[#f6ead2] ps-4 pe-2 pt-2 pb-2 flex items-end justify-between gap-3" data-testid="lesson-noor-dock">
          <p className="pb-3 max-w-[58%] text-xs font-bold leading-snug text-slate-700">{noorStepLine}</p>
          <NoorLessonCompanion
            pose={noorPose}
            speaking={noorSpeaking}
            label={isAr ? 'مادموزيل نور' : 'Miss Noor'}
            tapHint={isAr ? 'اضغطي على نور تسمعي الشرح تاني' : isFr ? 'Touche Noor pour réécouter' : 'Tap Noor to hear it again'}
            onTap={handleNoorTap}
          />
        </div>
        )}

        {/* Bottom Footer Actions */}
        <div className="p-3 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-bold">
            <BookOpen className="h-3.5 w-3.5 shrink-0" /> <BookRef text={isAr ? lesson.sourceRef.bookAr : isFr ? lesson.sourceRef.book : lesson.sourceRef.bookEn} />
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-bold text-xs cursor-pointer"
            >
              {isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
            </button>
          </div>

      </div>
    </div>
  </div>
  );
};
