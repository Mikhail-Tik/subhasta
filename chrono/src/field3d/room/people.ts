/* field3d/room/people.ts — people of the time in a 1:1 scene: figures of rounded pieces in the dress of their age (a toga, a kaftan
   with its skirts and a powdered wig, a frock coat, a crinoline, a soldier's greatcoat), each at its work. Not portraits: no named
   face is drawn (types/sandbox.ts Figure).

   Proportions: the head is 1/7.5 of the height, shoulders at .82, the hip joint at .52, the knee at .285 (the academic canon the
   army figures of field3d use as well). Movement is a function of the scene's clock only (CLAUDE.md §10): the footfalls along the
   figure's loop (gait.ts), the breath, the weight passing from foot to foot, the head turning, the hands at their work — so a figure
   is never a mannequin and a frame at a second is the same however it was reached. Every figure of a scene is one mesh and one draw:
   the vertex shader finds the knees from the planted feet and turns the other limbs about their joints (uniform arrays carry each
   figure's place, pose and feet). */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Dress, Figure, Holds, Pose } from '../../types/sandbox';
import { MAX_PEOPLE } from '../../types/sandbox';
import { gaitAt, LEG } from './gait';
import { buildShade } from './shade';

export { placeAt } from './gait';

/** bones: a vertex follows one of these; limbs turn about their joints */
const ROOT = 0, HEAD = 1, ARM_L = 2, FORE_L = 3, ARM_R = 4, FORE_R = 5, THIGH_L = 6, SHIN_L = 7, THIGH_R = 8, SHIN_R = 9, SKIRT = 10, FOOT_L = 11, FOOT_R = 12;
/** figures in one scene: one draw, their places, poses and feet in uniform arrays of this length (five vectors a figure: 160 of WebGL's 256) */
export const MAX_FIGURES = MAX_PEOPLE;
export const POSES: Record<Pose, number> = { stand: 0, walk: 1, talk: 2, work: 3, read: 4, sit: 5, carry: 6, pray: 7, row: 8, write: 9 };

type Hat = 'none' | 'wig' | 'tricorne' | 'tophat' | 'cap' | 'peakcap' | 'papakha' | 'helmet' | 'bonnet' | 'kerchief' | 'hood' | 'bescozyrka' | 'band'
  | 'furcap' | 'skufia' | 'bicorne' | 'kiver' | 'bearskin';
