/* field3d/drill.ts — the formations of the drill, on the CPU: the same places the crowd's shader gives each man (slot() in
   field3d/crowd.ts), so that where a man falls is where he stood. Keep the two in step.

   What is the regulations' and what is ours (data/research/v52/drill_1812.json):
     · three ranks; one pied (0.32 m) from a man's chest to the back (or the knapsack) of the man before him — Règlement du
       1er août 1791, p. 7; with the man's own depth that is 0.66 m from rank to rank (the depth is ours);
     · the attack column: divisions of three ranks, three paces between divisions — 1791, p. 169;
     · the column of route: the ranks opened to about three pieds — 1791, p. 129; eight abreast is ours;
     · eight toises (15.6 m) between battalions deployed in line — 1791, p. 330;
     · the width of a file (0.62 m, elbow to elbow: the regulation asks for «le tact des coudes» and gives no figure) is ours, and so are open
       order (pairs on the front of their own battalion, scattered in depth) and the crews' places round a gun. */
import { DRILL } from '../core/battle';
import { partyPlace } from './shared/colours';
import { bentLine, DRESS, woundColumn } from './shared/dressing';
import type { Formation } from './crowd';
import { LIMBER, TEAM } from './geometry';
import { easeOf, gunnerAt, POSTS, READY } from './shared/gunners';
import { halfSquare, ROUND, rounded, squareAt, squareOfficer } from './shared/square';

const frac = (x: number): number => x - Math.floor(x);
/** The shaders' hash (COMMON's hash11), on the CPU. */
export const hash11 = (q: number): number => { let p = frac(q * 0.1031); p *= p + 33.33; p *= p + p; return frac(p); };

/** metres between battalions deployed side by side (eight toises, 1791, p. 330) */
export const BATTALION_INTERVAL = 8 * 1.949;
/** a division's gap in the attack column: three paces of two pieds (1791, p. 169) */
export const DIVISION_GAP = 3 * 0.65;

export interface Lines { files: number; ranks: number; fileSpacing: number; rankSpacing: number; columnFiles: number; crewPerGun: number; men: number }

/** L-128 (ours): a company in open order goes in pairs, nine metres from pair to pair, or nearer, so that it covers its own battalion's ground and half an interval more to either hand, not its neighbours'; how deep the pairs lie
 *  scattered, m */
export const OPEN = { pair: 9, front: 190, deep: 20 } as const;
export const pairStep = (men: number): number => Math.min(OPEN.pair, OPEN.front / Math.max(1, Math.ceil(men / 2) - 1));

/** L-101: a battalion on foot has divisions, each a rank of the column wide; a company of skirmishers and a squadron fill theirs rank by rank */
export const divided = (g: { columnFiles: number; ranks: number }): boolean => g.ranks > 2 && g.columnFiles >= 12;
/** the files of the column's division `d`: the last one, as it thins, closes to its middle, as the line does */
export const divisionFiles = (d: number, alive: number, cf: number, R: number): number => Math.min(cf, Math.max(1, Math.ceil((alive - d * cf * R) / R)));
/** the ranks of a column, those of a thinned last division counted whole */
export const columnRanks = (alive: number, g: { columnFiles: number; ranks: number }): number => { const R = divided(g) ? g.ranks : 1; return Math.ceil(alive / (Math.max(1, g.columnFiles) * R)) * R; };

