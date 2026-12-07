/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language, MicPermissionState } from '../../types';
import { pickBestVoice, hasVoiceForLanguage, speechLangFor } from './voiceSelection';
import { MAX_AUDIO_MS } from '../upload/payloadLimits';


// Child-directed Noor build: Gemini TTS (/api/tts) is excluded. Default is the non-Gemini /api/noor-tts.
// Set VITE_ALLOW_GEMINI_TTS=1 only for non-child-directed builds. Browser fallback voices are limited to
// on-device voices so text is not sent to a remote voice service.
const ALLOW_GEMINI = (import.meta as any).env?.VITE_ALLOW_GEMINI_TTS === '1';
// Arabic and English go to Gemini TTS, the pipeline that produced the voice
// Ahmad approved; French keeps the local Piper route. The server's
// child-directed gate still decides whether Gemini answers (it fails closed
// with 503 unless NOOR_ALLOW_GEMINI=1), so this only chooses the endpoint.
// Arabic goes to the free Google route (/api/noor-tts, gTTS). Gemini is kept for the
// other languages only: Ahmad rejected its Arabic outright. French stays on Piper.
const ttsEndpointFor = (language: string): string => {
  if (language === 'ar') return '/api/noor-tts';
  return language === 'fr' && !ALLOW_GEMINI ? '/api/noor-tts' : '/api/tts';
};
const localVoices = (): SpeechSynthesisVoice[] => {
  const all = window.speechSynthesis.getVoices();
  return ALLOW_GEMINI ? all : all.filter((v) => v.localService);
};

// Web Speech API interfaces
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface IWindowWithSpeech extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export interface STTResult {
  transcript: string;
  confidence: number;
  tierUsed: 'web_speech' | 'gemini_fallback';
  isNoisyOrEmpty: boolean;
}

export type STTStatus = 'idle' | 'listening' | 'processing' | 'error';

class VoiceService {
  private recognition: any = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private pendingPlaybackResolve: ((ok: boolean) => void) | null = null;
  private playbackGeneration = 0;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private mediaStream: MediaStream | null = null;

  constructor() {
    this.initWebSpeechRecognition();
  }

