/* tools/demo-walk.mjs — the investor's walk through 1812, done by a browser, before a show: every chapter, the film playing,
   «В это же время», the library, «Связи», a question, a scene after a painting, Borodino's plan and its ground at 1:1, a 1:1
   scene of the time machine walked and flown, the Paris pilot, and back to the globe each time. It fails on any page error,
   console error, failed read (HTTP ≥ 400) or request outside the page, and on a step that does not arrive.

     npm run pack && node tools/demo-walk.mjs                 serves ../docs itself
     CHROME_PATH=/path/to/chrome node tools/demo-walk.mjs     a browser of your own (else Playwright's)
     node tools/demo-walk.mjs --size 2560x1440                another screen

   In a browser that draws in software a step takes seconds (the relief and the ground are baked on the CPU): the timeouts are
   generous. On a machine with a GPU the walk takes about a minute. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..', 'docs');
const size = (process.argv.includes('--size') ? process.argv[process.argv.indexOf('--size') + 1] : '1920x1080').split('x').map(Number);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'audio/mp4', '.txt': 'text/plain; charset=utf-8' };

const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^[/\\]+/, '');
  let file = join(docs, rel);
  if (file !== docs && !file.startsWith(docs + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = `${origin}/chrono/index.html`;

const { chromium } = createRequire(import.meta.url)('playwright');
const args = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'];
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args });
const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
page.setDefaultTimeout(240000);
const problems = [];
page.on('pageerror', (e) => problems.push(`page error: ${String(e).slice(0, 300)}`));
page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 300)}`); });
page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(origin, '')}`); });
page.on('request', (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) problems.push(`outside: ${r.url()}`); });

const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now(), before = problems.length;
  try { await fn(); steps.push([name, 'ok', Date.now() - t0, problems.slice(before)]); }
  catch (e) { steps.push([name, 'FAIL', Date.now() - t0, [...problems.slice(before), String(e).split('\n')[0].slice(0, 200)]]); }
};
const until = (fn, arg) => page.waitForFunction(fn, arg ?? null);   // a JS value, never an element handle (a handle keeps a view alive)
const settle = (ms = 1500) => page.waitForTimeout(ms);
const toGlobe = async () => { await page.evaluate(() => { const c = window.__chrono; if (c.ground()) c.leaveField(); location.hash = '#' + c.ix.chapters[0].id; }); await settle(2500); };

await step('the globe from the page’s address', async () => {
  await page.goto(url, { waitUntil: 'load' });
  await until(() => !!document.querySelector('.cg-ready') && !!window.__chrono?.firstFrame);
});
await step('every chapter by its start', async () => {
  const n = await page.evaluate(() => window.__chrono.ix.chapters.length);
  for (let k = 0; k < n; k++) {
    await page.evaluate((k) => window.__chrono.seek(window.__chrono.ix.chapters[k].timelineStart), k);
    await settle(250);
    const shown = await page.evaluate(() => window.__chrono.clock.frame.chapterIndex);
    if (shown !== k) throw new Error(`chapter ${k} shows ${shown}`);
  }
});
await step('the film plays (space) for five seconds', async () => {
  await page.evaluate(() => window.__chrono.seek(0.2));
  await page.mouse.move(size[0] / 2, size[1] / 2);
  const t0 = await page.evaluate(() => window.__chrono.clock.t);
  await page.keyboard.press('Space'); await settle(5000); await page.keyboard.press('Space');
  const t1 = await page.evaluate(() => window.__chrono.clock.t);
  if (!(t1 > t0)) throw new Error('the clock did not move');
});
await step('«В это же время» (S) opens and closes', async () => {
  await page.keyboard.press('s');
  await until(() => window.__chrono.dock.current === 'sync');
  await settle(); await page.keyboard.press('Escape'); await settle(800);
});
await step('the library opens on the textbook', async () => {
  await page.evaluate(() => window.__chrono.dock.open('library'));
  await until(() => !!window.__chrono.room?.open);
  await settle(); await page.evaluate(() => window.__chrono.dock.close()); await settle(800);
});
await step('«Связи» of Kutuzov', async () => {
  await page.evaluate(() => window.__chrono.readyLinks().then((l) => l.show({ kind: 'person', id: 'kutuzov' })));
  await settle(2000);
  await page.evaluate(() => window.__chrono.links?.toggle?.(false));
});
await step('a question between the scenes', async () => {
  await page.evaluate(() => window.__chrono.ask());
  await until(() => !!window.__chrono.pauses?.open);
  await page.keyboard.press('Escape'); await settle(800);
});
await step('a scene after a painting', async () => {
  const id = await page.evaluate(async () => {
    const r = await fetch((window.__CHRONO_TEX ?? 'tex/') + 'field/scenes-' + window.__chrono.ix.pkg.eraId + '.json');
    return r.ok ? ((await r.json()).scenes?.[0]?.id ?? null) : null;
  });
  if (!id) return;   // the cartridge has none
  await page.evaluate((id) => window.__chrono.openScene(id), id);
  await until(() => !!window.__chrono.scene);
  await settle(3000);
  await toGlobe();
});
await step('Borodino’s plan by the hour', async () => {
  await page.evaluate(() => window.__chrono.field('borodino'));
  await until(() => !!document.querySelector('.cg-in-field'));
  await settle(2000);
});
await step('Borodino’s ground at 1:1, and its film', async () => {
  await page.evaluate(() => window.__chrono.openGround(true));
  await until(() => !!document.querySelector('.cg-g-ready'));
  await settle(8000);
  await toGlobe();
});
await step('a 1:1 scene: Lomonosov’s laboratory, walked and flown', async () => {
  await page.evaluate(() => { location.hash = '#ground-lomonosov-lab-1752'; });
  await until(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5);
  await page.mouse.move(size[0] / 2, size[1] / 2);
  await page.keyboard.down('KeyW'); await settle(1200); await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyF'); await settle(2500); await page.keyboard.press('KeyF');
  const sync = await page.evaluate(() => window.__chrono.dock.current);
  if (sync === 'sync') throw new Error('a walking key opened «В это же время» under the scene');
  await toGlobe();
  await until(() => !document.querySelector('.rm-host'));
});
await step('the Paris pilot (Bastille, 1789)', async () => {
  await page.evaluate(() => { location.hash = '#ground-bastille-1789'; });
  await until(() => !!document.querySelector('.pg canvas'));
  await settle(6000);
  await toGlobe();
  await until(() => !document.querySelector('.pg'));
});
await step('back on the globe, still drawing', async () => {
  const f0 = await page.evaluate(() => window.__chrono.clock.t);
  await page.evaluate(() => window.__chrono.seek(0.5)); await settle(1000);
  const f1 = await page.evaluate(() => window.__chrono.clock.t);
  if (Math.abs(f1 - 0.5) > 1e-3 || f0 === f1) throw new Error(`the clock stands at ${f1}`);
});

await browser.close();
server.close();
let failed = 0;
for (const [name, state, ms, notes] of steps) {
  const bad = state !== 'ok' || notes.length;
  if (bad) failed++;
  console.log(`${bad ? 'FAIL' : 'ok  '}  ${name.padEnd(58)} ${String((ms / 1000).toFixed(1)).padStart(6)} s`);
  for (const n of notes) console.log(`        ${n}`);
}
console.log(failed ? `\n${failed} step(s) failed` : '\nthe walk is clean');
process.exit(failed ? 1 : 0);
