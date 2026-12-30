/* field3d/living/skirt.ts — H-54: the skirts of a coat in movement: thirty-two ribs round the waist, seven places down each, that swing as heavy
   cloth does, keep their length, and lie on the thighs that push them. The cloth between is drawn by wool.ts. In the man's own axes, metres. */
import * as THREE from 'three';
import type { Rig } from './rig';
import { clamp, rot, smooth, type Q, type V } from './q';

export interface Ribs { n: number; rows: number; rest: number[] }
export class Skirt {
  readonly hang: { uHang: { value: THREE.DataTexture } }; private readonly out: Float32Array; private readonly X: Float64Array; private readonly O: Float64Array; private readonly T: Float64Array; private readonly D: Float64Array; private readonly len: number[] = []; private readonly wide: number[] = []; private set = false;
  constructor(readonly ribs: Ribs, readonly rig: Rig) {
    const n = ribs.n * ribs.rows; this.out = new Float32Array(4 * n); this.X = new Float64Array(3 * n); this.O = new Float64Array(3 * n); this.T = new Float64Array(3 * n); this.D = new Float64Array(3 * n); const t = new THREE.DataTexture(this.out, ribs.n, ribs.rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; this.hang = { uHang: { value: t } };
    const d = (a: number, b: number): number => Math.hypot(ribs.rest[3 * a]! - ribs.rest[3 * b]!, ribs.rest[3 * a + 1]! - ribs.rest[3 * b + 1]!, ribs.rest[3 * a + 2]! - ribs.rest[3 * b + 2]!); for (let i = 0; i < n; i++) { this.len[i] = i >= ribs.n ? d(i, i - ribs.n) : 0; this.wide[i] = i % ribs.n ? d(i, i - 1) : 0; }
  }
  /** after the man is posed; dt in seconds */
  go(dt: number): void {
    const { rig, ribs, X, O, T, D } = this, C = ribs.n, N = C * ribs.rows, h = rig.i.hips!, q = rig.W[h]! as Q, at = rig.X[h]! as V, J = rig.J[h]! as V, f = rot(q, [0, 0, 1]), yaw = Math.atan2(f[0], f[2]), c = Math.cos(yaw), s = Math.sin(yaw);
    /* where the hips alone would carry each place (D), and where its own weight would let it hang from the waist (T) */
    for (let i = 0; i < N; i++) { const r: V = [ribs.rest[3 * i]! - J[0], ribs.rest[3 * i + 1]! - J[1], ribs.rest[3 * i + 2]! - J[2]], a = rot(q, r); for (let k = 0; k < 3; k++) D[3 * i + k] = at[k]! + a[k]!; const w = i % C, o = [0, 1, 2].map((k) => ribs.rest[3 * i + k]! - ribs.rest[3 * w + k]!); T[3 * i] = D[3 * w]! + o[0]! * c + o[2]! * s; T[3 * i + 1] = D[3 * w + 1]! + o[1]!; T[3 * i + 2] = D[3 * w + 2]! - o[0]! * s + o[2]! * c; }
    if (!this.set) { X.set(T); O.set(T); this.set = true; }
    const steps = Math.max(1, Math.round(dt * 240)), e = dt / steps;
    const legs = (['L', 'R'] as const).flatMap((k) => { const a = rig.X[rig.i['thigh' + k]!]!, b = rig.X[rig.i['shin' + k]!]!, d = rig.X[rig.i['foot' + k]!]!; return [[a, b, 0.116, 0.1], [b, d, 0.1, 0.088]] as [V, V, number, number][]; });
    if (dt > 0) for (let n = 0; n < steps; n++) {
      for (let i = C; i < N; i++) { const down = Math.floor(i / C) / (ribs.rows - 1), u = Math.abs(((i % C) / (C - 1)) * 2 - 1), w2 = 210 * (1 - down) ** 3 + 34 + 40 * smooth(0.7, 1, u), damp = Math.exp(-e * (3.4 + 9 * (1 - down) ** 2)); for (let k = 0; k < 3; k++) { const v = (X[3 * i + k]! - O[3 * i + k]!) * damp; O[3 * i + k] = X[3 * i + k]!; X[3 * i + k]! += v + (T[3 * i + k]! - X[3 * i + k]!) * w2 * e * e; } }
      for (let i = 0; i < C; i++) for (let k = 0; k < 3; k++) X[3 * i + k] = D[3 * i + k]!;
      /* the left breast of the coat lies over the right: where they overlap, the under one stays behind */
      for (let r = 1; r < ribs.rows; r++) for (let j = C - 4; j < C; j++) { const i = r * C + j, x = X[3 * i]! * c - X[3 * i + 2]! * s, z = X[3 * i]! * s + X[3 * i + 2]! * c; for (let k = 0; k < 5; k++) { const a = r * C + k, x0 = X[3 * a]! * c - X[3 * a + 2]! * s, x1 = X[3 * a + 3]! * c - X[3 * a + 5]! * s; if (x < Math.min(x0, x1) - (k === 0 ? 0.02 : 0) || x > Math.max(x0, x1)) continue; const t = Math.abs(x1 - x0) < 1e-5 ? 0 : clamp((x - x0) / (x1 - x0), 0, 1), zz = (X[3 * a]! * s + X[3 * a + 2]! * c) * (1 - t) + (X[3 * a + 3]! * s + X[3 * a + 5]! * c) * t, over = z - zz + 0.016; if (over <= 0) break; const g = Math.min(over, 0.05) * 0.1, put = (q: number, e: number): void => { X[3 * q]! += s * e; X[3 * q + 2]! += c * e; O[3 * q]! += s * e; O[3 * q + 2]! += c * e; }; put(i, -g); put(a, g); put(a + 1, g); break; /* (moved aside, not thrown: cloth on cloth does not spring) */ } }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = C; i < N; i++) this.hold(i - C, i, this.len[i]!, i < 2 * C ? 0 : 0.5, 1);
        for (let i = 2 * C; i < N; i++) { const j = i - C, l = j - C, e1 = i % C < 4 || i % C > C - 5 ? 0.35 : 0.04; for (let k = 0; k < 3; k++) { const b = X[3 * i + k]! - 2 * X[3 * j + k]! + X[3 * l + k]!; X[3 * i + k]! -= (b * e1) / 4; X[3 * j + k]! += (b * e1) / 2; if (l >= C) X[3 * l + k]! -= (b * e1) / 4; } } /* (milled cloth does not fold sharp, and its lined edge less still) */
        for (let i = C; i < N; i++) if (i % C) this.hold(i - 1, i, this.wide[i]!, 0.5, 0.25, 1.03);
        for (let i = C; i < N; i++) for (const [a, b, r0, r1] of legs) { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V, p = [X[3 * i]! - a[0], X[3 * i + 1]! - a[1], X[3 * i + 2]! - a[2]] as V, t = Math.max(0, Math.min(1, (p[0] * ab[0] + p[1] * ab[1] + p[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))), x = p[0] - ab[0] * t, z = p[2] - ab[2] * t, y = p[1] - ab[1] * t, l = Math.hypot(x, y, z), r = r0 + (r1 - r0) * t; if (l >= r || l < 1e-5) continue; /* out, and on the side of the cloth it belongs to */ const g = (r - l) / l; X[3 * i]! += x * g; X[3 * i + 1]! += y * g; X[3 * i + 2]! += z * g; O[3 * i]! += 0.85 * x * g; O[3 * i + 1]! += 0.85 * y * g; O[3 * i + 2]! += 0.85 * z * g; }
      }
    }
    for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) this.out[4 * i + k] = X[3 * i + k]! - D[3 * i + k]!; } this.hang.uHang.value.needsUpdate = true;
  }
  private hold(a: number, b: number, want: number, share: number, stiff: number, slack = 1): void { const X = this.X, x = X[3 * b]! - X[3 * a]!, y = X[3 * b + 1]! - X[3 * a + 1]!, z = X[3 * b + 2]! - X[3 * a + 2]!, l = Math.hypot(x, y, z) || 1; if (slack > 1 && l < want * slack && l > want * 0.7) return; const g = (stiff * (l - Math.max(want * (slack > 1 && l < want ? 0.7 : slack), 1e-4))) / l; X[3 * a]! += x * g * share; X[3 * a + 1]! += y * g * share; X[3 * a + 2]! += z * g * share; X[3 * b]! -= x * g * (1 - share); X[3 * b + 1]! -= y * g * (1 - share); X[3 * b + 2]! -= z * g * (1 - share); }
}
