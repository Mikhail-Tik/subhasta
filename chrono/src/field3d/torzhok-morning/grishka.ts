/* field3d/torzhok-morning/grishka.ts — G-8: Гришка, a stable boy of twelve at the post station of Torzhok. Invented by us (a reconstruction:
   no one's likeness, no one's words). One module for every scene he is in: the morning of 16 (28) August 1812 and, later, the evening
   of the courier.
   His build is one more shape of the living body's file (build.ts `withBuild`): the head as large as a grown man's almost, the trunk
   and the limbs shorter and much slighter, the shoulders narrow; then the whole a little smaller. A linen shirt too long for him, belted
   with a strip of braid; linen trousers; foot-cloths and bast shoes with their cords, as the station's people wore
   (the living body's file has no bare feet under them yet: a barefoot boy in August would be likelier; see the step's README). */
import * as THREE from 'three';
import { Vector4 } from 'three';
import type { Body, Motion } from '../living/data';
import { makePerson, type Looks, type Person } from '../living/person';
import type { Shape } from '../living/man';
import { faceSource } from '../room/faces';
import { smooth } from '../living/q';
import { ownFace, withBuild, type Limb, type Soften, type Touch } from './build';

/** his height on the ground, m: our own assumption for a village boy of twelve (a reconstruction; no measure of 1812 is known to us) */
export const GRISHKA_HEIGHT = 1.38;
/* (the head keeps the grown man's size in the file, so that a face of field3d/room lies on it point for point; everything else is made
   smaller about it, and the whole is then scaled once: `scale` below) */
const BOY: Limb = (b) => (/^(head|jaw|eye|lid|bag)/.test(b) ? [1, 1] : /^nk/.test(b) ? [0.84, 0.82] : /^(hips|sp)/.test(b) ? [0.83, 0.7] : /^(clav|shou)/.test(b) ? [0.72, 0.72] : /^(arm|fore)/.test(b) ? [0.82, 0.68] : /^(hand|f\d)/.test(b) ? [0.84, 0.82] : /^(thigh|shin)/.test(b) ? [0.83, 0.7] : /^(foot|toe)/.test(b) ? [0.78, 0.78] : b === 'legs' ? [0.83, 1] : [1, 1]);
export const boyBody = (body: Body): Body => withBuild(body, 'boy', BOY);

export const GRISHKA: Looks = { id: 'grishka', seed: 71.3, own: 'grishka', shape: { boy: 1, thin: 0.25 } as Shape, old: 0, skin: 0xd6a88a, hair: 0x5d4027, tips: 0xb98f52, iris: 0x7a5230, beard: 0, cut: 0.8,
  face: { jaw: 0.86, nose: 0.86, brow: 0.82, long: 0.92, wide: 1.03, full: 0.55, cheek: 0.15, chin: -0.25, noseLen: 0.84, hook: -0.45, noseW: 0.98, bulb: 0.6, lips: 1.12, mouth: 0.94, eyeGap: 1.03, eyeSize: 1.12, lid: 0.1, browH: 0.25, browThick: 0.5, forehead: 0.75, ears: 1.08, rough: 0.55 },
  shirt: 0xc9bfa6, trousers: 0x77766f, stripe: 0x55607a, belt: 0x6e5a3c };

const hill = (x: number, y: number, rx: number, ry: number): number => Math.exp(-(x * x) / (rx * rx) - (y * y) / (ry * ry));
/** a child's face on a head nearly a man's size: below the eyes shorter and narrower, the nose small and turned up, the cheeks round, the
    chin small; the brow's ridge not yet grown (metres from the eyes' middle; a reconstruction, no one's likeness) */
