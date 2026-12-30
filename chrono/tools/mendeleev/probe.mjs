// Run after portable.mjs. A single file is served on loopback, without the rest
// of the site. Capture mode supplies a clock to the normal scene and renderer.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = readFileSync(new URL('../../briefs/mendeleev/etalon/urok.html', import.meta.url));
const server = createServer((req, res) => {
  if (req.url === '/favicon.ico') return res.writeHead(204).end();
  if (req.url.split('?')[0] !== '/urok.html') return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(120000);
  await page.goto(`http://127.0.0.1:${server.address().port}/urok.html?capture=1`);
  await page.waitForFunction(() => window.__menPlay && !window.__menPlay.stats().waiting);
  const tick = dt => page.evaluate(dt => {
    const api = window.__menPlay;
    api.tick(dt);
    return api.state();
  }, dt);
  const seek = (i, phase, age) => page.evaluate(args => {
    const api = window.__menPlay;
    api.seek(...args);
    return api.stats();
  }, [i, phase, age]);
  assert.equal((await tick(21.99)).auto, false);
  assert.equal((await tick(.05)).auto, true);
  await page.mouse.move(1120, 240);
  assert.equal((await tick(.2)).auto, false);
  assert.equal((await tick(1)).phase, 'catch');
  const peak = {};
  async function measure(index, phase, age) {
    const { width, height, sketch, calls, triangles, points } = await seek(index, phase, age);
    assert.equal(sketch, false, 'The GPU path did not start');
    assert.deepEqual([width, height], [1280, 720]);
    const frame = { index, phase, age, calls, triangles, points };
    for (const k of ['calls', 'triangles', 'points']) {
      if (!peak[k] || frame[k] > peak[k][k]) peak[k] = frame;
    }
  }
  await measure(0, 'catch', 1);
  for (let i = 0; i < 14; i++) {
    if (i >= 7) await measure(i, i === 7 ? 'place' : 'predict', 1);
    await measure(i, 'show', .54);
    await measure(i, 'show', 3.4);
    await page.locator('[data-go="info"]').click();
    assert.equal(await page.locator('.ml-lines p').count(), 3);
    assert.equal((await tick(2)).age, 3.4);
    await page.keyboard.press('Escape');
    assert.equal((await tick(0)).age, 3.4);
    if (i >= 7) await measure(i, 'pair', 3.4);
  }
  // All samples and their shadows come into view together in the last 4.3 s.
  for (let k = 0; k < 129; k++) await measure(13, 'leave', k / 30);
  console.log(JSON.stringify(peak));
  assert.ok(peak.calls.calls <= 115);
  await page.setViewportSize({ width: 3200, height: 1800 });
  await page.waitForFunction(() => window.__menPlay.stats().width > 1280);
  const { width, height } = await seek(7, 'pair', 4);
  assert.ok(width * height <= 2100000);
  console.log(`3200 × 1800 → ${width} × ${height}`);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForFunction(() => window.__menPlay.stats().width === 1280);
  await seek(13, 'desk', 0);
  const card = i => page.locator(`[data-slot="${i}"]`).click();
  await card(3);
  assert.match(await page.locator('.mf-speech').innerText(), /SiH₄/);
  await card(4);
  await card(3);
  await page.keyboard.press('Backspace');
  assert.equal(await page.locator('.mf-slot.mf-card').count(), 0);
  await card(2);
  await card(3);
  await page.locator('.mf-next').click();
  assert.equal(await page.locator('.ml-final').getAttribute('data-now'), 'light');
  await page.keyboard.press('Backspace');
  assert.equal(await page.locator('.ml-final').getAttribute('data-now'), 'quiet');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
