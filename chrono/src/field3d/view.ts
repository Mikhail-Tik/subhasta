import { readFieldData } from './fielddata';
import { dressFigures } from './shared/finish';
import { P as clothing } from './geometry';
import { VisibleFaces } from './visibleFaces';
import { FrameGate, softwareRenderer } from './shared/frameGate';
/* field3d/view.ts — the battlefield at 1:1: the real relief, the sun of the hour, the units where the sources put them.

   It opens from the plan, under the same panel and the same hours: the bar that moves the plan's units moves these, by the
   same rule (core/battle.ts), and the sun with them. What stands on the ground is what the cartridge knows and no more:
   - the land: measured (a radar model of the surface, the modern woods taken off by estimate); what grew on it in 1812 is a
     labelled reconstruction from the relief (field3d/cover.ts) until an old map is tied: strips of the three fields, meadows,
     shrub, yards, woods with their trees near the eye and grass at its feet (field3d/trees.ts);
   - places and units: signs on poles where the records put them, and the road each came by;
   - the armies: every unit of the records as battalions, squadrons and batteries on the ground (field3d/army.ts), marching in
     step between its records, running the last stretch of an attack, firing when the enemy is near, with the smoke of every
     volley; the strength is the unit's own record where the package has one, a stated scheme where it has not;
   - the figures: one battalion of five hundred men to measure the field by, said to be what it is (a scale, not a unit
     of the battle), which can be set down anywhere, formed in line, column or square, and marched.
   It draws with the globe's renderer (one WebGL context for the page) while the globe waits. */
import type { Pose } from './sceneshot';
import * as THREE from 'three';
import { texturesOf } from './shared/textures';
import { airAt, type AirNow } from '../core/air';
import { battleClock, goneLine, standsAt, unitsAt, type UnitAt } from '../core/battle';
import type { EraIndex } from '../core/era';
import { D2R } from '../core/math';
import { foliageOn, inWinter } from '../core/season';
import { PALETTE } from '../globe/tokens';
import type { ArchiveSheet, AtmosphereSpan, BattleUnit, Evidence, FieldFeature, Lesson, LessonPerspective, LiteraryLine, TacticalBattle } from '../types/chronoglobe';
import { GroundLesson, type Seen } from './lesson';
import { GroundTactics } from './tactics';
import { sight } from './sight';
import { AIR_GLSL, type Air, airOf, cloudCover, dayOfYear, localSun, MATERIAL, skyDome } from './common';
import { Crowd, type Formation, type Gait, type UnitPose, type UnitSpec, seedOf } from './crowd';
import { ARMY_NOTES, Army } from './army';
import { brookGeometry, BrookMap, brookMaterial, courses, crossings, townBrooks } from './brook';
import { RoadNet } from './crossing';
import { buildFloats } from './shared/floatbridge';
import { crenelsOf } from './shared/rampart';
import { buildDoorways, doorwaysOf } from './shared/towerdoors';
import { builtFrom, CityCut, fireGlow } from './citycut';
import { bodiesOf } from './cut';
import { Director } from './director';
import { Cover } from './cover';
import { Ground, groundBytes, type GroundManifest, ShadowMap, TERRAIN_FS, TERRAIN_VS } from './ground';
import { Narrator, type Voice } from './narrator';
import { Post } from './post';
import { preference, remember, Resolution, tiers, type Quality } from './shared/quality';
import { Rain } from './rain';
import { Smoke, type Emission } from './smoke';
import { FRIENDS_LINE, FRIENDS_NEAR, HIT_BASIS, hitLine, type Man, meets, menNear, type Met, outcomeOf, Stains, whereFallen } from './hit';
import { laidGeometry, PlanLaid } from './planlaid';
import { firearmOf, flight, GUN_BASIS, GUN_PROVENANCE, lineMeets, MISFIRE_LINE, reachLine, shotLine, stepDone, stepNow, STEPS_BASIS, stray, strayed, FIREARMS } from './musket';
import { Fire } from './fire';
import { Blaze } from './blaze';
import { NearTrees } from './neartrees';
import { Grass, Trees } from './trees';
import { City, type CityCard, FRINGE } from './city';
import { Life, type LifeCard, type LifeFile } from './life';
import { buildLandmarks, landmarkNote } from './landmarks';
import { CASTS, contactTexture, SunShadow } from './sunshadow';
import { EYE_CODES, bezier, createEye, easeFlight, hopOver, spring, type EyeHost, type Terrain } from './shared/eye';
import { say } from './shared/keys';
import { descentTo } from './shared/descent';
import { sightOf, type GroundSight } from './shared/sight';
import { Horizon, readFar } from './horizon';
import { readPlan, type CityView, type PlanLayer } from './plan1812';
import { evidenceRu, Persons } from './persons';
import { batteryFloorMaterial, batteryStrips } from './battery-floor';
import { Vignettes } from './vignettes';
import { COMPANIES, type Place, placeIn, postPlace } from './ranks';
import type { Self } from './self';
import type { RankLife } from './ranklife';
import { type Battery, GUN_SPREAD, hash11, RankSound } from './ranksound';
import type { Command } from './command';
import type { HandsData } from './shared/hands';
/** F-44: the eye of a man who stands in the ranks, m over the ground */
const RANKS_EYE = 1.64, RANKS_NEAR = 0.12;
import { sourceButton } from '../ui/source';
import { tie } from '../ui/format';
import { FieldThings, glassLine, glassOf, isMap, laidOn, lookAtWorn, lookDown, standBefore, standBy, type GlassMark, type Placed, type ThingState } from './things';
import { builtOn, settle, type Village, villagesOf } from './village';
import { Footing } from './footing';
import { buildRoads, buildWorks, castleCut, prepareWorks, roadMaterial, workGround, worksMaterial, type GroundStrip, type Work } from './works';
import { keepout, type Rect as KeepRect } from '../ui/keepout';
import './view.css';
/** a macrotask's pause: the page draws and answers between the stages of a long build (D-8) */
const breathe = (): Promise<void> => new Promise((resume) => {
  // Build between paints rather than stacking all tasks on the next input.
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resume(), { timeout: 32 });
  else setTimeout(resume, 0);
});

/** a line of speech in rows of about `n` letters */
const wrapWords = (text: string, n: number): string[] => text.split(' ').reduce<string[]>((rows, w) => { const last = rows[rows.length - 1]; if (last !== undefined && last.length + w.length < n) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w); return rows; }, []);

export interface FieldViewOptions {
  renderer: THREE.WebGLRenderer;
  /** the page's frame: the view's layer goes over the picture, under the panels */
  host: HTMLElement;
  ix: EraIndex;
  battle: TacticalBattle;
  ground: GroundManifest;
  /** where the page's relief files are */
  textures: string;
  minutes: number;
  /** After the GPU finishes all passes on the shared canvas. */
  onFrame?: (calls: number) => void;
  arrival?: import('../data/eras').GroundRoute['view'];
  /** come down to the opening view out of the sky (the page asks for it when the ground opens under its haze, main.ts) */
  descent?: boolean;
  onMinute?: (m: number) => void;
  /** where the narrator's recordings are (tools/narrate.py writes them), when the page has them */
  audio?: string;
  /** the room the sheet and the strips take: the view centres itself in the rest (the picture still fills the screen) */
  inset(): { left: number; bottom: number; right?: number };
  /** the lesson (H): the page puts every panel away; without an argument it toggles */
  lesson?(on?: boolean): void;
  /** to the next or the previous phase the sources name (a presenter's remote: PageDown, PageUp) */
  phase?(dir: 1 | -1): void;
  /** 2.3 — the lesson on the ground opens with these eyes (a perspective's id from the permanent link) */
  perspective?: string;
  /** the eyes changed: the page writes the permanent link to this moment */
  onPerspective?(id: string): void;
  /* the main window (ui/dock.ts): the view's controls live in the page's strips, its panels in the page's one sheet */
  /** the time strip's place for the clock's speed and the way down and up */
  strip?: HTMLElement;
  /** where the live clock's seconds are written */
  seconds?: HTMLElement;
  /** the top strip's switches: «Только поле» goes there */
  tools?: HTMLElement;
  /** the clock runs or holds (▶ on the strip shows which) */
  playing?(on: boolean): void;
  /** a picked record opens (true) or its sheet is put away (false) */
  sheet?(open: boolean): void;
  /** «Только поле» turned on or off: the page puts its sheet away */
  onClean?(on: boolean): void;
  /** the film paused: the synchrony of the minute's day («В это же время») */
  sameTime?(m: number): void;
  /** the film began (true) or ended (false): the page's hours strip and tabs give way to the film's own bar */
  onFilm?(on: boolean): void;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const short = (s: string): string => s.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const RANK: Record<BattleUnit['level'], number> = { army: 0, corps: 1, division: 2, detachment: 3, brigade: 4, regiment: 5, battery: 6 };
/** how far a record's place may be off, when the record says (in kilometres) */
function roughKm(placed: string): number {
  const m = /погрешность до ~?\s*([\d,.]+)\s*км/.exec(placed);
  if (m) return Number(m[1]!.replace(',', '.'));
  return /справочное значение|приблизительно/.test(placed) ? 1 : 0;
}

interface Line { pts: THREE.Vector3[]; width: number; colour: THREE.Color; lift: number; dash?: boolean; sign?: boolean }
type Pick = { kind: 'place'; f: FieldFeature } | { kind: 'unit'; x: UnitAt } | { kind: 'hq'; who: string; place: string; placed: string; prov: TacticalBattle['hq'][number]['provenance'] } | { kind: 'near'; id: string };

export class FieldView {
  private readonly o: FieldViewOptions;
  private readonly layer = document.createElement('div');
  /** where the layer stands on the page, read with the panels' boxes (A-32) */
  private layerAt = { x: 0, y: 0, t: -Infinity };
  private toLayer(r: KeepRect): KeepRect {
    const now = performance.now();
    if (now - this.layerAt.t > 400) { const b = this.layer.getBoundingClientRect(); this.layerAt = { x: b.left, y: b.top, t: now }; }
    return { x: r.x - this.layerAt.x, y: r.y - this.layerAt.y, w: r.w, h: r.h };
  }
  private readonly marks = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private readonly card = document.createElement('section');
  private readonly pickCard = document.createElement('aside');
  /** on the paused field, a figure touched: its unit, dress, weapon (field3d/army.ts, inspect) */
  private readonly inspectBox = document.createElement('aside');
  private readonly readout = document.createElement('p');
  private readonly scene = new THREE.Scene();
  private readonly fog = new THREE.FogExp2(0xadb8ca);
  private seaLevelDensity = 0;
  /** the clear air of the ground, without the hour's rain, smoke and haze (1/m) */
  private airBase = 0;
  protected readonly camera = new THREE.PerspectiveCamera(45, 1, 0.3, 70000);
  private ground: Ground | null = null;
  private shadow: ShadowMap | null = null;
  private crowd: Crowd | null = null;
  private cover: Cover | null = null;
  private plan: PlanLayer | null = null;
  private trees: Trees | null = null;
  private grass: Grass | null = null;
  private readonly post = new Post();
  private army: Army | null = null;
  private smoke: Smoke | null = null;
  private fire: Fire | null = null;
  /** a town's fire by its records (the plan's file brings the seats) */
  private blaze: Blaze | null = null;
  /** the rain of the air of the hour (core/air.ts), round the eye */
  private readonly rain = new Rain();
  /** the town one walks in (field3d/city.ts), where the plan's file brings one */
  private city: City | null = null;
  /** the light, the air and the clock every figure on this ground is drawn with: kept for a layer another module adds (a scene) */
  private light: Record<string, THREE.IUniform> | null = null;
  /** the life of its streets by the date (field3d/life.ts), from the file beside the page */
  private life: Life | null = null;
  /** «тогда»: an archive sheet beside the reconstruction from the same point */
  private readonly thenBox = document.createElement('figure');
  private tapTimer = 0;
  /** the commanders themselves where the records put their headquarters, and those beside them (field3d/persons.ts) */
  private persons: Persons | null = null;
  /** the things lying on this ground (the cartridge's `fieldThings`); the one whose card is open; the one asked into the hand
   *  while the eye is still on its way to it; whether the walker is held still for the hand */
  private things: FieldThings | null = null;
  /** H-38: people of the 1:1 scenes among the ranks, where the data have them; their own seconds, which never run faster than life */
  private vignettes: Vignettes | null = null; private told = 0;
  private thingOn = '';
  /* F-37: a glass raised to the eye — its thing, the lens the eye had before, the round with its line and its button */
  private planLaid: GroundTactics | null = null;
  /* F-42: the French plan of 1812 spread — its own drawing (its woods, the edge of what it surveyed) on the land */
  private surveyLaid: PlanLaid | null = null;
  /* F-39: a firearm levelled at the shoulder — its thing; the foot with what the piece can do and its buttons; how long till
     it comes down after a pull; what the last pull did (said on the card); the viewer's own powder smoke */
  private gun = '';
  private readonly gunBox = document.createElement('div');
  private readonly gunLabel = document.createElement('p');
  private readonly gunFlash = document.createElement('div');
  private gunDown = 0;
  private gunSaid = '';
  private ownSmoke: Emission[] = [];
  private treadAsk: ((trodden: GroundStrip[], shots: GroundStrip[], ruts: GroundStrip[]) => void) | null = null;
  /* F-40: the stains where the viewer's ball brought men down (none in the lesson) */
  private stains: Stains | null = null;
  private glass = '';
  private glassWas = 45;
  private glassTold = 0;
  private readonly glassBox = document.createElement('div');
  private readonly glassLabel = document.createElement('p');
  private readonly glassNote = document.createElement('p');
  /* how far off the glass meets the land (eased), and the point the crowd counts its detail from meanwhile */
  private glassFar = 800;
  private glassOn = 0;
  private readonly glassFrom = new THREE.Vector3();
  private handAsk = '';
  private handHolds = false;
  /** a thing's state asked for before the things were laid on the land (a lesson's stop at the ground's first frame) */
  private thingWant: ThingState | null = null;
  /** the thing the eye was sent to and has not yet come to (another flight — the ground's opening — may take the eye first: it
   *  is sent again when it stands), how many times it was sent, how long the camera has stood still, where it last was */
  private thingGo = '';
  private thingTries = 0;
  private stoodFor = 0;
  private readonly stoodAt = new THREE.Vector3();
  /** the battle's time in seconds: everything on the ground is a function of it; it runs at `rate` × real time when live */
  private sec = 0;
  private rate = 1;
  private readonly narrator: Narrator | null;
  private sky = skyDome();
  private terrainMat: THREE.ShaderMaterial | null = null;
  private trailMesh: THREE.Mesh | null = null;
  private readonly owned: { dispose(): void }[] = [];
  private readonly gate: FrameGate;
  private compact = false;
  private drawn = false;
  switching = false;
  private readonly software: boolean;
  private readonly cull: VisibleFaces[] = [];
  readonly projection = { camera: this.camera, relief: null as Ground | null };
  private resolution!: Resolution;
  private readonly lifetime = new AbortController();
  private ready = false;
  protected reading = false;
  private markup = '';
  private readonly labelPoint = new THREE.Vector3();
  private readonly sightLine = new THREE.Vector3();
  /* whether a sign is behind the relief: each test walks the ground along the line of sight, so a frame tests a few signs and the
     rest keep their last answer (a sign comes out from behind a hill a few frames late, not the frame rate) */
  private readonly behind = new Map<string, boolean>();
  private behindTurn = 0;
  private readonly minuteAt = (t: number) => this.film ? this.film.cut.minuteAt(t) : t / 60;
  private wind: [number, number] = [0, 0];
  private dead = false;
  /** the streets' life read with the ground's companions (fielddata.ts), used when the town is up */
  private lifeRaw: unknown = null;
  /** D-72: the streets' life on its way into the scene (warmed and added), waited for before the field's own programs are made */
  private lifeOn: Promise<unknown> = Promise.resolve();
  private last = performance.now();
  private minutes: number;
  private units: UnitAt[] = [];
  private picked: Pick | null = null;
  private sunNow = new THREE.Vector3(0, 1, 0);
  /** snow lies here on the day of the clock (core/season.ts) */
  protected winter = false;
  /** the leaves of the day of the clock (core/season.ts foliageOn): x how far the autumn has come, y 1 when they are down */
  private readonly foliage = { value: new THREE.Vector2() };
  private wood: NearTrees | null = null;
  /** the air of the hour: the sources' fog, haze, smoke and rain (core/air.ts) */
  private airNow: AirNow | null = null;
  /** the light of the hour (common.ts airOf), and the town's fire as one glow: its centre, radius and strength (0..1) */
  private lightNow: Air | null = null;
  private fireNow = { x: 0, z: 0, r: 1000, k: 0 };
  /** B-67: the pits and furrows of the fire round each work, shown from the hour it was first under fire */
  private readonly fireMarks: { mesh: THREE.Mesh; from: number }[] = [];
  /* the camera: what is wanted (rig), and where it is (pos, look), brought together on a damped spring */
  private rig = { mode: 'orbit' as 'orbit' | 'walk', tx: 0, tz: 0, dist: 6000, pitch: 34, bearing: 290, wx: 0, wz: 0, wb: 0, wt: -2, eye: 1.7 };
  /** 2.3 — the lesson on the ground, where the cartridge has one for this battle */
  private groundLesson: GroundLesson | null = null;
  /** the film of the battle (field3d/director.ts): while it directs, its camera stands over the rig and its pace over the clock */
  private film: Director | null = null;
  private villages: Village[] = [];
  /** what the works drew (walls, towers, houses): a town's film finds its streets and walls' walks in it */
  private worksGeo: THREE.BufferGeometry | null = null;
  /** the decks of bridges the records take up at an hour (L-74) */
  private readonly footing = new Footing();
  private readonly decks: { mesh: THREE.Mesh; until: number; from?: number }[] = [];
  private heroGeo: THREE.BufferGeometry | null = null;
  /** the sun's shadow map of buildings and trees (field3d/sunshadow.ts): the top tier only */
  private sunShadow: SunShadow | null = null;
  /** «Тактика сверху» (field3d/tactics.ts): while it is on, the camera stands straight over the field, north up */
  private tactics: GroundTactics | null = null;
  private rigBefore: typeof this.rig | null = null;
  /** «Глаз картины» (field3d/sceneshot.ts): while a scene after a painting opens, its curve holds the camera — a function of its clock */
  private shotPose: Pose | null = null;
  private readonly cleanButton = document.createElement('button');
  private clean = false;
  private setClean(on: boolean): void {
    this.clean = on;
    this.o.host.classList.toggle('cg-clean', on);
    this.cleanButton.textContent = on ? 'Показать всё' : 'Только поле';
    this.cleanButton.setAttribute('aria-pressed', String(on));
    this.cleanButton.title = on ? 'Вернуть вкладки, время и подписи (Esc)' : 'Убрать вкладки, время и подписи: только земля и картина (Esc — вернуть)';
    this.o.onClean?.(on);
  }
  /* the controls the view puts in the page's time strip: the clock's speed, and the way down to a man's height and back up */
  private readonly live = document.createElement('div');
  private readonly standButton = document.createElement('button');
  private standMode = '';
  /* the room the sheet takes, eased: the picture's centre glides aside rather than jumps */
  private readonly insetNow = { x: 0, y: 0 };
  /* a double tap: two taps within a third of a second, close together */
  private lastTap = { t: -1e9, x: 0, y: 0 };
  private readonly pos = new THREE.Vector3(0, 4000, 6000);
  private readonly look = new THREE.Vector3();
  private readonly keys = new Set<string>();
  /* the walker: at a man's height the shared eye of the 1:1 scenes has the camera (field3d/shared/eye.ts) — the same walk, the
     same flight F, the same walk to a touch. It hears the keys and the pointer through this view (`tell`), never by itself. */
  private walker: ReturnType<typeof createEye> | null = null;
  private walkerOn = false;
  private readonly walkerHeard: Record<string, ((e: unknown) => void)[]> = {};
  /* where the rig stood when the walker last read it: another hand moving the rig (a button, a double tap, a lesson) is seen by this */
  private readonly walkerAt = { wx: 0, wz: 0, wb: 0, wt: 0, eye: 0 };
  /* a hop: a view chosen by a command (a preset, the way up, the view from above) is flown to on a curve that rises in its
     middle, in a time that grows with the way; what the hand does (a drag, the wheel, a key) is followed at once, as before */
  private hopAsk = false;
  /** the opening view is still to be come down to (FieldViewOptions.descent): asked once, at the first frame drawn */
  private descentAsk = false;
  private hop: { t: number; span: number; a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; look: THREE.Vector3 } | null = null;
  /* the lens: what is wanted, reached on a spring (a painting's shot sets its own lens exactly, frame by frame) */
  private lensWant = 45;
  private lensAsked = false;
  private readonly lensV = { v: 0 };
  private drag: { x: number; y: number; pan: boolean; moved: number } | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  /* the scale battalion */
  private drill = 0;
  private bat = { on: false, x: 0, z: 0, yaw: -Math.PI / 2, form: 'line' as Formation, from: 'line' as Formation, since: -99, march: -1, placing: false };
  private batRow = 0;
  private readonly batSpec: UnitSpec = { id: 'scale', name: 'Мерка', kind: 'foot', men: 500, files: 167, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, headgear: 'kiver', palette: 0, stride: 0.7 };
  private readonly size = new THREE.Vector2();
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpW = new THREE.Vector3();
  private readonly tmpC = new THREE.Color(0.6, 0.62, 0.65);
  private readonly want = new THREE.Vector3();
  private readonly at = new THREE.Vector3();
  /* the lesson: only the field, the hour and one line; at most five names on the ground */
  private lessonOn = false;
  private readonly lessonBox = document.createElement('div');
  private lessonKey = '';
  /** 2.2 — the literary track: a poem's lines on the battle's clock, with the edition and the page under them */
  private readonly verse = document.createElement('figure');
  private verseKey = '';
  private lastRate = 1;

  constructor(o: FieldViewOptions) {
    const gl = o.renderer.getContext() as WebGL2RenderingContext;
    this.software = softwareRenderer(gl);
    this.gate = new FrameGate(gl, o.onFrame);
    this.o = o;
    this.scene.fog = this.fog;
    this.minutes = o.minutes;
    this.sec = o.minutes * 60;
    /* a ground whose manifest says it has no recorded voice asks for none (no request for a file that is not there) */
    this.narrator = o.audio && o.ground.voice !== false ? new Narrator(o.audio, o.battle) : null;
    this.layer.className = 'cg-g';
    this.marks.setAttribute('class', 'cg-g-marks');
    this.marks.setAttribute('aria-hidden', 'true');
    this.layer.append(this.marks);
    this.buildCard();
    this.pickCard.className = 'cg-g-pick'; this.pickCard.hidden = true;
    this.inspectBox.className = 'cg-g-inspect'; this.inspectBox.hidden = true; this.layer.append(this.inspectBox);
    /* the round of a glass (F-37): under it, what it is laid on and the way to lower it */
    {
      const row = document.createElement('div'), lower = document.createElement('button'), foot = document.createElement('div');
      this.glassBox.className = 'cg-g-glass'; this.glassBox.hidden = true;
      this.glassNote.className = 'cg-g-glass-note'; this.glassLabel.className = 'cg-g-glass-label'; row.className = 'cg-g-glass-row';
      this.glassLabel.setAttribute('aria-live', 'polite');
      lower.type = 'button'; lower.className = 'cg-g-glass-lower'; lower.textContent = 'Опустить трубу'; lower.setAttribute('aria-label', 'Опустить подзорную трубу');
      lower.addEventListener('click', () => this.lowerGlass());
      foot.className = 'cg-g-glass-foot';
      row.append(this.glassLabel, lower); foot.append(row, this.glassNote); this.glassBox.append(foot); this.layer.append(this.glassBox);
    }
    /* a piece at the shoulder (F-39): under the barrel, what it can do, «Огонь» and the way to bring it down; the flash of the
       priming by the face */
    {
      const row = document.createElement('div'), fire = document.createElement('button'), lower = document.createElement('button');
      this.gunBox.className = 'cg-g-gun'; this.gunBox.hidden = true;
      this.gunLabel.className = 'cg-g-gun-label'; this.gunLabel.setAttribute('aria-live', 'polite'); row.className = 'cg-g-gun-row';
      fire.type = 'button'; fire.className = 'cg-g-gun-fire'; fire.textContent = 'Огонь';
      fire.addEventListener('click', () => this.fireGun());
      lower.type = 'button'; lower.className = 'cg-g-gun-lower'; lower.textContent = 'Опустить ружьё';
      lower.addEventListener('click', () => this.lowerGun());
      row.append(fire, lower); this.gunBox.append(this.gunLabel, row);
      this.gunFlash.className = 'cg-g-gun-flash'; this.gunFlash.setAttribute('aria-hidden', 'true');
      this.layer.append(this.gunFlash, this.gunBox);
    }
    /* the relief's notice and disclaimer, as its licence asks them, stand in full in «О проекте и источниках» (ui/about.ts): the
       picture carries only the story (решение автора проекта 8 декабря 2026 г.) */
    const loading = document.createElement('p');
    loading.className = 'cg-g-loading'; loading.textContent = 'Поднимается рельеф поля…';
    this.lessonBox.className = 'cg-g-lesson';
    this.lessonBox.setAttribute('aria-live', 'polite');
    this.verse.className = 'cg-g-verse'; this.verse.hidden = true;
    /* «Только поле»: every tab, strip, name and caption away — the land and the picture alone; the same button (or Esc) brings
       them back. It stands among the top strip's switches (in the layer when the page gives no strip). */
    this.cleanButton.type = 'button'; this.cleanButton.className = 'cg-g-clean cg-tool';
    this.cleanButton.addEventListener('click', () => this.setClean(!this.clean));
    this.setClean(false);
    (o.tools ?? this.layer).append(this.cleanButton);
    /* the card («Вид и слои») and a picked record are the page's sheets (ui/dock.ts): the page frames them; here they wait */
    this.layer.append(loading, this.lessonBox, this.verse, this.taleBox);
    this.taleBox.className = 'cg-g-tale'; this.taleBox.lang = 'ru';
    if (this.narrator) this.layer.append(this.narrator.caption);
    o.host.append(this.layer);
    this.buildLive();
    (o.strip ?? this.card).append(this.live);
    this.scene.add(this.sky.mesh, this.rain.mesh);
    this.owned.push(this.rain, this.post);
    this.listen();
  }

