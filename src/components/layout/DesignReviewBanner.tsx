import React from 'react';
import { warningFor } from './designReviewWarning';

export function DesignReviewBanner({ language }: { language: string }) {
  return (
    <div
      role="note"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="fixed top-0 inset-x-0 z-[100] pointer-events-none bg-amber-300 text-slate-900 px-2 py-1 text-center text-[10px] leading-tight"
    >
      {warningFor(language)}
    </div>
  );
}
