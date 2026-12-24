/* field3d/room/company.ts — how the people of a crowd move and what they are to one another (BOARD L-55). The crowd of a 1:1 scene
   (throng.ts) has the bones and the hands of the living figures (skeleton.ts, poses.ts, acts.ts); here is what it does with them:
     · neighbours make a company of two to four: they turn to each other with their feet, one speaks, the others look at the speaker,
       and after a while they are silent and each stands in a way of their own;
     · whoever has a speaker or a person of history before them looks there, and there the talk is low and rare;
     · at a noise heads turn, the nearest first, each after a wait of its own: a wave, not a drill;
     · what a living figure of the scene does by the scene's source — crosses themselves, sings, warms the hands, claps — is taken up by a
       part of those about it;
     · a foot is set anew, people stamp in the frost, those behind rise on their toes to see over a shoulder.
   Everything is a function of the second: the bones of a soul at `t` are the same however the second was reached. Which of the crowd does
   what is ours, a reconstruction: a source names the crowd and the doings, not the man. */

import type { Act, Figure, Swell } from '../../types/sandbox';
import { WAYS } from './acts';
import { FORE, giveWay, habit, LEG, lift, LOWER, over as overFeet, shiftAt, sidesteps, stands, type Gait } from './gait';
import { likenessOf } from './likeness';
import { DRESSES, looksOf, SEAT, WOMEN } from './people';
import { HANDS, personOf, SITS, stanceOf, type Gesture, type Held, type Person, type Sit } from './poses';
import type { Regard } from './regard';
import { BONES, bonesOf, hang, KNEEL, lay, layOut, leaning, led, ROW, SHOULDER, type Arm, type Q4, type Seat, type Stand, type Stance, type V3 } from './skeleton';
import type { Make, Peopled, Soul } from './throng';