/** A man's place in his unit: x to the right of its centre, z behind its front, his own turn, his rank (see slot() in crowd.ts). */
/* (L-118: 'posts' has its places from shared/posts.ts; whoever asks here is told the line it was) */
export function slotOf(form: Formation, n: number, seed: number, alive: number, g: Lines): { x: number; z: number; turn: number; rank: number } {
  const R = Math.max(g.ranks, 1), sf = g.fileSpacing, sr = g.rankSpacing;
  const j1 = hash11(seed * 91.7) - 0.5, j2 = hash11(seed * 37.3) - 0.5;
  if (form === 'line' || form === 'posts') {
    const F = Math.ceil(alive / R), f = Math.floor(n / R), r = n % R;
    return { x: (f - (F - 1) * 0.5) * sf + j1 * 0.14, z: r * sr + j2 * 0.13, turn: 0, rank: r };
  }
  if (form === 'column') {
    const cf = Math.max(g.columnFiles, 1);
    if (!divided(g)) { const f = n % cf, r = Math.floor(n / cf); return { x: (f - (cf - 1) * 0.5) * sf + j1 * 0.15, z: r * sr + Math.floor(r / R) * DIVISION_GAP + j2 * 0.14, turn: 0, rank: r % R }; }
    /* L-101: a division is the same men in the column as in the line, and each keeps his file and his rank in it */
    const d = Math.floor(n / (cf * R)), m = n - d * cf * R, F = divisionFiles(d, alive, cf, R), f = Math.floor(m / R), r = m % R;
    return { x: (f - (F - 1) * 0.5) * sf + j1 * 0.15, z: (d * R + r) * sr + d * DIVISION_GAP + j2 * 0.14, turn: 0, rank: r };
  }
  if (form === 'open') {
    const k = sf / 0.62, pr = Math.floor(n / 2), m = n % 2, Pn = Math.ceil(alive / 2);
    return { x: (pr - (Pn - 1) * 0.5) * pairStep(g.men) * k + (m - 0.5) * 1.3 * k + j1 * 2.5 * k, z: ((pr * 0.618034) % 1) * OPEN.deep * k + j2 * 3 * k, turn: j1 * 0.4, rank: m };
  }
  if (form === 'march') {
    const f = n % 8, r = Math.floor(n / 8);
    return { x: (f - 3.5) * Math.max(sf, 0.7) + j1 * 0.22, z: r * Math.max(sr * 2, 1.3) + j2 * 0.3, turn: j1 * 0.12, rank: r };
  }
  if (form === 'team') {
    const gi = Math.floor(n / 4), k = n % 4, pr = Math.floor(k / 2), sd = k % 2, gx = (gi - (g.files - 1) * 0.5) * sf;
    return { x: gx + (sd === 0 ? 0.62 : -0.62) + j1 * 0.04, z: (pr === 0 ? TEAM[0] : TEAM[1]) + j2 * 0.06, turn: Math.PI + j1 * 0.04, rank: 0 };
  }
  if (form === 'crew' || form === 'escort') {
    const crew = Math.max(g.crewPerGun, 1), gi = Math.floor(n / crew), m = n % crew, gx = (gi - (g.files - 1) * 0.5) * sf;
    if (form === 'escort') return { x: gx + (m % 2 === 0 ? -1.55 : 1.55) + j1 * 0.25, z: -0.6 - Math.floor(m / 2) * 1.5 + j2 * 0.3, turn: j1 * 0.1, rank: 0 };
    /* L-110: at rest each man stands by his post at the gun, as far from it as he likes (shared/gunners.ts) */
    if (m < POSTS) { const o = gunnerAt(m, READY), e = easeOf(seed); return { x: gx + o.x + e.x, z: o.z + e.z, turn: o.face + e.turn, rank: 0 }; }
    return { x: gx + (m % 2 === 0 ? -1.45 : 1.45) + j1 * 0.2, z: LIMBER - 0.6 + Math.floor((m - 7) / 2) * 0.9 + j2 * 0.2, turn: 0, rank: 0 };
  }
  /* L-132: the square (shared/square.ts); `alive` is here how many stood in the ranks when it was formed: who falls leaves a gap */
  return squareAt(n, alive, g, j1, j2);
}

/* ───────── living ranks (BOARD L-77) ─────────
   A line of men is not a ruled line: its dressing bends, most of all under fire and after losses; a column of route trails its last men behind;
   a battalion that goes back under fire, or runs with the bayonet, comes apart — some keep by their comrades, many run each for himself.
   How far and which man is ours (a reconstruction). Everything is a function of the
   second. The same reckoning stands in the figures' shader (crowd.ts stray()): keep the two in step.
   `loose` 0…1 — how far the ranks have lost their dressing, each man for himself; what is over 1 — how far the body as a whole has (shared/dressing.ts);
   `scatter` 0…1 — how far the body has come apart. x, z — his place in the formation. */