  /** Reads the files, builds the land, and starts drawing. */
  async load(): Promise<void> {
    const base = this.o.textures, f = this.o.ground.files;
    const options = { signal: this.lifetime.signal };
    /* the plan of the time tied to this ground, when tools/plans_1812.py made one (named after the ground's file) */
    const planFile = f.ground.replace(/-ground\.(json|png)$/, '-plan1812.json');
    /* the land beyond the square, to the horizon (tools/horizon.py, field3d/horizon.ts); a grid in a PNG is read as bytes (gridfile.ts) */
    const farFile = f.ground.replace(/-ground\.(json|png)$/, '-far.$1');
    const body = (r: Response, file: string): Promise<unknown> => (file.endsWith('.png') ? r.arrayBuffer() : r.json());
    const farRaw = farFile !== f.ground ? fetch(base + farFile, options).then((r) => (r.ok ? body(r, farFile) : null)).catch(() => null) : Promise.resolve(null);
    const [raw, companions] = await Promise.all([
      fetch(base + f.ground, options).then((r) => { if (!r.ok) throw new Error(f.ground); return body(r, f.ground); }),
      readFieldData(base, f.ground, f, this.lifetime.signal),
    ]);
    const s = companions.streams, planRaw = planFile !== f.ground ? companions.plan : null;
    this.lifeRaw = companions.life;
    if (this.dead) return;
    const [{ heights, marks }, far] = await Promise.all([groundBytes(raw), farRaw.then(readFar)]);
    if (this.dead) return;
    const g = new Ground(this.o.ground, heights, marks);
    if ((planRaw as { city?: unknown } | null)?.city) g.fitRiver();   // a town's river and its banks, before anything stands on them
    this.ground = g;
    this.owned.push(g);
    /* both moments of one ground (Paris: 1789 and 1814) read one file: what stood only for a while is kept if it stood on the battle's day */
    const plan: PlanLayer | null = planRaw ? readPlan(planRaw, g, this.o.battle.date.start) : null;
    this.plan = plan;
    /* its brooks, before the army takes its places: nobody stands in them (L-74; army.ts lays its men out as it is built) */
    const run = s ? courses(g.streams(s)) : [], brooks = plan?.city ? townBrooks(run, plan.city.blocks) : run;
    g.brooks = new BrookMap(brooks);
    /* and its bridges and the columns' road, for those that go over a river (L-69) */
    g.roads = RoadNet.of(g, plan?.masonry ?? null, plan?.city?.march);
    this.shadow = new ShadowMap(g);
    this.owned.push(this.shadow);

    /* the figures' engine, standing on these heights, in these shadows */
    const crowd = new Crowd(g.heightTex, g.grid, 1024, 16);
    dressFigures(crowd.group, clothing);
    crowd.terrain(this.shadow.target.texture, g.curve);
    crowd.palette(0, { ...MATERIAL });
    this.crowd = crowd;
    this.owned.push(crowd);
    this.scene.add(crowd.group);
    this.batRow = crowd.add(this.batSpec);
    /* the earthworks where the cartridge places them, turned to the enemy (field3d/works.ts) */
    const works: Work[] = this.o.battle.features.filter((f) => f.point && (f.kind === 'fleche' || f.kind === 'battery' || f.kind === 'redoubt')).map((f) => {
      const q = g.toLocal(f.point!.lat, f.point!.lng);
      const trace = f.line && f.line.length >= 2 ? f.line.map((p) => g.toLocal(p.lat, p.lng)) : undefined;
      return { kind: f.kind === 'fleche' ? 'fleche' : f.kind === 'battery' ? 'lunette' : 'redoubt', x: q.x, z: q.z, yaw: this.facing(q.x, q.z), trace, palisade: /палисад/i.test(f.placed) };
    });
    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    /* the armies of the records, and the smoke of their fire */
    /* the villages the plan draws: the church where it marks one; the houses in two rows along the road (their number a scheme). Before the army takes
       its places: no body stands in a yard, and where there is no other place its files step round the izbas (L-114; a town's houses: below) */
    const villages = (this.villages = plan ? villagesOf(plan) : []), settled = villages.map((v) => settle(v, (x, z) => g.heightAt(x, z)));
    /* what grew on it: the reconstruction (cover.ts), cleared at the works and round the villages. Before the army: a wood tears its ranks, and nobody lies under their feet (L-115) */
    const local = (f: FieldFeature): { x: number; z: number } => g.toLocal(f.point!.lat, f.point!.lng);
    const placed = this.o.battle.features.filter((f) => f.point);
    /* villages: where the plan puts them, else where the cartridge does */
    const villagePts = [
      ...(plan?.villages ?? []).map((v) => ({ x: v.x, z: v.z, r: 200 })),
      ...placed.filter((f) => (f.kind === 'village' || f.kind === 'town') && !plan?.villages.some((v) => v.id === f.id)).map((f) => ({ ...local(f), r: 200 })),
    ];
    const cover = new Cover(g, {
      villages: villagePts,
      works: placed.filter((f) => ['fleche', 'redoubt', 'battery', 'height'].includes(f.kind)).map((f) => ({ ...local(f), r: 260 })),
      clear: plan?.city?.paving?.rect,
      ...(plan?.city?.style === 'paris' ? { fade: FRINGE } : {}),
    }, plan);
    this.army = new Army(this.o.battle, g, crowd, this.o.ix, 1, works, plan?.city ? [] : settled.flatMap((q) => q.yards), cover, plan?.masonry);
    const izba = builtOn(settled);
    if (!plan?.city && settled.length) crowd.among(izba);
    for (const t of this.army.ledgerNotes()) { const p = document.createElement('p'); p.textContent = t; this.card.querySelector('.cg-g-how')?.append(p); }
    this.smoke = new Smoke(crowd.uniforms, 14000);
    this.scene.add(this.smoke.mesh);
    this.owned.push(this.smoke);
    /* the shot in the air: roundshot, its ricochets and the earth it throws up; canister close in */
    this.fire = new Fire(g, crowd.uniforms);
    this.scene.add(this.fire.group);
    this.owned.push(this.fire);

    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    const drift = plan?.blazes.find(q => q.drift[0] || q.drift[1])?.drift;
    if (drift) this.wind = [drift[0], drift[1]];
    if (plan?.blazes.length) { this.blaze = new Blaze(g, plan.blazes); this.scene.add(this.blaze.mesh); this.owned.push(this.blaze); }
    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    this.cover = cover; this.army.woods(cover);   // L-95: horse doesn't ride through a wood
    this.owned.push(cover);
    {
      const how = this.card.querySelector('.cg-g-how'), sh = this.cover.shares, pc = (v: number): string => `${Math.round(v * 100)} %`;
      const p = document.createElement('p');
      p.textContent = `Доли на всей измеренной суше: лес ${pc(sh.wood)}, луга ${pc(sh.meadow)}, кусты ${pc(sh.shrub)}, дворы ${pc(sh.yard)}, остальное — пашня.${plan?.meta.todayCover === 'city' ? ' Сегодняшняя застройка лесом не считается: радар видит верх крыш. Леса того времени вокруг города не показаны: документа об их границах в источниках пакета пока нет.' : ''}`;
      how?.append(p);
      if (plan?.meta.note) {
        /* a ground whose plan file brings its own words (what was tied, how well, what is reconstruction) */
        const q = document.createElement('p');
        q.textContent = plan.meta.note;
        how?.append(q);
      } else if (plan && this.cover.planShares) {
        const m = plan.meta, ps = this.cover.planShares, q = document.createElement('p');
        q.textContent = `Документ: «${m.title}», ${m.author}, ${m.year} (${m.in}); скан экземпляра Библиотеки Конгресса — ${m.scan.read_url}. `
          + `Привязка к рельефу: ${m.tie.method}; ${m.tie.pairs} пар, ошибка ±${m.tie.rmsMetres} м (проверка по газетирной точке села Бородино — ${Math.round(m.tie.checkMetres)} м). `
          + `С плана взяты лес (знаки крон), Новая и Старая Смоленские дороги, места сёл Бородино (с церковью), Горки, Утица. `
          + `На земле, которую покрывает план: строевой лес ${pc(ps.wood)}, кустарник и подрост ${pc(ps.shrub)}, луга ${pc(ps.meadow)}, дворы ${pc(ps.yard)}. `
          + 'Для сверки — французская съёмка 1812 г. по разбору А. А. Парамоновой и А. Л. Александровского (2023, с. 97–98): строевой лес 5,5 %, прочий лес и кустарник 35,4 %, луга 15,7 %, сёла с огородами 1,6 %, пашня 41,7 %. '
          + 'Кустарник и подрост — реконструкция: где сегодня полог, а на плане леса нет. Дома — схема (число дворов не сверено); вид изб, дворов, улицы и храма с оградой, ширина и излучины ручьёв, мосты на дорогах — реконструкция. Церковь — по знаку плана, облик условный.';
        how?.append(q);
        const ev = this.cover.woodEvidence, sm = plan.survey?.meta;
        if (ev && sm) {
          const r = document.createElement('p'), ha = (x: number): string => `${Math.round(x).toLocaleString('ru-RU')} га`;
          r.textContent = `Второй документ лесов — ${sm.plan} (${sm.author}, ${sm.year}; ${sm.in}); рисунок привязан к рельефу: ${sm.tie.method}, ±${sm.tie.rmsMetres} м. `
            + `Где оба документа видят землю, лес на обоих — подтверждено: ${ha(ev.both)}; только у французов 1812 г. — упоминается: ${ha(ev.surveyOnly)}; только у Неелова 1839 г. — упоминается: ${ha(ev.planOnly)}. `
            + 'На земле лес стоит там, где его рисует хоть один документ. Набросок Лабома (5–6 сентября 1812 г.) искажён и к рельефу не привязан: он сверяет крупные массивы, но не контуры.';
          how?.append(r);
        }
        /* the works and the land of 1812 on this plan: words the plan file does not bring yet (tools/plans_1812.py) */
        for (const t of ['Укрепления: батарея Раевского — люнет по размерам французского плана 1812 г. в разборе А. А. Парамоновой и А. Л. Александровского (2023, с. 132): фасы по 72 м, фланки по 19 м, горжа закрыта двойным бревенчатым палисадом, 18 орудий; угол на исходящем — реконструкция. Флеши и Шевардинский редут — пока схема в справочной точке (±1 км).', 'Покров 1812 года в рамке плана Неелова (1839) — леса, дороги и сёла с плана (привязка ±68 м); вне рамки и под ней — реконструкция. План Лабома (1814) — полевой набросок 5–6 сентября; к рельефу пока не привязан. Правила реконструкции: лес — где радарная съёмка видит полог сегодня (участки от гектара), но не у укреплений и не в деревнях; луга — на днищах долин, куда стекает утренний туман, и вдоль ручьёв; кусты — на крутых склонах оврагов; у деревень — дворы и огороды; остальное — пашня трёх полей полосами: рожь сжата (жнивьё), озимое поле вспахано и засеяно, овёс убирают (конец августа по старому стилю). Деревья в лесу — ель, берёза, сосна, осина, дуб в долях смешанного леса; трава и жнивьё у ног. Всё это — допущение, не съёмка 1812 года.']) { const w = document.createElement('p'); w.textContent = t; how?.append(w); }
      }
    }

    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    /* the land */
    const u = crowd.uniforms;
    /* the air lies on the field's own valleys: the fog's floor (core/air.ts) on the grid of the heights */
    u.uPool!.value = g.poolTex; (u.uPoolGrid!.value as THREE.Vector4).copy(g.grid); u.uCurveAir!.value = g.curve;
    let low = Infinity;
    for (const v of g.pool) if (v < low) low = v;
    (u.uHaze!.value as THREE.Vector4).set(0.0011, 55, 0, low);
    (u.uMist!.value as THREE.Vector4).set(0.045, 12, 0, low);
    const terrainUniforms = {
      uSun: u.uSun!, uSunColour: u.uSunColour!, uSky: u.uSky!, uGround: u.uGround!, uFog: u.uFog!, uFogDensity: u.uFogDensity!, uEye: u.uEye!,
      ...airOfCrowd(u),
      uShadeMap: { value: this.shadow.target.texture }, uCover: { value: g.coverTex }, uGrid: { value: g.grid }, uYRef: { value: g.yRef }, uCurveK: { value: g.curve },
      uLand: { value: cover.tex }, uTreeR: { value: 1100 }, uFoliage: this.foliage,
      uCity: { value: null }, uCityRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uCityOn: { value: 0 }, uCityFade: { value: 0 }, uYard: { value: null }, uYardOn: { value: 0 }, uCut: { value: null }, uCutRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uCutOn: { value: 0 },
      uShowCover: { value: 0 }, uContours: { value: 0 }, uRing: { value: new THREE.Vector4(0, 0, 0, 0) }, uRingColour: { value: new THREE.Color('#7a2418') }, uSide: { value: 0 },
      /* the marked water: a river of the time is drawn as water; a modern reservoir (the manifest says «водохранилище») stays hatched */
      uRiver: { value: this.o.ground.method.some((t) => /водохранил/i.test(t)) ? 0 : 1 },
      uRainFilm: { value: 0 },
      uSkyTop: this.sky.u.uTop!, uSkyHor: this.sky.u.uHor!, uSkyAnti: this.sky.u.uAnti!, uWaterTime: u.uTime!,
      uContact: { value: u.uPool!.value }, uContactRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uContactK: { value: 0 },
    };
    this.terrainMat = new THREE.ShaderMaterial({ uniforms: terrainUniforms, vertexShader: TERRAIN_VS, fragmentShader: TERRAIN_FS });
    const sideMat = new THREE.ShaderMaterial({ uniforms: { ...terrainUniforms, uSide: { value: 1 } }, vertexShader: TERRAIN_VS, fragmentShader: TERRAIN_FS, side: THREE.DoubleSide });
    const land = new THREE.Mesh(g.surface(), this.terrainMat);
    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    /* the land to the horizon round the square; where there is none, the square's cut sides, as on a museum's relief model */
    if (far) {
      const hz = new Horizon(g, far, terrainUniforms);
      this.scene.add(land, hz.mesh);
      this.owned.push(land.geometry, this.terrainMat, sideMat, hz);
      if (this.software) this.cull.push(new VisibleFaces(hz.mesh.geometry, 64));
      const q = document.createElement('p'); q.textContent = far.note; this.card.querySelector('.cg-g-how')?.append(q);
    } else {
      const sides = new THREE.Mesh(g.sides(40), sideMat);
      this.scene.add(land, sides);
      this.owned.push(land.geometry, sides.geometry, this.terrainMat, sideMat);
    }
    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    /* the woods near the eye, tree by tree, and the grass at its feet */
    const lightShared = {
      uHeight: u.uHeight!, uHRect: u.uHRect!, uCurve: u.uCurve!, uSun: u.uSun!, uSunColour: u.uSunColour!, uSky: u.uSky!, uGround: u.uGround!,
      uFog: u.uFog!, uFogDensity: u.uFogDensity!, uEye: u.uEye!, uShade: u.uShade!, uShadeOn: u.uShadeOn!, uTime: u.uTime!, uFoliage: this.foliage, ...airOfCrowd(u),
    };
    this.light = lightShared;
    const roads = (this.plan?.roads ?? []).map((r) => ({ pts: r.pts, width: r.id.startsWith('new') ? 12 : 8 }));
    const ways = [...roads, ...settled.flatMap((q) => q.streets.map((pts) => ({ pts, width: 5 })))];
    /* no tree and no grass on a road, in a street, in a house */
    g.lanes = new BrookMap([...ways.map((r) => ({ pts: r.pts, half: r.pts.map(() => r.width / 2) })), ...settled.flatMap((q) => q.shells)]);
    this.trees = new Trees(g, cover, lightShared, 1100);
    crowd.underTrees(this.trees);   // L-100: the men go round the trunks
    this.grass = new Grass(lightShared, cover.tex, g.grid, terrainUniforms, undefined, undefined, g.brooks, g.lanes);
    this.scene.add(this.trees.mesh, this.grass.mesh);
    this.trees.mesh.layers.enable(CASTS);
    /* L-60: round a man on foot the same trees in the round; their shadows stay the flat trees' (turned to the sun) */
    /* D-72: its leaves' sheet is handed to the GPU with its programs, not in the first frame the trees are seen in (0.46 s) */
    this.wood = new NearTrees(this.trees, lightShared, (o) => {
      o.traverse((m) => { const u = (m as THREE.Mesh).material instanceof THREE.ShaderMaterial ? ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms : null;
        if (u) for (const k in u) { const v = u[k]!.value; if (v instanceof THREE.Texture && v.image) this.o.renderer.initTexture(v); } });
      return this.post.warm(this.o.renderer, o, this.camera, this.scene);
    });
    this.scene.add(this.wood.mesh); this.owned.push(this.wood);
    this.persons = new Persons({ battle: this.o.battle, ix: this.o.ix, heightAt: (x, z) => g.heightAt(x, z), toLocal: (la, ln) => g.toLocal(la, ln), facing: (x, z, side) => this.facing(x, z, side), shared: lightShared });
    this.scene.add(this.persons.group);
    this.owned.push(this.persons);
    if (Vignettes.has(this.o.battle.id)) {
      this.vignettes = new Vignettes({ battle: this.o.battle.id, year: Number(this.o.battle.date.start.slice(0, 4)), light: lightShared, toLocal: (la, ln) => g.toLocal(la, ln), heightAt: (x, z) => g.heightAt(x, z),
        warm: (o) => this.post.warm(this.o.renderer, o, this.camera, this.scene) });
      this.scene.add(this.vignettes.group);
      this.owned.push(this.vignettes);
    }
    /* F-4: what lies on this ground to be taken up (schema 2.7) — under the light of the hour, on the relief */
    const lying = (this.o.ix.pkg.fieldThings ?? []).filter((t) => t.battleId === this.o.battle.id);
    if (lying.length) {
      const things = new FieldThings({ things: lying, scene: this.scene, camera: this.camera, light: lightShared, toLocal: (la, ln) => g.toLocal(la, ln),
        heightAt: (x, z) => g.heightAt(x, z), exposure: () => this.post.exposure * 1.22, frame: () => this.handFrame(),
        /* F-33: a thing a man keeps goes with that man — the army knows where he stands at this second */
        keeper: (unit, kind, near) => {
          const k = this.army?.wearer(unit, kind, near) ?? null;
          if (!k) return null;
          /* a unit that has marched off the ground's relief (the Guard on its way to the Petrovsky palace) keeps nothing here:
             the thing lies on its spot until the men are back */
          const [w0, n0, e0, s0] = g.bounds;
          return k.x > w0 + 20 && k.x < e0 - 20 && k.z > n0 + 20 && k.z < s0 - 20 ? k : null;
        },
        /* F-36: what the viewer has taken from a man, that man is drawn without — and with it again when it is given back */
        taken: (from) => this.crowd?.take(from) });
      this.things = things;
      this.owned.push(things);
      void things.build().then(() => { if (this.dead) return; this.fillThings(); const want = this.thingWant; this.thingWant = null; if (want) this.showThing(want); });
    }
    this.setQuality(preference());
    if (this.compact) this.cull.push(new VisibleFaces(land.geometry, 64, g));
    {
      /* a fortress wall and its towers, where the plan's file lays them on this ground (Smolensk, the Kremlin) */
      /* L-74: a crossing the records have as a bridge taken up at an hour (schema 2.9): its deck is a mesh of its own, there till then */
      const hour = battleClock(this.o.battle), taken = this.o.battle.features.filter((f) => f.kind === 'bridge' && f.gone && f.point).map((f) => ({ ...g.toLocal(f.point!.lat, f.point!.lng), until: hour(f.gone!.time, f.gone!.date) }));
      const over = crossings(brooks, roads).map((c) => ({ c, until: taken.find((t) => Math.hypot((c.x + c.to.x) / 2 - t.x, (c.z + c.to.z) / 2 - t.z) < 40)?.until }));
      const wg = await prepareWorks(breathe, this.lifetime.signal, g, works, villages, this.plan?.masonry ?? null, over.map(({ c, until }) => (until === undefined ? c : { ...c, logs: 'left' as const })), this.footing);
      if (!wg || this.dead) { wg?.dispose(); return; }
      const wm = worksMaterial(lightShared);
      for (const { c, until } of over) {
        if (until === undefined) continue;
        const deck = new THREE.Mesh(buildWorks(g, [], [], null, [{ ...c, logs: 'taken' }], this.footing, until), wm);
        deck.layers.enable(CASTS);
        this.scene.add(deck); this.owned.push(deck.geometry); this.decks.push({ mesh: deck, until });
      }
      /* L-119: the plan's bridges of boats, from their hour to their hour (shared/floatbridge.ts): those of the same hours in one mesh */
      const floats = this.plan?.masonry?.floats ?? [];
      for (const hours of new Set(floats.map((b) => `${b.from} ${b.until}`))) {
        const some = floats.filter((b) => `${b.from} ${b.until}` === hours), boats = new THREE.Mesh(buildFloats(g, some, this.footing), wm);
        boats.layers.enable(CASTS);
        this.scene.add(boats); this.owned.push(boats.geometry); this.decks.push({ mesh: boats, until: some[0]!.until, from: some[0]!.from });
      }
      /* L-119: the openings of the towers of a wall men stand on (shared/towerdoors.ts) */
      for (const w of this.plan?.masonry?.walls ?? []) if (w.guard?.length) {
        const up = (x: number, z: number): number => g.heightAt(x, z), towers = this.plan!.masonry!.towers, doors = new THREE.Mesh(buildDoorways(doorwaysOf(crenelsOf(w, towers, up), towers, w.pts, up)), wm);
        this.scene.add(doors); this.owned.push(doors.geometry);
      }
      this.worksGeo = wg;
      const worksMesh = new THREE.Mesh(wg, wm);
      worksMesh.layers.enable(CASTS);
      this.scene.add(worksMesh);
      /* a castle's dry moat: the land is cut away over it (field3d/ground.ts), the moat drawn below the street (field3d/works.ts) */
      const cut = castleCut(this.plan?.masonry ?? null), tmu = this.terrainMat?.uniforms;
      if (cut && tmu) {
        const ct = new THREE.DataTexture(cut.data, cut.n, cut.n, THREE.RGBAFormat);
        ct.magFilter = THREE.LinearFilter; ct.minFilter = THREE.LinearFilter; ct.generateMipmaps = false; ct.needsUpdate = true;
        tmu.uCut!.value = ct; (tmu.uCutRect!.value as THREE.Vector4).set(cut.rect[0], cut.rect[1], cut.rect[2], cut.rect[3]); tmu.uCutOn!.value = 1;
        this.owned.push(ct);
      }
      /* the town's heroes in high detail (field3d/landmarks.ts): one more mesh in the works' material */
      const heroes = this.plan?.masonry ? buildLandmarks(g, this.plan.masonry) : null;
      if (heroes) {
        const hm = new THREE.Mesh(heroes.geometry, wm);
        hm.layers.enable(CASTS);
        this.scene.add(hm);
        this.heroGeo = heroes.geometry;
        this.owned.push(heroes.geometry);
        const how = this.card.querySelector('.cg-g-how'), q = document.createElement('p');
        q.textContent = `В большей подробности (${heroes.names.length}): ${heroes.names.join(', ')}. Место, имя и размеры — по файлу плана; ярусы, пропорции, узоры и цвета — реконструкция; касание здания открывает карточку с тем, что о нём известно.`;
        how?.append(q);
      }
      this.owned.push(wg, wm);
      /* a town one walks in: its houses along the plan's quarters, its paving, its river (field3d/city.ts) */
      if (this.plan?.city) {
        /* On slower renderers use the outlying houses’ distant facades everywhere.
           City.near3d still builds the close-up windows and shutters at street level. */
        const layout = this.compact ? { ...this.plan.city, nearRadius: 0 } : this.plan.city;
        const focus = this.o.arrival && this.o.battle.features.find(f => f.id === this.o.arrival!.landmark)?.point;
        const city = new City(g, layout, this.plan.masonry, wm, lightShared, this.plan.blazes, this.compact,
          focus ? g.toLocal(focus.lat, focus.lng) : undefined);
        this.city = city;
        this.crowd.among((x, z) => city.solidAt(x, z) || izba(x, z));   // L-75: the troops stand among the houses; L-114: and among those of the suburbs
        this.blaze?.on(city.roofs);
        this.scene.add(city.group);
        /* the houses cast (the river does not) */
        const houses = city.group.children[0];
        if (houses) houses.layers.enable(CASTS);
        if (this.compact && houses instanceof THREE.Mesh) this.cull.push(new VisibleFaces(houses.geometry));
        this.owned.push(city);
        /* the streets' life: a file beside the page when the ground's manifest names one, read when the town is up (none — the
           streets stay as they are, and nothing is asked for) */
        if (f.life) this.lifeOn = Promise.resolve(this.lifeRaw).then((raw: unknown) => {
          if (!raw || this.dead || !this.plan?.city) return;
          const life = new Life(g, this.plan.city, raw as LifeFile, lightShared, this.o.battle.date.start, city.chimneys, (x, z) => city.solidAt(x, z), city.manors);
          /* D-64: the streets' people come after the scene was warmed: their programs are made and linked behind the frame, as
             the vignettes' are, not on the first frame they are drawn in (a frame of some 80 ms in the first steps of a walk); they
             join the scene once that is done */
          const later = life.warmables(); life.group.add(later);
          const gone = (): void => { life.group.remove(later); later.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); };
          return this.post.warm(this.o.renderer, life.group, this.camera, this.scene).catch(() => undefined).then(() => {
            gone();
            if (this.dead) { life.dispose(); return; }
            this.life = life; this.scene.add(life.group); this.owned.push(life);
          });
        }).catch(() => undefined);
        g.plainWater();
        const how = this.card.querySelector('.cg-g-how'), q = document.createElement('p');
        q.textContent = city.note; how?.append(q);
        const pv = this.plan.city.paving, tu = this.terrainMat!.uniforms;
        if (pv) {
          const tex = new THREE.TextureLoader().load(this.o.textures + pv.file, () => { if (!this.dead) tu.uCityOn!.value = 1; });
          /* no mipmaps: seen along the ground a street of three texels would melt into the quarters' average */
          tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.flipY = false; tex.generateMipmaps = false;
          tu.uCity!.value = tex; (tu.uCityRect!.value as THREE.Vector4).set(pv.rect[0], pv.rect[1], pv.rect[2], pv.rect[3]);
          tu.uCityFade!.value = city.fringeMetres;
          this.owned.push(tex);
        }
        /* the yards behind the houses: their earth, beds and orchards on the ground, the orchards' trees by the cover */
        const ym = city.yardMask;
        if (ym && pv) {
          const yt = new THREE.DataTexture(ym.data, ym.n, ym.n, THREE.RGBAFormat);
          yt.magFilter = THREE.LinearFilter; yt.minFilter = THREE.LinearFilter; yt.generateMipmaps = false; yt.needsUpdate = true;
          tu.uYard!.value = yt; tu.uYardOn!.value = 1;
          this.owned.push(yt);
          this.cover?.setGardens(ym.data, ym.n, ym.rect);
          this.trees?.setRadius(this.trees.radius);
        }
      }
      /* B-67: the floors of the works trodden bare, and the pits and furrows of the fire round them from the hour each work was
         first under fire: an hour before the first record of an attack that ends within 400 m of it (field3d/works.ts) */
      const at = battleClock(this.o.battle), worn = works.map((w, k) => ({ w, on: workGround(w, k + 1) }));
      const firstWorn = ways.length;
      for (const q of worn) if (q.on) ways.push(...q.on.trodden);
      if (ways.length) {
        const rg = buildRoads(g, ways, firstWorn), rm = roadMaterial({ ...lightShared, uRainFilm: terrainUniforms.uRainFilm });
        const road = new THREE.Mesh(rg, rm);
        road.renderOrder = 1;
        this.scene.add(road);
        this.owned.push(rg, rm);
        for (const { w, on } of worn) {
          if (!on?.marks.length) continue;
          let first = Infinity;
          for (const u of this.o.battle.units) for (const p of u.positions) {
            if (p.state !== 'attacking') continue;
            const l = g.toLocal(p.coord.lat, p.coord.lng);
            if (Math.hypot(l.x - w.x, l.z - w.z) < 400) first = Math.min(first, at(p.time, p.date) - 60);
          }
          if (!Number.isFinite(first)) continue;
          const mg = buildRoads(g, on.marks as GroundStrip[], 'shot'), mark = new THREE.Mesh(mg, rm);
          mark.renderOrder = 1;
          mark.visible = this.minutes >= first;
          this.scene.add(mark);
          this.owned.push(mg);
          this.fireMarks.push({ mesh: mark, from: first });
        }
      }
      /* A-37: more trodden ground asked from outside (a man's place in the descent), laid by the same strips as the works' floors */
      this.treadAsk = (trodden, shots, ruts) => {
        /* no grass on the beaten floor either: the lanes the grass keeps off (as off a road) learn these strips too */
        const lanes = g.lanes;
        if (lanes && trodden.length) {
          const mine = new BrookMap(trodden.map((r) => ({ pts: r.pts, half: r.pts.map(() => r.width / 2) }))), was = lanes.near.bind(lanes);
          lanes.near = (x: number, z: number): number => Math.min(was(x, z), mine.near(x, z));
        }
        /* A-37: the floor of a gun at work seen from a man's height (battery-floor.ts): two centimetres over the land and drawn before the
           shades under the feet, the wheels and the trail, so that they lie on it */
        const mat = batteryFloorMaterial({ ...lightShared, uRainFilm: terrainUniforms.uRainFilm });
        this.owned.push(mat);
        for (const [list, worn] of [[trodden, 0], [ruts, 'rut'], [shots, 'shot']] as const) {
          if (!list.length) continue;
          const geo = batteryStrips(g, list, worn), m = new THREE.Mesh(geo, mat);
          /* in this order whatever their distance (transparent things are sorted by the middle of their geometry, and the floor's middle is
             nearer than the pits'): the floor, then the ruts and the pits on it, then the shades */
          m.renderOrder = worn === 0 ? -3 : -2; this.scene.add(m); this.owned.push(geo);
        }
      };
    }
    this.owned.push(this.trees, this.grass);
    if (!this.compact) {
      /* the contact shadow round what stands on the land: the works, the landmarks and the town's houses, blurred once */
      const parts: ArrayLike<number>[] = [];
      for (const geo of [this.worksGeo, this.heroGeo, (this.city?.group.children[0] as THREE.Mesh | undefined)?.geometry ?? null]) {
        if (!geo) continue;
        const ix = geo.getIndex(), p = geo.getAttribute('position').array;
        if (!ix) { parts.push(p); continue; }
        const flat = new Float32Array(ix.count * 3);
        for (let k = 0; k < ix.count; k++) { const v = ix.array[k]! * 3; flat[k * 3] = p[v]!; flat[k * 3 + 1] = p[v + 1]!; flat[k * 3 + 2] = p[v + 2]!; }
        parts.push(flat);
      }
      const n = parts.reduce((a, b) => a + b.length, 0), all = new Float32Array(n);
      let o = 0;
      for (const p of parts) { all.set(p as ArrayLike<number>, o); o += p.length; }
      const ct = n ? contactTexture(builtFrom(all, null, g, 2)) : null, tu = this.terrainMat!.uniforms;
      if (ct) { tu.uContact!.value = ct.tex; (tu.uContactRect!.value as THREE.Vector4).copy(ct.rect); tu.uContactK!.value = 0.32; this.owned.push(ct.tex); }
    }

    await breathe(); if (this.dead) return;   // D-8: the page moves between the stages of the build
    /* the watercourses the land gathers water in; the roads and arrows of the units (rebuilt with the hour) */
    const lineMat = this.lineMaterial();
    this.owned.push(lineMat);
    if (s) {
      const wet = brookMaterial(lightShared), water = new THREE.Mesh(brookGeometry(g, brooks), wet);
      water.renderOrder = 1; water.frustumCulled = false;
      this.owned.push(water.geometry, wet);
      this.scene.add(water);
    }
    this.trailMesh = new THREE.Mesh(new THREE.BufferGeometry(), lineMat);
    this.trailMesh.renderOrder = 2; this.trailMesh.frustumCulled = false;
    this.scene.add(this.trailMesh);

    /* the scale battalion stands behind the work nearest the battle's centre (or at the centre), facing the other side */
    const c0 = g.toLocal(this.o.battle.centre.lat, this.o.battle.centre.lng);
    const byCentre = [...works].sort((a, b) => Math.hypot(a.x - c0.x, a.z - c0.z) - Math.hypot(b.x - c0.x, b.z - c0.z));
    const at = byCentre[0] ?? c0;
    const face = this.facing(at.x, at.z);
    this.bat.x = at.x + Math.sin(face) * -90; this.bat.z = at.z - Math.cos(face) * -90; this.bat.yaw = face;

