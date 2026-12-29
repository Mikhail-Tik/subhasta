/* field3d/living/cap.ts — H-52: a felt cap that is a thing in the hands: on the head it has the head's own outline; held by its edge it
   hangs, flattens between the hands, is crushed and let go, and goes round as it is fingered. In its own frame: the band's middle is the
   origin, the crown up +Y, the front +Z, the man's left +X. */
import * as THREE from 'three';
import { cloth } from './look';
import { own, type Q, type V } from './q';

export interface CapState { at: V; turn: Q; /** 1 on the head … 0 held by the edge */ worn: number; /** half the way between the hands, m */ spread: number; /** 0…1 */ crush: number; /** how far the edge has gone round in the fingers */ spin: number }
/* from the band's inside out over the turned-up edge and up the crown: how wide (of the band), how high (m) */
const PROFILE: [number, number][] = [[0.96, 0.03], [0.97, 0.004], [1.0, -0.004], [1.055, 0.001], [1.1, 0.014], [1.13, 0.033], [1.115, 0.04], [1.08, 0.034], [1.035, 0.018], [1.02, 0.015], [1.02, 0.04], [1.0, 0.06], [0.955, 0.08], [0.87, 0.097], [0.72, 0.11], [0.5, 0.118], [0.25, 0.121], [0, 0.1215]];
const AROUND = 44;
export class Cap {
  readonly mesh: THREE.Mesh; private readonly pos: THREE.BufferAttribute; private readonly n = AROUND * PROFILE.length;
  constructor(color: number, private readonly brim: (a: number) => number, private readonly id: string) {
    const g = new THREE.BufferGeometry(), ix: number[] = [], rest = new Float32Array(this.n * 3), rn = new Float32Array(this.n * 3), h = new Float32Array(this.n);
    PROFILE.forEach(([r, y], j) => { for (let i = 0; i < AROUND; i++) { const a = (i / AROUND) * 2 * Math.PI, o = 3 * (j * AROUND + i); rest[o] = Math.sin(a) * r * 0.1; rest[o + 1] = y + 1.5; rest[o + 2] = Math.cos(a) * r * 0.1; rn[o] = Math.sin(a); rn[o + 1] = j > 13 ? 1.5 : 0.2; rn[o + 2] = Math.cos(a); h[j * AROUND + i] = j === 9 || j === 8 ? 0.05 : j < 2 ? 0.08 : 0; if (j < PROFILE.length - 1) { const b = j * AROUND + ((i + 1) % AROUND), c = j * AROUND + i; ix.push(c, b, b + AROUND, c, b + AROUND, c + AROUND); } } });
    this.pos = new THREE.BufferAttribute(new Float32Array(this.n * 3), 3); this.pos.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.pos); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n * 3), 3)); g.setAttribute('hollow', new THREE.BufferAttribute(h, 1)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setAttribute('restN', new THREE.BufferAttribute(rn, 3)); g.setIndex(ix);
    const m = cloth({ color, kind: 1, dust: 0.35, seed: own(id, 3), rough: 0.97 }), before = m.onBeforeCompile;
    /* the felt's own marks stay where they are on it while it is crushed */
    m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.vertexShader = s.vertexShader.replace('attribute float hollow;', 'attribute float hollow; attribute vec3 rest, restN;').replace('vRest = position; vRestN = normal;', 'vRest = rest; vRestN = restN;'); }; m.customProgramCacheKey = () => 'living-cap';
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  /** where the edge is at an angle from the front (the hands take it there) */
  edge(s: CapState, a: number, up = 0.03): V { return this.point(s, a, 1.07, up, 0); }
  private point(s: CapState, a: number, r: number, y: number, dents: number): V {
    const R = this.brim(a) + 0.004, wx = Math.sin(a) * R * r, wz = Math.cos(a) * R * r; if (s.worn >= 1 && !dents) return [wx, y, wz];
    /* held: an oval between the hands, the length of its edge the same */
    const c = s.crush, A = s.spread * (1 - 0.1 * c), B = Math.sqrt(Math.max(0.0012, 0.0186 - A * A)) * (1 - 0.35 * c), hi = Math.min(1, Math.max(0, (y - 0.025) / 0.097)), buckle = 1 + (0.06 + 0.16 * c) * hi * Math.sin(3 * a + 1.3 + 2 * own(this.id, 1)) + 0.05 * c * Math.sin(7 * a + 0.6);
    const lx = Math.sin(a) * A * r * buckle * (1 - 0.12 * hi), lz = Math.cos(a) * B * r * buckle - 0.016 * hi * hi, ly = y * (1 - 0.3 * hi - 0.22 * c * hi) + dents * (0.35 + c) * 0.012 * hi * Math.min(1, 1.6 * r) * Math.sin(2 * a + 5 * y / 0.12 + 1.7), k = s.worn;
    return [lx + (wx - lx) * k, ly + (y - ly) * k, lz + (wz - lz) * k];
  }
  set(s: CapState): void {
    const P = this.pos.array as Float32Array;
    PROFILE.forEach(([r, y], j) => { for (let i = 0; i < AROUND; i++) {
      const m = (i / AROUND) * 2 * Math.PI, a = m + s.spin, o = 3 * (j * AROUND + i), p = this.point(s, a, r, y, j > 9 ? 1 : 0), hi = Math.max(0, (y - 0.04) / 0.08), rim = Math.min(1, 1.7 * r);
      /* an old cap has its own shape: it leans, it is dented, its edge is not even */
      p[0] += 0.007 * hi * rim * Math.sin(2 * m + 6 * own(this.id, 4)) + 0.012 * hi * (own(this.id, 5) - 0.5); p[1] += 0.0045 * rim * Math.sin(3 * m + 6 * own(this.id, 6)) * (j > 2 && j < 9 ? 1 : 0.3) - 0.012 * rim * Math.min(1, hi) * Math.max(0, Math.sin(m * 1 + 6 * own(this.id, 7))); p[2] += 0.006 * hi * rim * Math.sin(2 * m + 2);
      P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2];
    } });
    this.pos.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.mesh.position.set(...s.at); this.mesh.quaternion.set(...s.turn);
  }
}
