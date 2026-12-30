/* tools/shots-doors.mjs — первый экран посетителя (src/open) глазами браузера: ноутбук, телевизор, телефон, вход внутрь, старая ссылка;
   и прежняя страница по `?all`.

     npm run pack && CHROME_PATH=/путь/к/chrome node tools/shots-doors.mjs <папка>

   Падает на ошибке в консоли, на непришедшем файле (HTTP ≥ 400), если посетитель запросил данные эпохи, глобус или прежнюю страницу, если старая ссылка не привела на первый экран или
   если неподвижный первый экран рисует (на странице есть холст или идущая анимация). */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs'), out = process.argv[2] ?? 'shots-doors';
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = createServer((req, res) => {
  let file = join(docs, normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^[/\\]+/, ''));
  if (file !== docs && !file.startsWith(docs + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const url = `http://127.0.0.1:${server.address().port}/chrono/index.html`;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const wrong = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => wrong.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(`${name}, консоль: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) wrong.push(`${name}: ${r.status()} ${r.url()}`); });
};
for (const [name, width, height] of [['noutbuk', 1440, 900], ['televizor', 1920, 1080], ['telefon', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: width < 800 ? 2 : 1 });
  watch(page, name);
  page.on('request', (r) => { if (/\/(era|world)\/|\/globe\/|\/main-/.test(r.url())) wrong.push(`${name}: лишний запрос ${r.url()}`); });
  await page.goto(url + '#ground-borodino', { waitUntil: 'networkidle' });
  if (new URL(page.url()).hash) wrong.push(`${name}: адрес не очищен`);
  if (!await page.evaluate(() => document.fonts.ready.then(() => document.querySelectorAll('.op-door').length === 2 && !document.querySelector('canvas') && !document.getAnimations().length))) wrong.push(`${name}: не тот первый экран или он движется`);
  await page.screenshot({ path: join(out, `pervyj-ekran-${name}.png`) });
  if (name === 'noutbuk') {
    await page.click('[data-place=gonets]');
    await page.waitForTimeout(900); await page.screenshot({ path: join(out, 'vhod-ozhidanie.png') });
    await page.waitForSelector('.op-home', { timeout: 180000 }); await page.waitForTimeout(2500);
    await page.screenshot({ path: join(out, 'vhod-gonec.png') });
    await page.click('.op-home'); await page.waitForSelector('.op-door', { timeout: 60000 });
  }
  await page.close();
}
const full = await browser.newPage({ viewport: { width: 1440, height: 900 } });
watch(full, '?all');
await full.goto(url + '?all', { waitUntil: 'load' });
await full.waitForFunction(() => document.querySelector('.cg-ready') && window.__chrono?.firstFrame, null, { timeout: 240000 });
await full.waitForTimeout(3000);
if (await full.evaluate(() => !!document.querySelector('.op'))) wrong.push('?all: показан первый экран посетителя');
await full.screenshot({ path: join(out, 'polnyj-vid-all.png') });
await browser.close(); server.close();
console.log(wrong.length ? wrong.join('\n') : `первый экран в порядке, снимки в ${out}`);
process.exit(wrong.length ? 1 : 0);
