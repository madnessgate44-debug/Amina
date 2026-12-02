/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * The existing passage lesson, plus a small opt-in button that opens the adult AI test.
 * The default view is unchanged: nothing is sent anywhere unless an adult taps the button.
 */
import React, { useState } from 'react';
import { NoorPassageLesson } from './NoorPassageLesson';
import { NoorExplainLesson } from './NoorExplainLesson';
import { PassageSpec } from '../../services/lessons/passageSpec';
import { useApp } from '../../context/AppContext';

export const NoorPassageOrAi: React.FC<{ spec: PassageSpec; rtl?: boolean; onDone?: () => void }> = ({ spec, rtl, onDone }) => {
  const { language } = useApp();
  const [ai, setAi] = useState(false);
  if (ai) return <NoorExplainLesson title={spec.title} sentences={spec.sentences} rtl={rtl} onBack={() => setAi(false)} />;
  return (
    <div className="flex-1 min-h-0 relative flex flex-col">
      <NoorPassageLesson spec={spec} rtl={rtl} onDone={onDone} />
      <button type="button" onClick={() => setAi(true)} className="absolute top-2 end-2 z-20 text-[10px] font-black px-2.5 py-1.5 rounded-full bg-white/90 border border-[#12403F]/30 text-[#12403F]" data-testid="try-ai">
        {language === 'ar' ? 'تجربة الذكاء الاصطناعي (للكبار)' : 'Essai IA (adultes)'}
      </button>
    </div>
  );
};
