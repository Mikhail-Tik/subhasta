/* field3d/shared/gunners.ts — BOARD L-110: eight men serve a gun, each at his own work, from one shot to the next.

   Théodore Durtubie, Manuel de l'artilleur, 4e éd. (Paris: Magimel, an II [1793/94]), p. 85–89, gives the field piece eight men of the artillery and says
   where each stands and what he does. The first two servants stand outside the wheels, face to face: the one on the right holds the sponge level in both hands,
   steps up to the muzzle at «chargez», sponges and rams; the one on the left puts the charge in and steps back. The second on the right has the portfire and
   gives fire at the signal of the second on the left, who pricks the cartridge and sets the tube. The layer of the right goes between the handspikes, turns the
   piece and gives the word «chargez»; the layer of the left stops the vent and has his other hand on the screw while it is loaded. The third on the left brings
   the charges from the limber, where the eighth man is. By the piece of eight (p. 89) the third stands behind the first and gives him the charge.

   The order of the work is the book's; how many seconds each part of it takes, the run back to the gun's place by the wheels, and that the Russian numbers did
   the same are ours, a reconstruction (army.ts ARMY_NOTES). All of it is a function of the second. */
import { hash11 } from '../drill';

/** s from one shot of a gun to the next; every gun of a battery fires 0…LATE s after the battery's beat; from READY on all eight are at their posts */
export const ROUND = 40, LATE = 3, READY = 37;
/** the gun runs back so far, m, and is run up again between these seconds after the shot */
export const RECOIL = 1.15, RUN_UP = [6, 11] as const;
/** m0 the sponge, m1 the charge, m2 the portfire, m3 the tubes, m4 the layer at the vent, m5 the man who brings the charges, m6 the layer at the handspike, m7 at the limber */
export const POSTS = 8;

/** Second of the round, place in the gun's own frame (x — to the side of the sponge, z — behind the axle), the way he faces (from the gun's front, + towards the
 *  sponge's side). Between two keys he goes from the one to the other; the run-up keeps step with the wheels. */
type Key = readonly [t: number, x: number, z: number, face: number];
const R = RECOIL, H = Math.PI / 2, [U0, U1] = RUN_UP;
export const KEYS: readonly (readonly Key[])[] = [
  /* the sponge: stands to it until the word, then at the muzzle */
  [[20.6, 1.42, -0.1, -1.5], [22.4, 0.68, -1.55, -H], [32.3, 0.68, -1.55, -H], [34.3, 1.42, -0.1, -1.5]],
  /* the charge: at the wheel for the run-up, then to the muzzle with what the third man has given him */
  [[1.6, -1.42, -0.1, 1.45], [4.8, -1.14, 0.42 + R, 0.1], [U0, -1.14, 0.42 + R, 0.05], [U1, -1.14, 0.42, 0.05], [12.8, -1.42, -0.1, 1.45], [20.4, -1.42, -0.1, 1.45], [21.2, -1.42, -0.1, 3.5], [22.3, -1.42, -0.1, 3.5], [23.2, -1.42, -0.1, 1.45], [24.4, -1.42, -0.1, 1.45], [26.2, -0.68, -1.5, H], [28.4, -0.68, -1.5, H], [30.2, -1.42, -0.1, 1.45]],
  /* the portfire */
  [[1.4, 1.38, 1.2, -1.15], [4.8, 1.16, 1.0 + R, -0.05], [U0, 1.16, 1.0 + R, -0.05], [U1, 1.16, 1.0, -0.05], [12.9, 1.38, 1.2, -1.15]],
  /* the tubes */
  [[1.8, -1.38, 1.25, 1.2], [4.9, -1.16, 1.1 + R, 0.05], [U0, -1.16, 1.1 + R, 0.05], [U1, -1.16, 1.1, 0.05], [13, -1.38, 1.25, 1.2], [33, -1.38, 1.25, 1.2], [34, -0.58, 1.05, 0.9], [35.7, -0.58, 1.05, 0.9], [36.8, -1.38, 1.25, 1.2]],
  /* the layer of the charge's side: at the trail, then at the vent */
  [[1.5, -1.2, 2.9, 1.3], [4.4, -0.52, 2.0 + R, 0.35], [U0, -0.52, 2.0 + R, 0.35], [U1, -0.52, 2.0, 0.35], [20.2, -0.52, 2.0, 0.35], [21.6, -0.58, 1.05, 0.9], [31.4, -0.58, 1.05, 0.9], [33.4, -1.2, 2.9, 1.3]],
  /* he who brings the charges: to the first servant with one, to the limber for the next */
  [[16, -1.42, 4.6, 0], [20, -2.16, 0.62, 0.7], [22.4, -2.16, 0.62, 0.7], [30.2, -0.62, 6.4, 1.75], [32.6, -0.62, 6.4, 1.75], [36.4, -1.42, 4.6, 0]],
  /* the layer of the sponge's side: at the end of the handspike; he turns the piece and gives the word */
  [[1.5, 1.15, 3.2, -0.9], [4.6, 0, 3.0 + R, 0], [U0, 0, 3.0 + R, 0], [U1, 0, 3.0, 0], [19.6, 0, 3.0, 0], [21.2, 0.8, 3.1, -0.3], [22.6, 1.15, 3.2, -0.9]],
  /* the eighth, at the limber's chest */
  [[26, 1.25, 6.3, -0.5], [27.8, 0.36, 6.72, 3.05], [30.6, 0.36, 6.72, 3.05], [31.3, 0.32, 6.62, 4.9], [32.5, 0.32, 6.62, 4.9], [34.6, 1.25, 6.3, 5.7831853]],
];
/** he goes this far, m, facing the way he goes, not stepping aside or back */
const TURNS = 1.9;

const ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));

/** Where the man of post `m` is at second `t` of his gun's round (0…ROUND), and the way he faces. */
export function gunnerAt(m: number, t: number): { x: number; z: number; face: number } {
  const K = KEYS[m]!, n = K.length;
  let a = K[n - 1]!, b = K[0]!;
  if (t < K[0]![0] || t >= a[0]) return { x: b[1], z: b[2], face: b[3] };
  for (let i = 1; i < n; i++) if (t < K[i]![0]) { a = K[i - 1]!; b = K[i]!; break; }
  const u = (t - a[0]) / (b[0] - a[0]), e = ease(u), dx = b[1] - a[1], dz = b[2] - a[2];
  let face = a[3] + (b[3] - a[3]) * e;
  if (Math.hypot(dx, dz) > TURNS) { const way = Math.atan2(dx, -dz); face = u < 0.5 ? a[3] + wrap(way - a[3]) * ease(u * 3) : b[3] + wrap(way - b[3]) * ease((1 - u) * 3); }
  return { x: a[1] + dx * e, z: a[2] + dz * e, face };
}

/** a gun's own number, 0…1, from the row of its battery and its place in it: a fraction with no rounding in it, the same on the processor and in the shader */
export const gunSeed = (row: number, m: number): number => (((row * 37 + m * 11) % 64) + 0.5) / 64;
export const lateOf = (seed: number): number => hash11(seed * 2.3) * LATE;

/** What a battery does about a beat: whether its shot before this one, this one and the next are fired. */
export interface Rounds { before: boolean; now: boolean; next: boolean }
export const packRounds = (q: Rounds | undefined): number => (q ? ((q.before ? 1 : 0) + (q.now ? 2 : 0) + (q.next ? 4 : 0)) / 8 : 0);
/** The second of a gun's round, `since` s after the battery's beat; READY while its men stand by. */
export function roundAt(since: number, q: Rounds | undefined, seed: number): number {
  if (!q) return READY;
  const tau = since - lateOf(seed), will = tau < 0 ? q.now : q.next, t = tau < 0 ? ROUND + tau : tau;
  return Math.min(tau < 0 || !q.now ? Math.max(READY, t) : t, will ? ROUND : READY);
}
/** 1 — they are at the gun with their tools up, 0 — they stand by it at ease. They take the tools up a few seconds before the first round. */
export function readyAt(since: number, q: Rounds | undefined, seed: number): number {
  if (!q) return 0;
  const tau = since - lateOf(seed), was = tau < 0 ? q.before : q.now, will = tau < 0 ? q.now : q.next;
  return was === will ? +was : (was ? 1 : 0) + ((will ? 1 : 0) - (was ? 1 : 0)) * ease(((tau < 0 ? ROUND + tau : tau) - READY + 0.5) / 3);
}
/** Standing by, nobody keeps his post to the inch: how far he is from it, m, and which way he has turned (the man's own seed). */
export function easeOf(seed: number): { x: number; z: number; turn: number } {
  const a = hash11(seed * 71.9) - 0.5, b = hash11(seed * 47.1) - 0.5, c = hash11(seed * 29.7) - 0.5;
  return { x: a * 0.34, z: b * 0.7, turn: c * 2.4 };
}
/** the men about the gun go with its trail when it is laid; the two who go to the limber, which stays, the less the nearer they are to it: 1…0 by the post and the place behind the axle */
export const withTrail = (m: number, z: number): number => (m === 5 || m === 7 ? 1 - ease((z - 0.8) / 5.4) : 1);

