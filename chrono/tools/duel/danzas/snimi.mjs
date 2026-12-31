// Съёмка пробы: node tools/duel/danzas/snimi.mjs <адрес страницы> <папка кадров> [ширина высота кадров_в_секунду с по]
// Кадры ставятся по времени, а не по часам машины: запись не зависит от её скорости.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // общий Playwright машины: NODE_PATH=$(npm root -g)
import { mkdirSync } from 'node:fs';

const [url, out, w = '1280', h = '720', fps = '30', from = '0', to = '8'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.log('ошибка страницы:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('консоль:', m.text()); });
await page.goto(url + (url.includes('?') ? '&' : '?') + 'still');
await page.waitForFunction(() => 'danzas' in window, null, { timeout: 60000 });
console.log('треугольников:', await page.evaluate(() => window.danzas.triangles));
const n = Math.round((+to - +from) * +fps);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.danzas.draw(t), +from + i / +fps);
  await page.screenshot({ path: `${out}/${String(i).padStart(4, '0')}.png` });
}
await browser.close();
console.log('кадров:', n);
