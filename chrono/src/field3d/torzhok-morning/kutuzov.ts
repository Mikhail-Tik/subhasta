/* field3d/torzhok-morning/kutuzov.ts — G-8: М. И. Кутузов on the living body (field3d/living), for the road of August 1812.
   The head is the one fitted to three lifetime portraits at once in board P-20 (branch claude/P-20-likeness, commit ceccd1d:
   Cardelli's profile, Vendramini after Saint-Aubin 1813, Hopwood 1813; data/research/heads/kutuzov there), copied here as
   kutuzov-head.json and not changed; what is done to it further is in `TOUCH`, by hand, each line a reconstruction after the same
   portraits: a rounder forehead, the mouth's corners down, soft heavy cheeks, heavy upper lids, the right eye hurt.
   Dress (the card `kutuzov` of field3d/room/likeness.ts): «в сюртуке без эполет, в белой фуражке без козырька, в шарфе через плечо и
   с нагайкой в руке» — so he was seen with the army some days later; that he sat in the carriage so on the 16th is ours (reconstruction). */
import * as THREE from 'three';
import type { Body, Motion, Part } from '../living/data';
import { mixOf } from '../living/man';
import { cloth } from '../living/look';
import { makePerson, type Looks, type Person } from '../living/person';
import { own, smooth, type V } from '../living/q';
import { jointsOf, ownFace, type Cast, type Soften, type Touch } from './build';
import head from './kutuzov-head.json';

const bytes = (b64: string): Uint8Array => { const t = atob(b64), out = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i); return out; };
export function kutuzovCast(): Cast { const b = bytes((head as { pos: string }).pos), q = new Int16Array(b.buffer, b.byteOffset, b.byteLength / 2); return { q: Float32Array.from(q, (v) => v / 20000), eyes: (head as { eyes: number[][] }).eyes, ball: (head as { eyeR: number }).eyeR * 0.74 }; }

const hill = (x: number, y: number, rx: number, ry: number): number => Math.exp(-(x * x) / (rx * rx) - (y * y) / (ry * ry));
/** by hand over the fitted head, metres; his right is −x */
export const TOUCH: Touch = (x, y, z, out) => {
  if (z < -0.03) return; const a = Math.abs(x), s = x < 0 ? -1 : 1, front = smooth(-0.03, 0.0, z);
  /* the forehead rounder: a high full vault over the brows, as on Cardelli's profile */
  const fore = hill(a, y - 0.058, 0.062, 0.03) * smooth(0.022, 0.04, y) * front; out[2] += 0.0042 * fore; out[1] += 0.0012 * fore;
  /* the corners of the mouth go down, and a soft pad hangs beside each */
  const corner = hill(a - 0.0235, y + 0.0795, 0.0075, 0.007) * front; out[1] -= 0.0026 * corner; out[2] -= 0.0008 * corner;
  const pad = hill(a - 0.036, y + 0.094, 0.014, 0.012) * front; out[0] += s * 0.0016 * pad; out[1] -= 0.0018 * pad; out[2] += 0.001 * pad;
  /* soft cheeks: full low down, hanging over the jaw's line; no cheekbone to be seen */
  const cheek = hill(a - 0.05, y + 0.062, 0.024, 0.03) * front; out[0] += s * 0.0026 * cheek; out[1] -= 0.002 * cheek; out[2] += 0.0012 * cheek;
  const bone = hill(a - 0.05, y + 0.022, 0.016, 0.012) * front; out[2] -= 0.0012 * bone;
  /* heavy upper lids: the fold of the brow comes down over the lid */
  const lid = hill(a - 0.031, y - 0.0115, 0.016, 0.0055) * front; out[1] -= 0.0007 * lid; out[2] += 0.0009 * lid;
  /* the right eye: the bullet of 1774 came out by it, and that of 1788 left it «несколько искосило»: the lids lie closer, the outer
     corner is drawn down, a hollow at the temple beside it */
  if (x < 0) { const up = hill(a - 0.033, y - 0.007, 0.014, 0.005) * front, low = hill(a - 0.032, y + 0.0085, 0.013, 0.0045) * front, out1 = hill(a - 0.046, y - 0.002, 0.008, 0.008) * front, temple = hill(a - 0.064, y - 0.012, 0.012, 0.014);
    out[1] += -0.0012 * up + 0.0006 * low - 0.0016 * out1; out[0] += 0.0014 * temple; }
};

