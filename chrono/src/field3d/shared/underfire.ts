/* field3d/shared/underfire.ts — BOARD L-104: what the men of a line do while they stand under fire and wait.

   I. T. Radozhitsky at Borodino: «почти каждый солдат провожает ядро глазами» (Походные записки артиллериста, ч. 1, М., 1835, с. 153); A. S. Norov: there
   the talk is grave (Война и мир 1805–1812, изд. 1903, с. 45). So a man looks after the ball that has gone by, to the side it went; one says something to his
   neighbour and the neighbour turns to him, or does not; one prays under his breath, his head bowed, a Russian signs himself with the cross; most stand still.
   Of the shares we have an estimate, not a count (data/research/armies-1812: still 60, after the ball 20, whispering or crossing themselves 10, looking at a
   neighbour or an officer 10 of a hundred), and it is signed so on the field. One expression lasts two to eight seconds, a neighbour answers in 0.3 to 1 s.

   A function of the second, of the man's own number and of his place in the rank, like everything on the field. */
import { hash11 } from '../drill';
import { HOLD, restAt } from './hold';
import { type Pass, PASSES } from './startle';

/** the look after a ball: how near its way a man must stand, m, and how many of a hundred look at the near end and at the far one; how long after it has passed
 *  him he turns, and up to so much more, how long the turn takes, how long he looks and up to so much more, how long he takes to turn back, s; how far down
 *  its way he looks, m; how far a head turns, rad */
export const SEES_OFF = { near: [8, 45], of: [0.62, 0.2], after: 0.05, spread: 0.3, turns: 0.4, stay: 0.45, more: 0.75, back: 0.6, down: 40, turn: 1.15 } as const;
/** a spell of his own: from, and up to so much more, s; how many of a hundred spells he prays, and of those crosses himself if his right hand is free for it (both
 *  hands on the muzzle, or the musket in the crook of the left arm: two men of five); the head bowed so far, rad */
export const PRAYS = { from: 5.2, more: 3.4, of: 0.1, cross: 0.6, bow: 0.3 } as const;
/** a pair of neighbours in the rank: their spell, s; how many of a hundred spells one turns to the other; how many of a hundred he is answered, how much later, s;
 *  how far they turn, rad */
export const TALKS = { from: 4.4, more: 3.6, of: 0.125, answered: 0.6, late: [0.3, 1], turn: 0.98 } as const;
/** the sign of the cross: the brow, the belt, the right shoulder, the left one, and down again, s from its beginning */
export const CROSS = { brow: 0.9, belt: 1.8, right: 2.5, left: 3.1, down: 4.2 } as const;
/** going back step by step: his spell, s; how many of a hundred spells he looks over his shoulder at the enemy; how far, rad */
export const BACK = { from: 3, more: 3, of: 0.34, turn: 1.12 } as const;
/** from how loose a dressing (army.ts `living`) a line counts as under fire, and from how loose fully */
export const HOT = [0.27, 0.4] as const;

const smooth = (a: number, b: number, v: number): number => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
const spell = (time: number, seed: number, key: number, from: number, more: number): { n: number; t: number; P: number } => { const P = from + more * hash11(seed * key), u = time / P + hash11(seed * (key + 6.3)), n = Math.floor(u); return { n, t: (u - n) * P, P }; };
const lot = (seed: number, key: number, n: number): number => hash11(seed * key + (((n % 64) + 64) % 64) * 0.377);
/** a spell comes and goes without a jerk */
const held = (t: number, P: number, a: number, b: number): number => smooth(0, a, t) * (1 - smooth(P - b, P, t));

export const hotOf = (loose: number): number => smooth(HOT[0], HOT[1], loose);

/** The look after a ball: how far the head is turned, rad (+ to the right), and how much of a look it is, 0…1. */
export function seesOff(x: number, z: number, yaw: number, seed: number, time: number, passes: readonly Pass[]): { turn: number; k: number } {
  const S = SEES_OFF; let k = 0, turn = 0;
  for (const p of passes) {
    const ex = x - p.x, ez = z - p.z, along = Math.min(p.l, Math.max(0, ex * p.dx + ez * p.dz)), side = Math.hypot(ex - along * p.dx, ez - along * p.dz);
    if (side >= S.near[1] || hash11(seed * 71.9 + (p.t % 97) * 0.53) > S.of[0] + (S.of[1] - S.of[0]) * smooth(S.near[0], S.near[1], side)) continue;
    const t = time - p.t - along / p.v - S.after - S.spread * hash11(seed * 47.1), stay = S.turns + S.stay + S.more * hash11(seed * 61.7);
    const w = smooth(0, S.turns, t) * (1 - smooth(stay, stay + S.back, t)) * (1 - smooth(S.near[1] - 6, S.near[1], side));
    if (w > k) {
      k = w; let a = Math.atan2(p.x + p.dx * (along + S.down) - x, z - p.z - p.dz * (along + S.down)) - yaw; a -= 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
      turn = Math.min(S.turn, Math.max(-S.turn, a));
    }
  }
  return { turn: turn * k, k };
}
/** the longest a man looks after a ball, s after it has passed him */
export const SEEN_OFF = SEES_OFF.after + SEES_OFF.spread + SEES_OFF.turns + SEES_OFF.stay + SEES_OFF.more + SEES_OFF.back;

