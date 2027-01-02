/* main.ts — the page: one cartridge, one clock, one loop.

   Each turn of the loop asks the clock for the frame of this moment and hands it to the stage (the picture), the titles, the
   timeline and the reading room. Two scrolls: a wheel or a swipe over the picture drives the film (Track A); the room scrolls by
   itself through everything the cartridge knows of the epoch (Track B). The viewer may also bring the camera down — to the theatre
   of war, to the ground, onto a battlefield — and follow a leader or a column. When nothing moves the page stops drawing.

   The main window (ui/dock.ts): the scene — the globe, a battle's plan, its ground at 1:1 — keeps the whole screen; everything
   else is a tab in one strip at the top and opens one sheet over the scene; the battle's time is one strip at the foot. «Облёт»
   hands the globe's camera to the viewer (globe/stage.ts): the places with something to see are marked, and a touch opens a
   small card there. */
import { openingWords } from './core/opening';
import './ui/styles/fonts.css';
import './ui/styles/film.css';
import './ui/styles/depth.css';
import { formatDual, formatDualDay, isoToJdn, jdnToGregorian, jdnToIso } from './core/calendar';
import type { DayStory } from './data/eras/1812/daystory';
import { Clock } from './core/clock';
import { type Frame, sampleFrame } from './core/frame';
import { dayOfDate, menAt, progressAt, type EraIndex } from './core/era';
import { openEra } from './core/load';
import { type EraCore, joinShelf, SHELF_NAMES, type Shelf, type ShelfName } from './core/shelves';
import { FINDS } from './data/eras/page';
import { groundAddress, readGroundAddress } from './core/groundAddress';
import { readAddress, readPlace } from './core/address';
import { onComparisonDay, comparisonMinute } from './core/comparison';
import { isBattle } from './ui/battles';
import type { europe as Europe } from './ui/europe';
import { groundSwitcher } from './ui/groundSwitcher';
import { openSubjects, subjectOf } from './subjects/list';
import type { Subjects } from './subjects';
import type { PinSpec } from './globe/pins';
import type { GroundRoute } from './data/eras';
import type { RoomScene } from './types/sandbox';
import { ROOM_SCENES } from './data/eras/timemachine';
import { Latest } from './field3d/shared/latest';
import { clipOf, doorAt, doorDistance, doorsOf, neighboursOf, type Door } from './field3d/shared/doors';
import ERAS from 'virtual:chrono-eras';
import type { See } from './core/fieldpauses';
import type { FindsLayer } from './ui/finds';
import type { EntityRef } from './core/links';
import { llToVec, type LatLng } from './core/math';
import { sameTimeOf } from './core/sametime';
import { readGrounds } from './field3d/manifest';
import type { FieldView } from './field3d/atlasView';
import type { Spot } from './globe/spots';
import { planTactics } from './globe/plantactics';
import { Arcs, pointUnder } from './globe/arcs';
import { Stage } from './globe/stage';
import { FrameGate } from './field3d/shared/frameGate';
import { PALETTE } from './globe/tokens';
import { type RiverData, riversOf } from './globe/riverpack';
import { Altimeter } from './ui/altimeter';
import { Descent, type Stop, type StopText } from './ui/descent';
import { LADDERS, ladderRungs, ladderWords, type LadderSpec } from './ui/ladders';
import { rulesOn } from './core/shelves';
import type { Contents } from './ui/contents';
import { loadScenes, type SceneRecord } from './core/scenes';
import { loadPictures, picturesOf, titleOf } from './core/pictures';
import type { PictureViewer } from './ui/pictures';
import { sceneArtIndex, sceneIdOf } from './ui/sceneart';
import { hereDoor, hereTitle, type HereRoute } from './ui/here';
import { epochHref, otherEpochs } from './ui/epochs';
import type { Pose } from './field3d/sceneshot';
import type { SceneStage } from './field3d/scene';
import type { ScenePanel } from './ui/scene';
import { Dock, type PathStep } from './ui/dock';
import { FilmEntry } from './ui/entry';
import { FieldBar } from './ui/fieldbar';
import { roman } from './ui/format';
import type { LinksPanel } from './ui/links';
import type { PausePanel } from './ui/pause';
import type { Room } from './ui/room';
import { pinsOf, routeOfHash, type Route } from './ui/roomdoor';
import { SameTimeRibbon } from './ui/sametime';
import { ScrollTrack } from './ui/scroll';
import { SOURCE_EVENT, type SourceNote, SourceSheet } from './ui/source';
import { Shell } from './ui/shell';
import type { TacticsPanel } from './ui/tactics';
import { Timeline } from './ui/timeline';
import './ui/styles/dock.css';
import './ui/styles/knowledge.css';
import './ui/styles/descent.css';
import { fetchRetry } from './core/retry';
import { drawNow } from './field3d/shared/quality';
import { lessonWanted } from './lesson/wake';
import type { Lessons } from './lesson';
import type { LessonHost } from './lesson/host';

declare global { interface Window { __CHRONO_TEX?: string; __CHRONO_AUDIO?: string; __CHRONO_ERA?: string; __chrono?: unknown } }

const minutesOf = (hhmm: string): number => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(-2));

/* What each view reads of the cartridge's shelves (core/shelves.ts) before it is drawn: a battle's plan its records by the hour and
   the people at its headquarters; the ground at 1:1 everything its figures wear and carry and its lessons; the questions between
   the scenes the roads and the documents. The film on the globe reads none: its core and inventory are in from the first frame. */
const FIELD_SHELVES: ShelfName[] = ['battles', 'people'];
const GROUND_SHELVES: ShelfName[] = ['battles', 'people', 'army', 'lessons'];
const PAUSE_SHELVES: ShelfName[] = ['people', 'synchrony', 'lessons'];   // the chapters' own questions stand on «lessons» (core/shelves.ts CHAPTER_SHELVES)

