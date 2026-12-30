/* tools/shots-timemachine.mjs — the time machine through a 15-year-old tester's eyes, in headless Chromium: each 1:1 scene from its
   link at the high tier with its painted surfaces in, a thing taken into the hand and turned, a flight (F) over the scene.

     node tools/shots-timemachine.mjs <out-dir> [scene-id …]     serves ../docs (run `npm run pack` first)

   The shots are for the record (the owner's preview and the session's report), not a test: the checks are `npm run check`. */

import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..', 'docs');
const out = process.argv[2] ?? join(here, '..', 'shots');
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = await new Promise((resolve) => {
  const s = createServer((req, res) => {
    const rel = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^[/\\]+/, '');
    let file = join(docs, rel);
    if (file !== docs && !file.startsWith(docs + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  s.listen(0, '127.0.0.1', () => resolve(s));
});
const url = `http://127.0.0.1:${server.address().port}/chrono/index.html?all`;
const { chromium } = createRequire(import.meta.url)('playwright');
const exe = ['/opt/pw-browsers/chromium'].find((p) => existsSync(p));
const browser = await chromium.launch({ ...(process.env.PW_DEFAULT ? {} : exe ? { executablePath: exe } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const all = [...readFileSync(join(here, '..', 'src', 'data', 'eras', 'index.ts'), 'utf8').matchAll(/id: '([a-z0-9-]+)'[^\n]*engine: 'room'/g)].map((m) => m[1]);
const ids = process.argv.slice(3).length ? process.argv.slice(3) : all;
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.setDefaultTimeout(300000);
page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
const frames = async (n) => {
  const start = await page.evaluate(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0));
  await page.waitForFunction((k) => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) >= k, start + n);
};
const shot = async (name) => { await page.screenshot({ path: join(out, name + '.png') }); console.log('shot', name); };

for (const id of ids) {
  await page.goto('about:blank');
  await page.goto(url + '#ground-' + id, { waitUntil: 'load' });
  await page.waitForFunction(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 3);
  /* the high tier: painted surfaces at 1024 */
  await page.selectOption('.rm-tools select', 'high');
  const want = await page.evaluate(() => 4);
  await page.waitForFunction((n) => Number(document.querySelector('.rm-host canvas')?.dataset.painted || 0) >= n, want, { timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(800);
  await frames(40);
  await shot(`${id}-1-arrival`);
  const info = await page.evaluate(() => {
    const c = document.querySelector('.rm-host canvas');
    return { calls: Number(c.dataset.maxCalls), painted: Number(c.dataset.painted), shafts: document.querySelector('.rm-host')?.dataset.shafts };
  });
  console.log(id, JSON.stringify(info));
  /* a thing taken into the hand and turned: the first with an action, else the first */
  const item = await page.evaluate(() => {
    const marks = [...document.querySelectorAll('.rm-mark')];
    return (marks.find((m) => m.dataset.item) ?? marks[0])?.dataset.item;
  });
  const pick = process.env[`HAND_${id.replace(/-/g, '_').toUpperCase()}`] ?? item;
  await page.evaluate((it) => document.querySelector(`.rm-mark[data-item="${it}"]`)?.click(), pick);
  await page.waitForTimeout(400); await frames(40);
  await page.evaluate(() => [...document.querySelectorAll('.rm-steps button')].find((b) => b.textContent.startsWith('Взять'))?.click());
  await frames(30);
  const box = await page.locator('.rm-host canvas').boundingBox();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5);
  await page.mouse.down();
  for (let i = 0; i < 8; i++) { await page.mouse.move(box.x + box.width * (0.4 + i * 0.02), box.y + box.height * (0.5 - i * 0.012)); await frames(1); }
  await page.mouse.up();
  await frames(30);
  await shot(`${id}-2-in-hand-${pick}`);
  await page.keyboard.press('Escape'); await frames(20);
  await page.keyboard.press('Escape'); await frames(30);
  /* outdoors: a flight over the scene */
  /* the space to fly from: YARD_<ID> names it; else one called a yard, a street or a bank; else the second */
  const named = process.env[`YARD_${id.replace(/-/g, '_').toUpperCase()}`];
  const yard = named ?? await page.evaluate(() => {
    const doors = [...document.querySelectorAll('.rm-doors button')];
    return (doors.find((b) => /yard|street|bank|court|pier|mole|square/.test(b.dataset.space ?? '')) ?? doors.find((b, i) => i > 0))?.dataset.space ?? '';
  });
  const stay = process.env[`STAY_${id.replace(/-/g, '_').toUpperCase()}`];
  if (yard && !stay) { await page.evaluate((y) => document.querySelector(`.rm-doors button[data-space="${y}"]`)?.click(), yard); await frames(60); await page.waitForTimeout(1500); await frames(30); }
  await page.focus('.rm-host canvas');
  await page.keyboard.press('KeyF');
  await frames(70);
  await page.keyboard.down('KeyS'); await frames(30); await page.keyboard.up('KeyS');
  await frames(60);
  const flight = await page.evaluate(() => ({ flying: document.querySelector('.rm-host canvas')?.dataset.flying, alt: document.querySelector('.rm-alt')?.textContent }));
  console.log(id, 'flight', JSON.stringify(flight));
  await shot(`${id}-3-flight`);
}
console.log('errors', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close();
