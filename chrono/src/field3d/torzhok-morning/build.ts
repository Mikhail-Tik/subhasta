/* field3d/torzhok-morning/build.ts — G-8: what the living body (field3d/living, H-52) needs to become two more people, without a line of it
   changed: a head cast after portraits laid on its skin as a face of its own, and another build of the same man (a boy of twelve) as one
   more shape of the body's file. */
import type { Body, OwnFace, Part } from '../living/data';
import { mixOf, shaped, type Shape } from '../living/man';
import { smooth, type V } from '../living/q';

export const jointsOf = (body: Body, by: number[]): V[] => body.joints.map((j, b) => [0, 1, 2].map((k) => j[k]! + by.reduce((s, w, q) => s + w * body.jointsBy[q]![b]![k]!, 0)) as V);

/** a head in the one lay of all heads of field3d/room (4164 points): metres from the eyes' middle, the face toward −z, his left at −x */
export interface Cast { q: Float32Array; eyes: number[][]; /** the radius of the eyeball itself, m */ ball: number }
/** a change of the cast by hand: the point from the eyes' middle (x to his left, y up, z forward), what is added to it */
export type Touch = (x: number, y: number, z: number, out: V) => void;

/** The cast as a face of the body's own (living/person.ts `own`): where each point of the skin goes for a man of this shape. */
/** how much the skin is smoothed at a point of the head, 0…1 (a child has no folds; an old man's cheeks are soft) */
export type Soften = (x: number, y: number, z: number) => number;
/** `neck`: between which heights under the eyes the cast gives way to the body's own neck (a child's chin is higher, and the skin under
    it must be the cast's too) */
export function ownFace(body: Body, shape: Shape, cast: Cast, touch?: Touch, soften?: Soften, passes = 6, neck: [number, number] = [0.165, 0.118]): OwnFace {
  const by = mixOf(body, shape), p = body.parts.skin!, P = shaped(p, by), J = jointsOf(body, by), i = body.index, E: V = [0, (J[i.eyeL!]![1] + J[i.eyeR!]![1]) / 2, (J[i.eyeL!]![2] + J[i.eyeR!]![2]) / 2];
  if (cast.q.length !== 3 * 4164) throw new Error('torzhok-morning: the cast is not in the lay of the heads');
  const d = new Float32Array(3 * p.n), out: V = [0, 0, 0], headBones = new Set(['head', 'jaw', 'eyeL', 'eyeR', 'lidL', 'lidR', 'bagL', 'bagR', 'nk2'].map((n) => i[n]!));
  for (let v = 0; v < p.n; v++) {
    const f = p.face![v]!, o = 3 * v;
    if (f !== 65535) { const k = smooth(E[1] - neck[0], E[1] - neck[1], P[o + 1]!), q = [-cast.q[3 * f]!, cast.q[3 * f + 1]!, -cast.q[3 * f + 2]!]; for (let c = 0; c < 3; c++) d[o + c] = k * (E[c]! + q[c]! - P[o + c]!); }
    if (touch && headBones.has(p.bone[4 * v]!)) { out[0] = out[1] = out[2] = 0; touch(P[o]! + d[o]! - E[0], P[o + 1]! + d[o + 1]! - E[1], P[o + 2]! + d[o + 2]! - E[2], out); d[o] += out[0]; d[o + 1] += out[1]; d[o + 2] += out[2]; }
  }
  if (soften) {
    /* each point toward the mean of its neighbours, as much as asked; the copies of a point along a seam of the sheet move as one */
    const id = (v: number): number => (p.weld ? p.weld[v]! : v), first = new Map<number, number>(), near = new Map<number, Set<number>>(), tris = p.lods[0]!, w = new Float32Array(p.n);
    for (let v = 0; v < p.n; v++) { if (!first.has(id(v))) first.set(id(v), v); if (headBones.has(p.bone[4 * v]!)) w[v] = soften(P[3 * v]! + d[3 * v]! - E[0], P[3 * v + 1]! + d[3 * v + 1]! - E[1], P[3 * v + 2]! + d[3 * v + 2]! - E[2]); }
    for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const a = id(tris[t + e]!), b = id(tris[t + ((e + 1) % 3)]!); if (a === b) continue; (near.get(a) ?? near.set(a, new Set()).get(a)!).add(b); (near.get(b) ?? near.set(b, new Set()).get(b)!).add(a); }
    const Q = new Float32Array(3 * p.n); for (let k = 0; k < 3 * p.n; k++) Q[k] = P[k]! + d[k]!;
    for (let pass = 0; pass < passes; pass++) { const R = Q.slice(); for (const [a, set] of near) { const v = first.get(a)!; if (w[v]! <= 0) continue; let x = 0, y = 0, z = 0; for (const b of set) { const u = first.get(b)!; x += Q[3 * u]!; y += Q[3 * u + 1]!; z += Q[3 * u + 2]!; } const k = 0.6 * w[v]!, n = set.size; R[3 * v] = Q[3 * v]! + k * (x / n - Q[3 * v]!); R[3 * v + 1] = Q[3 * v + 1]! + k * (y / n - Q[3 * v + 1]!); R[3 * v + 2] = Q[3 * v + 2]! + k * (z / n - Q[3 * v + 2]!); } Q.set(R); }
    for (let v = 0; v < p.n; v++) if (first.get(id(v)) === v) for (let c = 0; c < 3; c++) d[3 * v + c] = Q[3 * v + c]! - P[3 * v + c]!;
    for (let v = 0; v < p.n; v++) { const u = first.get(id(v))!; if (u !== v && w[u]! > 0) for (let c = 0; c < 3; c++) d[3 * v + c] = Q[3 * u + c]! - P[3 * v + c]!; }
  }
  const eyes = (['L', 'R'] as const).map((s) => { const e = cast.eyes[s === 'L' ? (cast.eyes[0]![0]! < 0 ? 0 : 1) : (cast.eyes[0]![0]! < 0 ? 1 : 0)]!, c: V = [-e[0]!, E[1] + e[1]!, E[2] - e[2]!], b = i['eye' + s]!; return { at: [0, 1, 2].map((k) => body.joints[b]![k]! + c[k]! - J[b]![k]!) as V, r: cast.ball / 0.985 }; });
  /* (the file keeps such a face in bytes with a scale; ours is in metres as it is: the reader only multiplies) */
  return { by: d as unknown as Int8Array, scale: 1, eyes };
}

