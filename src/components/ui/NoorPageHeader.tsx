import React from 'react';

/**
 * Shared Noor-led page header for the menu pages. Real designer cutout only, as a
 * companion beside the page title (never the child's own avatar). Static: no AI claim.
 */
export const NoorPageHeader: React.FC<{
  title: string;
  line: string;
  face?: 'normal' | 'curious' | 'encouraging' | 'proud';
  isAr: boolean;
  lang?: string;
  children?: React.ReactNode;
}> = ({ title, line, face = 'normal', isAr, lang, children }) => (
  <div className="relative overflow-hidden rounded-[1.25rem] border border-[#EADFC9] bg-[#FBF4E6] min-h-[116px]" dir={isAr ? 'rtl' : 'ltr'}>
    <img src={`/noor/cut/${face}.png`} alt="" aria-hidden="true" draggable={false} className="absolute bottom-0 end-0 h-[124px] w-auto max-w-none" style={{ transform: isAr ? 'translateX(-4px)' : 'translateX(4px)' }} />
    <div className="relative p-4 pe-[116px] space-y-1.5">
      <h1 className="text-[17px] font-extrabold text-[#12403F]">{title}</h1>
      <p className="text-[13px] font-bold text-[#12403F] leading-snug" lang={lang}>{line}</p>
      {children}
    </div>
  </div>
);
