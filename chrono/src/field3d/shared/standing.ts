/* field3d/shared/standing.ts — BOARD L-97: a horse that stands, and the man on it.

   Squadrons and teams stood for hours at Borodino, and here they stood like toys: four straight legs, every head at one height, every rider with his sabre at
   the shoulder from morning to evening. A horse at rest bears on three legs and lets one hind leg go slack, the croup down on that side; after a minute or two
   it changes over. It carries its neck low when it is tired, looks to the side, tosses its head, digs with a fore foot, whisks its tail. The rider looks about,
   sits deep, takes his hand with the sabre down on his thigh, bends to the horse's neck. Each has a time of his own.

   A function of the second and of the man's number, like everything on the field. Between the second it came (`from`) and the second it goes on (`to`) a horse
   settles and gathers itself again, each in its own time; outside of that it stands and goes as before. No hoof slides: it moves only while it is lifted, but for
   the stroke of a horse that paws, which scrapes. What a horse does at rest is common knowledge; how often, and the figures here, are ours, a reconstruction
   (army.ts ARMY_NOTES). */
import { hash11 } from '../drill';

/** settled: s after it came the first horse lets go, how many s later the last; the time it takes; the same before it goes on */
export const SETTLE = { after: 1.5, spread: 12, takes: 5, before: 2, gather: 7 } as const;
/** the hind legs: how long one bears the slack, s; out of a hundred of these spells — the left slack, the right; and how it is held: the hoof up, forward, m, on
 *  its toe, rad, the croup down, m, the body over to the side that bears, m */
export const HIND = { from: 45, more: 75, left: 0.4, right: 0.8, up: 0.035, fore: 0.07, toe: 0.62, croup: 0.036, over: 0.022, takes: 1.1 } as const;
/** how far from square a hoof may stand, m, and how high it is lifted to be set elsewhere, m; s for one foot */
export const SHIFT = { by: 0.075, lift: 0.055, takes: 0.7 } as const;
/** the horse that paws: how many of a hundred do; every how many s, strokes, s for one; s it takes to put its slack leg down first */
export const PAWS = { of: 0.1, from: 28, more: 40, strokes: 3, beat: 1.1, first: 0.8, up: 0.24, fore: 0.26 } as const;
/** the neck: down (−) or up, rad: the horse's own, and from spell to spell; aside; the toss of the head */
export const NECK = { low: -0.3, high: 0.06, by: 0.11, down: -0.44, up: 0.15, aside: 0.42, from: 9, more: 17, takes: 1.8 } as const;
export const TOSS = { from: 40, more: 90, lasts: 1.9, beat: 1.7, by: 0.15 } as const;
export const TAIL = { from: 5, more: 11, lasts: 1.5, by: 0.6 } as const;
/** the rider's look aside, rad, and his spells, s; how far he sits forward (−) or back; his sabre hand on the thigh, out of a hundred; to the horse's neck */
export const LOOK = { by: 0.95, from: 5, more: 12, takes: 0.7 } as const;
export const SEAT = { fore: -0.17, back: 0.05, from: 35, more: 60, takes: 2.2 } as const;
export const ARMS = { thigh: 0.56, from: 45, more: 90, takes: 1.6 } as const;
export const PAT = { from: 70, more: 140, lasts: 4.2, of: 0.45, bend: -0.3 } as const;

const clamp = (v: number): number => Math.min(1, Math.max(0, v)), smooth = (v: number): number => { const q = clamp(v); return q * q * (3 - 2 * q); }, mix = (a: number, b: number, k: number): number => a + (b - a) * k;
interface Spell { /** which spell of its own it is in */ n: number; /** s into it */ t: number }
const spell = (time: number, seed: number, key: number, from: number, more: number): Spell => { const P = from + more * hash11(seed * key), u = time / P + hash11(seed * (key + 6.3)), n = Math.floor(u); return { n, t: (u - n) * P }; };
const lot = (seed: number, key: number, n: number): number => hash11(seed * key + (((n % 64) + 64) % 64) * 0.377);

/** 0 — it has just come or is about to go, 1 — it is at rest. */
export function settled(time: number, from: number, to: number, seed: number): number {
  const S = SETTLE;
  return smooth((time - from - S.after - S.spread * hash11(seed * 11.9)) / S.takes) * smooth((to - time - S.before - S.gather * hash11(seed * 14.3)) / S.takes);
}

