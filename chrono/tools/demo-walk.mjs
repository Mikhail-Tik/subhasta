/* tools/demo-walk.mjs — the investor's walk through 1812, done by a browser, before a show: every chapter, the film playing,
   «В это же время», the library, «Связи», a question, a scene after a painting, Borodino's plan and its ground at 1:1, the grounds
   of Petersburg, Smolensk, Paris and Austerlitz by their addresses, a 1:1
   scene of the time machine walked and flown, the Paris pilot, and back to the globe each time. It fails on any page error,
   console error, failed read (HTTP ≥ 400) or request outside the page, and on a step that does not arrive.

     npm run pack && node tools/demo-walk.mjs                 serves ../docs itself
     CHROME_PATH=/path/to/chrome node tools/demo-walk.mjs     a browser of your own (else Playwright's)
     node tools/demo-walk.mjs --size 2560x1440                another screen
     node tools/demo-walk.mjs --heap                          the walk, and at its end what fills the JS heap, by kind
                                                              (and always: the GPU memory the page hands over, by its own count)
     HEAP_FILE=x.heapsnapshot node tools/demo-walk.mjs --heap  …and the snapshot itself (DevTools › Memory opens it: who holds what)
     node tools/demo-walk.mjs --part 2/3                      a third of the walk (the globe's load and the last check always
                                                              run): the parts together check what the whole does

   Each line is printed as its step ends. Besides errors it holds four budgets, so a regression fails here and not at the show:
   the first screen weighs no more than FIRST_KB (as tools/measure.mjs weighs it: page, code, data and fonts before the first
   frame); the GPU's textures, framebuffers and canvases come back to what the globe alone had once a place is left; no task holds
   the page longer than LONG_MS while the film plays (where a GPU draws: in software every frame is one, and the longest is
   printed); and the JS heap after the walk is within HEAP_MB of the globe's own (after a collection).

   In a browser that draws in software a step takes seconds (the relief and the ground are baked on the CPU): the timeouts are
   generous. On a machine with a GPU the walk takes about a minute. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..', 'docs');
const part = (process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1] : '1/1').split('/').map(Number);
if (!(part[1] >= 1 && part[0] >= 1 && part[0] <= part[1])) throw new Error('--part wants i/n, 1 ≤ i ≤ n');
const LONG_MS = 400, HEAP_MB = 40, SPARE_TEX = 16, FIRST_KB = 1500;   // FIRST_KB: tools/measure.mjs BUDGET.firstKb
const size = (process.argv.includes('--size') ? process.argv[process.argv.indexOf('--size') + 1] : '1920x1080').split('x').map(Number);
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
const url = `${origin}/chrono/index.html?all`;

const { chromium } = createRequire(import.meta.url)('playwright');
const args = ['--enable-precise-memory-info', '--js-flags=--expose-gc', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'];
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args });
const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
page.setDefaultTimeout(240000);
/* what the GPU holds, counted at the source (every texture, framebuffer and renderbuffer made and not deleted), and the long tasks */
await page.addInitScript(() => {
  /* by drawing context: one the page has let go (`forceContextLoss`) holds nothing any more, the renderer's own three scratch framebuffers included */
  const contexts = [], of = (gl) => { let c = contexts.find((x) => x.gl.deref() === gl); if (!c) contexts.push(c = { gl: new WeakRef(gl), tex: 0, fb: 0, rb: 0 }); return c; };
  const sum = (key) => contexts.reduce((n, c) => { const gl = c.gl.deref(); return !gl || gl.isContextLost() ? n : n + c[key]; }, 0);
  const live = { get tex() { return sum('tex'); }, get fb() { return sum('fb'); }, get rb() { return sum('rb'); } }, longs = [];
  window.__walk = { live, longs };
  for (const P of [window.WebGL2RenderingContext?.prototype, window.WebGLRenderingContext?.prototype]) {
    if (!P) continue;
    for (const [make, drop, key] of [['createTexture', 'deleteTexture', 'tex'], ['createFramebuffer', 'deleteFramebuffer', 'fb'], ['createRenderbuffer', 'deleteRenderbuffer', 'rb']]) {
      const m = P[make], d = P[drop];
      P[make] = function () { const o = m.call(this); if (o) of(this)[key]++; return o; };
      P[drop] = function (o) { if (o) of(this)[key]--; return d.call(this, o); };
    }
  }
  /* …and its bytes: each texture's levels and each renderbuffer by their size and format as the page hands them over (a mipmap
     chain counts a third more), the canvas's own buffers by its size and attributes; the most at any moment is kept (`peak`) */
  const bytes = { now: 0, peak: 0, byKind: {} }, sizeOf = new WeakMap(), cur = { unit: 0, tex: {}, rb: null };
  window.__walk.bytes = bytes;
  const G = WebGL2RenderingContext, BPP = { [G.RGBA8]: 4, [G.SRGB8_ALPHA8]: 4, [G.RGB8]: 4, [G.RGBA]: 4, [G.RGB]: 4, [G.R8]: 1, [G.RG8]: 2, [G.LUMINANCE]: 1, [G.ALPHA]: 1,
    [G.LUMINANCE_ALPHA]: 2, [G.RED]: 1, [G.RG]: 2, [G.RGBA16F]: 8, [G.RGB16F]: 8, [G.R16F]: 2, [G.RG16F]: 4, [G.RGBA32F]: 16, [G.R32F]: 4, [G.RG32F]: 8,
    [G.R11F_G11F_B10F]: 4, [G.RGB10_A2]: 4, [G.DEPTH_COMPONENT16]: 2, [G.DEPTH_COMPONENT24]: 4, [G.DEPTH_COMPONENT32F]: 4, [G.DEPTH24_STENCIL8]: 4,
    [G.DEPTH_COMPONENT]: 4, [G.DEPTH_STENCIL]: 4, [G.STENCIL_INDEX8]: 1, [G.R8UI]: 1, [G.RGBA8UI]: 4, [G.R16UI]: 2, [G.R32UI]: 4 };
  const typeK = (fmt, type) => (fmt === G.RGBA || fmt === G.RGB) && (type === G.FLOAT) ? 4 : (fmt === G.RGBA || fmt === G.RGB) && (type === G.HALF_FLOAT || type === 0x8D61) ? 2 : 1;
  const set = (obj, key, n, kind) => {
    if (!obj) return;
    let m = sizeOf.get(obj); if (!m) { m = { parts: new Map(), kind }; sizeOf.set(obj, m); }
    const d = n - (m.parts.get(key) ?? 0); m.parts.set(key, n);
    bytes.now += d; bytes.byKind[m.kind] = (bytes.byKind[m.kind] ?? 0) + d;
    if (bytes.now > bytes.peak) bytes.peak = bytes.now;
  };
  const drop = (obj) => { const m = obj && sizeOf.get(obj); if (!m) return; for (const n of m.parts.values()) { bytes.now -= n; bytes.byKind[m.kind] -= n; } sizeOf.delete(obj); };
  const texOf = (target) => cur.tex[`${cur.unit}|${target === G.TEXTURE_2D || target === G.TEXTURE_2D_ARRAY || target === G.TEXTURE_3D ? target : G.TEXTURE_CUBE_MAP}`]?.deref();
  const dims = (src) => [src?.naturalWidth || src?.videoWidth || src?.displayWidth || src?.width || 0, src?.naturalHeight || src?.videoHeight || src?.displayHeight || src?.height || 0];
  for (const P of [window.WebGL2RenderingContext?.prototype, window.WebGLRenderingContext?.prototype]) {
    if (!P) continue;
    const wrap = (name, f) => { const o = P[name]; if (o) P[name] = function (...a) { const r = o.apply(this, a); try { f.call(this, a); } catch { /* never in the page's way */ } return r; }; };
    wrap('activeTexture', ([u]) => { cur.unit = u; });
    wrap('bindTexture', ([t, tex]) => { cur.tex[`${cur.unit}|${t}`] = tex ? new WeakRef(tex) : null; });   // weakly: the count must not keep a left canvas, and the scene behind it, alive
    wrap('bindRenderbuffer', ([, rb]) => { cur.rb = rb; });
    wrap('deleteTexture', ([tex]) => drop(tex));
    wrap('deleteRenderbuffer', ([rb]) => drop(rb));
    wrap('texImage2D', (a) => {
      const [target, level, ifmt] = a; let w, h, fmt, type;
      if (a.length >= 8) { [w, h] = [a[3], a[4]]; fmt = a[6]; type = a[7]; } else { [w, h] = dims(a[5]); fmt = a[3]; type = a[4]; }
      set(texOf(target), `${target}|${level}`, w * h * (BPP[ifmt] ?? 4) * typeK(ifmt, type), 'textures');
    });
    wrap('texStorage2D', ([target, levels, ifmt, w, h]) => { set(texOf(target), 'storage', Math.round(w * h * (BPP[ifmt] ?? 4) * (target === G.TEXTURE_CUBE_MAP ? 6 : 1) * (levels > 1 ? 4 / 3 : 1)), 'textures'); });
    wrap('texStorage3D', ([target, levels, ifmt, w, h, d]) => { set(texOf(target), 'storage', Math.round(w * h * d * (BPP[ifmt] ?? 4) * (levels > 1 ? 4 / 3 : 1)), 'textures'); });
    wrap('texImage3D', (a) => { const [target, level, ifmt, w, h, d] = a; set(texOf(target), `3d|${level}`, w * h * d * (BPP[ifmt] ?? 4), 'textures'); });
    wrap('compressedTexImage2D', (a) => { set(texOf(a[0]), `${a[0]}|${a[1]}`, a[6]?.byteLength ?? 0, 'textures'); });
    wrap('generateMipmap', ([target]) => { const t = texOf(target), m = t && sizeOf.get(t); if (!m) return; const base = [...m.parts].filter(([k]) => /\|0$/.test(k)).reduce((n, [, v]) => n + v, 0); set(t, 'mips', Math.round(base / 3), 'textures'); });
    wrap('renderbufferStorage', ([, ifmt, w, h]) => { set(cur.rb, 'store', w * h * (BPP[ifmt] ?? 4), 'renderbuffers'); });
    wrap('renderbufferStorageMultisample', ([, samples, ifmt, w, h]) => { set(cur.rb, 'store', Math.max(1, samples) * w * h * (BPP[ifmt] ?? 4), 'renderbuffers'); });
  }
  /* the canvases' own buffers: colour (twice: the one shown and the one drawn), depth, and the antialiasing samples */
  window.__walk.canvasBytes = () => [...document.querySelectorAll('canvas')].reduce((n, c) => {
    const gl = c.__walkGl; if (!gl || gl.isContextLost()) return n;
    const at = gl.getContextAttributes() ?? {}, px = gl.drawingBufferWidth * gl.drawingBufferHeight;
    return n + px * (8 + (at.depth ? 4 : 0)) + (at.antialias ? px * 4 * (4 + (at.depth ? 4 : 0)) : 0);
  }, 0);
  const getContext = HTMLCanvasElement.prototype.getContext;
  /* the whole, the canvases included, sampled four times a second: its most since the walk last asked (`top`) */
  bytes.top = 0;
  setInterval(() => { const t = bytes.now + window.__walk.canvasBytes(); if (t > bytes.top) bytes.top = t; }, 250);
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { const gl = getContext.call(this, kind, ...rest); if (gl && /webgl/.test(kind)) this.__walkGl = gl; return gl; };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) longs.push([performance.now(), e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { /* no long tasks here */ }
});
const problems = [];
page.on('pageerror', (e) => problems.push(`page error: ${String(e).slice(0, 300)}`));
page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 300)}`); });
page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(origin, '')}`); });
page.on('request', (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) problems.push(`outside: ${r.url()}`); });

