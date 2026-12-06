#!/usr/bin/env node
/**
 * Turn a lesson page as the render side ships it into the files the app loads.
 *
 * The render side ships two photographs, a stroke list and the narration. The app wants the
 * photographs as WebP at quality 92 and the narration as AAC 64k mono m4a, because that is what a
 * lesson can weigh on a phone: about 1.1 MB instead of 8 MB, with no visible or audible loss.
 *
 * The render side ships those formats directly now. This script is the fallback for an asset that
 * arrives as PNG or wav, and it is also the one place that keeps the stroke list's own file names
 * pointing at whatever was actually emitted.
 *
 *   node scripts/lesson-page-assets.mjs <srcDir> <outDir>
 *
 * Needs ffmpeg on PATH. It is not part of the build: assets are converted once, committed, and
 * served as they are.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , srcDir, outDir] = process.argv;
if (!srcDir || !outDir) {
  console.error('usage: node scripts/lesson-page-assets.mjs <srcDir> <outDir>');
  process.exit(2);
}
if (!existsSync(srcDir)) {
  console.error(`no such folder: ${srcDir}`);
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const files = readdirSync(srcDir);
const find = (names) => names.map((n) => files.find((f) => f.toLowerCase() === n.toLowerCase())).find(Boolean);
const findExt = (exts) => files.find((f) => exts.some((e) => f.toLowerCase().endsWith(e)));

const strokesName = find(['wc_strokes.json', 'strokes.json']) ?? files.find((f) => /strokes.*\.json$/i.test(f));
if (!strokesName) {
  console.error('no stroke list in the source folder (expected wc_strokes.json or strokes.json)');
  process.exit(2);
}
const sheet = JSON.parse(readFileSync(join(srcDir, strokesName), 'utf8'));

const imageName = sheet?.page?.image ?? findExt(['.png', '.jpg', '.jpeg', '.webp']);
const plateName = sheet?.page?.plate ?? findExt(['.png', '.jpg', '.jpeg', '.webp']);
const audioName = sheet?.audio?.file ?? findExt(['.wav', '.m4a', '.mp3', '.aac']);
if (!imageName || !plateName || !audioName) {
  console.error(`could not find the page, the plate and the narration in ${srcDir}`);
  process.exit(2);
}

const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const stem = (name) => name.replace(/\.[^.]+$/, '');

const emitImage = (name) => {
  const out = `${stem(name)}.webp`;
  const src = join(srcDir, name);
  if (name.toLowerCase().endsWith('.webp')) copyFileSync(src, join(outDir, out));
  else ff(['-i', src, '-c:v', 'libwebp', '-quality', '92', '-compression_level', '6', join(outDir, out)]);
  return out;
};

const emitAudio = (name) => {
  const out = `${stem(name)}.m4a`;
  const src = join(srcDir, name);
  if (name.toLowerCase().endsWith('.m4a')) copyFileSync(src, join(outDir, out));
  else ff(['-i', src, '-c:a', 'aac', '-b:a', '64k', '-ac', '1', join(outDir, out)]);
  return out;
};

const image = emitImage(imageName);
const plate = emitImage(plateName);
const audio = emitAudio(audioName);

sheet.page = { ...(sheet.page ?? {}), image, plate };
sheet.audio = { ...(sheet.audio ?? {}), file: audio };
writeFileSync(join(outDir, strokesName), JSON.stringify(sheet));

const emitted = readdirSync(outDir);
const size = (f) => statSync(join(outDir, f)).size;
let total = 0;
for (const f of emitted) {
  const bytes = size(f);
  total += bytes;
  console.log(`${f.padEnd(28)} ${String(bytes).padStart(9)}`);
}
console.log(`${'total'.padEnd(28)} ${String(total).padStart(9)} bytes on disk`);
console.log(`strokes gzip to about ${Math.round(readFileSync(join(outDir, strokesName)).length / 11)} bytes, so the page transfers at roughly ${Math.round((total - size(strokesName) + readFileSync(join(outDir, strokesName)).length / 11) / 1024)} KB`);