export function stray(form: Formation, n: number, alive: number, seed: number, row: number, x: number, z: number, both: number, scatter: number, t: number): { x: number; z: number; turn: number; alone: number } {
  const h1 = hash11(seed * 53.9) - 0.5, h2 = hash11(seed * 67.3), h3 = hash11(seed * 79.1);
  const loose = Math.min(1, both), k = both - loose;
  let dx = 0, dz = 0, turn = 0, alone = 0;
  if (form === 'line' || form === 'column') {
    dz = loose * (0.42 * Math.sin(x * 0.09 + row * 1.7 + t * 0.011) + 0.2 * Math.sin(x * 0.27 + row * 0.9)) + (h2 - 0.5) * 0.42 * loose;
    dx = loose * (h1 * 0.24 + 0.05 * Math.sin(t * (0.15 + 0.2 * h3) + seed * 9));
    turn = loose * h1 * 0.22;
  } else if (form === 'square') {
    /* L-132: shoulder to shoulder, yet no ruled line */
    dx = loose * h1 * 0.16; dz = loose * (h2 - 0.5) * 0.3; turn = loose * h1 * 0.18;
  } else if (form === 'march') {
    /* the last tenth of a column falls behind, the last man the farthest */
    const last = Math.max(0, (n + 1) / Math.max(alive, 1) - 0.88) / 0.12;
    dz = loose * (last * last * (6 + 34 * h2) + (h2 - 0.5) * 0.5); dx = loose * h1 * 0.5;
  }
  if (k > 0) { const b = form === 'line' ? bentLine(x, row, k, t) : form === 'column' || form === 'march' ? woundColumn(z, row, k, t) : null; if (b) { dx += b.x; dz += b.z; } }
  if (scatter > 0 && (form === 'line' || form === 'column' || form === 'march')) {
    alone = Math.min(1, Math.max(0, scatter * 1.5 - h3 * 0.75));
    dx += alone * h1 * 30; dz += alone * (h2 * h2 * 40 - 7); turn += alone * h1 * 0.5;
  }
  return { x: dx, z: dz, turn, alone };
}
/** Hand to hand (BOARD L-78) nobody keeps his place: a man gives ground and comes on again, who stands behind presses in or hangs back. How far he
 *  is from his place in the line, to his right and back, `t` s after they met (the shader's place() reckons the same) */
export function press(seed: number, rank: number, t: number): { x: number; z: number } {
  const a = hash11(seed * 83.9), b = hash11(seed * 97.1);
  return { x: 0.34 * Math.sin(t * (0.22 + 0.3 * a) + b * 40), z: 0.4 + 0.42 * Math.sin(t * (0.3 + 0.35 * b) + a * 40) + rank * (0.25 + 1.5 * a * b) };
}
/** An even walk or run from 0 to 1, but for the first and the last steps (an eighth of the time each) */
export const evenly = (v: number): number => { const k = Math.min(1, Math.max(0, v)), e = 0.12; return k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); };
/** L-88: an attack is not one even march. Under canister a battalion stops, gives some steps, goes on; is thrown back, falls in and comes again. A wave of it: step
 *  by step along the way straight ahead of the battalion's place, m from it (behind it below zero), each `t` seconds long. `go` — on, `check` — it stops, `give` — it
 *  gives ground with its face to the enemy, `fire` — it stands and fires, `back` — each for himself to the rear, `rally` — it falls in again.
 *  How many steps and how far is ours, a reconstruction; that attacks were thrown back and came again, the sources say (army.ts ARMY_NOTES). */
export interface WaveStep { do: 'go' | 'check' | 'give' | 'fire' | 'back' | 'rally'; t: number; from: number; to: number }
/** (ours) the pace of an advance, m/s — a hundred and fifteen steps a minute — and of giving ground */
export const WAVE = { pace: 1.25, give: 0.6 } as const;
const advance = (from: number, to: number, seed: number): WaveStep[] => {
  const D = to - from, checks = D > 110 ? [0.3 + 0.2 * hash11(seed * 3.7), 0.68 + 0.18 * hash11(seed * 5.1)] : D > 50 ? [0.4 + 0.3 * hash11(seed * 3.7)] : [], out: WaveStep[] = [];
  let at = from;
  const go = (z: number): void => { out.push({ do: 'go', t: (z - at) / WAVE.pace, from: at, to: z }); at = z; };
  checks.forEach((c, i) => {
    const h = (k: number): number => hash11(seed * 11.3 + i * 2.9 + k), less = 5 + 9 * h(0.2);
    go(from + D * c);
    out.push({ do: 'check', t: 6 + 10 * h(0.4), from: at, to: at }, { do: 'give', t: less / WAVE.give, from: at, to: at - less }, { do: 'check', t: 5 + 8 * h(0.6), from: at - less, to: at - less });
    at -= less;
  });
  go(to);
  return out;
};
/** `far` over zero: on by so much, a fire, and back; under zero: thrown back by so much, and up to its place again. `back` — how long the way back is walked, s */
export function waveOf(far: number, seed: number, back: number): WaveStep[] {
  const h = (k: number): number => hash11(seed * 17.9 + k);
  return far > 0 ? [...advance(0, far, seed), { do: 'fire', t: 50 + 24 * h(0.1), from: far, to: far }, { do: 'back', t: back, from: far, to: 0 }, { do: 'rally', t: 45 + 30 * h(0.3), from: 0, to: 0 }]
    : [{ do: 'back', t: back, from: 0, to: far }, { do: 'rally', t: 60 + 45 * h(0.3), from: far, to: far }, ...advance(far, 0, seed)];
}

