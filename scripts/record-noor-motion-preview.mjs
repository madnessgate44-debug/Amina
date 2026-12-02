import { chromium } from 'playwright';
import { mkdir, copyFile } from 'node:fs/promises';

await mkdir('artifacts/raw', { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({
  viewport: { width: 1120, height: 700 },
  deviceScaleFactor: 1,
  recordVideo: { dir: 'artifacts/raw', size: { width: 1120, height: 700 } },
});
const page = await context.newPage();
await page.goto('http://127.0.0.1:3000/preview-noor-motion.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => document.querySelector('#portrait')?.complete && document.querySelector('#portrait')?.naturalWidth > 0);
await page.waitForTimeout(22000);
const video = page.video();
await page.close();
const source = await video.path();
await context.close();
await copyFile(source, 'artifacts/noor-character-motion-preview.webm');
await browser.close();
console.log('Recorded 22-second browser preview: artifacts/noor-character-motion-preview.webm');
