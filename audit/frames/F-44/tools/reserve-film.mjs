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
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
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
const at = await G(() => { const v = window.__chrono.ground(), p = v.vignettes.o.toLocal(55.5226, 35.8492); return { x: p.x, z: p.z }; });
const look = (dx, dz, bearing, tilt, lens, eye = 1.62) => G(([x, z, bearing, tilt, eye, lens]) => window.__chrono.ground().lookFrom(x, z, bearing, tilt, eye, lens), [at.x + dx, at.z + dz, bearing, tilt, eye, lens]);
await look(27, 21, 312, -12, 52, 5.2);
await page.waitForFunction(() => window.__chrono.ground().vignettes.stands.has('borodino-reserve'), null, { timeout: 240000 }).catch(() => {});
await page.waitForTimeout(9000);
out.stands = await G(() => [...window.__chrono.ground().vignettes.stands.keys()]);
const told = (round) => G((round) => { const v = window.__chrono.ground(); return ((v.told % round) + round) % round; }, round);
const tell = (T, round) => G(([T, round]) => { const v = window.__chrono.ground(), now = ((v.told % round) + round) % round, d = T - now; v.told += d; v.sec += d; }, [T, round]);
const real = await G(() => performance.now());
await page.clock.install();
await page.clock.pauseAt(new Date(Date.now() + 2000));
await page.clock.fastForward(Math.ceil(real) + 1000);
const STEP = 32, run = async (n) => { for (let i = 0; i < n; i++) await page.clock.runFor(STEP); };
/* the field keeps one frame in flight (shared/frameGate.ts): a step taken before the last picture is finished draws nothing, and the next
   draws two steps at once. So each step waits, in real time, for the picture to be finished and shown. */
