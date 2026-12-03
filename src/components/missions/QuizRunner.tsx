/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { quizAnswerEvidence, quizScoreCredit } from '../../services/missions/quizEvidence';
import { useApp } from '../../context/AppContext';
import { Mission } from '../../types';
import { getQuizQuestionsForConcept, QuizQuestion } from '../../services/content/contentGenerator';
import {
  Check,
  XCircle,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  RotateCcw,
  Heart,
} from 'lucide-react';

interface QuizRunnerProps {
  mission: Mission;
  onComplete: (score: number, questionEvidenceRecorded?: boolean) => void;
  onSkip: () => void;
  onExplainDifferently?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const QuizRunner = ({
  mission,
  onComplete,
  onSkip,
  onExplainDifferently,
}: QuizRunnerProps) => {
  const { language, masteryRecords, recordEvidence, setCompanionContext, setActiveTab } = useApp();
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const L = (ar: string, fr: string, en: string) => (isAr ? ar : isFr ? fr : en);

  const [questions, setQuestions] = useState([] as QuizQuestion[]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null as number | string | null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState('medium' as 'easy' | 'medium' | 'hard');
  const [hasRetriedCurrent, setHasRetriedCurrent] = useState(false);
  const [lives, setLives] = useState(3);

  const attemptsRef = useRef({} as { [key: number]: number });
  const lockRef = useRef('');
  const evidenceCountRef = useRef(0);

  const currentMastery = mission.conceptId ? masteryRecords[mission.conceptId]?.score ?? 0.5 : 0.5;

  useEffect(() => {
    if (mission.conceptId) {
      const qs = getQuizQuestionsForConcept(mission.conceptId, currentMastery);
      setQuestions(qs);
    }
  }, [mission.conceptId, currentMastery]);

  const currentQ = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  const nightSceneStyle = {
    background:
      'radial-gradient(circle at 50% 14%, rgba(217,142,79,0.35) 0%, rgba(217,142,79,0.12) 30%, rgba(21,30,51,0) 62%), linear-gradient(180deg, #151E33 0%, #222B42 55%, #313648 100%)',
  };

  if (!currentQ) {
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={nightSceneStyle}
        className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="w-full max-w-sm bg-[#F5EDDF] text-slate-900 rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#D98E4F]/20 text-[#D98E4F] flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">
            {L('الأسئلة غير متوفرة لهذا المفهوم', 'Questions pas encore disponibles', 'Questions not yet available')}
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            {L(
              'النظام يعتمد فقط على مفاهيم المنهج التجريبي المسجلة دون أي اختلاق.',
              'L’application n’invente aucune question : elle n’utilise que les concepts enregistrés.',
              'The engine relies solely on registered demo concepts without fabricating.'
            )}
          </p>
          <button
            onClick={onSkip}
            className="w-full py-3 bg-[#3D5A87] hover:bg-[#334c73] text-white rounded-2xl text-xs font-bold transition-colors"
          >
            {L('تخطي المهمة', 'Passer la mission', 'Skip Mission')}
          </button>
        </div>
      </div>
    );
  }

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    // One evidence write per (question, attempt): a double click in the same render cannot repeat it.
    const attempt = attemptsRef.current[currentQuestionIndex] ?? 0;
    const key = `${currentQuestionIndex}:${attempt}`;
    if (lockRef.current === key) return;
    lockRef.current = key;
    setSelectedAnswer(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctAnswer;
    if (!isCorrect) {
      setLives((prev) => Math.max(0, prev - 1));
    }
    setScoreCount((prev) => prev + quizScoreCredit(isCorrect, attempt));
    setAdaptiveDifficulty(isCorrect ? 'hard' : 'easy');
    const ev = quizAnswerEvidence({
      isCorrect,
      attempt,
      hintShownBeforeAnswer: showHint,
      hardTier: adaptiveDifficulty === 'hard',
    });
    if (ev && mission.conceptId) {
      evidenceCountRef.current += 1;
      recordEvidence(mission.conceptId, ev);
    }
  };

  const handleRetryWithScaffolding = () => {
    // The attempt number only advances through this explicit retry, never through repeated clicks.
    attemptsRef.current[currentQuestionIndex] = (attemptsRef.current[currentQuestionIndex] ?? 0) + 1;
    setSelectedAnswer(null);
    setIsAnswered(false);
    setShowHint(true);
    setHasRetriedCurrent(true);
  };

  const handleLaunchDeepExplanation = () => {
    if (mission.conceptId) {
      setCompanionContext({
        source: 'weakness',
        conceptId: mission.conceptId,
        lessonId: mission.lessonId,
        topic: mission.title,
        notes: isAr ? currentQ.hintAr : currentQ.hintEn,
      });
    }
    if (onExplainDifferently) {
      onExplainDifferently();
    } else {
      setActiveTab('companion');
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      const finalScore = totalQuestions > 0 ? scoreCount / totalQuestions : 0.8;
      onComplete(finalScore, evidenceCountRef.current > 0);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowHint(false);
      setHasRetriedCurrent(false);
    }
  };

  const isCurrentCorrect = selectedAnswer === currentQ.correctAnswer;
  const totalSegments = 5;
  const filledSegments = Math.min(
    totalSegments,
    Math.max(1, Math.ceil(((currentQuestionIndex + 1) / Math.max(1, totalQuestions)) * totalSegments))
  );

  const options = (isAr ? currentQ.optionsAr : currentQ.optionsEn) ?? [];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      style={nightSceneStyle}
      className="relative flex flex-col min-h-[100dvh] w-full overflow-x-hidden select-none"
    >
      {/* Top Row: Lives + 5-Segment Progress Bar */}
      <div className="relative z-20 w-full max-w-md mx-auto px-5 pt-5 pb-2 flex items-center gap-3.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <Heart className="w-5 h-5 text-red-500 fill-red-500 drop-shadow-sm" />
          <span className="text-sm font-extrabold text-white tabular-nums">{lives}</span>
        </div>

        <div className="flex-1 flex items-center gap-1.5" aria-label="Progress">
          {Array.from({ length: totalSegments }).map((_, idx) => (
            <div
              key={idx}
              className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                idx < filledSegments ? 'bg-[#D98E4F]' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          title={L('تخطي أو إغلاق', 'Passer ou fermer', 'Skip or close')}
          aria-label={L('تخطي أو إغلاق', 'Passer ou fermer', 'Skip or close')}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Upper-Middle Noor Portrait with Warm Radial Glow */}
      <div className="relative w-full flex items-end justify-center pt-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(217,142,79,0.42) 0%, rgba(217,142,79,0.14) 42%, rgba(21,30,51,0) 70%)',
          }}
        />
        <img
          src="/noor/cut/portrait.png"
          alt="Noor"
          className="relative z-0 h-[55dvh] max-h-[480px] min-h-[260px] w-auto object-contain object-bottom pointer-events-none mx-auto"
        />
      </div>

      {/* Question Card Overlapping Portrait Bottom */}
      <div className="relative z-10 -mt-14 w-full max-w-md mx-auto px-4">
        <div className="bg-[#F5EDDF] rounded-3xl px-6 py-5 sm:px-7 sm:py-6 shadow-2xl text-center">
          <h2 dir="auto" className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {isAr ? currentQ.promptAr : currentQ.promptEn}
          </h2>
        </div>
      </div>

      {/* Answers, Hint Line & Feedback Panels */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 pt-4 pb-8 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {options.map((opt, idx) => {
            const isSelected = selectedAnswer === idx;
            const isCorrect = idx === currentQ.correctAnswer;
            const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

            let cardClass =
              'bg-[#1D2A44] border border-white/20 text-white hover:bg-[#243454]';
            let badgeClass = 'bg-white/10 border border-white/20 text-white';

            if (isAnswered) {
              if (isCorrect) {
                cardClass = 'bg-[#3D5A87] border border-[#3D5A87] text-white font-bold shadow-lg';
                badgeClass = 'bg-white/20 border border-white/25 text-white';
              } else if (isSelected) {
                cardClass = 'bg-rose-800/90 border border-rose-400 text-white font-bold shadow-lg';
                badgeClass = 'bg-rose-500/40 border border-rose-300/50 text-white';
              } else {
                cardClass = 'bg-[#1D2A44]/50 border border-white/10 text-white/45';
                badgeClass = 'bg-white/5 border border-white/10 text-white/45';
              }
            } else if (isSelected) {
              cardClass = 'bg-[#3D5A87] border border-[#3D5A87] text-white font-bold shadow-lg';
              badgeClass = 'bg-white/20 border border-white/25 text-white';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                disabled={isAnswered}
                className={`w-full px-4 py-3.5 rounded-2xl transition-all flex items-center justify-between gap-3 text-start ${cardClass}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                  >
                    {letter}
                  </span>
                  <span dir="auto" className="text-sm sm:text-[15px] leading-snug break-words">{opt}</span>
                </div>

                {((isAnswered && isCorrect) || (!isAnswered && isSelected)) && (
                  <Check className="w-5 h-5 text-white shrink-0 stroke-[2.75]" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-200 shrink-0" />
                )}
              </button>
            );
          })}

          {/* Hint line centered below answers */}
          {!isAnswered && (
            <div className="pt-1 space-y-2.5">
              <p className="text-center text-xs text-white/70 font-medium">
                {L('المسي إجابتك', 'Touche ta réponse', 'Tap your answer')}
              </p>

              {!showHint ? (
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="text-xs text-[#D98E4F] hover:text-[#e6a168] flex items-center gap-1 font-semibold transition-colors"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{L('أحتاج تلميحاً صغيراً', 'Voir un indice', 'Show a hint')}</span>
                  </button>

                  {onExplainDifferently && (
                    <button
                      type="button"
                      onClick={onExplainDifferently}
                      className="text-xs text-white/70 hover:text-white flex items-center gap-1 font-semibold transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{L('اشرح بطريقة تانية', 'Expliquer autrement', 'Explain differently')}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#1D2A44] border border-[#D98E4F]/50 text-xs text-[#F5EDDF] flex items-start gap-2.5 shadow-md">
                  <Lightbulb className="w-4 h-4 text-[#D98E4F] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    {isAr ? currentQ.hintAr : isFr ? currentQ.hintFr ?? currentQ.hintEn : currentQ.hintEn}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Immediate Feedback Box & Adaptive Scaffolding */}
          {isAnswered && (
            <div className="p-4 rounded-2xl bg-[#F5EDDF] text-slate-900 shadow-xl space-y-3 mt-2">
              <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                {isCurrentCorrect ? (
                  <>
                    <span className="w-6 h-6 rounded-full bg-[#3D5A87] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                    </span>
                    <span className="text-[#3D5A87]">
                      {L('إجابة صحيحة وموفقة!', 'Bonne réponse !', 'Correct Answer!')}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-6 h-6 rounded-full bg-[#D98E4F]/20 text-[#b86927] flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-slate-900">
                      {L(
                        'قريبة جداً! تعالي نفهم الفكرة بزاوية مبسطة:',
                        'Presque ! Regardons l’idée sous un autre angle :',
                        "Close! Let's look at it from another angle:"
                      )}
                    </span>
                  </>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isAr
                  ? currentQ.explanationAr
                  : isFr
                  ? currentQ.explanationFr ?? currentQ.explanationEn
                  : currentQ.explanationEn}
              </p>

              {!isCurrentCorrect && (
                <div className="pt-2 border-t border-slate-900/10 flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleRetryWithScaffolding}
                    className="py-2 px-3.5 rounded-xl bg-[#D98E4F] hover:bg-[#c97e40] text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {L('أعيدي المحاولة مع تلميح مبسط', 'Réessayer avec un indice', 'Retry with Scaffolding')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLaunchDeepExplanation}
                    className="py-2 px-3.5 rounded-xl bg-[#3D5A87] hover:bg-[#324b73] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>👩‍🏫</span>
                    <span>
                      {L('اشرحي لي صوتياً مع مادموزيل نور', 'Expliquer avec Mademoiselle Noor', 'Explain with Miss Noor')}
                    </span>
                  </button>
                </div>
              )}

              <div className="pt-1 flex items-center justify-between gap-3">
                {onExplainDifferently ? (
                  <button
                    type="button"
                    onClick={onExplainDifferently}
                    className="text-xs text-[#3D5A87] hover:underline font-semibold flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{L('اشرح بطريقة تانية', 'Expliquer autrement', 'Explain differently')}</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500">
                    {hasRetriedCurrent ? L('محاولة مدعومة', 'Avec indice', 'With hint') : ''}
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 bg-[#3D5A87] hover:bg-[#324b73] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
                >
                  <span>
                    {isLastQuestion
                      ? L('إنهاء وحفظ النتيجة', 'Terminer et enregistrer', 'Finish & Save')
                      : L('السؤال التالي', 'Question suivante', 'Next Question')}
                  </span>
                  {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