type Hem = 'hip' | 'knee' | 'calf' | 'ankle' | 'none';
interface DressSpec {
  palette: [number, number, number];
  hem: Hem; flare: number;            // the skirt of a coat or a dress and how far it opens at its hem
  thigh: 'outer' | 'under' | 'accent' | 'skin' | 'dark';
  shin: 'outer' | 'under' | 'accent' | 'skin' | 'dark' | 'light';
  sleeve: 'outer' | 'under' | 'skin' | 'light';
  forearm: 'outer' | 'under' | 'skin' | 'light';
  hat: Hat; hair: number; beard?: boolean;
  extras: ('toga' | 'sash' | 'belt' | 'shawl' | 'apron' | 'shield' | 'spear' | 'armband' | 'collar' | 'cravat' | 'fringe' | 'boots'
    | 'cloak' | 'stole' | 'epaulettes' | 'tails'
    /* 1812: a row of buttons down the front, the standing collar, the bullion of a general's epaulettes, his silver sash and sword,
       jackboots over the knee; a soldier's shoulder straps, crossed white belts, knapsack and pouch, his musket, a moustache */
    | 'buttons' | 'standcollar' | 'bullion' | 'scarf' | 'sword' | 'jackboots' | 'straps' | 'crossbelts' | 'knapsack' | 'musket'
    | 'moustache'
    /* the Grande Armée: white lapels on a coat's breast, gold oak leaves on a collar and cuffs, an epaulette's fringe in the dress's
       own accent (the red wool of a grenadier, the gold of an officer) */
    | 'lapels' | 'embroidery' | 'fringe-epaulettes')[];
  /** the colour of the collar and the cuffs (the regiment's facings), where it differs from the coat */
  facing?: number;
  /** how far round a tailed coat's skirt goes, as a part of the full turn (the front is open between its ends); default .7 */
  tailSpan?: number;
}
const SKIN = 0xc99b7c, DARK = 0x24211f, LIGHT = 0xe6e0d2;
const SILVER = 0xcfd0cc, STEEL = 0x8c8f94, WALNUT = 0x5a3a22, BRASS = 0xb89a4c, BLACK = 0x1c1a18;
export const DRESSES: Record<Dress, DressSpec> = {
  /* Urartu: short tunics, the conical crested helmet, round shield and spear of the bronze belts and the Karmir-Blur finds */
  'urartian-warrior': { palette: [0x8a4b2e, 0x6b5a40, 0xb08a4a], hem: 'knee', flare: 0.05, thigh: 'skin', shin: 'skin', sleeve: 'outer', forearm: 'skin', hat: 'helmet', hair: 0x2a2018, beard: true, extras: ['belt', 'shield', 'spear', 'boots'] },
  'urartian-court': { palette: [0x34466e, 0x8a6a3a, 0xc9a04a], hem: 'ankle', flare: 0.06, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'band', hair: 0x231a14, beard: true, extras: ['fringe', 'belt'] },
  'urartian-worker': { palette: [0xbfa77f, 0x8d7656, 0x6a4a30], hem: 'knee', flare: 0.04, thigh: 'skin', shin: 'skin', sleeve: 'skin', forearm: 'skin', hat: 'none', hair: 0x2a2018, beard: true, extras: ['belt'] },
  /* Rome: the toga over the tunic, the belted tunic of a working man, the stola under the palla */
  'roman-toga': { palette: [0xe9e3d3, 0xd9d0bd, 0x6a2c46], hem: 'ankle', flare: 0.08, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'skin', hat: 'none', hair: 0x2b211a, extras: ['toga'] },
  'roman-tunic': { palette: [0xa45c3c, 0x8a6a48, 0x5a4030], hem: 'knee', flare: 0.04, thigh: 'skin', shin: 'skin', sleeve: 'skin', forearm: 'skin', hat: 'none', hair: 0x2b211a, extras: ['belt'] },
  'roman-stola': { palette: [0x6f7d9a, 0xd8cdb8, 0x9a6a3a], hem: 'ankle', flare: 0.1, thigh: 'outer', shin: 'outer', sleeve: 'under', forearm: 'skin', hat: 'hood', hair: 0x2b211a, extras: [] },
  /* Russia, the 1750s: kaftan with its skirts, camisole, breeches, stockings, buckled shoes, a powdered wig; a student; a peasant */
  'kaftan-18c': { palette: [0x5a3b2e, 0x8a6d3b, 0xeae6dc], hem: 'knee', flare: 0.13, thigh: 'under', shin: 'accent', sleeve: 'outer', forearm: 'outer', hat: 'wig', hair: 0xe4e0d6, extras: ['cravat'] },
  'student-18c': { palette: [0x3d4b3a, 0x6b5a3a, 0xd8d2c4], hem: 'knee', flare: 0.11, thigh: 'under', shin: 'accent', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x4a3626, extras: ['cravat'] },
  'peasant-18c': { palette: [0x6b5d4c, 0x8b7f6a, 0x9a3a2a], hem: 'calf', flare: 0.08, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x5a4030, beard: true, extras: ['sash'] },
  /* the 1860s: frock coat, the crinoline, a workman in his shirtsleeves and apron */
  'frockcoat-19c': { palette: [0x23252a, 0x3a3a3e, 0xe8e4da], hem: 'knee', flare: 0.07, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, beard: true, extras: ['collar'] },
  'gown-19c': { palette: [0x4a2f4a, 0x2a2228, 0xd9cfc0], hem: 'ankle', flare: 0.42, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'bonnet', hair: 0x3a2a20, extras: ['shawl', 'collar'] },
  'worker-19c': { palette: [0x3a3330, 0x4a4440, 0xd8d0c0], hem: 'none', flare: 0, thigh: 'under', shin: 'under', sleeve: 'light', forearm: 'light', hat: 'cap', hair: 0x3a2a20, beard: true, extras: ['apron'] },
  /* Petrograd, 1917: a soldier's greatcoat, a workman with his armband, a sailor, a clerk's suit, a woman in a long skirt */
  'greatcoat-1917': { palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'peakcap', hair: 0x3a2a20, extras: ['belt', 'boots'] },
  'worker-1917': { palette: [0x2e2b28, 0x3e3a36, 0xa82a22], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x3a2a20, extras: ['armband', 'boots'] },
  'sailor-1917': { palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], hem: 'hip', flare: 0.05, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'bescozyrka', hair: 0x3a2a20, extras: ['belt', 'collar'] },
  'suit-1917': { palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], hem: 'hip', flare: 0.03, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, extras: ['collar', 'cravat'] },
  'dress-1917': { palette: [0x2c2a30, 0xd8d0c0, 0x6a3a3a], hem: 'ankle', flare: 0.12, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'kerchief', hair: 0x3a2a20, extras: ['collar'] },
  /* Rus, the 980s: a prince's long kaftan and his cloak (корзно) pinned at the right shoulder, the fur-trimmed cap; a warrior of
     the druzhina with the conical helmet, round shield and spear (the finds of Gnezdovo and the Kyiv burials); a man's belted shirt
     over trousers and leg wraps; a woman's long shirt and head-cloth; a Byzantine priest in phelonion with the stole */
  'rus-prince': { palette: [0x7a1f22, 0x3a3d52, 0xc9a24a], hem: 'calf', flare: 0.08, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'furcap', hair: 0x6a4a2a, beard: true, extras: ['cloak', 'belt', 'boots'] },
  'rus-warrior': { palette: [0x5a5a5e, 0x6a5a40, 0xa0392c], hem: 'knee', flare: 0.06, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'helmet', hair: 0x5a4028, beard: true, extras: ['belt', 'shield', 'spear', 'boots'] },
  'rus-man': { palette: [0xd8ccb0, 0x7a6a52, 0x9a3a2a], hem: 'knee', flare: 0.05, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x6a4a2a, beard: true, extras: ['belt'] },
  'rus-woman': { palette: [0xe2d8c0, 0x8a3a2a, 0xd8cfb8], hem: 'ankle', flare: 0.12, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'kerchief', hair: 0x6a4a2a, extras: ['belt'] },
  'byzantine-clergy': { palette: [0xd9c79a, 0xe8e2d2, 0xa8862e], hem: 'ankle', flare: 0.1, thigh: 'outer', shin: 'outer', sleeve: 'under', forearm: 'under', hat: 'skufia', hair: 0x2a2420, beard: true, extras: ['stole'] },
  /* Novgorod, 13th–14th c.: a merchant's long coat and cap; a merchant of the Hanse in his tabard */
  'novgorod-merchant': { palette: [0x3e4f6a, 0x7a6a52, 0xb08a3a], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'furcap', hair: 0x5a4028, beard: true, extras: ['belt', 'boots'] },
  'hanse-merchant': { palette: [0x5a2a2a, 0x3a3530, 0x2a2a2a], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'hood', hair: 0x6a5030, beard: true, extras: ['belt', 'boots'] },
  /* the 1820s: a tailcoat over a waistcoat, the top hat; an empire gown */
  'tailcoat-1820s': { palette: [0x2a2c34, 0x6a6458, 0xeae6dc], hem: 'knee', flare: 0.04, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x2a2018, extras: ['cravat', 'collar', 'boots', 'tails'] },
  'gown-1820s': { palette: [0xe0d8c8, 0xd0c4ae, 0x5a6a8a], hem: 'ankle', flare: 0.18, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'skin', hat: 'none', hair: 0x3a2a20, extras: ['shawl'] },
  /* the 19th c. countryside: a peasant's shirt and belt, bast shoes' leg wraps; the 1880s: the long belted blouse of the country gentleman */
  'peasant-19c': { palette: [0xd8ccb0, 0x5a5048, 0xa03a2a], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x6a4a2a, beard: true, extras: ['sash'] },
  'blouse-1880s': { palette: [0xd6d0c2, 0x4a4640, 0x3a3028], hem: 'knee', flare: 0.07, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0xb8b0a4, beard: true, extras: ['belt', 'boots'] },
  /* the navy, 1800–1820s: an officer's dark-green coat with epaulettes and the bicorne; a sailor's jacket and round hat */
  'navy-officer-19c': { palette: [0x1f2e2a, 0xe6e0d2, 0xc9a24a], hem: 'knee', flare: 0.06, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x3a2a20, extras: ['epaulettes', 'collar', 'boots'] },
  'sailor-19c': { palette: [0x232a36, 0xd8d0c0, 0x8a2a22], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'peakcap', hair: 0x3a2a20, extras: ['belt'] },
  /* the army of 1812 (Viskovatov, part 10): a general — the dark-green coat buttoned to the waist and cut away below it, the red
     standing collar and cuffs with gold, epaulettes with heavy bullion, the silver sash, white breeches, jackboots, the sword
     (plate 1307, generals of the grenadier regiments, 1807–1811); a grenadier — the grey greatcoat to the calf, red collar and
     straps, the white crossed belts, the black knapsack and pouch, the kiver with its brass grenade and black plume, the musket
     with its bayonet (plate 1314, 1809; the decree of 1 Nov 1807 on the red collars, p. 209) */
  'general-1812': { palette: [0x1b2c23, 0xe9e5db, 0xc9a24a], facing: 0xa3302a, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x4a3a2e, extras: ['tails', 'buttons', 'standcollar', 'epaulettes', 'bullion', 'scarf', 'sword', 'jackboots'] },
  'grenadier-1812': { palette: [0x8e897c, 0xe6e0d2, 0xb89a4c], facing: 0xa3302a, hem: 'calf', flare: 0.07, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'kiver', hair: 0x4a3626, extras: ['buttons', 'standcollar', 'straps', 'crossbelts', 'knapsack', 'musket', 'boots', 'moustache'] },
  /* the Grande Armée of 1812 (the 1812 cartridge's uniform records): a foot grenadier of the Old Guard — the blue coat with white
     lapels, red epaulettes, the bearskin, white breeches and gaiters to the knee, crossed white belts, the musket of 1777 (Musée de
     l'Armée; J.-F. Brun); the green coat of a colonel of the Guard's mounted chasseurs with gold epaulettes and the plain hat without
     braid, worn across (Musée de l'Armée, Inv. 4893 DEP and 2809 PO); a general's «national» blue coat cut away over the thighs,
     the white waistcoat, the scarlet collar and cuffs with gold oak leaves (Musée de l'Armée, Inv. Ca 14 — the coat of 1800) */
  'fr-guard-grenadier': { palette: [0x232f5c, 0xe9e6de, 0xb3262a], facing: 0x232f5c, tailSpan: 0.55, hem: 'knee', flare: 0.04, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'bearskin', hair: 0x3a2a1e, extras: ['tails', 'lapels', 'standcollar', 'epaulettes', 'fringe-epaulettes', 'crossbelts', 'knapsack', 'musket', 'moustache'] },
  'fr-guard-chasseur': { palette: [0x1f3a2a, 0xe9e5db, 0xc9a24a], facing: 0x1f3a2a, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x2e241c, extras: ['tails', 'buttons', 'standcollar', 'epaulettes', 'bullion', 'jackboots'] },
  'fr-general': { palette: [0x26386e, 0xe9e5db, 0xc9a24a], facing: 0xb02a20, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x4a3a2e, extras: ['tails', 'buttons', 'standcollar', 'embroidery', 'sword', 'jackboots'] },
};

