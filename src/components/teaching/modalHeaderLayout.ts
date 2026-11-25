export const HEADER_ROW = "flex flex-col sm:flex-row items-start gap-2 min-w-0";

export const HEADER_TITLE_BLOCK = "flex items-center gap-2.5 min-w-0 flex-1";

export const HEADER_TITLE_ROW =
  "flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0";

export const HEADER_CONTROLS =
  "flex flex-wrap items-center gap-1.5 w-full justify-between sm:w-auto sm:justify-end sm:shrink-0 shrink-0";

export const HEADER_ICON_BUTTON =
  "inline-flex items-center justify-center rounded-xl min-w-11 min-h-11 shrink-0";

export function joinClasses(
  ...parts: (string | false | null | undefined)[]
): string {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of parts) {
    if (!part) {
      continue;
    }

    const tokens = part.trim().split(/\s+/);
    for (const token of tokens) {
      if (!token || seen.has(token)) {
        continue;
      }
      seen.add(token);
      result.push(token);
    }
  }

  return result.join(" ");
}
