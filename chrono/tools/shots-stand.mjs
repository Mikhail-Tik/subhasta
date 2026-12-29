/* tools/shots-stand.mjs — pictures of the portrait stand (tools/stand) from the dev server: node tools/shots-stand.mjs <out.png> '<query>'
   Needs `npx vite --port 5199` running in chrono/ and Playwright's Chromium (CHROME_PATH= a browser of your own). */
import { createRequire } from 'node:module';
const [out, query, size = '1920x1080'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/stand/${process.env.PAGE ?? "index"}.html?${query}`);
await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 120000 }).catch(() => {});
await page.screenshot({ path: out });
console.log(out, errors.length ? errors.join('\n') : 'ok');
await browser.close();