/** the torso's radius at a height (the lathe below, before its depth is squeezed to .62): what lies on the body follows it */
const TORSO: [number, number][] = [[0.13, 0.845], [0.145, 0.935], [0.13, 1.0], [0.15, 1.17], [0.165, 1.31], [0.15, 1.365], [0.07, 1.435]];
export function torsoRadius(y: number): number {
  if (y <= TORSO[0]![1]) return TORSO[0]![0];
  for (let i = 1; i < TORSO.length; i++) {
    const [r1, y1] = TORSO[i]!, [r0, y0] = TORSO[i - 1]!;
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return TORSO[TORSO.length - 1]![0];
}

/* ———— the figure's geometry, in its own axes: feet at y = 0, facing −z ———— */

interface Tools {
  add: (g: THREE.BufferGeometry, color: number, bone: number, j1?: THREE.Vector3, j2?: THREE.Vector3) => void;
  ball: (r: number, at: THREE.Vector3, sx?: number, sy?: number, sz?: number, seg?: number) => THREE.BufferGeometry;
  limb: (r0: number, r1: number, from: THREE.Vector3, to: THREE.Vector3, seg?: number) => THREE.BufferGeometry;
  V: (x: number, y: number, z: number) => THREE.Vector3;
  s: number; outer: number; under: number; accent: number;
  hip: number; knee: number; waist: number; shoulder: number; neck: number; headY: number; hipX: number;
}

/** a strap lying on the torso: the loop where a tilted plane cuts the body, high at `side` (±1: the right or left shoulder) and low
 *  at the other hip, a flat ribbon `w` wide a hair off the cloth */
function strap(side: number, w: number, s: number, yc = 1.15, tilt = 0.235): THREE.BufferGeometry {
  const n = 48, pos: number[] = [], idx: number[] = [];
  const at = (u: number) => {
    const y = yc + tilt * Math.cos(u), r = torsoRadius(y) + 0.008;
    return new THREE.Vector3(side * r * Math.cos(u), y, 0.62 * r * Math.sin(u) + (Math.sin(u) > 0 ? 0.004 : -0.004));
  };
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * Math.PI * 2, p = at(u), q = at(u + 0.02), m = at(u - 0.02);
    const t = q.sub(m).normalize(), out = new THREE.Vector3(p.x, 0, p.z / 0.384).normalize();
    const across = new THREE.Vector3().crossVectors(t, out).normalize().multiplyScalar(w / 2);
    for (const k of [-1, 1]) pos.push((p.x + across.x * k) * s, (p.y + across.y * k) * s, (p.z + across.z * k) * s);
    if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** what a figure carries (2.8). In the pose `carry` both hands meet at the chest, 0.41 m in front and 0.56 m apart (the pose's
 *  angles in the shader: the shoulder .65 forward and .28 out, the elbow 1.15): the thing sits there on the body's own bone, so it
 *  breathes and leans with the figure and stays between the hands. The yoke with its buckets lies on the shoulders whatever the pose. */
function carried(fig: Figure, k: Tools): void {
  const what: Holds | undefined = fig.holds ?? (fig.pose === 'carry' ? 'bundle' : undefined);
  if (!what) return;
  const { add, ball, limb, V, s, shoulder } = k;
  if (what === 'buckets') {
    /* the yoke (коромысло) across the shoulders, a bucket on a rope at each end */
    const yoke = new THREE.TorusGeometry(0.9 * s, 0.017 * s, 6, 24, 1.62).rotateZ(Math.PI / 2 - 0.81).scale(1, 0.32, 1).translate(0, (shoulder - 0.25) * s, 0.06 * s);
    add(yoke, 0x7a5a36, ROOT);
    for (const side of [-1, 1]) {
      add(limb(0.005, 0.005, V(side * 0.655, shoulder - 0.06, 0.06), V(side * 0.66, 0.78, 0.06), 4), 0x8a7a5a, ROOT);
      add(new THREE.CylinderGeometry(0.13 * s, 0.11 * s, 0.25 * s, 14).translate(side * 0.66 * s, 0.66 * s, 0.06 * s), 0x8a6a42, ROOT);
      add(new THREE.CylinderGeometry(0.115 * s, 0.115 * s, 0.01 * s, 14).translate(side * 0.66 * s, 0.775 * s, 0.06 * s), 0x3e5a5c, ROOT);
    }
    return;
  }
  const c = V(0, 1.2, -0.39);
  const box = (w: number, h: number, d: number, at: THREE.Vector3, color: number, turn = 0) =>
    add(new THREE.BoxGeometry(w * s, h * s, d * s).rotateY(turn).translate(at.x, at.y, at.z), color, ROOT);
  switch (what) {
    case 'sack': add(ball(0.2, c.clone().add(V(0, 0.04, 0)), 1.35, 1.1, 0.9, 12), 0xcbb88e, ROOT);
      add(ball(0.06, c.clone().add(V(0.2, 0.22, 0.02)), 1, 0.7, 1, 8), 0xb8a47a, ROOT); break;
    case 'infant': add(ball(0.11, c.clone().add(V(-0.04, 0.02, 0.05)), 2.1, 0.75, 0.8, 12), 0xece6d8, ROOT);
      add(ball(0.055, c.clone().add(V(0.21, 0.05, 0.05)), 1, 1, 1, 10), 0xd9ad8c, ROOT);
      add(ball(0.06, c.clone().add(V(0.22, 0.08, 0.055)), 1.05, 0.8, 1.05, 10), 0xe2dccc, ROOT); break;
    case 'bricks': for (let i = 0; i < 4; i++) box(0.36, 0.075, 0.2, c.clone().add(V(0, -0.06 + i * 0.078, 0)), [0xb07c52, 0xa87450, 0xb88660, 0xa06c48][i]!, (i % 2 ? 0.05 : -0.04)); break;
    case 'jar': add(new THREE.LatheGeometry([[0.001, 0], [0.09, 0.02], [0.15, 0.14], [0.14, 0.25], [0.07, 0.33], [0.06, 0.38], [0.075, 0.4], [0.001, 0.4]].map(([r, y]) => new THREE.Vector2(r! * s, y! * s)), 14).translate(c.x, c.y - 0.2 * s, c.z), 0xa8643e, ROOT); break;
    case 'basket': add(new THREE.CylinderGeometry(0.2 * s, 0.15 * s, 0.2 * s, 16, 1, true).translate(c.x, c.y, c.z), 0xb08a52, ROOT);
      add(new THREE.CylinderGeometry(0.15 * s, 0.15 * s, 0.01 * s, 16).translate(c.x, c.y - 0.1 * s, c.z), 0x9a7442, ROOT);
      add(new THREE.TorusGeometry(0.17 * s, 0.01 * s, 5, 16, Math.PI).translate(c.x, c.y + 0.1 * s, c.z), 0x8a6a3a, ROOT); break;
    case 'firewood': for (let i = 0; i < 5; i++) add(limb(0.045, 0.04, c.clone().add(V(-0.3, -0.05 + (i % 3) * 0.07, -0.05 + Math.floor(i / 3) * 0.08)), c.clone().add(V(0.3, -0.03 + (i % 3) * 0.07, -0.04 + Math.floor(i / 3) * 0.08)), 7), [0x7a5a3a, 0x8a6a44, 0x6a4e32][i % 3]!, ROOT); break;
    default: add(ball(0.17, c, 1.4, 0.95, 0.9, 12), 0xd8ccb0, ROOT);
      add(ball(0.05, c.clone().add(V(0, 0.15, -0.04)), 1.3, 0.8, 1, 8), 0xc8bca0, ROOT);
  }
}

/** the pieces of the dresses of 1812 (each only where the dress names it) */
function dress1812(d: DressSpec, fig: Figure, k: Tools): void {
  const { add, ball, limb, V, s, outer, under, accent, waist, shoulder, neck, headY } = k;
  const facing = d.facing ?? outer, has = (e: DressSpec['extras'][number]) => d.extras.includes(e);
  const front = (y: number, off = 0.004) => -(0.62 * torsoRadius(y) + off);
  if (has('buttons')) {
    /* the general's coat buttons to the waist; the greatcoat a little lower, under the belts */
    const [y0, y1, n] = has('tails') ? [waist + 0.02, shoulder - 0.06, 9] : [waist - 0.04, shoulder - 0.07, 6];
    for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * i) / (n - 1); add(ball(0.0085, V(0, y, front(y, 0.002)), 1, 1, 0.6, 6), accent, ROOT); }
  }
  if (has('standcollar')) {
    /* the standing collar, closed in front; a general's with its gold */
    add(new THREE.CylinderGeometry(0.066 * s, 0.071 * s, 0.078 * s, 16, 1, true).scale(1, 1, 0.92).translate(0, (neck - 0.035) * s, 0.004 * s), facing, ROOT);
    add(new THREE.CylinderGeometry(0.0655 * s, 0.0655 * s, 0.004 * s, 16, 1, true).scale(1, 1, 0.92).translate(0, (neck + 0.003) * s, 0.004 * s), 0x111111, ROOT);
    if (has('bullion')) add(new THREE.TorusGeometry(0.068 * s, 0.006 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.02) * s, 0.004 * s), accent, ROOT);
  }
  if (has('straps')) for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.11 * s, 0.012 * s, 0.05 * s).rotateZ(-side * 0.42).translate(side * 0.125 * s, (shoulder + 0.02) * s, 0), facing, ROOT);
  if (has('lapels')) {
    /* white lapels on the breast of the coat, from the collar to the waist, their edge buttoned */
    const g = new THREE.CylinderGeometry(0.17 * s, 0.14 * s, (shoulder - 0.06 - (waist + 0.04)) * s, 12, 1, true, Math.PI - 0.42, 0.84)
      .scale(1, 1, 0.645).translate(0, ((shoulder - 0.06 + waist + 0.04) / 2) * s, 0);
    add(g, under, ROOT);
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const y = waist + 0.07 + i * 0.055;
      add(ball(0.007, V(side * 0.055, y, front(y, 0.004)), 1, 1, 0.6, 6), 0xc9a24a, ROOT);
    }
  }
  if (has('embroidery')) {
    /* gold oak leaves on the scarlet collar and cuffs */
    add(new THREE.TorusGeometry(0.068 * s, 0.007 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.02) * s, 0.004 * s), accent, ROOT);
    add(new THREE.TorusGeometry(0.068 * s, 0.005 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.055) * s, 0.004 * s), accent, ROOT);
    for (let i = 0; i < 5; i++) { const y = waist + 0.05 + i * 0.07; add(new THREE.BoxGeometry(0.05 * s, 0.012 * s, 0.006 * s).translate(-0.055 * s, y * s, front(y, 0.003) * s), accent, ROOT); }
  }
  if (has('fringe-epaulettes')) for (const side of [-1, 1]) {
    /* a soldier's epaulettes of red wool: the strap and a fringe over the shoulder */
    add(new THREE.BoxGeometry(0.1 * s, 0.01 * s, 0.045 * s).rotateZ(-side * 0.38).translate(side * 0.13 * s, (shoulder + 0.025) * s, 0), accent, ROOT);
    add(new THREE.CylinderGeometry(0.062 * s, 0.068 * s, 0.055 * s, 16, 1, true).translate(side * 0.2 * s, (shoulder - 0.008) * s, 0), accent, ROOT);
  }
  if (has('bullion')) for (const side of [-1, 1]) {
    /* the epaulette: the strap from the collar, the crescent and the heavy gold fringe over the shoulder */
    add(new THREE.BoxGeometry(0.1 * s, 0.01 * s, 0.045 * s).rotateZ(-side * 0.38).translate(side * 0.13 * s, (shoulder + 0.025) * s, 0), accent, ROOT);
    add(new THREE.CylinderGeometry(0.064 * s, 0.07 * s, 0.065 * s, 18, 1, true).translate(side * 0.2 * s, (shoulder - 0.012) * s, 0), accent, ROOT);
    add(new THREE.TorusGeometry(0.062 * s, 0.009 * s, 5, 18).rotateX(Math.PI / 2).translate(side * 0.2 * s, (shoulder + 0.02) * s, 0), accent, ROOT);
  }
  if (has('scarf')) {
    /* the silver sash with its two tassels at the left hip */
    add(new THREE.TorusGeometry(0.135 * s, 0.02 * s, 6, 22).rotateX(Math.PI / 2).scale(1, 1, 0.66).translate(0, (waist + 0.01) * s, 0), SILVER, ROOT);
    for (const dz of [-0.025, 0.02]) {
      add(limb(0.006, 0.006, V(-0.13, waist - 0.005, dz), V(-0.14, waist - 0.16, dz - 0.01), 5), SILVER, ROOT);
      add(ball(0.018, V(-0.141, waist - 0.18, dz - 0.01), 1, 1.6, 1, 8), SILVER, ROOT);
    }
  }
  if (has('sword') && fig.pose !== 'sit' && fig.pose !== 'write') {
    /* the sword on the left hip, hanging back; laid aside by one who sits */
    add(limb(0.013, 0.01, V(-0.165, waist - 0.07, 0.01), V(-0.205, 0.33, 0.2), 6), BLACK, ROOT);
    add(limb(0.014, 0.014, V(-0.168, waist - 0.11, 0.02), V(-0.17, waist - 0.07, 0.01), 6), accent, ROOT);
    add(limb(0.008, 0.006, V(-0.163, waist - 0.07, 0.01), V(-0.155, waist + 0.04, -0.035), 5), accent, ROOT);
  }
  if (has('crossbelts')) {
    /* two white belts crossed on the chest and the back: the pouch belt over the left shoulder, the side-arm belt over the right */
    for (const side of [-1, 1]) add(strap(side, 0.052, s), 0xe9e6de, ROOT);
    add(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 0.006 * s, 12).rotateX(Math.PI / 2).translate(0, 1.15 * s, front(1.15, 0.018) * s), BRASS, ROOT);
  }
  if (has('knapsack')) {
    /* the black calfskin knapsack high on the back, its straps; the cartridge pouch at the right hip; the side-arm at the left */
    const zb = 0.62 * torsoRadius(1.25) + 0.055;
    add(new THREE.BoxGeometry(0.3 * s, 0.33 * s, 0.1 * s).translate(0, 1.2 * s, zb * s), BLACK, ROOT);
    add(new THREE.BoxGeometry(0.31 * s, 0.05 * s, 0.11 * s).translate(0, 1.355 * s, zb * s), 0x2a2420, ROOT);
    add(new THREE.BoxGeometry(0.19 * s, 0.13 * s, 0.06 * s).rotateY(0.5).translate(0.17 * s, (waist - 0.05) * s, 0.09 * s), BLACK, ROOT);
    add(ball(0.016, V(0.17, waist - 0.035, 0.055), 1, 1, 0.4, 8), BRASS, ROOT);
    add(limb(0.014, 0.012, V(-0.19, waist - 0.04, 0.05), V(-0.21, 0.5, 0.15), 6), 0x2a1f18, ROOT);
    add(limb(0.012, 0.012, V(-0.188, waist - 0.04, 0.05), V(-0.185, waist + 0.02, 0.035), 5), BRASS, ROOT);
  }
  if (has('musket')) {
    /* the infantry musket of 1808 with its bayonet: at the order beside the right foot, or on the left shoulder on the march */
    const walk = fig.pose === 'walk' || !!fig.path?.length;
    const [b, m] = walk ? [V(-0.2, 0.84, -0.075), V(-0.15, 2.28, 0.1)] : [V(0.27, 0.02, -0.07), V(0.272, 1.47, -0.08)];
    const dir = m.clone().sub(b).normalize(), along = (t: number) => b.clone().addScaledVector(dir, t * s);
    const at = (t: number) => { const p = along(t); return V(p.x / s, p.y / s, p.z / s); };
    add(new THREE.BoxGeometry(0.04 * s, 0.24 * s, 0.1 * s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(along(0.12).x, along(0.12).y, along(0.12).z), WALNUT, ROOT);
    add(limb(0.018, 0.014, at(0.22), at(1.32), 8), WALNUT, ROOT);
    add(limb(0.0095, 0.009, at(0.45), at(1.46), 8), STEEL, ROOT);
    for (const t of [0.78, 1.04, 1.28]) add(limb(0.02, 0.02, at(t), at(t + 0.018), 8), BRASS, ROOT);
    add(limb(0.006, 0.0015, at(1.44).add(V(0, 0, -0.018)), at(1.88).add(V(0, 0, -0.022)), 5), STEEL, ROOT);
  }
  if (has('moustache')) add(ball(0.022, V(0, headY - 0.045, -0.094), 1.9, 0.45, 0.7, 8), 0x3a2a1e, HEAD, V(0, neck - 0.02, 0));
}

