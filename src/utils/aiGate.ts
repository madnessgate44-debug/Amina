// Client-side gate for the AI routes that reach Gemini. The server already refuses them
// (503) unless NOOR_ALLOW_GEMINI=1, but by then the request body (typed text, a page image,
// a homework photo, recorded audio) has already left the browser. This wrapper answers the
// same 503 locally, with no network call, unless the build opts in with VITE_NOOR_AI_EXPLAIN=1.
export const GEMINI_ROUTE_PATHS = new Set([
  '/api/chat', '/api/stt', '/api/tts', '/api/tutor-explain', '/api/tutor-reply',
  '/api/teach-turn', '/api/noor-chat', '/api/check-homework', '/api/study-page', '/api/reconstruct-day',
]);

export function aiRoutesEnabled(): boolean {
  return ((import.meta as any).env?.VITE_NOOR_AI_EXPLAIN as string | undefined) === '1';
}

function pathOf(input: any): string | null {
  try {
    const raw = typeof input === 'string' ? input : input?.url ?? String(input);
    const base = (globalThis as any).location?.origin || 'http://localhost';
    return new URL(raw, base).pathname;
  } catch {
    return null;
  }
}

export function wrapFetchWithAiGate(realFetch: typeof fetch, enabled: () => boolean = aiRoutesEnabled): typeof fetch {
  return ((input: any, init?: any) => {
    const p = pathOf(input);
    if (p && GEMINI_ROUTE_PATHS.has(p) && !enabled()) {
      return Promise.resolve(new Response(JSON.stringify({ error: 'ai-disabled-client' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }));
    }
    return realFetch(input, init);
  }) as typeof fetch;
}

export function installAiGate(): void {
  if (typeof window === 'undefined' || (window as any).__noorAiGate) return;
  (window as any).__noorAiGate = true;
  window.fetch = wrapFetchWithAiGate(window.fetch.bind(window));
}
