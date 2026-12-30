/* field3d/torzhok-morning/grishka.ts — G-8: Гришка, a stable boy of twelve at the post station of Torzhok. Invented by us (a reconstruction:
   no one's likeness, no one's words). One module for every scene he is in: the morning of 16 (28) August 1812 and, later, the evening
   of the courier.
   His build is one more shape of the living body's file (build.ts `withBuild`): the head as large as a grown man's almost, the trunk
   and the limbs shorter and much slighter, the shoulders narrow; then the whole a little smaller. A linen shirt too long for him, belted
   with a strip of braid; linen trousers; foot-cloths and bast shoes with their cords, as the station's people wore
   (the living body's file has no bare feet under them yet: a barefoot boy in August would be likelier; see the step's README). */
import type * as THREE from 'three';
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
const BOY: Limb = (b) => (/^(head|jaw|eye|lid|bag)/.test(b) ? [1, 1] : /^nk/.test(b) ? [0.84, 0.8] : /^(hips|sp)/.test(b) ? [0.87, 0.76] : /^(clav|shou)/.test(b) ? [0.8, 0.76] : /^(arm|fore)/.test(b) ? [0.86, 0.72] : /^(hand|f\d)/.test(b) ? [0.86, 0.84] : /^(thigh|shin)/.test(b) ? [0.87, 0.73] : /^(foot|toe)/.test(b) ? [0.8, 0.8] : b === 'legs' ? [0.87, 1] : [1, 1]);
export const boyBody = (body: Body): Body => withBuild(body, 'boy', BOY);

export const GRISHKA: Looks = { id: 'grishka', seed: 71.3, own: 'grishka', shape: { boy: 1, thin: 0.25 } as Shape, old: 0, skin: 0xd6a88a, hair: 0xa8834c, tips: 0xe2c88a, iris: 0x5f7482, beard: 0, cut: 0.8,
  face: { jaw: 0.86, nose: 0.86, brow: 0.82, long: 0.92, wide: 1.03, full: 0.55, cheek: 0.15, chin: -0.25, noseLen: 0.84, hook: -0.45, noseW: 0.98, bulb: 0.6, lips: 1.12, mouth: 0.94, eyeGap: 1.03, eyeSize: 1.14, lid: 0.1, browH: 0.25, browThick: 0.6, forehead: 0.75, ears: 1.08, rough: 0.55 },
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
  const b: Body = { ...grown, faces: { ...grown.faces, grishka: ownFace(grown, GRISHKA.shape, { q: src.q, eyes: src.eyes, ball: src.eyeR * 1.05 }, CHILD, SMOOTH) } };
  const person = makePerson(b, motion, GRISHKA, (th, J) => {
    const i = b.index; void J; return dressOf(b, th, GRISHKA, J[i.shinL!]![1] / b.joints[i.shinL!]![1]!);
  });
  /* the crown of his head stands where the file's man of this build has it; drawn smaller by what brings it to his height */
  /* (a child's brow does not wrinkle when it rises) */
  const crease = person.man.meshes[0]!.geometry.getAttribute('crease') as THREE.BufferAttribute; (crease.array as Float32Array).fill(0); crease.needsUpdate = true;
  const top = person.crown[1] + 0.062; return { person, scale: GRISHKA_HEIGHT / top };
}
import { cloth, type Thighs } from '../living/look';
import type { Worn } from '../living/man';
function dressOf(_b: Body, th: Thighs, L: Looks, shin: number): Worn[] {
  const linen = (color: number, more: object = {}) => cloth({ color, kind: 0, seed: L.seed, dust: 0.7, ...more });
  return [{ part: 'shirt', material: linen(L.shirt, { under: th }) }, { part: 'trousers', material: linen(L.trousers, { hide: 0.67 * shin, ...(L.stripe === undefined ? {} : { stripe: L.stripe }) }) }, { part: 'wraps', material: linen(0xb9af95, { dust: 0.9 }) },
    { part: 'shoes', material: cloth({ color: 0xb08d58, kind: 2, dust: 0.85, seed: L.seed }) }, { part: 'belt', material: cloth({ color: L.belt, kind: 3, dust: 0.3 }) }, { part: 'cords', material: cloth({ color: 0x86704e, kind: 1, dust: 0.7 }) }];
}
