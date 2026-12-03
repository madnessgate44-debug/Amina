/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { KnowledgeMap } from '../mastery/KnowledgeMap';
import { Badge } from '../common/Badge';
import { formatMasteryView } from '../../services/mastery/masteryEngine';
import { curriculumService } from '../../services/curriculum/curriculumService';
import {
  TrendingUp,
  Download,
  Calendar,
  Sparkles,
  Award,
  ShieldCheck,
  Compass,
  CheckCircle2,
  Clock,
  Layers,
  Heart,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { localDateStr } from '../../utils/time';
import { tr } from '../../i18n/frFallback';

export const ProgressScreen: React.FC = () => {
  const {
    student,
    language,
    masteryRecords,
    gamification,
    missionsForToday,
    currentDayRecord,
    exportProgressData,
    t,
  } = useApp();

  const isAr = language === 'ar';
  const flatConcepts = useMemo(() => curriculumService.getFlatConcepts(), []);
  const conceptMap = useMemo(() => new Map(flatConcepts.map((c) => [c.id, c])), [flatConcepts]);

  const [showKnowledgeMapFull, setShowKnowledgeMapFull] = useState<boolean>(true);

  // 1. Summary counters (mastered / learning / needs_review / unstarted)
  const stats = useMemo(() => {
    let mastered = 0;
    let learning = 0;
    let needsReview = 0;
    let unstarted = 0;

    for (const c of flatConcepts) {
      const rec = masteryRecords[c.id];
      const view = formatMasteryView(rec, language);
      if (!view.hasEvidence) unstarted++;
      else if (view.threshold === 'mastered') mastered++;
      else if (view.threshold === 'needs_review') needsReview++;
      else if (view.threshold === 'learning') learning++;
    }

    return { mastered, learning, needsReview, unstarted };
  }, [flatConcepts, masteryRecords, language]);

  // 2. Strengths: Top 5 concepts by score × confidence
  const strengths = useMemo(() => {
    const list: Array<{
      conceptId: string;
      nameAr: string;
      nameEn: string;
      subject: string;
      metric: number;
      score: number;
      confidenceBand: string;
    }> = [];

    for (const c of flatConcepts) {
      const rec = masteryRecords[c.id];
      if (rec && rec.evidenceCount > 0) {
        const view = formatMasteryView(rec, language);
        const metric = rec.score * rec.confidence;
        const subjName = c.subjectId === 'subj_math'
          ? (isAr ? 'الرياضيات' : tr(language, 'Mathematics'))
          : c.subjectId === 'subj_arabic'
          ? (isAr ? 'اللغة العربية' : tr(language, 'Arabic'))
          : (isAr ? 'العلوم' : tr(language, 'Science'));

        list.push({
          conceptId: c.id,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          subject: subjName,
          metric,
          score: Math.round(rec.score * 100),
          confidenceBand: view.compositeLabel,
        });
      }
    }

    return list.sort((a, b) => b.metric - a.metric).slice(0, 5);
  }, [flatConcepts, masteryRecords, language, isAr]);

  // 3. Growth areas: Bottom 5 concepts with evidence (where support is most beneficial)
  const growthAreas = useMemo(() => {
    const list: Array<{
      conceptId: string;
      nameAr: string;
      nameEn: string;
      subject: string;
      score: number;
      confidenceBand: string;
    }> = [];

    for (const c of flatConcepts) {
      const rec = masteryRecords[c.id];
      if (rec && rec.evidenceCount > 0) {
        const view = formatMasteryView(rec, language);
        const subjName = c.subjectId === 'subj_math'
          ? (isAr ? 'الرياضيات' : tr(language, 'Mathematics'))
          : c.subjectId === 'subj_arabic'
          ? (isAr ? 'اللغة العربية' : tr(language, 'Arabic'))
          : (isAr ? 'العلوم' : tr(language, 'Science'));

        list.push({
          conceptId: c.id,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          subject: subjName,
          score: Math.round(rec.score * 100),
          confidenceBand: view.compositeLabel,
        });
      }
    }

    return list.sort((a, b) => a.score - b.score).slice(0, 5);
  }, [flatConcepts, masteryRecords, language, isAr]);

  // 4. Streak-free progress data: Minutes studied per day (last 14 days) & Concepts touched per day
  const dailyActivity = useMemo(() => {
    const days: Array<{
      dateStr: string;
      displayLabel: string;
      minutes: number;
      conceptsTouched: number;
    }> = [];

    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
      const dateStr = localDateStr(d);
      const displayLabel = d.toLocaleDateString(isAr ? 'ar-EG' : language === 'fr' ? 'fr-FR' : 'en-US', {
        weekday: 'narrow',
        day: 'numeric',
      });

      // Real activity only: a concept counts on the day of its last mastery update (the app
      // does not store study minutes, so none are shown). Completed missions add to today.
      let conceptsTouched = Object.values(masteryRecords).filter((r: any) => r && r.evidenceCount > 0 && r.lastUpdated && localDateStr(new Date(r.lastUpdated)) === dateStr).length;
      if (i === 0) conceptsTouched += missionsForToday.filter((m) => m.status === 'completed').length;
      const minutes = conceptsTouched;

      days.push({ dateStr, displayLabel, minutes, conceptsTouched });
    }

    return days;
  }, [isAr, missionsForToday, masteryRecords]);
  const activeDays14 = dailyActivity.filter((d) => d.conceptsTouched > 0).length;

  const maxMinutes = Math.max(3, ...dailyActivity.map((d) => d.minutes));

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-5 max-w-lg mx-auto w-full pb-24 space-y-4">
      {/* Noor-led header: her own words, no ranking. */}
      <div className="relative overflow-hidden rounded-[1.25rem] border border-[#EADFC9] bg-[#FBF4E6] min-h-[116px]" dir={isAr ? 'rtl' : 'ltr'}>
        <img src="/noor/cut/normal.png" alt={isAr ? 'نور' : 'Miss Noor'} draggable={false} className="absolute bottom-0 end-0 h-[124px] w-auto max-w-none" style={{ transform: isAr ? 'translateX(-4px)' : 'translateX(4px)' }} />
        <div className="relative p-4 pe-[116px] space-y-1.5">
          <h1 className="text-[17px] font-extrabold text-[#12403F]">{isAr ? 'لوحة التقدم والإنجاز الفردي' : tr(language, 'Personal Progress & Mastery')}</h1>
          <p className="text-[13px] font-bold text-[#12403F] leading-snug" lang={isAr ? 'ar' : 'fr'}>{isAr ? 'دي رحلتك إنتي، بالراحة.' : language === 'fr' ? 'Voilà où tu en es. À ton rythme.' : 'Here is where you are. At your own pace.'}</p>
          <p className="text-[11px] text-[#5E7A76] leading-snug">{isAr ? 'متابعة مسارك الخاص دون مقارنات أو تصنيفات تنافسية.' : tr(language, 'Track your personal learning trajectory without competitive peer rankings.')}</p>
          <div><button
          type="button"
          onClick={exportProgressData}
          title={isAr ? 'تصدير البيانات بصيغة JSON' : tr(language, 'Export Data (JSON)')}
          className="relative mt-1 p-2 self-start rounded-xl bg-white/80 text-[#12403F] text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">{isAr ? 'تصدير' : tr(language, 'Export')}</span>
        </button></div>
        </div>
        
      </div>

      {/* SECTION B: SUMMARY COUNTERS */}
      <div className="grid grid-cols-4 gap-2">
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-center">
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block font-bold">
            {isAr ? 'متقن' : tr(language, 'Mastered')}
          </span>
          <span className="text-lg font-black text-emerald-900 dark:text-emerald-100">
            {stats.mastered}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 text-center">
          <span className="text-[10px] text-indigo-700 dark:text-indigo-300 block font-bold">
            {isAr ? 'قيد التعلم' : tr(language, 'Learning')}
          </span>
          <span className="text-lg font-black text-indigo-900 dark:text-indigo-100">
            {stats.learning}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/40 text-center">
          <span className="text-[10px] text-amber-700 dark:text-amber-300 block font-bold">
            {isAr ? 'يحتاج دعم' : tr(language, 'Needs Review')}
          </span>
          <span className="text-lg font-black text-amber-900 dark:text-amber-100">
            {stats.needsReview}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-center">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">
            {isAr ? 'لم يبدأ' : tr(language, 'Unstarted')}
          </span>
          <span className="text-lg font-black text-slate-800 dark:text-slate-200">
            {stats.unstarted}
          </span>
        </div>
      </div>

      {/* SECTION F: STREAK-FREE PROGRESS CHART (NO STREAK PRESSURE) */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {isAr ? 'نشاط التعلم (آخر 14 يوماً)' : (language === 'fr' ? 'Activité d’apprentissage (14 derniers jours)' : 'Learning activity (last 14 days)')}
            </h3>
          </div>
          <span className="text-[10px] text-slate-500 font-medium">
            {isAr ? 'بدون ضغط السلاسل' : tr(language, 'Zero pressure')}
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="h-28 flex items-end justify-between gap-1 pt-4 pb-1 px-1 border-b border-slate-100 dark:border-slate-800">
          {dailyActivity.map((day, idx) => {
            const heightPercent = Math.max(12, Math.round((day.minutes / maxMinutes) * 100));
            const hasActivity = day.minutes > 0;

            return (
              <div
                key={day.dateStr}
                className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group relative"
              >
                {/* Tooltip */}
                <div className="absolute -top-7 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-slate-900 text-white text-[9px] py-0.5 px-1.5 rounded-md whitespace-nowrap z-20 font-mono">
                  {day.conceptsTouched} {isAr ? 'نشاط' : language === 'fr' ? 'activité(s)' : 'activity'}
                </div>

                <div
                  className={`w-full max-w-[14px] rounded-t-md transition-all ${
                    hasActivity
                      ? 'bg-indigo-600'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                  style={{ height: hasActivity ? `${heightPercent}%` : '4px' }}
                />
                <span className="text-[8px] text-slate-500 truncate text-center">
                  {day.displayLabel}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-[10px] leading-snug text-[#5E7A76]">{isAr ? 'العدّ = مفهوم اتحدّث له مستوى + مهمة خلصت. بيعرض آخر نشاط محفوظ بس، وممكن ميظهرش تمرين أقدم.' : language === 'fr' ? 'Chaque barre compte les notions mises à jour et les missions terminées ce jour-là. Seule la dernière activité enregistrée est conservée : un entraînement plus ancien peut manquer.' : 'Each bar counts concepts updated and missions finished that day. Only the latest saved activity is kept, so earlier practice may be missing.'}</p>

        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
          <span>{isAr ? 'الهدف: الاستمرارية المريحة والتعلم المستدام.' : tr(language, 'Goal: Sustainable learning at your own pace.')}</span>
          <span className="font-bold text-indigo-600">
            {activeDays14} {isAr ? (activeDays14 === 1 ? 'يوم فيه نشاط من آخر 14' : 'أيام فيها نشاط من آخر 14') : language === 'fr' ? (activeDays14 < 2 ? 'jour avec activité sur 14' : 'jours avec activité sur 14') : 'days with activity in the last 14'}
          </span>
        </div>
      </div>

      {/* SECTION D & E: STRENGTHS & GROWTH AREAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Top 5 Strengths */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {isAr ? 'أبرز نقاط القوة (أعلى 5)' : tr(language, 'Top Strengths (Top 5)')}
            </h4>
          </div>

          {strengths.length === 0 ? (
            <p className="text-[11px] text-slate-500 py-2">
              {isAr ? 'ابدأ بحل بعض التمارين لتظهر نقاط قوتك هنا.' : tr(language, 'Complete some exercises to surface your strengths.')}
            </p>
          ) : (
            <div className="space-y-1.5">
              {strengths.map((s, idx) => (
                <div
                  key={s.conceptId}
                  className="p-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2 rtl:pl-2 rtl:pr-0">
                    <span className="font-bold text-slate-900 dark:text-slate-100 block truncate">
                      {isAr ? s.nameAr : language === 'fr' ? curriculumService.getConceptNameFr(s.conceptId, s.nameEn) : s.nameEn}
                    </span>
                    <span className="text-[9px] text-emerald-700 dark:text-emerald-400">
                      {s.subject}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md text-emerald-700 dark:text-emerald-300 shrink-0">
                    {s.confidenceBand}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Growth Areas (Support Needed) */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {isAr ? 'فرص الدعم والتطوير' : tr(language, 'Growth Areas (Support)')}
            </h4>
          </div>

          {growthAreas.length === 0 ? (
            <p className="text-[11px] text-slate-500 py-2">
              {isAr ? 'كافة المفاهيم المدروسة تسير بإتقان ممتاز.' : tr(language, 'All concepts with evidence are in great standing.')}
            </p>
          ) : (
            <div className="space-y-1.5">
              {growthAreas.map((g, idx) => (
                <div
                  key={g.conceptId}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2 rtl:pl-2 rtl:pr-0">
                    <span className="font-bold text-slate-900 dark:text-slate-100 block truncate">
                      {isAr ? g.nameAr : language === 'fr' ? curriculumService.getConceptNameFr(g.conceptId, g.nameEn) : g.nameEn}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {g.subject}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md text-indigo-600 dark:text-indigo-400 shrink-0">
                    {g.confidenceBand}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION A: KNOWLEDGE MAP (FULL TREE WITH BANDS) */}
      <div className="space-y-2 pt-2">
        <button
          type="button"
          onClick={() => setShowKnowledgeMapFull(!showKnowledgeMapFull)}
          className="w-full flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
        >
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>{isAr ? `خريطة المعرفة والمنهج التفصيلية (${flatConcepts.length} مفهوماً)` : language === 'fr' ? `Carte complète des savoirs (${flatConcepts.length} notions)` : `Full Knowledge Map Tree (${flatConcepts.length} Concepts)`}</span>
          </div>
          {showKnowledgeMapFull ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>

        {showKnowledgeMapFull && (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
            <KnowledgeMap />
          </div>
        )}
      </div>
    </div>
  );
};
