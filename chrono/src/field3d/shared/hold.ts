/* field3d/shared/hold.ts — BOARD L-89: what a man of the ranks does with his musket at a second. The figures' shader (crowd.ts) used to swap one
   way of holding it for another between two frames; here every change is a movement: from which hold, to which, and how far along. And who stands
   and waits does not stand as his neighbour does: the butt by his foot, both hands on the muzzle, the musket in the crook of his arm or on his
   shoulder — and each shifts it in his own minute. A function of the second and of the man's own number, like everything on the field.
   The ways of holding it at rest and how often are ours, a reconstruction (army.ts ARMY_NOTES). */
import { hash11 } from '../drill';

/** the ways to hold it: against the left shoulder; levelled; at the cheek; loading; by the right foot; none (a gunner); on the right shoulder;
 *  at the trail; none (it is in the viewer's hand); both hands on the muzzle; in the crook of the left arm; level at the right hip, the cartridge
 *  bitten and the pan primed; upright by the right hip, held out behind him or before him, for the man there to take (L-111); upright between the knees of a man who sits (L-116) */
export const HOLD = { shoulder: 0, levelled: 1, aim: 2, load: 3, foot: 4, none: 5, right: 6, trail: 7, bare: 8, muzzle: 9, crook: 10, prime: 11, back: 12, forth: 13, knees: 14 } as const;
/** a volley, in seconds from its moment: the musket is up, the shot is gone, it is down at the hip and primed, upright and the charge rammed, back at
 *  the shoulder; and how long before the first volley of a bout and after the last the ranks stand with shouldered arms. After the shot each loads at
 *  a pace of his own: `slow` to `slow` + `spread` of these seconds. The steps follow from
 *  how the musket is made (data/research/v96/musket_1812.json); how long each takes is ours */
export const VOLLEY_AT = { up: 0.55, shot: 2.4, down: 3.2, primed: 6.6, butt: 7.6, loaded: 17, done: 17.9, slow: 0.9, spread: 0.2, ready: -12, over: 40, late: 9 } as const;
/** the last of the battalion has his musket loaded and at the shoulder, s after the volley */
export const ALL_LOADED = VOLLEY_AT.shot + (VOLLEY_AT.done - VOLLEY_AT.shot) / VOLLEY_AT.slow + 0.6;
/** a skirmisher's own round: the shot and the loading, and the run to another place in its last six seconds */
const ROUND = { loaded: 20, done: 20.9, go: 6, lift: 0.6 } as const;
/** how long a man keeps one hold at rest (from, and up to so much more), and how long he takes to change it, s */
export const REST = { from: 75, more: 110, turn: 1.3 } as const;
/** out of a hundred who wait: by the foot 48, on the muzzle 24, in the crook 18, on the shoulder 10; on the road: left shoulder, right, at the trail */
const WAITS = [[0.48, HOLD.foot], [0.72, HOLD.muzzle], [0.9, HOLD.crook], [2, HOLD.right]] as const, ROADS = [[0.5, HOLD.shoulder], [0.82, HOLD.right], [2, HOLD.trail]] as const;