/* ───────── the horse in the fight (BOARD L-95) ─────────
   Two squadrons ride at each other, the ranks open, every rider finds an adversary, and the two circle right hand to right hand; then one side gives way and the other rides after
   it. Before foot a squadron wheels off short of the bayonets. That on 7 September 1812 attacks of horse followed one another with changing fortune, the sources say
   (army.ts ARMY_NOTES); who rode at whom, when and for how long is ours, a reconstruction. Everything is a function of the second, and the figures' shader reckons
   the same (crowd.ts bouted()): keep the two in step.
   The pairs stand in a grid about the point where the two sides met, `wide` by `deep` m to a pair, nine pairs deep. It looks the same from both sides, so a rider needs to know nothing
   of his adversary: turned half round, a cell and what is off the square in it are the cell and the place of him who came from over there. */
export const MIX = { wide: 4.5, deep: 3.6, rows: 9, gap: 16, ring: 0.74, before: 4, into: 9, out: 10, after: 16, wheel: 3.4, radius: 1.3, open: 2.7 } as const;
/** A squadron's fight, in seconds from its halt: `count` — how many rode out, `clash` — when it breaks off (0: it met nobody, it wheels off before foot), `turn` — when its
 *  riders turn about, `face` — when they face the enemy again */
export interface Bout { count: number; clash: number; turn: number; face: number; /** L-132: the square they ride round: how far ahead of the squadron's place its middle is now, m (below zero: they are past it), and how
 *  far out the way round it lies */ round?: { ahead: number; r: number } }
const sstep = (a: number, b: number, v: number): number => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Where the pair is that the n-th rider fights in, m from the middle of his front: to its right and behind it; `a`, `b` — the pair's own two numbers; `q` — how many of the nine
 *  rows his comrades have before him: 0…3 ride farther than half-way in */
