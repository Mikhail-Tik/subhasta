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
const QUICK = !!process.env.QUICK;
const enter = async () => {
  out.ok = await G(() => window.__chrono.ground().standAsCount().catch((e) => String(e)));
  await page.waitForFunction(() => { const v = window.__chrono.ground(); return !!v.command && v.vignettes.ownReady && v.commandThere; }, null, { timeout: 240000 }).catch(() => {});
};
await enter();
await page.waitForTimeout(9000);
const real = await G(() => performance.now());
await page.clock.install();
await page.clock.pauseAt(new Date(Date.now() + 2000));
await page.clock.fastForward(Math.ceil(real) + 1000);
const STEP = 32, run = async (n) => { for (let i = 0; i < n; i++) await page.clock.runFor(STEP); };
const gate = () => G(() => { const g = window.__chrono.ground().gate; return !g.pending || g.gl.clientWaitSync(g.pending, 0, 0) !== g.gl.TIMEOUT_EXPIRED; });
const done = async () => { for (let i = 0; i < 400; i++) { if (await gate()) break; await new Promise((r) => setTimeout(r, 10)); } };
const settled = async () => { for (let i = 0; i < 400; i++) { if (await gate()) break; await new Promise((r) => setTimeout(r, 12)); } await new Promise((r) => setTimeout(r, 45)); };
const stepOn = async () => { await page.clock.runFor(16); await done(); await page.clock.runFor(16); await settled(); };
await run(8);
/* the seconds of the draft: the field's clock and the people's go on together, a jump moves both */
const T = () => G(() => { const v = window.__chrono.ground(); return v.sec - v.command.from; });
const tell = (t) => G((t) => { const v = window.__chrono.ground(), d = v.command.from + t - v.sec; v.sec += d; v.told += d; }, t);
const turn = (bearing, tilt, lens) => G(([b, t, l]) => { const v = window.__chrono.ground(); v.rig.wb = b; v.rig.wt = t; if (l) v.lens(l); }, [bearing, tilt, lens ?? 0]);
const give = (kind) => G((kind) => window.__chrono.ground().command.give(kind), kind);
const state = () => G(() => { const v = window.__chrono.ground(); return { far: document.querySelector('.cg-g-cmd-far')?.textContent, said: [...document.querySelectorAll('.cg-g-cmd-line')].map((p) => p.textContent).join(' / '), foot: document.querySelector('.cg-g-cmd-foot.cg-on')?.textContent ?? '', fallen: v.army.brought.length }; });
let frame = 0; const marks = [], sounds = [];
/* (the page's clock stands still between steps: he is stood at the place again by steps, not by waiting) */
const again = async () => { await G(() => { void window.__chrono.ground().standAsCount(); }); for (let i = 0; i < 900; i++) { await stepOn(); if (await G(() => { const v = window.__chrono.ground(); return !!v.command && v.vignettes.ownReady && v.commandThere && !v.command.order; })) break; } };
const film = async (name, to, acts) => {
  await again(); await run(40);
  await turn(294, -2, 62); await run(60);
  await G(() => { window.__chrono.ground().command.heard.log = []; });
  await tell(-1); await run(31);
  const m = { name, from: await T(), frame, sec0: await G(() => window.__chrono.ground().sec), heard: [] }; marks.push(m);
  const todo = [...acts].sort((a, b) => a[0] - b[0]);
  for (let n = 0; ; n++) {
    await stepOn();
    const t = await T();
    while (todo.length && t >= todo[0][0]) { const a = todo.shift(); const r = await a[1](); if (r !== undefined) m.heard.push([Number(t.toFixed(1)), 'gave: ' + r]); }
    if (process.env.SOUND_ONLY) frame++; else await page.screenshot({ path: shots + '/f' + String(frame++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
    if (n % 16 === 0) { const s = await state(), line = [s.far, s.said, s.foot, 'fallen ' + s.fallen].join(' | '), last = m.heard[m.heard.length - 1]; if (!last || last[1] !== line) m.heard.push([Number(t.toFixed(1)), line]); }
    if (t >= to || (QUICK && n >= 12)) break;
    if (frame % 150 === 0) fs.writeFileSync(shots + '/progress.txt', frame + ' frames, ' + name + ' T ' + t.toFixed(1) + '\n');
  }
  m.to = await T(); m.sec1 = await G(() => window.__chrono.ground().sec); m.frames = frame - m.frame;
  /* the stretch's sounds, as the page reckoned them, on the film's own time */
  sounds.push(await G(([sec0, sec1]) => window.__chrono.ground().command.heard.log.filter((e) => e.at + e.late >= sec0 && e.at + e.late < sec1).map((e) => ({ ...e, at: e.at - sec0 })), [m.sec0, m.sec1]));
};
/* A. the word at once: «Залп» — too far: the volley tells nothing, the smoke hides the column, the muskets are being loaded */
if (process.env.TAKE !== 'B') await film('the volley at once', Number(process.env.UNTIL || 43), [
  [4.4, () => turn(338, -3, 62)],
  [7.2, () => give('volley')],
  [9.2, () => turn(8, -3, 62)],
  [27.4, () => turn(300, -2, 62)],
  [37, () => turn(338, -3, 62)],
]);
/* B. «Ждать»: the battalion stands, the column comes nearer; then «Залп» — within the distance the sheet calls of effect */
if (process.env.TAKE !== 'A') await film('the fire held, then the volley', 59, [
  [4.4, () => turn(338, -3, 62)],
  [7.2, () => give('hold')],
  [9.4, () => turn(8, -3, 62)],
  [13, () => turn(297, -1, 40)],
  [19.2, () => turn(338, -3, 62)],
  [20.2, () => give('volley')],
  [22.2, () => turn(8, -3, 62)],
  [40.4, () => turn(300, -2, 62)],
  [53, () => turn(338, -3, 62)],
]);
out.marks = marks; out.frames = frame;
fs.writeFileSync(shots + '/events.json', JSON.stringify({ marks, sounds }));
const wav = await G(async ([marks, sounds]) => {
  const v = window.__chrono.ground(), R = v.command.heard.constructor;
  let at = 0; const events = [], kinds = {};
  marks.forEach((m, k) => { for (const e of sounds[k]) { events.push({ ...e, at: e.at + at }); kinds[e.kind] = (kinds[e.kind] ?? 0) + 1; } at += m.sec1 - m.sec0; });
  const raw = await R.raw().catch(() => undefined);
  const [l, r] = await R.render(events, 0, at, 44100, raw);
  let sum = 0, peak = 0; for (let i = 0; i < l.length; i++) { sum += l[i] * l[i] + r[i] * r[i]; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); }
  const n = l.length, buf = new ArrayBuffer(44 + n * 4), d = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 44100 * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { b64: btoa(s), events: events.length, kinds, seconds: at, rms: 10 * Math.log10(sum / (2 * n) || 1e-12), peak, recorded: !!raw };
}, [marks, sounds]);
fs.writeFileSync(shots + '/sound.wav', Buffer.from(wav.b64, 'base64'));
out.sound = { events: wav.events, kinds: wav.kinds, seconds: wav.seconds, rms: wav.rms, peak: wav.peak, recorded: wav.recorded };
out.errors = errors;
console.log(JSON.stringify(out));
await browser.close(); server.close();
