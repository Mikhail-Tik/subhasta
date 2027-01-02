import * as T from 'three';
import { card } from '../znat/card';
import { WORLD } from './cards';
import { massa } from './massa';
import { STEP } from './mass';
import { Score, type Phase } from './score';
import { sound } from './sound';
import { globeAt, stage, type Stage } from './stage';
import './sosud.css';

/* «Запаянный сосуд»: ты Ломоносов, осень 1756 года. Запаять, взвесить, прокалить, взвесить, вскрыть. Всё делает рука. */
const arrow = (d: string): string => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="${d}"/></svg>`;
const UP = arrow('M12 19V6m-4.5 4.5L12 6l4.5 4.5'), LEFT = arrow('M19 12H6m4.5-4.5L6 12l4.5 4.5'), RIGHT = arrow('M5 12h13m-4.5-4.5L18 12l-4.5 4.5');
const SAY: Partial<Record<Phase, [string, string, string?]>> = {
  seal: [UP, 'Тяни кончик вверх, пока стекло мягкое'], hang: [LEFT, 'Повесь сосуд на весы'], even: ['', 'Весы в покое. Запомни стрелку'], carry: [LEFT, 'Неси его в угли'],
  burn: ['', 'Медь темнеет: к ней пристаёт кислород'], guess: ['', 'Остыло. Где встанет стрелка?', 'Поставь метку на шкале'], back: [RIGHT, 'Проверь: вешай на весы'],
};
export async function sosud(host: HTMLElement): Promise<void> {
  const root = document.createElement('section'); root.className = 'so'; root.setAttribute('aria-label', 'Запаянный сосуд. Реконструкция опыта Ломоносова');
  root.innerHTML = '<div class="so-veil"><p>Петербург, октябрь 1756</p></div>'; host.append(root);
  const events = new AbortController(), on = { signal: events.signal }, query = new URLSearchParams(location.search), capture = query.has('capture') ? Number(query.get('capture')) || 1 : 0;
  let room: Stage;
  try { room = await stage(root, events.signal, capture); } catch (e) { console.error(e); root.innerHTML = '<div class="so-lost">Здесь опыт не открылся: браузеру не хватило графики. Открой его на другом устройстве.</div>'; root.dataset.ready = 'true'; return; }
  root.prepend(room.canvas);
  root.insertAdjacentHTML('beforeend', `
  <header><div><button class="so-stop" aria-label="Пауза и выход"><svg viewBox="0 0 16 16"><path d="M5 2v12M11 2v12" stroke-width="2.2"/></svg></button><span class="so-when">Петербург, 1756. <span>Реконструкция опыта</span></span></div>
    <div class="so-tools"><button class="so-sound" aria-pressed="false" aria-label="Звук"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="so-waves" d="M16 9l6 6m0-6-6 6"/></svg><span class="so-word">Звук</span></button><button class="so-about" aria-label="Что я вижу"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.2v.1" stroke-width="2"/></svg><span class="so-word">Что я вижу</span></button></div></header>
  <button class="so-law" aria-label="Сохранение массы: что нужно знать"><b>m = m</b></button>
  <div class="so-me">Ты Михаил Ломоносов</div>
  <div class="so-mark" aria-hidden="true"></div>
  <div class="so-say" aria-live="polite"></div>
  <div class="so-note">Дома не повторяй: запаянное стекло в огне может взорваться.</div>
  <dialog class="so-why" aria-label="Что я вижу"><h2>Сосуд, из которого ничему не уйти</h2>
    <p>В стеклянном шаре медная стружка и обычный воздух. Горлышко заплавлено: ни войти, ни выйти ничему нельзя.</p>
    <p>На углях медь чернеет. Это оксид меди: к ней пристал кислород из воздуха, который был тут же, внутри. Атомы поменяли соседей, а сосуд весит столько же.</p>
    <p>Цветные шарики это модель. Красные пары изображают кислород, серые азот; настоящих молекул в шаре тысячи миллиардов миллиардов.</p>
    <p>Кислорода внутри стало меньше, поэтому через трещину снаружи вошёл воздух. Он тоже весит, и стрелка ушла.</p>
    <p><b>Что здесь придумано.</b> Ломоносов не назвал ни металл, ни вес: медь и граммы наши, весы считают по ним. Комнату, посуду и порядок действий мы восстановили. Медь греется долго, здесь прошли секунды. Лицо в окне не портрет.</p>
    <p><b>Опасно.</b> В огне воздух в закрытом стекле давит изнутри и может его разорвать. Такой опыт ведут за защитным экраном.</p>
    <p class="so-from">Отчёт Ломоносова за 1751–1756 годы, ПСС, т. 10, с. 392. Звук из настоящих записей.</p><button class="so-ok">К столу</button></dialog>
  <dialog class="so-pause" aria-label="Пауза"><h2>Пауза</h2><p>Веди мышью, двумя пальцами по трекпаду или пальцем по экрану. С клавиатуры всё делает пробел, метку двигают стрелки.</p><button class="so-on">Продолжить</button><button class="so-again">Сначала</button><button class="so-out">Выйти</button></dialog>`);
  const $ = <E extends Element = HTMLElement>(s: string): E => root.querySelector<E>(s)!;
  const say = $('.so-say'), why = $<HTMLDialogElement>('.so-why'), menu = $<HTMLDialogElement>('.so-pause'), tag = $('.so-mark'), law = $('.so-law'), ears = sound();
  let score = new Score(), told = '', ended = false, lived = 0, paused = false, muted = false, touched = 0, guessed = false, reading = false; const cues: { t: number; cue: string }[] = [];
  const listen = (): void => { score.cue = (c, loud = 1) => { ears.play(c, loud, c === 'coal' ? -.4 : c === 'hook' ? .1 : 0); cues.push({ t: lived, cue: c }); }; }; listen();

  /* карточка закона: комната отодвигается, опыт ждёт. Cu и O в уравнении живые */
  const facts = card(root, { open: () => { reading = true; root.classList.add('is-reading'); enliven(); }, close: () => { reading = false; root.classList.remove('is-reading'); room.call.metal = room.call.oxygen = 0; held = ''; score.idle = 0; } });
  let held: '' | 'Cu' | 'O' = '';
  function enliven(): void {
    const f = facts.box.querySelector<HTMLElement>('.zn-formula b'); if (!f || f.dataset.live) return; f.dataset.live = '1'; f.classList.add('so-formula');
    f.innerHTML = massa.must.formula!.text.replace(/Cu|O₂|O/g, (s) => `<button class="so-atom" data-a="${s[0] === 'C' ? 'Cu' : 'O'}" aria-pressed="false" aria-label="${s[0] === 'C' ? 'Медь' : 'Кислород'}: показать в сосуде">${s}</button>`);
  }
  new MutationObserver(enliven).observe(facts.box, { childList: true });
  facts.box.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('.so-atom'); if (!b) return; const a = b.dataset.a as 'Cu' | 'O'; held = held === a ? '' : a; for (const q of facts.box.querySelectorAll<HTMLElement>('.so-atom')) q.setAttribute('aria-pressed', String(q.dataset.a === held)); ears.play('ring', .5); }, on);
  facts.box.addEventListener('pointerover', (e) => { const b = (e.target as Element).closest<HTMLElement>('.so-atom'); if (b && e.pointerType === 'mouse') { held = b.dataset.a as 'Cu' | 'O'; for (const q of facts.box.querySelectorAll<HTMLElement>('.so-atom')) q.setAttribute('aria-pressed', String(q.dataset.a === held)); } }, on);
  law.onclick = () => (facts.shown ? facts.hide() : facts.show(massa, law));

  const hear = (yes: boolean): void => { muted = !yes; void ears.start(yes); $('.so-sound').setAttribute('aria-pressed', String(yes)); $('.so-waves').setAttribute('d', yes ? 'M15 8q4 4 0 8M18 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'); };
  $('.so-sound').onclick = () => hear(!ears.on);
  const stop = (yes: boolean): void => { paused = yes; ears.pause(yes); room.wake(); };
  $('.so-stop').onclick = () => { stop(true); menu.showModal(); }; $('.so-about').onclick = () => { stop(true); why.showModal(); };
  for (const d of [why, menu]) d.addEventListener('close', () => stop(false), on);
  $('.so-ok').onclick = () => why.close(); $('.so-on').onclick = () => menu.close();
  const again = (): void => { score = new Score(); guessed = false; listen(); told = ''; say.classList.remove('is-on'); }; $('.so-again').onclick = () => { again(); menu.close(); };
  /* в рамке урока «Выйти» закрывает урок, конец сообщается один раз */
  const finish = (done: boolean): void => { if (ended) return; ended = true; const detail = { v: 1, id: 'sosud', done, sec: Math.round(lived), data: { kasaniy: touched, ...(guessed ? { metka: Math.round(score.mark * 10) / 10, ugadal: Math.abs(score.mark) < .75 } : {}) } }; dispatchEvent(new CustomEvent('urok-konec', { detail })); if (parent !== window) parent.postMessage({ type: 'urok-konec', detail }, location.origin); };
  $('.so-out').onclick = () => { if (parent !== window) { ended = false; finish(false); return; } history.replaceState(null, '', location.pathname); location.reload(); };

  /* палец ведёт саму вещь. Засчитывается и движение за стеклом по его дуге, и простой взмах по стрелке подсказки: один на весь путь */
  const c = room.canvas, a = new T.Vector3(), b = new T.Vector3(), ring = new T.Vector3(0, 0, WORLD.ring); let down = -1, px = 0, py = 0, sx = 0, sy = 0, st = 0;
  const along = (dx: number, dy: number, to: number): number => {
    const way = score.seen.way, real = score.way, e = .02; score.seen.way = Math.max(0, Math.min(1 - e, real)); const A = room.onScreen(globeAt(score, a).add(ring)); score.seen.way += e; const B = room.onScreen(globeAt(score, b).add(ring)); score.seen.way = way;
    /* у самого конца путь идёт почти вдоль взгляда: там считать по всему пути, а не по крошечному отрезку */
    const x = B.x - A.x, y = B.y - A.y, len = Math.hypot(x, y), least = root.clientHeight * .012, k = Math.max(len, least), side = score.phase === 'back' ? -1 : 1;
    const arc = side * (dx * x + dy * y) / Math.max(len, 1e-3) * e / k, swipe = dx * to / (Math.min(root.clientWidth, root.clientHeight * 1.2) * .6), d = arc > 0 || swipe > 0 ? Math.max(arc, swipe) : Math.min(arc, swipe); return Math.max(-.2, Math.min(.2, d));
  };
  const drag = (dx: number, dy: number): void => {
    const h = root.clientHeight, p = score.phase;
    if (p === 'seal') score.move(-dy / (h * .30)); else if (p === 'hang' || p === 'carry') score.move(along(dx, dy, -1)); else if (p === 'back') score.move(along(dx, dy, 1));
    else if (p === 'crack') score.move((-dx + dy) / (h * .22)); else if (p === 'guess') score.move(dx / markStep());
  };
  const spot = (m: number): { x: number; y: number } => { const q = m * STEP.deg * Math.PI / 180; return room.onScreen(a.set(WORLD.pillar[0] + .2085 * Math.sin(q), WORLD.pillar[1] - .0155, WORLD.beam - .2085 * Math.cos(q))); };
  const markStep = (): number => Math.max(6, spot(1).x - spot(0).x);
  /* короткое касание шара или меди открывает карточку */
  const tapped = (e: PointerEvent): boolean => { if (e.timeStamp - st > 320 || Math.hypot(e.clientX - sx, e.clientY - sy) > 9) return false; const q = room.onScreen(room.globe(a)); return Math.hypot(q.x - e.clientX, q.y - e.clientY) < root.clientHeight * .16; };
  c.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; if (reading) { facts.hide(); return; } sx = px = e.clientX; sy = py = e.clientY; st = e.timeStamp; if (!ears.on && !muted) hear(true); touched++; down = e.pointerId; c.setPointerCapture(e.pointerId); root.classList.add('is-held'); score.grab(); if (score.phase === 'self' && score.since > 1) score.since = Math.max(score.since, 3.4); if (score.phase === 'guess') { guessed = true; score.move((e.clientX - spot(0).x) / markStep() - score.mark); } }, on);
  c.addEventListener('pointermove', (e) => { if (!e.isPrimary || e.pointerId !== down) return; drag(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; }, on);
  const up = (e: PointerEvent): void => { if (e.pointerId !== down) return; down = -1; root.classList.remove('is-held'); const p = score.phase; if (e.type === 'pointerup' && p !== 'guess' && p !== 'seal' && p !== 'self' && tapped(e)) facts.show(massa, law); score.release(); };
  c.addEventListener('pointerup', up, on); c.addEventListener('pointercancel', up, on); c.addEventListener('contextmenu', (e) => e.preventDefault(), on);
  /* трекпад: два пальца ведут вещь так же, как мышь с нажатой кнопкой. Колёсико мыши крутят в любую сторону. Разгон прошлого шага в новый не переходит */
  let rolled = 0, rollPhase: Phase | '' = '', placing = 0;
  c.addEventListener('wheel', (e) => {
    e.preventDefault(); if (reading || paused || e.ctrlKey) return; const p = score.phase, gap = e.timeStamp - rolled; rolled = e.timeStamp; if (gap > 140) rollPhase = p; if (rollPhase !== p || !score.waits) return;
    const line = e.deltaMode ? 24 : 1, x = -e.deltaX * line, y = -e.deltaY * line, notch = !e.deltaX && (e.deltaMode > 0 || Math.abs(e.deltaY) >= 80);
    if (p === 'guess') { guessed = true; clearTimeout(placing); score.grab(); score.move((Math.abs(x) > Math.abs(y) ? x : notch ? -Math.sign(y) * markStep() : -y * .5) / markStep()); placing = window.setTimeout(() => score.release(), 1100); return; }
    /* вбок ведут по стрелке, а прокрутка вверх или вниз всегда идёт вперёд */
    const v = Math.abs(y); if (notch) score.move(.14); else if (p === 'seal') drag(0, -Math.max(v, Math.abs(x))); else if (v > Math.abs(x)) drag(p === 'back' ? v : -v, 0); else drag(x, 0);
  }, { ...on, passive: false });
  /* пробел делает шаг целиком, стрелки двигают метку */
  let key = false, begun: Phase | '' = '';
  addEventListener('keydown', (e) => { if (menu.open || why.open || reading) return; if (e.key === 'Escape') { stop(true); menu.showModal(); return; } if (e.target instanceof HTMLButtonElement && e.code === 'Space') return;
    if (score.phase === 'guess' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); guessed = true; score.move(e.key === 'ArrowLeft' ? -.5 : .5); return; }
    if (e.code === 'Space' || e.key.startsWith('Arrow')) { e.preventDefault(); if (!ears.on && !muted) hear(true); if (score.phase === 'guess' && !e.repeat) { guessed = true; score.put(); return; } key = true; begun = score.phase; } }, on);
  addEventListener('keyup', () => { key = false; }, on);
  document.addEventListener('visibilitychange', () => { if (!menu.open && !why.open) ears.pause(document.hidden); }, on);

  function words(): void {
    const p = score.phase, s = score.since; let line = SAY[p];
    if (p === 'seal' && (s < 1 || score.seen.pull > .8) || p === 'burn' && s < 1.4) line = undefined;
    if (p === 'even' && s < 1.8 && !score.balance.still) line = s < .6 ? undefined : ['', 'Весы решают…'];
    if (p === 'same') line = s < 1 ? undefined : ['', score.balance.still || s > 3 ? 'Ни доли не прибавилось, не убавилось' : 'Весы решают…'];
    if (p === 'crack' && s > .6) line = [arrow('M17 6 7 17m0-7.5V17h7.5'), 'Надломи кончик'];
    if (p === 'enter' && s > .6) line = ['', s < 3.6 ? 'Воздух входит внутрь' : 'Вот откуда «прибывал вес»'];
    if (p === 'end') line = ['', 'Ничего не исчезло: атомы сменили соседей'];
    const text = (line?.[1] ?? '') + (line?.[2] ?? ''); if (text === told) return; told = text; say.classList.toggle('is-on', !!line); if (line) say.innerHTML = `${line[0]}${line[1]}${line[2] ? `<small>${line[2]}</small>` : ''}`;
  }
  const verdict = (m: number): string => (Math.abs(m) < .75 ? 'масса та же' : m > 0 ? 'станет тяжелее' : 'станет легче');
  function tick(dt: number): void {
    lived += dt; if (key && !reading) { if (begun === score.phase && score.waits) score.move(dt / (score.phase === 'crack' ? .6 : 1.7)); }
    if (reading) score.time += dt; else { const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) score.step(dt / n); }
    const k = 1 - Math.exp(-dt * 6); room.call.metal += ((held === 'Cu' ? .55 + .45 * Math.sin(score.time * 4.2) : 0) - room.call.metal) * k; room.call.oxygen += ((held === 'O' ? 1 : 0) - room.call.oxygen) * k;
    room.aside = Math.min(1, Math.max(0, room.aside + (reading ? dt : -dt) / .55)); room.draw(score, dt);
    const p = score.phase, fire = p === 'burn' ? 1 : p === 'carry' || p === 'back' ? score.seen.way * .8 : p === 'guess' ? .3 : 0; ears.follow(reading ? fire * .3 : fire, reading ? 0 : score.blow, reading ? 0 : score.hiss); words();
    root.dataset.phase = p; if (p === 'guess') { const q = spot(score.mark); tag.style.transform = `translate(${q.x.toFixed(1)}px,${(q.y + root.clientHeight * .122).toFixed(1)}px)`; tag.textContent = verdict(score.mark); }
    if (p === 'end' && score.since > 2.2) { root.classList.add('is-over'); finish(true); } else if (p !== 'end') root.classList.remove('is-over');
  }
  tick(1 / 60); root.dataset.ready = 'true'; requestAnimationFrame(() => root.classList.add('is-lit'));
  if (capture) { Object.assign(window, { __sosud: { room, tick, cues, facts, massa, drag, get score() { return score; } } }); return; }
  const loop = (now: number): void => { if (events.signal.aborted) return; requestAnimationFrame(loop); if (paused) return; const dt = room.begin(now); if (dt === null) return; tick(Math.min(dt, .05)); room.end(); };
  requestAnimationFrame(loop);
  host.addEventListener('release', () => { events.abort(); facts.dispose(); ears.close(); room.dispose(); }, { once: true });
}