export function cellOf(n: number, count: number, flip: boolean, clash = 0): { x: number; z: number; a: number; b: number; q: number; u: number } {
  const f = Math.floor(n / 2) - Math.floor(Math.ceil(count / 2) / 2), i = 2 * (flip ? -f : f) + (n % 2), col = Math.floor((i + 0.5) / MIX.rows), q = i - col * MIX.rows, row = q - (MIX.rows - 1) / 2;
  const u = 2 * col + 1, s = u < 0 ? -1 : 1, key = Math.abs(u) * 11 + row * s + 5, a = hash11(key * 3.7), b = hash11(key * 5.3), odd = col - 2 * Math.floor(col / 2);
  const x = (col + 0.5) * MIX.wide + s * (a - 0.5) * 0.9, z = row * MIX.deep + (odd ? -0.8 : 0.8) + s * (b - 0.5) * 0.5;
  /* no ruled square: the mass bends, in every fight by its own measure (the length of the clash is the same for both sides) */
  return { x: x + 2.6 * Math.cos(clash * 5) * Math.sin(z * 0.17), z: z + 3.2 * Math.cos(clash * 7) * Math.sin(x * 0.12) + 2 * Math.sin(clash * 9) * Math.sin(x * 0.23) - MIX.gap, a, b, q, u };
}
/** A rider in his squadron's fight `t` s after its halt: how far he is from his place (x, z) in the line, to its right and back, how far he has turned, and how far he is in the mêlée, 0…1 */
export function bouted(p: Bout, row: number, n: number, flip: boolean, seed: number, x: number, z: number, t: number): { x: number; z: number; turn: number; fight: number } {
  const c = cellOf(n, p.count, flip, p.clash), h = hash11(seed * 83.9), late = 1.6 * h, side = c.u > 0 ? 1 : -1, met = p.clash > 0, flees = met && p.turn <= p.clash;
  /* who is nearest the way out goes first; the victors see them go, and ride after */
  const off = p.clash + (flees ? (MIX.rows - 1 - c.q) * 0.3 : 3 + c.q * 0.3), from = flees ? off : p.turn + late;
  const A = Math.PI * sstep(from, from + MIX.wheel, t), B = Math.PI * sstep(p.face + late, p.face + late + MIX.wheel, t);
  let dx = side * MIX.radius * (Math.cos(B) - Math.cos(A)), dz = MIX.radius * (Math.sin(B) - Math.sin(A)), turn = side * (flees ? B : A + B), fight = 0;
  /* the ranks open on the way, nine deep, so that a horse has room to turn; no rider keeps to the file of the one before him, some files hang back, and the front is no straight line */
  const o1 = p.round ? (t > 0 ? 1 : 1 - sstep(ROUND.opens / 2, ROUND.opens, p.round.ahead)) : sstep(-13, -3, t), open = o1 * (1 - sstep(p.face + 6, p.face + 16, t)), k1 = hash11(c.u * 3.1 + row * 7.7 + 300), k2 = hash11(c.u * 5.9 + row * 3.3 + 300);
  const zo = c.q * (MIX.open + 0.8 * k2) + 6 * (k1 - 0.5) + 0.3 * (h - 0.5) + 3.4 * Math.sin(x * 0.13 + row * 2.3) + 1.9 * Math.sin(x * 0.31 + row * 4.1), gone = met ? sstep(off, off + (flees ? MIX.out : MIX.after), t) : 1;
  const xo = 3 * (hash11(seed * 71.3) - 0.5) * (1 - 0.6 * sstep(-6, 0, t) * (1 - gone));
  dx += open * xo; dz += open * (zo - z);
  if (met) {
    const since = Math.max(0, Math.min(t, flees ? off : p.clash + c.q * 0.3) - MIX.into + 2);
    /* who has farther to ride keeps to the edge of the way until he is there; who has not gives him room at once */
    const ez = sstep(-MIX.before, MIX.into, t) * (1 - gone), ex = (c.q < 4 ? sstep(3, MIX.into, t) : sstep(-MIX.before, 2, t)) * (1 - gone);
    const on = (since * since) / (since + 2), round = (0.2 + 0.4 * c.a) * (on + 1.45 * (Math.sin(on * 0.55 + 6.2832 * c.b) - Math.sin(6.2832 * c.b)));
    const ring = MIX.ring + 0.14 * Math.sin(on * 0.4 + 6.2832 * c.a) * Math.min(1, since / 4), at = Math.PI + round, way = round - 2 * Math.PI * Math.floor((round + Math.PI) / (2 * Math.PI));
    dx += (c.x + ring * Math.cos(at) - x - open * xo) * ex; dz += (c.z + ring * Math.sin(at) - z - open * (zo - z)) * ez;
    /* his adversary is at his right hand: he who flees turns away to the left, unless a little to the right is enough */
    turn += flees ? way - (way > 0.5 * Math.PI ? way - Math.PI : way + Math.PI) * (A / Math.PI) : way * (1 - sstep(off, off + 3, t));
    fight = sstep(1, 5, t) * (1 - sstep(off - 1, off + 1, t));
  }
  /* L-132: past a square to the right and to the left, out and home */
  if (p.round) { const q = rounded(x + dx, -(z + dz) - p.round.ahead, p.round.r, x >= 0); dx += q.x; turn += q.turn; }
  return { x: dx, z: dz, turn, fight };
}
/** A ride of `gone` m from a stand to a stand: at the trot until the last `near` m, then faster, `top` m/s at the most; `at` — how far they are at a second of it, and at what speed */
export function rideOf(gone: number, top: number, near = Infinity): { t: number; at(sec: number): { s: number; v: number } } {
  const dt = 0.25, S = [0], V = [0]; let s = 0, v = 0;
  while (gone - s > 0.02 && S.length < 2400) {
    const rest = gone - s;
    v = Math.min(v + 0.7 * dt, rest > near ? DRILL.trot : top, Math.max(0.3, Math.sqrt(2 * 1.6 * rest) - 0.4));
    s = Math.min(gone, s + v * dt); S.push(s); V.push(v);
  }
  S.push(gone); V.push(0);
  return { t: (S.length - 1) * dt, at: (sec) => { const k = Math.min(S.length - 1, Math.max(0, sec / dt)), i = Math.min(S.length - 2, Math.floor(k)), f = k - i; return { s: S[i]! + (S[i + 1]! - S[i]!) * f, v: V[i]! + (V[i + 1]! - V[i]!) * f }; } };
}

