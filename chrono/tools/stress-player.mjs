/** Run after pack against a local server for docs/. No reloads or prewarming.
 * CHROME_PATH=/usr/bin/chromium node tools/stress-player.mjs http://127.0.0.1:3000/chrono/ [--frames]
 * Optional frame timing runs separately, on a fresh page.
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The whole player, including lazy chunks, CSS, local fonts and licences.
// Historical datasets, relief and audio are separate on-demand resources.
const site = fileURLToPath(new URL('../../docs/chrono/', import.meta.url));
const bytes = ['index.html', ...readdirSync(join(site, 'assets')).map(f => join('assets', f))]
  .reduce((n, f) => n + statSync(join(site, f)).size, 0);
console.log('Bundle KiB', bytes / 1024);
assert.ok(bytes <= 2450 * 1024);

const ids = ['bastille-1789', 'moscow', 'petersburg', 'senate-1825', 'borodino'];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try {
  const display = { viewport: { width: 1024, height: 640 }, deviceScaleFactor: 2 };
  const page = await browser.newPage(display);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    const seen = new WeakSet();
    window.webglCanvases = 0;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const result = get.apply(this, args);
      if (result && args[0].startsWith('webgl') && !seen.has(this)) {
        seen.add(this);
        ++window.webglCanvases;
      }
      return result;
    };
  });
  await page.goto(process.argv[2], { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__chrono?.firstFrame, null, { timeout: 90000 });
  console.log(browser.version(), await page.evaluate(() => {
    const { stage, clock } = window.__chrono;
    const renderer = stage.renderer, canvas = renderer.domElement, gl = renderer.getContext();
    const rail = document.querySelector('.cg-switch');
    const check = window.check = { renderer, canvas, clock, gl, rail, lost: 0, peak: 0, globe: stage.stats.calls, visits: [] };
    canvas.addEventListener('webglcontextlost', () => ++check.lost);
    new MutationObserver(() => {
      check.peak = Math.max(check.peak, Number(rail.dataset.maxCalls) || 0);
    }).observe(rail, { attributes: true, attributeFilter: ['data-max-calls'] });
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL), ratio: renderer.getPixelRatio() };
  }));
  const times = [], samples = [];
  for (let i = 0; i < 30; i++) {
    const id = ids[i % ids.length];
    const row = await page.evaluate(async id => {
      const { rail, canvas, renderer, gl, clock } = window.check;
      const start = performance.now();
      rail.querySelector('[data-ground="' + id + '"]').click();
      // The player only sets ready after the WebGL fence has signalled.
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => { observer.disconnect(); reject(new Error('No completed frame: ' + id)); }, 45000);
        const observer = new MutationObserver(() => {
          if (rail.dataset.ready === id) { clearTimeout(timer); observer.disconnect(); resolve(); }
        });
        observer.observe(rail, { attributes: true, attributeFilter: ['data-ready'] });
      });
      const ms = Math.round(performance.now() - start);
      const c = window.__chrono;
      const scene = id === 'bastille-1789' ? canvas.dataset.view === 'street' : c.ground()?.world.relief && c.stage.battle?.id === id;
      window.check.visits.push(new WeakRef(c.ground() ?? document.querySelector('.pg')));
      const same = scene && renderer === c.stage.renderer && clock === c.clock && document.contains(canvas) &&
        document.querySelectorAll('.cg-gl, .pg canvas').length === 1 && !gl.isContextLost() && renderer.getContext() === gl;
      return { id, ms, calls: Number(rail.dataset.maxCalls), same, ratio: renderer.getPixelRatio(), ...renderer.info.memory };
    }, id);
    console.log(i+1, JSON.stringify(row));
    assert.ok(row.same && row.calls > 0 && row.ratio <= 1.5);
    times.push(row.ms);
    if (id === 'borodino') {
      await session.send('HeapProfiler.collectGarbage');
      const { metrics } = await session.send('Performance.getMetrics');
      const heap = metrics.find(v => v.name === 'JSHeapUsedSize').value;
      const sample = await page.evaluate(() => {
        const { renderer } = window.check;
        return { ...renderer.info.memory, programs: renderer.info.programs.length, canvases: document.querySelectorAll('canvas').length };
      });
      samples.push({ ...sample, heapMiB: +(heap / 1048576).toFixed(2) });
      console.log(samples.at(-1));
    }
  }
  const final = await page.evaluate(async () => {
    const { renderer, rail, canvas, gl } = window.check;
    const frame = renderer.info.render.frame;
    rail.querySelector('[data-globe]').click();
    const start = performance.now();
    while (frame === renderer.info.render.frame) {
      if (performance.now() - start > 45000) throw new Error('Globe did not resume');
      await new Promise(requestAnimationFrame);
    }
    const { lost, peak, globe } = window.check;
    return { lost, peak, globe: Math.max(globe, window.__chrono.stage.stats.calls),
      restored: canvas === document.querySelector('.cg-gl') && !gl.isContextLost() && !window.__chrono.stage.battle,
      ...renderer.info.memory };
  });
  await session.send('HeapProfiler.collectGarbage');
  const memory = await page.evaluate(() => ({
    webglCanvases: window.webglCanvases,
    retainedVisits: window.check.visits.filter(ref => ref.deref()).length,
  }));
  const p95 = times.sort((a,b) => a-b)[Math.ceil(times.length * .95)-1];
  console.log(JSON.stringify({ final, p95, memory, samples, errors }));
  assert.deepEqual(errors, []);
  assert.ok(!final.lost && final.restored);
  assert.ok(final.peak <= 115 && final.globe > 0 && final.globe <= 120);
  assert.deepEqual(memory, { webglCanvases: 1, retainedVisits: 0 });
  // Compare like for like after each full lap. The JS heap also includes
  // Chrome's compiled code, so check reachability instead of exact heap bytes.
  for (const sample of samples) {
    assert.equal(sample.canvases, 1);
    for (const key of ['textures', 'geometries', 'programs']) assert.equal(sample[key], samples[0][key], key);
  }
  assert.ok(p95 <= 5000, 'p95 ' + p95 + ' ms');
  if (process.argv.includes('--frames')) {
    await page.close();
    const playback = await browser.newPage(display);
    playback.setDefaultTimeout(90000);
    await playback.goto(process.argv[2]);
    await playback.waitForFunction(() => window.__chrono?.firstFrame);
    // Observe the existing gate. A vsync callback can arrive even when the
    // previous frame is still on the GPU, especially on software renderers.
    await playback.evaluate(() => {
      const gl = window.__chrono.stage.renderer.getContext();
      const wait = gl.clientWaitSync.bind(gl);
      gl.clientWaitSync = (...args) => {
        const result = wait(...args);
        if (result === gl.CONDITION_SATISFIED || result === gl.ALREADY_SIGNALED) window.times?.push(performance.now());
        return result;
      };
    });
    for (const id of ids) {
      await playback.evaluate(id => document.querySelector('[data-ground="' + id + '"]').click(), id);
      await playback.waitForFunction(id => document.querySelector('.cg-switch').dataset.ready === id, id);
      await playback.evaluate(() => { window.times = []; });
      await playback.waitForFunction(() => window.times.length >= 9);
      const mean = await playback.evaluate(() => (window.times[8] - window.times[0]) / 8);
      console.log(id, 'mean frame interval (ms)', mean.toFixed(1));
    }
  }
} finally {
  await browser.close();
}
