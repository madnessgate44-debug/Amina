import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installAiGate } from './utils/aiGate';
import { ManifestPlayer } from './components/curriculum/ManifestPlayer';
import { maybeSeedDevLearner } from './dev/seedLearner';
import VisualLab from './dev/VisualLab';

installAiGate();

const manifestPath = new URLSearchParams(window.location.search).get('manifest');
const start = () => {
  const root = createRoot(document.getElementById('root')!);
  if (manifestPath && manifestPath.startsWith('/lessons/')) {
    // Player-only view: plays one lesson from a scene manifest, no learner data.
    void fetch(manifestPath)
      .then((r) => r.json())
      .then((m) => root.render(<StrictMode><div className="h-[100dvh]"><ManifestPlayer manifest={m} /></div></StrictMode>));
    return;
  }
  if (new URLSearchParams(window.location.search).has('visuals')) {
    // Preview page for the visual teaching templates. No learner data, no lesson route.
    root.render(
      <StrictMode>
        <VisualLab />
      </StrictMode>,
    );
    return;
  }
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};

// Recording helper: `?dev=1&seed=fr` writes a demo learner before the app reads
// storage. It never touches an onboarded profile, and a normal launch renders
// straight away.
maybeSeedDevLearner().finally(start);

// Installable app: register the service worker. Only in production, and never
// fail the app if registration is unavailable. BASE_URL respects a subpath host.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {});
  });
}