/* ── what the eight do with their bodies, their hands and their tools ──
   Told in the gun's own frame (x to the sponge's side, y up from the ground, z behind the axle), so that the sponge goes into the bore and the match comes to the vent. */
type V = readonly [x: number, y: number, z: number];
const step = (a: number, b: number, v: number): number => ease((v - a) / (b - a));
/** 1 from b to c, up from a, down to d */
const during = (t: number, a: number, b: number, c: number, d: number): number => step(a, b, t) * (1 - step(c, d, t));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const unit = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const along = (p: V, u: V, k: number): V => [p[0] + u[0] * k, p[1] + u[1] * k, p[2] + u[2] * k];
/** the axis of the bore above the ground, the mouth of a heavy gun, the vent */
export const BORE = 1.08, MOUTH = -1.19, VENT: V = [0, 1.25, 0.575];
/** the sponge is so long, m; its middle is where it is held */
export const SPONGE = 3.05;
/** how far the gun still stands back from its place at a second of its round */
export const runBack = (t: number): number => RECOIL * step(0, 0.3, t) * (1 - step(U0, U1, t));

interface Man { x: number; z: number; face: number }
/** from a man: `f` m before him, `r` m to his right, `y` m up */
const by = (M: Man, f: number, r: number, y: number): V => [M.x + Math.sin(M.face) * f + Math.cos(M.face) * r, y, M.z - Math.cos(M.face) * f + Math.sin(M.face) * r];

export interface Tool { at: V; dir: V }
/** The sponge: 0 rad — with the wool to the rear, as it goes into the bore, PI — with the wool to the front, as he rams with its other end and as he carries it back; half a turn over
 *  his head between them. */
function sponge(t: number, M: Man): Tool {
  const a = t < 13 ? Math.PI : t < 14.8 ? Math.PI * (1 - step(13, 14.8, t)) : Math.PI * step(26.8, 28.2, t), x = M.x - 0.31;
  const goes = during(t, 20.6, 21.9, 33, 34.2), line = during(t, 21.2, 22.4, 32.3, 33.4), over = during(t, 26.3, 27, 28.1, 28.9);
  /* into the bore with the wool and out; then the charge home, and one stroke more */
  const deep = 1.75 * during(t, 22.7, 24, 25.3, 26.4) + 1.75 * during(t, 28.9, 29.9, 31.2, 32.2) - 0.45 * during(t, 30, 30.4, 30.5, 30.8);
  const c = mix([lerp(x, 0, line), lerp(0.95, BORE, line), lerp(M.z, -2.68 + deep, goes)], [x, BORE, M.z], over);
  return { at: [c[0], c[1] + 0.74 * Math.sin(a), c[2]], dir: [0, Math.sin(a), Math.cos(a)] };
}
/** Whose hands the charge is in; −1 — it is in the gun, the next one is not out of the chest yet. */
export const holderOf = (t: number): number => (t < 21.7 || t >= 31.9 ? 5 : t < 28.2 ? 1 : t >= 29.4 ? 7 : -1);
const chest = (M: Man): V => by(M, 0.28, 0, 1.13), right = (M: Man, k = 1): V => [Math.cos(M.face) * k, 0, Math.sin(M.face) * k];
function charge(t: number): Tool {
  const five = gunnerAt(5, t);
  if (t < 28.8) {
    const one = gunnerAt(1, t), e = step(21.2, 22.2, t), p = mix(mix(chest(five), chest(one), e), [0, BORE, MOUTH], step(26.4, 27.2, t));
    return { at: [p[0], p[1], p[2] + 0.6 * step(27.4, 28.1, t)], dir: unit(mix(mix(right(five), right(one, -1), e), [0, 0, -1], step(22.6, 26, t))) };
  }
  const seven = gunnerAt(7, t), e = step(31.4, 32.3, t);
  return { at: mix(mix([0.28, 1.12, 7.26], chest(seven), step(29.4, 30.6, t)), chest(five), e), dir: unit(mix(right(seven, -1), right(five), e)) };
}
/** the portfire: `at` — the hand, `dir` — the way it points */
function match(t: number, M: Man): Tool {
  const e = t > 20 ? step(37.7, 39.3, t) : 1 - step(0.12, 0.8, t), hand = mix(by(M, 0.25, 0.21, 1.04), [0.93, 1.2, 0.98], e), up = by(M, 0.57, 0.21, 1.99), to = mix(up, [0, 1.3, 0.56], e);
  return { at: hand, dir: unit([to[0] - hand[0], to[1] - hand[1], to[2] - hand[2]]) };
}

