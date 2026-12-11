import {spawn, spawnSync} from 'node:child_process';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

// Render the scene selected by src/scenes/render_index.ts to an MP4.
// Usage: OUT=renders/<id>-s<i>.mp4 node render.mjs
// Env: OUT, CHROME_BIN, PORT, SERVER_TIMEOUT_MS, RENDER_TIMEOUT_MS.
const OUT = process.env.OUT || 'renders/clip.mp4';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';
const PORT = Number(process.env.PORT || 9000);
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const SERVER_TIMEOUT_MS = Number(process.env.SERVER_TIMEOUT_MS || 60000);
const RENDER_TIMEOUT_MS = Number(process.env.RENDER_TIMEOUT_MS || 420000);
const FRAME_POLL_MS = 1000;
const REQUIRED_STABLE_POLLS = 8;
const FPS = 20;

let vite;
let browser;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  let lastError;
  while (Date.now() < deadline) {
    if (vite.exitCode !== null) {
      throw new Error(`Vite exited before becoming ready (code ${vite.exitCode}).`);
    }
    try {
      const response = await fetch(BASE_URL);
      if (response.ok) return;
      lastError = new Error(`Vite returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(500);
  }
  throw new Error(`Vite did not become ready within ${SERVER_TIMEOUT_MS}ms: ${lastError || 'no response'}`);
}

async function clickRender(page, attempt) {
  const clicked = await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')]
      .find((element) => element.textContent.trim() === 'Render');
    if (!button || button.disabled) return false;
    button.click();
    return true;
  });
  if (!clicked) throw new Error(`Motion Canvas Render button was not clickable (attempt ${attempt}).`);
}

function listFrames() {
  const directory = 'output/project';
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory)
    .filter((file) => /^\d+\.png$/.test(file))
    .sort((a, b) => Number(a.slice(0, -4)) - Number(b.slice(0, -4)));
}

function expectedFrameCount() {
  const runtimeSource = fs.readFileSync('src/scenes/lesson_runtime.ts', 'utf8');
  const indexSource = fs.readFileSync('src/scenes/render_index.ts', 'utf8');
  const runtimeMatch = runtimeSource.match(/export const RUNTIME: any = (\{[\s\S]*\});/);
  const sceneMatch = indexSource.match(/ONLY_SCENE\s*=\s*(\d+)/);
  if (!runtimeMatch || !sceneMatch) throw new Error('Cannot determine expected scene duration from generated runtime/index.');
  const runtime = JSON.parse(runtimeMatch[1]);
  const sceneIndex = Number(sceneMatch[1]);
  const scene = runtime.scenes?.[sceneIndex];
  if (!scene || !Number.isFinite(scene.duration) || scene.duration <= 0) {
    throw new Error(`Invalid scene duration for scene index ${sceneIndex}.`);
  }
  return Math.max(1, Math.floor(scene.duration * FPS));
}

async function waitForRender(expectedFrames) {
  const deadline = Date.now() + RENDER_TIMEOUT_MS;
  let previousCount = -1;
  let stablePolls = 0;
  let latestCount = 0;

  while (Date.now() < deadline) {
    await sleep(FRAME_POLL_MS);
    const frames = listFrames();
    latestCount = frames.length;
    if (latestCount >= expectedFrames && latestCount === previousCount) {
      stablePolls += 1;
    } else {
      stablePolls = 0;
    }
    previousCount = latestCount;
    if (stablePolls >= REQUIRED_STABLE_POLLS) return frames;
  }

  throw new Error(`Render did not reach its expected ${expectedFrames} frames and a stable frame set within ${RENDER_TIMEOUT_MS}ms (last count: ${latestCount}).`);
}

function run(command, args) {
  const result = spawnSync(command, args, {stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with status ${result.status}`);
}

async function cleanup() {
  if (browser) {
    try { await browser.close(); } catch (error) {
      console.error('Browser cleanup warning:', error.message);
    }
  }
  if (vite && vite.exitCode === null) {
    try {
      // Vite may have spawned a child process; terminate its process group.
      process.kill(-vite.pid, 'SIGTERM');
    } catch {
      vite.kill('SIGTERM');
    }
  }
}

try {
  fs.rmSync('output', {recursive: true, force: true});
  fs.mkdirSync(path.dirname(OUT), {recursive: true});

  vite = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: 'inherit',
    detached: true,
  });
  await waitForServer();

  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({width: 1400, height: 800});
  await page.goto(BASE_URL, {waitUntil: 'networkidle0', timeout: 60000});

  // Motion Canvas can need a short UI settle after the project has loaded.
  await page.waitForSelector('button', {timeout: 30000});
  await sleep(1000);
  await clickRender(page, 1);
  await sleep(1000);
  try {
    // Second click only matters if the first one did not register (e.g. the UI
    // was still settling). Once rendering starts, the Render button is replaced
    // or disabled, so a missing button here is expected, not a failure.
    await clickRender(page, 2);
  } catch (error) {
    console.log(`Second render click skipped (render already in progress): ${error.message}`);
  }

  const expectedFrames = expectedFrameCount();
  const frames = await waitForRender(expectedFrames);
  if (frames.length < expectedFrames) {
    throw new Error(`Renderer produced ${frames.length} frames; expected at least ${expectedFrames}.`);
  }

  await cleanup();
  browser = undefined;
  vite = undefined;

  run('ffmpeg', [
    '-y', '-framerate', String(FPS), '-i', 'output/project/%06d.png',
    '-frames:v', String(frames.length), '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p', '-crf', '20', '-r', String(FPS), OUT,
  ]);

  if (!fs.existsSync(OUT) || fs.statSync(OUT).size === 0) {
    throw new Error(`ffmpeg did not create a non-empty output: ${OUT}`);
  }
  const probe = spawnSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', OUT,
  ], {encoding: 'utf8'});
  if (probe.error) throw probe.error;
  if (probe.status !== 0 || !Number.isFinite(Number(probe.stdout.trim())) || Number(probe.stdout.trim()) <= 0) {
    throw new Error(`ffprobe could not validate output MP4: ${probe.stderr || probe.stdout}`);
  }

  console.log(`DONE ${OUT} (${frames.length} frames, ${Number(probe.stdout.trim()).toFixed(2)}s)`);
} finally {
  await cleanup();
}
