// src/components/splash/SplashScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../../context/AppContext';

interface SplashScreenProps {
  onDismissed: () => void;
}

const DISMISS_DURATION_MS = 250;
const AUTO_DISMISS_MS = 3000;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismissed }) => {
  const { language } = useApp();
  const [isClosing, setIsClosing] = useState(false);

  const imageSrc =
    language === 'ar'
      ? '/design/splash-ar.png'
      : language === 'fr'
      ? '/design/splash-fr.png'
      : '/design/splash-en.png';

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