/** how a bone of another build differs: its length along itself and its girth across */
export type Limb = (bone: string) => [len: number, girth: number];
const UPRIGHT = /^(hips|sp\d|nk\d|head|jaw|eye|lid|bag)/;

/** The same man in another build, as one more shape of the file (`name`): every joint and every point of the skin and the clothes moved
    with its bones. The shapes already there (years, weight, height) go on working over it. */
export function withBuild(body: Body, name: string, limb: Limb): Body {
  const n = body.bones.length, J = body.joints as V[], parent = body.bones.map(([, p]) => (p === null ? -1 : body.index[p]!)), kids: number[][] = J.map(() => []); parent.forEach((p, b) => { if (p >= 0) kids[p]!.push(b); });
  const axis: V[] = [], G: number[][] = [];
  for (let b = 0; b < n; b++) {
    const nm = body.bones[b]![0]; let a: V = [0, 1, 0];
    if (!UPRIGHT.test(nm)) { let far = 0; for (const c of kids[b]!) { const v: V = [J[c]![0] - J[b]![0], J[c]![1] - J[b]![1], J[c]![2] - J[b]![2]], l = Math.hypot(...v); if (l > far) { far = l; a = [v[0] / l, v[1] / l, v[2] / l]; } } if (!far && parent[b]! >= 0) a = axis[parent[b]!]!; }
    axis[b] = a; const [l, g] = limb(nm); G[b] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (r === c ? g : 0) + (l - g) * a[r]! * a[c]!));
  }
  const by3 = (m: number[], v: V): V => [m[0]! * v[0] + m[1]! * v[1] + m[2]! * v[2], m[3]! * v[0] + m[4]! * v[1] + m[5]! * v[2], m[6]! * v[0] + m[7]! * v[1] + m[8]! * v[2]];
  const N: V[] = []; for (let b = 0; b < n; b++) { const p = parent[b]!; if (p < 0) { const [l] = limb('legs'); N[b] = [J[b]![0], J[b]![1] * l, J[b]![2]]; } else { const s = by3(G[p]!, [J[b]![0] - J[p]![0], J[b]![1] - J[p]![1], J[b]![2] - J[p]![2]]); N[b] = [N[p]![0] + s[0], N[p]![1] + s[1], N[p]![2] + s[2]]; } }
  /* the feet stay on the ground: the whole is set down by what the soles would otherwise be off it */
  const sole = (b: number, at: V[]): number => at[b]![1]; const drop = sole(body.index.toeL!, N) - sole(body.index.toeL!, J); for (const v of N) v[1] -= drop;
  const K = body.shapes.length, parts: Record<string, Part> = {};
  for (const [key, p] of Object.entries(body.parts)) {
    const M = 3 * p.n, all = new Float32Array((K + 1) * M); for (let k = 0; k < K; k++) { const s = p.scale[k]!; for (let q = 0; q < M; q++) all[k * M + q] = s * p.by[k * M + q]!; }
    for (let v = 0; v < p.n; v++) { const x: V = [p.pos[3 * v]! / 17000, p.pos[3 * v + 1]! / 17000, p.pos[3 * v + 2]! / 17000], t: V = [0, 0, 0]; let sum = 0;
      for (let c = 0; c < 4; c++) { const w = p.weight[4 * v + c]! / 255; if (!w) continue; const b = p.bone[4 * v + c]!, s = by3(G[b]!, [x[0] - J[b]![0], x[1] - J[b]![1], x[2] - J[b]![2]]); t[0] += w * (N[b]![0] + s[0]); t[1] += w * (N[b]![1] + s[1]); t[2] += w * (N[b]![2] + s[2]); sum += w; }
      for (let c = 0; c < 3; c++) all[K * M + 3 * v + c] = sum ? t[c]! / sum - x[c]! : 0; }
    parts[key] = { ...p, by: all as unknown as Int8Array, scale: [...p.scale.slice(0, K).map(() => 1), 1] };
  }
  return { ...body, shapes: [...body.shapes, name], jointsBy: [...body.jointsBy, N.map((v, b) => [v[0] - J[b]![0], v[1] - J[b]![1], v[2] - J[b]![2]])], parts };
}
