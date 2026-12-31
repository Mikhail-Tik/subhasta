// node tools/mendeleev/continuity.mjs [path/to/urok.html]
// MEN_URL=http://127.0.0.1:5191/?all&capture=1#mendeleev-son for a local Vite run.
// MEN_STILLS=/tmp/frames also writes the frames used for visual comparison.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const stills = process.env.MEN_STILLS;
if (stills) mkdirSync(stills, { recursive: true });
let url = process.env.MEN_URL, server, browser;
const errors = [];
const viewport = { width: 1280, height: 720 };
const metrics = {};
try {
  if (!url) {
    const html = readFileSync(process.argv[2] ?? new URL('../../briefs/mendeleev/noch-2/urok.html', import.meta.url));
    server = createServer((req, res) => {
      if (req.url === '/favicon.ico') return res.writeHead(204).end();
      if (!req.url.startsWith('/urok.html?')) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    url = `http://127.0.0.1:${server.address().port}/urok.html?capture=1`;
  }
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(120000);
  page.on('pageerror', error => errors.push(error.message));
  if (process.env.MEN_URL) await page.routeWebSocket('**', () => {});
  await page.addInitScript(() => {
    // Count the actual driver calls. The number of cached programs alone
    // would miss a program discarded and relinked in the same picture.
    const proto = WebGL2RenderingContext.prototype, link = proto.linkProgram;
    window.lateLinks = 0;
    proto.linkProgram = function (program) {
      if (this.canvas.classList.contains('mp-world') && window.__menPlay) window.lateLinks++;
      return link.call(this, program);
    };
  });
  async function open() {
    if (page.url() === 'about:blank') await page.goto(url);
    else await page.reload();
    await page.waitForFunction(() => !!window.__menPlay);
    await page.evaluate(async () => { await document.fonts.ready; });
    const stats = await inspect();
    assert.equal(stats.waiting, false, 'Not all samples were ready');
    assert.equal(stats.frames, 1);
    return stats;
  }
  const inspect = () => page.evaluate(() => ({ ...__menPlay.stats(), lateLinks: window.lateLinks }));
  const state = () => page.evaluate(() => __menPlay.state());
  const tick = dt => page.evaluate(dt => __menPlay.tick(dt), dt);
  const hold = on => page.evaluate(on => __menPlay.hold(on), on);
  const seek = (...args) => page.evaluate(args => __menPlay.seek(...args), args);
  const hidden = value => page.evaluate(value => {
    if (value) Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  }, value);
  async function still(name, reference) {
    // Measure the displayed picture, including the compositor, with no
    // readback or extra drawing inside the scene.
    const image = await page.screenshot();
    if (stills) writeFileSync(join(stills, name + '.png'), image);
    const pixels = await page.evaluate(async text => {
      const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const ctx = new OffscreenCanvas(160, 90).getContext('2d');
      ctx.drawImage(image, 0, 0, 160, 90);
      image.close();
      return [...ctx.getImageData(16, 12, 128, 66).data].filter((_, i) => i % 4 !== 3);
    }, image.toString('base64'));
    const mean = pixels.reduce((a, b) => a + b, 0) / pixels.length;
    const spread = Math.sqrt(pixels.reduce((a, b) => a + (b - mean) ** 2, 0) / pixels.length);
    assert.ok(mean > 10 && spread > 6, name + ': blank or flat');
    metrics[name] = { mean: +mean.toFixed(2), spread: +spread.toFixed(2) };
    if (reference) {
      const delta = pixels.reduce((a, b, i) => a + Math.abs(b - reference[i]), 0) / pixels.length;
      metrics[name].delta = +delta.toFixed(3);
      assert.ok(delta < 2, name + ': image changed by ' + delta);
    }
    return pixels;
  }
  async function frozen(action) {
    const before = await state(), { frames } = await inspect();
    await action();
    await tick(8);
    assert.deepEqual(await state(), before);
    assert.equal((await inspect()).frames, frames);
  }

  const cold = await open();
  assert.equal(cold.sketch, false);
  assert.deepEqual([cold.width, cold.height], [1280, 720]);
  const first = await still('cold');
  await seek(0, 'show', .77);
  const metal = await still('metal');
  await hold(true);
  await frozen(async () => {});
  await still('paused', metal);
  await page.setViewportSize({ width: 960, height: 640 });
  await page.waitForFunction(() => __menPlay.stats().width === 960);
  assert.equal((await state()).age, .77);
  await still('resize-paused');
  await hold(false);
  await hidden(true);
  await frozen(async () => {
    await page.setViewportSize(viewport);
    await page.waitForFunction(() => innerWidth === 1280);
  });
  await hidden(false);
  await page.waitForFunction(() => __menPlay.stats().width === 1280);
  await still('resumed', metal);
  await page.setViewportSize({ width: 3200, height: 1800 });
  await page.waitForFunction(() => __menPlay.stats().width > 1280);
  const high = await inspect();
  assert.ok(high.width * high.height <= 2100000);
  await still('large');
  await page.setViewportSize(viewport);
  await page.waitForFunction(() => __menPlay.stats().width === 1280);
  await still('restored', metal);

  const last = (await state()).order.at(-1);
  for (const i of (await state()).order) {
    if (i !== 1 && i !== 2) await seek(i, 'try', .4);
    await seek(i, 'show', 1);
    if (i >= 7) await seek(i, 'pair', .64);
    const stats = await inspect();
    assert.equal(stats.sketch, false);
    assert.equal(stats.lateLinks, 0, 'Late shader at specimen ' + i);
  }
  await seek(last, 'desk', 0);
  await tick(1.58);
  const face = await still('waking');
  await tick(4);
  await still('paper');
  await seek(0, 'catch', .3);
  await seek(last, 'desk', 0);
  await tick(1.58);
  await still('replayed', face);
  assert.equal((await inspect()).lateLinks, 0);
  const hot = await open();
  assert.equal(hot.sketch, false);
  assert.equal(hot.programs, cold.programs);
  assert.equal(hot.lateLinks, 0);
  await still('second', first);

  async function fallback(name) {
    assert.equal((await inspect()).sketch, true);
    await seek(4, 'show', .95);
    await still(name);
    await seek(last, 'desk', 0);
    await tick(5);
    for (const i of [4, 2, 3]) {
      await page.locator(`[data-slot="${i}"]`).click();
      await tick(.55);
    }
    await page.locator('.mf-write').fill('68,47');
    await page.locator('.mf-check').click();
    await tick(.55);
    await page.locator('.mf-next').click();
    await tick(.2);
    const door = new URL(await page.locator('.ml-final .ml-keep').evaluate(a => a.href));
    assert.equal(door.searchParams.get('prognoz'), '68.47');
    assert.equal(door.hash, '#gallij');
    await still(name + '-paper');
  }
  await seek(4, 'show', .95);
  await page.evaluate(() => {
    const gl = document.querySelector('.mp-world').getContext('webgl2');
    gl.getExtension('WEBGL_lose_context').loseContext();
  });
  await page.waitForFunction(() => __menPlay.stats().sketch);
  assert.equal((await state()).age, .95);
  await fallback('lost');
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype, get = proto.getContext;
    proto.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args);
    };
  });
  await open();
  await fallback('without-webgl');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ programs: cold.programs, lateLinks: 0,
    large: [high.width, high.height], metrics }, null, 2));
} finally {
  await browser?.close();
  server?.close();
}