const steps = [];
const say = ([name, state, ms, notes]) => {
  console.log(`${state !== 'ok' || notes.length ? 'FAIL' : 'ok  '}  ${name.padEnd(58)} ${String((ms / 1000).toFixed(1)).padStart(6)} s`);
  for (const n of notes) console.log(`        ${n}`);
};
const step = async (name, fn) => {
  const t0 = Date.now(), before = problems.length;
  try { await fn(); steps.push([name, 'ok', Date.now() - t0, problems.slice(before)]); }
  catch (e) { steps.push([name, 'FAIL', Date.now() - t0, [...problems.slice(before), String(e).split('\n')[0].slice(0, 200)]]); }
  say(steps.at(-1));
};
/* the walk's groups of steps; a part runs every n-th group (the globe's load before them and the last check after them run in every part) */
let group = -1;
const ours = () => group % part[1] === part[0] - 1;
const inGroup = async (fn) => { group++; if (ours()) await fn(); };
const gpu = () => page.evaluate(() => ({ ...window.__walk.live, canvases: document.querySelectorAll('canvas').length, hosts: document.querySelectorAll('.rm-host,.pg,.cg-in-field').length }));
/* one gc() leaves what the page's finishing tasks and Blink's wrappers still hold, so the reading depended on when it was taken
   (73 MB in one walk, 45 in the next, ≈ 25 in a snapshot): collect, let the page breathe, read again, until it stops falling.
   A real leak outlives any number of collections, so the budget below still catches it. */
