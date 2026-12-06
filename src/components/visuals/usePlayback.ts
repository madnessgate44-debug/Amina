import { useEffect, useState } from 'react';

/**
 * One clock for a template. Returns elapsed milliseconds since the template
 * started, clamped at `totalMs`, then loops after a short hold.
 * `frozenAt` pins the clock, which is how a still frame is captured.
 */
export function usePlayback(totalMs: number, frozenAt?: number | null, holdMs = 1600): number {
  const [t, setT] = useState(frozenAt ?? 0);

  useEffect(() => {
    if (frozenAt != null) {
      setT(frozenAt);
      return;
    }
    let raf = 0;
    let start = performance.now();
    const tick = (now: number) => {
      const e = now - start;
      if (e > totalMs + holdMs) {
        start = now;
        setT(0);
      } else {
        setT(Math.min(e, totalMs));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [totalMs, frozenAt, holdMs]);

  return t;
}
