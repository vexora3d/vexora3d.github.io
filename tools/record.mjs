// Records demos with the locally installed Chrome over the DevTools protocol (no npm packages).
// Every frame is rendered deterministically via window.__render(t), so the video is perfectly smooth.
//   node tools/record.mjs posters            -> assets/posters/<slug>.jpg
//   node tools/record.mjs video [seconds]    -> build/frames/<slug>/*.jpg  (then ffmpeg)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMOS } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const [mode = 'posters', secArg] = process.argv.slice(2);
const W = mode === 'video' ? 1280 : 1200, H = mode === 'video' ? 720 : 800, FPS = 30;
const SECONDS = Number(secArg || 6);
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;

const profile = join(root, 'build', 'chrome-profile');
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`,
  `--window-size=${W},${H}`, '--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu-rasterization',
  '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9333/json')).json();
      const page = list.find((p) => p.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

const ws = new WebSocket(await connect());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

const list = DEMOS.map(([s]) => s);
if (mode === 'video') list.unshift('card-intro'), list.push('card-outro');
for (const slug of list) {
  if (only && !only.includes(slug)) continue;
  const lang = process.env.LANG_CODE || 'bg';
  const url = slug.startsWith('card-') ? `${BASE}/video/card.html?kind=${slug.slice(5)}&lang=${lang}`
    : `${BASE}/demos/${slug}/?capture=1&lang=${lang}${mode === 'posters' ? '&clean=1' : ''}`;
  await send('Page.navigate', { url });
  for (let i = 0; i < 100 && !(await evaluate('typeof window.__render === "function"')); i++) await sleep(150);
  await sleep(800); // textures / environment
  const shot = async (t) => {
    await evaluate(`window.__render(${t})`);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    return Buffer.from(data, 'base64');
  };
  if (mode === 'posters') {
    const T = { gallery: 0.4 }[slug] ?? 2;
    for (let t = 0; t < T; t += 1 / FPS) await evaluate(`window.__render(${t})`); // settle tweens
    const dir = join(root, 'assets', 'posters'); mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${slug}.jpg`), await shot(T));
    console.log('poster', slug);
  } else {
    const dir = join(root, 'build', 'frames', slug); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const n = Math.round((slug.startsWith('card-') ? 3 : SECONDS) * FPS);
    for (let f = 0; f < n; f++) writeFileSync(join(dir, `${String(f).padStart(5, '0')}.jpg`), await shot(f / FPS));
    console.log('frames', slug, n);
  }
}
ws.close();
chrome.kill();
