/* field3d/room/gait.ts — how a person of a 1:1 scene walks, turns and stands: a pure function of the clock (tested).

   The whole round of a walker is planned once: runs along the path with its corners rounded, stops with a turn on the spot, and every
   footfall of it. A foot is either planted — then it does not move over the ground at all, only the heel rises as the body leaves it —
   or it swings to its next place, leaving and meeting the ground at rest. The body rides over the feet: the pelvis sinks as far as the
   legs reach and leans over the bearing foot. The knees are found from the ankles in the shader (people.ts). Someone who stands shifts
   from foot to foot at a tempo of their own and now and then sets a foot anew. */

import type { Figure } from '../../types/sandbox';
import { ageOf, likenessOf } from './likeness';

/** the leg of a figure 1.7 m tall, metres: the height of the hip joint, the knee, the ankle; the ankle's distance from the middle */
export const LEG = { hip: 0.885, knee: 0.485, ankle: 0.075, hipX: 0.092, ankleX: 0.0782 } as const;
/** how far the ball of the foot lies before the ankle, and the heel behind it */
const BALL = 0.125, HEEL = 0.05;
const REACH = LEG.hip - LEG.ankle;
const PACE = 1.25, STEP = 0.62, EASE = 0.45, REST = 0.3;
/** a body turns no faster than this, radians a second (its mean; the turn eases in and out, so its peak is half as much again) */
const TURN = 2.6, BEND = 3.4;
const TAU = Math.PI * 2;

const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const smooth = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** the shortest way from one direction to another, −π..π */
export const angle = (a: number, b: number): number => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** 0..1 from a figure's name: its own tempo and habits, the same every visit */
export function habit(id: string, k = 0): number {
  let h = 2166136261 ^ k;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
/** the heading of someone who goes from a to b (they face −z at 0, as the figures are built) */
const bearing = (a: Spot, b: Spot): number => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));

/** How one walks: the pace and the step against the common ones, how far the toes turn out (rad), how much wider the feet are set (m), how
 *  high they are lifted, how far the arms swing, how much the body goes over from foot to foot. By the years, the build, the dress, what is
 *  carried — and by a habit of one's own; a reconstruction, the same at every visit (BOARD L-55). */
export interface Manner { pace: number; step: number; out: number; wide: number; lift: number; arms: number; sway: number }
const SKIRTED = /gown|dress-|woman|stola|court/, ROBED = /clergy|toga|kaftan/, MARCHED = /grenadier|soldier|guard|warrior|legion|chasseur|gunner|greatcoat|militia/;
/** the salt of the years in people.ts: whose hair is greyer steps slower */
const YEARS_SALT = 5988023;
export function mannerOf(fig: Pick<Figure, 'id' | 'dress' | 'pose'>): Manner {
  const h = (k: number): number => habit(fig.id, k) * 2 - 1, like = likenessOf(fig.id), dress = fig.dress as string;
  const old = like ? clamp((ageOf(like) - 30) / 45) : MARCHED.test(dress) ? 0 : clamp((habit(fig.id, YEARS_SALT) - 0.45) / 0.55) * 0.75, stout = like ? like.stout : 0.25 + 0.25 * h(71), skirt = SKIRTED.test(dress), march = MARCHED.test(dress), load = fig.pose === 'carry';
  const free = march ? 0.5 : 1;
  return {
    pace: clamp((1 + 0.08 * free * h(1)) * (1 - 0.26 * old) * (skirt ? 0.95 : 1) * (load ? 0.88 : 1) * (march ? 1.03 : 1), 0.62, 1.12),
    step: clamp((1 + 0.08 * free * h(72)) * (1 - 0.2 * old) * (skirt ? 0.89 : ROBED.test(dress) ? 0.94 : 1) * (load ? 0.93 : 1) * (march ? 1.04 : 1), 0.7, 1.12),
    out: clamp(0.1 + 0.06 * free * h(73) + 0.07 * stout + 0.05 * old - (skirt ? 0.04 : 0), 0.02, 0.28),
    wide: 0.004 + 0.012 * stout + 0.012 * old + (load ? 0.008 : 0) - (skirt ? 0.008 : 0),
    lift: clamp((1 + 0.22 * h(74)) * (1 - 0.35 * old), 0.6, 1.25),
    arms: clamp((0.92 + 0.2 * free * h(75)) * (1 - 0.3 * old) * (skirt ? 0.85 : 1), 0.45, 1.1),
    sway: 1 + 0.5 * stout + 0.35 * old + 0.25 * h(76),
  };
}

type Spot = [number, number];
interface Sample { x: number; z: number; yaw: number; s: number }
interface Span { t0: number; t1: number; at?: Sample; to?: number; /** getting up from a chair or sitting down on it: the body goes over the feet or back from them to this place */ on?: Spot; up?: boolean; line?: Sample[]; v?: number; ease?: number }
interface Footfall { t0: number; t1: number; x0: number; z0: number; yaw0: number; x: number; z: number; yaw: number; lift: number; off: number; strike: number }
interface Plan { period: number; spans: Span[]; feet: [Footfall[], Footfall[]]; manner: Manner; marks?: Mark[]; late?: number; /** when they are out of the room (seconds of the round) */ outs?: Spot[]; /** how low they are, one change after another (schema 2.35) */ lows?: { first: Low; turns: { t0: number; t1: number; from: Low; to: Low }[] }; near?: { t: number; before: number; after: number; k: number } }

