/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HomeScreen } from '../home/HomeScreen';
import React, { useState, useCallback, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BottomNav } from './BottomNav';
import { ChildTopMenu } from './ChildTopMenu';
import { TimetableScreen } from '../timetable/TimetableScreen';
import { SettingsScreen } from '../settings/SettingsScreen';
import { CurriculumBrowser } from '../curriculum/CurriculumBrowser';
import { ReviewScreen } from '../review/ReviewScreen';
import { ProgressScreen } from '../progress/ProgressScreen';
import { ProfileScreen } from '../profile/ProfileScreen';
import { MissionsScreen } from '../missions/MissionsScreen';
import { CollectionsScreen } from '../collections/CollectionsScreen';
import { MyBooksScreen } from '../myBooks/MyBooksScreen';
import { OnboardingFlow } from '../onboarding/OnboardingFlow';
import { FeedScreen } from '../feed/FeedScreen';
import { VirtualTeacherClassroom } from '../teacher/VirtualTeacherClassroom';
import { SplashScreen } from '../splash/SplashScreen';
import { Sparkles } from 'lucide-react';
import { OfflineScreen } from './OfflineScreen';

export const AppShell: React.FC = () => {
  const {
    student,
    activeTab,
    isLoading,
    toastMessage,
    setLanguage,
    t,
    language,
  } = useApp();

  const [splashDismissed, setSplashDismissed] = useState(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' && navigator.onLine === false);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  const handleSplashDismissed = useCallback(() => {
    setSplashDismissed(true);
  }, []);

  const isArabic = language === 'ar';

  if (isLoading) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#313648] to-[#151E33] flex flex-col items-center justify-center px-6 text-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
          style={{ backgroundImage: "url('/design/night-sky.png')" }}
        />
        <div className="relative z-10 flex flex-col items-center">
          <img
            src="/noor/cut/portrait.png"
            alt="Noor"
            className="w-56 h-56 rounded-full ring-4 ring-white/80 object-cover object-top shadow-2xl mb-8"
          />
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-full border-4 border-white/15 border-t-[#D98E4F] animate-spin mb-6"
          />
          <p className="text-lg font-bold text-white mb-2">
            {isArabic
              ? 'أنسة نور بتجهّز الدرس...'
              : language === 'fr'
              ? 'Mlle Noor prépare la leçon...'
              : 'Miss Noor is preparing the lesson...'}
          </p>
          <p className="text-sm text-slate-300 font-medium mb-6">
            {isArabic
              ? 'ثواني قليلة كمان...'
              : language === 'fr'
              ? 'Encore quelques secondes...'
              : 'A few more seconds...'}
          </p>
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#D98E4F] animate-pulse" />
            <span
              className="w-2 h-2 rounded-full bg-white/20 animate-pulse"
              style={{ animationDelay: '200ms' }}
            />
            <span
              className="w-2 h-2 rounded-full bg-white/20 animate-pulse"
              style={{ animationDelay: '400ms' }}
            />
          </div>
        </div>
      </div>
    );
  }

  const showSplash = !splashDismissed;
  const showOnboarding = !student || !student.isOnboarded;

  // On the feed the reel is the whole screen: the header would steal 65px and
  // break the Instagram/TikTok feel. The bottom nav stays, floating as a
  // translucent overlay so the learner can still leave the feed.
  const isImmersive = !showOnboarding && activeTab === 'feed';

  return (
    <div className={`min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col items-center text-slate-900 dark:text-slate-100${isImmersive || showSplash ? ' h-screen overflow-hidden' : ''}`}>
      <div className={`w-full max-w-md md:max-w-lg min-h-screen bg-slate-50 dark:bg-slate-900 border-x border-slate-200/80 dark:border-slate-800 shadow-2xl flex flex-col relative${isImmersive || showSplash ? ' h-screen overflow-hidden' : ''}`}>
        {showSplash ? (
          <SplashScreen onDismissed={handleSplashDismissed} />
        ) : (
          <>
            {!showOnboarding && !isImmersive && !['home','learn','profile'].includes(activeTab) && (
              <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[#615bff] text-white flex items-center justify-center shadow-md">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-black tracking-tight">{t.app.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {student?.name || ''}
                    </div>
                  </div>
                </div>

                <ChildTopMenu />
              </header>
            )}

            {toastMessage && !showOnboarding && (
              <div
                role="status"
                aria-live="polite"
                className="mx-3 mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-xl border border-slate-700 shrink-0 min-w-0 flex items-center justify-center gap-2 text-center"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="min-w-0 break-words">{toastMessage}</span>
              </div>
            )}

            <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <div key={showOnboarding ? "onboarding" : activeTab} className={"flex min-h-0 flex-1 flex-col" + (isImmersive ? "" : " noor-screen-enter")}>
              {showOnboarding ? (
                <OnboardingFlow />
              ) : (
                <>
                  {activeTab === 'home' && <HomeScreen />}
                  {activeTab === 'feed' && (isOffline
                    ? <OfflineScreen language={language} onRetry={() => setIsOffline(typeof navigator !== 'undefined' && navigator.onLine === false)} />
                    : <FeedScreen />)}
                  {activeTab === 'learn' && <CurriculumBrowser />}
                  {activeTab === 'companion' && <VirtualTeacherClassroom />}
                  {activeTab === 'missions' && <MissionsScreen mode="missions" />}
                  {activeTab === 'homework' && <MissionsScreen mode="homework" />}
                  {activeTab === 'collections' && <CollectionsScreen />}
                  {activeTab === 'mybooks' && <MyBooksScreen />}
                  {activeTab === 'review' && <ReviewScreen />}
                  {activeTab === 'progress' && <ProgressScreen />}
                  {activeTab === 'timetable' && <TimetableScreen />}
                  {activeTab === 'profile' && <ProfileScreen />}
                  {activeTab === 'settings' && <SettingsScreen />}
                </>
              )}
              </div>
            </main>

            {!showOnboarding && <BottomNav overlay={isImmersive} />}
          </>
        )}
      </div>
    </div>
  );
};
