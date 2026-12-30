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
out.ok = await G(() => window.__chrono.ground().standAtPost(undefined, 0).catch((e) => String(e)));
await page.waitForFunction(() => { const v = window.__chrono.ground(); return v.ranks?.there && v.vignettes.ownReady && !!v.self && !!v.rankLife && v.vignettes.ownClock(v.told) >= 0; }, null, { timeout: 240000 }).catch(() => {});
await page.waitForTimeout(8000);
/* he must stand in the rank before anything is filmed (a slow start once left him at the route's door, and the whole film was of the wrong place) */
for (let tries = 0; tries < 4; tries++) {
  const inRank = await G(() => { const v = window.__chrono.ground(), p = v.ranks?.place, c = v.camera.position; return !!p && !!v.ranks.there && Math.hypot(c.x - p.me.x, c.z - p.me.z) < 0.3 && v.vignettes.ownReady && !!v.rankLife && !!v.rankSound; });
  if (inRank) { out.inRank = tries + 1; break; }
  await G(() => window.__chrono.ground().standAtPost(undefined, 0).catch((e) => String(e)));
  await page.waitForFunction(() => { const v = window.__chrono.ground(); return v.ranks?.there && v.vignettes.ownReady && !!v.self && !!v.rankLife && !!v.rankSound; }, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(6000);
}
if (!out.inRank) { console.log(JSON.stringify({ ...out, failed: 'not in the rank' })); await browser.close(); server.close(); process.exit(1); }
const turnTo = async (turn, tilt, lens) => { await G(([turn, tilt, lens]) => { const v = window.__chrono.ground(), r = v.ranks; if (r) { v.rig.wb = (r.place.bearing + turn + 360) % 360; v.rig.wt = tilt; if (lens) v.lens(lens); } }, [turn, tilt, lens ?? 0]); };
/* the men's clock and the field's go on together (the men start at the battery's shots): a jump moves both */
const tell = (T) => G((T) => { const v = window.__chrono.ground(), d = T - v.vignettes.ownClock(v.told); v.told += d; v.sec += d; }, T);
const shot = async (name, wait = 1700) => { await page.waitForTimeout(wait); await page.screenshot({ path: shots + '/' + name + '.png' }); };
const state = () => G(() => { const v = window.__chrono.ground(); return { T: +v.vignettes.ownClock(v.told).toFixed(1), lines: [...document.querySelectorAll('.cg-g-rank-line:not([hidden])')].map((p) => p.dataset.side + ': ' + p.textContent), said: [...document.querySelectorAll('.cg-g-said')].map((x) => x.textContent), choice: [...document.querySelectorAll('.cg-g-rank-say')].map((b) => b.textContent), tag: document.querySelector('.cg-g-rank-tag:not([hidden])')?.textContent ?? null }; });
await G(() => { try { sessionStorage.removeItem('cg-ranks'); } catch {} });
const fs = await import('node:fs');
const clockOf = () => G(() => { const v = window.__chrono.ground(); return v.vignettes.ownClock(v.told); });
await turnTo(-3, -9, 66); await page.waitForTimeout(5000);
await tell(7);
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
await G(() => { const v = window.__chrono.ground(); v.rankSound.log = []; });
let frame = 0; const marks = [];
const aim = () => G(() => { const v = window.__chrono.ground(), c = v.camera.position, n = v.vignettes.near(v.told, c).find((q) => q.id === 'vorontsov'); if (n) { v.rig.wb = (Math.atan2(n.x - c.x, -(n.z - c.z)) * 180 / Math.PI + 360) % 360; v.rig.wt = -1; v.lens(50); } return !!n; });
const pick = (i) => G((i) => window.__chrono.ground().rankLife.pick(i), i);
const film = async (from, to, acts) => {
  await tell(from - 1); await run(31);
  const begin = await clockOf(); marks.push({ from: begin, frame });
  const todo = [...acts].sort((a, b) => a[0] - b[0]);
  for (;;) {
    await stepOn();
    const T = await clockOf();
    while (todo.length && T >= todo[0][0]) { const a = todo.shift(); await a[1](); }
    await page.screenshot({ path: shots + '/f' + String(frame++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
    if (T >= to) break;
    if (frame % 150 === 0) fs.writeFileSync(shots + '/progress.txt', frame + ' frames, T ' + T.toFixed(1) + '\n');
  }
  marks[marks.length - 1].to = await clockOf(); marks[marks.length - 1].frames = frame - marks[marks.length - 1].frame;
};
/* a rusk, the non-commissioned officer, the novel's word, «с Богом» from the left */
await film(8, 27.5, []);
/* the rumour comes along the rank, is passed on; the battery fires; the question; the count behind; the answer; and then he comes himself */
await turnTo(-66, -5, 62); await run(40);
await film(36, 125, [
  [47.3, () => turnTo(-3, -9, 66)],
  [52.3, () => pick(0)],
  [55, () => turnTo(54, -6, 62)],
  [73.6, () => aim()],
  [78.4, () => turnTo(54, -6, 62)],
  [80.9, () => pick(0)],
  [86.5, () => turnTo(-3, -9, 66)],
  /* the rank stirs: he looks to the left, where the count comes from; follows him along the front; meets his eyes; follows him on */
  [95, () => turnTo(-40, -5, 60)],
  [99.6, () => turnTo(-14, -5, 58)],
  [102.4, () => turnTo(16, -3, 46)],
  [110.9, () => turnTo(38, -4, 58)],
  [115.6, () => turnTo(54, -6, 62)],
  [123, () => turnTo(-3, -9, 66)],
]);
out.marks = marks; out.frames = frame;
out.memory = await G(() => window.__chrono.ground().rankLife.remembers);
/* the same stretches as sound: the events of each put on the film's own time, one after the other */
const wav = await G(async (marks) => {
  const v = window.__chrono.ground(), R = v.rankSound.constructor, log = v.rankSound.log;
  let at = 0; const events = [];
  for (const m of marks) { for (const e of log) if (e.at + e.late >= m.from - 4 && e.at < m.to) events.push({ ...e, at: e.at - m.from + at }); at += m.to - m.from; }
  const raw = await R.raw().catch(() => undefined);
  const [l, r] = await R.render(events, 0, at, 44100, raw);
  const n = l.length, buf = new ArrayBuffer(44 + n * 4), d = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 44100 * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { list: events, recorded: !!raw, b64: btoa(s), events: events.length, seconds: at };
}, marks);
fs.writeFileSync(shots + '/sound.wav', Buffer.from(wav.b64, 'base64'));
fs.writeFileSync(shots + '/events.json', JSON.stringify({ marks: [{ sec0: 0, sec1: wav.seconds }], sounds: [wav.list] }));
out.recorded = wav.recorded;
out.sound = { events: wav.events, seconds: wav.seconds };
out.errors = errors;
console.log(JSON.stringify(out));
await browser.close(); server.close();