const heap = () => page.evaluate(async () => {
  const read = () => { window.gc?.(); return performance.memory.usedJSHeapSize / 1048576; };
  let mb = read();
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const next = read();
    if (next > mb - 1) { mb = Math.min(mb, next); break; }
    mb = next;
  }
  return Math.round(mb);
});
let base = null, baseHeap = 0;
/* --heap: what fills the JS heap, by kind (a snapshot's objects summed by their constructor or kind, the 25 largest) */
const heapByKind = async () => {
  const cdp = await page.context().newCDPSession(page);
  let text = '';
  cdp.on('HeapProfiler.addHeapSnapshotChunk', (e) => { text += e.chunk; });
  await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
  if (process.env.HEAP_FILE) (await import('node:fs')).writeFileSync(process.env.HEAP_FILE, text);
  const snap = JSON.parse(text), f = snap.snapshot.meta.node_fields, types = snap.snapshot.meta.node_types[0];
  const T = f.indexOf('type'), N = f.indexOf('name'), S = f.indexOf('self_size'), w = f.length, by = new Map();
  for (let i = 0; i < snap.nodes.length; i += w) {
    const type = types[snap.nodes[i + T]], name = type === 'object' || type === 'native' ? snap.strings[snap.nodes[i + N]] : `(${type})`;
    const k = by.get(name) ?? [0, 0]; k[0] += snap.nodes[i + S]; k[1]++; by.set(name, k);
  }
  return [...by].sort((a, b) => b[1][0] - a[1][0]).slice(0, 25).map(([n, [b, c]]) => `${(b / 1048576).toFixed(1).padStart(6)} MB ${String(c).padStart(8)}  ${n.slice(0, 80)}`);
};
/* once a place is left, the GPU holds what the globe alone held (a little spare for the globe's own close relief, which comes and goes) */
/* the GPU's memory as counted above (MB): the most while in the place just left, then what stays */
const MB = (n) => (n / 1048576).toFixed(0);
const gpuBytes = async (place) => {
  const b = await page.evaluate(() => { const w = window.__walk, top = w.bytes.top; w.bytes.top = 0; return { top, now: w.bytes.now + w.canvasBytes(), kinds: { ...w.bytes.byKind } }; });
  console.log(`        GPU memory ${place ? `in ${place}: at most ${MB(b.top)} MB, ` : ''}now ${MB(b.now)} MB (textures ${MB(b.kinds.textures ?? 0)}, renderbuffers ${MB(b.kinds.renderbuffers ?? 0)}, the rest the canvases' own)`);
};
const leftClean = async (place) => {
  await gpuBytes(place);
  await settle(1500);
  const now = await gpu();
  if (!base) return;
  const over = [];
  if (now.tex > base.tex + SPARE_TEX) over.push(`${now.tex - base.tex} textures`);
  if (now.fb > base.fb + 4) over.push(`${now.fb - base.fb} framebuffers`);
  if (now.rb > base.rb + 4) over.push(`${now.rb - base.rb} renderbuffers`);
  if (now.canvases > base.canvases) over.push(`${now.canvases - base.canvases} canvases`);
  if (now.hosts) over.push(`${now.hosts} place views still in the page`);
  if (over.length) throw new Error(`after ${place} the page still holds ${over.join(', ')} more than the globe alone`);
};
const until = (fn, arg) => page.waitForFunction(fn, arg ?? null);   // a JS value, never an element handle (a handle keeps a view alive)
const settle = (ms = 1500) => page.waitForTimeout(ms);
const toGlobe = async () => { await page.evaluate(() => { const c = window.__chrono; if (c.ground()) c.leaveField(); location.hash = '#' + c.ix.chapters[0].id; }); await settle(2500); };