/** L-87, the passage of lines: a way opened through a standing body for its own side to go through (shared/passage.ts). The way leans `lean` radians from straight back to
 *  the body's right, passes `off` m to the right of its centre and is `half` wide to either side. `fold`: who stands in it falls back behind his neighbours; `part`: the
 *  body parts to both sides of it; `wheel`: its halves wheel back on their flanks. `split` (-1…1) of the half-width parts those who go left from those who go right.
 *  With `every` there is such a way every so many metres: a battery going through gun by gun. `t` — s since the body began to open, or (`closing`)
 *  what is left of its closing. */
export interface Gate { off: number; half: number; lean: number; split: number; mode: typeof GATES[number]; every: number; t: number; closing: boolean }
export const GATES = ['fold', 'part', 'wheel'] as const;
/** (ours) the pace of a man and of a horse to his place aside, m/s, and how late the last of them sets off, s */
export const GATE = { foot: 1.25, horse: 1.8, late: 2.5 } as const;
/** three things of a gate in one number of the units' texture (2 and more; less is no gate) */
export const packGate = (q: Pick<Gate, 'split' | 'mode' | 'every'>): number => 2 + GATES.indexOf(q.mode) + 3 * Math.round((q.split + 1) * 8) + 60 * Math.round(q.every * 4);
export function unpackGate(v: number): Pick<Gate, 'split' | 'mode' | 'every'> {
  const c = v - 2, every = Math.floor(c / 60), r = c - every * 60;
  return { mode: GATES[r % 3]!, split: Math.floor(r / 3) / 8 - 1, every: every / 4 };
}
/** how far back a man must go to stand clear behind his body, m */
export function behind(form: Formation, alive: number, g: Lines): number {
  const R = Math.max(1, g.ranks);
  if (form !== 'column') return R * g.rankSpacing + 1;
  const last = columnRanks(alive, g) - 1;
  return last * g.rankSpacing + Math.floor(last / R) * 1.95 + 1.6;
}
/** Where a man goes from his place (x, z) while the way is open: to the right and back, m, how he turns there, and how much of it he has gone, 0…1; null: he stays. */
export function gateOf(q: Gate, form: Formation, alive: number, g: Lines, x: number, z: number, seed: number, horse: boolean): { x: number; z: number; far: number; turn: number; gone: number } | null {
  const c = Math.cos(q.lean), s = Math.sin(q.lean);
  let u = x * c - z * s - q.off, dx: number, dz: number, turn = 0;
  if (q.every > 0) u -= q.every * Math.floor(u / q.every + 0.5);
  const k = q.split * q.half, m = u < k ? -(k + q.half) : q.half - k;
  if (q.mode === 'fold') { if (Math.abs(u) >= q.half) return null; dz = behind(form, alive, g); dx = (m + dz * s) / c; }
  else if (q.mode === 'part') { dx = m * c; dz = -m * s; }
  else { const X = (Math.ceil(alive / Math.max(1, g.ranks)) - 1) * 0.5 * g.fileSpacing, side = x < q.split * X ? -1 : 1; dx = side * (X + z) - x; dz = X - side * x - z; turn = (-side * Math.PI) / 2; }
  const far = Math.hypot(dx, dz);
  return { x: dx, z: dz, far, turn, gone: Math.min(1, Math.max(0, ((q.t - hash11(seed * 23.7) * GATE.late) * (horse ? GATE.horse : GATE.foot)) / Math.max(far, 0.05))) };
}
/** how far a man stands from his place by now, while the way is open: to the right and back, m (for whoever looks for him: a touch, a thing he keeps, a ball) */
export function aside(q: Gate | undefined, form: Formation, alive: number, g: Lines, x: number, z: number, seed: number, horse: boolean): { x: number; z: number } {
  const w = q && gateOf(q, form, alive, g, x, z, seed, horse);
  return w ? { x: w.x * w.gone, z: w.z * w.gone } : { x: 0, z: 0 };
}
/** all in one number of the units' texture: hundredths of `loose` (0…4), and `scatter` in the fraction; below zero the fraction is the leave of the
 *  wounded instead (a body stands and fires, or runs): up to a half — it grows or holds, over a half — the body is about to move, all come back */