interface Piece { g: THREE.BufferGeometry; color: number; bone: number; j1: THREE.Vector3; j2: THREE.Vector3 }

function buildFigure(fig: Figure, index: number): THREE.BufferGeometry {
  const d = DRESSES[fig.dress], H = THREE.MathUtils.clamp(fig.height ?? 1.68, 1.5, 1.9), s = H / 1.7;
  const [outer, under, accent] = fig.palette ?? d.palette;
  const tone = (k: string) => k === 'outer' ? outer : k === 'under' ? under : k === 'accent' ? accent : k === 'skin' ? SKIN : k === 'light' ? LIGHT : DARK;
  /* a little variety between people of one dress: the skin, the hair, a lean */
  const vary = (c: number, k: number) => new THREE.Color(c).multiplyScalar(0.9 + 0.2 * ((Math.sin(index * 12.9898 + k) * 43758.5453) % 1 + 1) % 1).getHex();
  const skin = vary(SKIN, 3);
  const pieces: Piece[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x * s, y * s, z * s);
  const zero = new THREE.Vector3();
  const add = (g: THREE.BufferGeometry, color: number, bone: number, j1 = zero, j2 = zero) => pieces.push({ g, color, bone, j1, j2 });
  /* key heights for a 1.7 m figure, scaled */
  const { hip, knee, ankle, hipX } = LEG, waist = 1.0, chest = 1.25, shoulder = 1.395, neck = 1.47, headY = 1.585;
  const shoulderX = 0.19;
  const limb = (r0: number, r1: number, from: THREE.Vector3, to: THREE.Vector3, seg = 10) => {
    const len = from.distanceTo(to), g = new THREE.CylinderGeometry(r1 * s, r0 * s, len, seg, 1);
    g.translate(0, len / 2, 0);
    const dir = new THREE.Vector3().subVectors(to, from).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    g.translate(from.x, from.y, from.z);
    return g;
  };
  const ball = (r: number, at: THREE.Vector3, sx = 1, sy = 1, sz = 1, seg = 12) =>
    new THREE.SphereGeometry(r * s, seg, Math.max(6, seg * 0.6)).scale(sx, sy, sz).translate(at.x, at.y, at.z);

  /* legs: thigh from the hip joint to the knee, shin from the knee to the ankle, the shoe */
  for (const side of [-1, 1]) {
    const L = side < 0, th = L ? THIGH_L : THIGH_R, sh = L ? SHIN_L : SHIN_R, foot = L ? FOOT_L : FOOT_R;
    const jh = V(side * hipX, hip, 0), jk = V(side * hipX * 0.92, knee, 0.005), ja = V(side * hipX * 0.85, ankle, 0.01);
    const boots = d.extras.includes('boots');
    add(limb(d.hem === 'none' ? 0.082 : 0.07, 0.06, jh, jk), tone(d.thigh === 'skin' ? 'skin' : d.thigh), th, jh, jk);
    add(ball(0.0572, jk, 1, 1, 1, 10), d.thigh === 'skin' ? skin : tone(d.thigh), th, jh, jk);
    add(limb(0.058, 0.04, jk, ja), boots ? DARK : d.shin === 'skin' ? skin : tone(d.shin), sh, jh, jk);
    add(ball(0.05, V(side * hipX * 0.85, 0.045, -0.035), 0.95, 0.55, 2.1), d.shin === 'skin' && !boots ? 0x6a4a30 : DARK, foot, jh, jk);
    if (boots) add(limb(0.06, 0.055, V(side * hipX * 0.88, 0.32, 0.008), ja), DARK, sh, jh, jk);
  }
  /* the body: pelvis, waist, chest, shoulders; the neck */
  const coat = d.hem === 'none' ? under : outer;
  const lathe = (pts: number[][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r! * s, y! * s)), 16).scale(1, 1, 0.62);
  if (d.extras.includes('tails')) {
    /* a coat cut away at the waist: the breeches show below it in front */
    add(lathe([[0.001, hip - 0.06], [0.13, hip - 0.04], [0.145, hip + 0.05], [0.13, waist]]), under, ROOT);
    add(lathe([[0.13, waist - 0.005], [0.15, chest - 0.08], [0.165, chest + 0.06], [0.15, shoulder - 0.03], [0.07, shoulder + 0.04], [0.001, shoulder + 0.05]]), coat, ROOT);
    add(new THREE.TorusGeometry(0.131 * s, 0.009 * s, 5, 20).rotateX(Math.PI / 2).scale(1, 1, 0.64).translate(0, waist * s, 0), coat, ROOT);
  } else {
    add(lathe([[0.001, hip - 0.06], [0.13, hip - 0.04], [0.145, hip + 0.05], [0.13, waist], [0.15, chest - 0.08], [0.165, chest + 0.06], [0.15, shoulder - 0.03], [0.07, shoulder + 0.04], [0.001, shoulder + 0.05]]), coat, ROOT);
  }
  add(limb(0.05, 0.045, V(0, shoulder, 0), V(0, neck + 0.03, 0.005), 8), skin, HEAD, V(0, neck - 0.02, 0));
  if (d.hem === 'none' || d.extras.includes('apron')) add(new THREE.BoxGeometry(0.24 * s, 0.5 * s, 0.03 * s).translate(0, (hip + 0.02) * s, -0.105 * s), d.extras.includes('apron') ? LIGHT : under, ROOT);
  /* the skirt of the coat or the dress: an open cone from the waist to its hem */
  const hemY = { hip: 0.78, knee: 0.5, calf: 0.34, ankle: 0.07, none: 0 }[d.hem];
  if (d.hem !== 'none') {
    const top = d.hem === 'hip' ? waist : hip + 0.07, len = (top - hemY) * s;
    const rTop = 0.155 * s, rBot = (0.15 + d.flare + (d.hem === 'ankle' ? 0.06 : 0.03)) * s;
    /* a tailcoat's skirt is cut away in front: only its sides and tails hang (the breeches show between them) */
    const tails = d.extras.includes('tails'), span = d.tailSpan ?? 0.7;
    const skirt = new THREE.CylinderGeometry(rTop, rBot, len, 24, 6, true, tails ? -Math.PI * span : 0, tails ? Math.PI * 2 * span : Math.PI * 2).scale(1, 1, d.flare > 0.3 ? 0.9 : 0.78).translate(0, top * s - len / 2, 0.005 * s);
    add(skirt, outer, SKIRT, V(0, top, 0), V(hipX, hip, 0));
    if (d.extras.includes('fringe')) add(new THREE.CylinderGeometry(rBot * 1.01, rBot * 1.03, 0.05 * s, 20, 1, true).translate(0, hemY * s + 0.02 * s, 0.005 * s), accent, SKIRT, V(0, top, 0), V(hipX, hip, 0));
  }
  if (d.extras.includes('belt') || d.extras.includes('sash')) {
    add(new THREE.TorusGeometry(0.142 * s, (d.extras.includes('sash') ? 0.022 : 0.014) * s, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 0.64).translate(0, waist * s, 0), d.extras.includes('sash') ? accent : DARK, ROOT);
  }
  if (d.extras.includes('toga')) {
    /* the toga: a heavy fold from the left shoulder across the chest to the right hip, and its fall down the left side */
    const fold = new THREE.TorusGeometry(0.2 * s, 0.05 * s, 8, 20, Math.PI * 1.2).rotateY(Math.PI / 2).rotateX(0.5)
      .scale(1, 1.45, 0.8).translate(0, (waist + 0.13) * s, -0.01 * s).rotateZ(-0.42);
    add(fold, outer, ROOT);
    add(limb(0.07, 0.09, V(-0.15, shoulder - 0.02, 0.02), V(-0.17, 0.5, 0.04), 10), outer, ROOT);
  }
  if (d.extras.includes('cloak')) add(new THREE.ConeGeometry(0.27 * s, (shoulder - 0.35) * s, 18, 1, true, 0.35, Math.PI * 1.55).translate(0, ((shoulder + 0.35) / 2) * s, 0.02 * s).scale(1, 1, 0.78), accent, ROOT);
  if (d.extras.includes('stole')) add(new THREE.BoxGeometry(0.07 * s, (shoulder - 0.25) * s, 0.012 * s).translate(0, ((shoulder + 0.25) / 2) * s, -0.13 * s), accent, ROOT);
  if (d.extras.includes('epaulettes')) for (const side of [-1, 1]) add(ball(0.045, V(side * 0.19, shoulder + 0.01, 0), 1.2, 0.35, 1, 8), accent, ROOT);
  if (d.extras.includes('shawl')) add(new THREE.ConeGeometry(0.25 * s, 0.32 * s, 18, 1, true).translate(0, (shoulder - 0.1) * s, 0).scale(1, 1, 0.75), accent, ROOT);
  if (d.extras.includes('collar') || d.extras.includes('cravat')) add(ball(0.06, V(0, neck - 0.07, -0.04), 1.2, 0.7, 0.8, 10), accent === LIGHT || d.extras.includes('cravat') ? 0xeeeae2 : LIGHT, ROOT);
  dress1812(d, fig, { add, ball, limb, V, s, outer, under, accent, hip, knee, waist, shoulder, neck, headY, hipX });
  carried(fig, { add, ball, limb, V, s, outer, under, accent, hip, knee, waist, shoulder, neck, headY, hipX });
  /* arms: upper arm from the shoulder, forearm from the elbow, the hand */
  for (const side of [-1, 1]) {
    const L = side < 0, up = L ? ARM_L : ARM_R, fo = L ? FORE_L : FORE_R;
    const js = V(side * shoulderX, shoulder - 0.02, 0), je = V(side * (shoulderX + 0.035), shoulder - 0.31, 0.01), jw = V(side * (shoulderX + 0.045), shoulder - 0.565, -0.005);
    add(limb(0.055, 0.045, js, je), d.sleeve === 'skin' ? skin : tone(d.sleeve), up, js);
    add(ball(0.06, js, 1, 1, 1, 10), d.sleeve === 'skin' ? skin : tone(d.sleeve), up, js);
    add(limb(0.044, 0.034, je, jw), d.forearm === 'skin' ? skin : tone(d.forearm), fo, js, je);
    add(ball(0.04, V(side * (shoulderX + 0.047), shoulder - 0.62, -0.005), 0.8, 1.35, 0.55, 8), skin, fo, js, je);
    if (d.forearm !== 'skin' && d.forearm !== 'outer' && d.hem !== 'none') add(new THREE.TorusGeometry(0.038 * s, 0.01 * s, 5, 12).rotateX(Math.PI / 2).translate(jw.x, jw.y + 0.03 * s, jw.z), accent, fo, js, je);
    if (d.facing !== undefined) add(limb(0.039, 0.041, V(jw.x / s, jw.y / s + 0.012, jw.z / s), V(jw.x / s * 0.995, jw.y / s + 0.085, jw.z / s + 0.002), 10), d.facing, fo, js, je);
    if (d.extras.includes('jackboots')) add(limb(0.07, 0.074, V(side * hipX * 0.925, knee - 0.035, 0.005), V(side * hipX * 0.94, knee + 0.075, 0.004), 12), DARK, L ? THIGH_L : THIGH_R, V(side * hipX, hip, 0), V(side * hipX * 0.92, knee, 0.005));
    if (L && d.extras.includes('armband')) add(new THREE.TorusGeometry(0.05 * s, 0.018 * s, 5, 14).rotateX(Math.PI / 2).translate(js.x * 1.08, js.y - 0.15 * s, js.z), accent, up, js);
    if (L && d.extras.includes('shield')) add(new THREE.CylinderGeometry(0.33 * s, 0.33 * s, 0.03 * s, 24).rotateZ(Math.PI / 2).translate(jw.x - 0.07 * s, je.y - 0.08 * s, je.z), accent, fo, js, je);
    if (!L && d.extras.includes('spear')) add(limb(0.014, 0.012, V(side * (shoulderX + 0.05), 0.02, -0.06), V(side * (shoulderX + 0.05), 2.35, -0.06), 6), 0x6a4a2e, fo, js, je);
    if (!L && d.extras.includes('spear')) add(new THREE.ConeGeometry(0.03 * s, 0.24 * s, 6).translate(side * (shoulderX + 0.05) * s, 2.47 * s, -0.06 * s), accent, fo, js, je);
  }
  /* the head: skull, jaw, nose, ears; the hair; the hat */
  const hc = V(0, headY, -0.005);
  add(ball(0.1, hc, 0.88, 1.12, 0.98, 16), skin, HEAD, V(0, neck - 0.02, 0));
  add(ball(0.018, V(0, headY - 0.01, -0.1), 0.8, 1.4, 1, 6), skin, HEAD, V(0, neck - 0.02, 0));
  for (const side of [-1, 1]) add(ball(0.022, V(side * 0.09, headY, 0), 0.5, 1, 0.8, 6), skin, HEAD, V(0, neck - 0.02, 0));
  const nk = V(0, neck - 0.02, 0);
  const hair = vary(d.hair, 7);
  if (d.hat !== 'helmet' && d.hat !== 'hood' && d.hat !== 'kerchief')
    /* the hair: a cap tipped back, so the brow shows in front and the nape is covered behind */
    add(new THREE.SphereGeometry(0.113 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateX(0.38).scale(0.92, 1.05, 1.02).translate(hc.x, hc.y + 0.008 * s, hc.z + 0.01 * s), hair, HEAD, nk);
  if (d.beard) add(ball(0.065, V(0, headY - 0.085, -0.05), 1.05, 1, 0.9, 10), hair, HEAD, nk);
  const hat = (g: THREE.BufferGeometry, c: number) => add(g, c, HEAD, nk);
  switch (d.hat) {
    case 'wig': for (const side of [-1, 1]) hat(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 0.09 * s, 8).rotateZ(Math.PI / 2).translate(side * 0.1 * s, (headY - 0.02) * s, 0.02 * s), hair);
      hat(ball(0.03, V(0, headY - 0.1, 0.1), 1, 1.8, 1, 8), 0x1c1a18); break;
    case 'tricorne': hat(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.07 * s, 3).translate(hc.x, (headY + 0.09) * s, hc.z), DARK); break;
    case 'tophat': hat(new THREE.CylinderGeometry(0.095 * s, 0.1 * s, 0.17 * s, 16).translate(0, (headY + 0.15) * s, 0), DARK);
      hat(new THREE.CylinderGeometry(0.15 * s, 0.15 * s, 0.012 * s, 18).translate(0, (headY + 0.07) * s, 0), DARK); break;
    case 'cap': hat(new THREE.SphereGeometry(0.115 * s, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.45).scale(1.05, 0.7, 1.12).translate(0, (headY + 0.04) * s, 0), d.hem === 'calf' ? 0x4a3a2a : DARK);
      hat(new THREE.BoxGeometry(0.16 * s, 0.01 * s, 0.07 * s).translate(0, (headY + 0.05) * s, -0.12 * s), DARK); break;
    case 'peakcap': hat(new THREE.CylinderGeometry(0.115 * s, 0.1 * s, 0.07 * s, 16).translate(0, (headY + 0.09) * s, 0), outer);
      hat(new THREE.BoxGeometry(0.15 * s, 0.01 * s, 0.06 * s).translate(0, (headY + 0.055) * s, -0.115 * s), DARK); break;
    case 'papakha': hat(new THREE.CylinderGeometry(0.12 * s, 0.11 * s, 0.14 * s, 14).translate(0, (headY + 0.1) * s, 0), 0x3a3028); break;
    case 'helmet': hat(new THREE.ConeGeometry(0.115 * s, 0.24 * s, 16).translate(0, (headY + 0.14) * s, 0), accent);
      hat(new THREE.BoxGeometry(0.012 * s, 0.1 * s, 0.2 * s).translate(0, (headY + 0.2) * s, 0), accent); break;
    case 'bonnet': hat(new THREE.SphereGeometry(0.125 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.5).translate(0, (headY + 0.02) * s, 0.02 * s), accent); break;
    case 'kerchief': hat(new THREE.SphereGeometry(0.115 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.25).translate(0, (headY + 0.005) * s, 0.01 * s), accent); break;
    case 'hood': hat(new THREE.SphereGeometry(0.125 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.35).translate(0, headY * s, 0.015 * s), outer);
      hat(new THREE.ConeGeometry(0.2 * s, 0.4 * s, 14, 1, true).translate(0, (shoulder - 0.08) * s, 0.02 * s).scale(1, 1, 0.7), outer); break;
    case 'bescozyrka': hat(new THREE.CylinderGeometry(0.13 * s, 0.11 * s, 0.05 * s, 16).translate(0, (headY + 0.09) * s, 0), DARK);
      for (const side of [-1, 1]) hat(new THREE.BoxGeometry(0.02 * s, 0.22 * s, 0.004 * s).translate(side * 0.03 * s, (headY - 0.03) * s, 0.12 * s), DARK); break;
    case 'furcap': hat(new THREE.SphereGeometry(0.11 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 1.15, 1).translate(0, (headY + 0.03) * s, 0), outer);
      hat(new THREE.TorusGeometry(0.105 * s, 0.03 * s, 8, 20).rotateX(Math.PI / 2).translate(0, (headY + 0.03) * s, 0), 0x4a3a2a); break;
    case 'skufia': hat(new THREE.CylinderGeometry(0.1 * s, 0.105 * s, 0.06 * s, 16).translate(0, (headY + 0.06) * s, 0), DARK); break;
    case 'bicorne': hat(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.11 * s, 3, 1).rotateZ(Math.PI / 2).scale(1.25, 0.9, 0.35).translate(0, (headY + 0.1) * s, 0), DARK); break;
    case 'band': hat(new THREE.TorusGeometry(0.098 * s, 0.014 * s, 6, 18).rotateX(Math.PI / 2).translate(0, (headY + 0.04) * s, 0), accent); break;
    case 'kiver': {
      /* the kiver of 1809 (Viskovatov, plate 1314): a tall black felt drum, a little wider at the top, the peak, the brass
         grenade «о трёх огнях» in front (1808, p. 211) and the black hair plume of a grenadier company */
      const y0 = headY + 0.025;
      hat(new THREE.CylinderGeometry(0.112 * s, 0.103 * s, 0.205 * s, 18).scale(1, 1, 1.06).translate(0, (y0 + 0.1025) * s, 0.008 * s), BLACK);
      hat(new THREE.CylinderGeometry(0.113 * s, 0.113 * s, 0.012 * s, 18).scale(1, 1, 1.06).translate(0, (y0 + 0.2) * s, 0.008 * s), 0x2a2622);
      hat(new THREE.CylinderGeometry(0.105 * s, 0.105 * s, 0.01 * s, 14, 1, false, Math.PI * 0.62, Math.PI * 0.76).scale(1, 1, 1.2).rotateX(0.32).translate(0, (y0 + 0.012) * s, -0.02 * s), BLACK);
      hat(ball(0.022, V(0, y0 + 0.085, -0.118), 1, 1, 0.5, 10), BRASS);
      for (const k of [-1, 0, 1]) hat(new THREE.ConeGeometry(0.009 * s, 0.05 * s, 6).rotateZ(-k * 0.45).translate(k * 0.016 * s, (y0 + 0.125) * s, -0.117 * s), BRASS);
      hat(ball(0.042, V(0, y0 + 0.37, -0.03), 0.75, 4.2, 0.75, 10), 0x141210);
      hat(limb(0.012, 0.01, V(0, y0 + 0.19, -0.04), V(0, y0 + 0.24, -0.035), 6), 0x141210);
      break;
    }
    case 'bearskin': {
      /* the bonnet à poil of a grenadier of the Guard: a tall cap of black fur, fuller towards its rounded crown (J.-F. Brun:
         «théoriquement en poil d'ourson»); the red plume of the grenadiers at its left side (Brun: «grenadiers (rouge)») */
      const y0 = headY + 0.02;
      hat(new THREE.CylinderGeometry(0.135 * s, 0.112 * s, 0.3 * s, 16).translate(0, (y0 + 0.15) * s, 0.005 * s), 0x15120f);
      hat(ball(0.137, V(0, y0 + 0.3, 0.005), 1, 0.55, 1, 16), 0x15120f);
      hat(ball(0.03, V(-0.13, y0 + 0.27, -0.01), 0.7, 2.6, 0.7, 8), accent);
      break;
    }
    default: break;
  }

  /* one geometry: the colour, the bone, the joints and the figure's index as attributes */
  const parts = pieces.map((p) => {
    let g = p.g.index ? p.g.toNonIndexed() : p.g;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.getAttribute('position').count, c = new THREE.Color(p.color);
    const col = new Float32Array(n * 3), bone = new Float32Array(n).fill(p.bone), fi = new Float32Array(n).fill(index);
    const j1 = new Float32Array(n * 3), j2 = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col.set([c.r, c.g, c.b], i * 3); j1.set([p.j1.x, p.j1.y, p.j1.z], i * 3); j2.set([p.j2.x, p.j2.y, p.j2.z], i * 3); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('aBone', new THREE.Float32BufferAttribute(bone, 1));
    g.setAttribute('aFig', new THREE.Float32BufferAttribute(fi, 1));
    g.setAttribute('aJ1', new THREE.Float32BufferAttribute(j1, 3));
    g.setAttribute('aJ2', new THREE.Float32BufferAttribute(j2, 3));
    return g;
  });
  const merged = mergeGeometries(parts, false)!;
  parts.forEach((g) => g.dispose());
  pieces.forEach((p) => p.g.dispose());
  return merged;
}

