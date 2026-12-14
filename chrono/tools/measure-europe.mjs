/* Usage after tools/build_atlas.py --offline and serving docs/
   CHROME_PATH=/path/to/chromium node tools/measure-europe.mjs http://127.0.0.1:8000/chrono/ /tmp/europe */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL(process.argv[2]), out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-sandbox'] });
const errors = [], results = [];
const page = await browser.newPage({ viewport: {width: 1152,height: 720} });
page.setDefaultTimeout(30000);
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', err => errors.push(err.message));
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
page.on('requestfailed', r => { if (!r.failure()?.errorText.includes('ERR_ABORTED')) errors.push(r.url()); });
const shot = async (f, name) => {
  if (!out) return;
  const box = await f.locator('body').boundingBox();
  await page.screenshot({ path: join(out, name + '.jpg'), clip: box, quality: 92 });
};
try {
  await page.goto(new URL('../#world',root).href,{waitUntil:'domcontentloaded'});
  await page.locator('[data-wmode=then]').first().click();
  await page.locator('#wdDeep [data-ru-1812]').first().click();
  const door = key => page.locator('.wd-cb [data-fld-' + key + '=borodino]').first();
  for (const k of ['ground','read','film']) await door(k).waitFor();
  const open = async key => {
    await door(key).click();
    const iframe = page.locator('dialog.fld-player iframe');
    await iframe.waitFor();
    const f = await (await iframe.elementHandle()).contentFrame();
    await f.waitForSelector('.cg-switch[data-ready=borodino]');
    assert.equal(new URL(page.url()).hash,'#world');
    return f;
  };
  const exit = async () => {
    await page.locator('[data-fld-return]').click();
    await page.locator('dialog.fld-player iframe').waitFor({ state:'detached' });
    await door('film').waitFor();
  };
  const f = await open('ground');
  await f.evaluate(() => {
    window.savedRenderer = __chrono.stage.renderer;
    window.savedClock = __chrono.clock;
    window.peak = 0;
    const observer = new MutationObserver(() => {
      window.peak = Math.max(window.peak,Number(document.querySelector('.cg-switch').dataset.maxCalls));
    });
    observer.observe(document.querySelector('.cg-switch'), { attributes:true });
  });
  const eu = key => f.locator('[data-eu="'+key+'"]').first();
  const check = async (id, capture = false) => {
    await f.waitForSelector('.cg-switch[data-ready="'+id+'"]');
    const row = await f.evaluate(id => {
      const {ground, stage, clock} = window.__chrono;
      const r = document.querySelector('.cg-switch');
      const v = ground(), eye = v?.pose;
      return {id, ms:Number(r.dataset.ms), calls:Number(r.dataset.maxCalls),
        renderer: savedRenderer === stage.renderer && savedClock === clock,
        scene: v ? stage.battle.id : stage.renderer.domElement.dataset.view,
        h: eye ? +(eye.y-v.world.relief.heightAt(eye.x,eye.z)).toFixed(2) : null};
    },id);
    results.push(row);
    console.log(JSON.stringify(row));
    assert.ok(row.renderer && row.calls > 0 && row.calls <= 115);
    assert.equal(row.scene,id==='bastille-1789'?'street':id);
    if (id !== 'bastille-1789') assert.equal(row.h,1.7);
    if (capture) { await page.waitForTimeout(450); await shot(f,id); }
  };
  const jump = async (id, capture) => {
    const btn = f.locator('.cg-switch [data-ground="'+id+'"]');
    if (!await btn.isVisible()) await f.locator('.cg-switch-toggle:visible, .cg-switch-more:visible').click();
    await btn.click();
    await check(id,capture);
  };
  await check('borodino',true);
  await eu('film').click();
  await f.locator('.cg-filming').waitFor();
  const before = await f.evaluate(() => __chrono.ground().sec);
  await page.waitForTimeout(1800);
  await shot(f,'battle-film');
  await f.waitForFunction(m => __chrono.ground().sec > m,before);
  await eu('above').click();
  await f.waitForFunction(() => __chrono.tactics?.open && !document.querySelector('.cg-filming'));
  await page.waitForTimeout(2200);
  await shot(f,'tactics');
  await eu('walk').click();
  await jump('petersburg',true);
  const card = f.locator('.eu-card');
  assert.equal(await card.locator('.eu-links button:visible').count(), 2);
  assert.equal(await card.locator('details[open] > p').count(), 2);
  assert.equal(await card.locator('.eu-cite:visible').count(), 0);
  await card.locator('.eu-source summary').click();
  await card.locator('.eu-source [data-level=S]').waitFor();
  await card.locator('.eu-source summary').click();
  await eu('audio').click();
  assert.equal(await eu('audio').getAttribute('aria-pressed'),'true');
  await eu('audio').click();
  await f.locator('.eu-marks button:visible').first().click();
  await f.locator('.eu-panel .eu-source summary').first().click();
  await f.locator('.eu-panel .eu-cite').first().waitFor();
  await shot(f,'sources');
  await eu('tab-day').click();
  await f.locator('[data-eu=read-vienna]').waitFor();
  assert.equal(await f.locator('.eu-panel article section').count(),7);
  await eu('tab-century').click();
  await eu('visit-senate-1825').click();
  await check('senate-1825',true);
  await eu('study').click();
  await eu('film').click();
  await eu('phase-660').click();
  await f.waitForFunction(() => Math.floor(__chrono.stage.battleMinutes) === 660);
  await eu('close').click();
  await jump('moscow',true);
  await jump('paris-1812',true);
  await jump('smolensk',false);
  await jump('austerlitz',true);
  await eu('film').click();
  await f.locator('.cg-filming').waitFor();
  await page.waitForTimeout(1100);
  await shot(f,'austerlitz-film');
  await eu('walk').click();
  await jump('paris',false);
  await jump('bastille',false);
  await jump('bastille-1789',false);
  await jump('borodino',false);
  await eu('moment').click();
  await f.waitForFunction(() => location.hash === '#day-borodino' && document.querySelector('.cg-switch').dataset.ready==='borodino');
  for (const id of ['borodino','moscow','smolensk','paris-1812','petersburg']) {
    if (id !== 'borodino') await jump(id,false);
    const row = await f.evaluate(() => {
      const {battle:b, battleMinutes:m} = __chrono.stage;
      return [location.hash,b.date.start,m - Math.round(4*b.centre.lng),b.units.length,!!__chrono.ground().blaze];
    });
    console.log('same instant',row);
    assert.equal(row[0],'#day-'+id);
    assert.equal(row[1],'1812-09-07');
    assert.equal(row[2],600);
    if (id !== 'borodino') assert.equal(row[3],0);
    if (id === 'moscow') assert.equal(row[4],false);
  }
  await eu('moment').click();
  await f.waitForFunction(() => location.hash === '#ground-petersburg' && document.querySelector('.cg-switch').dataset.ready==='petersburg');
  assert.equal(await f.evaluate(() => __chrono.stage.battle.date.start),'1810-12-31');
  assert.equal(await f.evaluate(() => performance.getEntriesByType('navigation').length),1);
  await eu('read').click();
  for (const key of ['tilsit','vienna','sevastopol','emancipation']) {
    await eu('tab-century').click();
    await eu('read-'+key).click();
    await f.locator('.eu-panel[data-place="'+key+'"] .eu-source:has(.eu-cite) summary').first().click();
    await f.locator('.eu-panel[data-place="'+key+'"] .eu-cite').first().waitFor();
    await eu('tab-film').click();
    await f.locator('.eu-panel article section').first().waitFor();
  }
  const peak = await f.evaluate(() => window.peak);
  assert.ok(peak > 0 && peak <= 115);
  await exit();
  const story = await open('read');
  await story.locator('.eu-panel[data-place=borodino] figure').first().waitFor();
  assert.equal(await story.locator('.eu-panel figure').count(),6);
  assert.equal(await story.locator('.eu-panel img').count(),6);
  await story.evaluate(() => Promise.all([...document.querySelectorAll('.eu-panel img')].map(im => {
    im.loading='eager'; return im.decode();
  })));
  await story.locator('.eu-panel figure').first().evaluate(node => node.scrollIntoView({block:'start'}));
  await shot(story,'portraits');
  await exit();
  const film = await open('film');
  await film.locator('.cg-filming').waitFor();
  await exit();
  console.log(JSON.stringify({version:browser.version(),peak,errors,results}));
  assert.deepEqual(errors,[]);
} catch (err) {
  console.error(errors);
  if (out) await page.screenshot({path:join(out,'debug.jpg')});
  throw err;
} finally {await browser.close();}
