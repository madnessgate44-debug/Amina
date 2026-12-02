import { warningFor } from './designReviewWarning';
import { BANNER_HEIGHT_PX } from './designReviewLayout';

export function DesignReviewBanner({ language }: { language: string }) {
  return (
    <div
      role="note"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      style={{ height: BANNER_HEIGHT_PX }}
      className="shrink-0 flex items-center justify-center bg-amber-300 text-slate-900 px-2 text-center text-[10px] leading-tight overflow-hidden"
    >
      {warningFor(language)}
    </div>
  );
}