/** a run of the path as a line of samples with its corners rounded */
function lineOf(pts: Spot[], bends: ([Spot, Spot] | null)[]): Sample[] {
  const out: Sample[] = [];
  const put = (x: number, z: number, yaw: number) => {
    const p = out[out.length - 1];
    out.push({ x, z, yaw: p ? p.yaw + angle(p.yaw, yaw) : yaw, s: p ? p.s + Math.hypot(x - p.x, z - p.z) : 0 });
  };
  put(...pts[0]!, bearing(pts[0]!, pts[1]!));
  for (let i = 1; i < pts.length - 1; i++) {
    const c = pts[i]!, [a, b] = bends[i]!;
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, v = 1 - u;
      put(v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1],
        Math.atan2(-(v * (c[0] - a[0]) + u * (b[0] - c[0])), -(v * (c[1] - a[1]) + u * (b[1] - c[1]))));
    }
  }
  const n = pts.length - 1;
  put(...pts[n]!, bearing(pts[n - 1]!, pts[n]!));
  return out;
}

/** where a corner may be rounded at a walk: the points where the curve leaves and joins the legs; null — stop and turn there */
function bendOf(a: Spot, c: Spot, b: Spot, pace: number): [Spot, Spot] | null {
  const la = Math.hypot(c[0] - a[0], c[1] - a[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]), r = Math.min(0.7, 0.45 * la, 0.45 * lb);
  const p: Spot = [c[0] + ((a[0] - c[0]) * r) / la, c[1] + ((a[1] - c[1]) * r) / la], q: Spot = [c[0] + ((b[0] - c[0]) * r) / lb, c[1] + ((b[1] - c[1]) * r) / lb];
  const line = lineOf([a, c, b], [null, [p, q], null]);
  for (let i = 1; i < line.length; i++) {
    const ds = line[i]!.s - line[i - 1]!.s;
    if (Math.abs(line[i]!.yaw - line[i - 1]!.yaw) * pace > BEND * ds + 1e-3) return null;
  }
  return [p, q];
}

function along(line: Sample[], s: number): Sample {
  let lo = 0, hi = line.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (line[m]!.s <= s) lo = m; else hi = m; }
  const a = line[lo]!, b = line[hi]!, k = b.s > a.s ? clamp((s - a.s) / (b.s - a.s)) : 1;
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw + (b.yaw - a.yaw) * k, s };
}
/** the way gone in a run by its second: the pace grows and dies away over `ease` seconds */
function gone(u: number, T: number, v: number, ease: number): number {
  const ramp = (x: number) => { const k = x / ease; return v * ease * (k * k * k - (k * k * k * k) / 2); };
  if (u <= 0) return 0;
  if (u < ease) return ramp(u);
  if (u <= T - ease) return v * (u - ease / 2);
  return v * (T - ease) - ramp(Math.max(0, T - u));
}
const speed = (u: number, T: number, ease: number): number => smooth(Math.min(u, T - u) / ease);

/** the place of a foot's ankle on the ground for a body at a sample: `side` −1 left, 1 right; the toes a little outward */
function footAt(p: Sample, side: number, k: number, out = 0, toes = 0.1): [number, number, number] {
  const w = side * (LEG.ankleX * k + out);
  return [p.x + Math.cos(p.yaw) * w, p.z - Math.sin(p.yaw) * w, p.yaw - side * toes];
}
/** how far the heel has risen when the body has gone `behind` metres past a planted foot */
const heelUp = (behind: number, k: number): number => 0.62 * smooth((behind / k - 0.1) / 0.36);

type Low = 'up' | 'sit' | 'kneel';
/** whether a story lets them down and up again */
export const risesOf = (fig: Figure): boolean => !!fig.part?.beats.some((b) => b.low);
const lowOf = (fig: Figure): Low => (fig.pose === 'sit' ? 'sit' : fig.does?.[0]?.act === 'kneel' ? 'kneel' : 'up');
/** how long it takes to get up or down (s); how far before the seat the feet of one who sits stand (m of a figure 1.7 m tall) */
export const LOWER = { sit: 1.7, kneel: 2.3 }, FORE = 0.28;
/** the share of the way over the feet and of the way down at a share `w` of getting up: the body leans over its feet first, then the legs lift it */
export const over = (w: number): number => smooth(w / 0.72), lift = (w: number): number => smooth((w - 0.22) / 0.78);