function start(ix: EraIndex, core: EraCore, era: string, rivers: RiverData): void {
  const host = document.getElementById('chrono');
  if (!host) return;
  const grounds = readGrounds(core.grounds);
  const shell = new Shell(host, ix);
  const dock = new Dock(shell.element, shell.path, shell.tabs);

  /* a link may name a chapter (…#borodino) or a page of the room (…#p-kutuzov) */
  const named = ix.chapters.find((c) => `#${c.id}` === location.hash);
  const initialHash = location.hash;
  const deep = routeOfHash(initialHash);
  const clock = new Clock(ix, named ? named.timelineStart : 0);

  let stage: Stage;
  let room: Room | null = null, scroll: ScrollTrack | null = null;
  let dirty = true;
  const touched = (): void => { shell.touched(); dirty = true; };
  try {
    stage = new Stage(shell.canvas, ix, {
      textures: window.__CHRONO_TEX ?? 'tex/', rivers, labels: shell.labels,
      /* a pin of the time machine opens its 1:1 scene; a region's pin, the reading room */
      pick: (regionId) => (regionId.startsWith('tm:') ? void (location.hash = '#ground-' + regionId.slice(3)) : withRoom((r) => r.openAt(regionId))),
      redraw: () => { dirty = true; },
      swipe: (dy) => scroll?.drag(dy),
      swipeEnd: (velocity) => scroll?.dragEnd(velocity),
      pickFigure: (p) => { if (p.kind === 'here') { hereGo(); return; } if (p.kind === 'scene') { openScene(p.id); return; } if (p.kind === 'moment') { const e = ix.chronicle.find((x) => x.id === p.id); if (e) seekDay(dayOfDate(e.date)); return; } withRoom((r) => r.go(p.kind === 'person' ? { kind: 'person', id: p.id } : p.kind === 'unit' ? { kind: 'unit', id: p.id } : { kind: 'event', id: p.id })); },
      pickBattleUnit: (u, b) => { ix.need('army').then(() => withRoom((r) => r.go(u.unitId && ix.forces.has(u.unitId) ? { kind: 'unit', id: u.unitId } : { kind: 'battle', id: b.id })), () => {}); },
      spot: (s) => openSpot(s),
      tap: () => closeSpot(),
    });
  } catch (e) {
    console.error(e);
    shell.fail('Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.');
    return;
  }

  /* the battlefield: the film stands on the battle's day, the strip at the foot runs its hours */
  const narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  const onFields = new Set([...ix.fields.values()].flatMap((b) => b.sides));
  const key = ix.pkg.factions.filter((f) => onFields.has(f.id)).map((f) => ({ name: f.label, colour: `#${PALETTE[f.color].toString(16).padStart(6, '0')}` }));
  /* the ground at 1:1: the same strip of hours, the globe waits while it draws */
  let ground: FieldView | null = null;
  /* a scene that takes the whole stage with its own engine: the Paris pilot or a 1:1 scene of the time machine (field3d/room) */
  type Standalone = (ReturnType<typeof import('./field3d/pilot').mountParis> & { kind?: undefined; address?: undefined })
    | ReturnType<typeof import('./field3d/room').mountRoom>;
  let paris: Standalone | null = null, standaloneId = '';
  /** the 1:1 scene on the screen as its data has it (its spaces and their doors): the lesson's door by the eye (U-18) */
  let roomData: RoomScene | null = null;
  /* the film of a battle or a town plays on the ground: one strip, the film's own (the hours and the view wait) */
  let filming = false;
  const hasGround = (id: string): boolean => grounds.some((g) => g.battleId === id);
  /* 2.3 — the permanent link to a moment and its eyes on the ground: #ground-<battle>-<HHMM>-<eyes> (letters, digits and hyphens
     only, so it survives an artifact's link as well as the site's); a battle's plan: #plan-<battle> */
  let eyes = '', comparing = '';
  /** the minute a battle's plan opened at (B-61): the ground opened from it untouched comes in at the place's own hour */
  let planAt: { id: string; m: number } | null = null;
  const relink = (h: string): void => { if (location.hash !== h) { try { history.replaceState(null, '', h); } catch { /* a frame that refuses: the link stays as it was */ } } };
  /* the permanent link follows the minute at most twice a second: a film at a high pace turns the minute every frame, and a
     browser stops a page that rewrites its address too often */
  let linkAt = 0, linkLater = 0;
  const groundLink = (): void => {
    const b = stage.battle;
    if (!ground || !b || guide.reading || filming) return;
    if (comparing === b.id) { relink('#day-' + b.id); return; }
    const now = performance.now();
    if (now - linkAt < 500) { if (!linkLater) linkLater = window.setTimeout(() => { linkLater = 0; groundLink(); }, 520 - (now - linkAt)); return; }
    linkAt = now;
    // Keep a multi-year landing bookmark on its registered day. The
    // legacy four-digit suffix stores only a time of day.
    const arrival = routes.find(route => route.id === b.id)?.arrival;
    if (arrival &&
      Math.floor(fieldBar.value / 1440) === isoToJdn(arrival.date) - isoToJdn(b.date.start) &&
      Math.floor(fieldBar.value) % 1440 === minutesOf(arrival.time) && !eyes) {
      relink(`#ground-${b.id}`);
      return;
    }
    relink(groundAddress(b, fieldBar.value, eyes));
  };

  /* what the sheet and the strips cover of the picture: the scene's centre moves into the rest (it still fills the screen) */
  let insets = { left: 0, right: 0, bottom: 0 };
  const measure = (): void => {
    const s = dock.size, ts = fieldBar.strip.getBoundingClientRect();
    const strip = ts.height ? Math.max(0, innerHeight - ts.top) : 0;
    insets = !s ? { left: 0, right: 0, bottom: strip } : s.side ? { left: 0, right: s.w, bottom: strip } : { left: 0, right: 0, bottom: Math.max(strip, s.h) };
    stage.setFieldInset(0, strip);
    const top = s && !s.side ? Math.max(0, shell.top.getBoundingClientRect().bottom) : 0;
    stage.setInset(s?.side ? s.w : 0, s && !s.side ? Math.max(strip, s.h) : 0, top);
    shell.stale(); dirty = true;
  };
  // A tab change can ask through the dock, the strip and refresh in one
  // turn. Read the finished layout just once, after all three have written.
  let measureQueued = false;
  const readInsets = (): void => {
    measureQueued = false;
    measure();
  };
  // Mounting the field writes the strip, dock and all the panels at once.
  // Read their boxes after the browser has laid them out. The root has a
  // box even if the strip is hidden. Re-observe once per requested change.
  const fieldLayout = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((_, observer) => {
    observer.disconnect();
    readInsets();
  });
  const remeasure = (): void => {
    if (measureQueued) return;
    measureQueued = true;
    // Opening the ground also refreshes the plan before FieldView exists.
    if ((ground || stage.battle) && fieldLayout) fieldLayout.observe(document.documentElement);
    else requestAnimationFrame(readInsets);
  };
  // A resize can also start the strip's bottom transition. Use its
  // final position even when the dock stays open throughout the resize.
  shell.element.addEventListener('transitionend', (event) => {
    if (ground && event.target === fieldBar.strip && event.propertyName === 'bottom') remeasure();
  });
  dock.onLayout = remeasure;

  /* where the eye is, in the strip: each step back is a button; a battle with measured ground offers its two views as a switch */
  const setPath = (): void => {
    const b = stage.battle, steps: PathStep[] = [];
    if (b) {
      /* each step is a change of place under the haze (`under`): off the ground the globe rises from the field, onto it the
         ground's first frame thins the haze */
      steps.push({ label: 'Глобус', go: () => showGlobe(), keep: true }, { label: b.name });
      if (hasGround(b.id)) steps.push({ label: 'План', pressed: !ground, go: () => { if (ground) under(() => { closeGround(); touched(); }); } },
        { label: 'Земля 1:1', pressed: !!ground, go: () => { if (!ground) under(() => { openGround(); touched(); }, true, { title: b.name, note: b.date.start.slice(0, 4) }); } });
      else steps.push({ label: 'План', pressed: true }, { label: 'Земля 1:1', pressed: false, wip: 'Земля 1:1 для этого сражения — в работе: пока есть план по часам' });
    }
    dock.setPath(steps, shell.home ?? undefined);
  };
  const refresh = (): void => { setPath(); dock.refresh(); remeasure(); };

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
    roomFollows(sampleFrame(ix, t));
  };
  const openSameTime = (m: number): void => {
    roomDay = Number.NaN;
    syncDay(m);
    dock.open('sync');
  };

  /* «В это же время» in every scene of a film (core/sametime.ts, ui/sametime.ts): on the globe beside the caption; in a battle's or
     a town's film in its titles' corner, under the day. A touch on a line: the film goes to the line's moment (a document of another
     day of these weeks takes the film to its day) and the globe looks at its place; in a film, its page in the reading room. Paused,
     the ribbon offers the whole day — the sheet «В это же время». */
  const globeRibbon = new SameTimeRibbon('globe', {
    go: (l) => { seekDay(l.day); if (l.at) { stage.glance(l.at.lat, l.at.lng); touched(); } else withRoom((r) => r.go(l.open as Route)); },
    all: () => dock.open('sync'),
    story: () => { if (storyNow) playStory(storyNow, 0); },
  });
  shell.element.append(globeRibbon.element);
  /* C-32: the day's story under the caption, on a day that has one */
  let storyNow: DayStory | null = null;
  let stories: Promise<typeof import('./data/eras/1812/daystory')> | null = null;
  let storyLib: typeof import('./data/eras/1812/daystory') | null = null;
  const filmRibbon = new SameTimeRibbon('film', {
    go: (l) => withRoom((r) => r.go(l.open as Route)),
    all: () => openSameTime(fieldBar.value),
  });
  let globeSameKey = '';
  const globeSame = (frame: Frame): void => {
    const key = `${Math.floor(frame.day)}|${frame.key.index}|${ix.has('synchrony') ? 1 : 0}`;
    if (key !== globeSameKey) {
      globeSameKey = key; shell.stale();
      /* two lines over the globe (it keeps its room: CLAUDE.md, раздел 3), up to three in a film's titles' corner */
      globeRibbon.set(sameTimeOf(ix, frame.day, frame.where.coord ?? frame.at, frame.chapterIndex, 2), key);
      /* the stories come in their own file after the first screen: until then no ribbon, then the frame asks again */
      if (!stories) {
        storyNow = null;
        stories ??= import('./data/eras/1812/daystory').then((m) => { storyLib = m; globeSameKey = ''; dirty = true; return m; });
      } else storyNow = storyLib ? storyLib.storyOf(ix.chapters[frame.chapterIndex]?.id ?? '', jdnToIso(Math.floor(frame.day))) : null;
      globeRibbon.story(storyNow ? { lede: storyNow.lede, count: storyNow.stops.length } : null);
    }
    /* it comes up once the scene's own line is in, and leaves with it (a function of the frame, as the titles are) */
    const o = Math.max(0, Math.min(1, (frame.titles - 0.55) / 0.45)), op = (o * o * (3 - 2 * o)).toFixed(3);
    if (globeRibbon.element.style.opacity !== op) { globeRibbon.element.style.opacity = op; globeRibbon.element.classList.toggle('cg-st-quiet', o < 0.5); }
    globeRibbon.paused(!clock.playing);
  };
  /** On a phone the ribbon stands over the caption and over the camera's chip; on a wide screen the styles place it. Asked whenever
   *  the titles' room is measured again (a new scene, «Подробнее», a panel, a turn of the phone). */
  const placeGlobeSame = (): void => {
    const e = globeRibbon.element;
    if (!narrow.matches) { e.style.removeProperty('bottom'); return; }
    let top = innerHeight;
    for (const sel of ['.cg-film', '.cg-chip-alt']) {
      const x = shell.element.querySelector<HTMLElement>(sel);
      if (!x || x.hidden || getComputedStyle(x).display === 'none') continue;
      const r = x.getBoundingClientRect();
      if (r.height && r.top < top) top = r.top;
    }
    e.style.bottom = `${Math.round(innerHeight - top + 10)}px`;
  };
  const filmSame = (on: boolean): void => {
    if (!on) { filmRibbon.element.remove(); filmRibbon.clear(); return; }
    const slot = ground?.filmSlot;
    if (slot) { slot.append(filmRibbon.element); filmSameAt(fieldBar.value); }
    /* the grid's headlines: a film opened by its link may come before the page has rested */
    ix.need('synchrony').catch(() => {});
  };
  const filmSameAt = (m: number): void => {
    const b = stage.battle, day = battleDay(m);
    if (!b || Number.isNaN(day)) return;
    filmRibbon.set(sameTimeOf(ix, day, b.centre, sampleFrame(ix, ix.tOfDay(day)).chapterIndex), `${Math.floor(day)}|${b.id}|${ix.has('synchrony') ? 1 : 0}`);
  };
  /* the grid's headlines come with its shelf: the ribbons read the moment again */
  ix.onShelf((shelf) => { if (shelf !== 'synchrony') return; globeSameKey = ''; if (filming) filmSameAt(fieldBar.value); });
  /** The ground at 1:1; `film`: the battle's film from its first phase once the ground is up. */
  /** a thing of a ground asked for by its find (toThing, below): its card opens when that ground is up */
  let thingWant: string | null = null;
  let groundAsk = 0, fieldEngine: typeof import('./field3d/atlasView') | null = null;
  // A cancelled load no longer owns the plan as soon as groundAsk changes.
  let loadingPlan: number | null = null;
  const openGround = (film = false): void => {
    const b = stage.battle, m = b ? grounds.find((g) => g.battleId === b.id) : undefined;
    /* no ground to open (or it is open): a haze closed for it thins over what is there */
    if (!b || !m || ground) { cloudOff(); return; }
    /* B-61, B-62 (24 Dec): a ground opened from a plan whose clock no one has touched comes in at its place's own hour, the one the
       switcher's address opens at (Borodino at the attacks on the flèches, Moscow on the evening the wind carried the fire); a clock
       the viewer set, a battle's film or a person's eyes keep theirs. The night before the battle stays on the line of time. */
    const own = !film && !eyes && planAt?.id === b.id && fieldBar.value === planAt.m ? routes.find((r) => r.id === b.id)?.arrival : undefined;
    if (own) fieldBar.setMinutes((isoToJdn(own.date) - isoToJdn(b.date.start)) * 1440 + minutesOf(own.time));
    /* what the ground reads — its shelves and its own engine, a part of the page beside it — comes in first; the plan stays on the
       screen, with one line, until it is in */
    if (!fieldEngine || !ix.has(...GROUND_SHELVES)) {
      const want = ++groundAsk;
      loadingPlan = want;
      shell.wait('Поднимается земля 1:1…');
      Promise.all([ix.need(...GROUND_SHELVES), import('./field3d/atlasView').then((m) => { fieldEngine = m; })])
        .then(() => {
          if (loadingPlan === want) loadingPlan = null;
          if (want === groundAsk && stage.battle === b) { shell.wait(null); openGround(film); }
        }, (e: unknown) => {
          if (loadingPlan === want) loadingPlan = null;
          console.error(e);
          if (want === groundAsk) { cloudOff(260); shell.wait('Земля не загрузилась: проверьте соединение'); }
        });
      return;
    }
    dock.close();
    /* ▶ on the strip plays the ground's own clock (it runs in real time from the start) */
    fieldBar.setLive({ toggle: () => ground?.toggleLive() });
    selection(b.id, !film && !eyes && !sceneWant);
    ground = new fieldEngine.FieldView({
      onFrame: calls => shown(b.id, calls),
      study: comparing === b.id && ['moscow','smolensk','petersburg'].includes(b.id),
      /* the descent (A-37) chooses its own views of the ground: it comes down out of the sky, not onto the door's spot first */
      eye: !eyes && !descent ? routes.find(r => r.id === b.id)?.eye : undefined,
      arrival: pending === b.id ? routes.find(r => r.id === b.id)?.view : undefined,
      /* the opening view is come down to out of the sky, as a 1:1 scene is — unless the film or a painting's scene takes the
         picture at once, or less motion is asked for */
      descent: !film && !sceneWant && !still(),
      renderer: stage.renderer, host: shell.element, ix, battle: b, ground: m, textures: window.__CHRONO_TEX ?? 'tex/', minutes: fieldBar.value,
      onMinute: (mm) => fieldBar.setMinutes(mm), audio: window.__CHRONO_AUDIO ?? 'audio/',
      lesson: (on) => setLesson(on),
      phase: (dir) => stepPhase(dir),
      perspective: eyes || undefined,
      onPerspective: (id) => { eyes = id; groundLink(); },
      sameTime: (mm) => openSameTime(mm),
      inset: () => insets,
      strip: fieldBar.slot, seconds: fieldBar.seconds, tools: shell.tools,
      playing: (on) => { fieldBar.showPlaying(on); filmRibbon.paused(!on); },
      sheet: (open) => { if (open) dock.open('pick'); else if (dock.current === 'pick') dock.close(); },
      onClean: (on) => { if (on) dock.close(); remeasure(); },
      onFilm: (on) => { filming = on; finds?.filming(on); filmSame(on); refresh(); },
    });
    shell.element.classList.add('cg-on-ground');
    ground.setLesson(lesson);
    /* a find of a thing asked for this ground (toThing): its card opens once the things are laid */
    if (thingWant) { ground.showThing({ id: thingWant, hand: false, used: false }); thingWant = null; }
    refresh();
    const g = ground;
    g.load().then(() => {
      if (ground === g) { findsMoment(); finds?.ground(g.world); }   /* «Находки» on the ground */
      if (ground !== g) return;
      /* its sheets, framed by the dock while the ground is open; none of them opens by itself */
      const p = g.panels;
      dock.add({ id: 'view', label: 'Вид и слои', short: 'Вид', order: 40, panel: p.card, shown: () => !!ground && !filming, hint: 'Куда смотреть, слои, мерка, качество картинки, воздух этого часа' });
      dock.add({ id: 'pick', label: 'Запись', order: 70, panel: p.pick, transient: true, close: () => ground?.unpick() });
      if (p.lesson) dock.add({ id: 'ground-lesson', label: 'Урок', order: 20, panel: p.lesson, shown: () => !!ground, hint: 'Урок на земле: чьими глазами, что видно отсюда, что скрыто, что знали только из донесений' });
      refresh(); groundLink();
      if (tactics?.open) g.setTactics(true);
      else if (film && isBattle(b.id)) playBattle();
      else if (film) g.setFilm(true, 'start');
      if (sceneWant && sceneWant.ground === stage.battle?.id) startScene();   /* a scene after a painting asked for this ground */
    }).catch((e: unknown) => {
      if (g !== ground) return;
      console.error(e); cancelSwitch(); closeGround(); sceneWant = null; shell.stale();
      cloudOff(260);
      shell.wait('Земля 1:1 не загрузилась: проверьте соединение');
    });
  };
  /* ───────── scenes after paintings (core/scenes.ts, field3d/scene.ts, ui/scene.ts): the painting set up on its ground ───────── */
  const tex = window.__CHRONO_TEX ?? 'tex/';
  let sceneWant: SceneRecord | null = null, sceneNow: { rec: SceneRecord; stage: SceneStage | null; panel: ScenePanel } | null = null;
  /* «Глаз картины» (field3d/sceneshot.ts): the scene opens from the sheet itself, over the ground's view in the same frame; the sheet
     fades into the scene, the eye holds at the artist's place, then rises into the free orbit. All of it a function of the shot's
     clock u: its ends (the artist's eye, the free view) are fixed when it starts, so a jump to u draws the frame playing draws. */
  let shot: { camera: typeof import('./field3d/sceneshot'); u: number; target: number; artist: () => Pose; free: Pose; sheet: HTMLElement | null; aspect: number } | null = null;
  const shotAt = (u: number): void => {
    if (!shot || !ground) return;
    shot.u = Math.max(0, Math.min(1, u));
    const free = shot.u >= 1 && shot.target >= 1;
    if (free) ground.shoot(shot.free, true); else ground.shoot(shot.camera.poseAt(shot.u, shot.artist(), shot.free));
    const a = shot.camera.sheetAt(shot.u), el = shot.sheet;
    if (el) {
      const r = stage.renderer.domElement.getBoundingClientRect(), q = shot.camera.sheetRect(shot.aspect, r.width, r.height);
      Object.assign(el.style, { left: `${r.left + q.x}px`, top: `${r.top + q.y}px`, width: `${q.w}px`, height: `${q.h}px`, opacity: a.toFixed(3) });
      el.hidden = a <= 0.001;
      el.classList.toggle('cg-sc-sheet-full', a > 0.98);
    }
    sceneNow?.panel.sheetShown(a > 0.5);
  };
  const shotTick = (dt: number): void => {
    if (!shot) return;
    const step = dt / shot.camera.SHOT.seconds;
    if (shot.u !== shot.target) shotAt(shot.u < shot.target ? Math.min(shot.target, shot.u + step) : Math.max(shot.target, shot.u - step));
    else if (shot.target < 1) shotAt(shot.u);   /* held: the sheet and the lens follow a turned phone or a resized window */
  };
  /** Runs the shot towards `target` (0 the sheet, SHOT.hold the artist's eye, 1 the free view). From the free view back, the curve's
      far end is the camera as the viewer left it. */
  const shotTo = (target: number): void => {
    if (!shot || !ground) return;
    if (shot.u >= 1 && target < 1) { shot.free = ground.pose; }
    shot.target = target;
    if (shot.u >= 1 && target < 1) shotAt(1 - 1e-6);
  };
  const closeScene = (): void => {
    if (!sceneNow) return;
    if (shot) { ground?.shoot(null); shot.sheet?.remove(); shot = null; }
    sceneNow.stage?.dispose(); sceneNow.panel.dispose();
    if (sceneNow.stage) ground?.lens(45);
    sceneNow = null; dirty = true;
  };
  const scenePerson = (id: string): void => { withRoom((r) => r.go({ kind: 'person', id })); };
  /* a scene's parts arrive later than it is asked for: a second request meanwhile (a double click on the mark, another scene) wins,
     and the first builds nothing — otherwise its figures and its panel stayed on the ground with nobody to take them down */
  const sceneSeat = new Latest();
  const startScene = (): void => {
    const rec = sceneWant, g = ground;
    if (!rec || !g) return;
    sceneWant = null;
    const ticket = sceneSeat.ask();
    if (rec.minute !== undefined) fieldBar.setMinutes(rec.minute);
    g.hold();
    Promise.all([import('./field3d/scene'), import('./ui/scene'), import('./field3d/sceneshot')]).then(([{ SceneStage: Stage3 }, { ScenePanel: Panel }, camera]) => {
      const { SHOT, artistPose, lensFor, orbitPose } = camera;
      const w = g.world;
      if (!sceneSeat.holds(ticket) || ground !== g || !w.relief || !w.shared) return;
      closeScene();   /* never two scenes on one ground */
      const relief = w.relief;
      const plates = new Map((ix.pkg.uniforms ?? []).map((u) => [u.id, u.drawing]));
      const st = new Stage3({ scene: w.scene, relief, shared: w.shared, street: w.street, solid: w.solid }, rec, plates);
      const e = st.eye, fr = rec.frame;
      const artist = (): Pose => artistPose(e.x, relief.heightAt(e.x, e.z), e.z, e.eye, e.bearing, e.tilt, fr ? lensFor(e.fov, fr.aspect, g.aspect) : e.fov);
      const free = orbitPose(st.focus.x, relief.heightAt(st.focus.x, st.focus.z), st.focus.z, rec.orbit?.dist ?? 50, rec.orbit?.pitch ?? 18, rec.orbit?.bearing ?? (e.bearing + 35) % 360);
      /* the sheet over the view: the same picture as «Открыть картину», laid in the camera's frame */
      let sheet: HTMLElement | null = null;
      if (fr) {
        sheet = document.createElement('div'); sheet.className = 'cg-sc-sheet'; sheet.setAttribute('aria-hidden', 'true');
        const img = document.createElement('img'); img.src = tex + rec.painting.file; img.alt = ''; img.decoding = 'async';
        sheet.append(img); shell.element.append(sheet);
      }
      shot = { camera, u: 0, target: 1, artist, free, sheet, aspect: fr?.aspect ?? 1.5 };
      const acts = {
        artist: () => { shotTo(SHOT.hold); touched(); },
        orbit: () => { shotTo(1); touched(); },
        sheet: () => { if (fr) shotTo(0); touched(); return !!fr; },
        close: closeScene, person: scenePerson,
      };
      sceneNow = { rec, stage: st, panel: new Panel(shell.element, rec, tex, ix.dual, acts, { onGround: true, notes: st.notes, live: !!fr }) };
      st.at(fieldBar.value);
      if (fr) shotAt(0);
      else { g.lookFrom(e.x, e.z, e.bearing, e.tilt, e.eye, e.fov); shot = null; }
    }, (e: unknown) => { console.error(e); });
  };
  /** A scene: onto its ground, the clock at its minute, the eye where the artist stood; without a ground, its painting over the globe. */
  let sceneAsk = 0;
  const openScene = (id: string): void => {
    const want = ++sceneAsk;   /* a later click (or a later scene) wins over a file or a part still on its way */
    void loadScenes(tex, ix.pkg.eraId).then((file) => {
      if (want !== sceneAsk) return;
      const rec = file?.scenes.find((x) => x.id === id);
      if (!rec) { shell.wait(file ? null : 'Сцена не загрузилась: проверьте соединение'); return; }
      closeScene();
      try { history.replaceState(null, '', `#scene-${id}`); } catch { /* a frame that refuses keeps its link */ }
      if (rec.ground && grounds.some((x) => x.battleId === rec.ground) && ix.fields.has(rec.ground)) {
        sceneWant = rec;
        if (ground && stage.battle?.id === rec.ground) startScene();
        else enterField(rec.ground, undefined, { ground: true });
        return;
      }
      leaveOrCancel();
      /* the film's day goes to the scene's day where the film reaches it; the free camera flies to its place, high enough to read
         the country round it */
      const d = isoToJdn(rec.date) + 0.5;
      if (d >= ix.dayOfT(0) && d <= ix.dayOfT(1) && Math.floor(d) !== Math.floor(clock.frame.day)) { stage.release(); clock.flyTo(ix.tOfDay(d)); }
      stage.flyFree(rec.place.lat, rec.place.lng, 900, 35);
      void import('./ui/scene').then(({ ScenePanel: Panel }) => {
        if (want !== sceneAsk || ground || paris) return;
        sceneNow = { rec, stage: null, panel: new Panel(shell.element, rec, tex, ix.dual, { artist: () => undefined, orbit: () => undefined, sheet: () => false, close: closeScene, person: scenePerson }, { onGround: false, notes: [], live: false }) };
        sceneNow.panel.showPainting(); dirty = true;
      }, (e: unknown) => { console.error(e); if (want === sceneAsk) shell.wait('Сцена не загрузилась: проверьте соединение'); });
    });
  };
  const closeGround = (): void => {
    groundAsk++; shell.wait(null);
    closeScene();
    if (!ground) return;
    for (const id of ['view', 'pick', 'ground-lesson']) dock.remove(id);
    fieldBar.setLive(null);
    finds?.ground(null);
    clearDoors();
    ground.dispose();
    /* the globe takes the picture back low over the field and goes up from there on its spring: to the battle's plan, or (the
       battle left) to the film's line — a rise, not a change of frame */
    const over = stage.battle?.centre;
    if (over && !still()) stage.riseFrom(over.lat, over.lng);
    selection('');
    ground = null; filming = false; finds?.filming(false);
    shell.element.classList.remove('cg-on-ground');
    if (stage.battle) relink(`#plan-${stage.battle.id}`);
    stage.resize();
    refresh();
    dirty = true;
  };
  const fieldBar = new FieldBar(shell.element, ix.dual, key, {
    minutes: (m) => { stage.battleMinutes = m; ground?.setMinutes(m); sceneNow?.stage?.at(m); tactics?.update(m); groundLink(); syncDay(m); findsMoment(); if (filming) filmSameAt(m); dirty = true; },
    details: (id) => withRoom((r) => r.go({ kind: 'battle', id })),
    touched,
    phases: () => dock.open('hours'),
  });
  /* «Тактика сверху»: one layer for the plan and the ground, opened and closed by its own button (T, ×, Esc); a window with a
     strip of tabs takes `tactics.sheet()` instead */
  let tactics: TacticsPanel | null = null, tacticsAsk: Promise<TacticsPanel> | null = null;
  const readyTactics = (): Promise<TacticsPanel> => (tacticsAsk ??= import('./ui/tactics').then(({ mountTactics }) => {
    const t = mountTactics(shell.element, ix, {
      /* the dock frames the panel and moves the scene aside (measure) */
      layer: (on) => { planTactics.on = on; ground?.setTactics(on); touched(); },
      focus: (phase) => { planTactics.focus = phase; touched(); },
      seek: (m) => { fieldBar.setMinutes(m); touched(); },
    });
    dock.add({ ...t.sheet(), order: 45, more: () => true });
    return (tactics = t);
  }, (e: unknown) => { tacticsAsk = null; throw e; }));
  /* the next or the previous phase the sources name: the keys and a presenter's remote on a battlefield */
  const stepPhase = (dir: 1 | -1): void => { fieldBar.step(dir); touched(); };
  /** Onto a battle's plan — and, when asked, onto its ground at 1:1, through someone's eyes, or into its film: what the plan reads
   *  comes in first (one line meanwhile), then the scene changes at once. */
  let fieldAsk = 0, fieldWaiting = false;
  const enterField = (id: string, time?: string, onto?: { ground?: boolean; film?: boolean; eyes?: string; minute?: number; arrived?: boolean }): void => {
    const toGround = !!(onto?.ground || onto?.film);
    const go = (): void => {
      fieldNow(id, time, onto?.minute);
      if (onto?.eyes !== undefined) eyes = onto.eyes;
      if (toGround && stage.battle?.id === id) openGround(!!onto?.film);
      else if (toGround) cloudOff();
    };
    const want = ++fieldAsk;
    /* onto the ground: the globe dives to the field and the haze closes while what the plan reads comes in (the switcher has
       made the dive itself: `arrived`); onto a plan alone the globe's own camera flies, on its spring */
    const b = toGround && !onto?.arrived && hasGround(id) ? ix.fields.get(id) : undefined;
    const fall = b ? descend([b.centre.lat, b.centre.lng], { title: b.name, note: b.date.start.slice(0, 4) }) : null;
    const ready = !!tactics && stage.fieldIn && ix.has(...FIELD_SHELVES), hazed = cloudAsk;
    if (!fall && ready) { go(); return; }
    if (!ready) shell.wait('Загружается план сражения…');
    fieldWaiting = true;
    /* an entry that something else has taken the place of opens nothing: the haze it closed thins, unless the other took it */
    const lapsed = (): void => {
      if (!fall || hazed !== cloudAsk) return;
      cloudOff(260);
      if (b && !paris && !ground && !stage.battle && stage.freeFlight && stage.distanceKm < 60) stage.flyFree(b.centre.lat, b.centre.lng, 900, 30);
    };
    Promise.all([ix.need(...FIELD_SHELVES), readyTactics(), stage.readyField(), fall]).then(() => { if (want === fieldAsk) { fieldWaiting = false; shell.wait(null); go(); } else lapsed(); },
      (e: unknown) => { console.error(e); if (want === fieldAsk) { fieldWaiting = false; cloudOff(260); shell.wait('План не загрузился: проверьте соединение'); } else lapsed(); });
  };
  const fieldNow = (id: string, time?: string, bookmark?: number): void => {
    const recorded = ix.battles.get(id);
    if (!recorded) return;
    if (pending !== id) comparing = '';
    const b = comparing === id ? onComparisonDay(recorded) : recorded;
    stage.release();
    clock.scrubTo(ix.tOfDay(isoToJdn(b.date.start) + 0.5));
    closeGround();
    /* the scene first: whatever sheet was open gives way to the battle */
    dock.close();
    const at = pending === id ? routes.find(r => r.id === id)?.arrival : undefined;
    const minutes = bookmark !== undefined ? bookmark : comparing === id ? comparisonMinute(b) : at ? (isoToJdn(at.date) - isoToJdn(b.date.start)) * 1440 + minutesOf(at.time)
      : time ? minutesOf(time) : undefined;
    // Plan and tactics cache by ID. A dated city study shares its ID with
    // the local chapter, but it must never inherit that chapter's units.
    if (stage.battle?.id === b.id && stage.battle !== b) {
      stage.setBattle(null);
      tactics?.set(null);
    }
    const opened = fieldBar.show(b, minutes);
    planAt = { id: b.id, m: opened };
    stage.setBattle(b, opened);
    findsMoment();
    /* «Связи» stay on a plan and on the ground — the list and its transitions, without the globe's arcs */
    pauses?.hide(); arcs.set(null, []);
    roomDay = Number.NaN; syncDay(fieldBar.value);
    tactics?.set(b); tactics?.update(fieldBar.value);
    shell.element.classList.add('cg-in-field');
    altimeter.set(stage.currentLevel, stage.following);
    relink(`#plan-${b.id}`);
    refresh();
    dirty = true;
  };
  const leaveField = (): void => {
    fieldAsk++; fieldWaiting = false; shell.wait(null); sceneWant = null;
    comparing = ''; tactics?.set(null); roomDay = Number.NaN;
    /* off the ground the globe rises from the field back to the film's line (off a plan its camera is on its way already) */
    const over = ground && !still() ? stage.battle?.centre : undefined;
    closeGround(); stage.setBattle(null); fieldBar.hide(); shell.element.classList.remove('cg-in-field');
    if (over) stage.riseFrom(over.lat, over.lng);
    const c = ix.chapters[clock.frame.chapterIndex];
    if (c) relink(`#${c.id}`);
    if (links?.current) links.show(links.current, true);   /* back on the globe: the arcs of «Связи» come back */
    refresh(); dirty = true;
  };
  const leaveOrCancel = (): void => {
    if (stage.battle) leaveField();
    else if (fieldWaiting) { fieldAsk++; fieldWaiting = false; shell.wait(null); }
  };

  const altimeter = new Altimeter(shell.element, ix, {
    level: (l) => { leaveOrCancel(); stage.setLevel(l); altimeter.set(l, stage.following); dirty = true; },
    follow: (t) => { leaveOrCancel(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); dirty = true; },
    touched,
    ...(grounds.length ? { ground: () => enterField(grounds[0]!.battleId, undefined, { ground: true }) } : {}),
  });

  /* ───── A-37, a trial: the descent «от большого к малому» (ui/descent.ts) — one way down from the Earth of 1812 to a man at
     Borodino, and back up the same way, on the page's own flights: the globe's free camera, the dive onto the measured ground, the
     ground lesson's eyes. Opened by #spusk; the chapters and the film step back behind it (nothing closes) ───── */
  /* the day and the hour: eleven in the morning, when the gun crews of Nikolai Lyubenkov's battery are at work (data/stories/
     borodino-1812.ts, «borodino-battery», 10:40–12:40, from his own record); the man stands in the crew itself, by the right wheel
     behind the trail, some three metres off the muzzle, looking past the wheel to where the charge is rammed home */
  const SPUSK = { battle: 'borodino', jdn: 2383129, hour: 11 / 24, minute: 11 * 60,
    man: { lat: 55.50905, lng: 35.82985, from: [0.6, 2.9] as const, bearing: 318, tilt: -8 } } as const;
  let spuskDim: HTMLStyleElement | null = null;
  let descent: Descent | null = null, spuskWait = 0, spuskTimed = false;
  const spuskDay = (): void => { wantPlay = false; clock.pause(); clock.scrubTo(ix.tOfDay(SPUSK.jdn + SPUSK.hour)); for (let i = 0; i < 200; i++) clock.update(0.05); };
  const groundReady = (): boolean => !!ground && stage.battle?.id === SPUSK.battle && !!(ground as unknown as { ready?: boolean }).ready;
  /* the stop's words: only what has a meaning at its height, each with where it comes from */
  const spuskText = (stop: Stop): StopText => {
    const day = SPUSK.jdn, iso = jdnToIso(day);
    /* a source as a reader knows it: who wrote it and what it is (a diary, a letter), never the year of its modern edition */
    const FORM: Record<string, string> = { diary: 'дневник', letter: 'письмо', memoir: 'воспоминания', record: 'указ', newspaper: 'газета', bulletin: 'бюллетень', report: 'донесение', print: 'гравюра', broadsheet: 'афиша', order: 'приказ' };
    const whose = (id?: string, form?: string): string | undefined => {
      const r = id ? ix.source(id) : undefined;
      if (!r) return form ? FORM[form] : undefined;
      const name = (r.authorOrInstitution || r.title).split(/[;(]/)[0]!.trim().slice(0, 48);
      return form && FORM[form] ? `${name}, ${FORM[form]}` : name;
    };
    const dayOf = (d: string): string => formatDualDay(d, '').replace(/\s*1812\s*$/, '');
    if (stop === 'earth') {
      const rulers = [...ix.roster.values()].filter((p) => rulesOn(p, day, isoToJdn)).map((p) => p.short);
      const nodes = ix.pkg.synchrony ?? [];
      /* that day in Moscow, in the words written on it; and what people wrote elsewhere in the days just before, each with its own date */
      const moscow = nodes.find((n) => n.date.start === iso && n.regionId === 'moscow' && (n.form === 'diary' || n.form === 'letter'));
      const near = nodes.filter((n) => !['army', 'moscow', 'province'].includes(n.regionId) && n.kind === 'witness' && ['letter', 'diary', 'memoir'].includes(n.form ?? '')
        && isoToJdn(n.date.start) <= day && isoToJdn(n.date.start) >= day - 10).sort((x, y) => isoToJdn(y.date.start) - isoToJdn(x.date.start));
      const others = near.filter((n, i) => near.findIndex((m) => m.regionId === n.regionId) === i).slice(0, 2);
      const place = (n: (typeof nodes)[number]): string => ix.pkg.regions.find((r) => r.id === n.regionId)?.name ?? '';
      return { big: '1812', small: [
        { text: '26 августа (7 сентября). У Бородина идёт сражение.' },
        ...(rulers.length ? [{ text: `Правят: ${rulers.slice(0, 5).join(', ')}.` }] : []),
        ...(moscow ? [{ text: `Москва, в тот же день: ${moscow.headline}`, source: whose(moscow.provenance?.sourceId, moscow.form) }] : []),
        ...others.map((n) => ({ text: `${place(n)}, ${dayOf(n.date.start)}: ${n.headline}`, source: whose(n.provenance?.sourceId, n.form) })),
      ] };
    }
    if (stop === 'country') {
      const ga = ix.tracks.find((t) => t.id === 'grande-armee-1-in'), p = ga ? progressAt(ga, day) : -1;
      const men = ga && p >= 0 && p <= 1 ? Math.round(menAt(ga, p) / 1000) * 1000 : 0, first = ga?.strength?.[0]?.men ?? 0;
      const ru = ix.pkg.forces?.find((f) => f.id === 'ru-main')?.strength?.[0];
      return { big: 'Россия', small: [
        { text: 'Ширина ленты — число людей.' },
        ...(men && first ? [{ text: `Армия Наполеона: у Немана ${first.toLocaleString('ru-RU')}, у Бородина около ${men.toLocaleString('ru-RU')}.`, source: 'Ш. Ж. Минар, карта похода, 1869' }] : []),
        ...(ru?.men ? [{ text: `У Кутузова — около ${ru.men.toLocaleString('ru-RU')}.`, source: whose(ru.provenance.sourceId) }] : []),
        /* the town the armies walk to, as one who saw it before the fire put it (a witness's round figure, not a count) */
        { text: 'Москва впереди: «в ней было триста тысяч населения».', source: 'Л.-Ф.-Ж. де Боссе, префект двора Наполеона; приведено: «История русской архитектуры», т. 14, с. 90' },
      ] };
    }
    const b = ix.battles.get(SPUSK.battle);
    if (stop === 'field') return { big: 'Бородино', small: [{ text: `${b?.name ?? 'Бородинское сражение'}. Рельеф — по съёмке, войска — по часам боя.` }] };
    /* in the man's eyes the words are few: a name, one line with its source in it, one hint (the rail says the rest) */
    return { big: 'Человек', small: [
      { text: 'Русская батарея около одиннадцати: люди и их слова — из записок артиллериста Николая Любенкова.' },
    ] };
  };
  const spuskSay = (stop: Stop): void => { descent?.say(spuskText(stop)); };
  /** The descent's passes between two heights go through the same smoke and cloud as the fall: on the way up its billows draw away
   *  from the eye; it thins as soon as the camera is high enough (`until`), or after `max` ms at most. */
  let spuskLast: Stop | null = null;
  let spuskVeil: HTMLDivElement | null = null;
  const spuskCloud = (up: boolean, until: () => boolean, max: number, fade = 420): void => {
    if (still()) return;
    /* its own cloud, not the page's haze: the page thins its haze when a place draws, and that must not cut this pass short */
    spuskVeil?.remove();
    const c = spuskVeil = document.createElement('div');
    c.className = 'cg-cloud cg-ds-veil' + (up ? ' cg-cloud-up' : '');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0';
    document.body.append(c);
    /* solid for a moment only: then the cloud opens to a moving veil the picture shows through, and goes once the camera is high */
    c.animate([{ opacity: 0 }, { opacity: 1, offset: fade / (fade + 1500) }, { opacity: 1, offset: (fade + 800) / (fade + 1500) }, { opacity: 0.58 }],
      { duration: fade + 1500, easing: 'ease-in-out', fill: 'forwards' });
    const t0 = performance.now();
    const tick = (): void => {
      if (spuskVeil !== c) return;
      if (performance.now() - t0 > 700 && (until() || performance.now() - t0 > max)) {
        spuskVeil = null;
        const from = getComputedStyle(c).opacity;
        c.getAnimations().forEach((x) => x.cancel());
        c.animate([{ opacity: from }, { opacity: 0 }], { duration: 1300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { c.remove(); stage.freshPace(); }, () => c.remove());
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  /** While the ground is still coming in under the cloud of the fall, the cloud is the battle's: far flashes of the guns in it. */
  const spuskFlashes = (): void => {
    const c = cloud;
    if (!c || still() || c.querySelector('.cg-ds-flash')) return;
    for (let i = 0; i < 5; i++) {
      const f = document.createElement('i');
      f.className = 'cg-ds-flash';
      f.style.cssText = `left:${12 + ((i * 37) % 76)}%;top:${30 + ((i * 53) % 50)}%;animation-delay:${(i * 1.37) % 4.1}s`;
      c.append(f);
    }
  };
  /** In the man's eyes the battle stands about him (A-37, a reconstruction: the places and the rhythm are ours, not a record): the
   *  smoke of the battery's neighbours along the line to the north and the south, and the French guns far to the west, whose
   *  smoke drifts in; the ground's own puffs (field3d/smoke.ts) by its own clock. */
  let spuskWar = 0;
  const spuskWarOff = (): void => { clearInterval(spuskWar); spuskWar = 0; };
  const spuskWarOn = (): void => {
    spuskWarOff();
    const g = ground, at = g?.world.local(SPUSK.man.lat, SPUSK.man.lng);
    if (!g || !at || still()) return;
    let seed = 7;
    const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const WEST = (3 * Math.PI) / 2;
    const ours = [-150, -105, -62, 58, 96, 140].map((dz) => ({ dz, dx: (rnd() - 0.5) * 18, next: rnd() * 6 }));
    const theirs = [-420, -180, 40, 260, 470].map((dz) => ({ dz, dx: -700 - rnd() * 260, next: rnd() * 4 }));
    let last = performance.now(), bankNext = 40;
    const fire = (): void => {
      if (!ground || ground !== g || descent?.stop !== 'person') { spuskWarOff(); return; }
      const now = performance.now(), dt = Math.min(3, (now - last) / 1000); last = now;
      const puffs: Parameters<typeof g.smokeNow>[0] = [];
      for (const o of ours) if ((o.next -= dt) <= 0) {
        o.next = 9 + rnd() * 9;
        puffs.push({ x: at.x + o.dx - 1.2, y: at.y - 0.2, z: at.z + o.dz, yaw: WEST, width: 0.6, count: 3, size: 2.6, life: 34, push: 3.5, after: rnd() * 0.6 });
      }
      for (const o of theirs) if ((o.next -= dt) <= 0) {
        o.next = 5 + rnd() * 6;
        puffs.push({ x: at.x + o.dx, y: at.y, z: at.z + o.dz + (rnd() - 0.5) * 80, yaw: Math.PI / 2, width: 40, count: 5, size: 5.5, life: 46, push: 4 });
      }
      if ((bankNext -= dt) <= 0) { bankNext = 40; puffs.push(...bank.map((b) => ({ ...b, after: 0 }))); }
      if (puffs.length) g.smokeNow(puffs);
    };
    /* a bank of old smoke already stands over the field when the man arrives */
    const bank = [[-260, -320], [-120, -200], [30, -380], [170, -240], [320, -300], [-200, -110], [140, -90], [-60, -520], [260, -560], [-340, 40], [300, 60]]
      .map(([dz, dx], k) => ({ x: at.x + dx!, y: at.y + (k % 3) * 6, z: at.z + dz!, yaw: Math.PI / 2, width: 150, count: 9, size: 13, life: 90, push: 0, after: -15 - k * 5 }));
    g.smokeNow(bank);
    fire();
    spuskWar = window.setInterval(fire, 1200);
  };
  /** The ground about the gun, as the works' floors are laid (field3d/works.ts, B-67), a reconstruction: beaten bare round the gun
   *  and its crew, the ruts of its recoil, the ways to the ammunition chest and the limber, and before it the pits and furrows of
   *  the enemy's fire. Laid once on each ground. */
  const spuskTrod = new WeakSet<object>();
  const spuskTread = (at: { x: number; z: number }): void => {
    const g = ground;
    if (!g || spuskTrod.has(g)) return;
    spuskTrod.add(g);
    const s = (x0: number, z0: number, x1: number, z1: number, width: number) => ({ pts: [{ x: at.x + x0, z: at.z + z0 }, { x: at.x + x1, z: at.z + z1 }], width });
    g.tread(
      [s(10, 0.4, -22, 1.2, 26), s(5, 0.2, 24, 1.5, 4.5), s(3.6, 2.6, 0, 1.3, 2.6), s(-16, -7, 6, -12, 3.2)],
      [s(-18, 6, -16.6, 6.3, 1.9), s(-31, -12, -29.5, -11.4, 2.1), s(-9, -14, -7.8, -13.8, 1.7), s(12, 17, 13.4, 17.5, 1.8), s(-46, 3, -44.4, 3.4, 2.2),
       s(-62, 9, -41, 9.6, 0.6), s(-38, -21, -24, -20.2, 0.55),
       /* before the man's eyes, where the enemy's shot came in: a pit with its rim and its thrown clods, and the furrow of a ball that grazed
          and went on (battery-floor.ts draws the bowl, the rim and the clods inside the strip, so the strip is wider than the pit) */
       s(-11.6, -9.9, -8.4, -8.4, 3.5), s(-31, -13, -13.5, -10.6, 1.2), s(-16, -15.5, -14.7, -14.8, 1.7),
       /* and one that fell short, seven metres before the man and five from the muzzle */
       s(-7.4, -1.1, -3.6, -0.1, 4.0)],
      /* the two ruts the wheels cut running back in the recoil, and the pair a limber cut coming up to the battery across the man's sight */
      [s(0.4, -0.8, 5.5, -0.85, 0.32), s(0.4, 0.8, 5.5, 0.85, 0.32), s(-4, -9, -11, 4, 0.55), s(-2.68, -8.3, -9.68, 4.7, 0.55)],
    );
  };
  const spuskGo = (stop: Stop): void => {
    if (!descent) return;
    if (stop !== 'person') spuskWarOff();
    clearInterval(spuskWait); descent.wait(false);
    const last = spuskLast; spuskLast = stop;
    shell.element.classList.toggle('cg-spusk-ground', stop === 'field' || stop === 'person');
    document.documentElement.classList.toggle('cg-spusk-man', stop === 'person');
    if (stop === 'earth' || stop === 'country') {
      const was = !!(ground || stage.battle);
      /* up from the field: through the same cloud, until the globe is high over Russia; the cloud is on the screen before the
         ground is let go (letting it go is a moment's work that holds the page), so no bare frame is seen between */
      let left = false;
      if (was) spuskCloud(true, () => left && (stage.freeHeight ?? 0) > 650, 6000, 160);
      const up = (): void => {
        if (descent?.stop !== stop) return;
        if (was) { leaveField(); left = true; spuskTimed = false; }
        spuskDay(); stage.release();
        stage.minard = stop === 'country';
        /* over Russia the ground below is made ready while the eye is still high: what it reads and its engine come in now, so
           the cloud of the fall stands only while the field itself is laid */
        if (stop === 'country') { void ix.need(...GROUND_SHELVES); void import('./field3d/atlasView').then((m) => { fieldEngine ??= m; }); }
        const fly = (): void => { if (stop === 'earth') stage.flyFree(47, 12, 9800, 0, 0); else stage.flyFree(56.6, 31.8, 1600, 28, 0); dirty = true; };
        fly();
        /* off the ground the page's own rise takes the camera for a moment: the stop's height is asked again once it has */
        if (was) setTimeout(() => { if (descent?.stop === stop) fly(); }, 1400);
        spuskSay(stop); dirty = true;
      };
      spuskSay(stop);
      if (was) window.setTimeout(up, 260); else up();
      return;
    }
    stage.minard = false;
    /* the field and the man wait on the ground: it comes in once, then the eyes go up and down on it */
    const onGround = (): void => {
      if (!descent || descent.stop !== stop) return;
      /* the field: high over the battery and the flèches, looking west the way the guns look, toward the French; the man: on foot
         beside the battery's gun. Up and down between them by the ground's own curve. */
      /* the ground opens at its own door's hour (B-61); the descent's hour is set once, as it comes down (the viewer's own after) */
      if (!spuskTimed) { spuskTimed = true; fieldBar.setMinutes(SPUSK.minute); }
      const man = ground?.world.local(SPUSK.man.lat, SPUSK.man.lng);
      if (stop === 'field') {
        if (man) ground?.orbitAt(man.x - 320, man.z, 1200, 30, 270);
        /* up from the man: the eye rises out of the lunette through the guns' smoke, never past one puff seen at its edge */
        if (last === 'person') spuskCloud(true, () => { const p = ground?.pose; return !p || p.y - p.ly > 250; }, 7000);
      }
      else {
        if (last === 'field') spuskCloud(false, () => false, 1500);
        const m = SPUSK.man;
        if (man) { ground?.see({ mode: 'walk', x: man.x + m.from[0], z: man.z + m.from[1], bearing: m.bearing, tilt: m.tilt, eye: 1.7, lens: 50 }); spuskTread(man); spuskWarOn(); }
        else ground?.returnToStreet();
      }
      spuskSay(stop); dirty = true;
      /* the picture back to its full sharpness once the cloud is gone (the drop came from building the ground, not from it) */
      window.setTimeout(() => { if (descent?.stop === stop) stage.freshPace(); }, 2600);
    };
    if (groundReady()) { onGround(); return; }
    descent.wait(true); spuskSay(stop);
    if (!(ground && stage.battle?.id === SPUSK.battle)) enterField(SPUSK.battle, undefined, { ground: true, minute: SPUSK.minute });
    window.setTimeout(spuskFlashes, 1600);
    spuskWait = window.setInterval(() => { if (groundReady()) { clearInterval(spuskWait); descent?.wait(false); onGround(); } }, 400);
  };
  /* ───── the same descent for any 1:1 scene of the time machine (ui/ladders.ts): #spusk-<scene>; the globe flies the heights
     above, the last rung opens the scene the page's own way (the dive, the haze) and goes back up its own way out ───── */
  let ladder: { spec: LadderSpec; scene: RoomScene | null } | null = null, spuskHost: HTMLElement | null = null;
  /* the laboratory of the last rung (src/lomonosov): a place with its own renderer over the page; while it is open the page draws nothing */
  let lab: { leave(): void } | null = null, labAsk = 0, labShown = false;
  let labHost: HTMLElement | null = null, labKeep: unknown;
  /* the laboratory sets window.__chrono for its own checks: the page's own is given back when it is left */
  const labLeave = (): void => {
    labAsk++; labShown = false;
    if (lab) { lab.leave(); lab = null; dirty = true; (window as { __chrono?: unknown }).__chrono = labKeep; }
    labHost?.remove(); labHost = null;
  };
  const ladderSay = (stop: Stop): void => {
    const L = ladder;
    if (!descent || !L) return;
    const name = ladderRungs(L.spec).find((r) => r.id === stop)?.name ?? '';
    descent.say(L.scene ? ladderWords(L.spec, stop, L.scene) : { big: name, small: [] });
  };
  /** the view a scene opens on (its first space's own eye), as a sight its eye can fly back to (a sight's lens is the eye's field, degrees) */
  const openingSight = (scene: RoomScene) => {
    const s = scene.spaces[0]!, [x, y, z] = s.eye, [ax, ay, az] = s.aim, h = Math.hypot(ax - x, az - z);
    return { mode: 'room' as const, space: s.id, x, y, z, bearing: (Math.atan2(ax - x, -(az - z)) * 180) / Math.PI, tilt: (Math.atan2(ay - y, h) * 180) / Math.PI, lens: s.fov ?? 60 };
  };
  /* the town's own names (LadderSpec.town.marks): drawn over the globe on the town rung, each with a thin leader to its point */
  type V3 = typeof stage.camera.position;
  let ladderMarks: { el: HTMLElement; v: V3; side: 'left' | 'right'; dy: number }[] = [];
  const ladderMarksOff = (): void => { for (const m of ladderMarks) m.el.remove(); ladderMarks = []; };
  const ladderMarksOn = (): void => {
    ladderMarksOff();
    for (const m of ladder?.spec.town.marks ?? []) {
      const el = document.createElement('div'); el.className = `cg-ds-mark cg-ds-mark-${m.side}`;
      const name = document.createElement('span'); name.textContent = m.name; el.append(document.createElement('i'), name);
      spuskHost?.append(el);
      const u = llToVec(m.lat, m.lng);
      ladderMarks.push({ el, v: stage.camera.position.clone().set(u[0], u[1], u[2]), side: m.side, dy: m.dy });
    }
  };
  const ladderMarksAt = (): void => {
    if (!ladderMarks.length) return;
    const cam = stage.camera, w = innerWidth, h = innerHeight, p = cam.position.clone();
    /* the names come once the camera has come down to the rung (not on the way, when the town passes under the words), and none
       stands under the words themselves */
    const want = ladder?.spec.town.fly[2] ?? 0, settled = Math.abs((stage.distanceKm ?? 0) - want) < want * 0.1;
    const words = (spuskHost ?? shell.element).querySelector('.cg-ds-words')?.getBoundingClientRect();
    for (const m of ladderMarks) {
      const front = m.v.dot(p.copy(cam.position).sub(m.v)) > 0;
      p.copy(m.v).project(cam);
      const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h, span = (m.el.lastElementChild as HTMLElement | null)?.offsetWidth ?? 200;
      const x0 = m.side === 'right' ? x - 8 : x - span - 28, x1 = m.side === 'right' ? x + span + 28 : x + 8, y0 = y + Math.min(0, m.dy) - 14, y1 = y + Math.max(0, m.dy) + 14;
      const under = !!words && x0 < words.right + 12 && x1 > words.left - 12 && y0 < words.bottom + 12 && y1 > words.top - 12;
      const on = settled && !under && front && p.z < 1 && x > 0 && x < w && y > 0 && y < h;
      m.el.style.opacity = on ? '1' : '0';
      if (on) { m.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; m.el.style.setProperty('--dy', `${m.dy}px`); }
    }
  };
  const ladderGo = (stop: Stop): void => {
    const L = ladder, d = descent;
    if (!d || !L) return;
    const rung = ladderRungs(L.spec).find((r) => r.id === stop), route = routes.find((r) => r.id === L.spec.route);
    if (!rung || !route) return;
    const pose = rung.fly, inScene = !!paris && standaloneId === route.id, inLab = !!lab, out = inScene || inLab;
    spuskHost?.classList.toggle('cg-ds-in-scene', !pose);
    if (rung.id === 'town') ladderMarksOn(); else ladderMarksOff();
    stage.riversQuiet = rung.id === 'town';
    document.documentElement.classList.toggle('cg-spusk-man', !pose);
    if (pose) {
      let left = !out;
      /* up out of the scene through the same cloud, as up off the field: the cloud is on the screen before the scene is let go */
      if (out) spuskCloud(true, () => left && (stage.freeHeight ?? 0) > Math.min(600, pose[2] * 0.5), 6000, 160);
      const fly = (): void => { stage.flyFree(pose[0], pose[1], pose[2], pose[3], pose[4]); dirty = true; };
      const up = (): void => {
        if (descent?.stop !== stop) return;
        if (out) { const from = placeOf(route); labLeave(); if (inScene) unmountParis(); if (from && !still()) stage.riseFrom(from[0], from[1]); left = true; relink('#spusk-' + route.id); }
        stage.release(); stage.minard = false; fly();
        if (out) setTimeout(() => { if (descent?.stop === stop) fly(); }, 1400);
        ladderSay(stop);
      };
      ladderSay(stop);
      if (out) window.setTimeout(up, 260); else up();
      return;
    }
    /* the laboratory: down through the cloud, which stays until its first frame is drawn (the promise of `laboratory` keeps it) */
    if (!rung.sight && L.spec.lab) {
      ladderSay(stop);
      if (inLab) return;
      /* a layer of its own over the page's canvases and under the rail (descent.css `.cg-lab-host`) */
      const ask = ++labAsk, host = document.createElement('div');
      labHost?.remove(); labHost = host; host.className = 'cg-lab-host'; document.body.append(host);
      spuskCloud(false, () => labShown || ask !== labAsk, 20000, 420);
      d.wait(true);
      window.setTimeout(() => {
        if (ask !== labAsk || descent?.stop !== stop) return;
        if (inScene) unmountParis();
        labKeep = (window as { __chrono?: unknown }).__chrono;
        void import('./lomonosov').then((m) => m.laboratory(host, L.spec.lab!)).then((h) => {
          if (ask !== labAsk || descent?.stop !== stop) { h.leave(); (window as { __chrono?: unknown }).__chrono = labKeep; return; }
          lab = h; labShown = true;
        }).catch((e: unknown) => { console.error(e); labShown = true; }).finally(() => { if (ask === labAsk) descent?.wait(false); });
      }, 260);
      return;
    }
    if (inLab) labLeave();
    /* inside the scene: its own air over the yard (the quarter), or its opening view (the last rung); into the scene first, the way
       the page goes into it from the globe, in the space the rung looks from */
    ladderSay(stop);
    const look = (): void => {
      const P = paris as { see?: (s: object) => boolean; arriving?: boolean } | null, s = L.scene;
      if (!P?.see || !s || descent?.stop !== stop) return;
      if (P.arriving) { window.setTimeout(look, 400); return; }
      P.see(rung.sight ? { mode: 'room', ...rung.sight } : openingSight(s));
    };
    if (inScene) { look(); return; }
    d.wait(true);
    void switchTo(route, '#spusk-' + route.id + (rung.sight && rung.sight.space !== L.scene?.spaces[0]?.id ? '~s=' + rung.sight.space : ''))
      .finally(() => { descent?.wait(false); ladderSay(stop); window.setTimeout(() => stage.freshPace(), 2600); if (rung.sight) look(); });
  };
  const startSpusk = (scene?: string): void => {
    const spec = scene ? LADDERS[scene] : undefined;
    if (descent && (ladder?.spec.route ?? '') === (spec?.route ?? '')) { (ladder ? ladderGo : spuskGo)(descent.stop); return; }
    if (descent) stopSpusk();
    ladder = spec ? { spec, scene: null } : null;
    /* a scene hides the page's own layer while it is open (field3d/room/index.ts): a ladder's rail stands in a layer of its own beside it */
    if (spec) document.documentElement.dataset.ladder = spec.route; else delete document.documentElement.dataset.ladder;
    if (spec) { spuskHost = document.createElement('div'); spuskHost.className = 'cg-spusk cg-ds-float'; shell.element.parentElement!.append(spuskHost); }
    descent = spec ? new Descent(spuskHost!, { go: ladderGo, leave: () => stopSpusk() }, ladderRungs(spec)) : new Descent(shell.element, { go: spuskGo, leave: () => stopSpusk() });
    if (spec) {
      shell.element.classList.add('cg-spusk'); document.documentElement.classList.add('cg-spusk-on'); stage.descent = true; arcs.set(null, []);
      /* the year of the scene, which the globe's cartridge may not reach: what stands on the globe of other years steps back,
         the sovereigns' medallions too where the year is outside the globe's own years (the globe's clock stands at its first day) */
      const route = routes.find((r) => r.id === spec.route), y = route?.year ?? 0;
      const year = (iso?: string): number => Number((iso ?? '').slice(0, 4));
      const far = ix.chapters.map((c, i) => ({ c, i })).filter(({ c }) => !(year(c.date.start) <= y && year(c.date.end ?? c.date.start) >= y));
      spuskDim = document.createElement('style');
      spuskDim.textContent = [...far.map(({ i }) => `.cg-spot[data-chapter="${i}"]`), ...[...ix.fields.values()].filter((b) => year(b.date.start) !== y).map((b) => `.cg-spot[data-battle="${b.id}"]`),
        `.cg-pin[data-year]:not([data-year="${y}"])`, '.cg-pin-group', '.cg-pin:not(.cg-pin-time)', '.cg-fig-scene'].map((q) => `${q}:is(.cg-spot-on,.cg-pin-on,.cg-fig-on)`)
        .map((q) => `:root.cg-spusk-on ${q}`).join(',') + '{opacity:0!important;pointer-events:none!important;transition:opacity .6s}'
        /* the sovereigns' medallions are those of the globe's own day, not of the scene's year (Catherine II over 1752 would read as a mistake);
           on a scene's ladder, and on it only, what is of another age is off the globe: the globe itself keeps all of it */
        + ':root.cg-spusk-on .cg-fig{opacity:0!important;pointer-events:none!important}';
      document.head.append(spuskDim);
      wantPlay = false; clock.pause();
      void ROOM_SCENES[spec.route]?.().then((s) => { if (ladder?.spec === spec) { ladder.scene = s; if (descent) ladderSay(descent.stop); } });
      ladderGo('earth');
      return;
    }
    shell.element.classList.add('cg-spusk'); document.documentElement.classList.add('cg-spusk-on'); stage.descent = true; arcs.set(null, []);
    /* only what is of the year stands forward: the chapters and battles of other years, and doors to other years, a step back */
    const year = (iso?: string): number => Number((iso ?? '').slice(0, 4));
    const far = ix.chapters.map((c, i) => ({ c, i })).filter(({ c }) => !(year(c.date.start) <= 1812 && year(c.date.end ?? c.date.start) >= 1812 && isoToJdn(c.date.start) <= SPUSK.jdn));
    const farBattles = [...ix.fields.values()].filter((b) => year(b.date.start) !== 1812 || isoToJdn(b.date.start) > SPUSK.jdn);
    spuskDim = document.createElement('style');
    spuskDim.textContent = [...far.map(({ i }) => `.cg-spot[data-chapter="${i}"]`), ...farBattles.map((b) => `.cg-spot[data-battle="${b.id}"]`), '.cg-pin[data-year]:not([data-year="1812"])', '.cg-fig-scene'].map((q) => `${q}:is(.cg-spot-on,.cg-pin-on,.cg-fig-on)`)
      .map((q) => `:root.cg-spusk-on ${q}`).join(',') + '{opacity:.16!important;transition:opacity .6s}';
    document.head.append(spuskDim);
    void ix.need(...SHELF_NAMES).then(() => { if (descent) spuskSay(descent.stop); });
    spuskGo('earth');
  };
  const stopSpusk = (): void => {
    spuskVeil?.remove(); spuskVeil = null; spuskWarOff();
    if (!descent) return;
    clearInterval(spuskWait);
    labLeave(); ladderMarksOff(); stage.riversQuiet = false; delete document.documentElement.dataset.ladder; descent.dispose(); descent = null; ladder = null; spuskHost?.remove(); spuskHost = null; stage.minard = false; stage.descent = false;
    shell.element.classList.remove('cg-spusk', 'cg-spusk-ground'); document.documentElement.classList.remove('cg-spusk-on', 'cg-spusk-man'); spuskDim?.remove(); spuskDim = null;
    if (/^#spusk(?:-|$)/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    dirty = true;
  };

  /* ───── «Связи» and the questions between the scenes (ui/links.ts, ui/pause.ts, globe/arcs.ts): everything they need of the page
     is here — the tab in the dock is the coordinator's to wire (links.show / links.toggle / pauses.enabled) ───── */
  const arcs = new Arcs();
  stage.addLayer(arcs.group);
  const sideColour = (side?: string) => ix.pkg.factions.find((f) => f.id === side)?.color ?? 'parchment';
  /* to the other end of a tie, by the page's own transitions; `false`: the page took the screen, the panel closes */
  const seekDay = (day: number | undefined): void => {
    if (day === undefined || !Number.isFinite(day) || Math.floor(day) === Math.floor(clock.frame.day)) return;
    leaveOrCancel();
    stage.release(); clock.flyTo(ix.tOfDay(Math.floor(day) + 0.5)); dirty = true;
  };
  /* «Связи» reads every shelf — its ties run through everything the cartridge knows — and is put together on its first opening */
  let links: LinksPanel | null = null, linksAsk: Promise<LinksPanel> | null = null;
  const linksWait = document.createElement('p');
  linksWait.className = 'cg-sheet-wait'; linksWait.textContent = 'Загружается…';
  const readyLinks = (): Promise<LinksPanel> => (linksAsk ??= Promise.all([ix.need(...SHELF_NAMES), import('./ui/links')]).then(([, { mountLinks }]) => {
    const l = mountLinks(shell.element, ix, {
      go: (to, link, e) => {
        const day = link.basis.from !== undefined && Number.isFinite(link.basis.from) ? link.basis.from : e.from;
        switch (to.kind) {
          case 'chapter': { const c = ix.chapters.find((x) => x.id === to.id); if (c) { leaveOrCancel(); stage.release(); clock.flyTo(c.timelineStart); dirty = true; } return true; }
          case 'battle': if (stage.battle?.id !== to.id) enterField(to.id); return true;
          case 'line': { const b = link.relation === 'line-of' ? ix.battles.get(link.basis.record.split('/')[1] ?? '') : undefined; if (b) { if (stage.battle?.id === b.id) fieldBar.setMinutes(Number(link.basis.note!.slice(0, 2)) * 60 + Number(link.basis.note!.slice(3, 5))); else enterField(b.id, link.basis.note?.slice(0, 5)); } return true; }
          case 'lesson': { const l = ix.pkg.lessons?.find((x) => x.id === to.id); if (l?.kind === 'ground' && l.battleId && grounds.some((g) => g.battleId === l.battleId)) { if (stage.battle?.id !== l.battleId) enterField(l.battleId, l.minute, { ground: true }); else openGround(); } return true; }
          case 'person': { seekDay(day); const at = ix.personAt(to.id, day ?? clock.frame.day)?.at; if (at) stage.glance(at.lat, at.lng); dirty = true; return true; }
          case 'place': case 'node': case 'event': case 'fire': case 'region': seekDay(day); if (e.at) stage.glance(e.at.lat, e.at.lng); dirty = true; return true;
          default: return true;
        }
      },
      arcs: (from, list) => { arcs.set(stage.battle ? null : from, list.map((a) => ({ lat: a.at.lat, lng: a.at.lng, color: a.relation === 'led-to' ? 'gold' : a.to.kind === 'person' || a.to.kind === 'unit' ? sideColour(a.side) : a.to.kind === 'place' ? 'gold' : 'parchment' }))); dirty = true; },
      read: (ref) => { const r = ref.kind === 'node' ? { kind: 'doc' as const, id: ref.id } : ref.kind === 'person' || ref.kind === 'unit' || ref.kind === 'battle' || ref.kind === 'event' ? { kind: ref.kind, id: ref.id } : null; if (r) withRoom((room) => room.go(r)); },
      touched,
    }, {
      /* the thing of the moment: the leader the camera follows, the battle of this day, the scene's place, the chapter */
      subject: () => {
        if (stage.battle) return { kind: 'battle', id: stage.battle.id };
        const f = clock.frame, day = Math.floor(f.day);
        if (stage.following?.kind === 'person') return { kind: 'person', id: stage.following.id };
        const b = [...ix.fields.values()].find((x) => isoToJdn(x.date.start) <= day && day <= isoToJdn(x.date.end ?? x.date.start));
        if (b) return { kind: 'battle', id: b.id };
        /* a scene of the epoch is an event of the chronicle: its passages «привело к» start from it */
        const scene = ix.chronicle.find((e) => e.title === f.key.what && e.date.start === f.key.beat.date?.start);
        if (scene) return { kind: 'event', id: scene.id };
        return { kind: 'chapter', id: f.key.chapter.id };
      },
      launcher: false,
    });
    l.element.querySelector('.cg-links-close')?.addEventListener('click', () => { if (dock.current === 'links') dock.close(); });
    links = l;
    dock.renew('links');
    return l;
  }, (e: unknown) => { linksAsk = null; throw e; }));
  /* a find of a thing (D-36): onto its ground, the thing's card open; a ground already up comes to it at once, another is opened and
     comes to it once its things are laid (field3d/view.ts showThing) */
  const toThing = (battleId: string, thingId: string): void => {
    if (ground && stage.battle?.id === battleId) { ground.showThing({ id: thingId, hand: false, used: false }); return; }
    thingWant = thingId;
    if (stage.battle?.id === battleId) openGround();
    else enterField(battleId, undefined, { ground: true });
  };
  const showLinks = (ref: EntityRef): void => { readyLinks().then((l) => { l.show(ref); if (l.current) dock.open('links'); }, () => {}); };
  /* ───── «Находки» (ui/finds.ts): the list is read from a file beside the page; without it the film plays as it did ───── */
  let finds: FindsLayer | null = null;
  const findsMoment = (): void => finds?.moment({ chapterId: clock.frame.key.chapter.id, battleId: stage.battle?.id ?? null, minute: stage.battle ? fieldBar.value : 0 });
  /* read once the first frame is drawn: the rings are not part of it */
  const loadFinds = (): void => {
    if (!FINDS[era]) return;
    Promise.all([fetchRetry((window.__CHRONO_TEX ?? 'tex/') + FINDS[era]).then((r) => (r.ok ? r.json() : null)), import('./core/finds'), import('./ui/finds')]).then(([raw, { readFinds }, { mountFinds }]) => {
      const list = readFinds(raw);
      if (!list.length) return;
      finds = mountFinds(shell.element, ix, list, {
        camera: stage.camera, canvas: shell.canvas, heightKm: () => (stage.battle ? 0 : stage.distanceKm),
        next: (to) => showLinks(to), dirty: () => { dirty = true; }, busy: () => !!takeTouch || !!pauses?.open,
        toThing: (battleId, thingId) => toThing(battleId, thingId),
      });
      findsMoment(); finds.filming(filming); if (ground) finds.ground(ground.world);
    }).catch(() => { /* no finds: nothing else depends on them */ });
  };
  /* a touch on the globe as an answer: the point under the pointer on the unit sphere */
  let takeTouch: ((at: LatLng) => void) | null = null;
  /* …or on a battle's plan, or on the ground at 1:1 (the land under the pointer): the picture's own layers take the touch, a
     panel or a button does not */
  shell.element.addEventListener('click', (ev) => {
    if (!takeTouch || (ev.target as HTMLElement | null)?.closest('button,a,input,select,textarea,aside,section,nav,header,footer')) return;
    const at = ground ? ground.world.touch(ev.clientX, ev.clientY) : pointUnder(stage.camera, shell.canvas, ev.clientX, ev.clientY);
    if (at) takeTouch(at);
  }, true);
  /* a question about what is on the screen (key «?»; `window.__chrono.ask()`): the film's on the globe, the field's on a battle */
  let lineOfSight: typeof import('./field3d/sight') | null = null;
  const lookOver = (): See | null => {
    const g = ground?.world.relief;
    if (!g || !lineOfSight) return null;
    const { sight, where } = lineOfSight;
    return (eye, target) => {
      const a = g.toLocal(eye.lat, eye.lng), b = g.toLocal(target.lat, target.lng);
      if (!g.contains(a.x, a.z) || !g.contains(b.x, b.z)) return null;
      const s = sight(g, null, a.x, a.z, eye.above, b.x, b.z, target.above);
      return { visible: s.visible, blocker: s.blocker, where: where(s), hiddenAt: s.at >= 1000 ? `${(s.at / 1000).toFixed(1).replace('.', ',')} км` : `${Math.round(s.at / 10) * 10} м` };
    };
  };
  const ask = (): void => {
    Promise.all([readyPauses(), ix.need('lessons'), ground ? import('./field3d/sight').then((m) => { lineOfSight = m; }) : null]).then(([p]) => {
      const b = stage.battle, eyeOf = new Map((ix.pkg.lessons ?? []).filter((l) => l.battleId === b?.id).flatMap((l) => (l.perspectives ?? []).filter((q) => q.who).map((q) => [q.who!, q.eye] as const)));
      p.next({ t: clock.t, battleId: b?.id ?? null, see: lookOver(), eyeAbove: (h) => eyeOf.get(h.who) ?? 1.7 });
      touched();
    }, () => {});
  };
  /* the questions between the scenes: put together when the film first plays (or a question is asked), from the roads and the
     documents; until then the film plays as it did */
  let pauses: PausePanel | null = null, pausesAsk: Promise<PausePanel> | null = null;
  const readyPauses = (): Promise<PausePanel> => (pausesAsk ??= Promise.all([ix.need(...PAUSE_SHELVES), import('./ui/pause')]).then(([, { mountPauses }]) => (pauses = mountPauses(shell.element, ix, {
    pause: () => { clock.pause(); dirty = true; },
    play: () => { clock.play(); dirty = true; },
    pickOnGlobe: (take) => { takeTouch = take; shell.element.classList.toggle('cg-pause-pick', !!take); },
    glance: (lat, lng) => { stage.glance(lat, lng); dirty = true; },
    mark: (from, to) => { arcs.set(from ?? to, to ? [{ lat: to.lat, lng: to.lng, color: 'gold' }] : []); dirty = true; },
    links: (ref) => showLinks(ref),
    lesson: () => lesson,
    touched,
  })), (e: unknown) => { pausesAsk = null; throw e; }));

  /* ───────── the tabs of the main window ───────── */
  /* «Что посмотреть» (ui/contents.ts) and the reading room (ui/room.ts) are parts of the page read when first opened: until then
     a sheet shows one line, and the strip's count of the moment's documents and the regions' pins are kept here, as the room
     keeps them */
  const waitLine = (): HTMLParagraphElement => { const p = document.createElement('p'); p.className = 'cg-sheet-wait'; p.textContent = 'Загружается…'; return p; };
  let contents: Contents | null = null, contentsAsk: Promise<Contents> | null = null;
  const contentsWait = waitLine();
  const renderContents = (c: Contents): void => {
    c.render({ chapter: clock.frame.chapterIndex, battle: stage.battle?.id ?? null, ground: !!ground, following: stage.following?.kind === 'person' ? stage.following.id : null });
    if (finds) c.element.append(finds.counter);
  };
  const readyContents = (): Promise<Contents> => (contentsAsk ??= import('./ui/contents').then(({ Contents }) => (contents = new Contents(ix, grounds.map((g) => ({ battleId: g.battleId, name: g.name })), {
    chapter: (i) => { dock.close(); leaveOrCancel(); stage.release(); clock.flyTo(ix.chapters[i]!.timelineStart); touched(); },
    plan: (id) => { enterField(id); touched(); },
    ground: (id, who, time) => { enterField(id, time, { ground: true, eyes: who ?? '' }); touched(); },
    lessons: () => dock.open('lessons'),
    follow: (id) => { leaveOrCancel(); if (narrow.matches) dock.close(); stage.follow({ kind: 'person', id }); altimeter.set(stage.currentLevel, stage.following); touched(); },
    person: (id) => withRoom((r) => r.go({ kind: 'person', id })),
    place: (lat, lng) => { leaveOrCancel(); if (narrow.matches) dock.close(); stage.flyFree(lat, lng, 220, 38); touched(); },
    scene: (id) => { dock.close(); openScene(id); touched(); },
  }, otherEpochs(era, Object.keys(ERAS.eras)).map((e) => ({ title: e.title, years: e.years, href: epochHref(e.id, ERAS.default, location.search) })))), (e: unknown) => { contentsAsk = null; throw e; }));
  dock.add({ id: 'contents', label: 'Что посмотреть', short: 'Обзор', order: 10, more: () => !!stage.battle, panel: () => contents?.element ?? contentsWait, hint: 'Главы фильма, поля по часам, земля 1:1, уроки — и как управлять камерой',
    open: () => {
      if (contents) { renderContents(contents); return; }
      readyContents().then((c) => { renderContents(c); if (dock.current === 'contents') dock.renew('contents'); }, () => { contentsWait.textContent = 'Не загрузилось: проверьте соединение'; });
    } });
  /* «Тактика» (ui/tactics.ts) and «Связи» (ui/links.ts): their panels are the dock's sheets */
  dock.add({ id: 'links', label: 'Связи', order: 47, more: () => true, panel: () => links?.element ?? linksWait, hint: 'С чем связано то, что на экране: люди, места, документы, сражения',
    open: () => { readyLinks().then((l) => { if (dock.current === 'links' && !l.current) l.toggle(); }, () => { linksWait.textContent = 'Связи не загрузились: проверьте соединение'; }); },
    close: () => links?.hide() });
  /* the reading room is one sheet with three doors: the lessons' shelf, the moment's documents, the library */
  /* the layer of knowledge (решение автора проекта 8 декабря 2026 г.): «Источник» under a line over the picture opens its sheet;
     «О проекте и источниках» holds what the screen no longer says — the marks, how the film is made, the licences in full */
  const sourceSheet = new SourceSheet(ix);
  dock.add({ id: 'source', label: 'Источник', order: 97, transient: true, panel: sourceSheet.element });
  document.addEventListener(SOURCE_EVENT, (e) => { sourceSheet.show((e as CustomEvent<SourceNote>).detail); dock.open('source'); });
  /* «О проекте»: its code is a part of the page read the first time it is opened (D-38); till then its sheet holds a waiting line */
  const aboutWait = waitLine();
  let about: { draw(): void; element: HTMLElement } | null = null, aboutAsk: Promise<void> | null = null;
  const openAbout = (): void => {
    if (about) { about.draw(); return; }
    aboutAsk ??= import('./ui/about').then(({ About }) => { about = new About(ix, grounds); dock.renew('about'); about.draw(); },
      (e: unknown) => { aboutAsk = null; console.error(e); aboutWait.textContent = '«О проекте» не загрузилось: проверьте соединение'; });
  };
  dock.add({ id: 'about', label: 'О проекте', title: 'О проекте и источниках', order: 99, more: () => true, panel: () => about?.element ?? aboutWait,
    hint: 'Как читать источники, как сделан фильм, откуда карта и рельеф, лицензии', open: openAbout });
  const roomWait = waitLine();
  /* the room's part may come after the viewer has closed its tab or opened another: then it does not open by itself */
  const roomSheet = (id: string, route: Route): (() => void) => () => withRoom((r) => { if (dock.current !== id) return; dock.renew(id); r.toggle(true, dock.button(id) ?? undefined, route); });
  /* «Урок» (lesson/, LESSONS.md): the routes a teacher takes a class through — its part is read when first asked for; the short
     lessons on the ground («Урок за три минуты») stay on the reading room's shelf, one touch away from the sheet */
  let lessons: Lessons | null = null, lessonsAsk: Promise<Lessons> | null = null;
  const lessonsWait = waitLine();
  /* on a ground with its own «Урок» (the eyes, what is seen) the routes' tab steps aside, and comes back as «Маршрут» while a route
     is being made there */
  const lessonsShown = (): boolean => {
    const both = !!ground?.panels.lesson, l = dock.button('lessons')?.querySelector('.cg-dt-l');
    if (l) l.textContent = both ? 'Маршрут' : 'Урок';
    return !both || !!lessons?.editing;
  };
  dock.add({ id: 'lessons', label: 'Урок', order: 20, panel: () => lessons?.panel ?? lessonsWait, shown: lessonsShown,
    hint: 'Маршруты урока: остановки, пауза мира, указка и прожектор, свой маршрут ссылкой; уроки за три минуты',
    open: () => { if (!lessons) readyLessons().then(() => dock.renew('lessons'), () => { lessonsWait.textContent = 'Не загрузилось: проверьте соединение'; }); } });
  dock.add({ id: 'hours', label: 'Часы боя', short: 'Часы', order: 30, panel: fieldBar.element, shown: () => fieldBar.active && !filming, hint: 'Фаза этого часа, все фазы по часам, ключ плана',
    open: () => requestAnimationFrame(() => fieldBar.reveal()) });
  dock.add({ id: 'sync', shown: () => !['bastille','senate-1825'].includes(stage.battle?.id ?? ''), label: 'В это же время', short: 'Сейчас', order: 50, more: () => !!stage.battle, panel: () => room?.element ?? roomWait, room: true,
    /* S opens it over the globe only: on the ground S is a step back (field3d/shared/keys.ts) */
    hint: 'Что ещё происходило в этот момент: документы, свидетели, отклики со всех мест (на глобусе — клавиша S)',
    open: roomSheet('sync', { kind: 'day' }), close: () => room?.toggle(false) });
  dock.add({ id: 'library', label: 'Библиотека', order: 60, more: () => true, panel: () => room?.element ?? roomWait, room: true,
    hint: 'Читальный зал: учебник, статьи, архив, атлас эпохи',
    open: roomSheet('library', { kind: 'index', what: 'textbook' }), close: () => room?.toggle(false) });

  /* before the room is read: the count on «В это же время» and the regions' pins, as the room keeps them */
  const preCount = document.createElement('b');
  dock.button('sync')?.append(preCount);
  let preChapter = -1, roomAsk: Promise<Room> | null = null;
  /** the stops of the time machine on the globe: a gold diamond and the year, a touch opens the 1:1 scene. The globe shows the doors
   *  of two generations either side of the chapter (1812: Lomonosov's laboratory 1752 to Mendeleev's study 1869; not the Forum of
   *  AD 90, Kyiv 988 or Petrograd 1917); every door stays in «1:1 · Города». */
  const DOOR_YEARS = 60;
  function timePins(chapterIndex = clock.frame.chapterIndex): PinSpec[] {
    const c = ix.chapters[chapterIndex];
    const y0 = c ? jdnToGregorian(Math.floor(ix.dayOfT(c.timelineStart))).y - DOOR_YEARS : -Infinity;
    const y1 = c ? jdnToGregorian(Math.floor(ix.dayOfT(c.timelineEnd))).y + DOOR_YEARS : Infinity;
    return (ERAS.routes[era] ?? []).filter((r) => r.engine === 'room' && r.at && ROOM_SCENES[r.id] && r.year >= y0 && r.year <= y1)
      .map((r) => ({ id: 'tm:' + r.id, name: r.title, count: 0, lat: r.at![0], lng: r.at![1], kind: 'time' as const, badge: r.year < 0 ? `${-r.year} до н. э.` : String(r.year) }));
  }
  function roomFollows(frame: Frame): void {
    if (room) { room.update(frame); return; }
    if (frame.chapterIndex === preChapter) return;
    preChapter = frame.chapterIndex;
    const n = ix.gridOf(preChapter).length;
    preCount.textContent = n ? String(n) : '';
    dock.button('sync')?.classList.toggle('cg-dt-empty', n === 0);
    stage.setPins([...pinsOf(ix, preChapter), ...timePins(preChapter)], null); stage.measureLabels();
  }
  function readyRoom(): Promise<Room> {
    return (roomAsk ??= import('./ui/room').then(({ Room }) => { preCount.remove(); return makeRoom(Room); }, (e: unknown) => { roomAsk = null; throw e; }));
  }
  /* after the first frame, when the browser rests, the scripts of the navigator and the room come in; they are built on first use */
  const warm = (): void => {
    /* the browser's rest, but no later than three seconds: a page that draws without pause has no rest to give */
    const idle = (f: () => void): number => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 3000 }) : window.setTimeout(f, 1500));
    /* and the synchrony grid's shelf: the ribbon «В это же время» reads its headlines */
    idle(() => { import('./ui/contents').catch(() => {}); import('./ui/room').catch(() => {}); ix.need('synchrony').catch(() => {}); void loadScenes(tex, ix.pkg.eraId).then(() => { dirty = true; }); warmPictures(); readyGuide().catch(() => {}); });   /* the scenes' marks and the chapters' pictures come after the first frame */
    /* P-16: the near people's skin (a 3 KB part and two pictures) at once after the first frame, not at a rest, which on a page that
       draws without pause comes late: sent to the GPU then, and not in the frame a scene's first near head is drawn in */
    import('./field3d/room/skin').then((s) => s.warmSkin(stage.renderer)).catch(() => {});
  };
  /** Something asks the room for a page: at once when it is in, when it comes otherwise. */
  function withRoom(fn: (r: Room) => void): void {
    if (room) fn(room);
    else readyRoom().then(fn, (e: unknown) => { console.error(e); roomWait.textContent = 'Читальный зал не загрузился: проверьте соединение'; });
  }
  /* «S» opens the moment's documents before the room is read; once it is, the room keeps its own keys */
  addEventListener('keydown', (e) => {
    if (paris) return;
    if (room || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.target instanceof HTMLInputElement) return;
    if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') { dock.open('sync'); e.preventDefault(); }
  });
  let storyFilm: import('./ui/storyfilm').StoryFilm | null = null;
  /* C-32: a day's story as a film over the screen — from the room's «Пройти по глобусу» or the globe's ribbon «Рассказ дня» */
  let storyBack: number | null = null;
  function playStory(story: DayStory, from: number): void {
      dock.close();
      /* the film's own camera is mid-flight on days between two scenes, and the globe's flags fade with its titles: the story
         holds the film at the last scene that has begun by its day, and gives the clock back as it was when it is left */
      const before = clock.frame.t;
      if (clock.frame.titles < 0.99) {
        const jd = isoToJdn(story.day);
        let at = -1;
        ix.beats.forEach((b, i) => { if (Math.floor(b.day) <= jd) at = i; });
        if (at >= 0) { clock.pause(); clock.scrubTo(ix.beats[at]!.t + 1e-6); dirty = true; }
      }
      storyBack = before;
      void import('./ui/storyfilm').then(({ StoryFilm: F }) => {
        storyFilm ??= new F(shell.element, {
          glance: (lat, lng) => { stage.glance(lat, lng); dirty = true; },
          pins: (specs, active) => {
            stage.setPins([...(specs ?? pinsOf(ix, clock.frame.chapterIndex)), ...timePins()], specs ? active : null);
            stage.measureLabels(); dirty = true;
          },
          arcs: (a, to) => { arcs.set(a, to.map((t) => ({ ...t, color: 'gold' as const }))); dirty = true; },
          picture: (key) => loadPictures(tex, ix.pkg.eraId).then((file) => {
            const pic = file ? [...Object.values(file.chapters), ...Object.values(file.beats)].flat().find((p) => p.key === key) : undefined;
            return pic ? { pic, url: tex + pic.src } : null;
          }),
          enter: (e) => { if (e.kind === 'field') enterField(e.id, e.time, e.minute !== undefined ? { minute: e.minute } : undefined); else location.hash = '#ground-' + e.id; },
          left: (id) => { if (storyBack !== null) { clock.scrubTo(storyBack); storyBack = null; } shell.stale(); dock.open('sync'); if (id) withRoom((rr) => rr.showStop(id)); },
        });
        storyFilm.start(story, from);
        shell.stale(); dirty = true;
        /* the panel grows and shrinks from picture to picture: the room it keeps follows it */
        const sf = shell.element.querySelector<HTMLElement>('.cg-sf');
        if (sf && !sf.dataset.watched) { sf.dataset.watched = '1'; new ResizeObserver(() => { shell.stale(); dirty = true; }).observe(sf); }
      });
  }
  const makeRoom = (RoomClass: typeof Room): Room => {
  const r = new RoomClass(shell.element, dock.button('sync')!, ix, {
    glance: (lat, lng) => stage.glance(lat, lng),
    inset: () => remeasure(),
    pins: (specs, active) => { stage.setPins([...specs, ...timePins()], active); stage.measureLabels(); },
    touched,
    seekDay: (day) => { leaveOrCancel(); stage.release(); clock.flyTo(ix.tOfDay(day)); dirty = true; },
    follow: (t) => { leaveOrCancel(); stage.follow(t); altimeter.set(stage.currentLevel, stage.following); if (narrow.matches) dock.close(); dirty = true; },
    route: (pts) => { stage.setRoute(pts); dirty = true; },
    battle: (id, time) => enterField(id, time),
    /* 2.3 — a lesson on the ground: the battle at its hour, through the chosen eyes (the room closes, the ground opens) */
    ground: (id, time, who) => {
      /* a ground that is open stays under the closing haze until the new one is built (`fieldNow` closes it) */
      dock.close();
      enterField(id, time, { ground: true, eyes: who });
    },
    textures: window.__CHRONO_TEX ?? 'tex/',
    /* C-32: a day's story as a film over the screen — the sheet folds away, the film's titles step back, the globe goes place
       to place; on leaving, the sheet opens again on the picture it stood at */
    storyFilm: (story, from) => playStory(story, from),
  });
  /* the room opened by itself (a pin, a link, its key) or turned to another page: the strip marks the door it stands behind */
  r.onState = (open, route) => dock.mark(!open ? null : route.kind === 'day' ? 'sync' : 'library');
  room = r;
  r.update(clock.frame);
  return r;
  };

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
  /* a phone keeps the strip's switches under «Ещё»: the way to Subhasta, «Только поле» on the ground, the projector */
  dock.extras = () => {
    const out: { label: string; run(): void; pressed?: boolean; href?: string }[] = [];
    const clean = shell.tools.querySelector<HTMLButtonElement>('.cg-g-clean');
    if (clean) out.push({ label: 'Только поле', run: () => clean.click() });
    out.push({ label: 'Проектор (крупно, для класса)', run: () => setLesson(true) });
    if (shell.home) out.push({ label: '← Subhasta', run: () => {}, href: shell.home.href });
    return out;
  };

  /* ───────── «Облёт»: the free camera, and a place's card ───────── */
  const coarse = matchMedia('(pointer: coarse)').matches;
  const freeButton = document.createElement('button');
  freeButton.type = 'button'; freeButton.className = 'cg-tool cg-free-btn';
  const labelFree = (on: boolean): void => {
    freeButton.textContent = on ? '↺ К фильму' : 'Облёт';
    freeButton.setAttribute('aria-pressed', String(on));
    freeButton.title = on ? 'Вернуть камеру фильма (Esc)' : 'Свободная камера: тяните Землю, колесом или щипком — ближе, двойным касанием — перелёт; камера остаётся там, где её оставили';
  };
  labelFree(false);
  freeButton.addEventListener('click', () => { if (stage.freeFlight) stage.leaveFree(); else stage.enterFree(); touched(); });
  shell.tools.prepend(freeButton);

  /* ───────── «Картины»: the chapter's pictures from museums and libraries (v70, core/pictures.ts), read after the first frame ───────── */
  let pictureViewer: PictureViewer | null = null;
  const showPictures = (): void => {
    if (!pictureViewer) return;
    const c = ix.chapters[clock.frame.chapterIndex];
    void loadPictures(tex, ix.pkg.eraId).then((file) => { pictureViewer?.set(c ? picturesOf(file, c.id) : []); sceneArtShown = '-'; sceneArt(clock.frame.key); });
  };
  /* the scene's own picture of the epoch (board A-8): a thumbnail beside «Подробнее» opens «Картины» on it */
  let sceneArtShown = '';
  const sceneArt = (key: { chapter: { id: string }; beat: { date?: { start: string; time?: string } } }): void => {
    const id = sceneIdOf(key.chapter.id, key.beat.date) ?? '';
    if (id === sceneArtShown || !pictureViewer) return;
    sceneArtShown = id;
    const list = pictureViewer.pictures, i = sceneArtIndex(list, id), p = list[i];
    shell.sceneArt(p ? { thumb: tex + (p.th ?? p.src), title: titleOf(p) } : null);
  };
  /* a measured ground stands where its field's centre is (the time machine's doors carry their own point) */
  let hereList: HereRoute[] | null = null;
  const hereRoutes = (): HereRoute[] => hereList ??= routes.map((r) => {
    const c = r.at ? null : ix.fields.get(r.id)?.centre;
    return c ? { ...r, at: [c.lat, c.lng] as [number, number] } : r;
  });
  /* the scene's gold place name leads on (board A-9): into the 1:1 place of this spot and these years, else to the day's documents */
  const hereNow = (): HereRoute | null => {
    const f = clock.frame;
    return hereDoor(hereRoutes(), f.where?.coord, jdnToGregorian(Math.floor(f.day + 0.5)).y);
  };
  function hereGo(): void {
    const door = hereNow();
    if (door) location.hash = '#ground-' + door.id;
    else shell.onSources();
  }
  let hereShown = '';
  const hereMark = (): void => {
    const all = document.querySelectorAll<HTMLElement>('.cg-fig-where');
    const k = `${clock.frame.where?.name ?? ''}|${Math.floor(clock.frame.day)}|${all.length}`;
    if (k === hereShown) return;
    hereShown = k;
    /* the globe keeps the names of earlier scenes' places, unseen; whichever stands now says the same — where the present one leads */
    const t = hereTitle(hereNow());
    for (const el of all) { el.title = t; el.setAttribute('aria-label', `${el.textContent ?? ''}: ${t}`); }
  };
  shell.onSceneArt = () => {
    const i = pictureViewer ? sceneArtIndex(pictureViewer.pictures, sceneArtShown) : -1;
    if (i >= 0) pictureViewer!.open(i);
  };
  const warmPictures = (): void => {
    void loadPictures(tex, ix.pkg.eraId).then((file) => {
      if (!file || pictureViewer) return;
      return import('./ui/pictures').then(({ PictureViewer: V }) => {
        pictureViewer = new V(shell.element, tex, () => ix.chapters[clock.frame.chapterIndex]?.title ?? '');
        shell.tools.prepend(pictureViewer.button);
        showPictures();
      });
    }).catch(() => {});
  };
  const freeHint = document.createElement('p');
  freeHint.className = 'cg-free-hint'; freeHint.setAttribute('aria-live', 'polite');
  freeHint.textContent = coarse ? 'Облёт: ведите — вращать Землю · щипок — ближе · двумя пальцами — повернуть и наклонить · двойное касание — перелёт'
    : 'Облёт: тяните — вращать Землю · колесо — ближе · правой кнопкой — повернуть и наклонить · двойной щелчок — перелёт · Esc — к фильму';
  shell.element.append(freeHint);
  let hintTimer = 0;
  const spotCard = document.createElement('section');
  spotCard.className = 'cg-spotcard'; spotCard.hidden = true; spotCard.setAttribute('role', 'dialog');
  shell.element.append(spotCard);
  let spotNow: Spot | null = null;
  function closeSpot(): void {
    if (!spotNow) return;
    spotNow = null; stage.spots.active = null; spotCard.hidden = true; dirty = true;
  }
  /* a place touched in free flight: the camera flies there, and the card says what there is — only what the cartridge holds */
  function openSpot(sp: Spot): void {
    spotNow = sp; stage.spots.active = sp.id;
    const b = sp.battleId ? ix.fields.get(sp.battleId) : undefined, c = sp.chapter !== undefined ? ix.chapters[sp.chapter] : undefined;
    stage.flyFree(sp.lat, sp.lng, b ? Math.max(60, b.extentKm * 12) : 180, 40);
    const title = b?.name ?? c?.title ?? sp.name;
    const kick = document.createElement('p'); kick.className = 'cg-spotcard-kick';
    kick.textContent = [c ? `Глава ${roman(c.order)} «${c.title}»` : '', b ? formatDual(b.date.start, b.date.end, ' г.', ix.dual) : c?.dateDisplay ?? ''].filter(Boolean).join(' · ');
    const h = document.createElement('h3'); h.textContent = title;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'cg-spotcard-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Закрыть карточку');
    x.addEventListener('click', () => closeSpot());
    const acts = document.createElement('div'); acts.className = 'cg-spotcard-acts';
    const act = (label: string, fn: () => void, main = false): void => {
      const a = document.createElement('button'); a.type = 'button'; a.textContent = label; if (main) a.className = 'cg-spotcard-go';
      a.addEventListener('click', () => { fn(); touched(); }); acts.append(a);
    };
    if (b && hasGround(b.id)) act('Земля 1:1', () => { closeSpot(); enterField(b.id, undefined, { ground: true }); }, true);
    if (b) act('План по часам', () => { closeSpot(); enterField(b.id); });
    act('В это же время', () => { stage.release(); clock.flyTo(b ? ix.tOfDay(isoToJdn(b.date.start) + 0.5) : c!.timelineStart); dock.open('sync'); });
    if (c) act('Глава фильма', () => { closeSpot(); stage.leaveFree(); clock.flyTo(c.timelineStart); });
    const note = document.createElement('p'); note.className = 'cg-spotcard-note';
    note.textContent = b && !hasGround(b.id) ? 'Земля 1:1 — в работе.' : '';
    note.hidden = !note.textContent;
    spotCard.replaceChildren(x, kick, h, acts, note);
    spotCard.setAttribute('aria-label', title);
    spotCard.hidden = false; spotCard.style.visibility = 'hidden';
    dirty = true;
  }
  /** The card stands over its place, inside the screen and clear of the strip. */
  const placeCard = (): void => {
    if (!spotNow) return;
    const a = stage.spots.anchor(spotNow.id);
    if (!a) { spotCard.style.visibility = 'hidden'; return; }
    const w = spotCard.offsetWidth, h = spotCard.offsetHeight, top = shell.top.getBoundingClientRect().bottom + 10;
    const x = Math.min(innerWidth - w - 10, Math.max(10, a.x - w / 2));
    let y = a.y - h - 26;
    if (y < top) y = a.y + 26;
    spotCard.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    spotCard.style.visibility = 'visible';
  };
  stage.onFree = (on) => {
    shell.element.classList.toggle('cg-free', on);
    labelFree(on);
    /* a dive into a 1:1 scene flies free but is not the viewer's flight: no hint over it */
    if (on && !diving) { freeHint.classList.add('cg-on'); clearTimeout(hintTimer); hintTimer = window.setTimeout(() => freeHint.classList.remove('cg-on'), 7000); }
    else { closeSpot(); freeHint.classList.remove('cg-on'); }
    altimeter.set(stage.currentLevel, stage.following);
    shell.stale(); dirty = true;
  };
  shell.lessonExit.addEventListener('click', () => setLesson(false));
  addEventListener('keydown', (e) => {
    if (paris) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement | null)?.closest?.('input,textarea,select')) return;
    const k = e.key.toLowerCase();
    if (k === 'h' || k === 'р') { setLesson(); e.preventDefault(); }
    else if ((k === 'l' || k === 'д') && !ground) { readyLinks().then((l) => l.toggle(), () => {}); e.preventDefault(); }
    else if (e.key === '?' || e.key === ',') { if (pauses?.open) pauses.hide(); else ask(); e.preventDefault(); }
    else if (k === 'escape' && lesson) { setLesson(false); e.preventDefault(); }
    else if (k === 'escape' && stage.freeFlight) { if (spotNow) closeSpot(); else stage.leaveFree(); e.preventDefault(); touched(); }
    else if ((k === 'pagedown' || k === 'pageup') && stage.battle && !ground) { stepPhase(k === 'pagedown' ? 1 : -1); e.preventDefault(); }
  });
  shell.onQuote = (nodeId) => withRoom((r) => r.openNode(nodeId));
  shell.onSources = () => dock.open('sync');
  /* «Следовать»: whom the camera follows stands in the strip; a touch lets him go */
  const followChip = document.createElement('button');
  followChip.type = 'button'; followChip.className = 'cg-tool cg-follow-chip'; followChip.hidden = true;
  followChip.addEventListener('click', () => { stage.setLevel('globe'); altimeter.set(stage.currentLevel, stage.following); touched(); });
  shell.tools.prepend(followChip);
  let followKey = '';
  const showFollow = (): void => {
    const f = stage.following, k = f ? `${f.kind}:${f.id}` : '';
    if (k === followKey) return;
    followKey = k;
    const name = !f ? '' : f.kind === 'person' ? ix.roster.get(f.id)?.short ?? '' : ix.tracks.find((t) => t.id === f.id)?.label ?? '';
    followChip.hidden = !name;
    const pre = document.createElement('span'); pre.className = 'cg-long'; pre.textContent = 'Следую: ';
    followChip.replaceChildren(pre, `${name} ×`);
    followChip.title = 'Камера ведёт его по дням фильма, по записям пакета. Нажмите — отпустить камеру';
    shell.element.classList.toggle('cg-following', !!name);
    if (dock.current === 'contents') dock.open('contents');
  };
  shell.extraKeep = () => {
    placeGlobeSame();
    const boxes = [];
    const r = dock.rect;
    if (r) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height });
    /* the door into the film and the folded camera's tab are words over the globe too: no name or mark under them */
    const door = shell.element.querySelector<HTMLElement>('.cg-entry'), camTab = shell.element.querySelector<HTMLElement>('.cg-chip-alt');
    /* C-32: the story's own panel over the globe: no flag or name under it */
    const film = shell.element.querySelector<HTMLElement>('.cg-story-film .cg-sf');
    /* A-37: the descent's rail and its words */
    for (const el of [descent?.element ?? null, film, altimeter.element, fieldBar.strip, links?.element, pauses?.element, globeRibbon.shown ? globeRibbon.element : null, door, camTab]) {
      if (!el || el.hidden) continue;
      const b = el.getBoundingClientRect();
      if (b.width) boxes.push({ x: b.left - 8, y: b.top - 6, w: b.width + 16, h: b.height + 12 });
    }
    return boxes;
  };
  scroll = new ScrollTrack(shell.element, ix, clock, {
    touched, release: () => stage.release(), zoom: (dy, x, y) => { stage.zoomBy(dy, x, y); dirty = true; },
    /* over a battle's plan, and in free flight, the wheel brings the picture nearer: the film keeps its time */
    field: () => !!stage.battle || stage.freeFlight,
  });
  const timeline = new Timeline(shell.timeline, ix, {
    scrub: (t) => { stage.release(); clock.scrubTo(t); },
    fly: (t) => { stage.release(); clock.flyTo(t); },
    step: (dir) => { stage.release(); clock.step(dir); },
    toggle: () => { stage.release(); clock.toggle(); },
    touched,
    scene: (id) => openScene(id),
  });
  /* the doors into the film: «Смотреть фильм» from the beginning; in a chapter with a measured battlefield, down onto it and
     into the battle's own film */
  let wantPlay = false;
  const entry = new FilmEntry(shell.element, ix, new Set(grounds.filter((g) => g.door !== false).map((g) => g.battleId)), {
    watch: () => {
      leaveOrCancel();
      room?.toggle(false);
      stage.release();
      wantPlay = true;
      clock.flyTo(0);
      touched();
    },
    ground: (id) => {
      clock.pause(); room?.toggle(false);
      enterField(id, undefined, { film: true });
      touched();
    },
  });
  let rider: ReturnType<typeof import('./field3d/courier/door').courierDoor> | undefined, asking = false;
  shell.canvas.addEventListener('pointerdown', touched);
  addEventListener('resize', () => { if (paris) return; stage.resize(); remeasure(); dirty = true; });
  /* a lost context draws nothing again: the baked relief and the ground's shadows live only on the GPU. The page says so over
     everything (even a 1:1 scene) and, if the browser hands the context back, reloads itself — the address keeps the place. */
  shell.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shell.fail('Графика была сброшена системой. Обновите страницу.', true); });
  shell.canvas.addEventListener('webglcontextrestored', () => location.reload());

  let chapter = -1, last = performance.now(), firstFrame = 0, drawing = false;
  let drawnAt = 0;
  let lessonGate: FrameGate | null = null;
  const tick = (now: number): void => {
    requestAnimationFrame(tick);
    /* no more than about 60 frames a second, whatever the panel: a 120 or 144 Hz laptop draws every second refresh (twice the
       frames would only heat the GPU and halve what each frame can spend); 60, 75 and 90 Hz draw every one. The time skipped
       goes into the next frame's step (`last` is not moved), and every engine borrows this loop: globe, field, town, pilot, scene */
    // Let the teacher's title and controls paint before resizing the projector.
    const player = lessons?.playing;
    if (player?.openingTeacher || !drawNow(now, drawnAt)) return;
    // U-20. The two windows share a thread. Drain outstanding projector work
    // first and keep only one globe or plan draw in flight while presenting.
    // Check before advancing last so the next step includes skipped refreshes.
    if (player?.teacherOpen && !paris && !ground) {
      if (!lessonGate) {
        lessonGate = new FrameGate(stage.renderer.getContext() as WebGL2RenderingContext);
        lessonGate.submit(0);
      }
      if (!lessonGate.ready()) return;
    } else if (lessonGate) { lessonGate.dispose(); lessonGate = null; }
    drawnAt = now;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (rider?.active) return;
    if (ground || paris) rider?.place(false, false);
    // The globe and both ground engines borrow this single animation loop.
    // Even a direct #read link needs one completed frame under the sheet.
    const reading = guide.reading && !pending && !!rail.dataset.ready;
    if (lab) return;
    if (paris) { paris.draw(now, reading); return; }
    if (ground) {
      if (!reading) shotTick(dt);
      ground.frame(now, reading);
      guide.project(ground.projection, filming || !!tactics?.open || !!pending || !!dock.current);
      placeDoors(filming || !!tactics?.open || !!pending || !!dock.current || lesson || !!comparing || reading);
      return;
    }
    /* a switch waits for its ground with the globe at rest, unless the globe is diving into the place */
    // Keep the last visible plan while its 1:1 engine and shelves load too.
    if (!diving && (pending || loadingPlan === groundAsk)) return;
    if (!stage.ready) { if (!globe) void ensureGlobe(); return; }
    /* «Смотреть фильм»: the flight back to the beginning first, then the film plays */
    if (wantPlay && !clock.busy) { wantPlay = false; clock.play(); dirty = true; }
    /* a frame that threw half-way (drawing still set) is drawn again: one bad frame must not freeze a still globe */
    if (drawing) dirty = true;
    if (!dirty && !clock.busy && !stage.handActive && !stage.steering && !stage.refining) return;
    dirty = false; drawing = true;
    const frame = clock.update(dt);
    shell.update(frame);
    globeSame(frame);
    entry.update(frame, clock.playing || wantPlay);
    const borodino = (stage.battle?.id ?? frame.key.chapter.id) === 'borodino';
    if (borodino && !asking) {
      asking = true;
      void import('./field3d/courier/door').then(m => {
        rider = m.courierDoor(shell.element, entry.element);
        dirty = true;
      }, () => { asking = false; shell.stale(); });
    }
    rider?.place(borodino && !lesson && !dock.current && !reading && !pending && !tactics?.open, !!stage.battle);
    roomFollows(frame);
    links?.update(frame.day); pauses?.update(frame, clock.playing); findsMoment();
    if (!pausesAsk && clock.playing) readyPauses().catch(() => {});
    timeline.update(frame, clock.playing);
    /* a ladder's globe is of its own year and close to the ground: the green calmer and darker than the globe's day near the ground */
    stage.draw(ladder && descent ? { ...frame, air: { ...frame.air, saturation: frame.air.saturation * 0.74, exposure: frame.air.exposure * 0.88 } } : frame, dt, shell.keep());
    if (ladder && descent) ladderMarksAt();
    lessonGate?.submit(0);
    if (diving && cloud && !cloudHeld) { const u = stage.diveProgress; cloud.style.opacity = (u <= 0.5 ? 0 : u >= 0.97 ? 1 : ((x) => x * x * (3 - 2 * x))((u - 0.5) / 0.47)).toFixed(3); }
    /* the first screen is drawn (tools/measure.mjs weighs what was asked for before it); the finds' rings come after it */
    if (!firstFrame) { firstFrame = Date.now(); loadFinds(); warm(); }
    showFollow();
    placeCard();
    altimeter.height(stage.distanceKm);
    finds?.frame();
    sceneArt(frame.key);
    hereMark();
    if (frame.chapterIndex !== chapter) {
      chapter = frame.chapterIndex;
      showPictures();
      if (!room?.open && !stage.battle && !fieldWaiting && !guide.reading) relink(`#${ix.chapters[chapter]!.id}`);
    }
    drawing = false;
  };

  /* All player entry points resolve a ground before parsing the legacy HHMM
     suffix. The pilot lives on the same stage without shifting the 1812 clock. */
  const routes = (ERAS.routes[era] ?? []).filter(r => r.engine !== 'field' || hasGround(r.id) && ix.fields.has(r.id));
  /* the dev server only: `#ground-_sample`, the parametric kit's sample (field3d/room/baroque.ts); a production build drops it */
  if (import.meta.env.DEV) routes.push({ id: '_sample', title: 'Образец: барокко', year: 1759, engine: 'room', secondary: true, place: 'Образец' });
  /* a 1:1 scene keeps its sandbox's state after «~» in the same address */
  const routeAt = (hash: string) => routes.find(r =>
    [r.id, ...(r.aliases ?? [])].some(id => hash.split('~')[0] === '#ground-' + id));
  let pending = '', started = 0, peak = 0, generation = 0, diving = false;
  /** The haze every change of place is made under: a cloud over the whole page. The globe dives into it before a place at 1:1
   *  opens (a field, a town, the Paris pilot, a 1:1 scene) and rises out of it when the place is left; between two places it closes
   *  over the one and thins over the other. One cloud at a time: the last to ask for it has it (`cloudAsk`), a place's first frame
   *  or a cancelled switch thins it, and it never outstays a place that does not draw (`cloudWatch`). */
  type Caption = { title: string; note: string };
  let cloud: HTMLDivElement | null = null, cloudAsk = 0, cloudWatch = 0, cloudHeld = false, diveAsk = 0;
  /** No haze and no flight: the page is not seen, or the viewer asked for less motion. */
  const still = (): boolean => document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yearOf = (y: number): string => (y < 0 ? `${-y} до н. э.` : String(y));
  const cloudOff = (ms = 520): void => {
    clearTimeout(cloudWatch);
    ++cloudAsk;
    const c = cloud;
    cloud = null;
    if (!c) return;
    const from = getComputedStyle(c).opacity;
    c.getAnimations().forEach((a) => a.cancel());
    c.animate([{ opacity: from }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
  };
  /** The cloud, made or taken over, still as open as it was; with the name of the place it closes over, read if the place is slow. */
  function haze(label?: Caption): HTMLDivElement {
    clearTimeout(cloudWatch);
    ++cloudAsk;
    let c = cloud;
    if (!c) {
      c = cloud = document.createElement('div');
      c.className = 'cg-cloud';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0;'
        + 'background:radial-gradient(ellipse at 50% 46%,#f3f5f6 0%,#dfe5ea 46%,#b9c4cd 100%)';
      document.body.append(c);
    }
    c.replaceChildren();
    if (label) {
      const card = document.createElement('p'), name = document.createElement('span'), rule = document.createElement('span'), note = document.createElement('span');
      /* a long name on a narrow screen is set in two lines, not past the edges */
      card.style.cssText = 'position:absolute;left:50%;top:46%;translate:-50% -50%;margin:0;display:grid;justify-items:center;gap:.9rem;'
        + 'width:max-content;max-width:88vw;text-align:center;text-wrap:balance;color:rgba(7,9,13,.8);opacity:0;transition:opacity .7s ease .45s';
      name.textContent = label.title;
      name.style.cssText = 'font:500 clamp(1.7rem,3.4vw,3.2rem)/1.05 var(--serif);letter-spacing:.03em';
      rule.style.cssText = 'width:3.2rem;height:1px;background:rgba(7,9,13,.34)';
      note.textContent = label.note;
      note.style.cssText = 'font:500 max(.68rem,10px)/1 var(--mono);letter-spacing:.26em;color:rgba(7,9,13,.58)';
      card.append(name, rule, note);
      c.append(card);
    }
    return c;
  }
  /** The cloud is closed: the name of the place comes up in it after a breath (a quick place opens before it is read). A place
   *  that never draws must not keep the page under the haze: it thins by itself, and the page's own line is read. */
  const closed = (c: HTMLDivElement, ms = 20000): void => {
    c.getAnimations().forEach((a) => a.cancel());
    c.style.opacity = '1';
    const card = c.firstElementChild as HTMLElement | null;
    if (card) card.style.opacity = '1';
    clearTimeout(cloudWatch);
    cloudWatch = window.setTimeout(() => cloudOff(), ms);
  };
  /** The haze closes over the picture; true when it is still this call's own once it has closed (no one took it or thinned it). */
  function cloudOn(ms = 340, label?: Caption): Promise<boolean> {
    const c = haze(label), ask = cloudAsk, from = Number(getComputedStyle(c).opacity);
    c.getAnimations().forEach((a) => a.cancel());
    if (from < 1) c.animate([{ opacity: from }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    return new Promise((done) => window.setTimeout(() => {
      const mine = cloud === c && ask === cloudAsk;
      if (mine) closed(c);
      done(mine);
    }, from < 1 ? ms : 0));
  }
  /** A change of place made under the haze: it closes over the picture, the change is made, and the haze thins over the new
   *  picture — unless the change opens a place, whose first frame thins it (`opens`). Something else that took the page meanwhile
   *  (another place chosen, the switch cancelled) leaves the change unmade. */
  function under(change: () => void, opens = false, label?: Caption): void {
    if (still()) { change(); return; }
    const token = generation;
    void cloudOn(340, label).then((mine) => {
      if (token !== generation) { if (mine) cloudOff(260); return; }
      change();
      if (mine && !opens) cloudOff(760);
    });
  }
  /** Where a place stands on the globe: a scene's own point, or the centre of the field it is laid on (a stop named after a field
   *  and a year — the pilot's — is on that field). */
  const placeOf = (route: GroundRoute | undefined): [number, number] | undefined => {
    if (!route) return undefined;
    if (route.at) return route.at;
    const c = (ix.fields.get(route.id) ?? ix.fields.get(route.id.replace(/-\d+$/, '')))?.centre;
    return c ? [c.lat, c.lng] : undefined;
  };
  /** Down to a place at 1:1. From the globe the camera dives to it on its cinematic curve — eased at both ends, rising over a long
   *  hop — and the haze closes over the picture in the last part of the dive; from another place, or from a battle's plan, the
   *  haze alone closes. The place then opens under the haze and comes out of it. Settles when the haze is closed (at once when
   *  there is nothing to cover). */
  function descend(at: [number, number] | undefined, label?: Caption): Promise<void> {
    if (still()) return Promise.resolve();
    if (paris || ground || stage.battle) return cloudOn(340, label).then(() => {});
    /* a page opened at the place's own address has shown no globe yet: there is nothing to fly from */
    if (!at || !stage.ready || !firstFrame) return Promise.resolve();
    const span = 2800, mine = ++diveAsk;
    diving = true; dirty = true;
    const c = haze(label);
    /* a haze already closed (a place was on its way when another was chosen) stays closed over the flight */
    cloudHeld = Number(getComputedStyle(c).opacity) > 0.5;
    if (cloudHeld) closed(c);
    /* the cloud follows the dive's own clock (drawn frame by frame in tick), so a slow machine never covers a globe still high up */
    return stage.dive(at[0], at[1], span).finally(() => {
      if (mine !== diveAsk) return;
      diving = false;
      if (cloud === c) closed(c);
    });
  }
  /** The way into a stop of the switcher; none between two views of the place that is open (it flies between them itself). */
  function diveInto(route: GroundRoute): Promise<void> {
    const same = !!paris && (route.engine === 'paris' ? paris.kind !== 'room' : route.engine === 'room' && standaloneId === route.id);
    if (same) return Promise.resolve();
    /* on a ladder the rail says where one is and in which year: the scene's own name and year (1752 under a ladder of 1756) are not
       put on its cloud */
    const label = ladder && descent ? undefined : { title: route.title, note: yearOf(route.year) };
    /* D-58: a page opened at a scene's own address has no globe to fly from. The scene's name stands on the haze at once, before
       its scripts are read and its picture is built (seconds on a machine without a graphics card), and the haze stays until the
       scene's first frame thins it (`shown`) */
    if (route.engine === 'room' && !(stage.ready && firstFrame) && !document.hidden) {
      const c = haze(label), card = c.firstElementChild as HTMLElement | null;
      if (card) card.style.transition = 'none';   // read at once: there is no flight to wait for
      closed(c, 60000);
      return painted();
    }
    return descend(placeOf(route), label);
  }
  /** after the browser has painted what was put on the page: two frames, then the next task */
  const painted = (): Promise<void> => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 0))));
  /** D-58: the scene's opening words under its name on the haze, while its picture is still being built; and a slow breath of the
   *  rule between them, drawn by the compositor, so the page shows it is alive when the page's own thread is busy */
  function hazeLine(text: string): void {
    const card = cloud?.firstElementChild as HTMLElement | null;
    if (!card || card.querySelector('.cg-cloud-line')) return;
    const line = document.createElement('span');
    line.className = 'cg-cloud-line';
    line.textContent = openingWords(text);
    line.style.cssText = 'max-width:min(34rem,84vw);font:400 clamp(1.02rem,1.3vw,1.2rem)/1.5 var(--serif);color:rgba(7,9,13,.76);text-wrap:pretty';
    card.append(line);
    if (!still()) card.children[1]?.animate([{ transform: 'scaleX(.25)', opacity: 0.35 }, { transform: 'scaleX(1)', opacity: 1 }],
      { duration: 1400, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  }
  /* ───────── the doors of a ground (field3d/shared/doors.ts) ─────────
     The 1:1 scenes of the time machine that stand on the open ground in its own year, each marked on its place with the globe's
     own mark of a place with something to see, its name and how far it is. A touch goes into the scene: the haze closes over
     the ground and the scene comes out of it (`switchTo`), with no way back through the list of places. */
  const doorLayer = document.createElement('div');
  doorLayer.className = 'cg-doors';
  doorLayer.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden';
  doorLayer.hidden = true;
  shell.element.append(doorLayer);
  let doorsFor: FieldView | null = null, doorMarks: { door: Door; el: HTMLButtonElement; far: HTMLElement; on: boolean; said: string; at: string; w: number; h: number; lift: number }[] = [];
  function clearDoors(): void { doorLayer.replaceChildren(); doorLayer.hidden = true; doorMarks = []; doorsFor = null; }
  /* the part of the picture a door's mark may stand in: clear of the page's strips on a wide screen; on a narrow one the strips
     are thinner and a mark may come nearer the edges (its name runs to the right of its point) */
  const doorKeep = (w: number, h: number): { top: number; right: number; bottom: number; left: number } => (w < 720
    ? { top: Math.min(138, h * 0.15), right: 96, bottom: Math.min(95, h * 0.1), left: 10 }
    : { top: 138, right: 140, bottom: 95, left: 34 });
  /** Every frame of an open ground: the marks follow the ground's camera; `hidden` — the picture is somebody else's (a film,
   *  a sheet, the projector, a switch under way). */
  function placeDoors(hidden: boolean): void {
    const g = ground, land = g?.projection.relief;
    if (!g || !land) return;
    if (doorsFor !== g) {
      clearDoors();
      doorsFor = g;
      const year = Number(stage.battle?.date.start.slice(0, 4));
      for (const door of doorsOf(routes, land, year)) {
        const route = routes.find((r) => r.id === door.id)!;
        const el = document.createElement('button'), name = document.createElement('span'), far = document.createElement('em');
        el.type = 'button'; el.className = 'cg-spot';
        el.title = 'Войти в сцену 1:1';
        el.setAttribute('aria-label', `${door.title}: войти в сцену 1:1`);
        el.dataset.door = door.id;
        name.textContent = door.title;
        far.style.cssText = 'font:500 max(.6rem,9px)/1 var(--mono);font-style:normal;letter-spacing:.14em;color:rgba(242,236,225,.72)';
        el.append(document.createElement('i'), name, far);
        el.addEventListener('pointerdown', (e) => e.stopPropagation());
        el.addEventListener('click', (e) => { e.stopPropagation(); void switchTo(route); });
        doorLayer.append(el);
        doorMarks.push({ door, el, far, on: false, said: '', at: '', w: 0, h: 0, lift: 0 });
      }
    }
    const hide = hidden || !doorMarks.length || shell.element.classList.contains('cg-clean');
    if (doorLayer.hidden !== hide) doorLayer.hidden = hide;
    if (hide) return;
    const cam = g.projection.camera, w = doorLayer.clientWidth, h = doorLayer.clientHeight;
    /* A-32: two doors that stand in one line of sight (Poklonnaya and Fili from Red Square) never lie one over the other: the
       nearer keeps its place, the farther stands a line higher, on a thin staff down to its point */
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    const order = [...doorMarks].sort((a, b) => Math.hypot(cam.position.x - a.door.x, cam.position.z - a.door.z) - Math.hypot(cam.position.x - b.door.x, cam.position.z - b.door.z));
    for (const m of order) {
      /* a little over the roofs, so the mark stands above its place and not in a wall */
      const p = doorAt(clipOf({ x: m.door.x, y: land.heightAt(m.door.x, m.door.z) + 14, z: m.door.z }, cam.matrixWorldInverse.elements, cam.projectionMatrix.elements),
        w, h, doorKeep(w, h));
      if (!!p !== m.on) { m.on = !!p; m.el.classList.toggle('cg-spot-on', m.on); }
      if (!p) continue;
      if (!m.w && m.el.offsetWidth) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
      const bw = m.w || 22 + m.door.title.length * 8, bh = m.h || 26;
      let lift = 0;
      const box = (): { x: number; y: number; w: number; h: number } => ({ x: p.x - 8, y: p.y - bh / 2 - lift * (bh + 4), w: bw + 8, h: bh });
      const hits = (k: { x: number; y: number; w: number; h: number }): boolean => { const b = box(); return b.x < k.x + k.w && b.x + b.w > k.x && b.y < k.y + k.h && b.y + b.h > k.y; };
      while (lift < 3 && taken.some(hits)) lift++;
      taken.push(box());
      if (lift !== m.lift) { m.lift = lift; m.el.style.setProperty('--door-lift', `${lift * (bh + 4)}px`); m.el.classList.toggle('cg-spot-lifted', lift > 0); }
      const at = `translate3d(${p.x}px,${p.y}px,0)`, said = doorDistance(Math.hypot(cam.position.x - m.door.x, cam.position.z - m.door.z));
      if (at !== m.at) { m.at = at; m.el.style.transform = at; }
      if (said !== m.said) { m.said = said; m.far.textContent = said; }
    }
  }
  const picker = groundSwitcher(host, routes, ERAS.bundles?.[era] ?? [], route => {
    school?.close();
    if (!route) { showGlobe(); return; }
    void switchTo(route, undefined, comparing && route.year === 1812 ? 'day' : undefined);
  }, { list: openSubjects(), open: (id) => void readySchool().then((s) => { quietFor(id); s.open(id); }, (e: unknown) => console.error(e)) });
  const rail = picker.rail;
  /* ───────── a school subject over the globe (src/subjects, board SCI-2): its page asks the globe to turn, comes down to a scene
     through the page's own dive and haze, and the scene stands over the page as the laboratory of a ladder does (`lab`) ───────── */
  let school: Subjects | null = null, schoolAsk: Promise<Subjects> | null = null;
  const quietFor = (id: string): void => { if (id) { if (descent) stopSpusk(); stage.descent = true; wantPlay = false; clock.pause(); dock.close(); closeSpot(); closeScene(); } };
  const readySchool = (): Promise<Subjects> => (schoolAsk ??= import('./subjects').then(({ subjects }) => (school = subjects({
    host: rail.parentElement!,
    fly: (p) => { stage.release(); stage.flyFree(...p); dirty = true; },
    point: (lat, lng) => {
      const u = llToVec(lat, lng), v = stage.camera.position.clone().set(u[0], u[1], u[2]), front = v.dot(stage.camera.position.clone().sub(v)) > 0;
      v.project(stage.camera);
      return front && v.z < 1 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null;
    },
    into: (at, title, note) => descend(at, { title, note }),
    mist: () => (still() ? Promise.resolve() : cloudOn(340).then(() => {})),
    clear: (ms = 760) => cloudOff(ms),
    depth: () => stage.diveProgress,
    took: (layer, place) => { labKeep = (window as { __chrono?: unknown }).__chrono; labHost = layer; lab = place; },
    gave: labLeave,
    rise: (at, p) => { if (!still()) stage.riseFrom(at[0], at[1]); stage.flyFree(...p); dirty = true; },
    address: relink,
    mark: (id) => { picker.subject(id); if (!id) { stage.descent = false; stage.leaveFree(); relink('#' + ix.chapters[clock.frame.chapterIndex]!.id); dirty = true; } },
  })), (e: unknown) => { schoolAsk = null; throw e; }));
  /** a subject's own address: `#chemistry`, or `#chemistry-copper` straight to its table; true when it was one */
  const schoolAt = (hash: string): boolean => {
    const want = subjectOf(hash);
    if (!want) return false;
    void ensureGlobe().then(() => {
      const go = (): void => { if (!firstFrame) { setTimeout(go, 300); return; } void readySchool().then((s) => { quietFor(want.subject.id); if (want.trial) s.enter(want.subject.id, want.trial.id); else if (s.current !== want.subject.id) s.open(want.subject.id); }); };
      go();
    });
    return true;
  };
  function walk(view?: NonNullable<GroundRoute['views']>[number]) {
    dock.close();
    ground?.setFilm(false);
    ground?.returnToStreet(view);
    groundLink();
  }
  function playBattle() {
    dock.close();
    ground?.setFilm(true);
    if (filming && stage.battle) relink('#film-' + stage.battle.id);
  }
  /* the guide over the ground of Europe is a part of its own, read after the globe's first frame (warm) or the moment a place of
     Europe asks for it, whichever is first (D-40); till then it reads nothing, draws nothing and holds no place open */
  type Guide = ReturnType<typeof Europe>;
  let guideIn: Guide | null = null, guideAsk: Promise<Guide> | null = null, guideWant: Parameters<Guide['select']> | null = null;
  const readyGuide = (): Promise<Guide> => guideAsk ??= import('./ui/europe').then(({ europe }) => {
    guideIn = europe(host, ix, routes, guideOps);
    if (guideWant) { guideIn.select(...guideWant); guideWant = null; }
    return guideIn;
  }, (e: unknown) => { guideAsk = null; throw e; });
  const guide = {
    get reading(): boolean { return guideIn?.reading ?? false; },
    project: (...a: Parameters<Guide['project']>): void => { guideIn?.project(...a); },
    select: (...a: Parameters<Guide['select']>): void => {
      if (guideIn) { guideIn.select(...a); return; }
      guideWant = a;
      if (a[0]) readyGuide().catch((e: unknown) => console.error(e));
    },
    open: (...a: Parameters<Guide['open']>): ReturnType<Guide['open']> => readyGuide().then((g) => g.open(...a)),
    close: (): void => { guideIn?.close(); },
  };
  const guideOps: Parameters<typeof Europe>[3] = {
    get minute() { return fieldBar.value; },
    visit: (route, action) => void switchTo(route, undefined, action),
    sound: on => ground?.sound(on),
    walk, film: playBattle,
    clear: () => dock.close(), layout: remeasure,
    address: page => {
      if (page) relink(page);
      else if (ground) {
        if (filming && stage.battle) relink('#film-' + stage.battle.id);
        else groundLink();
      } else if (paris?.address) relink(paris.address());
      else if (paris) relink('#ground-' + (['street','bread','moat','square','bridge'].includes(stage.renderer.domElement.dataset.view ?? '') ? 'bastille-1789' : 'notre-dame-1789'));
      else if (!pending && !stage.battle) relink('#' + ix.chapters[clock.frame.chapterIndex]!.id);
    },
    above: () => {
      if (tactics?.open) { dock.close(); return; }
      if (tactics?.available) dock.open('tactics');
      else dock.open('hours');
    },
    seek: m => {
      ground?.setFilm(false);
      fieldBar.setMinutes(m);
      touched();
    },
  };
  function selection(id: string, walking = true) {
    guide.select(id, !!id && comparing === id, walking);
    picker.active(id);
    peak = 0;
    rail.dataset.active = id;
    rail.dataset.maxCalls = '0';
    delete rail.dataset.ready;
    delete rail.dataset.ms;
  }
  function shown(id: string, calls: number) {
    if (rail.dataset.active !== id || pending && pending !== id) return;
    if (calls > peak) { peak = calls; rail.dataset.maxCalls = String(peak); }
    if (rail.dataset.ready === id) return;
    if (pending === id) rail.dataset.ms = String(Math.round(performance.now() - started));
    pending = '';
    rail.setAttribute('aria-busy', 'false');
    rail.dataset.ready = id;
    /* the place has drawn itself under the haze: the haze thins over it */
    if (!diving) cloudOff();
  }
  function unmountParis() {
    if (!paris) return;
    paris.dispose();
    paris = null; roomData = null;
    standaloneId = '';
    stage.resize();
    remeasure();
    selection('');
  }
  function holdCurrent(on: boolean) {
    if (ground) ground.switching = on;
    paris?.wait(on);
  }
  function cancelSwitch() {
    holdCurrent(false);
    ++generation;
    pending = '';
    rail.setAttribute('aria-busy', 'false');
    /* no place is on its way any more: a haze closed for it thins */
    cloudOff(260);
  }
  /** Back to the globe. Out of a place at 1:1 the way is the way in, turned round: the haze closes over the place, and the globe
   *  comes out of it low over the same point and rises — in free flight up to see the region round it, otherwise back to the
   *  film's line (a field's exit: `closeGround`). */
  function showGlobe() {
    /* a place that was on its way and is given up: the globe goes back up — from the dive to where it began, from the place
       the dive had come down to (nothing opened there yet) up to see the region round it */
    const given = !paris && !ground && !stage.battle ? placeOf(routes.find((r) => r.id === pending)) : undefined;
    cancelSwitch();
    if (given && diving) stage.undive();
    else if (given && stage.freeFlight && stage.distanceKm < 60) stage.flyFree(given[0], given[1], 900, 30);
    shell.wait(null);
    comparing = '';
    const leave = (): void => {
      const from = paris ? placeOf(routes.find((r) => r.id === standaloneId)) : undefined;
      unmountParis();
      if (from && !still()) stage.riseFrom(from[0], from[1]);
      if (stage.battle) leaveField();
      else {
        closeScene();
        relink('#' + ix.chapters[clock.frame.chapterIndex]!.id);
      }
      selection('');
      dirty = true;
      void ensureGlobe();
    };
    if (paris || ground) under(leave);
    else leave();
  }
  let plan: unknown;
  async function switchTo(route: GroundRoute, hash = '#ground-' + route.id, action?: 'film' | 'read' | 'day' | 'century', bookmark?: ReturnType<typeof readGroundAddress>) {
    const { id } = route;
    const token = ++generation;
    if (!bookmark && id === rail.dataset.active && rail.dataset.ready === id && (comparing === id) === (action === 'day')) {
      cancelSwitch();
      if (action === 'film' && isBattle(id)) playBattle();
      else if (action && action !== 'day') void guide.open(id, action);
      else {
        guide.close();
        if (paris) { relink(hash); paris.route(); }
        else walk();
      }
      return;
    }
    holdCurrent(true);
    pending = id;
    started = performance.now();
    rail.setAttribute('aria-busy', 'true');
    ++fieldAsk; ++groundAsk;
    fieldWaiting = false; shell.wait(null);
    sceneWant = null;
    clock.pause();
    wantPlay = false;
    try {
      if (route.engine === 'room') {
        /* D-58: with no globe to fly from, the name on the haze is painted before the scene's scripts are read */
        const dive = diveInto(route);
        if (!(stage.ready && firstFrame)) await dive;
        if (token !== generation) return;
        const scene = import.meta.env.DEV && id === '_sample' ? import('./data/eras/timemachine/_sample-baroque').then((m) => m.sampleBaroque) : ROOM_SCENES[id]!();
        const [[{ mountRoom }, data]] = await Promise.all([Promise.all([import('./field3d/room'), scene]), dive]);
        if (token !== generation) return;
        /* …and its opening words come under the name while the picture is built */
        if (cloud && !(paris && standaloneId === id) && !(ladder && descent)) { hazeLine(data.lede.text); await painted(); if (token !== generation) return; }
        comparing = '';
        leaveOrCancel();
        closeScene();
        closeSpot();
        dock.close();
        if (paris && standaloneId !== id) unmountParis();
        stage.release();
        relink(hash);
        selection(id);
        if (paris) { paris.wait(false); paris.route(); }
        else {
          const stops = routes.filter((r) => r.engine === 'room').map((r) => ({ id: r.id, title: r.title, year: r.year, place: r.place ?? '' }));
          /* where one can go on from the scene: the grounds and the scenes of its year near it (field3d/shared/doors.ts) */
          /* on a ladder's rung over the scene, the eye comes down onto the rung's own view (ui/ladders.ts) */
          const onto = ladder && descent && ladder.spec.route === id ? ladderRungs(ladder.spec).find((r) => r.id === descent!.stop)?.sight : undefined;
          paris = mountRoom(rail.parentElement!, stage.renderer, data, calls => shown(id, calls), stops, neighboursOf(route, routes, placeOf), onto ? { mode: 'room', ...onto } : undefined); standaloneId = id; roomData = data;
        }
        /* the scene is under its own haze now: the globe's cloud thins away over it */
        cloudOff();
      } else if (route.engine === 'paris') {
        /* the pilot opens like a scene: its part and its plan come in while the globe dives to the quarter, and its first frame
           thins the haze (`shown`) */
        const [pilot] = await Promise.all([import('./field3d/pilot').then(async (m) => { plan ??= await m.loadParisPlan(); return m; }), diveInto(route)]);
        if (token !== generation) return;
        if (paris?.kind === 'room') unmountParis();
        comparing = '';
        leaveOrCancel();
        closeScene();
        closeSpot();
        dock.close();
        stage.release();
        relink(hash);
        selection(id);
        if (paris) { paris.wait(false); paris.route(); }
        else { paris = pilot.mountParis(rail.parentElement!, stage.renderer, plan, calls => shown(id, calls)); standaloneId = 'bastille-1789'; }
      } else {
        /* a field or a town opens like a scene: what its ground reads comes in while the globe dives to it, the ground is built
           under the haze, and its first frame thins the haze (`shown`) */
        await Promise.all([ix.need(...GROUND_SHELVES), readyTactics(), stage.readyField(),
          import('./field3d/atlasView').then(m => { fieldEngine = m; }), diveInto(route)]);
        if (token !== generation) return;
        unmountParis();
        comparing = action === 'day' ? id : '';
        enterField(id, undefined, { ground: true, film: action === 'film' && isBattle(id), eyes: bookmark?.eyes ?? '', minute: bookmark?.minutes, arrived: true });
      }
      if (action && action !== 'day' && !(action === 'film' && isBattle(id))) {
        void guide.open(id, action);
        relink('#' + action + '-' + id);
      }
    } catch (error) {
      if (token !== generation) return;
      console.error(error);
      /* a place that failed while it was being built has given the canvas back (field3d/shared/borrow.ts): the globe comes back,
         with a line that says what happened; a part that did not arrive keeps its own line */
      const unbuilt = (error as Error | null)?.name === 'PlaceBuildError';
      if (unbuilt && !paris) showGlobe();
      else cancelSwitch();
      /* nothing opened where the globe was going: a dive still on its way turns back to where it began; one that had come down
         to the place rises from it, as the globe does on leaving a place */
      const at = placeOf(route);
      if (diving) stage.undive();
      else if (at && !paris && !ground && !stage.battle && stage.freeFlight && stage.distanceKm < 60) stage.flyFree(at[0], at[1], 900, 30);
      shell.wait(unbuilt ? 'Это место не открылось. Глобус на месте — выберите другое.' : 'Земля не загрузилась. Проверьте соединение.');
    }
  }
  /* the globe's relief is read once; a failed read is tried again after a pause that doubles (2 s … 30 s), never once a frame */
  let globe: Promise<void> | undefined, globeTries = 0;
  function ensureGlobe() {
    return globe ??= stage.load(done => shell.progress(done)).then(() => {
      if (globeTries) shell.recovered();
      globeTries = 0;
      if (!paris && !ground) {
        shell.update(clock.frame);
        roomFollows(clock.frame);
        timeline.update(clock.frame, false);
        entry.update(clock.frame, false);
      }
      shell.ready();
      dirty = true;
    }).catch((e: unknown) => {
      console.error(e);
      const wait = Math.min(30, 2 ** ++globeTries);
      shell.fail(`Рельеф не загрузился. Проверьте соединение — новая попытка через ${wait} с.`, true);
      setTimeout(() => { globe = undefined; dirty = true; }, wait * 1000);
    });
  }
  setPath();
  function openAddress() {
    const bookmark = readGroundAddress(location.hash, ix.fields);
    const exact = bookmark && routes.find(r => r.id === bookmark.id);
    if (exact) {
      if (!stage.ready) shell.ready();
      void switchTo(exact, location.hash, undefined, bookmark);
      return;
    }
    const aligned = routes.find(r => r.year === 1812 && location.hash === '#day-' + r.id);
    if (aligned) {
      if (!stage.ready) shell.ready();
      void switchTo(aligned, undefined, 'day');
      return;
    }
    const target = readPlace(location.hash);
    if (target) {
      const { id, how } = target;
      const dest = routes.find(r => r.id === id);
      if (dest) {
        if (!stage.ready) shell.ready();
        void switchTo(dest, undefined, how);
        return;
      }
      if (['tilsit','vienna','emancipation','sevastopol'].includes(id)) {
        if (!ground && !paris) void ensureGlobe();
        void guide.open(id, how);
        return;
      }
    }
    const route = routeAt(location.hash);
    if (route) {
      if (!stage.ready) shell.ready();
      void switchTo(route, location.hash);
      return;
    }
    const hash = location.hash;
    const token = ++generation;
    unmountParis();
    void ensureGlobe().then(() => {
      if (token !== generation) return;
      if (deep && hash === initialHash) withRoom((r) => r.go(deep));
      /* the forms of a link the globe opens (core/address.ts) */
      const want = readAddress(hash);
      if (want?.kind === 'links') showLinks(want.ref as EntityRef);
      else if (want?.kind === 'film') {
        const f = grounds.find((x) => !want.battle || x.battleId === want.battle);
        if (f) enterField(f.battleId, undefined, { film: true });
      } else if (want?.kind === 'ground') {
        const g = grounds.find((x) => !want.battle || x.battleId === want.battle);
        if (g) enterField(g.battleId, want.time, { ground: true, eyes: want.eyes });
      } else if (want?.kind === 'scene') openScene(want.id);
      else if (want?.kind === 'plan' && ix.fields.has(want.battle)) enterField(want.battle, want.time);
      dirty = true;
    });
  }
  window.addEventListener('hashchange', event => {
    if (rider?.restored(event)) return;
    { const m = /^#spusk(?:-([\w-]+?))?(?:~.*)?$/.exec(location.hash); if (m) { school?.close(); void ensureGlobe().then(() => startSpusk(m[1])); return; } }
    if (schoolAt(location.hash)) return;
    school?.close();
    if (routeAt(location.hash) || /^#(ground|scene|plan|film|read|day)-/.test(location.hash)) {
      cancelSwitch();
      openAddress();
    } else if (paris || pending) showGlobe();
  });
  const spuskAt = /^#spusk(?:-([\w-]+?))?(?:~.*)?$/.exec(location.hash);
  if (spuskAt) void ensureGlobe().then(() => { const go = (): void => { if (firstFrame) startSpusk(spuskAt[1]); else setTimeout(go, 300); }; go(); });
  else if (!schoolAt(location.hash)) openAddress();

  /* ───────── the lesson mode (lesson/host.ts): what a route asks of the page, each the page's own act ───────── */
  const hhmmOf = (m: number): string => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}${String(Math.floor(m) % 60).padStart(2, '0')}`;
  const leaveForGlobe = (): void => { dock.close(); closeSpot(); if (paris || ground || stage.battle || pending) showGlobe(); else closeScene(); };
  const quiet = (): void => { if (lesson) setLesson(false); };   /* the projector hides the sheets: a detail that opens one lifts it */
  function doorByEye() {
    if (pending || paris?.kind !== 'room' || !roomData) return null;
    const s = paris.sight, here = roomData.spaces.find((x) => x.id === s.space);
    if (!here) return null;
    let best: { door: (typeof here.doors)[number]; far: number } | null = null;
    for (const door of here.doors) { const far = Math.hypot(door.at[0] - s.x, door.at[1] - s.z); if (!best || far < best.far) best = { door, far }; }
    if (!best) return null;
    return { here, door: best.door, far: Math.round(best.far * 10) / 10, next: roomData.spaces.find((x) => x.id === best!.door.to) };
  }
  const lessonHost: LessonHost = {
    era, ix, routes,
    film: (t) => { leaveForGlobe(); stage.leaveFree(); stage.release(); wantPlay = false; clock.flyTo(t); dirty = true; },
    overGlobe: (lat, lng, km, tilt, t) => { leaveForGlobe(); stage.release(); wantPlay = false; if (t !== undefined) clock.flyTo(t); stage.flyFree(lat, lng, km, tilt); dirty = true; },
    open: (hash) => {
      dock.close(); closeSpot();
      const page = routeOfHash(hash);
      if (page) { quiet(); withRoom((r) => r.go(page)); return; }
      relink(hash); cancelSwitch(); openAddress();
    },
    address: () => location.hash,
    eyes: (battle, minute, id) => {
      if (!ground || stage.battle?.id !== battle || pending) return false;
      fieldBar.setMinutes(minute);
      if (id) ground.eyesOf(id);
      touched();
      return true;
    },
    page: (ref) => { quiet(); withRoom((r) => r.go(ref)); },
    glance: (lat, lng) => { if (ground || paris) return; stage.glance(lat, lng); arcs.set({ lat, lng }, [{ lat, lng, color: 'gold' }]); dirty = true; },
    follow: (id) => { if (ground || paris) return; leaveOrCancel(); stage.follow({ kind: 'person', id }); altimeter.set(stage.currentLevel, stage.following); dirty = true; },
    take: (id) => {
      if (paris?.kind === 'room') { paris.take(id); paris.hand(); return true; }
      /* U-7: a thing of the field or the town (F-4, F-25): its card opens and it rises into the hand */
      if (ground && !pending) return ground.showThing({ id, hand: true, used: false });
      return false;
    },
    minutes: (m) => { if (!stage.battle) return false; fieldBar.setMinutes(m); touched(); return true; },
    sheet: (name) => {
      if (name === 'pictures') { const i = pictureViewer ? sceneArtIndex(pictureViewer.pictures, sceneArtShown) : -1; pictureViewer?.open(Math.max(0, i)); return; }
      quiet();
      dock.open(name);
    },
    hold: (on) => {
      if (pending) return;
      if (paris) { if (paris.kind === 'room') paris.hold(on); return; }
      if (ground) { if (on) ground.hold(); else if (!ground.running) ground.toggleLive(); return; }
      if (stage.battle) return;
      if (on) { wantPlay = false; clock.pause(); } else wantPlay = true;
      dirty = true;
    },
    held: () => (pending ? null : paris ? (paris.kind === 'room' ? paris.held : null) : ground ? !ground.running : stage.battle ? null : !(clock.playing || wantPlay)),
    placeKey: () => (pending ? '' : paris ? `scene:${standaloneId}` : ground ? `ground:${stage.battle?.id ?? ''}` : stage.battle ? `plan:${stage.battle.id}` : 'globe'),
    here: () => {
      if (paris) return { hash: paris.address?.() ?? location.hash, beat: null, title: routes.find((r) => r.id === standaloneId)?.title ?? '' };
      const b = stage.battle;
      if (b && ground) return { hash: filming ? `#film-${b.id}` : groundAddress(b, fieldBar.value, eyes), beat: null, title: `${b.name}, ${hhmmOf(fieldBar.value).replace(/(\d\d)(\d\d)/, '$1:$2')}` };
      if (b) return { hash: `#plan-${b.id}-${hhmmOf(fieldBar.value)}`, beat: null, title: `${b.name}: план` };
      if (sceneNow) return { hash: `#scene-${sceneNow.rec.id}`, beat: null, title: sceneNow.rec.title };
      const k = clock.frame.key;
      return { hash: `#${k.chapter.id}`, beat: k, title: k.what || k.chapter.title };
    },
    projector: (on) => { if (on !== undefined && on !== lesson) setLesson(on); return lesson; },
    closeSheet: () => dock.close(),
    openSheet: () => { quiet(); dock.refresh(); dock.open('lessons'); },
    shortLessons: () => { quiet(); withRoom((r) => r.go({ kind: 'index', what: 'lessons' })); },
    /* U-5: the view on the screen as a stop records it, and back to one (field3d/shared/sight.ts, F-21, F-22) */
    view: () => {
      if (pending) return null;
      if (paris) return paris.kind === 'room' ? { on: 'room', view: paris.sight } : { on: 'pilot', view: paris.sight };
      if (ground) return filming ? null : { on: 'ground', view: ground.sight };
      if (stage.battle) return null;
      const p = stage.freeSight;
      return p ? { on: 'globe', view: { lat: p.lat, lng: p.lng, km: p.distance, pitch: p.pitch, bearing: p.bearing } } : null;
    },
    hand: () => (ground && !pending && !filming ? ground.thing : null),
    showHand: (s) => (ground && !pending && !filming ? ground.showThing(s) : false),
    /* U-18: the door by the eye in a scene, and the walk through it */
    arriving: () => !pending && paris?.kind === 'room' && paris.arriving,
    prepare: (p) => {
      const route = routes.find((r) => r.id === p.id);
      const idle = (f: () => void): void => { if (window.requestIdleCallback) window.requestIdleCallback(f, { timeout: 4000 }); else window.setTimeout(f, 1500); };
      idle(() => {
        if (p.what === 'scene' && route?.engine === 'room' && ROOM_SCENES[p.id]) { import('./field3d/room').catch(() => {}); ROOM_SCENES[p.id]!().catch(() => {}); }
        else if (p.what === 'scene' && route?.engine === 'paris') import('./field3d/pilot').catch(() => {});
        else if (p.what === 'field' || p.what === 'plan' || p.what === 'film') { import('./field3d/atlasView').catch(() => {}); ix.need(...GROUND_SHELVES).catch(() => {}); }
      });
    },
    door: () => { const d = doorByEye(); return d ? { label: d.door.label, far: d.far, into: d.next?.name ?? '', inside: d.next?.kind === 'interior' && d.here.kind !== 'interior' } : null; },
    enter: () => { const d = doorByEye(); if (!d || paris?.kind !== 'room') return false; paris.walk(d.door.at[0], d.door.at[1]); return true; },
    see: (v) => {
      if (pending) return false;
      switch (v.on) {
        case 'room': return paris?.kind === 'room' ? paris.see(v.view) : false;
        case 'pilot': return paris && paris.kind !== 'room' ? paris.see(v.view) : false;
        case 'ground': if (!ground || filming) return false; ground.see(v.view); touched(); return true;
        case 'globe':
          if (ground || paris || stage.battle) return false;
          stage.flyFree(v.view.lat, v.view.lng, v.view.km, v.view.pitch, v.view.bearing); dirty = true; return true;
      }
    },
  };
  function readyLessons(): Promise<Lessons> {
    return (lessonsAsk ??= import('./lesson').then(({ mountLessons }) => (lessons = mountLessons(lessonHost)), (e: unknown) => { lessonsAsk = null; throw e; }));
  }
  /* a lesson's link, or a lesson this tab was in before a reload: its part comes in once the page has opened its own address */
  if (lessonWanted(initialHash)) void readyLessons().then((l) => l.fromAddress(initialHash).then((ok) => { if (!ok) l.resume(); }), (e: unknown) => console.error(e));
  addEventListener('hashchange', (e) => { const h = (() => { try { return new URL(e.newURL).hash; } catch { return location.hash; } })(); if (!lessons && h.startsWith('#lesson-')) void readyLessons().then((l) => l.fromAddress(h), () => {}); });

  void document.fonts.ready.then(() => { stage.measureLabels(); remeasure(); dirty = true; });
  requestAnimationFrame(tick);

  /* for the measuring tools and for a curious console */
  window.__chrono = { ix, clock, stage, lesson: lessonHost, get room() { return room; }, get standalone() { return paris; }, readyRoom, dock, openSpot, closeSpot, seek: (t: number): void => { clock.scrubTo(t); for (let i = 0; i < 200; i++) clock.update(0.05); dirty = true; }, field: enterField, leaveField,
    get links() { return links; }, get pauses() { return pauses; }, get tactics() { return tactics; }, get firstFrame() { return firstFrame; }, readyLinks, readyPauses, need: ix.need,
    arcs, finds: () => finds, ask, sameTime: openSameTime, ground: () => ground, openGround, closeGround, minutes: (m: number) => fieldBar.setMinutes(m), openScene, get scene() { return sceneNow; }, sceneAt: (u: number) => { if (shot) { shot.target = u; shotAt(u); } }, get shot() { return shot ? { u: shot.u, target: shot.target } : null; } };
}

