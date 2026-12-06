/* main.ts — the page: one cartridge, one clock, one loop.

   Each turn of the loop asks the clock for the frame of this moment and hands it to the stage (the picture), the titles, the
   timeline and the reading room. Two scrolls: a wheel or a swipe over the picture drives the film (Track A); the room scrolls by
   itself through everything the cartridge knows of the epoch (Track B). The viewer may also bring the camera down — to the theatre
   of war, to the ground, onto a battlefield — and follow a leader or a column. When nothing moves the page stops drawing.

   The main window (ui/dock.ts): the scene — the globe, a battle's plan, its ground at 1:1 — keeps the whole screen; everything
   else is a tab in one strip at the top and opens one sheet over the scene; the battle's time is one strip at the foot. */
import './ui/styles/fonts.css';
import './ui/styles/film.css';
import './ui/styles/room.css';
import './ui/styles/depth.css';
import { isoToJdn } from './core/calendar';
import { Clock } from './core/clock';
import { loadEra } from './core/load';
import { CARTRIDGES, DEFAULT_CARTRIDGE, GROUNDS } from './data/eras';
import rivers from './data/geo/rivers.json';
import { startBench } from './field3d/bench';
import { readGrounds } from './field3d/ground';
import { FieldView } from './field3d/view';
import { Stage } from './globe/stage';
import { PALETTE } from './globe/tokens';
import { Altimeter } from './ui/altimeter';
import { Contents } from './ui/contents';
import { Dock, type PathStep } from './ui/dock';
import { FieldBar } from './ui/fieldbar';
import { Room, routeOfHash, type Route } from './ui/room';
import { ScrollTrack } from './ui/scroll';
import { Shell } from './ui/shell';
import { Timeline } from './ui/timeline';
import './ui/styles/dock.css';

declare global { interface Window { __CHRONO_TEX?: string; __CHRONO_AUDIO?: string; __CHRONO_ERA?: string; __chrono?: unknown } }

const minutesOf = (hhmm: string): number => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(-2));