/** the cheeks and the jowls soft, without the sharp folds the fit left */
const SOFT: Soften = (x, y, z) => (z < -0.03 ? 0 : 0.7 * hill(Math.abs(x) - 0.048, y + 0.07, 0.03, 0.035));
export const KUTUZOV: Looks & { cap: number } = { id: 'kutuzov', seed: 18.12, own: 'kutuzov', shape: { fat: 0.95, old: 0.9, strong: 0.1, short: 0.3 }, old: 0.8, skin: 0xcf9f86, hair: 0xb9b4aa, tips: 0xd9d5cc, iris: 0x4a4a42, beard: 0, bald: 0.95, cut: 0.5,
  face: { jaw: 1.04, nose: 1.0, brow: 0.9, long: 0.92, wide: 1.12, full: 1, jowl: 1, chin2: 1, noseLen: 0.9, noseW: 1.18, bulb: 0.85, lips: 0.9, mouth: 0.9, lid: 0.65, browThick: 0.7, forehead: 0.6, old: 1, cheek: 0.2, rough: 1.1 },
  shirt: 0, trousers: 0x202a24, belt: 0, cap: 0xeeebe3 };
/** the general's undress coat of 1812: dark green cloth, a red standing collar, gilt buttons in two rows; no epaulettes */
const GREEN = 0x1f3226, RED = 0xa8281f, GILT = 0xb99a4e;

export interface Prince { person: Person; cap: THREE.Mesh; /** puts the cap where the head is (after the rig is solved) */ wear: () => void }
/** `body` must be the file with the wardrobe of 1837 laid over (data.ts `load1837`): its coat, cut much as that of 1812, is worn here */
export function makeKutuzov(body: Body, motion: Motion): Prince {
  const b: Body = { ...body, faces: { ...body.faces, kutuzov: ownFace(body, KUTUZOV.shape, kutuzovCast(), TOUCH, SOFT, 4) } };
  /* the coat of 1837 has a tall rolled collar that stands off the neck; that of 1812 stands lower and lies close to it */
  const J = jointsOf(b, mixOf(b, KUTUZOV.shape)), nk: V = J[b.index.nk1!]!;
  const collar = (P: Float32Array, part: Part): void => { if (!part.mark) return; let low = 9, high = -9; for (let v = 0; v < part.n; v++) if (part.mark[v]) { low = Math.min(low, P[3 * v + 1]!); high = Math.max(high, P[3 * v + 1]!); }
    for (let v = 0; v < part.n; v++) { if (!part.mark[v]) continue; const o = 3 * v, h = (P[o + 1]! - low) / Math.max(1e-4, high - low), k = 1 - 0.2 * smooth(0.1, 0.9, h); P[o] = P[o]! * k; P[o + 2] = nk[2] + 0.012 + (P[o + 2]! - nk[2] - 0.012) * k; P[o + 1] = low + (P[o + 1]! - low) * 0.6; } };
  const person = makePerson(b, motion, KUTUZOV, (th) => { void th; return [
    { part: 'trousers37', material: cloth({ color: KUTUZOV.trousers, kind: 1, dust: 0.3, seed: 3 }) }, { part: 'boots', material: cloth({ color: 0x15130f, kind: 3, dust: 0.5, rough: 0.6 }) },
    { part: 'officer', material: cloth({ color: GREEN, kind: 1, dust: 0.32, seed: KUTUZOV.seed, collar: RED, rough: 0.95 }), change: collar }, { part: 'officerButtons', material: new THREE.MeshStandardMaterial({ color: GILT, metalness: 0.85, roughness: 0.38 }) },
    { part: 'stock', material: cloth({ color: 0x0d0d0e, kind: 1, dust: 0.05 }) }]; });
  /* his smile is his own: the fit's mouth turns down at rest, and the crowd's gladness of field3d/room is too slight for it. The corners
     go up and out, the left more than the right (the hurt side is slower: «усмешка»); the cheeks rise under the eyes and close them
     from below; nothing of it shows the teeth */
  { const g = person.man.meshes[0]!.geometry, P = g.getAttribute('position'), glad = g.getAttribute('glad') as THREE.BufferAttribute, E = person.eyesAt, part = b.parts.skin!;
    for (let v = 0; v < P.count; v++) { if (part.face![v] === 65535) continue; const x = P.getX(v) - E[0], y = P.getY(v) - E[1], z = P.getZ(v) - E[2]; if (z < -0.03) continue; const a = Math.abs(x), s = x < 0 ? -1 : 1, side = x < 0 ? 0.8 : 1.2, front = smooth(-0.03, 0, z);
      const corner = hill(a - 0.025, y + 0.081, 0.012, 0.01) * front * side, cheek = hill(a - 0.04, y + 0.045, 0.022, 0.02) * front * side, low = hill(a - 0.031, y + 0.011, 0.016, 0.006) * front, fold = hill(a - 0.03, y + 0.062, 0.006, 0.02) * front * side;
      glad.setXYZ(v, glad.getX(v) + s * (0.0032 * corner + 0.0012 * cheek), glad.getY(v) + 0.0048 * corner + 0.0032 * cheek + 0.0014 * low, glad.getZ(v) - 0.0016 * corner + 0.002 * cheek - 0.0012 * fold); }
    glad.needsUpdate = true; }
  const cap = forage(person, KUTUZOV.cap), rig = person.man.rig, hi = rig.i.head!, off: V = [person.crown[0] - rig.J[hi]![0], person.crown[1] - rig.J[hi]![1], person.crown[2] - rig.J[hi]![2]];
  person.under.uBand.value.set(person.crown[1] + 0.02, person.crown[2], 0.17, 0);
  /* (it sits back from the brow, its front edge higher than its back) */
  off[1] += 0.017; off[2] -= 0.004; const back = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.13);
  const wear = (): void => { const W = rig.W[hi]!, X = rig.X[hi]!, q = new THREE.Quaternion(W[0], W[1], W[2], W[3]), p = new THREE.Vector3(...off).applyQuaternion(q); cap.quaternion.copy(q).multiply(back); cap.position.set(X[0] + p.x, X[1] + p.y, X[2] + p.z); };
  return { person, cap, wear };
}

