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
