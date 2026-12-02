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

const EXPRESSION: Record<NourState, 'normal' | 'talking' | 'curious' | 'encouraging' | 'proud'> = {
  idle: 'normal',
  talking: 'talking',
  listening: 'curious',
  thinking: 'curious',
  confused: 'curious',
  excited: 'encouraging',
  celebrating: 'proud',
  gentle_correct: 'encouraging',
  encouraging: 'encouraging',
};

const MOTION_CLASS: Record<NourState, string> = {
  idle: 'noor-character--idle',
  talking: 'noor-character--speaking',
  listening: 'noor-character--listening',
  thinking: 'noor-character--thinking',
  confused: 'noor-character--thinking',
  excited: 'noor-character--encouraging',
  celebrating: 'noor-character--celebrating',
  gentle_correct: 'noor-character--encouraging',
  encouraging: 'noor-character--encouraging',
};

export const expressionForState = (state: string) => EXPRESSION[state as NourState] || 'normal';

/**
 * Uses the approved expression artwork without redrawing the character.
 * Current assets are full portraits rather than separated rig layers, so
 * motion is deliberately restrained and does not claim phoneme-accurate lip-sync.
 */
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
  const motionClass = MOTION_CLASS[state] || MOTION_CLASS.idle;

  return (
    <div
      onClick={onClick}
      className={'noor-character relative inline-block select-none ' +
        (onClick ? 'cursor-pointer ' : '') + sizeMap[size] + ' ' + className}
      role={onClick ? 'button' : 'img'}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      } : undefined}
      aria-label={'مادموازيل نور — ' + state}
      data-noor-state={state}
    >
      <img
        src={'/noor/' + expression + '.webp'}
        alt=""
        draggable={false}
        className={'noor-character__portrait h-full w-full rounded-3xl object-cover object-top shadow-lg ' + motionClass}
      />
    </div>
  );
};
