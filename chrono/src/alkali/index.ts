import { DISH } from './plates';
import { rest, type Moment } from './pose';
import { Score, SHORE, type Phase, type World } from './score';
import { sound } from './sound';
import { stage, type Stage } from './stage';
import * as T from 'three';
import './alkali.css';

/* «Натрий»: a stick of soft metal at the lamp, a knife, a pair of tweezers, a dish of water. The hand does all of it. */
const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3" opacity=".5"/><path class="go" d="M12 7v11m-4-4 4 4 4-4"/></svg>';
const RING = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="13" rx="4" ry="1.8"/><ellipse cx="12" cy="13" rx="10" ry="4.4" opacity=".55"/></svg>';
const SAY: Partial<Record<Phase, [string, string]>> = { cut: [DOWN, 'Веди нож вниз'], ready: ['', 'Возьми ломтик'], over: [DOWN, 'Опусти его в воду'], run: [RING, 'Тронь воду пальцем'] };

export async function alkali(host: HTMLElement): Promise<void> {
  const root = document.createElement('section'); root.className = 'al'; root.setAttribute('aria-label', 'Натрий и вода. Реконструкция опыта');
  root.innerHTML = `<div class="al-veil"><p>Петербург, 1869</p></div>`; host.append(root);
  const events = new AbortController(), on = { signal: events.signal }, query = new URLSearchParams(location.search), capture = query.has('capture') ? Number(query.get('capture')) || 1 : 0;
  let room: Stage;
  try { room = await stage(root, events.signal, capture); } catch (e) {
    console.error(e); root.innerHTML = '<div class="al-lost">Здесь опыт не открылся: браузеру не хватило графики. Открой его на другом устройстве.</div>'; root.dataset.ready = 'true'; return;
  }
  root.prepend(room.canvas);
  root.insertAdjacentHTML('beforeend', `
  <header><div><button class="al-stop" aria-label="Пауза и выход"><svg viewBox="0 0 16 16"><path d="M5 2v12M11 2v12" stroke-width="2.2"/></svg></button><span>Петербург, 1869. Реконструкция опыта</span></div>
    <div class="al-tools"><button class="al-sound" aria-pressed="false" aria-label="Звук"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="al-waves" d="M16 9l6 6m0-6-6 6"/></svg><span class="al-word">Звук</span></button><button class="al-about" aria-label="Что я вижу"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.2v.1" stroke-width="2"/></svg><span class="al-word">Что я вижу</span></button></div></header>
  <div class="al-say" aria-live="polite"></div>
  <div class="al-note">Дома не повторяют. Это делает учитель: крошка металла, вода и защитный экран.</div>
  <dialog class="al-why" aria-label="Что я вижу"><h2>Металл мягче мыла</h2>
    <p>Это натрий. Его хранят под слоем масла: на воздухе свежий срез тускнеет на глазах. Голыми руками его не берут, даже влажной кожи ему достаточно, чтобы начать реакцию.</p>
    <p>В воде он вытесняет водород. Газ шипит и толкает кусочек по воде. Натрий легче воды и плавится уже при 98 °C, поэтому тепла реакции хватает, чтобы он собрался в шарик. Пока шарик бегает, натрий обычно не загорается. Если застрянет у стенки, может вспыхнуть жёлтым.</p>
    <p>2Na + 2H₂O = 2NaOH + H₂↑. В воде остаётся щёлочь, отсюда и имя семьи: щелочные металлы.</p>
    <p><b>Что здесь придумано.</b> Стол, лампа, порядок действий и время: срез темнеет быстрее, чем обычно. В 1869 году Менделеев поставил натрий, калий и их родню в одну группу. Что он показывал эти опыты в тот самый день, мы не утверждаем.</p>
    <p class="al-from">Свойства сверены с Королевским химическим обществом. Звук из настоящих записей.</p><button class="al-ok">К столу</button></dialog>
  <dialog class="al-pause" aria-label="Пауза"><h2>Пауза</h2><p>Веди пальцем или мышью. С клавиатуры всё делает пробел.</p><button class="al-on">Продолжить</button><button class="al-again">Сначала</button><button class="al-out">Выйти</button></dialog>`);
  const $ = <E extends Element = HTMLElement>(s: string): E => root.querySelector<E>(s)!;
  const say = $('.al-say'), why = $<HTMLDialogElement>('.al-why'), menu = $<HTMLDialogElement>('.al-pause'), ears = sound();
  let score = new Score(), told = '', ended = false, lived = 0, paused = false, muted = false, touched = 0;
  const cues: { t: number; cue: string; loud: number; x: number }[] = [];
  const world: World = { get pool() { return room.pool; }, feed: (...a) => room.foam.feed(...a), cue: (c, loud = 1) => { const x = score.m.ball?.x ?? score.m.aim; ears.play(c, loud, undefined, Math.max(-.6, Math.min(.6, x * 6))); cues.push({ t: lived, cue: c, loud, x }); } };

  const hear = (yes: boolean): void => { muted = !yes; void ears.start(yes); $('.al-sound').setAttribute('aria-pressed', String(yes)); $('.al-waves').setAttribute('d', yes ? 'M15 8q4 4 0 8M18 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'); };
  $('.al-sound').onclick = () => hear(!ears.on);
  const stop = (yes: boolean): void => { paused = yes; ears.pause(yes); room.wake(); };
  $('.al-stop').onclick = () => { stop(true); menu.showModal(); }; $('.al-about').onclick = () => { stop(true); why.showModal(); };
  for (const d of [why, menu]) d.addEventListener('close', () => stop(false), on);
  $('.al-ok').onclick = () => why.close(); $('.al-on').onclick = () => menu.close();
  $('.al-again').onclick = () => { score = new Score(); room.foam.clear(); told = ''; menu.close(); };
  $('.al-out').onclick = () => { history.replaceState(null, '', location.pathname); location.reload(); };

  /* the pointer: over the tile it leads the knife, over the dish the tweezers, and always the skin of the water */
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), -DISH.water), hit = new T.Vector3();
  let down = -1, px = 0, py = 0, wet: { x: number; y: number; t: number } | null = null;
  const onWater = (e: { clientX: number; clientY: number; timeStamp: number }): void => {
    if (score.m.look < .9) return; ray.setFromCamera(new T.Vector2(e.clientX / root.clientWidth * 2 - 1, 1 - e.clientY / root.clientHeight * 2), room.camera);
    if (!ray.ray.intersectPlane(plane, hit) || Math.hypot(hit.x, hit.y) > DISH.r - DISH.wall - .002) { wet = null; return; }
    const dt = wet ? Math.max(.004, (e.timeStamp - wet.t) / 1000) : 1; if (wet && Math.hypot(hit.x - wet.x, hit.y - wet.y) < .0012) return;
    score.touch(hit.x, hit.y, wet ? (hit.x - wet.x) / dt : 0, wet ? (hit.y - wet.y) / dt : 0, world); wet = { x: hit.x, y: hit.y, t: e.timeStamp };
  };
  const c = room.canvas;
  c.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; if (!ears.on && !muted) hear(true); touched++; down = e.pointerId; px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); root.classList.add('is-held'); score.grab(); wet = null; if (score.phase === 'run' || score.phase === 'calm') onWater(e); }, on);
  c.addEventListener('pointermove', (e) => { if (!e.isPrimary) return; const h = root.clientHeight; if (e.pointerId === down) score.move((e.clientX - px) / h, (e.clientY - py) / h); px = e.clientX; py = e.clientY; if (score.phase === 'run' || score.phase === 'calm') onWater(e); }, on);
  const up = (e: PointerEvent): void => { if (e.pointerId !== down) return; down = -1; wet = null; root.classList.remove('is-held'); score.release(); };
  c.addEventListener('pointerup', up, on); c.addEventListener('pointercancel', up, on); c.addEventListener('contextmenu', (e) => e.preventDefault(), on);
  /* a key held works as long as it is held; a key tapped does the whole step */
  let key = false, since = 0, tapped = '';
  addEventListener('keydown', (e) => { if (menu.open || why.open) return; if (e.key === 'Escape') { stop(true); menu.showModal(); } if (e.code === 'Space' || e.code === 'ArrowDown') { if (e.target instanceof HTMLButtonElement) return; e.preventDefault(); if (!key) since = e.timeStamp; key = true; if (!ears.on && !muted) hear(true); } }, on);
  addEventListener('keyup', (e) => { if (!key || e.code !== 'Space' && e.code !== 'ArrowDown') return; key = false; if (e.timeStamp - since < 350) tapped = score.phase; }, on);
  document.addEventListener('visibilitychange', () => { if (!menu.open && !why.open) ears.pause(document.hidden); }, on);

  function words(): void {
    const line = score.phase === 'cut' && score.m.cut > .6 || score.phase === 'run' && (score.since < 1.2 || score.since > 7) ? undefined : SAY[score.phase], text = line?.[1] ?? '';
    if (text === told) return; told = text; say.classList.toggle('is-on', !!line); if (line) say.innerHTML = line[0] + line[1];
  }
  function tick(dt: number): void {
    lived += dt; score.wide = root.clientWidth < root.clientHeight ? .044 : SHORE; if (tapped !== score.phase) tapped = ''; if (key || tapped) score.press(dt);
    /* long pictures are lived through in short steps, or the ball would jump */
    const n = Math.max(1, Math.ceil(dt * 90)); for (let i = 0; i < n; i++) score.step(dt / n, world);
    room.pool.step(dt); room.foam.step(dt, (x, y) => room.pool.height(x, y));
    const t = score.m.time, flick = 1 + .035 * Math.sin(t * 9.1) * Math.sin(t * 2.3) + .018 * Math.sin(t * 21.7);
    room.draw(score.m, flick); ears.follow(score.heat, score.m.ball?.x ?? 0); words();
    if (!ended && score.phase === 'calm') { ended = true; dispatchEvent(new CustomEvent('urok-konec', { detail: { v: 1, id: 'shchelochnye', done: true, sec: Math.round(lived), data: { kasaniy: touched } } })); }
  }
  tick(1 / 60);
  root.dataset.ready = 'true'; requestAnimationFrame(() => root.classList.add('is-lit'));
  if (capture) { Object.assign(window, { __alkali: { room, rest, tick, cues, get score() { return score; }, draw: (m: Partial<Moment>) => room.draw({ ...rest(), ...m }, 1) } }); return; }
  const loop = (now: number): void => {
    if (events.signal.aborted) return; requestAnimationFrame(loop);
    if (paused) return; const dt = room.begin(now); if (dt === null) return; tick(Math.min(dt, .05)); room.end();
  };
  requestAnimationFrame(loop);
  host.addEventListener('release', () => { events.abort(); ears.close(); room.dispose(); }, { once: true });
}
