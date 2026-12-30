/* field3d/cut.ts — the cutting list of a battle's film: which shots, at which minutes of the battle, at what pace.

   Made once, from the package alone, when the film starts: the phases the sources name (their hours and their words), the
   units' records, the headquarters, the measured ground. The director (field3d/director.ts) only reads it. Every answer here is
   a function of the battle's minute — the camera, the pace of the clock, the line on the screen, the dark of a fade — so a film
   rewound to 08:01 shows the frame it showed when it played through 08:01 (the project's rule of determinism).

   The grammar of a scene, one phase of the battle:
     · the wide shot — the phase's place from the air; the invader's attacks cross the frame from left to right, as the French
       came from the west (the film keeps its screen direction);
     · the eye — a man's height at a unit that attacks or holds in this phase: inside a work behind its parapet, over the guns,
       or behind a first line, looking at the enemy;
     · the track — the camera behind a column, or beside the cavalry, while it goes into the attack a record ends in; slowed for
       the last run, or for the gallop and the charge (the drill's pace, core/battle.ts);
     · the headquarters — from the commander's rise (battle.hq), a long lens on the phase's place.
   A phase's place is where its own words point: the places and the commanders it names; else the units recorded at its hour.
   The choice of shots is the editors' (a camera is not a fact); what the screen says is the phase's text and its source.
   Between shots the camera flies on a damped curve that rises in the middle; it never goes under the ground and keeps clear
   of the earthworks, the villages' roofs and the men (over a body of men it rises above their heads).

   The pace: each shot has its seconds on the screen; the battle's minutes it covers pass in them — fast over the quiet hours and
   the night (×100 and more), slow in the last run of an attack (×6 to ×10). The rate is a function of the minute, smoothed where
   two shots meet. */
import { battleClock, holds, legWays, paceAlong, unitsAt, type UnitAt } from '../core/battle';
import type { EraIndex } from '../core/era';
import { clamp, D2R, smoothstep } from '../core/math';
import type { AtmosphereSpan, BattlePhase, BattleUnit, TacticalBattle } from '../types/chronoglobe';
import { dayOfYear, localSun } from './common';
import type { Formation, UnitPose, UnitSpec } from './crowd';
import type { Ground } from './ground';
import { OPEN, pairStep } from './drill';
import { sight } from './sight';

export interface Vec { x: number; y: number; z: number }
export interface Pose { eye: Vec; at: Vec; fov: number }
/** A body of men (or a battery) on the ground: its centre, its turn (cos, sin of the facing), its box in its own frame (x to
 *  the right, z behind the front) and how tall it stands. */
export interface Body { x: number; z: number; c: number; s: number; x0: number; x1: number; z0: number; z1: number; top: number; kind: 'foot' | 'horse' | 'gun' | 'crew' }
export type ShotKind = 'wide' | 'eye' | 'track' | 'hq' | 'dark' | 'street' | 'wall' | 'panorama';

export interface CutShot {
  kind: ShotKind;
  /** the battle's minutes it covers */
  a: number; b: number;
  /** its seconds on the screen (before the smoothing of the pace) */
  seconds: number;
  /** what the screen calls it: «Общий план», «С высоты глаз · …» */
  label: string;
  /** the minute the flight into it ends (its first minute when it opens without one) */
  lead: number;
  /** the slow window of a track, where the run or the charge is */
  focus?: [number, number];
  pose(m: number, u: number): Pose;
}
export interface CutScene {
  /** the phase's index in battle.phases; −1 for the passage of a night (or a scene of the air alone, below) */
  phase: number;
  /** a scene the air of the hour carries (a town's film: the rain): its span's own line and sources go on the screen */
  air?: AtmosphereSpan;
  a: number; b: number;
  shots: CutShot[];
  place: { x: number; z: number };
}
export interface CutOptions {
  ground: Ground;
  battle: TacticalBattle;
  ix: EraIndex;
  /** the villages as the ground draws them: their houses stand along a street (works.ts) */
  villages?: { x: number; z: number; houses: number; church: boolean; yaw?: number }[];
  /** where the ground draws trees, 0..1 at a point (over 0.5: a stand that hides what is behind it); none — the relief alone */
  wood?: ((x: number, z: number) => number) | null;
  /** the bodies of men on the ground at the battle's second (the army set for that second) */
  bodies?: ((sec: number) => Body[]) | null;
  /** where a unit's battalions or squadrons of the first line stand across its front, metres right of its centre (army.ts) */
  slots?: ((unitId: string) => number[]) | null;
}

/* ───────── small geometry ───────── */
const V = (x: number, y: number, z: number): Vec => ({ x, y, z });
const STEP = 0.1;                       // the pace's table: one value a tenth of a minute
const NIGHT = 0.3;                      // the night passes this much faster than the day (the sun 12° under the horizon)
/** The critically damped step 1 − (1 + ku)·e^(−ku): it leaves without a jolt and settles without overshoot; a small cubic
 *  takes up what the spring has not covered by u = 1, so it arrives exactly and at rest. */
export function damp(u: number, k = 5): number {
  const t = clamp(u), f = 1 - (1 + k * t) * Math.exp(-k * t);
  const f1 = 1 - (1 + k) * Math.exp(-k), v1 = k * k * Math.exp(-k);
  return f + (1 - f1) * (3 * t * t - 2 * t * t * t) - v1 * (t * t * t - t * t);
}
const smax = (a: number, b: number, k: number): number => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + (h * h * k) / 4; };
function segDist(x: number, z: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / L);
  return Math.hypot(ax + vx * t - x, az + vz * t - z);
}
const short = (s: string): string => s.replace(/\s*\([^)]*\)?\s*/g, ' ').replace(/[…]+$/, '').replace(/\s+/g, ' ').trim();

/* ───────── the words of a phase: which places and which commanders it names ───────── */
const LETTER = 'а-яёa-z';
const norm = (s: string): string => s.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const stem = (w: string): string => { const s = w.replace(/[аеиоуыэюяйь]+$/i, ''); return s.length >= 3 ? s : w; };
const ending = '(?:[аеиоуыэюяь][а-я]{0,3})?';
/** A name to a pattern that finds it in Russian prose in any of its cases: each word's stem and an ending that begins with a
 *  vowel — «Утица» finds «Утицу», «Утицы», not «Утицкого». Names of people are matched with their capital letter. */
export function namePattern(phrase: string, person = false): RegExp | null {
  const words = norm(phrase).split(/[\s-]+/).map((w) => w.replace(/[^А-Яа-я]/g, '')).filter((w) => w.length >= 3);
  if (!words.length) return null;
  const parts = words.map((w) => {
    if (person && w.length <= 4 && /й$/.test(w)) return `${w.slice(0, -1)}(?:й|я|ю|е|ем)`;       // Ней, Нея, Нею
    return `${stem(w)}${ending}`;
  });
  return new RegExp(`(?<![${LETTER}])${parts.join('[\\s-]+')}(?![${LETTER}])`, person ? 'u' : 'iu');
}
/** the surnames a unit's record carries: its commanders' (the last word of each), and a name inside its own title */
function surnames(u: BattleUnit): string[] {
  const out: string[] = [];
  for (const part of (u.commander ?? '').split(/[;,—]|\sс\s/)) {
    const w = part.trim().split(/\s+/).filter((x) => /^[А-ЯЁ][а-яё-]{2,}$/.test(x));
    if (w.length) out.push(w[w.length - 1]!);
  }
  const words = short(u.name).split(/\s+/);
  for (const w of words.slice(1)) if (/^[А-ЯЁ][а-яё-]{3,}$/.test(w) && !out.includes(w)) out.push(w);
  return out;
}
/** the phrases a place is known by: its name and the names in its brackets; a flèche is also «флеши» */
function placeNames(f: TacticalBattle['features'][number]): string[] {
  const out = f.name.split(/[:(),]/).map((s) => s.trim()).filter((s) => s.length >= 4);
  if (f.kind === 'fleche') out.push('флеши');
  return out;
}

