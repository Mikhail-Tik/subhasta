/* tools/shots-people.mjs — the people of the 1:1 scenes from near by, for the record of lane P (portraits): each scene from its link
   at the high tier, the arrival and a few steps towards its people.
     node tools/shots-people.mjs <out-dir> <docs-dir> <scene-id>[:steps] …      (run `npm run pack` first for ../docs)
   CHROME_PATH= a browser of your own. Not a test. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, normalize, sep } from 'node:path';

const [out, docs, ...scenes] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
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
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.setDefaultTimeout(300000);
page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
const frames = async (n) => {
  const start = await page.evaluate(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0));
  /* a still scene may stop drawing: wait for the frames, or for a while */
  await page.waitForFunction((k) => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) >= k, start + n, { timeout: 60000 }).catch(() => {});
};
for (const spec of scenes) {
  const [where, plan = ''] = spec.split(':'), id = where.split('~')[0], tag = where.replace(/[~=&]/g, '-');
  await page.goto('about:blank');
  await page.goto(url + '#ground-' + where, { waitUntil: 'load' });
  await page.waitForFunction(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 3);
  await page.selectOption('.rm-tools select', 'high').catch(() => {});
  await page.waitForFunction(() => Number(document.querySelector('.rm-host canvas')?.dataset.painted || 0) >= 4, null, { timeout: 120000 }).catch(() => {});
  /* a scene that opens in a room comes down before its door and walks in: wait till the walk is over */
  await page.waitForFunction(() => document.querySelector('.rm-host canvas')?.dataset.arriving === 'false' && !document.querySelector('.rm-host')?.hasAttribute('data-arriving'), null, { timeout: 900000 }).catch(() => {});
  await page.waitForTimeout(1500); await frames(40);
  await page.screenshot({ path: join(out, `${tag}-0.png`) }); console.log('shot', id, 0);
  /* the plan: w/a/s/d steps and ←/→ turns, each letter held for a moment; '|' takes a shot */
  await page.focus('.rm-host canvas');
  let k = 1;
  for (const ch of plan) {
    if (ch === '|') { await frames(25); await page.screenshot({ path: join(out, `${tag}-${k++}.png`) }); console.log('shot', id, k - 1); continue; }
    const key = { w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', n: 'ArrowDown' }[ch];
    if (!key) continue;
    await page.keyboard.down(key); await frames(8); await page.keyboard.up(key); await frames(4);
  }
}
console.log('errors', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close();