/** the second a beat begins, the second they are there, the second it gives way to the next */
interface Mark { beat: number; set: number; there: number; to: number }
function build(fig: Figure, k: number, homeward = 0): Plan {
  const manner = mannerOf(fig), pace = PACE * manner.pace, stride = STEP * manner.step * k, foot = (p: Sample, f: number): [number, number, number] => footAt(p, f, k, manner.wide * k, manner.out);
  const all: Spot[] = [];
  for (const p of [fig.at, ...(fig.path ?? [])] as Spot[]) { const q = all[all.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02) all.push([p[0], p[1]]); }
  const spans: Span[] = [], feet: [Footfall[], Footfall[]] = [[], []];
  let t = 0, lead = habit(fig.id, 2) < 0.5 ? 0 : 1;
  const side = (f: number) => (f ? 1 : -1);
  const at: [number, number, number][] = [];
  const fall = (f: number, t0: number, t1: number, to: [number, number, number], lift: number, strike: number, off: number) => {
    const p = at[f]!, yaw = p[2] + angle(p[2], to[2]);
    feet[f]!.push({ t0, t1, x0: p[0], z0: p[1], yaw0: p[2], x: to[0], z: to[1], yaw, lift, strike, off });
    at[f] = [to[0], to[1], yaw];
  };
  const rest = (p: Sample, T: number) => { spans.push({ t0: t, t1: t + T, at: p }); t += T; };
  const turn = (p: Sample, to: number): Sample => {
    let d = angle(p.yaw, to);
    if (Math.abs(Math.abs(d) - Math.PI) < 1e-3) d = habit(fig.id, 3) < 0.5 ? Math.PI : -Math.PI;
    if (Math.abs(d) < 0.02) return { ...p, yaw: p.yaw + d };
    const T = Math.max(0.5, Math.abs(d) / TURN), n = Math.max(1, Math.ceil(Math.abs(d) / 1.05)), one = T / (n + 1);
    /* the foot on the side of the turn opens it, the other follows; the last pair stands square to the new way */
    let f = d > 0 ? 0 : 1;
    for (let i = 1; i <= n + 1; i++) {
      const q = { ...p, yaw: p.yaw + d * Math.min(1, i / n) };
      fall(f, t + (i - 1) * one + (i > 1 ? 0.06 * one : 0), t + i * one, foot(q, side(f)), 0.035 * k, 0, 0);
      f = 1 - f;
    }
    spans.push({ t0: t, t1: t + T, at: p, to: p.yaw + d });
    t += T;
    return { ...p, yaw: p.yaw + d };
  };
  const run = (line: Sample[]): Sample => {
    const D = line[line.length - 1]!.s, v = Math.min(pace, D / (EASE * 1.2)), T = D / v + EASE, t0 = t;
    const when = (s: number) => { let a = 0, b = T; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (gone(m, T, v, EASE) < s) a = m; else b = m; } return (a + b) / 2; };
    const n = Math.max(1, Math.ceil(D / stride - 0.2)), one = D / n;
    let before = 0;
    for (let i = 1; i <= n + 1; i++) {
      /* a foot lands when the body is midway between it and the other; the last one closes up beside it */
      const land = i <= n ? when((i - 0.5) * one) : T, up = i === 1 ? 0 : before + 0.2 * (land - before);
      const long = i === 1 || i === n + 1 ? 0.5 : 1, back = i === 1 ? 0 : gone(up, T, v, EASE) - Math.max(0, i - 2) * one;
      fall(lead, t0 + up, t0 + land, foot(along(line, Math.min(D, i * one)), side(lead)), (0.03 + 0.03 * long) * manner.lift * k, i > n ? 0 : 0.24 * long * Math.min(1, one / stride), heelUp(back, k));
      before = land; lead = 1 - lead;
    }
    spans.push({ t0, t1: t0 + T, line, v, ease: EASE });
    t += T;
    return { ...along(line, D) };
  };
  /* H-25: a part in a small story: every beat sets off at its own second of the story, walks its way, turns to whom it concerns and waits */
  if (fig.part) {
    const home = ((fig.turn ?? 0) * Math.PI) / 180, marks: Mark[] = [], outs: Spot[] = [];
    let here: Sample = { x: fig.at[0], z: fig.at[1], yaw: home, s: 0 }, late = 0;
    const rises = risesOf(fig), first = rises ? lowOf(fig) : 'up', turns: NonNullable<Plan['lows']>['turns'] = [];
    let low: Low = first;
    const before = (p: Sample, by: number): Sample => ({ ...p, x: p.x - Math.sin(p.yaw) * by * k, z: p.z - Math.cos(p.yaw) * by * k });
    const lower = (to: Low): void => {
      if (to === low) return;
      if (to !== 'up' && low !== 'up') lower('up');
      const by = low === 'sit' ? FORE : to === 'sit' ? -FORE : 0, next = before(here, by), T = LOWER[to === 'up' ? (low as 'sit' | 'kneel') : to];
      spans.push({ t0: t, t1: t + T, at: here, ...(by ? { on: [next.x, next.z] as Spot, up: by > 0 } : {}) }); turns.push({ t0: t, t1: t + T, from: low, to });
      t += T; here = next; low = to;
    };
    { const p = first === 'sit' ? before(here, FORE) : here; at[0] = foot(p, -1); at[1] = foot(p, 1); }
    const go = (way: Spot[]): void => {
      const bends = way.map((p, i) => (i && i < way.length - 1 ? bendOf(way[i - 1]!, p, way[i + 1]!, pace) : null));
      let from = 0;
      for (let i = 1; i < way.length; i++) if (i === way.length - 1 || !bends[i]) {
        here = turn(here, bearing(way[from]!, way[from + 1]!));
        const line = lineOf(way.slice(from, i + 1), bends.slice(from, i + 1)), turns = Math.round((here.yaw - line[0]!.yaw) / TAU) * TAU;
        here = run(line.map((q) => ({ ...q, yaw: q.yaw + turns })));
        rest(here, 0.12);
        from = i;
      }
    };
    const until = (when: number): void => { if (when > t) rest(here, when - t); else late = Math.max(late, t - when); };
    fig.part.beats.forEach((b, i) => {
      until(b.t);
      const set = t;
      const want = b.low ?? low;
      if (low !== 'up' && (b.by?.length || want !== low)) lower('up');
      if (b.by?.length) go([[here.x, here.z], ...b.by]);
      if (b.face && low === 'up') here = turn(here, bearing([here.x, here.z], b.face));
      lower(want);
      if (marks.length && marks[marks.length - 1]!.to < 0) marks[marks.length - 1]!.to = set;
      marks.push({ beat: i, set, there: t, to: -1 });
      /* 2.33: out of the door, and in again from where the next beat finds them: nobody sees the way between */
      if (b.away) { outs.push([t, fig.part!.beats[i + 1]?.t ?? fig.part!.round]); rest(here, FADE); here = { ...here, x: b.away[0], z: b.away[1] };
        if (i === fig.part!.beats.length - 1) here.yaw = home; for (const f of [0, 1]) fall(f, t, t, foot(here, side(f)), 0, 0, 0); }
    });
    /* the last doing lasts until it is time to go home: how long the way takes is known from the first reckoning */
    if (homeward) rest(here, Math.max(0, fig.part.round - homeward - t));
    const off = t;
    const seat: Sample = { x: fig.at[0], z: fig.at[1], yaw: home, s: 0 }, away = Math.hypot(here.x - fig.at[0], here.z - fig.at[1]) > 0.02;
    if (low !== 'up' && (away || low !== first)) lower('up');
    const door = first === 'sit' && low === 'up' ? before(seat, FORE) : seat;
    if (low === 'up') { if (Math.hypot(here.x - door.x, here.z - door.z) > 0.02) go([[here.x, here.z], [door.x, door.z]]); here = turn(here, home); }
    lower(first);
    if (!homeward && t < fig.part.round) return build(fig, k, t - off + 0.05);
    until(fig.part.round);
    marks[marks.length - 1]!.to = homeward ? off : marks[marks.length - 1]!.there;
    return { period: Math.max(t, fig.part.round), spans, feet, manner, marks, late, ...(outs.length ? { outs } : {}), ...(rises ? { lows: { first, turns } } : {}) };
  }
  if (all.length < 2) return { period: 1, spans: [{ t0: 0, t1: 1, at: { x: fig.at[0], z: fig.at[1], yaw: ((fig.turn ?? 0) * Math.PI) / 180, s: 0 } }], feet, manner };
  let here: Sample = { x: all[0]![0], z: all[0]![1], yaw: bearing(all[0]!, all[1]!), s: 0 };
  at[0] = foot(here, -1); at[1] = foot(here, 1);
  for (const way of [all, [...all].reverse()]) {
    let from = 0;
    const bends = way.map((p, i) => (i && i < way.length - 1 ? bendOf(way[i - 1]!, p, way[i + 1]!, pace) : null));
    for (let i = 1; i < way.length; i++) if (i === way.length - 1 || !bends[i]) {
      here = turn(here, bearing(way[from]!, way[from + 1]!));
      if (spans.length) rest(here, 0.08);
      const line = lineOf(way.slice(from, i + 1), bends.slice(from, i + 1)), shift = here.yaw - line[0]!.yaw;
      const turns = Math.round(shift / TAU) * TAU;      // the headings go on from the last one, without a jump of a whole turn
      here = run(line.map((q) => ({ ...q, yaw: q.yaw + turns })));
      rest(here, i === way.length - 1 ? REST : 0.1);
      from = i;
    }
  }
  /* back at the start: turned to set off again, so the round closes on itself */
  here = turn(here, bearing(all[0]!, all[1]!));
  rest(here, 0.1);
  return { period: t, spans, feet, manner };
}

