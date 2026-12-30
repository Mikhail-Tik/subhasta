/* field3d/shared/fray.ts — BOARD L-129: hand to hand there is no line. Two battalions met point to point along a ruler, a hundred metres long. Now the place where they meet bends and
   breaks: here one side has pressed in, there the other; the men close in knots, and between the knots both hang back and there is daylight; those behind stand apart; who has nobody
   before him at the end of the longer front laps round it. Both sides are moved by one and the same field over the ground, reckoned from the middle of the place they fight at: so
   whoever presses in finds the enemy gone back as far, and nobody comes to stand in anybody. A file moves as one, so no man passes through his comrade. Afterwards each file walks back to
   its place. The whole of it — how far, how wide, how fast — is ours, a reconstruction. A function of the place along the front
   and of the second: the figures' shader and the page (crowd.ts place(), manAt()) reckon the same. */
import { hash11 } from '../drill';

/** (ours) The long bend of the line of contact and the short ones: how far, m, and how many radians to a metre; how fast the second wanders, rad/s; how far either side hangs back between the knots, m, and how much nearer they come in them; how
 *  often the knots come, rad/m, and how unevenly; how far the files draw together in them, m; how far apart the ranks stand behind, m to a rank; how long before they meet the attackers' line breaks, s;
 *  how long the bend grows, s, and the latest file begins, s; when after the fight the files walk back and how long, s; how far the end of a longer front laps round: ahead, m, and its turn, rad */
export const FRAY = {
  a: 3.4, ka: 0.09, b: 1.2, kb: 0.27, c: 0.3, kc: 0.61, wander: 0.05, gap: 4.2, close: 0.22, kg: 0.19, uneven: 1.1, draw: 0.9, deep: 0.9,
  early: 14, runs: 12, grows: 16, late: 5, rest: 8, falls: 26, lapse: 60, lap: 3.2, laps: 9, turn: 0.75,
} as const;
/** the farthest anybody is moved, ahead or back, m; and to the side */
export const FRAY_MOST = FRAY.a + FRAY.b + FRAY.c + FRAY.gap + FRAY.deep * 2, FRAY_WIDE = FRAY.draw + 0.1;
/** from when to when it lasts, s from the second they meet, the fight itself being `clash` s long */
export const frayFrom = -FRAY.early, frayTo = (clash: number): number => clash + Math.max(FRAY.rest + FRAY.falls, FRAY.lapse) + FRAY.late + 1;
/** One side of a fight: when they meet, s; the fight's own number, 0…1; +1 — who stood, −1 — who came at him; half the enemy's front, m */
export interface Fray { at: number; seed: number; side: 1 | -1; foe: number }
/** in one number of the units' texture, exactly */
export const packFray = (q: Fray): number => q.side * (Math.max(1, Math.min(400, Math.round(q.foe))) + Math.floor(Math.min(0.999, Math.max(0, q.seed)) * 1024) / 1024);
const ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
/** How far a man is moved, m to his right and back, his turn, how much daylight there is before him, 0…1, and how fast he goes ahead, m/s. `x`, `z` — his steady place in the unit in line; `file` — the room of
 *  one file, m; `rank` — that of a rank; `since` — s from the second they met. */
