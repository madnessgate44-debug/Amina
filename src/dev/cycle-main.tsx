// The dev page's entry: mount the renderer into #root. Nothing else lives here, so that
// src/dev/cycle.tsx stays a pure component module an app can import without booting a root.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { LessonRenderer, pickPlan } from './cycle';

createRoot(document.getElementById('root') as HTMLElement).render(<LessonRenderer plan={pickPlan()} />);