/* his right hand is free from this second to the end of the sign: he holds his musket so, and does not shift it meanwhile */
const free = (from: number, seed: number): boolean => { const a = restAt(from, seed), b = restAt(from + CROSS.down + 0.8, seed); return a.k >= 1 && b.k >= 1 && a.to === b.to && a.to >= HOLD.muzzle && a.to <= HOLD.crook; };
export interface Waits { /** the head aside, rad, + to the right */ turn: number; /** the head bowed, rad */ bow: number; /** s into the sign of the cross, below nought — none */ cross: number }
/** What he does of himself: `pair` — the number he shares with his neighbour, `right` — his neighbour stands to his right; `signs` — he may cross himself (a Russian
 *  at ease). */
export function waits(time: number, seed: number, pair: number, right: boolean, signs: boolean): Waits {
  const P = PRAYS, T = TALKS, q = spell(time, seed, 33.7, P.from, P.more), out: Waits = { turn: 0, bow: 0, cross: -1 }; let own = 1;
  if (lot(seed, 91.3, q.n) < P.of) {
    const sign = signs && lot(seed, 57.7, q.n) < P.cross && free(time - q.t, seed), k = sign ? held(q.t, CROSS.down + 0.8, 0.8, 0.9) : held(q.t, q.P, 0.7, 0.8);
    if (sign) out.cross = q.t;
    out.bow = P.bow * k * (sign ? 0.6 : 1 + 0.09 * Math.sin(7 * time + seed * 40)); own = 1 - k;
  }
  const w = spell(time, pair, 27.1, T.from, T.more), first = lot(pair, 83.9, w.n) < 0.5 === right;
  if (lot(pair, 63.1, w.n) >= T.of || (!first && lot(pair, 19.3, w.n) >= T.answered)) return out;
  out.turn = own * (right ? 1 : -1) * T.turn * (0.8 + 0.2 * hash11(seed * 9.7)) * held(w.t - (first ? 0 : T.late[0] + (T.late[1] - T.late[0]) * hash11(seed * 77.3)), w.P - T.late[1], 0.45, 0.6);
  return out;
}
/** Going back step by step: his look over the shoulder, rad. */
export function overShoulder(time: number, seed: number): number {
  const B = BACK, q = spell(time, seed, 45.7, B.from, B.more);
  return lot(seed, 87.7, q.n) < B.of ? (hash11(seed * 9.1) < 0.5 ? 1 : -1) * B.turn * held(q.t, q.P, 0.5, 0.6) : 0;
}