export const packStray = (loose: number, scatter: number, leave = 0, last = false): number => {
  const L = Math.round(Math.min(1 + DRESS.most, Math.max(0, loose)) * 100), one = (v: number): number => Math.min(1, Math.max(0, v));
  return scatter <= 0 && leave > 0.001 ? -(L + (last ? 0.5 : 0) + one(leave) * 0.49) : L + one(scatter) * 0.99;
};
export const unpackStray = (v: number): { loose: number; scatter: number; leave: number; last: boolean } => {
  const w = Math.abs(v), f = w - Math.floor(w), last = v < 0 && f > 0.4999;
  return { loose: Math.floor(w) * 0.01, scatter: v > 0 ? f / 0.99 : 0, leave: v < 0 ? (last ? f - 0.5 : f) / 0.49 : 0, last };
};

/** The wounded led to the rear: now and then two men of one file, of the second and third rank, leave a line under fire, one holding up the
 *  other; the wound is dressed eighty metres behind, and both come back. Which file and when is ours: a lot drawn in whole numbers, so that
 *  the shader and this reckoning draw the same one. x, z — from his place in the line; turn — to the rear; s — the way he has walked */
export const LED = { every: 520, go: 120, rest: 50, back: 90, far: 84, of: 1021, lots: 36 };
export function led(n: number, ranks: number, rank: number, row: number, t: number, leave: number, last: boolean, rankSpacing: number): { x: number; z: number; turn: number; s: number; part: number } | null {
  if (leave <= 0 || ranks < 3 || rank < 0.5 || rank > 2.5) return null;
  const f = Math.floor(n / ranks), q = (f * f * 7 + f * 73 + row * 151) % LED.of;
  if (q >= LED.lots) return null;
  const c = (t + (q * LED.every) / LED.lots) % LED.every, out = c < LED.go, home = LED.go + LED.rest;
  if (c >= home + LED.back) return null;
  const u = out ? c / LED.go : Math.min(1, Math.max(0, (c - home) / LED.back)), step = u * u * (3 - 2 * u), v = (6 * u * (1 - u) * LED.far) / (out ? LED.go : -LED.back);
  const e = (out ? step : 1 - step) * leave, near = Math.min(1, e * 14), up = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k); };
  const turn = Math.PI * up(0.05, 0.3, v) * (last ? up(0.8, 1, leave) : 1);
  return { x: (rank < 1.5 ? -0.2 : 0.2) * near, z: LED.far * e - (rank - 1) * rankSpacing * near, turn, s: (turn > 1.6 ? 1 : -1) * LED.far * e, part: out && !last ? (rank < 1.5 ? 1 : 2) : 3 };
}

/** The ground a formation covers in its own frame: from the left to the right of its centre, from its front to its rear (m). Every place
 *  slotOf gives lies inside it (tests/cavalry.test.ts). */
export function extentOf(form: Formation, alive: number, g: Lines): [number, number, number, number] {
  const R = Math.max(g.ranks, 1), sf = g.fileSpacing, sr = g.rankSpacing, side = (w: number, z0: number, z1: number): [number, number, number, number] => [-w, w, z0, z1];
  if (form === 'line' || form === 'posts') return side((Math.ceil(alive / R) - 1) * 0.5 * sf + 0.1, -0.1, (R - 1) * sr + 0.1);
  if (form === 'column') return side((Math.max(g.columnFiles, 1) - 1) * 0.5 * sf + 0.1, -0.1, depthOf(form, alive, g) + 0.1);
  if (form === 'march') return side(3.5 * Math.max(sf, 0.7) + 0.15, -0.2, depthOf(form, alive, g) + 0.2);
  if (form === 'open') { const k = sf / 0.62; return side(((Math.ceil(alive / 2) - 1) * 0.5 * pairStep(g.men) + 1.95) * k, -1.5 * k, (OPEN.deep + 1.5) * k); }
  if (form === 'square') { const h = halfSquare(alive, g) + 0.32; return side(h, -0.32, 2 * h - 0.32); }
  const w = (g.files - 1) * 0.5 * sf;
  if (form === 'team') return side(w + 0.7, Math.min(...TEAM) - 0.1, Math.max(...TEAM) + 0.1);
  const last = Math.floor(Math.max(0, Math.max(g.crewPerGun, 1) - 1 - (form === 'crew' ? 7 : 0)) / 2);
  return form === 'escort' ? side(w + 1.7, -0.8 - last * 1.5, -0.4) : side(w + 1.6, -2.5, LIMBER + last * 0.9);
}