/* (and a step is two refreshes of 16 ms, each drawn: the picture is waited for after each, so that neither is skipped and every frame is 32 ms of the scene) */
const done = async () => { for (let i = 0; i < 400; i++) { if (await G(() => { const g = window.__chrono.ground().gate; return !g.pending || g.gl.clientWaitSync(g.pending, 0, 0) !== g.gl.TIMEOUT_EXPIRED; })) break; await new Promise((r) => setTimeout(r, 10)); } };
const stepOn = async () => { await page.clock.runFor(16); await done(); await page.clock.runFor(16); await settled(); };
const settled = async () => { for (let i = 0; i < 400; i++) { if (await G(() => { const g = window.__chrono.ground().gate; return !g.pending || g.gl.clientWaitSync(g.pending, 0, 0) !== g.gl.TIMEOUT_EXPIRED; })) break; await new Promise((r) => setTimeout(r, 12)); } await new Promise((r) => setTimeout(r, 45)); };
await run(8);
let frame = 0; const marks = [];
const QUICK = !!process.env.QUICK;
const abs = () => G(() => window.__chrono.ground().told);
const film = async (round, from, to, name) => {
  /* `from` null: the clock goes on from where it is (a change of place within one stretch) */
  if (from === null) { await stepOn(); await stepOn(); } else { await tell(from - 1, round); await run(31); }
  const m = { name, round, from: await told(round), frame, abs0: await abs() }; marks.push(m);
  for (let n = 0; ; n++) {
    await stepOn();
    const T = await told(round);
    await page.screenshot({ path: shots + '/f' + String(frame++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
    if (n % 16 === 0) { const s = await G(() => { const el = document.querySelector('.cg-g-tale'); return el.classList.contains('cg-on') ? el.textContent : ''; }); const last = m.heard?.[m.heard.length - 1]; if (!last || last[1] !== s) (m.heard ??= []).push([Number(T.toFixed(1)), s]); }
    if (T >= to || (QUICK && n >= 12)) break;
    if (frame % 150 === 0) fs.writeFileSync(shots + '/progress.txt', frame + ' frames, ' + name + ' T ' + T.toFixed(1) + '\n');
  }
  m.to = await told(round); m.abs1 = await abs(); m.frames = frame - m.frame;
  m.said = await G(() => { const el = document.querySelector('.cg-g-tale'); return el.classList.contains('cg-on') ? el.textContent : ''; });
};
/* the scene's sound is gathered as the page reckons it (field3d/ranksound.ts), to be rendered to a file after */
await G(() => { const v = window.__chrono.ground(); if (v.sceneSound) v.sceneSound.log = []; });
out.sounding = await G(() => { const v = window.__chrono.ground(); return { has: !!v.sceneSound, heard: v.sceneHeard, level: v.resolution?.tier, grass: v.grass?.share }; });
/* one who has just turned to a story is told the whole of it once (ten seconds at most): each place is stood at longer than that before the film
   goes on, so that the film shows the story's sentences at their own seconds */
const settle = () => run(340);
/* 1. the company from the south-east, a little above: the row of guns, the teams, the men */
await look(27, 21, 312, -12, 52, 5.2); await settle();
await film(150, 4, 11.5, 'the company');
/* 2. the ball. From the east, along its way: it comes rolling, ever slower */
await tell(21, 150); await look(7.2, 4.1, 283, -7, 50); await settle();
await film(150, 19, 29.4, 'the ball comes');
/*    and from the south, in profile: he steps to it and is pulled back; a breath, the gesture at it, he is told why, he goes to look at it */
await look(4.3, 9.3, 345, -11, 44);
await film(150, null, 68.5, 'the ball: the step, the pull, what came after');
/* 3. the lid of the canteen, from the north: one drinks, pours for the other, the other drinks */
await tell(4, 110); await look(5.6, -4.4, 196, -6, 42); await settle();
await film(110, 1.5, 27, 'the canteen lid');
/* 4. the bow: the young one bows to a ball, the old one tells him not to. The stories go round each in its own time; the film takes a turn of the bow's
      in which the man beside them (another story) has nothing to say meanwhile, so that the stretch is the same at every recording */
const quiet = (T, round, len, other, windows) => G(([T, round, len, other, windows]) => {
  const v = window.__chrono.ground(), mod = (a, b) => ((a % b) + b) % b;
  let d0 = T - mod(v.told, round); if (d0 > round / 2) d0 -= round; if (d0 < -round / 2) d0 += round;
  for (const n of [0, 1, -1, 2, -2, 3, -3]) {
    const d = d0 + n * round, c = mod(v.told + d, other);
    let ok = true; for (let s = 0; s <= len; s += 0.5) { const u = mod(c + s, other); if (windows.some(([a, b]) => u >= a - 1 && u < b + 1)) ok = false; }
    if (ok) { v.told += d; v.sec += d; return { d, other: c }; }
  }
  return null;
}, [T, round, len, other, windows]);
out.bowTurn = await quiet(10, 96, 22, 80, [[30, 41], [42.5, 51]]);
await look(-3.4, -5.4, 150, -5, 42); await settle();
out.bowTurn2 = await quiet(6.5, 96, 24, 80, [[30, 41], [42.5, 51]]); await run(31);
{ const m = { name: 'the bow', round: 96, from: await told(96), frame, abs0: await abs() }; marks.push(m);
  for (let n = 0; ; n++) { await stepOn(); const T = await told(96); await page.screenshot({ path: shots + '/f' + String(frame++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 }); if (n % 16 === 0) { const s = await G(() => { const el = document.querySelector('.cg-g-tale'); return el.classList.contains('cg-on') ? el.textContent : ''; }); const last = m.heard?.[m.heard.length - 1]; if (!last || last[1] !== s) (m.heard ??= []).push([Number(T.toFixed(1)), s]); } if (T >= 28.5 || (QUICK && frame - m.frame > 12)) break; if (frame % 150 === 0) fs.writeFileSync(shots + '/progress.txt', frame + ' frames, the bow T ' + T.toFixed(1) + '\n'); }
  m.to = await told(96); m.abs1 = await abs(); m.frames = frame - m.frame;
  m.said = await G(() => { const el = document.querySelector('.cg-g-tale'); return el.classList.contains('cg-on') ? el.textContent : ''; }); }
out.marks = marks; out.frames = frame;
const wav = await G(async (marks) => {
  const v = window.__chrono.ground(), R = v.sceneSound.constructor, log = v.sceneSound.log ?? [];
  let at = 0; const events = [], seen = new Set(), kinds = {};
  for (const m of marks) {
    for (const e of log) {
      const heard = e.at + e.late; if (heard < m.abs0 || heard >= m.abs1) continue;
      const key = e.kind + ':' + e.at.toFixed(3) + ':' + e.seed + ':' + m.frame; if (seen.has(key)) continue; seen.add(key);
      events.push({ ...e, at: e.at - m.abs0 + at }); kinds[e.kind] = (kinds[e.kind] ?? 0) + 1;
    }
    at += m.abs1 - m.abs0;
  }
  const raw = await R.raw().catch(() => undefined);
  const [l, r] = await R.render(events, 0, at, 44100, raw);
  let sum = 0, peak = 0; for (let i = 0; i < l.length; i++) { sum += l[i] * l[i] + r[i] * r[i]; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); }
  const n = l.length, buf = new ArrayBuffer(44 + n * 4), d = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 44100 * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { list: events, recorded: !!raw, b64: btoa(s), events: events.length, kinds, seconds: at, rms: 10 * Math.log10(sum / (2 * n) || 1e-12), peak, logged: log.length };
}, marks);
fs.writeFileSync(shots + '/sound.wav', Buffer.from(wav.b64, 'base64'));
fs.writeFileSync(shots + '/events.json', JSON.stringify({ marks: [{ sec0: 0, sec1: wav.seconds }], sounds: [wav.list] }));
out.recorded = wav.recorded;
out.sound = { events: wav.events, kinds: wav.kinds, seconds: wav.seconds, rms: wav.rms, peak: wav.peak, logged: wav.logged };
out.errors = errors;
console.log(JSON.stringify(out));
await browser.close(); server.close();
