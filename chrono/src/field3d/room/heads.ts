/* The detailed heads of the key people, for the near view only (board P-11). The base mesh and the targets of MakeHuman (CC0 1.0,
   tools/gen_heads.py, data/research/heads/spec.json) give each person a head with the true forms our own oval skull cannot carry: the
   lids and the sockets, the wings of the nose, the lips, the folds from the nose to the mouth, the double chin. The head is laid where
   our own head is (its eyes on ours) and its vault is drawn onto our skull, so that the hair, the brows and the caps made for our skull
   (figure.ts) sit on it as before. Far off, and in the shadows, the figure keeps its own head. */
import * as THREE from 'three';
import data from './heads.generated.json';
import { eyeAt, type Face, frontZ, headAt, headDir } from './figure';
import { faceBase, faceSource, fromLine, type HeadSource } from './faces';

interface Baked { pos: string; tint: string; eyes: number[][]; eyeR: number; mouth: number; nose: number[]; basis: string }
const PEOPLE = data.people as Record<string, Baked>;
const raw = (b64: string): Uint8Array => { const t = atob(b64), out = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i); return out; };
let tris: Uint16Array | null = null, rimPoints: Int32Array | null = null;
/** the points of the mesh's edges (of one triangle only): the neck's cut, and the rims of the sockets */
const rimOf = (): Int32Array => {
  if (rimPoints) return rimPoints;
  const T = trisOf(), count = new Map<number, number>();
  for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = T[t + e]!, c = T[t + ((e + 1) % 3)]!, key = Math.min(a, c) * 65536 + Math.max(a, c); count.set(key, (count.get(key) ?? 0) + 1); }
  const out = new Set<number>();
  for (const [key, c] of count) if (c === 1) { out.add(Math.floor(key / 65536)); out.add(key % 65536); }
  return (rimPoints = Int32Array.from(out));
};
/** P-15: how far along the skin of the cage at rest (faces.ts) each point lies from the neck's cut edge (the sockets' rims left out), up to
 *  4 cm: made once, and the same for every head, so that no head depends on which was made before it */
let cutDist: Float32Array | null = null;
const cutDistances = (): Float32Array => {
  if (cutDist) return cutDist;
  const q = faceBase(), n = q.length / 3, d = new Float32Array(n).fill(0.04), T0 = trisOf();
  for (const i of rimOf()) if (q[3 * i + 1]! < -0.07) d[i] = 0;
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let t = 0; t < T0.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = T0[t + e]!, c = T0[t + ((e + 1) % 3)]!, da = d[a]!, dc = d[c]!;
      if (Math.abs(da - dc) < 1e-5) continue;
      const len = Math.hypot(q[3 * a]! - q[3 * c]!, q[3 * a + 1]! - q[3 * c + 1]!, q[3 * a + 2]! - q[3 * c + 2]!);
      if (da + len < dc - 1e-6) { d[c] = da + len; moved = true; } else if (dc + len < da - 1e-6) { d[a] = dc + len; moved = true; }
    }
    if (!moved) break;
  }
  return (cutDist = d);
};
const trisOf = (): Uint16Array => { if (!tris) { const b = raw(data.tris); tris = new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2); } return tris; };
/* P-16: each point's place on the island of MakeHuman's skins' sheet (u, v as 0…65534; 65535 off the island: the ears, the neck's front), and
   the corners that lie elsewhere than their point (the island's seams), by the corner's number in `trisOf` (tools/gen_heads.py) */
let sheet: { point: Uint16Array; seam: Map<number, number> } | null = null;
const sheetOf = (): { point: Uint16Array; seam: Map<number, number> } => {
  if (!sheet) {
    const p = raw(data.uv.point), q = raw(data.uv.seam), s = new Uint16Array(q.buffer, q.byteOffset, q.byteLength / 2), seam = new Map<number, number>();
    for (let k = 0; k < s.length; k += 3) seam.set(s[k]!, s[k + 1]! * 65536 + s[k + 2]!);
    sheet = { point: new Uint16Array(p.buffer, p.byteOffset, p.byteLength / 2), seam };
  }
  return sheet;
};
const OFF = 65535 * 65536 + 65535;
/* (a point off the island, at an ear's root or on the neck's front, lies on the sheet where its nearest neighbour on the island does: it
   takes none of the painting, but a triangle between it and the island then does not run its picture across the sheet in streaks) */
let near: Uint32Array | null = null;
const nearOf = (): Uint32Array => {
  if (near) return near;
  const { point } = sheetOf(), T = trisOf(), n = point.length / 2, q = new Uint32Array(n);
  for (let i = 0; i < n; i++) q[i] = point[2 * i]! * 65536 + point[2 * i + 1]!;
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = T[t + e]!, c = T[t + ((e + 1) % 3)]!;
      if (q[a] === OFF && q[c] !== OFF) { q[a] = q[c]!; moved = true; } else if (q[c] === OFF && q[a] !== OFF) { q[c] = q[a]!; moved = true; }
    }
    if (!moved) break;
  }
  return (near = q);
};

let on = true;
/** the detailed heads in use (the stand turns them off to show the head of before beside them) */
export const useDetailedHeads = (yes: boolean): void => { on = yes; };
/** who has a detailed head */
export const hasDetailedHead = (id: string | undefined, mixed = false): boolean => on && !!id && (mixed || id in PEOPLE);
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
/** where the head's middle is on a figure of 1.7 m, and the top of a standing collar (people.ts) */
const HEAD_Y = 1.585, COLLAR_TOP_AT = 1.474;

export interface DetailedHead {
  /** the skin of the head, with its tint per point (the folds, the lips, the cheeks) */
  skin: THREE.BufferGeometry;
  /** the lower lip, which goes down in speech: for each of its points how far (0..1) and back (m) */
  jaw: THREE.BufferGeometry; lip: Float32Array; lipZ: Float32Array;
  /** the eyes: the whites and the irises in the head's own sockets; the height of their middle (for the blink) */
  white: THREE.BufferGeometry[]; iris: THREE.BufferGeometry[]; lidY: number;
  /** P-17: the window's gleam on each eye, a small white disc on its front */
  glint: THREE.BufferGeometry[];
  /** the lids shut: skin just inside each eyeball, seen only while the eye closes over it (the whites and irises fold away, people.ts) */
  shut: THREE.BufferGeometry[];
  /** puts a point laid on our skin's front (the brows) on the front of this head instead */
  onFace: (g: THREE.BufferGeometry) => THREE.BufferGeometry;
  /** P-15: puts what is laid on our jaw, chin, cheeks and lip (a beard, a moustache) as far off this head's skin as it was off ours */
  onJaw: (g: THREE.BufferGeometry) => THREE.BufferGeometry;
}

/** The detailed head of a person (about the head's middle, as figure.ts makes its own), or null for one who has none. */
/** P-15: the first half of a head's making (its source: a key person's baked head, or one mixed from the traits), which may be done in one
 *  spare moment of the browser and the rest in another, so that no frame waits for a whole head */