const CHILD: Touch = (x, y, z, out) => {
  const a = Math.abs(x), s = x < 0 ? -1 : 1, fade = smooth(-0.2, -0.14, y), low = smooth(0.004, -0.03, y) * fade, front = smooth(-0.04, 0.0, z);
  out[1] += 0.15 * -Math.min(0, y) * low; out[0] -= 0.1 * x * smooth(-0.015, -0.085, y) * fade; out[2] -= 0.012 * smooth(-0.03, -0.11, y) * fade * front;
  const nose = hill(a, y + 0.036, 0.019, 0.026) * smooth(0.018, 0.04, z); out[2] -= 0.0055 * nose; out[1] += 0.0022 * nose;
  const cheek = hill(a - 0.041, y + 0.042, 0.022, 0.024) * front; out[0] += s * 0.003 * cheek; out[2] += 0.0042 * cheek;
  const ridge = hill(a - 0.028, y - 0.019, 0.026, 0.009) * front; out[2] -= 0.0022 * ridge; const fore = hill(a, y - 0.06, 0.06, 0.03) * front; out[2] += 0.003 * fore;
  const chin = hill(a, y + 0.108, 0.022, 0.014) * front; out[2] -= 0.003 * chin; out[1] += 0.002 * chin;
};
/** no folds from the nose to the mouth, none under the eyes, none on the brow */
const SMOOTH: Soften = (x, y, z) => (z < -0.02 ? 0 : Math.max(0.9 * hill(Math.abs(x) - 0.03, y + 0.05, 0.03, 0.04), 0.7 * hill(Math.abs(x) - 0.03, y + 0.012, 0.022, 0.008), 0.5 * hill(x, y - 0.045, 0.06, 0.025), 0.5 * hill(x, y + 0.1, 0.035, 0.02)));

export interface Boy { person: Person; /** the whole of him is drawn this much smaller than the file's metres */ scale: number }
/** Гришка on the living body. `body` is the file as read (data.ts `loadLiving`): his own build is added here. */
export function makeGrishka(body: Body, motion: Motion): Boy {
  const grown = boyBody(body), src = faceSource(GRISHKA.face, GRISHKA.seed, 0, GRISHKA.shape.fat ?? 0.2, false, 0);
  const b: Body = { ...grown, faces: { ...grown.faces, grishka: ownFace(grown, GRISHKA.shape, { q: src.q, eyes: src.eyes, ball: src.eyeR * 1.02 }, CHILD, SMOOTH) } };
  const person = makePerson(b, motion, GRISHKA, (th, J) => {
    const i = b.index; void J; return dressOf(b, th, GRISHKA, J[i.shinL!]![1] / b.joints[i.shinL!]![1]!);
  });
  /* the crown of his head stands where the file's man of this build has it; drawn smaller by what brings it to his height */
  /* (a child's brow does not wrinkle when it rises) */
  const crease = person.man.meshes[0]!.geometry.getAttribute('crease') as THREE.BufferAttribute; (crease.array as Float32Array).fill(0); crease.needsUpdate = true;
  /* ruddy cheeks: the painted skin a little redder there */
  { const g = person.man.meshes[0]!.geometry, P = g.getAttribute('position'), tint = g.getAttribute('tint') as THREE.BufferAttribute, E = person.eyesAt; for (let v = 0; v < P.count; v++) { const x = Math.abs(P.getX(v) - E[0]) - 0.04, y = P.getY(v) - E[1] + 0.04, z = P.getZ(v) - E[2]; if (z < -0.03) continue; const k = 0.55 * hill(x, y, 0.022, 0.02); if (k > 0.01) tint.setXYZ(v, tint.getX(v) * (1 + 0.06 * k), tint.getY(v) * (1 - 0.2 * k), tint.getZ(v) * (1 - 0.2 * k)); } tint.needsUpdate = true; }
  const locks = person.man.add(bowl(person), hair(GRISHKA.hair, GRISHKA.tips, { uBand: { value: new Vector4(99, 0, 0, 0) } }), [1, 0.6, 0.25]); locks.castShadow = true;
  for (const m of mouth(person, b)) m.receiveShadow = true;
  const top = person.crown[1] + 0.062; return { person, scale: GRISHKA_HEIGHT / top };
}
import { cloth, hair, type Thighs } from '../living/look';
import { own, type V } from '../living/q';
import type { Worn } from '../living/man';
function dressOf(_b: Body, th: Thighs, L: Looks, shin: number): Worn[] {
  const linen = (color: number, more: object = {}) => cloth({ color, kind: 0, seed: L.seed, dust: 0.7, ...more });
  return [{ part: 'shirt', material: linen(L.shirt, { under: th }) }, { part: 'trousers', material: linen(L.trousers, { hide: 0.67 * shin, ...(L.stripe === undefined ? {} : { stripe: L.stripe }) }) }, { part: 'wraps', material: linen(0xb9af95, { dust: 0.9 }) },
    { part: 'shoes', material: cloth({ color: 0xb08d58, kind: 2, dust: 0.85, seed: L.seed }) }, { part: 'belt', material: cloth({ color: L.belt, kind: 3, dust: 0.3 }) }, { part: 'cords', material: cloth({ color: 0x86704e, kind: 1, dust: 0.7 }) }];
}