    if (this.narrator) void this.narrator.load().then((ok) => {
      if (!ok || this.dead) return;
      const box = this.card.querySelector('.cg-g-voice') as HTMLElement | null;
      if (box) box.hidden = false;
      const how = this.card.querySelector('.cg-g-how'), p = document.createElement('p');
      p.textContent = this.narrator!.credit();
      how?.append(p);
    });
    this.setMinutes(this.minutes);
    this.fillViews();
    this.preset(0, true);
    this.openLesson();
    // Arrive over a documented feature. A pedestrian rig placed at the
    // centre of a palace can otherwise open against the inside of a wall.
    const view = this.o.arrival;
    const point = view && this.o.battle.features.find(f => f.id === view.landmark)?.point;
    if (view && point) {
      const at = g.toLocal(point.lat, point.lng);
      Object.assign(this.rig, { mode: 'orbit', tx: at.x, tz: at.z, dist: view.distance, pitch: view.pitch, bearing: view.bearing });
      this.o.onPerspective?.('');
      this.steer(10);
    }
    /* D-8: the shaders compiled before the first frame, off the page's thread where the GPU allows it (KHR_parallel_shader_compile):
       the first frame no longer stops the page while every program of the field is linked */
    /* D-64: what a kind of field adds of its own (a capital's houses and its streets' life, atlasView.ts) is added here, so that it
       is warmed with the rest and not on the frame it is first drawn in */
    await this.furnish();
    if (this.dead) return;
    /* D-72: the trees round the walker, built between the browser's pauses since the clock was set, stand before the field's
       programs are made, so that theirs is made with the rest behind the haze and not in a step's frame (Moscow, no GPU: 2.6 s) */
    await this.wood?.ready();
    await this.lifeOn;
    if (this.dead) return;
    // These maps are complete. Submit them before shader linking and
    // ground shadows, never on the first walking frame.
    const renderer = this.o.renderer;
    renderer.initTexture(g.heightTex);
    renderer.initTexture(g.coverTex);
    renderer.initTexture(g.poolTex);
    renderer.initTexture(cover.tex);
    await breathe(); if (this.dead) return;
    const size = renderer.getSize(this.size);
    const ratio = this.resolution.ratio(size.x, size.y, window.devicePixelRatio);
    this.post.scale = this.resolution.scale;
    this.post.reserve(renderer, Math.floor(size.x * ratio), Math.floor(size.y * ratio));
    // Prime the same cell cache that follows the camera on foot. A changed
    // arrival point is re-evaluated normally in frame().
    this.trees.update(this.camera.position);
    await breathe(); if (this.dead) return;
    // The terrain shadow and the full-screen passes have their own scenes.
    // Compile them with their real targets before the first step on the ground.
    try {
      /* D-72: and the kinds of the crowd's draws not made yet, so that none is made in a frame */
      const later = this.crowd?.warmables();
      if (later) this.scene.add(later);
      try { await Promise.all([this.post.warmPasses(this.o.renderer), this.post.warm(this.o.renderer, this.scene, this.camera)]); }
      finally { if (later) { this.scene.remove(later); later.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); } }
    } catch { /* a driver without precompilation will link on first use */ }
    if (this.dead) return;
    this.shadow.bake(this.o.renderer, this.sunNow);
    await breathe();
    if (this.dead) return;
    /* D-72: every picture the field's materials hold is handed to the GPU here, one a task, behind the haze — not in the first frame
       (Moscow without a GPU: a sheet of 2048 × 2048 took 0.6 s of a first frame of 3 s). A picture still loading is left to its frame. */
    for (const t of texturesOf(this.scene)) {
      if (this.dead) return;
      this.o.renderer.initTexture(t);
      await breathe();
    }
    if (this.dead) return;
    /* D-74: and one frame of it drawn unseen, so that the first one seen is not the one the driver prepares (Borodino on foot
       without a GPU: a first frame of 1.7 s) */
    try { this.post.dry(this.o.renderer, this.scene, this.camera); } catch { /* the first frame does it */ }
    await breathe();
    if (this.dead) return;
    this.layer.classList.add('cg-g-ready');
    this.projection.relief = g;
    this.ready = true;
    /* F-44, until there is a button for it: «?ranks» in the address puts the viewer into the ranks of the nearest post as the ground opens */
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('ranks')) void this.standAtPost();
    /* (F-44, a draft: the count's first order — by this address alone, not in the menus) */
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('count')) void this.standAsCount();
    this.last = 0;
    this.descentAsk = !!this.o.descent;
  }

  /** The way down onto the opening view (field3d/shared/descent.ts), begun at the first frame drawn — by then whoever opens the
   *  ground has chosen the view (a street, a landmark, the field's first preset). One curve out of the sky, ending exactly on
   *  the view: on foot the shared eye flies it (`arrive`, as into a 1:1 scene), over the field the view's own hop. Not when the
   *  picture is another hand's (a film, a painting's shot, the tactics from above) or when less motion is asked for. */
  private beginDescent(): void {
    const g = this.ground;
    if (!g || this.tactics || this.shotPose || this.film?.directing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    /* the view itself, exactly: the eye placed on its spot, the orbit set */
    this.steer(10);
    const d = descentTo(this.pos.toArray(), this.look.toArray(), (x, z) => g.heightAt(x, z));
    const v = (p: [number, number, number]): THREE.Vector3 => new THREE.Vector3(p[0], p[1], p[2]);
    if (this.rig.mode === 'walk' && this.walkerOn && this.walker) {
      this.walker.arrive(this.walkerLand(this.rig.eye), [{ path: d.path, look: d.look, ms: d.ms }], this.lensWant, () => {});
    } else {
      this.pos.copy(v(d.path[0]));
      this.hop = { t: 0, span: d.ms / 1000, a: v(d.path[0]), b: v(d.path[1]), c: v(d.path[2]), look: v(d.look[0]) };
      this.hopAsk = false;
    }
  }

  /** The hour on the battle's clock: the sun, the units, their roads. */
  setMinutes(m: number): void {
    /* a minute told from outside that is not the clock's own: the clock jumps to it */
    if (Math.floor(this.sec / 60) !== Math.floor(m)) { this.sec = m * 60; this.undoShots(); }
    this.minutes = m;
    for (const q of this.fireMarks) q.mesh.visible = m >= q.from;
    const g = this.ground, crowd = this.crowd;
    if (!g || !crowd) return;
    const b = this.o.battle;
    const day = dayOfYear(b.date.start) + Math.floor(m / 1440), hour = (((m % 1440) + 1440) % 1440) / 60;
    this.sunNow = localSun(g.m.origin.lat, g.m.origin.lng, day, hour);
    /* the air of the hour (the cartridge's spans) and the town's fire (its records) colour the light itself: the sun dims and
       reddens through the smoke, the sky greys under the rain, the night over a burning town glows */
    this.airNow = airAt(b, m);
    this.fireNow = fireGlow(this.plan?.blazes ?? [], m);
    const air = airOf(this.sunNow, { smoke: this.airNow.smoke, haze: this.airNow.haze, rain: this.airNow.rain, fire: this.fireNow.k });
    openTwilight(air);
    if (this.terrainMat) this.terrainMat.uniforms.uRainFilm!.value = Math.min(1, Math.max(0, this.airNow.rain));
    this.lightNow = air;
    // Distances are metres. The shorter urban sightlines need more separation
    // than the kilometres of open land. Recorded valley fog remains a separate layer.
    /* by the date: Petersburg's clock runs from the end of 1810 to August 1812 */
    const winter = this.winter = inWinter(day, g.m.origin.lat, g.m.origin.lng);
    const density = winter ? .00074 : b.id === 'moscow' || b.id === 'smolensk' ? .00055
      : b.id === 'petersburg' ? .0004 : b.id === 'austerlitz' ? .00029 : .00023;
    /* the leaves of the day: Austerlitz is fought among bare boughs, Borodino under the first yellow ones */
    const leaves = foliageOn(day, g.m.origin.lat);
    this.foliage.value.set(leaves.k * (leaves.season === 'bare' ? 0 : 1), leaves.season === 'bare' ? 1 : 0);
    void this.wood?.dress(leaves.season);
    this.airBase = density;
    this.seaLevelDensity = density * (1 + 1.35 * this.airNow.rain + .76 * this.airNow.smoke + .44 * this.airNow.haze);
    // A snow field returns a much cooler, brighter fill to the underside of forms.
    if (winter) air.bounce.lerp(air.sky, .68);
    this.fog.color.copy(air.fog);
    crowd.light(this.sunNow, air.sky, air.bounce, this.fog.color, this.seaLevelDensity);
    (crowd.uniforms.uSunColour!.value as THREE.Color).copy(air.sunColour);
    (crowd.uniforms.uFarAir!.value as THREE.Color).copy(air.far);
    (crowd.uniforms.uFire!.value as THREE.Vector4).set(this.fireNow.x, this.fireNow.z, this.fireNow.r, this.fireNow.k * (0.3 + 0.7 * air.night));
    this.sky.set(air);
    this.scene.background = air.horizon;
    /* before sunrise the fog is the grey-blue of the sky, after it the low sun lights it and glows through it on the sun's side */
    const cu = crowd.uniforms, up = Math.max(0, this.sunNow.y), dawn = Math.min(1, Math.max(0, (this.sunNow.y + 0.12) / 0.3));
    (cu.uMist!.value as THREE.Vector4).z = this.airNow.fog;
    (cu.uHaze!.value as THREE.Vector4).z = Math.max(this.airNow.haze, this.airNow.smoke * 0.55);
    (cu.uMistColour!.value as THREE.Color).copy(air.anti).lerp(air.horizon, THREE.MathUtils.smoothstep(this.sunNow.y, -0.05, 0.06)).lerp(PALE_MIST, 0.5).multiplyScalar(0.72 + 0.38 * dawn);
    /* the haze and the smoke take the cool side of the sky (the warm side comes in as the glow towards the sun, uMistGlow) */
    (cu.uHazeColour!.value as THREE.Color).copy(air.anti).lerp(air.horizon, 0.3).lerp(SMOKE, 0.35).multiplyScalar(0.72 + 0.3 * dawn);
    (cu.uMistGlow!.value as THREE.Color).copy(air.sunColour).multiplyScalar(0.6 * Math.min(1, up * 10));
    (cu.uSunAir!.value as THREE.Vector3).copy(this.sunNow);
    this.drawAir();
    /* the roads the units came by (dashed) and where they are going (an arrow), laid on the ground — as of the minute, so the
       lines are the same whether the clock jumped to it or played into it */
    this.units = unitsAt(b, Math.floor(this.sec / 60)).sort(unitOrder);
    const lines: Line[] = [];
    for (const x of this.units) {
      const col = new THREE.Color(this.colourOf(x.u.side));
      const road = this.army?.roads(x.u.id, Math.floor(this.sec / 60) * 60), here = g.toLocal(x.lat, x.lng), path = [...(road?.came ?? x.trail.map((p) => g.toLocal(p.lat, p.lng))), ...(road?.goes.length ? [] : [here])];
      if (path.length > 1) lines.push({ pts: this.dense(path), width: 1.2, colour: col, lift: 0.6, dash: true });
      if (x.next && road?.goes.length) {
        /* over a bridge or through a gate: along the way its men take (L-119) */
        const all = [road.came.at(-1) ?? here, ...road.goes], n = all.at(-1)!;
        let tip = 160;
        while (all.length > 2 && Math.hypot(n.x - all.at(-2)!.x, n.z - all.at(-2)!.z) < tip) all.splice(-2, 1);
        const a = all.at(-2)!, len = Math.hypot(n.x - a.x, n.z - a.z) || 1; tip = Math.min(tip, len * 0.35);
        const neck = { x: n.x - ((n.x - a.x) / len) * tip, z: n.z - ((n.z - a.z) / len) * tip };
        lines.push({ pts: this.dense([...all.slice(0, -1), neck]), width: 1.6, colour: col, lift: 0.8, sign: true }, { pts: this.dense([neck, n]), width: 0, colour: col, lift: 0.8, sign: true });
      }
      else if (x.next) {
        const a = g.toLocal(x.lat, x.lng), n = g.toLocal(x.next.lat, x.next.lng), len = Math.hypot(n.x - a.x, n.z - a.z);
        if (len > 60) {
          const ux = (n.x - a.x) / len, uz = (n.z - a.z) / len, tip = Math.min(160, len * 0.35);
          const neck = { x: n.x - ux * tip, z: n.z - uz * tip };
          lines.push({ pts: this.dense([a, neck]), width: 1.6, colour: col, lift: 0.8, sign: true });
          lines.push({ pts: this.dense([neck, n]), width: 0, colour: col, lift: 0.8, sign: true });
        }
      }
    }
    if (this.trailMesh) { this.trailMesh.geometry.dispose(); this.trailMesh.geometry = this.ribbons(lines); }
    if (this.picked?.kind === 'unit') {
      const id = this.picked.x.u.id, now = this.units.find((x) => x.u.id === id);
      if (now) this.picked = { kind: 'unit', x: now };
    }
    this.ring();
  }

  dispose(): void {
    if (this.dead) return;
    this.dead = true;
    this.lifetime.abort();
    this.byScene(false);
    this.sceneSound?.dispose(); this.sceneSound = null;
    this.command?.dispose(); this.command = null;
    clearTimeout(this.tapTimer);
    this.film?.dispose();
    this.tactics?.dispose(); this.planLaid?.dispose(); this.planLaid = null;
    if (this.stains) { this.scene.remove(this.stains.mesh); this.stains.dispose(); this.stains = null; }
    if (this.surveyLaid) { this.scene.remove(this.surveyLaid.mesh); this.surveyLaid.dispose(); this.surveyLaid = null; }
    this.o.host.classList.remove('cg-clean'); this.leaveRanks();
    this.gate.dispose();
    this.o.renderer.info.autoReset = true;
    this.narrator?.dispose();
    if (!this.o.lesson) this.o.host.classList.remove('cg-lesson');
    removeEventListener('keydown', this.onKeyDown, true); removeEventListener('keyup', this.onKeyUp); removeEventListener('blur', this.onBlur);
    if (this.trailMesh) this.trailMesh.geometry.dispose();
    for (const d of this.owned) d.dispose();
    this.sunShadow?.dispose();
    this.sky.dispose();
    this.scene.clear();
    this.owned.length = this.cull.length = 0;
    this.o.renderer.renderLists.dispose();
    this.layer.remove();
    /* the controls lent to the page's strips go with the view; its sheets the page takes away itself */
    this.live.remove(); this.cleanButton.remove();
  }

  /* ───────── the frame ───────── */
  /** what a kind of field adds of its own before the field's programs are made (D-64) */
  protected furnish(): void | Promise<void> {}
  protected updateStreet(_dt: number): void {}
  protected onReading(_on: boolean): void {}
  protected invalidateShadow(): void { this.sunShadow?.invalidate(); }

  /** Called exclusively by the page clock, after load and until dispose. */
  frame(now: number, reading: boolean): void {
    if (this.dead || !this.ready || this.switching) return;
    if (reading !== this.reading) {
      this.reading = reading;
      this.last = 0;
      if (reading) this.narrator?.update(this.sec / 60, 0);
      this.onReading(reading);
    }
    if (reading || !this.gate.ready()) return;
    const ms = this.last ? now - this.last : 0;
    const dt = Math.min(0.1, ms / 1000);
    this.last = now;
    this.drill += dt;
    /* the battle's clock, played: a new minute moves the page's bar (which tells this view, see setMinutes) */
    if (this.rate > 0 && this.ground) {
      const before = Math.floor(this.sec / 60);
      this.sec += dt * this.rate;
      const after = Math.floor(this.sec / 60);
      if (after !== before) { if (this.o.onMinute) this.o.onMinute(after); else this.setMinutes(after); }
    }
    // A-32: read panel and button geometry together, before touching the canvas or the SVG layers.
    const taken = [...keepout()];
    for (let i = 0; i < taken.length; i++) taken[i] = this.toLayer(taken[i]!);
    const g = this.ground!, r = this.o.renderer, crowd = this.crowd!;
    /* the frame is several passes (scene, glow, print): count its draw calls together */
    r.info.autoReset = false; r.info.reset();
    const size = r.getSize(this.size);
    const w = Math.max(1, size.x), h = Math.max(1, size.y), inset = this.o.inset();
    const ratio = this.resolution.ratio(w, h, window.devicePixelRatio);
    if (r.getPixelRatio() !== ratio) r.setPixelRatio(ratio);
    if (this.rate || this.film || this.keys.size || this.pointers.size) this.resolution.sample(ms);
    this.post.scale = this.resolution.scale;
    /* the sheet and the strips cover part of the picture: its centre glides into the rest */
    if (this.clean) { this.insetNow.x = 0; this.insetNow.y = 0; }   /* «Только поле»: nothing covers it, and nothing glides */
    else {
      const ease = 1 - Math.exp(-dt / 0.22);
      this.insetNow.x += (((inset.right ?? 0) - inset.left) / 2 - this.insetNow.x) * ease;
      this.insetNow.y += (inset.bottom / 2 - this.insetNow.y) * ease;
    }
    this.camera.aspect = w / h;
    this.camera.setViewOffset(w, h, this.insetNow.x, this.insetNow.y, w, h);
    if (this.descentAsk) { this.descentAsk = false; this.beginDescent(); }
    this.steer(dt);
    const above = this.camera.position.y - g.heightAt(this.camera.position.x, this.camera.position.z);
    this.camera.near = Math.min(150, Math.max(0.25, above * 0.2));
    /* F-44: in the ranks men stand at the elbow, and his own hands are under his chin */
    if (this.ranks?.there) this.camera.near = RANKS_NEAR;
    this.camera.updateProjectionMatrix();
    if (this.things) this.thingsFrame(dt);
    this.told += dt * Math.min(1, this.rate);
    this.keepRanks();
    this.keepCommand();
    if (this.vignettes) { this.vignettes.update(this.told, this.sec / 60, this.camera.position); (this.crowd?.uniforms.uAway?.value as THREE.Vector3 | undefined)?.copy(this.vignettes.room); }
    (crowd.uniforms.uEye!.value as THREE.Vector3).copy(this.camera.position);
    (crowd.uniforms.uView!.value as THREE.Vector4).x = h / (2 * Math.tan((this.camera.fov * D2R) / 2));
    {
      /* the fog's floor under the eye, and how deep in the fog (or the evening haze) the eye stands: the sky goes to their white */
      const cp = this.camera.position, mist = crowd.uniforms.uMist!.value as THREE.Vector4, haze = crowd.uniforms.uHaze!.value as THREE.Vector4;
      mist.w = g.poolAt(cp.x, cp.z);
      const flat = cp.y + g.curve * (cp.x * cp.x + cp.z * cp.z);
      const over = flat - mist.w - mist.y;                      // metres above the fog's top (negative: inside it)
      const inside = mist.z * mist.x * (over <= 0 ? 1 : Math.exp(-over / 3)) * 400
        + haze.z * haze.x * Math.exp(-Math.max(-3, (flat - haze.w) / haze.y)) * 1500;
      this.sky.veil(1 - Math.exp(-inside), (mist.z >= haze.z ? crowd.uniforms.uMistColour!.value : crowd.uniforms.uHazeColour!.value) as THREE.Color);
    }
    // The aerial camera moves above the boundary layer. Share the depth
    // falloff between Three materials and the custom directional air shader.
    const dense = this.seaLevelDensity * (this.city ? clearOf(this.airBase, this.camera.position.length()) : 1);
    this.fog.density = .000065 + (dense - .000065) * Math.exp(-Math.max(0, above - 25) / 815);
    crowd.uniforms.uFogDensity!.value = this.fog.density;
    {
      /* the town's fire on the low sky, in its direction from the eye; fainter from far off and by day */
      const f = this.fireNow, cp = this.camera.position, dx = f.x - cp.x, dz = f.z - cp.z, dd = Math.hypot(dx, dz) || 1;
      const night = this.lightNow?.night ?? 0;
      this.sky.fire(this.tmpV.set(dx / dd, 0, dz / dd), f.k * (0.15 + 0.85 * night) * (0.35 + 0.65 * Math.exp(-Math.max(0, dd - f.r) / 6000)));
    }
    crowd.set(this.batRow, this.battalion());
    if (this.commandRow >= 0) crowd.set(this.commandRow, this.command ? this.command.pose(this.sec) : { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 0 });
    for (const d of this.decks) { const up = this.sec / 60 < d.until && this.sec / 60 >= (d.from ?? -Infinity); if (d.mesh.visible !== up) { d.mesh.visible = up; this.invalidateShadow(); } }
    // Sample the timeline once. Labels need the same poses, in rank order.
    this.units = unitsAt(this.o.battle, this.sec / 60);
    const smokeNow = this.army!.update(this.sec, this.camera.position, undefined, this.units);
    /* the viewer's own shots (F-39) smoke with the army's */
    this.smoke!.update(this.sec, this.ownSmoke.length ? smokeNow.concat(this.ownSmoke) : smokeNow);
    /* F-40: the stains under the men the viewer's ball brought down; the lesson shows none */
    if (this.stains?.count) { if (this.o.host.classList.contains('cg-lesson')) this.stains.clear(); else this.stains.update(this.sec); }
    this.fire!.update(this.sec, this.army!.shots, h / (2 * Math.tan((this.camera.fov * D2R) / 2)));
    const anim = this.film ? this.film.cut.timeAt(this.sec / 60) : this.sec;
    this.blaze?.update(this.sec, h / (2 * Math.tan((this.camera.fov * D2R) / 2)), this.sunNow.y, anim);
    if (this.lightNow) this.blaze?.shine(this.look, this.sec, anim, brightness(this.lightNow.sky) + brightness(this.lightNow.bounce), crowd.uniforms.uBlazeAt!.value, crowd.uniforms.uBlazeLight!.value);
    this.rain.update(this.camera.position, anim, this.airNow?.rain ?? 0, this.lightNow?.sky ?? this.tmpC);
    if (this.city && this.drawn && !this.extending) this.extendCity();
    this.city?.setMinute(this.sec / 60);
    this.city?.near3d(this.camera.position, this.film?.eyesAhead());
    if (this.life) {
      this.life.update(this.sec / 60, anim, this.minuteAt, this.camera.position, this.lightNow?.night ?? 0,
        h / (2 * Math.tan((this.camera.fov * D2R) / 2)), this.wind);
      if (this.city) this.city.material.uniforms.uWinLit!.value = this.life.windows(this.sec / 60, this.lightNow?.night ?? 0);
    }
    this.units.sort(unitOrder);
    crowd.update(this.camera, this.sec);
    this.trees!.update(this.camera.position);
    this.wood?.update(this.camera.position, above);
    this.grass!.update(this.camera.position, above);
    this.shadow!.bake(r, this.sunNow);
    this.sky.mesh.position.copy(this.camera.position);
    /* the clouds drift by the battle's own clock and close over as the rain of the hour grows (field3d/shared/clouds.ts) */
    this.sky.clouds(this.sec, cloudCover(this.airNow?.rain ?? 0));
    if (this.cull.length) {
      this.camera.updateMatrixWorld();
      for (const mesh of this.cull) mesh.update(this.compact ? this.camera : null);
    }
    this.updateStreet(dt);
    this.castShadows(r, above);
    this.printLight();
    this.post.render(r, this.scene, this.camera, this.sec);
    this.gate.submit(r.info.render.calls);
    this.drawn = true;
    this.narrator?.update(this.sec / 60, this.rate);
    /* «Тактика сверху» first: its texts take their room, the names of the ground set themselves around them */
    /* F-38: a plan spread on the ground — the signs of «Тактика сверху» (the lines, the arrows, the names of the troops at this
       minute), laid on the measured land point by point and seen by the viewer's own eye, on foot or in flight */
    const spread = !this.tactics && !!this.things?.spreadOf('signs') && !!this.ground;
    if (spread && !this.planLaid) this.planLaid = new GroundTactics(this.layer, this.o.battle, this.o.ix, this.ground!, (side) => this.colourOf(side), false);
    else if (!spread && this.planLaid) { this.planLaid.dispose(); this.planLaid = null; }
    this.layer.classList.toggle('cg-g-planlaid', !!this.planLaid);
    const tactical = this.tactics?.draw(this.camera, w, h, this.sec / 60) ?? this.planLaid?.draw(this.camera, w, h, this.sec / 60) ?? EMPTY;
    if (tactical.length) taken.unshift(...tactical);
    this.draw(w, h, above, taken);
  }

  /** D-64: the town's streets round the first district are built in the browser's rest between frames, not in a frame: a few
   *  blocks at a time for what the rest allows (city.ts, BUDGET_MS at most), and no later than a fifth of a second when the page
   *  never rests. Built in the frame they took some 5–9 ms of every frame of a walk until the town was whole. */
  private extending = false;
  private extendCity(): void {
    this.extending = true;
    const step = (rest?: IdleDeadline): void => {
      this.extending = false;
      if (this.dead || !this.city) return;
      const district = this.city.extend(rest && !rest.didTimeout ? Math.max(1, rest.timeRemaining()) : undefined);
      if (district) {
        this.invalidateShadow();
        district.layers.enable(CASTS);
        if (this.compact) this.cull.push(new VisibleFaces(district.geometry));
        const yard = this.terrainMat?.uniforms.uYard?.value as THREE.DataTexture | undefined;
        if (yard) yard.needsUpdate = true;
      }
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(step, { timeout: 200 });
    else setTimeout(() => step(), 0);
  }

  /** The sun's shadows of what stands on the land (the top tier): a square round where the eye looks, wider the higher it is. */
  private castShadows(r: THREE.WebGLRenderer, above: number): void {
    const sh = this.sunShadow, crowd = this.crowd, sun = this.sunNow;
    if (!sh || !crowd || !this.ground) return;
    const now = this.airNow, k = Math.min(1, Math.max(0, (sun.y + 0.005) / 0.04)) * (1 - 0.85 * (now?.rain ?? 0)) * (1 - 0.5 * (now?.smoke ?? 0)) * 0.82;
    /* at a man's height the square lies ahead of him; from the air it lies round what the camera looks at */
    const cp = this.camera.position, c = this.tmpV;
    let R: number;
    if (above < 25) {
      R = Math.max(75, above * 0.9 + 60);
      const d = this.camera.getWorldDirection(this.tmpW), L = Math.hypot(d.x, d.z) || 1;
      c.set(cp.x + (d.x / L) * R * 0.6, 0, cp.z + (d.z / L) * R * 0.6);
    } else {
      R = Math.min(700, Math.max(120, cp.distanceTo(this.look) * 0.6));
      c.set(this.look.x, 0, this.look.z);
    }
    c.y = this.ground.heightAt(c.x, c.z);
    sh.update(r, this.scene, sun, c, R, crowd.uniforms, k, this.trees?.uniforms.uTreeR);
  }

  /** The print's light this frame: the exposure by the hour (the night lifted a little, so the eye reads it) and the rays of a
   *  low sun through what the air holds — the sun's place on the screen, a function of the camera and the hour alone. */
  private printLight(): void {
    const air = this.lightNow, now = this.airNow, sun = this.sunNow, post = this.post;
    post.exposure = exposureOf(air);
    if (!air || !now || sun.y < -0.02) { post.sun.k = 0; return; }
    const v = this.tmpV.copy(sun).multiplyScalar(20000).add(this.camera.position).project(this.camera);
    const front = this.camera.getWorldDirection(this.tmpW).dot(sun);
    const off = Math.max(Math.abs(v.x), Math.abs(v.y));
    const elev = Math.asin(Math.min(1, sun.y)) / D2R;
    const k = (0.3 + 0.9 * Math.min(1, now.haze + now.smoke + now.fog * 0.8)) * (1 - Math.min(1, Math.max(0, (elev - 8) / 30)))
      * Math.min(1, Math.max(0, (1.7 - off) / 0.8)) * Math.min(1, Math.max(0, front * 3)) * (1 - 0.85 * now.rain);
    post.sun.uv.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
    post.sun.colour.copy(air.sunColour);
    post.sun.k = 0.55 * k;
  }

  /* ───────── the camera ───────── */
  private steer(dt: number): void {
    /* the walker has the camera only while one stands at a man's height; whenever another hand takes it (the film, a painting's
       shot, the view from above) the walker lets go, and takes the picture over afresh — from where the camera then is — next time */
    /* a view set at once (ten seconds steered in one call: a tool, a lesson's first eyes) is that view now: no way down to it */
    if (dt >= SNAP) this.descentAsk = false;
    if (!this.steerNow(dt)) this.walkerOn = false;
  }
  private steerNow(dt: number): boolean {
    const g = this.ground!, rig = this.rig;
    const want = this.want, at = this.at;
    /* a scene after a painting opening: the shot's pose is the camera, exactly (it is already a smooth curve of its clock) */
    const sp = this.shotPose;
    if (sp) {
      this.pos.set(sp.x, sp.y, sp.z); this.look.set(sp.lx, sp.ly, sp.lz);
      this.camera.position.copy(this.pos); this.camera.lookAt(this.look);
      return false;
    }
    /* the film: the director's camera over the rig and its pace over the clock, while it holds the camera */
    if (this.film) {
      this.film.frame(this.sec, this.rate);
      if (this.film.directing) {
        if (this.rate > 0) this.rate = this.film.rate(this.sec / 60);
        this.film.place(this.camera, this.sec, dt);
        this.pos.copy(this.camera.position); this.look.copy(this.film.look);
        return false;
      }
    }
    if (this.tactics) Object.assign(rig, { mode: 'orbit', pitch: 89.6, bearing: 0 });
    /* at a man's height (not on a belfry or at a painter's raised eye): the shared eye walks, flies and goes to a touch */
    if (rig.mode === 'walk' && rig.eye <= WALKER_TOP) { this.stride(dt); return true; }
    if (rig.mode === 'walk') {
      for (const k of this.keys) {
        const run = this.keys.has('shift') ? 5 : 1.6, b = rig.wb * D2R;
        const fx = Math.sin(b), fz = -Math.cos(b);
        if (k === 'w' || k === 'arrowup') { rig.wx += fx * run * dt; rig.wz += fz * run * dt; }
        if (k === 's' || k === 'arrowdown') { rig.wx -= fx * run * dt; rig.wz -= fz * run * dt; }
        if (k === 'a') { rig.wx -= -fz * run * dt; rig.wz -= fx * run * dt; }
        if (k === 'd') { rig.wx += -fz * run * dt; rig.wz += fx * run * dt; }
        if (k === 'arrowleft') rig.wb -= 50 * dt;
        if (k === 'arrowright') rig.wb += 50 * dt;
      }
      /* the town's houses and walls: one does not walk through them (a raised eye — a belfry, a bridge — is not held) */
      if (this.city && rig.eye < 4) { const q = this.city.collide(rig.wx, rig.wz, 0.45); rig.wx = q.x; rig.wz = q.z; }
      const b = rig.wb * D2R, t = rig.wt * D2R;
      want.set(rig.wx, g.heightAt(rig.wx, rig.wz) + rig.eye, rig.wz);
      at.set(want.x + Math.sin(b) * Math.cos(t) * 60, want.y + Math.sin(t) * 60, want.z - Math.cos(b) * Math.cos(t) * 60);
    } else {
      /* over the field the keys move what the camera looks at for as long as they are held (no steps): the farther the eye, the
         faster; Shift hurries (a drag turns) */
      if (this.keys.size && !this.tactics && dt < SNAP) {
        const b0 = rig.bearing * D2R, s = rig.dist * (this.keys.has('shift') ? 1.5 : 0.5) * dt, fx = Math.sin(b0), fz = -Math.cos(b0);
        const fwd = Number(this.keys.has('w') || this.keys.has('arrowup')) - Number(this.keys.has('s') || this.keys.has('arrowdown'));
        const side = Number(this.keys.has('d') || this.keys.has('arrowright')) - Number(this.keys.has('a') || this.keys.has('arrowleft'));
        rig.tx += (fx * fwd - fz * side) * s; rig.tz += (fz * fwd + fx * side) * s;
        this.clamp();
      }
      const b = rig.bearing * D2R, e = rig.pitch * D2R;
      const ty = g.heightAt(rig.tx, rig.tz);
      at.set(rig.tx, ty, rig.tz);
      want.set(rig.tx - Math.sin(b) * rig.dist * Math.cos(e), ty + rig.dist * Math.sin(e), rig.tz + Math.cos(b) * rig.dist * Math.cos(e));
    }
    /* a command chose this view: a way of more than a hundred metres is flown on a curve, its middle raised, in a time that grows
       with the way (0.9 s for a hundred metres, about three and a half seconds for six kilometres) — never a straight dash */
    if (this.hopAsk) {
      this.hopAsk = false;
      const d = this.pos.distanceTo(want);
      if (dt < SNAP && d > HOP_FROM) this.hop = { t: 0, a: this.pos.clone(), look: this.look.clone(), ...hopOver(this.pos, want) };
      else this.hop = null;
    }
    const h = this.hop;
    if (h) {
      h.t += dt;
      const u = Math.min(1, h.t / h.span), e = easeFlight(u);
      bezier(h.a, h.b, h.c, want, e, this.pos);
      this.look.lerpVectors(h.look, at, e);
      if (u >= 1) this.hop = null;
    } else {
      const k = 1 - Math.exp(-dt / 0.32);
      this.pos.lerp(want, k);
      this.look.lerp(at, k);
    }
    const floor = g.heightAt(this.pos.x, this.pos.z) + (rig.mode === 'walk' ? 1.2 : 2);
    if (this.pos.y < floor) this.pos.y = floor;
    this.camera.position.copy(this.pos);
    this.camera.lookAt(this.look);
    /* the lens comes to what is wanted on a spring */
    if (dt >= SNAP) this.setLens(this.lensWant);
    else if (Math.abs(this.camera.fov - this.lensWant) > 1e-3 || Math.abs(this.lensV.v) > 1e-3) {
      this.camera.fov = spring(this.camera.fov, this.lensV, this.lensWant, 9, dt); this.camera.updateProjectionMatrix();
    }
    this.lensAsked = false;
    return false;
  }

  /** At a man's height the shared eye has the camera (field3d/shared/eye.ts): the same walk, flight F and walk to a touch as in a
   *  1:1 scene. The rig says where to stand (a button, a double tap, a lesson's eyes): the eye flies there on its curve from where
   *  the camera is; the rig then reads back what the eye did, so that the rest of the view (the way up, the lesson's line of
   *  sight, the address) goes on from it. */
  private stride(dt: number): void {
    const rig = this.rig, was = this.walkerAt;
    const eye = (this.walker ??= this.makeWalker());
    if (!this.walkerOn || was.wx !== rig.wx || was.wz !== rig.wz || was.wb !== rig.wb || was.wt !== rig.wt || was.eye !== rig.eye || (dt >= SNAP && eye.arriving)) {
      const land = this.walkerLand(rig.eye);
      const b = rig.wb * D2R, t = rig.wt * D2R;
      const to = this.want.set(rig.wx, land.ground(rig.wx, rig.wz) + rig.eye, rig.wz);
      const aim = this.at.set(to.x + Math.sin(b) * Math.cos(t) * 60, to.y + Math.sin(t) * 60, to.z - Math.cos(b) * Math.cos(t) * 60);
      /* the view sets a picture at once by steering ten seconds in one call (the ground's opening, a lesson's first eyes): the
         walker then stands there; otherwise it flies there on its curve from where the camera is */
      if (dt >= SNAP) eye.place(land, to, aim, this.lensWant);
      else {
        if (!this.walkerOn) eye.place(land, this.pos, this.look, this.camera.fov);
        eye.enter(land, to, aim, this.lensWant);
      }
      this.walkerOn = true; this.lensAsked = false;
    }
    /* a lens asked for while the walker stands (a painting's scene closed): the eye brings it there on its own spring */
    if (this.lensAsked) { eye.peer(null, this.lensWant); this.lensAsked = false; }
    this.hopAsk = false; this.hop = null;
    eye.update(performance.now(), Math.min(dt, 0.1));
    const c = eye.camera;
    this.pos.copy(c.position);
    this.look.set(0, 0, -60).applyQuaternion(c.quaternion).add(this.pos);
    this.camera.position.copy(this.pos); this.camera.quaternion.copy(c.quaternion);
    if (Math.abs(this.camera.fov - c.fov) > 1e-3) { this.camera.fov = c.fov; this.camera.updateProjectionMatrix(); }
    /* on the way down to the opening view the rig keeps the view itself (where one will stand), not the point of the sky the
       eye is passing: a view set at once meanwhile lands exactly there */
    if (eye.arriving) return;
    rig.wx = this.pos.x; rig.wz = this.pos.z;
    rig.wb = (((-eye.yaw / D2R) % 360) + 360) % 360; rig.wt = eye.pitch / D2R;
    Object.assign(was, { wx: rig.wx, wz: rig.wz, wb: rig.wb, wt: rig.wt, eye: rig.eye });
  }
  /** What the shared eye knows of this ground: the measured relief under a point, the town's houses and walls a walker does not
   *  pass (a flight goes over them), the field's edge, and four hundred metres of air over the land. */
  private walkerLand(eye: number): Terrain {
    const g = this.ground!, [w0, n0, e0, s0] = g.bounds, city = this.city;
    return {
      aboveGround: true, eye, ceiling: 400,
      ground: (x, z) => this.footing.height(x, z, g.heightAt(x, z), this.sec / 60),
      hold: (x, z, _height, reach, solid = true) => {
        let hx = Math.min(e0, Math.max(w0, x)), hz = Math.min(s0, Math.max(n0, z));
        if (solid && reach === 'walk' && city) { const q = city.collide(hx, hz, 0.45); hx = q.x; hz = q.z; }
        return [hx, hz];
      },
    };
  }
  private makeWalker(): ReturnType<typeof createEye> {
    const heard = this.walkerHeard;
    const hear = (prefix: string) => (type: string, f: (e: unknown) => void): void => { (heard[prefix + type] ??= []).push(f); };
    const less = matchMedia('(prefers-reduced-motion: reduce)');
    const pad = { addEventListener: hear('pad:'), setPointerCapture: (): void => {} };
    return createEye(pad as unknown as HTMLCanvasElement, new AbortController().signal,
      { keys: { addEventListener: hear('key:') } as EyeHost['keys'], reduced: () => less.matches, now: () => performance.now() });
  }
  /** The walker hears a key or the pointer only through this (it has no listeners of its own on the page). */
  private tell(type: string, e: unknown): void { for (const f of this.walkerHeard[type] ?? []) f(e); }

  /** 2.3 — the lesson on the ground: whose eyes, what they see at this hour, the archive beside the reconstruction. */
  private openLesson(): void {
    const pkg = this.o.ix.pkg, b = this.o.battle;
    const lesson: Lesson | undefined = (pkg.lessons ?? []).find((l) => l.kind === 'ground' && l.battleId === b.id);
    if (!lesson?.perspectives?.length) return;
    const sheets: ArchiveSheet[] = pkg.archive ?? [];
    const g = this.ground!, at = battleClock(b);
    const featurePoint = (id?: string): FieldFeature | undefined => b.features.find((f) => f.id === id && f.point);
    this.groundLesson = new GroundLesson(lesson, sheets, {
      stand: (p: LessonPerspective) => {
        if (p.who) {
          const recs = b.hq.filter((q) => q.who === p.who).sort((x, y) => at(x.time, x.date) - at(y.time, y.date));
          const q = [...recs].reverse().find((r) => at(r.time, r.date) <= this.minutes) ?? recs[0];
          if (!q) return null;
          let l = g.toLocal(q.coord.lat, q.coord.lng);
          /* an observation post stands on the top of its rise: the highest ground within the record's circle of error (100 m) */
          let best = g.heightAt(l.x, l.z), top = l;
          for (let dz = -100; dz <= 100; dz += 10) for (let dx = -100; dx <= 100; dx += 10) {
            if (dx * dx + dz * dz > 10000) continue;
            const hh = g.heightAt(l.x + dx, l.z + dz);
            if (hh > best + 0.3) { best = hh; top = { x: l.x + dx, z: l.z + dz }; }
          }
          const moved = Math.round(Math.hypot(top.x - l.x, top.z - l.z));
          l = top;
          const side = q.personId ? this.o.ix.people.get(q.personId)?.side : undefined;
          this.walkTo(l.x, l.z, this.facing(l.x, l.z, side) / D2R, p.eye);
          return moved > 5 ? `${p.placed}; глаз — на вершине подъёма в ${moved} м от точки записи` : p.placed;
        }
        const f = featurePoint(p.featureId);
        if (!f) return null;
        const l = g.toLocal(f.point!.lat, f.point!.lng), face = this.facing(l.x, l.z), back = p.back ?? 0;
        this.walkTo(l.x - Math.sin(face) * back, l.z + Math.cos(face) * back, face / D2R, p.eye);
        return p.placed;
      },
      look: (eye: number): Seen[] => {
        if (this.rig.mode !== 'walk') return [];
        const ex = this.rig.wx, ez = this.rig.wz, c = this.cover, pl = this.plan, sv = pl?.survey ?? null;
        /* the woods of 1812 where a document of the time covers the point (Neelov 1839, the French survey of 1812); elsewhere the
           reconstruction. Today's canopy never hides anything a document leaves open */
        const wood = c ? (x: number, z: number): number => {
          const i = Math.round((x - g.x0) / g.dx), j = Math.round((z - g.z0) / g.dz);
          if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return 0;
          const k = j * g.cols + i;
          const onPlan = !!pl?.covered[k], onSurvey = !!sv?.covered[k];
          /* where both documents reach and disagree, the wood is uncertain and does not hide the view */
          if (onPlan && onSurvey) return Math.min(pl!.wood[k] ?? 0, sv!.wood[k] ?? 0);
          if (onPlan || onSurvey) return onPlan ? pl!.wood[k] ?? 0 : sv!.wood[k] ?? 0;
          return c.wood[k] ?? 0;
        } : null;
        const out: Seen[] = [];
        for (const f of b.features) {
          if (!f.point || f.kind === 'road' || f.kind === 'river' || f.kind === 'stream' || !standsAt(b, f, this.minutes)) continue;
          const l = g.toLocal(f.point.lat, f.point.lng);
          if (Math.hypot(l.x - ex, l.z - ez) < 40) continue;
          const lift = f.kind === 'village' || f.kind === 'town' ? 8 : f.kind === 'height' ? 1 : 2.5;
          out.push({ name: f.name, kind: 'place', sight: sight(g, wood, ex, ez, eye, l.x, l.z, lift) });
        }
        for (const u of this.units) {
          if (u.stale) continue;
          const l = g.toLocal(u.lat, u.lng);
          out.push({ name: u.u.name, kind: 'unit', engaged: u.state === 'attacking' || u.moving, sight: sight(g, wood, ex, ez, eye, l.x, l.z, u.u.arm === 'cavalry' || u.u.arm === 'cossacks' ? 3 : 2.2) });
        }
        return out;
      },
      hhmm: () => { const t = ((Math.floor(this.minutes) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; },
      visit: (a: ArchiveSheet) => {
        const v = this.plan?.city?.views.find((x) => x.sheet === a.id);
        if (v) { this.visitView(v, a); return; }
        const f = featurePoint(a.featureId);
        if (!f) return;
        const l = g.toLocal(f.point!.lat, f.point!.lng), face = this.facing(l.x, l.z);
        /* 260 m in front of the place, looking at it: where the photographer stood is not known */
        const x = l.x + Math.sin(face) * 260, z = l.z - Math.cos(face) * 260;
        this.walkTo(x, z, (Math.atan2(l.x - x, -(l.z - z)) / D2R + 360) % 360, 1.6);
      },
      texture: (path: string) => this.o.textures + path,
      link: (id: string) => this.o.onPerspective?.(id),
    }, this.o.sheet ? null : this.layer, this.o.perspective);
    this.layer.classList.add('cg-g-has-lesson');
    this.groundLesson.choose(this.groundLesson.perspective);
    this.steer(10);
  }

  /** A view: 0 the whole field from above; then the works on the ground, then the headquarters, at a man's height. */
  private presets(): { name: string; go(): void }[] {
    const g = this.ground!, b = this.o.battle;
    const out: { name: string; go(): void }[] = [];
    const c = g.toLocal(b.centre.lat, b.centre.lng);
    out.push({ name: 'Над полем', go: () => Object.assign(this.rig, { mode: 'orbit', tx: c.x, tz: c.z, dist: b.extentKm * 820, pitch: 33, bearing: 292 }) });
    for (const f of b.features) {
      if (!f.point || !(f.kind === 'fleche' || f.kind === 'battery' || f.kind === 'redoubt')) continue;
      const p = g.toLocal(f.point.lat, f.point.lng);
      /* a few dozen paces behind the work, over its guns, looking where they look */
      const face = this.facing(p.x, p.z);
      out.push({ name: short(f.name), go: () => this.walkTo(p.x - Math.sin(face) * 45, p.z + Math.cos(face) * 45, face / D2R) });
    }
    const seen = new Set<string>();
    for (const q of b.hq) {
      if (seen.has(q.who)) continue;
      seen.add(q.who);
      const p = g.toLocal(q.coord.lat, q.coord.lng);
      const side = q.personId ? this.o.ix.people.get(q.personId)?.side : undefined;
      out.push({ name: `${q.who}: ставка`, go: () => this.walkTo(p.x, p.z, this.facing(p.x, p.z, side) / D2R) });
    }
    /* «тогда»: where the archive's photographs of this town were taken from */
    for (const v of this.plan?.city?.views ?? []) {
      const a = (this.o.ix.pkg.archive ?? []).find((x) => x.id === v.sheet);
      if (a) out.push({ name: `Тогда: ${a.title} (${a.date})`, go: () => this.visitView(v, a) });
    }
    return out;
  }
  private preset(i: number, snap = false): void {
    this.presets()[i]?.go();
    this.hopAsk = true;
    if (snap) { this.steer(10); }
  }
  private walkTo(x: number, z: number, bearing: number, eye = 1.7): void { Object.assign(this.rig, { mode: 'walk', wx: x, wz: z, wb: bearing, wt: -1.5, eye }); this.hopAsk = true; }
  /** Stand where an archive photograph was taken from, looking where it looks, and show the sheet beside the reconstruction. */
  private visitView(v: CityView, a: ArchiveSheet): void {
    const g = this.ground!;
    const bearing = (Math.atan2(v.look.x - v.from.x, -(v.look.z - v.from.z)) / D2R + 360) % 360;
    const dist = Math.hypot(v.look.x - v.from.x, v.look.z - v.from.z) || 1;
    /* the eye aims at the middle height of what the photograph looks at: the plan's building or tower there, else a man's height */
    let tall = 6;
    for (const b of this.plan?.masonry?.buildings ?? []) if (Math.hypot(b.x - v.look.x, b.z - v.look.z) < 30) tall = Math.max(tall, b.h * (b.kind === 'belltower' ? 0.42 : 0.7));
    for (const t of this.plan?.masonry?.towers ?? []) if (Math.hypot(t.x - v.look.x, t.z - v.look.z) < 30) tall = Math.max(tall, (t.height + (t.tent ?? 0)) * 0.5);
    const tilt = Math.atan2(g.heightAt(v.look.x, v.look.z) + tall - (g.heightAt(v.from.x, v.from.z) + v.eye), dist) / D2R;
    this.walkTo(v.from.x, v.from.z, bearing, v.eye);
    this.rig.wt = Math.max(-30, Math.min(24, tilt));
    this.showThen(v, a);
  }
  private showThen(v: CityView, a: ArchiveSheet): void {
    const f = this.thenBox;
    f.className = 'cg-g-then'; f.hidden = false; f.classList.remove('cg-g-then-over');
    f.replaceChildren();
    const img = document.createElement('img');
    img.src = this.o.textures + a.file; img.alt = `${a.title}. ${a.creator}, ${a.date}`; img.decoding = 'async';
    img.title = 'Наложить на вид реконструкции или вернуть в угол';
    img.addEventListener('click', () => f.classList.toggle('cg-g-then-over'));
    const cap = document.createElement('figcaption');
    const b = document.createElement('b'); b.textContent = `Тогда: ${a.title}`;
    /* on the screen: the sheet, when it was taken, who took it and under what terms (CLAUDE.md, section 9); how it was dated, where
       it was taken from, its call number and card — under «Источник» (решение автора проекта 8 декабря 2026 г.) */
    const when = document.createElement('span'); when.textContent = a.shot.replace(/\s*\([^()]*(?:карточк|датировк)[^()]*\)/g, '');
    const credit = document.createElement('small'); credit.textContent = `${a.creator}, ${a.date} · ${a.institution.replace(/\s*\([^()]*\)/g, '')} · ${a.rights}`;
    const fold = document.createElement('details'), sum = document.createElement('summary');
    fold.className = 'cg-src-fold'; sum.className = 'cg-src-btn'; sum.textContent = 'Источник';
    const more = (t: string): HTMLElement => { const q = document.createElement('p'); q.textContent = t; return q; };
    const card = document.createElement('a'); card.href = a.itemUrl; card.target = '_blank'; card.rel = 'noopener'; card.textContent = 'Карточка предмета';
    fold.append(sum, more(a.shot), more(`Точка съёмки: ${v.placed}. Вокруг — реконструкция 1812 г. с той же точки.`), more(`${a.creator}, ${a.date} · ${a.institution} · ${a.callNumber} · ${a.rights}`), card);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'cg-g-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Убрать лист');
    x.addEventListener('click', () => { f.hidden = true; });
    cap.append(b, when, credit, fold);
    f.append(x, img, cap);
    if (!f.isConnected) this.layer.append(f);
  }
  /** A touch on the town: the house, the plan's building, the street or the square under it — its card, or nothing. */
  /** Returns what was under the touch: a thing (a house, a figure, a cart), the ground (a street, a square) or nothing. */
  private cityPick(cx: number, cy: number): '' | 'thing' | 'ground' {
    const box = this.inspectBox;
    if (!this.city || (!box.hidden && box.dataset.kind === 'figure')) return '';
    const r = this.layer.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), this.camera);
    /* a figure or a cart of the street's life first, then the town itself */
    const lc = this.life?.pick(ray.ray.origin, ray.ray.direction);
    if (lc) { this.showLifeCard(lc); return 'thing'; }
    const card = this.city.pick(ray.ray.origin, ray.ray.direction);
    if (!card) return '';
    this.showCityCard(card);
    return /^(Площадь|Улица)/.test(card.kick) ? 'ground' : 'thing';
  }
  private showCityCard(c: CityCard): void {
    const box = this.inspectBox;
    box.hidden = false; box.dataset.kind = 'city';
    box.replaceChildren();
    const k = document.createElement('p'); k.className = 'cg-g-kick'; k.textContent = c.kick;
    const h = document.createElement('h4'), x = document.createElement('button');
    h.textContent = c.title; x.type = 'button'; x.className = 'cg-g-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Закрыть');
    x.addEventListener('click', () => { box.hidden = true; });
    const dl = document.createElement('dl');
    /* a landmark drawn in high detail: what of its look is reconstruction, what a source says changed after 1812 */
    const look = landmarkNote(c.title);
    const lines = look ? [...c.lines.filter((l) => l.head !== 'Облик'), { head: 'Облик в 1812 г.', text: look }] : c.lines;
    const { story, more } = knowledge(lines);
    for (const l of story) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = l.head; dd.textContent = l.text; dl.append(dt, dd); }
    box.append(x, k, h, dl, this.evidenceFold(c.evidence, c.evidenceText, more));
  }
  /** A figure or a cart of the street (field3d/life.ts): one phrase to read in a few seconds, the rest under «подробнее». */
  private showLifeCard(c: LifeCard): void {
    const box = this.inspectBox;
    box.hidden = false; box.dataset.kind = 'city';
    box.replaceChildren();
    const k = document.createElement('p'); k.className = 'cg-g-kick'; k.textContent = c.kick;
    const h = document.createElement('h4'), x = document.createElement('button'), one = document.createElement('p');
    h.textContent = c.title; x.type = 'button'; x.className = 'cg-g-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Закрыть');
    x.addEventListener('click', () => { box.hidden = true; });
    one.textContent = c.line;
    const more = document.createElement('details'), sum = document.createElement('summary'), dl = document.createElement('dl');
    sum.textContent = 'подробнее';
    const split = knowledge(c.lines);
    for (const l of split.story) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = l.head; dd.textContent = l.text; dl.append(dt, dd); }
    more.append(sum, dl);
    box.append(x, k, h, one, more, this.evidenceFold(c.evidence, c.evidenceText, split.more));
  }
  /** How firm a card's facts are: the layer of knowledge, folded under «Источник» (решение автора проекта 8 декабря 2026 г.). */
  private evidenceFold(evidence: Evidence, text: string, more: { head: string; text: string }[] = []): HTMLElement {
    const d = document.createElement('details'), sum = document.createElement('summary'), p = document.createElement('p');
    d.className = 'cg-src-fold'; sum.className = 'cg-src-btn'; sum.textContent = 'Источник';
    p.className = `cg-g-men cg-ev cg-ev-${evidence}`; p.textContent = `Достоверность: ${EVIDENCE_RU[evidence]} (${text}).`;
    d.append(sum);
    if (more.length) {
      const dl = document.createElement('dl');
      for (const l of more) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = l.head; dd.textContent = l.text; dl.append(dt, dd); }
      d.append(dl);
    }
    d.append(p);
    return d;
  }
  /** The side a point belongs to: the side of the record that stands nearest it. */
  private sideAt(x: number, z: number): string {
    const g = this.ground!;
    let owner = '', best = Infinity;
    for (const u of this.o.battle.units) for (const p of u.positions) {
      const q = g.toLocal(p.coord.lat, p.coord.lng), d = Math.hypot(q.x - x, q.z - z);
      if (d < best) { best = d; owner = u.side; }
    }
    return owner;
  }
  /** Which way a man at a point looks: towards the other side — its headquarters where a record puts one, else the middle of
   *  its units' records. The side of the point is given, or that of the record nearest it. */
  private facing(x: number, z: number, own?: string): number {
    const g = this.ground!, b = this.o.battle, ix = this.o.ix, side = own ?? this.sideAt(x, z);
    let pts = b.hq.filter((q) => { const s = q.personId ? ix.people.get(q.personId)?.side : undefined; return !!s && s !== side; })
      .map((q) => g.toLocal(q.coord.lat, q.coord.lng));
    if (!pts.length) pts = b.units.filter((u) => u.side !== side).flatMap((u) => u.positions.map((p) => g.toLocal(p.coord.lat, p.coord.lng)));
    if (!pts.length) return 0;
    const cx = pts.reduce((n, q) => n + q.x, 0) / pts.length, cz = pts.reduce((n, q) => n + q.z, 0) / pts.length;
    return Math.atan2(cx - x, -(cz - z));
  }

  /* ───────── the scale battalion ───────── */
  private battalion(): UnitPose {
    const B = this.bat;
    const blend = Math.min(1, Math.max(0, (this.drill - B.since) / 6));
    let x = B.x, z = B.z, yaw = B.yaw, gait: Gait = 'order', odometer = 0;
    if (B.march >= 0) {
      /* at the ordinary step, out 240 m and back, turning about at each end */
      const speed = 1.05, run = (this.drill - B.march) * speed, leg = 240, lap = run % (leg * 2);
      const out = lap < leg, along = out ? lap : leg * 2 - lap;
      x = B.x + Math.sin(B.yaw) * along; z = B.z - Math.cos(B.yaw) * along;
      yaw = out ? B.yaw : B.yaw + Math.PI;
      gait = 'march'; odometer = run;
    }
    return { x, z, yaw, form: blend < 1 ? B.from : B.form, formTo: B.form, blend, gait, odometer, alive: this.bat.on ? 1 : 0 };
  }
  private form(f: Formation): void {
    if (f === this.bat.form) return;
    this.bat.from = this.bat.form; this.bat.form = f; this.bat.since = this.drill;
  }

  /* ───────── things laid on the ground: watercourses, roads, arrows ───────── */
  private dense(path: { x: number; z: number }[]): THREE.Vector3[] {
    const g = this.ground!, out: THREE.Vector3[] = [];
    for (let k = 0; k < path.length - 1; k++) {
      const a = path[k]!, b = path[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 20));
      for (let s = 0; s < n; s++) { const x = a.x + ((b.x - a.x) * s) / n, z = a.z + ((b.z - a.z) * s) / n; out.push(new THREE.Vector3(x, g.heightAt(x, z), z)); }
    }
    const l = path[path.length - 1]!;
    out.push(new THREE.Vector3(l.x, g.heightAt(l.x, l.z), l.z));
    return out;
  }
  /** Lines along the ground, as one geometry: each vertex is a point of the line and its sideways reach; the shader widens the
   *  line with distance (a watercourse stays a thin ink line under the eye and still reads from three kilometres up). A width
   *  of 0 draws the line as a point at its end: an arrow's head. */
  private ribbons(lines: Line[]): THREE.BufferGeometry {
    const pos: number[] = [], off: number[] = [], col: number[] = [], along: number[] = [];
    for (const l of lines) {
      const n = l.pts.length;
      if (n < 2) continue;
      let run = 0;
      const head = l.width === 0;
      for (let k = 0; k < n - 1; k++) {
        const a = l.pts[k]!, b = l.pts[k + 1]!;
        const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
        const px = -dz / len, pz = dx / len;
        const wa = head ? 5.5 * (1 - k / (n - 1)) : l.width, wb = head ? 5.5 * (1 - (k + 1) / (n - 1)) : l.width;
        const ya = a.y + l.lift, yb = b.y + l.lift;
        /* two triangles facing up: a+, b+, a−, then b+, b−, a− */
        const v: [THREE.Vector3, number, number][] = [[a, wa, 1], [b, wb, 1], [a, wa, -1], [b, wb, 1], [b, wb, -1], [a, wa, -1]];
        const r0 = run, r1 = run + len;
        run = r1;
        for (const [q, w, side] of v) {
          pos.push(q.x, q === a ? ya : yb, q.z);
          off.push(px * w * side, pz * w * side);
          col.push(l.colour.r, l.colour.g, l.colour.b);
          along.push(l.dash ? (q === a ? r0 : r1) : l.sign ? -2 : -1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
    return geo;
  }
  private lineMaterial(): THREE.ShaderMaterial {
    const u = this.crowd!.uniforms;
    return new THREE.ShaderMaterial({
      uniforms: { uFog: u.uFog!, uFogDensity: u.uFogDensity!, uEye: u.uEye!, ...airOfCrowd(u) },
      vertexShader: `attribute vec3 color; attribute float aAlong; attribute vec2 aOff; uniform vec3 uEye;
        varying vec3 vC; varying float vA; varying vec3 vW; varying float vD;
        void main(){
          vC = color; vA = aAlong;
          vec4 w = modelMatrix * vec4(position, 1.0);
          float d = length(w.xyz - uEye);
          /* a pixel's width is about d / 1100 at this camera: aOff is the line's half-width in pixels, never under 0.3 m on the ground */
          w.xz += aOff * max(0.3, d * 0.0009);
          vW = w.xyz; vD = d;
          gl_Position = projectionMatrix * viewMatrix * w; }`,
      /* aAlong: the distance along a dashed road; -2 an arrow. They are the map's signs: they fade away under the eye (a man on
         the field sees the field). The watercourses are water: field3d/brook.ts */
      fragmentShader: `varying vec3 vC; varying float vA; varying vec3 vW; varying float vD; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
        ${AIR_GLSL}
        void main(){ if (vA >= 0.0 && fract(vA / max(34.0, vD * 0.012)) > 0.55) discard;
          vec3 c = inAir(vC, vW, vD);
          gl_FragColor = vec4(c, 0.88 * smoothstep(90.0, 320.0, vD)); }`,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    });
  }

  private colourOf(side: string): string { return hex(PALETTE[this.o.ix.pkg.factions.find((s) => s.id === side)?.color ?? 'parchment']); }

  /** The ring of the picked place or unit, when its record says how far off it may be. */
  private ring(): void {
    const g = this.ground, u = this.terrainMat?.uniforms.uRing;
    if (!g || !u) return;
    const v = u.value as THREE.Vector4;
    v.set(0, 0, 0, 0);
    const p = this.picked;
    if (!p) return;
    if (p.kind === 'near') return;
    const ll = p.kind === 'place' ? p.f.point : p.kind === 'unit' ? { lat: p.x.lat, lng: p.x.lng } : null;
    const km = p.kind === 'place' ? roughKm(p.f.placed) : p.kind === 'unit' ? roughKm(p.x.u.positions[p.x.record]?.placed ?? '') : roughKm(p.placed);
    if (!ll || !km) return;
    const q = g.toLocal(ll.lat, ll.lng);
    v.set(q.x, q.z, km * 1000, 1);
  }

  /* ───────── the signs over the ground: places, units, headquarters ───────── */
  private draw(w: number, h: number, above: number, taken: KeepRect[]): void {
    const g = this.ground!, b = this.o.battle, cam = this.camera;
    const box = `0 0 ${w} ${h}`;
    if (this.marks.getAttribute('viewBox') !== box) this.marks.setAttribute('viewBox', box);
    const v = this.labelPoint;
    const project = (x: number, y: number, z: number): [number, number] | null => {
      v.set(x, y, z).project(cam);
      if (v.z > 1 || v.z < -1) return null;
      return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
    };
    const low = above < 450;
    if (!low) this.behind.clear();
    let tests = 0;
    const turn = this.behindTurn++, budget = 24;
    const hidden = (x: number, y: number, z: number, key: string): boolean => {
      if (!low) return false;
      const known = this.behind.get(key);
      /* a sign never tested is tested now; the others in turn, `budget` a frame */
      if (known !== undefined && (tests >= budget || (turn + key.length + key.charCodeAt(key.length - 1)) % 4 !== 0)) return known;
      tests++;
      const to = this.sightLine.set(x, y + 3, z).sub(cam.position), d = to.length();
      const hit = g.pick(cam.position, to.normalize(), d);
      const v = !!hit && hit.distanceTo(cam.position) < d - 25;
      this.behind.set(key, v);
      return v;
    };
    const free = (r: KeepRect): boolean => {
      if (taken.some((t) => r.x < t.x + t.w && t.x < r.x + r.w && r.y < t.y + t.h && t.y < r.y + r.h)) return false;
      taken.push(r);
      return true;
    };
    const out: string[] = [];
    const labels: string[] = [];
    /* what is said within hearing: the words of the source over the head of the one who says them (field3d/vignettes.ts); they keep their room before any name */
    const speech: string[] = [], size = Math.max(16, h * 0.021), line = size * 1.24;
    if (this.vignettes) for (const q of this.vignettes.said(this.told, cam.position)) {
      /* (F-44: the words of the men about a viewer in the ranks are written beside their heads by ranklife.ts) */
      if (this.rankLife?.owns(q.who)) continue;
      const s = project(q.x, q.y, q.z);
      if (!s || speech.length > 1) continue;
      const rows = wrapWords(q.text, 34), half = Math.max(...rows.map((row) => row.length)) * size * 0.23 + 8, x = Math.min(w - half - 6, Math.max(half + 6, s[0])), top = Math.max(96, s[1] - rows.length * line);
      if (s[0] < -40 || s[0] > w + 40 || !free({ x: x - half, y: top - size * 0.2, w: half * 2, h: rows.length * line + size * 0.5 })) continue;
      speech.push(`<text class="cg-g-said" text-anchor="middle" style="font-size:${size.toFixed(1)}px">${rows.map((row, i) => `<tspan x="${x.toFixed(1)}" y="${(top + size * 0.8 + i * line).toFixed(1)}">${esc(row)}</tspan>`).join('')}</text>`);
    }
    /* a name stands to the right of its sign, or to the left where the right edge of the screen would cut it; one that fits on
       neither side is not written (unless its record is picked) */
    const flip = (x0: number, tw: number): boolean => x0 + tw > w - 6;
    const fits = (left: boolean, x0: number, xl: number, tw: number): boolean => (left ? xl - tw >= 6 && xl <= w - 6 : x0 >= 6 && x0 + tw <= w - 6);
    /* the lesson keeps at most five names: the commanders-in-chief, then the parts that are attacking at this hour, nearest
       the middle of the screen; no village and no work is named unless it is picked */
    const lesson = this.lessonOn;
    const attackers: { d: number; svg: string; box: { x: number; y: number; w: number; h: number } }[] = [];
    const fs = Math.max(17, h * 0.025);        // the lesson's type: 2.5 % of the screen's height
    const pickedId = this.picked?.kind === 'unit' ? this.picked.x.u.id : this.picked?.kind === 'place' ? this.picked.f.id : this.picked?.kind === 'hq' ? `hq:${this.picked.who}` : '';
    /* places */
    for (const f of b.features) {
      if (!f.point) continue;
      const q = g.toLocal(f.point.lat, f.point.lng), y = g.heightAt(q.x, q.z);
      const s = project(q.x, y, q.z);
      if (!s) continue;
      const work = f.kind === 'fleche' || f.kind === 'battery' || f.kind === 'redoubt';
      const behind = hidden(q.x, y, q.z, 'p:' + f.id), on = pickedId === f.id;
      /* in a town at the height of the eye the houses stand between the eye and a far place (the relief's own test does not see
         them): a place more than 700 m off is not signed over the street unless it is picked */
      if (!on && this.plan?.city && above < 60 && Math.hypot(q.x - cam.position.x, q.z - cam.position.z) > 700) continue;
      const cls = `cg-g-place${work ? ' cg-g-work' : ''}${behind ? ' cg-g-behind' : ''}${on ? ' cg-g-on' : ''}`;
      out.push(`<g class="${cls}" data-k="place:${esc(f.id)}">${work ? `<rect x="${(s[0] - 4).toFixed(1)}" y="${(s[1] - 4).toFixed(1)}" width="8" height="8"/>` : `<circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="3.2"/>`}`);
      const name = short(f.name), tw = name.length * (work ? 6.6 : 7.4) + 6, left = flip(s[0] + 9, tw);
      const box = { x: left ? s[0] - 8 - tw : s[0] + 8, y: s[1] - 20, w: tw, h: 17 };
      /* H-38: the work the viewer stands in is not signed over the heads of the men in it (its mark stays) */
      const inside = above < 6 && Math.hypot(q.x - cam.position.x, q.z - cam.position.z) < 45;
      if (on || (!lesson && !inside && fits(left, s[0] + 9, s[0] - 9, tw) && free(box))) labels.push(`<text class="${cls}" data-k="place:${esc(f.id)}"${left ? ' text-anchor="end"' : ''} x="${(left ? s[0] - 9 : s[0] + 9).toFixed(1)}" y="${(s[1] - 9).toFixed(1)}">${esc(name)}</text>`);
      out.push('</g>');
    }
    /* things to take up (F-4): a gilt ring where one lies, from as far as one would walk to it; none in the lesson's clean field
       and none over the tactics' board */
    if (this.things && !lesson && !this.tactics) for (const p of this.things.list) {
      const on = this.thingOn === p.thing.id;
      if (this.things.holding === p.thing.id) continue;
      const d = Math.hypot(p.x - cam.position.x, p.y - cam.position.y, p.z - cam.position.z);
      if (!on && d > 700) continue;
      /* the ring stands where the thing is: on the grass, or on the man who wears it (his head, his hands, his back) */
      const s = project(p.x, p.y + p.lift, p.z);
      if (!s) continue;
      const behind = hidden(p.x, p.y, p.z, 't:' + p.thing.id), r = d < 12 ? 11 : d < 60 ? 8 : 6;
      out.push(`<g class="cg-g-thing${behind ? ' cg-g-behind' : ''}${on ? ' cg-g-on' : ''}" data-k="thing:${esc(p.thing.id)}"><title>${esc(p.thing.name)}</title>`
        + `<circle class="cg-g-thing-hit" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="18"/><circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="${r}"/>`
        + `<circle class="cg-g-thing-dot" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="1.7"/></g>`);
      if (on || d < 60) {
        const name = short(p.thing.name), tw = name.length * 6.2 + 6, left = flip(s[0] + r + 6, tw), box = { x: left ? s[0] - r - 5 - tw : s[0] + r + 5, y: s[1] - 9, w: tw, h: 16 };
        if (on || (fits(left, s[0] + r + 6, s[0] - r - 6, tw) && free(box))) labels.push(`<text class="cg-g-thing-name${on ? ' cg-g-on' : ''}" data-k="thing:${esc(p.thing.id)}"${left ? ' text-anchor="end"' : ''} x="${(left ? s[0] - r - 6 : s[0] + r + 6).toFixed(1)}" y="${s[1].toFixed(1)}">${esc(name)}</text>`);
      }
    }
    /* units: a sign on a pole over the spot the record puts them at, or, held back by the enemy who stands there (L-80), over their men; the signs are reserved first, so no name covers one */
    const signAt = (x: UnitAt): { x: number; z: number } => { const q = g.toLocal(x.lat, x.lng), b = this.army?.heldBack(x); return b ? { x: q.x + b.x, z: q.z + b.z } : q; };
    const signs = [];
    for (const x of this.units) {
      const q = signAt(x), y = g.heightAt(q.x, q.z);
      const s = project(q.x, y, q.z);
      if (!s) continue;
      const top = s[1] - (30 + (6 - RANK[x.u.level]) * 3);
      taken.push({ x: s[0] - 12, y: top - 7, w: 24, h: 14 });
      signs.push({ x, q, y, s, top });
    }
    for (const { x, q, y, s, top } of signs) {
      const on = pickedId === x.u.id, behind = hidden(q.x, y, q.z, 'u:' + x.u.id);
      const col = this.colourOf(x.u.side);
      const sign = x.u.arm === 'cavalry' || x.u.arm === 'cossacks' ? `<path d="M${s[0] - 11} ${top + 6} L${s[0] + 11} ${top - 6}"/>`
        : x.u.arm === 'artillery' ? `<circle cx="${s[0]}" cy="${top}" r="2.4"/>`
        : `<path d="M${s[0] - 11} ${top - 6} L${s[0] + 11} ${top + 6} M${s[0] + 11} ${top - 6} L${s[0] - 11} ${top + 6}"/>`;
      const cls = `cg-g-unit${x.stale ? ' cg-g-stale' : ''}${x.state === 'reserve' ? ' cg-g-reserve' : ''}${behind ? ' cg-g-behind' : ''}${on ? ' cg-g-on' : ''}`;
      out.push(`<g class="${cls}" data-k="unit:${esc(x.u.id)}"><line x1="${s[0].toFixed(1)}" y1="${s[1].toFixed(1)}" x2="${s[0].toFixed(1)}" y2="${(top + 7).toFixed(1)}"/>`
        + `<circle class="cg-g-foot" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="2"/>`
        + `<rect x="${(s[0] - 11).toFixed(1)}" y="${(top - 6).toFixed(1)}" width="22" height="12" fill="${col}"/>${sign}</g>`);
      const name = short(x.u.name), tw = name.length * 6.2 + 6, left = flip(s[0] + 15, tw);
      const box = { x: left ? s[0] - 14 - tw : s[0] + 14, y: top - 9, w: tw, h: 15 };
      const svg = `<text class="cg-g-uname${x.stale ? ' cg-g-stale' : ''}${on ? ' cg-g-on' : ''}" data-k="unit:${esc(x.u.id)}"${left ? ' text-anchor="end"' : ''} x="${(left ? s[0] - 15 : s[0] + 15).toFixed(1)}" y="${(top + 0.5).toFixed(1)}">${esc(name)}</text>`;
      if (lesson) {
        if (on) labels.push(svg);
        else if (x.state === 'attacking' && !behind) attackers.push({ d: Math.hypot(s[0] - w / 2, s[1] - h / 2), svg, box: { x: s[0] + 14, y: top - fs * 0.7, w: name.length * fs * 0.62 + 8, h: fs * 1.4 } });
      }
      else if (on || (!behind && fits(left, s[0] + 15, s[0] - 15, tw) && free(box))) labels.push(svg);
    }
    /* headquarters: who stood where, by the latest record up to this hour */
    const at = battleClock(b);
    const last = new Map<string, TacticalBattle['hq'][number]>();
    for (const q of [...b.hq].sort((p, r) => at(p.time, p.date) - at(r.time, r.date))) if (at(q.time, q.date) <= this.minutes) last.set(q.who, q);
    for (const [who, q] of last) {
      const p = g.toLocal(q.coord.lat, q.coord.lng), y = g.heightAt(p.x, p.z), s = project(p.x, y, p.z);
      if (!s) continue;
      const on = pickedId === `hq:${who}`;
      out.push(`<g class="cg-g-hq${on ? ' cg-g-on' : ''}" data-k="hq:${esc(who)}"><line x1="${s[0].toFixed(1)}" y1="${s[1].toFixed(1)}" x2="${s[0].toFixed(1)}" y2="${(s[1] - 46).toFixed(1)}"/><path d="M${s[0].toFixed(1)} ${(s[1] - 46).toFixed(1)} l15 5 l-15 5z"/></g>`);
      const chief = /Кутузов|Наполеон/.test(who);
      const ww = who.length * 8 + 8, left = flip(s[0] + 19, ww);
      if (on || ((!lesson || chief) && fits(left, s[0] + 19, s[0] - 5, ww) && free({ x: left ? s[0] - 6 - ww : s[0] + 18, y: s[1] - 52, w: ww, h: 17 }))) labels.push(`<text class="cg-g-who" data-k="hq:${esc(who)}"${left ? ' text-anchor="end"' : ''} x="${(left ? s[0] - 5 : s[0] + 19).toFixed(1)}" y="${(s[1] - 39).toFixed(1)}">${esc(who)}</text>`);
    }
    /* those the sources name beside a commander: their names from near by (field3d/persons.ts) */
    if (!lesson && this.persons) for (const a of this.persons.at(this.sec / 60)) {
      if (a.chief || Math.hypot(a.x - cam.position.x, a.z - cam.position.z) > 120) continue;
      const s = project(a.x, a.y + a.tall + 0.25, a.z);
      if (s && free({ x: s[0] - a.name.length * 3.4, y: s[1] - 14, w: a.name.length * 6.8, h: 15 })) labels.push(`<text class="cg-g-uname cg-g-suite" text-anchor="middle" data-k="hq:${esc(a.who)}" x="${s[0].toFixed(1)}" y="${(s[1] - 3).toFixed(1)}">${esc(a.name)}</text>`);
    }
    /* a dot over the head of each near by: who it is, at a touch */
    const by = this.vignettes?.near(this.told, cam.position) ?? [];
    if (this.vignettes) { this.drawTale(lesson ? [] : by); this.hearScene(); }
    if (!lesson) for (const a of by) {
      const s = project(a.x, a.y + a.tall * 0.62, a.z), top = project(a.x, a.y + a.tall + 0.62, a.z);
      if (!s || !top) continue;
      const r = Math.min(120, Math.max(16, (s[1] - top[1]) * 0.55)), on = this.picked?.kind === 'near' && this.picked.id === a.id;
      out.push(`<g class="cg-g-thing cg-g-near${on ? ' cg-g-on' : ''}" data-k="near:${esc(a.id)}"><title>${esc(a.note.text)}</title><ellipse class="cg-g-thing-hit" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" rx="${(r * 0.55).toFixed(1)}" ry="${r.toFixed(1)}"/></g>`);
    }
    if (lesson) for (const a of attackers.sort((p, q) => p.d - q.d)) { if (labels.length >= 5) break; if (free(a.box)) labels.push(a.svg); }
    const markup = out.join('') + labels.join('') + speech.join('');
    if (this.markup !== markup) this.marks.innerHTML = this.markup = markup;
    if (lesson) this.drawLesson();
    this.drawVerse(lesson);
    this.groundLesson?.update(this.rig.mode === 'walk' ? `${Math.round(this.rig.wx / 15)},${Math.round(this.rig.wz / 15)}` : 'air');
    /* the readout: where the eye looks, how high the ground is there */
    const ll = g.toLatLng(this.look.x, this.look.z);
    const alt = g.altitude(this.look.x, this.look.z);
    /* the live clock's seconds, beside the hour on the page's strip */
    if (this.o.seconds) {
      const txt = `:${String(((Math.floor(this.sec) % 60) + 60) % 60).padStart(2, '0')}`;
      if (this.o.seconds.textContent !== txt) this.o.seconds.textContent = txt;
    }
    this.labelStand();
    const readout = `${ll.lat.toFixed(4)}° с. ш. · ${ll.lng.toFixed(4)}° в. д. · земля ${alt.toFixed(0)} м над морем · глаз ${Math.max(0, above).toFixed(0)} м над землёй`;
    if (this.readout.textContent !== readout) this.readout.textContent = readout;
    this.drawPick();
  }

  /** The lesson's one line: the hour, large, and the phase the sources put at it. */
  private drawLesson(): void {
    const b = this.o.battle, at = battleClock(b);
    let cur: TacticalBattle['phases'][number] | null = null, curM = -Infinity;
    for (const p of b.phases) { const m = at(p.time, p.date); if (m <= this.minutes && m >= curM) { cur = p; curM = m; } }
    const t = ((Math.floor(this.minutes) % 1440) + 1440) % 1440;
    const hhmm = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    const v = this.verseNow();
    const key = `${hhmm}|${v ? `v:${v.l.id}` : cur?.title ?? ''}`;
    if (key === this.lessonKey) return;
    this.lessonKey = key;
    this.lessonBox.replaceChildren();
    const time = document.createElement('p'); time.className = 'cg-g-l-time'; time.textContent = hhmm;
    const line = document.createElement('p'); line.className = 'cg-g-l-line';
    if (v) {
      /* the poem has the line while its stanza lasts: the word of the time, not a witness, and the head says whose it is */
      line.classList.add('cg-g-l-verse');
      const head = document.createElement('b'); head.textContent = `${v.l.author}, ${v.l.work}`;
      const text = document.createElement('span');
      v.l.text.split('\n').forEach((x, i) => { if (i) text.append(document.createElement('br')); text.append(x); });
      line.append(head, text);
    } else if (cur) {
      const head = document.createElement('b'); head.textContent = cur.title;
      const text = document.createElement('span'); text.textContent = cur.text;
      line.append(head, text);
    }
    this.lessonBox.append(time, line);
  }

  /** The stanza on the clock now, and how far it has faded in: five minutes in and out, a function of the hour alone. */
  private verseNow(): { l: LiteraryLine; o: number } | null {
    const b = this.o.battle, at = battleClock(b);
    for (const l of b.literature ?? []) {
      const a = at(l.from, l.date), z = at(l.to, l.date);
      if (this.minutes >= a && this.minutes < z) return { l, o: Math.max(0, Math.min(1, (this.minutes - a) / 5, (z - this.minutes) / 5)) };
    }
    return null;
  }

  private drawVerse(lesson: boolean): void {
    const v = lesson ? null : this.verseNow(), el = this.verse;
    if (!v) { if (!el.hidden) { el.hidden = true; this.verseKey = ''; } return; }
    if (this.verseKey !== v.l.id) {
      this.verseKey = v.l.id;
      const src = this.o.ix.provenance(v.l.provenance);
      const q = document.createElement('blockquote');
      v.l.text.split('\n').forEach((x, i) => { if (i) q.append(document.createElement('br')); q.append(x); });
      const cap = document.createElement('figcaption');
      /* the poem is signed by its author and its work; the edition, the page and why it stands at this hour are its «Источник» */
      const who = document.createElement('span'); who.textContent = `${v.l.author}, ${v.l.work}, ${v.l.year}`;
      cap.append(who);
      if (src) cap.append(sourceButton(this.o.ix, { about: `${v.l.author}, ${v.l.work}`, provenance: [v.l.provenance], timing: v.l.timing,
        note: 'Литературный отклик, не свидетельство: час — по ходу стихотворения.' }));
      el.replaceChildren(q, cap);
      el.lang = 'ru';
      el.hidden = false;
    }
    const o = v.o.toFixed(2);
    if (el.style.opacity !== o) el.style.opacity = o;
  }

  /** H-38: the card of one of the people near by: who it is, what they are at, the small story they are in; what it rests on under «Источник». */
  private drawNear(id: string): void {
    const el = this.pickCard, v = this.vignettes, a = v?.near(this.told, this.camera.position).find((q) => q.id === id);
    if (!v || !a) { if (!el.hidden && el.dataset.key?.startsWith('n')) this.unpick(); return; }
    const tale = v.tale(id), key = `n${id}:${a.at?.note.text ?? ''}`;
    if (el.dataset.key === key && !el.hidden) return;
    el.dataset.key = key;
    const mk = (tag: string, cls: string, text: string): HTMLElement => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
    /* the first sentence names the person; the rest is about them */
    const cut = /^(.+?[.!])\s+(.*)$/s.exec(a.note.text), name = (cut?.[1] ?? a.note.text).replace(/\.$/, ''), box = document.createElement('section');
    box.className = 'cg-person-card';
    if (cut) box.append(mk('p', 'cg-g-men', cut[2]!));
    if (a.at) box.append(mk('p', 'cg-g-men', a.at.says ?? a.at.note.text));
    if (tale) box.append(mk('p', 'cg-g-men', tale.tells.text));
    const fold = document.createElement('details'), sum = mk('summary', 'cg-src-btn', 'Источник'), seen = new Set<string>();
    fold.className = 'cg-src-fold'; fold.append(sum);
    for (const n of [a.note, a.at?.note, tale?.tells]) if (n && !seen.has(n.basis ?? '')) {
      seen.add(n.basis ?? '');
      const p = mk('p', 'cg-g-men', `${n.evidence === 'reconstruction' ? 'Реконструкция' : n.evidence === 'mentioned' ? 'Упоминается' : 'Подтверждено'}. ${n.basis ?? ''} `);
      for (const c of v.cites(n)) if (!seen.has(c.text)) { seen.add(c.text); const link = document.createElement('a'); link.href = c.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = c.text; p.append(link, ' '); }
      fold.append(p);
    }
    box.append(fold);
    el.replaceChildren(mk('p', 'cg-g-kick', 'Рядом'), mk('h3', '', name), box);
    el.setAttribute('aria-label', name);
    el.hidden = false;
    this.o.sheet?.(true);
  }

  /** H-38: what the small story before the eye tells, on the screen's foot while one stands by it */
  private drawTale(people: readonly { id: string; x: number; z: number; d: number }[]): void {
    const el = this.taleBox, v = this.vignettes; if (!v) return;
    const look = this.look, eye = this.camera.position, dx = look.x - eye.x, dz = look.z - eye.z, l = Math.hypot(dx, dz) || 1;
    let best: { id: string; tells: { text: string }; line?: string } | null = null, least = 1e9;
    for (const p of people) {
      const ahead = ((p.x - eye.x) * dx + (p.z - eye.z) * dz) / (l * Math.max(0.3, p.d));
      if (ahead < 0.75 || p.d > 12) continue;
      const q = v.tale(p.id, this.told);
      /* the story one is with keeps the screen's foot against a neighbour a little nearer the middle of the look. F-44: of stories told a sentence at
         a time, the one that has a sentence to say just now is heard out and is turned to before a silent one; a silent one holds on only enough
         not to flicker */
      const speaks = !!q?.line, mine = !!q && q.id === this.taleNow, far = p.d * (2 - ahead) - (mine ? (q!.line === undefined || speaks ? 1.6 : 0.4) : 0) - (speaks ? 1 : 0);
      if (q && far < least) { least = far; best = q; }
    }
    /* (F-44: the count's order has its own words at the screen's foot) */
    const id = best && !this.picked && !this.film && !this.command ? best.id : '', now = performance.now();
    if (id !== this.taleNow) { this.taleNow = id; this.taleCame = this.taleMet.has(id) ? -1e9 : now; if (id) this.taleMet.add(id); else this.taleMet.clear(); this.byScene(!!id); }
    /* F-44: a story told a sentence at a time says each at its second and is silent between them; to one who has only just turned to it, and finds it
       between two sentences, the whole of it is said once, for as long as it takes to read — once for each stay by the scene. A story without such
       lines keeps its whole caption. */
    const whole = id ? best!.tells.text : '', line = id ? best!.line : '';
    const text = line === undefined ? whole : line || (now - this.taleCame < Math.min(10000, Math.max(5000, 2200 + 55 * whole.length)) ? whole : '');
    const on = el.classList.contains('cg-on');
    if (on && text === this.taleSays) return;
    /* one sentence gives way to another: the first fades out with its words still in the box, and only then the next is set */
    if (on) { el.classList.remove('cg-on'); this.taleOff = now; return; }
    if (text && now - this.taleOff >= 620) { el.textContent = text; this.taleSays = text; el.classList.add('cg-on'); }
  }
  private readonly taleBox = document.createElement('p'); private taleNow = ''; private taleSays = ''; private taleCame = 0; private taleOff = -1e9; private readonly taleMet = new Set<string>();
  /** F-44: what one hears standing by a small scene that sounds (field3d/ranksound.ts, vignettes.ts `sounds`): its men and horses, the steps of
   *  those who walk, a ball rolling in, the guns far off. A reconstruction, synthesised; nothing is made until «Звук» is on. Not in the ranks:
   *  there the ranks' own sound is heard. */
  private sceneSound: RankSound | null = null; private sceneSoundOn = false; private sceneHeard = '';
  private hearScene(): void {
    const c = this.camera.position, s = this.ranks ? null : this.vignettes?.sounding(this.told, c) ?? null;
    if (!s) { if (this.sceneSound) { this.sceneSound.dispose(); this.sceneSound = null; this.sceneSoundOn = false; this.sceneHeard = ''; } return; }
    if (s.id !== this.sceneHeard) { this.sceneSound?.dispose(); this.sceneSound = new RankSound(); this.sceneSoundOn = false; this.sceneHeard = s.id; }
    /* «Звук» is the page's switch (read as the ranks read it) */
    const on = !!(this as unknown as { audible?: boolean }).audible;
    if (on !== this.sceneSoundOn) { this.sceneSoundOn = on; this.sceneSound!.setOn(on); }
    const dx = this.look.x - c.x, dz = this.look.z - c.z;
    this.sceneSound!.update(s.clock, { eye: c, bearing: Math.atan2(dx, -dz) / D2R, batteries: this.batteries(), seedOf, sec: this.sec, walker: null, scene: { spots: s.spots, walkers: s.walkers, rolls: s.rolls, guns: s.guns, level: s.level } });
  }
  /** F-44: while he stands by a small scene and looks at its people, the page's upper strips and the names over the field step aside, as they do in
   *  the ranks; they are back when he looks away from the people or brings the pointer to the picture's edge. Nothing is removed. */
  private sceneOn = false;
  private byScene(on: boolean): void {
    if (on === this.sceneOn) return;
    this.sceneOn = on;
    document.documentElement.classList.toggle('cg-scene', on);
    if (on) this.o.host.addEventListener('pointermove', this.sceneEdge);
    else { this.o.host.removeEventListener('pointermove', this.sceneEdge); document.documentElement.classList.remove('cg-scene-edge'); }
  }
  private readonly sceneEdge = (e: PointerEvent): void => {
    const r = this.o.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    document.documentElement.classList.toggle('cg-scene-edge', y < 104 || x < 72 || x > r.width - 24);
  };

  private drawPick(): void {
    const p = this.picked, el = this.pickCard;
    if (!p) { if (!el.hidden) { el.hidden = true; el.dataset.key = ''; this.o.sheet?.(false); } return; }
    if (p.kind === 'near') { this.drawNear(p.id); return; }
    const prov = p.kind === 'place' ? p.f.provenance : p.kind === 'unit' ? p.x.u.positions[p.x.record]?.provenance : p.prov;
    const gone = p.kind === 'place' ? goneLine(this.o.battle, p.f, this.minutes) : '', told = p.kind === 'place' ? p.f.told : undefined;
    const key = p.kind === 'place' ? `p${p.f.id}${gone}` : p.kind === 'unit' ? `u${p.x.u.id}${p.x.record}` : `h${p.who}${this.persons?.at(this.sec / 60).filter((a) => a.who === p.who).map((a) => a.from).join('.') ?? ''}`;
    if (el.dataset.key === key && !el.hidden) return;
    el.dataset.key = key;
    const title = p.kind === 'place' ? p.f.name : p.kind === 'unit' ? p.x.u.name : p.who;
    const placed = p.kind === 'place' ? p.f.placed : p.kind === 'unit' ? p.x.u.positions[p.x.record]?.placed ?? '' : `${p.place}. ${p.placed}`;
    const km = p.kind === 'place' ? roughKm(p.f.placed) : p.kind === 'unit' ? roughKm(placed) : roughKm(p.placed);
    el.innerHTML = `<p class="cg-g-kick">${p.kind === 'unit' ? 'Часть по записи' : p.kind === 'hq' ? 'Ставка по записи' : 'Место по записи'}</p><h3></h3><p class="cg-g-placed"></p><p class="cg-g-src"></p>`;
    (el.querySelector('h3') as HTMLElement).textContent = title;
    /* how the place was found (a figure of a study, a relief, a circle of error) is the layer of knowledge; on the screen only the
       words of the record, where it has them */
    const said = /«([^»]{8,})»/.exec(placed)?.[1];
    (el.querySelector('.cg-g-placed') as HTMLElement).textContent = said ? `«${said}»` : p.kind === 'place' ? FEATURE_RU[p.f.kind] ?? '' : '';
    /* the record's edition, page, marks, how firm its place is, the circle of its error and how its figures are drawn: one touch,
       unfolding in the sheet (решение автора проекта 8 декабря 2026 г.) */
    const ev = p.kind === 'place' ? p.f.evidence : p.kind === 'unit' ? p.x.u.positions[p.x.record]?.evidence : undefined;
    const au = p.kind === 'unit' ? this.army?.of(p.x.u.id) : undefined;
    const notes: string[] = [`Как поставлено на землю: ${placed}`];
    if (km) notes.push(`Место приблизительно: круг на земле — ${km.toLocaleString('ru-RU')} км.`);
    if (au) {
      const n = au.men.toLocaleString('ru-RU');
      notes.push(au.source ? `На земле ${n} фигур — по записи части: ${au.source.men.toLocaleString('ru-RU')} (${au.source.what}).` : `На земле ${n} фигур — условная схема: численности этой части в пакете нет.`);
      if (au.guns) notes.push(`С нею ${au.guns} орудий и ${au.gunners} человек прислуги — схема (артиллерия части в пакете не расписана).`);
      notes.push(au.dress.length > 1 ? `Форма — образцы родов конницы, названных в записи: ${au.dress.map((d) => `«${d.plate.name}»`).join(', ')}; доли отряда условны.` : au.dress[0]?.own ? `Форма — по плашке этого полка: «${au.dress[0].plate.name}» (${au.dress[0].plate.army}).` : au.plate ? `Форма — образец: «${au.plate.name}» (${au.plate.army}), не форма именно этой части.` : 'Форма не раскрашена: образца в альбоме пакета нет.');
    }
    if (p.kind === 'place' && p.f.gone) notes.push(`Час (${p.f.gone.time}): ${p.f.gone.timeLabel ?? 'по источнику'}. Достоверность: ${EVIDENCE_RU[p.f.gone.evidence]}.`);
    const provs = [...(prov ? [prov] : []), ...(au?.source ? [au.source.provenance] : []), ...(told ? [told.provenance] : []), ...(p.kind === 'place' && p.f.gone ? [p.f.gone.provenance] : [])];
    if (provs.length) (el.querySelector('.cg-g-src') as HTMLElement).append(sourceButton(this.o.ix, { about: title, provenance: provs, ...(ev ? { evidence: ev } : {}), ...(notes.length ? { note: notes.join(' ') } : {}) }));
    /* what happened at the place, and whether it is still there at this hour */
    for (const text of [told?.text, gone]) if (text) {
      const line = document.createElement('p');
      line.className = 'cg-g-men'; line.textContent = text;
      el.querySelector('.cg-g-src')!.before(line);
    }
    if (au) {
      /* on the screen: how many men, in a line */
      const men = document.createElement('p');
      men.className = 'cg-g-men';
      men.textContent = `${(au.source?.men ?? au.men).toLocaleString('ru-RU')} человек${au.guns ? `, ${au.guns} орудий` : ''}`;
      el.querySelector('.cg-g-src')!.before(men);
    }
    el.setAttribute('aria-label', title);
    const sum = p.kind === 'hq' ? this.persons?.summary(p.who, this.sec / 60) : null;
    if (sum) {
      /* the man himself: how he stands at this hour, what he wears part by part, who is beside him — each with its label and source */
      const box = document.createElement('section');
      box.className = 'cg-person-card';
      const h = document.createElement('h4'); h.textContent = sum.rank ? `${sum.title} — ${sum.rank}` : sum.title;
      box.append(h);
      /* each line is the story; how firm it is and where it is read fold under one «Источник» at the card's foot */
      const fold = document.createElement('details'), sum2 = document.createElement('summary');
      fold.className = 'cg-src-fold'; sum2.className = 'cg-src-btn'; sum2.textContent = 'Источник';
      fold.append(sum2);
      for (const l of sum.lines) {
        const row = document.createElement('p'); row.className = 'cg-g-men';
        const b = document.createElement('b'); b.textContent = `${l.head}. `;
        row.append(b, l.text);
        box.append(row);
        if (l.evidence || l.source) {
          const q = document.createElement('p'); q.className = 'cg-g-men';
          const hb = document.createElement('b'); hb.textContent = `${l.head}: `;
          q.append(hb, [l.evidence ? evidenceRu(l.evidence) : '', l.source ?? ''].filter(Boolean).join(' — '));
          fold.append(q);
        }
      }
      if (fold.childElementCount > 1) box.append(fold);
      el.querySelector('.cg-g-src')!.after(box);
    }
    el.hidden = false;
    /* the record is the page's one sheet while it is open: × or Esc there puts it away and unpicks it */
    this.o.sheet?.(true);
  }

  /** The air of this hour in the card: what is in the air, how sure we are of it, and where it is read — the owner's evidence
   *  rule: a detail without full certainty stays, with its label and the list of places it is mentioned in. */
  private drawAir(): void {
    const el = this.card.querySelector('.cg-g-air') as HTMLElement | null;
    if (!el || !this.airNow) return;
    const spans = this.airNow.spans.filter((x) => x.k > 0.04).map((x) => x.span);
    const key = spans.map((x) => x.id).join(' ');
    if (el.dataset.key === key && el.childElementCount) return;
    el.dataset.key = key;
    el.replaceChildren();
    const head = document.createElement('p');
    head.className = 'cg-g-kick'; head.textContent = 'Воздух этого часа';
    el.append(head);
    if (!spans.length) {
      const p = document.createElement('p');
      p.className = 'cg-g-air-none'; p.textContent = 'На этот час записи не дают ни тумана, ни дыма, ни дождя.';
      el.append(p);
      return;
    }
    for (const sp of spans) el.append(this.airRow(sp));
  }

  private airRow(sp: AtmosphereSpan): HTMLElement {
    const d = document.createElement('details');
    d.className = 'cg-g-air-row';
    const s = document.createElement('summary');
    const label = document.createElement('span');
    label.className = `cg-g-ev cg-g-ev-${sp.evidence}`; label.textContent = EVIDENCE_RU[sp.evidence];
    s.append(document.createTextNode(`${AIR_KIND_RU[sp.kind]} `), label);
    const t = document.createElement('p'); t.textContent = sp.text;
    const tm = document.createElement('p'); tm.className = 'cg-g-src'; tm.textContent = `Часы: ${sp.timing}`;
    const lead = document.createElement('p'); lead.className = 'cg-g-src';
    lead.textContent = sp.evidence === 'mentioned' ? 'Подтверждений нет, кроме:' : sp.evidence === 'documented' ? 'Источники:' : 'Допущение; опора:';
    const ol = document.createElement('ol'); ol.className = 'cg-g-srcs';
    for (const pr of sp.provenance) {
      const src = this.o.ix.provenance(pr), li = document.createElement('li');
      /* the document and its words first, then the edition; a compilers' list of institutions is left to the source panel */
      const who = src.author_or_institution && src.author_or_institution.length <= 40 && !src.author_or_institution.includes(';') ? `${src.author_or_institution}. ` : '';
      li.textContent = `${src.citation_detail} — ${who}${src.title} · ${src.certainty}`;
      ol.append(li);
    }
    d.append(s, t, tm, lead, ol);
    return d;
  }

  /* ───────── the panel ───────── */
  private buildCard(): void {
    const o = this.o, c = this.card;
    c.className = 'cg-g-card';
    c.innerHTML = `<p class="cg-g-kick">Земля 1:1</p><h3></h3>
      <details class="cg-g-menu" open><summary>Куда смотреть</summary><div class="cg-g-views" role="group" aria-label="Виды"></div></details>
      <details class="cg-g-menu cg-g-things-menu" hidden><summary>Вещи в руки</summary><div class="cg-g-things" role="group" aria-label="Вещи поля"></div></details>
      <details class="cg-g-menu"><summary>Слои</summary>
        <div class="cg-g-toggles">
          <label><input type="checkbox" data-t="contours"> горизонтали через 2,5 м</label>
          <label><input type="checkbox" data-t="cover"> где высота земли — оценка</label>
        </div>
        <div class="cg-g-bat" role="group" aria-label="Мерка">
          <label><input type="checkbox" data-t="bat"> мерка: батальон 500 чел.</label>
          <span><button type="button" data-f="line" aria-pressed="true">линия</button><button type="button" data-f="column" aria-pressed="false">колонна</button><button type="button" data-f="square" aria-pressed="false">каре</button><button type="button" data-a="march" aria-pressed="false">шагом</button><button type="button" data-a="place">поставить…</button><button type="button" data-a="near">встать рядом</button></span>
        </div>
      </details>
      <details class="cg-g-menu"><summary>Настройки</summary>
        <div class="cg-g-live cg-g-quality" role="group" aria-label="Качество картинки"><span class="cg-g-vlabel">качество</span><button type="button" data-q="auto" aria-pressed="true" title="По устройству; разрешение подстраивается под скорость кадра">авто</button><button type="button" data-q="high" aria-pressed="false" title="Компьютер учителя с видеокартой, проектор">High</button><button type="button" data-q="mid" aria-pressed="false" title="Ноутбук без видеокарты">Balanced</button><button type="button" data-q="low" aria-pressed="false" title="Планшет, телефон, старый компьютер">Lite</button></div>
        <div class="cg-g-live cg-g-voice" role="group" aria-label="Голос рассказчика" hidden><span class="cg-g-vlabel">голос</span><button type="button" data-v="off" aria-pressed="true">выкл</button><button type="button" data-v="ru" aria-pressed="false">рус</button><button type="button" data-v="en" aria-pressed="false">англ</button></div>
      </details>
      <div class="cg-g-air" aria-live="polite"></div>
      <details class="cg-g-how"><summary>Что здесь точно, а что — нет</summary></details>`;
    (c.querySelector('h3') as HTMLElement).textContent = o.ground.name;
    c.setAttribute('aria-label', 'Вид и слои');
    const how = c.querySelector('.cg-g-how') as HTMLElement;
    const m = o.ground;
    /* a modern reservoir, when the ground's own record names one (its method), and nothing when it does not */
    const reservoir = m.method.find((t) => /водохранил/i.test(t));
    const items = [
      `Рельеф измерен: ${m.source.title} — ${m.source.what}. Точки через ≈${m.grid.cellMetres[0].toFixed(0)}×${m.grid.cellMetres[1].toFixed(0)} м.`,
      `Современный лес, сады и постройки сняты оценкой (${Math.round(m.stats.coverShare * 100)} % суши): высота крон измерена на опушках (медиана ${m.stats.stepMedian ?? '—'} м) и вычтена; под большим лесом земля известна с точностью до нескольких метров — включите «где высота — оценка».`,
      `Синие линии — водотоки, найденные по стоку воды с рельефа, а не ручьи со старой карты.${reservoir ? ` ${reservoir}` : ''}`,
      ...ARMY_NOTES,
      'Войска на земле: каждая часть записей — батальоны по две линии (конница — эскадроны, казаки — сотни врассыпную) и батареи впереди. Численность — по записи части в пакете на день сражения, с источником; где её нет, — условная схема по уровню (корпус — 16 батальонов по 500, дивизия — 8), и карточка части это говорит. У каждого залпа и выстрела свой дым; орудия батареи стреляют одно за другим (0–3 с между соседями). Ядро летит по дуге, касается земли и рикошетит: там, где оно бьёт, взлетают комья и пыль; ближе 350 м орудие бьёт картечью веером. Темп «один-два выстрела в минуту» и полезная дальность «около 1000 м» — по карточке Музея армии (Париж), с. 2; скорость ядра у дула (400 м/с), сопротивление воздуха и потеря скорости на рикошете — реконструкция: таблиц стрельбы эпохи в пакете пока нет. Кнопка «×¼» замедляет время боя: полёт ядра виден целиком. Форма — образец того же рода войск той же стороны из альбома пакета; где образца нет и где лист не называет цвет — нейтральный тон сукна, это реконструкция; масть коней в источниках не названа — кони гнедые разных оттенков.',
      'Мерка — 500 человек в три шеренги, фронт ≈ 103 м: чтобы видеть размеры поля. Это не часть из источника; цвет сукна — нейтральный тон, реконструкция.',
      'Солнце — расчёт на этот час по местному солнечному времени. Туман, мгла, дым и дождь — по записям пакета: у каждого метка достоверности и источники со страницей (блок «Воздух этого часа»). Как густо и как долго — чтение слов источника, не измерение; ветра записи не дают — штиль.',
      `${m.source.notice}. ${m.source.disclaimer}.`,
    ];
    for (const t of items) { const p = document.createElement('p'); p.textContent = t; how.append(p); }
    /* where the eye looks in degrees and metres: the layer of knowledge, inside «Что здесь точно, а что — нет» */
    this.readout.className = 'cg-g-readout';
    how.append(this.readout);
    for (const i of c.querySelectorAll<HTMLInputElement>('input[data-t]')) i.addEventListener('change', () => {
      const t = i.dataset.t, u = this.terrainMat?.uniforms;
      if (t === 'contours' && u) u.uContours!.value = i.checked ? 1 : 0;
      if (t === 'cover' && u) u.uShowCover!.value = i.checked ? 1 : 0;
      if (t === 'bat') this.bat.on = i.checked;
    });
    for (const btn of c.querySelectorAll<HTMLButtonElement>('[data-q]')) btn.addEventListener('click', () => this.setQuality(btn.dataset.q as Quality));
    for (const btn of c.querySelectorAll<HTMLButtonElement>('[data-v]')) btn.addEventListener('click', () => {
      this.narrator?.set(btn.dataset.v as Voice);
      for (const o2 of c.querySelectorAll('[data-v]')) o2.setAttribute('aria-pressed', String(o2 === btn));
    });
    for (const btn of c.querySelectorAll<HTMLButtonElement>('[data-f]')) btn.addEventListener('click', () => {
      this.form(btn.dataset.f as Formation);
      for (const o2 of c.querySelectorAll('[data-f]')) o2.setAttribute('aria-pressed', String(o2 === btn));
    });
    c.querySelector('[data-a="march"]')!.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement, on = this.bat.march < 0;
      this.bat.march = on ? this.drill : -1;
      btn.setAttribute('aria-pressed', String(on));
      if (on) { this.form('column'); for (const o2 of c.querySelectorAll('[data-f]')) o2.setAttribute('aria-pressed', String((o2 as HTMLElement).dataset.f === 'column')); }
    });
    c.querySelector('[data-a="place"]')!.addEventListener('click', () => { this.bat.placing = true; this.layer.classList.add('cg-g-placing'); });
    c.querySelector('[data-a="near"]')!.addEventListener('click', () => {
      /* in front of the right flank, a few paces out, looking back along the front rank */
      const p = this.battalion(), half = (this.batSpec.files * this.batSpec.fileSpacing) / 2;
      const rx = Math.cos(p.yaw), rz = Math.sin(p.yaw), fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
      const ex = p.x + rx * (half + 7) + fx * 14, ez = p.z + rz * (half + 7) + fz * 14;
      Object.assign(this.rig, { mode: 'walk', wx: ex, wz: ez, wb: Math.atan2(p.x + fx * 2 - ex, -(p.z + fz * 2 - ez)) / D2R, wt: -4 });
    });
  }
  /** Manual profiles still adapt within the selected detail budget. */
  setQuality(q: Quality): void {
    remember(q);
    for (const b of this.card.querySelectorAll('[data-q]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.q === q));
    this.resolution = new Resolution(q, this.software, matchMedia('(pointer: coarse)').matches);
    const { tier, cpu } = this.resolution;
    this.compact = tier === 'low';
    this.shadow?.resize(cpu ? .3 : tiers[tier].terrain);
    if (tier === 'high') this.sunShadow ??= new SunShadow(tiers.high.shadow);
    else if (this.sunShadow) {
      this.sunShadow.dispose();
      this.sunShadow = null;
      if (this.crowd) {
        (this.crowd.uniforms.uSunShadowK!.value as THREE.Vector4).x = 0;
        this.crowd.uniforms.uSunShadow!.value = null;
      }
    }
    this.post.raysOn = tier === 'high';
    /* the figures in full (about 1300 triangles a man) and simplified (about 300): field3d/crowd.ts */
    const t = { high: { near: 1600, mid: 6000, far: 160000, trees: 1100, grass: 1 }, mid: { near: 700, mid: 2500, far: 80000, trees: 800, grass: 0.5 },
      low: { near: 200, mid: 900, far: 30000, trees: 500, grass: 0 } }[tier];
    if (cpu) Object.assign(t, { near: 70, mid: 320, far: 10500, trees: 240 });
    if (this.crowd) Object.assign(this.crowd.budget, { near: t.near, mid: t.mid, far: t.far });
    this.trees?.setRadius(t.trees);
    this.wood?.setRadius(cpu ? 24 : { high: 60, mid: 44, low: 28 }[tier]);
    if (this.terrainMat) this.terrainMat.uniforms.uTreeR!.value = t.trees;
    this.grass?.setShare(t.grass);
  }

  /** The film of the battle (field3d/director.ts): «фильм» hands the camera and the pace of the clock to the director, who plays
   *  the battle shot by shot by its phases; again, or «Выйти из фильма», hands them back where the film stood. `from: 'start'`
   *  begins at the film's first minute; without it the film goes on from the hour on the clock. */
  setFilm(on: boolean, from?: 'start'): void {
    if (!on) {
      if (!this.film) return;
      this.film.dispose(); this.film = null;
      this.lens(45);
      this.rigFrom(this.camera.position, this.look);
      this.live.querySelector('[data-a="film"]')?.setAttribute('aria-pressed', 'false');
      this.o.onFilm?.(false);
      return;
    }
    const g = this.ground, army = this.army, crowd = this.crowd;
    if (this.film || !g || !army || !crowd) return;
    /* a walled town (its plan lays walls and towers): the town's film (field3d/citycut.ts) — Moscow, Smolensk */
    const town = this.plan?.masonry ? this.townCut(g, army, crowd) : null;
    this.film = new Director({
      ...(town ? { cut: town, title: 'Фильм города' } : {}),
      host: this.o.host, layer: this.layer, ground: g, battle: this.o.battle, ix: this.o.ix, camera: this.camera, army, crowd,
      villages: this.villages, narrator: this.narrator, cover: this.cover,
      seek: (m) => { this.sec = m * 60; this.undoShots(); if (this.o.onMinute) this.o.onMinute(Math.floor(m)); else this.setMinutes(m); },
      pause: () => this.setRate(0), play: () => this.setRate(1),
      free: () => this.rigFrom(this.camera.position, this.look),
      exit: () => this.setFilm(false),
      ...(this.o.sameTime ? { sameTime: this.o.sameTime } : {}),
    });
    this.live.querySelector('[data-a="film"]')?.setAttribute('aria-pressed', 'true');
    this.o.onFilm?.(true);
    if (from === 'start') this.film.seek(this.film.cut.start);
    this.setRate(1);
  }
  /** What stands on the ground for the town's film: the works and the landmarks together (the taller wins in a cell). */
  private builtAll(g: Ground, pos: ArrayLike<number>, idx: ArrayLike<number> | null): ReturnType<typeof builtFrom> {
    /* one box over the works and the landmarks: the two grids line up cell for cell */
    const hp = this.heroGeo?.getAttribute('position');
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const a of hp ? [pos, hp.array] : [pos]) for (let k = 0; k + 2 < a.length; k += 3) { const x = a[k]!, z = a[k + 2]!; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const box = { x0, z0, x1, z1 }, b = builtFrom(pos, idx, g, 3, box);
    if (hp) { const h = builtFrom(hp.array, null, g, 3, box); for (let k = 0; k < b.h.length; k++) b.h[k] = Math.max(b.h[k]!, h.h[k]!); }
    return b;
  }
  /** The town's cutting list: its walls and towers from the plan, its streets from what the works drew, its fire's seats. */
  private townCut(g: Ground, army: Army, crowd: Crowd): CityCut {
    const geo = this.worksGeo, pos = geo?.getAttribute('position'), idx = geo?.getIndex();
    const cover = this.cover;
    return new CityCut({
      ground: g, battle: this.o.battle, ix: this.o.ix, masonry: this.plan?.masonry ?? null, blazes: this.plan?.blazes ?? [],
      built: pos ? this.builtAll(g, pos.array, idx ? idx.array : null) : null,
      wood: cover ? (x, z) => {
        const i = Math.round((x - g.x0) / g.dx), j = Math.round((z - g.z0) / g.dz);
        if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return 0;
        const k = j * g.cols + i;
        return cover.wood[k]! > 0.3 ? 1 : cover.yard[k]! > 0.5 ? 0.8 : cover.shrub[k]! > 0.6 ? 0.6 : 0;
      } : null,
      bodies: (sec) => { army.update(sec, this.camera.position); return bodiesOf(crowd.units, (r) => crowd.pose(r)); },
      solid: this.city ? (x, z) => this.city!.solidAt(x, z) : null,
    });
  }
  /** The ground's own hand takes the camera where it stands: at a man's height it walks, above it orbits what it looks at. */
  private rigFrom(eye: THREE.Vector3, at: THREE.Vector3): void {
    const g = this.ground;
    if (!g) return;
    const dx = at.x - eye.x, dz = at.z - eye.z, flat = Math.hypot(dx, dz) || 1, bearing = (Math.atan2(dx, -dz) / D2R + 360) % 360;
    const above = eye.y - g.heightAt(eye.x, eye.z);
    if (above < 6) { Object.assign(this.rig, { mode: 'walk', wx: eye.x, wz: eye.z, wb: bearing, wt: Math.min(40, Math.max(-60, Math.atan2(at.y - eye.y, flat) / D2R)), eye: Math.max(1.2, above) }); return; }
    const d = Math.max(8, eye.distanceTo(at));
    Object.assign(this.rig, { mode: 'orbit', tx: at.x, tz: at.z, dist: d, pitch: Math.min(88, Math.max(1, Math.asin(Math.min(1, (eye.y - at.y) / d)) / D2R)), bearing });
    this.clamp();
  }

  /** «Тактика сверху»: on — the film stops, the eye goes straight up over the field's middle and looks down (a drag moves the
   *  sheet, the wheel comes nearer); off — the camera goes back where it was. */
  setTactics(on: boolean): void {
    const g = this.ground;
    if (on === !!this.tactics || !g) return;
    if (!on) {
      this.tactics!.dispose(); this.tactics = null;
      if (this.rigBefore) Object.assign(this.rig, this.rigBefore);
      this.rigBefore = null;
      this.hopAsk = true;
      return;
    }
    this.setFilm(false);
    this.rigBefore = { ...this.rig };
    const b = this.o.battle, c = g.toLocal(b.centre.lat, b.centre.lng);
    Object.assign(this.rig, { mode: 'orbit', tx: c.x, tz: c.z, dist: GroundTactics.height(b), pitch: 89.6, bearing: 0 });
    this.hopAsk = true;
    this.tactics = new GroundTactics(this.layer, b, this.o.ix, g, (side) => this.colourOf(side));
  }

  /** The lesson: the page has put the panels away; the view keeps at most five names and writes the hour and the phase large. */
  setLesson(on: boolean): void {
    this.lessonOn = on;
    this.lessonKey = '';
    if (!this.o.lesson) this.o.host.classList.toggle('cg-lesson', on);
  }
  /** The speed of the battle's clock: 0 holds it. The speed chosen stays pressed while the clock holds; ▶ says whether it runs. */
  private setRate(r: number): void {
    this.rate = r;
    if (r > 0) this.inspectBox.hidden = true;
    if (r > 0) this.lastRate = r;
    for (const o2 of this.live.querySelectorAll('[data-r]')) o2.setAttribute('aria-pressed', String(Number((o2 as HTMLElement).dataset.r) === this.lastRate));
    const one = this.live.querySelector('.cg-ts-rate');
    if (one) { one.textContent = RATE_NAME[this.lastRate] ?? `×${this.lastRate}`; one.setAttribute('aria-label', `Скорость часов боя: ${RATE_HINT[this.lastRate] ?? ''}. Нажмите, чтобы сменить`); }
    this.o.playing?.(r > 0);
  }
  /** ▶ on the page's strip, or the space bar: the clock holds, or runs on at the speed last chosen. */
  toggleLive(): void { this.setRate(this.rate > 0 ? 0 : this.lastRate); }
  /** A scene after a painting (ui/scene.ts): the eye where the artist stood, his lens; or round the scene's middle; the clock held. */
  lookFrom(x: number, z: number, bearing: number, tilt: number, eye: number, fov: number): void {
    if (this.film) this.setFilm(false);
    this.walkTo(x, z, bearing, eye); this.rig.wt = tilt; this.lens(fov);
  }
  orbitAt(x: number, z: number, dist: number, pitch: number, bearing: number): void {
    if (this.film) this.setFilm(false);
    Object.assign(this.rig, { mode: 'orbit', tx: x, tz: z, dist, pitch, bearing }); this.lens(45); this.hopAsk = true;
  }
  /** The view as it stands now, in a few plain numbers (field3d/shared/sight.ts): what a lesson's stop records. On the way down
   *  to a view, or on a hop to one, it is the view the camera is going to. */
  get sight(): GroundSight { return sightOf(this.rig, this.lensWant); }
  /** To a recorded view, by the curve every commanded view takes (a hop over the field, the eye's flight on foot) — never a
   *  jump; the film, if it plays, lets the camera go. */
  /** Smoke asked from outside the field's own records (A-37: the guns about a man's place, a reconstruction): born at the field's
   *  clock now, plus `after` seconds; it is drawn by the same puffs as every volley and goes when the clock is moved. */
  smokeNow(list: (Omit<Emission, 't'> & { after?: number })[]): void {
    this.ownSmoke = this.ownSmoke.filter((e) => this.sec - e.t <= e.life && e.t - this.sec < 60);
    for (const { after = 0, ...e } of list) this.ownSmoke.push({ ...e, t: this.sec + after });
  }
  /** Ground beaten bare and ploughed by the fire about a place (A-37, a reconstruction), laid as the works' floors are
   *  (field3d/works.ts): `trodden` strips of beaten earth, `shots` pits and furrows of turned earth. Local metres. */
  tread(trodden: GroundStrip[], shots: GroundStrip[] = [], ruts: GroundStrip[] = []): void { this.treadAsk?.(trodden, shots, ruts); }
  /** The field's clock, seconds of its day (the time its smoke is reckoned by). */
  get clockSeconds(): number { return this.sec; }
  see(s: GroundSight): void {
    if (s.mode === 'walk') { this.lookFrom(s.x, s.z, s.bearing, s.tilt, s.eye, s.lens); return; }
    this.orbitAt(s.x, s.z, s.dist, s.pitch, s.bearing);
    this.lens(s.lens);
  }
  /** The lens wanted, degrees: the camera comes to it on a spring (no jump of the picture's scale). */
  lens(fov: number): void { this.lensWant = fov; this.lensAsked = true; }
  /** The lens set exactly, at once: for a painting's shot, whose own curve already carries it frame by frame. */
  private setLens(fov: number): void {
    this.lensWant = fov; this.lensV.v = 0;
    if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  /** «Глаз картины»: the camera at a pose of the scene's opening (field3d/sceneshot.ts), or — null — given back to the ground's own
      hand where it stands, so the free orbit goes on from the curve's last pose without a jump. */
  shoot(p: Pose | null, release = false): void {
    if (p && release) { this.pos.set(p.x, p.y, p.z); this.look.set(p.lx, p.ly, p.lz); this.shotPose = p; p = null; }
    if (p) {
      if (this.film) this.setFilm(false);
      this.shotPose = p;
      if (Math.abs(this.camera.fov - p.fov) > 1e-3) this.setLens(p.fov);
      return;
    }
    if (!this.shotPose) return;
    this.shotPose = null;
    this.rigFrom(this.pos, this.look);
  }
  /** the camera's own: where it stands, what it looks at, its lens (a scene's opening run back to the sheet starts from it) */
  get pose(): Pose { return { x: this.pos.x, y: this.pos.y, z: this.pos.z, lx: this.look.x, ly: this.look.y, lz: this.look.z, fov: this.camera.fov }; }
  /** the screen's width over its height, as the camera sees it */
  get aspect(): number { return this.camera.aspect; }
  hold(): void { this.setRate(0); }
  /** whether the battle's clock runs (the lesson's «Мир», lesson/host.ts) */
  get running(): boolean { return this.rate > 0; }
  /** The lesson's eyes from outside (a stop of a lesson's route, board U-1): as a touch on their button in «Урок» does — the hour
   *  stays. False when the ground has no such eyes. */
  eyesOf(id: string): boolean {
    const l = this.groundLesson;
    if (!l) return false;
    l.choose(id);
    return l.perspective === id;
  }
  /** The record's sheet was put away by the page (× or Esc): nothing is picked. */
  unpick(): void { this.picked = null; this.ring(); this.drawPick(); }
  /** Hook for «Находки» and the questions on the ground (ui/finds.ts, ui/pause.ts): the ground's scene and camera for a layer another
      module owns and disposes, a place of the map in the ground's metres (on its surface), and the measured relief itself. */
  get world(): { scene: THREE.Scene; camera: THREE.Camera; relief: Ground | null; local(lat: number, lng: number): { x: number; y: number; z: number } | null; touch(clientX: number, clientY: number): { lat: number; lng: number } | null;
    /* a scene after a painting (field3d/scene.ts): the ground's light and clock for its figures, a town's street and houses to stand clear of */
    shared: Record<string, THREE.IUniform> | null; street(id: string): { x: number; z: number; bearing: number } | null; solid(x: number, z: number): boolean;
    warm(o: THREE.Object3D): Promise<unknown> } {
    return { scene: this.scene, camera: this.camera, relief: this.ground, shared: this.light,
      warm: (o: THREE.Object3D): Promise<unknown> => this.post.warm(this.o.renderer, o, this.camera, this.scene),
      street: (id) => this.city?.streetEye(id) ?? null, solid: (x, z) => this.city?.solidAt(x, z) ?? false, touch: (cx, cy) => {
      /* the place of the land under a point of the screen (a touch as an answer) */
      const g = this.ground, r = this.o.renderer.domElement.getBoundingClientRect();
      if (!g || !r.width) return null;
      const o = this.camera.getWorldPosition(new THREE.Vector3());
      const d = new THREE.Vector3(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1), 0.5).unproject(this.camera).sub(o).normalize();
      const p = g.pick(o, d), u = g.toLocal(g.m.origin.lat + 0.01, g.m.origin.lng + 0.01);
      return p ? { lat: g.m.origin.lat + (p.z * 0.01) / u.z, lng: g.m.origin.lng + (p.x * 0.01) / u.x } : null;
    }, local: (lat, lng) => {
      const g = this.ground; if (!g) return null;
      const q = g.toLocal(lat, lng);
      return g.contains(q.x, q.z) ? { x: q.x, y: g.heightAt(q.x, q.z), z: q.z } : null;
    } };
  }
  /** The film's titles' corner, while a film plays: the page's ribbon «В это же время» goes there. */
  get filmSlot(): HTMLElement | null { return this.film?.same ?? null; }
  /** The view's sheets, for the page to frame (ui/dock.ts): the card «Вид и слои», a picked record, the lesson on the ground. */
  get panels(): { card: HTMLElement; pick: HTMLElement; lesson: HTMLElement | null } {
    return { card: this.card, pick: this.pickCard, lesson: this.groundLesson?.element ?? null };
  }

  /** The strip's own controls: the clock's speed (one button that steps through them on a phone) and the way down and up. */
  private buildLive(): void {
    const L = this.live;
    L.className = 'cg-ts-ground';
    const rates = document.createElement('span');
    rates.className = 'cg-ts-rates'; rates.setAttribute('role', 'group'); rates.setAttribute('aria-label', 'Скорость часов боя');
    for (const r of RATES) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.r = String(r); b.textContent = RATE_NAME[r]!; b.title = RATE_HINT[r]!;
      b.addEventListener('click', () => this.setRate(r));
      rates.append(b);
    }
    const one = document.createElement('button');
    one.type = 'button'; one.className = 'cg-ts-rate';
    one.addEventListener('click', () => { const i = RATES.indexOf(this.lastRate); this.setRate(RATES[(i + 1) % RATES.length]!); });
    this.standButton.type = 'button'; this.standButton.className = 'cg-ts-stand';
    this.standButton.addEventListener('click', () => this.stand());
    /* «Фильм»: the battle told in shots (field3d/director.ts) */
    const film = document.createElement('button');
    film.type = 'button'; film.className = 'cg-g-film cg-ts-film'; film.dataset.a = 'film'; film.textContent = 'Фильм'; film.setAttribute('aria-pressed', 'false');
    film.title = 'Фильм боя: камера ведёт по фазам сражения';
    film.addEventListener('click', () => this.setFilm(!this.film));
    L.append(rates, one, film, this.standButton);
    this.setRate(this.rate);
  }
  /** The button says what it will do: down to a man's height, or back up. */
  private labelStand(): void {
    const m = this.rig.mode;
    if (m === this.standMode) return;
    this.standMode = m;
    const walk = m === 'walk', b = this.standButton;
    b.replaceChildren();
    const long = document.createElement('span'), short = document.createElement('span');
    long.className = 'cg-long'; short.className = 'cg-short';
    long.textContent = walk ? 'Подняться' : 'Встать на землю';
    short.textContent = walk ? 'Вверх' : 'Встать';
    b.append(long, short);
    /* what the hand does here, in the words of the page's one table of keys (field3d/shared/keys.ts) */
    const coarse = matchMedia('(pointer: coarse)').matches;
    b.title = walk ? `Подняться над полем. ${say('field', coarse, 'walk', 'run', 'fly')}` : say('field', coarse, 'stand');
    b.classList.toggle('cg-ts-stand-up', walk);
  }
  /** Down to a man's height where the camera looks, keeping the direction of the look; or up over the same spot. */
  private stand(): void {
    const rig = this.rig;
    if (rig.mode === 'walk') {
      const b = rig.wb * D2R;
      Object.assign(rig, { mode: 'orbit', tx: rig.wx + Math.sin(b) * 120, tz: rig.wz - Math.cos(b) * 120, dist: 520, pitch: 28, bearing: rig.wb });
      this.clamp();
      this.hopAsk = true; this.lens(45);
    } else this.walkTo(rig.tx, rig.tz, rig.bearing, 1.7);
  }
  /** A double tap on the ground: stand there, at the eye's height, looking on the way the camera looked. */
  /* ───────── the things of the ground (F-4) ───────── */
  /** The thing whose card is open, as a few plain values (field3d/things.ts ThingState): what a lesson's stop records beside the
   *  view (`sight`). Null when no thing's card is open. */
  get thing(): ThingState | null {
    const p = this.things?.byId(this.thingOn);
    return p ? { id: p.thing.id, hand: this.things!.holding === p.thing.id || this.handAsk === p.thing.id, used: p.state === 1 } : null;
  }
  /** To a thing's recorded state: its card opens, the eye comes to it by the commanded view's curve, its action is done or
   *  undone, and it rises into the hand when the eye has come; `null` puts a thing back and closes its card. False when this
   *  ground has no such thing. Asked before the things are laid, it is done when they are. */
  showThing(s: ThingState | null): boolean {
    if (!s) { this.thingWant = null; this.closeThing(); return true; }
    const p = this.things?.byId(s.id);
    if (!p) {
      const known = (this.o.ix.pkg.fieldThings ?? []).some((t) => t.id === s.id && t.battleId === this.o.battle.id);
      if (known) this.thingWant = { ...s };
      return known;
    }
    this.openThing(s.id);
    if ((p.state === 1) !== s.used && p.thing.action) this.things!.use(s.id);
    if (s.hand !== (this.things!.holding === s.id || this.handAsk === s.id)) this.toHand();
    this.drawThing();
    return true;
  }
  /** the things' row in the ground's panel: one touch brings the eye to a thing and opens its card */
  private fillThings(): void {
    const menu = this.card.querySelector('.cg-g-things-menu') as HTMLElement | null, box = menu?.querySelector('.cg-g-things');
    if (!menu || !box || !this.things?.list.length) return;
    box.replaceChildren();
    for (const p of this.things.list) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = short(p.thing.name); btn.title = `${p.thing.name} · ${p.thing.near}`;
      btn.addEventListener('click', () => this.openThing(p.thing.id));
      box.append(btn);
    }
    menu.hidden = false;
  }
  /** A thing's card («Наблюдать»); unless the eye already stands by the thing, it comes to it by the curve every commanded view
   *  takes and looks down at it. */
  private openThing(id: string): void {
    const p = this.things?.byId(id);
    if (!p) return;
    if (this.thingOn && this.thingOn !== id) { this.things!.put(); this.handAsk = ''; }
    this.thingOn = id;
    this.drawThing();
    if (!this.nearThing(p)) { this.thingGo = id; this.thingTries = 0; this.goToThing(p); }
  }
  private nearThing(p: Placed): boolean {
    const c = this.camera.position;
    return this.walkerOn && !this.walker!.arriving && !this.walker!.flying && Math.hypot(p.x - c.x, p.z - c.z) < Math.max(5, p.size * 2 + 2.5);
  }
  private goToThing(p: Placed): void {
    /* to a thing on the ground one comes from where one is; to a thing on a man — face to face with him (behind him for what is
       on his back), not into the ranks beside him */
    const back = p.worn ? 2.2 : Math.max(1.9, p.size * 1.2 + 1.3);
    const s = p.worn && p.facing !== undefined ? standBefore(p, p.facing, back, p.thing.kept?.how === 'back') : standBy(p, this.camera.position, back);
    const eye = 1.7, stand = this.ground!.heightAt(s.x, s.z);
    this.stoodFor = 0;
    /* down at a thing on the ground; level at a kiver on a man's head, a little down at the pouch on his belt */
    this.lookFrom(s.x, s.z, s.bearing, p.worn ? lookAtWorn(back, p.y + p.lift - (stand + eye)) : lookDown(eye, back, stand - p.y), eye, 55);
  }
  /** «Взять в руки» and back: by the eye when it stands by the thing; from afar the eye comes to it first */
  private toHand(): void {
    const p = this.things?.byId(this.thingOn);
    if (!p) return;
    if (this.things!.holding === p.thing.id || this.handAsk) { this.putThing(); return; }
    if (this.nearThing(p)) this.things!.take(p.thing.id);
    else { this.handAsk = p.thing.id; this.goToThing(p); }
    this.drawThing();
  }
  private putThing(): void { this.things?.put(); this.handAsk = ''; this.drawThing(); }
  private closeThing(): void {
    this.things?.put(); this.handAsk = ''; this.thingOn = ''; this.thingGo = '';
    const box = this.inspectBox;
    if (box.dataset.kind === 'thing') { box.hidden = true; box.replaceChildren(); delete box.dataset.kind; }
  }
  /** The part of the picture free of the thing's card, for the hand: on a wide screen the card stands at the right, on a narrow
   *  one at the foot. The page already turns the camera to the part its sheets leave free (`inset`): only what that leaves
   *  uncounted is shifted here. */
  private handFrame(): { w: number; h: number; x: number; y: number } {
    const box = this.inspectBox, w = this.layer.clientWidth || 1, h = this.layer.clientHeight || 1;
    if (box.hidden) return { w: 1, h: 1, x: 0, y: 0 };
    const r = box.getBoundingClientRect(), inset = this.clean ? { left: 0, bottom: 0, right: 0 } : this.o.inset();
    /* a card as wide as the screen lies at its foot; a narrower one stands at its side */
    if (r.width > 0.8 * w) return { w: 1, h: Math.max(0.3, 1 - r.height / h), x: 0, y: Math.max(0, r.height - inset.bottom) / h };
    return { w: Math.max(0.3, 1 - r.width / w), h: 1, x: -Math.max(0, r.width - (inset.right ?? 0)) / w, y: 0 };
  }
  /** once a frame: the hand's spring; the thing asked for rises when the eye has come to it; the walker stands still meanwhile */
  private thingsFrame(dt: number): void {
    const things = this.things!;
    /* the eye sent to a thing was taken by another flight (the ground's opening, a view set meanwhile): when it stands — and it
       is not by the thing — it is sent again, at most three times; a touch or a step of the viewer's own ends that */
    this.stoodFor = this.camera.position.distanceToSquared(this.stoodAt) < 1e-4 ? this.stoodFor + dt : 0;
    this.stoodAt.copy(this.camera.position);
    if (this.thingGo) {
      const p = this.thingOn === this.thingGo ? things.byId(this.thingGo) : undefined;
      if (!p || this.nearThing(p) || this.thingTries >= 3) this.thingGo = '';
      else if (this.stoodFor > 0.7) { this.thingTries++; this.goToThing(p); }
    }
    if (this.handAsk) {
      const p = things.byId(this.handAsk);
      if (!p || this.rig.mode !== 'walk') this.handAsk = '';
      else if (this.nearThing(p)) { things.take(p.thing.id); this.handAsk = ''; this.drawThing(); }
    }
    this.camera.updateMatrixWorld();
    const busy = things.update(dt);
    if (busy !== this.handHolds) {
      this.handHolds = busy;
      this.walker?.freeze(busy);
      this.layer.classList.toggle('cg-g-handling', busy);
      if (!busy) this.drawThing();
    }
    /* the eye was taken elsewhere (a view from above, the film) with a thing up: it goes back to its place */
    if (busy && things.holding && (!this.walkerOn || this.rig.mode !== 'walk')) this.putThing();
    /* F-42: the plan of 1812 spread on the ground — the sheet's own woods and the edge of the land it surveyed lie on the land;
       folded, they fade and the layer is thrown away */
    const sheet = !!things.spreadOf('survey') && !this.tactics, sv = this.plan?.survey ?? null;
    if (sheet && !this.surveyLaid && sv && this.ground && this.terrainMat) {
      const geo = laidGeometry(sv, this.ground);
      if (geo) { this.surveyLaid = new PlanLaid(geo, this.terrainMat.uniforms); this.scene.add(this.surveyLaid.mesh); }
    }
    if (this.surveyLaid && !this.surveyLaid.update(dt, sheet)) { this.scene.remove(this.surveyLaid.mesh); this.surveyLaid.dispose(); this.surveyLaid = null; }
    /* F-39: a piece brought to the shoulder, or down; after a pull it comes down by itself — to be loaded again */
    const aiming = things.aiming;
    if (aiming !== this.gun) this.setGun(aiming);
    if (this.gun && this.gunDown > 0 && (this.gunDown -= dt) <= 0) this.lowerGun();
    /* F-37: a glass put to the eye, or lowered */
    const looking = things.looking;
    if (looking !== this.glass) this.setGlass(looking);
    if (this.glass && (this.glassTold -= dt) <= 0) { this.glassTold = 0.2; this.tellGlass(); }
    /* the men in the round of the glass are drawn as the eye would see them from as near as the glass brings them — while it is
       up, and while the lens is still on its way back */
    const crowd = this.crowd;
    if (crowd) {
      if (this.glass || (crowd.lodFrom && this.camera.fov < this.glassWas - 0.5)) this.glassDetail(dt, crowd);
      else if (crowd.lodFrom) crowd.lodFrom = null;
    }
  }
  /** The point the crowd counts its detail from while a glass is at the eye: on the line of sight, as far from where that line
   *  meets the land as the glass makes it seem — the lens the eye had over the lens it has now. It moves out as the lens narrows
   *  and comes back as it widens, so nothing changes at a stroke. */
  private glassDetail(dt: number, crowd: Crowd): void {
    const g = this.ground!, eye = this.camera.position, d = this.camera.getWorldDirection(this.sightLine);
    const hit = g.pick(eye, d, 4000);
    /* focused on what it is laid on — the troops named under its round — or where the line meets the land; over the horizon it
       stays where it last was */
    const land = hit ? Math.min(4000, Math.max(60, hit.distanceTo(eye))) : this.glassFar, far = this.glassOn > 0 ? Math.min(land, this.glassOn) : land;
    this.glassFar += (far - this.glassFar) * Math.min(1, dt * 6);
    const power = Math.max(1, Math.tan((this.glassWas * D2R) / 2) / Math.tan((this.camera.fov * D2R) / 2));
    const from = this.glassFrom.copy(eye).addScaledVector(d, this.glassFar * (1 - 1 / power));
    from.y = Math.max(from.y, g.heightAt(from.x, from.z) + 1.7);
    crowd.lodFrom = from;
  }
  /** The glass is raised (its thing's id) or lowered (''): the lens narrows on the eye's own spring and comes back as gently; the
   *  eye turns freely — a drag is slower by as much as the glass brings nearer; the card gives way to the round. */
  private setGlass(id: string): void {
    const was = this.glass, w = this.walker;
    this.glass = id;
    this.layer.classList.toggle('cg-g-glassing', !!id);
    this.glassBox.hidden = !id;
    if (id) {
      const p = this.things!.byId(id)!, field = glassOf(p.thing) ?? 4.5;
      if (w) {
        if (!was) this.glassWas = w.lens;
        /* the eye had come to the thing looking down at it: the glass is laid on the troops that stand toward the middle of the
           field — the battalion nearest to that line — or on the middle itself; from the middle, straight ahead */
        const g = this.ground!, c = g.toLocal(this.o.battle.centre.lat, this.o.battle.centre.lng), eye = this.camera.position;
        const toCentre = (Math.atan2(c.x - eye.x, -(c.z - eye.z)) * 180) / Math.PI;
        const first = Math.hypot(c.x - eye.x, c.z - eye.z) > 300 ? laidOn(eye, toCentre, this.glassMarks(true), 70, this.inSight) : null;
        const ahead = first ? new THREE.Vector3(first.x, g.heightAt(first.x, first.z) + 1.3, first.z)
          : Math.hypot(c.x - eye.x, c.z - eye.z) > 300 ? new THREE.Vector3(c.x, g.heightAt(c.x, c.z) + 2, c.z)
            : this.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize().multiplyScalar(3000).add(eye);
        w.peer(ahead, field);
      }
      this.glassNote.textContent = tie(p.thing.action?.text ?? '');
      this.inspectBox.hidden = true;
      this.glassTold = 0; this.glassOn = 0;
      return;
    }
    if (w) { w.peer(null, this.glassWas); w.freeze(this.handHolds); }
    /* put down while still drawn out: it is closed as it is laid by */
    const p = this.things?.byId(was);
    if (p && p.state === 1 && this.things!.holding !== was && glassOf(p.thing) !== null) this.things!.use(was);
    this.drawThing();
  }
  /** the eye turns, where it stands, to the middle of the field (a map has been spread; F-38) */
  private faceField(): void {
    const g = this.ground;
    if (!g || !this.walkerOn || this.rig.mode !== 'walk') return;
    const c = g.toLocal(this.o.battle.centre.lat, this.o.battle.centre.lng), e = this.camera.position;
    if (Math.hypot(c.x - e.x, c.z - e.z) < 300) return;
    this.lookFrom(e.x, e.z, ((Math.atan2(c.x - e.x, -(c.z - e.z)) * 180) / Math.PI + 360) % 360, -2, 1.7, 55);
  }
  /** A piece is levelled at the shoulder (its thing's id) or brought down (''): the eye, which may have been looking down at
   *  the thing, looks level over the barrel and turns freely; the card gives way to the foot. */
  private setGun(id: string): void {
    const w = this.walker;
    this.gun = id; this.gunDown = 0;
    this.layer.classList.toggle('cg-g-aiming', !!id);
    this.gunBox.hidden = !id;
    if (id) {
      const p = this.things!.byId(id)!, arm = firearmOf(p.thing)!;
      this.gunLabel.textContent = tie(reachLine(arm));
      this.inspectBox.hidden = true;
      if (w) {
        const d = this.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
        w.peer(d.multiplyScalar(400).add(this.camera.position), w.lens);
      }
      return;
    }
    if (w) { w.peer(null, w.lens); w.freeze(this.handHolds); }
    this.drawThing();
  }
  private lowerGun(): void { if (this.gun) this.things?.level(this.gun, false); }
  /* ───── F-44, a private's day (on its branch, for the author's eye; field3d/ranks.ts) ───── */
  private ranks: { place: Place; row: number; x: number; z: number; form: string; from: number; to: number; there: boolean } | null = null;
  private readonly ranksEdge = (e: PointerEvent): void => {
    const r = this.o.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    document.documentElement.classList.toggle('cg-ranks-edge', y < 104 || y > r.height - 124 || x < 72 || x > r.width - 24);
  };
  /** The viewer takes a man's place in the ranks of a battalion on foot: a man of its second rank, a third of the way along the front, at a
   *  man's height — backs before him, a comrade at either elbow — and looks `turn` degrees to the right of the way the battalion faces.
   *  `unit`: the unit's id or a part's (`unit:n`); without it, the nearest battalion that stands waiting. The men about him are people
   *  (ranks.ts), the page's strips and the names over the field step aside until the pointer goes to the picture's edge. He stays until he
   *  walks off, flies up, or the battalion itself moves. False when there is no such battalion on the ground at this hour. */
  standInRanks(unit?: string, turn = 0): boolean {
    const g = this.ground, army = this.army, crowd = this.crowd, eye = this.camera.position, of = COMPANIES[this.o.battle.id];
    if (!g || !army || !crowd || !of || !this.vignettes) return false;
    const all = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot').map((p) => ({ a, p, pose: crowd.pose(p.row) })))
      .filter((q) => q.pose && q.pose.alive > 0 && (!unit || q.a.u.id === unit || q.p.spec.id === unit));
    const waits = (q: (typeof all)[number]): number => (q.pose.gait === 'order' ? 0 : 1);
    all.sort((a, b) => waits(a) - waits(b) || Math.hypot(a.pose.x - eye.x, a.pose.z - eye.z) - Math.hypot(b.pose.x - eye.x, b.pose.z - eye.z));
    const q = all[0];
    if (!q) return false;
    const men = menNear(army, crowd, (x, z) => g.heightAt(x, z), q.pose, q.p.front + 60).filter((m) => m.row === q.p.row), place = placeIn(men, q.p.row);
    if (!place) return false;
    this.enterRanks(place, { row: q.p.row, x: q.pose.x, z: q.pose.z, form: q.pose.form, from: 0, to: 24 * 60 }, { unit: q.a.u.id, files: q.p.spec.files ?? 0, ranks: q.p.spec.ranks ?? 0 }, turn);
    return true;
  }
  /** The same at a post of the battle's data (ranks.ts `Post`): a company that stands in ranks where the army's record has no battalion — the
   *  one named, or the nearest that stands there at this minute. Resolves false when there is none. */
  async standAtPost(id?: string, turn = 0): Promise<boolean> {
    const g = this.ground, of = COMPANIES[this.o.battle.id];
    if (!g || !of || !this.vignettes) return false;
    const m = await of(), minute = this.sec / 60, eye = this.camera.position;
    const posts = m.POSTS.filter((p) => (id ? p.id === id : minute >= p.from && minute < p.to)).map((post) => { const o = g.toLocal(post.at.lat, post.at.lng); return { post, p: { x: o.x + post.east, z: o.z + post.south } }; })
      .sort((a, b) => Math.hypot(a.p.x - eye.x, a.p.z - eye.z) - Math.hypot(b.p.x - eye.x, b.p.z - eye.z));
    const q = posts[0];
    if (!q || this.dead) return false;
    this.enterRanks(postPlace(q.post, q.p), { row: -1, x: 0, z: 0, form: '', from: q.post.from, to: q.post.to }, { unit: q.post.unit, files: q.post.files, ranks: q.post.ranks, post: q.post.id }, turn);
    return true;
  }
  private enterRanks(place: Place, keep: { row: number; x: number; z: number; form: string; from: number; to: number }, o: { unit: string; files: number; ranks: number; post?: string }, turn: number): void {
    this.leaveRanks(); this.leaveCommand();
    this.ranks = { place, ...keep, there: false };
    void COMPANIES[this.o.battle.id]!().then(async (m) => {
      if (this.ranks?.place !== place) return;
      /* the nearest battery: the men about him flinch at its shots, so their clock goes in step with its volleys */
      const guns = this.batteries().sort((a, b) => Math.hypot(a.x - place.me.x, a.z - place.me.z) - Math.hypot(b.x - place.me.x, b.z - place.me.z))[0];
      const near = guns && Math.hypot(guns.x - place.me.x, guns.z - place.me.z) < 80 ? guns : null;
      const c = m.company(place, { ...o, shots: near ? Array.from({ length: near.guns }, (_, k) => hash11(seedOf(near.row, k) * 2.3) * GUN_SPREAD).sort((a, b) => a - b) : [] });
      /* he is as tall as his place in the rank has him (the shortest stand in the second rank) */
      this.rig.eye = this.ranksEye = c.own.eye;
      const lead = (): number => { const b = near && this.batteries().find((q) => q.row === near.row); return b && b.volley !== undefined ? (((this.sec - b.volley) % c.every) + c.every) % c.every : 0; };
      this.vignettes?.put({ v: c.v, books: c.books, p: { x: place.me.x, z: place.me.z }, room: place.room, lead, ...(c.covers ? { covers: c.covers } : {}) });
      /* his own hands and musket: read when he first stands in the ranks */
      const [hands, { Self }, { SHAPES }, { ON_FIELD }, { RankLife }, { RankSound }] = await Promise.all([import('./shared/hands.generated.json'), import('./self'), import('./room/props'), import('./vignettes'), import('./ranklife'), import('./ranksound')]);
      const piece = FIREARMS[c.own.piece], shape = SHAPES[c.own.piece];
      if (this.ranks?.place !== place || this.dead || !piece || !shape || !this.light) return;
      this.self?.dispose();
      this.self = new Self({ hands: hands.default as unknown as HandsData, light: { uniforms: this.light, ...ON_FIELD }, musket: shape(1), piece, cloth: c.own.cloth, cuff: c.own.cuff, eye: c.own.eye });
      this.self.group.visible = false; this.scene.add(this.self.group);
      /* what he hears there (a reconstruction, synthesised: ranksound.ts) — while «Звук» is on */
      this.rankSound?.dispose();
      this.rankSound = new RankSound();
      /* what is said in the ranks as it reaches him, and what he does with it */
      this.rankLife?.dispose();
      this.rankLife = new RankLife({ layer: this.layer, host: this.o.host, camera: this.camera, life: c.life, mine: new Set(c.v.people.map((f) => f.id)),
        said: () => this.vignettes?.said(this.told, this.camera.position) ?? [], near: () => this.vignettes?.near(this.told, this.camera.position) ?? [],
        open: (id) => { this.picked = { kind: 'near', id }; this.drawPick(); } });
    });
    document.documentElement.classList.add('cg-ranks');
    this.o.host.addEventListener('pointermove', this.ranksEdge);
    this.lookFrom(place.me.x, place.me.z, (place.bearing + turn + 360) % 360, -2, RANKS_EYE, 62);
  }
  /* ── F-44, a draft: the viewer commands as Count Воронцов (field3d/command.ts; data/stories/command-borodino-1812.ts; chrono/briefs/voroncov.md).
        The first order only: hold the fire or give the volley. The battalion is a unit of the crowd of its own, the two officers beside him are
        people of the 1:1 scenes. Entered by the address `?count` (and by this call); nothing of the menus leads here yet. ── */
  private command: Command | null = null; private commandRow = -1; private commandAt: { x: number; z: number } | null = null; private commandEye = 0; private commandThere = false;
  async standAsCount(): Promise<boolean> {
    const g = this.ground, of = COMPANIES[this.o.battle.id], crowd = this.crowd, army = this.army;
    if (!g || !of || !this.vignettes || !crowd || !army) return false;
    const [m, d, { Command, battalionOf }] = await Promise.all([of(), import('../data/stories/command-borodino-1812'), import('./command')]);
    const post = m.POSTS.find((p) => p.id === d.FROM_POST);
    if (!post || this.dead || !this.vignettes) return false;
    this.leaveRanks(); this.leaveCommand();
    /* the minute of the order */
    this.sec = d.MINUTE * 60; this.undoShots();
    if (this.o.onMinute) this.o.onMinute(Math.floor(d.MINUTE)); else this.setMinutes(Math.floor(d.MINUTE));
    this.sec = d.MINUTE * 60;
    const o = g.toLocal(post.at.lat, post.at.lng), at = { x: o.x + post.east + d.COUNT_AT[0], z: o.z + post.south + d.COUNT_AT[1] }, B = d.BATTALION;
    /* the battalion: dressed as the field dresses the grenadiers of the 2nd army */
    if (this.commandRow < 0) {
      const like = army.units.find((a) => a.u.id === 'ru-2-gren-div')?.parts.find((p) => p.kind === 'foot')?.spec ?? army.units.find((a) => a.u.side === 'russia')?.parts.find((p) => p.kind === 'foot')?.spec ?? this.batSpec;
      this.commandRow = crowd.add({ ...like, id: 'count/battalion', name: 'Батальон сводных гренадер', kind: 'foot', men: B.men, files: Math.ceil(B.men / B.ranks), ranks: B.ranks, fileSpacing: B.fileSpacing, rankSpacing: B.rankSpacing });
    }
    this.commandAt = at;
    /* who stands before the battalion's front, man by man as the army has them (reckoned five times a second): the enemy's nearest, and his own */
    let seen: { at: number; foe: number | null; own: number; foes: (Man & { ahead: number })[] } = { at: -1e9, foe: null, own: 0, foes: [] };
    const before = (): typeof seen => {
      if (Math.abs(this.sec - seen.at) < 0.2) return seen;
      const b = battalionOf(d, at), fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw), rx = Math.cos(b.yaw), rz = Math.sin(b.yaw), foes: (Man & { ahead: number })[] = [];
      let own = 0;
      for (const man of menNear(army, crowd, (x, z) => g.heightAt(x, z), b.centre, d.BEFORE + b.width / 2 + 20)) {
        const dx = man.x - b.centre.x, dz = man.z - b.centre.z, ahead = dx * fx + dz * fz;
        if (ahead < 2 || ahead > d.BEFORE || Math.abs(dx * rx + dz * rz) > b.width / 2 + 3) continue;
        if (man.unit.u.side === 'russia') own++; else foes.push({ ...man, ahead });
      }
      foes.sort((p, q) => p.ahead - q.ahead);
      return (seen = { at: this.sec, foe: foes[0]?.ahead ?? null, own, foes });
    };
    const k = this.command = new Command(d, { layer: this.layer, at, heightAt: (x, z) => g.heightAt(x, z), smoke: (list) => this.smokeNow(list),
      course: (clock) => this.vignettes?.ownAt(clock, this.told), front: () => before(),
      /* the enemy's nearest fall: each a fall his part was still to have this day, brought forward (army.ts `strike`) */
      fell: (n) => { let done = 0; for (const man of before().foes) { if (done >= n) break; if (army.strike(man.row, whereFallen(man, man.man * 0.37 + done), this.sec + 0.04 * done)) done++; } seen.at = -1e9; return done; } }, this.sec);
    this.vignettes.put({ v: d.VIGNETTE, books: d.SOURCES, p: at, room: { x: at.x, z: at.z, r: 3.2 }, lead: () => Math.max(0, this.sec - k.from) });
    /* he is as tall as the count is */
    this.rig.eye = this.commandEye = d.EYE;
    document.documentElement.classList.add('cg-ranks');
    this.o.host.addEventListener('pointermove', this.ranksEdge);
    this.lookFrom(at.x, at.z, d.FRONT, -2, d.EYE, 62);
    return true;
  }
  leaveCommand(): void {
    if (!this.command) return;
    this.command.dispose(); this.command = null; this.commandAt = null; this.commandThere = false;
    this.vignettes?.put(null);
    if (this.commandEye && Math.abs(this.rig.eye - this.commandEye) < 1e-3) this.rig.eye = RANKS_EYE;
    this.commandEye = 0;
    if (!this.ranks) { document.documentElement.classList.remove('cg-ranks', 'cg-ranks-edge'); this.o.host.removeEventListener('pointermove', this.ranksEdge); }
  }
  private keepCommand(): void {
    const k = this.command, at = this.commandAt;
    if (!k || !at) return;
    const c = this.camera.position;
    /* (the eye flies to the place first: he is there once he stands on it, and leaves when he walks off or rises) */
    const off = Math.hypot(c.x - at.x, c.z - at.z);
    if (off < 0.6 && this.rig.mode === 'walk') this.commandThere = true;
    if (this.rig.mode !== 'walk' || (this.commandThere && off > 8)) { this.leaveCommand(); return; }
    const dx = this.look.x - c.x, dz = this.look.z - c.z;
    k.update(this.sec, { eye: c, bearing: Math.atan2(dx, -dz) / D2R, batteries: this.batteries(), seedOf, walkers: (this.vignettes?.near(this.told, c) ?? []).map((q, n) => ({ n, x: q.x, z: q.z })),
      /* «Звук» is the page's switch (read as the ranks read it) */
      audible: !!(this as unknown as { audible?: boolean }).audible });
  }
  /** Out of the ranks: the men about the place go back to being the army's own, the page's strips come back. */
  leaveRanks(): void {
    if (!this.ranks) return;
    /* out of the ranks he is a walker of the usual height again (unless he has already risen in flight) */
    if (this.ranksEye && Math.abs(this.rig.eye - this.ranksEye) < 1e-3) this.rig.eye = RANKS_EYE;
    this.ranksEye = 0;
    this.ranks = null; this.vignettes?.put(null);
    this.self?.dispose(); this.self = null;
    this.rankLife?.dispose(); this.rankLife = null;
    this.rankSound?.dispose(); this.rankSound = null;
    document.documentElement.classList.remove('cg-ranks', 'cg-ranks-edge');
    this.o.host.removeEventListener('pointermove', this.ranksEdge);
  }
  get inRanks(): boolean { return !!this.ranks; }
  /* each frame: he is in the ranks while he stands in his place and the battalion stands in its own (a post: while its hour lasts) */
  private keepRanks(): void {
    const r = this.ranks;
    if (!r) return;
    const pose = r.row < 0 ? null : this.crowd?.pose(r.row), c = this.camera.position, far = Math.hypot(c.x - r.place.me.x, c.z - r.place.me.z), minute = this.sec / 60;
    if (far < 0.5 && this.rig.mode === 'walk') r.there = true;
    const gone = r.row < 0 ? minute < r.from || minute >= r.to : !pose || !(pose.alive > 0) || pose.form !== r.form || Math.hypot(pose.x - r.x, pose.z - r.z) > 0.3;
    if (gone || this.rig.mode !== 'walk' || (r.there && far > 0.9)) { this.leaveRanks(); return; }
    if (this.self) { this.self.group.visible = r.there; if (r.there) this.self.update(c, r.place.bearing, this.ground!.heightAt(c.x, c.z), this.told); }
    const own = r.there && this.vignettes ? this.vignettes.ownClock(this.told) : -1;
    this.rankLife?.update(own);
    if (this.rankSound) {
      /* «Звук» is the page's switch (atlasView.ts keeps it as `audible`; that file is another task's now, so it is read here and not changed) */
      const on = !!(this as unknown as { audible?: boolean }).audible;
      if (on !== this.rankSoundOn) { this.rankSoundOn = on; this.rankSound.setOn(on); }
      const walker = this.vignettes?.near(this.told, c).find((q) => q.id === 'unter') ?? null;
      this.rankSound.update(own, { eye: c, bearing: r.place.bearing, batteries: this.batteries(), seedOf, sec: this.sec, walker });
    }
  }
  /* the batteries as the army has them this frame (for the sound of their shots and the flinch at them) */
  private batteries(): Battery[] {
    const out: Battery[] = [];
    for (const a of this.army?.units ?? []) for (const p of a.parts) { if (p.kind !== 'gun') continue; const q = this.crowd?.pose(p.row); if (q && q.alive > 0) out.push({ row: p.row, guns: Math.max(1, Math.round(q.alive * p.men)), x: q.x, z: q.z, volley: q.volley, firing: q.gait === 'fire' }); }
    return out;
  }
  private self: Self | null = null; private rankLife: RankLife | null = null; private rankSound: RankSound | null = null; private rankSoundOn = false; private ranksEye = 0;
  /** The clock was moved (F-40): the viewer's hits are undone — the men he brought down stand in their ranks again, the falls
   *  his shots brought forward come at their own seconds — and the day runs as its records have it. */
  private undoShots(): void {
    this.army?.unstrike(); this.stains?.clear();
    if (this.ownSmoke.length) this.ownSmoke = [];
  }
  /** The trigger is pulled. A shot: the ball flies by the piece's own reckoning (field3d/musket.ts) and comes to earth where
   *  it comes; smoke at the muzzle and at the pan, a puff where the ball struck, the recoil in the hand and in the eye; then
   *  the piece comes down to be loaded. A miss of fire: nothing but a word, and the priming to be made anew. */
  private fireGun(): void {
    const things = this.things, g = this.ground, id = this.gun, p = things?.byId(id), arm = p && firearmOf(p.thing);
    if (!things || !g || !p || !arm || this.gunDown > 0 || things.aiming !== id) return;
    const cam = this.camera, fwd = cam.getWorldDirection(new THREE.Vector3());
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const from = cam.position.clone().addScaledVector(fwd, 1.3).addScaledVector(up, -0.03), yaw = Math.atan2(fwd.x, -fwd.z);
    const ground = (x: number, z: number): number => g.heightAt(x, z);
    /* F-40: the men of the ranks near the muzzle, on a field where two sides stand: the piece's own side and the other. With
       comrades before the muzzle the trigger is not pulled; the ball can meet only a man of the other side. */
    const own = this.o.ix.equipment.get(arm.equipmentId)?.sides ?? [], field = new Set(this.o.battle.units.map((u) => u.side)).size > 1;
    const men = field && this.army && this.crowd ? menNear(this.army, this.crowd, ground, from) : [];
    const foes = men.filter((m) => !own.includes(m.unit.u.side));
    if (meets(from, { x: from.x + fwd.x * FRIENDS_NEAR, y: from.y + fwd.y * FRIENDS_NEAR, z: from.z + fwd.z * FRIENDS_NEAR }, men.filter((m) => own.includes(m.unit.u.side)))) {
      this.gunLabel.textContent = tie(FRIENDS_LINE);
      return;
    }
    const r = things.fire(id);
    if (!r || (!r.fired && !r.misfire)) return;
    this.ownSmoke = this.ownSmoke.filter((e) => this.sec - e.t <= e.life && e.t - this.sec < 60);
    if (r.misfire) {
      this.gunSaid = MISFIRE_LINE; this.gunLabel.textContent = tie(MISFIRE_LINE); this.gunDown = 1.4;
    } else {
      const dir = strayed(fwd, right, up, stray(id, r.n)), hit: { met: Met | null } = { met: null };
      let fl = flight(arm, from, dir, ground, 1500, (a, b) => (hit.met = meets(a, b, foes))?.at ?? null);
      const when = this.sec + fl.seconds * Math.min(1, this.rate), seed = (r.n * 0.6180339887) % 1;
      if (hit.met) {
        /* he falls where he stood, in place of a fall his battalion was still to have this day; a battalion with none left to
           give loses no man — the ball passes on */
        const m = hit.met.man, lay = whereFallen(m, seed);
        if (this.army!.strike(m.row, lay, when)) {
          const bloodless = this.o.host.classList.contains('cg-lesson');
          this.gunSaid = hitLine(fl.metres, m, outcomeOf(m, hit.met.height), bloodless);
          if (!bloodless) { if (!this.stains) { this.stains = new Stains(); this.scene.add(this.stains.mesh); } this.stains.add(lay.x, ground(lay.x, lay.z), lay.z, when + 1.5, seed); }
        } else { hit.met = null; fl = flight(arm, from, dir, ground); }
      }
      if (!hit.met) this.gunSaid = shotLine(fl, from, lineMeets(from, fwd, ground));
      this.gunLabel.textContent = tie(this.gunSaid); this.gunDown = 1.6;
      const pan = cam.position.clone().addScaledVector(fwd, 0.5).addScaledVector(right, 0.07);
      /* (the smoke's puffs are born 1,2 m over the place they are given — a line's feet: field3d/smoke.ts) */
      const PUFF_RISE = 1.2;
      this.ownSmoke.push(
        { t: this.sec, x: from.x, y: from.y - PUFF_RISE, z: from.z, yaw, width: 0.4, count: 2, size: 2.2, life: 22, push: 3 },
        { t: this.sec, x: pan.x, y: pan.y - PUFF_RISE, z: pan.z, yaw, width: 0, count: 1, size: 0.45, life: 4, push: 0.2 },
      );
      /* the earth the ball throws up, when it comes down — by the battle's own clock */
      if (fl.struck) this.ownSmoke.push({ t: this.sec + fl.seconds * Math.min(1, this.rate), x: fl.at.x, y: fl.at.y - PUFF_RISE + 0.25, z: fl.at.z, yaw, width: 0, count: 1, size: 0.7, life: 4, push: 0 });
      this.walker?.kick(1.1);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { this.gunFlash.classList.remove('is-on'); void this.gunFlash.offsetWidth; this.gunFlash.classList.add('is-on'); }
    }
    /* for the sound of the shot (lane V): the layer says that the viewer has fired, and where */
    this.layer.dispatchEvent(new CustomEvent('cg:shot', { bubbles: true, detail: { thing: id, misfire: r.misfire, x: from.x, y: from.y, z: from.z } }));
  }
  private lowerGlass(): void {
    const p = this.things?.byId(this.glass);
    if (p && p.state === 1) this.things!.use(p.thing.id);
  }
  /** what the glass is laid on, said under its round: the nearest work, village or battalion on the line of sight, how far, on
   *  what bearing (the battalions where the army has them at this second) */
  private tellGlass(): void {
    const g = this.ground, p = this.things?.byId(this.glass);
    if (!g || !p) return;
    const d = this.camera.getWorldDirection(new THREE.Vector3()), bearing = (Math.atan2(d.x, -d.z) * 180) / Math.PI;
    const on = laidOn(this.camera.position, bearing, this.glassMarks(false), (glassOf(p.thing) ?? 4.5) * 0.8, this.inSight), line = glassLine(on, bearing);
    /* what the glass is laid on is what it is focused on: the crowd draws those men in detail (glassDetail) */
    this.glassOn = on ? on.metres : 0;
    if (this.glassLabel.textContent !== line) this.glassLabel.textContent = line;
  }
  /** is a mark in sight of the eye: every ten metres of the way, the line to the knees of a man who stands there clears the
   *  land by a pace. A battalion in a hollow behind a swell of ploughland is not seen, however near; and a gap of a hand's
   *  breadth over the swell shows nothing in the picture — it is not what a glass is laid on. (So it was: from the Shevardino
   *  redoubt the columns were seen «только до тех пор, пока они не спустились под овраг» — the far heights stay in sight.)
   *  Nor is what stands behind a wood. */
  private readonly inSight = (m: GlassMark): boolean => {
    const g = this.ground!, wood = this.cover?.wood, eye = this.camera.position, ty = g.heightAt(m.x, m.z) + 0.5, dx = m.x - eye.x, dz = m.z - eye.z, d = Math.hypot(dx, dz);
    for (let s = 15; s < d - 6; s += 10) {
      const k = s / d, x = eye.x + dx * k, z = eye.z + dz * k;
      let land = g.heightAt(x, z);
      /* a wood stands as high as its trees (the land draws its canopy 18 m up, field3d/ground.ts): the line must pass over it */
      if (wood) {
        const i = Math.round((x - g.x0) / g.dx), j = Math.round((z - g.z0) / g.dz);
        if (i >= 0 && j >= 0 && i < g.cols && j < g.rows) { const w = Math.min(1, Math.max(0, (wood[j * g.cols + i]! - 0.4) / 0.45)); land += w * w * (3 - 2 * w) * 18; }
      }
      if (eye.y + (ty - eye.y) * k - land < 0.8) return false;
    }
    return true;
  };
  /** what a glass may be laid on: the battalions, squadrons and batteries where the army has them at this second, and (unless
   *  only troops are asked for) the works and villages of the ground */
  private glassMarks(troops: boolean): GlassMark[] {
    const g = this.ground!, marks: GlassMark[] = [];
    if (!troops) for (const f of this.o.battle.features) { if (!f.point) continue; const q = g.toLocal(f.point.lat, f.point.lng); marks.push({ name: f.name, x: q.x, z: q.z, wide: 40 }); }
    if (this.army && this.crowd) for (const a of this.army.units) for (const part of a.parts) {
      if (part.kind !== 'foot' && part.kind !== 'horse' && part.kind !== 'gun') continue;
      const o = this.crowd.pose(part.row);
      if (o && o.alive > 0) marks.push({ name: a.u.name, x: o.x, z: o.z, wide: part.front });
    }
    return marks;
  }
  private drawThing(): void {
    const p = this.things?.byId(this.thingOn), box = this.inspectBox;
    if (!p || this.glass || this.gun) return;
    const t = p.thing, up = this.things!.holding === t.id || this.handAsk === t.id, coarse = matchMedia('(pointer: coarse)').matches;
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    box.hidden = false; box.dataset.kind = 'thing';
    const x = el('button', 'cg-g-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Закрыть');
    x.addEventListener('click', () => this.closeThing());
    const acts = el('div', 'cg-g-views cg-g-thing-acts');
    /* a thing on a man is taken from him and given back; one on the ground is taken up and put down */
    const hand = el('button', '', (up ? (p.worn ? 'Вернуть' : 'Положить') : (p.worn ? 'Взять' : 'В руки')) + (coarse ? '' : ' · E'));
    hand.type = 'button'; hand.setAttribute('aria-pressed', String(up));
    hand.addEventListener('click', () => this.toHand());
    acts.append(hand);
    const nodes: HTMLElement[] = [x, el('p', 'cg-g-kick', tie(`Вещь поля · ${t.near}`)), el('h4', '', t.name), el('p', 'cg-g-thing-cap', tie(t.caption))];
    /* where it was (schema 2.8): on whose head, in whose hands — or on the ground, and then why */
    if (t.kept) nodes.push(el('p', 'cg-g-thing-where', tie(`Где: ${t.kept.where}.${p.away ? ' В этот час части здесь нет: вещь лежит на своём месте.' : ''}`)));
    nodes.push(acts);
    if (t.action) {
      const use = el('button', '', p.state ? t.action.undo : t.action.label);
      use.type = 'button'; use.setAttribute('aria-pressed', String(!!p.state));
      use.addEventListener('click', () => {
        /* a glass is looked through from the hand: asked for where it lies, it is drawn out and taken up first */
        if (glassOf(t) !== null && !p.state && this.things!.holding !== t.id) { this.things!.use(t.id); if (!this.handAsk) this.toHand(); return; }
        this.things!.use(t.id); this.drawThing();
        /* a map spread on the ground is read over the field: the eye, which had come to the sheet looking down at it, turns to
           the middle of the field and looks level — by the commanded view's own curve, where it stands */
        if (isMap(t) && p.state === 1) this.faceField();
      });
      acts.append(use);
      if (p.state) nodes.push(el('p', 'cg-g-thing-done', tie(t.action.text)));
    }
    /* F-39: a firearm in the hand is loaded motion by motion, then brought to the shoulder */
    const arm = firearmOf(t), gun = arm && this.things!.holding === t.id ? this.things!.gun(t.id) : null;
    if (gun) {
      const now = stepNow(gun), did = stepDone(gun);
      const b = el('button', 'cg-g-thing-load', now ? `${now.label} · ${gun.done + 1}/${gun.queue.length}` : 'К плечу');
      b.type = 'button';
      b.addEventListener('click', () => {
        if (now) { this.gunSaid = ''; this.things!.load(t.id); this.drawThing(); } else this.things!.level(t.id, true);
      });
      acts.append(b);
      nodes.push(el('p', 'cg-g-thing-done', tie(this.gunSaid || (did ? did.text : 'Ружьё разряжено. Зарядите его приём за приёмом, как заряжал солдат.'))));
    }
    if (up) nodes.push(el('p', 'cg-g-thing-hint', coarse ? 'Поворачивайте вещь пальцем; щипок — ближе и дальше.' : 'Поворачивайте вещь мышью; колесо — ближе и дальше; E — положить.'));
    if (t.detail) {
      const more = el('details', 'cg-g-thing-more'), was = box.querySelector('.cg-g-thing-more') as HTMLDetailsElement | null;
      more.append(el('summary', '', 'Подробнее'), el('p', '', tie(t.detail)));
      if (was?.open) more.open = true;
      nodes.push(more);
    }
    /* the editions, pages and marks of what it is and of where it lies, and what of it is ours: one touch away */
    const src = el('p', 'cg-g-src');
    src.append(sourceButton(this.o.ix, { about: t.name, provenance: [...t.provenance, ...t.placedBy, ...(t.kept?.provenance ?? []), ...(arm ? GUN_PROVENANCE : [])], evidence: t.evidence,
      note: `${t.kept ? `${t.kept.basis} ${t.placed}` : t.placed}${arm ? ` ${STEPS_BASIS} ${GUN_BASIS} ${HIT_BASIS}` : ''}` }));
    nodes.push(src);
    box.replaceChildren(...nodes);
  }
  private standAt(p: THREE.Vector3): void {
    const c = this.camera.position;
    const bearing = (Math.atan2(p.x - c.x, -(p.z - c.z)) / D2R + 360) % 360;
    this.walkTo(p.x, p.z, bearing, this.rig.mode === 'walk' ? this.rig.eye : 1.7);
  }
  private fillViews(): void {
    const box = this.card.querySelector('.cg-g-views') as HTMLElement;
    box.replaceChildren();
    this.presets().forEach((p, i) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = p.name;
      btn.addEventListener('click', () => this.preset(i));
      box.append(btn);
    });
  }

  /* ───────── the hand ───────── */
  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const control = (e.target as HTMLElement)?.closest?.('input,textarea,select,button,summary');
    const typing = !!(e.target as HTMLElement)?.closest?.('input,textarea,select');
    /* F, as in a 1:1 scene: at a man's height up into a flight and down again; from over the field down to the ground */
    if (!typing && e.code === 'KeyF') {
      if (this.walkerOn) { this.walker!.toggleFly(); e.stopPropagation(); e.preventDefault(); return; }
      if (this.rig.mode === 'orbit' && !this.tactics && !this.shotPose && !this.film?.directing) { this.stand(); e.stopPropagation(); e.preventDefault(); return; }
    }
    /* a thing's card is open (F-4): E takes it up and puts it back, Esc puts it back and then closes the card; with it in the
       hand the walker's keys wait */
    if (!typing && this.gun) {
      /* a piece at the shoulder: Space and Enter fire it, E and Esc bring it down; the arrows turn it; the steps wait */
      if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) this.fireGun(); e.stopPropagation(); e.preventDefault(); return; }
      if (e.code === 'KeyE' || k === 'escape') { this.lowerGun(); e.stopPropagation(); e.preventDefault(); return; }
      if (EYE_CODES.includes(e.code) && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') { e.stopPropagation(); e.preventDefault(); return; }
    } else if (!typing && this.glass) {
      /* a glass at the eye: E and Esc lower it; the arrows turn it; the steps wait */
      if (e.code === 'KeyE' || k === 'escape') { this.lowerGlass(); e.stopPropagation(); e.preventDefault(); return; }
      if (EYE_CODES.includes(e.code) && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') { e.stopPropagation(); e.preventDefault(); return; }
    } else if (!typing && this.thingOn) {
      if (e.code === 'KeyE') { this.toHand(); e.stopPropagation(); e.preventDefault(); return; }
      /* Esc puts the thing back and closes its card (the page's dock closes an engine's card by its own ×: ui/dock.ts) */
      if (k === 'escape') { this.closeThing(); e.stopPropagation(); e.preventDefault(); return; }
      if (this.things?.holding && EYE_CODES.includes(e.code)) { e.stopPropagation(); e.preventDefault(); return; }
    }
    /* the walker's keys (field3d/shared/eye.ts): steps, turns, Shift to run; in a flight Space and C for height */
    if (!typing && this.walkerOn && EYE_CODES.includes(e.code) && (e.code !== 'Space' || this.walker!.flying)) {
      this.thingGo = '';
      e.stopPropagation(); this.tell('key:keydown', e); return;
    }
    /* the film's own keys (space, Home, End: play and jump the film) wait while the ground is open; a focused control keeps
       its own use of them */
    if (k === ' ' && !control) { e.stopPropagation(); e.preventDefault(); this.setRate(this.rate > 0 ? 0 : this.lastRate); return; }
    if (k === ' ' || k === 'home' || k === 'end') { e.stopPropagation(); if (!control) e.preventDefault(); return; }
    if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return;
    if (k === 'escape' && this.clean) { e.stopPropagation(); e.preventDefault(); this.setClean(false); return; }
    if (k === 'h' || k === 'р' || (k === 'escape' && this.lessonOn)) {
      e.stopPropagation(); e.preventDefault();
      if (this.o.lesson) this.o.lesson(k === 'escape' ? false : undefined); else this.setLesson(k === 'escape' ? false : !this.lessonOn);
      return;
    }
    if (k === 'pagedown' || k === 'pageup') { e.stopPropagation(); e.preventDefault(); this.o.phase?.(k === 'pagedown' ? 1 : -1); return; }
    /* E is the hand's key in every place: neither Q nor E turns the camera (a drag does) */
    if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) return;
    /* held, on the ground and over the field alike: the camera moves for as long as the key is down (steer), and the hand's
       own move ends a hop under way */
    this.keys.add(k); this.hop = null;
    e.preventDefault();
  };
  private readonly onKeyUp = (e: KeyboardEvent): void => { this.keys.delete(e.key.toLowerCase()); this.tell('key:keyup', e); };
  private readonly onBlur = (): void => { this.keys.clear(); this.tell('key:blur', {}); };

  private listen(): void {
    const L = this.layer;
    /* in the capture phase: the ground's keys are taken before the film's (they check defaultPrevented) */
    addEventListener('keydown', this.onKeyDown, true); addEventListener('keyup', this.onKeyUp); addEventListener('blur', this.onBlur);
    L.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('.cg-g-card,.cg-g-pick,.cg-g-credit,.cg-g-inspect,.cg-person-card,.cg-g-then,.cg-g-gun')) return;
      const k = (e.target as Element).closest('[data-k]')?.getAttribute('data-k');
      if (k) { this.select(k); return; }
      L.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey || !!this.tactics, moved: 0 };
      this.thingGo = '';                        /* the viewer's own hand on the picture: the eye is not sent to a thing again */
      this.hop = null;
      if (this.walkerOn && (!this.things?.holding || this.glass || this.gun)) this.tell('pad:pointerdown', e);
    });
    L.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d || !this.pointers.has(e.pointerId)) return;
      const was = this.pointers.get(e.pointerId)!;
      if (this.things?.holding && !this.glass && !this.gun) {
        /* a thing in the hand: a drag turns it; two fingers apart or together bring it nearer or farther (shared/hand.ts) */
        if (this.pointers.size === 2) {
          const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)![1];
          this.things.zoom(Math.hypot(was.x - other.x, was.y - other.y) / Math.max(1, Math.hypot(e.clientX - other.x, e.clientY - other.y)));
        } else this.things.turn(e.clientX - was.x, e.clientY - was.y);
        d.moved += Math.abs(e.clientX - was.x) + Math.abs(e.clientY - was.y);
        d.x = e.clientX; d.y = e.clientY;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      if (this.walkerOn) {
        /* the walker's own hand: a drag looks about; two fingers walk, or bring the lens nearer (field3d/shared/eye.ts) */
        d.moved += Math.abs(e.clientX - was.x) + Math.abs(e.clientY - was.y) + (this.pointers.size > 1 ? 10 : 0);
        d.x = e.clientX; d.y = e.clientY;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        this.tell('pad:pointermove', e);
        return;
      }
      if (this.pointers.size === 2) {
        /* two fingers: apart or together = nearer or farther; moved together over the field = the field slides (from above) */
        const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)![1];
        const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        this.zoom(before / Math.max(1, after));
        if (this.rig.mode === 'orbit') {
          const rig = this.rig, b = rig.bearing * D2R, s = rig.dist / 650, mx = (e.clientX - was.x) / 2, my = (e.clientY - was.y) / 2;
          rig.tx += (-Math.cos(b) * mx - Math.sin(b) * my) * s; rig.tz += (-Math.sin(b) * mx + Math.cos(b) * my) * s;
          this.clamp();
        }
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        d.moved += 10;
        return;
      }
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const rig = this.rig;
      if (rig.mode === 'walk') { rig.wb -= dx * 0.18; rig.wt = Math.min(40, Math.max(-60, rig.wt + dy * 0.15)); return; }
      if (d.pan) {
        const b = rig.bearing * D2R, s = rig.dist / 650;
        rig.tx += (-Math.cos(b) * dx - Math.sin(b) * dy) * s; rig.tz += (-Math.sin(b) * dx + Math.cos(b) * dy) * s;
      } else { rig.bearing -= dx * 0.25; rig.pitch = Math.min(88, Math.max(1, rig.pitch + dy * 0.2)); }
      this.clamp();
    });
    const end = (e: PointerEvent): void => {
      const d = this.drag;
      this.pointers.delete(e.pointerId);
      this.tell('pad:pointerup', e); this.tell('pad:lostpointercapture', e);
      if (this.pointers.size) {
        /* one finger of two lifted: the other goes on from where it is, not from where the second came down */
        const [rest] = [...this.pointers.values()];
        if (d && rest) { d.x = rest.x; d.y = rest.y; d.moved += 10; }
        return;
      }
      this.drag = null;
      if (!d || d.moved >= 6 || e.type === 'pointercancel') return;
      /* a piece at the shoulder: a touch on the picture pulls the trigger */
      if (this.gun) { this.fireGun(); return; }
      /* with a thing in the hand a touch on the picture is the hand's, not a step and not a look at a man */
      if (this.things?.holding) return;
      if (this.bat.placing) {
        const hit = this.hit(e);
        if (hit) { this.bat.x = hit.x; this.bat.z = hit.z; this.bat.yaw = this.facing(hit.x, hit.z); if (this.bat.march >= 0) this.bat.march = this.drill; }
        this.bat.placing = false; this.layer.classList.remove('cg-g-placing');
        return;
      }
      /* a touch looks at the figure under it (field3d/army.ts) — whether the clock is held or runs: the card says who he is and
         on what ground at the second of the touch, and the battle goes on */
      const carded = this.inspect(e);
      /* a double tap (or a double click) on the ground: stand there at the eye's height */
      if (d.pan) return;
      const t = this.lastTap;
      if (e.timeStamp - t.t < 320 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 30) {
        this.lastTap = { t: -1e9, x: 0, y: 0 };
        clearTimeout(this.tapTimer);
        const hit = this.hit(e);
        if (hit) this.standAt(hit);
      } else {
        this.lastTap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
        /* one touch (not two): in a town, what is there; at a man's height the walker goes to the spot of the ground touched — as
           a click on the floor does in a 1:1 scene */
        const cx = e.clientX, cy = e.clientY, spot = this.walkerOn && !carded ? this.hit(e) : null;
        clearTimeout(this.tapTimer);
        if (this.city || spot) this.tapTimer = window.setTimeout(() => {
          /* a house or a figure under the touch: its card, and the walker stays; a street or a square: its name, and he goes */
          if (this.city && this.cityPick(cx, cy) === 'thing') return;
          if (spot && this.walkerOn && Math.hypot(spot.x - this.pos.x, spot.z - this.pos.z) < WALK_REACH) this.walker!.goTo(spot.x, spot.z);
        }, 330);
      }
    };
    L.addEventListener('pointerup', end); L.addEventListener('pointercancel', end);
    L.addEventListener('contextmenu', (e) => e.preventDefault());
    /* Safari's own pinch would zoom the page: the field takes the fingers */
    L.addEventListener('gesturestart', (e) => e.preventDefault());
    L.addEventListener('wheel', (e) => {
      e.stopPropagation();                       /* the film's scroll does not see a wheel over the ground */
      if ((e.target as Element).closest('.cg-g-card,.cg-g-pick,.cg-g-inspect,.cg-person-card')) return;
      e.preventDefault();
      /* a glass at the eye has one power: the wheel leaves it be; so does a piece at the shoulder */
      if (this.glass || this.gun) return;
      /* a thing in the hand: the wheel brings it nearer or farther */
      if (this.things?.holding) { this.things.zoom(e.deltaY > 0 ? 1.08 : 0.926); return; }
      /* the walker's wheel, as in a 1:1 scene: the lens on foot, the height in a flight */
      if (this.walkerOn) { this.tell('pad:wheel', e); return; }
      this.hop = null;
      if (this.rig.mode === 'walk') {
        if (e.deltaY > 0 && this.rig.wt > -50) { this.leaveWalk(); return; }
        const b = this.rig.wb * D2R, s = -Math.sign(e.deltaY) * 6;
        this.rig.wx += Math.sin(b) * s; this.rig.wz -= Math.cos(b) * s;
        return;
      }
      this.zoom(Math.exp(e.deltaY * 0.0012));
    }, { passive: false });
  }
  private zoom(f: number): void {
    const rig = this.rig;
    if (rig.mode === 'walk') {
      if (f > 1.02) { this.leaveWalk(); return; }
      /* fingers apart at a man's height: a few steps on, the way he looks */
      if (f < 1) { const b = rig.wb * D2R, go = Math.min(8, (1 / f - 1) * 60); rig.wx += Math.sin(b) * go; rig.wz -= Math.cos(b) * go; }
      return;
    }
    rig.dist = Math.min(16000, Math.max(8, rig.dist * f));
  }
  /** From a man's height back up to the orbit, over the same spot. */
  private leaveWalk(): void {
    const rig = this.rig;
    Object.assign(rig, { mode: 'orbit', tx: rig.wx + Math.sin(rig.wb * D2R) * 40, tz: rig.wz - Math.cos(rig.wb * D2R) * 40, dist: 120, pitch: 14, bearing: rig.wb });
    this.hopAsk = true;
  }
  private clamp(): void {
    const g = this.ground;
    if (!g) return;
    const [w0, n0, e0, s0] = g.bounds;
    this.rig.tx = Math.min(e0, Math.max(w0, this.rig.tx)); this.rig.tz = Math.min(s0, Math.max(n0, this.rig.tz));
  }
  /* the figure under the pointer on the paused field: a card with what the package says of it (or nothing, and the card goes) */
  private inspect(e: MouseEvent): boolean {
    const r = this.layer.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
    /* a thing lying on the ground under the touch (F-4): its card; nearer than a man behind it, it is the thing that is meant */
    const lying = this.things?.at(ray.ray.origin, ray.ray.direction, this.walkerOn ? 45 : 160);
    if (lying) { this.openThing(lying.thing.id); return true; }
    const card = this.army?.inspect(ray.ray.origin, ray.ray.direction, this.sec) ?? null, box = this.inspectBox;
    /* a touch on the bare ground leaves a town's card and a thing's card where they are (one walks on with them open) */
    if (!card && (box.dataset.kind === 'city' || box.dataset.kind === 'thing')) return false;
    if (card && this.thingOn) this.closeThing();
    box.hidden = !card;
    box.replaceChildren();
    if (!card) return false;
    box.dataset.kind = 'figure';
    const h = document.createElement('h4'), x = document.createElement('button');
    h.textContent = card.title; x.type = 'button'; x.className = 'cg-g-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Закрыть');
    x.addEventListener('click', () => { box.hidden = true; });
    const dl = document.createElement('dl');
    for (const l of card.lines) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = l.label; dd.textContent = l.text; dl.append(dt, dd); }
    /* the editions, pages, marks and what of the figure is ours: one touch away, under its lines */
    const src = document.createElement('p'); src.className = 'cg-g-src';
    src.append(sourceButton(this.o.ix, { about: card.title, provenance: card.provenance, note: card.note }));
    box.append(x, h, dl, src);
    return true;
  }
  private hit(e: MouseEvent): THREE.Vector3 | null {
    const g = this.ground;
    if (!g) return null;
    const r = this.layer.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    return g.pick(ray.ray.origin, ray.ray.direction);
  }
  private select(k: string): void {
    const [kind, ...rest] = k.split(':');
    const id = rest.join(':'), b = this.o.battle;
    if (kind === 'place') { const f = b.features.find((x) => x.id === id); if (f) this.picked = { kind: 'place', f }; }
    else if (kind === 'unit') { const x = this.units.find((y) => y.u.id === id); if (x) this.picked = { kind: 'unit', x }; }
    else if (kind === 'hq') {
      const q = [...b.hq].reverse().find((y) => y.who === id);
      if (q) this.picked = { kind: 'hq', who: q.who, place: q.place, placed: q.placed, prov: q.provenance };
    }
    else if (kind === 'near') this.picked = { kind: 'near', id };
    else if (kind === 'thing') { this.openThing(id); return; }
    this.ring();
    this.drawPick();
  }

}