/* ───────── the moves the records make: when a unit is on its way, and where to ───────── */
interface Move { unit: BattleUnit; s: number; e: number; from: { lat: number; lng: number }; to: { lat: number; lng: number }; horse: boolean; length: number }
function movesOf(b: TacticalBattle): Move[] {
  const at = battleClock(b), out: Move[] = [];
  for (const u of b.units) {
    const pos = u.positions.map((q) => ({ m: at(q.time, q.date), q })).sort((x, y) => x.m - y.m);
    const horse = u.arm === 'cavalry' || u.arm === 'cossacks';
    for (let i = 0; i < pos.length - 1; i++) {
      const a = pos[i]!, nb = pos[i + 1]!;
      const { D, via } = legWays(b, u)[i]!;
      if (D < 150) continue;
      const T = Math.max(1, nb.m - a.m) * 60, attack = nb.q.state === 'attacking';
      let s = -1, e = -1;
      const step = Math.max(1, T / 4000);
      for (let tau = 0; tau <= T + step; tau += step) {
        const f = paceAlong(D, T, Math.min(tau, T), attack, horse, !!via, holds(a.q.state, nb.q.state)).f;
        if (s < 0 && f > 1e-4) s = a.m + Math.max(0, tau - step) / 60;
        if (f >= 1 - 1e-6) { e = a.m + Math.min(tau, T) / 60; break; }
      }
      if (s < 0) continue;
      if (e < 0) e = nb.m;
      out.push({ unit: u, s, e, from: a.q.coord, to: nb.q.coord, horse, length: D });
    }
  }
  return out;
}

/* ───────── the bodies of men, as the crowd draws them ───────── */
/** The box of a unit's men in its own frame for a formation (the same slots as the crowd's shader, field3d/crowd.ts). */
function box(s: UnitSpec, form: Formation): [number, number, number, number] {
  const sf = s.fileSpacing, sr = s.rankSpacing, files = Math.max(1, s.files), ranks = Math.max(1, s.ranks);
  switch (form) {
    case 'line': case 'posts': { const w = ((files - 1) / 2) * sf; return [-w, w, 0, (ranks - 1) * sr]; }
    case 'column': case 'march': {
      /* the attack column from its head back, three paces between divisions; the column of route eight abreast, the ranks opened */
      const cf = form === 'column' ? Math.max(1, s.columnFiles) : 8, rows = Math.ceil(s.men / cf);
      const w = form === 'column' ? ((cf - 1) / 2) * sf : 3.5 * Math.max(sf, 0.7) + 0.3;
      const d = form === 'column' ? rows * sr + Math.floor(rows / ranks) * 1.95 : rows * Math.max(sr * 2, 1.3);
      return [-w, w, 0, d];
    }
    case 'square': {
      const per = Math.ceil(s.men / 4), deep = Math.max(ranks, 2), along = Math.ceil(per / deep), h = (along * sf) / 2 + deep * sr;
      return [-h, h, -h, h];
    }
    case 'open': { const k = sf / 0.62, w = ((Math.ceil(s.men / 2) - 1) / 2) * pairStep(s.men) * k + 3 * k; return [-w, w, -3 * k, (OPEN.deep + 3) * k]; }
    case 'crew': { const w = ((files - 1) / 2) * sf + 2; return [-w, w, -3, 10]; }
    /* a battery's teams behind their limbers; its crews walking beside the limbered guns */
    case 'team': { const w = ((files - 1) / 2) * sf + 1.5; return [-w, w, 8.5, 15]; }
    case 'escort': { const w = ((files - 1) / 2) * sf + 2; return [-w, w, -7, 1]; }
  }
}
/** Every standing part of the crowd as a body (its row's spec and pose); the formation it is changing to counts too. */
export function bodiesOf(units: readonly UnitSpec[], pose: (row: number) => UnitPose): Body[] {
  const out: Body[] = [];
  for (let r = 0; r < units.length; r++) {
    const s = units[r]!, p = pose(r);
    if (!(p.alive > 0) || p.each) continue;   // (L-122: people who go one by one are no body)
    let [x0, x1, z0, z1] = box(s, p.form);
    if (p.formTo && p.formTo !== p.form && (p.blend ?? 0) > 0) {
      const q = box(s, p.formTo);
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[1]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[3]);
    }
    const pad = s.kind === 'horse' ? 1.6 : s.kind === 'gun' ? 1.2 : 0.5;
    if (s.kind === 'gun') { z0 -= 2; z1 += 3; }
    out.push({ x: p.x, z: p.z, c: Math.cos(p.yaw), s: Math.sin(p.yaw), x0: x0 - pad, x1: x1 + pad, z0: z0 - pad, z1: z1 + pad,
      top: s.kind === 'horse' ? 2.8 : s.kind === 'gun' ? 1.6 : 2.0, kind: s.kind === 'foot' && s.crewPerGun ? 'crew' : s.kind });
  }
  return out;
}
/** how far a point stands from a body's box, metres (0 inside) */
export function bodyDistance(q: Body, x: number, z: number): number {
  const dx = x - q.x, dz = z - q.z, lx = dx * q.c + dz * q.s, lz = -dx * q.s + dz * q.c;
  return Math.hypot(Math.max(q.x0 - lx, 0, lx - q.x1), Math.max(q.z0 - lz, 0, lz - q.z1));
}

/* ───────── the cutting list ───────── */
interface Plan {
  phase: number; p: BattlePhase | null; m: number; anchor: number; text: string;
  /** what it names, and with what weight: a name in the phase's title is its subject (3), in its text a place 2, a unit 1 */
  features: { x: number; z: number; name: string; w: number }[]; units: BattleUnit[]; unitWeight: Map<string, number>; hq: string[];
  move: Move | null; score: number; start: number; end: number; pinned: boolean; minEnd: number;
}
interface Work { x: number; z: number; trace: { x: number; z: number }[] | null }
interface Yard { x: number; z: number; ax: number; az: number; along: number; across: number; church: boolean }

/** What every cutting list shares — a battle's (Cut, below) and a town's (field3d/citycut.ts): the shots in order, the pace of
 *  the clock over them, the film's own seconds, and the camera at a minute. A subclass lists its scenes and shots, says how high
 *  the eye must keep over a place, and calls finish(). */
export abstract class Reel {
  readonly scenes: CutScene[] = [];
  readonly shots: CutShot[] = [];
  /** the film's first and last minute */
  start = 0;
  end = 0;
  /** its length on the screen, seconds */
  seconds = 0;
  protected readonly g: Ground;
  protected readonly b: TacticalBattle;
  /* the pace: seconds of the screen a minute of the battle, and their running sum, a value every STEP minutes from `start` */
  protected density = new Float64Array(0);
  protected clock = new Float64Array(0);
  /** the longest flight between two shots, seconds (a town's film crosses from the far bank to a street) */
  protected flightMax = 5;
  constructor(g: Ground, b: TacticalBattle) { this.g = g; this.b = b; }
  /** How high above the ground the eye must keep at a place. */
  abstract clearance(x: number, z: number, bodies: Body[] | null): number;
  /** Whether something stands at a point (the ground itself, a house, a wall, a work): no eye is put there. */
  protected blocked(x: number, y: number, z: number): boolean { return y < this.g.heightAt(x, z) + 1; }
  /** shots whose eye had to be drawn back (for the tests and the record) */
  secured = 0;
  /** an eye that stands free and sees nothing nearer than eight metres along its axis */
  protected clearView(e: Vec, at: Vec): boolean {
    if (this.blocked(e.x, e.y, e.z)) return false;
    const dx = at.x - e.x, dy = at.y - e.y, dz = at.z - e.z, L = Math.hypot(dx, dy, dz) || 1;
    for (let s = 1; s <= 8; s++) if (this.blocked(e.x + (dx / L) * s, e.y + (dy / L) * s, e.z + (dz / L) * s)) return false;
    return true;
  }

