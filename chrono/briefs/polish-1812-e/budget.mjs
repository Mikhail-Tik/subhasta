/* The standard Tarutino path in smooth.mjs walks the street. Measure the
   camp separately with the same rAF accounting and nearest-rank rounding,
   on the real clock. No screenshots, virtual time or changes to the scene. */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const { BASE, CHROME_PATH } = process.env;
assert(BASE);
const browser = await chromium.launch({ executablePath: CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-webgl',
  '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.setDefaultTimeout(420000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    const samples = window.campTimes = new Map();
    window.requestAnimationFrame = cb => raf(ts => {
      const begin = performance.now();
      try { cb(ts); } finally { samples.set(ts, (samples.get(ts) ?? 0) + performance.now() - begin); }
    });
  });
  await page.goto(new URL('#ground-tarutino-1812~s=bivouac', BASE).href);
  const c = '.rm-host canvas';
  await page.waitForFunction(s => {
    const d = document.querySelector(s)?.dataset;
    return d?.view === 'bivouac' && d.moving === 'false' && d.arriving === 'false' && !document.querySelector('.rm-host[data-arriving]');
  }, c);
  const start = await page.evaluate(s => {
    const canvas = document.querySelector(s);
    const draw = window.campDraws = [];
    new MutationObserver(() => draw.push([Number(canvas.dataset.calls), Number(canvas.dataset.triangles)]))
      .observe(canvas, { attributes: true, attributeFilter: ['data-frame'] });
    window.campTimes.clear();
    return window.__chrono.standalone.sight;
  }, c);
  const frames = n => page.waitForFunction(target => window.campDraws.length >= target, n);
  await frames(6);
  await page.keyboard.down('w');
  await frames(14);
  await page.keyboard.up('w');
  await page.mouse.move(800, 450);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(800 + i * 16, 450 + i * 3);
  await page.mouse.up();
  await frames(48);
  const result = await page.evaluate(() => {
    const q = values => Math.round(10 * values.sort((a, b) => a - b)[Math.round(0.95 * (values.length - 1))]) / 10;
    const ts = [...window.campTimes.keys()].sort((a, b) => a - b);
    return { draws: window.campDraws.length, raf: ts.length,
      calls: Math.max(...window.campDraws.map(d => d[0])), triangles: Math.max(...window.campDraws.map(d => d[1])),
      p95codeMs: q([...window.campTimes.values()]), p95gapMs: q(ts.slice(1).map((t, i) => t - ts[i])),
      end: window.__chrono.standalone.sight };
  });
  console.log(JSON.stringify({ start, ...result, errors }, null, 2));
  assert.equal(result.end.space, 'bivouac');
  assert.deepEqual(errors, []);
  assert(result.calls <= 200 && result.triangles <= 3000000 && result.p95codeMs <= 16.7);
} finally { await browser.close(); }