  private initWebSpeechRecognition() {
    if (typeof window === 'undefined') return;
    const win = window as IWindowWithSpeech;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      } catch (e) {
        console.warn('SpeechRecognition initialization error:', e);
        this.recognition = null;
      }
    }
  }

  public isWebSpeechSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as IWindowWithSpeech;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  public isSpeechSynthesisSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean('speechSynthesis' in window);
  }

  /**
   * Whether the device can actually pronounce this language. Used by the UI to
   * warn instead of pretending the tutor is speaking when it cannot.
   */
  public hasVoiceFor(language: Language): boolean {
    if (!this.isSpeechSynthesisSupported()) return false;
    return hasVoiceForLanguage(localVoices(), language);
  }

  /**
   * Check current microphone permission status
   */
  public async getMicPermissionStatus(): Promise<MicPermissionState> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      return 'unsupported';
    }

    try {
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        return result.state as MicPermissionState;
      }
    } catch {
      // Permission API not supported for microphone on some browsers (e.g. Safari)
    }

    return 'prompt';
  }

  /**
   * Actively test or re-test microphone access
   */
  public async testMicrophone(): Promise<{ status: MicPermissionState; error?: string }> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { status: 'unsupported', error: 'MediaDevices API not supported' };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Clean up tracks immediately
      stream.getTracks().forEach((track) => track.stop());
      return { status: 'granted' };
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        return { status: 'denied', error: 'Microphone permission denied' };
      }
      return { status: 'denied', error: err.message || 'Microphone access failed' };
    }
  }

  /**
   * Barge-in support: Instantly stops any active voice playback
   */
  public cancelSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (err) {
        console.warn('speechSynthesis.cancel error:', err);
      }
    }

    if (this.currentAudioElement) {
      try {
        this.currentAudioElement.pause();
        this.currentAudioElement.currentTime = 0;
        this.currentAudioElement = null;
      } catch (err) {
        console.warn('Audio pause error:', err);
      }
    }

    // Settle any in-flight speakWithGeminiTTS promise. Without this, a superseded
    // call kept its own <audio> element alive and its onended handler could fire
    // later, restarting audio the user had already cancelled.
    this.playbackGeneration += 1;
    if (this.pendingPlaybackResolve) {
      const resolve = this.pendingPlaybackResolve;
      this.pendingPlaybackResolve = null;
      resolve(false);
    }
  }

  /**
   * Start listening for speech (Tier 1 Web Speech with MediaRecorder Tier 2 safety net)
   */
  public startListening(
    language: Language,
    onInterimResult: (interimText: string) => void,
    onStatusChange: (status: STTStatus) => void
  ): Promise<STTResult> {
    // Barge-in: immediately cut off any active TTS playback
    this.cancelSpeech();

    return new Promise(async (resolve, reject) => {
      onStatusChange('listening');

      const targetLang = speechLangFor(language);

      // Setup MediaRecorder as Tier 2 fallback recorder in parallel
      let fallbackAudioBlob: Blob | null = null;
      let recorderActive = false;

      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          this.mediaStream = stream;
          this.audioChunks = [];
          const recorder = new MediaRecorder(stream);
          this.mediaRecorder = recorder;

          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              this.audioChunks.push(e.data);
            }
          };

          recorder.onstop = () => {
            if (this.audioChunks.length > 0) {
              fallbackAudioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
              // Clear chunk references
              this.audioChunks = [];
            }
            // Stop media stream tracks
            if (this.mediaStream) {
              this.mediaStream.getTracks().forEach((t) => t.stop());
              this.mediaStream = null;
            }
          };

          recorder.start(100);
          recorderActive = true;
          // Cap the recording: the host rejects large bodies, and a 30s clip is
          // already far longer than a spoken answer needs.
          window.setTimeout(() => {
            if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
              try {
                this.mediaRecorder.stop();
              } catch {
                // already stopped
              }
            }
          }, MAX_AUDIO_MS);
        } catch (mediaErr) {
          console.warn('Could not initialize parallel MediaRecorder:', mediaErr);
        }
      }

      // Check if Web Speech Recognition is available
      if (this.recognition) {
        let finalTranscript = '';
        let hasResolved = false;

        this.recognition.lang = targetLang;

        this.recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const res = event.results[i];
            if (res.isFinal) {
              finalTranscript += res[0].transcript;
            } else {
              interim += res[0].transcript;
            }
          }

          if (interim) {
            onInterimResult(interim);
          }
        };

        this.recognition.onerror = async (event: SpeechRecognitionErrorEvent) => {
          console.warn('SpeechRecognition error:', event.error);
          if (hasResolved) return;

          // Stop recorder
          if (recorderActive && this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
          }

          // If permission denied, reject immediately so UI can show mic denied
          if (event.error === 'not-allowed') {
            onStatusChange('error');
            hasResolved = true;
            return reject(new Error('mic_denied'));
          }

          // If no-speech or network error, attempt Tier 2 Gemini STT fallback
          onStatusChange('processing');
          try {
            await new Promise((r) => setTimeout(r, 200)); // allow recorder onstop to fire
            if (fallbackAudioBlob) {
              const geminiResult = await this.transcribeWithGeminiFallback(fallbackAudioBlob, language);
              hasResolved = true;
              onStatusChange('idle');
              // Discard raw audio immediately (Privacy Rule)
              fallbackAudioBlob = null;
              return resolve(geminiResult);
            }
          } catch (e) {
            console.warn('Fallback failed:', e);
          }

          hasResolved = true;
          onStatusChange('idle');
          resolve({
            transcript: '',
            confidence: 0,
            tierUsed: 'web_speech',
            isNoisyOrEmpty: true,
          });
        };

        this.recognition.onend = async () => {
          if (hasResolved) return;
          hasResolved = true;

          // Stop recorder
          if (recorderActive && this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
          }

          const trimmed = finalTranscript.trim();
          if (trimmed) {
            onStatusChange('idle');
            // Raw audio is discarded immediately
            fallbackAudioBlob = null;
            return resolve({
              transcript: trimmed,
              confidence: 0.9,
              tierUsed: 'web_speech',
              isNoisyOrEmpty: false,
            });
          }

          // If empty, try Gemini fallback if recorder produced audio
          onStatusChange('processing');
          try {
            await new Promise((r) => setTimeout(r, 200));
            if (fallbackAudioBlob && fallbackAudioBlob.size > 1000) {
              const geminiResult = await this.transcribeWithGeminiFallback(fallbackAudioBlob, language);
              onStatusChange('idle');
              // Discard raw audio immediately
              fallbackAudioBlob = null;
              return resolve(geminiResult);
            }
          } catch (e) {
            console.warn('Tier 2 Gemini fallback error:', e);
          }

          // Otherwise mark as noisy/empty
          onStatusChange('idle');
          fallbackAudioBlob = null;
          resolve({
            transcript: '',
            confidence: 0,
            tierUsed: 'web_speech',
            isNoisyOrEmpty: true,
          });
        };

        try {
          this.recognition.start();
        } catch (e) {
          console.warn('SpeechRecognition start error:', e);
          try {
            this.recognition.stop();
          } catch {}
          reject(e);
        }
      } else {
        // Web Speech API completely unavailable, rely on MediaRecorder + Gemini Tier 2
        if (!recorderActive) {
          onStatusChange('error');
          return reject(new Error('voice_unsupported'));
        }

        // Wait for stopListening to be called
        // Handler will be resolved when stopListening is triggered
      }
    });
  }

  /**
   * Stop listening actively
   */
  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (err) {
        console.warn('Recognition stop error:', err);
      }
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch (err) {
        console.warn('MediaRecorder stop error:', err);
      }
    }

    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach((track) => track.stop());
        this.mediaStream = null;
      } catch (err) {
        console.warn('MediaStream stop error:', err);
      }
    }
  }

  /**
   * Tier 2 Gemini STT Fallback: Send audio bytes to /api/stt
   * Raw audio blob is discarded right after reading.
   */
  private async transcribeWithGeminiFallback(audioBlob: Blob, language: Language): Promise<STTResult> {
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          const res = reader.result as string;
          // extract base64 part
          const base64 = res.split(',')[1] || '';
          resolve(base64);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(audioBlob);

      const base64Audio = await base64Promise;

      const resp = await fetch('/api/stt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: audioBlob.type || 'audio/webm',
          language,
        }),
      });

      if (!resp.ok) {
        // 413 means the clip was too large for the host. Carry the status so the
        // caller can show a friendly message instead of a raw error.
        const err: any = new Error(`STT server response not ok (HTTP ${resp.status})`);
        err.status = resp.status;
        throw err;
      }

      const data = await resp.json();
      const transcript = (data.transcript || '').trim();

      return {
        transcript,
        confidence: transcript ? 0.85 : 0,
        tierUsed: 'gemini_fallback',
        isNoisyOrEmpty: !transcript,
      };
    } catch (err) {
      console.warn('transcribeWithGeminiFallback error:', err);
      return {
        transcript: '',
        confidence: 0,
        tierUsed: 'gemini_fallback',
        isNoisyOrEmpty: true,
      };
    }
  }

  private clientTtsCache: Map<string, string> = new Map();

  /**
   * Unlock audio context and SpeechSynthesis on first user touch/click
   */
  public unlockAudio(): void {
    if (typeof window !== 'undefined') {
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.resume();
        }
        // Unlock HTMLAudio by playing and pausing a zero-length data sound
        const unlockAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
        unlockAudio.volume = 0.01;
        unlockAudio.play().catch(() => {});
      } catch (e) {
        // ignore
      }
    }
  }

  /**
   * Speech Synthesis: High-Fidelity Gemini TTS Priority with Web Speech Fallback
   */
  public async speak(
    text: string,
    language: Language,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void,
    element?: HTMLAudioElement
  ): Promise<void> {
    this.cancelSpeech();

    if (!text || !text.trim()) {
      onEnd?.();
      return Promise.resolve();
    }

    const cleanText = text
      .replace(/[*#_~`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Unlock audio on playback attempt
    this.unlockAudio();

    // Every speak() supersedes whatever came before it. Capture the token so an
    // older call that is still awaiting /api/tts cannot start a second, parallel
    // <audio> element once its response lands.
    const generation = this.playbackGeneration;

    // 1. Try Premier Studio-Grade Gemini TTS first for natural, human teacher voice
    const geminiSuccess = await this.speakWithGeminiTTS(
      cleanText,
      language,
      generation,
      onStart,
      onEnd,
      onError,
      element
    );
    // A newer speak() (or cancelSpeech) took over while we awaited: stay silent.
    if (generation !== this.playbackGeneration) {
      return;
    }
    if (geminiSuccess) {
      return;
    }

    // Arabic never uses the device voice: that fallback is what Ahmad has been
    // hearing instead of Miss Noor. If the server route fails, stay silent.
    if (language === 'ar') {
      onEnd?.();
      return;
    }

    // 2. Fallback to Local Web Speech Synthesis if server TTS unavailable or offline
    if (this.isSpeechSynthesisSupported()) {
      await this.speakWithWebSpeech(cleanText, language, onStart, onEnd, onError);
      return;
    }

    onEnd?.();
  }

  /**
   * Play speech using local Web Speech Synthesis (Offline Fallback)
   */
  private speakWithWebSpeech(
    cleanText: string,
    language: Language,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ): Promise<void> {
    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      } catch (e) {
        // ignore
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = language === 'ar' ? 0.95 : 1.0;
      utterance.pitch = 1.05;

      utterance.lang = speechLangFor(language);

      let settled = false;
      let timer: number | undefined;

      const finish = () => {
        if (settled) return;
        settled = true;
        if (timer !== undefined) window.clearTimeout(timer);
        window.speechSynthesis.onvoiceschanged = null;
        onEnd?.();
        resolve();
      };

      const assignBestVoice = (): boolean => {
        const best = pickBestVoice(localVoices(), language);
        if (best) {
          utterance.voice = best as SpeechSynthesisVoice;
          utterance.lang = best.lang;
        }
        return Boolean(best);
      };

      utterance.onstart = () => onStart?.();
      utterance.onend = () => finish();
      utterance.onerror = (e) => {
        if (e.error !== 'canceled' && e.error !== 'interrupted') onError?.(e);
        finish();
      };

      const start = () => {
        if (settled) return;
        try {
          window.speechSynthesis.resume();
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          onError?.(err);
          finish();
        }
      };

      // Voices load asynchronously on most browsers: the first call after a cold
      // start usually returns an empty list. Wait for them rather than speaking
      // the line in the wrong language, which is what made the voice sound broken.
      if (assignBestVoice()) {
        start();
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          if (assignBestVoice()) start();
        };
        timer = window.setTimeout(() => {
          if (settled) return;
          if (assignBestVoice()) {
            start();
            return;
          }
          // No voice for this language exists: say so instead of reading Arabic
          // aloud with an English voice.
          onError?.(new Error('no_voice_for_language'));
          finish();
        }, 1500);
      }
    });
  }

  /**
   * Tier 1 Gemini TTS: Studio-Quality Lifelike Teacher Voice
   */
  private async speakWithGeminiTTS(
    text: string,
    language: Language,
    generation: number,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void,
    element?: HTMLAudioElement
  ): Promise<boolean> {
    try {
      const cacheKey = `${language}:${text}`;
      let audioBase64 = this.clientTtsCache.get(cacheKey);
      let audioMime = 'audio/wav';

      if (!audioBase64) {
        const resp = await fetch(ttsEndpointFor(language), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, language }),
        });

        if (!resp.ok) {
          return false;
        }

        const data = await resp.json();
        if (!data.audioBase64) {
          return false;
        }

        audioBase64 = data.audioBase64;
        audioMime = data.audioMime || 'audio/wav';
        this.clientTtsCache.set(cacheKey, audioBase64!);
      }

      // The fetch may have taken a while. If a newer speak() started in the
      // meantime, drop this result instead of playing it over the new one.
      if (generation !== this.playbackGeneration) {
        return true;
      }

      const audioUrl = `data:${audioMime};base64,${audioBase64}`;
      // Reuse the caller's element when given (so the reel can show and replay
      // the real audio), otherwise play through a throwaway one.
      const audio = element || new Audio();
      audio.src = audioUrl;
      this.currentAudioElement = audio;

      return new Promise<boolean>((resolve) => {
        const settle = (ok: boolean) => {
          if (this.pendingPlaybackResolve === settle) {
            this.pendingPlaybackResolve = null;
          }
          if (this.currentAudioElement === audio) {
            this.currentAudioElement = null;
          }
          resolve(ok);
        };
        this.pendingPlaybackResolve = settle;

        const isStale = () => generation !== this.playbackGeneration;

        audio.onplay = () => {
          if (isStale()) return;
          onStart?.();
        };
        audio.onended = () => {
          if (isStale()) return settle(false);
          onEnd?.();
          settle(true);
        };
        audio.onerror = (e) => {
          if (isStale()) return settle(false);
          onError?.(e);
          onEnd?.();
          settle(false);
        };

        audio.play().catch((err) => {
          console.warn('Audio play autoplay restriction:', err);
          settle(false);
        });
      });
    } catch (e) {
      console.warn('speakWithGeminiTTS error:', e);
      return false;
    }
  }
}

export const voiceService = new VoiceService();
