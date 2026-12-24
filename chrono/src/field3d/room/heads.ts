/* The detailed heads of the key people, for the near view only (board P-11). The base mesh and the targets of MakeHuman (CC0 1.0,
   tools/gen_heads.py, data/research/heads/spec.json) give each person a head with the true forms our own oval skull cannot carry: the
   lids and the sockets, the wings of the nose, the lips, the folds from the nose to the mouth, the double chin. The head is laid where
   our own head is (its eyes on ours) and its vault is drawn onto our skull, so that the hair, the brows and the caps made for our skull
   (figure.ts) sit on it as before. Far off, and in the shadows, the figure keeps its own head. */
import * as THREE from 'three';
import data from './heads.generated.json';
import { eyeAt, type Face, frontZ, headAt } from './figure';

interface Baked { pos: string; tint: string; eyes: number[][]; eyeR: number; mouth: number; nose: number[]; basis: string }
const PEOPLE = data.people as Record<string, Baked>;
const raw = (b64: string): Uint8Array => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
let tris: Uint16Array | null = null;
const trisOf = (): Uint16Array => { if (!tris) { const b = raw(data.tris); tris = new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2); } return tris; };

let on = true;
/** the detailed heads in use (the stand turns them off to show the head of before beside them) */
export const useDetailedHeads = (yes: boolean): void => { on = yes; };
/** who has a detailed head */
export const hasDetailedHead = (id: string | undefined): boolean => on && !!id && id in PEOPLE;
/** where the detailed heads come from, for the card and the layer of knowledge */
export const HEAD_SOURCE = data.source;

/* ———— our skull as a solid, to draw the vault onto: rows of the head's height, each the ring of the skull about the head's axis ———— */
const ROWS = 58, AROUND = 96, LOW = -0.114, HIGH = 0.114;
function skullOf(face: Face): { phi: Float32Array; rho: Float32Array } {
  const phi = new Float32Array(ROWS * AROUND), rho = new Float32Array(ROWS * AROUND);
  for (let r = 0; r < ROWS; r++) {
    const y = LOW + ((HIGH - LOW) * r) / (ROWS - 1), ring: [number, number][] = [];
    for (let a = 0; a < AROUND; a++) { const t = (a / AROUND) * Math.PI * 2, [x, , z] = headAt(y, Math.cos(t), Math.sin(t), face); ring.push([Math.atan2(z, x), Math.hypot(x, z)]); }
    ring.sort((p, q) => p[0] - q[0]);
    ring.forEach(([f, d], a) => { phi[r * AROUND + a] = f; rho[r * AROUND + a] = d; });
  }
  return { phi, rho };
}
/** how far our skull reaches from the head's axis at a height (of the skull, before the face's length) and a bearing about the axis */
function reach(sk: { phi: Float32Array; rho: Float32Array }, y: number, f: number): number {
  const at = ((y - LOW) / (HIGH - LOW)) * (ROWS - 1);
  if (at <= 0 || at >= ROWS - 1) return 0;
  const r0 = Math.floor(at), k = at - r0, row = (r: number): number => {
    let lo = 0, hi = AROUND - 1;
    const P = sk.phi, o = r * AROUND;
    if (f <= P[o]! || f >= P[o + hi]!) { const a = P[o + hi]!, b = P[o]! + Math.PI * 2, t = (((f < b - Math.PI * 2 ? f + Math.PI * 2 : f) - a) / (b - a)); return sk.rho[o + hi]! * (1 - t) + sk.rho[o]! * t; }
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[o + m]! <= f) lo = m; else hi = m; }
    const t = (f - P[o + lo]!) / Math.max(1e-6, P[o + hi]! - P[o + lo]!);
    return sk.rho[o + lo]! * (1 - t) + sk.rho[o + hi]! * t;
  };
  return row(r0) * (1 - k) + row(r0 + 1) * k;
}
const S = THREE.MathUtils.smoothstep;

export interface DetailedHead {
  /** the skin of the head, with its tint per point (the folds, the lips, the cheeks), the lower lip and the jaw marked to open in speech */
  skin: THREE.BufferGeometry;
  /** the jaw's part: the points that go down with the lower lip, and how far (0..1), and back (m) */
  lip: Float32Array; lipZ: Float32Array;
  /** the eyes: the whites and the irises in the head's own sockets; the height of their middle (for the blink) */
  white: THREE.BufferGeometry[]; iris: THREE.BufferGeometry[]; lidY: number;
  /** puts a point laid on our skin's front (the brows) on the front of this head instead */
  onFace: (g: THREE.BufferGeometry) => THREE.BufferGeometry;
}

