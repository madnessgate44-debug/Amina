// src/utils/trimAtWord.ts

export function trimAtWord(text: string, max: number): string {
  const normalized = text.replace(/\s+/g, " ").trim();

  if (normalized.length <= max) {
    return normalized;
  }

  if (max <= 0) {
    return "…";
  }

  let cut = normalized.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");

  if (lastSpace !== -1) {
    cut = cut.slice(0, lastSpace);
  }

  cut = cut.replace(/[,;:\s،؛]+$/u, "");

  return `${cut}…`;
}
