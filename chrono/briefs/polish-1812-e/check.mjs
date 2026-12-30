/* Z-10. Run against the packaged page, e.g.
   CHROME_PATH=/usr/bin/chromium BASE=http://127.0.0.1:4292/chrono/ node briefs/polish-1812-e/check.mjs
   Optional OUT is a directory for unedited JPEGs. Time is stepped for repeatable UI
   tests and screenshots only. For frame time, use tools/smooth.mjs on a real clock. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const { BASE, OUT, CHROME_PATH } = process.env;
assert(BASE, 'Set BASE to the URL of the packaged page');
if (OUT) await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-webgl',
  '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const door = id => '.rm-doors [data-space="' + id + '"]';
const widths = [[1920, 1080], [1366, 768], [390, 844]];
const requested = process.argv.slice(2).map(Number);

async function check(width, height) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, locale: 'ru-RU' });
  page.setDefaultTimeout(240000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const el = selector => page.locator(selector).first();
  const shown = selector => el(selector).isVisible();
  const step = async (n = 1) => { for (let i = 0; i < n; i++) await page.clock.fastForward(85); };
  const wait = async selector => {
    for (let i = 0; i < 130; i++) {
      if (await page.locator(selector).count()) return;
      await step();
    }
    assert.fail('Did not reach ' + selector);
  };
  const tap = async selector => {
    const [x, y] = await el(selector).evaluate(e => {
      e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!r.width || !e.contains(document.elementFromPoint(x, y))) throw Error('Covered control ' + e.outerHTML.slice(0, 96));
      return [x, y];
    });
    if (touch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  };
  const capture = async name => {
    if (OUT) await page.screenshot({ path: OUT + '/after-' + width + '-' + name + '.jpg', type: 'jpeg', quality: 94 });
  };
  const controls = () => page.locator('.rm-bar button, .rm-bar select, .rm-bar input').evaluateAll(es =>
    es.map(e => e.getAttribute('aria-label') ?? e.type).sort());
  const at = space => '.rm-host canvas[data-view="' + space + '"][data-moving=false][data-arriving=false]';
  try {
    await page.clock.install();
    await page.goto(new URL('#ground-tarutino-1812', BASE).href, { waitUntil: 'domcontentloaded' });
    await el(at('street')).waitFor();
    assert.equal(await shown('.bv'), false);
    const original = await controls();
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 90000)));
    await page.evaluate(() => {
      const c = document.querySelector('.rm-host canvas');
      const samples = window.campSamples = [];
      new MutationObserver((_, observer) => {
        // room.dispose() removes data-frame along with the counters when the
        // canvas returns to the globe. Removal is a mutation, not a render.
        const { calls, triangles, view, frame } = c.dataset;
        if (frame === undefined) { observer.disconnect(); return; }
        samples.push([Number(calls), Number(triangles), view, Number(frame)]);
      }).observe(c, { attributes: true, attributeFilter: ['data-frame'] });
    });
    await tap(door('bivouac'));
    await wait(at('bivouac'));
    await step(2);
    assert(await shown('.bv-invite'));
    assert(!await shown('.bv-more'));
    assert(!await shown('.rm-bar'));
    const rect = await el('.bv-invite').boundingBox();
    assert(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= width && rect.y + rect.height <= height);
    await capture('entry');
    await tap('.rm-mark[data-item=ranets]');
    await step(12);
    await tap('.rm-steps button:nth-child(2)');
    await wait('.rm-host canvas[data-hand=true]');
    await capture('hand');
    if (touch) {
      await tap('.bv-read');
      await capture('read');
      await tap('.bv-read');
    }
    await tap('.rm-steps .rm-act');
    await wait('.rm-act[aria-pressed=true]');
    await step(24);
    await capture('open');
    if (touch) {
      assert(await shown('.bv-fit'));
      // Two real touch points on the canvas. The viewer chooses the distance.
      const cdp = await page.context().newCDPSession(page);
      const pinch = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx ?
        [{ x: 195 - dx, y: 356, id: 1 }, { x: 195 + dx, y: 356, id: 2 }] : [] });
      await pinch('touchStart', 136);
      for (let dx = 126; dx >= 56; dx -= 10) {
        await pinch('touchMove', dx);
        await step();
      }
      await pinch('touchEnd', 0);
      await cdp.detach();
      await step(15);
      await capture('laid');
      await tap('.bv-read');
      assert(await shown('.rm-act[aria-pressed=true]'));
      await tap('.bv-read');
    }
    await tap('.rm-sheet .rm-x');
    await step(17);
    await wait(at('bivouac'));
    await page.clock.fastForward(3100);
    assert(!await shown('.bv-more'));
    assert(!await shown('.bv-invite'));
    await capture('quiet');
    if (touch) await page.touchscreen.tap(20, 90);
    else await page.mouse.move(48, 120);
    await tap('.bv-more');
    await capture('more');
    const groups = page.locator('.bv-section > summary');
    assert.deepEqual(await groups.allTextContents(), ['Где я', 'Что сделать', 'Что рядом']);
    for (const [n, name] of ['where', 'what', 'near'].entries()) {
      await tap('.bv-section:nth-child(' + (n + 1) + ') > summary');
      await capture(name);
    }
    await tap('.bv-pin');
    await page.clock.fastForward(3100);
    assert(await shown('.rm-bar') && await shown('.rm-quest'));
    assert.deepEqual(await controls(), original);
    await capture('pin');
    await tap('.bv-pin');
    await page.clock.fastForward(3100);
    assert(!await shown('.bv-more'));
    await page.keyboard.press('Tab');
    assert(await shown('.bv-more'));
    await tap('.bv-more');
    await page.keyboard.press('Escape');
    assert(!await shown('.bv-panel'));
    await tap('.bv-more');
    if (!await shown(door('izba'))) await tap('.bv-section:nth-child(3) > summary');
    await tap(door('izba'));
    await wait(at('izba'));
    assert(!await shown('.bv') && await shown('.rm-bar'));
    assert.deepEqual(await controls(), original);
    await tap(door('street'));
    await wait(at('street'));
    assert.deepEqual(await controls(), original);
    await tap(door('bivouac'));
    await wait(at('bivouac'));
    assert(!await shown('.bv-invite'));
    await page.keyboard.press('Tab');
    await tap('.bv-more');
    await tap('.bv-section:nth-child(2) > summary');
    await tap('.bv-trail > summary');
    await tap('.bv-trail > button');
    await wait(at('street'));
    await tap(door('bivouac'));
    await wait(at('bivouac'));
    await page.keyboard.press('Tab');
    await tap('.bv-home');
    await step(6);
    assert.equal(await page.locator('.rm-host,.bv-panel,.bv-folded').count(), 0);
    assert(!new URL(page.url()).hash.startsWith('#ground'));
    const route = await page.evaluate(() => window.campSamples);
    const numbers = route.filter(r => r[2] === 'bivouac');
    const calls = Math.max(...numbers.map(([v]) => v)), triangles = Math.max(...numbers.map(([, v]) => v));
    console.log({ width, height, calls, triangles, frames: numbers.length, controls: original.length, errors });
    for (const view of ['bivouac', 'izba', 'street']) {
      const frames = route.filter(r => r[2] === view);
      console.log(view, frames.length, 'frames, max calls', Math.max(...frames.map(r => r[0])),
        'max triangles', Math.max(...frames.map(r => r[1])));
    }
    assert(numbers.length > 0 && calls <= 200 && triangles <= 3000000);
    assert(route.every(([n, t, view, frame]) =>
      frame > 0 && view && n > 0 && n <= 200 && t > 0 && t <= 3000000));
    assert.deepEqual(errors, []);
  } catch (e) {
    await capture('failure');
    throw e;
  } finally { await page.close(); }
}
try {
  for (const [w, h] of widths) if (!requested.length || requested.includes(w)) await check(w, h);
} finally { await browser.close(); }
