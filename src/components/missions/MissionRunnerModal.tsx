/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Mission, TutorModality, TutorResponse } from '../../types';
import { QuizRunner } from './QuizRunner';
import { HomeworkRunner } from './HomeworkRunner';
import { TeachingSessionModal } from '../teaching/TeachingSessionModal';
import { curriculumService } from '../../services/curriculum/curriculumService';
import { advanceTutorEscalation, resetTutorState } from '../../services/tutor/tutorEngine';
import { Badge } from '../common/Badge';
import { findCatalogLesson } from '../../services/lessons/lessonCatalog';
import { NoorMultiplesLesson } from '../session/NoorMultiplesLesson';
import { NoorPpcmLesson } from '../session/NoorPpcmLesson';
import { NoorPassageLesson } from '../session/NoorPassageLesson';
import {
  Sparkles,
  Bot,
  HelpCircle,
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

interface MissionRunnerModalProps {
  mission: Mission;
  onClose: () => void;
}

export const MissionRunnerModal: React.FC<MissionRunnerModalProps> = ({ mission, onClose }) => {
  const { student, language, completeMission, skipMission } = useApp();
  const isAr = language === 'ar';

  const [tutorActive, setTutorActive] = useState(false);
  const [tutorSessionId] = useState(`session_${Date.now()}`);
  const [tutorHistory, setTutorHistory] = useState<TutorResponse[]>([]);
  const [isFlaggedForReview, setIsFlaggedForReview] = useState(false);
  const [selectedCheckAnswers, setSelectedCheckAnswers] = useState<Record<number, string>>({});

  // Trigger Tutor Escalation Step
  const handleTriggerTutor = (modalityOverride?: TutorModality) => {
    if (!student || !mission.conceptId) return;

    const response = advanceTutorEscalation({
      studentId: student.id,
      conceptId: mission.conceptId,
      sessionId: tutorSessionId,
      language,
      manualNextModality: modalityOverride,
    });

    setTutorHistory((prev) => [...prev, response]);
    setTutorActive(true);

    if (response.modality === 'flag_for_review') {
      setIsFlaggedForReview(true);
    }
  };

  const handleCompleteMission = async (score: number, questionEvidenceRecorded?: boolean) => {
    // Homework records its own per-question evidence as the child answers. Passing a score here would
    // add a second, invented evidence entry (the runner used to report a hard-coded 1.0 even when
    // nothing was answered), so homework completes with no score and the honest modality.
    if (mission.type === 'homework') {
      await completeMission(mission.id, { modality: 'homework' });
      return;
    }
    const modality = mission.type === 'understand_lesson' ? 'reel_check' : 'quiz';
    await completeMission(mission.id, { score, modality, ...(questionEvidenceRecorded ? { questionEvidenceRecorded: true } : {}) });
  };

  const handleSkipMission = async () => {
    await skipMission(mission.id, 'User skipped from runner');
  };

  // Sub-Phase 9.5: "understand_lesson" missions previously opened the Teaching
  // Stage. The Stage has been retired in favour of the feed, so these missions
  // now route into the classroom, which owns the real teaching session.
  if (mission.type === 'understand_lesson') {
    if (!mission.lessonId || !curriculumService.getLessonById(mission.lessonId)) {
      return (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 text-center space-y-3">
            <h3 className="text-lg font-black">{isAr ? 'نور محتاجة درس موثّق قبل ما نبدأ' : language === 'fr' ? 'Noor a besoin d’une leçon confirmée avant de commencer' : 'Noor needs a verified lesson before starting'}</h3>
            <p className="text-xs text-slate-500">{isAr ? 'المهمة دي لا تحتوي على درس صالح، لذلك لن نخمن أو نستبدل المحتوى.' : language === 'fr' ? 'Cette mission n’a pas de leçon confirmée. L’application ne devine pas et ne remplace pas le contenu.' : 'This mission has no valid lesson, so the app will not guess or substitute content.'}</p>
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black">{isAr ? 'رجوع' : language === 'fr' ? 'Retour' : 'Go back'}</button>
          </div>
        </div>
      );
    }

    const fr = language === 'fr';
    const entry = findCatalogLesson(mission.lessonId, language === 'ar' ? 'ar' : 'fr');
    const explained = entry?.ppcm ? 'ppcm' : entry?.multiples ? 'multiples' : null;
    const exit = (
      <button type="button" onClick={onClose} className="absolute top-2 start-2 z-[60] px-3 py-1.5 min-h-[36px] rounded-full bg-black/45 text-white text-[12px] font-bold">{isAr ? 'رجوع ←' : fr ? '← Retour' : '← Back'}</button>
    );
    // Finishing the explained lesson completes the mission WITHOUT a score: no mastery evidence is invented.
    if (entry && explained) {
      return (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#FBF4E6]" dir={isAr ? 'rtl' : 'ltr'} data-testid="mission-explained-lesson">
          {exit}
          {explained === 'ppcm' ? <NoorPpcmLesson spec={entry.ppcm!} onDone={() => { void completeMission(mission.id, {}); }} /> : <NoorMultiplesLesson spec={entry.multiples!} onDone={() => { void completeMission(mission.id, {}); }} />}
        </div>
      );
    }
    // Fallback: no explained template for this lesson. The sentence-finding board (clearly labelled) is the
    // only option, and finishing it does NOT complete the mission: it is not an explanation.
    if (entry) {
      return (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#FBF4E6]" dir={isAr ? 'rtl' : 'ltr'} data-testid="mission-fallback-board">
          {exit}
          <div className="absolute top-2 end-2 z-[60] max-w-[55%] rounded-xl bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#12403F]">{isAr ? 'مفيش شرح بصري للدرس ده لسه. دي لعبة جمل من الكتاب بس.' : fr ? 'Pas encore d’explication visuelle pour cette leçon. Seulement un jeu de phrases du livre.' : 'No visual explanation for this lesson yet. Only a book-sentence game.'}</div>
          <NoorPassageLesson spec={entry.spec} rtl={entry.rtl} onDone={onClose} />
        </div>
      );
    }
    return (
      <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 text-center space-y-3">
          <h3 className="text-lg font-black">{isAr ? 'الدرس ده لسه ملوش شرح مع نور' : fr ? 'Pas encore d’explication avec Noor pour cette leçon' : 'No Noor explanation for this lesson yet'}</h3>
          <p className="text-xs text-slate-500">{isAr ? 'مفيش شرح بصري لدرس ده. افتحي «نور» من الشريط السفلي لو عايزة تجربي درس تاني.' : fr ? 'Cette leçon n’a pas encore d’explication visuelle. Ouvre Noor dans la barre du bas pour essayer une autre leçon.' : 'This lesson has no visual explanation yet. Open Noor in the bottom bar to try another lesson.'}</p>
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black">{isAr ? 'تمام' : fr ? 'Compris' : 'Got it'}</button>
        </div>
      </div>
    );
  }

  // Quiz missions run full-bleed to match the approved 07 design (no modal frame).
  if (!tutorActive && mission.type !== 'homework') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#151E33]">
        <QuizRunner
          mission={mission}
          onComplete={handleCompleteMission}
          onSkip={handleSkipMission}
          onExplainDifferently={() => handleTriggerTutor()}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-[90vh] max-h-[720px] overflow-hidden relative">
        {/* Main Content: Reel or Quiz or Homework */}
        {!tutorActive ? (
          mission.type === 'homework' ? (
            <HomeworkRunner
              mission={mission}
              onComplete={handleCompleteMission}
              onSkip={handleSkipMission}
              onClose={onClose}
              onAskCompanion={(ctx) => handleTriggerTutor()}
            />
          ) : (
            <QuizRunner
              mission={mission}
              onComplete={handleCompleteMission}
              onSkip={handleSkipMission}
              onExplainDifferently={() => handleTriggerTutor()}
            />
          )
        ) : (
          /* Tutor Escalation Screen */
          <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold">
                    {isAr ? 'المعلم الذكي — سلم التدرج الإيضاحي' : 'AI Tutor — Escalation Ladder'}
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {isAr ? 'تغيير أسلوب الشرح في كل محاولة' : 'Modality changes on every attempt'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setTutorActive(false)}
                className="p-1.5 rounded-full text-slate-500 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation Flow */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tutorHistory.map((step, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={step.modality === 'flag_for_review' ? 'warning' : 'ai'}>
                      {isAr ? step.modalityLabelAr : step.modalityLabelEn}
                    </Badge>
                    <span className="text-[10px] text-slate-500">
                      {isAr ? `محاولة ${step.state.attemptCount} من ٥` : `Attempt ${step.state.attemptCount} of 5`}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm leading-relaxed shadow-xs">
                    {step.text}

                    {/* If Check Question */}
                    {step.checkQuestion && (
                      <div className="mt-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 space-y-2">
                        <span className="font-bold text-indigo-900 dark:text-indigo-200 block text-xs">
                          {step.checkQuestion.question}
                        </span>
                        <div className="space-y-1.5">
                          {step.checkQuestion.options?.map((opt, optIdx) => {
                            const isSelected = selectedCheckAnswers[idx] === opt;
                            const isCorrect = opt === step.checkQuestion?.correctAnswer;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => {
                                  setSelectedCheckAnswers((prev) => ({ ...prev, [idx]: opt }));
                                }}
                                className={`w-full text-left rtl:text-right p-2 rounded-lg text-[11px] border transition-all ${
                                  isSelected
                                    ? isCorrect
                                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold'
                                      : 'bg-amber-100 dark:bg-amber-950/60 border-amber-500 text-amber-900 dark:text-amber-200'
                                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {selectedCheckAnswers[idx] && step.checkQuestion.explanation && (
                          <div className="mt-2 p-2 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[11px] text-slate-700 dark:text-slate-300 border border-indigo-100 dark:border-indigo-900">
                            {step.checkQuestion.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Ladder Actions */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              {!isFlaggedForReview ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleTriggerTutor()}
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{isAr ? 'اشرح بطريقة تانية (المحاولة التالية)' : 'Explain differently (Next step)'}</span>
                  </button>
                  <button
                    onClick={() => setTutorActive(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                  >
                    {isAr ? 'العودة للمهمة' : 'Back to Mission'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>
                      {isAr
                        ? 'تم تثبيت المفهوم للمراجعة اللاحقة لمنع الضغط الذهني.'
                        : 'Concept flagged for later review to prevent stress.'}
                    </span>
                  </div>
                  <button
                    onClick={handleSkipMission}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span>{isAr ? 'الانتقال للمهمة التالية بهدوء' : 'Move to Next Mission'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