const f = (v: number): string => { const n = +v.toFixed(6); return Number.isInteger(n) ? n.toFixed(1) : String(n); };
const S = SEES_OFF, P = PRAYS, T = TALKS, C = CROSS, K = BACK;
/** The same in the shader; `uPass`, `uPassWay` (startle.ts), `uTime`, `hash11` and `PI` are the program's own. */
export const UNDERFIRE_GLSL = /* glsl */ `
vec3 ufSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec3(n, (u - n) * P, P); }
float ufLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float ufHeld(float t, float P, float a, float b) { return smoothstep(0.0, a, t) * (1.0 - smoothstep(P - b, P, t)); }
float hotOf(float loose) { return smoothstep(${f(HOT[0])}, ${f(HOT[1])}, loose); }
/* the look after a ball: the turn, how much of a look */
vec2 seesOff(vec2 at, float yaw, float seed) {
  vec2 r = vec2(0.0);
  for (int i = 0; i < ${PASSES.count}; i++) {
    vec4 q = uPass[i]; if (q.w <= 0.0) break;
    vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = clamp(dot(e, way.xy), 0.0, way.z), side = length(e - along * way.xy);
    if (side >= ${f(S.near[1])} || hash11(seed * 71.9 + mod(q.z, 97.0) * 0.53) > mix(${f(S.of[0])}, ${f(S.of[1])}, smoothstep(${f(S.near[0])}, ${f(S.near[1])}, side))) continue;
    float t = uTime - q.z - along / q.w - ${f(S.after)} - ${f(S.spread)} * hash11(seed * 47.1), stay = ${f(S.turns + S.stay)} + ${f(S.more)} * hash11(seed * 61.7);
    float w = smoothstep(0.0, ${f(S.turns)}, t) * (1.0 - smoothstep(stay, stay + ${f(S.back)}, t)) * (1.0 - smoothstep(${f(S.near[1] - 6)}, ${f(S.near[1])}, side));
    if (w > r.y) {
      vec2 d = q.xy + way.xy * (along + ${f(S.down)}) - at; float a = atan(d.x, -d.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
      r = vec2(clamp(a, -${f(S.turn)}, ${f(S.turn)}), w);
    }
  }
  r.x *= r.y;
  return r;
}
`;
/** And what a man on foot does of himself; `restAt` (hold.ts) is the program's too. */
export const WAITS_GLSL = /* glsl */ `
/* x — the head aside, y — bowed, z — s into the sign of the cross, below nought: none */
bool handFree(float from, float seed) { vec3 a = restAt(from, seed, false), b = restAt(from + ${f(C.down + 0.8)}, seed, false); return a.z >= 1.0 && b.z >= 1.0 && abs(a.y - b.y) < 0.1 && a.y > ${f(HOLD.muzzle - 0.5)} && a.y < ${f(HOLD.crook + 0.5)}; }
vec3 waits(float seed, float pair, bool right, bool signs) {
  vec3 q = ufSpell(seed, 33.7, ${f(P.from)}, ${f(P.more)}), r = vec3(0.0, 0.0, -1.0); float own = 1.0;
  if (ufLot(seed, 91.3, q.x) < ${f(P.of)}) {
    if (signs && ufLot(seed, 57.7, q.x) < ${f(P.cross)} && handFree(uTime - q.y, seed)) { own = ufHeld(q.y, ${f(C.down + 0.8)}, 0.8, 0.9); r.yz = vec2(${f(P.bow * 0.6)} * own, q.y); }
    else { own = ufHeld(q.y, q.z, 0.7, 0.8); r.y = ${f(P.bow)} * own * (1.0 + 0.09 * sin(7.0 * uTime + seed * 40.0)); }
    own = 1.0 - own;
  }
  vec3 w = ufSpell(pair, 27.1, ${f(T.from)}, ${f(T.more)}); bool first = (ufLot(pair, 83.9, w.x) < 0.5) == right;
  if (ufLot(pair, 63.1, w.x) >= ${f(T.of)} || (!first && ufLot(pair, 19.3, w.x) >= ${f(T.answered)})) return r;
  float late = first ? 0.0 : ${f(T.late[0])} + ${f(T.late[1] - T.late[0])} * hash11(seed * 77.3);
  r.x = own * (right ? 1.0 : -1.0) * ${f(T.turn)} * (0.8 + 0.2 * hash11(seed * 9.7)) * ufHeld(w.y - late, w.z - ${f(T.late[1])}, 0.45, 0.6);
  return r;
}
float overShoulder(float seed) {
  vec3 q = ufSpell(seed, 45.7, ${f(K.from)}, ${f(K.more)});
  return ufLot(seed, 87.7, q.x) < ${f(K.of)} ? (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * ${f(K.turn)} * ufHeld(q.y, q.z, 0.5, 0.6) : 0.0;
}
/* where the right hand is t s into the sign of the cross: the brow, the belt, the right shoulder, the left one; w — how far the arm is up from its own place */
vec4 crossing(float t) {
  vec3 h = vec3(0.012, 1.585, -0.172);
  h = mix(h, vec3(0.0, 1.13, -0.2), smoothstep(${f(C.brow + 0.25)}, ${f(C.belt)}, t));
  h = mix(h, vec3(0.15, 1.41, -0.165), smoothstep(${f(C.belt + 0.12)}, ${f(C.right)}, t));
  h = mix(h, vec3(-0.125, 1.41, -0.165), smoothstep(${f(C.right + 0.1)}, ${f(C.left)}, t));
  return vec4(h, smoothstep(0.0, ${f(C.brow)}, t) * (1.0 - smoothstep(${f(C.left + 0.25)}, ${f(C.down)}, t)));
}
`;