export interface Held { from: number; to: number; /** 0…1 */ k: number }
const smooth = (t: number): number => { const q = Math.min(1, Math.max(0, t)); return q * q * (3 - 2 * q); };
const pick = (seed: number, n: number, road: boolean): number => { const h = hash11(seed * 71.9 + (((n % 64) + 64) % 64) * 0.377); return (road ? ROADS : WAITS).find(([q]) => h < q)![1]; };
const at = (hold: number): Held => ({ from: hold, to: hold, k: 1 }), between = (from: number, to: number, k: number): Held => ({ from, to, k: smooth(k) });
/** At rest (`road` — at the route step): which hold, and from which he comes to it. */
export function restAt(time: number, seed: number, road = false): Held {
  const P = REST.from + REST.more * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = Math.floor(u);
  return between(pick(seed, n - 1, road), pick(seed, n, road), ((u - n) * P) / REST.turn);
}
/** The second of the drill he has come to `t` seconds after the shot was given: he aims with the others and loads at his own pace. */
export const paceOf = (t: number, seed: number): number => (t < VOLLEY_AT.shot ? t : VOLLEY_AT.shot + (t - VOLLEY_AT.shot) * (VOLLEY_AT.slow + VOLLEY_AT.spread * hash11(seed * 27.1)));
const loading = (t: number, full: number): Held => {
  const V = VOLLEY_AT;
  return t < V.primed ? between(HOLD.aim, HOLD.prime, (t - V.shot) / (V.down - V.shot)) : t < full ? between(HOLD.prime, HOLD.load, (t - V.primed) / (V.butt - V.primed)) : at(HOLD.load);
};
/** In a battalion that fires, `tau` seconds after its volley (his own delay taken off); before the first of a bout `tau` is below nothing. */
export function volleyAt(tau: number, time: number, seed: number): Held {
  const h = hash11(seed * 3.7), V = VOLLEY_AT, ready = V.ready + 3 * h, over = V.over + V.late * h, end = over + REST.turn;
  /* he leaves the hold he had when the order came, and comes to the one he will have when it is carried out */
  const rest = restAt(tau < ready || tau > end ? time : tau < 0 ? time - tau + ready : time + end - tau, seed);
  if (tau < ready || tau > end) return rest;
  if (tau < 0) return between(rest.to, HOLD.shoulder, (tau - ready) / REST.turn);
  if (tau < V.shot) return between(HOLD.shoulder, HOLD.aim, tau / V.up);
  const t = paceOf(tau, seed);
  if (t < V.loaded) return loading(t, V.loaded);
  if (tau < over) return between(HOLD.load, HOLD.shoulder, (t - V.loaded) / (V.done - V.loaded));
  return between(HOLD.shoulder, rest.to, (tau - over) / REST.turn);
}
/** A skirmisher `c` seconds into his round of `P`. */
export function roundAt(c: number, P: number, seed: number): Held {
  const V = VOLLEY_AT, ready = hash11(seed * 2.9) < 0.5 ? HOLD.shoulder : HOLD.right, go = P - ROUND.go;
  if (c < V.shot) return between(HOLD.shoulder, HOLD.aim, c / V.up);
  if (c < Math.min(ROUND.loaded, go - 1.5)) return loading(c, ROUND.loaded);
  if (c < go - ROUND.lift) return between(HOLD.load, ready, (c - Math.min(ROUND.loaded, go - 1.5)) / (ROUND.done - ROUND.loaded));
  if (c < P - 1) return between(ready, HOLD.trail, (c - go + ROUND.lift) / ROUND.lift);
  return between(HOLD.trail, HOLD.shoulder, (c - P + 1) / 0.8);
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x)), V = VOLLEY_AT;
const picks = (l: readonly (readonly [number, number])[]): string => l.map(([q, m], i) => (i === l.length - 1 ? f(m) : `h < ${f(q)} ? ${f(m)} : `)).join('');
/** The same in the shader: x — from, y — to, z — how far. `uTime` and `hash11` are the program's own. */
export const HOLD_GLSL = /* glsl */ `
vec3 hdBetween(float a, float b, float k) { return vec3(a, b, smoothstep(0.0, 1.0, k)); }
float hdPick(float seed, float n, bool road) { float h = hash11(seed * 71.9 + mod(n, 64.0) * 0.377); return road ? (${picks(ROADS)}) : (${picks(WAITS)}); }
vec3 restAt(float time, float seed, bool road) {
  float P = ${f(REST.from)} + ${f(REST.more)} * hash11(seed * 37.9), u = time / P + hash11(seed * 53.1), n = floor(u);
  return hdBetween(hdPick(seed, n - 1.0, road), hdPick(seed, n, road), (u - n) * P / ${f(REST.turn)});
}
float paceOf(float t, float seed) { return t < ${f(V.shot)} ? t : ${f(V.shot)} + (t - ${f(V.shot)}) * (${f(V.slow)} + ${f(V.spread)} * hash11(seed * 27.1)); }
vec3 hdLoad(float t) { return t < ${f(V.primed)} ? hdBetween(2.0, 11.0, (t - ${f(V.shot)}) / ${f(+(V.down - V.shot).toFixed(3))}) : hdBetween(11.0, 3.0, (t - ${f(V.primed)}) / ${f(+(V.butt - V.primed).toFixed(3))}); }
vec3 volleyAt(float tau, float seed) {
  float h = hash11(seed * 3.7), ready = ${f(V.ready)} + 3.0 * h, over = ${f(V.over)} + ${f(V.late)} * h, end = over + ${f(REST.turn)};
  vec3 rest = restAt(tau < ready || tau > end ? uTime : tau < 0.0 ? uTime - tau + ready : uTime + end - tau, seed, false);
  if (tau < ready || tau > end) return rest;
  if (tau < 0.0) return hdBetween(rest.y, 0.0, (tau - ready) / ${f(REST.turn)});
  if (tau < ${f(V.shot)}) return hdBetween(0.0, 2.0, tau / ${f(V.up)});
  float t = paceOf(tau, seed);
  if (t < ${f(V.loaded)}) return hdLoad(t);
  if (tau < over) return hdBetween(3.0, 0.0, (t - ${f(V.loaded)}) / ${f(+(V.done - V.loaded).toFixed(3))});
  return hdBetween(0.0, rest.y, (tau - over) / ${f(REST.turn)});
}
vec3 roundAt(float c, float P, float seed) {
  float ready = hash11(seed * 2.9) < 0.5 ? 0.0 : 6.0, go = P - ${f(ROUND.go)}, full = min(${f(ROUND.loaded)}, go - 1.5);
  if (c < ${f(V.shot)}) return hdBetween(0.0, 2.0, c / ${f(V.up)});
  if (c < full) return hdLoad(c);
  if (c < go - ${f(ROUND.lift)}) return hdBetween(3.0, ready, (c - full) / ${f(+(ROUND.done - ROUND.loaded).toFixed(3))});
  if (c < P - 1.0) return hdBetween(ready, 7.0, (c - go + ${f(ROUND.lift)}) / ${f(ROUND.lift)});
  return hdBetween(7.0, 0.0, (c - P + 1.0) / 0.8);
}
`;
