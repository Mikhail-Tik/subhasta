/* field3d/shared/startle.ts — BOARD L-98: men under fire.

   L. Roth von Schreckenstein, who stood for hours under the guns of Borodino with the 4th cavalry corps, saw that the men held out "äußerst ruhig im stärksten
   Feuer", and yet the ducking never quite ceased when the balls swept close over the ranks: few men have themselves so in hand that the body does not move of
   itself, though the danger is long past in the moment a man bends; old soldiers did it too, after hours of fire. And the men looked round at those who were
   shot down quite near them (Die Kavallerie in der Schlacht an der Moskwa, Münster, 1855, p. 42, note 28; data/research/v98/roth_1855.json).

   So where a ball goes low past a man he bends a moment after it has passed, each in his own moment and as far as he does, and straightens again; a few do not
   stir. Those who stand by a man who falls turn their heads to him for a few seconds. Nobody leaves his place. Which balls pass at a second is told by their
   flight (fire.ts), who falls and when by the losses of the day; all of it is a function of the second. How many bend, how far and for how long is ours, a
   reconstruction (army.ts ARMY_NOTES). */
import { hash11 } from '../drill';

/** balls told to the figures at once — those whose low way is nearest to the eye, no farther than `reach` m from it; for how long after, s */
export const PASSES = { count: 8, reach: 130, after: 2.6 } as const;
/** a ball goes low where it is no higher over the ground than this, m (a rider's shako is at 2.7); not over its own guns: so far from the muzzle, m.
 *  How far aside of its way it bends a man, m — all within the first, none beyond the second; and beyond the ends of the low stretch */
export const CLOSE = { low: 4, off: 60, side: [2.5, 7.5], ends: 5 } as const;
/** a man bends this long after it has passed, s, and up to so much more; how fast; how long he stays so, and up to so much more; how long he takes to straighten;
 *  how many of a hundred never do */
export const DUCK = { after: 0.1, spread: 0.24, in: 0.17, stay: 0.3, more: 0.65, out: 0.95, firm: 0.14 } as const;
/** the fallen the men look round at: the nearest to the eye; how near them a man must stand, m; when he turns his head, and for how long, s; how far he can, rad */
export const NEIGHBOUR = { count: 8, reach: 60, near: [3, 5], after: 0.35, spread: 0.6, turns: 0.45, stay: 1.8, more: 2.6, back: 0.7, turn: 1.25, blind: 2.3 } as const;
/** the longest a man looks round, s after the fall */
export const LOOKS = NEIGHBOUR.after + NEIGHBOUR.spread + NEIGHBOUR.turns + NEIGHBOUR.stay + NEIGHBOUR.more + NEIGHBOUR.back;

/** A stretch on which a ball goes low over the ground: where and when it begins, the way it goes (a unit vector on the ground), how long it is, m, and how
 *  fast the ball goes there, m/s. */
export interface Pass { x: number; z: number; t: number; dx: number; dz: number; v: number; l: number }
export interface Down { x: number; z: number; t: number }

const smooth = (a: number, b: number, v: number): number => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
/** How far a man at (x, z) bends at a second, 0…1. */
export function ducks(x: number, z: number, seed: number, time: number, passes: readonly Pass[]): number {
  let most = 0;
  for (const p of passes) {
    const ex = x - p.x, ez = z - p.z, along = ex * p.dx + ez * p.dz, side = Math.abs(ex * p.dz - ez * p.dx);
    const near = (1 - smooth(CLOSE.side[0], CLOSE.side[1], side)) * smooth(-CLOSE.ends, 0, along) * (1 - smooth(p.l, p.l + CLOSE.ends, along));
    if (near <= 0) continue;
    const own = hash11(seed * 53.3 + (p.t % 97) * 0.71), much = own < DUCK.firm ? 0 : 0.4 + 0.6 * hash11(seed * 19.7 + 3.1);
    const t = time - p.t - along / p.v - DUCK.after - DUCK.spread * hash11(seed * 31.3), stay = DUCK.in + DUCK.stay + DUCK.more * hash11(seed * 67.9);
    most = Math.max(most, Math.min(1, near * 1.4) * much * smooth(0, DUCK.in, t) * (1 - smooth(stay, stay + DUCK.out, t)));
  }
  return most;
}
/** Where he looks: how far his head is turned, rad (+ to the right), and how much of a look it is, 0…1. */
export function looksRound(x: number, z: number, yaw: number, seed: number, time: number, down: readonly Down[]): { turn: number; k: number } {
  const N = NEIGHBOUR; let k = 0, turn = 0;
  for (const f of down) {
    const ex = f.x - x, ez = f.z - z, r = Math.hypot(ex, ez), t = time - f.t - N.after - N.spread * hash11(seed * 43.7), stay = N.turns + N.stay + N.more * hash11(seed * 29.9);
    let a = Math.atan2(ex, -ez) - yaw; a -= 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
    const w = (1 - smooth(N.near[0], N.near[1], r)) * (1 - smooth(N.blind - 0.3, N.blind, Math.abs(a))) * smooth(0, N.turns, t) * (1 - smooth(stay, stay + N.back, t));
    if (w > k) { k = w; turn = Math.min(N.turn, Math.max(-N.turn, a)); }
  }
  return { turn: turn * k, k };
}