/** someone who stands: now and then a foot is set a little aside, and later set back; a sentry less than a man at leisure */
function standing(fig: Figure, k: number, strict: boolean): Plan {
  const h = (i: number) => habit(fig.id, i), T = 11 + 9 * h(4), p: Sample = { x: fig.at[0], z: fig.at[1], yaw: ((fig.turn ?? 0) * Math.PI) / 180, s: 0 };
  const f = h(5) < 0.5 ? 0 : 1, sd = f ? 1 : -1, t0 = T * (0.1 + 0.2 * h(6)), t1 = T * (0.55 + 0.2 * h(7)), far = (strict ? 0.025 : 0.05 + 0.05 * h(8)) * k;
  const home = footAt(p, sd, k), away = footAt(p, sd, k, far), fwd = strict ? 0 : (h(9) - 0.35) * 0.12 * k;
  away[0] -= Math.sin(p.yaw) * fwd; away[1] -= Math.cos(p.yaw) * fwd; away[2] -= sd * (strict ? 0.05 : 0.25 * h(10));
  const other = footAt(p, -sd, k), feet: [Footfall[], Footfall[]] = [[], []];
  const go = (a: number[], b: number[], at: number): Footfall => ({ t0: at, t1: at + 0.42, x0: a[0]!, z0: a[1]!, yaw0: a[2]!, x: b[0]!, z: b[1]!, yaw: b[2]!, lift: 0.03 * k, off: 0, strike: 0 });
  feet[f] = [go(home, away, t0), go(away, home, t1)];
  feet[1 - f] = [{ ...go(other, other, 0), t1: 0, lift: 0 }];
  return { period: T, spans: [{ t0: 0, t1: T, at: p }], feet, manner: mannerOf(fig) };
}