export function headSourceFor(id: string, face: Face, mixed?: { seed: number; old: number; heavy: number; woman?: boolean; mood?: number }): HeadSource | null {
  const b = on ? PEOPLE[id] : undefined;
  return b ? bakedOf(b) : on && mixed ? faceSource(face, mixed.seed, mixed.old, mixed.heavy, mixed.woman, mixed.mood) : null;
}
export function detailedHead(id: string, face: Face, drop = 0, mixed?: { seed: number; old: number; heavy: number; woman?: boolean; mood?: number }, hooded = false, scale = 1, hatAt?: number, made?: HeadSource | null, earsHidden = false, hairAt?: (c: number, s: number) => number, collarLow = 0): DetailedHead | null {
  const src: HeadSource | null = made !== undefined ? made : headSourceFor(id, face, mixed);
  if (!src) return null;
  return laid(src, face, drop, hooded, !!mixed?.woman, scale, hatAt, earsHidden, hairAt, (mixed?.old ?? face.old ?? 0) * (1 - 0.25 * (face.even ?? 0)), collarLow);
}
/** a head baked for a key person (heads.generated.json) as a source */
function bakedOf(b: Baked): HeadSource {
  const pos = raw(b.pos), q16 = new Int16Array(pos.buffer, pos.byteOffset, pos.byteLength / 2), tintB = raw(b.tint);
  return { q: Float32Array.from(q16, (v) => v / 20000), tint: Float32Array.from(tintB, (v) => v / 127.5), eyes: b.eyes, eyeR: b.eyeR, mouth: b.mouth };
}
/** a head (of a key person, or mixed from the traits) laid where our own head is, its vault on our skull, its neck in the collar */
const STRETCHED = false;
function laid(b: HeadSource, face: Face, drop: number, hooded = false, woman = false, _scale = 1, hatAt?: number, earsHidden = false, hairAt?: (c: number, s: number) => number, age = 0, collarLow = 0): DetailedHead {
  /* (P-17: the collar's top, lower by the dress's own (people.ts collarLowOf: the infantry's low collar of 1812)) */
  const COLLAR_TOP = COLLAR_TOP_AT - collarLow;
  const n = b.q.length / 3;
  /* P-15: how far along the skin each point lies from the neck's cut edge (on the cage at rest, the same for every head: made once) */
  const fromCut = cutDistances();
  /* our own neck (people.ts): its half-widths across and from front to back, from its top (1.545) down */
  const NECK = woman ? [[0, 0.036, 0.04], [0.3, 0.041, 0.045], [0.55, 0.04, 0.044], [0.8, 0.045, 0.046], [1, 0.06, 0.052]] : [[0, 0.042, 0.046], [0.3, 0.05, 0.053], [0.55, 0.047, 0.05], [0.8, 0.053, 0.052], [1, 0.068, 0.058]];
  const neckAt = (abs: number): [number, number, number] => {
    const v = Math.max(0, Math.min(1, (1.545 - abs) / 0.145));
    let j = 0; while (j < NECK.length - 2 && NECK[j + 1]![0]! < v) j++;
    const A = NECK[j]!, B = NECK[j + 1]!, f = (v - A[0]!) / (B[0]! - A[0]!);
    return [A[1]! + (B[1]! - A[1]!) * f, A[2]! + (B[2]! - A[2]!) * f, 0.018 - 0.014 * v];
  };
  /* P-17: how far behind the nape lies under the skull's foot, down to the collar (a heavier face's a little further) */
  const nape = 0.047 + 0.03 * Math.max(0, (face.wide ?? 1) - 1);
  /* P-17: the neck inside the collar: at its top edge nearly as full as the collar's own ring (a stand collar hooked shut sits against the
     throat: drawn in all round to the thin core below, the throat stood 8 cm behind the chin, a gap of light before it in profile, and
     the face hung over a post); below that the thin core, which keeps inside the collar when the head bows (its skin half to the chest) */
  const ringIn = (abs: number, x: number, z: number): [number, number, number] => {
    const full = S(abs, COLLAR_TOP - 0.022, COLLAR_TOP - 0.006), front = z < 0.012 + (0.008 - 0.012) * full;
    const cz = 0.012 + (0.008 - 0.012) * full, ax = 0.046 + (0.054 - 0.046) * full, az = front ? 0.042 + (0.055 - 0.042) * full : 0.042 + (0.05 - 0.042) * full;
    void x; return [cz, ax, az];
  };
  /* its eyes on ours: the same middle between them; as broad as the face is broad */
  const L = eyeAt(face, -1), R = eyeAt(face, 1), mid = new THREE.Vector3().addVectors(L, R).multiplyScalar(0.5);
  const k = 1, kx = 1 + 0.3 * ((face.wide ?? 1) - 1), sk = skullOf(face), long = face.long;
  const isEar = new Uint8Array(n), P = new Float32Array(3 * n), tint = new Float32Array(3 * n), lip = new Float32Array(n), lipZ = new Float32Array(n);
  const mouthY = b.mouth, cx = 0, cy = 0.012, cz = 0.002;
  /* P-13: the neck's cut edge: on one who stands straight it ends just above the collar's top, in teeth; the neck under the jaw is drawn
     down so that its whole edge is inside the collar (the lowest 3 cm above the collar stretched) */
  const rim = rimOf(), STRETCH_TOP = COLLAR_TOP + 0.03;
  let rimTop = -Infinity;
  for (const i of rim) if (b.q[3 * i + 1]! < -0.07) rimTop = Math.max(rimTop, HEAD_Y + mid.y + b.q[3 * i + 1]! * k);
  const stretch = rimTop < STRETCH_TOP ? Math.max(1, (STRETCH_TOP - (COLLAR_TOP - 0.008)) / (STRETCH_TOP - rimTop)) : 1;
  const rootMove = new Float64Array(8), earOf: number[] = [];
  const eyeAts = b.eyes.map((e) => [mid.x + e[0]! * k * kx, mid.y + e[1]! * k, mid.z + e[2]! * k] as const), eyeGo = b.eyeR * k * 0.74 + 0.006;
  const nearEye = (x: number, y: number, z: number): boolean => eyeAts.some(([ex, ey, ez]) => (x - ex) ** 2 + (y - ey) ** 2 + (z - ez) ** 2 < eyeGo * eyeGo);
  for (let i = 0; i < n; i++) {
    const mx = b.q[3 * i]!, my = b.q[3 * i + 1]!, mz = b.q[3 * i + 2]!;
    let x = mid.x + mx * k * kx, y = mid.y + my * k, z = mid.z + mz * k;
    /* the vault under the hair and the cap: the crown, the temples behind the eyes, the back of the head; never the ears */
    /* (P-17: down to the lobe's foot: taken for skin under the hair, the lobe was laid on our skull and cut off straight, with a dark notch) */
    const ey = my < 0.002 ? (0.002 - my) * 0.78 : my - 0.002;
    const ear = S(Math.abs(mx), 0.066, 0.074) * (1 - S(ey, 0.03, 0.042)) * S(mz, 0.06, 0.07) * (1 - S(mz, 0.118, 0.128));
    if (ear > 0.3 || S(Math.abs(mx), 0.062, 0.07) * (1 - S(ey, 0.034, 0.046)) > 0.3) isEar[i] = 1;
    /* P-15: under a kerchief or a hood the cloth frames the face: the sides of the head behind the cheekbones go under it too */
    const framed = hooded ? S(Math.abs(mx), 0.046, 0.058) * S(mz, -0.012, 0.012) * S(my, -0.07, -0.04) : 0;
    /* P-15: under a hat (a kiver, a cap, a hat with a brim) all above the hat's foot goes under our skull, on which the hat is made: the
       new brow never comes out over the peak */
    const underHat = hatAt === undefined ? 0 : S(mid.y + my * k, hatAt - 0.006, hatAt + 0.002);
    /* (and behind the ears, down to the nape: there the new skull stands out of ours and hid our hair under its bare skin, cut off along a
       straight line; laid on our skull, it lets our hair be seen as it grows, behind the ear and down to the nape's line) */
    const behindEar = S(mz, 0.028, 0.05) * S(Math.abs(mx), 0.038, 0.052) * S(my, -0.085, -0.06) * (1 - S(my, 0.02, 0.035));
    /* (where the hair is laid over the ears, a woman's mostly, the ears go under it: on our skull) */
    let cover = Math.max(underHat, behindEar, earsHidden ? Math.min(1, ear * 1.6) : 0, S(my, 0.034, 0.062), S(my, -0.004, 0.018) * S(mz, 0.035, 0.06) * S(Math.abs(mx), 0.05, 0.064), S(mz, 0.112, 0.13) * S(my, -0.075, -0.045), framed) * (1 - (hooded || earsHidden ? 0 : ear));
    /* P-16: under our hair this head's skin lies on our skull, on which the hair is laid: where its temples or the skin by the ears stood out
       of ours, they came through the hair in teeth, and a cut edge of hair stood on the skin like a knife's */
    /* (never the jaw and the neck under it: hair is laid there only behind, at the nape, where our skull is this head's already) */
    /* (nor the ear itself, unless the hair is laid over the ears: drawn in under the hair, its top and the back of its rim were cut off,
       it stood pointed, and from behind its inside showed as an empty box; whole, it stands over the hair, which goes on behind it) */
    /* (P-20: never about the eyes: seen from the head's middle, which lies about as far forward as the eyes, the skin over an upper lid
       looks out to the temple, where the hair comes low, and was drawn in onto our skull by 2 to 5 mm; there the eye's white came out
       through it above the lid as a flat grey lens, Kutuzov's left eye on the stand) */
    if (hairAt && my > -0.06) { const [hc, hs] = headDir(x, y, z, face), l = hairAt(hc, hs), fromEye = Math.min(...eyeAts.map(([ex, ey, ez]) => Math.hypot(x - ex, y - ey, z - ez)));
      cover = Math.max(cover, S(fromEye, eyeGo, eyeGo + 0.008) * S(my, -0.06, -0.045) * (isEar[i] ? (earsHidden ? S(y, l + 0.003, l + 0.014) : S(y, l - 0.004, l + 0.006) * (1 - Math.min(1, ear * 1.6))) : S(y, l - 0.003, l + 0.008))); }
    const x0 = x, y0 = y, z0 = z;
    /* P-17: just under a hat's foot the brow and the forehead never stand before our skull, on which the hat is made, by more than a
       millimetre and a half: laid back only by halves there, the forehead's bosses stood out before the kiver's foot as two pale lumps
       over the brows; never about the eyes, whose balls stand where this head has them */
    const band = hatAt === undefined || mz > 0.04 || cover > 0.98 || nearEye(x, y, z) ? 0 : S(y, hatAt - 0.01, hatAt - 0.004);
    if (band > 0) {
      const dx = x - cx, dy = y - cy, dz = z - cz, len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, ux = dx / len, uy = dy / len, uz = dz / len;
      let lo = 0, hi = 0.2;
      for (let it = 0; it < 15; it++) { const t = (lo + hi) / 2, px = cx + ux * t, py = cy + uy * t, pz = cz + uz * t; if (Math.sqrt(px * px + pz * pz) < reach(sk, py / long, Math.atan2(pz, px))) lo = t; else hi = t; }
      /* (P-17: and not more than half a millimetre at the foot itself, the band begun lower: a high forehead stood out before the kiver's
         foot as a pale strip with a ragged edge) */
      const keep = 0.0015 - 0.001 * S(y, hatAt! - 0.006, hatAt! - 0.002);
      if (len > lo + keep) { const t = len - (len - lo - keep) * band; x = cx + ux * t; y = cy + uy * t; z = cz + uz * t; }
    }
    if (cover > 0) {
      /* where the ray from the head's middle through the point leaves our skull */
      const dx = x - cx, dy = y - cy, dz = z - cz, len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, ux = dx / len, uy = dy / len, uz = dz / len;
      let lo = 0, hi = 0.2;
      for (let it = 0; it < 15; it++) {   // 0.2 m halved 15 times: 6 µm
        const t = (lo + hi) / 2, px = cx + ux * t, py = cy + uy * t, pz = cz + uz * t;
        if (Math.sqrt(px * px + pz * pz) < reach(sk, py / long, Math.atan2(pz, px))) lo = t; else hi = t;
      }
      const t = lo - 0.0004;
      x += (cx + ux * t - x) * cover; y += (cy + uy * t - y) * cover; z += (cz + uz * t - z) * cover;
    }
    /* (the skin about the ear's root, laid on our skull under the hair: how far it went in, by side, for the ear to go in with it) */
    if (hairAt && !earsHidden && isEar[i] && ear < 0.3 && cover > 0.3 && Math.abs(my - 0.002) < 0.04 && mz > 0.03 && mz < 0.13) {
      const sd = mx > 0 ? 0 : 1; rootMove[4 * sd] += x - x0; rootMove[4 * sd + 1] += y - y0; rootMove[4 * sd + 2] += z - z0; rootMove[4 * sd + 3]++;
    }
    if (ear > 0.3) earOf.push(i, ear);
    /* (the neck only, below the chin: a smaller face, a woman's, has its chin within those 3 cm, and drawn down it folded into a dark beard) */
    const neckOnly = 1 - S(my, mouthY - 0.068, mouthY - 0.05) * S(-mz, -0.01, 0.03);
    /* (P-16: no longer: the neck's skirt, P-15, takes its cut edge down into the collar; drawn down as well, the throat folded on itself
       under the chin into dark ragged creases at the collar) */
    if (STRETCHED && stretch > 1 && neckOnly > 0 && HEAD_Y + y < STRETCH_TOP) y += (STRETCH_TOP - HEAD_Y - (STRETCH_TOP - HEAD_Y - y) * stretch - y) * neckOnly;
    /* P-17: the nape under the skull's foot goes in, as a neck's back does, and is never the skull's roll: let as this head has it, it stood
       out behind our hair's line, a round bare roll of skin over the collar's back in profile, where a man's neck runs in under the skull */
    { const back = S(z, 0.03, 0.05) * (1 - S(Math.abs(x), 0.05, 0.07)), w = (1 - S(y, -0.07, -0.042)) * back;
      if (w > 0) { const lim = nape, e = z - lim; if (e > 0) z += (lim + e / (1 + e / 0.006) - z) * w; } }
    /* the neck goes into the collar: below the collar's top (after the head is let down into it, people.ts) inside its ring */
    const abs = HEAD_Y + y, dz = z - 0.012, rn = Math.hypot(x, dz / 0.92); let down = abs - drop * S(abs, 1.43, 1.51);
    /* as thin there as our own neck is (people.ts), which keeps inside a collar when the figure stoops and the head bows: all round below
       the collar's top, and at the sides and the back a little above it; in front the chin and its fold rest on the collar */
    /* (the chin and the double chin rest on it; the cut edge of the neck under them is drawn down into the collar above) */
    /* (P-16: the skin goes into the collar from 1.2 cm above its top and lies a little inside it, and the throat under the chin from 3.4 cm:
       crossing the collar's edge at once it stood out over the cloth in teeth, with the light between them; in front, under a chin that
       rests on the collar, from 2 cm above its edge, so that the chin's lower edge hangs over none of it) */
    /* (P-17: the jaw's lower edge where it passes from before the collar to inside it rests on the collar's rim: half drawn in there, its
       points lay in the collar's wall, and the skin came through the cloth's top edge in teeth, the general's red under a ragged jaw) */
    { const rim0 = S(-dz / Math.max(rn, 1e-4), 0.35, 0.75) * S(my, mouthY - 0.062, mouthY - 0.045) * S(rn, 0.056, 0.066) * (1 - S(rn, 0.082, 0.09)), lift = COLLAR_TOP + 0.004 - down;
      if (rim0 > 0 && lift > 0 && lift < 0.02) { const up = lift * rim0 * (1 - S(lift, 0.012, 0.02)); y += up; down += up; } }
    const ahead = S(-dz / Math.max(rn, 1e-4), 0.35, 0.75) * S(my, mouthY - 0.062, mouthY - 0.045), tuck = Math.max(1 - S(down, COLLAR_TOP - 0.004 + 0.004 * ahead, COLLAR_TOP + 0.012 + 0.008 * ahead), (1 - S(down, COLLAR_TOP + 0.004, COLLAR_TOP + 0.02)) * (1 - ahead), neckOnly * (1 - S(down, COLLAR_TOP - 0.012, COLLAR_TOP + 0.034)));
    /* (P-17: but never the chin itself, where it stands out before the collar's ring: drawn in to the neck's girth, the chin's lower half went
       back into the collar, the face's lower third came out half as long as the head's own, and every man had a short jaw and a mouth
       pressed down over it; a chin hangs over a stand collar's front, as on the plates) */
    const chin = ahead * S(rn, 0.078, 0.088), tucked = tuck * (1 - chin);
    if (tucked > 0) { const [rc, ax, az] = ringIn(down, x, z), q = Math.hypot(x / ax, (z - rc) / az); if (q > 1) { const k2 = 1 + (1 / q - 1) * tucked; x *= k2; z = rc + (z - rc) * k2; } }
    P[3 * i] = x; P[3 * i + 1] = y; P[3 * i + 2] = z;
    /* the jaw's part goes down with the lower lip: most at the lip's middle, less to the chin, none at the corners of the jaw nor down the neck */
    const below = mouthY - my;
    /* only the lower lip goes down (as on our own head): what lies lower is skinned with the neck, half to the chest, and must stay so */
    lip[i] = below > 0.0015 ? S(below, 0.0015, 0.0035) * (1 - S(below, 0.0055, 0.0085)) * (1 - S(Math.abs(mx), 0.016, 0.03)) * (1 - S(mz, 0.02, 0.06)) : 0;
    lipZ[i] = 0.002 * lip[i]!;
    /* the skin's own colour: the baked folds and reds, and a person's own marks */
    let r = b.tint[3 * i]!, g = b.tint[3 * i + 1]!, bl = b.tint[3 * i + 2]!;
    const ax = Math.abs(mx), front = S(-mz, -0.02, 0.01);
    if (face.old) {
      /* lines across the brow and at the eyes' outer corners; a paler, thinner skin */
      const lines = front * face.old * (Math.exp(-(((my - 0.046) / 0.0022) ** 2)) + 0.8 * Math.exp(-(((my - 0.058) / 0.0022) ** 2))) * (1 - S(ax, 0.03, 0.055));
      const crow = front * face.old * Math.exp(-(((ax - 0.05) / 0.005) ** 2)) * Math.exp(-((my / 0.008) ** 2)) * (0.6 + 0.4 * Math.cos(my * 900));
      /* (P-16: lighter, now that the skin's painting lays the lines of the years on by age, skin.ts: drawn twice they read as cuts) */
      const m = 1 - 0.06 * lines - 0.07 * crow; r *= m; g *= m * 0.97; bl *= m * 0.97;
    }
    if (face.scar) {
      /* the bullet's marks: by the right eye's outer corner and at the left temple */
      const sc = face.scar * (Math.exp(-(((mx - 0.046) / 0.005) ** 2) - ((my / 0.005) ** 2)) + 0.8 * Math.exp(-(((mx + 0.064) / 0.006) ** 2) - (((my - 0.02) / 0.007) ** 2)));
      /* (P-20: healed long ago, a pale mark, a little paler than the skin about it: drawn red, it read on the brow's sides as a rash) */
      r *= 1 + 0.05 * sc; g *= 1 + 0.01 * sc; bl *= 1 + 0.02 * sc;
    }
    if (b.cut && mz < 0.03 && mx * b.cut[0][0] > 0) {
      /* P-17: an old cut healed: a pale line, a little pinker at its middle (its groove: faces.ts) */
      const sc = Math.exp(-((fromLine(mx, my, b.cut[0], b.cut[1]) / 0.0021) ** 2));
      r *= 1 + 0.13 * sc; g *= 1 + 0.1 * sc; bl *= 1 + 0.12 * sc;
    }
    /* P-15: the nape under the hair's line faces down, out of the light from above: a little lighter, as the skin there is in life, not a
       dark red patch under the hair */
    { const nape = S(mz, 0.03, 0.06) * S(my, -0.11, -0.085) * (1 - S(my, -0.05, -0.03)); const up = 1 + 0.22 * nape; r *= up; g *= up; bl *= up; }
    /* P-15: toward the cut edge the skin takes our own neck's shade (people.ts: the skin's colour × 0.9), so the one runs into the other */
    /* (toward the cut and down its skirt, a shade darker, as a neck under the jaw is) */
    const toNeck = 1 - S(fromCut[i]!, 0.006, 0.04); r *= 1 - 0.05 * toNeck; g *= 1 - 0.05 * toNeck; bl *= 1 - 0.05 * toNeck;
    tint[3 * i] = r; tint[3 * i + 1] = g; tint[3 * i + 2] = bl;
  }
  /* P-16: the ear goes in whole with the skin about its root, by as much as it went: left where it was, the skin drawn in from under it
     opened its back into an empty box and the hair cut its rim */
  for (let j = 0; j < earOf.length; j += 2) {
    const i = earOf[j]!, w = Math.min(1, earOf[j + 1]! * 1.6), sd = b.q[3 * i]! > 0 ? 0 : 1, m = rootMove[4 * sd + 3]!;
    if (!m) continue;
    P[3 * i] += (w * rootMove[4 * sd]!) / m; P[3 * i + 1] += (w * rootMove[4 * sd + 1]!) / m; P[3 * i + 2] += (w * rootMove[4 * sd + 2]!) / m;
  }
  /* P-15: the neck's skirt. MakeHuman's neck is cut just under the chin in front; where a collar is open (a gown, a peasant's shirt)
     its cut showed above it, in teeth, or in a second skin over ours. Now the new neck goes on by itself: from each point of its cut a
     strip runs straight down to our own neck's foot (1.405, inside the clothes), where it is as wide as ours; ours gives way to it as
     the rest of our head does (people.ts). One skin, the cut's own tone, no seam. */
  const cutEdges: [number, number][] = [];
  {
    const T2 = trisOf(), seen = new Map<number, number>();
    for (let t = 0; t < T2.length; t += 3) for (let e = 0; e < 3; e++) { const a = T2[t + e]!, c = T2[t + ((e + 1) % 3)]!, key = Math.min(a, c) * 65536 + Math.max(a, c); seen.set(key, (seen.get(key) ?? 0) + 1); }
    for (let t = 0; t < T2.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = T2[t + e]!, c = T2[t + ((e + 1) % 3)]!;
      if (seen.get(Math.min(a, c) * 65536 + Math.max(a, c)) === 1 && b.q[3 * a + 1]! < -0.07 && b.q[3 * c + 1]! < -0.07) cutEdges.push([a, c]);
    }
  }
  const ROWS = [0.22, 0.45, 0.7, 1], cutPts = [...new Set(cutEdges.flat())], rowOf = new Map<number, number>();
  const n2 = n + cutPts.length * ROWS.length, P2 = new Float32Array(3 * n2), tint2 = new Float32Array(3 * n2), cutAbove = new Int32Array(n2 - n);
  P2.set(P); tint2.set(tint);
  {
    /* (the head is put on the figure as the rest of it is, scaled with it from the floor (people.ts, put), and a woman's by 0.95 more
       about its middle (top): so the foot, in our own units, is divided by that 0.95 only; divided by the figure's scale it stood up
       to 9 cm too high on a tall man, a funnel of skin over his collar, and too low on a short one) */
    const inner = woman ? 0.95 : 1, c5 = 0.005 / inner, FOOT = 1.405;
    cutPts.forEach((v, k) => {
      rowOf.set(v, n + k * ROWS.length); for (let r = 0; r < ROWS.length; r++) cutAbove[k * ROWS.length + r] = v;
      const x0 = P[3 * v]!, y0 = P[3 * v + 1]!, z0 = P[3 * v + 2]!, [rx0, rz0, cz00] = neckAt(FOOT), rx = rx0 / inner, rz = rz0 / inner, cz0 = cz00 / inner;
      const th = Math.atan2((z0 - c5 - cz0) / rz, x0 / rx), xf = rx * Math.cos(th), zf = c5 + cz0 + rz * Math.sin(th), yf = (FOOT - HEAD_Y) / inner;
      ROWS.forEach((t, r) => {
        /* (down as a neck goes, near upright from the cut, and drawn in to ours only toward its foot; P-16: under the chin, in front, drawn in
           sooner, so that the throat does not stand out over the collar's edge between the cut and the foot) */
        /* (P-16: not drawn in sooner under the chin after all: so drawn, the strips there faced down, were seen from above by their backs,
           and the throat showed through them in dotted straight seams; the rows below the collar's top go inside it instead, below) */
        const o = 3 * (n + k * ROWS.length + r), ease = t * t;
        P2[o] = x0 + (xf - x0) * ease; P2[o + 1] = y0 + (yf - y0) * t; P2[o + 2] = z0 + (zf - z0) * ease;
        /* (P-17: under the jaw and the chin the neck drawn in at once to our own neck's girth at that height, then out to its foot: let
           straight down from the cut, which lies at the jaw's widest, the neck was a cylinder as wide as the jaw, the jaw's lower edge and
           its angle were lost in it, and every head read as one block on a post; at the nape, where the cut is the neck's own, as it was) */
        {
          /* (and in front deeper than our own neck there, as a throat is, toward the collar's front: P-17) */
          const [ra, rb, rc] = neckAt(HEAD_Y + P2[o + 1]! * inner), rxa = ra / inner, rzb = (rb + 0.012 * S(-Math.sin(th), 0.1, 0.8)) / inner, czc = rc / inner, nx = rxa * Math.cos(th), nz = c5 + czc + rzb * Math.sin(th);
          /* (in front the throat slopes from the chin back and down to the collar, not a shelf then a post: drawn in at once there, the face
             hung before the neck like a peak; and the ring itself a little forward toward the head, as a neck leans forward to it) */
          const under = S(-Math.sin(th), -0.35, 0.25), fore = S(-Math.sin(th), 0.3, 0.8), w = under * (1 - (1 - t) ** (3 - 1.6 * fore)) * (1 - S(t, 0.75, 1));
          const lean = -0.008 * (1 - t);
          if (w > 0 && Math.hypot(P2[o]!, P2[o + 2]! - c5 - czc - lean) > Math.hypot(nx, nz - c5 - czc)) { P2[o] += (nx - P2[o]!) * w; P2[o + 2] += (nz + lean - P2[o + 2]!) * w; }
        }
        /* (P-17: and at the back no further out than the nape over it, down to the collar: let out toward the foot's ring, 6.7 cm behind, the
           strip at the nape stood out behind the hair's line as a round roll of skin over the collar's back) */
        { const back = S(P2[o + 2]!, 0.03, 0.05) * (1 - S(Math.abs(P2[o]!), 0.05, 0.07)), lim = nape, e = P2[o + 2]! - lim;
          if (back > 0 && e > 0) P2[o + 2] += (lim + e / (1 + e / 0.006) - P2[o + 2]!) * back; }
        /* (P-16: and inside the collar below its top, as the neck's own skin goes, by the same ring: from a cut wider than the ring the strip's
           first rows went down outside it and came out through the cloth below its edge as two needles) */
        { const abs2 = HEAD_Y + P2[o + 1]!, down2 = abs2 - drop * S(abs2, 1.43, 1.51);
          const tuck2 = 1 - S(down2, COLLAR_TOP - 0.006, COLLAR_TOP + 0.01), [rc, ax, az] = ringIn(down2, P2[o]!, P2[o + 2]!), q = Math.hypot(P2[o]! / (ax - 0.002), (P2[o + 2]! - rc) / (az - 0.002));
          if (tuck2 > 0 && q > 1) { const k2 = 1 + (1 / q - 1) * tuck2; P2[o] *= k2; P2[o + 2] = rc + (P2[o + 2]! - rc) * k2; } }
        tint2[o] = tint[3 * v]!; tint2[o + 1] = tint[3 * v + 1]!; tint2[o + 2] = tint[3 * v + 2]!;
      });
    });
  }
  /* P-16: each row smoothed round the neck (three passes of the mean with its two neighbours along the cut): the cut's own small turns,
     carried straight down, kinked the strips, and seen at a slant near the neck's outline the kinks showed through as dotted seams */
  {
    const nb = new Map<number, number[]>();
    for (const [a, c] of cutEdges) { (nb.get(a) ?? nb.set(a, []).get(a)!).push(c); (nb.get(c) ?? nb.set(c, []).get(c)!).push(a); }
    for (let r = 0; r < ROWS.length; r++) for (let pass = 0; pass < 3; pass++) {
      const was = new Map<number, [number, number]>();
      for (const v of cutPts) { const o = 3 * (rowOf.get(v)! + r); was.set(v, [P2[o]!, P2[o + 2]!]); }
      for (const v of cutPts) {
        const ns = nb.get(v) ?? []; if (ns.length !== 2) continue;
        const o = 3 * (rowOf.get(v)! + r), [x1, z1] = was.get(v)!, [xa, za] = was.get(ns[0]!)!, [xb, zb] = was.get(ns[1]!)!, k = 0.5 * Math.min(1, ROWS[r]! / 0.22);
        P2[o] = x1 + (0.5 * (xa + xb) - x1) * k; P2[o + 2] = z1 + (0.5 * (za + zb) - z1) * k;
      }
    }
  }
  const skirt: number[] = [];
  for (const [a, c] of cutEdges) {
    /* (the head's triangle runs a → c along its cut; the strip below it runs c → a, so that it faces out as the skin does) */
    let ua = a, uc = c;
    for (let r = 0; r < ROWS.length; r++) {
      const la = rowOf.get(a)! + r, lc = rowOf.get(c)! + r;
      skirt.push(uc, ua, la, uc, la, lc);
      ua = la; uc = lc;
    }
  }
  const whole = new THREE.BufferGeometry();
  whole.setAttribute('position', new THREE.BufferAttribute(P2, 3));
  whole.setAttribute('tint', new THREE.BufferAttribute(tint2, 3));
  whole.setIndex(new THREE.BufferAttribute(Uint32Array.from([...trisOf(), ...skirt]), 1));
  whole.computeVertexNormals();
  {
    /* P-15: the chin, the jaw and the throat smoothed in their light: the traits mixed into the cage leave a fine crumple there, which
       reads near by as a dark stubble on any face, a woman's too (three passes of the mean of each point's neighbours) */
    const N = whole.getAttribute('normal') as THREE.BufferAttribute, T1 = trisOf(), low = new Float32Array(n);
    for (let i = 0; i < n; i++) low[i] = 1 - S(b.q[3 * i + 1]!, mouthY - 0.012, mouthY + 0.004);
    const lowTris: number[] = [];
    for (let t = 0; t < T1.length; t += 3) if (low[T1[t]!]! > 0 || low[T1[t + 1]!]! > 0 || low[T1[t + 2]!]! > 0) lowTris.push(T1[t]!, T1[t + 1]!, T1[t + 2]!);
    const acc = new Float32Array(3 * n);
    for (let pass = 0; pass < 3; pass++) {
      acc.fill(0);
      for (let t = 0; t < lowTris.length; t += 3) for (let e = 0; e < 3; e++) { const a = lowTris[t + e]!; for (let f = 0; f < 3; f++) { const c = lowTris[t + f]!; acc[3 * a] += N.getX(c); acc[3 * a + 1] += N.getY(c); acc[3 * a + 2] += N.getZ(c); } }
      for (let i = 0; i < n; i++) {
        const k = low[i]!; if (!(k > 0)) continue;
        const l = Math.hypot(acc[3 * i]!, acc[3 * i + 1]!, acc[3 * i + 2]!) || 1;
        const nx = N.getX(i) + (acc[3 * i]! / l - N.getX(i)) * k, ny = N.getY(i) + (acc[3 * i + 1]! / l - N.getY(i)) * k, nz = N.getZ(i) + (acc[3 * i + 2]! / l - N.getZ(i)) * k, m = Math.hypot(nx, ny, nz) || 1;
        N.setXYZ(i, nx / m, ny / m, nz / m);
      }
    }
  }
  /* P-16: the skirt's own light: out from the neck's axis, from the cut's own a little below it: made from its long thin strips, its normals
     went every way near the neck's outline and lit their edges in dotted straight seams down the throat */
  {
    const N = whole.getAttribute('normal') as THREE.BufferAttribute, inner = woman ? 0.95 : 1, c5 = 0.005 / inner, [, , cz00] = neckAt(1.405), cz0 = cz00 / inner;
    for (const v of cutPts) for (let r = 0; r < ROWS.length; r++) {
      const j = rowOf.get(v)! + r, o = 3 * j, rx = P2[o]!, rz = P2[o + 2]! - c5 - cz0, rl = Math.hypot(rx, rz) || 1, w = S(ROWS[r]!, 0, 0.45);
      const nx = N.getX(v) + (rx / rl - N.getX(v)) * w, ny = N.getY(v) * (1 - w), nz = N.getZ(v) + (rz / rl - N.getZ(v)) * w, m = Math.hypot(nx, ny, nz) || 1;
      N.setXYZ(j, nx / m, ny / m, nz / m);
    }
  }
  /* two pieces: the lower lip, which opens in speech (people.ts marks its points as a lip's), and the rest of the skin, skinned as our
     own head is (its neck half to the chest, so that it stays in the collar when the head bows) */
  const TT = trisOf(), lipTris: number[] = [], restTris: number[] = [], lipC: number[] = [], restC: number[] = [];
  for (let t = 0; t < TT.length; t += 3) {
    const toLip = lip[TT[t]!]! > 0 || lip[TT[t + 1]!]! > 0 || lip[TT[t + 2]!]! > 0;
    (toLip ? lipTris : restTris).push(TT[t]!, TT[t + 1]!, TT[t + 2]!); (toLip ? lipC : restC).push(t, t + 1, t + 2);
  }
  restTris.push(...skirt); for (let k = 0; k < skirt.length; k++) restC.push(-1);
  /* P-16: how much of the painted skin each point takes: all of it on the face and the neck's sides, little on the scalp, where the
     painting has a cropped man's stubble that would show on a bald crown */
  /* (and little where a beard grows: the painting is a man's, with his shaven jaw's stubble, which on a woman read as a dark beard; a
     shaven jaw's own blue is drawn by the cloth's shader, cloth.ts) */
  const { point: UV, seam } = sheetOf(), skinW = new Float32Array(n), toward = nearOf();
  for (let i = 0; i < n; i++) {
    const mx = b.q[3 * i]!, my = b.q[3 * i + 1]!, mz = b.q[3 * i + 2]!;
    const lips = (1 - S(Math.abs(my - mouthY), 0.006, 0.011)) * (1 - S(Math.abs(mx), 0.022, 0.03));
    const beard = (1 - S(my, mouthY + 0.014, mouthY + 0.032)) * (1 - S(mz, 0.015, 0.045)) * (1 - lips);
    /* (and less on the neck under the jaw, where the island's sheet is drawn out and its small things stretch into scratches) */
    const neck = 1 - S(my, mouthY - 0.075, mouthY - 0.035);
    /* (P-17: and by the person's own skin: smooth, or rough with its freckles and pocks, figure.ts `rough`) */
    skinW[i] = UV[2 * i]! === 65535 ? 0 : (1 - 0.85 * Math.max(S(my, 0.05, 0.08), S(mz, 0.045, 0.075) * S(my, -0.03, 0.01))) * (1 - 0.8 * beard) * (1 - 0.6 * neck) * (face.rough ?? 1);
  }
  /* (a corner on the island's seam is a point of its own there, with the same place, light and tint) */
  const pieceOf = (list: number[], corners: number[]): { g: THREE.BufferGeometry; at: number[] } => {
    const map = new Map<number, number>(), at: number[] = [], where: number[] = [], index = new Uint32Array(list.length);
    for (let j = 0; j < list.length; j++) {
      const v = list[j]!, c = corners[j]!, q = c >= 0 && seam.has(c) ? seam.get(c)! : toward[v < n ? v : cutAbove[v - n]!]!, key = v * 4294967296 + q;
      let id = map.get(key);
      if (id === undefined) { id = at.length; map.set(key, id); at.push(v); where.push(q); }
      index[j] = id;
    }
    const g = new THREE.BufferGeometry(), N = whole.getAttribute('normal').array as Float32Array, m = at.length, pos = new Float32Array(3 * m), nor = new Float32Array(3 * m), ti = new Float32Array(3 * m);
    const uv = new Float32Array(2 * m), w = new Float32Array(2 * m);
    for (let j = 0; j < m; j++) {
      for (let c = 0; c < 3; c++) { const o = 3 * at[j]! + c; pos[3 * j + c] = P2[o]!; nor[3 * j + c] = N[o]!; ti[3 * j + c] = tint2[o]!; }
      const q = where[j]!, u = Math.floor(q / 65536), vv = q % 65536;
      /* (the skirt's points lie on the sheet as the cut point above them does, and take none of the painting) */
      if (u !== 65535) { uv[2 * j] = u / 65534; uv[2 * j + 1] = vv / 65534; w[2 * j] = at[j]! < n ? skinW[at[j]!]! : 0; } else { uv[2 * j] = uv[2 * j + 1] = 0.5; }
      /* (P-17: and 2 more on a pockmarked face, whose pits the shader draws: skin.ts) */
      w[2 * j + 1] = age + (face.pocks ? 2 : 0);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('tint', new THREE.BufferAttribute(ti, 3));
    g.setAttribute('skinUv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinW', new THREE.BufferAttribute(w, 2)); g.userData.skinUv = true;
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return { g, at };
  };
  const rest = pieceOf(restTris, restC), mouthPiece = pieceOf(lipTris, lipC), skin = rest.g, jaw = mouthPiece.g;
  const lipOf = Float32Array.from(mouthPiece.at, (v) => lip[v]!), lipZOf = Float32Array.from(mouthPiece.at, (v) => lipZ[v]!);
  whole.dispose();
  /* the eyes: a white ball in each socket, as large as the lids let it be, and the iris on its front with the pupil */
  const white: THREE.BufferGeometry[] = [], iris: THREE.BufferGeometry[] = [], glint: THREE.BufferGeometry[] = [], shut: THREE.BufferGeometry[] = [], er = b.eyeR * k * 0.74;
  for (const e of b.eyes) {
    const c = new THREE.Vector3(mid.x + e[0]! * k * kx, mid.y + e[1]! * k, mid.z + e[2]! * k);
    /* (P-17: the white in the upper lid's shadow at its top, and darker toward its corners: lit evenly, the whites shone like a doll's) */
    const wg = new THREE.SphereGeometry(er, 18, 12), wa = wg.getAttribute('position'), wt = new Float32Array(3 * wa.count);
    /* (P-20: the upper lid's shadow deeper on the white's top, and the corners a little red, as an old man's eyes are) */
    for (let j = 0; j < wa.count; j++) { const yy = wa.getY(j) / er, xx = Math.abs(wa.getX(j)) / er, red = Math.max(0, Math.min(1, (xx - 0.5) / 0.4)), m = (1 - 0.42 * Math.max(0, Math.min(1, (yy - 0.02) / 0.45))) * (1 - 0.2 * Math.max(0, xx - 0.45)); wt[3 * j] = m; wt[3 * j + 1] = m * (0.98 - 0.13 * red); wt[3 * j + 2] = m * (0.96 - 0.17 * red); }
    wg.setAttribute('tint', new THREE.BufferAttribute(wt, 3));
    white.push(wg.translate(c.x, c.y, c.z));
    const ri = 0.0059, cap = Math.asin(Math.min(0.95, ri / er)), g = new THREE.SphereGeometry(er * 1.004, 18, 4, 0, Math.PI * 2, 0, cap).rotateX(-Math.PI / 2);
    const at = g.getAttribute('position'), t = new Float32Array(3 * at.count);
    for (let j = 0; j < at.count; j++) {
      const d = Math.hypot(at.getX(j), at.getY(j)) / ri, f = d < 0.42 ? 0.12 : d > 0.86 ? 0.5 : 0.86 - 0.1 * Math.max(0, at.getY(j) / ri);
      t[3 * j] = t[3 * j + 1] = t[3 * j + 2] = f;
    }
    g.setAttribute('tint', new THREE.BufferAttribute(t, 3));
    /* (P-17: each one's own gaze, a little to a side and up or down: all straight ahead, a crowd's eyes glanced alike) */
    iris.push(g.rotateX(face.gaze?.[1] ?? 0).rotateY(-(face.gaze?.[0] ?? 0)).translate(c.x, c.y, c.z));
    /* (P-17: and the window's gleam on the eye's wet front, up and to one side of the pupil: without it, under a soft light, a crowd's
       eyes read as glass beads, dull and lifeless) */
    const gx = -0.3 * ri, gy = 0.32 * ri, gz = -Math.sqrt(Math.max(0, (er * 1.012) ** 2 - gx * gx - gy * gy));
    glint.push(new THREE.CircleGeometry(0.0011, 6).rotateY(Math.PI).translate(gx, gy, gz).rotateX(face.gaze?.[1] ?? 0).rotateY(-(face.gaze?.[0] ?? 0)).translate(c.x, c.y, c.z));
    /* the shut lid: the skin of the upper lid down to the lashes, a little darker, the lashes a dark line low on it */
    const lid = new THREE.SphereGeometry(er * 0.955, 16, 10, 0, Math.PI * 2, 0, 1.05).rotateX(-Math.PI / 2), la = lid.getAttribute('position'), lt = new Float32Array(3 * la.count);
    for (let j = 0; j < la.count; j++) { const yy = la.getY(j), lash = Math.exp(-(((yy + 0.0034) / 0.0008) ** 2)), m = 0.9 - 0.55 * lash; lt[3 * j] = m; lt[3 * j + 1] = m * 0.96; lt[3 * j + 2] = m * 0.95; }
    lid.setAttribute('tint', new THREE.BufferAttribute(lt, 3));
    shut.push(lid.translate(c.x, c.y, c.z));
    /* a narrowed eye (face.squint: [right, left]): the upper lid hangs over it to below the middle, the lashes at its edge */
    const sq = face.squint?.[e[0]! > 0 ? 0 : 1] ?? 0;
    if (sq > 0.3) {
      const R = er * 1.035, edge = Math.acos(THREE.MathUtils.clamp(0.55 - 0.75 * sq, -0.9, 0.9)), rows = 6, cols = 14, pos: number[] = [], tt: number[] = [], idx: number[] = [];
      for (let r = 0; r <= rows; r++) for (let q = 0; q <= cols; q++) {
        const th = 0.3 + (edge - 0.3) * (r / rows), ph = -1.35 + 2.7 * (q / cols);
        pos.push(c.x + R * Math.sin(th) * Math.sin(ph), c.y + R * Math.cos(th), c.z - R * Math.sin(th) * Math.cos(ph));
        const m = r === rows ? 0.35 : 0.86 - 0.08 * (r / rows); tt.push(m, m * 0.95, m * 0.94);
      }
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const a = r * (cols + 1) + q, b2 = a + cols + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('tint', new THREE.Float32BufferAttribute(tt, 3)); g2.setIndex(idx); g2.computeVertexNormals();
      shut.push(g2);
    }
  }
  /* the front of this head where the brows lie: straight back from the point along -z, the foremost triangle it meets */
  /* (a copy: the skin's own points are scaled and moved onto the figure once it is laid on) */
  const T = trisOf(), near: number[] = [], Q = P.slice();
  for (let t = 0; t < T.length; t += 3) { const a = T[t]!, c = T[t + 1]!, d = T[t + 2]!; if (Q[3 * a + 2]! < mid.z + 0.02 && Q[3 * a + 1]! > mid.y - 0.015) near.push(a, c, d); }
  /* the front triangles by cells of 4 mm, each in every cell its box touches */
  const CELL = 0.004, bins = new Map<number, number[]>(), binOf = (ix: number, iy: number): number => (ix + 1000) * 2000 + iy + 1000;
  for (let t = 0; t < near.length; t += 3) {
    const a = 3 * near[t]!, c = 3 * near[t + 1]!, d = 3 * near[t + 2]!;
    const ix0 = Math.floor(Math.min(Q[a]!, Q[c]!, Q[d]!) / CELL), ix1 = Math.floor(Math.max(Q[a]!, Q[c]!, Q[d]!) / CELL), iy0 = Math.floor(Math.min(Q[a + 1]!, Q[c + 1]!, Q[d + 1]!) / CELL), iy1 = Math.floor(Math.max(Q[a + 1]!, Q[c + 1]!, Q[d + 1]!) / CELL);
    for (let ix = ix0; ix <= ix1; ix++) for (let iy = iy0; iy <= iy1; iy++) { const k = binOf(ix, iy); let l = bins.get(k); if (!l) bins.set(k, (l = [])); l.push(t); }
  }
  const faceZ = (x: number, y: number): number => {
    let best = Infinity;
    for (const t of bins.get(binOf(Math.floor(x / CELL), Math.floor(y / CELL))) ?? []) {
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
  /* P-15: this head's reach from the head's axis by height and bearing (rows of 4 mm), and ours from the skull's table: a beard is moved
     out or in by the difference at its height and bearing (below the chin, by the chin's) */
  const RY0 = -0.24, RY1 = 0.13, RN = 93, RA = 96;
  const cellOf = (y: number, f: number): [number, number] => [((y - RY0) / (RY1 - RY0)) * (RN - 1), (((f + Math.PI) / (2 * Math.PI)) * RA) % RA];
  let rad: Float32Array | null = null;
  /* (made only for one who wears a beard or a moustache, when it is first laid on: most heads never need it) */
  const radOf = (): Float32Array => {
    if (rad) return rad;
    rad = new Float32Array(RN * RA);
    const got = new Uint8Array(RN * RA);
    for (let i = 0; i < n; i++) {
      const x = Q[3 * i]!, y = Q[3 * i + 1]!, z = Q[3 * i + 2]!, [a, c] = cellOf(y, Math.atan2(z, x)), k = Math.round(a) * RA + (Math.round(c) % RA);
      /* (not the ears: a beard's sideburn by the ear lies on the cheek, not out at the ear's rim) */
      if (a < 0 || a > RN - 1 || isEar[i]) continue;
      rad[k] = Math.max(rad[k]!, Math.sqrt(x * x + z * z)); got[k] = 1;
    }
    for (let pass = 0; pass < 8; pass++) for (let r = 0; r < RN; r++) for (let c = 0; c < RA; c++) {
      const k = r * RA + c; if (got[k]) continue;
      let sum = 0, m = 0;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const rr = r + dr, cc = (c + dc + RA) % RA; if (rr < 0 || rr >= RN) continue; const kk = rr * RA + cc; if (got[kk] === 1) { sum += rad[kk]!; m++; } }
      if (m) { rad[k] = sum / m; got[k] = 2; }
    }
    for (let k = 0; k < got.length; k++) if (got[k] === 2) got[k] = 1;
    /* (smoothed over a cell and a half each way: a beard's neighbouring points are moved alike, and it lies on the cheek in one piece) */
    for (let pass = 0; pass < 3; pass++) {
      const was = rad.slice();
      for (let r = 0; r < RN; r++) for (let c = 0; c < RA; c++) {
        let sum = 0, m = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr; if (rr < 0 || rr >= RN) continue; const v = was[rr * RA + ((c + dc + RA) % RA)]!; if (v > 0) { sum += v; m++; } }
        if (m) rad[r * RA + c] = Math.max(was[r * RA + c]!, sum / m);
      }
    }
    return rad;
  };
  const reachHere = (y: number, f: number): number => {
    const [a, c] = cellOf(y, f), r0 = Math.max(0, Math.min(RN - 2, Math.floor(a))), ka = Math.max(0, Math.min(1, a - r0)), c0 = Math.floor(c), kc = c - c0, c1 = (c0 + 1) % RA;
    const R = radOf(), at = (r: number, cc: number): number => R[r * RA + cc]!;
    return (at(r0, c0) * (1 - kc) + at(r0, c1) * kc) * (1 - ka) + (at(r0 + 1, c0) * (1 - kc) + at(r0 + 1, c1) * kc) * ka;
  };
  const chinY = mid.y + mouthY - 0.035;
  /* P-16: over the upper lip this head's own skin, not the table: there a row of the table reaches out to the nose above it, and a
     moustache laid by it stood out in profile nearly to the tip of the nose. The skin's points about the mouth by 1 mm and 0.02 of a
     turn, and the reach where the moustache's point is: the middle of those at and below it, the lip, so that the nose's underside above
     does not carry it out (at the middle line it carried a few hairs out to the nose's tip) */
  const LIP0 = mid.y + mouthY - 0.004, LIP1 = mid.y + mouthY + 0.03, FRONT = -Math.PI / 2;
  let lipBins: Map<number, number[]> | null = null;
  const lipKey = (iy: number, ia: number): number => iy * 1000 + ia + 500;
  const lipReach = (y: number, f: number): number => {
    if (!lipBins) {
      lipBins = new Map();
      for (let i = 0; i < n; i++) {
        const x = Q[3 * i]!, yy = Q[3 * i + 1]!, z = Q[3 * i + 2]!, a = Math.atan2(z, x) - FRONT;
        if (yy < LIP0 - 0.004 || yy > LIP1 + 0.004 || Math.abs(a) > 1.1 || isEar[i]) continue;
        const k = lipKey(Math.floor(yy / 0.001), Math.floor(a / 0.02));
        let l = lipBins.get(k); if (!l) lipBins.set(k, (l = [])); l.push(Math.sqrt(x * x + z * z));
      }
    }
    /* (P-17: the outermost of them, the lip's skin and not the mouth's inside behind it, and never higher than just under the nose: the
       middle of them took the mouth's inside, and the moustache sank into the lip, or the nose's underside, and its top stood out there
       before the lip like a plank, its edge in the air under the nose's tip) */
    const yq = Number.isFinite(underNose) ? Math.min(y, underNose - 0.001) : y;
    const a = f - FRONT, iy = Math.floor(yq / 0.001), ia = Math.floor(a / 0.02);
    let got = 0, most = 0;
    for (let dy = -3; dy <= 0; dy++) for (let da = -2; da <= 2; da++) for (const r of lipBins.get(lipKey(iy + dy, ia + da)) ?? []) { got++; most = Math.max(most, r); }
    return got < 4 ? 0 : most;
  };
  /* and its height: a moustache is drawn for our face, from just over its mouth up to under its nose; this head's nose may come down
     much lower (on some 6 mm over the mouth, where ours is 2 cm), and there the moustache stood out over the nose's underside. So the
     point under the nose, where the middle line's profile comes in from the nose's tip to the upper lip (bins of a millimetre over a
     strip 12 mm wide: the middle line alone holds too few of its points), and our moustache drawn down and together so that its top comes a little over there, behind the nose's
     underside, and its middle just over the mouth: it
     grows from the lip and hangs over its edge; below our mouth the move fades out over two centimetres (a beard on the chin is left) */
  /* (P-17: our moustache's heights as moustacheOf draws them, from our head's middle, not from our eyes: taken from the eyes, 3 mm higher
     than it is drawn, its top came 3 mm under the point under this head's nose, and the lip showed between) */
  const OUR_MOUTH = -0.0586, OUR_TOP = -0.039, OUR_LOW = -0.052, MOUTH = mid.y + mouthY;
  let underNose = Infinity;
  {
    const deep = new Map<number, [number, number]>();
    for (let i = 0; i < n; i++) {
      const x = Q[3 * i]!, yy = Q[3 * i + 1]!, z = Q[3 * i + 2]!;
      if (Math.abs(x - mid.x) > 0.006 || z > mid.z || yy < MOUTH + 0.001 || yy > MOUTH + 0.035) continue;
      const k = Math.floor(yy / 0.001), was = deep.get(k) ?? [-Infinity, 0];
      deep.set(k, [Math.max(was[0], -z), was[1] + 1]);
    }
    const all = [...deep.entries()].sort((a, b) => a[0] - b[0]);
    /* (a bin whose foremost point is well behind its neighbours' holds no point of the front: it is passed over) */
    const rows = all.filter(([k, [d]]) => {
      const near = all.filter(([k2]) => Math.abs(k2 - k) <= 2).map(([, [d2]]) => d2).sort((p, q) => p - q);
      return d >= near[Math.floor(near.length / 2)]! - 0.004;
    });
    let tip = -Infinity, tipK = 0;
    for (const [k, [d]] of rows) if (d > tip) { tip = d; tipK = k; }
    /* (P-17: the upper lip's own depth, the middle of its rows 4 to 12 mm over the mouth: the deepest row under the tip was at times the
       mouth's parting itself, and the point under the nose came out 5 mm low, the moustache under it) */
    const lipRows = rows.filter(([k]) => k < tipK && (k + 0.5) * 0.001 > MOUTH + 0.004 && (k + 0.5) * 0.001 < MOUTH + 0.012).map(([, [d]]) => d).sort((p, q) => p - q);
    let best = lipRows.length ? lipRows[Math.floor(lipRows.length / 2)]! : Infinity;
    if (!lipRows.length) for (const [k, [d]] of rows) if (k < tipK && (k + 0.5) * 0.001 > MOUTH + 0.002) best = Math.min(best, d);
    /* (the upper lip stands nearly upright in profile, so its deepest point wanders up and down it: the point under the nose is the
       highest one under the tip within 2 mm of that depth, where the nose's underside ends) */
    for (const [k, [d]] of rows) if (k < tipK && (k + 0.5) * 0.001 > MOUTH + 0.002 && d <= best + 0.002) underNose = Math.max(Number.isFinite(underNose) ? underNose : -Infinity, (k + 0.5) * 0.001);
  }
  /* (P-17: and drawn up too, where this head's nose stands higher over its mouth than ours: kept at our height, its top left a strip of
     bare lip under the nose, and it lay over the mouth as a strip of its own; its lower edge comes now to the lip's red, 2 mm over the
     mouth, so that a line of the lip shows under it) */
  const tashTop = Number.isFinite(underNose) ? Math.min(OUR_TOP + 0.012, underNose + 0.0025) : OUR_TOP;
  const tashK = Math.max(0.4, Math.min(1.6, (tashTop - (MOUTH + 0.002)) / (OUR_TOP - OUR_LOW)));
  const tashY = (y: number): number => {
    if (Math.abs(tashTop - OUR_TOP) < 1e-5 && Math.abs(tashK - 1) < 1e-5) return y;
    const at = (q: number): number => tashTop + (q - OUR_TOP) * tashK;
    return y >= OUR_MOUTH ? at(Math.min(y, OUR_TOP + 0.01)) + Math.max(0, y - OUR_TOP - 0.01) : y + (at(OUR_MOUTH) - OUR_MOUTH) * Math.max(0, 1 - (OUR_MOUTH - y) / 0.02);
  };
  const onJaw = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
    const at = g.getAttribute('position') as THREE.BufferAttribute;
    for (let j = 0; j < at.count; j++) {
      const x = at.getX(j), z = at.getZ(j), f = Math.atan2(z, x), r = Math.sqrt(x * x + z * z);
      const front = 1 - S(Math.abs(Math.atan2(Math.sin(f - FRONT), Math.cos(f - FRONT))), 0.7, 1.1);
      const y0 = at.getY(j), y = y0 + (tashY(y0) - y0) * front;
      at.setY(j, y);
      const ye = Math.max(y, chinY);
      const lipHere = ye > LIP0 && ye < LIP1 && Math.abs(Math.atan2(Math.sin(f - FRONT), Math.cos(f - FRONT))) < 0.9 ? lipReach(ye, f) : 0;
      /* (P-17: how far a point stands off our skin is taken where it was drawn on our face: drawn up under our nose and moved down onto
         this head's lip, the moustache's top kept the reach of our nose, and stood out 2 cm before the lip) */
      const ours = reach(sk, Math.max(y0, chinY) / long, f), here = lipHere || reachHere(ye, f);
      if (!ours || !here) continue;
      /* never under this head's skin: where the table misreads the skin by a few millimetres the beard still lies on it, not in it */
      /* (P-17: over the upper lip, from the nose down to the lip's red, a moustache's edges lie on the skin: held off it by 3.5 mm as a
         beard on the chin is, it stood over the lip as a strip of its own, its lower edge in the air) */
      const onLip = lipHere ? S(ye, MOUTH - 0.003, MOUTH + 0.001) : 0, off = 0.0035 - 0.0023 * onLip;
      const r2 = Math.max(0.004, r + Math.max(-0.025, Math.min(0.025, here - ours)), here + off + Math.max(0, Math.min(0.03, r - ours)) * 0.6);
      at.setX(j, (x / Math.max(r, 1e-6)) * r2); at.setZ(j, (z / Math.max(r, 1e-6)) * r2);
    }
    g.computeVertexNormals();
    return g;
  };
  return { skin, jaw, lip: lipOf, lipZ: lipZOf, white, iris, glint, lidY: mid.y, shut, onFace, onJaw };
}
