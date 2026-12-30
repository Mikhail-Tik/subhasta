// Run after portable.mjs. A single file is served on loopback, without the rest
// of the site. Capture mode supplies a clock to the normal scene and renderer.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = readFileSync(new URL('../../briefs/mendeleev/noch-2/urok.html', import.meta.url));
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
  const frames = () => page.evaluate(() => __menPlay.stats().frames);
  const visibility = hidden => page.evaluate(value => {
    if(value) Object.defineProperty(document,'hidden',{configurable:true,value:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await visibility(true);
  const sleeping = await frames();
  await tick(2);
  assert.equal(await frames(), sleeping);
  await visibility(false);
  await tick(.05);
  assert.ok(await frames() > sleeping);
  const peak = {};
  const last = (await tick(0)).order.at(-1);
  async function measure(index, phase, age) {
    const { width, height, sketch, calls, triangles, points } = await seek(index, phase, age);
    assert.equal(sketch, false, 'The GPU path did not start');
    assert.deepEqual([width, height], [1280, 720]);
    const frame = { index, phase, age, calls, triangles, points };
    for (const k of ['calls', 'triangles', 'points']) {
      if (!peak[k] || frame[k] > peak[k][k]) peak[k] = frame;
    }
    return frame;
  }
  await measure(0, 'catch', 1);
  for (let i = 0; i < 14; i++) {
    if (i >= 7) await measure(i, i === 7 ? 'place' : 'predict', 1);
    await measure(i, 'show', .54);
    await measure(i, 'show', 1.7);
    await page.locator('[data-go="info"]').click();
    assert.equal(await page.locator('.ml-lines p').count(), 3);
    const held = await frames();
    assert.equal((await tick(2)).age, 1.7);
    assert.equal(await frames(), held);
    await page.keyboard.press('Escape');
    assert.equal((await tick(0)).age, 1.7);
    if (i >= 7) for (const a of [.4, .8, 1.4]) await measure(i, 'pair', a);
  }
  // At the end of the last reaction the camera sees both the full layout
  // and the specimen coming up in the hand. The peak precedes the pairing.
  for (let k = 47; k < 84; k++) await measure(last, 'show', k / 30);
  // Sample the last transfer and the retreat of the writing hand at film speed.
  for (let k = 0; k < 53; k++) await measure(last, 'pair', k / 30);
  for (let k = 0; k < 36; k++) await measure(last, 'leave', k / 30);
  console.log(JSON.stringify(peak));
  assert.ok(peak.calls.calls <= 106);
  assert.ok(peak.triangles.triangles <= 520118);
  assert.ok(peak.points.points <= 2600);
  await page.setViewportSize({ width: 3200, height: 1800 });
  await page.waitForFunction(() => window.__menPlay.stats().width > 1280);
  const { width, height } = await seek(7, 'pair', 4);
  assert.ok(width * height <= 2100000);
  console.log(`3200 × 1800 → ${width} × ${height}`);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForFunction(() => window.__menPlay.stats().width === 1280);
  await seek(last, 'desk', 0);
  let deskCalls=0;
  for(let i=0;i<20;i++){
    await tick(.4);
    const stats=await page.evaluate(()=>__menPlay.stats());
    assert.equal(stats.sketch,false);
    assert.ok(stats.triangles<=520118);
    deskCalls=Math.max(deskCalls,stats.calls);
  }
  console.log('Desk calls',deskCalls);
  assert.ok(deskCalls<=106);
  const card = i => page.locator(`[data-slot="${i}"]`).click();
  await card(3);
  assert.match(await page.locator('.mf-title').innerText(), /кремния/);
  await card(4);
  await card(3);
  await page.keyboard.press('Backspace');
  assert.equal(await page.locator('.mf-slot.mf-card').count(), 0);
  await card(2);
  await card(3);
  const note = page.locator('.mf-write');
  const scene = () => page.locator('.ml-final').getAttribute('data-now');
  assert.equal(await note.inputValue(),'');
  await note.fill('82');
  await page.locator('.mf-check').click();
  assert.equal(await scene(),'quiet');
  await note.fill('68,47');
  await page.locator('.mf-check').click();
  assert.equal(await scene(),'estimate');
  await page.locator('.mf-next').click();
  const door = new URL(await page.locator('.ml-final .ml-keep').evaluate(a=>a.href));
  assert.equal(door.searchParams.get('prognoz'),'68.47');
  assert.equal(door.hash,'#gallij');
  assert.equal(await page.locator('.ml-final').getAttribute('data-now'), 'light');
  await page.keyboard.press('Backspace');
  assert.equal(await scene(),'estimate');
  await page.keyboard.press('Backspace');
  assert.equal(await scene(),'quiet');
  assert.equal(await note.inputValue(),'68,47');
  if (process.argv.includes('--all-endings')) {
    // Keep the default desk checks on the first order. Follow the real replay
    // path here, sampling only the first occurrence of each final specimen.
    await seek(0, 'catch', 0);
    const seen = new Set();
    let samples = 0;
    for (let round = 0; round < 180 && seen.size < 6; round++) {
      const index = await page.evaluate(n => {
        if (n) __menPlay.restart();
        return __menPlay.state().order.at(-1);
      }, round);
      if (seen.has(index)) continue;
      seen.add(index);
      const duration = [3.05, 2.78, 2.78, 3.64, 3.52, 3.75][index - 8];
      const first = duration - 1.25;
      let best;
      async function sample(t) {
        const f = await measure(index, 'show', t);
        if (!best || best.triangles < f.triangles) best = f;
        samples++;
      }
      const times = Array.from({ length: 19 }, (_, k) => first + k / 15);
      times.push(duration - .35, duration - .01);
      if (index === 9) times.push(2.4333, 73 / 30);
      for (const t of times.sort((a,b) => a-b)) await sample(t);
      const at = best.age;
      for (let k = -3; k <= 3; k++) {
        const t = at + k / 60;
        if (k && t > first && t < duration) await sample(t);
      }
      console.log('Last specimen', JSON.stringify(best));
    }
    assert.equal(seen.size, 6);
    console.log('Extra frames', samples, JSON.stringify(peak));
    assert.ok(peak.calls.calls <= 106);
    assert.ok(peak.triangles.triangles <= 520118);
    assert.ok(peak.points.points <= 2600);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
