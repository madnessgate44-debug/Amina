/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * One line, asked once, at the moment it first matters.
 *
 * The app opens on content now, so a child can meet Noor, open a lesson and
 * finish it without answering anything. The name is only needed for Noor to
 * address her, so it is asked after the first thing worth keeping has actually
 * been saved, in a single line that can be skipped. Skipping is remembered: it
 * is never asked again unless the profile is reset.
 *
 * It is a sheet, not a bar: it dims the screen behind it, because a question
 * floating over a lesson list reads as two screens printed on top of each
 * other. The bottom nav stays clear so the child can still leave.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

const SKIP_KEY = 'noor_name_ask_skipped_v1';

const readSkipped = (): boolean => {
  try {
    return window.localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
};

export const NameAsk: React.FC = () => {
  const { student, saveStudent, language, gamification, masteryRecords, currentDayRecord } = useApp();
  const isArabic = language === 'ar';
  const isFrench = language === 'fr';

  const [skipped, setSkipped] = useState(readSkipped);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);

  // "Something was saved": progress exists for this child, so the name is worth
  // keeping. A visit that has produced nothing yet is not a reason to ask.
  const hasSavedWork =
    (gamification?.xp ?? 0) > 0 ||
    Object.keys(masteryRecords || {}).length > 0 ||
    (currentDayRecord?.lessonsCovered?.length ?? 0) > 0;

  if (!student || skipped || student.name.trim() || !hasSavedWork) return null;

  const skip = () => {
    try {
      window.localStorage.setItem(SKIP_KEY, '1');
    } catch {
      // Storage blocked: the sheet simply stays until the profile has a name.
    }
    setSkipped(true);
  };

  const save = async () => {
    const name = value.trim();
    if (!name || saving) return;
    setSaving(true);
    try {
      await saveStudent({ ...student, name, updatedAt: new Date().toISOString() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-x-0 top-0 bottom-[4.4rem] z-50"
      dir={isArabic ? 'rtl' : 'ltr'}
      data-testid="name-ask"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[#0D0805]/65 backdrop-blur-[2px]" />
      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-md px-3 pb-2">
        <div className="rounded-[1.25rem] border border-[#E7D6B4]/35 bg-[#2A1A12] px-3.5 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/noor/cut/portrait.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2 ring-[#FFC478]/50"
            />
            <p className="min-w-0 flex-1 text-[13px] font-bold leading-snug text-[#F3E3C8]">
              {isArabic
                ? 'اسمك إيه؟ عشان نور تناديكي باسمك.'
                : isFrench
                ? 'Comment tu t’appelles ? Pour que Mlle Noor t’appelle par ton prénom.'
                : 'What is your name? So Miss Noor can call you by it.'}
            </p>
          </div>
          <form
            className="mt-2.5 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={isArabic ? 'اكتبي اسمك' : isFrench ? 'Ton prénom' : 'Your name'}
              aria-label={isArabic ? 'الاسم' : isFrench ? 'Prénom' : 'Name'}
              className="min-w-0 flex-1 rounded-xl border border-[#E7D6B4]/30 bg-[#FFF9EF] px-3 py-2.5 text-[13px] font-bold text-[#3A2A18] outline-none"
              maxLength={24}
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!value.trim() || saving}
              className="shrink-0 rounded-xl bg-[#D98E4F] px-3.5 py-2.5 text-[13px] font-black text-white disabled:opacity-50"
            >
              {isArabic ? 'تمام' : 'OK'}
            </button>
            <button
              type="button"
              onClick={skip}
              className="shrink-0 rounded-xl px-2 py-2.5 text-[12px] font-bold text-[#C9B79A]"
            >
              {isArabic ? 'بعدين' : isFrench ? 'Plus tard' : 'Later'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
