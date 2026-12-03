import React from 'react';
import { Globe, RefreshCw } from 'lucide-react';

interface OfflineScreenProps {
  language: 'ar' | 'fr' | 'en';
  onRetry: () => void;
}

interface OfflineCopy {
  headline: string;
  subtitle: string;
  retryLabel: string;
  footnote: string;
}

interface OfflineTranslations {
  ar: OfflineCopy;
  fr: OfflineCopy;
  en: OfflineCopy;
}

const OFFLINE_COPY: OfflineTranslations = {
  fr: {
    headline: "Oups, la connexion s'est perdue",
    subtitle: 'Vérifie ta connexion Internet, puis réessaie.',
    retryLabel: 'Réessayer',
    footnote: 'Tes histoires téléchargées restent disponibles.',
  },
  ar: {
    headline: 'أوبس، الاتصال انقطع',
    subtitle: 'اتأكدي من الاتصال بالإنترنت وجرّبي تاني.',
    retryLabel: 'حاولي تاني',
    footnote: 'حكاياتك المحمّلة لسه متاحة.',
  },
  en: {
    headline: 'Oops, the connection was lost',
    subtitle: 'Check your Internet connection, then try again.',
    retryLabel: 'Try again',
    footnote: 'Your downloaded stories are still available.',
  },
};

export const OfflineScreen: React.FC<OfflineScreenProps> = ({ language, onRetry }) => {
  const copy = OFFLINE_COPY[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <div
      dir={dir}
      className="relative overflow-hidden w-full max-w-[430px] mx-auto min-h-screen flex flex-col items-center justify-center text-center px-8 bg-gradient-to-b from-[#313648] to-[#151E33]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-15 bg-no-repeat bg-top" style={{ backgroundImage: "url('/design/lesson-hero.png')", backgroundSize: '100% auto' }} />
      <div role="alert" className="relative z-10 flex flex-col items-center">
        <div className="relative w-40 h-40 rounded-full bg-[#573F45] flex items-center justify-center">
          <Globe className="w-16 h-16 text-[#EADFC9]" strokeWidth={1.75} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute block h-1.5 w-24 rounded-full bg-[#D98E4F]"
            style={{ transform: 'rotate(-45deg)' }}
          />
        </div>

        <h1 className="text-2xl font-extrabold text-white mt-8">
          {copy.headline}
        </h1>

        <p className="text-base font-medium text-slate-300 mt-3 max-w-xs">
          {copy.subtitle}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-10 rounded-full bg-[#D98E4F] text-[#1A2332] font-extrabold text-lg px-12 py-4 shadow-lg inline-flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <RefreshCw className="w-5 h-5" aria-hidden="true" />
          <span>{copy.retryLabel}</span>
        </button>

        <p className="mt-6 text-sm text-slate-500">
          {copy.footnote}
        </p>
      </div>
    </div>
  );
};
