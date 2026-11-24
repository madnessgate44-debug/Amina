/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { NourState, SubjectOutfit } from '../../types/stage';

interface NourCharacterProps {
  state: NourState;
  outfit?: SubjectOutfit;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

/**
 * The teacher. The art is the approved contemporary Alexandrian teacher
 * (uncovered dark wavy hair, blue blouse, cream cardigan) from the approved
 * expression sheet. One identity on every screen: the state only picks the
 * expression. The subject outfit is intentionally ignored so she never changes.
 *
 * Expressions available: normal, proud, curious, encouraging.
 * Source: concept art generated for this project (AI-generated, not a layered
 * production rig, so there is no lip-sync; "talking" uses a gentle motion).
 */
const EXPRESSION: Record<string, 'normal' | 'proud' | 'curious' | 'encouraging'> = {
  idle: 'normal',
  talking: 'normal',
  listening: 'curious',
  thinking: 'curious',
  confused: 'curious',
  excited: 'encouraging',
  encouraging: 'encouraging',
  celebrating: 'proud',
  proud: 'proud',
};

export const expressionForState = (state: string) => EXPRESSION[state] || 'normal';

export const NourCharacter: React.FC<NourCharacterProps> = ({
  state = 'idle',
  className = '',
  size = 'md',
  onClick,
}) => {
  const sizeMap = {
    sm: 'w-20 h-28',
    md: 'w-32 h-44 sm:w-40 sm:h-56',
    lg: 'w-44 h-60 sm:w-52 sm:h-72',
  } as const;
  const expression = expressionForState(state);
  const motion =
    state === 'talking'
      ? 'animate-[noorTalk_1.1s_ease-in-out_infinite]'
      : state === 'celebrating' || state === 'excited'
        ? 'animate-bounce'
        : '';

  return (
    <div
      onClick={onClick}
      className={`relative inline-block select-none ${onClick ? 'cursor-pointer' : ''} ${sizeMap[size]} ${className}`}
      role="img"
      aria-label={`مضموزيل نور — ${state}`}
    >
      <img
        src={`/noor/${expression}.webp`}
        alt=""
        draggable={false}
        className={`h-full w-full rounded-3xl object-cover object-top shadow-lg ${motion}`}
      />
    </div>
  );
};
