/* field3d/living/person.ts — H-52: one peasant put together: the body's shape, a face of field3d/room/faces.ts laid on it (the same MakeHuman
   head, point for point), the eyes, the hair and the beard lock by lock, the clothes. */
import * as THREE from 'three';
import type { Face } from '../room/figure';
import { faceSource } from '../room/faces';
import type { Body, Motion, Part } from './data';
import { cloth, eye, flesh, hair, thighs, type Mood, type Thighs, type Under } from './look';
import { Man, mixOf, type Shape, type Worn } from './man';
import { clamp, cross, dot, len, minus, own, plus, rot, smooth, times, unit, type V } from './q';

export interface Looks { id: string; seed: number; shape: Shape; face: Face; old: number; skin: number; hair: number; tips: number; iris: number; beard: number; bald?: number; shirt: number; trousers: number; stripe?: number; belt: number; /** a face of his own out of the wardrobe's file (data.ts `faces`) instead of a card of field3d/room */ own?: string; /** hair cut shorter: 1 as peasants wore it */ cut?: number; /** where hair grows on the face, if not all of it */ shaven?: 'moustache' | 'whiskers' }
export interface Person { man: Man; mood: Mood; thighs: Thighs; eyesAt: V; under: Under; /** the head's own outline where a hat sits: its half-breadth by the angle from the front, in the head's bind place */ brim: (a: number) => number; crown: V; hairMeshes: THREE.SkinnedMesh[] }