const plans = new WeakMap<Figure, Plan>();
const scaleOf = (fig: Figure): number => clamp(fig.height ?? 1.68, 1.0, 1.9) / 1.7;
const goes = (fig: Figure): boolean => !!fig.part || (!!fig.path?.length && (fig.pose === 'walk' || fig.pose === 'carry'));
function planOf(fig: Figure): Plan {
  let p = plans.get(fig);
  if (!p) plans.set(fig, p = goes(fig) ? build(fig, scaleOf(fig)) : standing(fig, scaleOf(fig), /grenadier|soldier|guard|warrior|legion/.test(fig.dress)));
  return p;
}
/* those of one story keep one clock */
const clockOf = (fig: Figure, plan: Plan, t: number): number => (((t + (fig.part ? 0 : fig.id.length * 1.7)) % plan.period) + plan.period) % plan.period;
/** H-25: which of their doings one who has a part in a story is at in the second `t`, how long it has gone on and how long it still has; null — on the
 *  way or between two */
export function beatAt(fig: Figure, t: number): { does: number; since: number; left: number; held?: { before: boolean; after: boolean } } | null {
  if (!fig.part) return null;
  const plan = planOf(fig), u = clockOf(fig, plan, t), marks = plan.marks!, i = marks.findIndex((q) => u >= q.set && u < q.to), m = marks[i];
  if (!m) return null;
  const does = fig.part.beats[m.beat]!.does, d = does === undefined ? undefined : fig.does?.[does], act = d?.act;
  if (does === undefined || !act) return null;
  /* A-37: a thing held is held on the way too (one goes to the muzzle with the sponge in hand, not empty-handed), and it does not shrink to nothing
     and grow again between two beats that hold the same thing, nor at the turn of the round: it is in the hand from the first moment */
  const holding = act === 'hold' && !!d.holds, same = (q: Mark | undefined): boolean => { const o = q && fig.part!.beats[q.beat]!.does; const e = o === undefined ? undefined : fig.does?.[o]; return !!e && e.act === act && e.holds === d.holds; };
  const from = act === 'walk' || act === 'carry' || act === 'carry-two' || holding ? m.set : m.there;
  if (u < from) return null;
  return { does, since: u - from, left: m.to - u, ...(holding ? { held: { before: same(marks[(i - 1 + marks.length) % marks.length]), after: same(marks[(i + 1) % marks.length]) } } : {}) };
}
/** H-25: how long the hat has been in the hand of one who stands bareheaded before someone in a story, and how long it still will be */
export function bareAt(fig: Figure, t: number): { since: number; left: number } | null {
  if (!fig.part?.beats.some((b) => b.bare)) return null;
  const plan = planOf(fig), u = clockOf(fig, plan, t), bare = plan.marks!.filter((m) => fig.part!.beats[m.beat]!.bare);
  if (!bare.length || u < bare[0]!.there || u >= bare[bare.length - 1]!.to) return null;
  return { since: u - bare[0]!.there, left: bare[bare.length - 1]!.to - u };
}
/** by how many seconds a part is behind its own story (0: everyone is in time) */
export const lateOf = (fig: Figure): number => planOf(fig).late ?? 0;

/** One of a crowd is no figure of the scene's record: where it stands and faces at a second is told by its company (company.ts). */
export const stands = new WeakMap<Figure, (t: number) => { x: number; z: number; heading: number; walking: number }>();

/** One who makes way (heed.ts says who, where to and when): moved on the ground from one place to another (m in the scene, from the figure's own
 *  place), `u` seconds since it was decided. Each foot goes in strides of its own, one bears while the other goes, the body over them: a step, never a
 *  slide. Without `spans` the foot on that side goes first and the other follows. */
