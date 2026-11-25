// Dev-only harness: renders a saved scene fixture at a given step/progress. No network, no model call.
import { createRoot } from 'react-dom/client';
import { NoorSceneBoard } from '../components/session/NoorSceneBoard';
import { parseScene } from '../services/noorScene/noorScene';
const q = new URLSearchParams(location.search);
(async () => {
  const raw = await (await fetch(q.get('src') || '/dev-fixtures/muscles-recorded.json')).text();
  const p = parseScene(raw, Number(q.get('n') || 4));
  const root = createRoot(document.getElementById('r')!);
  if (!p.ok) { root.render(<pre>{p.error}</pre>); return; }
  (window as any).__dropped = p.dropped;
  root.render(<div style={{ width: 390, padding: 8, background: '#fff' }}><NoorSceneBoard scene={p.scene} step={0} at={{ step: Number(q.get('step') || 0), p: Number(q.get('p') || 1) }} /></div>);
})();
