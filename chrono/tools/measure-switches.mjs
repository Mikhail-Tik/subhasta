/* After pack, serve docs and pass http://127.0.0.1:8000/chrono/.
 * Uses the optional Playwright install, like measure-paris.mjs. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL(process.argv[2]), out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const problems = [], timings = [], hostResources = [];
  page.setDefaultTimeout(45000);
  const monitor = p => {
    p.on('pageerror', error => problems.push(error.message));
    p.on('console', m => {
      if (m.type() !== 'error') return;
      const url = m.location().url;
      // Keep pre-existing optional Terminal resources visible in a separate log.
      if (p !== page && (url.startsWith('https://fonts.googleapis.com/') || url.endsWith('/live/lots.json')))
        hostResources.push([url, m.text()]);
      else problems.push([url, m.text()]);
    });
    p.on('response', res => {
      if (res.status() >= 400 && !(p !== page && res.url().endsWith('/live/lots.json'))) problems.push(res.url());
    });
    p.on('requestfailed', req => {
      if (p !== page && req.url().startsWith('https://fonts.googleapis.com/')) return;
      if (!req.failure()?.errorText.includes('ERR_ABORTED')) problems.push(req.url());
    });
  };
  monitor(page);
  await page.goto(root.href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__chrono?.firstFrame);
  await page.evaluate(() => {
    window.firstRenderer = window.__chrono.stage.renderer;
    window.firstCanvas = window.firstRenderer.domElement;
    window.firstClock = window.__chrono.clock;
    window.maxCalls = 0;
    window.globeCalls = 0;
    const tallyGlobe = () => {
      window.globeCalls = Math.max(window.globeCalls, window.__chrono.stage.stats.calls);
      requestAnimationFrame(tallyGlobe);
    };
    tallyGlobe();
    const rail = document.querySelector('.cg-switch');
    new MutationObserver(() => {
      window.maxCalls = Math.max(window.maxCalls, Number(rail.dataset.maxCalls) || 0);
    }).observe(rail, { attributes: true, attributeFilter: ['data-max-calls'] });
    document.addEventListener('click', e => {
      if (e.target.closest('[data-ground]')) window.pickedAt = performance.now();
    }, true);
    new MutationObserver(() => {
      if (rail.dataset.ready) window.shownAfter = performance.now() - window.pickedAt;
    }).observe(rail, { attributes: true, attributeFilter: ['data-ready'] });
  });
  await page.locator('.cg-switch-toggle').click();
  const jump = async id => {
    const ground = page.locator(`.cg-switch [data-ground="${id}"]`);
    if (!await ground.isVisible()) await page.locator('.cg-switch-toggle').click();
    await ground.click();
    await page.waitForFunction(id => document.querySelector('.cg-switch').dataset.ready === id, id);
    const row = await page.evaluate(id => {
      const { stage, clock, ground } = window.__chrono;
      const same = window.firstRenderer === stage.renderer && window.firstCanvas === stage.renderer.domElement &&
        document.contains(window.firstCanvas) && clock === window.firstClock;
      const rail = document.querySelector('.cg-switch');
      return { id, ms: Math.round(window.shownAfter), calls: Number(rail.dataset.maxCalls), same,
        scene: window.firstCanvas.dataset.view || (ground()?.world.relief && stage.battle?.id), hash: location.hash };
    }, id);
    console.log(row);
    assert.ok(row.same);
    assert.equal(row.scene, id === 'bastille-1789' ? 'street' : id);
    assert.ok(row.calls > 0 && row.calls <= 115);
    timings.push(row);
    if (out) await page.screenshot({ path: join(out, id + '.jpg'), quality: 91 });
  };
  for (const id of ['bastille-1789','moscow','petersburg','borodino','smolensk','bastille-1789']) await jump(id);
  assert.equal(await page.evaluate(() => performance.getEntriesByType('navigation').length), 1);
  await page.locator('.pg-pins button[data-note=plan]').click();
  assert.ok(await page.locator('.pg dialog article a[href^="https://"]').count());
  await page.keyboard.press('Escape');
  await page.locator('.pg [data-act=sound]').click();
  await page.waitForSelector('.pg canvas[data-audible=true]');
  // A second request must retire a pending first load, including its audio.
  await page.evaluate(() => {
    for (const id of ['moscow','bastille-1789']) document.querySelector('[data-ground="' + id + '"]').click();
  });
  await page.waitForSelector('.pg canvas[data-view=street][data-moving=false]');
  await page.locator('.cg-switch-toggle').click();
  await page.locator('.cg-switch [data-globe]').click();
  await page.waitForFunction(() => !document.querySelector('.pg') &&
    window.firstCanvas === document.querySelector('.cg-gl') && !window.__chrono.stage.battle);
  const [peak, globeCalls] = await page.evaluate(() => [window.maxCalls, window.globeCalls]);
  assert.ok(globeCalls > 0 && globeCalls <= 115);
  assert.ok(peak > 0 && peak <= 115);
  await page.close();

  const terminal = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  monitor(terminal);
  await terminal.goto(new URL('../#world', root).href, { waitUntil: 'domcontentloaded' });
  await terminal.waitForFunction(() => window.__WORLD);
  await terminal.evaluate(() => { __WORLD.mode('then'); __WORLD.year(1789); __WORLD.open(); });
  await terminal.locator('.wd-cb [data-wcity=paris]').first().click();
  const start = Date.now();
  await terminal.locator('.wd-cb [data-fld-ground=bastille-1789]').first().click();
  const player = terminal.frameLocator('dialog.fld-player iframe');
  await player.locator('.cg-switch[data-ready=bastille-1789]').waitFor({ timeout: 45000 });
  const entry = Date.now() - start;
  assert.equal(new URL(terminal.url()).hash, '#world');
  if (out) await terminal.screenshot({ path: join(out,'terminal.jpg') });
  await terminal.locator('[data-fld-return]').click();
  await terminal.locator('dialog.fld-player iframe').waitFor({ state: 'detached' });
  await terminal.locator('.wd-cb [data-fld-ground=bastille-1789]').first().waitFor();
  console.log(JSON.stringify({ chromium: browser.version(), peak, globeCalls, entry, timings, problems, hostResources }));
  assert.deepEqual(problems, []);
  if (await terminal.locator('meta[name=subhasta-local-feeds]').count()) assert.deepEqual(hostResources, []);
  for (const t of timings) assert.ok(t.ms > 0 && t.ms < 5000, t.id + ' ' + t.ms + ' ms');
  assert.ok(entry < 5000, 'Terminal ' + entry + ' ms');
} finally {
  await browser.close();
}