export interface Shift { x: number; z: number }
type Stride = readonly [number, number];
type Strides = readonly [readonly Stride[], readonly Stride[]];
export interface Aside { from: Shift; to: Shift; u: number; spans?: Strides }
export const ASIDE_LASTS = 1.02;
const LEADS: readonly Stride[] = [[0.04, 0.48]], FOLLOWS: readonly Stride[] = [[0.54, 0.98]], HOME: Shift = { x: 0, z: 0 };
export function sidesteps({ from, to, u, spans }: Aside, heading: number, k = 1): { body: Shift; feet: [Shift & { lift: number; air: number }, Shift & { lift: number; air: number }] } {
  const dx = to.x - from.x, dz = to.z - from.z, far = Math.hypot(dx, dz), right = Math.cos(heading) * dx - Math.sin(heading) * dz > 0, [l, r] = spans ?? (right ? [FOLLOWS, LEADS] : [LEADS, FOLLOWS]);
  const at = (e: number): Shift => ({ x: from.x + dx * e, z: from.z + dz * e }), a = Math.min(l[0]![0], r[0]![0]) - 0.04, b = Math.max(l[l.length - 1]![1], r[r.length - 1]![1]) + 0.04;
  const foot = (own: readonly Stride[]): Shift & { lift: number; air: number } => {
    let e = 0, up = 0;
    for (const s of own) { const w = clamp((u - s[0]) / (s[1] - s[0])); e += smooth(w) / own.length; if (far > 0.01) up += Math.sin(Math.PI * w) ** 2; }
    return { ...at(e), lift: Math.min(0.05, 0.016 + 0.1 * far) * k * up, air: up };
  };
  return { body: at(smooth((u - a) / (b - a))), feet: [foot(l), foot(r)] };
}
/** Who asks the figures to make way: by a figure's id, where to (m on the plan) and since when it may go back; null — nobody walks there. */
export const yielding: { of: ((id: string) => { dx: number; dz: number; back: number | null } | null) | null } = { of: null };
const going = new Map<string, Aside & { at: number; end: number }>();
/** The step a figure is in at the second `t`, or null when it is at its own place. A new one begins when the last is done and `when` finds the feet a
 *  moment and a place for it (null — not yet). */
export function giveWay(id: string, t: number, when: (from: Shift, to: Shift) => Strides | null | undefined): Aside | null {
  if (!yielding.of) { if (going.size) going.clear(); return null; }
  const asked = yielding.of(id);
  let g = going.get(id);
  if (!asked && !g) return null;
  if (g && t < g.at - 1) { going.delete(id); g = undefined; }
  if (!g || t >= g.end) {
    const from = g ? g.to : HOME, to = asked && asked.back === null ? { x: asked.dx, z: asked.dz } : HOME;
    if (Math.hypot(to.x - from.x, to.z - from.z) > 0.02) {
      const spans = when(from, to);
      if (spans !== null) going.set(id, (g = { from, to, at: t, u: 0, spans, end: t + (spans ? Math.max(...spans.flat().map((s) => s[1])) + 0.04 : ASIDE_LASTS) }));
    } else if (g && to === HOME) { going.delete(id); return null; }
  }
  return g ? { ...g, u: t - g.at } : null;
}
/** how far a figure is from its own place at a second near the present one: read only */
export function shiftAt(id: string, t: number, heading: number): Shift {
  const g = going.get(id);
  return g ? sidesteps({ ...g, u: t - g.at }, heading).body : HOME;
}
/** When the feet of a figure can step aside: one who stands — when both bear and will for a second; one who walks — as they leave the ground anyway,
 *  each foot in its next swing, or in two or three if the way is along the walk (a stride is only so long); at a halt like one who stands. Seconds from `t`. */
function spare(fig: Figure, t: number, from: Shift, to: Shift): Strides | null | undefined {
  const plan = planOf(fig), T = plan.period, u = clockOf(fig, plan, t);
  /* the next swing of a foot that begins `v` seconds from now or later */
  const next = (f: number, v: number): Stride => { let a = Infinity, b = Infinity; for (const s of plan.feet[f]!) if (s.t1 > s.t0) { const x = v + ((((s.t0 - u - v) % T) + T) % T); if (x < a) { a = x; b = x + s.t1 - s.t0; } } return [a, b]; };
  const first = next(0, 0)[0] < next(1, 0)[0] ? 0 : 1;
  if (next(first, 0)[0] > ASIDE_LASTS) return plan.feet.some((falls) => falls.some((s) => s.t0 < u && u < s.t1)) ? null : undefined;
  if (!goes(fig)) return null;
  const h = placeAt(fig, t).heading, dx = to.x - from.x, dz = to.z - from.z, along = Math.abs(Math.sin(h) * dx + Math.cos(h) * dz), across = Math.abs(Math.cos(h) * dx - Math.sin(h) * dz);
  const all: [Stride[], Stride[]] = [[], []];
  for (let n = 2 * Math.min(3, Math.max(1, Math.ceil((along + 0.55 * across) / 0.24))), f = first, v = 0; n > 0; n--, f = 1 - f) {
    const natural = next(f, v), own: Stride = [v + 0.05, v + 0.49], s = natural[0] > own[1] + 0.1 && next(1 - f, v)[0] > own[1] ? own : natural;
    all[f]!.push(s); v = s[1];
  }
  return all;
}
/** The figure of the record → the figure drawn (its name in the scene, its height): the walk is reckoned from the name, so a touch must ask the same one. */
export const drawnAs = new WeakMap<Figure, Figure>();
/** Where a figure is seen at `t`: its place, and the step it has taken out of the viewer's way. */
export function seenAt(fig: Figure, t: number): { x: number; z: number; heading: number; walking: number } {
  const f = drawnAs.get(fig) ?? fig, p = placeAt(f, t), s = shiftAt(f.id, t, p.heading);
  return { ...p, x: p.x + s.x, z: p.z + s.z };
}

