/* field3d/living/man.ts — H-52: one living man as three.js draws him: his own shape mixed once out of the changes of years, weight, build and
   height; the clothes and the skin on one set of bones; three views by distance out of the same points. */
import * as THREE from 'three';
import type { Body, Motion, Part } from './data';
import { inv, minus, plus, rot, type Q, type V } from './q';
import { Rig } from './rig';

/** the bones' matrices come from our own rig, not from a tree of three's bones */
class Bones extends THREE.Skeleton {
  constructor(readonly rig: Rig) { super(Array.from({ length: rig.n }, () => new THREE.Bone()), Array.from({ length: rig.n }, () => new THREE.Matrix4())); }
  override update(): void { if (!this.rig) return; this.boneMatrices!.set(this.rig.out); if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
export type Shape = Partial<Record<'old' | 'fat' | 'thin' | 'strong' | 'tall' | 'short', number>>;
export const mixOf = (body: Body, s: Shape): number[] => body.shapes.map((n) => s[n as keyof Shape] ?? 0);

/** a part's points in this man's own shape */
export function shaped(p: Part, by: number[]): Float32Array {
  const out = new Float32Array(p.n * 3), N = 3 * p.n;
  for (let i = 0; i < N; i++) out[i] = p.pos[i]! / 17000;
  by.forEach((w, k) => { if (!w) return; const s = w * p.scale[k]!, o = k * N; for (let i = 0; i < N; i++) out[i]! += s * p.by[o + i]!; });
  return out;
}
/** normals over the seams of the sheet, and how deep each point lies in a fold (dark) or stands on its ridge (light) */
export function dressed(P: Float32Array, tris: ArrayLike<number>, weld?: Uint16Array): { normal: Float32Array; hollow: Float32Array } {
  const n = P.length / 3, N = new Float32Array(3 * n), hollow = new Float32Array(n);
  for (let t = 0; t < tris.length; t += 3) {
    const a = 3 * tris[t]!, b = 3 * tris[t + 1]!, c = 3 * tris[t + 2]!, ux = P[b]! - P[a]!, uy = P[b + 1]! - P[a + 1]!, uz = P[b + 2]! - P[a + 2]!, vx = P[c]! - P[a]!, vy = P[c + 1]! - P[a + 1]!, vz = P[c + 2]! - P[a + 2]!, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const i of [a, b, c]) { N[i]! += x; N[i + 1]! += y; N[i + 2]! += z; }
  }
  if (weld) { const S = new Map<number, [number, number, number]>(); for (let i = 0; i < n; i++) { const s = S.get(weld[i]!); if (s) { s[0] += N[3 * i]!; s[1] += N[3 * i + 1]!; s[2] += N[3 * i + 2]!; } else S.set(weld[i]!, [N[3 * i]!, N[3 * i + 1]!, N[3 * i + 2]!]); } for (let i = 0; i < n; i++) N.set(S.get(weld[i]!)!, 3 * i); }
  for (let i = 0; i < 3 * n; i += 3) { const l = Math.hypot(N[i]!, N[i + 1]!, N[i + 2]!) || 1; N[i]! /= l; N[i + 1]! /= l; N[i + 2]! /= l; }
  /* the mean of the neighbours over or under the point, along its normal, against how far off they are; spread twice so that a wide fold counts too */
  const deg = new Float32Array(n), S = new Float32Array(3 * n), R = new Float32Array(n);
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const a = tris[t + e]!, b = tris[t + ((e + 1) % 3)]!; for (const [p, q] of [[a, b], [b, a]] as const) { deg[p]!++; for (let k = 0; k < 3; k++) S[3 * p + k]! += P[3 * q + k]!; R[p]! += Math.hypot(P[3 * a]! - P[3 * b]!, P[3 * a + 1]! - P[3 * b + 1]!, P[3 * a + 2]! - P[3 * b + 2]!); } }
  for (let i = 0; i < n; i++) if (deg[i]) { let h = 0; for (let k = 0; k < 3; k++) h += (S[3 * i + k]! / deg[i]! - P[3 * i + k]!) * N[3 * i + k]!; hollow[i] = (h * deg[i]!) / (R[i]! || 1); }
  for (let pass = 0; pass < 3; pass++) { const A = new Float32Array(n), C = new Float32Array(n); for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const a = tris[t + e]!, b = tris[t + ((e + 1) % 3)]!; A[a]! += hollow[b]!; C[a]!++; A[b]! += hollow[a]!; C[b]!++; } for (let i = 0; i < n; i++) if (C[i]) hollow[i] = 0.4 * hollow[i]! + (0.75 * A[i]!) / C[i]!; }
  return { normal: N, hollow };
}
/** the points as they hang on the standing man, and the way back for a normal: cloth folded at the elbow of the bind pose has its light
    from the pose its folds were made in */