export interface Legs { /** fore left, fore right, hind left, hind right: the hoof's way from its square place — forward, aside, up, m — and how far on its toe, 0…1 */ feet: { fore: number; aside: number; up: number; toe: number }[]; /** the slack of the hind legs, 0…1: left, right */ slack: [number, number] }
const side = (seed: number, n: number): number => { const h = lot(seed, 29.3, n); return h < HIND.left ? 0 : h < HIND.right ? 1 : 2; };
const digs = (seed: number): boolean => hash11(seed * 67.1) < PAWS.of;
/** The four feet at rest, `rest` far settled. */
export function legsAt(time: number, seed: number, rest: number): Legs {
  const S = HIND, q = spell(time, seed, 17.3, S.from, S.more), was = side(seed, q.n - 1), now = side(seed, q.n);
  /* the slack foot comes down, the feet are set elsewhere one after another, then the other goes slack */
  const P = PAWS, p = spell(time, seed, 71.1, P.from, P.more), all = P.first + P.strokes * P.beat, stands = digs(seed) ? 1 - smooth(p.t / P.first) * (1 - smooth((p.t - all) / P.first)) : 1;
  const slackOf = (k: number): number => {
    const goes = was === k ? 1 - smooth(q.t / S.takes) : 0, comes = now === k ? smooth((q.t - S.takes - 4 * SHIFT.takes) / S.takes) : 0;
    return Math.max(goes, comes) * smooth(rest * 2 - 1) * stands;
  };
  const slack: [number, number] = [slackOf(0), slackOf(1)];
  const feet = [0, 1, 2, 3].map((i) => {
    const h = (n: number, key: number): number => (lot(seed, key + i * 5.9, n) * 2 - 1) * SHIFT.by, k = clamp((q.t - S.takes - i * SHIFT.takes) / SHIFT.takes), e = smooth(k);
    /* off its square place in the first half of the settling, foot after foot, and back in the last */
    const set = clamp(rest * 8 - i), w = smooth(set), lift = Math.max(Math.sin(Math.PI * k) * w, Math.sin(Math.PI * set)) * SHIFT.lift, z = i > 1 ? slack[i - 2]! : 0;
    let fore = mix(h(q.n - 1, 43.7), h(q.n, 43.7), e) * w + S.fore * z, aside = mix(h(q.n - 1, 61.3), h(q.n, 61.3), e) * 0.45 * w, up = Math.max(lift, z * S.up), toe = z;
    if (i < 2 && digs(seed) && (hash11(seed * 83.3) < 0.5 ? 0 : 1) === i && p.t > P.first && p.t < all) {
      const u = (p.t - P.first) / P.beat, s = u - Math.floor(u), r = smooth(rest * 4 - 3), down = 1 - smooth((s - 0.4) / 0.2);
      up = Math.max(up, P.up * smooth(s / 0.32) * down * r);
      fore += P.fore * smooth((s - 0.1) / 0.4) * (1 - smooth((s - 0.6) / 0.36)) * r; toe = Math.max(toe, smooth(s / 0.3) * down * r);
    }
    return { fore, aside, up, toe };
  });
  return { feet, slack };
}

export interface Neck { /** up (+), aside, rad */ pitch: number; yaw: number }
const level = (seed: number, n: number): number => { const N = NECK; return Math.min(N.up, Math.max(N.down, mix(N.low, N.high, hash11(seed * 23.9)) + (lot(seed, 37.1, n) * 2 - 1) * N.by)); };
const aside = (seed: number, n: number): number => { const h = lot(seed, 47.7, n) * 2 - 1; return Math.sign(h) * Math.max(0, Math.abs(h) - 0.45) / 0.55 * NECK.aside; };
/** The neck at rest: how low it is carried, to which side it looks, and now and then a toss. */
export function neckAt(time: number, seed: number, rest: number): Neck {
  const N = NECK, q = spell(time, seed, 31.7, N.from, N.more), k = smooth(q.t / N.takes), T = TOSS, s = spell(time, seed, 53.9, T.from, T.more);
  const toss = s.t < T.lasts ? T.by * Math.sin(2 * Math.PI * T.beat * s.t) * Math.sin((Math.PI * s.t) / T.lasts) : 0;
  return { pitch: (mix(level(seed, q.n - 1), level(seed, q.n), k) + toss) * rest, yaw: mix(aside(seed, q.n - 1), aside(seed, q.n), k) * rest };
}

