/**
 * The rendered-lesson player: one mp4, full screen, no chrome of its own beyond the way out.
 *
 * A lesson whose plan entry carries videoPath plays here instead of driving the live renderer.
 * A file cannot drop frames, drift from its narration or start late, which is what the demo
 * needs. The picture is entirely the file's; this component only decides how it sits on the
 * phone and how it is allowed to start.
 */
import React, { useEffect, useRef, useState } from 'react';

export interface LessonVideoProps {
  src: string;
  /** Opened from a link, so there was no tap: hold the poster until the learner taps. */
  gate: boolean;
  onClose: () => void;
  startLabel?: string;
}

export const LessonVideo: React.FC<LessonVideoProps> = ({ src, gate, onClose, startLabel = 'ابدأ الدرس' }) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [needsTap, setNeedsTap] = useState(gate);
  const [failed, setFailed] = useState(false);
  const [frameReady, setFrameReady] = useState(false);

  // The in-app path mounts this inside the tap that opened the lesson, so the browser already has
  // the gesture sound needs and the voice starts with the picture. A link has no tap, so it stays
  // on the poster until the learner taps. Either way a refusal lands on the poster, never on a
  // silent video.
  useEffect(() => {
    setNeedsTap(gate);
    if (gate) return;
    const v = ref.current;
    if (!v) return;
    const started = v.play();
    if (started && typeof started.catch === 'function') started.catch(() => setNeedsTap(true));
  }, [gate, src]);

  // The poster shows the file's own first frame instead of a blank sheet, because the link is what
  // a school sees first and a blank cream screen reads as unfinished. Metadata alone does not make
  // the browser decode a frame, so the frame is painted by starting the file muted (muted playback
  // needs no gesture) and pausing it again immediately, behind the poster, with the sound restored.
  // Until a frame really exists the poster keeps its plain cream, so it never flashes black.
  useEffect(() => {
    const v = ref.current;
    if (!v || !needsTap) return undefined;
    let cancelled = false;
    const paint = () => {
      if (cancelled) return;
      const wasMuted = v.muted;
      v.muted = true;
      const settle = () => {
        if (cancelled) return;
        try {
          v.pause();
          v.currentTime = 0.04;
        } catch {
          /* the file may already be gone; the plain cream poster stays */
        }
        v.muted = wasMuted;
        setFrameReady(true);
      };
      const started = v.play();
      if (started && typeof started.then === 'function') started.then(settle).catch(settle);
      else settle();
    };
    if (v.readyState >= 1) paint();
    else v.addEventListener('loadedmetadata', paint, { once: true });
    return () => {
      cancelled = true;
      v.removeEventListener('loadedmetadata', paint);
    };
  }, [needsTap, src]);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0; // the frame the poster showed is a hair past zero; the lesson starts at zero
    const started = v.play();
    if (started && typeof started.then === 'function') {
      started.then(() => setNeedsTap(false)).catch(() => setNeedsTap(true));
    }
  };

  return (
    <div className="relative h-full w-full bg-[#f6efe3]">
      <video
        ref={ref}
        src={src}
        playsInline
        preload="auto"
        controls={false}
        className="h-full w-full object-contain"
        onEnded={onClose}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق الدرس"
        className="absolute top-3 start-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-lg font-black text-white"
      >
        ✕
      </button>
      {needsTap && !failed && (
        <button
          type="button"
          onClick={start}
          aria-label={startLabel}
          className={`absolute inset-0 z-10 flex h-full w-full flex-col items-center justify-center gap-6 ${frameReady ? 'bg-[#f6efe3]/55' : 'bg-[#f6efe3]'}`}
        >
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[#12403F] shadow-lg">
            <svg viewBox="0 0 24 24" className="h-11 w-11 fill-[#FFD25E]" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-[24px] font-black text-[#12403F]">{startLabel}</span>
        </button>
      )}
      {failed && (
        <div className="absolute inset-0 z-10 flex h-full w-full flex-col items-center justify-center gap-3 bg-[#f6efe3] px-8 text-center">
          <p className="text-[18px] font-black text-[#12403F]">الملف لسه ما وصلش</p>
          <p className="text-[14px] font-bold text-[#12403F]/70">جرّب تفتح الدرس تاني بعد شوية.</p>
        </div>
      )}
    </div>
  );
};
