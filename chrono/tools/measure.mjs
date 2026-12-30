/* tools/measure.mjs — what the page weighs and what a frame costs.

     node tools/measure.mjs            serves ../docs itself and opens chrono/index.html there (run `npm run pack` first)
     node tools/measure.mjs <url>      measures a page that is already being served
     node tools/measure.mjs --part 2/4 a quarter of it: the weight and the first screen run in every part; the film on the globe,
                                       the ground at 1:1, the ground of Moscow and each 1:1 scene are shared out among the parts
                                       (the parts together measure what the whole does, against the same budgets)
   Each row is printed as soon as it is measured, so a run that is stopped keeps what it found.

   The weight by parts (the page is a first screen and parts read when they are needed, chrono/WORLD_STREAMING.md): the first
   screen — the page and everything asked for before its first frame is drawn (the script, the styles, the fonts, the cartridge's
   core, the world's rivers) — and the same with the globe's relief pictures read before that frame (level 0 of their pyramid,
   globe/earth.ts); the heaviest single part (a script part,
   a shelf of a cartridge, a grid of a ground); what opening the ground of Moscow reads, for the record; and the number of files
   the preview artifact is published with. Then it walks the film in 40 steps and reports the heaviest frame by draw calls and
   triangles, the room the titles take on the screen at their largest, and whether five moments of the film draw the same globe
   when the clock jumps to them as when it plays up to them, once the relief's tiles they want are in (the picture alone, at a
   held resolution, hashes of the pixels); on the ground at 1:1, its draw calls from every view and whether a second of the
   battle draws the same frame when the clock jumps to it as when it plays up to it (five seconds, hashes of the pixels). The
   titles are measured twice: by what covers the globe (every visible line of text, the doors into the film and the ribbon «В это
   же время» among them, and the whole strip of the timeline) — that figure has the budget — and by the boxes of their blocks, for the record. The budgets are
   the constitution's (CLAUDE.md, sections 3 and 10): a failing budget
   exits with 1. The frame time is printed too, but it is only true on real hardware: here the browser draws in software.
   Without a browser the weight is still checked and the other rows say that they were not measured. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..', 'docs');
const pageFile = join(docs, 'chrono', 'index.html');
/* the first screen ≤ 1500 KB replaces the one page ≤ 2500 KB of before (CLAUDE.md, section 10: budgets only tighten) */
/* the preview holds at most 200 files; 185 keeps fifteen in hand for new grounds (the scenes of the time machine add bytes, not files) */
const BUDGET = { calls: 115, firstKb: 1500, firstWithReliefKb: 1800, partKb: 1000, previewFiles: 185, titlesShare: 0.15 };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'audio/mp4', '.txt': 'text/plain; charset=utf-8' };

function serve(root) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const rel = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^[/\\]+/, '');
      let file = join(root, rel);
      if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!existsSync(file)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size });
      createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

