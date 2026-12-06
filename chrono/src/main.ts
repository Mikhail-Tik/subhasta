/* main.ts — the page: one cartridge, one clock, one loop.

   Each turn of the loop asks the clock for the frame of this moment and hands it to the stage (the picture), the titles, the
   timeline and the reading room. Two scrolls: a wheel or a swipe over the picture drives the film (Track A); the room scrolls by
   itself through everything the cartridge knows of the epoch (Track B). The viewer may also bring the camera down — to the theatre
   of war, to the ground, onto a battlefield — and follow a leader or a column. When nothing moves the page stops drawing. */
import './ui/styles/fonts.css';
import './ui/styles/film.css';
import './ui/styles/room.css';
import './ui/styles/depth.css';
import { isoToJdn } from './core/calendar';
import { Clock } from './core/clock';
import { loadEra } from './core/load';
import { CARTRIDGES, DEFAULT_CARTRIDGE, GROUNDS, LESSONS, LESSON_INSERTS } from './data/eras';
import rivers from './data/geo/rivers.json';
import { startBench } from './field3d/bench';
import { readGrounds } from './field3d/ground';
import { FieldView } from './field3d/view';
import { Stage } from './globe/stage';
import { PALETTE } from './globe/tokens';
import { Altimeter } from './ui/altimeter';
import { GuidedReading } from './ui/lesson';
import { FieldBar } from './ui/fieldbar';
import { Room, routeOfHash, sharedDayTime } from './ui/room';
import { ScrollTrack } from './ui/scroll';
import { Shell } from './ui/shell';
import { Timeline } from './ui/timeline';

declare global { interface Window { __CHRONO_TEX?: string; __CHRONO_AUDIO?: string; __CHRONO_ERA?: string; __chrono?: unknown } }

