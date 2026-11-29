/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Multiples lesson component. N, listed multiples, and book sentences come from
 * multiplesSpec.ts; every number on screen and every verdict is computed. Noor hops
 * along a number line, shows groups of N, then asks whether X is a multiple of N.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MultiplesSpec } from '../../services/lessons/multiplesSpec';
import { multiplesScriptFr } from '../../services/lessons/multiplesScript';

const INK = '#12403F';
type Face = 'normal' | 'curious' | 'proud' | 'encouraging';

export const NoorMultiplesLesson: React.FC<{ spec: MultiplesSpec; onDone?: () => void }> = ({ spec, onDone }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const { n, listed, questions } = spec;
  const script = React.useMemo(() => multiplesScriptFr(spec), [spec]);
  // French voice is pre-rendered offline; Arabic UI displays captions without voice audio.
  const voiced = !ar;
  const [started, setStarted] = useState(!voiced);
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [said, setSaid] = useState('');
  const [greet, setGreet] = useState(true);
  const [stage, setStage] = useState<'hops' | 'groups' | 'ask'>('hops');
  const [hop, setHop] = useState(0);
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<null | boolean>(null);
  const [wrong, setWrong] = useState(false);
  const [answerPulse, setAnswerPulse] = useState<'none' | 'right' | 'wrong'>('none');

  const tok = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  mutedRef.current = muted;
  const speakingRef = useRef(false);
  speakingRef.current = speaking;

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const meterSeqRef = useRef(0);
  const smoothedLevelRef = useRef(0);

  const stopMeter = () => {
    meterSeqRef.current += 1;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      sourceNodeRef.current?.disconnect();
    } catch {
      /* ignore disconnect errors */
    }
    sourceNodeRef.current = null;
    smoothedLevelRef.current = 0;
    setAudioLevel(0);
  };

  const ensureAudioContext = () => {
    if (!voiced) return null;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const ctx = new Ctx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.6;
        analyser.connect(ctx.destination);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {
          /* fallback to speaking boolean */
        });
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  const attachAudioMeter = (el: HTMLAudioElement) => {
    stopMeter();
    const myMeter = meterSeqRef.current;
    const ctx = ensureAudioContext();
    const analyser = analyserRef.current;
    const hasAnalyser = Boolean(ctx && analyser);
    let data: Uint8Array<ArrayBuffer> | null = null;
    if (hasAnalyser && analyser) {
      try {
        const src = ctx!.createMediaElementSource(el);
        src.connect(analyser);
        sourceNodeRef.current = src;
        data = new Uint8Array(analyser.fftSize);
      } catch {
        data = null;
      }
    }

    const tick = () => {
      if (meterSeqRef.current !== myMeter) return;
      if (el.paused || el.ended || mutedRef.current) {
        rafRef.current = null;
        smoothedLevelRef.current = 0;
        setAudioLevel(0);
        return;
      }
      let target = 0;
      if (hasAnalyser && analyser && data) {
        try {
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          target = Math.min(1, Math.max(0, rms * 3.5));
        } catch {
          target = 0;
        }
      } else {
        // Fallback pseudo-level when AudioContext or MediaElementAudioSourceNode is unavailable.
        const t = performance.now() * 0.007;
        target = Math.min(1, Math.max(0.08, 0.32 + 0.24 * Math.sin(t) * Math.cos(t * 0.6)));
      }

      const prev = smoothedLevelRef.current;
      const alpha = target > prev ? 0.45 : 0.14;
      const nextLevel = prev + (target - prev) * alpha;
      smoothedLevelRef.current = nextLevel;
      setAudioLevel(nextLevel);

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const stopAudio = () => {
    stopMeter();
    try {
      audio.current?.pause();
    } catch {
      /* ignore pause errors */
    }
    audio.current = null;
    setSpeaking(false);
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {
          /* ignore close errors */
        });
      }
      audioCtxRef.current = null;
      analyserRef.current = null;
    };
  }, []);

  /** Show one line, play its audio clip when unmuted, and resolve when finished or after reading delay. */
  const say = (key: string, my: number) =>
    new Promise<void>((resolve) => {
      const text = script[key] || '';
      setSaid(text);
      const readDelay = () => window.setTimeout(resolve, 700 + text.length * 55);
      if (!voiced || mutedRef.current) {
        readDelay();
        return;
      }
      const a = new Audio(`/noor-voice/${spec.id}/${key}.mp3`);
      audio.current = a;
      a.onplaying = () => {
        if (tok.current === my && !mutedRef.current) {
          setSpeaking(true);
          attachAudioMeter(a);
        }
      };
      a.onended = () => {
        stopMeter();
        setSpeaking(false);
        resolve();
      };
      a.onerror = () => {
        stopMeter();
        setSpeaking(false);
        readDelay();
      };
      a.play().catch(() => {
        stopMeter();
        setSpeaking(false);
        readDelay();
      });
    });

  const alive = (my: number) => tok.current === my;

  useEffect(() => {
    tok.current += 1;
    const my = tok.current;
    stopAudio();
    setGreet(true);
    setStage('hops');
    setHop(0);
    setK(0);
    setPicked(null);
    setWrong(false);
    setAnswerPulse('none');
    setSaid('');
    if (!started) return;
    (async () => {
      await say('hello', my);
      if (!alive(my)) return;
      setGreet(false);
      await new Promise((r) => window.setTimeout(r, 600));
      if (!alive(my)) return;
      await say('intro', my);
      if (!alive(my)) return;
      for (let i = 0; i < listed.length; i++) {
        setHop(i + 1);
        await say(`hop${i}`, my);
        if (!alive(my)) return;
      }
      await new Promise((r) => window.setTimeout(r, 450));
      if (!alive(my)) return;
      setStage('groups');
      await say('groups', my);
      if (!alive(my)) return;
      setStage('ask');
      await say('q0_ask', my);
    })();
    return () => {
      tok.current += 1;
      stopAudio();
    };
  }, [spec.id, started]);

  const done = k >= questions.length;
  const q = questions[Math.min(k, questions.length - 1)];
  const right = picked !== null && picked === q.isMultiple;
  // Expression mapping matches the actual art: normal = calm smile, curious = chin frown, encouraging = upbeat wink/fist.
  const face: Face = done ? 'encouraging' : stage !== 'ask' ? 'normal' : picked === null ? 'curious' : right ? 'encouraging' : 'normal';
  const demo = listed[2];

  let caption = '';
  if (!ar) caption = said;
  else if (done) caption = 'برافو! خلصتي التلاتة.';
  else if (stage === 'hops') caption = `باقفز ${n} ${n} على الخط: ${listed.slice(0, Math.max(hop, 1)).join('، ')}`;
  else if (stage === 'groups') caption = `${demo} = ${demo / n} مجموعات من ${n}، ومفيش باقي. يبقى ${demo} من مضاعفات ${n}.`;
  else if (picked === null) caption = `هل ${q.value} من مضاعفات ${n}؟ وزّعي النقط مجموعات من ${n}.`;
  else if (right) caption = q.isMultiple ? `صح! ${q.value} = ${q.quotient} × ${n}، الباقي صفر.` : `صح! ${q.value} = ${q.quotient} × ${n} + ${q.remainder}، الباقي ${q.remainder} مش صفر.`;
  else caption = q.isMultiple ? `مش بالظبط. وزّعي ${q.value} مجموعات من ${n}: ${q.quotient} مجموعات ومفيش باقي.` : `مش بالظبط. وزّعي ${q.value} مجموعات من ${n}: الباقي ${q.remainder}، مش صفر.`;

  const answer = (v: boolean) => {
    if (picked !== null && right) return;
    ensureAudioContext();
    const ok = v === q.isMultiple;
    setPicked(v);
    setWrong(!ok);
    setAnswerPulse(ok ? 'right' : 'wrong');
    window.setTimeout(() => setAnswerPulse('none'), 520);
    tok.current += 1;
    stopAudio();
    const my = tok.current;
    void say(ok ? `q${k}_right` : `q${k}_wrong`, my);
  };

  const next = () => {
    ensureAudioContext();
    const nk = k + 1;
    setK(nk);
    setPicked(null);
    setWrong(false);
    setAnswerPulse('none');
    tok.current += 1;
    stopAudio();
    const my = tok.current;
    void say(nk >= questions.length ? 'done' : `q${nk}_ask`, my);
  };

  // Number line geometry
  const X0 = 24;
  const X1 = 316;
  const top = listed[listed.length - 1] + n;
  const xOf = (val: number) => X0 + (val / top) * (X1 - X0);

  const showDots = stage === 'groups' || (stage === 'ask' && !done);
  const v = stage === 'groups' ? demo : q.value;
  // One boxed group per n dots; only a remainder uses a dashed coral frame.
  const R = n > 8 ? 6.5 : 8.5;
  const gap = R * 2 + 4;
  const gw = n * gap + 10;
  const W = 320;
  const perRow = Math.max(1, Math.floor(W / (gw + 6)));
  const groups = Math.floor(v / n);
  const rem = v % n;
  const nGroups = groups + (rem ? 1 : 0);
  const rows = Math.ceil(nGroups / perRow);
  const gh = gap + 10;
  const hopShown = stage === 'hops' ? hop : listed.length;
  const activeMultiple = hopShown > 0 ? listed[hopShown - 1] : 0;
  const pointerX = xOf(activeMultiple);

  const activeGroupIdx = Math.max(0, nGroups - 1);
  const activeGroupX = (activeGroupIdx % perRow) * (gw + 6) + 2 + ((activeGroupIdx >= groups ? rem : n) * gap + 10) / 2;
  const activeGroupY = Math.floor(activeGroupIdx / perRow) * (gh + 6) + 2;

  // Audio-reactive cue: uses live waveform level while unmuted and speaking, with idle 6px floor when silent/muted.
  const isLiveSpeaking = speaking && !muted;
  const activeCue = isLiveSpeaking ? Math.min(1, Math.max(0, audioLevel)) : 0;
  const cueScale = 1 + activeCue * 0.035;
  const cueGlow =
    activeCue > 0.05
      ? `0 0 0 ${Math.round(4 + activeCue * 7)}px rgba(255, 210, 94, ${(0.18 + activeCue * 0.32).toFixed(2)})`
      : 'none';
  const barHeights = [
    isLiveSpeaking ? Math.max(6, Math.round(6 + activeCue * 14)) : 6,
    isLiveSpeaking ? Math.max(6, Math.round(6 + Math.min(1, activeCue * 1.2) * 17)) : 6,
    isLiveSpeaking ? Math.max(6, Math.round(6 + activeCue * 12)) : 6,
  ];

  const nodClass =
    answerPulse === 'right'
      ? 'scale-105 -translate-y-1'
      : answerPulse === 'wrong'
        ? 'scale-95 translate-y-0.5'
        : '';

  return (
    <div
      className="flex-1 min-h-0 h-full relative overflow-y-auto flex flex-col justify-between pt-[120px] pb-[92px] px-3 gap-2"
      dir={ar ? 'rtl' : 'ltr'}
      style={{ background: '#FBF4E6', color: INK }}
    >
      <style>{`
        @keyframes noorGentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
      `}</style>

      {/* Cohesive stage: board card + attached teacher row with zero gap */}
      <div
        className="relative z-10 flex-1 min-h-[260px] rounded-[1.25rem] border-[3px] overflow-hidden flex flex-col justify-between"
        style={{
          background: 'linear-gradient(180deg,#1a5654 0%, #12403F 72%)',
          borderColor: '#EADFC9',
        }}
      >
        <div className="px-3.5 pt-3 pb-2 flex flex-col flex-1 min-h-0 justify-between">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[14px] leading-snug text-amber-100 font-semibold flex-1" dir="ltr" lang="fr">
              <span className="font-black text-amber-300">{ar ? 'من الكتاب: ' : 'Du livre : '}</span>
              {stage === 'hops' || done ? spec.sentenceDefine : spec.sentenceGroups}
            </p>
            {voiced && started && (
              <button
                type="button"
                onClick={() => {
                  const nextMuted = !muted;
                  setMuted(nextMuted);
                  if (nextMuted) {
                    stopAudio();
                  }
                }}
                aria-pressed={muted}
                aria-label={muted ? 'Activer le son' : 'Couper le son'}
                className="shrink-0 min-h-[44px] min-w-[44px] px-2.5 rounded-full bg-[#0c2d2c] text-amber-100 font-extrabold border border-amber-200/30 inline-flex items-center justify-center"
              >
                {muted ? (
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            )}
          </div>

          {!done && stage === 'hops' && (
            <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 py-1" dir="ltr">
              <svg viewBox="0 0 340 124" className="w-full h-auto max-h-[164px]" aria-label="droite graduée">
                <line x1={X0} x2={X1} y1={74} y2={74} stroke="#EADFC9" strokeWidth={4} />
                <circle cx={xOf(0)} cy={74} r={6} fill="#EADFC9" />
                <text x={xOf(0)} y={108} textAnchor="middle" fontSize={23} fontWeight={800} fill="#EADFC9">
                  0
                </text>
                {listed.slice(0, hopShown).map((m, i) => {
                  const prev = i === 0 ? 0 : listed[i - 1];
                  const xPrev = xOf(prev);
                  const xCurr = xOf(m);
                  return (
                    <g key={m}>
                      <path
                        d={`M ${xPrev} 70 Q ${(xPrev + xCurr) / 2} 24 ${xCurr} 70`}
                        fill="none"
                        stroke="#FFD25E"
                        strokeWidth={3.5}
                      />
                      <circle cx={xCurr} cy={74} r={10.5} fill="#FFD25E" stroke={INK} strokeWidth={2.2} />
                      <text x={xCurr} y={109} textAnchor="middle" fontSize={23} fontWeight={900} fill="#FFF8E1">
                        {m}
                      </text>
                    </g>
                  );
                })}
                {/* Pointer marker on current multiple */}
                <g transform={`translate(${pointerX}, 14)`} style={{ transition: 'transform 350ms ease-out' }} aria-hidden="true">
                  <polygon points="-8,-8 8,-8 0,6" fill="#FF8A65" stroke="#FFF8E1" strokeWidth={1.3} />
                </g>
              </svg>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1.5 border-t border-amber-200/20">
                <span className="text-[14px] font-bold text-amber-200/90">
                  {ar ? `مضاعفات ${n}` : `Multiples de ${n}`}
                </span>
                <span className="text-[23px] font-black leading-tight text-amber-300">
                  {listed.slice(0, Math.max(hopShown, 1)).join(', ')}
                </span>
              </div>
            </div>
          )}

          {showDots && (
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-1.5 py-1" dir="ltr">
              <p className="text-amber-200 font-black text-[25px] leading-tight">{v}</p>
              <svg
                viewBox={`0 0 ${W} ${Math.max(gh + 22, rows * (gh + 6) + 16)}`}
                className="w-full h-auto max-h-[156px]"
                aria-label={`${v} points en groupes de ${n}`}
              >
                {Array.from({ length: nGroups }, (_, g) => {
                  const isRem = g >= groups;
                  const cnt = isRem ? rem : n;
                  const x0 = (g % perRow) * (gw + 6) + 2;
                  const y0 = Math.floor(g / perRow) * (gh + 6) + 12;
                  return (
                    <g key={g}>
                      <rect
                        x={x0}
                        y={y0}
                        width={cnt * gap + 10}
                        height={gh}
                        rx={9}
                        fill={isRem ? 'rgba(255,138,101,.16)' : 'rgba(255,210,94,.13)'}
                        stroke={isRem ? '#FF8A65' : '#FFD25E'}
                        strokeWidth={1.8}
                        strokeDasharray={isRem ? '4 3' : undefined}
                      />
                      {Array.from({ length: cnt }, (_, i) => (
                        <circle
                          key={i}
                          cx={x0 + 5 + i * gap + R + 1}
                          cy={y0 + gh / 2}
                          r={R}
                          fill={isRem ? '#FF8A65' : '#FFD25E'}
                          stroke={INK}
                          strokeWidth={1.3}
                        />
                      ))}
                    </g>
                  );
                })}
                {/* Pointer marker highlighting active group */}
                <g
                  transform={`translate(${Math.min(W - 8, Math.max(8, activeGroupX))}, ${Math.max(5, activeGroupY - 4)})`}
                  style={{ transition: 'transform 350ms ease-out' }}
                  aria-hidden="true"
                >
                  <polygon points="-7,-7 7,-7 0,5" fill="#FF8A65" stroke="#FFF8E1" strokeWidth={1.2} />
                </g>
              </svg>
              <p className="text-[14px] font-bold text-amber-100">
                {stage === 'groups' || picked !== null
                  ? `${v} = ${Math.floor(v / n)} × ${n}${v % n ? ` + ${v % n}` : ''}`
                  : ar
                    ? `مجموعات من ${n}`
                    : `groupes de ${n}`}
              </p>
            </div>
          )}

          {done && (
            <div className="flex-1 flex items-center justify-center py-4 text-center">
              <p dir="ltr" className="text-amber-200 font-black text-[25px]">
                {listed.join(' · ')}
              </p>
            </div>
          )}

          {/* Footer line inside board with audio-reactive sound bars + prototype label */}
          <div className="pt-1.5 border-t border-amber-200/15 flex items-center justify-between gap-2 text-[14px] text-amber-100/85">
            <span className="font-semibold leading-snug">
              {ar ? 'نموذج بصري · نص الكتاب + حساب · بدون صوت' : 'Maquette · texte du livre + calcul · voix préenregistrée'}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true" style={{ height: 22 }}>
              {barHeights.map((h, idx) => (
                <span
                  key={idx}
                  className="w-1.5 rounded-full transition-all duration-100"
                  style={{
                    height: `${h}px`,
                    background: isLiveSpeaking ? '#FFD25E' : 'rgba(255, 248, 225, 0.3)',
                  }}
                />
              ))}
            </span>
          </div>
        </div>

        {/* Attached teacher row directly under board with shared floor strip (no gap) */}
        <div
          className="relative px-3 pt-2 pb-2.5 flex items-end gap-2.5"
          style={{ background: '#FBF4E6', borderTop: '2px solid #EADFC9' }}
        >
          <div className="relative shrink-0 w-[124px] flex flex-col items-center">
            <div
              className={`relative z-10 w-[120px] h-[160px] transition-transform duration-300 ${nodClass}`}
              style={{
                transform: `${greet ? 'translateY(-2px) scale(1.02)' : `scale(${cueScale.toFixed(3)})`}`,
              }}
            >
              <div
                className="w-full h-full relative"
                style={{ boxShadow: cueGlow, borderRadius: '14px' }}
              >
                <div
                  className="w-full h-full relative"
                  style={isLiveSpeaking ? { animation: 'noorGentleBob 0.9s ease-in-out infinite' } : undefined}
                >
                  {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
                    <img
                      key={f}
                      src={`/noor/cut/${f}.png`}
                      alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''}
                      aria-hidden={f !== face}
                      draggable={false}
                      className="w-full h-full object-contain object-bottom select-none transition-opacity duration-300"
                      style={{
                        position: f === 'normal' ? 'relative' : 'absolute',
                        inset: f === 'normal' ? undefined : 0,
                        opacity: f === face ? 1 : 0,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            {/* Shared floor strip grounding Noor directly under the board */}
            <div
              className="relative z-20 -mt-1.5 w-[124px] h-3 rounded-full"
              style={{ background: '#EADFC9' }}
              aria-hidden="true"
            />
          </div>

          {/* Speech bubble attached to Noor with tail pointing toward her */}
          <div
            className="relative flex-1 min-w-0 rounded-2xl border-2 px-3.5 py-2.5 mb-1.5"
            style={{ background: '#FFFDF8', borderColor: '#EADFC9' }}
          >
            <span
              style={{
                position: 'absolute',
                insetInlineStart: -8,
                bottom: 16,
                width: 14,
                height: 14,
                background: '#FFFDF8',
                borderInlineStart: '2px solid #EADFC9',
                borderBottom: '2px solid #EADFC9',
                transform: 'rotate(45deg)',
              }}
              aria-hidden="true"
            />
            <p
              className="text-[15px] font-extrabold leading-snug"
              lang={ar ? 'ar' : 'fr'}
              aria-live="polite"
            >
              {caption}
            </p>
            {stage !== 'ask' && !done && (
              <p className="text-[14px] font-bold opacity-75 mt-1" role="status">
                {ar ? 'نور بتشرح' : isLiveSpeaking ? 'Noor parle' : 'Noor explique'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action controls kept cleanly above fixed bottom navigation */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col gap-1.5 text-center shrink-0">
        {done ? (
          <button
            type="button"
            onClick={() => onDone?.()}
            className="w-full min-h-[44px] rounded-[1.25rem] font-black text-[16px] shadow-sm"
            style={{ background: '#FFD25E' }}
          >
            {ar ? 'تابعي' : 'Continuer'}
          </button>
        ) : stage === 'ask' && picked !== null && right ? (
          <button
            type="button"
            onClick={next}
            className="w-full min-h-[44px] rounded-[1.25rem] font-black text-[16px] shadow-sm"
            style={{ background: '#FFD25E' }}
          >
            {ar ? 'التالي' : 'Suivant'}
          </button>
        ) : stage === 'ask' ? (
          <div className="flex gap-3 w-full">
            {[true, false].map((b) => (
              <button
                key={String(b)}
                type="button"
                onClick={() => answer(b)}
                className="flex-1 min-h-[44px] rounded-[1.25rem] font-black text-[16px] border-2"
                style={{ background: picked === b && wrong ? '#FFE0D6' : '#fff', borderColor: INK }}
              >
                {b ? (ar ? 'أيوه' : 'Oui') : ar ? 'لأ' : 'Non'}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Start gate overlay */}
      {voiced && !started && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-end pb-[96px] px-5 text-center"
          style={{ background: 'linear-gradient(180deg, rgba(251,244,230,0.12) 15%, rgba(251,244,230,0.97) 55%)' }}
        >
          <p className="text-[17px] font-black mb-0.5">Mademoiselle Noor</p>
          <p className="text-[14px] font-bold opacity-80 mb-2.5">{spec.title}</p>
          <button
            type="button"
            onClick={() => {
              ensureAudioContext();
              setStarted(true);
            }}
            className="w-full max-w-xs min-h-[52px] rounded-[1.25rem] font-black text-[16px] shadow-md inline-flex items-center justify-center gap-2"
            style={{ background: '#FFD25E' }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>Écouter Noor</span>
          </button>
          <p className="text-[14px] mt-2 opacity-75">Voix préenregistrée sur cet appareil. Aucun enregistrement n’est envoyé.</p>
          <p className="text-[14px] mt-1 opacity-65 leading-snug">
            Voix : Kokoro-82M (Apache-2.0), voix ff_siwis entraînée sur la base SIWIS (CC BY 4.0) : Yamagishi, Honnet, Garner, Lazaridis, Univ. d’Édimbourg. Synthèse hors ligne, voix générée (modifiée). Licence : creativecommons.org/licenses/by/4.0
          </p>
        </div>
      )}
    </div>
  );
};

