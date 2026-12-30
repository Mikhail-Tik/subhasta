/* node tools/living/shot.mjs <out.png> <page.html?query> [WxH] — a picture of a page of tools/living from the dev server (PORT, CHROME_PATH) */
import { createRequire } from 'node:module';
const [out, page0, size = '1800x1000'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: w, height: h } });
p.on('pageerror', (e) => console.log(String(e))); p.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('!')) console.log(m.text()); });
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/torzhok-morning/${page0}`); await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 90000 }).catch(() => console.log('not ready')); await p.screenshot({ path: out }); await b.close();