export function hung(body: Body, J: readonly V[], P: Float32Array, part: Part): { P: Float32Array; back: (N: Float32Array) => void } {
  const Q = body.hang as Q[], X: V[] = []; body.bones.forEach(([, p], b) => { const k = p === null ? -1 : body.index[p]!; X[b] = k < 0 ? J[b]! : plus(X[k]!, rot(Q[k]!, minus(J[b]!, J[k]!))); });
  const out = new Float32Array(P.length), n = part.n; for (let i = 0; i < n; i++) { const v: V = [P[3 * i]!, P[3 * i + 1]!, P[3 * i + 2]!]; for (let k = 0; k < 4; k++) { const w = part.weight[4 * i + k]! / 255; if (!w) continue; const b = part.bone[4 * i + k]!, r = plus(X[b]!, rot(Q[b]!, minus(v, J[b]!))); out[3 * i]! += w * r[0]; out[3 * i + 1]! += w * r[1]; out[3 * i + 2]! += w * r[2]; } }
  return { P: out, back: (N) => { for (let i = 0; i < n; i++) { const v: V = [N[3 * i]!, N[3 * i + 1]!, N[3 * i + 2]!]; let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { const w = part.weight[4 * i + k]! / 255; if (!w) continue; const r = rot(inv(Q[part.bone[4 * i + k]!]!), v); x += w * r[0]; y += w * r[1]; z += w * r[2]; } const l = Math.hypot(x, y, z) || 1; N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; } } };
}
export interface Worn { part: string; material: THREE.Material; change?: (P: Float32Array, part: Part) => void; more?: (g: THREE.BufferGeometry, part: Part) => void }
export class Man {
  readonly group = new THREE.Group(); readonly rig: Rig; readonly bones: Bones; readonly meshes: THREE.SkinnedMesh[] = [];
  private readonly lods: THREE.BufferGeometry[][] = []; private readonly thin: { mesh: THREE.SkinnedMesh; keep: [number, number, number] }[] = []; view = 0;
  constructor(body: Body, motion: Motion, readonly by: number[], worn: Worn[]) {
    this.rig = new Rig(body, motion, by); this.bones = new Bones(this.rig);
    for (const w of worn) {
      const p = body.parts[w.part]!, P = shaped(p, by); w.change?.(P, p); const h = hung(body, this.rig.J, P, p), d = dressed(h.P, p.lods[0]!, p.weld); h.back(d.normal); const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.normal, 3)); g.setAttribute('hollow', new THREE.BufferAttribute(d.hollow, 1));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(p.bone, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(p.weight, 4, true)); if (p.mark) g.setAttribute('mark', new THREE.BufferAttribute(Float32Array.from(p.mark), 1)); if (p.uv) g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2, true)); w.more?.(g, p);
      this.lods.push(p.lods.map((l) => { const c = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) c.setAttribute(k, a); c.setIndex(new THREE.BufferAttribute(l, 1)); return c; })); this.add(this.lods.at(-1)![0]!, w.material);
    }
  }
  /** anything more that goes with these bones: the hair, the eyes; how much of it is drawn near, at a middle distance and far off (the
      locks lie in no order, so a part of them is a thinner head of hair, over a scalp of its colour) */
  add(g: THREE.BufferGeometry, material: THREE.Material, keep?: [number, number, number]): THREE.SkinnedMesh { const m = new THREE.SkinnedMesh(g, material); m.bindMode = THREE.DetachedBindMode; m.bind(this.bones, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.meshes.push(m); this.group.add(m); if (keep) this.thin.push({ mesh: m, keep }); return m; }
  /** near 0, middle 1, far 2 */
  look(view: number): void { if (view === this.view) return; this.view = view; this.lods.forEach((l, i) => { this.meshes[i]!.geometry = l[Math.min(view, l.length - 1)]!; }); for (const { mesh, keep } of this.thin) { const k = keep[Math.min(2, view)]!, n = mesh.geometry.index!.count; mesh.visible = k > 0; mesh.geometry.setDrawRange(0, 6 * Math.round((n * k) / 6)); } }
  get triangles(): number { return this.meshes.reduce((s, m) => s + (m.visible ? Math.min(m.geometry.index?.count ?? 0, m.geometry.drawRange.count) / 3 : 0), 0); }
}
