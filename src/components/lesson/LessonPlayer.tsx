import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { NourCharacter } from '../stage/NourCharacter';

interface LessonPlayerProps {
  videoSrc: string;        // e.g. '/lessons/sci-g5t2-l1.mp4'
  captionsSrc: string;     // e.g. '/lessons/sci-g5t2-l1.srt'
  portraitSrc: string;     // e.g. '/noor/cut/portrait.png'
  language: 'ar' | 'fr' | 'en';
  questionEndSec: number;  // e.g. 78.0
  onQuestionScene: () => void;
  onClose: () => void;
}

interface SrtCue {
  start: number;
  end: number;
  text: string;
}

function parseSrtTimestamp(raw: string): number | null {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const seconds = parseInt(match[3], 10);
  const ms = parseInt(match[4], 10);
  return hours * 3600 + minutes * 60 + seconds + ms / 1000;
}

function parseSrt(content: string): SrtCue[] {
  const normalized = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const cues: SrtCue[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i]
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length < 2) continue;

    let timeLineIndex = 0;
    if (lines[0].indexOf('-->') === -1 && lines[1] && lines[1].indexOf('-->') !== -1) {
      timeLineIndex = 1;
    }

    const timeLine = lines[timeLineIndex];
    if (!timeLine || timeLine.indexOf('-->') === -1) continue;

    const parts = timeLine.split('-->');
    if (parts.length !== 2) continue;

    const start = parseSrtTimestamp(parts[0]);
    const endToken = parts[1].trim().split(/\s+/)[0] || '';
    const end = parseSrtTimestamp(endToken);

    if (start === null || end === null) continue;

    const textLines = lines.slice(timeLineIndex + 1);
    if (textLines.length === 0) continue;

    cues.push({
      start,
      end,
      text: textLines.join('\n'),
    });
  }

  return cues;
}

