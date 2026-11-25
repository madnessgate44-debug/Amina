/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DesignReviewBanner } from './components/layout/DesignReviewBanner';
import { isDesignReviewBuild } from './components/layout/designReviewWarning';

// Persistent design-review warning; only in builds made with VITE_NOOR_DESIGN_REVIEW=1.
function DesignReviewGate() {
  const { language } = useApp();
  return isDesignReviewBuild((import.meta as any).env?.VITE_NOOR_DESIGN_REVIEW) ? <DesignReviewBanner language={language} /> : null;
}
import { AppShell } from './components/layout/AppShell';

export default function App() {
  return (
    <AppProvider>
      <AppShell />
      <DesignReviewGate />
    </AppProvider>
  );
}