/** The place, heading and walking (0 stands .. 1 at full pace) of a figure at `t` seconds: a walker goes round its loop and back,
 *  slowing before each end and turning there on the spot; the others stand where they are, turned as the scene says. */
/** how long one who goes out of the door, or comes in by it, takes to be lost to sight or seen (s) */
const FADE = 0.6, OUT = 1e5;
/** 2.33: how much of a figure is seen, 0 … 1: one who has gone out of the room in a story is not in it */
export function shownAt(fig: Figure, t: number): number {
  if (!fig.part) return 1;
  const plan = planOf(fig); if (!plan.outs) return 1;
  const u = clockOf(fig, plan, t);
  let k = 1;
  /* the round closes on itself: one who is out at its end and at its beginning is out all along */
  const first = plan.outs[0]![0] === 0, last = plan.outs[plan.outs.length - 1]![1] >= plan.period - 1e-6;
  for (const [a, b] of plan.outs) { if (u >= a && u < b) k = Math.min(k, a === 0 && last ? 0 : 1 - (u - a) / FADE); else if (u >= b) k = Math.min(k, (u - b) / FADE); }
  if (last && !first) k = Math.min(k, u / FADE);
  return clamp(k);
}
/** 2.35: how far down one is whom a story lets sit, kneel and get up: the share of sitting and of kneeling, 0 … 1 */
export function lowAt(fig: Figure, t: number): { sit: number; kneel: number } {
  const plan = planOf(fig), lows = plan.lows;
  if (!lows) return { sit: 0, kneel: 0 };
  const u = clockOf(fig, plan, t);
  let now: Low = lows.first;
  for (const m of lows.turns) {
    if (u < m.t0) break;
    if (u < m.t1) { const w = (u - m.t0) / (m.t1 - m.t0), down = m.to === 'up' ? m.from : m.to, k = m.to === 'up' ? 1 - lift(w) : 1 - lift(1 - w), kneel = m.to === 'up' ? 1 - w : w; return { sit: down === 'sit' ? k : 0, kneel: down === 'kneel' ? kneel : 0 }; }
    now = m.to;
  }
  return { sit: now === 'sit' ? 1 : 0, kneel: now === 'kneel' ? 1 : 0 };
}
export function placeAt(fig: Figure, t: number): { x: number; z: number; heading: number; walking: number } {
  const p = placed(fig, t);
  /* out of the room: out of everybody's reach, their eyes and their words too */
  return fig.part && shownAt(fig, t) <= 0 ? { ...p, x: p.x + OUT } : p;
}
function placed(fig: Figure, t: number): { x: number; z: number; heading: number; walking: number } {
  const own = stands.get(fig);
  if (own) return own(t);
  const plan = planOf(fig), u = clockOf(fig, plan, t), span = plan.spans.find((s) => u < s.t1) ?? plan.spans[plan.spans.length - 1]!;
  if (span.line) {
    const T = span.t1 - span.t0, p = along(span.line, gone(u - span.t0, T, span.v!, span.ease!));
    return { x: p.x, z: p.z, heading: p.yaw, walking: speed(u - span.t0, T, span.ease!) };
  }
  const p = span.at!;
  if (span.on) { const w = (u - span.t0) / (span.t1 - span.t0), e = span.up ? over(w) : 1 - over(1 - w); return { x: p.x + (span.on[0] - p.x) * e, z: p.z + (span.on[1] - p.z) * e, heading: p.yaw, walking: 0 }; }
  return { x: p.x, z: p.z, heading: span.to === undefined ? p.yaw : p.yaw + (span.to - p.yaw) * smooth((u - span.t0) / (span.t1 - span.t0)), walking: 0 };
}

/** How near a figure is to walking, 0 … 1: it grows within `before` seconds of a first step and is gone `after` seconds after the last, so
 *  that what the hands were at has time to end. */
export function nearWalk(fig: Figure, t: number, before = 0.9, after = 0.7): number {
  if (!goes(fig)) return 0;
  const plan = planOf(fig), had = plan.near;
  /* asked for several times in a frame: for each gesture of the hands */
  if (had && had.t === t && had.before === before && had.after === after) return had.k;
  const u = clockOf(fig, plan, t), T = plan.period;
  let near = 0;
  for (const s of plan.spans) if (s.line) {
    if (u >= s.t0 && u <= s.t1) { near = 1; break; }
    /* the round closes on itself: the first run comes after the last one, too */
    const to = u < s.t0 ? s.t0 - u : s.t0 + T - u, since = u > s.t1 ? u - s.t1 : u + T - s.t1;
    near = Math.max(near, 1 - to / before, 1 - since / after);
  }
  const k = smooth(near);
  plan.near = { t, before, after, k };
  return k;
}

/** a foot at a moment: where its sole lies flat (x, z) and its heading, how high it is carried, its pitch (heel up > 0, toes up < 0),
 *  and whether it bears */