/** The same place with the files counted from the left: the man keeps to his gun, the gun goes to the other side. */
export function mirror(form: Formation, n: number, x: number, g: Lines): number {
  const per = form === 'team' ? 4 : form === 'crew' || form === 'escort' ? Math.max(g.crewPerGun, 1) : 0;
  return per ? x - (2 * Math.floor(n / per) - (g.files - 1)) * g.fileSpacing : -x;
}

/** The place of a company's officer or sergeant k of K (six to a company), as oslot() in crowd.ts gives it; null where the
 *  formation shows none; `lead` — how far behind the front the colours stand (Règlement 1791, p. 8; the column's file closers p. 168; on the road, ours). */
export function oslotOf(form: Formation, k: number, K: number, alive: number, g: Lines, lead = 0): { x: number; z: number; turn: number; rank: number } | null {
  const R = Math.max(g.ranks, 1), sf = g.fileSpacing, sr = g.rankSpacing;
  const C = Math.max(1, Math.floor(K / 6 + 0.01));
  /* L-99: who stands with the colours comes after them */
  if (k > 6 * C - 0.5) { const q = partyPlace(form, k - 6 * C, K - 6 * C, C, alive, g, lead); return q && { ...q, turn: 0, rank: R }; }
  const c = Math.min(Math.floor(k / 6), C - 1), role = k - 6 * Math.floor(k / 6);
  const along = [0, 0.75, 0.25, 0.5, 1, 0.5][role]!, inward = role < 3 ? 0 : role === 3 ? 0.5 : -0.5;
  if (form === 'line') {
    const W = Math.ceil(alive / R) * sf, Wc = W / C, xr = W * 0.5 - c * Wc;
    return role === 0 ? { x: xr - 0.5 * sf, z: -0.62, turn: 0, rank: 0 } : { x: xr - along * Wc - inward * sf, z: (R - 1) * sr + 1.3, turn: 0, rank: R };
  }
  if (form === 'column') {
    const cf = Math.max(g.columnFiles, 1), W = cf * sf, rows = Math.ceil(alive / cf), divs = Math.max(1, Math.ceil(rows / R));
    const dv = Math.min(Math.floor(c / 2), divs - 1), halfc = c % 2, z0 = dv * (R * sr + DIVISION_GAP), xr = W * 0.5 - halfc * W * 0.5;
    return role === 0 ? { x: xr + (halfc === 0 ? 0.75 : -0.5 * sf), z: halfc === 0 ? z0 : z0 - 0.62, turn: 0, rank: 0 } : { x: xr - along * W * 0.5 - inward * sf, z: z0 + (R - 1) * sr + 0.65, turn: 0, rank: R };
  }
  if (form === 'square') return squareOfficer((c + along) / C, inward, role, alive, g);
  if (form === 'march') {
    const rows = Math.ceil(alive / 8), dz = Math.max(sr * 2, 1.3), len = (rows * dz) / C;
    return { x: (role === 0 || role === 3 ? 1 : -1) * (3.5 * Math.max(sf, 0.7) + 1.1), z: c * len + (role === 0 ? 0.4 : (role / 6) * len), turn: 0, rank: 0 };
  }
  return null;
}

/** The depth of a formation behind its front, m (for the far block and for placing a second line). */
export function depthOf(form: Formation, alive: number, g: Lines): number {
  if (form === 'line' || form === 'posts') return Math.max(g.ranks, 1) * g.rankSpacing;
  if (form === 'column') { const rows = columnRanks(alive, g); return rows * g.rankSpacing + Math.floor(rows / Math.max(g.ranks, 1)) * DIVISION_GAP; }
  if (form === 'march') return Math.ceil(alive / 8) * Math.max(g.rankSpacing * 2, 1.3);
  if (form === 'team') return TEAM[1] + 1.5;
  if (form === 'square') return 2 * halfSquare(alive, g);
  return 8;
}
