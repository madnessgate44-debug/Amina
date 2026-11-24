// Client-side gate for the AI and server-voice routes. The server refuses the Gemini routes (503)
// unless NOOR_ALLOW_GEMINI=1, but by then the request body (typed text, page image, homework photo,
// recorded audio) has already left the browser. This gate answers locally, with no network call,
// unless the build opts in (VITE_NOOR_AI_EXPLAIN=1 for AI routes, VITE_NOOR_SERVER_TTS=1 for server voice).
// Covers fetch (string, URL, Request), XMLHttpRequest and sendBeacon. Not a consent flow.
export const AI_ROUTE_PATHS = [
  '/api/chat', '/api/stt', '/api/tts', '/api/tutor-explain', '/api/tutor-reply',
  '/api/teach-turn', '/api/noor-chat', '/api/check-homework', '/api/study-page', '/api/reconstruct-day',
];
// TTS callers can pass arbitrary text (assistant replies, feedback, page text), so server voice is gated too.
export const TTS_ROUTE_PATHS = ['/api/noor-tts'];
export const GEMINI_ROUTE_PATHS = new Set([...AI_ROUTE_PATHS, ...TTS_ROUTE_PATHS]);

const env = (k: string) => ((import.meta as any).env?.[k] as string | undefined) === '1';
export function aiRoutesEnabled(): boolean { return env('VITE_NOOR_AI_EXPLAIN'); }
export function serverTtsEnabled(): boolean { return env('VITE_NOOR_SERVER_TTS'); }

export function normalizePath(input: any): string | null {
  try {
    const raw = typeof input === 'string' ? input : (input && typeof input.url === 'string' ? input.url : String(input));
    const base = (globalThis as any).location?.origin || 'http://localhost';
    let p = new URL(raw.trim(), base).pathname;
    try { p = decodeURIComponent(p); } catch { /* keep raw */ }
    return p.toLowerCase().replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function isBlockedPath(p: string | null, ai = aiRoutesEnabled, tts = serverTtsEnabled): boolean {
  if (!p) return false;
  const hit = (list: string[]) => list.some((r) => p === r || p.endsWith(r));
  if (hit(AI_ROUTE_PATHS) && !ai()) return true;
  if (hit(TTS_ROUTE_PATHS) && !tts()) return true;
  return false;
}

export function wrapFetchWithAiGate(realFetch: typeof fetch, enabled: () => boolean = aiRoutesEnabled, ttsEnabled: () => boolean = serverTtsEnabled): typeof fetch {
  return ((input: any, init?: any) => {
    if (isBlockedPath(normalizePath(input), enabled, ttsEnabled)) {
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
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, method: string, url: any, ...rest: any[]) {
    if (isBlockedPath(normalizePath(url))) throw new DOMException('ai-disabled-client', 'NetworkError');
    return (open as any).call(this, method, url, ...rest);
  } as any;
  if (navigator.sendBeacon) {
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: any, data?: any) => (isBlockedPath(normalizePath(url)) ? false : beacon(url, data));
  }
}