/** A town's air is thickened for the looks along its streets (a kilometre or two). From farther off the same air would hide the town
 *  whole: from the Sparrow Hills, 6.8 km away, Moscow was an even grey (BOARD L-31). So the farther the eye stands from the
 *  town's middle, the thinner that air: the town keeps two fifths of its contrast, the rain and the smoke of the hour add
 *  to it as before. 1 near the town. */
export function clearOf(density: number, far: number): number { return Math.min(1, 0.8 / Math.max(1e-6, density * far)); }
const brightness = (c: THREE.Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** Twilight as the eye has it: while the sun is a few degrees under the horizon, and in its first minutes over it, the whole bright sky
 *  lights the ground without a shadow, and men on it see the field — a print lit by the numbers alone keeps the sky and sinks the land
 *  in black (the dawn of Borodino, BOARD L-28). The light from above and from the ground is lifted then, and only then: nothing in
 *  the night (the sun under −10°), nothing once it stands at 6.5°: gone
 *  no later than the sun takes over, or the ground would darken as the morning goes on. */
export function openTwilight(air: Air): Air {
  const elev = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(air.sun.y, -1, 1)));
  const k = THREE.MathUtils.smoothstep(elev, -10, -3.5) * (1 - THREE.MathUtils.smoothstep(elev, -0.5, 6.5));
  /* and that light is the blue hour's (the ozone high up takes the yellow out of it): grass does not glow green at dusk */
  const lift = 1 + 1.12 * k;
  for (const c of [air.sky, air.bounce]) { c.r *= lift * (1 - 0.02 * k); c.g *= lift * (1 - 0.03 * k); c.b *= lift * (1 + 0.06 * k); }
  return air;
}
/** The print's exposure by the light of the hour, as a cinematographer opens the lens at dusk: the less light falls from the sky
 *  and the sun, the more the print is opened — by a fixed curve of the hour's light, so a frame is the same however it was reached.
 *  The light itself stays the hour's (its colour and the ratio of sky to sun are untouched): the street at 18:30 in September reads
 *  as the blue hour, not as a black frame. By day the print is as before (0.82); at full night it is opened as before (×1.7), the
 *  fires' glow not burnt; in the hour between, up to about ×2.1. */