  /** No eye inside anything and none hard against it: every shot is tried at seven moments; where an eye stands in a house, a
   *  wall, a work or the ground, or sees anything nearer than eight metres along its axis, the whole shot is drawn back along
   *  its own axis and lifted by the first step of a fixed ladder that makes all its moments sound — the same step for the whole
   *  shot, so it never jumps, and the same every time the film is built. */
  private secureShots(): void {
    const ladder = [0, 1, 2, 3, 4, 6, 8, 11, 15, 20];
    const shift = (p: Pose, k: number): Pose => {
      if (!k) return p;
      const dx = p.at.x - p.eye.x, dy = p.at.y - p.eye.y, dz = p.at.z - p.eye.z, L = Math.hypot(dx, dy, dz) || 1;
      return { eye: V(p.eye.x - (dx / L) * 6 * k, p.eye.y - (dy / L) * 6 * k + 2 * k, p.eye.z - (dz / L) * 6 * k), at: p.at, fov: p.fov };
    };
    const sound = (p: Pose): boolean => this.clearView(p.eye, p.at);
    for (const sh of this.shots) {
      if (sh.kind === 'dark') continue;
      const pose = sh.pose.bind(sh), at = (u: number): Pose => pose(sh.a + (sh.b - sh.a) * Math.min(1, u), u);
      const us = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], poses = us.map(at);
      const k = ladder.find((q) => poses.every((p) => sound(shift(p, q)))) ?? ladder[ladder.length - 1]!;
      if (k) { this.secured++; sh.pose = (m, u) => shift(pose(m, u), k); }
    }
  }

  /** Once the shots are listed: a dark passage holds the next shot's first pose, each shot gets the seconds of its flight,
   *  the pace is laid, and each flight's end is found. */
  protected finish(): void {
    for (const s of this.scenes) this.shots.push(...s.shots);
    this.secureShots();
    /* a dark passage holds the pose the next shot opens with: the camera crosses while the screen is black */
    this.shots.forEach((s, k) => {
      if (s.kind !== 'dark') return;
      const next = this.shots[k + 1] ?? this.shots[k - 1]!;
      const held = next.pose(next.a, 0);
      s.pose = () => held;
    });
    /* the flights: each shot opens with the camera's flight from the shot before, as long as the way is far (two seconds
       across a work, five across the field); a shot gets the seconds its flight takes over its own */
    const flights = this.shots.map((s, k) => {
      const prev = this.shots[k - 1];
      if (!prev || prev.kind === 'dark' || s.kind === 'dark') return 0;
      const p0 = prev.pose(s.a, 1), p1 = s.pose(s.a, 0);
      const fly = clamp(1.6 + Math.hypot(p1.eye.x - p0.eye.x, p1.eye.y - p0.eye.y, p1.eye.z - p0.eye.z) * 0.0007, 1.8, this.flightMax);
      s.seconds += Math.max(0, fly - 0.6 * s.seconds);
      return fly;
    });
    /* the pace, then where each flight ends */
    this.pace();
    this.seconds = this.timeAt(this.end);
    this.shots.forEach((s, k) => {
      if (k === 0 || this.shots[k - 1]!.kind === 'dark') { s.lead = s.a; return; }
      if (s.kind === 'dark') { s.lead = this.minuteAt(this.timeAt(s.a) + 0.55 * (this.timeAt(s.b) - this.timeAt(s.a))); return; }
      s.lead = this.minuteAt(this.timeAt(s.a) + Math.min(flights[k]!, 0.75 * (this.timeAt(s.b) - this.timeAt(s.a))));
    });
  }

  /* ───────── the pace and the clock of the screen ───────── */
  private pace(): void {
    const n = Math.max(2, Math.ceil((this.end - this.start) / STEP) + 1);
    const dens = new Float64Array(n), b = this.b, g = this.g;
    const doy = dayOfYear(b.date.start), lat = g.m.origin.lat, lng = g.m.origin.lng;
    /* the night: the sun more than 12° under the horizon passes NIGHT times faster; dusk and dawn between */
    const night = (m: number): number => {
      const day = doy + Math.floor(m / 1440), hour = (((m % 1440) + 1440) % 1440) / 60;
      const alt = Math.asin(clamp(localSun(lat, lng, day, hour).y, -1, 1)) / D2R;
      return NIGHT + (1 - NIGHT) * smoothstep(-12, -3, alt);
    };
    for (const s of this.shots) {
      const i0 = Math.max(0, Math.floor((s.a - this.start) / STEP)), i1 = Math.min(n - 1, Math.ceil((s.b - this.start) / STEP));
      if (s.kind === 'dark') { for (let i = i0; i <= i1; i++) dens[i] = s.seconds / Math.max(1e-6, s.b - s.a); continue; }
      const w = new Float64Array(i1 - i0 + 1);
      let W = 0;
      for (let i = i0; i <= i1; i++) {
        const m = this.start + i * STEP;
        let x = s.kind === 'track' ? 1 : night(m);
        if (s.focus && m >= s.focus[0] && m <= s.focus[1]) x = Math.max(0.05, (((s.b - s.a) - (s.focus[1] - s.focus[0])) / Math.max(1e-6, s.focus[1] - s.focus[0])) * (0.7 / 0.3));
        w[i - i0] = x; W += x;
      }
      const per = s.seconds / Math.max(1e-6, W * STEP);
      for (let i = i0; i <= i1; i++) dens[i] = w[i - i0]! * per;
    }
    /* smoothed in the log where two shots meet: the clock never lurches */
    const log = Array.from(dens, (d) => Math.log(Math.max(1e-7, d))), sm = new Float64Array(n), K = 2;
    for (let i = 0; i < n; i++) {
      let s = 0, w = 0;
      for (let k = -K; k <= K; k++) { const j = i + k; if (j < 0 || j >= n) continue; const q = K + 1 - Math.abs(k); s += log[j]! * q; w += q; }
      sm[i] = Math.exp(s / w);
    }
    const clock = new Float64Array(n);
    for (let i = 1; i < n; i++) clock[i] = clock[i - 1]! + ((sm[i - 1]! + sm[i]!) / 2) * STEP;
    this.density = sm; this.clock = clock;
  }
  /** seconds of the screen a minute of the battle takes here */
  private densityAt(m: number): number {
    const f = clamp((m - this.start) / STEP, 0, this.density.length - 1), i = Math.min(this.density.length - 2, Math.floor(f)), t = f - i;
    return Math.exp(Math.log(this.density[i]!) * (1 - t) + Math.log(this.density[i + 1]!) * t);
  }
  /** The pace of the battle's clock at a minute: battle seconds a second of the screen (0 from the film's end on). */
  rate(m: number): number { return m >= this.end - 1e-6 ? 0 : 60 / this.densityAt(m); }
  /** Seconds of the film from its beginning to the minute. */
  timeAt(m: number): number {
    const f = clamp((m - this.start) / STEP, 0, this.clock.length - 1), i = Math.min(this.clock.length - 2, Math.floor(f)), t = f - i;
    return this.clock[i]! + (this.clock[i + 1]! - this.clock[i]!) * t;
  }
  /** The minute the film reaches after so many seconds. */
  minuteAt(sec: number): number {
    const c = this.clock;
    if (sec <= 0) return this.start;
    if (sec >= c[c.length - 1]!) return this.end;
    let lo = 0, hi = c.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid]! <= sec) lo = mid; else hi = mid; }
    const t = (sec - c[lo]!) / Math.max(1e-9, c[hi]! - c[lo]!);
    return Math.min(this.end, this.start + (lo + t) * STEP);
  }

  /* ───────── a minute's frame ───────── */
  /** The shot on the screen at a minute, and how far through its seconds. */
  shotAt(m: number): { shot: CutShot; index: number; u: number } {
    const S = this.shots;
    let lo = 0, hi = S.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (S[mid]!.a <= m) lo = mid; else hi = mid - 1; }
    const shot = S[lo]!, t0 = this.timeAt(shot.a), t1 = this.timeAt(shot.b);
    return { shot, index: lo, u: (this.timeAt(m) - t0) / Math.max(1e-6, t1 - t0) };
  }
  sceneAt(m: number): CutScene {
    let s = this.scenes[0]!;
    for (const x of this.scenes) if (x.a <= m) s = x; else break;
    return s;
  }
  /** The camera at a minute: the shot's own pose, or the flight into it from the shot before; kept off the ground, the works,
   *  the roofs and the men. */
  pose(m: number, bodies: Body[] | null = null): Pose {
    const { shot, index, u } = this.shotAt(m);
    let p = shot.pose(m, u);
    const prev = this.shots[index - 1];
    if (prev && shot.kind === 'dark') {
      /* a dark passage: the camera holds while the screen goes black, crosses while it is black, and stands still before the
         next shot fades in (the cut is never seen) */
      const t0 = this.timeAt(shot.a), T = Math.max(1e-6, this.timeAt(shot.b) - t0);
      p = fly(prev.pose(shot.a, 1), p, damp(clamp((this.timeAt(m) - t0 - 0.24 * T) / (0.52 * T))));
    } else if (prev && m < shot.lead && shot.lead > shot.a) {
      const t0 = this.timeAt(shot.a), w = (this.timeAt(m) - t0) / Math.max(1e-6, this.timeAt(shot.lead) - t0);
      const q = prev.pose(m, 1 + (this.timeAt(m) - t0) / Math.max(1e-6, t0 - this.timeAt(prev.a)));
      p = fly(q, p, damp(w));
    }
    return this.keep(p, bodies);
  }
  /** The eye lifted where it must not be lower (a soft floor, so the camera rides over and never knocks). */
  keep(p: Pose, bodies: Body[] | null): Pose {
    const e = p.eye, floor = this.g.heightAt(e.x, e.z) + this.clearance(e.x, e.z, bodies);
    return { eye: V(e.x, smax(e.y, floor, 0.8), e.z), at: p.at, fov: p.fov };
  }
  /** How dark the screen is at a minute: the film fades in and out, and a night between two phases is crossed in the dark. */
  dark(m: number): number {
    const t = this.timeAt(m);
    let d = Math.max(1 - smoothstep(0, 1.4, t), smoothstep(this.seconds - 1.6, this.seconds, t));
    for (const s of this.shots) {
      if (s.kind !== 'dark' || m < s.a || m > s.b) continue;
      const u = (t - this.timeAt(s.a)) / Math.max(1e-6, this.timeAt(s.b) - this.timeAt(s.a));
      d = Math.max(d, smoothstep(0, 0.32, u) * (1 - smoothstep(0.68, 1, u)));
    }
    return d;
  }
}