/** what he has on: the parts and their cloth (the peasant's own if nothing is said) */
export type Dress = (th: Thighs, J: readonly V[]) => Worn[];
export function makePerson(body: Body, motion: Motion, L: Looks, dress?: Dress): Person {
  const mine = L.own ? body.faces[L.own]! : null;
  const by = mixOf(body, L.shape), src = faceSource(L.face, L.seed, L.old, L.shape.fat ?? 0.2, false, 0), feel = (f: Face['feel']): Float32Array => faceSource({ ...L.face, feel: f }, L.seed, L.old, L.shape.fat ?? 0.2, false, 0).q, gladQ = feel('laugh'), worryQ = feel('pain'), knitQ = feel('anger'), wonderQ = faceSource({ ...L.face, browH: (L.face.browH ?? 0) + 1, browSlant: (L.face.browSlant ?? 0) + 0.35, squint: [(L.face.squint?.[0] ?? 0) - 0.3, (L.face.squint?.[1] ?? 0) - 0.24] }, L.seed, L.old, L.shape.fat ?? 0.2, false, 0).q;
  const mood: Mood = { uFeel: { value: new THREE.Vector4() } }, th = thighs(), ij = body.index, J = body.joints.map((j, b) => [0, 1, 2].map((k) => j[k]! + by.reduce((s, w, q) => s + w * body.jointsBy[q]![b]![k]!, 0)) as V), E = times(plus(J[ij.eyeL!]!, J[ij.eyeR!]!), 0.5);
  const n0 = body.parts.skin!.n, crease = new Float32Array(2 * n0), tint = new Float32Array(3 * n0).fill(1), glad = new Float32Array(3 * n0), worry = new Float32Array(3 * n0), wonder = new Float32Array(3 * n0), knit = new Float32Array(3 * n0), feels = { glad, worry, wonder, knit }, place = new Float32Array(4 * n0); let skinP!: Float32Array;
  const change = (P: Float32Array, p: Part): void => {
    for (let i = 0; i < p.n; i++) {
      const f = p.face![i]!, y = P[3 * i + 1]!, u = p.uv![2 * i]! / 65535, v = p.uv![2 * i + 1]! / 65535, hand = body.bones[p.bone[4 * i]!]![0], isHand = /^(hand|f\d|fore)/.test(hand);
      if (mine) for (let c = 0; c < 3; c++) P[3 * i + c]! += mine.scale * mine.by[3 * i + c]!;
      if (f !== 65535) {
        const k = smooth(E[1] - 0.165, E[1] - 0.118, y), q = [-src.q[3 * f]!, src.q[3 * f + 1]!, -src.q[3 * f + 2]!] as const;
        for (let c = 0; c < 3; c++) { if (!mine) P[3 * i + c]! += k * (E[c]! + q[c]! - P[3 * i + c]!); const s = c === 1 ? 1 : -1; glad[3 * i + c] = s * k * (gladQ[3 * f + c]! - src.q[3 * f + c]!); worry[3 * i + c] = s * k * (worryQ[3 * f + c]! - src.q[3 * f + c]!); wonder[3 * i + c] = s * k * (wonderQ[3 * f + c]! - src.q[3 * f + c]!); knit[3 * i + c] = s * k * (knitQ[3 * f + c]! - src.q[3 * f + c]!); tint[3 * i + c] = src.tint[3 * f + c]!; }
      } else if (isHand) { const m = [0.93, 0.86, 0.84]; for (let c = 0; c < 3; c++) tint[3 * i + c] = m[c]!; }
      const inHead = !isHand && u >= 0.64 && v <= 0.82, inHand = isHand && u > 0.36 && u < 0.78 && v < 0.21;
      place[4 * i] = inHand ? (u - 0.36) / 0.42 : (u - 0.64) / 0.36; place[4 * i + 1] = inHand ? v / 0.21 : v / 0.82; place[4 * i + 2] = inHand ? 1 : inHead ? 0 : -1; place[4 * i + 3] = clamp(L.old);
    }
    /* (the feelings of field3d/room are a crowd's, seen for a moment; a man who plays a part has the muscles under them as well: the forehead
       that lifts the brows, the one that draws them together, the cheek that lifts the corner of the mouth and closes the eye from below.
       Neither side of a face is as quick as the other.) */
    const M = mouthOf(P, p.n, E), side = 0.16 * (own(L.id, 77) < 0.5 ? -1 : 1), hill = (x: number, y: number, rx: number, ry: number): number => Math.exp(-(x * x) / (rx * rx) - (y * y) / (ry * ry));
    for (let i = 0; i < p.n; i++) {
      if (p.face![i] === 65535) continue; const x = P[3 * i]! - E[0], y = P[3 * i + 1]! - E[1], z = P[3 * i + 2]! - E[2]; if (z < -0.06) continue;
      const g = x < 0 ? -1 : 1, a = Math.abs(x), k = 1.25 * (1 + side * g) * smooth(-0.06, -0.035, z), up = smooth(0.004, 0.017, y), brow = up * hill(a - 0.03, y - 0.024, 0.03, 0.02), inner = up * hill(a - 0.013, y - 0.021, 0.013, 0.014), low = hill(a - 0.031, y + 0.013, 0.017, 0.007), cheek = hill(a - 0.037, y + 0.034, 0.02, 0.017), corner = hill(a - 0.026, y - M, 0.014, 0.012), lips = hill(a, y - M, 0.026, 0.009) * (y > M ? -1 : 1), add = (f: Float32Array, dx: number, dy: number, dz: number): void => { f[3 * i]! += g * k * dx; f[3 * i + 1]! += k * dy; f[3 * i + 2]! += k * dz; };
      crease[2 * i] = up * hill(a, y - 0.043, 0.042, 0.02) * smooth(0.02, 0.03, y); crease[2 * i + 1] = hill(a, y - 0.02, 0.0105, 0.016);
      add(glad, 0.0052 * corner + 0.001 * cheek, 0.0062 * corner + 0.0046 * cheek + 0.0024 * low + 0.001 * brow, -0.0026 * corner + 0.0026 * cheek);
      add(worry, -0.0028 * inner, 0.0062 * inner - 0.0022 * brow * smooth(0.028, 0.045, a) - 0.0042 * corner + 0.001 * low, 0.0012 * inner);
      add(wonder, 0, 0.0082 * brow + 0.0025 * inner - 0.0006 * low, -0.0006 * brow);
      add(knit, -0.0046 * inner, -0.0052 * inner - 0.0036 * brow + 0.0022 * low + 0.0012 * lips, 0.0022 * inner);
    }
    skinP = P;
  };
  const dust = 0.55, linen = (color: number, more: object = {}): THREE.Material => cloth({ color, kind: 0, seed: L.seed, dust, ...more });
  const man = new Man(body, motion, by, [
    { part: 'skin', material: flesh(L.skin, mood), change, more: (g) => { g.setAttribute('tint', new THREE.BufferAttribute(tint, 3)); g.setAttribute('place', new THREE.BufferAttribute(place, 4)); g.setAttribute('crease', new THREE.BufferAttribute(crease, 2)); for (const [k, a] of Object.entries(feels)) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } },
    ...(dress ? dress(th, J) : [{ part: 'shirt', material: linen(L.shirt, { under: th }) }, { part: 'trousers', material: linen(L.trousers, { hide: 0.67 * (J[ij.shinL!]![1] / body.joints[ij.shinL!]![1]!), ...(L.stripe === undefined ? {} : { stripe: L.stripe }) }) }, { part: 'wraps', material: linen(0xbdb398, { dust: 0.8 }) },
    { part: 'shoes', material: cloth({ color: 0xb4915a, kind: 2, dust: 0.75, seed: L.seed }) }, { part: 'belt', material: cloth({ color: L.belt, kind: 3, dust: 0.2 }) }, { part: 'cords', material: cloth({ color: 0x8a7350, kind: 1, dust: 0.6 }) }]),
  ]);
  /* ---- the eyes ---- */
  const ball = new THREE.SphereGeometry(1, 20, 14), eg: number[] = [], ea: number[] = [], ei: number[] = [], ew: number[] = [], ix: number[] = [], bp = ball.getAttribute('position');
  (['L', 'R'] as const).forEach((s, k) => { const at = J[ij['eye' + s]!]!, e = src.eyes[k === 0 ? 0 : 1]!, c: V = mine ? plus(at, minus(mine.eyes[k]!.at, body.joints[ij['eye' + s]!]! as V)) : [Math.sign(at[0]) * Math.abs(e[0]!), E[1] + e[1]!, E[2] - e[2]!], b = ij['eye' + s]!, r = mine ? mine.eyes[k]!.r * 0.985 : src.eyeR * 0.985, o = eg.length / 3; for (let i = 0; i < bp.count; i++) { eg.push(c[0] + r * bp.getX(i), c[1] + r * bp.getY(i), c[2] + r * bp.getZ(i)); ea.push(bp.getX(i), bp.getY(i), bp.getZ(i)); ei.push(b, 0, 0, 0); ew.push(1, 0, 0, 0); } for (const q of ball.index!.array) ix.push(o + q); });
  const eyes = new THREE.BufferGeometry(); eyes.setAttribute('position', new THREE.Float32BufferAttribute(eg, 3)); eyes.setAttribute('normal', new THREE.Float32BufferAttribute(ea, 3)); eyes.setAttribute('ahead', new THREE.Float32BufferAttribute(ea, 3)); eyes.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(ei, 4)); eyes.setAttribute('skinWeight', new THREE.Float32BufferAttribute(ew, 4)); eyes.setIndex(ix); man.add(eyes, eye(L.iris));
  /* ---- the hair ---- */
  const p = body.parts.skin!, tris = p.lods[0]!, grow = new Locks(skinP, man.meshes[0]!.geometry.getAttribute('normal').array as Float32Array, tris, p, E, feels);
  const under: Under = { uBand: { value: new THREE.Vector4(99, 0, 0, 0) }, uTug: { value: new THREE.Vector4(0, 0, 0, E[1] + 0.043) } }, pal = hair(L.hair, L.tips, under), hairMeshes = [man.add(grow.head(L), pal, [1, 0.5, 0.14]), man.add(grow.beard(L), hair(L.hair, L.tips, under, mood), [1, 0.5, 0.18]), man.add(grow.brows(L), hair(L.hair, L.tips, { uBand: { value: new THREE.Vector4(99, 0, 0, 0) } }, mood), [1, 0.5, 0])];
  /* the skin the hair grows out of is dark with it: between the locks one sees roots, not bare skin */
  { const base = new THREE.Color(L.skin), dark = new THREE.Color(L.hair).multiplyScalar(0.62), t3 = [dark.r / base.r, dark.g / base.g, dark.b / base.b], near = (f: (q: V) => number, q: V): number => { let s = 0; for (const [a, b] of [[0, 0], [0.005, 0], [-0.005, 0], [0, 0.005], [0, -0.005]] as const) s += clamp(f([q[0] + a, q[1] + b, q[2]])) / 5; return s; };
    for (let i = 0; i < p.n; i++) { const q: V = [skinP[3 * i]! - E[0], skinP[3 * i + 1]! - E[1], skinP[3 * i + 2]! - E[2]]; if (q[1] < -0.15 || Math.abs(q[0]) > 0.12) continue; const k = Math.max(0.8 * near((v) => grow.scalpAt(L, v), q), (L.beard ? 0.62 : 0) * near((v) => grow.beardAt(v) * grow.kept(L, v), q)); if (k > 0) for (let c = 0; c < 3; c++) tint[3 * i + c]! *= 1 + k * (t3[c]! - 1); }
    (man.meshes[0]!.geometry.getAttribute('tint') as THREE.BufferAttribute).needsUpdate = true; }
  const crown: V = [0, E[1] + 0.043, E[2] - 0.093];
  /* the head's outline at the height of a hat's band */
  const rim = new Float32Array(48); for (let i = 0; i < p.n; i++) { const x = skinP[3 * i]!, y = skinP[3 * i + 1]!, z = skinP[3 * i + 2]! - crown[2]; if (Math.abs(y - (crown[1] - 0.12 * z * 0.6)) > 0.012 || Math.abs(x) > 0.12) continue; const a = Math.round((Math.atan2(x, z) / (2 * Math.PI) + 1) * 48) % 48; rim[a] = Math.max(rim[a]!, Math.hypot(x, z) + 0.004); }
  for (let q = 0; q < 8; q++) for (let k = 0; k < 48; k++) if (!rim[k]) rim[k] = Math.max(rim[(k + 47) % 48]!, rim[(k + 1) % 48]!); for (let q = 0; q < 3; q++) { const c = rim.slice(); for (let k = 0; k < 48; k++) rim[k] = (c[(k + 47) % 48]! + 2 * c[k]! + c[(k + 1) % 48]!) / 4; }
  return { man, mood, thighs: th, eyesAt: E, under, crown, hairMeshes, brim: (a) => { const f = (((a / (2 * Math.PI)) % 1) + 1) * 48, i = Math.floor(f), u = f - i; return rim[i % 48]! * (1 - u) + rim[(i + 1) % 48]! * u; } };
}