function start(): void {
  const host = document.getElementById('chrono');
  if (!host) return;
  const era = window.__CHRONO_ERA && CARTRIDGES[window.__CHRONO_ERA] ? window.__CHRONO_ERA : DEFAULT_CARTRIDGE;
  const ix = loadEra(CARTRIDGES[era]);
  const grounds = readGrounds(GROUNDS[era]);
  const shell = new Shell(host, ix);
  const dock = new Dock(shell.element, shell.path, shell.tabs);

  /* a link may name a chapter (…#borodino) or a page of the room (…#p-kutuzov) */
  const named = ix.chapters.find((c) => `#${c.id}` === location.hash);
  const deep = routeOfHash(location.hash);
  const clock = new Clock(ix, named ? named.timelineStart : 0);

  let stage: Stage;
  let room: Room | null = null, scroll: ScrollTrack | null = null;
  let dirty = true;
  const touched = (): void => { shell.touched(); dirty = true; };
  try {
    stage = new Stage(shell.canvas, ix, {
      textures: window.__CHRONO_TEX ?? 'tex/', rivers, labels: shell.labels,
      pick: (regionId) => room?.openAt(regionId),
      swipe: (dy) => scroll?.drag(dy),
      swipeEnd: (velocity) => scroll?.dragEnd(velocity),
      pickFigure: (p) => room?.go(p.kind === 'person' ? { kind: 'person', id: p.id } : p.kind === 'unit' ? { kind: 'unit', id: p.id } : { kind: 'event', id: p.id }),
      pickBattleUnit: (u, b) => room?.go(u.unitId && ix.forces.has(u.unitId) ? { kind: 'unit', id: u.unitId } : { kind: 'battle', id: b.id }),
    });
  } catch (e) {
    console.error(e);
    shell.fail('Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.');
    return;
  }

  /* the battlefield: the film stands on the battle's day, the strip at the foot runs its hours */
  const narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  const onFields = new Set([...ix.battles.values()].flatMap((b) => b.units.map((u) => u.side)));
  const key = ix.pkg.factions.filter((f) => onFields.has(f.id)).map((f) => ({ name: f.label, colour: `#${PALETTE[f.color].toString(16).padStart(6, '0')}` }));
  /* the ground at 1:1: the same strip of hours, the globe waits while it draws */
  let ground: FieldView | null = null;
  const hasGround = (id: string): boolean => grounds.some((g) => g.battleId === id);
  /* 2.3 — the permanent link to a moment and its eyes on the ground: #ground-<battle>-<HHMM>-<eyes> (letters, digits and hyphens
     only, so it survives an artifact's link as well as the site's); a battle's plan: #plan-<battle> */
  let eyes = '';
  const relink = (h: string): void => { if (location.hash !== h) { try { history.replaceState(null, '', h); } catch { /* a frame that refuses: the link stays as it was */ } } };
  const groundLink = (): void => {
    const b = stage.battle;
    if (!ground || !b) return;
    const t = ((Math.floor(fieldBar.value) % 1440) + 1440) % 1440;
    relink(`#ground-${b.id}-${String(Math.floor(t / 60)).padStart(2, '0')}${String(t % 60).padStart(2, '0')}${eyes ? `-${eyes}` : ''}`);
  };

  /* what the sheet and the strips cover of the picture: the scene's centre moves into the rest (it still fills the screen) */
  let insets = { left: 0, right: 0, bottom: 0 };
  const measure = (): void => {
    const s = dock.size, ts = fieldBar.strip.getBoundingClientRect();
    const strip = ts.height ? Math.max(0, innerHeight - ts.top) : 0;
    insets = !s ? { left: 0, right: 0, bottom: strip } : s.side ? { left: 0, right: s.w, bottom: strip } : { left: 0, right: 0, bottom: Math.max(strip, s.h) };
    stage.setFieldInset(0, strip);
    stage.setInset(s?.side ? s.w : 0, s && !s.side ? s.h : 0);
    shell.stale(); dirty = true;
  };
  const remeasure = (): void => { requestAnimationFrame(measure); };
  dock.onLayout = remeasure;

  /* where the eye is, in the strip: each step back is a button; a battle with measured ground offers its two views as a switch */
  const setPath = (): void => {
    const b = stage.battle, steps: PathStep[] = [];
    if (b) {
      steps.push({ label: 'Глобус', go: () => leaveField(), keep: true }, { label: b.name });
      if (hasGround(b.id)) steps.push({ label: 'План', pressed: !ground, go: () => { closeGround(); touched(); } }, { label: 'Земля 1:1', pressed: !!ground, go: () => { openGround(); touched(); } });
      else steps.push({ label: 'План', pressed: true }, { label: 'Земля 1:1', pressed: false, wip: 'Земля 1:1 для этого сражения — в работе: пока есть план по часам' });
    }
    dock.setPath(steps, shell.home ?? undefined);
  };
  const refresh = (): void => { setPath(); dock.refresh(); remeasure(); };

  const openGround = (): void => {
    const b = stage.battle, m = b ? grounds.find((g) => g.battleId === b.id) : undefined;
    if (!b || !m || ground) return;
    dock.close();
    /* ▶ on the strip plays the ground's own clock (it runs in real time from the start) */
    fieldBar.setLive({ toggle: () => ground?.toggleLive() });
    ground = new FieldView({
      renderer: stage.renderer, host: shell.element, ix, battle: b, ground: m, textures: window.__CHRONO_TEX ?? 'tex/', minutes: fieldBar.value,
      onMinute: (mm) => fieldBar.setMinutes(mm), audio: window.__CHRONO_AUDIO ?? 'audio/',
      lesson: (on) => setLesson(on),
      phase: (dir) => stepPhase(dir),
      perspective: eyes || undefined,
      onPerspective: (id) => { eyes = id; groundLink(); },
      inset: () => insets,
      strip: fieldBar.slot, seconds: fieldBar.seconds, tools: shell.tools,
      playing: (on) => fieldBar.showPlaying(on),
      sheet: (open) => { if (open) dock.open('pick'); else if (dock.current === 'pick') dock.close(); },
      onClean: (on) => { if (on) dock.close(); remeasure(); },
    });
    shell.element.classList.add('cg-on-ground');
    ground.setLesson(lesson);
    refresh();
    const g = ground;
    g.load().then(() => {
      if (ground !== g) return;
      /* its sheets, framed by the dock while the ground is open; none of them opens by itself */
      const p = g.panels;
      dock.add({ id: 'view', label: 'Вид и слои', order: 40, panel: p.card, shown: () => !!ground, hint: 'Куда смотреть, слои, мерка, качество картинки, воздух этого часа' });
      dock.add({ id: 'pick', label: 'Запись', order: 70, panel: p.pick, transient: true, close: () => ground?.unpick() });
      if (p.lesson) dock.add({ id: 'ground-lesson', label: 'Урок', order: 20, panel: p.lesson, shown: () => !!ground, hint: 'Урок на земле: чьими глазами, что видно отсюда, что скрыто, что знали только из донесений' });
      refresh();
    }).catch((e: unknown) => { console.error(e); closeGround(); shell.stale(); });
  };
  const closeGround = (): void => {
    if (!ground) return;
    for (const id of ['view', 'pick', 'ground-lesson']) dock.remove(id);
    fieldBar.setLive(null);
    ground.dispose();
    ground = null;
    shell.element.classList.remove('cg-on-ground');
    if (stage.battle) relink(`#plan-${stage.battle.id}`);
    stage.resize();
    refresh();
    dirty = true;
  };
  const fieldBar = new FieldBar(shell.element, ix.dual, key, {
    minutes: (m) => { stage.battleMinutes = m; ground?.setMinutes(m); groundLink(); dirty = true; },
    details: (id) => room?.go({ kind: 'battle', id }),
    touched,
    phases: () => dock.open('hours'),
  });
  /* the next or the previous phase the sources name: the keys and a presenter's remote on a battlefield */
  const stepPhase = (dir: 1 | -1): void => { fieldBar.step(dir); touched(); };
  const enterField = (id: string, time?: string): void => {
    const b = ix.battles.get(id);
    if (!b) return;
    stage.release();
    clock.scrubTo(ix.tOfDay(isoToJdn(b.date.start) + 0.5));
    closeGround();
    /* the scene first: whatever sheet was open gives way to the battle */
    dock.close();
    stage.setBattle(b, fieldBar.show(b, time ? minutesOf(time) : undefined));
    shell.element.classList.add('cg-in-field');
    altimeter.set(stage.currentLevel, stage.following);
    relink(`#plan-${b.id}`);
    refresh();
    dirty = true;
  };
  const leaveField = (): void => {
    closeGround(); stage.setBattle(null); fieldBar.hide(); shell.element.classList.remove('cg-in-field');
    const c = ix.chapters[clock.frame.chapterIndex];
    if (c) relink(`#${c.id}`);
    refresh(); dirty = true;
  };

  const altimeter = new Altimeter(shell.element, ix, {
    level: (l) => { if (stage.battle) leaveField(); stage.setLevel(l); altimeter.set(l, stage.following); dirty = true; },
    follow: (t) => { if (stage.battle) leaveField(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); dirty = true; },
    touched,
    ...(grounds.length ? { ground: () => { enterField(grounds[0]!.battleId); openGround(); } } : {}),
  });

  /* ───────── the tabs of the main window ───────── */
  const contents = new Contents(ix, grounds.map((g) => ({ battleId: g.battleId, name: g.name })), {
    chapter: (i) => { dock.close(); if (stage.battle) leaveField(); stage.release(); clock.flyTo(ix.chapters[i]!.timelineStart); touched(); },
    plan: (id) => { enterField(id); touched(); },
    ground: (id, who, time) => { enterField(id, time); eyes = who ?? ''; openGround(); touched(); },
    lessons: () => dock.open('lessons'),
  });
  dock.add({ id: 'contents', label: 'Что посмотреть', order: 10, panel: contents.element, hint: 'Главы фильма, поля по часам, земля 1:1, уроки — и как управлять камерой',
    open: () => contents.render({ chapter: clock.frame.chapterIndex, battle: stage.battle?.id ?? null, ground: !!ground }) });
  /* the reading room is one sheet with three doors: the lessons' shelf, the moment's documents, the library */
  const roomSheet = (id: string, route: Route): (() => void) => () => room?.toggle(true, dock.button(id) ?? undefined, route);
  dock.add({ id: 'lessons', label: 'Урок', order: 20, panel: () => room?.element, room: true, shown: () => !ground?.panels.lesson,
    hint: 'Уроки за три минуты: вид с земли, другой взгляд в тот же час, оригинал, вывод учеников',
    open: roomSheet('lessons', { kind: 'index', what: 'lessons' }), close: () => room?.toggle(false) });
  dock.add({ id: 'hours', label: 'Часы боя', order: 30, panel: fieldBar.element, shown: () => fieldBar.active, hint: 'Фаза этого часа, все фазы по часам, ключ плана',
    open: () => requestAnimationFrame(() => fieldBar.reveal()) });
  dock.add({ id: 'sync', label: 'В это же время', order: 50, panel: () => room?.element, room: true,
    hint: 'Что ещё происходило в этот момент: документы, свидетели, отклики со всех мест (клавиша S)',
    open: roomSheet('sync', { kind: 'day' }), close: () => room?.toggle(false) });
  dock.add({ id: 'library', label: 'Библиотека', order: 60, panel: () => room?.element, room: true,
    hint: 'Читальный зал: учебник, статьи, архив, атлас эпохи',
    open: roomSheet('library', { kind: 'index', what: 'textbook' }), close: () => room?.toggle(false) });

  room = new Room(shell.element, dock.button('sync')!, ix, {
    glance: (lat, lng) => stage.glance(lat, lng),
    inset: () => remeasure(),
    pins: (specs, active) => { stage.setPins(specs, active); stage.measureLabels(); },
    touched,
    seekDay: (day) => { if (stage.battle) leaveField(); stage.release(); clock.flyTo(ix.tOfDay(day)); dirty = true; },
    follow: (t) => { if (stage.battle) leaveField(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); if (narrow.matches) dock.close(); dirty = true; },
    route: (pts) => { stage.setRoute(pts); dirty = true; },
    battle: (id, time) => enterField(id, time),
    /* 2.3 — a lesson on the ground: the battle at its hour, through the chosen eyes (the room closes, the ground opens) */
    ground: (id, time, who) => {
      closeGround(); dock.close();
      enterField(id, time);
      eyes = who; openGround();
    },
    textures: window.__CHRONO_TEX ?? 'tex/',
  });
  /* the room opened by itself (a pin, a link, its key) or turned to another page: the strip marks the door it stands behind */
  room.onState = (open, r) => dock.mark(!open ? null : r.kind === 'day' ? 'sync' : r.kind === 'index' && r.what === 'lessons' && !ground?.panels.lesson ? 'lessons' : 'library');

  /* the projector: one switch for the film and the ground (H, the button, Esc to leave) */
  let lesson = false;
  function setLesson(on: boolean = !lesson): void {
    lesson = on;
    shell.element.classList.toggle('cg-lesson', on);
    shell.lessonButton.setAttribute('aria-pressed', String(on));
    stage.lesson = on;
    stage.measureLabels(); /* the names change size with the lesson: their boxes are measured again */
    if (on) dock.close();
    ground?.setLesson(on);
    remeasure();
    shell.stale(); touched();
  }
  shell.lessonButton.addEventListener('click', () => setLesson());
  shell.lessonExit.addEventListener('click', () => setLesson(false));
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement | null)?.closest?.('input,textarea,select')) return;
    const k = e.key.toLowerCase();
    if (k === 'h' || k === 'р') { setLesson(); e.preventDefault(); }
    else if (k === 'escape' && lesson) { setLesson(false); e.preventDefault(); }
    else if ((k === 'pagedown' || k === 'pageup') && stage.battle && !ground) { stepPhase(k === 'pagedown' ? 1 : -1); e.preventDefault(); }
  });
  shell.onQuote = (nodeId) => room?.openNode(nodeId);
  shell.extraKeep = () => {
    const boxes = [];
    const r = dock.rect;
    if (r) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height });
    for (const el of [altimeter.element, fieldBar.strip]) {
      if (el.hidden) continue;
      const b = el.getBoundingClientRect();
      if (b.width) boxes.push({ x: b.left - 8, y: b.top - 6, w: b.width + 16, h: b.height + 12 });
    }
    return boxes;
  };
  scroll = new ScrollTrack(shell.element, ix, clock, {
    touched, release: () => stage.release(), zoom: (dy) => { stage.zoomBy(dy); dirty = true; },
    /* over a battle's plan the wheel brings the plan nearer: the film stands on the battle's day */
    field: () => !!stage.battle,
  });
  const timeline = new Timeline(shell.timeline, ix, {
    scrub: (t) => { stage.release(); clock.scrubTo(t); },
    fly: (t) => { stage.release(); clock.flyTo(t); },
    step: (dir) => { stage.release(); clock.step(dir); },
    toggle: () => { stage.release(); clock.toggle(); },
    touched,
  });
  shell.canvas.addEventListener('pointerdown', touched);
  addEventListener('resize', () => { stage.resize(); remeasure(); dirty = true; });
  shell.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shell.fail('Графика была сброшена системой. Обновите страницу.'); });

  let chapter = -1, last = performance.now();
  const tick = (now: number): void => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!stage.ready || ground) return;
    if (!dirty && !clock.busy && !stage.handActive && !stage.steering) return;
    dirty = false;
    const frame = clock.update(dt);
    shell.update(frame);
    room?.update(frame);
    timeline.update(frame, clock.playing);
    stage.draw(frame, dt, shell.keep());
    altimeter.height(stage.distanceKm);
    if (frame.chapterIndex !== chapter) {
      chapter = frame.chapterIndex;
      if (!room?.open && !stage.battle) relink(`#${ix.chapters[chapter]!.id}`);
    }
  };

  setPath();
  stage.load((done) => shell.progress(done)).then(() => {
    shell.update(clock.frame);
    room?.update(clock.frame);
    timeline.update(clock.frame, false);
    shell.ready();
    if (deep) room?.go(deep);
    /* `#ground` (or `#ground-<battle>-<HHMM>-<eyes>`): straight onto a measured battlefield; `#plan-<battle>`: onto its plan */
    const wantGround = /^#ground(?:-([a-z][a-z0-9]*))?(?:-(\d{4}))?(?:-([a-z]+))?$/.exec(location.hash);
    const wantPlan = /^#plan-([a-z][a-z0-9]*)(?:-(\d{4}))?$/.exec(location.hash);
    const g = wantGround ? grounds.find((x) => !wantGround[1] || x.battleId === wantGround[1]) : undefined;
    if (g) {
      const hm = wantGround![2];
      enterField(g.battleId, hm);
      eyes = wantGround![3] ?? '';
      openGround();
    } else if (wantPlan && ix.battles.has(wantPlan[1]!)) enterField(wantPlan[1]!, wantPlan[2]);
    dirty = true;
  }).catch((e: unknown) => {
    console.error(e);
    shell.fail('Рельеф не загрузился. Проверьте соединение и обновите страницу.');
  });
  void document.fonts.ready.then(() => { stage.measureLabels(); remeasure(); dirty = true; });
  requestAnimationFrame(tick);

  /* for the measuring tools and for a curious console */
  window.__chrono = { ix, clock, stage, room, dock, seek: (t: number): void => { clock.scrubTo(t); for (let i = 0; i < 200; i++) clock.update(0.05); dirty = true; }, field: enterField, leaveField,
    ground: () => ground, openGround, closeGround, minutes: (m: number) => fieldBar.setMinutes(m) };
}

/* `#bench`: the test bench of the soldiers' engine, in place of the film */
const host = document.getElementById('chrono');
if (location.hash === '#bench' && host) startBench(host);
else start();