/* the forage cap without a peak: a band of the head's own outline, the crown wider than the band and soft, its top flat and a little
   sunk, leaning back and to one side as a worn cap does. From the band's lower edge up: how wide (of the band), how high (m). */
const PROFILE: [number, number][] = [[1.0, -0.01], [1.012, -0.005], [1.014, 0.01], [1.014, 0.024], [1.004, 0.027], [1.03, 0.031], [1.09, 0.037], [1.135, 0.044], [1.14, 0.05], [1.1, 0.055], [0.95, 0.056], [0.6, 0.052], [0, 0.049]];
function forage(person: Person, color: number): THREE.Mesh {
  const A = 48, pos: number[] = [], hollow: number[] = [], ix: number[] = [];
  PROFILE.forEach(([r, y], j) => { for (let i = 0; i < A; i++) { const a = (i / A) * 2 * Math.PI, R = person.brim(a) + 0.0045, hi = Math.max(0, (y - 0.027) / 0.028), sag = 0.006 * hi * Math.sin(2 * a + 1.1) + 0.004 * hi * Math.sin(5 * a + own('cap', 1) * 6);
    pos.push(Math.sin(a) * R * r + 0.004 * hi, y + sag * 0.6 - 0.008 * hi * Math.cos(a), Math.cos(a) * R * r - 0.012 * hi + sag); hollow.push(j === 4 ? 0.09 : 0);
    if (j < PROFILE.length - 1) { const c = j * A + i, d = j * A + ((i + 1) % A); ix.push(c, d, d + A, c, d + A, c + A); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('hollow', new THREE.Float32BufferAttribute(hollow, 1)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, cloth({ color, kind: 0, dust: 0.25, seed: 5, rough: 0.96 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return m;
}