/* what the page reads (its start, as the page's Date.now(), and its body), for the first screen's weight */
const reads = [];
page.on('requestfinished', async (q) => { try { const s = await q.sizes(); reads.push({ url: q.url(), at: q.timing().startTime, kb: s.responseBodySize / 1024 }); } catch { /* gone */ } });
await step('the globe from the page’s address', async () => {
  await page.goto(url, { waitUntil: 'load' });
  await until(() => !!document.querySelector('.cg-ready') && !!window.__chrono?.firstFrame);
  /* the first screen's weight, as tools/measure.mjs weighs it (CLAUDE.md §10): the page, code, data and fonts asked for before the
     first frame, pictures aside — held here too, so every lane's walk sees it grow */
  await settle(1000);
  const first = await page.evaluate(() => window.__chrono.firstFrame);
  const before = reads.filter((g) => g.at <= first && !/\.(jpe?g|webp)(\?|$)/.test(g.url));
  const kb = before.reduce((n, g) => n + g.kb, 0);
  console.log(`        first screen: ${kb.toFixed(0)} KB in ${before.length} files (budget ${FIRST_KB} KB)`);
  if (kb > FIRST_KB) throw new Error(`the first screen weighs ${kb.toFixed(0)} KB, over its ${FIRST_KB} KB: ${before.sort((a, b) => b.kb - a.kb).slice(0, 4).map((g) => `${g.url.split('/').pop()} ${g.kb.toFixed(0)}`).join(', ')}`);
});
await settle(3000);
base = await gpu(); baseHeap = await heap();
await gpuBytes('');
console.log(`        the globe alone: ${base.tex} textures, ${base.fb} framebuffers, ${base.canvases} canvases, ${baseHeap} MB of JS heap`);