/** His hair, cut round «под горшок» some months ago and grown out: thick straight locks from the crown down on every side, a ragged
    fringe to the brows parted a little to one side so that the forehead shows through, the ears covered, to the neck behind. Each lock
    is a ribbon laid over the head's own surface, found from the skin by the direction from the head's middle. */
function bowl(person: Person): THREE.BufferGeometry {
  const P = person.man.meshes[0]!.geometry.getAttribute('position'), E = person.eyesAt, C: V = [0, E[1] + 0.03, E[2] - 0.085], NA = 72, NP = 40, R = new Float32Array(NA * NP), head = person.man.rig.i.head!;
  for (let v = 0; v < P.count; v++) { const x = P.getX(v) - C[0], y = P.getY(v) - C[1], z = P.getZ(v) - C[2], r = Math.hypot(x, y, z); if (y < -0.13 || r > 0.16) continue; const a = Math.floor(((Math.atan2(x, z) / (2 * Math.PI) + 1) % 1) * NA) % NA, p = Math.min(NP - 1, Math.floor((Math.acos(y / r) / Math.PI) * NP)); R[p * NA + a] = Math.max(R[p * NA + a]!, r); }
  for (let pass = 0; pass < 6; pass++) { const S = R.slice(); for (let p = 0; p < NP; p++) for (let a = 0; a < NA; a++) { let s = 0, n = 0, top = 0; for (const [dp, da] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]] as const) { const q = p + dp; if (q < 0 || q >= NP) continue; const r = S[q * NA + ((a + da + NA) % NA)]!; if (r > 0) { s += r; n++; top = Math.max(top, r); } } if (n) R[p * NA + a] = S[p * NA + a]! > 0 ? 0.5 * S[p * NA + a]! + 0.5 * Math.max(s / n, 0.96 * top) : s / n; } }
  const reachAt = (az: number, pol: number): number => { const fa = ((az / (2 * Math.PI) + 2) % 1) * NA - 0.5, fp = Math.min(NP - 1.001, Math.max(0, (pol / Math.PI) * NP - 0.5)), a0 = Math.floor(fa), p0 = Math.floor(fp), u = fa - a0, w = fp - p0, at = (p: number, a: number): number => R[Math.min(NP - 1, p) * NA + ((a + NA) % NA)]! || 0.1; return (at(p0, a0) * (1 - u) + at(p0, a0 + 1) * u) * (1 - w) + (at(p0 + 1, a0) * (1 - u) + at(p0 + 1, a0 + 1) * u) * w; };
  const pos: number[] = [], nor: number[] = [], al: number[] = [], lk: number[] = [], si: number[] = [], sw: number[] = [], ix: number[] = [], N = 1500, SEG = 9, PART = 0.42;
  for (let k = 0; k < N; k++) {
    const id = 'bowl', az0 = (own(id, 7 * k) * 2 - 1) * Math.PI, front = Math.max(0, 1 - Math.abs(az0) / 1.05), side = Math.max(0, 1 - Math.abs(Math.abs(az0) - 1.6) / 0.9), near = Math.abs(az0 - PART) < 0.13 ? 1 - Math.abs(az0 - PART) / 0.13 : 0;
    /* how low the lock comes: to the brows in front (ragged, shorter at the parting), over the ears at the sides, to the neck behind */
    const yEnd = E[1] + (front > 0 ? 0.021 + 0.018 * (own(id, 7 * k + 1) - 0.35) + 0.03 * near : 0) * Math.min(1, front * 3) + (front > 0 ? 0 : -0.028 - 0.03 * (1 - side)) + (front > 0 && front < 0.34 ? -0.03 * (1 - front * 3) : 0) + 0.008 * (own(id, 7 * k + 2) - 0.5);
    const pol0 = 0.1 + 0.5 * own(id, 7 * k + 3), ph = 6.28 * own(id, 7 * k + 4), wide = 0.011 + 0.008 * own(id, 7 * k + 5), shade = 0.72 + 0.45 * own(id, 7 * k + 6), u0 = own(id, 7 * k + 8) * 0.6, o = pos.length / 3, lean = (az0 > PART ? 1 : -1) * (0.05 + 0.2 * near) * front;
    let polEnd = pol0; for (let q = pol0; q < 2.6; q += 0.03) { polEnd = q; if (C[1] + reachAt(az0, q) * Math.cos(q) < yEnd) break; }
    const at = (v: number): V => { const pol = pol0 + (polEnd - pol0) * v, az = az0 + lean * v + 0.04 * Math.sin(3 * v + ph) * v, r = reachAt(az, pol) + 0.0035 + 0.007 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) + 0.004 * own(id, 7 * k + 9) + 0.004 * v * front; return [C[0] + r * Math.sin(pol) * Math.sin(az), C[1] + r * Math.cos(pol), C[2] + r * Math.sin(pol) * Math.cos(az)]; };
    for (let s = 0; s <= SEG; s++) { const v = s / SEG, p = at(v), q = at(Math.min(1, v + 0.02)), b = at(Math.max(0, v - 0.02)), d: V = [q[0] - b[0], q[1] - b[1], q[2] - b[2]], dl = Math.hypot(...d) || 1, out: V = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], ol = Math.hypot(...out) || 1, sx = (d[1] * out[2] - d[2] * out[1]) / (dl * ol), sy = (d[2] * out[0] - d[0] * out[2]) / (dl * ol), sz = (d[0] * out[1] - d[1] * out[0]) / (dl * ol), w = wide * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, v + 0.3))) * (1 - 0.5 * v * v);
      for (const e of [-1, 1]) { pos.push(p[0] + (e * w * sx) / 2, p[1] + (e * w * sy) / 2, p[2] + (e * w * sz) / 2); nor.push(out[0] / ol + 0.4 * e * sx, out[1] / ol + 0.4 * e * sy, out[2] / ol + 0.4 * e * sz); al.push(d[0] / dl, d[1] / dl, d[2] / dl); lk.push(u0 + (e > 0 ? 0.4 : 0), 0.02 + 0.96 * v, own(id, 7 * k + 10), shade); si.push(head, 0, 0, 0); sw.push(1, 0, 0, 0); }
      if (s < SEG) { const a = o + 2 * s; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 3)); g.setAttribute('lock', new THREE.Float32BufferAttribute(lk, 4)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); return g;
}
/** What is seen in an open mouth instead of a black hole: the upper teeth on the head, the lower teeth and the tongue on the jaw, all
    in the mouth's own shade. Where the lips meet is found on the skin's middle line. */