export class Cut extends Reel {
  private readonly ix: EraIndex;
  /** what the cut asks of the ground's men while it chooses its places (the army set for a second) */
  private readonly bodies: ((sec: number) => Body[]) | null;
  private readonly slots: (unitId: string) => number[];
  private readonly at: (time: string, date?: string) => number;
  private readonly works: Work[];
  private readonly yards: Yard[];
  private readonly wood: ((x: number, z: number) => number) | null;
  /** the home army's side and the middles of the two armies' records */
  private sides = { home: '', ours: { x: 0, z: 0 }, theirs: { x: 0, z: 0 } };
  private memo = { m: Number.NaN, units: [] as UnitAt[] };

  constructor(o: CutOptions) {
    super(o.ground, o.battle);
    const g = this.g, b = this.b, ix = (this.ix = o.ix);
    this.bodies = o.bodies ?? null;
    this.slots = o.slots ?? (() => [0]);
    this.at = battleClock(b);
    this.wood = o.wood ?? null;
    const local = (p: { lat: number; lng: number }): { x: number; z: number } => g.toLocal(p.lat, p.lng);
    this.works = b.features.filter((f) => f.point && (f.kind === 'fleche' || f.kind === 'battery' || f.kind === 'redoubt'))
      .map((f) => ({ ...local(f.point!), trace: f.line && f.line.length >= 2 ? f.line.map(local) : null }));
    /* a village's houses: two rows along its street, as the ground builds them (works.ts) — the street's line and reach */
    this.yards = (o.villages ?? []).map((v) => {
      const e = 12, gx = g.heightAt(v.x + e, v.z) - g.heightAt(v.x - e, v.z), gz = g.heightAt(v.x, v.z + e) - g.heightAt(v.x, v.z - e);
      const yaw = v.yaw ?? (Math.hypot(gx, gz) > 1e-3 ? Math.atan2(gx, -gz) : 0.3) + Math.PI / 2;
      const per = Math.ceil(v.houses / 2);
      return { x: v.x, z: v.z, ax: Math.sin(yaw), az: -Math.cos(yaw), along: ((per - 1) / 2) * 24 + (v.church ? 45 : 0) + 14, across: 24, church: v.church };
    });

    /* the sides: the invader's and the home army's middles — the axis the screen direction keeps */
    const home = ix.pkg.factions.find((f) => f.role === 'home')?.id;
    const mid = (mine: boolean): { x: number; z: number } => {
      const pts = b.units.filter((u) => (u.side === home) === mine).flatMap((u) => u.positions.map((p) => local(p.coord)));
      return pts.length ? { x: pts.reduce((n, p) => n + p.x, 0) / pts.length, z: pts.reduce((n, p) => n + p.z, 0) / pts.length } : { x: 0, z: 0 };
    };
    const ours = mid(true), theirs = mid(false);
    this.sides = { home: home ?? '', ours, theirs };
    /* looking across the axis, the invader on the left: the bearing of the axis less a quarter turn */
    const axis = Math.atan2(ours.x - theirs.x, -(ours.z - theirs.z)) / D2R;
    const across = (axis - 90 + 360) % 360;

    /* the phases in order of their hours, and what each names */
    const feats = b.features.filter((f) => f.point).map((f) => ({ f, re: placeNames(f).map((n) => namePattern(n)).filter((r): r is RegExp => !!r) }));
    const named = b.units.map((u) => ({ u, re: surnames(u).map((n) => namePattern(n, true)).filter((r): r is RegExp => !!r) }));
    const chiefs = [...new Set(b.hq.map((q) => q.who))].map((who) => ({ who, re: namePattern(who, true) }));
    const plans: Plan[] = b.phases.map((p, i) => {
      const text = norm(`${p.title} ${p.text}`), title = norm(p.title);
      const units = named.filter((x) => x.re.some((r) => r.test(text)));
      return {
        phase: i, p, m: this.at(p.time, p.date), anchor: 0, text,
        features: feats.filter((x) => x.re.some((r) => r.test(text)))
          .map((x) => {
            /* named in the title: the subject; named in the text: the earlier, the weightier */
            const at = Math.min(...x.re.map((r) => text.search(r)).filter((k) => k >= 0));
            return { ...local(x.f.point!), name: short(x.f.name).split(':')[0]!.trim(), w: x.re.some((r) => r.test(title)) ? 3 : 2 - at / Math.max(1, text.length) };
          }),
        units: units.map((x) => x.u), unitWeight: new Map(units.map((x) => [x.u.id, x.re.some((r) => r.test(title)) ? 3 : 1])),
        hq: chiefs.filter((x) => x.re?.test(text)).map((x) => x.who),
        move: null, score: 0, start: 0, end: 0, pinned: false, minEnd: 0,
      };
    }).sort((x, y) => x.m - y.m || x.phase - y.phase);

    /* each attack a record ends in, to the phase that tells of it: one that names the unit, or a place by its end, at or before
       its arrival (within 75 minutes); a phase keeps its best one */
    const near = (to: { lat: number; lng: number }, fs: Plan['features']): boolean => { const q = local(to); return fs.some((f) => Math.hypot(f.x - q.x, f.z - q.z) < 450); };
    for (const mv of movesOf(b)) {
      let best: Plan | null = null, top = 1;
      for (const p of plans) {
        if (p.m < mv.e - 75 || p.m > mv.e + 5) continue;
        const sc = (p.units.includes(mv.unit) ? 3 : 0) + (near(mv.to, p.features) ? 2 : 0) + (Math.round(mv.e) === p.m ? 1 : 0);
        if (sc > top || (sc === top && best && Math.abs(p.m - mv.e) < Math.abs(best.m - mv.e))) { best = p; top = sc; }
      }
      if (best && (!best.move || top > best.score || (top === best.score && mv.length > best.move.length))) { best.move = mv; best.score = top; }
    }

    /* the scenes in order: by the hour they show (an attack's arrival, else the phase's own hour), the attacks first among
       equals; an attack's scene opens ten minutes before it arrives; the others share the time to the next */
    for (const p of plans) p.anchor = p.move ? p.move.e : p.m;
    plans.sort((x, y) => x.anchor - y.anchor || (x.move ? 0 : 1) - (y.move ? 0 : 1) || x.phase - y.phase);
    const last = plans[plans.length - 1]!;
    const TRACK = 2.5, LEAD = 10, GAP = 240;
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i]!, prev = plans[i - 1];
      const floor = prev ? Math.max(prev.start + 1.5, prev.minEnd) : -Infinity;
      if (p.move) {
        p.start = Math.max(p.move.e - LEAD, floor);
        if (p.start > p.move.e - 0.6) { p.move = null; p.start = Math.max(p.m, floor); }
        else p.pinned = true;
      } else p.start = Math.max(p.m, floor);
      /* the last phase, on the last minute the records reach: its scene ends there */
      if (p === last && i > 0) p.start = Math.max(floor, p.m - 15);
      p.minEnd = p.move ? p.move.e + (b.hq.length ? 3 : 1.2) : p.start + 1.5;
    }
    /* phases that share an hour share the time to the next scene evenly (an hour each at most) */
    for (let i = 0; i < plans.length;) {
      if (plans[i]!.pinned) { i++; continue; }
      let j = i;
      while (j + 1 < plans.length && !plans[j + 1]!.pinned && plans[j + 1]!.anchor === plans[i]!.anchor) j++;
      const next = plans[j + 1]?.start;
      if (j > i && next !== undefined) {
        const a = plans[i]!.start, span = Math.min(next - a, (j - i + 1) * 60);
        for (let k = i; k <= j; k++) plans[k]!.start = a + ((k - i) * span) / (j - i + 1);
      }
      i = j + 1;
    }
    for (let i = 0; i < plans.length; i++) plans[i]!.end = plans[i + 1]?.start ?? (last.m > plans[i]!.start ? last.m : plans[i]!.start + 30);
    this.start = plans[0]!.start;
    this.end = plans[plans.length - 1]!.end;

    /* the scenes and their shots */
    let place = local(b.centre), turn = 1;
    const sceneShots: { scene: CutScene; shots: CutShot[] }[] = [];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i]!;
      let end = p.end;
      /* a night between two phases (four hours and more): the scene keeps an hour, then the screen goes dark across the rest */
      if (end - p.start > GAP) end = p.start + 60;
      const where = this.placeOf(p, place);
      place = { x: where.x, z: where.z };
      const scene: CutScene = { phase: p.phase, a: p.start, b: end, shots: [], place };
      const shots = this.shotsOf(p, scene, where.r, across, (turn = -turn), TRACK);
      scene.shots = shots;
      this.scenes.push(scene);
      sceneShots.push({ scene, shots });
      if (end < p.end) {
        const pass: CutScene = { phase: -1, a: end, b: p.end, shots: [], place };
        pass.shots = [{ kind: 'dark', a: end, b: p.end, seconds: 3.6, label: '', lead: end, pose: () => { throw new Error('dark'); } }];
        this.scenes.push(pass);
      }
    }
    this.finish();
  }

  /* ───────── where a phase happens ───────── */
  /** The place a phase points at: the heaviest cluster of what it names — a place in its title or the attack it ends in
   *  weighs most, a place named early in its text more than one named in passing at its end, a commander's headquarters only
   *  while it stands; with nothing named, the units recorded at its hour; else the place before. */
  private placeOf(p: Plan, before: { x: number; z: number }): { x: number; z: number; r: number } {
    const g = this.g, pts: { x: number; z: number; w: number }[] = [];
    for (const f of p.features) pts.push({ x: f.x, z: f.z, w: f.w });
    const here = this.unitsAt(p.anchor);
    for (const u of p.units) {
      const x = here.find((y) => y.u.id === u.id), w = p.unitWeight.get(u.id) ?? 1;
      if (x) pts.push({ ...g.toLocal(x.lat, x.lng), w });
      else {
        /* a unit the phase names before its first record: where that record puts it, if it is within an hour and a half */
        const first = u.positions.map((q) => ({ m: this.at(q.time, q.date), q })).sort((a, c) => a.m - c.m)[0];
        if (first && first.m - p.m <= 90) pts.push({ ...g.toLocal(first.q.coord.lat, first.q.coord.lng), w });
      }
    }
    for (const who of p.hq) {
      const first = Math.min(...this.b.hq.filter((q) => q.who === who).map((q) => this.at(q.time, q.date)));
      const q = first <= p.anchor + 240 ? this.hqOf(who, p.anchor) : null;
      if (q) pts.push({ x: q.x, z: q.z, w: 1 });
    }
    if (p.move) {
      const a = g.toLocal(p.move.from.lat, p.move.from.lng), c = g.toLocal(p.move.to.lat, p.move.to.lng);
      pts.push({ x: a.x * 0.3 + c.x * 0.7, z: a.z * 0.3 + c.z * 0.7, w: 4 });
    }
    if (!pts.length) for (const x of here) {
      const rec = x.u.positions.some((q) => Math.abs(this.at(q.time, q.date) - p.m) <= 2);
      if (rec && !x.stale) pts.push({ ...g.toLocal(x.lat, x.lng), w: 1 });
    }
    if (!pts.length) return { ...before, r: 600 };
    /* clusters 650 m across, the heaviest wins */
    const groups: { x: number; z: number; w: number; pts: typeof pts }[] = [];
    for (const q of [...pts].sort((a, c) => c.w - a.w)) {
      const k = groups.find((c) => Math.hypot(c.x - q.x, c.z - q.z) < 650);
      if (k) { k.pts.push(q); k.w += q.w; k.x = k.pts.reduce((n, v) => n + v.x * v.w, 0) / k.w; k.z = k.pts.reduce((n, v) => n + v.z * v.w, 0) / k.w; }
      else groups.push({ x: q.x, z: q.z, w: q.w, pts: [q] });
    }
    const top = groups.sort((a, c) => c.w - a.w)[0]!;
    let r = 320;
    for (const q of top.pts) r = Math.max(r, Math.hypot(q.x - top.x, q.z - top.z) + 220);
    if (p.move) for (const q of [p.move.from, p.move.to]) { const l = g.toLocal(q.lat, q.lng); r = Math.max(r, Math.hypot(l.x - top.x, l.z - top.z) + 150); }
    return { x: top.x, z: top.z, r: Math.min(r, 1500) };
  }
  /** the headquarters of a commander at a minute: its latest record up to then (or its first), on the top of its rise */
  private hqOf(who: string, m: number): { x: number; z: number } | null {
    const recs = this.b.hq.filter((q) => q.who === who).sort((x, y) => this.at(x.time, x.date) - this.at(y.time, y.date));
    const q = [...recs].reverse().find((r) => this.at(r.time, r.date) <= m) ?? recs[0];
    if (!q) return null;
    const g = this.g, l = g.toLocal(q.coord.lat, q.coord.lng);
    let best = g.heightAt(l.x, l.z), top = l;
    for (let dz = -100; dz <= 100; dz += 10) for (let dx = -100; dx <= 100; dx += 10) {
      if (dx * dx + dz * dz > 10000) continue;
      const h = g.heightAt(l.x + dx, l.z + dz);
      if (h > best + 0.3) { best = h; top = { x: l.x + dx, z: l.z + dz }; }
    }
    return top;
  }
  private unitsAt(m: number): UnitAt[] {
    if (this.memo.m !== m) this.memo = { m, units: unitsAt(this.b, m) };
    return this.memo.units;
  }
  private unitPos(id: string, m: number): { x: number; z: number } | null {
    const x = this.unitsAt(m).find((y) => y.u.id === id);
    return x ? this.g.toLocal(x.lat, x.lng) : null;
  }

  /* ───────── the shots of a scene ───────── */
  private shotsOf(p: Plan, scene: CutScene, R: number, across: number, turn: number, TRACK: number): CutShot[] {
    const g = this.g, out: CutShot[] = [];
    const read = clamp((p.p ? p.p.title.length + p.p.text.length : 0) / 16 + 1.5, 6.5, 15);
    const c = scene.place;
    const mv = p.move;
    const firstName = [...p.features].sort((x, y) => Math.hypot(x.x - c.x, x.z - c.z) - Math.hypot(y.x - c.x, y.z - c.z))[0]?.name;
    const wide = (a: number, bb: number, seconds: number): CutShot => {
      const dist = clamp(R * 2.4, 700, 2600), pitch = R > 900 ? 24 : 20, sweep = 12 * turn;
      const ty = g.heightAt(c.x, c.z);
      return { kind: 'wide', a, b: bb, seconds, label: firstName ? `Общий план · ${firstName}` : 'Общий план', lead: a,
        pose: (_m, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), bear = (across + sweep * (s - 0.5)) * D2R, e = pitch * D2R, d = dist * (1.04 - 0.1 * s);
          return { eye: V(c.x - Math.sin(bear) * d * Math.cos(e), ty + d * Math.sin(e), c.z + Math.cos(bear) * d * Math.cos(e)), at: V(c.x, ty, c.z), fov: 42 };
        } };
    };
    /* who holds or attacks at this phase, and what he looks at */
    const mid = (a: number, bb: number): number => (a + bb) / 2;
    const eyeShot = (a: number, bb: number, seconds: number): CutShot | null => {
      const m = mid(a, bb), here = this.unitsAt(m).filter((x) => !x.stale);
      let who: UnitAt | undefined, target: (mm: number) => { x: number; z: number };
      if (mv) {
        /* the men the attack comes at: the other side's nearest to its end, holding there if any */
        const to = g.toLocal(mv.to.lat, mv.to.lng);
        const them = here.filter((x) => x.u.side !== mv.unit.side).map((x) => ({ x, d: Math.hypot(g.toLocal(x.lat, x.lng).x - to.x, g.toLocal(x.lat, x.lng).z - to.z) }))
          .filter((y) => y.d < 900).sort((y, z) => y.d + (y.x.state === 'defending' ? 0 : 250) - z.d - (z.x.state === 'defending' ? 0 : 250));
        who = them[0]?.x;
        target = (mm) => this.unitPos(mv.unit.id, mm) ?? to;
      } else {
        const off = (x: UnitAt): number => { const l = g.toLocal(x.lat, x.lng); return Math.hypot(l.x - c.x, l.z - c.z); };
        const mine = p.units.map((u) => here.find((x) => x.u.id === u.id)).filter((x): x is UnitAt => !!x && off(x) < 900)
          .sort((y, z) => (y.state === 'defending' ? 0 : 1) - (z.state === 'defending' ? 0 : 1) || off(y) - off(z));
        const nearest = here.filter((x) => (x.state === 'defending' || x.state === 'attacking') && off(x) < 800).sort((y, z) => off(y) - off(z));
        who = mine[0] ?? nearest[0];
        if (!who) return null;
        const w = who, wp = g.toLocal(w.lat, w.lng);
        const foe = here.filter((x) => x.u.side !== w.u.side).map((x) => g.toLocal(x.lat, x.lng)).sort((y, z) => Math.hypot(y.x - wp.x, y.z - wp.z) - Math.hypot(z.x - wp.x, z.z - wp.z))[0];
        const fixed = foe && Math.hypot(foe.x - wp.x, foe.z - wp.z) < 3500 ? foe : c;
        target = () => fixed;
      }
      if (!who) return null;
      const w = who, wp = g.toLocal(w.lat, w.lng), t0 = target(a), t1 = target(bb);
      /* the eye: inside the work the unit holds, behind the face that looks at the enemy; else behind or beside its first line */
      const work = this.works.find((k) => Math.hypot(k.x - wp.x, k.z - wp.z) < 320 && k.trace);
      const cands: { x: number; z: number; h: number; work?: boolean }[] = [];
      if (work?.trace) {
        const T = work.trace, cx = T.reduce((n, q) => n + q.x, 0) / T.length, cz = T.reduce((n, q) => n + q.z, 0) / T.length;
        for (let k = 0; k < T.length - 1; k++) {
          const A = T[k]!, B = T[k + 1]!, len = Math.hypot(B.x - A.x, B.z - A.z);
          if (len < 8) continue;
          let nx = -(B.z - A.z) / len, nz = (B.x - A.x) / len;
          const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2;
          if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
          const tx = t0.x - mx, tz = t0.z - mz, tl = Math.hypot(tx, tz) || 1;
          if ((nx * tx + nz * tz) / tl > 0.35) cands.push({ x: mx - nx * 12, z: mz - nz * 12, h: 3.0, work: true });
        }
      }
      {
        const fx = t0.x - wp.x, fz = t0.z - wp.z, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl;
        for (const [back, side] of [[38, 46], [38, -46], [60, 0], [24, 150], [24, -150], [-30, 70], [-30, -70]] as const)
          cands.push({ x: wp.x - ux * back - uz * side, z: wp.z - uz * back + ux * side, h: w.u.arm === 'cavalry' || w.u.arm === 'cossacks' ? 2.5 : 1.7 });
      }
      const pick = this.choose(cands, t0, m);
      if (!pick) return null;
      const label = `С высоты глаз · ${short(w.u.name)}`;
      /* an attack is watched at its own column: the battalion of its first line nearest the eye */
      let aimSlot = 0;
      if (mv) {
        const from = g.toLocal(mv.from.lat, mv.from.lng), to = g.toLocal(mv.to.lat, mv.to.lng), L = Math.hypot(to.x - from.x, to.z - from.z) || 1;
        const rx = -(to.z - from.z) / L, rz = (to.x - from.x) / L, mid0 = target(m);
        aimSlot = [...this.slots(mv.unit.id)].sort((p1, p2) => Math.hypot(mid0.x + rx * p1 - pick.x, mid0.z + rz * p1 - pick.z) - Math.hypot(mid0.x + rx * p2 - pick.x, mid0.z + rz * p2 - pick.z))[0] ?? 0;
        const base = target;
        target = (mm) => { const q = base(mm); return { x: q.x + rx * aimSlot, z: q.z + rz * aimSlot }; };
      }
      return { kind: 'eye', a, b: bb, seconds, label, lead: a,
        pose: (mm, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), tg = mv ? target(mm) : { x: t0.x + (t1.x - t0.x) * s, z: t0.z + (t1.z - t0.z) * s };
          const ey = g.heightAt(pick.x, pick.z) + pick.h, d = Math.hypot(tg.x - pick.x, tg.z - pick.z);
          /* the lens: a man's eye on a near column, a little longer on a far one */
          return { eye: V(pick.x, ey, pick.z), at: V(tg.x, g.heightAt(tg.x, tg.z) + 1, tg.z), fov: clamp(26 + d / 40, 30, 40) };
        } };
    };
    const track = (a: number, bb: number, seconds: number): CutShot | null => {
      if (!mv) return null;
      const from = g.toLocal(mv.from.lat, mv.from.lng), to = g.toLocal(mv.to.lat, mv.to.lng);
      const len = Math.hypot(to.x - from.x, to.z - from.z) || 1, dx = (to.x - from.x) / len, dz = (to.z - from.z) / len;
      /* one column of the first line (a squadron, for the cavalry): the one nearest the unit's middle on the camera's side; the
         camera behind it and a little outside, low, looking past it at where it goes */
      const horse = mv.horse, back = horse ? 38 : 46, out = horse ? 34 : 18, ahead = horse ? 150 : 70;
      const at = this.unitPos(mv.unit.id, mv.e - 0.5) ?? to, slots = this.slots(mv.unit.id);
      const choice = (sg: number): { slot: number; cost: number } => {
        const mine = slots.filter((x) => x * sg >= -1).sort((x, y) => Math.abs(x) - Math.abs(y));
        const slot = mine[0] ?? slots[0] ?? 0, lat = slot + out * sg;
        const x = at.x - dx * back - dz * lat, z = at.z - dz * back + dx * lat;
        return { slot, cost: this.penalty(x, z, null, 2) + (sight(g, this.wood, x, z, 5, to.x, to.z, 2).visible ? 0 : 3) };
      };
      const right = choice(1), leftSide = choice(-1), sg = right.cost <= leftSide.cost ? 1 : -1, slot = (sg > 0 ? right : leftSide).slot, lat = slot + out * sg;
      const label = `${horse ? 'За конницей' : 'За колонной'} · ${short(mv.unit.name)}`;
      const focus: [number, number] = horse ? [mv.e - 1.4, Math.min(bb, mv.e + 0.3)] : [mv.e - 0.9, Math.min(bb, mv.e + 0.35)];
      return { kind: 'track', a, b: bb, seconds, label, lead: a, focus,
        pose: (mm, u) => {
          const q = this.unitPos(mv.unit.id, mm) ?? to, s = smoothstep(0, 1, clamp(u, 0, 1.25));
          const h = horse ? 6.5 - 2.5 * s : 6 - 2.6 * s;
          const ex = q.x - dx * back - dz * lat, ez = q.z - dz * back + dx * lat;
          const ax = q.x + dx * ahead - dz * slot, az = q.z + dz * ahead + dx * slot;
          return { eye: V(ex, g.heightAt(ex, ez) + h, ez), at: V(ax, g.heightAt(ax, az) - (horse ? 2 : 1.5), az), fov: 46 - 6 * s };
        } };
    };
    const hq = (a: number, bb: number, seconds: number): CutShot | null => {
      const m = mid(a, bb), chiefs = [...new Set(this.b.hq.map((q) => q.who))];
      const ok = (who: string): boolean => this.b.hq.some((q) => q.who === who && this.at(q.time, q.date) <= m + (p.hq.includes(who) ? 240 : 0));
      /* each commander's post: on the top of its rise, out of the trees by it, at the lowest height that sees the place over the
         relief and the woods (a man on the rise; a battery's platform; over the near stands of trees). A post that sees nothing
         of it gives no shot */
      const posts = chiefs.filter(ok).map((who) => {
        const q = this.hqOf(who, m)!, person = this.b.hq.find((r) => r.who === who)?.personId, mine = person ? this.peopleSide(person) : '';
        /* a phase that happens at the headquarters itself (an order, a proclamation): the commander looks at the other side */
        let aim = c;
        if (Math.hypot(c.x - q.x, c.z - q.z) < 500) {
          const foe = mine === this.sides.home ? this.sides.theirs : this.sides.ours, d = Math.hypot(foe.x - q.x, foe.z - q.z) || 1;
          aim = { x: q.x + ((foe.x - q.x) / d) * 1600, z: q.z + ((foe.z - q.z) / d) * 1600 };
        }
        const d0 = Math.hypot(aim.x - q.x, aim.z - q.z) || 1, ux = (aim.x - q.x) / d0, uz = (aim.z - q.z) / d0;
        const tree = (x: number, z: number): boolean => !!this.wood && this.wood(x, z) > 0.5;
        const shut = (): boolean => [0, 15, 30, 45, 60].some((r) => [-0.35, 0, 0.35].some((t) => tree(q.x + (ux * Math.cos(t) - uz * Math.sin(t)) * r, q.z + (uz * Math.cos(t) + ux * Math.sin(t)) * r)));
        for (let k = 0; k < 12 && shut(); k++) { q.x += ux * 10; q.z += uz * 10; }
        const up = [6, 14, 22, 32].find((h) => sight(g, this.wood, q.x, q.z, h, aim.x, aim.z, 4).visible);
        return { who, q, aim, up, other: !!mv && mine !== '' && mine !== mv.unit.side, named: p.hq.includes(who), d: d0 };
      }).filter((x) => x.up !== undefined)
        .sort((x, y) => Number(y.named) - Number(x.named) || x.up! - y.up! || Number(y.other) - Number(x.other) || x.d - y.d);
      const post = posts[0];
      if (!post) return null;
      const { q, aim, up } = post, L = Math.max(200, post.d);
      /* a field glass: about half a kilometre of the place across the frame */
      const fov0 = clamp((2 * Math.atan(Math.min(260, R * 0.45) / L)) / D2R, 8, 26);
      const lx = -(aim.z - q.z) / L, lz = (aim.x - q.x) / L, drift = R * 0.16 * turn;
      return { kind: 'hq', a, b: bb, seconds, label: `Со ставки · ${post.who}`, lead: a,
        pose: (_m, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), tx = aim.x + lx * drift * (s - 0.5), tz = aim.z + lz * drift * (s - 0.5);
          return { eye: V(q.x, g.heightAt(q.x, q.z) + up!, q.z), at: V(tx, g.heightAt(tx, tz) + 3, tz), fov: fov0 * (1.04 - 0.1 * s) };
        } };
    };

    const a = scene.a, bEnd = scene.b;
    if (mv) {
      /* the approach (wide, then the eye of the men it comes at), the last run tracked, then the headquarters */
      const t0 = Math.max(a, mv.e - TRACK), lead = t0 - a;
      if (lead >= 0.6) {
        const w = wide(a, a + lead * 0.4, read * 0.42), e = eyeShot(a + lead * 0.4, t0, Math.max(5, read * 0.58));
        if (e) out.push(w, e); else { w.b = t0; w.seconds = read; out.push(w); }
      } else if (lead >= 0.3) { const w = wide(a, t0, read * 0.6); out.push(w); }
      const tEnd = Math.min(bEnd, mv.e + 0.6);
      const h = bEnd - tEnd >= 0.5 ? hq(tEnd, bEnd, 5) : null;
      const tr = track(out.length ? t0 : a, h ? tEnd : bEnd, mv.horse ? 13 : 12)!;
      out.push(tr);
      if (h) out.push(h);
      return out;
    }
    /* no attack: the wide shot, then the eye and the headquarters as the reading allows — minutes in proportion to seconds */
    const span = bEnd - a;
    const probeE = eyeShot(a + span * 0.35, a + span * 0.7, 1), probeH = hq(a + span * 0.6, bEnd, 1);
    const kinds: ('wide' | 'eye' | 'hq')[] = ['wide'];
    if (probeE) kinds.push('eye');
    if (probeH && (read >= 12 || !probeE)) kinds.push('hq');
    const share = kinds.length === 1 ? [1] : kinds.length === 2 ? [0.48, 0.52] : [0.36, 0.32, 0.32];
    let m0 = a;
    kinds.forEach((k, i) => {
      const sec = Math.max(k === 'wide' ? 4.5 : 5, read * share[i]!), m1 = i === kinds.length - 1 ? bEnd : m0 + span * share[i]!;
      const s = k === 'wide' ? wide(m0, m1, sec) : k === 'eye' ? eyeShot(m0, m1, sec) : hq(m0, m1, sec);
      if (s) out.push(s); else if (out.length) { out[out.length - 1]!.b = m1; out[out.length - 1]!.seconds += sec; }
      m0 = m1;
    });
    return out;
  }
  private peopleSide(personId: string): string { return this.ix.people.get(personId)?.side ?? ''; }

  /** The best of a few places for an eye: open ground (no men, no wood, no house, off a rampart's crest) with the target in sight. */
  private choose<T extends { x: number; z: number; h: number; work?: boolean }>(cands: T[], target: { x: number; z: number }, m: number): T | null {
    const g = this.g, bodies = this.bodies?.(m * 60) ?? null;
    let best: T | null = null, low = Infinity;
    for (let i = 0; i < cands.length; i++) {
      const q = cands[i]!;
      if (!g.contains(q.x, q.z, 50)) continue;
      const s = sight(g, this.wood, q.x, q.z, q.h + 1, target.x, target.z, 2);
      /* in a work the eye stands over its own guns' crews: they do not bar it, the clearance lifts it over their heads */
      const near = bodies && q.work ? bodies.filter((b) => b.kind !== 'gun' && b.kind !== 'crew') : bodies;
      const score = this.penalty(q.x, q.z, near, q.work ? 3 : q.h) + (s.visible ? 0 : s.at < 120 ? 6 : 2.5) + i * 0.01;
      if (score < low) { low = score; best = q; }
    }
    return best;
  }
  /** what is wrong with an eye at a place: a body of men on it, a wood, a village, an earthwork's crest */
  private penalty(x: number, z: number, bodies: Body[] | null, h: number): number {
    let p = 0;
    if (this.wood && this.wood(x, z) > 0.45) p += 4;
    for (const y of this.yards) if (this.inYard(y, x, z, 20)) p += 3;
    for (const w of this.works) if (this.workDistance(w, x, z) < 4 && h < 2) p += 2;
    if (bodies) for (const q of bodies) if (bodyDistance(q, x, z) < 6) { p += 5; break; }
    return p;
  }
  private inYard(y: Yard, x: number, z: number, pad: number): boolean {
    const dx = x - y.x, dz = z - y.z, along = dx * y.ax + dz * y.az, across = -dx * y.az + dz * y.ax;
    return Math.abs(along) < y.along + pad && Math.abs(across) < y.across + pad;
  }
  private workDistance(w: Work, x: number, z: number): number {
    if (!w.trace) return Math.max(0, Math.hypot(x - w.x, z - w.z) - 60);
    let d = Infinity;
    for (let k = 0; k < w.trace.length - 1; k++) d = Math.min(d, segDist(x, z, w.trace[k]!.x, w.trace[k]!.z, w.trace[k + 1]!.x, w.trace[k + 1]!.z));
    return d;
  }

  /** How high above the ground the eye must keep at a place: over a rampart, over the roofs, over the men's heads. */
  /** the ground, a work's bank, a village house or its church */
  protected override blocked(x: number, y: number, z: number): boolean {
    const gy = this.g.heightAt(x, z);
    if (y < gy + 1) return true;
    for (const w of this.works) if (y < gy + 3.2 && this.workDistance(w, x, z) < 1.5) return true;
    for (const q of this.yards) {
      const dx = x - q.x, dz = z - q.z;
      if (Math.abs(dx * q.ax + dz * q.az) < q.along && Math.abs(-dx * q.az + dz * q.ax) < q.across && y < gy + 8) return true;
      if (q.church && Math.hypot(dx, dz) < 9 && y < gy + 28) return true;
    }
    return false;
  }
  clearance(x: number, z: number, bodies: Body[] | null): number {
    let need = 1.2;
    for (const w of this.works) { const d = this.workDistance(w, x, z); if (d < 24) need = Math.max(need, 3.7 - 2.5 * smoothstep(10, 24, d)); }
    for (const y of this.yards) {
      const dx = x - y.x, dz = z - y.z, along = Math.abs(dx * y.ax + dz * y.az) - y.along, across = Math.abs(-dx * y.az + dz * y.ax) - y.across;
      const d = Math.hypot(Math.max(along, 0), Math.max(across, 0));
      if (d < 40) need = Math.max(need, 8.5 - 7.3 * smoothstep(8, 40, d));
      if (y.church) { const r = Math.hypot(dx, dz); if (r < 70) need = Math.max(need, 30 - 21.5 * smoothstep(32, 70, r)); }
    }
    if (bodies) for (const q of bodies) {
      if (Math.abs(x - q.x) > 400 || Math.abs(z - q.z) > 400) continue;
      const d = bodyDistance(q, x, z);
      if (d < 12) need = Math.max(need, q.top + 1.1 - (q.top - 0.1) * smoothstep(3, 12, d));
    }
    return need;
  }

}

/** A flight between two poses: the eye on a curve that rises with the distance it crosses, the aim and the lens eased. */
export function fly(a: Pose, b: Pose, e: number): Pose {
  const d = Math.hypot(b.eye.x - a.eye.x, b.eye.z - a.eye.z), lift = Math.min(900, d * 0.22) + Math.min(40, d * 0.05);
  const k = 1 - e;
  /* a cubic Bézier: from a, up by the lift over both ends, down onto b */
  const bez = (p0: number, p1: number, p2: number, p3: number): number => k * k * k * p0 + 3 * k * k * e * p1 + 3 * k * e * e * p2 + e * e * e * p3;
  const ay = a.eye.y, by = b.eye.y, top = Math.max(ay, by) + lift;
  return {
    eye: V(a.eye.x + (b.eye.x - a.eye.x) * e, bez(ay, top, top, by), a.eye.z + (b.eye.z - a.eye.z) * e),
    at: V(a.at.x + (b.at.x - a.at.x) * e, a.at.y + (b.at.y - a.at.y) * e, a.at.z + (b.at.z - a.at.z) * e),
    fov: a.fov + (b.fov - a.fov) * e,
  };
}