/* ———— the shader: joints turned by the pose, as a function of the clock ———— */

/** poses of the shader beyond the scene's own: a man with his musket at the order, and on the march with it on his shoulder */
const AT_ORDER = 10, SHOULDERED = 11;
const POSE_GLSL = /* glsl */ `
uniform float uT;
uniform vec4 uPlace[${MAX_FIGURES}];   // x, z, heading, depth in water (m)
uniform vec4 uMove[${MAX_FIGURES}];    // pose, phase, walking (0..1), shown (0 or 1)
uniform vec4 uAnkle[${2 * MAX_FIGURES}];   // left, right: the ankle in the figure's axes (m), the pitch of the foot
uniform vec4 uGait[${MAX_FIGURES}];    // how far the pelvis sinks (m), the yaw of the left and the right foot, the arms' swing
attribute float aBone; attribute float aFig; attribute vec3 aJ1; attribute vec3 aJ2;
mat3 rx(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rz(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
float own(float x){ return fract(sin(x * 12.9898) * 43758.5453); }
/* the joint angles of an arm or the head in a pose at time t: a1 the shoulder's (or the nod), a2 the elbow's bend; positive swings a
   limb forward; swing: 1 when the right foot is a step ahead, so the left arm is */
void poseOf(float pose, float t, float me, float walk, float swing, float bone, out float a1, out float a2, out float yaw, out float side){
  a1 = 0.; a2 = 0.; yaw = 0.; side = 0.;
  float L = (bone == 2. || bone == 3.) ? 1. : -1.;
  bool arm = bone >= 2. && bone <= 5., distal = bone == 3. || bone == 5.;
  float breath = sin(t * 1.3);
  /* once in a while someone who stands at leisure does some small thing with the hands: the thumb in the belt, the hands clasped
     before one, the arms behind the back — each at a time and in an order of their own */
  float P = 8. + 7. * own(me + .7), k = floor(t / P), u = fract(t / P), what = floor(own(me + k * 3.1) * 4.);
  float act = pose == 0. ? smoothstep(.08, .16, u) * (1. - smoothstep(.62, .72, u)) * (1. - walk) : 0.;
  if (arm) {
    a1 = .36 * swing * L * (swing * L < 0. ? .8 : 1.) + .04 * breath; if (distal) a2 = .18 + .16 * walk + .22 * max(0., swing * L);
    side = .1 * L + .02 * breath * L;
    if (what == 1. && L > 0.) { a1 = mix(a1, -.12, act); if (distal) a2 = mix(a2, 1.25, act); side = mix(side, .42, act); }
    if (what == 2.) { a1 = mix(a1, .3, act); if (distal) a2 = mix(a2, .78, act); side = mix(side, -.16 * L, act); }
    if (what == 3.) { a1 = mix(a1, -.42, act); if (distal) a2 = mix(a2, .3, act); side = mix(side, -.12 * L, act); }
    if (pose == 2. && L < 0.) { a1 = .55 + .25 * sin(t * 1.7) * sin(t * .53); if (distal) a2 = 1.1 + .3 * sin(t * 2.3); side = -.25; }
    if (pose == 2. && L > 0.) { a1 = .1 + .05 * sin(t * .9); if (distal) a2 = .35; }
    if (pose == 3.) { a1 = .85 + .14 * sin(t * 3.7 + L); if (distal) a2 = .75 + .2 * sin(t * 3.7 + L + 1.); side = .2 * L; }
    if (pose == 4.) { a1 = .45 + .02 * sin(t * .7); if (distal) a2 = 1.55; side = .32 * L; }
    if (pose == 5.) { a1 = .55; if (distal) a2 = .55; side = .12 * L; }
    if (pose == 6.) { a1 = .65; if (distal) a2 = 1.15; side = .28 * L; }
    if (pose == 7.) { a1 = .62 + .03 * breath; if (distal) a2 = 1.62; side = -.14; }
    if (pose == 8.) { float r = sin(t * 2.2); a1 = .95 + .45 * r; if (distal) a2 = .35 + .45 * (1. - r); side = .16 * L; }
    if (pose == 9. && L < 0.) { a1 = .78 + .02 * sin(t * 1.1); if (distal) a2 = 1.32 + .05 * sin(t * 7.3) * sin(t * .9); side = -.12; }
    if (pose == 9. && L > 0.) { a1 = .55; if (distal) a2 = 1.45; side = .18; }
    /* the musket: at the order the right hand is by its barrel; shouldered, the left holds its butt */
    if (pose == 10.) { a1 = .04 + .02 * breath; a2 = distal ? .18 : 0.; side = .1 * L; }
    if (pose == 11. && L > 0.) { a1 = .1 + .02 * swing; a2 = distal ? .12 : 0.; side = .08; }
  }
  if (bone == 1.) {
    yaw = (pose == 10. ? .3 : .55) * sin(t * .23 + 1.7) * sin(t * .11 + me) * (1. - walk);
    a1 = pose == 4. || pose == 9. ? -.34 : pose == 3. || pose == 7. ? -.26 : -.03 + .04 * sin(t * .4);      // down to the work, the book
    if (pose == 2.) a1 += .07 * sin(t * 2.1);
  }
}
/* a leg from the hip to a planted or swinging ankle: the knee is found by the lengths of the thigh and the shin, bent forward */
void legOf(vec3 hip, vec3 knee, vec3 ankle, vec3 at, float dip, float yaw, out vec3 H, out vec3 K, out vec3 fwd){
  H = hip - vec3(0., dip, 0.);
  float l1 = distance(hip, knee), l2 = distance(knee, ankle);
  vec3 d = at - H; float D = clamp(length(d), abs(l1 - l2) + 1e-3, .99995 * (l1 + l2)); vec3 u = normalize(d);
  float c = clamp((l1 * l1 + D * D - l2 * l2) / (2. * l1 * D), -1., 1.);
  vec3 f = vec3(-sin(yaw * .6), 0., -cos(yaw * .6));
  fwd = normalize(f - u * dot(f, u));
  K = H + u * l1 * c + fwd * l1 * sqrt(1. - c * c);
}
/* the turn that lays a bone's rest direction a on b, its front on fwd */
mat3 lay(vec3 a, vec3 b, vec3 fwd){
  vec3 f0 = normalize(vec3(0., 0., -1.) + a * a.z), f1 = normalize(fwd - b * dot(fwd, b));
  return mat3(b, f1, cross(b, f1)) * transpose(mat3(a, f0, cross(a, f0)));
}
/* the cloth of a skirt gives way to the leg inside it: where a leg comes through, the front is carried forward, the back drawn after */
float drape(vec3 p, float z, vec3 H, vec3 K, vec3 A, float s){
  vec3 c = p.y > K.y ? mix(H, K, clamp((H.y - p.y) / max(H.y - K.y, .01), 0., 1.)) : mix(K, A, clamp((K.y - p.y) / max(K.y - A.y, .01), 0., 1.));
  float r = mix(.075, .095, smoothstep(A.y, K.y, p.y)) * s, w = (p.x - c.x) / (.115 * s), g = exp(-w * w * w * w) * smoothstep(H.y + .12 * s, H.y - .06 * s, p.y);
  return z < 0. ? mix(p.z, min(p.z, c.z - r), g) : mix(p.z, max(p.z, c.z + r), g);
}
vec3 deform(vec3 p, out mat3 turnN){
  int f = int(aFig + .5);
  vec4 place = uPlace[f], mv = uMove[f], gait = uGait[f];
  float pose = mv.x, me = mv.y, t = uT * (.9 + .2 * own(me + .3)) + me;
  bool low = pose == 5. || pose == 8.;                      // sitting, or at the oar: the legs are the seat's
  bool legs = aBone >= 6. && aBone <= 9. || aBone >= 11.;
  float s = legs ? aJ1.y / ${LEG.hip} : aBone == 10. ? aJ2.y / ${LEG.hip} : 1.;
  mat3 m = mat3(1.);
  if (legs && !low) {
    bool left = aJ1.x < 0.; vec4 at = uAnkle[2 * f + (left ? 0 : 1)]; float yaw = left ? gait.y : gait.z;
    vec3 rest = vec3(aJ1.x * ${LEG.ankleX / LEG.hipX}, ${LEG.ankle} * s, .01 * s), H, K, fwd;
    legOf(aJ1, aJ2, rest, at.xyz, gait.x, yaw, H, K, fwd);
    if (aBone >= 11.) { m = ry(yaw) * rx(-at.w); p = m * (p - rest) + at.xyz; }
    else if (aBone == 6. || aBone == 8.) { m = lay(normalize(aJ2 - aJ1), normalize(K - H), fwd); p = m * (p - aJ1) + H; }
    else { m = lay(normalize(rest - aJ2), normalize(at.xyz - K), fwd); p = m * (p - aJ2) + K; }
  } else if (legs) {
    float side = aJ1.x < 0. ? .02 : -.02;
    mat3 m1 = rz(-side) * rx(1.45), m2 = rx(-1.5);
    bool distal = aBone != 6. && aBone != 8.;
    if (distal) p = m2 * (p - aJ2) + aJ2;
    p = m1 * (p - aJ1) + aJ1;
    m = distal ? m1 * m2 : m1;
  } else {
    float swing = pose == 6. || pose == 3. ? 0. : gait.w;
    if (aBone == 10. && !low) {
      float z = p.z;
      p.y -= gait.x;
      vec3 hl = vec3(-aJ2.x, aJ2.yz), kl = vec3(-aJ2.x * .92, ${LEG.knee} * s, .005 * s), al = vec3(-aJ2.x * ${LEG.ankleX / LEG.hipX}, ${LEG.ankle} * s, .01 * s);
      vec3 mir = vec3(-1., 1., 1.), H, K, fwd;
      vec3 at = uAnkle[2 * f].xyz; legOf(hl, kl, al, at, gait.x, gait.y, H, K, fwd); p.z = drape(p, z, H, K, at, s);
      at = uAnkle[2 * f + 1].xyz; legOf(hl * mir, kl * mir, al * mir, at, gait.x, gait.z, H, K, fwd); p.z = drape(p, z, H, K, at, s);
      p.y += gait.x;
    } else if (aBone >= 1. && aBone <= 5.) {
      float a1, a2, yaw, side;
      poseOf(pose, t, me, mv.z, swing, aBone, a1, a2, yaw, side);
      if (aBone == 1.) { m = ry(yaw) * rx(a1); p = m * (p - aJ1) + aJ1; }
      else {
        bool distal = aBone == 3. || aBone == 5.;
        mat3 m1 = rz(-side) * rx(a1), m2 = rx(a2);
        if (distal) p = m2 * (p - aJ2) + aJ2;
        p = m1 * (p - aJ1) + aJ1;
        m = distal ? m1 * m2 : m1;
      }
    }
    /* the whole body over the hips: the breath, the hip turned with the leg and the chest against it, a lean into the work; someone
       at leisure turns a little to a neighbour now and then */
    float breath = sin(t * 1.3), high = aBone >= 2. && aBone <= 5. ? 1. : smoothstep(.95, 1.25, p.y);
    float turn = (pose == 11. ? .35 : 1.) * swing * mix(.05, -.11, high) + (pose == 0. ? .13 * sin(t * .17 + me) * sin(t * .071) * (1. - mv.z) * high : 0.);
    float lean = pose == 3. ? .17 : pose == 4. ? .05 : pose == 9. ? .14 : pose == 7. ? .06 : pose == 8. ? .18 * sin(t * 2.2) : .035 * mv.z;
    mat3 b = rz(.014 * sin(t * .31)) * rx(.012 * breath - lean);
    if (aBone != 1.) { mat3 w = ry(turn); p = w * p; m = w * m; }
    p = b * (p - vec3(0., .88, 0.)) + vec3(0., .88, 0.);
    m = b * m;
    p.y += .004 * breath - (low ? 0. : gait.x);
  }
  p.y -= (low ? .43 : 0.) + place.w;
  p *= mv.w;
  mat3 h = ry(place.z);
  turnN = h * m;
  return h * p + vec3(place.x, 0., place.y);
}`;

