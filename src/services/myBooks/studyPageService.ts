/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Talks to `/api/study-page` for the one page the learner is studying.
 *
 * This is the only place in "My Books" that sends anything to the server, and
 * what it sends is bounded by `resolveStudiedPage`: the page's extracted text,
 * or that one page's image. The book file, the cover and every other page stay
 * on the device.
 */

import { aiRoutesEnabled } from '../../utils/aiGate';
import { ImportedBook } from '../../types';
import { resolveStudiedPage } from './pageContent';
import { PdfDocumentLike } from './pdfService';
import { shrinkImageDataUrl } from '../upload/payloadLimits';

export interface StudyPageCard {
  question: string;
  answer: string;
}

export interface StudyPageResult {
  reply?: string;
  cards: StudyPageCard[];
  pageNumber: number;
  degraded?: boolean;
}

export interface StudyPageRequest {
  book: ImportedBook;
  pageNumber: number;
  mode: 'explain' | 'train';
  question?: string;
  language: string;
  grade?: string;
  studentName?: string;
  addressForm?: string;
  /** Overridable for tests. */
  pdfDoc?: PdfDocumentLike;
  fetchImpl?: typeof fetch;
  /** Learner-selected passage text. When set, only this text (not the whole page) is sent. */
  selectedText?: string;
}

/** True when the resolved payload is a page image rather than extracted text. */
export interface StudyPagePayloadSummary {
  pageNumber: number;
  usedText: boolean;
  usedImage: boolean;
}

/**
 * Sends the studied page and returns Noor's reply or practice cards.
 *
 * Returns a `degraded` result when the page cannot be resolved or the network
 * fails, so the reader can stay a plain viewer instead of showing an error.
 */
export async function requestStudyPage(req: StudyPageRequest): Promise<StudyPageResult> {
  const selected = req.selectedText?.trim();
  const content = selected
    ? { pageNumber: req.pageNumber, text: selected.slice(0, 3000) }
    : await resolveStudiedPage({
        book: req.book,
        pageNumber: req.pageNumber,
        pdfDoc: req.pdfDoc,
      });

  if (!content) {
    return { cards: [], pageNumber: req.pageNumber, degraded: true };
  }

  // Client-side guard: while AI explanation is off (the default in this prototype), build
  // nothing and send nothing. The server also refuses, but that is after the bytes would
  // already have left the browser. Tests inject fetchImpl and are unaffected.
  if (!req.fetchImpl && !aiRoutesEnabled()) {
    return { cards: [], pageNumber: content.pageNumber, degraded: true };
  }

  const body: Record<string, unknown> = {
    pageNumber: content.pageNumber,
    mode: req.mode,
    language: req.language,
    grade: req.grade || 'Grade 5',
    studentName: req.studentName,
    addressForm: req.addressForm,
    bookTitle: req.book.title,
    subject: req.book.subject,
  };
  if (content.text) body.pageText = content.text;
  // A scanned page can be several MB; the host rejects bodies over ~4.5 MB, so
  // shrink it on the device before sending.
  if (content.imageDataUrl) body.imageBase64 = await shrinkImageDataUrl(content.imageDataUrl);
  if (req.question) body.question = req.question;

  const doFetch = req.fetchImpl ?? fetch;
  try {
    const res = await doFetch('/api/study-page', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return {
      reply: data?.reply,
      cards: Array.isArray(data?.cards) ? data.cards : [],
      pageNumber: content.pageNumber,
      degraded: Boolean(data?.degraded),
    };
  } catch {
    return { cards: [], pageNumber: content.pageNumber, degraded: true };
  }
}

/** Describes what a request WOULD send, without sending it. Used by tests. */
export async function summarizeStudyPagePayload(req: {
  book: ImportedBook;
  pageNumber: number;
  pdfDoc?: PdfDocumentLike;
}): Promise<StudyPagePayloadSummary> {
  const content = await resolveStudiedPage({
    book: req.book,
    pageNumber: req.pageNumber,
    pdfDoc: req.pdfDoc,
  });
  return {
    pageNumber: content?.pageNumber ?? req.pageNumber,
    usedText: Boolean(content?.text),
    usedImage: Boolean(content?.imageDataUrl),
  };
}

/** Most pages one "passage" selection may cover. Each page is still sent on its own. */
export const MAX_PASSAGE_PAGES = 4;

/** Clamps a learner-chosen passage to valid pages, ordered, and at most MAX_PASSAGE_PAGES long. */
export function clampPassage(from: number, to: number, totalPages: number): { from: number; to: number } {
  const total = Math.max(1, totalPages);
  const a = Math.min(Math.max(1, Math.floor(from) || 1), total);
  const b = Math.min(Math.max(a, Math.floor(to) || a), total);
  return { from: a, to: Math.min(b, a + MAX_PASSAGE_PAGES - 1) };
}

/**
 * Explains a chosen passage (a page range). The privacy rule is unchanged: each
 * page goes to the server as its own single-page request, never the whole book.
 */
export async function requestStudyPassage(
  req: Omit<StudyPageRequest, 'pageNumber' | 'mode'> & { from: number; to: number; totalPages: number },
): Promise<{ parts: StudyPageResult[]; degraded: boolean }> {
  const total = req.totalPages;
  const { from, to } = clampPassage(req.from, req.to, total);
  const parts: StudyPageResult[] = [];
  for (let n = from; n <= to; n++) {
    parts.push(await requestStudyPage({ ...req, pageNumber: n, mode: 'explain' }));
  }
  return { parts, degraded: parts.some((x) => x.degraded) };
}
