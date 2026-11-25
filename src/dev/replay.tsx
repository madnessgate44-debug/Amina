// Dev-only REPLAY harness. Retained/hand-authored fixture (not model output), real in-browser Kokoro voice.
// Measures from the user's click: model load, per-line synth, first sound. No Cloudflare call is made.
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { NoorSceneBoard } from '../components/session/NoorSceneBoard';
import { parseScene } from '../services/noorScene/noorScene';
import { splitForSpeech } from './splitForSpeech';
import fixture from '../../public/dev-fixtures/arm-handauthored-newformat.json';
const LINES = ["Le bras bouge grâce à des muscles qui travaillent ensemble.", "Quand tu plies le coude, le muscle à l'avant se contracte et celui de l'arrière se relâche.", "Quand tu tends le bras, c'est l'inverse.", "Les muscles tirent sur les os pour faire bouger le bras."];
const parsed = parseScene(JSON.stringify(fixture), 4);
function App() {
  const [step, setStep] = useState(-1); const [log, setLog] = useState<string[]>([]); const t0 = useRef(0);
  const L = (m: string) => { const s = `+${((performance.now() - t0.current) / 1000).toFixed(1)}s ${m}`; (window as any).__log = [...((window as any).__log || []), s]; setLog((x) => [...x, s]); };
  const go = async () => {
    t0.current = performance.now(); (window as any).__log = []; L('click');
    const v = await import('../services/noorVoice/noorVoice'); await v.loadVoice(); L('model loaded');
    const mode = new URLSearchParams(location.search).get('mode') || 'par'; // par | seq | all
    const mk = async (t: string, tag: string) => { const r = await v.synth(t); L(`${tag} synthesized (${(r.genMs / 1000).toFixed(1)} s for ${r.seconds.toFixed(1)} s audio)`); return { url: URL.createObjectURL(r.blob) }; };
    let get: (i: number) => Promise<{ url: string }>;
    if (mode === 'chunk') { get = async () => ({ url: '' }); }
    else if (mode === 'par') { const ps = LINES.map((t, i) => mk(t, `line ${i + 1}`)); get = (i) => ps[i]; }
    else if (mode === 'all') { const cs: { url: string }[] = []; for (let i = 0; i < LINES.length; i++) cs.push(await mk(LINES[i], `line ${i + 1}`)); get = async (i) => cs[i]; }
    else { const ps: Promise<{ url: string }>[] = []; ps[0] = mk(LINES[0], 'line 1'); get = (i) => ps[i]; (window as any).__next = (i: number) => { if (i < LINES.length && !ps[i]) ps[i] = mk(LINES[i], `line ${i + 1}`); }; }
    const CH = mode === 'chunk' ? splitForSpeech(LINES.join(' '), { firstMaxChars: 30, maxChars: 90 }) : LINES;
    if (mode === 'chunk') { (window as any).__chunks = CH; const out: { url: string }[] = []; const run = (async () => { for (let i = 0; i < CH.length; i++) { out[i] = await mk(CH[i], `chunk ${i + 1}`); } })(); get = async (i) => { while (!out[i]) { await new Promise((r) => setTimeout(r, 100)); } return out[i]; }; void run; }
    for (let i = 0; i < CH.length; i++) {
      const c = await get(i); const a = new Audio(c.url);
      await new Promise<void>((res) => { a.onplaying = () => { L(`line ${i + 1} SOUND STARTED`); setStep(i); if (mode === 'seq') (window as any).__next(i + 1); }; a.onended = () => res(); a.play().catch((e) => { L('play blocked ' + e); res(); }); });
    }
    L('done'); (window as any).__done = true;
  };
  if (!parsed.ok) return <pre>{parsed.error}</pre>;
  return <div style={{ width: 390, padding: 8, fontFamily: 'sans-serif', fontSize: 12 }}>
    <b>MAQUETTE · replay d'une scène écrite à la main (pas une sortie du modèle)</b>
    <NoorSceneBoard scene={parsed.scene} step={Math.max(0, step)} />
    <button id="go" onClick={go} style={{ padding: 8 }}>Écouter</button>
    <div style={{ fontSize: 11, marginTop: 6 }}>{step >= 0 ? LINES[step] : ''}</div>
    <pre style={{ fontSize: 10 }}>{log.join('\n')}</pre></div>;
}
createRoot(document.getElementById('r')!).render(<App />);