/** how far below the eyes the lips meet: the nearest dip between the two most forward ridges under the nose */
function mouthOf(P: Float32Array, n: number, E: V): number { let best = -0.066, dz = 9; const at = new Map<number, number>(); for (let i = 0; i < n; i++) { const x = P[3 * i]! - E[0], y = P[3 * i + 1]! - E[1], z = P[3 * i + 2]! - E[2]; if (Math.abs(x) > 0.004 || y > -0.045 || y < -0.085 || z < -0.02) continue; const k = Math.round(y / 0.002); at.set(k, Math.max(at.get(k) ?? -9, z)); } for (const [k, z] of at) { const a = at.get(k + 1), b = at.get(k - 1); if (a !== undefined && b !== undefined && z - Math.max(a, b) < 0 && z - (a + b) / 2 < dz) { dz = z - (a + b) / 2; best = k * 0.002; } } return best; }

/** hair laid lock by lock: each a ribbon that starts at the skin and lies over it the way hair falls */
class Locks {
  private readonly cells = new Map<number, number[]>(); private readonly area: number[] = []; private readonly from: number[] = [];
  constructor(private readonly P: Float32Array, private readonly N: Float32Array, private readonly T: ArrayLike<number>, private readonly part: Part, private readonly E: V, private readonly feels: Record<string, Float32Array>) {
    for (let i = 0; i < part.n; i++) { if (P[3 * i + 1]! < E[1] - 0.2) continue; const k = this.key(P[3 * i]!, P[3 * i + 1]!, P[3 * i + 2]!), c = this.cells.get(k); if (c) c.push(i); else this.cells.set(k, [i]); }
    let s = 0; for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [this.at(T[t]!), this.at(T[t + 1]!), this.at(T[t + 2]!)]; if (Math.min(a[1], b[1], c[1]) < E[1] - 0.18) continue; s += len(cross(minus(b, a), minus(c, a))); this.area.push(s); this.from.push(t); }
  }
  private at(i: number): V { return [this.P[3 * i]!, this.P[3 * i + 1]!, this.P[3 * i + 2]!]; }
  private key(x: number, y: number, z: number): number { return Math.floor(x / 0.012) * 73856093 ^ Math.floor(y / 0.012) * 19349663 ^ Math.floor(z / 0.012) * 83492791; }
  private near(p: V): [number, number] { let b = -1, d = 1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const c = this.cells.get(this.key(p[0] + i * 0.012, p[1] + j * 0.012, p[2] + k * 0.012)); if (c) for (const v of c) { const e = (this.P[3 * v]! - p[0]) ** 2 + (this.P[3 * v + 1]! - p[1]) ** 2 + (this.P[3 * v + 2]! - p[2]) ** 2; if (e < d) { d = e; b = v; } } } return [b, Math.sqrt(d)]; }
  /** points scattered over the skin where a test allows, as many as asked for */
  private roots(id: string, n: number, ok: (q: V) => number): { p: V; n: V; v: number }[] {
    const out: { p: V; n: V; v: number }[] = [], all = this.area.at(-1)!; for (let k = 0; out.length < n && k < n * 40; k++) {
      const s = own(id, 5 * k) * all; let lo = 0, hi = this.area.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (this.area[m]! < s) lo = m + 1; else hi = m; }
      const t = this.from[lo]!; let u = own(id, 5 * k + 1), w = own(id, 5 * k + 2); if (u + w > 1) { u = 1 - u; w = 1 - w; } const [a, b, c] = [this.T[t]!, this.T[t + 1]!, this.T[t + 2]!], p = plus(plus(times(this.at(a), 1 - u - w), this.at(b), u), this.at(c), w); if (own(id, 5 * k + 3) >= ok(minus(p, this.E))) continue;
      out.push({ p, n: [this.N[3 * a]!, this.N[3 * a + 1]!, this.N[3 * a + 2]!], v: a }); } return out;
  }
  private ribbons(id: string, list: { p: V; n: V; v: number; long: number; wide: number; rise: number; flow: (p: V, s: number) => V; shade: number }[], seg: number, face = false): THREE.BufferGeometry {
    const at: Record<string, number[]> = Object.fromEntries(Object.keys(this.feels).map((k) => [k, []]));
    const pos: number[] = [], nor: number[] = [], al: number[] = [], lk: number[] = [], si: number[] = [], sw: number[] = [], ix: number[] = [], C: V = [this.E[0], this.E[1] - 0.01, this.E[2] - 0.085];
    list.forEach((r, k) => {
      let p = plus(r.p, r.n, 0.001); const o = pos.length / 3, u0 = own(id, 11 * k + 1) * 0.6, step = r.long / seg; let nn = r.n, dir = unit(r.flow(p, 0));
      for (let s = 0; s <= seg; s++) {
        const v = s / seg, side = unit(cross(dir, nn)), w = r.wide * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, v + 0.25))) * (1 - 0.35 * v * v), round = unit(plus(times(nn, 0.75), unit(minus(p, C)), 0.35));
        for (const e of [-1, 1]) { const q = plus(p, side, (e * w) / 2), nq = unit(plus(round, side, e * 0.45)); pos.push(...q); nor.push(...nq); al.push(...dir); lk.push(u0 + (e > 0 ? 0.4 : 0), 0.02 + 0.96 * v, own(id, 11 * k + 2), r.shade); if (face) for (const k in at) at[k]!.push(this.feels[k]![3 * r.v]!, this.feels[k]![3 * r.v + 1]!, this.feels[k]![3 * r.v + 2]!); for (let c = 0; c < 4; c++) { si.push(this.part.bone[4 * r.v + c]!); sw.push(this.part.weight[4 * r.v + c]! / 255); } }
        if (s < seg) { const a = o + 2 * s; ix.push(a, a + 1, a + 3, a, a + 3, a + 2);
          dir = unit(plus(times(dir, 0.55), unit(r.flow(p, v)), 0.6)); let q = plus(p, dir, step); const [b, d] = this.near(q); if (b >= 0 && d < 0.03) { const nb: V = [this.N[3 * b]!, this.N[3 * b + 1]!, this.N[3 * b + 2]!], h = dot(minus(q, this.at(b)), nb), want = 0.0015 + r.rise * Math.sin(Math.PI * Math.min(1, 0.15 + 0.8 * v)); if (h < want) q = plus(q, nb, want - h); else if (d < 0.026) q = plus(q, nb, 0.6 * (want - h)); nn = unit(plus(times(nn, 0.5), nb, 0.5)); } dir = unit(minus(q, p)); p = q; }
      }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 3)); g.setAttribute('lock', new THREE.Float32BufferAttribute(lk, 4)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); if (face) for (const k in at) g.setAttribute(k, new THREE.Float32BufferAttribute(at[k]!, 3)); g.setIndex(ix); return g;
  }
  /** the head: parted in the middle, cut round at the lobe of the ear, as peasants wore it; flattened by the hat */
  scalpAt(L: Looks, q: V): number {
    const line = (q: V): number => { const a = Math.abs(Math.atan2(q[0], q[2] + 0.09)), f = [[0, 0.064], [0.5, 0.06], [0.95, 0.034], [1.25, 0.006], [1.5, -0.012], [1.9, -0.026], [2.4, -0.07], [3.15, -0.08]] as const; for (let i = 1; i < f.length; i++) if (a <= f[i]![0]) { const [x0, y0] = f[i - 1]!, [x1, y1] = f[i]!; return y0 + ((y1 - y0) * (a - x0)) / (x1 - x0); } return -0.08; };
    const ear = (q: V): boolean => Math.abs(q[0]) > 0.068 && q[1] < 0.014 && q[1] > -0.055 && q[2] > -0.12 && q[2] < -0.05, bald = L.bald ?? 0;
    const jag = 0.0035 * Math.sin(q[0] * 210 + 1.7 * L.seed) + 0.0025 * Math.sin(q[0] * 470 + q[2] * 300 + L.seed) - 0.004 * smooth(0.02, 0.045, Math.abs(q[0])) * smooth(0.03, 0.05, q[1]); return ear(q) ? 0 : smooth(-0.004, 0.017, q[1] - line(q) - jag) * (1 - bald * smooth(0.075, 0.11, q[1]) * 0.96);
  }
  head(L: Looks): THREE.BufferGeometry {
    const list = this.roots(L.id + 'h', 2300, (q) => this.scalpAt(L, q)).map((r, k) => {
      const q = minus(r.p, this.E), side = Math.sign(q[0] - 0.006 + 0.004 * Math.sin(k)) || 1, back = smooth(-0.06, -0.13, q[2]), wob = own(L.id, 900 + k) - 0.5;
      const end = -0.026 - 0.034 * back + 0.016 * (own(L.id, 3000 + k) - 0.5), fore = smooth(-0.045, -0.015, q[2]) * smooth(0.066, 0.05, Math.abs(q[0])), long = clamp(Math.min((q[1] - end) * (1.12 + 0.12 * own(L.id, 5000 + k)), fore > 0.3 ? 0.045 + 0.05 * (1 - fore) + 0.8 * Math.max(0, q[1] - 0.07) : 1), 0.02, 0.17);
      const flow = (p: V, v: number): V => { const e = minus(p, this.E), top = smooth(0.07, 0.115, e[1]), front = smooth(-0.03, 0.02, e[2]); return [side * (0.02 + 1.1 * top + 1.3 * front * (1 - top)) * (1 - 0.75 * back) + 0.3 * wob * (1 - v) - side * 0.25 * (1 - top) * v, -0.95 + 0.5 * top, -0.55 * front * (1 - top) - 0.25 * front - 0.7 * back * top + 0.2 * wob]; };
      /* (at the edge of the forehead the hair is fine and short and grows by single locks; among the rest one in five is loose: longer or
         shorter than its neighbours, and off the head) */
      const edge = 1 - smooth(0.25, 1, this.scalpAt(L, q)), loose = own(L.id, 10000 + k) < 0.2 ? 1 : 0, vary = 0.78 + 0.5 * own(L.id, 10500 + k) ** 1.5;
      return { ...r, long: long * vary * (1 - 0.35 * edge) * (L.cut ?? 1), wide: (0.0085 + 0.006 * own(L.id, 7000 + k)) * (1 - 0.6 * edge) * (1 - 0.45 * loose), rise: 0.003 + 0.005 * own(L.id, 8000 + k) + 0.007 * loose - 0.002 * edge, flow, shade: (0.72 + 0.42 * own(L.id, 9000 + k)) * (1 + 0.15 * edge) };
    });
    return this.ribbons(L.id + 'h', list, 7);
  }
  private lips: V | null = null;
  beardAt(q: V): number {
    const M = (this.lips ??= this.mouth()), lip = (v: V): boolean => ((v[0] / 0.029) ** 2 + ((v[1] - M[1]) / 0.0095) ** 2) < 1 && v[2] > M[2] - 0.03;
      const x = Math.abs(q[0]); if (q[2] < -0.095 || lip(q)) return 0;
      const top = x < 0.034 ? M[1] + 0.017 : M[1] + 0.012 + (x - 0.034) * 0.62; /* the cheek's edge climbs to the ear */
      const m = x < 0.034 && q[1] > M[1] ? 1.6 * smooth(M[1] + 0.0165, M[1] + 0.012, q[1]) : smooth(0.004, -0.014, q[1] - top + 0.003 * Math.sin(q[0] * 260 + q[2] * 190)); return q[1] < -0.128 + 0.25 * Math.max(0, -q[2] - 0.03) ? 0 : m;
  }
  /** a man of the town shaves all but his moustache, or all but the whiskers before the ear */
  kept(L: Looks, q: V): number { if (!L.shaven) return 1; const M = (this.lips ??= this.mouth()), x = Math.abs(q[0]); return L.shaven === 'moustache' ? (x < 0.031 && q[1] > M[1] + 0.005 ? 1 : 0) : smooth(0.05, 0.058, x) * smooth(M[1] - 0.012, M[1] + 0.004, q[1]); }
  /** from the hair at the temple down before the ear to the corner of the jaw, narrowing upwards */
  private whiskerAt(q: V): number { const M = (this.lips ??= this.mouth()), x = Math.abs(q[0]), k = (q[1] - (M[1] - 0.016)) / (0.02 - M[1] + 0.016); if (x < 0.05 || k < 0 || k > 1) return 0; const from = -0.074, to = -0.034 - 0.018 * smooth(0.1, 0.75, k); return smooth(from - 0.004, from + 0.003, q[2]) * smooth(to + 0.004, to - 0.005, q[2] + 0.002 * Math.sin(q[1] * 400)) * smooth(0, 0.14, k); }
  beard(L: Looks): THREE.BufferGeometry {
    const M = (this.lips ??= this.mouth()), list = this.roots(L.id + 'b', L.beard ? Math.round(2100 * clamp(L.beard + 0.3)) : 0, (q) => (L.shaven === 'whiskers' ? this.whiskerAt(q) : this.beardAt(q) * this.kept(L, q))).map((r, k) => {
      const q = minus(r.p, this.E), x = Math.abs(q[0]), s = Math.sign(q[0]) || 1, tache = q[1] > M[1] + 0.002 && x < 0.036, chin = smooth(0.05, 0.0, x) * smooth(M[1], M[1] - 0.03, q[1]), wob = own(L.id, 11000 + k) - 0.5;
      const curl = 5 + 5 * own(L.id, 11500 + k), ph = 6.28 * own(L.id, 11700 + k), short = 0.45 + 0.75 * own(L.id, 13500 + k); const long = L.shaven === 'whiskers' ? 0.012 + 0.008 * own(L.id, 13000 + k) : tache && L.shaven ? 0.012 + 0.008 * own(L.id, 12000 + k) : tache ? 0.03 + 0.016 * own(L.id, 12000 + k) : (0.016 + 0.058 * chin * short + 0.018 * own(L.id, 13000 + k)) * (0.6 + 0.8 * L.beard);
      const flow = (_p: V, v: number): V => (tache ? [s * (0.75 - 0.1 * v), (L.shaven ? -0.42 + 0.3 * v : -0.6 - 0.5 * v), 0.1 - 0.3 * v] : [-s * 0.12 * chin + 0.35 * wob + 0.42 * Math.sin(curl * v * 1.6 + ph) * (0.35 + v), -1, 0.42 * chin * (1 - v) + 0.1 + 0.25 * wob - 0.25 * smooth(0.03, 0.07, x)]);
      return { ...r, long, wide: tache ? 0.0045 : 0.0045 + 0.004 * own(L.id, 14000 + k), rise: tache ? (L.shaven ? 0.002 : 0.0035) : L.shaven ? 0.004 : 0.007 + 0.011 * chin, flow, shade: 0.75 + 0.4 * own(L.id, 15000 + k) };
    });
    return this.ribbons(L.id + 'b', list, 7, true);
  }
  brows(L: Looks): THREE.BufferGeometry {
    const thick = L.face.browThick ?? 1, list = this.roots(L.id + 'w', 900, (q) => { const x = Math.abs(q[0]); if (x < 0.012 || x > 0.052 || q[2] < -0.03) return 0; const y = (L.own ? 0.0222 : 0.0195) + (L.own ? 0.0032 : 0.006) * Math.sin(((x - 0.012) / 0.04) * 2.2) - 0.1 * Math.max(0, x - 0.04); return smooth(0.0052 * thick, 0.002, Math.abs(q[1] - y)); }).map((r, k) => { const s = Math.sign(r.p[0]), x = Math.abs(r.p[0]); return { ...r, long: 0.008 + 0.005 * own(L.id, 16000 + k), wide: 0.0015, rise: 0.0006, flow: (): V => [s, 0.55 - 14 * (x - 0.012) * 1.6 + 0.3 * (own(L.id, 17000 + k) - 0.5), 0], shade: 1.25 }; });
    return this.ribbons(L.id + 'w', list, 3, true);
  }
  private mouth(): V { return [0, mouthOf(this.P, this.part.n, this.E), 0]; }
}
export { rot };