/* the browser that is at hand: Playwright's own, or a Chrome on the machine (CHROME_PATH names one) */
async function launch() {
  let chromium;
  try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { return null; }
  const args = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'];
  const paths = [process.env.CHROME_PATH, '/opt/google/chrome/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter((p) => p && existsSync(p));
  for (const options of [{}, ...paths.map((executablePath) => ({ executablePath }))]) {
    try { return await chromium.launch({ ...options, args }); } catch { /* the next one */ }
  }
  return null;
}

const argv = process.argv.slice(2);
const part = (argv.includes('--part') ? argv[argv.indexOf('--part') + 1] : '1/1').split('/').map(Number);
if (!(part[1] >= 1 && part[0] >= 1 && part[0] <= part[1])) throw new Error('--part wants i/n, 1 ≤ i ≤ n');
const given = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--part');
/* the sections a part measures: 0 the film on the globe, 1 the ground at 1:1, 2 the ground of Moscow, 3… the 1:1 scenes */
const mine = (k) => k % part[1] === part[0] - 1;
if (!existsSync(pageFile)) { console.error('no docs/chrono/index.html: run `npm run pack` first'); process.exit(1); }
const rows = [];
const add = (...rs) => { for (const [name, value, budget, ok] of rs) { rows.push([name, value, budget, ok]); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${String(name).padEnd(42)} ${String(value).padEnd(22)} ${budget}`); } };
const files = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath ?? d.path, d.name)) : []);
/* every part read beside the page — a script part, a stylesheet, a shelf, the world's rivers, a ground's grid or lines — must stay
   a file a slow link brings in a breath; pictures (the relief, the archive) and the voice are pictures and sound, not parts */
const fieldDir = join(docs, 'img', 'relief', 'field');
const keptBook = join(docs, 'chrono', 'kept.json');
const kept = new Set(existsSync(keptBook) ? Object.keys(JSON.parse(readFileSync(keptBook, 'utf8'))).map((f) => join(docs, 'chrono', f)) : []);   // earlier builds', kept for open tabs (tools/pack.mjs)
const parts = [...['assets', 'era', 'world'].flatMap((d) => files(join(docs, 'chrono', d))).filter((f) => !kept.has(f)), ...files(fieldDir)].filter((f) => /\.(js|css|json|png)$/.test(f) && !/-city\d+\.png$/.test(f))
  .map((f) => ({ f: f.slice(docs.length + 1), kb: statSync(f).size / 1024 })).sort((a, b) => b.kb - a.kb);
if (parts.length) add(['each part beside the page, heaviest', `${parts[0].kb.toFixed(0)} KB (${parts[0].f.split('/').pop()})`, `≤ ${BUDGET.partKb} KB`, parts[0].kb <= BUDGET.partKb]);
/* the measured battlefields are read only when one is opened: their weight is for the record */
if (existsSync(fieldDir)) {
  const kb = readdirSync(fieldDir).reduce((n, f) => n + statSync(join(fieldDir, f)).size, 0) / 1024;
  add(['battlefield files, read on opening', `${kb.toFixed(0)} KB`, 'for the record', true]);
}
/* the preview artifact is published in one go: at most 255 files a publish, kept well under */
const preview = join(here, '..', 'dist-artifact');
if (existsSync(preview)) {
  const n = files(preview).length;
  add(['files of the preview artifact', n, `≤ ${BUDGET.previewFiles}`, n <= BUDGET.previewFiles]);
}

const browser = await launch();
if (!browser) {
  add(['draw calls, titles, requests, errors', 'not measured', 'no browser here', true]);
} else {
  const server = given ? null : await serve(docs);
  const url = given ?? `http://127.0.0.1:${server.address().port}/chrono/index.html?all`;
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.setDefaultTimeout(240000);
  const errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('request', (r) => { if (!r.url().startsWith(new URL(url).origin) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  /* what a page reads: each request's start (ms since 1970, as the page's Date.now()) and its body */
  const reads = (p) => {
    const got = [];
    p.on('requestfinished', async (q) => { try { const s = await q.sizes(); got.push({ url: q.url(), at: q.timing().startTime, kb: s.responseBodySize / 1024 }); } catch { /* gone with its page */ } });
    return got;
  };
  const got = reads(page);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.cg-ready') && window.__chrono?.firstFrame);
  await page.waitForTimeout(1500);
  /* the first screen: the page and what was asked for before its first frame */
  const first = await page.evaluate(() => window.__chrono.firstFrame);
  const before = got.filter((g) => g.at <= first), picture = (g) => /\.(jpe?g|webp)(\?|$)/.test(g.url);
  const firstKb = before.filter((g) => !picture(g)).reduce((n, g) => n + g.kb, 0), reliefKb = before.filter(picture).reduce((n, g) => n + g.kb, 0);
  add(
    ['first screen: page, code, data, fonts', `${firstKb.toFixed(0)} KB (${before.filter((g) => !picture(g)).length} files)`, `≤ ${BUDGET.firstKb} KB`, firstKb <= BUDGET.firstKb],
    ['first screen with the relief pictures', `${(firstKb + reliefKb).toFixed(0)} KB (relief ${reliefKb.toFixed(0)})`, `≤ ${BUDGET.firstWithReliefKb} KB`, firstKb + reliefKb <= BUDGET.firstWithReliefKb],
  );
  console.log(`first screen: ${before.filter((g) => !picture(g)).map((g) => `${g.url.split('/').pop().replace(/[-.][\w-]{8,10}\.(js|css|json|woff2)$/, '.$1')} ${g.kb.toFixed(0)}`).join(', ')}`);
  const result = !mine(0) ? null : await page.evaluate(async () => {
    const c = window.__chrono;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    let calls = 0, triangles = 0, heaviest = 0, titles = 0, widest = 0, blocks = 0;
    const screen = innerWidth * innerHeight;
    const shown = (node) => { let o = 1; for (let el = node; el && el !== document.body; el = el.parentElement) { if (el.hidden) return false; o *= Number(getComputedStyle(el).opacity); } return o > 0.05; };
    const range = document.createRange();
    /* every visible line of text under a block, each counted once */
    const ink = (root) => {
      let area = 0;
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim() || !shown(n.parentElement)) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) area += r.width * r.height;
      }
      return area;
    };
    const box = (el) => { if (!el || !shown(el)) return 0; const r = el.getBoundingClientRect(); return r.width * r.height; };
    const times = [];
    for (let i = 0; i <= 40; i++) {
      c.seek(i / 40);
      const t0 = performance.now();
      await frame();
      times.push((performance.now() - t0) / 2);
      const s = c.stage.stats;
      if (s.calls > calls) { calls = s.calls; heaviest = i / 40; }
      triangles = Math.max(triangles, s.triangles);
      /* the titles are measured once their fades have settled: a block on its way out is not counted as standing there */
      await new Promise((r) => setTimeout(r, 700));
      let area = box(document.querySelector('.cg-tl'));
      for (const el of document.querySelectorAll('.cg-title, .cg-top, .cg-film, .cg-hint, .cg-quote, .cg-entry, .cg-st-globe')) area += ink(el);
      if (area / screen > titles) { titles = area / screen; widest = i / 40; }
      let sum = 0;
      for (const el of document.querySelectorAll('.cg-title .cg-kick, .cg-h1, .cg-sub, .cg-cap, .cg-air, .cg-triad, .cg-tl, .cg-top, .cg-hint, .cg-quote, .cg-entry, .cg-st-globe')) sum += box(el);
      blocks = Math.max(blocks, sum / screen);
    }
    times.sort((a, b) => a - b);
    return { calls, triangles, heaviest, titles, widest, blocks, medianMs: times[times.length >> 1], scale: c.stage.stats.scale };
  });
  /* determinism on the globe (CLAUDE.md, section 10): a moment of the film, its relief's tiles in, is the same picture whether the
     clock jumped to it or played up to it through the moments before (other tiles read, faded and put away on the way). The
     picture alone (the canvas; the labels are the page's), at a held resolution — the device's pace moves it otherwise */
  let globeSame = null;
  if (mine(0)) {
    await page.setViewportSize({ width: 960, height: 540 });
    await page.evaluate(() => window.__chrono.stage.holdScale(1));
    const { createHash } = await import('node:crypto');
    const settle = () => page.evaluate(async () => {
      const c = window.__chrono, frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      const t0 = performance.now();
      for (;;) {
        await frame();
        if (!c.stage.tilesPending && !c.stage.refining && !c.clock.busy && !c.stage.steering && performance.now() - t0 > 300) return true;
        if (performance.now() - t0 > 90000) return false;
      }
    });
    const shot = async () => {
      const style = await page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' });
      const png = await page.screenshot();
      await style.evaluate((n) => n.remove());
      return createHash('sha1').update(png).digest('hex');
    };
    globeSame = [];
    for (const t of [0.12, 0.33, 0.47, 0.62, 0.86]) {
      await page.evaluate((t) => window.__chrono.seek(t), t);
      const okA = await settle(); const a = await shot();
      await page.evaluate((t) => window.__chrono.seek(t - 0.04), t);
      await settle();
      await page.evaluate(async (t) => {
        const c = window.__chrono, frame = () => new Promise((r) => requestAnimationFrame(() => r()));
        for (let k = 1; k <= 16; k++) { c.clock.scrubTo(t - 0.04 + 0.04 * k / 16); await frame(); await frame(); }
      }, t);
      const okB = await settle(); const b = await shot();
      globeSame.push(okA && okB && a === b);
    }
    await page.evaluate(() => window.__chrono.stage.holdScale(null));
    await page.setViewportSize({ width: 1920, height: 1080 });
  }
  if (result) add(
    ['draw calls, heaviest frame', `${result.calls} (t = ${result.heaviest})`, `≤ ${BUDGET.calls}`, result.calls <= BUDGET.calls],
    ['triangles, heaviest frame', result.triangles, '—', true],
    ['titles over the globe, at most', `${(result.titles * 100).toFixed(1)} % (t = ${result.widest})`, `≤ ${BUDGET.titlesShare * 100} %`, result.titles <= BUDGET.titlesShare],
    ['the same by the boxes of the blocks', `${(result.blocks * 100).toFixed(1)} %`, 'for the record', true],
    ['frame, median (software rendering here)', `${result.medianMs.toFixed(1)} ms`, 'measure on the device', true],
  );
  if (globeSame) add(['the globe, its tiles in: jumped to = played to', `${globeSame.filter(Boolean).length} of ${globeSame.length} frames alike`, 'all', globeSame.every(Boolean)]);
  /* the measured battlefield at 1:1, where the cartridge has one: its frames from every view it offers */
  const ground = !mine(1) ? null : await page.evaluate(async () => {
    const link = document.querySelector('.cg-alt a[href="#ground"]');
    if (!link || link.hidden) return null;
    link.click();
    const t0 = performance.now();
    while (!document.querySelector('.cg-g-ready')) { if (performance.now() - t0 > 180000) return { failed: true }; await new Promise((r) => setTimeout(r, 250)); }
    const c = window.__chrono, g = c.ground(), info = c.stage.renderer.info.render;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    let calls = 0, triangles = 0;
    const views = g.presets().length;
    for (let i = 0; i < views; i++) {
      g.preset(i, true);
      await frame(); await frame();
      /* the frame's own draw calls, and one more for the pass that bakes the land's shadows */
      calls = Math.max(calls, info.calls + 1); triangles = Math.max(triangles, info.triangles);
    }
    return { calls, triangles, views };
  });
  /* determinism on the ground (CLAUDE.md, section 10): the frame at a second is the same whether the clock jumped to it or played
     up to it — five seconds of the battle, each drawn twice from the same eye: once straight after a jump, once after the clock has
     stepped through the two and a half minutes before it frame by frame (the minutes told to the view as the page's clock tells
     them); the two frames are compared by a hash of their pixels */
  let same = null;
  if (ground && !ground.failed) {
    const { createHash } = await import('node:crypto');
    await page.setViewportSize({ width: 960, height: 540 });
    const moments = [
      { t: 7 * 3600 + 31 * 60 + 10, rig: { mode: 'orbit', tx: 1250, tz: 60, dist: 140, pitch: 9, bearing: 255 } },
      { t: 9 * 3600 + 47 * 60 + 20, rig: { mode: 'orbit', tx: 760, tz: -1880, dist: 220, pitch: 10, bearing: 200 } },
      { t: 10 * 3600 + 2 * 60 + 40, rig: { mode: 'walk', wx: 1300, wz: 30, wb: 258, wt: -1.5, eye: 1.7 } },
      { t: 15 * 3600 + 59 * 60 + 42, rig: { mode: 'orbit', tx: 1000, tz: -1000, dist: 400, pitch: 12, bearing: 20 } },
      { t: 17 * 3600 + 30 * 60 + 5, rig: { mode: 'orbit', tx: 900, tz: -300, dist: 3000, pitch: 30, bearing: 300 } },
    ];
    const shot = async () => createHash('sha1').update(await page.screenshot()).digest('hex');
    const pose = (m, played) => page.evaluate(async ({ m, played }) => {
      const g = window.__chrono.ground(), frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      g.setClean(true); g.setQuality('high'); g.setRate(0);
      if (played) {
        g.setMinutes(Math.floor((m.t - 150) / 60)); g.sec = m.t - 150;
        for (let s = m.t - 150; s < m.t; s += 9.7) {
          if (Math.floor(s / 60) !== Math.floor(g.sec / 60)) g.setMinutes(Math.floor(s / 60));
          g.sec = s; await frame();
        }
      } else { g.setMinutes(Math.floor(m.t / 60) - 200); g.sec = m.t - 12000; await frame(); }
      g.setMinutes(Math.floor(m.t / 60)); g.sec = m.t;
      Object.assign(g.rig, m.rig); g.steer(100);
      for (let i = 0; i < 3; i++) await frame();
    }, { m, played });
    same = [];
    for (const m of moments) {
      await pose(m, false); const a = await shot();
      await pose(m, true); const b = await shot();
      same.push(a === b);
    }
  }
  if (same) add(['the ground: a second jumped to = played to', `${same.filter(Boolean).length} of ${same.length} frames alike`, 'all', same.every(Boolean)]);
  if (ground?.failed) add(['draw calls, the ground at 1:1', 'did not open', `≤ ${BUDGET.calls}`, false]);
  else if (ground) add(
    ['draw calls, the ground at 1:1', `${ground.calls} (${ground.views} views)`, `≤ ${BUDGET.calls}`, ground.calls <= BUDGET.calls],
    ['triangles, the ground at 1:1', ground.triangles, '—', true],
  );
  /* the first page is done: off the ground, which would go on drawing at 1:1 beside the views below and (drawn by the processor,
     as here) leave them too little of it to show their first frames in time */
  await page.goto('about:blank');
  /* a view, for the record: what opening the ground of Moscow from its link reads, from a page of its own */
  const view = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  view.setDefaultTimeout(240000);
  const viewGot = reads(view);
  view.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  if (mine(2)) {
    await view.goto(url + '#ground-moscow', { waitUntil: 'load' });
    const opened = await view.waitForFunction(() => document.querySelector('.cg-g-ready'), null, { timeout: 240000 }).then(() => true, () => false);
    await view.waitForTimeout(1500);
    const viewKb = viewGot.reduce((n, g) => n + g.kb, 0);
    add(['view: the ground of Moscow from its link', opened ? `${viewKb.toFixed(0)} KB (${viewGot.length} files)` : 'did not open', 'for the record', opened]);
  }
  /* the time machine's 1:1 scenes (field3d/room): each from its link, every space walked into, every thing taken up and set going;
     the heaviest frame against the budget, and the page's errors */
  const roomIds = [...readFileSync(new URL('../src/data/eras/index.ts', import.meta.url), 'utf8')
    .matchAll(/id: '([a-z0-9-]+)'[^\n]*engine: 'room'/g)].map((m) => m[1]);
  for (const [k, id] of roomIds.entries()) {
    if (!mine(3 + k)) continue;
    await view.goto('about:blank');
    await view.goto(url + '#ground-' + id, { waitUntil: 'load' });
    const ok = await view.waitForFunction(() => Number(document.querySelector('.rm-host canvas')?.dataset.frame || 0) > 5, null, { timeout: 120000 }).then(() => true, () => false);
    const r = ok ? await view.evaluate(async () => {
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      const canvas = document.querySelector('.rm-host canvas');
      for (const door of document.querySelectorAll('.rm-doors button')) {
        door.click(); await wait(2600);
        for (const mark of document.querySelectorAll('.rm-mark')) {
          mark.click(); await wait(1300);
          const act = document.querySelector('.rm-sheet .rm-act');
          if (act && act.tagName === 'BUTTON' && act.getAttribute('aria-pressed') === 'false') { act.click(); await wait(300); }
          document.querySelector('.rm-sheet .rm-x')?.click(); await wait(1000);
        }
      }
      return { calls: Number(canvas.dataset.maxCalls), triangles: Number(canvas.dataset.triangles), hash: location.hash.length };
    }) : null;
    add([`draw calls, 1:1 scene ${id}`, r ? `${r.calls}` : 'did not open', `≤ ${BUDGET.calls}`, !!r && r.calls <= BUDGET.calls]);
  }
  await browser.close();
  server?.close();
  add(['requests outside the page', outside.length, '0', outside.length === 0], ['page errors', errors.length, '0', errors.length === 0]);
  if (errors.length) console.log(errors.join('\n'));
  if (outside.length) console.log(outside.slice(0, 5).join('\n'));
}
const bad = rows.filter((r) => !r[3]).length;
console.log(bad ? `\n${bad} row(s) over budget${part[1] > 1 ? ` in part ${part.join('/')}` : ''}` : `\nevery budget holds${part[1] > 1 ? ` (part ${part.join('/')})` : ''}`);
process.exit(rows.every((r) => r[3]) ? 0 : 1);
