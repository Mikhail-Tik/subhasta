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
import { sampleFrame } from './core/frame';
import { loadEra } from './core/load';
import { CARTRIDGES, DEFAULT_CARTRIDGE, GROUNDS } from './data/eras';
import rivers from './data/geo/rivers.json';
import type { EntityRef } from './core/links';
import type { LatLng } from './core/math';
import { startBench } from './field3d/bench';
import { readGrounds } from './field3d/ground';
import { FieldView } from './field3d/view';
import { planTactics } from './globe/field';
import { Arcs, pointUnder } from './globe/arcs';
import { Stage } from './globe/stage';
import { PALETTE } from './globe/tokens';
import { Altimeter } from './ui/altimeter';
import { FilmEntry } from './ui/entry';
import { FieldBar } from './ui/fieldbar';
import { mountLinks } from './ui/links';
import { mountPauses } from './ui/pause';
import { Room, routeOfHash } from './ui/room';
import { ScrollTrack } from './ui/scroll';
import { Shell } from './ui/shell';
import { mountTactics } from './ui/tactics';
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

  /* the battlefield: the film stands on the battle's day, the bar runs its hours */
  const narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  const onFields = new Set([...ix.battles.values()].flatMap((b) => b.units.map((u) => u.side)));
  const key = ix.pkg.factions.filter((f) => onFields.has(f.id)).map((f) => ({ name: f.label, colour: `#${PALETTE[f.color].toString(16).padStart(6, '0')}` }));
  /* the ground at 1:1: the same panel and hours, the globe waits while it draws */
  let ground: FieldView | null = null;
  /* 2.3 — the permanent link to a moment and its eyes on the ground: #ground-<battle>-<HHMM>-<eyes> (letters, digits and hyphens
     only, so it survives an artifact's link as well as the site's) */
  let eyes = '';
  /* the permanent link follows the minute at most twice a second: a film at a high pace turns the minute every frame, and a
     browser stops a page that rewrites its address too often */
  let linkAt = 0, linkLater = 0;
  const groundLink = (): void => {
    const b = stage.battle;
    if (!ground || !b) return;
    const now = performance.now();
    if (now - linkAt < 500) { if (!linkLater) linkLater = window.setTimeout(() => { linkLater = 0; groundLink(); }, 520 - (now - linkAt)); return; }
    linkAt = now;
    const t = ((Math.floor(fieldBar.value) % 1440) + 1440) % 1440;
    const h = `#ground-${b.id}-${String(Math.floor(t / 60)).padStart(2, '0')}${String(t % 60).padStart(2, '0')}${eyes ? `-${eyes}` : ''}`;
    if (location.hash !== h) { try { history.replaceState(null, '', h); } catch { /* a frame that refuses: the link stays as it was */ } }
  };
  /* the reading room's day follows the battle's: «В это же время» opens on the day the battle's clock stands on (a fight two
     days before, a retreat in the night after) — the film's own day for that date, its chapter and its scene */
  let roomDay = Number.NaN;
  const battleDay = (m: number): number => {
    const b = stage.battle;
    return b ? isoToJdn(b.date.start) + Math.floor(m / 1440) + (((m % 1440) + 1440) % 1440) / 1440 : Number.NaN;
  };
  const syncDay = (m: number): void => {
    const day = battleDay(m);
    if (Number.isNaN(day) || Math.floor(day) === Math.floor(roomDay)) return;
    roomDay = day;
    const t = ix.tOfDay(day);
    clock.scrubTo(t);
    room?.update(sampleFrame(ix, t));
  };
  const openSameTime = (m: number): void => {
    roomDay = Number.NaN;
    syncDay(m);
    room?.toggle(true, shell.synchronyButton, { kind: 'day' });
  };
  /** The ground at 1:1; `film`: the battle's film from its first phase once the ground is up. */
  const openGround = (film = false): void => {
    const b = stage.battle, m = b ? grounds.find((g) => g.battleId === b.id) : undefined;
    if (!b || !m || ground) return;
    ground = new FieldView({
      renderer: stage.renderer, host: shell.element, ix, battle: b, ground: m, textures: window.__CHRONO_TEX ?? 'tex/', minutes: fieldBar.value,
      onMinute: (mm) => fieldBar.setMinutes(mm), audio: window.__CHRONO_AUDIO ?? 'audio/',
      lesson: (on) => setLesson(on),
      phase: (dir) => stepPhase(dir),
      perspective: eyes || undefined,
      onPerspective: (id) => { eyes = id; groundLink(); },
      sameTime: (mm) => openSameTime(mm),
      inset: () => {
        if (!fieldBar.open) return { left: 0, bottom: 0 };
        const r = fieldBar.element.getBoundingClientRect();
        /* under «Тактика сверху» the field stands between the two panels */
        const t = tactics.open && !narrow.matches ? innerWidth - tactics.element.getBoundingClientRect().left + 12 : 0;
        return narrow.matches ? { left: 0, bottom: Math.max(0, innerHeight - r.top) } : { left: r.right + 12 - t, bottom: 0 };
      },
    });
    shell.element.classList.add('cg-on-ground');
    ground.setLesson(lesson);
    fieldBar.setView('ground');
    const g = ground;
    g.load().then(() => { if (ground !== g) return; if (tactics.open) g.setTactics(true); else if (film) g.setFilm(true, 'start'); }).catch((e: unknown) => { console.error(e); closeGround(); shell.stale(); });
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
    minutes: (m) => { stage.battleMinutes = m; ground?.setMinutes(m); tactics.update(m); groundLink(); syncDay(m); dirty = true; },
    leave: () => leaveField(),
    details: (id) => room?.go({ kind: 'battle', id }),
    touched,
    view: (mode) => { if (mode === 'ground') openGround(); else closeGround(); },
    folded: () => fitField(),
  });
  /* «Тактика сверху»: one layer for the plan and the ground, opened and closed by its own button (T, ×, Esc); a window with a
     strip of tabs takes `tactics.sheet()` instead */
  const tactics = mountTactics(shell.element, ix, {
    layer: (on) => {
      planTactics.on = on; ground?.setTactics(on);
      /* the plan keeps clear of the panel: beside it on a wide screen, above it on a narrow one */
      const r = on ? tactics.element.getBoundingClientRect() : null;
      if (!r) stage.setInset(0, 0); else if (narrow.matches) stage.setInset(0, Math.max(0, innerHeight - r.top)); else stage.setInset(Math.max(0, innerWidth - r.left + 12), 0);
      touched();
    },
    focus: (phase) => { planTactics.focus = phase; touched(); },
    seek: (m) => { fieldBar.setMinutes(m); touched(); },
  });
  /* the next or the previous phase the sources name: the keys and a presenter's remote on a battlefield */
  const stepPhase = (dir: 1 | -1): void => {
    const ms = fieldBar.phaseMinutes, now = fieldBar.value;
    const to = dir > 0 ? ms.find((m) => m > now) : [...ms].reverse().find((m) => m < now);
    if (to !== undefined) { fieldBar.setMinutes(to); touched(); }
  };
  const enterField = (id: string, time?: string): void => {
    const b = ix.battles.get(id);
    if (!b) return;
    stage.release();
    clock.scrubTo(ix.tOfDay(isoToJdn(b.date.start) + 0.5));
    const m = time ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) : undefined;
    closeGround();
    links.hide(); pauses.hide();   /* «Связи»: the plan's own panel takes the left edge */
    stage.setBattle(b, fieldBar.show(b, m, grounds.some((g) => g.battleId === b.id)));
    roomDay = Number.NaN; syncDay(fieldBar.value);
    tactics.set(b); tactics.update(fieldBar.value);
    shell.element.classList.add('cg-in-field');
    fitField();
    if (narrow.matches) room?.toggle(false);
    altimeter.set(stage.currentLevel, stage.following);
    dirty = true;
  };
  const leaveField = (): void => { tactics.set(null); closeGround(); stage.setBattle(null); fieldBar.hide(); shell.element.classList.remove('cg-in-field'); stage.setFieldInset(0, 0); roomDay = Number.NaN; dirty = true; };
  /* the plan takes the room the panel leaves: right of it on a wide screen, above it on a narrow one */
  const fitField = (): void => {
    if (!fieldBar.open) { stage.setFieldInset(0, 0); dirty = true; return; }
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

  /* ───── «Связи» and the questions between the scenes (ui/links.ts, ui/pause.ts, globe/arcs.ts): everything they need of the page
     is here — the tab in the dock is the coordinator's to wire (links.show / links.toggle / pauses.enabled) ───── */
  const arcs = new Arcs();
  stage.addLayer(arcs.group);
  const sideColour = (side?: string) => ix.pkg.factions.find((f) => f.id === side)?.color ?? 'parchment';
  /* to the other end of a tie, by the page's own transitions; `false`: the page took the screen, the panel closes */
  const seekDay = (day: number | undefined): void => {
    if (day === undefined || !Number.isFinite(day) || Math.floor(day) === Math.floor(clock.frame.day)) return;
    if (stage.battle) leaveField();
    stage.release(); clock.flyTo(ix.tOfDay(Math.floor(day) + 0.5)); dirty = true;
  };
  const links = mountLinks(shell.element, ix, {
    go: (to, link, e) => {
      const day = link.basis.from !== undefined && Number.isFinite(link.basis.from) ? link.basis.from : e.from;
      switch (to.kind) {
        case 'chapter': { const c = ix.chapters.find((x) => x.id === to.id); if (c) { if (stage.battle) leaveField(); stage.release(); clock.flyTo(c.timelineStart); dirty = true; } return true; }
        case 'battle': enterField(to.id); return false;
        case 'line': { const b = link.relation === 'line-of' ? ix.battles.get(link.basis.record.split('/')[1] ?? '') : undefined; if (b) { enterField(b.id, link.basis.note?.slice(0, 5)); return false; } return true; }
        case 'lesson': { const l = ix.pkg.lessons?.find((x) => x.id === to.id); if (l?.kind === 'ground' && l.battleId && grounds.some((g) => g.battleId === l.battleId)) { enterField(l.battleId, l.minute); openGround(); return false; } return true; }
        case 'person': { seekDay(day); const at = ix.personAt(to.id, day ?? clock.frame.day)?.at; if (at) stage.glance(at.lat, at.lng); dirty = true; return true; }
        case 'place': case 'node': case 'event': case 'fire': case 'region': seekDay(day); if (e.at) stage.glance(e.at.lat, e.at.lng); dirty = true; return true;
        default: return true;
      }
    },
    arcs: (from, list) => { arcs.set(from, list.map((a) => ({ lat: a.at.lat, lng: a.at.lng, color: a.to.kind === 'person' || a.to.kind === 'unit' ? sideColour(a.side) : a.to.kind === 'place' ? 'gold' : 'parchment' }))); dirty = true; },
    read: (ref) => { const r = ref.kind === 'node' ? { kind: 'doc' as const, id: ref.id } : ref.kind === 'person' || ref.kind === 'unit' || ref.kind === 'battle' || ref.kind === 'event' ? { kind: ref.kind, id: ref.id } : null; if (r) room?.go(r); },
    touched,
  }, {
    /* the thing of the moment: the leader the camera follows, the battle of this day, the scene's place, the chapter */
    subject: () => {
      const f = clock.frame, day = Math.floor(f.day);
      if (stage.following?.kind === 'person') return { kind: 'person', id: stage.following.id };
      const b = [...ix.battles.values()].find((x) => isoToJdn(x.date.start) <= day && day <= isoToJdn(x.date.end ?? x.date.start));
      if (b) return { kind: 'battle', id: b.id };
      return { kind: 'chapter', id: f.key.chapter.id };
    },
  });
  /* a touch on the globe as an answer: the point under the pointer on the unit sphere */
  let takeTouch: ((at: LatLng) => void) | null = null;
  shell.canvas.addEventListener('click', (ev) => {
    if (!takeTouch) return;
    const at = pointUnder(stage.camera, shell.canvas, ev.clientX, ev.clientY);
    if (at) takeTouch(at);
  });
  const pauses = mountPauses(shell.element, ix, {
    pause: () => { clock.pause(); dirty = true; },
    play: () => { clock.play(); dirty = true; },
    pickOnGlobe: (take) => { takeTouch = take; shell.element.classList.toggle('cg-pause-pick', !!take); },
    glance: (lat, lng) => { stage.glance(lat, lng); dirty = true; },
    mark: (from, to) => { arcs.set(from ?? to, to ? [{ lat: to.lat, lng: to.lng, color: 'gold' }] : []); dirty = true; },
    links: (ref) => links.show(ref),
    lesson: () => lesson,
    touched,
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
    /* 2.3 — a lesson on the ground: the battle at its hour, through the chosen eyes (the room closes, the ground opens) */
    ground: (id, time, who) => {
      closeGround(); room?.toggle(false);
      enterField(id);
      fieldBar.setMinutes(Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)));
      eyes = who; openGround();
    },
    textures: window.__CHRONO_TEX ?? 'tex/',
  });
  shell.sourcesButton.addEventListener('click', () => room?.toggle(true, shell.sourcesButton, { kind: 'index', what: 'textbook' }));
  /* the lesson: one switch for the film and the ground (H, the button, Esc to leave) */
  let lesson = false;
  function setLesson(on: boolean = !lesson): void {
    lesson = on;
    shell.element.classList.toggle('cg-lesson', on);
    shell.lessonButton.setAttribute('aria-pressed', String(on));
    stage.lesson = on;
    stage.measureLabels(); /* the names change size with the lesson: their boxes are measured again */
    if (on && room?.open) room.toggle(false);
    ground?.setLesson(on);
    shell.stale(); touched();
  }
  shell.lessonButton.addEventListener('click', () => setLesson());
  shell.lessonExit.addEventListener('click', () => setLesson(false));
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement | null)?.closest?.('input,textarea,select')) return;
    const k = e.key.toLowerCase();
    if (k === 'h' || k === 'р') { setLesson(); e.preventDefault(); }
    else if ((k === 'l' || k === 'д') && !stage.battle) { links.toggle(); e.preventDefault(); }
    else if (k === 'escape' && lesson) { setLesson(false); e.preventDefault(); }
    else if ((k === 'pagedown' || k === 'pageup') && stage.battle && !ground) { stepPhase(k === 'pagedown' ? 1 : -1); e.preventDefault(); }
  });
  shell.onQuote = (nodeId) => room?.openNode(nodeId);
  shell.extraKeep = () => {
    const boxes = [];
    const r = room?.rect;
    if (r) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height });
    for (const el of [altimeter.element, fieldBar.element, links.element, pauses.element]) {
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
  /* the doors into the film: «Смотреть фильм» from the beginning; in a chapter with a measured battlefield, down onto it and
     into the battle's own film */
  let wantPlay = false;
  const entry = new FilmEntry(shell.element, ix, new Set(grounds.filter((g) => g.door !== false).map((g) => g.battleId)), {
    watch: () => {
      if (stage.battle) leaveField();
      room?.toggle(false);
      stage.release();
      wantPlay = true;
      clock.flyTo(0);
      touched();
    },
    ground: (id) => {
      clock.pause(); room?.toggle(false);
      enterField(id);
      openGround(true);
      touched();
    },
  });
  shell.canvas.addEventListener('pointerdown', touched);
  addEventListener('resize', () => { stage.resize(); fitField(); dirty = true; });
  shell.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shell.fail('Графика была сброшена системой. Обновите страницу.'); });

  let chapter = -1, last = performance.now();
  const tick = (now: number): void => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!stage.ready || ground) return;
    /* «Смотреть фильм»: the flight back to the beginning first, then the film plays */
    if (wantPlay && !clock.busy) { wantPlay = false; clock.play(); dirty = true; }
    if (!dirty && !clock.busy && !stage.handActive && !stage.steering) return;
    dirty = false;
    const frame = clock.update(dt);
    shell.update(frame);
    entry.update(frame, clock.playing || wantPlay);
    room?.update(frame);
    links.update(frame.day); pauses.update(frame, clock.playing);
    timeline.update(frame, clock.playing);
    stage.draw(frame, dt, shell.keep());
    altimeter.height(stage.distanceKm);
    if (frame.chapterIndex !== chapter) {
      chapter = frame.chapterIndex;
      if (!room?.open) try { history.replaceState(null, '', `#${ix.chapters[chapter]!.id}`); } catch { /* a page that may not touch its address still plays */ }
    }
  };

  stage.load((done) => shell.progress(done)).then(() => {
    shell.update(clock.frame);
    room?.update(clock.frame);
    timeline.update(clock.frame, false);
    entry.update(clock.frame, false);
    shell.ready();
    if (deep) room?.go(deep);
    /* `#links-<kind>-<id>`: «Связи» of a thing of the cartridge */
    const wantLinks = /^#links-([a-z]+)-([a-z0-9-]+)$/.exec(location.hash);
    if (wantLinks) links.show({ kind: wantLinks[1], id: wantLinks[2] } as EntityRef);
    /* `#film-<battle>` (or `#film`): straight into a battle's film on its measured ground, from its first phase */
    const wantFilm = /^#film(?:-([a-z][a-z0-9]*))?$/.exec(location.hash);
    const f = wantFilm ? grounds.find((x) => !wantFilm[1] || x.battleId === wantFilm[1]) : undefined;
    if (f) { enterField(f.battleId); openGround(true); }
    /* `#ground` (or `#ground-<battle>`): straight onto a measured battlefield */
    const wantGround = /^#ground(?:-([a-z][a-z0-9]*))?(?:-(\d{4}))?(?:-([a-z]+))?$/.exec(location.hash);
    const g = wantGround ? grounds.find((x) => !wantGround[1] || x.battleId === wantGround[1]) : undefined;
    if (g) {
      enterField(g.battleId);
      const hm = wantGround![2];
      if (hm) fieldBar.setMinutes(Number(hm.slice(0, 2)) * 60 + Number(hm.slice(2)));
      eyes = wantGround![3] ?? '';
      openGround();
    }
    dirty = true;
  }).catch((e: unknown) => {
    console.error(e);
    shell.fail('Рельеф не загрузился. Проверьте соединение и обновите страницу.');
  });
  void document.fonts.ready.then(() => { stage.measureLabels(); dirty = true; });
  requestAnimationFrame(tick);

  /* for the measuring tools and for a curious console */
  window.__chrono = { ix, clock, stage, room, seek: (t: number): void => { clock.scrubTo(t); for (let i = 0; i < 200; i++) clock.update(0.05); dirty = true; }, field: enterField, leaveField,
    links, pauses, arcs, ground: () => ground, openGround, closeGround, tactics, minutes: (m: number) => fieldBar.setMinutes(m), sameTime: openSameTime };
}

/* `#bench`: the test bench of the soldiers' engine, in place of the film */
const host = document.getElementById('chrono');
if (location.hash === '#bench' && host) startBench(host);
else start();
