/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { wrapGuillemets } from '../../utils/guillemets';
import { titleForLanguage } from '../../services/curriculum/frenchDisplay';
import React, { useState, useEffect } from 'react';
import { OfficialCurriculumLesson } from '../../types/teachingSession';
import { useApp } from '../../context/AppContext';
import { MuscleLessonAnimation, MUSCLE_LESSON_ID } from '../animations/MuscleLessonAnimation';
import { PageReelScreen } from './PageReelScreen';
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

export const LessonStudyModal: React.FC<LessonStudyModalProps> = ({ lesson, onClose }) => {
  const { language, student } = useApp();
  const isAr = language === 'ar';
  const srcDir = (txt?: string) => (isAr && txt && !/[\u0600-\u06FF]/.test(txt) ? ({ dir: 'ltr' as const, lang: 'fr', className: 'text-left' }) : ({} as { dir?: 'ltr'; lang?: string; className?: string }));
  const frNote = isAr && !/[\u0600-\u06FF]/.test(lesson.readingText || lesson.objectives?.[0] || 'x') ? 'نص الكتاب الأصلي بالفرنسية، وعناوين التطبيق بالعربية.' : '';
  const isFr = language === 'fr';
  const speechLanguage = lesson.instructionLanguage || lesson.contentLanguage || language;
  const teacherGuide = lesson.teacherGuide;
  const studentName = student?.name || (isAr ? 'صديقي' : isFr ? 'ami' : 'friend');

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
      ? `أهلاً يا ${studentName}! فتحنا درس: ${wrapGuillemets(lesson.titleAr)} من ${lesson.sourceRef.bookAr}. أنا جاهزة أشرحلك كل فكرة ونحل التمارين سوا!`
      : isFr
      ? `Bonjour ${studentName} ! Nous étudions « ${lesson.titleFr || lesson.titleEn} ». Lis l’explication, observe l’exemple et réponds aux exercices.`
      : `Welcome ${studentName}! We opened the lesson: "${lesson.titleEn}" from ${lesson.sourceRef.bookEn}. Ready to explore together!`;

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
        ? `إجابة عبقرية يا ${studentName}! «${chosenOption}» هي الإجابة الصحيحة تماماً.`
        : isFr
        ? `Bonne réponse, ${studentName} ! « ${chosenOption} » est correct.`
        : `Brilliant, ${studentName}! "${chosenOption}" is the correct answer.`;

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
        ? `محاولة كويسة يا ${studentName}! الإجابة الصحيحة هي: «${expectedAnswer}». ركزي في النقطة دي!`
        : isFr
        ? `Bonne tentative, ${studentName}. La réponse attendue est : « ${expectedAnswer} ». Reprenons l’idée ensemble.`
        : `Good try, ${studentName}! The expected answer is: "${expectedAnswer}".`;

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

  // She explains the step she is on, and her mouth moves while she speaks.
  useEffect(() => {
    if (!stepInstruction) return;
    tutorSpeechService.speakTaskInstruction(stepInstruction, studentName, {
      language,
      onStart: () => setNoorSpeaking(true),
      onEnd: () => setNoorSpeaking(false),
      onError: () => setNoorSpeaking(false),
    });
    return () => setNoorSpeaking(false);
  }, [activeTab]);

  const handleNoorTap = () => {
    setNoorSpeaking(true);
    tutorSpeechService.replayLast(language).finally(() => setNoorSpeaking(false));
  };


  return (
    <div
      className="dark fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-200"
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
                <span>{isAr ? lesson.sourceRef.bookAr : isFr ? lesson.sourceRef.book : lesson.sourceRef.bookEn}</span>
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

        {/* Miss Noor is present on the lesson screen: her pose follows the step you are on */}
        <div className="relative shrink-0 overflow-hidden bg-[#16233a] border-b border-white/10" data-testid="lesson-noor">
          <div className="flex items-end justify-between gap-3 px-4">
            <div className="pb-3 min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                {isAr ? 'مادموزيل نور' : 'Miss Noor'}
              </p>
              <p className="mt-0.5 text-[11px] font-bold text-white/75 leading-snug">
                {activeTab === 'explanation'
                  ? isAr ? 'بتشرحلك الفكرة بكلامها' : isFr ? 'Elle explique la notion' : 'She explains the idea'
                  : activeTab === 'vocab'
                  ? isAr ? 'بتشرحلك الكلمات' : isFr ? 'Elle explique les mots' : 'She explains the words'
                  : activeTab === 'practice'
                  ? isAr ? 'بتدرّبك خطوة بخطوة' : isFr ? 'Entraînement guidé' : 'Guided practice'
                  : activeTab === 'resources'
                  ? isAr ? 'بتفتحلك الموارد' : isFr ? 'Ressources' : 'Resources'
                  : isAr ? 'بتختبرك وتشجّعك' : isFr ? 'Exercices et encouragements' : 'Exercises and encouragement'}
              </p>
            </div>
            <img
              src={`/noor/cut/${
                activeTab === 'explanation'
                  ? 'talking'
                  : activeTab === 'vocab'
                  ? 'curious'
                  : activeTab === 'practice'
                  ? 'encouraging'
                  : activeTab === 'resources'
                  ? 'normal'
                  : 'proud'
              }.png`}
              alt={isAr ? 'مادموزيل نور' : 'Miss Noor'}
              draggable={false}
              className="pointer-events-none h-[92px] w-auto max-w-none shrink-0"
              style={{
                maskImage: 'linear-gradient(to bottom, #000 78%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, #000 78%, rgba(0,0,0,0) 100%)',
              }}
            />
          </div>
        </div>

        {/* Live Audio Task Instruction Speaker */}
        <div className="p-3 bg-indigo-50/70 dark:bg-slate-800/60 border-b border-indigo-100 dark:border-slate-800 shrink-0">
          <TaskInstructionSpeaker
            instructionText={stepInstruction}
            studentName={studentName}
            language={language}
            encouragingFeedback={encouragingFeedback}
          />
        </div>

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
            <span>{isAr ? 'الشرح والمفاهيم' : isFr ? 'Explication' : 'Explanation'}</span>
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
            <span>{isAr ? `التمارين (${lesson.exercises.length})` : isFr ? `Exercices (${lesson.exercises.length})` : `Exercises (${lesson.exercises.length})`}</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 pb-44 space-y-4">
          {/* TAB 1: EXPLANATION & CONCEPTS */}
          {activeTab === 'explanation' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Page -> Reel: this page becomes an animated reel with Noor inside */}
              <button
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  setPageReelOpen(true);
                }}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#D98E4F] hover:bg-[#c97f42] text-[#1A2332] font-black text-sm shadow-lg transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAr ? 'حوّلي الصفحة دي لريل متحرك' : isFr ? 'Transformer cette page en reel' : 'Turn this page into a reel'}</span>
              </button>

              {/* Learning Objectives Box */}
              <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1.5">
                <h4 className="text-xs font-black text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isAr ? 'نواتج وأهداف التعلم في هذا الدرس:' : isFr ? 'Objectifs d’apprentissage :' : 'Learning Objectives:'}</span>
                </h4>
                <ul className="space-y-1 pr-4 rtl:pr-4 ltr:pl-4 list-disc text-xs text-slate-700 dark:text-slate-300 font-medium">
                  {lesson.objectives.map((obj, i) => (
                    <li key={i} {...srcDir(obj)}>{obj}</li>
                  ))}
                </ul>
              </div>

              {/* Official Textbook Reading Text */}
              {lesson.readingText && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نص الكتاب للمراجعة:' : isFr ? 'Texte du manuel (référence) :' : 'Textbook text (reference):'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void speakNoorExplanation()}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'اسمعي شرح نور' : isFr ? 'Écouter l’explication de Miss Noor' : "Hear Noor's explanation"}</span>
                    </button>
                  </div>
                  {frNote && <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300">{frNote}</p>}
                  <p {...srcDir(lesson.readingText)} className={`text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium whitespace-pre-line ${srcDir(lesson.readingText).className || ''}`}>
                    {lesson.readingText}
                  </p>
                </div>
              )}

              {/* Lesson In-Depth Concepts Breakdown */}
              {lesson.concepts.map((concept) => (
                <div
                  key={concept.id}
                  className={`p-4 rounded-2xl bg-white dark:bg-slate-800 border shadow-xs space-y-2.5 transition-all ${
                    speakingConceptId === concept.id
                      ? 'border-amber-400 ring-2 ring-amber-400/60 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300 flex items-center justify-center text-xs font-bold">
                        {concept.conceptNumber}
                      </span>
                      <span>{titleForLanguage(concept, isAr ? 'ar' : isFr ? 'fr' : 'en')}</span>
                    </h4>

                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playPop();
                        walkthroughActiveRef.current = false;
                        setSpeakingConceptId(concept.id);
                        void tutorSpeechService
                          .speakTaskInstruction(conceptSpeechText(concept), studentName, { language: speechLanguage })
                          .finally(() => setSpeakingConceptId((current) => (current === concept.id ? null : current)));
                      }}
                      className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer"
                      title={isAr ? 'استمع للشرح' : isFr ? 'Écouter l’explication' : 'Listen'}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {isAr ? concept.sourceText : isFr ? (teacherGuide ? concept.sourceText : (concept.sourceTextFr || concept.sourceText)) : concept.sourceText}
                  </p>

                  {/* Key Points */}
                  <div className="space-y-1 bg-slate-50 dark:bg-slate-700/40 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 block">
                      {isAr ? 'نقاط الفهم الأساسية:' : isFr ? 'Points essentiels :' : 'Key Learning Points:'}
                    </span>
                    <ul className="list-disc pr-4 rtl:pr-4 ltr:pl-4 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                      {(isFr ? (concept.keyPointsFr || concept.keyPoints) : concept.keyPoints).map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Daily Life Example & Story Analogy */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {concept.dailyLifeExampleAr && (
                      <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200">
                        <span className="font-black block mb-0.5">🌱 {isAr ? 'من حياتنا اليومية:' : isFr ? 'Dans la vie quotidienne :' : 'Daily Life:'}</span>
                        <span>{isAr ? concept.dailyLifeExampleAr : isFr ? (concept.dailyLifeExampleFr || concept.dailyLifeExampleEn) : concept.dailyLifeExampleEn}</span>
                      </div>
                    )}
                    {concept.storyAnalogyAr && (
                      <div className="p-2.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-200">
                        <span className="font-black block mb-0.5">💡 {isAr ? 'تشبيه لتبسيط الفكرة:' : isFr ? 'Pour simplifier :' : 'Story Analogy:'}</span>
                        <span>{isAr ? concept.storyAnalogyAr : isFr ? (concept.storyAnalogyFr || concept.storyAnalogyEn) : concept.storyAnalogyEn}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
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
                        ? `مصطلح: «${v.word}»، معناه: ${v.definition}. ${v.example ? `مثال: ${v.example}` : ''}`
                        : isFr
                        ? `Mot : ${v.word}. Définition : ${v.definition}. ${v.example ? `Exemple : ${v.example}` : ''}`
                        : `Word: ${v.word}. Definition: ${v.definition}`;
                      tutorSpeechService.speakTaskInstruction(spoken, studentName, { language: speechLanguage });
                    }}
                    className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 shadow-2xs hover:shadow-sm transition-all cursor-pointer space-y-1.5 hover:scale-[1.01]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-black text-indigo-600 dark:text-indigo-400">
                        {v.word}
                      </span>
                      <Volume2 className="w-4 h-4 text-indigo-500" />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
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

              {lesson.exercises.map((ex, exIdx) => {
                const answered = selectedAnswers[exIdx] !== undefined;
                const feedback = exerciseFeedback[exIdx];

                return (
                  <div
                    key={exIdx}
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
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed flex-1">
                        {ex.question}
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
                              className={`w-full p-2.5 px-3 rounded-xl border text-xs font-bold text-right rtl:text-right ltr:text-left transition-all flex items-center justify-between cursor-pointer ${
                                !answered
                                  ? 'bg-slate-50 dark:bg-slate-700/60 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-600 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-slate-700'
                                  : isCorrect
                                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                                  : isSelected
                                  ? 'bg-rose-500 text-white border-rose-600'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 opacity-60'
                              }`}
                            >
                              <span>{opt}</span>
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
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 animate-in zoom-in-95 duration-200 ${
                          feedback.isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-950 dark:text-emerald-200'
                            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-200'
                        }`}
                      >
                        <span>{feedback.message}</span>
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

        {/* Bottom Footer Actions */}
        <div className="p-3 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
            📖 {isAr ? lesson.sourceRef.bookAr : isFr ? lesson.sourceRef.book : lesson.sourceRef.bookEn}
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

        {/* Miss Noor stays with the learner: pose follows the step and the answer, tap to hear it again */}
        <div className="pointer-events-none absolute bottom-[4.5rem] end-2 z-30">
          <div className="pointer-events-auto">
            <NoorLessonCompanion
              pose={noorPose}
              speaking={noorSpeaking}
              label={isAr ? 'مادموزيل نور' : 'Miss Noor'}
              tapHint={isAr ? 'اضغطي على نور تسمعي الشرح تاني' : isFr ? 'Touche Noor pour réécouter' : 'Tap Noor to hear it again'}
              onTap={handleNoorTap}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};