function findActiveCueText(cues: SrtCue[], timeSec: number): string {
  for (let i = 0; i < cues.length; i++) {
    if (timeSec >= cues[i].start && timeSec <= cues[i].end) {
      return cues[i].text;
    }
  }
  return '';
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  videoSrc,
  captionsSrc,
  portraitSrc,
  language,
  questionEndSec,
  onQuestionScene,
  onClose,
}) => {
  const videoRef = useRef(null);
  const questionTriggeredRef = useRef(false);

  const [cues, setCues] = useState([] as SrtCue[]);
  const [activeCaption, setActiveCaption] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setCues([]);
    setActiveCaption('');

    if (!captionsSrc) return;

    fetch(captionsSrc)
      .then((res) => {
        if (!res.ok) return '';
        return res.text();
      })
      .then((raw) => {
        if (cancelled || !raw) return;
        setCues(parseSrt(raw));
      })
      .catch(() => {
        // Ignore caption fetch/parse failures silently
      });

    return () => {
      cancelled = true;
    };
  }, [captionsSrc]);

  useEffect(() => {
    questionTriggeredRef.current = false;
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setNeedsTapToPlay(false);
    setActiveCaption('');

    const video = videoRef.current as HTMLVideoElement | null;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setNeedsTapToPlay(false);
        })
        .catch(() => {
          setNeedsTapToPlay(true);
        });
    }

    return () => {
      try {
        video.pause();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [videoSrc]);

  const triggerQuestionHandoff = () => {
    if (questionTriggeredRef.current) return;
    questionTriggeredRef.current = true;
    const video = videoRef.current as HTMLVideoElement | null;
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore pause errors
      }
    }
    onQuestionScene();
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current as HTMLVideoElement | null;
    if (!video) return;

    const time = video.currentTime;
    const dur = Number.isFinite(video.duration) ? video.duration : 0;

    setCurrentTime(time);
    if (dur > 0) setDuration(dur);
    setActiveCaption(findActiveCueText(cues, time));

    if (questionEndSec > 0 && time >= questionEndSec && !questionTriggeredRef.current) {
      triggerQuestionHandoff();
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (!questionTriggeredRef.current) {
      triggerQuestionHandoff();
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current as HTMLVideoElement | null;
    if (!video) return;

    if (video.paused || video.ended) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setNeedsTapToPlay(true);
        });
      }
    } else {
      video.pause();
    }
  };

  const handleTapToPlay = () => {
    const video = videoRef.current as HTMLVideoElement | null;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setNeedsTapToPlay(false);
        })
        .catch(() => {
          setNeedsTapToPlay(true);
        });
    } else {
      setNeedsTapToPlay(false);
    }
  };

  const handleSeek = (e: React.MouseEvent) => {
    const video = videoRef.current as HTMLVideoElement | null;
    const track = e.currentTarget as HTMLDivElement | null;
    if (!video || !track) return;

    const total = duration > 0 ? duration : Number.isFinite(video.duration) ? video.duration : 0;
    if (total <= 0 || track.clientWidth <= 0) return;

    const ratio = Math.min(1, Math.max(0, e.nativeEvent.offsetX / track.clientWidth));
    const nextTime = ratio * total;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
    setActiveCaption(findActiveCueText(cues, nextTime));
  };

  const title =
    language === 'ar' ? 'درس نور' : language === 'fr' ? 'Leçon de Noor' : "Noor's lesson";

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-gradient-to-b from-[#313648] to-[#151E33]">
      {/* Header */}
      <div dir="ltr" className="h-12 shrink-0 flex items-center justify-between px-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full bg-white/10 p-2 text-white transition active:scale-95"
        >
          <X className="w-6 h-6 text-white" />
        </button>
        <span className="text-sm font-bold text-slate-200">{title}</span>
        <div className="w-10" />
      </div>

      {/* Video area */}
      <div className="flex-1 min-h-0 relative flex items-center justify-center">
        <video
          ref={videoRef}
          src={videoSrc}
          className="h-full max-h-full w-auto max-w-full object-contain"
          playsInline
          controls={false}
          autoPlay
          onPlay={() => {
            setIsPlaying(true);
            setNeedsTapToPlay(false);
          }}
          onPause={() => {
            setIsPlaying(false);
          }}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget as HTMLVideoElement;
            if (v && Number.isFinite(v.duration)) {
              setDuration(v.duration);
            }
          }}
          onDurationChange={(e) => {
            const v = e.currentTarget as HTMLVideoElement;
            if (v && Number.isFinite(v.duration)) {
              setDuration(v.duration);
            }
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />

        {needsTapToPlay && !isPlaying ? (
          <button
            type="button"
            onClick={handleTapToPlay}
            aria-label="Play"
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/25"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D98E4F] text-[#1A2332] shadow-xl transition active:scale-95">
              <Play className="h-9 w-9 fill-current ml-1" />
            </span>
          </button>
        ) : null}
      </div>

      {/* Noor's approved cutout changes pose while the lesson narration plays. This is not audio-synchronised lip-sync. */}
      <div className="pointer-events-none absolute bottom-20 right-2 z-10">
        {isPlaying ? (
          <span aria-hidden="true" className="absolute top-1 left-1/2 z-0 h-16 w-16 -translate-x-1/2 rounded-full ring-2 ring-[#D98E4F]/60 animate-pulse" />
        ) : null}
        <NourCharacter
          state={isPlaying ? 'talking' : 'listening'}
          size="md"
          className="relative z-10 !w-28 !h-40"
        />
      </div>

      {/* Captions layer */}
      {activeCaption ? (
        <div
          dir={/[؀-ۿ]/.test(activeCaption) ? 'rtl' : 'ltr'}
          className="pointer-events-none absolute left-3 right-3 bottom-20 z-10 text-center"
        >
          <span className="inline-block max-w-full whitespace-pre-line rounded-2xl bg-black/55 px-4 py-2 text-base font-bold leading-snug text-white">
            {activeCaption}
          </span>
        </div>
      ) : null}

      {/* Control bar */}
      <div dir="ltr" className="shrink-0 flex items-center gap-3 px-4 pb-6 pt-2 safe-bottom">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D98E4F] text-[#1A2332] transition active:scale-95"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        <div
          onClick={handleSeek}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={duration || 0}
          aria-valuenow={currentTime}
          className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden cursor-pointer"
        >
          <div
            className="pointer-events-none h-full rounded-full bg-[#D98E4F]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
