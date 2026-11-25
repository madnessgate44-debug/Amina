/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { EvidenceCorrectness, EvidenceIndependence } from '../../types/mastery';

export interface QuizEvidence {
  correctness: EvidenceCorrectness;
  difficulty: number;
  independence: EvidenceIndependence;
  modality: 'quiz';
  notes: string;
}

/**
 * Mastery evidence for ONE answer click in the quiz. Uses only existing model values.
 * - attempt 0 (first answer to the question): correct = 'full', incorrect = 'wrong' (never 'partial').
 *   Independence is 'hinted' only if the hint was opened first, otherwise 'unassisted'.
 * - attempt 1 (the single retry after a wrong answer): the feedback has already shown the correct
 *   answer, so it is 'revealed' (lowest independence weight). History is kept as one entry.
 * - attempt 2 and later: null. Repeated clicks/retries add no further mastery evidence.
 */
export function quizAnswerEvidence(p: {
  isCorrect: boolean;
  attempt: number;
  hintShownBeforeAnswer: boolean;
  hardTier: boolean;
}): QuizEvidence | null {
  if (p.attempt >= 2) return null;
  if (p.attempt === 1) {
    return {
      correctness: p.isCorrect ? 'full' : 'wrong',
      difficulty: 0.5,
      independence: 'revealed',
      modality: 'quiz',
      notes: 'Retry after the correct answer was shown (assisted, not independent)',
    };
  }
  return {
    correctness: p.isCorrect ? 'full' : 'wrong',
    difficulty: p.isCorrect ? (p.hardTier ? 0.8 : 0.5) : 0.4,
    independence: p.hintShownBeforeAnswer ? 'hinted' : 'unassisted',
    modality: 'quiz',
    notes: p.isCorrect ? 'Quiz question answered correctly on the first attempt' : 'Quiz question answered incorrectly on the first attempt',
  };
}

/** Score credit for one question: only a first-attempt correct answer counts. */
export const quizScoreCredit = (isCorrect: boolean, attempt: number): number => (isCorrect && attempt === 0 ? 1 : 0);
