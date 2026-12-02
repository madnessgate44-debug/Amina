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
    { id: 'home', label: isArabic ? 'الرئيسية' : isFrench ? 'Accueil' : 'Home', icon: <Home className="w-5 h-5" strokeWidth={2} /> },
    { id: 'learn', label: isArabic ? 'مكتبتي' : isFrench ? 'Biblio' : 'Library', icon: <BookOpen className="w-5 h-5" strokeWidth={2} /> },
    { id: 'feed', label: isArabic ? 'فيديوهات' : isFrench ? 'Feed' : 'Feed', icon: <Play className="w-5 h-5" strokeWidth={2} /> },
    { id: 'profile', label: isArabic ? 'حسابي' : isFrench ? 'Profil' : 'Profile', icon: <User className="w-5 h-5" strokeWidth={2} /> },
  ];

  return (
    <nav className={`${overlay ? 'fixed bottom-2 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-lg' : 'sticky bottom-2'} z-40 px-3 safe-bottom pointer-events-none`}>
      <div className="max-w-lg mx-auto grid grid-cols-4 gap-1 rounded-[2rem] bg-slate-900 p-1.5 shadow-xl shadow-slate-950/30 pointer-events-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 min-h-[52px] rounded-[1.5rem] transition-all cursor-pointer ${
                isActive ? 'text-[#e8923e]' : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span className="text-xs font-black tracking-tight mt-0.5 leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
