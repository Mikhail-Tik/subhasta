/* Usage after npm run pack, with the same optional Playwright as measure.mjs:
   node tools/measure-paris.mjs http://127.0.0.1:8000/chrono/ [screenshot-directory]
   Serve ../docs as root. The byte counter uses real, decoded response sizes. */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL(process.argv[2]), out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox'] });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
  p.setDefaultTimeout(60000);
  const problems = [], bodies = [], frames = {};
  await p.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === root.origin) return route.continue();
    problems.push(url.href);
    return route.abort();
  });
  p.on('response', res => {
    if (res.status() >= 400) problems.push(res.url());
    else bodies.push(res.body().then(bytes => bytes.length));
  });
  p.on('pageerror', e => problems.push(e.message));
  p.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  await p.addInitScript(() => {
    window.contexts = [];
    const Base = window.AudioContext;
    window.AudioContext = class extends Base {
      constructor(...args) { super(...args); window.contexts.push(this); }
    };
  });
  await p.goto(new URL('#ground-bastille-1789', root).href, { waitUntil: 'domcontentloaded' });
  const canvas = p.locator('.pg canvas');
  const settled = async id => p.waitForSelector(`canvas[data-view="${id}"][data-moving=false]`);
  const action = id => p.locator(`.pg [data-act="${id}"]`).first().click();
  const attr = key => canvas.getAttribute('data-' + key);
  const shoot = async id => {
    if (out) await p.screenshot({ path: join(out, id + '.jpg'), quality: 93 });
    frames[id] = await canvas.evaluate(c => [+c.dataset.calls, +c.dataset.triangles]);
  };
  await settled('street');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.evaluate(() => window.contexts.length), 0);
  assert.equal(await attr('hour'), '15.5');
  const gpu = await canvas.evaluate(el => {
    const gl = el.getContext('webgl2'), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  const fps = await canvas.evaluate(async el => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const a = +el.dataset.frame;
    while (+el.dataset.frame < a + 6) await frame();
    const start = performance.now(), counter = +el.dataset.frame;
    while (performance.now() - start < 6000 || +el.dataset.frame < counter + 10) await frame();
    const count = +el.dataset.frame - counter, ms = performance.now() - start;
    return { count, ms: Math.round(ms), fps: +(1000 * count / ms).toFixed(2), pixels: [el.width, el.height] };
  });
  console.log({ gpu, fps });
  await action('sound');
  await p.waitForFunction(() => window.contexts[0]?.state === 'running');
  await action('pause');
  await p.waitForFunction(() => window.contexts[0]?.state === 'suspended');
  await p.waitForSelector('canvas[data-paused=true]');
  await action('sound');
  // Deterministic stills use the street's initial simulation phase.
  await p.locator('#pg-day').evaluate(el => {
    el.value = '930';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await shoot('street');
  assert.equal(await p.locator('.eu-card .eu-links button:visible').count(), 2);
  assert.equal(await p.locator('.pg nav button:visible').count(), 0);
  assert.equal(await p.locator('.eu-card .eu-source[open]').count(), 0);
  await p.locator('.eu-card .eu-source summary').click();
  await p.locator('.eu-card .eu-source a').first().waitFor();
  await p.locator('.eu-card .eu-source summary').click();
  await p.locator('.pg-pins [data-note=plan]').click();
  assert.ok(await p.locator('dialog article a[href^="https://"]').count());
  await p.locator('dialog .eu-source summary').click();
  await shoot('reader');
  await p.keyboard.press('Escape');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.locator('[data-eu=study]').click();
  for (const id of await p.locator('.pg nav button').evaluateAll(bs => bs.map(b => b.dataset.view))) {
    if (id === 'street') continue;
    await p.locator(`.pg nav [data-view="${id}"]`).click();
    await settled(id);
    await shoot(id);
    if (id === 'moat') {
      await action('wet');
      await p.waitForSelector('canvas[data-wet=false]');
      await shoot('dry');
      await action('wet');
    }
  }
  await p.locator('.pg nav [data-view=street]').click();
  await settled('street');
  for (const id of ['hulin','thuriot','desmoulins','launay']) {
    await action('index');
    await p.locator(`dialog [data-note="${id}"]`).click();
    await p.locator(`dialog [data-view="${id}"]`).click();
    await settled(id);
    await shoot(id);
  }
  await p.locator('.pg nav [data-view=street]').click();
  await settled('street');
  for (const m of [405, 1200, 930]) {
    await p.locator('#pg-day').evaluate((e, minutes) => {
      e.value = String(minutes);
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }, m);
    await p.waitForSelector(`canvas[data-hour="${m / 60}"]`);
    await shoot('clock-' + m);
  }
  // While paused only the tier's pixel budget applies. Exercise the actual
  // selector, then use Lite for the phone (Auto caps software GPUs at 220k).
  const quality = p.locator('.pg-bar select');
  for (const [tier, label, pixels] of [['high','High',2100000], ['mid','Balanced',1350000], ['low','Lite',800000]]) {
    await quality.selectOption(tier);
    assert.equal(await quality.locator('option:checked').textContent(), label);
    const width = Math.floor(1280 * Math.min(1, Math.sqrt(pixels / (1280 * 800))));
    assert.equal(await canvas.evaluate(c => c.width), width);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => document.querySelector('.pg canvas').width === 390);
  await shoot('phone');
  await action('index');
  await p.locator('dialog [data-note=bread]').click();
  assert.match(await p.locator('dialog article').innerText(), /14½/);
  await shoot('phone-reader');
  const maxCalls = +(await attr('max-calls'));
  const KiB = (await Promise.all(bodies)).reduce((a,b) => a + b, 0) / 1024;
  console.log(JSON.stringify({ frames, maxCalls, KiB, requests: bodies.length, problems }, null, 2));
  assert.ok(maxCalls > 0 && maxCalls <= 115);
  assert.ok(KiB > 0 && KiB <= 2500);
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