await inGroup(async () => {
  await step('every chapter by its start', async () => {
    const n = await page.evaluate(() => window.__chrono.ix.chapters.length);
    for (let k = 0; k < n; k++) {
      await page.evaluate((k) => window.__chrono.seek(window.__chrono.ix.chapters[k].timelineStart), k);
      await settle(250);
      const shown = await page.evaluate(() => window.__chrono.clock.frame.chapterIndex);
      if (shown !== k) throw new Error(`chapter ${k} shows ${shown}`);
    }
  });
  await step('the film plays (space) for five seconds', async () => {
    await page.evaluate(() => window.__chrono.seek(0.2));
    await page.mouse.move(size[0] / 2, size[1] / 2);
    const t0 = await page.evaluate(() => window.__chrono.clock.t);
    const from = await page.evaluate(() => performance.now());
    await page.keyboard.press('Space'); await settle(5000); await page.keyboard.press('Space');
    const longest = await page.evaluate((from) => Math.max(0, ...window.__walk.longs.filter(([at]) => at > from).map(([, d]) => d)), from);
    /* in a browser that draws in software every frame is a long task of its own (the drawing blocks the page): the budget holds only
       where a GPU draws, and here the longest is printed for the record */
    const soft = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl'), x = gl?.getExtension('WEBGL_debug_renderer_info');
      return /swiftshader|llvmpipe|software/i.test(x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '');
    });
    if (soft) console.log(`        longest task while the film played: ${Math.round(longest)} ms (software drawing: not held to ${LONG_MS} ms)`);
    else if (longest > LONG_MS) throw new Error(`a task held the page ${Math.round(longest)} ms while the film played (budget ${LONG_MS} ms)`);
    const t1 = await page.evaluate(() => window.__chrono.clock.t);
    if (!(t1 > t0)) throw new Error('the clock did not move');
  });
});
await inGroup(async () => {
  await step('«В это же время» (S) opens and closes', async () => {
    await page.evaluate(() => window.__chrono.seek(0.2));   // inside the film, as the walk is after the chapters (a question needs a moment of it)
    await page.mouse.move(size[0] / 2, size[1] / 2);
    await page.keyboard.press('s');
    await until(() => window.__chrono.dock.current === 'sync');
    await settle(); await page.keyboard.press('Escape'); await settle(800);
  });
  await step('the library opens on the textbook', async () => {
    await page.evaluate(() => window.__chrono.dock.open('library'));
    await until(() => !!window.__chrono.room?.open);
    await settle(); await page.evaluate(() => window.__chrono.dock.close()); await settle(800);
  });
  await step('«Связи» of Kutuzov', async () => {
    await page.evaluate(() => window.__chrono.readyLinks().then((l) => l.show({ kind: 'person', id: 'kutuzov' })));
    await settle(2000);
    await page.evaluate(() => window.__chrono.links?.toggle?.(false));
  });
  await step('a question between the scenes', async () => {
    await page.evaluate(() => window.__chrono.ask());
    await until(() => !!window.__chrono.pauses?.open);
    await page.keyboard.press('Escape'); await settle(800);
  });
});
await inGroup(async () => {
  await step('a scene after a painting', async () => {
    const id = await page.evaluate(async () => {
      const r = await fetch((window.__CHRONO_TEX ?? 'tex/') + 'field/scenes-' + window.__chrono.ix.pkg.eraId + '.json');
      return r.ok ? ((await r.json()).scenes?.[0]?.id ?? null) : null;
    });
    if (!id) return;   // the cartridge has none
    await page.evaluate((id) => window.__chrono.openScene(id), id);
    await until(() => !!window.__chrono.scene);
    await settle(3000);
    await toGlobe();
    await leftClean('the scene after a painting');
  });
});
await inGroup(async () => {
  await step('Borodino’s plan by the hour', async () => {
    await page.evaluate(() => window.__chrono.field('borodino'));
    await until(() => !!document.querySelector('.cg-in-field'));
    await settle(2000);
  });
  await step('Borodino’s ground at 1:1, and its film', async () => {
    await page.evaluate(() => window.__chrono.openGround(true));
    await until(() => !!document.querySelector('.cg-g-ready'));
    await settle(8000);
    await toGlobe();
    await leftClean('Borodino’s ground');
  });
});
/* D-66: the grounds of the other places of 1812, each opened by its own address. For a day (24 Dec, 7df88e22) the ground of
   Petersburg drew white emptiness with «THREE.WebGLProgram: Shader Error» in the console, and the walk was green: it went nowhere
   near it. Each is waited for until it is ready and has drawn a frame; a shader that does not compile is a console error, and fails. */
