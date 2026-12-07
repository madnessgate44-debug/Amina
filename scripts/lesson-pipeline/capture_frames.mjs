#!/usr/bin/env node
/**
 * Capture the lesson as a frame sequence against the audio track, instead of screen-recording
 * a live player.
 *
 * Why: the screen recorder was the clock. It raced a decoder, so it lost one scene's audio at
 * random, the picture led the audio by about a second inside the closing scene, and the app's
 * completion screen landed inside the last line. None of that can happen here. The audio track
 * is already fixed and known; this script walks its timeline frame by frame, sets the player to
 * that instant (fixed-clock mode in ManifestPlayer), captures the frame, and stops where the
 * audio stops. The mux then pairs the frames with the track at a known rate.
 *
 * Usage:
 *   node scripts/lesson-pipeline/capture_frames.mjs --out <artifact dir> [--base-url URL] [--fps 25]
 *        [--limit N] [--keep]
 *   <artifact dir> must hold audio-timeline.json and manifest.build.json from the pipeline.
 */
import { chromium } from 'playwright';
import { mkdir, rm, readFile } from 'node:fs/promises';
import path from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const out = path.resolve(arg('out', '.'));
const baseUrl = arg('base-url', 'http://127.0.0.1:3100');
const fps = Number(arg('fps', '25'));
const limit = arg('limit', null);
const lessonId = arg('lesson', 'ar-g5-u1-01');

const timeline = JSON.parse(await readFile(path.join(out, 'audio-timeline.json'), 'utf8'));
const manifest = JSON.parse(await readFile(path.join(out, 'manifest.build.json'), 'utf8'));

// The picture for a scene runs from the moment its line starts to the moment the next line
// starts; the last one runs for its own length. That is the same clock the track is built on.
const placed = [...timeline.placed].sort((a, b) => a.offset_ms - b.offset_ms);
const byId = new Map(manifest.scenes.map((s) => [s.id, s]));
const plan = placed.map((p, i) => {
  const startMs = p.offset_ms;
  const endMs = i + 1 < placed.length ? placed[i + 1].offset_ms : p.offset_ms + p.duration_ms;
  const scene = byId.get(p.scene);
  return { id: p.scene, startMs, endMs, durMs: scene?.duration_ms ?? endMs - startMs };
});

const totalMs = Number(arg('total', String(plan[plan.length - 1]?.endMs ?? 0)));
const totalFrames = Math.min(
  Math.ceil((totalMs / 1000) * fps),
  limit ? Number(limit) : Number.POSITIVE_INFINITY,
);

const framesDir = path.join(out, 'frames');
if (!has('keep')) await rm(framesDir, { recursive: true, force: true });
await mkdir(framesDir, { recursive: true });

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--force-device-scale-factor=1'] });
const page = await browser.newPage({ viewport: { width: 430, height: 900 } });
// Every frame is an instant, not a moment: no transitions, no animations, no caret, no cursor.
await page.addInitScript(() => {
  window.__fixedT = 0;
  const css = document.createElement('style');
  css.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(css));
});

const sceneUrl = (id) => `${baseUrl}/?manifest=/lessons/${lessonId}/manifest.json&scene=${id}&fixed=1&capture=1`;

let frame = 0;
let currentScene = null;
for (let i = 0; i < totalFrames; i += 1) {
  const ms = (i / fps) * 1000;
  const seg = plan.find((p) => ms >= p.startMs && ms < p.endMs) ?? plan[plan.length - 1];
  if (seg.id !== currentScene) {
    await page.goto(sceneUrl(seg.id), { waitUntil: 'networkidle' });
    // The player opens on its picker; the scene query only takes effect once the lesson starts.
    const picker = await page.$('[data-testid="manifest-picker"]');
    if (picker) await page.click('[data-testid="manifest-picker"] button');
    await page.waitForSelector('[data-testid="manifest-player"]', { timeout: 15000 });
    currentScene = seg.id;
  }
  const tMs = Math.max(0, Math.min(seg.durMs, ms - seg.startMs));
  await page.evaluate(async (t) => {
    window.__fixedT = t;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, tMs);
  await page.screenshot({ path: path.join(framesDir, `frame_${String(frame).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 94 });
  frame += 1;
  if (frame % 100 === 0) console.log(`  ${frame}/${totalFrames} frames`);
}

await browser.close();
console.log(`  wrote ${frame} frames to ${framesDir} (${(totalMs / 1000).toFixed(2)} s at ${fps} fps)`);
