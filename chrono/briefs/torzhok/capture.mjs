// From chrono/ after npm run pack, with ../docs served on localhost:4173.
// Two stills of the same instant. --check also measures 24 fresh draws
// after entry into the saddle view. FrameGate polls do not count as draws.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const output = fileURLToPath(new URL('.', import.meta.url));
const origin = process.env.CHRONO_URL || 'http://127.0.0.1:4173/chrono/';
const take = process.argv.includes('--check') ? 24 : 0;
const errors = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'],
});

async function capture(mode, sample) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(600_000);
  function problem(message) {
    errors.push(message);
    console.error(message);
  }
  page.on('pageerror', error => problem(error.message));
  page.on('console', m => { if (m.type() === 'error') problem(m.text()); });
  page.on('response', r => { if (r.status() >= 400) problem(r.status() + ' ' + r.url()); });
  // As in tools/smooth.mjs, total the time spent in callbacks sharing the
  // same timestamp, including any CPU wait while issuing GL commands.
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    const draws = [];
    let frame = 0, current;
    window.requestAnimationFrame = cb => raf(ts => {
      if (current?.ts !== ts) current = { ts, code: 0 };
      const start = performance.now();
      try { cb(ts); } finally {
        current.code += performance.now() - start;
        const d = document.querySelector('canvas[data-torzhok]')?.dataset;
        if (d && +d.frame > frame) {
          frame = +d.frame;
          Object.assign(current, { frame, calls: +d.calls, triangles: +d.triangles });
          draws.push(current);
        }
      }
    });
    window.torzhokDraws = draws;
  });
  await page.goto(origin + '?torzhok=' + mode + '#ground-torzhok-1812', { waitUntil: 'domcontentloaded' });
  const warmup = 5;
  await page.waitForFunction(n => window.torzhokDraws.length >= n, warmup, { polling: 500 });
  console.log(mode, 'first draw', await page.evaluate(() => window.torzhokDraws[0]));
  if (errors.length) throw new Error('The scene failed to render');
  await page.screenshot({ path: join(output, mode + '.jpg'), quality: 96 });
  // Screenshots involve a GPU readback. Begin timing after the capture.
  const from = await page.evaluate(() => window.torzhokDraws.length);
  if (sample) await page.waitForFunction(n => window.torzhokDraws.length >= n, from + sample, { polling: 500 });
  const { draws, programs, width, height } = await page.evaluate(() => {
    const r = window.__chrono.stage.renderer;
    return { draws: window.torzhokDraws, programs: r.info.programs.length, width: r.domElement.width, height: r.domElement.height };
  });
  await page.close();
  const peak = key => Math.max(...draws.map(d => d[key]));
  const triangles = peak('triangles'), calls = peak('calls');
  console.log(mode, { width, height, triangles, calls, programs });
  if (width !== 1920 || height !== 1080 || !triangles || !calls) errors.push('Invalid image dimensions or counters');
  if (triangles > 3_000_000 || calls > 200 || programs > 110) errors.push('Frame over budget');
  if (!sample) return;
  const frames = draws.slice(from, from + sample);
  const p95 = list => list.sort((a,b) => a-b)[Math.round(.95 * (list.length-1))];
  const code = frames.map(f => f.code);
  const gap = frames.map((f, i) => f.ts - draws[from+i-1].ts);
  console.log({ frames: frames.length, codeP95: p95(code), codeMax: Math.max(...code), gapP95: p95(gap) });
  if (frames.length !== sample || p95(code) > 16.7 || Math.max(...code) > 50) errors.push('Frame time over budget');
}

try {
  await capture('before', 0);
  await capture('saddle', take);
  if (errors.length) throw new Error(errors.join('\n'));
} finally {
  await browser.close();
}