/** The detailed head of a person (about the head's middle, as figure.ts makes its own), or null for one who has none. */
export function detailedHead(id: string, face: Face): DetailedHead | null {
  const b = on ? PEOPLE[id] : undefined;
  if (!b) return null;
  const pos = raw(b.pos), q16 = new Int16Array(pos.buffer, pos.byteOffset, pos.byteLength / 2), n = q16.length / 3, tintB = raw(b.tint);
  /* its eyes on ours: the same middle between them; as broad as the face is broad */
  const L = eyeAt(face, -1), R = eyeAt(face, 1), mid = new THREE.Vector3().addVectors(L, R).multiplyScalar(0.5);
  const k = 1, kx = 1 + 0.3 * ((face.wide ?? 1) - 1), sk = skullOf(face), long = face.long;
  const P = new Float32Array(3 * n), tint = new Float32Array(3 * n), lip = new Float32Array(n), lipZ = new Float32Array(n);
  const mouthY = b.mouth, cx = 0, cy = 0.012, cz = 0.002;
  for (let i = 0; i < n; i++) {
    const mx = q16[3 * i]! / 20000, my = q16[3 * i + 1]! / 20000, mz = q16[3 * i + 2]! / 20000;
    let x = mid.x + mx * k * kx, y = mid.y + my * k, z = mid.z + mz * k;
    /* the vault under the hair and the cap: the crown, the temples behind the eyes, the back of the head; never the ears */
    const ear = S(Math.abs(mx), 0.066, 0.074) * (1 - S(Math.abs(my - 0.002), 0.03, 0.042)) * S(mz, 0.06, 0.07) * (1 - S(mz, 0.118, 0.128));
    const cover = Math.max(S(my, 0.034, 0.062), S(my, -0.004, 0.018) * S(mz, 0.035, 0.06) * S(Math.abs(mx), 0.05, 0.064), S(mz, 0.112, 0.13) * S(my, -0.075, -0.045)) * (1 - ear);
    if (cover > 0) {
      /* where the ray from the head's middle through the point leaves our skull */
      const dx = x - cx, dy = y - cy, dz = z - cz, len = Math.hypot(dx, dy, dz) || 1e-6, ux = dx / len, uy = dy / len, uz = dz / len;
      let lo = 0, hi = 0.2;
      for (let it = 0; it < 22; it++) {
        const t = (lo + hi) / 2, px = cx + ux * t, py = cy + uy * t, pz = cz + uz * t;
        if (Math.hypot(px, pz) < reach(sk, py / long, Math.atan2(pz, px))) lo = t; else hi = t;
      }
      const t = lo - 0.0004;
      x += (cx + ux * t - x) * cover; y += (cy + uy * t - y) * cover; z += (cz + uz * t - z) * cover;
    }
    P[3 * i] = x; P[3 * i + 1] = y; P[3 * i + 2] = z;
    /* the jaw's part goes down with the lower lip: most at the lip's middle, less to the chin, none at the corners of the jaw nor down the neck */
    const below = mouthY - my;
    lip[i] = below > 0.0015 ? S(below, 0.0015, 0.004) * (1 - 0.3 * S(below, 0.008, 0.03)) * (1 - S(below, 0.036, 0.052)) * (1 - S(Math.abs(mx), 0.02, 0.046)) * (1 - S(mz, 0.02, 0.06)) : 0;
    lipZ[i] = 0.002 * lip[i]!;
    /* the skin's own colour: the baked folds and reds, and a person's own marks */
    let r = tintB[3 * i]! / 127.5, g = tintB[3 * i + 1]! / 127.5, bl = tintB[3 * i + 2]! / 127.5;
    const ax = Math.abs(mx), front = S(-mz, -0.02, 0.01);
    if (face.old) {
      /* lines across the brow and at the eyes' outer corners; a paler, thinner skin */
      const lines = front * face.old * (Math.exp(-(((my - 0.046) / 0.0022) ** 2)) + 0.8 * Math.exp(-(((my - 0.058) / 0.0022) ** 2))) * (1 - S(ax, 0.03, 0.055));
      const crow = front * face.old * Math.exp(-(((ax - 0.05) / 0.005) ** 2)) * Math.exp(-((my / 0.008) ** 2)) * (0.6 + 0.4 * Math.cos(my * 900));
      const m = 1 - 0.14 * lines - 0.16 * crow; r *= m; g *= m * 0.97; bl *= m * 0.97;
    }
    if (face.scar) {
      /* the bullet's marks: by the right eye's outer corner and at the left temple */
      const sc = face.scar * (Math.exp(-(((mx - 0.046) / 0.005) ** 2) - ((my / 0.005) ** 2)) + 0.8 * Math.exp(-(((mx + 0.064) / 0.006) ** 2) - (((my - 0.02) / 0.007) ** 2)));
      r *= 1 + 0.05 * sc; g *= 1 - 0.14 * sc; bl *= 1 - 0.12 * sc;
    }
    tint[3 * i] = r; tint[3 * i + 1] = g; tint[3 * i + 2] = bl;
  }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute('position', new THREE.BufferAttribute(P, 3));
  skin.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
  skin.setIndex(new THREE.BufferAttribute(Uint32Array.from(trisOf()), 1));
  skin.computeVertexNormals();
  /* the eyes: a white ball in each socket, as large as the lids let it be, and the iris on its front with the pupil */
  const white: THREE.BufferGeometry[] = [], iris: THREE.BufferGeometry[] = [], er = b.eyeR * k * 0.74;
  for (const e of b.eyes) {
    const c = new THREE.Vector3(mid.x + e[0]! * k * kx, mid.y + e[1]! * k, mid.z + e[2]! * k);
    white.push(new THREE.SphereGeometry(er, 18, 12).translate(c.x, c.y, c.z));
    const ri = 0.0059, cap = Math.asin(Math.min(0.95, ri / er)), g = new THREE.SphereGeometry(er * 1.004, 18, 4, 0, Math.PI * 2, 0, cap).rotateX(-Math.PI / 2);
    const at = g.getAttribute('position'), t = new Float32Array(3 * at.count);
    for (let j = 0; j < at.count; j++) {
      const d = Math.hypot(at.getX(j), at.getY(j)) / ri, f = d < 0.42 ? 0.12 : d > 0.86 ? 0.62 : 1;
      t[3 * j] = t[3 * j + 1] = t[3 * j + 2] = f;
    }
    g.setAttribute('tint', new THREE.BufferAttribute(t, 3));
    iris.push(g.translate(c.x, c.y, c.z));
  }
  /* the front of this head where the brows lie: straight back from the point along -z, the foremost triangle it meets */
  /* (a copy: the skin's own points are scaled and moved onto the figure once it is laid on) */
  const T = trisOf(), near: number[] = [], Q = P.slice();
  for (let t = 0; t < T.length; t += 3) { const a = T[t]!, c = T[t + 1]!, d = T[t + 2]!; if (Q[3 * a + 2]! < mid.z + 0.02 && Q[3 * a + 1]! > mid.y - 0.015) near.push(a, c, d); }
  const faceZ = (x: number, y: number): number => {
    let best = Infinity;
    for (let t = 0; t < near.length; t += 3) {
      const a = 3 * near[t]!, c = 3 * near[t + 1]!, d = 3 * near[t + 2]!;
      const x1 = Q[a]!, y1 = Q[a + 1]!, x2 = Q[c]!, y2 = Q[c + 1]!, x3 = Q[d]!, y3 = Q[d + 1]!;
      const den = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
      if (Math.abs(den) < 1e-12) continue;
      const l1 = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / den, l2 = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / den, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const z = l1 * Q[a + 2]! + l2 * Q[c + 2]! + l3 * Q[d + 2]!;
      if (z < best) best = z;
    }
    return Number.isFinite(best) ? best : frontZ(face, x, y / long);
  };
  const onFace = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
    const at = g.getAttribute('position') as THREE.BufferAttribute;
    /* our brows stand a little above the ridge of this head's sockets: down onto it */
    for (let j = 0; j < at.count; j++) { const x = at.getX(j), y = at.getY(j), over = at.getZ(j) - frontZ(face, x, y / long), y1 = y - 0.0035; at.setY(j, y1); at.setZ(j, faceZ(x, y1) + over); }
    g.computeVertexNormals();
    return g;
  };
  return { skin, lip, lipZ, white, iris, lidY: mid.y, onFace };
}
