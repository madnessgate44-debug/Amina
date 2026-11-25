// Dev-only REPLAY harness. Retained/hand-authored fixture (not model output), real in-browser Kokoro voice.
// Measures from the user's click: model load, per-line synth, first sound. No Cloudflare call is made.
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { NoorSceneBoard } from '../components/session/NoorSceneBoard';
import { parseScene } from '../services/noorScene/noorScene';
import fixture from '../../public/dev-fixtures/arm-handauthored-newformat.json';
const LINES = ["Le bras bouge grâce à des muscles qui travaillent ensemble.", "Quand tu plies le coude, le muscle à l'avant se contracte et celui de l'arrière se relâche.", "Quand tu tends le bras, c'est l'inverse.", "Les muscles tirent sur les os pour faire bouger le bras."];
const parsed = parseScene(JSON.stringify(fixture), 4);
function App() {
  const [step, setStep] = useState(-1); const [log, setLog] = useState<string[]>([]); const t0 = useRef(0);
  const L = (m: string) => { const s = `+${((performance.now() - t0.current) / 1000).toFixed(1)}s ${m}`; (window as any).__log = [...((window as any).__log || []), s]; setLog((x) => [...x, s]); };
  const go = async () => {
    t0.current = performance.now(); (window as any).__log = []; L('click');
    const v = await import('../services/noorVoice/noorVoice'); await v.loadVoice(); L('model loaded');
    const clips: { url: string }[] = [];
    const first = await v.synth(LINES[0]); L(`line 1 synthesized (${first.genMs} ms, ${first.seconds.toFixed(1)} s audio)`); clips.push({ url: URL.createObjectURL(first.blob) });
    const rest = LINES.slice(1).map((t) => v.synth(t).then((r) => { L(`prefetched a line (${r.genMs} ms)`); return { url: URL.createObjectURL(r.blob) }; }));
    for (let i = 0; i < LINES.length; i++) {
      const c = i === 0 ? clips[0] : await rest[i - 1]; const a = new Audio(c.url);
      await new Promise<void>((res) => { a.onplaying = () => { L(`line ${i + 1} SOUND STARTED`); setStep(i); }; a.onended = () => res(); a.play().catch((e) => { L('play blocked ' + e); res(); }); });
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