/** What the man of post `m` does at second `t`: how far he bends, rad, and his hips go down, m; what his right hand and his left reach for, and how far they do, 0…1; the tool in his
 *  hands: where its handhold is and the way it lies; null — none. */
export interface Work { bends: number; sinks: number; right: V; left: V; onRight: number; onLeft: number; tool: Tool | null }
export function workAt(m: number, t: number): Work {
  const M = gunnerAt(m, t), k = runBack(t), wheel = during(t, 4.4, 5, 10.9, 11.5), own: V = [M.x, 1, M.z];
  const w: Work = { bends: 0, sinks: 0, right: own, left: own, onRight: 0, onLeft: 0, tool: null };
  const takes = (right_: V, left: V, r: number, l = r): void => { w.right = right_; w.left = left; w.onRight = r; w.onLeft = l; };
  const held = (): void => { const c = charge(t).at, r = right(M, 0.12); w.right = [c[0] + r[0], c[1] - 0.042, c[2] + r[2]]; w.left = [c[0] - r[0], c[1] - 0.042, c[2] - r[2]]; };
  if (m === 0) {
    const q = sponge(t, M), at = during(t, 21.8, 22.6, 32.2, 33), mid = (M.x - 0.31 - q.at[0]) * q.dir[0] + (1.13 - q.at[1]) * q.dir[1] + (M.z - q.at[2]) * q.dir[2], apart = 0.24 * q.dir[2] + 0.2 * q.dir[1], on = (v: number): V => along(q.at, q.dir, Math.min(1.3, Math.max(-1.45, v)));
    w.bends = at * (0.15 + 0.12 * Math.sin(t * 2.4)); w.sinks = 0.03 * at; takes(on(mid - apart), on(mid + apart), 1); w.tool = q;
  } else if (m === 1) {
    w.bends = 0.36 * wheel + 0.2 * during(t, 26.4, 27.2, 27.9, 28.6); w.sinks = 0.05 * wheel;
    if (t < 13) takes([-0.76, 1.43, k - 0.08], [-0.82, 1.35, k + 0.3], wheel); else { held(); w.onRight = w.onLeft = during(t, 21, 21.6, 28.1, 28.7); }
  } else if (m === 2) {
    w.bends = 0.34 * wheel + 0.1 * (t > 20 ? step(37.8, 39.2, t) : 1 - step(0.1, 0.8, t)); w.sinks = 0.04 * wheel; w.tool = match(t, M); takes(w.tool.at, [0.79, 1.24, k + 0.52], 1, wheel);
  } else if (m === 3) {
    w.bends = 0.38 * wheel + 0.3 * during(t, 33.5, 34.1, 35.5, 36); w.sinks = 0.05 * wheel;
    if (t < 13) takes([-0.76, 1.42, k + 0.2], [-0.8, 1.2, k + 0.55], wheel);
    else if (t > 36.8) takes(by(M, 0.12, 0.2, 1.92), own, during(t, 37.7, 38.2, 39, 39.6), 0);                                                    // the signal
    else takes([VENT[0], 1.29 + 0.05 * Math.sin(t * 11), VENT[2]], [VENT[0], 1.26, VENT[2]], during(t, 33.8, 34.1, 34.8, 35.1), during(t, 34.8, 35.1, 35.6, 35.9));
  } else if (m === 4) {
    const trail = during(t, 4, 4.9, 19.9, 20.8);
    w.bends = trail * (0.98 + 0.06 * Math.sin(t * 1.9)) + 0.3 * during(t, 21.2, 21.8, 31.2, 31.8); w.sinks = 0.13 * trail;
    if (t < 20.9) takes([-0.13, 0.42, 1.7 + k], [-0.2, 0.5, 1.42 + k], during(t, 4.2, 4.9, 20, 20.8)); else takes([-0.06, 0.88, 0.64], VENT, during(t, 21.3, 21.8, 31.1, 31.6));
  } else if (m === 6) {
    const trail = during(t, 4.2, 5, 19.3, 20.2);
    w.bends = trail * (0.86 + 0.07 * Math.sin(t * 1.3)); w.sinks = 0.11 * trail;
    if (t < 20.2) takes([0.07, 0.6, 2.42 + k], [-0.07, 0.56, 2.34 + k], during(t, 4.3, 5, 19.4, 20.2)); else takes(by(M, 0.2, 0.26, 1.95), own, during(t, 20.3, 20.9, 21.6, 22.3), 0);   // «chargez»
  } else {
    held();
    if (m === 5) w.onRight = w.onLeft = t > 25 ? step(31.2, 31.8, t) : 1 - step(22.1, 22.7, t);
    else { w.bends = 0.5 * during(t, 27.8, 28.6, 30, 30.8); w.onRight = w.onLeft = during(t, 28, 28.8, 32.2, 32.8); if (t < 29.4) { const e = step(28.8, 29.4, t); w.right = mix([0.16, 1.26, 7.2], w.right, e); w.left = mix([0.42, 1.26, 7.2], w.left, e); } }
  }
  if (holderOf(t) === m) w.tool = charge(t);
  return w;
}

