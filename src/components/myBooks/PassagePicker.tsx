import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { ImportedBook } from '../../types';
import { PdfDocumentLike, getPageBlocks } from '../../services/myBooks/pdfService';
import { BookChapter, findChapters, joinSelected } from '../../services/myBooks/passages';
import { requestStudyPage } from '../../services/myBooks/studyPageService';
import { useApp } from '../../context/AppContext';

const T = {
  ar: {
    title: 'اختاري الفقرات', hint: 'علّمي الفقرة أو الفقرات اللي عايزة نور تشرحها. بتتبعت الفقرات المعلّمة بس، كنص.',
    none: 'الصفحة دي صورة مفيهاش نص نقدر نختار منه. استخدمي اختيار الصفحات بدل كده.', loading: 'بحضّر النص…',
    explain: 'اشرحي الفقرات المعلّمة', busy: 'جاري التحضير…', close: 'إغلاق', unavailable: 'نور مش متاحة دلوقتي.',
    chTitle: 'الفصول', chOutline: 'من فهرس الملف نفسه.', chInferred: 'مستنتجة من عناوين في الصفحات، ممكن تكون ناقصة أو مش دقيقة.',
    chNone: 'مفيش فهرس في الملف ومش لاقية عناوين واضحة. استخدمي أرقام الصفحات.', page: 'ص',
  },
  fr: {
    title: 'Choisir des passages', hint: "Coche les passages que Noor doit expliquer. Seuls les passages cochés sont envoyés, en texte.",
    none: "Cette page est une image sans texte à sélectionner. Utilise plutôt le choix de pages.", loading: 'Préparation du texte…',
    explain: 'Expliquer les passages cochés', busy: 'Préparation…', close: 'Fermer', unavailable: "Noor n'est pas disponible pour le moment.",
    chTitle: 'Chapitres', chOutline: 'Tirés de la table des matières du fichier.', chInferred: 'Déduits des titres trouvés dans les pages, peut-être incomplets ou inexacts.',
    chNone: "Pas de table des matières et aucun titre clair. Utilise les numéros de page.", page: 'p.',
  },
  en: {
    title: 'Choose passages', hint: 'Tick the passages Noor should explain. Only the ticked passages are sent, as text.',
    none: 'This page is an image with no text to pick from. Use the page range instead.', loading: 'Preparing the text…',
    explain: 'Explain the ticked passages', busy: 'Preparing…', close: 'Close', unavailable: "Noor isn't available right now.",
    chTitle: 'Chapters', chOutline: "From the file's own table of contents.", chInferred: 'Inferred from heading-like lines on the pages, possibly incomplete or wrong.',
    chNone: 'No table of contents and no clear headings found. Use page numbers.', page: 'p.',
  },
} as const;

const shell = 'fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center';
const card = 'w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-5 space-y-3 max-h-[88vh] overflow-y-auto';

export const PassageSheet: React.FC<{ book: ImportedBook; pdfDoc: PdfDocumentLike; pageIndex: number; onClose: () => void }> = ({ book, pdfDoc, pageIndex, onClose }) => {
  const { language, student } = useApp();
  const t = T[language === 'fr' ? 'fr' : language === 'en' ? 'en' : 'ar'];
  const [blocks, setBlocks] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [degraded, setDegraded] = useState(false);

  useEffect(() => {
    let off = false;
    void getPageBlocks(pdfDoc, pageIndex).then((b) => { if (!off) setBlocks(b); }).catch(() => { if (!off) setBlocks([]); });
    return () => { off = true; };
  }, [pdfDoc, pageIndex]);

  const ask = async () => {
    setBusy(true);
    try {
      const r = await requestStudyPage({
        book, pageNumber: pageIndex, mode: 'explain', language,
        studentName: student?.name, addressForm: student?.addressForm, pdfDoc,
        selectedText: joinSelected(blocks || [], picked),
      });
      setReply(r.reply || null);
      setDegraded(Boolean(r.degraded));
    } finally { setBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t.title} className={shell} onClick={onClose}>
      <div className={card} onClick={(e) => e.stopPropagation()} dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">{t.title} · {t.page} {pageIndex}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>
        {blocks === null ? (
          <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" />{t.loading}</div>
        ) : blocks.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.none}</p>
        ) : (
          <>
            <p className="text-xs text-slate-600 dark:text-slate-300">{t.hint}</p>
            <div className="space-y-2" data-testid="passage-blocks">
              {blocks.map((b, i) => {
                const on = picked.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked(on ? picked.filter((x) => x !== i) : [...picked, i])}
                    className={`w-full text-start p-3 rounded-2xl text-sm leading-relaxed border-2 ${on ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    {b.length > 400 ? b.slice(0, 400) + '…' : b}
                  </button>
                );
              })}
            </div>
            <button type="button" disabled={busy || picked.length === 0} onClick={() => void ask()} className="w-full py-3 rounded-2xl bg-indigo-600 text-white text-sm font-black disabled:opacity-40">
              {busy ? t.busy : t.explain}
            </button>
          </>
        )}
        {reply && <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-sm whitespace-pre-wrap">{reply}</div>}
        {degraded && <p className="text-[11px] text-amber-700 dark:text-amber-400">{t.unavailable}</p>}
      </div>
    </div>
  );
};

export const ChaptersSheet: React.FC<{ pdfDoc: PdfDocumentLike; onGo: (page: number) => void; onClose: () => void }> = ({ pdfDoc, onGo, onClose }) => {
  const { language } = useApp();
  const t = T[language === 'fr' ? 'fr' : language === 'en' ? 'en' : 'ar'];
  const [chapters, setChapters] = useState<BookChapter[] | null>(null);
  useEffect(() => {
    let off = false;
    void findChapters(pdfDoc, (n) => getPageBlocks(pdfDoc, n).catch(() => [])).then((c) => { if (!off) setChapters(c); });
    return () => { off = true; };
  }, [pdfDoc]);
  const inferred = chapters?.some((c) => c.source === 'inferred');
  return (
    <div role="dialog" aria-modal="true" aria-label={t.chTitle} className={shell} onClick={onClose}>
      <div className={card} onClick={(e) => e.stopPropagation()} dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">{t.chTitle}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><X className="w-4 h-4" /></button>
        </div>
        {chapters === null ? (
          <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" />{t.loading}</div>
        ) : chapters.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.chNone}</p>
        ) : (
          <>
            <p className="text-xs text-slate-600 dark:text-slate-300">{inferred ? t.chInferred : t.chOutline}</p>
            <div className="space-y-2">
              {chapters.map((c, i) => (
                <button key={i} type="button" onClick={() => { onGo(c.page); onClose(); }} className="w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-start">
                  <span className="min-w-0 break-words">{c.title}</span>
                  <span className="shrink-0 text-xs text-slate-500">{t.page} {c.page}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
