/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationTab } from '../../types';
import { Home, BookOpen, Play, User } from 'lucide-react';

interface BottomNavProps {
  /**
   * On the feed the nav floats over the reel as a translucent overlay instead
   * of sitting in the layout, so the reel can own the full viewport.
   */
  overlay?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ overlay = false }) => {
  const { activeTab, setActiveTab, language } = useApp();
  const isArabic = language === 'ar';
  const isFrench = language === 'fr';

  const navItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: isArabic ? 'الرئيسية' : isFrench ? 'Accueil' : 'Home', icon: <Home className="w-6 h-6" strokeWidth={2} /> },
    { id: 'learn', label: isArabic ? 'مكتبتي' : isFrench ? 'Biblio' : 'Library', icon: <BookOpen className="w-6 h-6" strokeWidth={2} /> },
    { id: 'feed', label: isArabic ? 'فيديوهات' : isFrench ? 'Feed' : 'Feed', icon: <Play className="w-6 h-6" strokeWidth={2} /> },
    { id: 'profile', label: isArabic ? 'حسابي' : isFrench ? 'Profil' : 'Profile', icon: <User className="w-6 h-6" strokeWidth={2} /> },
  ];

  return (
    <nav
      className={`${overlay ? 'fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-lg' : 'sticky bottom-0'} z-40 safe-bottom`}
      style={{ backgroundColor: '#1B120C', borderTop: '1px solid rgba(231,214,180,0.14)' }}
    >
      <div className="max-w-lg mx-auto grid grid-cols-4" style={{ backgroundColor: '#1B120C' }}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center justify-center pt-2.5 pb-2 min-h-[60px] transition-colors cursor-pointer"
              style={{ color: isActive ? '#D98E4F' : '#8E9AB8', backgroundColor: 'transparent' }}
            >
              {item.icon}
              <span className="text-xs font-bold tracking-tight mt-1 leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
