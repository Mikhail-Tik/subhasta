/* The showcase walked as someone opening the site for the first time on a large screen (U-16, 24 Dec 2026): the first sixty
   seconds, then Borodino's plan and ground, and the 1:1 scenes of 1812 space by space, turned round in each. At every look it
   takes a picture and reads the page for text laid over text; through it all it keeps the frames in which the page's own code
   ran longer than a quarter of a second (a freeze someone would see), with what was on the screen.

   Usage, after `npm run pack`:  CHROME_PATH=… node tools/showcase-walk.mjs [--size 1920x1080] [--shots <dir>] [--only <scene,…>]
   The browser here draws without a graphics card: pictures and freezes are real, their lengths are long. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const docs = process.env.SMOOTH_DOCS || join(here, '..', '..', 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ktx2': 'application/octet-stream', '.bin': 'application/octet-stream' };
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
const url = `http://127.0.0.1:${server.address().port}/chrono/index.html?all`;
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const size = arg('--size', '1920x1080').split('x').map(Number);
const shots = arg('--shots', '');
const only = arg('--only', '').split(',').filter(Boolean);
const set = arg('--set', 'showcase');
if (shots) mkdirSync(shots, { recursive: true });

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
page.setDefaultTimeout(600000);
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window), heavy = [];
  window.requestAnimationFrame = (cb) => raf((ts) => { const t0 = performance.now(); try { cb(ts); } finally { const d = performance.now() - t0; if (d > 250) heavy.push([Math.round(t0), Math.round(d)]); } });
  window.__walk = { heavy };
});
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
const settle = (ms) => page.waitForTimeout(ms);
const mid = [size[0] / 2, size[1] / 2];
const drag = async (dx, steps = 24, ms = 2400) => {
  await page.mouse.move(mid[0], mid[1]); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(mid[0] + dx * i / steps, mid[1]); await settle(ms / steps); }
  await page.mouse.up();
};
const resting = async () => {
  let was = '';
  for (let k = 0; k < 90; k++) {
    await settle(1000);
    const now = await page.evaluate(() => { try { return JSON.stringify(window.__chrono.lesson.view()?.view ?? null); } catch { return 'x'; } });
    if (now === was && now !== 'null') return; was = now;
  }
};
/* text laid over text: two visible pieces of the page's own words whose boxes cross, neither inside the other */
const overlaps = () => page.evaluate(() => {
  const seen = (e) => {
    if (e.closest('[data-dot]')) return false;   /* a gold point carries its thing's name, unseen: two points side by side are not text */
    const f = getComputedStyle(e); if (parseFloat(f.fontSize) < 4 || /rgba\(.*,\s*0\)$/.test(f.color)) return false;
    for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.08) return false; }
    return true;
  };
  const els = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
    /* an inline line that wraps has one box per line: its bounding box would cover the words beside it (U-19, second walk) */
    .flatMap((e) => [...e.getClientRects()].map((r) => ({ e, r })))
    .filter(({ e, r }) => r.width > 3 && r.height > 3 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && seen(e));
  const out = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w <= 2 || h <= 2) continue;
    const small = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
    if (w * h < small * 0.25) continue;
    const t = (x) => x.e.textContent.trim().replace(/\s+/g, ' ').slice(0, 50);
    out.push(`«${t(a)}» × «${t(b)}» at ${Math.round(Math.max(a.r.left, b.r.left))},${Math.round(Math.max(a.r.top, b.r.top))}`);
  }
  return [...new Set(out)].slice(0, 12);
});
const log = [];
const look = async (name) => {
  const o = await overlaps();
  const heavy = await page.evaluate(() => window.__walk.heavy.splice(0));
  const where = await page.evaluate(() => { try { return window.__chrono.lesson.placeKey(); } catch { return ''; } });
  if (shots) await page.screenshot({ path: join(shots, `${name}.jpg`), type: 'jpeg', quality: 80 });
  const line = { name, where, overlaps: o, freezes: heavy.map(([, d]) => d) };
  log.push(line);
  console.log(`${name.padEnd(36)} ${where.padEnd(28)} ${o.length ? 'TEXT OVER TEXT: ' + o.join(' | ') : ''}${heavy.length ? ' FREEZES ms: ' + heavy.map(([, d]) => d).join(',') : ''}`);
};

/* set «rest» (U-19, second walk): the film's scenes one by one on the globe, then every battle of 1812 that has a plan, a film or a
   ground: the plan, the film where there is one, the ground at 1:1 on foot (not the film's camera), turned and flown */
