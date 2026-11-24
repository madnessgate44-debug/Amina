// Developer/test tools are hidden from children. Enable with ?dev=1 once
// (persists in localStorage) or localStorage.noor_dev_mode = '1'. ?dev=0 clears it.
export function isDevMode(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const q = new URLSearchParams(window.location.search).get('dev');
    if (q === '1') window.localStorage.setItem('noor_dev_mode', '1');
    if (q === '0') window.localStorage.removeItem('noor_dev_mode');
    return window.localStorage.getItem('noor_dev_mode') === '1';
  } catch {
    return false;
  }
}

/** Simulated-days offset that may affect timing. Only honoured while dev mode is on;
 * a stale persisted offset is ignored (0) in normal mode. */
export function effectiveSimOffset(offset: number | undefined): number {
  const n = offset || 0;
  return n > 0 && isDevMode() ? n : 0;
}