/* `#bench`: the test bench of the soldiers' engine, in place of the film */
const host = document.getElementById('chrono');
if (host && /^#gagarin(-1961)?$/.test(location.hash)) {
  void import('./gagarin-1961').then(({ cabin }) => cabin(host)).catch((error: unknown) => {
    console.error(error);
    host.textContent = 'Кабина не загрузилась. Обновите страницу.';
  });
} else if (host && location.hash === '#proverka') {
  /* the check a person runs on his own machine: files, card and scenes in a minute, one sheet at the end */
  import('./proverka').then((m) => m.proverka(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Проверка не открылась. Обновите страницу.'; });
} else if (host && /^#(lomonosov(-1752)?|stol-himika(\/[\w-]+)?)$/.test(location.hash)) {
  /* «Прожить опыт Ломоносова»: a place of its own, read only when it is asked for */
  import('./lomonosov').then((m) => m.laboratory(host, { hearth: location.hash === '#lomonosov-1752', free: location.hash.startsWith('#stol-himika'), sheet: location.hash.split('/')[1] })).catch((e: unknown) => { console.error(e); host.textContent = 'Лаборатория не открылась. Обновите страницу.'; });
} else if (host && location.hash === '#mendeleev-son') {
  /* «Менделеев, 1869»: the dream of the table (board MEN-1) */
  import('./mendeleev').then((m) => m.mendeleev(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Сон не открылся. Обновите страницу.'; });
} else if (host && location.hash === '#duel') {
  /* «Дуэль Пушкина, глазами Данзаса» (board DP-1): a place of its own, read only when it is asked for */
  import('./duel').then((m) => m.duel(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Место дуэли не открылось. Обновите страницу.'; });
} else if (host && location.hash === '#duel-pushkin') {
  /* the same noon out of the sleigh: he who plays is Pushkin (board DP-4) */
  import('./duel/sleigh').then((m) => m.sleigh(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Сани не подали. Обновите страницу.'; });
} else if (host && location.hash === '#duel-ulica') {
  /* the same day, a quarter to one: the chain bridge, where Pushkin calls to him out of the sleigh (board DP-2) */
  import('./duel/street').then((m) => m.street(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Улица не открылась. Обновите страницу.'; });
} else if (host && location.hash === '#shchelochnye') {
  /* the alkali metals at Mendeleev's lamp (src/alkali): behind its address until it is accepted */
  import('./alkali').then((m) => m.alkali(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Опыт не открылся. Обновите страницу.'; });
} else if (host) {
  /* the cartridge: its core first — the film is drawn from it — and its shelves when something asks for them, files beside the page */
  const era = window.__CHRONO_ERA && ERAS.eras[window.__CHRONO_ERA] ? window.__CHRONO_ERA : ERAS.default;
  const files = ERAS.eras[era]!;
  /* a broken read is tried again (core/retry.ts): the core, the rivers and every shelf; a shelf that still fails may be asked for again */
  const json = <T>(path: string): Promise<T> => fetchRetry(path).then((r) => { if (!r.ok) throw new Error(path); return r.json() as Promise<T>; });
  /* …and the world's own layers the first frame draws (the rivers), in the same breath */
  const boot = location.hash === '#courier' ? import('./field3d/courier').then(m => m.startCourier(host))
    : location.hash === '#gallij' ? import('./gallium').then(m => m.gallium(host))
    : Promise.all([json<EraCore>(files.core), json<unknown>(ERAS.world.rivers)]).then(([core, rivers]) => {
    /* a shelf too heavy for one file comes as its pieces, read side by side and put back (core/shelves.ts joinShelf, D-55) */
    const ix = openEra(core, (name) => { const f = files.shelves[name]; return !f ? Promise.resolve({}) : typeof f === 'string' ? json<Shelf>(f) : Promise.all(f.map((p) => json<Record<string, unknown>>(p))).then((ps) => joinShelf(ps) as Shelf); });
    if (location.hash === '#bench') return Promise.all([ix.need(...SHELF_NAMES), import('./field3d/bench')]).then(([, { startBench }]) => startBench(host, ix.pkg));
    start(ix, core, era, riversOf(rivers));
    return undefined;
  });
  boot.catch((e: unknown) => { console.error(e); window.frameElement?.dispatchEvent(new Event('failed')); host.textContent = 'Данные эпохи не загрузились. Проверьте соединение и обновите страницу.'; });
}