function start(): void {
  const host = document.getElementById('chrono');
  if (!host) return;
  const era = window.__CHRONO_ERA && CARTRIDGES[window.__CHRONO_ERA] ? window.__CHRONO_ERA : DEFAULT_CARTRIDGE;
  const ix = loadEra(CARTRIDGES[era]);
  const grounds = readGrounds(GROUNDS[era]);
  const shell = new Shell(host, ix);

  /* a link may name a chapter (…#borodino) or a page of the room (…#p-kutuzov) */
  const named = ix.chapters.find((c) => `#${c.id}` === location.hash);
  const deep = routeOfHash(location.hash);
  const clock = new Clock(ix, sharedDayTime(ix, deep) ?? named?.timelineStart ?? 0);

  let stage: Stage;
  let room: Room | null = null, scroll: ScrollTrack | null = null;
  let dirty = true;
  const textures = window.__CHRONO_TEX ?? 'tex/';
  const reading = LESSONS[era];
  const lesson = reading ? new GuidedReading(shell.element, ix, reading, textures + 'relief-4k.jpg', LESSON_INSERTS[era]) : null;
  if (lesson) {
    shell.sourcesButton.after(lesson.launcher());
    if (location.hash === lesson.hash) lesson.show();
  }
  const fail = (message: string): void => {
    lesson?.connect(null);
    shell.fail(message, lesson?.launcher());
  };
  const touched = (): void => { shell.touched(); dirty = true; };
  try {
    stage = new Stage(shell.canvas, ix, {
      textures, rivers, labels: shell.labels,
      pick: (regionId) => room?.openAt(regionId),
      swipe: (dy) => scroll?.drag(dy),
      swipeEnd: (velocity) => scroll?.dragEnd(velocity),
      pickFigure: (p) => room?.go(p.kind === 'person' ? { kind: 'person', id: p.id } : p.kind === 'unit' ? { kind: 'unit', id: p.id } : { kind: 'event', id: p.id }),
      pickBattleUnit: (u, b) => room?.go(u.unitId && ix.forces.has(u.unitId) ? { kind: 'unit', id: u.unitId } : { kind: 'battle', id: b.id }),
    });
  } catch (e) {
    console.error(e);
    fail('Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.');
    return;
  }

  /* the battlefield: the film stands on the battle's day, the bar runs its hours */
  const narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  const onFields = new Set([...ix.battles.values()].flatMap((b) => b.units.map((u) => u.side)));
  const key = ix.pkg.factions.filter((f) => onFields.has(f.id)).map((f) => ({ name: f.label, colour: `#${PALETTE[f.color].toString(16).padStart(6, '0')}` }));
  /* the ground at 1:1: the same panel and hours, the globe waits while it draws */
  let ground: FieldView | null = null;
  const openGround = (): void => {
    const b = stage.battle, m = b ? grounds.find((g) => g.battleId === b.id) : undefined;
    if (!b || !m || ground) return;
    ground = new FieldView({
      renderer: stage.renderer, host: shell.element, ix, battle: b, ground: m, textures: window.__CHRONO_TEX ?? 'tex/', minutes: fieldBar.value,
      onMinute: (mm) => fieldBar.setMinutes(mm), audio: window.__CHRONO_AUDIO ?? 'audio/',
      inset: () => {
        if (!fieldBar.open) return { left: 0, bottom: 0 };
        const r = fieldBar.element.getBoundingClientRect();
        return narrow.matches ? { left: 0, bottom: Math.max(0, innerHeight - r.top) } : { left: r.right + 12, bottom: 0 };
      },
    });
    shell.element.classList.add('cg-on-ground');
    fieldBar.setView('ground');
    ground.load().catch((e: unknown) => { console.error(e); closeGround(); shell.stale(); });
  };
  const closeGround = (): void => {
    if (!ground) return;
    ground.dispose();
    ground = null;
    shell.element.classList.remove('cg-on-ground');
    fieldBar.setView('plan');
    stage.resize();
    dirty = true;
  };
  const fieldBar = new FieldBar(shell.element, ix.dual, key, {
    minutes: (m) => { stage.battleMinutes = m; ground?.setMinutes(m); dirty = true; },
    leave: () => leaveField(),
    details: (id) => room?.go({ kind: 'battle', id }),
    touched,
    view: (mode) => { if (mode === 'ground') openGround(); else closeGround(); },
  });
  const enterField = (id: string, time?: string): void => {
    const b = ix.battles.get(id);
    if (!b) return;
    stage.release();
    clock.scrubTo(ix.tOfDay(isoToJdn(b.date.start) + 0.5));
    const m = time ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) : undefined;
    closeGround();
    stage.setBattle(b, fieldBar.show(b, m, grounds.some((g) => g.battleId === b.id)));
    shell.element.classList.add('cg-in-field');
    fitField();
    if (narrow.matches) room?.toggle(false);
    altimeter.set(stage.currentLevel, stage.following);
    dirty = true;
  };
  const leaveField = (): void => { closeGround(); stage.setBattle(null); fieldBar.hide(); shell.element.classList.remove('cg-in-field'); stage.setFieldInset(0, 0); dirty = true; };
  /* the plan takes the room the panel leaves: right of it on a wide screen, above it on a narrow one */
  const fitField = (): void => {
    if (!fieldBar.open) return;
    const r = fieldBar.element.getBoundingClientRect();
    if (narrow.matches) stage.setFieldInset(0, Math.max(0, innerHeight - r.top));
    else stage.setFieldInset(r.right + 12, 0);
    dirty = true;
  };

  const altimeter = new Altimeter(shell.element, ix, {
    level: (l) => { if (stage.battle) leaveField(); stage.setLevel(l); altimeter.set(l, stage.following); dirty = true; },
    follow: (t) => { if (stage.battle) leaveField(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); dirty = true; },
    touched,
    ...(grounds.length ? { ground: () => { enterField(grounds[0]!.battleId); openGround(); } } : {}),
  });

  room = new Room(shell.element, shell.synchronyButton, ix, {
    glance: (lat, lng) => stage.glance(lat, lng),
    inset: (right, bottom) => { stage.setInset(right, bottom); shell.stale(); },
    pins: (specs, active) => { stage.setPins(specs, active); stage.measureLabels(); },
    touched,
    seekDay: (day) => { if (stage.battle) leaveField(); stage.release(); clock.flyTo(ix.tOfDay(day)); dirty = true; },
    follow: (t) => { if (stage.battle) leaveField(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); if (narrow.matches) room?.toggle(false); dirty = true; },
    route: (pts) => { stage.setRoute(pts); dirty = true; },
    battle: (id, time) => enterField(id, time),
  });
  shell.sourcesButton.addEventListener('click', () => room?.toggle(true, shell.sourcesButton, { kind: 'index', what: 'home' }));
  shell.onQuote = (nodeId) => room?.openNode(nodeId);
  shell.extraKeep = () => {
    const boxes = [];
    const r = room?.rect;
    if (r) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height });
    for (const el of [altimeter.element, fieldBar.element]) {
      if (el.hidden) continue;
      const b = el.getBoundingClientRect();
      if (b.width) boxes.push({ x: b.left - 8, y: b.top - 6, w: b.width + 16, h: b.height + 12 });
    }
    return boxes;
  };
  scroll = new ScrollTrack(shell.element, ix, clock, { touched, release: () => stage.release(), zoom: (dy) => { stage.zoomBy(dy); dirty = true; } });
  const timeline = new Timeline(shell.timeline, ix, {
    scrub: (t) => { stage.release(); clock.scrubTo(t); },
    fly: (t) => { stage.release(); clock.flyTo(t); },
    step: (dir) => { stage.release(); clock.step(dir); },
    toggle: () => { stage.release(); clock.toggle(); },
    touched,
  });
  shell.canvas.addEventListener('pointerdown', touched);
  addEventListener('resize', () => { stage.resize(); fitField(); dirty = true; });
  shell.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('Графика была сброшена системой. Обновите страницу.'); });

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
    lesson?.positionMarker();
    altimeter.height(stage.distanceKm);
    if (frame.chapterIndex !== chapter) {
      chapter = frame.chapterIndex;
      if (!room?.open && !lesson?.open) try { history.replaceState(null, '', `#${ix.chapters[chapter]!.id}`); } catch { /* a page that may not touch its address still plays */ }
    }
  };

  stage.load((done) => shell.progress(done)).then(() => {
    shell.update(clock.frame);
    room?.update(clock.frame);
    timeline.update(clock.frame, false);
    shell.ready();
    lesson?.connect({
      project: (stop) => stage.projectPlace(stop.lat, stop.lng),
      visit: (stop) => {
        if (room?.open) room.toggle(false);
        if (stage.battle) leaveField();
        stage.setLevel('globe');
        altimeter.set(stage.currentLevel, stage.following);
        clock.pause();
        clock.flyTo(ix.tOfDay(isoToJdn(stop.date) + 0.5));
        stage.visit(stop.lat, stop.lng);
        dirty = true;
      },
      inset: (right, bottom) => { stage.setInset(right, bottom); dirty = true; },
      leave: () => {
        stage.release(); stage.setInset(0, 0); dirty = true;
        return ix.chapters.find((item) => clock.aim < item.timelineEnd)?.id ?? ix.chapters[ix.chapters.length - 1]!.id;
      },
    });
    const openAddress = (): void => {
      const route = routeOfHash(location.hash);
      const chapter = ix.chapters.find((c) => location.hash === `#${c.id}`);
      if (!route && !chapter) return;
      const time = sharedDayTime(ix, route) ?? chapter?.timelineStart;
      if (time !== undefined) {
        if (stage.battle) leaveField();
        stage.release();
        clock.restore(time);
        room?.update(clock.frame);
        dirty = true;
      }
      if (route) room?.go(route, false);
      else if (room?.open) room.toggle(false);
    };
    openAddress();
    addEventListener('hashchange', openAddress);
    /* `#ground` (or `#ground-<battle>`): straight onto a measured battlefield */
    const wantGround = /^#ground(?:-([\w-]+))?$/.exec(location.hash);
    const g = wantGround ? grounds.find((x) => !wantGround[1] || x.battleId === wantGround[1]) : undefined;
    if (g) { enterField(g.battleId); openGround(); }
    dirty = true;
  }).catch((e: unknown) => {
    console.error(e);
    fail('Рельеф не загрузился. Проверьте соединение и обновите страницу.');
  });
  void document.fonts.ready.then(() => { stage.measureLabels(); dirty = true; });
  requestAnimationFrame(tick);

  /* for the measuring tools and for a curious console */
  window.__chrono = { ix, clock, stage, room, seek: (t: number): void => { clock.scrubTo(t); for (let i = 0; i < 200; i++) clock.update(0.05); dirty = true; }, field: enterField, leaveField,
    ground: () => ground, openGround, closeGround, minutes: (m: number) => fieldBar.setMinutes(m) };
}

/* `#bench`: the test bench of the soldiers' engine, in place of the film */
const host = document.getElementById('chrono');
if (location.hash === '#bench' && host) startBench(host);
else start();