/** The balls of this second, nearest first, for the figures' shader (STARTLE_GLSL); an empty list — nobody bends. */
export function tellPasses(at: { set(x: number, y: number, z: number, w: number): unknown }[], way: { set(x: number, y: number, z: number): unknown }[], list: readonly Pass[]): void {
  at.forEach((q, i) => { const p = list[i]; q.set(p?.x ?? 0, p?.z ?? 0, p?.t ?? 0, p?.v ?? 0); way[i]!.set(p?.dx ?? 0, p?.dz ?? 0, p?.l ?? 0); });
}

const f = (v: number): string => { const n = +v.toFixed(6); return Number.isInteger(n) ? n.toFixed(1) : String(n); };
const N = NEIGHBOUR, C = CLOSE, D = DUCK;
/** The same in the shader: uPass — x, z, the second, the speed (0: none); uPassWay — which way and how far; uDown — x, z, the second of a fall (below nought: none). */
export const STARTLE_GLSL = /* glsl */ `
uniform vec4 uPass[${PASSES.count}];
uniform vec3 uPassWay[${PASSES.count}];
uniform vec3 uDown[${N.count}];
/* x — how far he bends, y — how far his head is turned, z — how much of a look it is */
vec3 startled(vec2 at, float yaw, float seed) {
  vec3 r = vec3(0.0);
  for (int i = 0; i < ${PASSES.count}; i++) {
    vec4 q = uPass[i]; if (q.w <= 0.0) break;
    vec3 way = uPassWay[i]; vec2 e = at - q.xy; float along = dot(e, way.xy), side = abs(e.x * way.y - e.y * way.x);
    float near = (1.0 - smoothstep(${f(C.side[0])}, ${f(C.side[1])}, side)) * smoothstep(-${f(C.ends)}, 0.0, along) * (1.0 - smoothstep(way.z, way.z + ${f(C.ends)}, along));
    if (near <= 0.0) continue;
    float much = hash11(seed * 53.3 + mod(q.z, 97.0) * 0.71) < ${f(D.firm)} ? 0.0 : 0.4 + 0.6 * hash11(seed * 19.7 + 3.1);
    float t = uTime - q.z - along / q.w - ${f(D.after)} - ${f(D.spread)} * hash11(seed * 31.3), stay = ${f(D.in + D.stay)} + ${f(D.more)} * hash11(seed * 67.9);
    r.x = max(r.x, min(1.0, near * 1.4) * much * smoothstep(0.0, ${f(D.in)}, t) * (1.0 - smoothstep(stay, stay + ${f(D.out)}, t)));
  }
  for (int i = 0; i < ${N.count}; i++) {
    vec3 q = uDown[i]; if (q.z < 0.0) break;
    vec2 e = q.xy - at; float away = length(e); if (away > ${f(N.near[1])}) continue;
    float t = uTime - q.z - ${f(N.after)} - ${f(N.spread)} * hash11(seed * 43.7), stay = ${f(N.turns + N.stay)} + ${f(N.more)} * hash11(seed * 29.9);
    float a = atan(e.x, -e.y) - yaw; a -= 2.0 * PI * floor((a + PI) / (2.0 * PI));
    float w = (1.0 - smoothstep(${f(N.near[0])}, ${f(N.near[1])}, away)) * (1.0 - smoothstep(${f(N.blind - 0.3)}, ${f(N.blind)}, abs(a))) * smoothstep(0.0, ${f(N.turns)}, t) * (1.0 - smoothstep(stay, stay + ${f(N.back)}, t));
    if (w > r.z) { r.z = w; r.y = clamp(a, -${f(N.turn)}, ${f(N.turn)}); }
  }
  r.y *= r.z;
  return r;
}
`;