function mouth(person: Person, b: Body): THREE.Mesh[] {
  const P = person.man.meshes[0]!.geometry.getAttribute('position'), E = person.eyesAt, bins = new Float32Array(90).fill(-9);
  for (let v = 0; v < P.count; v++) { const x = P.getX(v) - E[0], y = P.getY(v) - E[1], z = P.getZ(v) - E[2]; if (Math.abs(x) > 0.004 || y > -0.01 || y < -0.1 || z < 0) continue; const k = Math.floor(-y / 0.0011); bins[k] = Math.max(bins[k]!, z); }
  for (let k = 1; k < 90; k++) if (bins[k]! < -8) bins[k] = bins[k - 1]!;
  /* down from the nose's tip: the hollow under the nose, the upper lip, then the seam */
  let k = 0, tip = 0; for (let q = 0; q < 60; q++) if (bins[q]! > bins[tip]!) tip = q; k = tip; while (k < 88 && bins[k + 1]! <= bins[k]!) k++; while (k < 88 && bins[k + 1]! >= bins[k]!) k++; while (k < 88 && bins[k + 1]! <= bins[k]!) k++;
  const my = E[1] - (k + 0.5) * 0.0011, mz = E[2] + bins[k]!, rig = person.man.rig, hd = rig.i.head!, jw = rig.i.jaw!, pos: number[] = [], col: number[] = [], si: number[] = [], ix: number[] = [];
  const strip = (y0: number, y1: number, back: number, half: number, bone: number, c: [number, number, number]): void => { const n = 10, o = pos.length / 3; for (let s = 0; s <= n; s++) { const u = (s / n) * 2 - 1, x = u * half, z = mz - back - 0.011 * u * u; for (const y of [y0, y1]) { pos.push(x, my + y, z); col.push(...c); si.push(bone, 0, 0, 0); } if (s < n) { const a = o + 2 * s; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } };
  strip(0.0002, 0.0075, 0.0045, 0.0165, hd, [0.62, 0.58, 0.5]); strip(-0.0072, -0.0008, 0.0055, 0.015, jw, [0.52, 0.48, 0.42]); strip(-0.012, 0.009, 0.02, 0.02, jw, [0.2, 0.07, 0.07]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(si.map((_, q) => (q % 4 === 0 ? 1 : 0)), 4)); g.setIndex(ix); g.computeVertexNormals(); void b;
  return [person.man.add(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }))];
}
