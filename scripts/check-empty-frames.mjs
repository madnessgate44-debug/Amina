#!/usr/bin/env node
/**
 * Post-render empty-frame check, measured here rather than reported by the renderer.
 *
 * Samples frames across a video, quantises each one, and reports the share of the frame taken by
 * its single most common colour. A board that failed to paint, or a paper with one thin line on it,
 * shows up as a high flat share. Exits non-zero when a sampled frame is flatter than the threshold.
 *
 *   node scripts/check-empty-frames.mjs out.mp4 [more.mp4 ...] [--threshold 0.55] [--samples 8]
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const videos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? Number(args[i + 1]) : fallback;
};
const threshold = flag('threshold', 0.55);
const samples = flag('samples', 8);

const durationOf = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());

const flatShare = (file, t) => {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'scale=160:-1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 26 });
  const counts = new Map();
  for (let i = 0; i + 2 < raw.length; i += 3) {
    // quantise to 16 levels per channel so a wash or a gradient still counts as one surface
    const key = ((raw[i] >> 4) << 8) | ((raw[i + 1] >> 4) << 4) | (raw[i + 2] >> 4);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = raw.length / 3;
  const top = Math.max(...counts.values());
  return top / total;
};

let worst = { share: 0, file: '', t: 0 };
let failed = false;
for (const file of videos) {
  const dur = durationOf(file);
  const rows = [];
  for (let k = 0; k < samples; k += 1) {
    const t = Math.max(0, Math.min(dur - 0.2, (dur * (k + 0.5)) / samples));
    const share = flatShare(file, t);
    rows.push(`${t.toFixed(1)}s:${share.toFixed(2)}`);
    if (share > worst.share) worst = { share, file, t };
    if (share > threshold) failed = true;
  }
  console.log(`${path.basename(file)}  flat share per sampled frame  ${rows.join('  ')}`);
}
console.log(`worst frame: ${worst.share.toFixed(2)} flat at ${worst.t.toFixed(1)}s in ${path.basename(worst.file)} (threshold ${threshold})`);
if (failed) {
  console.error('FAIL: a sampled frame is flatter than the threshold, so the board did not fill it');
  process.exit(1);
}
