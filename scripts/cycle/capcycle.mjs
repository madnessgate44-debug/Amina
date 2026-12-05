// Capture the explanation renderer (src/dev/cycle.html) frame by frame at a fixed size.
// usage: node capcycle.mjs <outdir> <startFrame> <endFrame> [fps]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const outdir = process.argv[2];
const start = Number(process.argv[3]);
const end = Number(process.argv[4]);
const FPS = Number(process.argv[5] || 25);
const W = Number(process.env.W || 720), H = Number(process.env.H || 1280);
const url = process.env.PAGE || 'http://127.0.0.1:5173/src/dev/cycle.html';
fs.mkdirSync(outdir, { recursive: true });
const PORT = 9700 + Math.floor(Math.random() * 250);
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new','--no-sandbox','--disable-dev-shm-usage',
  '--hide-scrollbars','--mute-audio','--disable-extensions','--disable-background-timer-throttling',
  '--disable-renderer-backgrounding','--font-render-hinting=none','--force-device-scale-factor=1',
  `--remote-debugging-port=${PORT}`,`--user-data-dir=/tmp/rt/c-${PORT}`,'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function targetWs() {
  for (let i = 0; i < 100; i += 1) {
    try {
      const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = l.find((t) => t.type === 'page');
      if (p?.webSocketDebuggerUrl) return p.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('no target');
}
const ws = new WebSocket(await targetWs());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1; const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (e, ap = false) => {
  const r = await send('Runtime.evaluate', { expression: e, awaitPromise: ap, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result?.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
let ok = false;
for (let i = 0; i < 150; i += 1) { ok = await evaluate('!!window.__noor').catch(() => false); if (ok) break; await sleep(200); }
if (!ok) throw new Error('scene never mounted');
await evaluate('document.fonts.ready.then(()=>1)', true);
await sleep(600);
const t0 = Date.now();
for (let f = start; f <= end; f += 1) {
  const t = f / FPS;
  await evaluate(`new Promise(r=>{window.__noor.frame({t:${t}});requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))})`, true);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94, fromSurface: true });
  fs.writeFileSync(`${outdir}/${String(f).padStart(5, '0')}.jpg`, Buffer.from(shot.data, 'base64'));
}
const n = end - start + 1;
console.log('frames', n, 'ms/frame', ((Date.now() - t0) / n).toFixed(0));
ws.close(); chrome.kill('SIGKILL');