type Four = [number, number, number, number];
const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const smooth = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** a thing that comes at `u` = 0 over `rise` seconds and is over at `last` */
const over = (u: number, last: number, rise = 0.8, fall = rise): number => smooth(u / rise) * (1 - smooth((u - last + fall) / fall));
const turnTo = (a: number, b: number): number => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** a fixed throw of the dice in [0, 1) for a soul or a company, the round and the matter */
export const dice = (who: number, round: number, what: number): number => {
  let h = Math.imul(who + 1, 374761393) ^ Math.imul(round + 7919, 668265263) ^ Math.imul(what + 31, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

/** what a crowd takes up from the living about it, and how: within how far of the one who does it (m), which part of the people, how often
 *  (s), for how long, how fast it goes from one to the next (m/s), how far apart they begin */
interface Taken { near: number; share: number; every: number; lasts: number; speed: number; loose: number }
export const TAKEN: Partial<Record<Act, Taken>> = {
  'cross-self': { near: 14, share: 0.6, every: 33, lasts: 5.4, speed: 5, loose: 2.6 },
  bow: { near: 9, share: 0.35, every: 37, lasts: 6, speed: 5, loose: 2.4 },
  pray: { near: 9, share: 0.22, every: 46, lasts: 24, speed: 9, loose: 6 },
  sing: { near: 13, share: 0.45, every: 41, lasts: 27, speed: 20, loose: 2.5 },
  applaud: { near: 24, share: 0.7, every: 39, lasts: 7.5, speed: 40, loose: 1.6 },
  shout: { near: 16, share: 0.32, every: 31, lasts: 8, speed: 14, loose: 2.2 },
  'look-out': { near: 12, share: 0.14, every: 29, lasts: 9, speed: 12, loose: 9 },
  warm: { near: 3.2, share: 0.85, every: 34, lasts: 26, speed: 9, loose: 8 },
  listen: { near: 8, share: 0.3, every: 36, lasts: 22, speed: 9, loose: 8 },
  doze: { near: 12, share: 0.45, every: 61, lasts: 46, speed: 9, loose: 12 },
  sleep: { near: 8, share: 0.3, every: 67, lasts: 53, speed: 9, loose: 12 },
};
const SEATED = new Set<Act>(['doze', 'sleep', 'applaud', 'listen', 'shout']);
/** what makes a crowd grave: there the talk is low and the hands are quiet */
const GRAVE = new Set<Act>(['cross-self', 'pray', 'kneel', 'bow', 'weep', 'sing']), TRADE = new Set<Act>(['sell', 'buy', 'argue', 'count']);

interface Plan { act: Act; way: Taken; x: number; z: number; off: number; far: number }
interface Group { of: number[]; seed: number; round: number; off: number; talk: number; beat: number }
/** one of the crowd as it lives: the same for every second */
interface Life {
  person: Person; wide: number; clock: number; tempo: number; me: number;
  group: Group;
  /** on the feet, on a seat, on the knees, or on the bare ground: the knees drawn up, or the legs crossed */
  seat: 'floor' | 'chair' | 'knees' | 'up' | 'tailor'; sit: Sit | null; down: Seat | undefined;
  /** how much lower than one who stands (m of a figure 1.7 m tall) */
  low: number;
  /** where the one spoken to by the scene stands: from the soul's own front (rad), and how much it holds the eyes */
  front: { yaw: number; pitch: number; k: number } | null;
  /** someone stands right before them */
  behind: boolean; cold: boolean; still: number; quiet: number; plans: Plan[]; space: string | null; late: number;
}
/** a noise in the crowd: where and when */
export interface Stir { x: number; z: number; at: number; space: string | null }

export interface Company {
  /** the souls where they really stand: a company under the open sky has drawn together by a step */
  souls: readonly Soul[];
  /** the mouth of a soul at a second and which way it breathes */
  mouth(i: number, t: number): { x: number; y: number; z: number; dx: number; dz: number };
  /** the companies of the crowd, by the numbers of the souls (one who stands alone is a company of one) */
  groups: readonly (readonly number[])[];
  /** whom a soul speaks to or listens to at a second, and whether it is the one who speaks; null — silent */
  talk(i: number, t: number): { to: number; speaks: boolean } | null;
  /** the noise of the round `n` in a space */
  stir(space: string | null, n: number): Stir | null;
  /** what the soul has taken up at a second, 0 … 1 */
  act(i: number, t: number): { act: Act; k: number; u: number } | null;
  /** the feet and the heading of the body from the soul's own place */
  footing(i: number, t: number): Footing;
  /** the bones of a soul at a second, thirty texels (a turn and a place of each bone) and two of its own: how far the hands are closed, how
   *  far it is let down, the turn of the body; its shift on the ground (m, over the height), the second */
  write(i: number, t: number, to: Float32Array, o: number, close?: boolean): void;
  /** how a soul answers one who comes near (heed.ts): given it as a figure of the scene and its own look, the look it takes */
  notice(look: ((f: Figure, own: Regard, t: number) => Regard) | null): void;
}
export interface Footing extends Stand { x: number; z: number; yaw: number; ankles: [Four, Four]; yaws: [number, number]; sway: number }
/** the floats of one moment of a soul */
export const CELL = 4 * 32;

/* ———— on the bare ground ———— */
const free = (at: V3, fingers: V3, palm: V3, curl = 0.25, elbow: V3 = [0.8, -0.4, 0.4]): Arm => hang({ at, fingers, palm, curl, elbow, free: true });
/** the pelvis of one who sits on the ground (m over it) */
const SAT = 0.13;
/** the hands of one with the knees drawn up: round the shins, on the knees; of one with the legs crossed: on the knees, in the lap */
const ON_GROUND: Record<'up' | 'tailor', readonly Sit[]> = {
  up: [{ pose: 5, lean: 0.3, right: free([0.03, 0.34, -0.43], [-0.97, -0.2, 0.05], [0.05, 0, 1], 0.4), left: free([0.05, 0.31, -0.42], [-0.97, -0.15, 0.05], [0.05, 0, 1], 0.45) },
    { pose: 13, lean: 0.24, right: free([0.13, 0.49, -0.3], [-0.2, -0.5, -0.84], [0, -0.86, 0.5]), left: free([0.12, 0.49, -0.27], [-0.75, -0.3, -0.55], [0, -0.95, 0.3]) }],
  tailor: [{ pose: 13, lean: 0.12, right: free([0.27, 0.2, -0.27], [0.1, -0.25, -0.96], [0, -0.96, 0.25]), left: free([0.26, 0.2, -0.26], [0.1, -0.25, -0.96], [0, -0.96, 0.25]) },
    { pose: 12, lean: 0.2, right: free([0.075, 0.2, -0.25], [-0.86, -0.12, -0.5], [0, -0.94, 0.34]), left: free([0.07, 0.17, -0.27], [-0.86, -0.12, -0.5], [0, -0.94, 0.34]) }],
};
/** one with the legs stretched out leans back on the hands (the ground is 0.36 m up in the axes of one let down so) */
const LEANT: Sit = { pose: 5, lean: -0.28, right: free([0.27, 0.41, 0.27], [0.35, -0.2, 0.9], [0, -1, 0.1], 0.1, [0.6, 0, 1]), left: free([0.25, 0.41, 0.29], [0.4, -0.2, 0.9], [0, -1, 0.1], 0.1, [0.6, 0, 1]) };
const GROUND_FEET: Record<'up' | 'tailor', Stand> = {
  up: { ankles: [[-0.105, LEG.ankle, -0.37, 0], [0.115, LEG.ankle, -0.43, 0]], yaws: [0.12, -0.12] },
  tailor: { ankles: [[0.1, 0.06, -0.33, 0], [-0.1, 0.07, -0.25, 0]], yaws: [1.7, -1.7] },
};
/** the feet of crossed legs lie on their outer edge, the toes the way the shin runs */
const CROSSED: readonly [Q4, Q4] = [lay([0, 0, -1], [0, -1, 0], [0.94, -0.1, -0.3], [0.1, -0.6, 0.8]), lay([0, 0, -1], [0, -1, 0], [-0.94, -0.1, -0.3], [-0.1, -0.6, 0.8])];

const PLAIN_FIGURE: Record<'stand' | 'talk' | 'sit', Figure> = Object.fromEntries((['stand', 'talk', 'sit'] as const).map((pose) => [pose, { id: 'soul', space: '', dress: 'suit-1917', pose, at: [0, 0] } as unknown as Figure])) as never;
const STANDS = { walking: 0, swing: 0 } as Gait;
/** the seconds between one noise and the next */
const STIR = 21, HEARD = 15;
/** how far apart two of a company may stand at first (m), how near they come to one another and by how much at the most */
const REACH = 2.2, CLOSE = 1.05, DRAWN = 0.42;

export function buildCompany(data: Peopled, given: readonly Soul[], makes: readonly Make[], o: { cold: boolean; spaceOf(s: Soul): string | null }): Company {
  const souls = given.map((s) => ({ ...s })), living = data.people ?? [], rooms = data.spaces ?? [], open = new Map(rooms.map((s) => [s.id, s.kind !== 'interior']));
  const spaces = souls.map(o.spaceOf), heard = new Map<string | null, number[]>();
  spaces.forEach((s, i) => { const l = heard.get(s); if (l) l.push(i); else heard.set(s, [i]); });
  const to = (s: Soul, x: number, z: number): number => turnTo(s.turn, Math.atan2(s.x - x, s.z - z));

  /** the living of a soul's own room or open sky, how far each is and which way */
  interface Seen { q: Figure; far: number; yaw: number }
  const round = (s: Soul, space: string | null): Seen[] => living.filter((q) => q.space === space || (!space && open.get(q.space))).map((q) => ({ q, far: Math.hypot(q.at[0] - s.x, q.at[1] - s.z), yaw: to(s, q.at[0], q.at[1]) }));
  /** the one they came to see: a person of history or a speaker, before them and not under their feet */
  const known = new Set(living.filter((q) => likenessOf(q.id)).map((q) => q.id)), heeded = living.filter((q) => q.pose === 'talk' || known.has(q.id) || q.does?.some((w) => w.act === 'read-aloud' || w.act === 'shout'));
  const before = (near: readonly Seen[]): Seen | undefined => {
    const rank = (a: Seen): number => Math.abs(a.yaw) * 9 + a.far - (known.has(a.q.id) ? 6 : 0);
    return near.filter(({ q, far, yaw }) => far > 1.6 && far < 34 && Math.abs(yaw) < 0.95 && heeded.includes(q)).sort((a, b) => rank(a) - rank(b))[0];
  };

  /* ———— who stands with whom ———— */
  const cell = (x: number, z: number, a = 0, b = 0): string => `${Math.floor(x / REACH) + a},${Math.floor(z / REACH) + b}`, grid = new Map<string, number[]>();
  souls.forEach((s, i) => { const k = cell(s.x, s.z), l = grid.get(k); if (l) l.push(i); else grid.set(k, [i]); });
  const about = (s: Soul, reach: number): number[] => {
    const out: number[] = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of grid.get(cell(s.x, s.z, a, b)) ?? []) { const q = souls[j]!, d = Math.hypot(q.x - s.x, q.z - s.z); if (q !== s && d <= reach && Math.abs(q.y - s.y) < 0.4) out.push(j); }
    return out.sort((a, b) => Math.hypot(souls[a]!.x - s.x, souls[a]!.z - s.z) - Math.hypot(souls[b]!.x - s.x, souls[b]!.z - s.z) || a - b);
  };
  const groupOf: (Group | undefined)[] = souls.map(() => undefined), groups: Group[] = [];
  /* who has someone to look at, stands in a rank or sits does not turn their back: they talk to those at the side */
  const drilled = souls.map((s) => personOf({ id: 'rank', dress: makes[s.make]!.figure.dress }).drilled);
  const ranked = souls.map((s, i) => drilled[i]! && !s.sit && about(s, 1.7).filter((j) => drilled[j] && Math.abs(turnTo(s.turn, souls[j]!.turn)) < 0.15).length > 1);
  const set = souls.map((s, i) => s.sit || ranked[i]! || !!before(round(s, spaces[i]!)));
  const kneel0 = souls.find((s) => s.sit) ?? { x: 0, z: 0 }, kneeling = living.filter((f) => f.does?.[0]?.act === 'kneel');
  souls.forEach((s, i) => {
    if (groupOf[i]) return;
    const of = [i], many = dice(i, 0, 1) < 0.24 ? 1 : 2 + Math.floor(dice(i, 0, 2) * 2.7);
    if (many > 1) for (const j of about(s, s.sit ? 1.65 : REACH)) {
      if (of.length >= many) break;
      const q = souls[j]!;
            if (groupOf[j] || spaces[j] !== spaces[i] || q.sit !== s.sit || of.some((m) => (set[m] && Math.abs(to(souls[m]!, q.x, q.z)) > 2.05) || (set[j] && Math.abs(to(q, souls[m]!.x, souls[m]!.z)) > 2.05) || Math.hypot(q.x - souls[m]!.x, q.z - souls[m]!.z) > REACH + 0.3)) continue;
      of.push(j);
    }
    const g: Group = { of, seed: i, round: 15 + 13 * dice(i, 0, 3), off: 40 * dice(i, 0, 4), talk: 0, beat: 2.7 + 1.7 * dice(i, 0, 5) };
    groups.push(g); for (const j of of) groupOf[j] = g;
  });

  /* they come closer by a step under the open sky, but on nobody's toes */
  for (const g of groups) {
    const s = souls[g.of[0]!]!;
    if (g.of.length < 2 || s.sit || open.get(spaces[g.of[0]!] ?? '') === false) continue;
    const mx = g.of.reduce((a, j) => a + souls[j]!.x, 0) / g.of.length, mz = g.of.reduce((a, j) => a + souls[j]!.z, 0) / g.of.length, ring = CLOSE / (2 * Math.sin(Math.PI / g.of.length));
    for (const j of g.of) {
      const q = souls[j]!, d = Math.hypot(q.x - mx, q.z - mz), k = Math.min(DRAWN, d - ring);
      if (k < 0.04) continue;
      const x = q.x + ((mx - q.x) / d) * k, z = q.z + ((mz - q.z) / d) * k;
      if (about(q, REACH).some((o) => groupOf[o] !== g && Math.hypot(souls[o]!.x - x, souls[o]!.z - z) < 0.62) || living.some((f) => Math.hypot(f.at[0] - x, f.at[1] - z) < 0.75)) continue;
      q.x = x; q.z = z;
    }
  }

  /* ———— everyone's own ———— */
  const persons = new Map<string, Person>();
  const lives = souls.map((s, i): Life => {
    const make = makes[s.make]!, f = make.figure, space = spaces[i]!, cold = o.cold && open.get(space ?? '') !== false, d = { ...DRESSES[f.dress], ...make.over }, k = looksOf(f), woman = WOMEN.has(f.dress);
    const id = `${s.make}/${i % 12}${cold ? 'c' : ''}`, person = persons.get(id) ?? personOf({ id, dress: f.dress }, { old: k?.old, stout: k?.stout, woman, belted: d.extras.some((e) => e === 'belt' || e === 'sash'), cold });
    persons.set(id, person);
    const near = round(s, space);
    const acts = near.flatMap(({ q, far }) => (q.does ?? []).filter((w) => far < (TAKEN[w.act]?.near ?? 10)).map((w) => ({ act: w.act, q, at: w.at, far })));
    const seen = before(near);
    const grave = acts.some((a) => GRAVE.has(a.act)), trade = acts.some((a) => TRADE.has(a.act)), floor = rooms.find((q) => q.id === space)?.floor ?? 0, deep = s.sit ? floor - s.y : 0, sunk = deep > 0.25 && deep < 0.6, knees = sunk && (deep > 0.39 || near.some(({ q, far }) => far < 16 && kneeling.includes(q)));
    const group = groupOf[i]!;
    group.talk = Math.max(group.talk, knees ? 0 : (trade ? 0.8 : grave ? 0.3 : seen ? 0.42 : 0.68) * (ranked[i] ? 0.35 : 1));
    /* each act once, after the nearest who does it */
    const plans: Plan[] = [];
    for (const a of acts.sort((x, y) => x.far - y.far)) {
      const way = TAKEN[a.act];
      if (!way || plans.some((p) => p.act === a.act) || (s.sit && !knees && !SEATED.has(a.act)) || (!s.sit && (a.act === 'doze' || a.act === 'sleep')) || (knees && a.act !== 'cross-self' && a.act !== 'pray')) continue;
      if (a.act === 'warm') { const [x, z] = a.at ?? a.q.at; if (Math.hypot(x - s.x, z - s.z) > way.near || Math.abs(to(s, x, z)) > 0.9) continue; }
      if (dice(i, 11, a.act.length * 7 + a.act.charCodeAt(0)) > way.share * (1 - 0.45 * (a.far / way.near) ** 2)) continue;
      plans.push({ act: a.act, way, x: a.q.at[0], z: a.q.at[1], off: way.every * habit(a.q.id, 41), far: a.far });
    }
    /* whoever kneels in the open crosses themselves now and then, those in front first */
    if (knees && !plans.some((p) => p.act === 'cross-self')) { const way = { ...TAKEN['cross-self']!, share: 0.7 }; if (dice(i, 11, 5) < way.share) plans.push({ act: 'cross-self', way, x: s.x, z: s.z, off: 0, far: Math.hypot(s.x - kneel0.x, s.z - kneel0.z) }); }
    const chair = s.sit && !knees, ways = woman ? [0, 3, 0] : [0, 2, 3, 4, 0], sit = chair ? SITS[ways[Math.floor(dice(i, 0, 9) * ways.length)]!]! : null, apart = woman ? 0.02 : 0.03 + 0.08 * dice(i, 0, 10);
    /* who sits on the ground sat in the scenes on a seat sunk into it. A skirt and a long coat hide it; the legs of a man in a jacket do not */
    const way = !chair || !sunk || woman || (d.hem !== 'none' && d.hem !== 'hip') ? null : d.hem === 'none' && dice(i, 0, 15) < 0.45 ? 'up' : dice(i, 0, 15) < 0.8 ? 'tailor' : null, long = sunk && chair && !way && !woman;
    if (knees || way) s.y = floor;
    const step = (n: number): number => { const h = dice(i, 0, n); return h < 0.35 ? 0 : h < 0.7 ? 0.26 * h : -0.2 * h; };
    return {
      person, wide: woman ? SHOULDER.woman : SHOULDER.man, clock: 900 * dice(i, 0, 6), tempo: 0.92 + 0.16 * dice(i, 0, 7), me: 11 * dice(i, 0, 8), group,
      seat: knees ? 'knees' : way ?? (chair ? 'chair' : 'floor'), sit: way ? ON_GROUND[way][dice(i, 0, 16) < 0.5 ? 0 : 1]! : long && dice(i, 0, 16) < 0.5 ? LEANT : sit, low: knees ? KNEEL : way ? LEG.hip - SAT : chair ? SEAT : 0,
      down: way ? undefined : knees ? { down: KNEEL, feet: [0, 0], apart: 0.05, kneel: true } : chair ? { down: SEAT, feet: long ? [1.32 - 0.25 * dice(i, 0, 12), 1.32 - 0.25 * dice(i, 0, 13)] : [step(12), step(13)], apart } : undefined,
      front: seen ? { yaw: seen.yaw, pitch: clamp(Math.atan2(0.93 * (seen.q.height ?? 1.7) - 1.58 * s.tall + (seen.q.depth ? -seen.q.depth - floor : 0), seen.far), -0.25, 0.3), k: grave || !trade ? 0.86 : 0.35 } : null,
      behind: !s.sit && about(s, 1.4).some((j) => Math.abs(to(s, souls[j]!.x, souls[j]!.z)) < 0.55), cold, still: ranked[i] ? 0.3 : 1, quiet: grave ? 0.4 : seen ? 0.65 : 1, plans, space, late: 1.1 * dice(i, 0, 14),
    };
  });

  /* ———— the rounds of a company ———— */
  const at = (g: Group, t: number): { n: number; u: number } => { const x = (t + g.off) / g.round, n = Math.floor(x); return { n, u: (x - n) * g.round }; };
  const talks = (g: Group, n: number): boolean => g.of.length > 1 && dice(g.seed, n, 20) < g.talk;
  const speaker = (g: Group, n: number, b: number): number => g.of[Math.floor(dice(g.seed, n * 64 + b, 21) * g.of.length)]!;
  /** whom a soul has its eyes on in a beat of the talk */
  const whom = (g: Group, i: number, n: number, b: number): number => {
    const by = speaker(g, n, b);
    if (by !== i) return by;
    const k = g.of.indexOf(i);
    return g.of[(k + 1 + Math.floor(dice(g.seed, n * 64 + b, 22) * (g.of.length - 1))) % g.of.length]!;
  };
  const angleTo = (i: number, j: number): number => to(souls[i]!, souls[j]!.x, souls[j]!.z);
  const middle = (g: Group, i: number): number => { let x = 0, z = 0; for (const j of g.of) if (j !== i) { x += souls[j]!.x; z += souls[j]!.z; } const n = g.of.length - 1; return to(souls[i]!, x / n, z / n); };

  /* ———— the feet ———— */
  interface Station { yaw: number; x: number; z: number; out: [number, number]; fore: [number, number] }
  const kept = souls.map((): { n: number; s: Station }[] => []);
  const station = (i: number, n: number): Station => {
    const had = kept[i]!.find((k) => k.n === n);
    if (had) return had.s;
    const l = lives[i]!, g = l.group, d = (k: number): number => dice(i, n, 30 + k), calm = l.still * (l.front ? 0.6 : 1);
    /* a talker turns towards the others, the rest of the way is the neck's; one alone looks about now and then */
    const yaw = l.seat !== 'floor' ? 0 : talks(g, n) ? (set[i] ? clamp(0.62 * middle(g, i), -0.95, 0.95) * (0.5 + 0.5 * l.quiet) : clamp(0.82 * middle(g, i), -2.45, 2.45)) : d(0) < 0.3 * calm ? (d(1) - 0.5) * 1.1 : (d(1) - 0.5) * 0.24 * calm;
    const s: Station = { yaw, x: (d(2) - 0.5) * 0.07 * calm, z: (d(3) - 0.5) * 0.07 * calm, out: [0.045 * d(4) * l.still, 0.045 * d(5) * l.still], fore: [(d(6) - 0.5) * 0.11 * l.still, (d(7) - 0.5) * 0.11 * l.still] };
    if (kept[i]!.length > 2) kept[i]!.shift();
    kept[i]!.push({ n, s });
    return s;
  };
  /** where a foot stands in a station: x, z, its heading, from the soul's place */
  const print = (s: Station, f: number): [number, number, number] => {
    const side = f ? 1 : -1, w = side * (LEG.ankleX + s.out[f]!), a = s.fore[f]!, c = Math.cos(s.yaw), n = Math.sin(s.yaw);
    return [s.x + c * w - n * a, s.z - n * w - c * a, s.yaw - side * (0.1 + 1.6 * s.out[f]!)];
  };
  const BALL = 0.125, FIRST = 0.08, SECOND = 0.6, STEP = 0.46, PAIR = 1.14;
  const part = (a: Station, b: Station, k: number): Station => (k <= 0 ? a : k >= 1 ? b : { yaw: mix(a.yaw, b.yaw, k), x: mix(a.x, b.x, k), z: mix(a.z, b.z, k), out: [mix(a.out[0], b.out[0], k), mix(a.out[1], b.out[1], k)], fore: [0, 0] });
  const footing = (i: number, t: number): Footing => {
    const l = lives[i]!, now = at(l.group, t), n = now.u < l.late ? now.n - 1 : now.n, u0 = now.u < l.late ? now.u + l.group.round - l.late : now.u - l.late;
    /* a wide turn is made in two or three pairs of steps */
    const from = station(i, n - 1), last = station(i, n), pairs = Math.max(1, Math.ceil(Math.abs(last.yaw - from.yaw) / 1.05)), pair = Math.min(pairs - 1, Math.floor(u0 / PAIR)), u = u0 - pair * PAIR;
    const a = part(from, last, pair / pairs), b = part(from, last, (pair + 1) / pairs), e = smooth((u - 0.02) / 1.12), yaw = mix(a.yaw, b.yaw, e), quiet = !talks(l.group, n);
    let x = mix(a.x, b.x, e), z = mix(a.z, b.z, e);
    const lead = b.yaw > a.yaw ? 0 : 1, up: [number, number] = [0, 0], tip: [number, number] = [0, 0], at3: [number, number, number][] = [];
    for (const f of [0, 1]) {
      const p = print(a, f), q = print(b, f), w = clamp((u - (f === lead ? FIRST : SECOND)) / STEP), k = smooth(w), far = Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.12 * Math.abs(q[2] - p[2]);
      at3.push([mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)]);
      up[f] = Math.min(0.045, 0.012 + 0.22 * far) * Math.sin(Math.PI * w) ** 2 * (far > 0.012 ? 1 : 0);
    }
    /* the weight is on the other foot while one is in the air */
    let sway = 0.6 * (up[0] - up[1]) / 0.045 * 0.03;
    if (l.seat === 'floor') {
      /* in the frost people stamp: heavy short steps on the spot */
      if (l.cold && quiet && dice(i, n, 40) < 0.42 * l.still + 0.1) {
        const s = u0 - 4 - 3 * dice(i, n, 41), last = 3.6, k = s > 0 && s < last ? over(s, last, 0.5) : 0, beat = 0.78 + 0.16 * dice(i, 0, 42);
        if (k > 0) for (const f of [0, 1]) { const r = Math.max(0, Math.sin((s / beat + f * 0.5) * TAU)); up[f]! += 0.085 * r * r * k; sway += (f ? -1 : 1) * 0.03 * r * k; }
      }
      /* those behind rise on their toes to see */
      if (l.behind && quiet && dice(i, n, 43) < (l.front ? 0.3 : 0.12)) { const k = over(u0 - 4 - 4 * dice(i, n, 44), 3.2, 0.6); tip[0] = tip[1] = 0.46 * k; }
    }
    x += Math.cos(yaw) * sway; z -= Math.sin(yaw) * sway;
    const c = Math.cos(yaw), s = Math.sin(yaw), ankles = [0, 1].map((f): Four => {
      const [px, pz, py] = at3[f]!, pitch = tip[f]! + (up[f]! > 0.02 ? 0.2 * Math.min(1, up[f]! / 0.06) : 0), cp = Math.cos(pitch), sp = Math.sin(pitch), fore = BALL - BALL * cp + LEG.ankle * sp, wx = px - Math.sin(py) * fore - x, wz = pz - Math.cos(py) * fore - z;
      return [c * wx - s * wz, BALL * sp + LEG.ankle * cp + up[f]!, s * wx + c * wz, pitch];
    }) as [Four, Four];
    return { x, z, yaw, ankles, yaws: [at3[0]![2] - yaw, at3[1]![2] - yaw], sway };
  };

  /* ———— a noise, and what is taken up ———— */
  const stir = (space: string | null, n: number): Stir | null => {
    const here = heard.get(space), key = (space ?? '').length * 131 + ((space ?? '').charCodeAt(0) || 0);
    if (!here || here.length < 6 || dice(key, n, 50) > 0.78) return null;
    const s = souls[here[Math.floor(dice(key, n, 51) * here.length)]!]!;
    return { x: s.x, z: s.z, at: STIR * (n + 0.12 + 0.5 * dice(key, n, 52)), space };
  };
  const stirs = new Map<string | null, Map<number, Stir | null>>();
  const noise = (space: string | null, n: number): Stir | null => {
    let m = stirs.get(space); if (!m) stirs.set(space, (m = new Map()));
    let s = m.get(n); if (s === undefined) { if (m.size > 6) m.clear(); m.set(n, (s = stir(space, n))); }
    return s;
  };
  interface Doing { act: Act; k: number; u: number }
  /** all that a soul has taken up at a second, the nearest one's doing over the others */
  /* 2.35: what they all do at once in a story: some are quicker, some old; how far they have risen or gone down, 0 … 1, how far over the feet, and how long the hands are at it */
  const swells = lives.map((l, i) => { const list = (data.swells ?? []).filter((s) => s.space === l.space && (!s.low || (s.low === 'up' ? l.seat === 'chair' : l.seat === 'floor'))); return list.length ? { list, at: 3.4 * dice(i, 0, 90) ** 1.4, back: 5 * dice(i, 0, 91) } : null; });
  const risen = (i: number, t: number): { s: Swell; k: number; over: number; u: number } | null => {
    const mine = swells[i];
    if (!mine) return null;
    for (const s of mine.list) {
      const u = ((t % s.round) + s.round) % s.round, T = s.low === 'up' ? LOWER.sit : LOWER.kneel, w = Math.min((u - s.from - mine.at) / T, 1 - (u - s.to - mine.back) / T);
      if (w > 0) return { s, k: w >= 1 ? 1 : s.low === 'kneel' ? w : lift(w), over: overFeet(Math.min(1, w)), u: u - s.from - mine.at };
    }
    return null;
  };
  const lowNow = (i: number, t: number): number => { const r = risen(i, t), l = lives[i]!; return !r || !r.s.low ? l.low : r.s.low === 'up' ? l.low * (1 - r.k) : KNEEL * r.k; };
  const taken = (i: number, t: number): Doing[] => {
    const out: Doing[] = [], all = risen(i, t);
    let left = 1;
    if (all) { const k = smooth(all.k * 1.4 - 0.4); if (k > 0) { /* singing, one lays a hand on the breast and three let theirs hang */ if (all.s.act && !(all.s.act === 'sing' && dice(i, 0, 92) < 0.72)) out.push({ act: all.s.act, k, u: all.u % 9 }); left -= k; } if (left <= 0) return out; }
    for (const p of lives[i]!.plans) {
      const w = p.way, x = t + p.off - p.far / w.speed, n = Math.floor(x / w.every);
      /* not at every turn, but for what is done nearly all the time */
      if (w.lasts < 0.5 * w.every && dice(i, n, 61) < 0.25) continue;
      const u = x - n * w.every - w.loose * dice(i, n, 60), k = u > 0 && u < w.lasts ? left * over(u, w.lasts, p.act === 'cross-self' || p.act === 'bow' ? 0.75 : p.act === 'look-out' ? 1.5 : 1.1, p.act === 'look-out' ? 1.4 : 1.1) : 0;
      if (k > 0) { out.push({ act: p.act, k, u }); left -= k; }
    }
    return out;
  };
  const busyOf = (acts: readonly Doing[]): number => acts.reduce((a, d) => a + d.k, 0);

  /* ———— the look and the hands ———— */
  /** the feet of one who makes way for the viewer: the step laid over where they stand; it waits till both feet bear and will for a second,
   *  and nobody steps where another stands */
  const name = (i: number): string => `${data.id}/soul-${i}`;
  const making = (i: number, t: number, foot: Footing): Footing => {
    const s = souls[i]!, way = giveWay(name(i), t, (_, to) => (about(s, 1.2).some((j) => { const q = souls[j]!, d = Math.hypot(q.x - s.x - to.x, q.z - s.z - to.z); return d < 0.42 && d < Math.hypot(q.x - s.x, q.z - s.z); }) || [0, 0.25, 0.5, 0.75, 1].some((u) => footing(i, t + u).ankles.some((a) => a[1] > LEG.ankle + 0.003)) ? null : undefined));
    if (!way) return foot;
    const { body, feet } = sidesteps(way, s.turn + foot.yaw), c = Math.cos(s.turn), n = Math.sin(s.turn), cy = Math.cos(foot.yaw), sy = Math.sin(foot.yaw), own = (x: number, z: number): [number, number] => [(c * x - n * z) / s.tall, (n * x + c * z) / s.tall];
    const [x, z] = own(body.x, body.z);
    return { ...foot, x: foot.x + x, z: foot.z + z, ankles: foot.ankles.map((a, f): Four => { const p = feet[f]!, [dx, dz] = own(p.x - body.x, p.z - body.z); return [a[0] + cy * dx - sy * dz, a[1] + p.lift, a[2] + sy * dx + cy * dz, a[3]]; }) as [Four, Four] };
  };

  let watch: ((f: Figure, own: Regard, t: number) => Regard) | null = null;
  const figures = new Map<number, Figure>();
  const figureOf = (i: number): Figure => {
    let f = figures.get(i);
    if (!f) {
      const s = souls[i]!, l = lives[i]!;
      /* on the knees one is at prayer, in a rank on guard, in a company in a talk: each answers in its own manner */
      f = { ...makes[s.make]!.figure, id: name(i), space: spaces[i] ?? '', pose: l.seat === 'knees' ? 'pray' : s.sit ? 'sit' : l.group.of.length > 1 ? 'talk' : 'stand', at: [s.x, s.z], turn: (s.turn * 180) / Math.PI, height: 1.7 * s.tall, ...(ranked[i] ? { does: [{ act: 'stand-guard' }] } : {}) } as Figure;
      figures.set(i, f);
      stands.set(f, (t) => { const p = footing(i, t), on = l.seat === 'floor', c = Math.cos(s.turn), n = Math.sin(s.turn); return { x: s.x + (on ? (c * p.x + n * p.z) * s.tall : 0), z: s.z + (on ? (c * p.z - n * p.x) * s.tall : 0), heading: s.turn + (on ? p.yaw : 0), walking: 0 }; });
    }
    return f;
  };
  /** how far the head goes to what lies at `r` from the body's front: no farther than a neck lets it, and what is right behind is only listened to */
  const aside = (r: number): number => clamp(r, -1.3, 1.3) * (1 - smooth((Math.abs(r) - 2.2) / 0.9));
  /** the share of a soul in a talk: how far it is in it, how far it speaks, and where it looks */
  const share = (i: number, t: number, turnedBy: number): { k: number; speaks: number; yaw: number; pitch: number; beat: number } | null => {
    const l = lives[i]!, g = l.group, { n, u } = at(g, t);
    if (!talks(g, n)) return null;
    const from = l.late * 0.8, k = over(u - from, g.round - from, 0.9);
    if (k <= 0) return null;
    const b = Math.floor(u / g.beat), v = u - b * g.beat, p = whom(g, i, n, Math.max(0, b - 1)), q = whom(g, i, n, b), a0 = aside(turnTo(turnedBy, angleTo(i, p))), a1 = aside(turnTo(turnedBy, angleTo(i, q))), w = smooth((v - 0.35 * dice(i, n * 64 + b, 23)) / (0.4 + 0.5 * Math.abs(a1 - a0)));
    const lift = (j: number): number => { const o = souls[j]!, s = souls[i]!; return clamp(Math.atan2(1.58 * (o.tall - s.tall), Math.max(0.5, Math.hypot(o.x - s.x, o.z - s.z))), -0.3, 0.3); };
    const mine = speaker(g, n, b) === i, had = b > 0 && speaker(g, n, b - 1) === i, next = speaker(g, n, b + 1) === i;
    return { k, speaks: k * (mine ? (had ? 1 : smooth(v / 0.5)) * (next ? 1 : 1 - smooth((v - g.beat + 0.5) / 0.5)) : 0), yaw: mix(a0, a1, w), pitch: mix(lift(p), lift(q), w), beat: b };
  };
  const gaze = (i: number, t: number, foot: Footing, busy: number, close = false): { regard: Regard; talk: number; speaks: number; said: ReturnType<typeof share> } => {
    const l = lives[i]!, clock = t * l.tempo + l.clock, turnedBy = l.seat === 'floor' ? foot.yaw : 0;
    /* where the eyes are: at what is before them, at whoever speaks, at a noise — each over the last by its share */
    let yaw = 0, pitch = 0, hold = 0;
    const look = (y: number, p: number, k: number): void => { if (k <= 0) return; const h = 1 - (1 - hold) * (1 - k); yaw = (yaw * hold * (1 - k) + y * k) / h; pitch = (pitch * hold * (1 - k) + p * k) / h; hold = h; };
    const own = (y: number): number => aside(turnTo(turnedBy, y));
    if (l.front) { const x = clock / (9 + 5 * dice(i, 0, 70)), n = Math.floor(x), v = x - n; look(own(l.front.yaw), l.front.pitch, l.front.k * (dice(i, n, 71) < 0.85 ? 1 - over(v - 0.72, 0.28, 0.07) : 1)); }
    const said = busy < 1 ? share(i, t, turnedBy) : null, talk = said ? said.k * (1 - busy) : 0, speaks = said ? said.speaks * (1 - busy) : 0;
    /* a listener looks away for a moment, a speaker too */
    if (said) look(said.yaw, said.pitch, talk * (0.9 - 0.55 * over(((clock / 6.1) % 1) - 0.7, 0.3, 0.12)));
    const m = Math.floor(t / STIR);
    for (const n of [m - 1, m]) {
      const s = noise(l.space, n);
      if (!s) continue;
      const q = souls[i]!, far = Math.hypot(s.x - q.x, s.z - q.z), u = t - s.at - far / 9 - 0.15 - 0.75 * dice(i, n, 53);
      if (u < 0 || u > 5 || far > HEARD || far < 0.3 || dice(i, n, 54) > (0.92 - 0.55 * far / HEARD) * (l.quiet < 1 ? 0.75 : 1) * (0.4 + 0.6 * l.still)) continue;
      look(own(to(q, s.x, s.z)), 0.02, 0.95 * (1 - busy) * over(u, 1.7 + 2 * dice(i, n, 55), 0.55, 0.8));
    }
    let regard: Regard = { yaw, pitch, chest: clamp(0.3 * yaw, -0.32, 0.32), hold };
    if (watch && close) {
      const r = watch(figureOf(i), regard, t), k = busy;
      if (r !== regard) regard = { yaw: mix(r.yaw, regard.yaw, k), pitch: mix(r.pitch, regard.pitch, k), chest: mix(r.chest, regard.chest, k), hold: mix(r.hold, regard.hold, k) };
    }
    return { regard, talk, speaks, said };
  };
  const row = new Float32Array(4 * ROW), LEANS = ['lean', 'stoop', 'roll', 'turn', 'yaw', 'nod', 'cock', 'shrug'] as const;
  const bend = (st: Stance, g: Gesture, k: number): void => { if (g.body) for (const key of LEANS) { const v = (g.body as Partial<Stance>)[key]; if (v) st[key] += v * Math.min(1, k); } };

  return {
    souls, groups: groups.map((g) => g.of), stir, footing,
    act: (i, t) => taken(i, t).reduce<Doing | null>((a, d) => (d.k > (a?.k ?? 0) ? d : a), null),
    mouth(i, t) {
      const s = souls[i]!, l = lives[i]!, foot = footing(i, t), { regard } = gaze(i, t, foot, busyOf(taken(i, t))), floor = l.seat === 'floor', c = Math.cos(s.turn), n = Math.sin(s.turn);
      /* the neck and the chest take the head there; past them the eyes go alone */
      const a = s.turn + (floor ? foot.yaw : 0) + clamp(regard.hold * (regard.yaw + regard.chest * 0.2), -1.4, 1.4), went = shiftAt(name(i), t, s.turn + foot.yaw), dx = -Math.sin(a), dz = -Math.cos(a), x = floor ? foot.x : 0, z = floor ? foot.z : 0;
      return { x: s.x + went.x + (c * x + n * z + dx * 0.13) * s.tall, y: s.y + (1.557 - lowNow(i, t)) * s.tall, z: s.z + went.z + (c * z - n * x + dz * 0.13) * s.tall, dx, dz };
    },
    notice(look) { watch = look; },
    talk(i, t) {
      const g = lives[i]!.group, { n, u } = at(g, t);
      if (!talks(g, n)) return null;
      const b = Math.floor(u / g.beat);
      return { to: whom(g, i, n, b), speaks: speaker(g, n, b) === i };
    },
    write(i, t, out, o4, close) {
      const l = lives[i]!, clock = t * l.tempo + l.clock, still = footing(i, t), foot = close && l.seat === 'floor' ? making(i, t, still) : still, acts = taken(i, t), busy = busyOf(acts), turnedBy = l.seat === 'floor' ? foot.yaw : 0;
      const { regard, talk, speaks, said } = gaze(i, t, foot, busy, close), all = risen(i, t);
      const moment = { t: clock, gait: STANDS, look: regard, me: l.me }, up = all?.s.low === 'up' ? all.k : 0, held: Held = up >= 1 ? stanceOf(PLAIN_FIGURE.stand, l.person, moment) : stanceOf(l.sit ? PLAIN_FIGURE.sit : PLAIN_FIGURE.stand, l.person, moment, null, l.sit);
      const st = up > 0 && up < 1 ? leaning(held.stance, { ...stanceOf(PLAIN_FIGURE.stand, l.person, moment).stance }, up) : held.stance;
      if (up > 0 && up < 1) st.lean += 1.5 * up * (1 - up);
      /* the hands at leisure give way to the talk, the talk to what is taken up */
      const laid: Held['over'] = [];
      const rest = (1 - speaks) * (1 - busy);
      if (l.seat === 'floor') for (const q of held.over) laid.push({ gesture: q.gesture, k: q.k * rest });
      if (speaks > 0) { st.nod += speaks * 0.045 * Math.sin(clock * 2.1) * Math.sin(clock * 0.7); st.lean += speaks * 0.025 * Math.sin(clock * 0.9); for (const q of stanceOf(PLAIN_FIGURE.talk, l.person, moment).over) laid.push({ gesture: q.gesture, k: q.k * speaks * mix(0.45, 1, l.quiet) }); }
      else if (talk > 0) {
        /* a listener bends an ear, nods, or shakes the head at it */
        const b = said!.beat, y = dice(i, b, 72), v = Math.sin(clock * (y < 0.4 ? 6.2 : 4.4)) * smooth(Math.sin(clock * 0.9) * 2);
        st.lean += 0.05 * talk; st.cock += talk * 0.07 * (dice(i, 0, 73) - 0.5); if (y < 0.4) st.nod += 0.055 * v * talk; else if (y > 0.9) st.yaw += 0.09 * v * talk;
      }
      if (l.seat === 'knees') {
        /* the palms together, or the hands laid one over the other, or one of them on the breast */
        const h = dice(i, 0, 17), free = 1 - busy;
        for (const q of WAYS.kneel!(clock, l.person, { seated: false })) laid.push({ gesture: h < 0.34 ? q.gesture : { body: q.gesture.body, left: HANDS.under, right: h < 0.74 ? HANDS.over : HANDS.breast }, k: q.k * free });
      }
      for (let n = acts.length - 1; n >= 0; n--) {
        const d = acts[n]!;
        for (const q of WAYS[d.act]?.(d.act === 'cross-self' || d.act === 'bow' ? d.u : clock, l.person, { seated: l.seat !== 'floor' && l.seat !== 'knees' }) ?? []) laid.push({ gesture: q.gesture, k: q.k * d.k });
      }
      /* those who cannot see lean out past the shoulder before them */
      if (l.behind && l.front && !talk) { const x = clock / 13, n = Math.floor(x), k = dice(i, n, 74) < 0.4 ? over((x - n) * 13 - 2, 6, 1) * (dice(i, n, 75) < 0.5 ? -1 : 1) : 0; st.roll += 0.1 * k; st.shift += 0.03 * k; }
      if (l.seat !== 'floor') { st.shift = 0; st.tilt = 0; }
      for (const q of laid) if (q.k > 0) bend(st, q.gesture, q.k);
      const ground = l.seat === 'up' || l.seat === 'tailor' ? l.seat : null;
      if (ground) { st.drop = LEG.hip - SAT; st.fore = 0; }
      /* 2.35: getting up, the feet stay where they were and the body comes over them */
      const fore = up > 0 ? FORE * (1 - all!.over) : 0, on: Stand = !up ? (ground ? GROUND_FEET[ground] : foot) : { yaws: foot.yaws, ankles: foot.ankles.map((a) => [a[0], a[1], a[2] - fore, a[3]]) as unknown as Stand['ankles'] };
      const down: Seat | undefined = up >= 1 ? undefined : up > 0 ? { ...l.down!, k: 1 - up } : all?.s.low === 'kneel' ? { down: KNEEL, feet: [0, 0], apart: 0.05, kneel: true, ...(all.k < 1 ? { k: all.k } : {}) } : l.down;
      const b = bonesOf(st, on, 1, l.wide, down);
      if (up > 0) { const q = stanceOf(PLAIN_FIGURE.stand, l.person, moment).stance; laid.unshift({ gesture: { right: q.right, left: q.left }, k: up }); }
      if (ground === 'tailor') { b.q[11] = CROSSED[0]; b.q[14] = CROSSED[1]; }
      for (const { gesture: g, k } of laid) if (k > 0) { if (g.left) led(b, -1, g.left, k, 1, l.wide, st.shrug); if (g.right) led(b, 1, g.right, k, 1, l.wide, st.shrug); }
      layOut(b, row, 0);
      for (let j = 0; j < BONES; j++) for (let k = 0; k < 8; k++) out[o4 + 8 * j + k] = row[12 * j + k]!;
      const e = o4 + 8 * BONES, floor = l.seat === 'floor';
      out[e] = b.curl[0]; out[e + 1] = b.curl[1]; out[e + 2] = l.seat === 'chair' ? SEAT * (1 - up) : 0; out[e + 3] = turnedBy;
      out[e + 4] = floor ? foot.x : 0; out[e + 5] = floor ? foot.z : up > 0 ? -FORE * all!.over : 0; out[e + 6] = t; out[e + 7] = 0;
    },
  };
}
