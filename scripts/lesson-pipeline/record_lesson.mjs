#!/usr/bin/env node
/**
 * Stage 5 of the Noor lesson pipeline: play one lesson manifest in the real app and record it.
 *
 * The app already has a player-only view: `/?manifest=/lessons/<id>/manifest.json` renders
 * ManifestPlayer with no learner data (src/main.tsx). This script drives that view the way a
 * child on the guaranteed path would, and records the page:
 *
 *   - it clicks the start button on the picker,
 *   - on every `ask` scene it taps the correct chip as soon as the chips appear,
 *   - it stops when the finished card appears.
 *
 * Two measurements are taken in the page and written to timeline.json, because the video file
 * and the audio file have different zero points:
 *
 *   - the moment the first scene replaced the black curtain (video clock, found later with
 *     ffmpeg blackdetect),
 *   - the moment each scene's audio actually started playing (`playing` event, minus the audio
 *     element's currentTime), which is the clock the picture inside a scene follows.
 *
 * The audio track is then laid onto those measured offsets, so a scene that starts late, an ask
 * that waits for a tap, or a silent scene cannot drift the voice away from the picture.
 *
 * Usage:
 *   node scripts/lesson-pipeline/record_lesson.mjs --lesson <public-lesson-dir> --out <dir>
 *        [--base-url http://127.0.0.1:3000] [--max-seconds 600]
 */
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const lesson = arg('lesson');
if (!lesson) {
  console.error('MISSING --lesson <public lesson dir under public/lessons/>');
  process.exit(2);
}
const out = path.resolve(arg('out', 'artifacts/lesson-pipeline'));
const baseUrl = arg('base-url', 'http://127.0.0.1:3000').replace(/\/$/, '');
const maxSeconds = Number(arg('max-seconds', '600'));
const WIDTH = 720;
const HEIGHT = 1280;

const manifestPath = path.join('public', 'lessons', lesson, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const byId = new Map(manifest.scenes.map((s) => [s.id, s]));

/** The chip index of the correct answer, in the order the player renders choices. */
const correctIndex = (sceneId) => {
  const choices = byId.get(sceneId)?.expect?.choices ?? [];
  const i = choices.findIndex((c) => c.correct);
  return i < 0 ? 0 : i;
};

await rm(path.join(out, 'raw'), { recursive: true, force: true });
await mkdir(path.join(out, 'raw'), { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
  ],
});

const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  locale: 'ar-EG',
  reducedMotion: 'no-preference',
  recordVideo: { dir: path.join(out, 'raw'), size: { width: WIDTH, height: HEIGHT } },
});

