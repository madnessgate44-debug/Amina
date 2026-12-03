# Lesson 1-1 Version B — render & highlight map

Target: **1080×1920, 25 fps, 750 frames, 30.000 s**, device scale factor 1, H.264 + a
separate audio track.

`scene.html` is self-contained: no network request of any kind (verified: one request, the
file itself). The only API it exposes is `window.DURATION`, `window.FPS` and
`window.seekTo(seconds)`. `seekTo` is a pure function of `t`: it rebuilds every attribute of
every element from its keyframe table, so the same `t` always gives the same picture. There
are no CSS `@keyframes`, no CSS `transition` and no CSS `animation` anywhere in the file.

## 0. Before you capture

- The capture browser must render at exactly 1080×1920 with `deviceScaleFactor: 1`
  (`--force-device-scale-factor=1`). Any zoom factor changes every edge pixel.
- **Settle before you shoot.** After `seekTo`, wait two animation frames before the
  screenshot. Chromium re-rasterises a layer that has just changed its transform matrix; the
  very first paint after a seek can differ from the settled one by 1–7/255 on a few hundred
  antialiased edge pixels. With the two-frame settle the output is bit-identical (see §5).
  This is a capture-pipeline detail, not animation state: the DOM state is identical either way.

## 1. Capture (recommended, verified)

```bash
npm i puppeteer-core            # 26.0.0 used here, Chromium 156.0.8078.108
cat > capture.js <<'EOF'
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const scene  = path.resolve(process.argv[2]);
const outDir = path.resolve(process.argv[3]);
const fresh  = process.argv.includes('--fresh');     // one page per frame (bit-exact reruns)
const fpsIdx = process.argv.indexOf('--fps');
const FPS    = fpsIdx > 0 ? Number(process.argv[fpsIdx + 1]) : 25;

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium',            // or your Chromium / Chrome binary
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1', '--hide-scrollbars'],
    defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
  });
  const settle = (p) => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const probe = await browser.newPage();
  await probe.goto('file://' + scene);
  const duration = await probe.evaluate(() => window.DURATION);
  await probe.close();
  const total = Math.round(duration * FPS);         // 30 s * 25 = 750

  let page = null;
  if (!fresh) {
    page = await browser.newPage();
    await page.goto('file://' + scene);
    await page.waitForFunction('typeof window.seekTo === "function"');
  }
  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    const name = path.join(outDir, 'f_' + String(i).padStart(5, '0') + '.png');
    if (fresh) {
      const p = await browser.newPage();
      await p.goto('file://' + scene + '#t=' + t.toFixed(4));
      await settle(p);
      await p.screenshot({ path: name });
      await p.close();
    } else {
      await page.evaluate((t) => window.seekTo(t), t);
      await settle(page);
      await page.screenshot({ path: name });
    }
  }
  await browser.close();
  console.log('wrote ' + total + ' frames to ' + outDir);
})().catch(e => { console.error(e); process.exit(1); });
EOF

node capture.js scene.html frames            # 750 frames, ~80 s
node capture.js scene.html frames --fresh    # same, independent page per frame
