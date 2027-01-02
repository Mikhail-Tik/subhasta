import airUrl from '../lomonosov/air.bin?url&no-inline';
import benchUrl from '../lomonosov/bench.bin?url&no-inline';
import forgeUrl from '../lomonosov/forge.bin?url&no-inline';
import liveUrl from '../lomonosov/live.bin?url&no-inline';
import cloudsUrl from '../gagarin-1961/clouds.bin?url&no-inline';
import handUrl from '../mendeleev/hand.bin?url&no-inline';
import thingsUrl from '../mendeleev/things.bin?url&no-inline';
import { browser, flat, HOT, load, n1, pace, share, verdict, type Line, type Seen } from './judge';
import { tryAll } from './probes';
import './styles.css';

/* `#proverka`: the page a person opens on his own machine and waits a minute. It looks whether the site's files come whole, tries the
   drawing tricks one by one (probes.ts), then opens the scenes themselves, one after another, and measures what they draw. At the end
   everything stands on one screen, to be sent as one picture. It sends nothing anywhere and keeps nothing. */
declare global { interface Window { __proverka?: { files: Line[]; tricks: Line[]; places: Seen[] } } }

const FILES: [string, string, ((b: ArrayBuffer) => string | null)?][] = [
  ['свет лаборатории', airUrl, (b) => { const u = new Uint16Array(b, 0, b.byteLength >> 1); let n = 0; for (const v of u) if ((v & 0x7c00) === 0x7c00) n++; return n ? `испорчено чисел: ${n}` : null; }],
  ['комната лаборатории', benchUrl], ['вещи лаборатории', liveUrl], ['горн', forgeUrl], ['облака полёта', cloudsUrl],
  ['руки у стола', handUrl], ['образцы веществ', thingsUrl],
];
type Page = Window & { __told?: string[]; console: Console };
const hook = (w: Page): { stage?: unknown; ix?: unknown } => (w.__chrono ?? {}) as { stage?: unknown; ix?: unknown };
/** `ready`: the scene draws; `ours`: the page that opened is this scene at all (an address the site does not know opens the globe) */
const PLACES: { name: string; hash: string; ready(w: Page): boolean; globe?(w: Page): boolean }[] = [
  { name: 'Лаборатория Ломоносова', hash: '#lomonosov', ready: (w) => !!w.__lab },
  { name: 'Дорога гонца', hash: '#courier', ready: (w) => !!hook(w).stage },
  { name: 'Галлий', hash: '#gallij', ready: (w) => !!w.document.querySelector('.ga-ui'), globe: (w) => !!w.document.querySelector('.cg-tl') || !!hook(w).ix },
  { name: 'Сон Менделеева', hash: '#mendeleev-son', ready: (w) => !!w.document.querySelector('.mp[data-ready] .mp-world'), globe: (w) => !!w.document.querySelector('.cg-tl') || !!hook(w).ix },
  { name: 'Как рождается соль', hash: '#sol', ready: (w) => !!w.document.querySelector('.salt[data-ready=true] canvas'), globe: (w) => !!w.document.querySelector('.cg-tl') || !!hook(w).ix },
];
/** how long a scene may take to open, and how long it is looked at, ms */
const OPEN = 25_000, LOOK = 7_000, SETTLE = 2_500;

const wait = (ms: number): Promise<void> => new Promise((d) => setTimeout(d, ms));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '', to?: HTMLElement): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; e.textContent = text; to?.append(e); return e; };

async function file([name, url, look]: (typeof FILES)[number]): Promise<Line> {
  try {
    const r = await fetch(url);
    if (!r.ok) return { name, bad: `не пришёл (${r.status})` };
    const b = await r.arrayBuffer();
    return { name, bad: new TextDecoder().decode(b.slice(0, 4)) === 'SBH2' ? 'пришёл зашифрованным, замок сайта его не открыл' : look?.(b) ?? null };
  } catch { return { name, bad: 'не пришёл' }; }
}

