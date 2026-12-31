/* Живая сцена урока в настоящем браузере. Устройство прохода — в page.mjs. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, normalize, sep } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { FFMPEG } from './film.mjs';
import { pagePart } from './page.mjs';
import { differences, flow, group, hollow, jumps, LIMIT, strangers } from './judge.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'audio/mp4', '.txt': 'text/plain; charset=utf-8' };
const WIDE = { width: 1280, height: 720 };

/** Место открыто: тот же признак, что у #proverka. Новому уроку довольно поставить `data-ready="true"` на свой корень. */
const READY = '[data-ready="true"]';

async function site(docs) {
  const server = createServer((req, res) => {
    const rel = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^[/\\]+/, '');
    let file = join(docs, rel);
    if (file !== docs && !file.startsWith(docs + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': rel.includes('/assets/') ? 'max-age=31536000' : 'no-cache' });
    createReadStream(file).pipe(res);
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

async function chrome() {
  const require = createRequire(import.meta.url);
  const tries = ['playwright', 'playwright-core', '/tmp/pw/node_modules/playwright-core', '/tmp/pw/node_modules/playwright'];
  let lib = null; for (const t of tries) try { lib = require(t); break; } catch { /* следующий */ }
  if (!lib) throw new Error('нет браузера: поставьте playwright-core и @sparticuz/chromium в /tmp/pw (briefs/instrumenty/brauzer-v-potoke.md)');
  const path = process.env.CHROME_PATH || (existsSync('/tmp/chromium') ? '/tmp/chromium' : undefined);
  return lib.chromium.launch({ executablePath: path, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] });
}

/** Имена кусков других мест: всё, что main.ts и список мест открывают по отдельности, кроме самого урока. */
export function foreignChunks(root, folder) {
  const names = new Set(['main']);
  for (const f of ['src/main.ts', 'src/open/places.ts']) for (const m of readFileSync(join(root, f), 'utf8').matchAll(/import\('([^']+)'\)|glob<[^']*'([^']+)'/g)) {
    const p = (m[1] ?? m[2]).replace(/\/index\.ts$/, '');
    if (!/\/(ui|core|data)\//.test(p)) names.add(p.split('/').pop());
  }
  names.delete(folder);
  return [...names];
}

const shot = async (cdp) => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data, 'base64');
/** картинки одинакового размера → байты кадров w*h */
const pixels = (list, fmt) => new Promise((ok, no) => {
  if (!list.length) { ok(Buffer.alloc(0)); return; }
  const out = [], p = spawn(FFMPEG, ['-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', `scale=160:90:flags=area,format=${fmt}`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { stdio: ['pipe', 'pipe', 'inherit'] });
  p.stdout.on('data', (d) => out.push(d)); p.on('error', no); p.on('close', () => ok(Buffer.concat(out)));
  p.stdin.end(Buffer.concat(list));
});
export const strip = (list) => spawnSync(FFMPEG, ['-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=480:-2,tile=${list.length}x1`, '-frames:v', '1', '-q:v', '4', '-f', 'mjpeg', '-'], { input: Buffer.concat(list), maxBuffer: 1e8 }).stdout;

/** Весь проход. `o`: docs, root, place {id, hash, folder}, sec — предел занятия, acts — действия, visitor — место в списке открытых. */
export async function scene(o, say) {
  const web = await site(o.docs), browser = await chrome(), url = `${web.origin}/chrono/index.html`;
  const own = `${url}${o.place.open ? '' : '?all'}#${o.place.hash}`;
  const errors = [];
  const tab = async (ctx, wait) => {
    const page = await ctx.newPage(), files = [];
    page.setDefaultTimeout(60_000);
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    page.on('requestfinished', async (r) => { try { const s = await r.sizes(); files.push({ url: r.url().replace(web.origin, ''), bytes: s.responseBodySize }); } catch { /* закрылась */ } });
    await page.addInitScript(pagePart, { ready: READY });
    if (!wait) await page.addInitScript(() => { window.__urok.wait = false; });
    return { page, files };
  };
  const context = () => browser.newContext({ viewport: WIDE, deviceScaleFactor: .5 });
  const open = async (page) => {
    const t0 = Date.now();
    await page.goto(own);
    /* спрашиваем отсюда: когда время страницы остановлено, её собственные ожидания стоят */
    while (!await page.evaluate(() => window.__urok.opened())) { if (Date.now() - t0 > 90_000) throw new Error('место не открылось за 90 секунд'); await new Promise((ok) => setTimeout(ok, 50)); }
    return (Date.now() - t0) / 1000;
  };
  const r = { errors };
  try {
    /* первый экран: что он просит, пока ничего не нажато */
    const c0 = await context(), first = await tab(c0, false);
    await first.page.goto(url); await first.page.waitForLoadState('networkidle'); await first.page.waitForTimeout(1500);
    r.first = { files: first.files.map((f) => f.url), bytes: first.files.reduce((s, f) => s + f.bytes, 0), strangers: strangers(first.files.map((f) => f.url), [...foreignChunks(o.root, ''), 'three']), canvas: await first.page.evaluate(() => document.querySelectorAll('canvas').length) };
    await c0.close();

    /* вход: холодный и второй, потом занятие целиком без рисования */
    const c1 = await context(), a = await tab(c1, true);
    r.cold = await open(a.page);
    await a.page.evaluate(() => window.__urok.run(3));
    r.load = { bytes: a.files.reduce((s, f) => s + f.bytes, 0), files: a.files.length, heavy: [...a.files].sort((x, y) => y.bytes - x.bytes).slice(0, 5).map((f) => [f.url.split('/').pop(), f.bytes]) };
    r.strangers = o.place.open ? strangers(a.files.map((f) => f.url), foreignChunks(o.root, o.place.folder)) : null;
    say(`вход ${r.cold.toFixed(1)} с, загружено ${(r.load.bytes / 1e6).toFixed(1)} МБ`);

    /* после скрытой вкладки, долгой паузы и смены окна */
    const again = async () => {
    const back = [];
    const c2 = await context(), b = await tab(c2, true); await open(b.page);
    const on = (n) => b.page.evaluate((k) => window.__urok.run(k), n), sum = (x) => x.rows.reduce((s, y) => s + y.calls, 0);
    const had = errors.length; const usual = sum(await on(30));
    await b.page.evaluate(() => window.__urok.hide(true)); await on(5); const hidden = sum(await on(600));
    await b.page.evaluate(() => window.__urok.hide(false)); const after = await on(30);
    if (usual && hidden) back.push(`скрытая вкладка продолжает рисовать (${hidden} вызовов за 20 с)`);
    if (usual && !sum(after)) back.push('после скрытой вкладки сцена не рисует');
    const leap = after.rows.slice(1).reduce((m, x, i) => Math.max(m, flow(after.rows[i], x)), 0);
    if (leap > .25) back.push('после скрытой вкладки взгляд прыгает');
    await b.page.setViewportSize({ width: 1024, height: 700 }); await b.page.waitForTimeout(200);
    const small = sum(await on(30)), cover = await b.page.evaluate(() => window.__urok.cover());
    if (usual && !small) back.push('после смены размера окна сцена не рисует');
    if (cover && cover[0] > .2 && Math.max(Math.abs(cover[0] - 1), Math.abs(cover[1] - 1)) > .02) back.push(`после смены размера холст занимает ${Math.round(100 * cover[0])} × ${Math.round(100 * cover[1])} % окна`);
    if (errors.length > had) back.push(`ошибки: ${errors[had]}`);
    await c2.close(); return back;
    };
    const beside = again().catch((e) => [`проверка возврата не прошла: ${String(e).split('\n')[0].slice(0, 120)}`]);

    const act = async (page, x) => { if (x.key) await page.keyboard.press(x.key); else if (x.click) { if (Array.isArray(x.click)) await page.mouse.click(x.click[0] * WIDE.width, x.click[1] * WIDE.height); else await page.evaluate((s) => document.querySelector(s)?.click(), x.click); } };
    const acts = [...(o.acts ?? [])].sort((x, y) => x.t - y.t);
    /** прожить от кадра `from` до `to`, выполняя действия на их кадрах */
    const live = async (page, from, to) => {
      const rows = [];
      for (let f = from; f < to;) {
        for (const x of acts) if (Math.round(x.t * 30) === f) await act(page, x);
        const next = Math.min(to, f + 60, ...acts.map((x) => Math.round(x.t * 30)).filter((k) => k > f));
        const part = await page.evaluate((n) => window.__urok.run(n), next - f);
        rows.push(...part.rows); f = next;
        if (part.konec && to === Infinity) break;
      }
      return rows;
    };
    const rows = [{ calls: 0, triangles: 0, turned: 0, view: null, proj: null }], max = Math.round(o.sec * 30);
    let quiet = 0, konecAt = -1;
    while (rows.length < max) {
      const part = await live(a.page, rows.length, Math.min(max, rows.length + 60)); rows.push(...part);
      if (konecAt < 0 && await a.page.evaluate(() => window.__urok.konec.length)) konecAt = rows.length;
      if (konecAt >= 0 && rows.length > konecAt + 90) break;                  // ещё три секунды: вторая запись была бы ошибкой
      quiet = part.every((x) => !x.calls && !x.turned) ? quiet + 1 : 0;
      if (quiet > 15) break;                                                 // полминуты ничего не происходит: занятие стоит
      if (rows.length % 900 < 60) say(`прожито ${Math.round(rows.length / 30)} с занятия`);
    }
    if (quiet > 15) rows.length -= 30 * 30;
    const end = await a.page.evaluate(() => ({ from: window.__urok.readyAt, konec: window.__urok.konec, cuts: window.__urok.cuts }));
    r.seconds = rows.length / 30; r.stopped = konecAt >= 0 ? 'запись пришла' : quiet > 15 ? 'сцена остановилась' : `прошло ${o.sec} с`;
    r.konec = end.konec.map((k) => ({ t: (k.at - end.from) / 1000, d: k.d })); r.cuts = end.cuts.map((k) => ({ t: (k.at - end.from) / 1000, what: k.what }));
    Object.assign(r, await a.page.evaluate(() => window.__urok.state()));
    const heavy = rows.reduce((m, x, i) => (x.triangles > rows[m].triangles ? i : m), 0), busy = rows.reduce((m, x, i) => (x.calls > rows[m].calls ? i : m), 0);
    r.heavy = { t: heavy / 30, triangles: rows[heavy].triangles }; r.busy = { t: busy / 30, calls: rows[busy].calls };
    r.over = rows.filter((x) => x.triangles > LIMIT.triangles).length / rows.length;

    r.back = await beside;

    /* где смотреть: взгляд прыгнул, сцена сменилась целиком, повернулась страница */
    const moved = rows.map((x, i) => (i ? flow(rows[i - 1], x) : 0)), seen = new Set();
    for (const j of group(jumps(moved, null, { ratio: 1.6, level: .012 }))) seen.add(j.i);
    rows.forEach((x, i) => { if (i && (x.turned || (rows[i - 1].calls && Math.abs(x.calls - rows[i - 1].calls) > .4 * rows[i - 1].calls))) seen.add(i); });
    const places = []; for (const i of [...seen].filter((i) => i > 4 && i < rows.length - 4).sort((x, y) => x - y)) { const l = places.at(-1); if (l && i - l.to <= 4) l.to = i; else places.push({ from: i, to: i }); }
    const strength = (p) => Math.max(...moved.slice(p.from, p.to + 1));
    const chosen = places.length > o.windows ? [...places].sort((x, y) => strength(y) - strength(x)).slice(0, o.windows).sort((x, y) => x.from - y.from) : places;
    r.suspects = places.length; r.looked = chosen.length;
    say(`занятие ${Math.round(r.seconds)} с, подозрительных мест ${places.length}, смотрю ${chosen.length}`);

    /* второй вход (файлы уже в браузере) и второй проход: рисуются только эти места, обычные кадры для пустот и самый тяжёлый */
    await a.page.close();
    const d = await tab(c1, true); r.second = await open(d.page);
    const cdp = await c1.newCDPSession(d.page), want = new Map();
    for (const p of chosen) for (let f = p.from - 4; f <= p.to + 4; f++) want.set(f, p);
    const plain = new Set([15, heavy]); for (let k = 1; k <= o.samples; k++) plain.add(Math.round(rows.length * k / (o.samples + 1)));
    const pictures = new Map(); let at = 1, off = 0;
    for (const f of [...new Set([...want.keys(), ...plain])].filter((x) => x > 0 && x < rows.length).sort((x, y) => x - y)) {
      if (f > at) await live(d.page, at, f);
      for (const x of acts) if (Math.round(x.t * 30) === f) await act(d.page, x);
      const row = (await d.page.evaluate(() => window.__urok.run(1, true))).rows[0]; at = f + 1;
      /* соседний кадр тоже годится: сцена вправе пропустить шестидесятую долю секунды */
      if (row.view && rows[f].view && Math.min(...[f - 1, f, f + 1].map((k) => (rows[k]?.view ? flow(row, rows[k]) : 1))) > .05) off++;
      pictures.set(f, await shot(cdp));
    }
    r.off = off; r.pictures = pictures.size;
    r.found = [];
    for (const p of chosen) {
      const list = []; for (let f = p.from - 4; f <= p.to + 4; f++) if (pictures.has(f)) list.push(f);
      const { diff, area } = differences(await pixels(list.map((f) => pictures.get(f)), 'gray'), 160 * 90);
      for (const j of group(jumps(diff.slice(1), area.slice(1)))) { const f = list[j.i + 1]; r.found.push({ ...j, t: f / 30, picture: strip([f - 1, f, f + 1].filter((x) => pictures.has(x)).map((x) => pictures.get(x))) }); }
    }
    const some = [...plain].filter((f) => pictures.has(f)).sort((x, y) => x - y), rgb = await pixels(some.map((f) => pictures.get(f)), 'rgb24'), size = 160 * 90 * 3;
    r.empty = some.flatMap((f, i) => { const why = hollow(rgb.subarray(i * size, (i + 1) * size), r.clears); return why ? [{ t: f / 30, why, picture: pictures.get(f) }] : []; });
    r.sampled = some.length; r.views = some.map((f) => ({ t: f / 30, picture: pictures.get(f) }));
    const loud = await d.page.evaluate(() => window.__urok.state()); if (loud.broken.length) r.broken = loud.broken; r.lost ||= loud.lost;
  } finally { await browser.close(); web.close(); }
  return r;
}
export const built = (docs) => existsSync(join(docs, 'chrono', 'index.html')) && readdirSync(join(docs, 'chrono', 'assets')).length > 0;
