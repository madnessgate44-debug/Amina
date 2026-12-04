import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installAiGate } from './utils/aiGate';
import { maybeSeedDevLearner } from './dev/seedLearner';

installAiGate();

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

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