export interface Rider { /** the head aside; the trunk aside; forward (−) or back */ look: number; turn: number; bend: number; /** 0 — the sabre at the shoulder, 1 — the hand on the thigh */ thigh: number; /** the left hand on the horse's neck, 0…1 */ pat: number }
const looks = (seed: number, n: number): number => { const h = lot(seed, 59.3, n) * 2 - 1; return Math.sign(h) * Math.max(0, Math.abs(h) - 0.25) / 0.75 * LOOK.by; };
/** The rider at rest. */
export function riderAt(time: number, seed: number, rest: number): Rider {
  const L = LOOK, q = spell(time, seed, 41.9, L.from, L.more), look = mix(looks(seed, q.n - 1), looks(seed, q.n), smooth(q.t / L.takes)) * rest;
  const S = SEAT, b = spell(time, seed, 73.3, S.from, S.more), bend = mix(mix(S.fore, S.back, lot(seed, 79.7, b.n - 1)), mix(S.fore, S.back, lot(seed, 79.7, b.n)), smooth(b.t / S.takes));
  const A = ARMS, a = spell(time, seed, 89.1, A.from, A.more), on = (n: number): number => (lot(seed, 97.9, n) < A.thigh ? 1 : 0), thigh = mix(on(a.n - 1), on(a.n), smooth(a.t / A.takes)) * rest;
  const P = PAT, c = spell(time, seed, 101.3, P.from, P.more), pat = hash11(seed * 107.7) < P.of && c.t < P.lasts ? smooth(c.t / 1.1) * (1 - smooth((c.t - P.lasts + 1.2) / 1.2)) * rest : 0;
  return { look: look * (1 - pat), turn: look * 0.25 * (1 - pat), bend: mix(bend * rest, P.bend, pat), thigh, pat };
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(+x.toFixed(6)));
const S = HIND, H = SHIFT, W = PAWS, N = NECK, T = TOSS, L = LOOK, E = SEAT, A = ARMS, P = PAT, Q = SETTLE;
/** The same in the shader. `uTime`, `hash11` and `PI` are the program's own. */
export const STANDING_GLSL = /* glsl */ `
float stSmooth(float v) { return smoothstep(0.0, 1.0, v); }
/* x — which spell of its own, y — s into it */
vec2 stSpell(float seed, float key, float from, float more) { float P = from + more * hash11(seed * key), u = uTime / P + hash11(seed * (key + 6.3)), n = floor(u); return vec2(n, (u - n) * P); }
float stLot(float seed, float key, float n) { return hash11(seed * key + mod(n, 64.0) * 0.377); }
float settled(float from, float to, float seed) {
  return stSmooth((uTime - from - ${f(Q.after)} - ${f(Q.spread)} * hash11(seed * 11.9)) / ${f(Q.takes)}) * stSmooth((to - uTime - ${f(Q.before)} - ${f(Q.gather)} * hash11(seed * 14.3)) / ${f(Q.takes)});
}
float stSide(float seed, float n) { float h = stLot(seed, 29.3, n); return h < ${f(S.left)} ? 0.0 : h < ${f(S.right)} ? 1.0 : 2.0; }
/* how slack the hind legs are: left, right */
vec2 slackAt(float seed, float rest) {
  vec2 q = stSpell(seed, 17.3, ${f(S.from)}, ${f(S.more)}); float was = stSide(seed, q.x - 1.0), now = stSide(seed, q.x);
  float goes = 1.0 - stSmooth(q.y / ${f(S.takes)}), comes = stSmooth((q.y - ${f(S.takes + 4 * H.takes)}) / ${f(S.takes)});
  float stands = 1.0;
  if (hash11(seed * 67.1) < ${f(W.of)}) { float t = stSpell(seed, 71.1, ${f(W.from)}, ${f(W.more)}).y; stands = 1.0 - stSmooth(t / ${f(W.first)}) * (1.0 - stSmooth((t - ${f(W.first + W.strokes * W.beat)}) / ${f(W.first)})); }
  return stands * max(vec2(was < 0.5 ? goes : 0.0, was > 0.5 && was < 1.5 ? goes : 0.0), vec2(now < 0.5 ? comes : 0.0, now > 0.5 && now < 1.5 ? comes : 0.0)) * stSmooth(rest * 2.0 - 1.0);
}
/* a foot at rest: forward, aside, up, on its toe */
vec4 hoofAt(int leg, float seed, float rest, vec2 slack) {
  float i = float(leg); vec2 q = stSpell(seed, 17.3, ${f(S.from)}, ${f(S.more)});
  float k = clamp((q.y - ${f(S.takes)} - i * ${f(H.takes)}) / ${f(H.takes)}, 0.0, 1.0), e = stSmooth(k), set = clamp(rest * 8.0 - i, 0.0, 1.0), w = stSmooth(set);
  float lift = max(sin(PI * k) * w, sin(PI * set)) * ${f(H.lift)}, z = leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0, ka = 43.7 + i * 5.9, kb = 61.3 + i * 5.9;
  vec4 r = vec4((mix(stLot(seed, ka, q.x - 1.0), stLot(seed, ka, q.x), e) * 2.0 - 1.0) * ${f(H.by)} * w + ${f(S.fore)} * z, (mix(stLot(seed, kb, q.x - 1.0), stLot(seed, kb, q.x), e) * 2.0 - 1.0) * ${f(H.by * 0.45)} * w, max(lift, z * ${f(S.up)}), z);
  if (leg < 2 && hash11(seed * 67.1) < ${f(W.of)} && (hash11(seed * 83.3) < 0.5 ? 0 : 1) == leg) {
    vec2 p = stSpell(seed, 71.1, ${f(W.from)}, ${f(W.more)});
    if (p.y > ${f(W.first)} && p.y < ${f(W.first + W.strokes * W.beat)}) {
      float s = fract((p.y - ${f(W.first)}) / ${f(W.beat)}), g = stSmooth(rest * 4.0 - 3.0), down = 1.0 - stSmooth((s - 0.4) / 0.2);
      r.z = max(r.z, ${f(W.up)} * stSmooth(s / 0.32) * down * g);
      r.x += ${f(W.fore)} * stSmooth((s - 0.1) / 0.4) * (1.0 - stSmooth((s - 0.6) / 0.36)) * g; r.w = max(r.w, stSmooth(s / 0.3) * down * g);
    }
  }
  return r;
}
float stLevel(float seed, float n) { return clamp(mix(${f(N.low)}, ${f(N.high)}, hash11(seed * 23.9)) + (stLot(seed, 37.1, n) * 2.0 - 1.0) * ${f(N.by)}, ${f(N.down)}, ${f(N.up)}); }
float stAside(float seed, float key, float n, float still, float by) { float h = stLot(seed, key, n) * 2.0 - 1.0; return sign(h) * max(0.0, abs(h) - still) / (1.0 - still) * by; }
/* the neck: up, aside */
vec2 neckAt(float seed, float rest) {
  vec2 q = stSpell(seed, 31.7, ${f(N.from)}, ${f(N.more)}), s = stSpell(seed, 53.9, ${f(T.from)}, ${f(T.more)}); float k = stSmooth(q.y / ${f(N.takes)});
  float toss = s.y < ${f(T.lasts)} ? ${f(T.by)} * sin(${f(2 * Math.PI * T.beat)} * s.y) * sin(PI * s.y / ${f(T.lasts)}) : 0.0;
  return vec2(mix(stLevel(seed, q.x - 1.0), stLevel(seed, q.x), k) + toss, mix(stAside(seed, 47.7, q.x - 1.0, 0.45, ${f(N.aside)}), stAside(seed, 47.7, q.x, 0.45, ${f(N.aside)}), k)) * rest;
}
/* the tail thrown to one side and to the other, its end after its root */
float whisk(float seed, float along, float rest) {
  vec2 q = stSpell(seed, 109.1, ${f(TAIL.from)}, ${f(TAIL.more)}); float t = q.y - 0.28 * along;
  return t > 0.0 && t < ${f(TAIL.lasts)} ? ${f(TAIL.by)} * sin(${f((2 * Math.PI) / TAIL.lasts)} * t) * sin(PI * t / ${f(TAIL.lasts)}) * rest : 0.0;
}
/* the rider: his look aside, forward or back, the hand on the thigh, the hand on the horse's neck */
vec4 riderAt(float seed, float rest) {
  vec2 q = stSpell(seed, 41.9, ${f(L.from)}, ${f(L.more)}), b = stSpell(seed, 73.3, ${f(E.from)}, ${f(E.more)}), a = stSpell(seed, 89.1, ${f(A.from)}, ${f(A.more)}), c = stSpell(seed, 101.3, ${f(P.from)}, ${f(P.more)});
  float look = mix(stAside(seed, 59.3, q.x - 1.0, 0.25, ${f(L.by)}), stAside(seed, 59.3, q.x, 0.25, ${f(L.by)}), stSmooth(q.y / ${f(L.takes)})) * rest;
  float bend = mix(${f(E.fore)}, ${f(E.back)}, mix(stLot(seed, 79.7, b.x - 1.0), stLot(seed, 79.7, b.x), stSmooth(b.y / ${f(E.takes)}))) * rest;
  float thigh = mix(stLot(seed, 97.9, a.x - 1.0) < ${f(A.thigh)} ? 1.0 : 0.0, stLot(seed, 97.9, a.x) < ${f(A.thigh)} ? 1.0 : 0.0, stSmooth(a.y / ${f(A.takes)})) * rest;
  float pat = hash11(seed * 107.7) < ${f(P.of)} && c.y < ${f(P.lasts)} ? stSmooth(c.y / 1.1) * (1.0 - stSmooth((c.y - ${f(P.lasts - 1.2)}) / 1.2)) * rest : 0.0;
  return vec4(look * (1.0 - pat), mix(bend, ${f(P.bend)}, pat), thigh, pat);
}
`;