/* ── the sheet the shader reads: a row a post and a thing, a column a tenth of a second ── */
const RATE = 10, WIDE = ROUND * RATE + 1, THINGS = 6;
/** x, z, the way he faces, the metres he has gone in this round · bends, sinks, right, left hand · the right hand, how fast he goes, m/s · the left · the tool, whether he has it · the way it lies */
export function crewSheet(): { data: Float32Array; width: number; height: number } {
  const data = new Float32Array(WIDE * POSTS * THINGS * 4);
  for (let m = 0; m < POSTS; m++) {
    let went = 0, was = gunnerAt(m, 0), face = was.face;
    for (let c = 0; c < WIDE; c++) {
      const t = c / RATE, M = gunnerAt(m, t), w = workAt(m, t), dx = M.x - was.x, dz = M.z - was.z, ahead = gunnerAt(m, Math.min(ROUND, t + 0.15)), behind = gunnerAt(m, Math.max(0, t - 0.15));
      face += wrap(M.face - face);
      /* backwards he steps, unless the way is long */
      went += Math.hypot(dx, dz) * (dx * Math.sin(face) - dz * Math.cos(face) < -0.3 * Math.hypot(dx, dz) ? -1 : 1); was = M;
      [[M.x, M.z, face, went], [w.bends, w.sinks, w.onRight, w.onLeft], [...w.right, Math.hypot(ahead.x - behind.x, ahead.z - behind.z) / 0.3], w.left, [...(w.tool?.at ?? [0, 0, 0]), w.tool ? 1 : 0], w.tool?.dir ?? [0, 1, 0]].forEach((v, k) => data.set(v, ((m * THINGS + k) * WIDE + c) * 4));
    }
  }
  return { data, width: WIDE, height: POSTS * THINGS };
}

const f = (v: number): string => { const s = String(+v.toFixed(4)); return s.includes('.') ? s : `${s}.0`; };
/** For place() of every kind of figure. `gPost` — the post of the man in hand (−1: he serves no gun now), `gServe` — the second of his gun's round, `gReady` — readyAt(), `gMan` — his
 *  place in the gun's frame and the way he faces, `gGoes` — how fast he goes, m/s (0 — he stands), `gLift` — how much higher his gun stands */
