/* Smoothness (D-42): how evenly the page draws on every path a viewer takes — the globe spun and zoomed, the scenes of the film one
   after another, the film playing, the flight from the globe to a battle's plan, its ground at 1:1 walked and flown, a 1:1 scene
   entered, walked and flown, and back to the globe.

   For each path: the frames' spacing (p50, p95, p99, the longest; how many over 33 and 50 ms), the page's own code in each frame
   (every requestAnimationFrame callback of one frame summed: the scene's update and the WebGL calls it makes, the drawing aside),
   the main thread's long tasks, and the worst frames by the code's time, so a hitch (a shader compiled, a texture sent, a tile
   baked, a collection) can be named.

   Here the browser draws in software (SwiftShader, no GPU): the frames' spacing is mostly the CPU rasterising, so its absolute
   numbers are rough and say little about a real screen. The code's time per frame and its spikes do carry over — they are the
   page's own work on the main thread — and so does every comparison between two builds on the same machine. Read it that way.

   Usage, after `npm run pack`:
     CHROME_PATH=/path/to/chromium node tools/smooth.mjs [--set 1|2|3|halls] [--size 1920x1080 | --phone] [--out now.json] [--against before.json]
     CHROME_PATH=/path/to/chromium node tools/smooth.mjs --set frame --scene kyiv-988 [--shot view.jpg] [--hurry]
     npm run showing   (= --set showing, D-63): the 1812 showcase before a showing — the first load, Borodino's plan and ground,
                       Moscow's ground and the five 1812 scenes, each entered and walked, with errors; a table, green or red
   The WebGL calls that hold the page's thread on any GPU are timed one by one as well: sending pictures and buffers (upload,
   buffer) and waiting for shader programs (shader). These are the steadiest numbers here: the frames are few in software
   (seconds apart at 1920), so their p95 moves from run to run; --size 960x540 gives more of them.

   With --against it prints each path's change against an earlier run and exits with 1 where the code's p95 or its longest frame
   grew by more than half (and by more than 8 ms) on a path of 20 frames and more, or where a path's time in uploads, buffers or
   shader waits grew by more than half (and by more than 50 ms): a guard, for any lane, that a change did not bring a new stutter. Compare runs
   at one size, on one machine, and run twice before believing a change in the frames. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const docs = process.env.SMOOTH_DOCS || join(here, '..', '..', 'docs');   // SMOOTH_DOCS: another copy of the site (an unminified build, to read a profile)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'audio/mp4', '.txt': 'text/plain; charset=utf-8' };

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
const url = `${origin}/chrono/index.html`;

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const phone = process.argv.includes('--phone');
const size = (phone ? '390x844' : arg('--size', '1920x1080')).split('x').map(Number);
const lessonOnly = process.argv.includes('--lesson');
const set = arg('--set', '1'), out = arg('--out', ''), against = arg('--against', ''), profile = arg('--profile', ''), only = arg('--only', '');   // --only <words|words>: run only the paths whose name holds them (each starts where the one before left the page)   // --profile <words|words>: a CPU profile of the paths whose name holds any of them

const { chromium } = createRequire(import.meta.url)('playwright');
const flags = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'];
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: flags });
const page = await browser.newPage(phone
  ? { viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
  : { viewport: { width: size[0], height: size[1] } });
page.setDefaultTimeout(240000);
/* every animation frame: its time (the callbacks' shared timestamp) and the code its callbacks ran; and the long tasks */
await page.addInitScript(() => {
  const frames = new Map(), longs = [];
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((ts) => {
    const t0 = performance.now();
    try { cb(ts); } finally { const f = frames.get(ts); const d = performance.now() - t0; if (f) f.code += d; else frames.set(ts, { ts, code: d }); }
  });
  /* the WebGL calls that can hold the page's thread on any GPU: sending a picture or a buffer, and waiting for a shader program
     (its status read, its log, its uniforms: the first read waits until the driver has linked it) */
  const calls = [];
  const KIND = { texImage2D: 'upload', texSubImage2D: 'upload', texImage3D: 'upload', texSubImage3D: 'upload', compressedTexImage2D: 'upload',
    bufferData: 'buffer', bufferSubData: 'buffer', getProgramParameter: 'shader', getProgramInfoLog: 'shader', getShaderParameter: 'shader',
    getShaderInfoLog: 'shader', getUniformLocation: 'shader', getActiveUniform: 'shader', linkProgram: 'shader', compileShader: 'shader' };
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    for (const [m, kind] of Object.entries(KIND)) {
      const f = C.prototype[m];
      if (typeof f !== 'function') continue;
      C.prototype[m] = function (...a) { const t0 = performance.now(); try { return f.apply(this, a); } finally { const d = performance.now() - t0; if (d > 0.05) calls.push([t0, kind, d]); } };
    }
  }
  window.__smooth = {
    mark() { frames.clear(); longs.length = 0; calls.length = 0; return performance.now(); },
    read(from) { return { frames: [...frames.values()].filter((f) => f.ts >= from).sort((a, b) => a.ts - b.ts), longs: longs.filter((l) => l[0] >= from), calls: calls.filter((c) => c[0] >= from) }; },
  };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) longs.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none here */ }
});
if (set === 'frame') await page.addInitScript(() => {
  localStorage.setItem('cg-ground-quality', 'high');
  localStorage.setItem('cg-fixed-resolution', '1');
});
const problems = [];
page.on('pageerror', (e) => problems.push(`page error: ${String(e).slice(0, 200)}`));
/* D-63: the console's own errors too (a failed file, a shader that would not link), each kept with the path it came in */
page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 200)}`); });
const until = (fn, a) => page.waitForFunction(fn, a ?? null);
const settle = (ms = 1500) => page.waitForTimeout(ms);
const toGlobe = async () => { await page.evaluate(() => { const c = window.__chrono; if (c.ground()) c.leaveField(); location.hash = '#' + c.ix.chapters[0].id; }); await settle(3000); };

const q = (xs, p) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const r1 = (x) => Math.round(x * 10) / 10;
const results = {};
/* D-62: what one frame of a place may draw, by the heaviest 1:1 scenes of 24 Dec 2026 (--set budget) with room to grow: Tarutino 2.31 M
   triangles and 106 draws, Maloyaroslavets 1.68 M, the Winter Palace of 1914 1.66 M, the Ipatiev house 132 draws, 72 programs at most.
   Over it a place is red: measure what grew before raising a bar, and never cut the picture to fit */
const BUDGET = { triangles: 3_000_000, calls: 200, programs: 110 };
const overBudget = (d) => d ? [d.triangles > BUDGET.triangles && `треугольников ${(d.triangles / 1e6).toFixed(2)} млн > ${BUDGET.triangles / 1e6}`,
  d.calls > BUDGET.calls && `вызовов ${d.calls} > ${BUDGET.calls}`, d.programs > BUDGET.programs && `программ ${d.programs} > ${BUDGET.programs}`].filter(Boolean) : [];
/** set showing: the places of the table, each its way in and its walk (the names of their paths) */
const showing = [];
/** One path: what `fn` does, timed from its start to its end. */
const path = async (name, fn) => {
  if (lessonOnly && !name.startsWith('lesson ')) return;   // --lesson: the lesson's paths alone (tools/smooth-lesson.mjs)
  if (only && !only.split('|').some((w) => name.includes(w))) return;
  const cdp = profile && profile.split('|').some((w) => name.includes(w)) ? await page.context().newCDPSession(page) : null;
  if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
  const from = await page.evaluate(() => window.__smooth.mark());
  const t0 = Date.now(), had = problems.length;
  let error = '';
  try { await fn(); } catch (e) { error = String(e).split('\n')[0].slice(0, 160); }
  if (cdp) printProfile((await cdp.send('Profiler.stop')).profile);
  const { frames, longs, calls } = await page.evaluate((f) => window.__smooth.read(f), from);
  /* D-62: what the last frame drew — triangles, draws (the most in one frame, as the scene counts them), programs, textures */
  const drawn = await page.evaluate(() => {
    const r = window.__chrono?.stage?.renderer, c = document.querySelector('.rm-host canvas') ?? r?.domElement;
    return r ? { triangles: r.info.render.triangles, calls: Number(c?.dataset.maxCalls || c?.dataset.calls || r.info.render.calls), programs: r.info.programs?.length ?? 0,
      textures: r.info.memory.textures, geometries: r.info.memory.geometries } : null;
  }).catch(() => null);
  const gl = {};
  for (const [, kind, d] of calls) { const k = (gl[kind] ??= { n: 0, ms: 0, max: 0 }); k.n++; k.ms += d; k.max = Math.max(k.max, d); }
  for (const k of Object.values(gl)) { k.ms = r1(k.ms); k.max = r1(k.max); }
  const gaps = frames.slice(1).map((f, i) => f.ts - frames[i].ts), code = frames.map((f) => f.code);
  const worst = [...frames].sort((a, b) => b.code - a.code).slice(0, 3).map((f) => `${r1(f.code)} ms at +${((f.ts - from) / 1000).toFixed(1)} s`);
  const r = {
    seconds: r1((Date.now() - t0) / 1000), frames: frames.length,
    gap: { p50: r1(q(gaps, 0.5)), p95: r1(q(gaps, 0.95)), p99: r1(q(gaps, 0.99)), max: r1(Math.max(0, ...gaps)), over33: gaps.filter((g) => g > 33.4).length, over50: gaps.filter((g) => g > 50).length },
    code: { p50: r1(q(code, 0.5)), p95: r1(q(code, 0.95)), p99: r1(q(code, 0.99)), max: r1(Math.max(0, ...code)), over16: code.filter((c) => c > 16.7).length, over50: code.filter((c) => c > 50).length },
    long: { n: longs.length, max: r1(Math.max(0, ...longs.map((l) => l[1]))) }, gl, worst, error, problems: problems.slice(had), drawn,
  };
  results[name] = r;
  console.log(`${name.padEnd(34)} ${String(r.frames).padStart(5)} frames  gap p50 ${r.gap.p50} p95 ${r.gap.p95} p99 ${r.gap.p99} max ${r.gap.max} (>33: ${r.gap.over33}, >50: ${r.gap.over50})`);
  console.log(`${''.padEnd(34)}  code p50 ${r.code.p50} p95 ${r.code.p95} p99 ${r.code.p99} max ${r.code.max} (>16.7: ${r.code.over16}, >50: ${r.code.over50})  long tasks ${r.long.n}, longest ${r.long.max} ms${error ? '  ERROR ' + error : ''}`);
  console.log(`${''.padEnd(34)}  GL waits: ${['upload', 'buffer', 'shader'].map((k) => `${k} ${gl[k]?.ms ?? 0} ms (${gl[k]?.n ?? 0} calls, longest ${gl[k]?.max ?? 0})`).join('; ')}`);
  console.log(`${''.padEnd(34)}  worst frames: ${worst.join(', ')}`);
};
/** where the main thread's time went: self time by function (its file and line), and the callers' total for the heaviest */
function printProfile(pr) {
  const byId = new Map(pr.nodes.map((n) => [n.id, n])), self = new Map(), dt = new Map();
  pr.samples.forEach((id, i) => dt.set(id, (dt.get(id) ?? 0) + (pr.timeDeltas[i] ?? 0) / 1000));
  const parent = new Map(); for (const n of pr.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const key = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
  const total = new Map();
  for (const [id, ms] of dt) {
    const n = byId.get(id); self.set(key(n), (self.get(key(n)) ?? 0) + ms);
    const seen = new Set();
    for (let c = id; c != null; c = parent.get(c)) { const k = key(byId.get(c)); if (seen.has(k)) continue; seen.add(k); total.set(k, (total.get(k) ?? 0) + ms); }
  }
  const all = [...dt.values()].reduce((a, b) => a + b, 0);
  console.log(`  profile: ${all.toFixed(0)} ms sampled; self time:`);
  for (const [k, ms] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(`    ${ms.toFixed(0).padStart(7)} ms  ${k}`);
  console.log('  total time (with callees), our code:');
  for (const [k, ms] of [...total].filter(([k]) => /assets\/|src\//.test(k) || /\.js:/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log(`    ${ms.toFixed(0).padStart(7)} ms  ${k}`);
}
const mid = [size[0] / 2, size[1] / 2];
const drag = async (dx, dy, steps, ms) => {
  if (phone) {
    const cdp = await page.context().newCDPSession(page);
    const pt = (x, y) => [{ x, y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(mid[0], mid[1]) });
    for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(mid[0] + dx * i / steps, mid[1] + dy * i / steps) }); await page.waitForTimeout(ms / steps); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return;
  }
  await page.mouse.move(mid[0], mid[1]); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(mid[0] + dx * i / steps, mid[1] + dy * i / steps); await page.waitForTimeout(ms / steps); }
  await page.mouse.up();
};

const loadFrom = Date.now();
const gait = arg('--gait', '');
if (gait && (set !== 'courier' || !['walk', 'trot', 'gallop', 'camp', 'road'].includes(gait))) throw Error('Use --set courier --gait walk|trot|gallop|camp|road');
const approach = gait === 'road' || gait === 'camp';
await page.goto(set === 'courier' ? url + (gait ? '?gait=' + gait + (approach ? '&hold' : '') : '') + '#courier' : url, { waitUntil: 'load' });
await until(() => !!window.__chrono?.firstFrame);
const loadedIn = (Date.now() - loadFrom) / 1000, loadProblems = problems.slice();
await settle(8000);   // the first screen's parts and the globe's relief, read after the first frame, come in
console.log(`smoothness (set ${set}) at ${size.join('×')}${phone ? ' (phone, 3× pixels, touch)' : ''}; the browser draws in software here`);
if (lessonOnly) await (await import('./smooth-lesson.mjs')).lessonPaths({ page, path, settle, url, phone, arg });
/* a 1:1 scene by its address: in (its first frames), then walked, turned and flown */
const inScene = (id) => path(`1:1 ${id}: in`, async () => {
  await page.evaluate((h) => { location.hash = '#ground-' + h; }, id);
  await until(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5); await settle(2000);
});
const walkScene = (id) => path(`1:1 ${id}: walked and flown`, async () => {
  await page.mouse.move(mid[0], mid[1]);
  await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
  await drag(size[0] * 0.15, 0, 20, 1500);
  await page.keyboard.press('KeyF'); await settle(2500); await page.keyboard.press('KeyF'); await settle(800);
});
/* a battle: the flight down to its plan, its ground at 1:1 in, then walked and flown */
const battle = async (id) => {
  await path(`globe to ${id}’s plan`, async () => {
    await page.evaluate((b) => window.__chrono.field(b), id);
    await until(() => !!document.querySelector('.cg-in-field')); await settle(3000);
  });
  await path(`${id}’s ground at 1:1: in`, async () => {
    await page.evaluate(() => window.__chrono.openGround(true));
    await until(() => !!document.querySelector('.cg-g-ready')); await settle(3000);
  });
  await path(`${id}’s ground: walked and flown`, async () => {
    await page.mouse.move(mid[0], mid[1]);
    await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
    await drag(size[0] * 0.15, 0, 20, 1500);
    await page.keyboard.press('KeyF'); await settle(1000);
    await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
    await page.keyboard.press('KeyF'); await settle(1000);
  });
};
if (set === 'frame') {
  page.setDefaultTimeout(900000); // software rendering of the fixed 1080p frame can take seconds per draw
  // Time entry separately. Count actual draws, including the expensive ones, even on a software renderer.
  const id = arg('--scene', ''), shot = arg('--shot', ''), key = `1:1 ${id}: frame`;
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('--scene <id> is required');
  await inScene(id);
  // Optional normal key to shorten just the unmeasured flight between entry and the 40 draws.
  if (process.argv.includes('--hurry')) await page.keyboard.press('Shift');
  await until(() => document.querySelector('.rm-host canvas')?.dataset.arriving === 'false');
  if (shot) await page.screenshot({ path: shot, quality: 96, type: 'jpeg' });
  await path(key, async () => {
    const start = await page.evaluate(() => Number(document.querySelector('.rm-host canvas').dataset.frame));
    await until((n) => Number(document.querySelector('.rm-host canvas')?.dataset.frame) >= n, start + 40);
  });
  const r = results[key], d = r?.drawn, why = overBudget(d);
  console.log('frame', d, why);
  if (!d || why.length || problems.length || results[`1:1 ${id}: in`]?.error || r.error || r.frames < 40 || r.code.p95 > 16.7) process.exitCode = 1;
} else if (set === 'courier') {
  // Count frames even on SwiftShader. --against needs at least twenty on both sides.
  const name = gait ? 'courier: ' + gait : 'courier: at rest';
  await path(name, () => page.evaluate(held => new Promise(resolve => {
    if (held) window.dispatchEvent(new Event('courier-release'));
    let left = 22;
    const sample = () => --left ? requestAnimationFrame(sample) : resolve();
    requestAnimationFrame(sample);
  }), approach));
  const measured = results[name];
  if (measured) {
    const why = overBudget(measured.drawn);
    if (measured.code.p95 > 16.7) why.push('code p95 > 16.7 ms');
    console.log('courier', measured.drawn, why);
    if (!measured.drawn || why.length || measured.error || problems.length) process.exitCode = 1;
  }
} else if (set === '1') {
await path('globe, still', () => settle(4000));
await path('globe, spun', async () => { await drag(size[0] * 0.3, 0, 30, 3000); await drag(-size[0] * 0.3, size[1] * 0.05, 30, 3000); await settle(800); });
await path('globe, zoomed in and out', async () => {
  if (phone) { await page.evaluate(() => window.__chrono.seek(0.5)); await settle(3000); return; }
  await page.mouse.move(mid[0], mid[1]);
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -240); await page.waitForTimeout(180); }
  await settle(1200);
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 240); await page.waitForTimeout(180); }
  await settle(1200);
});
await path('scene to scene (six steps)', async () => {
  await page.evaluate(() => window.__chrono.seek(0.1)); await settle(1500);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => window.__chrono.clock.step(1)); await settle(1800); }
});
await path('the film plays', async () => {
  await page.mouse.move(mid[0], mid[1]);
  await page.evaluate(() => window.__chrono.seek(0.3)); await settle(1000);
  await page.evaluate(() => window.__chrono.clock.play()); await settle(10000); await page.evaluate(() => window.__chrono.clock.pause?.());
});
await path('globe to Borodino’s plan', async () => {
  await page.evaluate(() => window.__chrono.field('borodino'));
  await until(() => !!document.querySelector('.cg-in-field')); await settle(3000);
});
await path('Borodino’s ground at 1:1: in', async () => {
  await page.evaluate(() => window.__chrono.openGround(true));
  await until(() => !!document.querySelector('.cg-g-ready')); await settle(3000);
});
await path('Borodino’s ground: walked and flown', async () => {
  await page.mouse.move(mid[0], mid[1]);
  await page.keyboard.down('KeyW'); await settle(3000); await page.keyboard.up('KeyW');
  await drag(size[0] * 0.15, 0, 20, 1500);
  await page.keyboard.press('KeyF'); await settle(1000);
  await page.keyboard.down('KeyW'); await settle(3000); await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyF'); await settle(1000);
});
await path('back to the globe', () => toGlobe());
await path('a 1:1 scene (Lomonosov’s laboratory): in', async () => {
  await page.evaluate(() => { location.hash = '#ground-lomonosov-lab-1752'; });
  await until(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5); await settle(2000);
});
await path('the 1:1 scene: walked and flown', async () => {
  await page.mouse.move(mid[0], mid[1]);
  await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
  await drag(size[0] * 0.15, 0, 20, 1500);
  await page.keyboard.press('KeyF'); await settle(2500); await page.keyboard.press('KeyF'); await settle(800);
});
await path('back to the globe again', async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
} else if (set === 'morozov') {
  /* the Morozovs' five days (S-2, checked by U-16 for the scenes' author): each scene in — its flight from the sky and the walk
     in — then walked, turned and flown; the days of one place one after the other; the weaver Volkov's choice on the strike's
     fifth day; two of Ivan Morozov's pictures up close. --shots <dir>: a picture of each place as it has come in. */
  const { mkdirSync } = await import('node:fs');
  const shots = arg('--shots', '');
  /* this scene's own (not the one before it, still on the screen while the next one loads), drawn, and done with its way in */
  const arrived = (id) => page.waitForFunction((x) => window.__chrono.lesson.placeKey() === `scene:${x}`
    && Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5 && !document.querySelector('.rm-host[data-arriving]'), id, { timeout: 900000, polling: 500 });
  const shot = async (name) => { if (!shots) return; mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}.jpg`), type: 'jpeg', quality: 82 }); };
  const into = (id, what) => path(`1:1 ${id}: in${what}`, async () => {
    await page.evaluate((h) => { location.hash = '#ground-' + h; }, id);
    await arrived(id); await settle(2500);
  });
  await into('nikolskoe-1885', ''); await shot('nikolskoe-1885'); await walkScene('nikolskoe-1885');
  await into('nikolskoe-1885-01-11', ' (the next day of the place)'); await shot('nikolskoe-1885-01-11'); await walkScene('nikolskoe-1885-01-11');
  await path('Nikolskoye: Volkov’s choice', async () => {
    /* the three steps of its quest read, as the address keeps them: the leaflet, the notice, the notebook opened */
    await page.evaluate(() => { location.hash = '#ground-nikolskoe-1885-01-11~a=trebovaniya.1&k=listok,obyavlenie'; });
    await page.waitForSelector('.rm-choice-b', { timeout: 120000 }); await settle(1500);
    await shot('nikolskoe-1885-01-11-choice');
    await page.click('.rm-choice-b'); await settle(4000);
  });
  await shot('nikolskoe-1885-01-11-chosen');
  await into('mkht-1902', ''); await shot('mkht-1902'); await walkScene('mkht-1902');
  await into('cherry-orchard-1904', ''); await shot('cherry-orchard-1904'); await walkScene('cherry-orchard-1904');
  await into('prechistenka-1919', ''); await shot('prechistenka-1919'); await walkScene('prechistenka-1919');
  for (const [pic, where] of [['kafe', 'anfilada'], ['psyche-1', 'deni']]) {
    await path(`Prechistenka: a picture up close (${pic}, ${where})`, async () => {
      await page.evaluate((id) => window.__chrono.standalone?.take?.(id), pic); await settle(5000);
    });
    await shot(`prechistenka-1919-${pic}`);
    await page.keyboard.press('Escape'); await settle(1500);
  }
  await into('prechistenka-1919-06', ' (June, the next day of the place)'); await shot('prechistenka-1919-06'); await walkScene('prechistenka-1919-06');
  await path('back to the globe from the house', async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
} else if (set === 'halls') {
  /* R-19: the White hall of the Tauride palace, full of its furniture (R-18): entered at 1:1 in February 1917 and in January 1918,
     looked at from its corner, along its rows and up to the gallery, turned all round and flown over; the Duma of 1906 in it too. */
  /* in: the scene's first frames; its flight down from the sky (seconds a frame here) is cut short by the first view */
  const arrived = (id) => page.waitForFunction((x) => window.__chrono.lesson.placeKey() === `scene:${x}` && !!window.__chrono.standalone?.see
    && Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5, id, { timeout: 900000, polling: 500 });
  const resting = async () => {
    let was = '';
    for (let k = 0; k < 90; k++) {
      await settle(1000);
      const now = await page.evaluate(() => JSON.stringify(window.__chrono.lesson.view()?.view ?? null));
      if (now === was && now !== 'null') return; was = now;
    }
  };
  /* a view: the eye at `from`, looking at `t` (the same views as the scene's pictures before and after) */
  const look = (space, from, t) => page.evaluate(([space, from, t]) => {
    const dx = t[0] - from[0], dy = t[1] - from[1], dz = t[2] - from[2];
    return window.__chrono.standalone.see({ mode: 'room', space, x: from[0], y: from[1], z: from[2], bearing: (Math.atan2(dx, -dz) * 180) / Math.PI, tilt: (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI, lens: 50 });
  }, [space, from, t]);
  const hall = async (id, name, views) => {
    await path(`1:1 ${id}: in`, async () => { await page.evaluate((h) => { location.hash = '#ground-' + h; }, id); await arrived(id); await look(views[0][1], views[0][2], views[0][3]); await resting(); });
    for (const [label, space, from, t] of views) {
      await path(`${name}: ${label}`, async () => { await look(space, from, t); await resting(); await settle(6000); });
    }
    await path(`${name}: turned all round`, async () => { await page.mouse.move(mid[0], mid[1]); await drag(size[0] * 1.1, 0, 40, 6000); await resting(); });
    await path(`${name}: walked and flown`, async () => {
      await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
      await page.keyboard.press('KeyF'); await settle(2500); await page.keyboard.press('KeyF'); await settle(800); await resting();
    });
  };
  await hall('tauride-february-1917', 'Таврический: Белый зал 1917', [
    ['the full hall', 'zal', [9.4, 1.7, 9.6], [-1, 2.6, -6.4]],
    ['along the rows', 'zal', [3.5, 1.5, -1.5], [8, 0.5, 4]],
    ['to the gallery', 'zal', [0, 1.7, -4.3], [0, 4, 14]],
  ]);
  await hall('constituent-1918', 'Таврический: Белый зал 1918', [
    ['the full hall', 'zal', [8.6, 1.7, 4.4], [-0.8, 2.7, -8.2]],
    ['along the rows', 'zal', [-3.5, 1.5, -1.5], [-8, 0.5, 4]],
    ['from the gallery', 'hory', [9.6, 6.9, 12.3], [-1, 1.6, -6.2]],
  ]);
  await hall('tauride-duma-1906', 'Таврический: Белый зал 1906', [
    ['the full hall', 'zal', [9.4, 1.7, 9.6], [-1, 2.6, -6.4]],
  ]);
  await path('back to the globe from the hall', async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
} else if (set === 'cherry') {
  /* the premiere of «Вишнёвый сад», 17 January 1904 (checked by U-16 for the scene's author): the full hall in, walked, turned
     and flown; the stage with its nursery, Kachalov's dressing room, the foyer; the choice with the armchair; the things up
     close, to see that each stands on something; then Nikolskoye's yard after its fixes. --shots <dir>: the pictures. */
  const { mkdirSync } = await import('node:fs');
  const shots = arg('--shots', '');
  const arrived = (id) => page.waitForFunction((x) => window.__chrono.lesson.placeKey() === `scene:${x}`
    && Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5 && !document.querySelector('.rm-host[data-arriving]'), id, { timeout: 900000, polling: 500 });
  const shot = async (name) => { if (!shots) return; mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}.jpg`), type: 'jpeg', quality: 82 }); };
  /* the eye at rest: two readings of its view a second apart the same (a frame here can take seconds) */
  const resting = async () => {
    let was = '';
    for (let k = 0; k < 90; k++) {
      await settle(1000);
      const now = await page.evaluate(() => JSON.stringify(window.__chrono.lesson.view()?.view ?? null));
      if (now === was && now !== 'null') return; was = now;
    }
  };
  const go = (space) => page.evaluate((s) => document.querySelector(`.rm-doors button[data-space="${s}"]`)?.click(), space);
  await path('1:1 cherry-orchard-1904: in', async () => {
    await page.evaluate(() => { location.hash = '#ground-cherry-orchard-1904'; });
    await arrived('cherry-orchard-1904'); await resting();
  });
  await shot('cherry-zal');
  await walkScene('cherry-orchard-1904');
  await path('the full hall: turned all round', async () => { await page.mouse.move(mid[0], mid[1]); await drag(size[0] * 1.1, 0, 40, 6000); await resting(); });
  await shot('cherry-zal-turned');
  for (const [space, name] of [['scena', 'the stage'], ['ubornaya', 'Kachalov’s dressing room'], ['foyer', 'the foyer']]) {
    await path(`to ${name}`, async () => { await go(space); await resting(); });
    await shot(`cherry-${space}`);
    await path(`${name}: walked and turned`, async () => {
      await page.mouse.move(mid[0], mid[1]);
      await page.keyboard.down('KeyW'); await settle(2000); await page.keyboard.up('KeyW');
      await drag(size[0] * 0.5, 0, 24, 3000); await resting();
    });
    await shot(`cherry-${space}-turned`);
  }
  await path('the armchair’s choice', async () => {
    /* its three steps read, as the address keeps them: the telephone, the address read out, the casket opened */
    await page.evaluate(() => { location.hash = '#ground-cherry-orchard-1904~a=adres.1,larets.1&k=telefon'; });
    await page.waitForSelector('.rm-choice-b', { timeout: 120000 }); await resting();
    await shot('cherry-choice');
    await page.evaluate(() => [...document.querySelectorAll('.rm-choice-b')].find((b) => /кресло/i.test(b.textContent ?? ''))?.click()); await settle(4000); await resting();
  });
  await shot('cherry-choice-chosen');
  for (const id of ['kreslo', 'adres', 'chernilnitsa', 'kartochka', 'venok', 'larets', 'pyesa', 'krug', 'palka', 'shkaf', 'pepelnitsa', 'telefon', 'afisha']) {
    await path(`a thing up close: ${id}`, async () => { await page.evaluate((x) => window.__chrono.standalone?.take?.(x), id); await resting(); });
    await shot(`cherry-thing-${id}`);
    await page.keyboard.press('Escape'); await settle(1500);
  }
  await path('1:1 nikolskoe-1885: in (after its fixes)', async () => {
    await page.evaluate(() => { location.hash = '#ground-nikolskoe-1885'; });
    await arrived('nikolskoe-1885'); await resting();
  });
  await path('Nikolskoye: to the yard', async () => { await go('dvor'); await resting(); });
  await shot('nikolskoe-1885-dvor-fixed');
  await path('Nikolskoye’s yard: turned', async () => { await page.mouse.move(mid[0], mid[1]); await drag(size[0] * 0.55, 0, 24, 3000); await resting(); });
  await shot('nikolskoe-1885-dvor-fixed-2');
} else if (set === 'showing') {
  /* set showing (D-63): the 1812 showcase as it is shown — Borodino's plan and ground, Moscow's ground, the five 1812 scenes —
     each entered and walked; the table at the end says green or red for each, and the run fails when one is red */
  await battle('borodino');
  showing.push({ place: 'Бородино: план', entry: 'globe to borodino’s plan' }, { place: 'Бородино: земля 1:1', entry: 'borodino’s ground at 1:1: in', walk: 'borodino’s ground: walked and flown' });
  await path('back to the globe (Borodino)', () => toGlobe());
  await path('the ground of Moscow: in', async () => {
    await page.evaluate(() => { location.hash = '#ground-moscow'; });
    /* D-74: the ground itself, ready (the Europe bar of the globe stood after Borodino, and the way in was counted as the walk) */
    await until(() => document.querySelector('.cg-switch')?.dataset.ready === 'moscow' && !!document.querySelector('.cg-g-ready')); await settle(4000);
  });
  await path('the ground of Moscow: walked', async () => {
    await page.mouse.move(mid[0], mid[1]);
    await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
    await drag(size[0] * 0.15, 0, 20, 1500); await settle(800);
  });
  showing.push({ place: 'Москва 1812: земля', entry: 'the ground of Moscow: in', walk: 'the ground of Moscow: walked' });
  await path('back to the globe (Moscow)', () => toGlobe());
  for (const [id, place] of [['poklonnaya-1812', 'Поклонная гора'], ['petrovsky-1812', 'Петровский дворец'], ['fili-1812', 'Совет в Филях'], ['tarutino-1812', 'Тарутино'], ['maloyaroslavets-1812', 'Малоярославец']]) {
    await inScene(id); await walkScene(id);
    showing.push({ place, entry: `1:1 ${id}: in`, walk: `1:1 ${id}: walked and flown` });
    await path(`back to the globe (${id})`, async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
  }
} else if (set === 'budget') {
  /* set budget (D-62): every 1:1 scene entered, and what one frame of it draws against BUDGET; the run fails when one is over */
  const ids = [...(await import('node:fs')).readFileSync(new URL('../src/data/eras/timemachine/index.ts', import.meta.url), 'utf8').matchAll(/^\s*'([a-z0-9-]+)': \(\) => import\(/gm)].map((m) => m[1]).filter((x, i, all) => all.indexOf(x) === i);
  const over = [];
  for (const id of ids) {
    await inScene(id);
    const d = results[`1:1 ${id}: in`]?.drawn, why = overBudget(d);
    console.log(`  ${id.padEnd(30)} ${d ? `${(d.triangles / 1e6).toFixed(2)} M triangles, ${d.calls} draws, ${d.programs} programs, ${d.textures} textures` : 'nothing drawn'}${why.length ? '  OVER: ' + why.join('; ') : ''}`);
    if (!d || why.length) over.push(id);
    await path(`back to the globe (${id})`, async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
  }
  console.log(over.length ? `\nover the budget or not drawn: ${over.join(', ')}` : `\nall ${ids.length} scenes within the budget (${BUDGET.triangles / 1e6} M triangles, ${BUDGET.calls} draws, ${BUDGET.programs} programs a frame)`);
  if (over.length) process.exitCode = 1;
} else if (set === '3') {
  /* set 3 (D-50): the crowded places after the people got bones and the nameless their own faces (lanes H and P): the busiest 1:1
     scenes, each in and walked, the ground of Borodino and the ground of Moscow; run it against the build before those merges */
  for (const id of ['bloody-sunday-1905', 'khodynka-1896', 'winter-palace-1914', 'tauride-february-1917', 'sukharevka-1922', 'fili-1812', 'tarutino-1812']) {
    await inScene(id); await walkScene(id);
    await path(`back to the globe (${id})`, async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
  }
  await battle('borodino');
  await path('back to the globe (Borodino)', () => toGlobe());
  await path('the ground of Moscow: in', async () => {
    await page.evaluate(() => { location.hash = '#ground-moscow'; });
    await until(() => !!document.querySelector('.cg-g-ready') || !!document.querySelector('.eu-bar:not([hidden])')); await settle(4000);
  });
  await path('the ground of Moscow: walked', async () => {
    await page.mouse.move(mid[0], mid[1]);
    await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
    await drag(size[0] * 0.15, 0, 20, 1500); await settle(800);
  });
} else {
  /* set 2 (D-46): the places that came since — the revolution's 1:1 scenes, the fields of Austerlitz and Smolensk, the ground of
     Moscow and the Paris pilot, the weather (snow falling, rain), and one road through: globe → plan → ground → a 1:1 scene */
  await battle('austerlitz');
  await path('back to the globe', () => toGlobe());
  await battle('smolensk');
  await path('from the ground into a 1:1 scene (Fili)', async () => {
    await page.evaluate(() => { location.hash = '#ground-fili-1812'; });
    await until(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5); await settle(2000);
  });
  await path('back to the globe from the scene', async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
  await path('the ground of Moscow: in', async () => {
    await page.evaluate(() => { location.hash = '#ground-moscow'; });
    await until(() => !!document.querySelector('.cg-g-ready') || !!document.querySelector('.eu-bar:not([hidden])')); await settle(4000);
  });
  await path('the ground of Moscow: walked', async () => {
    await page.mouse.move(mid[0], mid[1]);
    await page.keyboard.down('KeyW'); await settle(2500); await page.keyboard.up('KeyW');
    await drag(size[0] * 0.15, 0, 20, 1500); await settle(800);
  });
  await path('back to the globe (Moscow)', () => toGlobe());
  await path('the Paris pilot (1789): in and looked round', async () => {
    await page.evaluate(() => { location.hash = '#ground-bastille-1789'; });
    await until(() => !!document.querySelector('.pg canvas')); await settle(4000);
    await drag(size[0] * 0.15, 0, 20, 1500); await settle(800);
  });
  await path('back to the globe (Paris)', async () => { await toGlobe(); await until(() => !document.querySelector('.pg')); });
  /* B-59: the Poklonnaya too, whose first view is the whole of Moscow on the skyline */
  for (const id of ['winter-palace-1917', 'petrograd-1917', 'finland-station-1917', 'petrovsky-1812', 'bloody-sunday-1905', 'poklonnaya-1812']) {
    await inScene(id); await walkScene(id);
    await path(`back to the globe (${id})`, async () => { await toGlobe(); await until(() => !document.querySelector('.rm-host')); });
  }
}
if (problems.length) console.log('page errors:\n  ' + problems.slice(0, 5).join('\n  '));
await browser.close(); server.close();

const { writeFileSync, readFileSync } = await import('node:fs');
if (set === 'showing') {
  /* D-63: green or red. The browser here draws without a graphics card, so the bars are for what our own code does in a frame:
     walking, a frame's code within a 60 Hz frame at the 95th percentile and no frame of it over 50 ms (a hitch one sees); a way in
     with no frame of our code over 1.5 s (the shaders and the scene's build; on a graphics card a fraction of it); the first load
     under 20 s; and no error on the page or in its console anywhere. */
  const BAR = { walkP95: 16.7, walkMax: 50, entryMax: 1500, load: 20 };
  const rows = [];
  const red = (why) => why.length ? 'КРАСНОЕ: ' + why.join('; ') : 'зелёное';
  {
    const why = [];
    if (loadedIn > BAR.load) why.push(`загрузка ${loadedIn.toFixed(1)} с > ${BAR.load}`);
    if (loadProblems.length) why.push(`ошибки: ${loadProblems.length}`);
    rows.push(['Первая загрузка (глобус)', `${loadedIn.toFixed(1)} с`, '—', '—', '—', String(loadProblems.length), red(why)]);
  }
  for (const { place, entry, walk } of showing) {
    const e = results[entry], w = walk ? results[walk] : null, why = [];
    if (!e) { rows.push([place, '—', '—', '—', '—', '—', 'КРАСНОЕ: не пройдено']); continue; }
    const errs = [...e.problems, ...(w?.problems ?? [])];
    if (e.error || w?.error) why.push('не дошли: ' + (e.error || w.error).slice(0, 60));
    if (e.code.max > BAR.entryMax) why.push(`вход: кадр ${e.code.max} мс > ${BAR.entryMax}`);
    if (w && w.code.p95 > BAR.walkP95) why.push(`ходьба p95 ${w.code.p95} мс > ${BAR.walkP95}`);
    if (w && w.code.max > BAR.walkMax) why.push(`ходьба: кадр ${w.code.max} мс > ${BAR.walkMax}`);
    if (errs.length) why.push(`ошибки: ${errs.length}`);
    const d = (w ?? e).drawn;
    why.push(...overBudget(d));
    rows.push([place, `${e.seconds} с`, `${e.code.max} мс`, w ? `${w.code.p95} / ${w.code.max} мс` : '—', d ? `${(d.triangles / 1e6).toFixed(2)} млн / ${d.calls} / ${d.programs}` : '—', String(errs.length), red(why)]);
  }
  const head = ['Место', 'Вход', 'Самый долгий кадр входа', 'Ходьба: p95 / худший', 'Кадр: треугольники / вызовы / программы', 'Ошибки', 'Итог'];
  const table = [head, head.map(() => '---'), ...rows].map((r) => '| ' + r.join(' | ') + ' |').join('\n');
  const reds = rows.filter((r) => r.at(-1) !== 'зелёное').length;
  const text = `Витрина 1812 перед показом, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, ${size.join('×')}, отрисовка без видеокарты\n\n${table}\n\n`
    + (reds ? `Красных мест: ${reds} из ${rows.length}.` : `Все ${rows.length} мест зелёные.`)
    + `\nПороги: ходьба — наш код за кадр p95 ≤ ${BAR.walkP95} мс и ни одного кадра > ${BAR.walkMax} мс; вход — ни одного кадра > ${BAR.entryMax} мс; первая загрузка ≤ ${BAR.load} с; ни одной ошибки; кадр не больше ${BUDGET.triangles / 1e6} млн треугольников, ${BUDGET.calls} вызовов отрисовки и ${BUDGET.programs} программ.\n`
    + 'Время кадра здесь включает и ожидание программной отрисовки: на поле, которое рисуется в несколько проходов, оно выше, чем было бы с видеокартой.\n'
    + (problems.length ? `\nОшибки:\n${[...new Set(problems)].slice(0, 12).map((x) => '- ' + x).join('\n')}\n` : '');
  console.log('\n' + text);
  const report = arg('--report', '');
  if (report) writeFileSync(report, text);
  if (reds) process.exitCode = 1;
}
if (out) writeFileSync(out, JSON.stringify({ size, phone, results }, null, 1));
if (against) {
  const was = JSON.parse(readFileSync(against, 'utf8')).results, worse = [];
  console.log('\nagainst ' + against + ' (code per frame, ms: p95 then the longest)');
  for (const [k, r] of Object.entries(results)) {
    const w = was[k]; if (!w) continue;
    const grew = (a, b) => b > a * 1.5 && b - a > 8;
    const up = (x) => `${x.gl?.upload?.ms ?? 0}/${x.gl?.upload?.max ?? 0}`, sh = (x) => `${x.gl?.shader?.ms ?? 0}/${x.gl?.shader?.max ?? 0}`;
    console.log(`${k.padEnd(34)} p95 ${w.code.p95} → ${r.code.p95}   longest ${w.code.max} → ${r.code.max}   upload ${up(w)} → ${up(r)}   shader ${sh(w)} → ${sh(r)}`);
    /* the frames only where both runs drew enough of them to have a p95 (fewer than 20 is noise in software); the GL waits always */
    const enough = w.frames >= 20 && r.frames >= 20, more = (a, b) => b > a * 1.5 && b - a > 50;
    const glWorse = ['upload', 'buffer', 'shader'].some((g) => more(w.gl?.[g]?.ms ?? 0, r.gl?.[g]?.ms ?? 0));
    if ((enough && (grew(w.code.p95, r.code.p95) || grew(w.code.max, r.code.max))) || glWorse) worse.push(k);
  }
  if (worse.length) { console.log('\nnew stutter on: ' + worse.join(', ')); process.exitCode = 1; }
}