/** the screen's own interval, with nothing drawn */
async function panel(): Promise<number> {
  const at: number[] = [];
  await new Promise<void>((done) => { const f = (t: number): void => { at.push(t); if (at.length > 40) done(); else requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(done, 3000); });
  return share(at.slice(1).map((t, i) => t - at[i]!), .5) || 1000 / 60;
}

async function place(p: (typeof PLACES)[number], over: HTMLElement): Promise<{ seen: Seen; small: HTMLCanvasElement | null }> {
  const frame = el('iframe', 'pv-place'), none = (bad: string, absent = false): { seen: Seen; small: null } => ({ seen: { name: p.name, bad, absent }, small: null });
  /* `all`: every place by its own address, also those the first screen does not name (claude/dva-vhoda, open/places.ts) */
  const u = new URL(location.href); u.searchParams.set('all', '1'); u.searchParams.set('mesto', p.hash.slice(1)); u.hash = p.hash; frame.src = u.href;
  over.before(frame);
  try {
    /* the scene's own complaints are heard from the first moment */
    const from = performance.now(); let page: Page | null = null, canvas: HTMLCanvasElement | null = null;
    for (;;) {
      const w = frame.contentWindow as Page | null;
      if (w && !w.__told && w.document.readyState !== 'loading' && w.location.href !== 'about:blank') {
        const told: string[] = w.__told = [], was = w.console.error;
        w.console.error = (...a: unknown[]) => { told.push(a.map((x) => x instanceof Error ? x.message : String(x)).join(' ')); was.apply(w.console, a); };
        w.addEventListener('error', (e) => { if (e.message) told.push(e.message); });
      }
      if (w && p.ready(w)) page = w, canvas = [...w.document.querySelectorAll('canvas')].filter((c) => c.width > 1 && c.getContext('webgl2')).sort((a, b) => b.width * b.height - a.width * a.height)[0] ?? null;
      if (page && canvas) break;
      if (w && p.globe?.(w)) return none('на сайте пока нет', true);
      if (performance.now() - from > OPEN) return none(w?.__told?.[0]?.slice(0, 110) ?? 'не открылась за 25 секунд');
      await wait(100);
    }
    const w: Page = page, gl = canvas.getContext('webgl2');
    if (!gl) return none('нет доступа к картинке');
    /* a picture is told by its draw calls: the browser's own ticks go on while a scene waits for the card */
    let calls = 0;
    const own = gl as unknown as Record<string, (...a: unknown[]) => unknown>;
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const was = own[n]!; own[n] = (...a) => { calls++; return was.apply(gl, a); }; }
    await wait(SETTLE);
    while (gl.getError() !== gl.NO_ERROR) { /* what was before the look */ }
    const gaps: number[] = []; let last = 0, had = calls, on = true;
    const tick = (t: number): void => { if (calls !== had) { if (last) gaps.push(t - last); last = t; had = calls; } if (on) w.requestAnimationFrame(tick); };
    w.requestAnimationFrame(tick);
    await wait(LOOK); on = false;
    const wrong = gl.getError();
    /* asked for after a pause, the page's next tick comes behind the scene's own: its picture is just drawn, and one point read back waits
       until the card has finished it */
    const cost: number[] = [], small = el('canvas', 'pv-small'); small.width = 320; small.height = Math.max(1, Math.round(320 * canvas.height / canvas.width));
    const g = small.getContext('2d', { willReadFrequently: true })!, one = new Uint8Array(4);
    for (let i = 0; i < 24 && cost.length < 14; i++) {
      await wait(30);
      const before = calls;
      await new Promise<void>((d) => { w.requestAnimationFrame(() => {
        const t = performance.now(), bound = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bound);
        if (calls !== before) { cost.push(performance.now() - t); g.drawImage(canvas!, 0, 0, small.width, small.height); }
        d();
      }); setTimeout(d, 1500); });
    }
    const told = w.__told?.find((x) => /shader|program|webgl|sealed/i.test(x)), blank = cost.length ? flat(g.getImageData(0, 0, small.width, small.height).data) : null;
    const bad = blank ?? (told ? told.replace(/\s+/g, ' ').slice(0, 110) : wrong !== gl.NO_ERROR ? `видеокарта отказалась рисовать часть сцены (0x${wrong.toString(16)})` : gaps.length < 3 ? 'не рисует' : null);
    return { seen: { name: p.name, bad, gaps, card: cost.length ? share(cost, .5) : 0, size: [canvas.width, canvas.height] }, small };
  } catch (e) { return none((e as Error).message.slice(0, 110)); } finally { frame.src = 'about:blank'; frame.remove(); await wait(300); }
}