const ground = async (id) => {
  await page.evaluate(() => { const c = window.__chrono; if (c.ground()) c.closeGround?.(); if (c.stage.battle) c.leaveField(); });
  await settle(2500);
  await page.evaluate((b) => window.__chrono.field(b), id);
  await page.waitForSelector('.cg-in-field'); await settle(15000); await look(`g-${id}-plan`);
  const has = await page.evaluate((b) => !!window.__chrono.ix.fields.get(b) && [...document.querySelectorAll('button')].some((x) => x.textContent.trim() === 'Земля 1:1'), id);
  if (!has) return;
  await page.evaluate(() => window.__chrono.openGround(false));
  await page.waitForSelector('.cg-g-ready'); await resting(); await look(`g-${id}-ground`);
  await page.mouse.move(mid[0], mid[1]);
  await page.keyboard.down('KeyW'); await settle(4000); await page.keyboard.up('KeyW'); await resting(); await look(`g-${id}-walked`);
  for (let k = 1; k <= 3; k++) { await drag(size[0] * 0.3); await resting(); await look(`g-${id}-turn${k}`); }
  await page.keyboard.press('KeyF'); await resting(); await look(`g-${id}-flown`);
  await page.keyboard.press('KeyF'); await settle(2000);
};
if (set === 'rest') {
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__chrono?.firstFrame, null, { polling: 500 }); await settle(8000);
  const beats = await page.evaluate(() => window.__chrono.ix.beats.map((b) => b.t));
  console.log(`${beats.length} scenes in the film`);
  if (!only.length || only.includes('film')) for (let i = 0; i < beats.length; i++) {
    await page.evaluate((x) => window.__chrono.seek(x + 1e-4), beats[i]); await settle(2500);
    const ch = await page.evaluate((x) => (window.__chrono.ix.chapters.find((c) => x >= c.timelineStart - 1e-9 && x <= c.timelineEnd + 1e-9)?.id ?? '').slice(0, 24), beats[i]);
    await look(`f-${String(i).padStart(3, '0')}-${ch}`);
  }
  for (const id of ['smolensk', 'borodino', 'moscow', 'petersburg', 'paris', 'berezina', 'krasnoe', 'maloyaroslavets', 'valutina-gora', 'klyastitsy', 'ostrovno', 'saltanovka']) {
    if (only.length && !only.includes(id)) continue;
    try { await ground(id); } catch (e) { console.log(`${id}: ${String(e).slice(0, 160)}`); }
  }
  if (errors.length) console.log('page errors:\n  ' + errors.slice(0, 8).join('\n  '));
  if (shots) writeFileSync(join(shots, 'walk-rest.json'), JSON.stringify({ size, log, errors }, null, 1));
  await browser.close(); server.close(); process.exit(0);
}
/* 1. the first sixty seconds */
const t0 = Date.now();
await page.goto(url, { waitUntil: 'load' });
for (const s of [3, 10, 20, 35, 60]) { await settle(Math.max(0, s * 1000 - (Date.now() - t0))); await look(`00-first-${String(s).padStart(2, '0')}s`); }
/* 2. Borodino: the plan, then the ground at 1:1, turned and flown */
if (!only.length || only.includes('borodino')) {
  await page.evaluate(() => window.__chrono.field('borodino'));
  await page.waitForSelector('.cg-in-field'); await settle(6000); await look('01-borodino-plan');
  await page.evaluate(() => window.__chrono.openGround(true));
  await page.waitForSelector('.cg-g-ready'); await resting(); await look('02-borodino-ground');
  for (let k = 1; k <= 3; k++) { await drag(size[0] * 0.3); await resting(); await look(`02-borodino-ground-turn${k}`); }
  await page.keyboard.press('KeyF'); await resting(); await look('02-borodino-ground-flown');
  await page.keyboard.press('KeyF'); await settle(2000);
}
/* 3. the 1:1 scenes of 1812, space by space */
for (const id of ['fili-1812', 'tarutino-1812', 'maloyaroslavets-1812', 'poklonnaya-1812', 'petrovsky-1812']) {
  if (only.length && !only.includes(id)) continue;
  await page.evaluate((h) => { location.hash = '#ground-' + h; }, id);
  await page.waitForFunction((x) => window.__chrono.lesson.placeKey() === `scene:${x}` && Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5
    && !document.querySelector('.rm-host[data-arriving]'), id, { polling: 500 });
  await resting();
  const spaces = await page.evaluate(() => [...document.querySelectorAll('.rm-doors button[data-space]')].map((b) => b.dataset.space));
  const first = await page.evaluate(() => window.__chrono.lesson.view()?.view?.space ?? '');
  for (const sp of [first, ...spaces.filter((s) => s !== first)]) {
    if (sp !== first) { await page.evaluate((s) => document.querySelector(`.rm-doors button[data-space="${s}"]`)?.click(), sp); await resting(); }
    await look(`${id}-${sp}-0`);
    for (let k = 1; k <= 3; k++) { await drag(size[0] * 0.3); await resting(); await look(`${id}-${sp}-${k}`); }
  }
}
if (errors.length) console.log('page errors:\n  ' + errors.slice(0, 8).join('\n  '));
if (shots) writeFileSync(join(shots, 'walk.json'), JSON.stringify({ size, log, errors }, null, 1));
await browser.close(); server.close();