export function frayed(packed: number, x: number, z: number, file: number, rank: number, since: number, clash: number): { x: number; z: number; turn: number; gap: number; v: number } {
  const side = packed < 0 ? -1 : 1, all = Math.abs(packed), foe = Math.floor(all), seed = all - foe, u = side * Math.floor(x / (file * 0.5) + 0.5) * file * 0.5;
  const at = (t: number): { x: number; z: number; turn: number; gap: number } => {
    const p = (k: number): number => 6.2831853 * hash11(seed * 31.7 + k), late = FRAY.late * (0.5 + 0.5 * Math.sin(u * 0.23 + p(6)));
    const falls = side > 0 ? 1 - ease((t - clash - FRAY.rest - late) / FRAY.falls) : 1 - ease((t - clash) / FRAY.lapse), rise = ease((t - late) / FRAY.grows) * falls, hang = (side > 0 ? ease((t - late) / FRAY.grows) : ease((t + FRAY.early) / FRAY.runs)) * falls;
    const wa = u * FRAY.ka + p(1), wb = u * FRAY.kb + p(2) + FRAY.wander * Math.min(clash, Math.max(0, t)), wc = u * FRAY.kc + p(3), wg = u * FRAY.kg + p(4) + FRAY.uneven * Math.sin(u * 0.07 + p(5));
    const f = FRAY.a * Math.sin(wa) + FRAY.b * Math.sin(wb) + FRAY.c * Math.sin(wc), slope = FRAY.a * FRAY.ka * Math.cos(wa) + FRAY.b * FRAY.kb * Math.cos(wb) + FRAY.c * FRAY.kc * Math.cos(wc);
    const s = Math.sin(wg), g = Math.min(1, Math.max(0, (s - 0.1) / 0.75)), gap = g * g * (3 - 2 * g), rank_ = Math.max(0, z) / rank;
    const over = Math.max(0, Math.abs(u) - foe - 1), lap = Math.min(1, over / FRAY.laps), to = u > 0 ? -side : side;
    return {
      x: -side * FRAY.draw * Math.cos(wg) * hang,
      z: -side * f * rise + FRAY.gap * gap * hang * (1 - lap) + FRAY.deep * rank_ * (0.5 + 0.5 * Math.sin(u * 1.3 + p(7))) * hang - (FRAY.lap * lap * (2 - lap) + FRAY.close * (1 - gap)) * rise,
      turn: (-slope - side * 0.35 * Math.cos(wg) * gap) * rise + to * FRAY.turn * lap * rise, gap: gap * hang * (1 - lap),
    };
  };
  const q = at(since), n = at(since + 0.5);
  return { ...q, v: (q.z - n.z) * 2 };
}
/** Where a wood has torn the ranks (shared/torn.ts) they close up as they come to blows, both sides, and open out again afterwards: how much of the disorder is left, 0…1 */
export const tornLeft = (since: number, clash: number): number => 1 - ease((since + FRAY.early) / FRAY.runs) * (1 - ease((since - clash - FRAY.rest) / FRAY.falls));
const F = (v: number): string => v.toFixed(3);
export const frayGlsl = (clash: number): string => /* glsl */ `
/* L-129: how far the fight moves a man from his place (shared/fray.ts frayed(), the same reckoning): to his right, back, his turn, the daylight before him */
float frayEase(float v) { float k = clamp(v, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
float tornLeft(float t) { return 1.0 - frayEase((t + ${F(FRAY.early)}) / ${F(FRAY.runs)}) * (1.0 - frayEase((t - ${F(clash)} - ${F(FRAY.rest)}) / ${F(FRAY.falls)})); }
vec4 frayAt(float side, float foe, vec4 pa, vec4 pb, float u, float back, float t) {
  float late = ${F(FRAY.late)} * (0.5 + 0.5 * sin(u * 0.23 + pb.y));
  float falls = side > 0.0 ? 1.0 - frayEase((t - ${F(clash)} - ${F(FRAY.rest)} - late) / ${F(FRAY.falls)}) : 1.0 - frayEase((t - ${F(clash)}) / ${F(FRAY.lapse)});
  float rise = frayEase((t - late) / ${F(FRAY.grows)}) * falls, hang = (side > 0.0 ? frayEase((t - late) / ${F(FRAY.grows)}) : frayEase((t + ${F(FRAY.early)}) / ${F(FRAY.runs)})) * falls;
  float wa = u * ${F(FRAY.ka)} + pa.x, wb = u * ${F(FRAY.kb)} + pa.y + ${F(FRAY.wander)} * clamp(t, 0.0, ${F(clash)}), wc = u * ${F(FRAY.kc)} + pa.z, wg = u * ${F(FRAY.kg)} + pa.w + ${F(FRAY.uneven)} * sin(u * 0.07 + pb.x);
  float f = ${F(FRAY.a)} * sin(wa) + ${F(FRAY.b)} * sin(wb) + ${F(FRAY.c)} * sin(wc), slope = ${F(FRAY.a * FRAY.ka)} * cos(wa) + ${F(FRAY.b * FRAY.kb)} * cos(wb) + ${F(FRAY.c * FRAY.kc)} * cos(wc);
  float gap = frayEase((sin(wg) - 0.1) / 0.75), over = max(0.0, abs(u) - foe - 1.0), lap = min(1.0, over / ${F(FRAY.laps)}), to = u > 0.0 ? -side : side;
  return vec4(-side * ${F(FRAY.draw)} * cos(wg) * hang,
    -side * f * rise + ${F(FRAY.gap)} * gap * hang * (1.0 - lap) + ${F(FRAY.deep)} * back * (0.5 + 0.5 * sin(u * 1.3 + pb.z)) * hang - (${F(FRAY.lap)} * lap * (2.0 - lap) + ${F(FRAY.close)} * (1.0 - gap)) * rise,
    (-slope - side * 0.35 * cos(wg) * gap) * rise + to * ${F(FRAY.turn)} * lap * rise, gap * hang * (1.0 - lap));
}
/* v — how fast he goes ahead, m/s */
vec4 frayed(float packed, vec2 a, float file, float rank, float since, out float v) {
  float side = packed < 0.0 ? -1.0 : 1.0, foe = floor(abs(packed)), seed = abs(packed) - foe, u = side * floor(a.x / (file * 0.5) + 0.5) * file * 0.5, back = max(0.0, a.y) / rank;
  float s = seed * 31.7;
  vec4 pa = 6.2831853 * vec4(hash11(s + 1.0), hash11(s + 2.0), hash11(s + 3.0), hash11(s + 4.0)), pb = 6.2831853 * vec4(hash11(s + 5.0), hash11(s + 6.0), hash11(s + 7.0), 0.0);
  vec4 q = frayAt(side, foe, pa, pb, u, back, since);
  v = (q.y - frayAt(side, foe, pa, pb, u, back, since + 0.5).y) * 2.0;
  return q;
}
`;