export interface BuiltPeople {
  mesh: THREE.Mesh;
  /** place the figures at the scene's second `t`, showing only those in the space `space` (and outdoor ones seen from a yard) */
  update(t: number, space: string, visibleSpaces: Set<string>): void;
  dispose(): void;
}

export function buildPeople(figures: Figure[]): BuiltPeople | null {
  const list = figures.slice(0, MAX_FIGURES);
  if (!list.length) return null;
  const geometry = mergeGeometries(list.map((f, i) => buildFigure(f, i)), false)!;
  geometry.computeBoundingSphere();
  const place = Array.from({ length: MAX_FIGURES }, () => new THREE.Vector4(0, 0, 0, 0));
  const move = Array.from({ length: MAX_FIGURES }, () => new THREE.Vector4(0, 0, 0, 1));
  const ankle = Array.from({ length: 2 * MAX_FIGURES }, () => new THREE.Vector4()), gait = Array.from({ length: MAX_FIGURES }, () => new THREE.Vector4());
  const uniforms = { uT: { value: 0 }, uPlace: { value: place }, uMove: { value: move }, uAnkle: { value: ankle }, uGait: { value: gait } };
  /* a pose is the figure's for the whole scene: one who carries holds on at a stop, so no limb ever jumps */
  const pose = list.map((f) => f.pose === 'walk' || f.pose === 'stand' ? (DRESSES[f.dress].extras.includes('musket') ? (f.pose === 'walk' ? SHOULDERED : AT_ORDER) : POSES.stand) : POSES[f.pose]);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + POSE_GLSL)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat3 turnN; vec3 posed = deform(position, turnN); objectNormal = turnN * objectNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = posed;');
  };
  material.customProgramCacheKey = () => 'room-people';
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Люди';
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  /* their shadows: laid into the sun's map before the ground is drawn, so the people are drawn first after the sky */
  const shade = buildShade(geometry, uniforms, POSE_GLSL, list.length, MAX_FIGURES);
  mesh.add(shade.spots);
  mesh.renderOrder = -4;
  mesh.onBeforeRender = (renderer, scene) => shade.cast(renderer, scene);
  return {
    mesh,
    update(t, space, visibleSpaces) {
      uniforms.uT.value = t;
      list.forEach((f, i) => {
        const p = gaitAt(f, t), seen = f.space === space || visibleSpaces.has(f.space);
        place[i]!.set(p.x, p.z, p.heading, f.depth ?? 0);
        move[i]!.set(pose[i]!, (i * 7.31) % 11, p.walking, seen ? 1 : 0);
        ankle[2 * i]!.set(...p.ankles[0]); ankle[2 * i + 1]!.set(...p.ankles[1]);
        gait[i]!.set(p.dip, p.yaws[0], p.yaws[1], p.swing);
      });
    },
    dispose() { shade.dispose(); geometry.dispose(); material.dispose(); },
  };
}
