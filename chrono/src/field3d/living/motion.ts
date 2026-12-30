/* field3d/living/motion.ts — H-52: the recorded movements, read at any second: between two pictures the turns are mixed; a piece can go at
   another tempo, be mirrored (a left-handed man), or be laid over another, bone by bone. */
import type { Motion } from './data';
import type { Pose } from './rig';
import { clamp, ID, inv, lerp, mix, mul, part, type Q, type V } from './q';

const twin = (n: string): string => (/L$/.test(n) ? n.slice(0, -1) + 'R' : /R$/.test(n) ? n.slice(0, -1) + 'L' : n);
export function at(m: Motion, name: string, t: number, mirror = false): Pose {
  const c = m.clips[name]!, N = m.bones.length, f = clamp(t * m.fps, 0, c.n - 1.001), i = Math.floor(f), u = f - i, q = (k: number, b: number): Q => { const o = (k * N + b) * 4; return [c.q[o]! / 32767, c.q[o + 1]! / 32767, c.q[o + 2]! / 32767, c.q[o + 3]! / 32767]; };
  const loc = m.bones.map((_, b) => mix(q(i, b), q(i + 1, b), u)), v = (a: Float32Array, k: number, o: number, n: number): number => a[k * n + o]! * (1 - u) + a[(k + 1) * n + o]! * u;
  const pose: Pose = { at: [v(c.p, i, 0, 3), v(c.p, i, 1, 3), v(c.p, i, 2, 3)], loc, feet: Array.from({ length: 8 }, (_, o) => v(c.feet, i, o, 8)) };
  return mirror ? flip(m, pose) : pose;
}
/** right becomes left */
export function flip(m: Motion, p: Pose): Pose {
  const loc = m.bones.map((n) => { const q = p.loc[m.bones.indexOf(twin(n))]!; return [q[0], -q[1], -q[2], q[3]] as Q; }), F = p.feet;
  return { at: [-p.at[0], p.at[1], p.at[2]], loc, feet: [-F[4]!, F[5]!, F[6]!, -F[7]!, -F[0]!, F[1]!, F[2]!, -F[3]!] };
}
/** b over a, by a share for each bone */
export function over(m: Motion, a: Pose, b: Pose, share: (bone: string) => number): Pose { return { at: a.at, feet: a.feet, loc: a.loc.map((q, i) => { const k = share(m.bones[i]!); return k <= 0 ? q : mix(q, b.loc[i]!, k); }) }; }
/** what a movement adds to its own beginning, laid over a pose, more or less of it */
export function adding(m: Motion, a: Pose, b: Pose, from: Pose, share: (bone: string) => number): Pose { return { at: a.at, feet: a.feet, loc: a.loc.map((q, i) => { const k = share(m.bones[i]!); return k ? mul(q, part(mul(inv(from.loc[i]!), b.loc[i]!), k)) : q; }) }; }
export const between = (a: Pose, b: Pose, k: number): Pose => ({ at: lerp(a.at, b.at, k) as V, feet: a.feet.map((x, i) => x + (b.feet[i]! - x) * k), loc: a.loc.map((q, i) => mix(q, b.loc[i]!, k)) });
export const isArm = (b: string, s?: 'L' | 'R'): boolean => /^(clav|arm|fore|hand)/.test(b) && (!s || b.endsWith(s));
export const isLeg = (b: string): boolean => /^(thigh|shin|foot|toe)/.test(b);
export const isTrunk = (b: string): boolean => /^sp/.test(b);
export const isHead = (b: string): boolean => /^(nk|head)/.test(b);
export { ID };
/** how one bone is turned in the room at second t of a piece, all that is over it counted in */
export function turnOf(m: Motion, name: string, t: number, bone: string): Q { const p = at(m, name, Math.max(0, t)); let b = m.bones.indexOf(bone), q: Q = p.loc[b]!; while ((b = m.parents[b]!) >= 0) q = mul(p.loc[b]!, q); return q; }
