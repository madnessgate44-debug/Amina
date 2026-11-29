/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Multiples lesson prototype. N, listed multiples, and book sentences come from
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

  const stopMeter = () => {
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
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.75;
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
    const ctx = ensureAudioContext();
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;
    try {
      const src = ctx.createMediaElementSource(el);
      src.connect(analyser);
      sourceNodeRef.current = src;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!speakingRef.current) {
          setAudioLevel(0);
          return;
        }
        try {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = data.length ? sum / (data.length * 255) : 0;
          setAudioLevel(Math.min(1, Math.max(speakingRef.current ? 0.18 : 0, avg * 1.8)));
        } catch {
          setAudioLevel(speakingRef.current ? 0.35 : 0);
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      stopMeter();
    }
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
        if (tok.current === my) {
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
  const face: Face = done ? 'proud' : stage !== 'ask' ? 'normal' : picked === null ? 'curious' : right ? 'proud' : 'encouraging';
  const demo = listed[2];

  let caption = '';
  if (!ar) caption = said;
  else if (done) caption = 'برافو! خلصتي التلاتة.';
  else if (stage === 'hops') caption = `باقفز ${n} ${n} على الخط: ${listed.slice(0, Math.max(hop, 1)).join('، ')}…`;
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
  const X0 = 20;
  const X1 = 320;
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

  // Audio-reactive cue: combines real analyser level when available with speaking fallback.
  const activeCue = speaking ? Math.max(0.25, audioLevel) : 0;
  const cueScale = 1 + activeCue * 0.04;
  const cueGlow =
    activeCue > 0.05
      ? `0 0 0 ${Math.round(4 + activeCue * 8)}px rgba(255, 210, 94, ${(0.18 + activeCue * 0.35).toFixed(2)})`
      : 'none';
  const barHeights = [
    speaking ? Math.round(7 + activeCue * 13) : 6,
    speaking ? Math.round(10 + Math.min(1, activeCue * 1.25) * 14) : 6,
    speaking ? Math.round(7 + activeCue * 11) : 6,
  ];

  const nodClass =
    answerPulse === 'right'
      ? 'scale-105 -translate-y-1'
      : answerPulse === 'wrong'
        ? 'scale-95 translate-y-0.5'
        : '';

  return (
    <div
      className="flex-1 min-h-0 h-full relative overflow-y-auto flex flex-col justify-between pt-[120px] pb-[88px] px-3 gap-2"
      dir={ar ? 'rtl' : 'ltr'}
      style={{ background: '#FBF4E6', color: INK }}
    >
      <style>{`
        @keyframes noorGentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      {/* Main lesson stage: large Noor cut-out at start side overlapping board edge + tall board */}
      <div className="relative z-10 flex-1 min-h-[340px] flex flex-col justify-center">
        <div className="relative w-full flex items-center">
          {/* Large Noor upper-body figure (>= 228px tall) at start side, overlapping board slightly */}
          <div
            className={`relative z-20 shrink-0 w-[132px] h-[228px] -me-4 transition-transform duration-300 ${nodClass}`}
            style={{
              transform: `${greet ? 'translateX(12px) scale(1.02)' : `scale(${cueScale.toFixed(3)})`}`,
            }}
          >
            <div
              className="w-full h-full relative rounded-2xl overflow-hidden"
              style={{
                background: 'radial-gradient(75% 85% at 50% 100%, #EADFC9 0%, rgba(251,244,230,0) 80%)',
                boxShadow: cueGlow,
              }}
            >
              <div
                className="w-full h-full relative"
                style={speaking ? { animation: 'noorGentleBob 0.9s ease-in-out infinite' } : undefined}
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

          {/* Vertically centred board card */}
          <div
            className="relative z-10 flex-1 min-w-0 min-h-[272px] rounded-[1.25rem] border-[3px] ps-5 pe-3 py-3 flex flex-col justify-between"
            style={{
              background: 'linear-gradient(180deg,#1a5654 0%, #12403F 72%)',
              borderColor: '#EADFC9',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] leading-snug text-amber-100 font-medium flex-1" dir="ltr" lang="fr">
                <span className="font-black text-amber-300">{ar ? 'من الكتاب: ' : 'Du livre : '}</span>
                {stage === 'hops' || done ? spec.sentenceDefine : spec.sentenceGroups}
              </p>
              {voiced && started && (
                <button
                  type="button"
                  onClick={() => {
                    setMuted((m) => !m);
                    stopAudio();
                  }}
                  aria-pressed={muted}
                  className="shrink-0 min-h-[44px] px-2.5 rounded-full bg-[#0c2d2c] text-white text-[11px] font-extrabold border border-amber-200/30"
                >
                  {muted ? '🔇' : '🔊'}
                </button>
              )}
            </div>

            {!done && stage === 'hops' && (
              <div className="my-1 flex flex-col gap-2" dir="ltr">
                <svg viewBox="0 0 340 108" className="w-full" style={{ minHeight: 112, maxHeight: 146 }} aria-label="droite graduée">
                  <line x1={X0} x2={X1} y1={66} y2={66} stroke="#EADFC9" strokeWidth={4} />
                  <circle cx={xOf(0)} cy={66} r={5.5} fill="#EADFC9" />
                  <text x={xOf(0)} y={90} textAnchor="middle" fontSize={15} fontWeight={800} fill="#EADFC9">
                    0
                  </text>
                  {listed.slice(0, hopShown).map((m, i) => {
                    const prev = i === 0 ? 0 : listed[i - 1];
                    const xPrev = xOf(prev);
                    const xCurr = xOf(m);
                    return (
                      <g key={m}>
                        <path
                          d={`M ${xPrev} 62 Q ${(xPrev + xCurr) / 2} 22 ${xCurr} 62`}
                          fill="none"
                          stroke="#FFD25E"
                          strokeWidth={3.5}
                        />
                        <circle cx={xCurr} cy={66} r={9} fill="#FFD25E" stroke={INK} strokeWidth={2.2} />
                        <text x={xCurr} y={92} textAnchor="middle" fontSize={16} fontWeight={900} fill="#FFF8E1">
                          {m}
                        </text>
                      </g>
                    );
                  })}
                  {/* Pointer marker on current multiple */}
                  <g transform={`translate(${pointerX}, 14)`} style={{ transition: 'transform 350ms ease-out' }} aria-hidden="true">
                    <polygon points="-7,-7 7,-7 0,5" fill="#FF8A65" stroke="#FFF8E1" strokeWidth={1.3} />
                  </g>
                </svg>
                <div className="flex items-center justify-between px-1 pt-1 border-t border-amber-200/20">
                  <span className="text-[11px] font-bold text-amber-200/85">
                    {ar ? `مضاعفات ${n}` : `Multiples de ${n}`}
                  </span>
                  <span className="text-[16px] font-black tracking-wide text-amber-300">
                    {listed.slice(0, Math.max(hopShown, 1)).join(', ')}
                    {hopShown < listed.length ? '…' : ''}
                  </span>
                </div>
              </div>
            )}

            {showDots && (
              <div className="flex flex-col items-center my-1" dir="ltr">
                <p className="text-amber-200 font-black text-[23px] leading-tight">{v}</p>
                <svg
                  viewBox={`0 0 ${W} ${Math.max(gh + 20, rows * (gh + 6) + 14)}`}
                  className="mt-1"
                  style={{ width: '100%', minHeight: 116, maxHeight: 158 }}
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
                    <polygon points="-6,-6 6,-6 0,4" fill="#FF8A65" stroke="#FFF8E1" strokeWidth={1.2} />
                  </g>
                </svg>
                <p className="text-[12px] font-bold text-amber-100 mt-0.5">
                  {stage === 'groups' || picked !== null
                    ? `${v} = ${Math.floor(v / n)} × ${n}${v % n ? ` + ${v % n}` : ''}`
                    : ar
                      ? `مجموعات من ${n}`
                      : `groupes de ${n}`}
                </p>
              </div>
            )}

            {done && (
              <div className="py-6 text-center">
                <p dir="ltr" className="text-amber-200 font-black text-[24px]">
                  {listed.join(' · ')}…
                </p>
              </div>
            )}

            {/* Footer line inside board card with audio-reactive sound bars + prototype label */}
            <div className="pt-1.5 border-t border-amber-200/15 flex items-center justify-between gap-2 text-[10px] text-amber-100/80">
              <span className="truncate font-bold">
                {ar ? 'نموذج بصري · نص الكتاب + حساب · بدون صوت' : 'Maquette · texte du livre + calcul · voix préenregistrée'}
              </span>
              <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true" style={{ height: 20 }}>
                {barHeights.map((h, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 rounded-full transition-all duration-100"
                    style={{
                      height: `${h}px`,
                      background: speaking ? '#FFD25E' : 'rgba(255, 248, 225, 0.3)',
                    }}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Caption and action controls above fixed bottom navigation */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col gap-2 text-center shrink-0">
        <div className="flex items-center gap-2.5 w-full">
          <img
            src={`/noor/${face}.webp`}
            alt={ar ? 'نور' : 'Miss Noor'}
            draggable={false}
            className="shrink-0 w-[46px] h-[56px] rounded-[1rem] object-cover object-top border-2"
            style={{ borderColor: '#EADFC9' }}
          />
          <p
            className="flex-1 text-start text-[14px] font-extrabold leading-snug min-h-[2.75rem]"
            lang={ar ? 'ar' : 'fr'}
            aria-live="polite"
          >
            {caption}
          </p>
        </div>

        {done ? (
          <button
            type="button"
            onClick={() => onDone?.()}
            className="w-full min-h-[44px] rounded-[1.25rem] font-black text-[15px] shadow-sm"
            style={{ background: '#FFD25E' }}
          >
            {ar ? 'تابعي' : 'Continuer'}
          </button>
        ) : stage === 'ask' && picked !== null && right ? (
          <button
            type="button"
            onClick={next}
            className="w-full min-h-[44px] rounded-[1.25rem] font-black text-[15px] shadow-sm"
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
                className="flex-1 min-h-[44px] rounded-[1.25rem] font-black text-[15px] border-2"
                style={{ background: picked === b && wrong ? '#FFE0D6' : '#fff', borderColor: INK }}
              >
                {b ? (ar ? 'أيوه' : 'Oui') : ar ? 'لأ' : 'Non'}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] font-bold opacity-75 min-h-[20px] flex items-center justify-center" role="status">
            {ar ? 'نور بتشرح…' : speaking ? 'Noor parle…' : 'Noor explique…'}
          </p>
        )}
      </div>

      {/* Start gate overlay */}
      {voiced && !started && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-end pb-[96px] px-5 text-center"
          style={{ background: 'linear-gradient(180deg, rgba(251,244,230,0.12) 15%, rgba(251,244,230,0.97) 55%)' }}
        >
          <p className="text-[17px] font-black mb-0.5">Mademoiselle Noor</p>
          <p className="text-[13px] font-bold opacity-80 mb-2.5">{spec.title}</p>
          <button
            type="button"
            onClick={() => {
              ensureAudioContext();
              setStarted(true);
            }}
            className="w-full max-w-xs min-h-[52px] rounded-[1.25rem] font-black text-[16px] shadow-md"
            style={{ background: '#FFD25E' }}
          >
            🔊 Écouter Noor
          </button>
          <p className="text-[11px] mt-2 opacity-70">Voix préenregistrée sur cet appareil. Aucun enregistrement n’est envoyé.</p>
          <p className="text-[9px] mt-1 opacity-60 leading-tight">
            Voix : Kokoro-82M (Apache-2.0), voix ff_siwis entraînée sur la base SIWIS (CC BY 4.0) : Yamagishi, Honnet, Garner, Lazaridis, Univ. d’Édimbourg. Synthèse hors ligne, voix générée (modifiée). Licence : creativecommons.org/licenses/by/4.0
          </p>
        </div>
      )}
    </div>
  );
};

