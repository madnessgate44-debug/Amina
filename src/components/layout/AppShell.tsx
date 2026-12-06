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
  // A demo link that names a lesson opens that lesson: no intro tap in the way.
  const lessonLink = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('lesson')
    : null;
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
      <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#3A2416] to-[#221610] flex flex-col items-center justify-center px-6 text-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
          style={{ backgroundImage: "url('/design/night-sky.png')" }}
        />
        <div className="relative z-10 flex flex-col items-center">
          {/* The cut carries her room behind the body, so she stands in that same
              room inside a rounded frame instead of a hard rectangle on a flat
              gradient. */}
          <div
            role="img"
            aria-label={isArabic ? 'مادموازيل نور — بتجهّز الدرس' : language === 'fr' ? 'Mlle Noor prépare la leçon' : 'Miss Noor is preparing the lesson'}
            className="relative mb-6 h-[15.5rem] w-[11.75rem] overflow-hidden rounded-[1.75rem] border border-[#E7D6B4]/25 shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
          >
            <img
              src="/noor/env/room.webp"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#3a2416]/25 via-[#5a3a22]/5 to-[#221610]/85"
            />
            <img
              src="/noor/cut/curious.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="noor-character__portrait noor-character--thinking absolute inset-x-0 bottom-0 mx-auto h-full w-auto object-contain object-bottom"
            />
          </div>
          <div aria-hidden="true" className="noor-loading-bar mb-6">
            <span />
          </div>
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

  const showSplash = !splashDismissed && !lessonLink;
  const showOnboarding = !student || !student.isOnboarded;

  // On the feed the reel is the whole screen: the header would steal 65px and
  // break the Instagram/TikTok feel. The bottom nav stays, floating as a
  // translucent overlay so the learner can still leave the feed.
  const isImmersive = !showOnboarding && activeTab === 'feed';

  return (
    <div className={`min-h-screen bg-[#1B120C] flex flex-col items-center text-slate-100${isImmersive || showSplash ? ' h-screen overflow-hidden' : ''}`}>
      <div className={`w-full max-w-md md:max-w-lg min-h-screen bg-[#221610] border-x border-white/5 shadow-2xl flex flex-col relative${isImmersive || showSplash ? ' h-screen overflow-hidden' : ''}`}>
        {showSplash ? (
          <SplashScreen onDismissed={handleSplashDismissed} />
        ) : (
          <>
            {!showOnboarding && !isImmersive && !['home','learn','profile'].includes(activeTab) && (
              <header className="sticky top-0 z-40 bg-[#221610]/90 backdrop-blur-xl border-b border-white/10 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[#D98E4F] text-[#1A2332] flex items-center justify-center shadow-md">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-black tracking-tight text-white">{t.app.name}</div>
                    <div className="text-xs text-slate-300">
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