export interface Foot { x: number; z: number; yaw: number; lift: number; pitch: number; planted: boolean; air: number }
export interface Gait {
  x: number; z: number; heading: number; walking: number;
  feet: [Foot, Foot];
  /** the ankles in the figure's own axes (metres), their pitch and yaw */
  ankles: [[number, number, number, number], [number, number, number, number]];
  yaws: [number, number];
  /** how far the pelvis sinks (m); the swing of the arms: 1 when the right foot is a whole step ahead */
  dip: number; swing: number;
}

/** Everything the shader needs of a figure's walk at a second. The body's place already leans over the bearing foot. `aside`: it makes way. */
export function gaitAt(fig: Figure, t: number, aside: Aside | null = giveWay(fig.id, t, (from, to) => spare(fig, t, from, to))): Gait {
  const plan = planOf(fig), k = scaleOf(fig), u = clockOf(fig, plan, t), way = placed(fig, t), off = aside && sidesteps(aside, way.heading, k), body = off ? { ...way, x: way.x + off.body.x, z: way.z + off.body.z } : way, cos = Math.cos(body.heading), sin = Math.sin(body.heading);
  const own = plan.feet.map((falls, f): Foot => {
    if (!falls.length) { const [x, z, yaw] = footAt({ x: way.x, z: way.z, yaw: way.heading, s: 0 }, f ? 1 : -1, k); return { x, z, yaw, lift: 0, pitch: 0, planted: true, air: 0 }; }
    let i = falls.length - 1;
    while (i >= 0 && falls[i]!.t0 > u) i--;
    const c = falls[i < 0 ? falls.length - 1 : i]!, since = i < 0 ? u + plan.period - c.t1 : u - c.t1;
    if (since < 0) {
      const w = (u - c.t0) / (c.t1 - c.t0), e = smooth(w), up = Math.sin(Math.PI * w);
      return { x: c.x0 + (c.x - c.x0) * e, z: c.z0 + (c.z - c.z0) * e, yaw: c.yaw0 + (c.yaw - c.yaw0) * e, lift: c.lift * up * up * (1.25 - 0.5 * w),
        pitch: c.off * (1 - smooth(w / 0.5)) - c.strike * smooth((w - 0.55) / 0.45), planted: false, air: up * up };
    }
    /* planted: the toes come down after the heel; the heel rises as the body leaves the foot behind (forward is −sin, −cos) */
    const behind = -(sin * (way.x - c.x) + cos * (way.z - c.z));
    return { x: c.x, z: c.z, yaw: c.yaw, lift: 0, pitch: heelUp(behind, k) - c.strike * (1 - smooth(since / 0.13)), planted: true, air: 0 };
  }) as [Foot, Foot];
  const feet = !off ? own : (own.map((p, f) => { const s = off.feet[f]!; return { ...p, x: p.x + s.x, z: p.z + s.z, lift: Math.max(p.lift, s.lift), planted: p.planted && s.air < 1e-6, air: Math.max(p.air, s.air) }; }) as [Foot, Foot]);
  /* over the bearing foot: a walker by the feet, one who stands slowly from one to the other */
  const slow = Math.sin(t * (0.24 + 0.16 * habit(fig.id, 11)) + 6.3 * habit(fig.id, 12)), lean = k * (0.02 * plan.manner.sway * (feet[0].air - feet[1].air) + (!goes(fig) ? 0.013 * slow : fig.part ? 0.013 * slow * (1 - nearWalk(fig, t)) : 0));
  const x = body.x + cos * lean, z = body.z - sin * lean;
  const ankles = feet.map((f): [number, number, number, number] => {
    /* the sole turns about the ball when the heel is up, about the heel when the toes are */
    const c = Math.cos(f.pitch), s = Math.sin(f.pitch), on = f.pitch >= 0 ? BALL * k : -HEEL * k;
    const fore = on - on * c + LEG.ankle * k * s, y = on * s + LEG.ankle * k * c + f.lift;
    const wx = f.x - Math.sin(f.yaw) * fore - x, wz = f.z - Math.cos(f.yaw) * fore - z;
    return [cos * wx - sin * wz, y, sin * wx + cos * wz, f.pitch];
  }) as Gait['ankles'];
  /* the pelvis as high as both legs let it: a soft greatest of what each asks for */
  const L = REACH * k * (0.9994 - 0.006 * body.walking), soft = 0.003 + 0.004 * body.walking;
  let sum = 1;
  for (const [i, a] of ankles.entries()) {
    const dx = a[0] - (i ? 1 : -1) * LEG.hipX * k, flat = Math.min(L * L * 0.9, dx * dx + a[2] * a[2]);
    sum += Math.exp((LEG.hip * k - a[1] - Math.sqrt(L * L - flat)) / soft);
  }
  return { x, z, heading: body.heading, walking: body.walking, feet, ankles, yaws: [angle(body.heading, feet[0].yaw), angle(body.heading, feet[1].yaw)],
    dip: soft * Math.log(sum), swing: plan.manner.arms * clamp((ankles[0][2] - ankles[1][2]) / (STEP * plan.manner.step * k), -1, 1) };
}
