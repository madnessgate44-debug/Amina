// src/services/__tests__/progressPill.test.tsx
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProgressPill } from '../../components/feed/ProgressPill';

// 1. Renders expected text for 1 / 17
{
  const html = renderToStaticMarkup(
    <ProgressPill current={1} total={17} toastActive={false} />
  );
  assert.ok(html.includes('1 / 17'), `Expected text "1 / 17" in output, got: ${html}`);
}

// 2. top-3 present and top-14 absent when toastActive is false
{
  const html = renderToStaticMarkup(
    <ProgressPill current={3} total={10} toastActive={false} />
  );
  assert.ok(html.includes('top-3'), `Expected "top-3" when toastActive is false, got: ${html}`);
  assert.ok(!html.includes('top-14'), `Did not expect "top-14" when toastActive is false, got: ${html}`);
}

// 3. top-14 present and top-3 absent when toastActive is true
{
  const html = renderToStaticMarkup(
    <ProgressPill current={3} total={10} toastActive={true} />
  );
  assert.ok(html.includes('top-14'), `Expected "top-14" when toastActive is true, got: ${html}`);
  assert.ok(!html.includes('top-3'), `Did not expect "top-3" when toastActive is true, got: ${html}`);
}

// 4. dir="ltr" is present
{
  const html = renderToStaticMarkup(
    <ProgressPill current={2} total={8} toastActive={false} />
  );
  assert.ok(html.includes('dir="ltr"'), `Expected dir="ltr" in output, got: ${html}`);
}

// 5. pointer-events-none is present
{
  const html = renderToStaticMarkup(
    <ProgressPill current={5} total={12} toastActive={true} />
  );
  assert.ok(
    html.includes('pointer-events-none'),
    `Expected pointer-events-none in output, got: ${html}`
  );
}

// 6. transition-[top] and duration-150 are preserved in both states
{
  const inactiveHtml = renderToStaticMarkup(
    <ProgressPill current={1} total={5} toastActive={false} />
  );
  const activeHtml = renderToStaticMarkup(
    <ProgressPill current={1} total={5} toastActive={true} />
  );
  assert.ok(inactiveHtml.includes('transition-[top]') && inactiveHtml.includes('duration-150'));
  assert.ok(activeHtml.includes('transition-[top]') && activeHtml.includes('duration-150'));
}

console.log('All ProgressPill tests passed.');
