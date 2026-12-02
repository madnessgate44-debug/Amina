/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { isDevMode } from '../../utils/devMode';
import { useApp } from '../../context/AppContext';
import { ParentAuthModal } from '../parent/ParentAuthModal';
import { ParentDashboardModal } from '../parent/ParentDashboardModal';
import { DeveloperPanel } from '../settings/DeveloperPanel';
import {
  Pencil,
  Languages,
  Bell,
  Moon,
  Users,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Globe,
  LogOut,
  Shield,
  Award,
  Sparkles,
  Volume2,
  VolumeX,
  Download,
  Trash2,
  RotateCcw,
  Lock,
  Activity,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { tr } from '../../i18n/frFallback';

export const ProfileScreen: React.FC = () => {
  const {
    student,
    language,
    setLanguage,
    settings,
    toggleCompanionVoice,
    parentAccount,
    isParentModeActive,
    gamification,
    exportProgressData,
    resetProfile,
    clearAllData,
    t,
  } = useApp();

  const isAr = language === 'ar';
  const isFr = language === 'fr';

  const [showParentAuthModal, setShowParentAuthModal] = useState(false);
  const [showParentDashModal, setShowParentDashModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showDevPanel, setShowDevPanel] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [eveningModeEnabled, setEveningModeEnabled] = useState(true);
  const [showHelpInfo, setShowHelpInfo] = useState(false);
  const [showEditInfo, setShowEditInfo] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const isParentLinked = Boolean(parentAccount && parentAccount.isLinked);

  const studentName =
    student?.name || (isAr ? 'الطالب' : isFr ? 'Élève' : 'Student');
  const studentInitial = studentName.trim().charAt(0).toUpperCase() || 'N';

  const gData = gamification ? Object(gamification) : null;
  const sData = student ? Object(student) : null;

  const lessonsCount =
    (gData && typeof gData.lessonsCompleted === 'number'
      ? gData.lessonsCompleted
      : null) ??
    (sData && typeof sData.lessonsCompleted === 'number'
      ? sData.lessonsCompleted
      : null) ??
    24;

  const daysCount =
    (gData && typeof gData.streakDays === 'number' ? gData.streakDays : null) ??
    (gData && typeof gData.streak === 'number' ? gData.streak : null) ??
    (sData && typeof sData.streakDays === 'number' ? sData.streakDays : null) ??
    7;

  const storiesCount =
    (gData && typeof gData.storiesRead === 'number' ? gData.storiesRead : null) ??
    (sData && typeof sData.storiesRead === 'number' ? sData.storiesRead : null) ??
    12;

  const currentLanguageLabel = isAr
    ? 'العربية'
    : isFr
      ? 'Français'
      : 'English';

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  const handleCycleLanguage = () => {
    const nextLang =
      language === 'fr' ? 'en' : language === 'en' ? 'ar' : 'fr';
    setLanguage(nextLang);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportProgressData();
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = () => {
    triggerToast(
      isAr
        ? 'تم حفظ جلستك. لا يلزم تسجيل خروج آخر.'
        : isFr
          ? 'Votre session est enregistrée.'
          : 'Your session is saved.'
    );
  };

  const EndChevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen w-full bg-gradient-to-b from-[#313648] to-[#151E33] text-white"
    >
      <div className="flex-1 flex flex-col px-4 sm:px-5 pt-6 pb-24 max-w-lg mx-auto w-full space-y-4">
        {/* Page Title (No top app bar) */}
        <h1 className="text-3xl font-extrabold tracking-tight text-white px-1">
          {isAr ? 'حسابي' : isFr ? 'Profil' : 'Profile'}
        </h1>

        {/* Toast Feedback */}
        {toastMessage && (
          <div className="px-4 py-2.5 rounded-2xl bg-[#343038] border border-[#D98E4F]/40 text-xs font-semibold text-white shadow-md">
            {toastMessage}
          </div>
        )}

        {/* 1. Identity Card */}
        <div className="p-4 rounded-3xl bg-[#1D2A44] shadow-lg shadow-black/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-full bg-[#6B4A36] flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-inner">
                {studentInitial}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white truncate">
                  {studentName}
                </h2>
                <p className="text-sm text-slate-300 mt-0.5">
                  {isAr
                    ? '١٠ سنوات • خامسة ابتدائي'
                    : isFr
                      ? '10 ans • CM2'
                      : '10 years • Grade 5'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEditInfo((prev) => !prev)}
              aria-label={
                isAr ? 'تعديل الملف' : isFr ? 'Modifier le profil' : 'Edit profile'
              }
              className="p-2 rounded-xl hover:bg-white/5 active:scale-95 transition-all text-slate-300 cursor-pointer shrink-0"
            >
              <Pencil className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          {showEditInfo && (
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {isAr
                  ? 'يمكنك إعادة ضبط ملف الطالب من قسم الخصوصية أدناه.'
                  : isFr
                    ? 'Vous pouvez réinitialiser le profil élève dans Confidentialité ci-dessous.'
                    : 'You can reset the student profile in Privacy & Data below.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowEditInfo(false);
                  setShowResetConfirm(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#D98E4F]/20 text-[#D98E4F] font-semibold shrink-0 cursor-pointer"
              >
                {isAr ? 'إعادة ضبط' : isFr ? 'Réinitialiser' : 'Reset'}
              </button>
            </div>
          )}
        </div>

        {/* 2. Row of 3 Small Stat Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#1D2A44] flex flex-col items-center justify-center text-center shadow-md shadow-black/15">
            <span className="text-2xl font-extrabold text-[#D98E4F] leading-tight">
              {lessonsCount}
            </span>
            <span className="text-xs text-slate-300 mt-1 font-medium">
              {isAr ? 'دروس' : isFr ? 'leçons' : 'lessons'}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#1D2A44] flex flex-col items-center justify-center text-center shadow-md shadow-black/15">
            <span className="text-2xl font-extrabold text-[#D98E4F] leading-tight">
              {daysCount}
            </span>
            <span className="text-xs text-slate-300 mt-1 font-medium">
              {isAr ? 'أيام' : isFr ? 'jours' : 'days'}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#1D2A44] flex flex-col items-center justify-center text-center shadow-md shadow-black/15">
            <span className="text-2xl font-extrabold text-[#D98E4F] leading-tight">
              {storiesCount}
            </span>
            <span className="text-xs text-slate-300 mt-1 font-medium">
              {isAr ? 'قصص' : isFr ? 'histoires' : 'stories'}
            </span>
          </div>
        </div>

        {/* 3. Settings List Card */}
        <div className="rounded-3xl bg-[#1D2A44] divide-y divide-white/10 overflow-hidden shadow-lg shadow-black/20">
          {/* Row 1: App language */}
          <button
            type="button"
            onClick={handleCycleLanguage}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors text-start cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Languages className="w-4 h-4 text-[#D98E4F] shrink-0" />
              <span className="text-sm font-medium text-white truncate">
                {isAr
                  ? 'لغة التطبيق'
                  : isFr
                    ? "Langue de l'application"
                    : 'App language'}
              </span>
            </div>
            <span className="text-xs font-semibold text-slate-300 shrink-0">
              {currentLanguageLabel}
            </span>
          </button>

          {/* Row 2: Notifications */}
          <button
            type="button"
            onClick={() => setNotificationsEnabled((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors text-start cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Bell className="w-4 h-4 text-[#D98E4F] shrink-0" />
              <span className="text-sm font-medium text-white truncate">
                {isAr
                  ? 'الإشعارات'
                  : isFr
                    ? 'Notifications'
                    : 'Notifications'}
              </span>
            </div>
            <span className="text-xs font-semibold text-slate-300 shrink-0">
              {notificationsEnabled
                ? isAr
                  ? 'مفعّلة'
                  : isFr
                    ? 'Activées'
                    : 'On'
                : isAr
                  ? 'معطّلة'
                  : isFr
                    ? 'Désactivées'
                    : 'Off'}
            </span>
          </button>

          {/* Row 3: Evening reading mode */}
          <button
            type="button"
            onClick={() => setEveningModeEnabled((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors text-start cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Moon className="w-4 h-4 text-[#D98E4F] shrink-0" />
              <span className="text-sm font-medium text-white truncate">
                {isAr
                  ? 'وضع القراءة المسائي'
                  : isFr
                    ? 'Mode lecture du soir'
                    : 'Evening reading mode'}
              </span>
            </div>
            <span
              className={`text-xs font-semibold shrink-0 ${
                eveningModeEnabled ? 'text-slate-300' : 'text-slate-400 line-through'
              }`}
            >
              {isAr ? '٩:٠٠ م' : isFr ? '21 h 00' : '9:00 PM'}
            </span>
          </button>

          {/* Row 4: Parent area */}
          <button
            type="button"
            onClick={() => setShowParentAuthModal(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors text-start cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Users className="w-4 h-4 text-[#D98E4F] shrink-0" />
              <span className="text-sm font-medium text-white truncate">
                {isAr
                  ? 'منطقة الأهل'
                  : isFr
                    ? 'Espace parents'
                    : 'Parent area'}
              </span>
            </div>
            <EndChevron className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Row 5: Help & contact */}
          <button
            type="button"
            onClick={() => setShowHelpInfo((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/5 transition-colors text-start cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <HelpCircle className="w-4 h-4 text-[#D98E4F] shrink-0" />
              <span className="text-sm font-medium text-white truncate">
                {isAr
                  ? 'المساعدة والتواصل'
                  : isFr
                    ? 'Aide et contact'
                    : 'Help & contact'}
              </span>
            </div>
            <EndChevron className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {showHelpInfo && (
            <div className="px-4 py-3 bg-[#161E34] text-xs text-slate-300 leading-relaxed">
              {isAr
                ? 'نور رفيق تعليمي آمن للصف الخامس الابتدائي. للتواصل مع الدعم، راجع إعدادات منطقة الأهل.'
                : isFr
                  ? "Noor est un compagnon d'apprentissage sécurisé pour le CM2. Pour toute assistance, consultez l'Espace parents."
                  : 'Noor is a safe Grade 5 learning companion. For support options, check the Parent area.'}
            </div>
          )}
        </div>

        {/* 4. Info Banner */}
        <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
          <Globe className="w-4 h-4 text-slate-300 shrink-0" />
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr
              ? 'لغة واحدة في كل مرة. English • Français في الإعدادات.'
              : isFr
                ? 'Une seule langue à la fois. English • العربية dans Réglages.'
                : 'One language at a time. Français • العربية in Settings.'}
          </p>
        </div>

        {/* 5. Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-3.5 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/15 active:scale-99 text-red-400 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>
            {isAr
              ? 'تسجيل الخروج'
              : isFr
                ? 'Se déconnecter'
                : 'Log out'}
          </span>
        </button>

        {/* ===== EXISTING FEATURES BELOW (Restyled Dark) ===== */}

        {/* Gamification Level & XP */}
        {gamification && (
          <div className="hidden p-4 rounded-3xl bg-[#343038] border border-white/10 shadow-lg space-y-2.5">
            <div className="hidden flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D98E4F]" />
                <span>
                  {isAr
                    ? `المستوى ${gamification.level}`
                    : isFr
                      ? `Niveau ${gamification.level}`
                      : `Level ${gamification.level}`}
                </span>
              </span>
              <span className="text-[11px] text-slate-300 font-mono">
                {gamification.xp} XP (
                {isAr
                  ? `متبقي ${gamification.xpToNextLevel} للمستوى التالي`
                  : isFr
                    ? `${gamification.xpToNextLevel} XP avant le niveau suivant`
                    : `${gamification.xpToNextLevel} XP to next level`}
                )
              </span>
            </div>
            <div className="hidden w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#D98E4F] transition-all rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      10,
                      ((100 - gamification.xpToNextLevel) / 100) * 100
                    )
                  )}%`,
                }}
              />
            </div>
            {student?.curriculum && (
              <p className="text-[11px] text-slate-300 pt-0.5">
                {isAr
                  ? student.curriculum.replace(
                      'Girard French Track — Egyptian National + French Curriculum',
                      'المسار الفرنسي (جيرار): المنهج المصري + الفرنسي'
                    )
                  : isFr
                    ? student.curriculum.replace(
                        'Girard French Track — Egyptian National + French Curriculum',
                        'Parcours français Girard : programme égyptien + français'
                      )
                    : student.curriculum}
              </p>
            )}
          </div>
        )}

        {/* Forgiving Achievements & Badges */}
        {gamification && (
          <div className="hidden p-4 rounded-3xl bg-[#1D2A44] border border-white/10 shadow-lg space-y-3">
            <div className="hidden flex items-center justify-between">
              <div className="hidden flex items-center gap-2">
                <Award className="w-4 h-4 text-[#D98E4F]" />
                <h3 className="text-xs font-bold text-white">
                  {isAr
                    ? 'الأوسمة والإنجازات الفردية'
                    : tr(language, 'Personal Achievements')}
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {gamification.badges.filter((b) => b.unlockedAt).length} /{' '}
                {gamification.badges.length}
              </span>
            </div>

            <div className="hidden grid grid-cols-2 gap-2">
              {gamification.badges.map((b) => {
                const isUnlocked = Boolean(b.unlockedAt);
                return (
                  <div
                    key={b.id}
                    className={`p-2.5 rounded-2xl border transition-all flex items-start gap-2 ${
                      isUnlocked
                        ? 'bg-[#343038] border-[#D98E4F]/40 text-white'
                        : 'bg-[#161E34]/60 border-white/5 text-slate-400 opacity-65'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-xl shrink-0 ${
                        isUnlocked
                          ? 'bg-[#D98E4F] text-[#151E33]'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                    </div>
                    <div className="hidden min-w-0">
                      <span className="text-[11px] font-bold block truncate text-white">
                        {isAr ? b.titleAr : tr(language, b.titleEn)}
                      </span>
                      <span className="text-[10px] text-slate-300 leading-tight block line-clamp-2">
                        {isAr ? b.descriptionAr : tr(language, b.descriptionEn)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Parent Account Link / Switch to Parent View */}
        <div className="hidden p-4 rounded-3xl bg-[#1D2A44] border border-white/10 shadow-lg space-y-3">
          <div className="hidden flex items-center justify-between">
            <div className="hidden flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#D98E4F]" />
              <h3 className="text-xs font-bold text-white">
                {isAr
                  ? 'حساب ولي الأمر (إشراف آمن)'
                  : tr(language, 'Parent Account (Safe Summary)')}
              </h3>
            </div>
            {isParentLinked ? (
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-400/30">
                {isAr ? 'مرتبط' : tr(language, 'Linked')}
              </span>
            ) : (
              <span className="text-[10px] font-bold text-slate-300 bg-white/10 px-2 py-0.5 rounded-full">
                {isAr ? 'غير مرتبط' : tr(language, 'Not Linked')}
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-300 leading-relaxed">
            {isParentLinked
              ? isAr
                ? `تم ربط حساب ولي الأمر (${parentAccount?.parentEmail}). يطّلع ولي الأمر على ملخص الإنجاز الأسبوعي فقط دون التعدي على خصوصيتك أو محادثاتك الخاصة.`
                : isFr
                  ? `Lié au compte parent (${parentAccount?.parentEmail}). Le parent consulte uniquement les résumés hebdomadaires sans lire vos discussions privées.`
                  : `Linked with parent (${parentAccount?.parentEmail}). Parent views broad weekly summaries only without reading private chats.`
              : isAr
                ? 'يمكن لولي الأمر إنشاء حساب منفصل برمز PIN للاطلاع على ملخص الإنجازات الأسبوعية وتفضيلات وقت النوم.'
                : tr(
                    language,
                    'Parents can create a separate account with PIN to review weekly summaries and bedtime settings.'
                  )}
          </p>

          {isParentModeActive && (
            <p className="text-[11px] font-semibold text-[#D98E4F]">
              {isAr
                ? 'وضع ولي الأمر نشط حالياً.'
                : isFr
                  ? 'Le mode parent est actuellement actif.'
                  : 'Parent mode is currently active.'}
            </p>
          )}

          <div className="hidden pt-1">
            {isParentLinked ? (
              <button
                type="button"
                onClick={() => setShowParentAuthModal(true)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#343038] hover:bg-[#3e3942] text-white border border-white/10 active:scale-98 shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#D98E4F]" />
                <span>
                  {isAr
                    ? 'فتح لوحة ولي الأمر (أدخل PIN)'
                    : tr(language, 'Switch to Parent View (Enter PIN)')}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowParentAuthModal(true)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#D98E4F] hover:bg-[#c97e40] text-[#151E33] active:scale-98 shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? 'ربط وتفعيل حساب ولي الأمر الآن'
                    : tr(language, 'Link Parent Account Now')}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* App & Voice Preferences */}
        <div className="hidden p-4 rounded-3xl bg-[#1D2A44] border border-white/10 shadow-lg space-y-3">
          <h3 className="text-xs font-bold text-white">
            {isAr
              ? 'تفضيلات التطبيق والصوت'
              : tr(language, 'App & Voice Preferences')}
          </h3>

          <div className="hidden flex items-center justify-between text-xs pt-1 border-b border-white/10 pb-2.5">
            <div className="hidden flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#D98E4F]" />
              <span className="font-medium text-slate-300">
                {isAr ? 'لغة الواجهة' : tr(language, 'Interface Language')}
              </span>
            </div>
            <div className="hidden flex gap-1">
              <button
                type="button"
                onClick={() => setLanguage('ar')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  language === 'ar'
                    ? 'bg-[#D98E4F] text-[#151E33]'
                    : 'bg-[#161E34] text-slate-300'
                }`}
              >
                عربي
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#D98E4F] text-[#151E33]'
                    : 'bg-[#161E34] text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  language === 'fr'
                    ? 'bg-[#D98E4F] text-[#151E33]'
                    : 'bg-[#161E34] text-slate-300'
                }`}
              >
                FR
              </button>
            </div>
          </div>

          <div className="hidden flex items-center justify-between text-xs pt-1">
            <div className="hidden flex items-center gap-2">
              {settings.companionVoiceEnabled ? (
                <Volume2 className="w-4 h-4 text-[#D98E4F]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span className="font-medium text-slate-300">
                {isAr ? 'صوت الرفيق التعليمي' : tr(language, 'Companion Voice')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleCompanionVoice(!settings.companionVoiceEnabled)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                settings.companionVoiceEnabled
                  ? 'bg-[#D98E4F]/20 border-[#D98E4F]/50 text-[#D98E4F]'
                  : 'bg-[#161E34] border-white/10 text-slate-400'
              }`}
            >
              {settings.companionVoiceEnabled
                ? isAr
                  ? 'مفعل'
                  : tr(language, 'Enabled')
                : isAr
                  ? 'معطل'
                  : tr(language, 'Disabled')}
            </button>
          </div>
        </div>

        {/* Privacy, Export & Account Management */}
        <div className="hidden p-4 rounded-3xl bg-[#1D2A44] border border-white/10 shadow-lg space-y-3">
          <h3 className="text-xs font-bold text-white">
            {isAr
              ? 'الخصوصية وإدارة البيانات'
              : tr(language, 'Privacy & Data Controls')}
          </h3>

          {/* Export JSON */}
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExport}
            className="w-full p-2.5 rounded-xl bg-[#161E34] border border-white/10 hover:bg-white/5 text-xs font-bold text-slate-200 flex items-center justify-between transition-all cursor-pointer"
          >
            <div className="hidden flex items-center gap-2">
              <Download className="w-4 h-4 text-[#D98E4F]" />
              <span>
                {isAr
                  ? 'تصدير نسخة احتياطية شفافة (JSON)'
                  : tr(language, 'Export Transparent Data (JSON)')}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              {isExporting
                ? isAr
                  ? 'جارِ التصدير...'
                  : tr(language, 'Exporting...')
                : isAr
                  ? 'تحميل'
                  : tr(language, 'Download')}
            </span>
          </button>

          {/* Reset Profile */}
          {!showResetConfirm ? (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="w-full p-2.5 rounded-xl bg-[#161E34] border border-white/10 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#D98E4F]" />
              <span>
                {isAr
                  ? 'إعادة ضبط ملف الطالب والمقابلة'
                  : tr(language, 'Reset Student Profile & Interview')}
              </span>
            </button>
          ) : (
            <div className="hidden p-3 rounded-2xl bg-[#343038] border border-[#D98E4F]/40 space-y-2">
              <p className="text-xs text-white font-bold">
                {isAr
                  ? 'هل أنت متأكد من إعادة ضبط المقابلة؟'
                  : tr(
                      language,
                      'Are you sure you want to reset profile interview?'
                    )}
              </p>
              <div className="hidden flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-1.5 rounded-xl text-xs bg-[#161E34] text-slate-300 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await resetProfile();
                    setShowResetConfirm(false);
                  }}
                  className="flex-1 py-1.5 rounded-xl text-xs font-bold bg-[#D98E4F] text-[#151E33] cursor-pointer"
                >
                  {isAr ? 'تأكيد الإعادة' : tr(language, 'Confirm')}
                </button>
              </div>
            </div>
          )}

          {/* Delete All Data */}
          {!showClearConfirm ? (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="w-full p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400 hover:bg-red-500/15 flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {isAr
                  ? 'حذف كافة البيانات والحساب نهائياً'
                  : tr(language, 'Completely Purge All Data')}
              </span>
            </button>
          ) : (
            <div className="hidden p-3 rounded-2xl bg-red-950/50 border border-red-500/30 space-y-2">
              <p className="text-xs text-red-200 font-bold">
                {isAr
                  ? 'حذف شامل لا يمكن التراجع عنه لكل السجلات.'
                  : tr(
                      language,
                      'Permanent deletion of all local storage records.'
                    )}
              </p>
              <div className="hidden flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-1.5 rounded-xl text-xs bg-[#161E34] text-slate-300 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await clearAllData();
                    setShowClearConfirm(false);
                  }}
                  className="flex-1 py-1.5 rounded-xl text-xs font-bold bg-red-600 text-white cursor-pointer"
                >
                  {isAr ? 'حذف نهائي' : tr(language, 'Purge All')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Developer Panel (Hidden by default / Telemetry) */}
        <div className="hidden pt-1" hidden={!isDevMode()}>
          <button
            type="button"
            onClick={() => setShowDevPanel(!showDevPanel)}
            className="w-full py-2.5 px-3 rounded-2xl bg-[#161E34] border border-white/10 hover:bg-white/5 text-[11px] font-bold text-slate-400 flex items-center justify-between transition-all cursor-pointer"
          >
            <div className="hidden flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#D98E4F]" />
              <span>
                {isAr
                  ? 'أدوات المطور ومؤشرات الأداء والتكلفة (مخفية)'
                  : 'Developer Panel — Cost & Latency (Hidden)'}
              </span>
            </div>
            {showDevPanel ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showDevPanel && (
            <div className="hidden mt-2.5">
              <DeveloperPanel language={language} />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showParentAuthModal && (
        <ParentAuthModal
          onClose={() => setShowParentAuthModal(false)}
          onSuccess={() => {
            setShowParentAuthModal(false);
            setShowParentDashModal(true);
          }}
        />
      )}

      {showParentDashModal && (
        <ParentDashboardModal onClose={() => setShowParentDashModal(false)} />
      )}
    </div>
  );
};
