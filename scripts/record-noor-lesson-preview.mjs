import { chromium } from 'playwright';
import { mkdir, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const baseURL = process.env.AMINA_BASE_URL || 'http://127.0.0.1:3000';
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function tapButton(page, pattern) {
  const button = page.getByRole('button', { name: pattern }).first();
  if (await button.count()) {
    await button.click({ timeout: 8_000 }).catch(() => {});
    return true;
  }
  return false;
}

async function completeOnboarding(page) {
  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="text"]').first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.locator('input[type="text"]').first().fill('Learner QA');
  await page.getByRole('button', { name: /بنت|ولد|Fille|Garçon|Girl|Boy/ }).first().click().catch(() => {});
  await page.getByRole('button', { name: /^10$/ }).first().click().catch(() => {});
  await delay(300);
  await tapButton(page, /التالي|Next|Suivant/);
  await delay(900);
  await tapButton(page, /كمّل|Continue|Continuer|Suivant/);
  await delay(900);
  for (let q = 0; q < 4; q += 1) {
    const selected = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')).filter(
        (button) => button.offsetWidth > 0 && !button.disabled && button.closest('nav') === null,
      );
      const skip = /^(رجوع|Back|Retour|اضغط لتسمع|Tap to hear|Appuie pour écouter)$/;
      const option = buttons.find((button) => !skip.test((button.innerText || '').trim()) && (button.innerText || '').trim());
      if (!option) return false;
      option.click();
      return true;
    });
    if (!selected) break;
    await delay(500);
    await tapButton(page, /السؤال التالي|كمّل|Question suivante|Next question|Continue/);
    await delay(600);
  }
  await delay(400);
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button')).filter((button) => button.offsetWidth > 0 && !button.disabled);
    const subject = buttons.find((button) => (button.innerText || '').trim().length > 1 && !/رجوع|Back|Retour/.test(button.innerText));
    subject?.click();
  });
  await delay(300);
  await tapButton(page, /دقايق|دقيقة|min/);
  await delay(300);
  await tapButton(page, /يلا نبدأ|Let us start|Commençons|ابدأ|Start|Commencer/);
  await page.locator('nav button').first().waitFor({ state: 'visible', timeout: 25_000 });
  await delay(900);
}

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 1,
  locale: 'ar-EG',
  recordVideo: { dir: 'artifacts/raw-lesson', size: { width: 390, height: 844 } },
});
const page = await context.newPage();
await completeOnboarding(page);
await page.locator('nav button').first().click().catch(() => {});
await delay(700);
const resume = page.locator('main').getByRole('button', { name: /أكملي الدرس/ }).first();
await resume.waitFor({ state: 'visible', timeout: 12_000 });
await resume.click();
const lessonVideo = page.locator('video').first();
await lessonVideo.waitFor({ state: 'visible', timeout: 12_000 });
await lessonVideo.evaluate((video) => {
  video.muted = true;
  return video.play();
});
await page.waitForTimeout(1_500);
console.log('Lesson player close button visible:', await page.locator('button[aria-label="Close"]').isVisible().catch(() => false));
console.log('Lesson player heading visible:', await page.getByText('درس نور', { exact: true }).isVisible().catch(() => false));
console.log('Lesson video state:', await lessonVideo.evaluate((video) => ({ src: video.currentSrc, paused: video.paused, time: video.currentTime, duration: video.duration, box: video.getBoundingClientRect().toJSON() })));
console.log('Noor character box:', await page.locator('.noor-character').first().boundingBox().catch(() => null));
await page.screenshot({ path: 'artifacts/noor-lesson-player-state.png' });
await page.waitForTimeout(8_500);
const recorded = page.video();
await page.close();
const rawPath = await recorded.path();
await context.close();
await browser.close();
execFileSync('ffmpeg', ['-y', '-sseof', '-12', '-i', rawPath, '-t', '12', '-vf', 'scale=390:844', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', 'artifacts/noor-lesson-player-preview.mp4'], { stdio: 'ignore' });
console.log('Captured 12-second actual lesson-player preview with Noor speaking-state portrait.');
