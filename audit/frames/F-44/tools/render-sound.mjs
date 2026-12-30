import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, normalize, sep } from 'node:path';
const docs = process.argv[2], shots = process.argv[3], only = (process.argv[4] ?? '').split(',').filter(Boolean);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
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
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: process.env.SOUND_ONLY ? { width: 320, height: 180 } : { width: 1280, height: 720 } });
page.setDefaultTimeout(240000);
const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
const route = process.env.ROUTE || 'borodino';
await page.goto(origin + '/chrono/index.html#ground-' + route, { waitUntil: 'load' });
await page.waitForFunction((r) => document.querySelector('.cg-switch')?.dataset.ready === r && !document.querySelector('.cg-cloud'), route, { timeout: 240000 });
await page.waitForFunction(() => { const g = window.__chrono.ground(); return g?.walker && !g.walker.arriving; }, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(5000);
const G = (f, a) => page.evaluate(f, a);
if (process.env.MINUTES) { await G((m) => window.__chrono.minutes(m), Number(process.env.MINUTES)); await page.waitForTimeout(6000); }
const out = { route };
const fs = await import('node:fs');
/* the sounds of a recording kept on disk, rendered again by the page's own reckoning (field3d/ranksound.ts), with the recorded set */
const { marks, sounds } = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
out.ok = await G(() => window.__chrono.ground().standAsCount().catch((e) => String(e)));
await page.waitForFunction(() => !!window.__chrono.ground().command, null, { timeout: 240000 });
const wav = await G(async ([marks, sounds, level]) => {
  const v = window.__chrono.ground(), R = v.command.heard.constructor;
  let at = 0; const events = [], kinds = {};
  marks.forEach((m, k) => { for (const e of sounds[k]) { events.push({ ...e, at: e.at + at }); kinds[e.kind] = (kinds[e.kind] ?? 0) + 1; } at += (m.sec1 ?? m.abs1) - (m.sec0 ?? m.abs0); });
  const raw = false ? undefined : await R.raw().catch(() => undefined);
  const [l, r] = await R.render(events, 0, at, 44100, raw, level);
  let peak = 0; for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  const n = l.length, buf = new ArrayBuffer(44 + n * 4), d = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 44100 * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { b64: btoa(s), events: events.length, kinds, seconds: at, peak, recorded: !!raw };
}, [marks, sounds, Number(process.env.LEVEL || 1)]);
fs.writeFileSync(shots + '/sound.wav', Buffer.from(wav.b64, 'base64'));
out.sound = { events: wav.events, kinds: wav.kinds, seconds: wav.seconds, peak: wav.peak, recorded: wav.recorded };
out.errors = errors;
console.log(JSON.stringify(out));
await browser.close(); server.close();