for (const [id, name] of [['petersburg', 'Petersburg'], ['smolensk', 'Smolensk'], ['paris', 'Paris'], ['austerlitz', 'Austerlitz']]) {
  await inGroup(async () => {
    await step(`the ground of ${name}, by its address`, async () => {
      const known = await page.evaluate((id) => !!window.__chrono.ix.fields.has(id), id);
      if (!known) throw new Error(`no ground «${id}» in this build`);
      await page.evaluate((id) => { location.hash = '#ground-' + id; }, id);
      await until((id) => document.querySelector('.cg-switch')?.dataset.ready === id && !!document.querySelector('.cg-g-ready'), id);
      /* and a frame drawn on it: the ground says so itself, or three frames of the page pass */
      await until(() => { const g = window.__chrono.ground(); return !!g && (g.drawn === true || g.drawn === undefined); });
      await page.evaluate(() => new Promise((done) => { let n = 0; const f = () => (++n >= 3 ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
      await settle(3000);
      await toGlobe();
      await leftClean(`the ground of ${name}`);
    });
  });
}
await inGroup(async () => {
  await step('a 1:1 scene: Lomonosov’s laboratory, walked and flown', async () => {
    await page.evaluate(() => { location.hash = '#ground-lomonosov-lab-1752'; });
    await until(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5);
    await page.mouse.move(size[0] / 2, size[1] / 2);
    await page.keyboard.down('KeyW'); await settle(1200); await page.keyboard.up('KeyW');
    await page.keyboard.press('KeyF'); await settle(2500); await page.keyboard.press('KeyF');
    const sync = await page.evaluate(() => window.__chrono.dock.current);
    if (sync === 'sync') throw new Error('a walking key opened «В это же время» under the scene');
    /* LAB-6: down to the table of the experiment and up again; what it took is given back with the hall */
    await until(() => document.querySelector('.rm-seat')?.style.opacity === '1');
    await page.evaluate(() => document.querySelector('.rm-seat').click());
    await until(() => !!window.__lab && getComputedStyle(document.querySelector('.rm-seated')).visibility === 'visible');
    await page.evaluate(() => document.querySelector('.lm-out').click());
    await until(() => document.querySelector('.rm-seated').hidden);
    /* LAB-9: and to the hearth, the room's other work, which stands by with the first one's state kept */
    await page.evaluate(() => document.querySelectorAll('.rm-seat')[1].click());
    await until(() => { const d = document.querySelectorAll('.rm-seated')[1]; return !d.hidden && !!d.querySelector('.lm-out') && getComputedStyle(d).visibility === 'visible'; });
    await page.evaluate(() => document.querySelectorAll('.rm-seated')[1].querySelector('.lm-out').click());
    await until(() => document.querySelectorAll('.rm-seated')[1].hidden);
    await toGlobe();
    await until(() => !document.querySelector('.rm-host'));
    await leftClean('the 1:1 scene');
  });
});
await inGroup(async () => {
  await step('the Paris pilot (Bastille, 1789)', async () => {
    await page.evaluate(() => { location.hash = '#ground-bastille-1789'; });
    await until(() => !!document.querySelector('.pg canvas'));
    await settle(6000);
    await toGlobe();
    await until(() => !document.querySelector('.pg'));
    await leftClean('the Paris pilot');
  });
});
await inGroup(async () => {
  /* U-12: the lesson mode — a ready route by its link, the world held on arrival, the clicker's key, the teacher's window, × */
  await step('a lesson: a ready route, the clicker, the teacher\u2019s window', async () => {
    await page.evaluate(() => { location.hash = '#lesson-borodino-day'; });
    await until(() => !!document.querySelector('.cg-ls .cg-ls-title')?.textContent);
    const first = await page.evaluate(() => document.querySelector('.cg-ls-kick')?.textContent ?? '');
    if (!/^Остановка 1 из \d+/.test(first)) throw new Error(`the lesson's card reads «${first}»`);
    await until(() => !window.__chrono.clock.playing && !window.__chrono.clock.busy);
    const lift = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ls-h').trim());
    if (!lift || lift === '0px') throw new Error('the band did not measure itself: the page\u2019s strips would lie under it');
    /* the teacher's window: its PageDown leads the class's window to the next stop */
    const [teacher] = await Promise.all([page.context().waitForEvent('page'), page.evaluate(() => [...document.querySelectorAll('.cg-ls button')].find((b) => b.textContent?.startsWith('Окно учителя'))?.click())]);
    await teacher.waitForSelector('.pr-title');
    if (!(await page.evaluate(() => document.body.classList.contains('cg-ls-presenting')))) throw new Error('the class\u2019s window kept its band beside the teacher\u2019s window');
    await teacher.keyboard.press('PageDown');
    await until(() => /^Остановка 2 /.test(document.querySelector('.cg-ls-kick')?.textContent ?? ''));
    await teacher.close();
    await until(() => !document.body.classList.contains('cg-ls-presenting'));
    /* the class's own clicker on the next stop, then × */
    await page.keyboard.press('PageUp');
    await until(() => /^Остановка 1 /.test(document.querySelector('.cg-ls-kick')?.textContent ?? ''));
    await page.evaluate(() => [...document.querySelectorAll('.cg-ls button')].find((b) => b.textContent === '×')?.click());
    await until(() => !document.querySelector('.cg-ls') && !document.body.classList.contains('cg-ls-on'));
    await toGlobe();
    await leftClean('the lesson');
  });
});
await inGroup(async () => {
  for (const plan of [false, true]) await step('courier from Borodino’s ' + (plan ? 'plan' : 'chapter') + ' and back', async () => {
    // If the previous step failed inside the teacher's window, leave that
    // route through its own close button before testing the chapter door.
    // Its failure and all the page's errors remain in the report.
    if (!plan && await page.evaluate(() => !!document.querySelector('.cg-ls'))) {
      await page.evaluate(() => [...document.querySelectorAll('.cg-ls button')].find(b => b.textContent === '×')?.click());
      await until(() => !document.querySelector('.cg-ls') && !document.body.classList.contains('cg-ls-on'));
      await toGlobe();
    }
    await page.evaluate(plan => {
      const c = window.__chrono;
      if (plan) c.field('borodino', '11:30');
      else c.seek(c.ix.chapters.find(b => b.id === 'borodino').timelineStart);
    }, plan);
    const door = page.locator(plan ? '.cg-in-field > [data-courier]' : '.cg-entry [data-courier]');
    await door.waitFor();
    // field() starts easing the film clock to the requested hour. Take
    // the reference at 11:30, not partway through that motion.
    await until(plan => !window.__chrono.clock.busy
      && (!plan || document.querySelector('.cg-fb-range')?.value === '690'), plan);
    if (!plan && reads.some(r => /\/(courier-[^/]+[.]js|[^/]+[.]glb)$/.test(r.url)))
      throw new Error('courier code or models loaded before opening the door');
    const place = () => page.evaluate(() => [location.hash, window.__chrono.clock.t, document.querySelector('.cg-fb-range')?.value]);
    const before = await place();
    await door.click();
    await until(() => !!document.querySelector('dialog iframe')?.contentWindow?.__chrono?.firstFrame);
    await until(() => document.activeElement?.tagName === 'IFRAME');
    await page.keyboard.press('KeyE');
    await until(() => document.querySelector('dialog iframe')?.contentDocument?.querySelector('button')?.textContent.includes('27 августа'));
    if (plan) {
      // The exit is always on-screen. Check a real pointer hit in both
      // documents and click it without scrolling a nested WebGL surface.
      const exit = page.frameLocator('dialog iframe').getByRole('button', { name: /к плану/ });
      await exit.waitFor();
      const point = await exit.evaluate(async button => {
        const doc = button.ownerDocument, frame = doc.defaultView.frameElement;
        const a = button.getBoundingClientRect();
        await new Promise(resolve => doc.defaultView.requestAnimationFrame(resolve));
        const b = button.getBoundingClientRect(), box = frame.getBoundingClientRect();
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        if (button.disabled || a.x !== b.x || a.y !== b.y || a.width !== b.width || a.height !== b.height
          || doc.elementFromPoint(x, y) !== button || frame.ownerDocument.elementFromPoint(box.x + x, box.y + y) !== frame)
          throw new Error('the return button is moving or covered');
        return [box.x + x, box.y + y];
      });
      await page.mouse.click(...point);
    } else await page.keyboard.press('Escape');
    await until(() => !document.querySelector('dialog iframe'));
    await door.waitFor();
    const after = await place();
    if (JSON.stringify(before) !== JSON.stringify(after))
      throw new Error(`the location or hour changed from ${JSON.stringify(before)} to ${JSON.stringify(after)}`);
    if (page.frames().some(f => f.url().endsWith('#courier'))) throw new Error('the riding frame was retained');
    if (plan) {
      // The user is back on the plan. toGlobe leaves 1:1 ground, but a
      // plan has no ground instance. Close it before counting globe hosts.
      await page.evaluate(() => window.__chrono.leaveField());
      await toGlobe();
    }
    await leftClean('the courier');
  });
});
await step('back on the globe, still drawing', async () => {
  const f0 = await page.evaluate(() => window.__chrono.clock.t);
  await page.evaluate(() => window.__chrono.seek(0.5)); await settle(1000);
  const f1 = await page.evaluate(() => window.__chrono.clock.t);
  if (Math.abs(f1 - 0.5) > 1e-3 || f0 === f1) throw new Error(`the clock stands at ${f1}`);
});
await step('the JS heap is back near the globe’s own', async () => {
  const mb = await heap();
  console.log(`        ${mb} MB now, ${baseHeap} MB with the globe alone`);
  if (process.argv.includes('--heap')) for (const l of await heapByKind()) console.log(`        ${l}`);
  if (mb > baseHeap + HEAP_MB) throw new Error(`the JS heap grew ${mb - baseHeap} MB over the walk (budget ${HEAP_MB} MB)`);
});

await browser.close();
server.close();
const failed = steps.filter(([, state, , notes]) => state !== 'ok' || notes.length).length;
console.log(failed ? `\n${failed} step(s) failed${part[1] > 1 ? ` in part ${part.join('/')}` : ''}` : `\nthe walk is clean${part[1] > 1 ? ` (part ${part.join('/')})` : ''}`);
process.exit(failed ? 1 : 0);
