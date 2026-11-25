export interface SplitForSpeechOptions {
  firstMaxChars?: number;
  maxChars?: number;
}

const DEFAULT_FIRST_MAX_CHARS = 40;
const DEFAULT_MAX_CHARS = 200;

const SENTENCE_PUNCTUATION = new Set(['.', '!', '?', ':', ';', '؟', '؛']);
const COMMA_PUNCTUATION = new Set([',', '،']);
const TRAILING_CLOSERS = new Set(['"', "'", '»', '”', '’', ')', ']', '}']);

function normalizeWhitespace(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function classifyBoundary(normalized: string, spaceIndex: number): 1 | 2 | 3 {
  let i = spaceIndex - 1;
  while (i >= 0 && TRAILING_CLOSERS.has(normalized[i])) {
    i--;
  }
  if (i < 0) return 3;

  const ch = normalized[i];
  if (SENTENCE_PUNCTUATION.has(ch)) return 1;
  if (COMMA_PUNCTUATION.has(ch)) return 2;
  return 3;
}

/**
 * Splits text into speech-friendly chunks:
 * - The first chunk targets at most `firstMaxChars` for low-latency initial synthesis.
 * - Subsequent chunks target at most `maxChars`.
 * - Prefers sentence punctuation (. ! ? : ; ؟ ؛), then commas (, ،), then word spaces.
 * - Never splits inside a word and guarantees `chunks.join(' ') === normalizedInput`.
 */
export function splitForSpeech(
  text: string,
  opts: SplitForSpeechOptions = {},
): string[] {
  const normalized = normalizeWhitespace(text);
  if (!normalized) return [];

  const firstMaxChars = Math.max(
    1,
    Math.floor(opts.firstMaxChars ?? DEFAULT_FIRST_MAX_CHARS),
  );
  const maxChars = Math.max(
    1,
    Math.floor(opts.maxChars ?? DEFAULT_MAX_CHARS),
  );

  const chunks: string[] = [];
  let start = 0;

  while (start < normalized.length) {
    const limit = chunks.length === 0 ? firstMaxChars : maxChars;

    if (normalized.length - start <= limit) {
      chunks.push(normalized.slice(start));
      break;
    }

    const windowEnd = start + limit;
    let bestSentenceSpace = -1;
    let bestCommaSpace = -1;
    let bestWordSpace = -1;

    for (let i = start + 1; i <= windowEnd; i++) {
      if (normalized[i] !== ' ') continue;

      const tier = classifyBoundary(normalized, i);
      if (tier === 1) {
        bestSentenceSpace = i;
      } else if (tier === 2) {
        bestCommaSpace = i;
      } else {
        bestWordSpace = i;
      }
    }

    let splitAt =
      bestSentenceSpace !== -1
        ? bestSentenceSpace
        : bestCommaSpace !== -1
          ? bestCommaSpace
          : bestWordSpace;

    // Never cut inside a word: if no space fits within `limit`, extend to the next space.
    if (splitAt === -1) {
      const nextSpace = normalized.indexOf(' ', windowEnd + 1);
      if (nextSpace === -1) {
        chunks.push(normalized.slice(start));
        break;
      }
      splitAt = nextSpace;
    }

    chunks.push(normalized.slice(start, splitAt));
    start = splitAt + 1;
  }

  return chunks;
}
