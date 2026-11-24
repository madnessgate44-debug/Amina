/**
 * Passage and chapter helpers for imported books.
 *
 * Everything here runs on the device. Only the passages the learner ticks are
 * ever sent, and only as text, together with the page number.
 */
import { PdfDocumentLike } from './pdfService';

export interface TextItemLike {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

/** Longest passage text that may be sent, in characters. */
export const MAX_SELECTED_CHARS = 3000;

/**
 * Splits a page's text items into paragraph-like blocks. A new block starts
 * when the vertical gap between two lines is clearly bigger than a line. When
 * the items carry no positions, lines are grouped by sentence ends instead.
 */
export function splitIntoBlocks(items: TextItemLike[]): string[] {
  const lines: { y: number | null; text: string }[] = [];
  let cur = '';
  let curY: number | null = null;
  const flush = () => {
    const t = cur.replace(/\s+/g, ' ').trim();
    if (t) lines.push({ y: curY, text: t });
    cur = '';
    curY = null;
  };
  for (const it of items) {
    const y = it.transform && it.transform.length >= 6 ? it.transform[5] : null;
    if (curY !== null && y !== null && Math.abs(y - curY) > 2) flush();
    if (curY === null) curY = y;
    cur += (cur ? ' ' : '') + (it.str || '');
    if (it.hasEOL) flush();
  }
  flush();
  if (lines.length === 0) return [];

  const gaps: number[] = [];
  for (let i = 1; i < lines.length; i++) {
    const a = lines[i - 1].y;
    const b = lines[i].y;
    if (a !== null && b !== null) gaps.push(Math.abs(a - b));
  }
  const sorted = [...gaps].sort((x, y) => x - y);
  const normal = sorted.length ? sorted[Math.floor((sorted.length - 1) / 4)] : 0;

  const blocks: string[] = [];
  let block = lines[0].text;
  for (let i = 1; i < lines.length; i++) {
    const gap = gaps[i - 1];
    const bigGap = normal > 0 && gap !== undefined && gap > normal * 1.6;
    const sentenceEnd = normal === 0 && /[.!?؟۔]$/.test(lines[i - 1].text);
    if (bigGap || sentenceEnd) {
      blocks.push(block);
      block = lines[i].text;
    } else {
      block += ' ' + lines[i].text;
    }
  }
  blocks.push(block);
  return blocks.filter((b) => b.length > 1);
}

/** Joins the ticked blocks (in page order) and bounds the length. */
export function joinSelected(blocks: string[], picked: number[]): string {
  return [...new Set(picked)]
    .sort((a, b) => a - b)
    .map((i) => blocks[i])
    .filter(Boolean)
    .join('\n\n')
    .slice(0, MAX_SELECTED_CHARS);
}

export interface BookChapter {
  title: string;
  page: number;
  /** 'outline' = the PDF's own table of contents. 'inferred' = guessed from heading-like lines. */
  source: 'outline' | 'inferred';
}

const HEADING = /^\s*(الوحدة|الدرس|الفصل|الباب|unit|chapter|lesson|unité|chapitre|leçon)(?=\s|[:.\-–]|$)[^\n]{0,70}/i;

/** Heading-like first lines of each page. These are guesses, so the UI must say "inferred". */
export function inferChaptersFromPages(pageBlocks: Array<{ page: number; blocks: string[] }>): BookChapter[] {
  const out: BookChapter[] = [];
  for (const { page, blocks } of pageBlocks) {
    const first = blocks.slice(0, 2).find((b) => HEADING.test(b));
    if (!first) continue;
    const m = first.match(HEADING);
    const title = (m ? m[0] : first).trim().slice(0, 70);
    if (!out.some((c) => c.title === title)) out.push({ title, page, source: 'inferred' });
  }
  return out;
}

/** The PDF's own outline, flattened one level, or [] when it has none. Never invents entries. */
export async function readOutlineChapters(doc: PdfDocumentLike): Promise<BookChapter[]> {
  if (!doc.getOutline || !doc.getPageIndex) return [];
  try {
    const outline = await doc.getOutline();
    if (!outline) return [];
    const result: BookChapter[] = [];
    for (const entry of outline) {
      let dest = entry.dest as unknown;
      if (typeof dest === 'string' && doc.getDestination) dest = await doc.getDestination(dest);
      if (!Array.isArray(dest) || !dest[0]) continue;
      const idx = await doc.getPageIndex(dest[0]);
      if (typeof idx === 'number' && idx >= 0 && entry.title) {
        result.push({ title: String(entry.title).trim().slice(0, 80), page: idx + 1, source: 'outline' });
      }
    }
    return result;
  } catch {
    return [];
  }
}

/** Outline first. Otherwise scan page text (bounded) and label the result as inferred. */
export async function findChapters(
  doc: PdfDocumentLike,
  readBlocks: (page: number) => Promise<string[]>,
  maxPagesToScan = 60,
): Promise<BookChapter[]> {
  const fromOutline = await readOutlineChapters(doc);
  if (fromOutline.length > 0) return fromOutline;
  const pages: Array<{ page: number; blocks: string[] }> = [];
  for (let n = 1; n <= Math.min(doc.numPages, maxPagesToScan); n++) {
    pages.push({ page: n, blocks: await readBlocks(n) });
  }
  return inferChaptersFromPages(pages);
}