export function exposureOf(air: Air | null | undefined): number {
  if (!air) return 0.82;
  const light = brightness(air.sky) + brightness(air.bounce) + 0.6 * brightness(air.sunColour), DAY = 1.6;
  const open = Math.sqrt(DAY / Math.max(0.05, light));
  return 0.82 * Math.min(1.7 + 0.45 * (1 - air.night), Math.max(1 + 0.7 * air.night, open));
}
const FEATURE_RU: Record<FieldFeature['kind'], string> = { village: 'Деревня', river: 'Река', stream: 'Ручей', road: 'Дорога', wood: 'Лес', height: 'Высота', redoubt: 'Редут', fleche: 'Флеши', battery: 'Батарея', bridge: 'Мост', ravine: 'Овраг', town: 'Город' };
/** A card's lines parted into the story (on the screen) and the layer of knowledge (under «Источник», решение автора проекта
    8 декабря 2026 г.): where a line was read, how firm it is, what of it is ours, how the plan was tied. */
const KNOWLEDGE = /^(Откуда|Образец|Источник|Достоверность|Облик|Почему это имя|Мостовая|Привязка)/;
function knowledge(lines: readonly { head: string; text: string }[]): { story: { head: string; text: string }[]; more: { head: string; text: string }[] } {
  const story: { head: string; text: string }[] = [], more: { head: string; text: string }[] = [];
  for (const l of lines) (KNOWLEDGE.test(l.head) || / · [VSU]$/.test(l.head) ? more : story).push(l);
  return { story, more };
}
const EMPTY: never[] = [];
const unitOrder = (a: UnitAt, b: UnitAt) => RANK[a.u.level] - RANK[b.u.level];
/* the speeds of the battle's clock on the strip */
const RATES = [0.25, 1, 10, 60];
/** the tallest eye the walker carries: above it (a belfry, a painter's raised stand) the view keeps its fixed look-out */
const WALKER_TOP = 2.2;
/** a steer of this many seconds or more in one call sets the picture at once (the view's own way of saying «no flight») */
const SNAP = 5;
/** a view chosen by a command and farther than this, metres, is flown to on a curve */
const HOP_FROM = 100;
/** how far a single touch on the ground sends the walker, metres: farther, a double touch flies there */
const WALK_REACH = 80;
const RATE_NAME: Record<number, string> = { 0.25: '×¼', 1: '×1', 10: '×10', 60: '×60' };
const RATE_HINT: Record<number, string> = { 0.25: 'замедленно: виден полёт ядра и рикошеты', 1: 'как на самом деле: минута боя за минуту', 10: 'минута боя за шесть секунд', 60: 'час боя за минуту' };
/* the evidence labels as the screen says them (схема 2.2, решение автора проекта 2 декабря 2026 г.) */
const EVIDENCE_RU: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
const AIR_KIND_RU: Record<AtmosphereSpan['kind'], string> = { fog: 'Туман', haze: 'Мгла', smoke: 'Пороховой дым', rain: 'Дождь' };
/* the fog's own pale grey and the smoke's brown-grey, mixed into the hour's horizon */
const PALE_MIST = new THREE.Color(0.9, 0.91, 0.92);
const SMOKE = new THREE.Color(0.5, 0.47, 0.43);
/** the air's uniforms of the figures' engine, shared by every material on the field */
function airOfCrowd(u: Record<string, THREE.IUniform>): Record<string, THREE.IUniform> {
  const out: Record<string, THREE.IUniform> = {};
  for (const k of ['uPool', 'uPoolGrid', 'uMist', 'uHaze', 'uMistColour', 'uHazeColour', 'uMistGlow', 'uSunAir', 'uCurveAir', 'uFarAir', 'uFire', 'uFireAir', 'uBlazeAt', 'uBlazeLight', 'uSunShadow', 'uSunShadowMat', 'uSunShadowK']) out[k] = u[k]!;
  return out;
}
