// src/components/splash/SplashScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../../context/AppContext';

interface SplashScreenProps {
  onDismissed: () => void;
}

const DISMISS_DURATION_MS = 250;
const AUTO_DISMISS_MS = 3000;

/**
 * The cover is the same sheet of paper the lessons are drawn on, with her name hand-lettered in
 * pencil: the torn page on the wooden table, a crayon sun and cloud. One file for every language
 * for now; the map stays so a per-language cover can drop in with only a path change. The portrait
 * covers (splash-ar/en/fr.png) stay in the repo untouched.
 */
const COVERS: Record<string, string> = {
  ar: '/design/splash-cover.webp',
  fr: '/design/splash-cover.webp',
  en: '/design/splash-cover.webp',
};

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismissed }) => {
  const { language } = useApp();
  const [isClosing, setIsClosing] = useState(false);

  const imageSrc = COVERS[language] ?? COVERS.en;

  const triggerDismiss = useCallback(() => {
    setIsClosing((prev) => (prev ? prev : true));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      triggerDismiss();
    }, AUTO_DISMISS_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [triggerDismiss]);

  useEffect(() => {
    if (!isClosing) {
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      onDismissed();
    }, DISMISS_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
    };
  }, [isClosing, onDismissed]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      triggerDismiss();
    }
  };

  return (
    <button
      type="button"
      onClick={triggerDismiss}
      onKeyDown={handleKeyDown}
      aria-label="Mademoiselle Noor"
      className={`absolute inset-0 z-50 w-full h-full block p-0 m-0 border-0 bg-transparent cursor-pointer focus:outline-none transition-opacity duration-250 ease-out ${
        isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <img
        src={imageSrc}
        alt="Mademoiselle Noor"
        className="w-full h-full object-cover object-center select-none"
      />
    </button>
  );
};