// Instrumentation runs before any app code: a black curtain covers the page until the first
// scene paints, so the content start is a measurable edge in the video, and every scene change
// and every audio start is timestamped on one clock (performance.now).
await context.addInitScript(() => {
  const now = () => performance.now();
  window.__rec = { scenes: [], audio: [], answers: [], curtainRemovedAt: null, startedAt: now() };

  const curtain = () => {
    try {
      if (document.getElementById('__rec_curtain')) return;
      const host = document.body || document.documentElement;
      if (!host) return;
      const d = document.createElement('div');
      d.id = '__rec_curtain';
      d.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2147483647;pointer-events:none';
      host.appendChild(d);
    } catch { /* the curtain is a nicety; never lose the measurements for it */ }
  };
  document.addEventListener('DOMContentLoaded', curtain);
  curtain();

  // Media events do not bubble, so listen in the capture phase.
  document.addEventListener('playing', (e) => {
    const el = e.target;
    if (!el || el.tagName !== 'AUDIO') return;
    const src = el.currentSrc || el.src || '';
    if (window.__rec.audio.some((a) => a.src === src)) return;
    window.__rec.audio.push({ src, start: now() - (el.currentTime || 0) * 1000 });
  }, true);

  const watch = () => {
    const el = document.querySelector('[data-testid="manifest-player"]');
    const id = el?.dataset?.scene;
    const last = window.__rec.scenes[window.__rec.scenes.length - 1];
    if (id && (!last || last.id !== id)) {
      window.__rec.scenes.push({ id, t: now() });
      if (window.__rec.curtainRemovedAt === null) {
        const c = document.getElementById('__rec_curtain');
        if (c) c.remove();
        window.__rec.curtainRemovedAt = now();
      }
    }
    // The playing event is not enough on its own: two runs out of three lost one scene's start,
    // and a lost start is a sentence missing from the track with every later scene drifting by its
    // length. The element is on screen for the whole scene, so reading it every frame cannot miss.
    const a = document.querySelector('audio');
    // One scene in three runs reached the page with its audio still paused at zero and the player
    // moved on anyway, so the recording lost that sentence. The element is on screen the whole time:
    // give it a nudge if it has been sitting there unplayed, and record the start when it moves.
    if (a && a.paused && (a.currentTime || 0) === 0) {
      const cur = window.__rec.scenes[window.__rec.scenes.length - 1];
      const key = cur ? cur.id : null;
      if (key && !window.__rec.nudged) window.__rec.nudged = {};
      if (key && window.__rec.nudged && now() - cur.t > 400 && (window.__rec.nudged[key] || 0) < 3) {
        window.__rec.nudged[key] = (window.__rec.nudged[key] || 0) + 1;
        a.play().catch(() => undefined);
      }
    }
    if (a && (a.currentTime || 0) > 0) {
      const src = a.currentSrc || a.src || '';
      if (src && !window.__rec.audio.some((x) => x.src === src)) {
        window.__rec.audio.push({ src, start: now() - (a.currentTime || 0) * 1000 });
      }
    }
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
});

const page = await context.newPage();
const url = `${baseUrl}/?manifest=/lessons/${lesson}/manifest.json`;
console.log(`== RECORD  ${url}`);
await page.goto(url, { waitUntil: 'domcontentloaded' });

// The recording has to show the lesson, not a 430 px phone column in a 720 px frame.
await page.addStyleTag({
  content: `
    [data-testid="manifest-player"], [data-testid="manifest-picker"] { max-width: 100% !important; }
    html, body, #root { height: 100%; margin: 0; background: #f6ead2; }
  `,
});

await page.locator('[data-testid="manifest-picker"] button').first().waitFor({ state: 'visible', timeout: 60000 });
// Her poses are preloaded by the player; wait for the decode so scene 1 never opens on an empty frame.
await page.waitForFunction(
  () => Array.from(document.querySelectorAll('[data-testid="pose-preload"] img'))
    .every((img) => img.complete && img.naturalWidth > 0),
  null,
  { timeout: 60000 },
).catch(() => console.log('  (pose preload not confirmed, continuing)'));

await page.locator('[data-testid="manifest-picker"] button').first().click();

const answered = new Set();
const boardPaint = {};
let lastPaintSample = 0;
const deadline = Date.now() + maxSeconds * 1000;
let finished = false;
let seen = '';
const t0 = Date.now();
while (Date.now() < deadline) {
  if (await page.locator('[data-testid="lesson-finished-card"]').count()) { finished = true; break; }
  const player = page.locator('[data-testid="manifest-player"]');
  const sceneId = await player.count() ? await player.getAttribute('data-scene') : null;
  if (sceneId && sceneId !== seen) {
    seen = sceneId;
    const kind = await player.getAttribute('data-kind');
    const audio = await page.evaluate(() => {
      const a = document.querySelector('audio');
      return a ? { t: Number(a.currentTime.toFixed(2)), paused: a.paused, err: !!a.error } : null;
    });
    if (kind === 'board_cam') lastPaintSample = 0;
    console.log(`  ${((Date.now() - t0) / 1000).toFixed(1)}s  scene ${sceneId} (${kind}) audio ${JSON.stringify(audio)}`);
  }
  const choices = page.locator('[data-testid="ask-choices"]');
  // A board step without an element id is dropped by the renderer with no error: the only way to
  // catch an empty board is to count what the page actually painted. Sample it while the scene runs.
  if (sceneId && Date.now() - lastPaintSample > 400) {
    lastPaintSample = Date.now();
    const painted = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="board-cam"]');
      if (!root) return null;
      const seenText = new Set();
      for (const el of root.querySelectorAll('*')) {
        if (el.children.length) continue;
        const t = (el.textContent || '').trim();
        if (t) seenText.add(t);
      }
      return { labels: seenText.size };
    });
    if (painted) {
      const prev = boardPaint[sceneId];
      boardPaint[sceneId] = { labels: Math.max(prev?.labels ?? 0, painted.labels) };
    }
  }  if (await choices.count()) {
    if (sceneId && !answered.has(sceneId)) {
      answered.add(sceneId);
      const index = correctIndex(sceneId);
      await choices.locator('button').nth(index).click({ timeout: 5000 }).catch(() => {});
      await page.evaluate((id) => window.__rec.answers.push({ scene: id, t: performance.now() }), sceneId);
      console.log(`  ask ${sceneId}: tapped choice ${index}`);
    }
  }
  await page.waitForTimeout(40);
}
if (!finished) console.log(`  last scene seen: ${seen || 'none'}`);

// A tail so the finished card is not cut mid-paint, and so the encoder does not drop the
// last second of the closing scene while the recording is being finalised. 400 ms was not
// enough: the encoded file came out ~2 s shorter than its own audio timeline.
await page.waitForTimeout(2500);
const rec = await page.evaluate(() => window.__rec);
const videoPath = await page.video().path();
await page.close();
await context.close();
await browser.close();

await copyFile(videoPath, path.join(out, 'raw.webm'));
await writeFile(path.join(out, 'timeline.json'), JSON.stringify({
  lesson,
  lesson_id: manifest.lesson_id,
  viewport: { width: WIDTH, height: HEIGHT },
  finished,
  scenes: rec.scenes,
  board_paint: boardPaint,
  audio: rec.audio,
  answers: rec.answers,
  curtainRemovedAt: rec.curtainRemovedAt,
}, null, 1), 'utf8');

console.log(`  scenes played: ${rec.scenes.map((s) => s.id).join(' ')}`);
console.log(`  asks answered: ${rec.answers.length}   finished: ${finished}`);
console.log(`  wrote ${path.join(out, 'raw.webm')} and timeline.json`);
if (!finished) {
  console.error(`RECORD FAILED: the lesson did not reach its finished card within ${maxSeconds}s`);
  process.exit(1);
}