export async function proverka(host: HTMLElement): Promise<void> {
  const root = el('main', 'pv'), over = el('div', 'pv-over'), now = el('p', 'pv-now', 'Проверяю. Это займёт около минуты, вкладку не закрывайте.', over), step = el('p', 'pv-step', '', over);
  host.replaceChildren(root); root.append(over); now.setAttribute('role', 'status');
  let away = document.hidden; const left = (): void => { away ||= document.hidden; }; document.addEventListener('visibilitychange', left);
  const files: Line[] = [], tricks: Line[] = [], places: Seen[] = [], pictures: (HTMLCanvasElement | null)[] = [];
  window.__proverka = { files, tricks, places };
  step.textContent = 'Файлы сайта';
  files.push(...await Promise.all(FILES.map(file)));
  const interval = await panel(), probe = document.createElement('canvas'), gl = probe.getContext('webgl2', { powerPreference: 'high-performance' });
  let card = 'WebGL 2 нет';
  if (gl) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 70);
    tricks.push(...await tryAll(gl, (n) => { step.textContent = `Видеокарта: ${n}`; }));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } else tricks.push({ name: 'WebGL 2', bad: 'браузер его не даёт' });
  if (gl) for (const [i, p] of PLACES.entries()) {
    step.textContent = `Сцена ${i + 1} из ${PLACES.length}: ${p.name}`;
    const { seen, small } = await place(p, over); places.push(seen); pictures.push(small);
  }
  document.removeEventListener('visibilitychange', left);

  over.remove();
  const v = verdict(files, tricks, places, interval), sheet = el('div', 'pv-sheet', '', root);
  el('h1', v.good ? 'pv-good' : 'pv-bad', v.title, sheet);
  if (v.why.length) { const ul = el('ul', 'pv-why', '', sheet); for (const t of v.why) el('li', '', t, ul); }
  if (away) el('p', 'pv-note', 'Вкладка была закрыта другим окном, и числа могут быть неверны. Обновите страницу и подождите минуту.', sheet);
  const row = el('div', 'pv-row', '', sheet);
  for (const [i, s] of places.entries()) {
    const c = el('figure', 'pv-card', '', row); if (pictures[i]) c.append(pictures[i]!);
    const f = el('figcaption', '', '', c); el('b', '', s.name, f);
    if (s.absent || s.bad) el('span', s.absent ? '' : 'pv-red', s.bad!, f);
    if (s.gaps?.length) {
      const l = load(s);
      el('span', '', `${pace(s.gaps, interval)}: ${n1(share(s.gaps, .5))} мс на кадр, худшие ${n1(share(s.gaps, .95))}`, f);
      el('span', l > HOT ? 'pv-red' : '', `видеокарта ${n1(s.card ?? 0)} мс, занята на ${l} %`, f);
      el('span', '', `холст ${s.size![0]} × ${s.size![1]}`, f);
    }
  }
  const marks = (title: string, xs: Line[]): void => { const p = el('p', 'pv-marks', '', sheet); el('b', '', title, p); for (const x of xs) el('span', x.bad ? 'pv-red' : '', `${x.bad ? '✗' : '✓'} ${x.name}`, p); };
  marks('Файлы', files); marks('Видеокарта', tricks);
  el('p', 'pv-foot', `${browser(navigator.userAgent)} · ${card} · окно ${innerWidth} × ${innerHeight}, плотность ${n1(devicePixelRatio)} · экран ${Math.round(1000 / interval)} Гц · ${new Date().toLocaleString('ru-RU')}`, sheet);
  el('p', 'pv-note', 'Пришлите снимок этого экрана. Страница ничего никуда не отправляет.', sheet);
  const again = el('button', 'pv-again', 'Проверить ещё раз', sheet); again.type = 'button'; again.onclick = () => location.reload();
}