export const GUNNERS_GLSL = /* glsl */ `
uniform sampler2D uCrew;
float gPost = -1.0, gServe = ${f(READY)}, gReady = 0.0, gGoes = 0.0, gLift = 0.0;
vec3 gMan = vec3(0.0);
float gunSeed(float row, float m) { return (mod(row * 37.0 + m * 11.0, 64.0) + 0.5) / 64.0; }
const vec3 CREW_REST[${POSTS}] = vec3[${POSTS}](${Array.from({ length: POSTS }, (_, m) => { const M = gunnerAt(m, READY); return `vec3(${f(M.x)}, ${f(M.z)}, ${f(M.face)})`; }).join(', ')});
vec4 crewAt(int post, int thing, float t) {
  float c = clamp(t, 0.0, ${f(ROUND)}) * ${f(RATE)}; int i = min(int(c), ${WIDE - 2}), y = post * ${THINGS} + thing;
  return mix(texelFetch(uCrew, ivec2(i, y), 0), texelFetch(uCrew, ivec2(i + 1, y), 0), c - float(i));
}
/* roundAt(), readyAt() */
void roundOf(float since, float bits, float seed) {
  float q = floor(bits * 8.0 + 0.5), before = mod(q, 2.0), now = mod(floor(q * 0.5), 2.0), next = floor(q * 0.25), tau = since - hash11(seed * 2.3) * ${f(LATE)}, early = step(tau, -1e-6);
  float t = tau + early * ${f(ROUND)}, was = mix(now, before, early), will = mix(next, now, early);
  gServe = min(mix(max(${f(READY)}, t), t, (1.0 - early) * now), mix(${f(READY)}, ${f(ROUND)}, will));
  gReady = mix(was, will, smoothstep(${f(READY - 0.5)}, ${f(READY + 2.5)}, t));
}
vec3 easeOf(float seed) { return vec3((hash11(seed * 71.9) - 0.5) * 0.34, (hash11(seed * 47.1) - 0.5) * 0.7, (hash11(seed * 29.7) - 0.5) * 2.4); }
`;

/** For the men themselves (crowd.ts FOOT_VS): the tool as the man in hand has it, and what his hands reach for; the sponge upright on the ground beside him while the battery stands by. */
export const SERVE_GLSL = (B: { rammer: number; linstock: number; charge: number }): string => /* glsl */ `
/* a point of the gun's frame as the man in hand has it: from where he stands, to his right, up, behind him */
vec3 byMan(vec3 g) { return ry(vec3(g.x - gMan.x, g.y + gLift, g.z - gMan.y), -gMan.z); }
void serveHands(int m, vec2 on0, out vec3 R, out vec3 L, out vec2 on) {
  R = byMan(crewAt(m, 2, gServe).xyz); L = byMan(crewAt(m, 3, gServe).xyz); on = on0;
  if (m == 0) { R = mix(vec3(0.29, 1.24, -0.12), R, gReady); on.y *= gReady; }
}
/* a vertex of a tool, modelled along its y, into the man's frame; false — it is not this man's, or not in his hands now */
bool toolAt(int m, int b, inout vec3 p, inout vec3 n) {
  if (b != (m == 0 ? ${B.rammer} : m == 2 ? ${B.linstock} : ${B.charge})) return false;
  vec4 at = crewAt(m, 4, gServe);
  if (at.w < 0.999) return false;
  vec3 c = byMan(at.xyz), u = ry(crewAt(m, 5, gServe).xyz, -gMan.z);
  if (m == 0) { p.y -= ${f(SPONGE / 2)}; c = mix(vec3(0.29, ${f(SPONGE / 2)}, -0.12), c, gReady); u = mix(vec3(0.0, 1.0, 0.0), u, gReady); }
  u = normalize(u);
  vec3 x = normalize(cross(u, abs(u.z) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), z = cross(x, u);
  p = c + x * p.x + u * p.y + z * p.z; n = x * n.x + u * n.y + z * n.z;
  return true;
}
`;
