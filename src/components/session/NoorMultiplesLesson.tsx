/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Multiples lesson (VISUAL PROTOTYPE, one lesson type). N, the listed multiples and the two
 * book sentences come from the official book text (multiplesSpec.ts); every number on screen
 * and every verdict is computed. Noor hops along a number line, shows "groups of N, rest 0",
 * then asks "is X a multiple of N ?" and answers from the arithmetic. Scripted shell, no model,
 * no voice, no recognition of the child's work beyond the tapped answer.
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
  // Voice: French only, pre-rendered offline (Kokoro, scripts/build-noor-voice.py). Arabic UI = captions only, no voice.
  const voiced = !ar;
  const [started, setStarted] = useState(!voiced);
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [said, setSaid] = useState('');
  const [greet, setGreet] = useState(true); // Noor stays centred while she greets, then steps aside
  const [stage, setStage] = useState<'hops' | 'groups' | 'ask'>('hops');
  const [hop, setHop] = useState(0); // multiples revealed on the line
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<null | boolean>(null);
  const [wrong, setWrong] = useState(false);
  const tok = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  mutedRef.current = muted;
  const stopAudio = () => { try { audio.current?.pause(); } catch { /* */ } audio.current = null; setSpeaking(false); };
  /** Say one line: show it, play its clip, resolve when the clip ends (or after a reading delay when silent). */
  const say = (key: string, my: number) => new Promise<void>((resolve) => {
    const text = script[key] || '';
    setSaid(text);
    const readDelay = () => window.setTimeout(resolve, 700 + text.length * 55);
    if (!voiced || mutedRef.current) { readDelay(); return; }
    const a = new Audio(`/noor-voice/${spec.id}/${key}.mp3`);
    audio.current = a;
    a.onplaying = () => { if (tok.current === my) setSpeaking(true); };
    a.onended = () => { setSpeaking(false); resolve(); };
    a.onerror = () => { setSpeaking(false); readDelay(); };
    a.play().catch(() => { setSpeaking(false); readDelay(); });
  });
  const alive = (my: number) => tok.current === my;
  useEffect(() => {
    tok.current += 1; const my = tok.current;
    stopAudio(); setGreet(true); setStage('hops'); setHop(0); setK(0); setPicked(null); setWrong(false); setSaid('');
    if (!started) return;
    (async () => {
      await say('hello', my); if (!alive(my)) return;
      setGreet(false); await new Promise((r) => window.setTimeout(r, 700)); if (!alive(my)) return;
      await say('intro', my); if (!alive(my)) return;
      for (let i = 0; i < listed.length; i++) { setHop(i + 1); await say(`hop${i}`, my); if (!alive(my)) return; }
      await new Promise((r) => window.setTimeout(r, 500)); if (!alive(my)) return;
      setStage('groups'); await say('groups', my); if (!alive(my)) return;
      setStage('ask'); await say('q0_ask', my);
    })();
    return () => { tok.current += 1; stopAudio(); };
  }, [spec.id, started]);

  const done = k >= questions.length;
  const q = questions[Math.min(k, questions.length - 1)];
  const right = picked !== null && picked === q.isMultiple;
  const face: Face = done ? 'proud' : stage !== 'ask' ? 'normal' : picked === null ? 'curious' : right ? 'proud' : 'encouraging';
  const demo = listed[2]; // 3rd multiple from the book list, e.g. 12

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
    const ok = v === q.isMultiple;
    setPicked(v); setWrong(!ok);
    tok.current += 1; stopAudio(); const my = tok.current;
    void say(ok ? `q${k}_right` : `q${k}_wrong`, my);
  };
  const next = () => {
    const nk = k + 1; setK(nk); setPicked(null); setWrong(false);
    tok.current += 1; stopAudio(); const my = tok.current;
    void say(nk >= questions.length ? 'done' : `q${nk}_ask`, my);
  };

  // number line geometry
  const X0 = 20, X1 = 320, top = listed[listed.length - 1] + n; const xOf = (v: number) => X0 + (v / top) * (X1 - X0);
  const showDots = stage === 'groups' || (stage === 'ask' && !done);
  const v = stage === 'groups' ? demo : q.value;
  // One boxed row per group of n dots: every full group looks the same; only a real remainder is coral and dashed.
  const R = n > 8 ? 5 : 7; const gap = R * 2 + 3; const gw = n * gap + 8; const W = 320;
  const perRow = Math.max(1, Math.floor(W / (gw + 6)));
  const groups = Math.floor(v / n); const rem = v % n; const nGroups = groups + (rem ? 1 : 0);
  const rows = Math.ceil(nGroups / perRow); const gh = gap + 8;
  const hopShown = stage === 'hops' ? hop : listed.length;
  return (
    <div className="flex-1 min-h-0 relative overflow-hidden" dir={ar ? 'rtl' : 'ltr'} style={{ background: '#FBF4E6', color: INK }}>
      <div className="absolute inset-x-0 top-0 h-[250px] overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        <style>{`@keyframes noorBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`}</style>
        <div className="absolute inset-0" style={{ transformOrigin: '50% 100%', transform: stage === 'ask' || done || !started || greet ? 'none' : (ar ? 'translateX(22%) scale(.6)' : 'translateX(-22%) scale(.6)'), transition: 'transform .7s ease-in-out' }}>
        <div className="absolute inset-0" style={speaking ? { animation: 'noorBob 0.9s ease-in-out infinite' } : undefined}>
        {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt={f === face ? (ar ? 'نور' : 'Miss Noor') : ''} aria-hidden={f !== face} draggable={false} className="absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 transition-opacity duration-300" style={{ height: 240, opacity: f === face ? 1 : 0 }} />
        ))}
        </div>
        </div>
      </div>
      <span className="absolute top-[206px] start-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{ar ? 'نموذج بصري · نص الكتاب + حساب · بدون صوت' : 'Maquette · texte du livre + calcul · voix préenregistrée'}</span>
      <div className="absolute inset-x-3 rounded-[1.25rem] border-[3px] overflow-hidden" style={{ top: 226, height: 296, background: 'linear-gradient(180deg,#1a5654 0%, #12403F 70%)', borderColor: '#EADFC9' }}>
        <p className="px-3 pt-2.5 text-[10.5px] leading-snug text-amber-100/90" dir="ltr" lang="fr">
          <span className="font-black text-amber-300">{ar ? 'من الكتاب: ' : 'Du livre : '}</span>
          {stage === 'hops' || done ? spec.sentenceDefine : spec.sentenceGroups}
        </p>
        {!done && (
          <div dir="ltr"><svg viewBox="0 0 340 64" className="w-full mt-1" aria-label="droite graduée">
            <line x1={X0} x2={X1} y1={40} y2={40} stroke="#EADFC9" strokeWidth={3} />
            {listed.slice(0, hopShown).map((m, i) => (
              <g key={m}>
                <path d={`M ${xOf(i === 0 ? 0 : listed[i - 1])} 38 Q ${(xOf(i === 0 ? 0 : listed[i - 1]) + xOf(m)) / 2} 6 ${xOf(m)} 38`} fill="none" stroke="#FFD25E" strokeWidth={2.5} />
                <circle cx={xOf(m)} cy={40} r={6} fill="#FFD25E" stroke={INK} strokeWidth={2} />
                <text x={xOf(m)} y={58} textAnchor="middle" fontSize={11} fontWeight={800} fill="#FFF8E1">{m}</text>
              </g>
            ))}
            <circle cx={xOf(0)} cy={40} r={4} fill="#EADFC9" /><text x={xOf(0)} y={58} textAnchor="middle" fontSize={11} fill="#EADFC9">0</text>
          </svg></div>
        )}
        {showDots && (
          <div className="flex flex-col items-center" dir="ltr">
            <p className="text-amber-200 font-black text-[20px]">{v}</p>
            <svg viewBox={`0 0 ${W} ${rows * (gh + 6)}`} className="mt-1" style={{ width: '100%', maxHeight: 150 }} aria-label={`${v} points en groupes de ${n}`}>
              {Array.from({ length: nGroups }, (_, g) => {
                const isRem = g >= groups; const cnt = isRem ? rem : n; const x0 = (g % perRow) * (gw + 6) + 2; const y0 = Math.floor(g / perRow) * (gh + 6) + 2;
                return (
                  <g key={g}>
                    <rect x={x0} y={y0} width={cnt * gap + 8} height={gh} rx={8} fill={isRem ? 'rgba(255,138,101,.15)' : 'rgba(255,210,94,.12)'} stroke={isRem ? '#FF8A65' : '#FFD25E'} strokeWidth={1.5} strokeDasharray={isRem ? '4 3' : undefined} />
                    {Array.from({ length: cnt }, (_, i) => <circle key={i} cx={x0 + 4 + i * gap + R + 1} cy={y0 + gh / 2} r={R} fill={isRem ? '#FF8A65' : '#FFD25E'} stroke={INK} strokeWidth={1.2} />)}
                  </g>
                );
              })}
            </svg>
            <p className="text-[11px] font-bold text-amber-100 mt-1">{stage === 'groups' || picked !== null ? `${v} = ${Math.floor(v / n)} × ${n}${v % n ? ` + ${v % n}` : ''}` : ar ? `مجموعات من ${n}` : `groupes de ${n}`}</p>
          </div>
        )}
        {done && <p dir="ltr" className="text-center text-amber-200 font-black text-[22px] mt-8">{listed.join(' · ')}…</p>}
      </div>
      {voiced && started && (
        <button type="button" onClick={() => { setMuted((m) => !m); stopAudio(); }} aria-pressed={muted} className="absolute top-[200px] end-3 z-20 min-h-[32px] px-3 rounded-full bg-[#12403F]/85 text-white text-[12px] font-extrabold">{muted ? '🔇 Son coupé' : '🔊 Son'}</button>
      )}
      {voiced && !started && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-end pb-[110px] px-6 text-center" style={{ background: 'linear-gradient(180deg, rgba(251,244,230,0) 30%, rgba(251,244,230,.95) 75%)' }}>
          <p className="text-[17px] font-black mb-1">Mademoiselle Noor</p>
          <p className="text-[13px] font-bold opacity-80 mb-3">{spec.title}</p>
          <button type="button" onClick={() => setStarted(true)} className="w-full max-w-xs min-h-[52px] rounded-[1.25rem] font-black text-[16px] shadow-md" style={{ background: '#FFD25E' }}>🔊 Écouter Noor</button>
          <p className="text-[11px] mt-2 opacity-70">Voix préenregistrée sur cet appareil. Aucun enregistrement n’est envoyé.</p>
          <p className="text-[9px] mt-1 opacity-60 leading-tight">Voix : Kokoro-82M (Apache-2.0), voix ff_siwis entraînée sur la base SIWIS (CC BY 4.0) : Yamagishi, Honnet, Garner, Lazaridis, Univ. d’Édimbourg. Synthèse hors ligne, voix générée (modifiée). Licence : creativecommons.org/licenses/by/4.0</p>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 pb-[88px] px-4 max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <div className="flex items-end gap-3 w-full">
          <img src={`/noor/${face}.webp`} alt="" draggable={false} className="shrink-0 w-[52px] h-[64px] rounded-[1.25rem] object-cover object-top border-2" style={{ borderColor: '#EADFC9' }} />
          <p className="flex-1 text-start text-[15px] font-extrabold leading-snug min-h-[3.2rem]" lang={ar ? 'ar' : 'fr'} aria-live="polite">{caption}</p>
        </div>
        {done ? (
          <button type="button" onClick={() => onDone?.()} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'تابعي' : 'Continuer'}</button>
        ) : stage === 'ask' && picked !== null && right ? (
          <button type="button" onClick={next} className="w-full min-h-[46px] rounded-[1.25rem] font-black text-[15px] shadow-md" style={{ background: '#FFD25E' }}>{ar ? 'التالي' : 'Suivant'}</button>
        ) : stage === 'ask' ? (
          <div className="flex gap-3 w-full">
            {[true, false].map((b) => (
              <button key={String(b)} type="button" onClick={() => answer(b)} className="flex-1 min-h-[46px] rounded-[1.25rem] font-black text-[15px] border-2" style={{ background: picked === b && wrong ? '#FFE0D6' : '#fff', borderColor: INK }}>{b ? (ar ? 'أيوه' : 'Oui') : (ar ? 'لأ' : 'Non')}</button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] font-bold opacity-70" role="status">{ar ? 'نور بتشرح…' : speaking ? 'Noor parle…' : 'Noor explique…'}</p>
        )}
      </div>
    </div>
  );
};
