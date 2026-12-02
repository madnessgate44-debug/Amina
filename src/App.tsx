/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DesignReviewBanner } from './components/layout/DesignReviewBanner';
import { isDesignReviewBuild } from './components/layout/designReviewWarning';
import { BANNER_WRAPPER_CLASS, designReviewLayoutCss } from './components/layout/designReviewLayout';

const DESIGN_REVIEW = isDesignReviewBuild((import.meta as any).env?.VITE_NOOR_DESIGN_REVIEW);

// Design-review builds (VITE_NOOR_DESIGN_REVIEW=1): the warning takes real space above the app.
function DesignReviewShell() {
  const { language } = useApp();
  return (
    <>
      <style>{designReviewLayoutCss()}</style>
      <DesignReviewBanner language={language} />
      <div className={BANNER_WRAPPER_CLASS}>
        <AppShell />
      </div>
    </>
  );
}
import { AppShell } from './components/layout/AppShell';

export default function App() {
  return (
    <AppProvider>
      {DESIGN_REVIEW ? <DesignReviewShell /> : <AppShell />}
    </AppProvider>
  );
}
