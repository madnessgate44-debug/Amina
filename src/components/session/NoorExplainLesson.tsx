/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Noor explains a book section (ADULT TEST, off by default). The book text goes to the
 * server route /api/noor-plan, which asks a language model for a short scene plan and checks
 * it (see src/services/noorPlan). Each spoken line is shown with its check result. Lines that
 * did not pass are marked "not checked against the book" and are never presented as fact.
 * Not a guarantee of correctness. No child data, audio or identity is sent: the only inputs
 * are the book sentences and a question typed in this panel. The voice here is the device's
 * own speech engine, if any; its name and whether it is local are shown, not assumed.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NoorSceneBoard } from './NoorSceneBoard';
import type { Scene } from '../../services/noorScene/noorScene';
import { Pause, Play, SkipForward } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { CheckedPlan } from '../../services/noorPlan/noorPlan';
import { quoteInSource } from '../../services/noorPlan/noorPlan';

const INK = '#12403F';
type Face = 'normal' | 'curious' | 'proud' | 'encouraging';
interface Turn { role: 'user' | 'assistant'; content: string }
interface Meta { model: string; neurons: number | null; ms: number; attempts?: number; judge?: { model: string; ran: boolean } }

export const NoorExplainLesson: React.FC<{ title: string; sentences: string[]; rtl?: boolean; onBack: () => void }> = ({ title, sentences, rtl, onBack }) => {
  const { language } = useApp();
  const ar = language === 'ar';
  const [plan, setPlan] = useState<CheckedPlan | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speak, setSpeak] = useState(false);
  const [voiceInfo, setVoiceInfo] = useState('');
  const [scene, setScene] = useState<Scene | null>(null);
  const [sceneStat, setSceneStat] = useState('');
  const [nv, setNv] = useState(false);
  const [nvStat, setNvStat] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [q, setQ] = useState('');
  const history = useRef<Turn[]>([]);
  const t = (fr: string, a: string) => (ar ? a : fr);

  const ask = useCallback(async (question?: string) => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch('/api/noor-plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: ar ? 'ar' : 'fr', title, sentences, question, history: history.current }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.plan) { setErr(j?.error || `http-${r.status}`); setMeta(j?.meta || null); setPlaying(false); setPlan(null); try { speechSynthesis.cancel(); } catch { /* none */ } return; }
      const p: CheckedPlan = j.plan;
      if (question) history.current.push({ role: 'user', content: question });
      history.current.push({ role: 'assistant', content: p.lines.map((l) => l.text).join(' ') });
      setPlan(p); setMeta(j.meta); setI(0); setPlaying(false); setScene(null); setSceneStat(t('Noor prépare le schéma…', 'نور بتجهّز الرسم…'));
      void (async () => { try {
        const rs = await fetch('/api/noor-scene', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: ar ? 'ar' : 'fr', title, sentences, lines: p.lines.map((l) => l.text) }) });
        const js = await rs.json().catch(() => ({}));
        if (!rs.ok || !js.scene) { setSceneStat(t('Schéma indisponible', 'الرسم غير متاح') + ` (${js?.error || rs.status}${js?.reason ? ': ' + js.reason : ''})`); setPlaying(true); return; }
        setScene(js.scene); setPlaying(true); setSceneStat(`${t('Schéma généré par IA : peut être faux', 'رسم مولّد بالذكاء الاصطناعي: قد يكون خاطئًا')} · ${js.meta?.model} · ${js.meta?.ms} ms${js.dropped?.length ? ' · ' + js.dropped.length + ' ' + t('éléments ignorés', 'عناصر مهملة') : ''}`);
      } catch { setSceneStat(t('Schéma indisponible', 'الرسم غير متاح') + ' (network)'); setPlaying(true); } })();
    } catch { setErr('network'); setPlaying(false); setPlan(null); try { speechSynthesis.cancel(); } catch { /* none */ } } finally { setBusy(false); }
  }, [ar, title, sentences]);
  useEffect(() => { history.current = []; void ask(); }, [ask]);

  const line = plan?.lines[i];
  const done = !!plan && i >= plan.lines.length;
  const voiceDrives = nv && !ar && !!line && line.verified;
  // Noor test voice (French only): Kokoro in the browser, IPA from our server. Lines are prepared in the background, one after the other,
  // and played in order; the next line starts when the audio ends.
  const clips = useRef<Map<string, Promise<{ url: string; seconds: number; genMs: number }>>>(new Map());
  const [ready, setReady] = useState(0);
  const getClip = useCallback((text: string) => {
    let pr = clips.current.get(text);
    if (!pr) {
      pr = import('../../services/noorVoice/noorVoice').then((m) => m.synth(text)).then((r) => ({ url: URL.createObjectURL(r.blob), seconds: r.seconds, genMs: r.genMs }));
      pr.catch(() => clips.current.delete(text)); clips.current.set(text, pr);
    }
    return pr;
  }, []);
  useEffect(() => {
    if (!nv || ar || !plan) return;
    let dead = false;
    (async () => {
      setNvStat(t('Préparation de la voix (première fois : ~90 Mo)…', ''));
      try {
        let n = 0;
        for (const l of plan.lines) { if (dead) return; if (!l.verified) continue; await getClip(l.text); n++; setReady(n); }
        if (!dead) setNvStat(t('Voix synthétique de test prête', ''));
      } catch (e) { if (!dead) { setNvStat(t('Voix indisponible : ', '') + String((e as Error)?.message || e).slice(0, 80)); setNv(false); } }
    })();
    return () => { dead = true; };
  }, [nv, plan]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!voiceDrives || !playing || !line) { audioRef.current?.pause(); return; }
    let dead = false;
    (async () => {
      try {
        const c = await getClip(line.text);
        if (dead) return;
        const a = new Audio(c.url); audioRef.current = a;
        a.onended = () => { if (!dead) setI((x) => x + 1); };
        await a.play();
      } catch (e) { if (!dead) { setNvStat(t('Voix indisponible : ', '') + String((e as Error)?.message || e).slice(0, 80)); setNv(false); } }
    })();
    return () => { dead = true; audioRef.current?.pause(); };
  }, [voiceDrives, playing, line]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!plan || !playing || done || voiceDrives) return;
    const len = plan.lines[i].text.length;
    const id = window.setTimeout(() => setI((x) => x + 1), 1200 + len * 45);
    return () => window.clearTimeout(id);
  }, [plan, i, playing, done, voiceDrives]);

  // Device voice, only if the user turns it on. Report what the engine says about itself.
  useEffect(() => {
    if (!speak || !line || !line.verified || typeof speechSynthesis === 'undefined') return; // flagged lines are shown with a warning, never spoken
    const u = new SpeechSynthesisUtterance(line.text);
    u.lang = ar ? 'ar-SA' : 'fr-FR';
    const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(u.lang.slice(0, 2)));
    if (v) { u.voice = v; setVoiceInfo(`${v.name} · ${v.localService ? t('sur l’appareil', 'على الجهاز') : t('voix distante possible', 'قد يكون الصوت عن بعد')}`); } else setVoiceInfo(t('aucune voix disponible', 'لا يوجد صوت'));
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    return () => { speechSynthesis.cancel(); };
  }, [speak, line, ar]); // eslint-disable-line react-hooks/exhaustive-deps

  const litIdx = useMemo(() => (line?.quote ? sentences.findIndex((s) => quoteInSource(line.quote, [s])) : -1), [line, sentences]);
  const face: Face = err ? 'normal' : busy ? 'curious' : done ? 'curious' : line && !line.verified ? 'curious' : 'normal';
  const reasonText = (r?: string) => r === 'translated' ? t('traduit : sens non contrôlé', 'مترجَم: المعنى غير مفحوص') : r === 'arithmetic' ? t('calcul à revérifier', 'الحساب يحتاج مراجعة') : r === 'no-quote' ? t('pas retrouvé dans le livre', 'لم أجده في الكتاب') : r === 'judge-no' ? t('un 2e modèle doute', 'نموذج ثانٍ يشك') : r === 'judge-unchecked' ? t('2e modèle indisponible', 'النموذج الثاني غير متاح') : t('non vérifié', 'غير مُتحقَّق منه');
  const boardDir = rtl === undefined ? undefined : rtl ? 'rtl' : 'ltr';

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col" dir={ar ? 'rtl' : 'ltr'} style={{ background: '#FBF4E6', color: INK }} data-testid="noor-explain">
      <div className="relative shrink-0 overflow-hidden" style={{ height: scene ? 120 : 190, transition: 'height .6s' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 100%, #EADFC9 0%, #FBF4E6 75%)' }} />
        {(['normal', 'curious', 'proud', 'encouraging'] as const).map((f) => (
          <img key={f} src={`/noor/cut/${f}.png`} alt="" aria-hidden draggable={false} className="absolute h-full w-auto max-w-none object-contain" style={{ bottom: 0, left: scene ? '30%' : '50%', transform: 'translateX(-50%)', opacity: f === face ? 1 : 0, transition: 'opacity .25s, left .6s' }} />
        ))}
        <span className="absolute bottom-1 start-2 text-[10px] font-bold px-2 py-1 rounded-full bg-[#12403F] text-white">{t('Essai IA · adultes · Maquette', 'تجربة ذكاء اصطناعي · للكبار · نموذج')}</span>
        <button type="button" onClick={onBack} className="absolute bottom-1 end-2 text-[11px] font-black px-2.5 py-1 rounded-full bg-white/90 border border-[#12403F]/30">{t('Retour', 'رجوع')}</button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-[88px] space-y-2">
        <p className="text-[10.5px] leading-snug font-semibold opacity-80">{t('Le texte du livre est envoyé à un service d’IA pour générer cette explication. Ne saisis aucune donnée personnelle. Les vérifications ne garantissent pas que tout est vrai.', 'نص الكتاب يُرسل إلى خدمة ذكاء اصطناعي لتوليد هذا الشرح. لا تكتب أي بيانات شخصية. التحقق لا يضمن أن كل شيء صحيح.')}</p>
        {scene && <NoorSceneBoard scene={scene} step={Math.min(i, scene.steps.length - 1)} />}
        {!scene && sceneStat && <p className="text-[10px] font-bold opacity-80">{sceneStat}</p>}
        {scene && sceneStat && <p className="text-[10px] font-bold opacity-80">{sceneStat}</p>}
        {!scene && <div className="rounded-[1.1rem] border-[3px] p-2 space-y-1" style={{ background: INK, borderColor: '#FFD25E' }}>
          <p className="text-[11px] font-black text-amber-200 uppercase" dir={boardDir}>{title}</p>
          {sentences.map((s, k) => (
            <p key={k} dir={boardDir} className="rounded-lg px-2.5 py-1 text-[12px] leading-[1.3] font-semibold" style={{ background: k === litIdx ? '#FFD25E' : 'rgba(255,255,255,.14)', color: k === litIdx ? INK : '#fff' }}>{s}</p>
          ))}
          {plan && plan.board.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">{plan.board.map((b, k) => <span key={k} className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-[#12403F]" style={{ animation: 'none' }}>{b.label}</span>)}</div>
          )}
        </div>}

        <div className="rounded-2xl bg-white/90 border border-[#12403F]/15 p-2.5 min-h-[84px]" aria-live="polite">
          {busy && <p className="text-[14px] font-extrabold">{t('Noor prépare son explication…', 'نور بتجهّز الشرح…')}</p>}
          {!busy && err && <p className="text-[13px] font-bold">{t('Je n’ai pas pu générer l’explication', 'ما قدرتش أولّد الشرح')} ({err}). {t('Rien n’est inventé: le texte du livre reste affiché.', 'ولا حاجة متألفة: نص الكتاب لسه قدامك.')}</p>}
          {!busy && !err && line && (
            <div>
              <p className="text-[15px] font-extrabold leading-snug" lang={ar ? 'ar' : 'fr'}>{line.text}</p>
              {!line.verified && <p className="mt-1 text-[11px] font-black inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-400">{t('Contrôle non passé', 'لم يجتز الفحص')} · {reasonText(line.reason)}</p>}
              {line.verified && <p className="mt-1 text-[11px] font-bold text-emerald-800">{t('Citation retrouvée dans le livre · le sens peut rester faux', 'الاقتباس موجود في الكتاب · وقد يبقى المعنى خاطئًا')}</p>}
            </div>
          )}
          {!busy && !err && done && plan && <p className="text-[15px] font-extrabold">{plan.question}</p>}
        </div>

        {!ar && !plan && !err && <label className="text-[11px] font-bold flex items-center gap-1"><input type="checkbox" checked={nv} onChange={(e) => setNv(e.target.checked)} />Voix Noor (test)</label>}
        {!busy && plan && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'pause' : 'lecture'} className="w-10 h-10 rounded-full flex items-center justify-center border border-[#12403F]/30 bg-white">{playing ? <Pause size={16} /> : <Play size={16} />}</button>
            <button type="button" onClick={() => { setI(0); setPlaying(true); }} aria-label="replay" className="w-10 h-10 rounded-full flex items-center justify-center border border-[#12403F]/30 bg-white text-[15px]">⏮</button>
            <button type="button" onClick={() => setI((x) => Math.min(x + 1, plan.lines.length))} aria-label="next" className="w-10 h-10 rounded-full flex items-center justify-center border border-[#12403F]/30 bg-white"><SkipForward size={16} /></button>
            <label className="text-[11px] font-bold flex items-center gap-1"><input type="checkbox" checked={speak} onChange={(e) => { setSpeak(e.target.checked); if (e.target.checked) setNv(false); }} />{t('Voix de l’appareil', 'صوت الجهاز')}</label>
            {!ar && <label className="text-[11px] font-bold flex items-center gap-1"><input type="checkbox" checked={nv} onChange={(e) => { setNv(e.target.checked); if (e.target.checked) setSpeak(false); }} />Voix Noor (test)</label>}
            {speak && voiceInfo && <span className="text-[10px] opacity-70">{voiceInfo}</span>}
          </div>
        )}

        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = q.trim(); if (v && !busy) { setQ(''); void ask(v); } }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} placeholder={t('Pose une question sur le texte', 'اسأل سؤالًا عن النص')} className="flex-1 min-w-0 rounded-xl border border-[#12403F]/30 px-3 py-2 text-[13px] bg-white" aria-label="question" />
          <button type="submit" disabled={busy || !q.trim()} className="px-3 rounded-xl font-black text-[13px] disabled:opacity-40" style={{ background: '#FFD25E', color: INK }}>{t('Envoyer', 'إرسال')}</button>
          <span className="self-center text-[10px] font-bold opacity-60 leading-tight max-w-[60px]">{t('Micro : indisponible', 'الميكروفون غير متاح')}</span>
        </form>
        {nvStat && <p className="text-[10px] font-bold opacity-80" data-testid="nv-stat">{nvStat}</p>}
        {meta && <p className="text-[9.5px] opacity-60 break-all">{t('Modèle', 'النموذج')}: {meta.model} · {t('contrôle', 'مراجع')}: {meta.judge?.ran ? meta.judge.model : t('aucun contrôle du sens', 'لا فحص للمعنى')} · {meta.ms} ms{meta.neurons != null ? ` · ${Math.round(meta.neurons)} neurons` : ''}</p>}
      </div>
    </div>
  );
};
