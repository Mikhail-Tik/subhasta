/* field3d/room/shapes/poklonnaya.ts — things one takes into the hand for the scene: Поклонная гора, 2 (14) сентября 1812 года, два
   часа дня. Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES
   by shapes/index.ts. What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/poklonnaya-1812.ts):

   - pokl-spyglass: a field spyglass lying on its side: a barrel covered in leather, brass draws, the eyepiece and the object glass;
     (0) closed, (1) drawn out to its length. Napoleon on the hill «въ зрительную трубу глядѣлъ на окрестности» (Михайловский-
     Данилевский, ч. 2, с. 323); the make of his glass is not known: this one follows the type.
   - pokl-plan: a plan of Moscow lying north up: the Moskva with its loops, the Kremlin, Kitay-gorod, the ring of the boulevards, the
     Earth Rampart, the Kamer-Kollezhsky rampart round the town with its gates, the Smolensk road from the west through Dorogomilovo,
     the hill marked by hachures; (1) the way from the hill through the Dorogomilovo gate to the Kremlin drawn in red. Napoleon
     «разсматривалъ карту» (там же); which map, is not known: this is our scheme, not a copy of a sheet.
   - pokl-gun: a 6-pounder of the year XI system on its field carriage, two wheels and the trail; (1) fired, smoke at the muzzle. «Онъ
     приказалъ сдѣлать сигнальный выстрѣлъ» (там же, с. 523). The measures of the gun and its carriage: the type, ours.
   - pokl-musket: the infantry musket of 1777 lying on its left side, lock up: 1,52 m, the barrel 1,14 m, iron bands, a white sling;
     (1) the socket bayonet fixed, 1,92 m in all (Musée de l'Armée, Inv. M 459, as the 1812 cartridge records it).
   - pokl-musket-stand (B-56): the same musket stood on its butt, leant 16° into a stack of three; (1) the bayonet fixed.
   - pokl-faisceaux (B-56): a row of three stacks of muskets, three to a stack, the middle one short of the musket one takes up. On
     a halt the army stood its muskets «en faisceaux» (Labaume, 1814, p. 132; Ségur, t. II, p. 403); how they were locked (here: crossed
     at the upper band, the bayonets in their scabbards), the spacing and the place on the hill are ours.
   - pokl-bearskin: the fur cap of a grenadier of the Imperial Guard standing on its rim, the red plume at its left side (J.-F. Brun,
     as recorded); no front plate (Brun: plate, crown patch and peak vary).
   - pokl-sketchbook: an officer's sketchbook bound in marbled boards; (1) open on a pencil sketch of the town's skyline from a hill:
     domes and bell towers, the river. Officers of the army drew Moscow (Faber du Faur's sheet of 24 September 1812 is in the research
     base); this sketch is ours.
   - pokl-watch: a gold pocket watch with its chain; (1) the lid open on a white dial. Murat «prit les montres de ses officiers et les
     distribua» to the Cossacks at the edge of the town (Ségur, t. II, p. 35); this watch is ours.
   - pokl-drum (B-45): a drum of the Guard standing on its lower hoop: a brass shell, two hoops painted blue, white cords drawn in a
     zigzag through leather braces, the calfskin head; (0) the two sticks crossed on the head, (1) the sticks raised over it for the
     roll. «Un roulement de tous les tambours de la Garde se fait entendre… C'est le signal d'entrer en ville» (Mémoires du sergent
     Bourgogne, 6e éd., 1910, p. 14). The measures and the colours are the type, ours.
   - pokl-pack (B-45): a grenadier's knapsack of calfskin with the hair on, lying on its back, the greatcoat rolled and strapped on top;
     (1) the flap thrown back, the white gaiters and the white gloves of full dress laid out on it (their colour as the Musée de
     l'Armée records the grenadier's uniform). «L'ordre de se mettre en grande tenue arrive» (Bourgogne, p. 13); what lay in the pack is
     ours.
   - pokl-spade (B-54): an iron spade on a straight wooden handle, lying by a small heap of fresh earth at the foot of the unfinished
     redoubt; (1) driven into the heap, more earth thrown on it. A redoubt was begun on the hill on the morning of 1 (13) September
     (Ермолов, Записки, 1865, с. 208; Михайловский-Данилевский, ч. 2, с. 284), and the French found the works «ébauchés» and
     abandoned (Ségur, t. II, p. 31). What the diggers used is not recorded: the spade is the type, ours.
   - pokl-gabion (B-54): a gabion, a bottomless wicker basket on ten stakes, standing by the parapet, earth a third of the way up;
     (1) filled to the brim. Whether this redoubt had gabions is not recorded: the basket is the field fortification of the time,
     ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xece3cc, INK = 0x2e2a24, PENCIL = 0x5e5a54, RIVER = 0x6a8494, RAMPART = 0x8a6a48, TOWN = 0xd2c19e, RED = 0xa8302a;
const BRASS = 0xc2a052, BRASS_DARK = 0x8a6e34, LEATHER = 0x4a2c1a, GLASS = 0x1e2c3a, STEEL = 0x8d9296, STEEL_DARK = 0x4a4c4e;
const WALNUT = 0x6a4428, BUFF = 0xe2dccc, BRONZE = 0xb08445, OLIVE = 0x56603e, IRON = 0x2c2a28, SMOKE = 0xd8d4cc, FLASH = 0xffc070;
const FUR = 0x15120f, PLUME = 0xb3262a, BOARD = 0x5a4a3c, MARBLE = 0x7d6c58, GOLD = 0xd4af37, ENAMEL = 0xf1ede3;
const HOOP = 0x2b3f78, CORD = 0xe8e2d2, HEAD = 0xe6dcc2, STICK = 0x3a2416, CALF = 0x7a5232, CALF_LIGHT = 0xc9b08a, COAT = 0x5c6470, WHITE = 0xf2efe6;
const EARTH = 0x5e4a36, EARTH_DARK = 0x46372a, TURF = 0x5f6a3a, IRON_BLADE = 0x4c4a46, HANDLE = 0x9a7a52, STAKE = 0x6e5a3e, WICKER = 0x9a7c4e, WICKER_DARK = 0x6e5636;

/** a line drawn on a sheet lying face up: short flat strips through the points [x, z]; every other strip left out when dashed */
function line(k: Kit, pts: [number, number][], y: number, w: number, color: number, dashed = false) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
    const len = Math.hypot(bx - ax, bz - az), n = dashed ? Math.max(1, Math.round(len / 0.01)) : 1;
    for (let j = 0; j < n; j++) {
      if (dashed && j % 2) continue;
      const a = j / n, b = (j + 1) / n, x0 = ax + (bx - ax) * a, z0 = az + (bz - az) * a, x1 = ax + (bx - ax) * b, z1 = az + (bz - az) * b;
      k.flat(Math.hypot(x1 - x0, z1 - z0) + w * 0.6, w, color, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, Math.atan2(-(z1 - z0), x1 - x0), 0]);
    }
  }
}
/** an ellipse drawn on a sheet lying face up, from the angle a0 to a1 (radians, 0 towards +x, π/2 towards +z) */
function ring(k: Kit, cx: number, cz: number, rx: number, rz: number, y: number, w: number, color: number, dashed = false, a0 = 0, a1 = Math.PI * 2) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 48; i++) { const a = a0 + ((a1 - a0) * i) / 48; pts.push([cx + rx * Math.cos(a), cz + rz * Math.sin(a)]); }
  line(k, pts, y, w, color, dashed);
}
/** a filled outline lying face up, from points [x, z] */
function patch(pts: [number, number][]): THREE.BufferGeometry {
  return new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2);
}
/** a spoked wheel standing in the xy plane about its axle along z */
/* B-59: the wood of the wheels is painted the same olive as the trail, as all the wood of a French field carriage (ours, by the type;
   the iron of tyres, hubs and axle stays black) */
function wheel(k: Kit, x: number, y: number, z: number, r: number) {
  k.arc(r - 0.04, 0.035, OLIVE, [x, y, z], [0, 0, 0], Math.PI * 2, 6, 32);
  k.arc(r - 0.004, 0.014, IRON, [x, y, z], [0, 0, 0], Math.PI * 2, 4, 32);
  k.cyl(0.075, 0.075, 0.2, OLIVE, [x, y, z], [Math.PI / 2, 0, 0], 14);
  k.cyl(0.08, 0.08, 0.03, IRON, [x, y, z - 0.09], [Math.PI / 2, 0, 0], 14);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.rod([x + 0.07 * Math.cos(a), y + 0.07 * Math.sin(a), z], [x + (r - 0.07) * Math.cos(a), y + (r - 0.07) * Math.sin(a), z], 0.032, OLIVE);
  }
}

/** B-56: the musket of 1777 lying along +x on its left side, lock up, its butt plate at x −0,76; with `bayonet` the socket bayonet
 *  fixed (1,92 m in all), else (`scabbard`) the bayonet in its scabbard laid beside it. Shared by the lying and the standing musket. */
function musketBody(k: Kit, bayonet: boolean, scabbard: boolean): void {
  const T = 0.044, mid = T / 2;
  const p = new THREE.Shape();
  const prof: [number, number][] = [[-0.76, 0.0], [-0.46, 0.03], [-0.32, 0.012], [0.66, 0.01], [0.66, 0.032], [-0.19, 0.042], [-0.34, 0.062], [-0.46, 0.07], [-0.76, 0.14]];
  p.moveTo(prof[0]![0], prof[0]![1]);
  for (const [x, z] of prof.slice(1)) p.lineTo(x, z);
  p.lineTo(prof[0]![0], prof[0]![1]);
  k.put(new THREE.ExtrudeGeometry(p, { depth: T - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2), WALNUT, [0, T - 0.004, 0]);
  /* the barrel, 1,14 m; three iron bands; the ramrod; the butt plate */
  k.stick([-0.38, mid, 0.004], [0.76, mid, 0.004], 0.0158, 0.0125, STEEL, 14);
  for (const x of [0.06, 0.36, 0.64]) k.box(0.018, T + 0.008, 0.046, STEEL_DARK, [x, mid, 0.016]);
  k.stick([-0.22, mid, 0.026], [0.75, mid, 0.02], 0.0042, 0.0042, STEEL_DARK, 6);
  k.box(0.006, T + 0.004, 0.142, STEEL_DARK, [-0.763, mid, 0.069]);
  /* the lock facing up: plate, cock, frizzen; the guard and trigger; the white sling */
  k.box(0.16, 0.005, 0.032, STEEL_DARK, [-0.38, T + 0.002, 0.022]);
  k.box(0.014, 0.034, 0.012, STEEL_DARK, [-0.43, T + 0.018, 0.012], [0, 0, 0.5]);
  k.box(0.022, 0.028, 0.008, STEEL, [-0.355, T + 0.016, 0.004]);
  k.arc(0.036, 0.0032, STEEL_DARK, [-0.31, mid, 0.06], [Math.PI / 2, 0, 0], Math.PI, 5, 14);
  k.rod([0.36, mid, 0.04], [-0.1, mid, 0.108], 0.009, BUFF).rod([-0.1, mid, 0.108], [-0.58, mid, 0.1], 0.009, BUFF);
  if (bayonet) {
    /* the socket bayonet: 1,92 m with it */
    k.cyl(0.0175, 0.0175, 0.075, STEEL, [0.745, mid, 0.004], [0, 0, Math.PI / 2], 12);
    k.rod([0.78, mid, 0.004], [0.8, mid, -0.03], 0.008, STEEL);
    k.stick([0.8, mid, -0.03], [1.16, mid, -0.03], 0.0125, 0.0008, STEEL, 3);
  } else if (scabbard) {
    k.stick([0.05, 0.012, 0.19], [0.47, 0.012, 0.19], 0.014, 0.008, LEATHER, 6);
    k.cyl(0.0175, 0.0175, 0.07, STEEL, [0.015, 0.018, 0.19], [0, 0, Math.PI / 2], 12);
  }

}

/* B-56: a musket stood on its butt and leant 16° from the upright towards +x (the butt's lowest point at the origin): it
   crosses the axis 0,38 m on at 1,32 m, where the three of a stack meet; its muzzle stands 1,48 m high, its bayonet's point 1,86 m */
const LEAN = (16 * Math.PI) / 180, STACK_R = 0.38;
function standingMusket(k: Kit, at: [number, number, number], yaw: number, bayonet: boolean): void {
  const up = Math.PI / 2 - LEAN, lift = 0.77 * Math.sin(up) + 0.004 * Math.cos(up), back = 0.77 * Math.cos(up) - 0.004 * Math.sin(up);
  k.group((o) => o.group((m) => musketBody(m, bayonet, false), [back, lift, 0], [0, 0, up]), at, [0, yaw, 0]);
}

export const SHAPES_POKLONNAYA: Record<string, Shape> = {
  /** a field spyglass lying on its side, closed or drawn out */
  'pokl-spyglass': (s) => {
    const k = new Kit(), r = 0.026, y = r;
    const draws = s ? [0.2, 0.17, 0.14] : [0, 0, 0];
    /* the barrel: leather over wood between two brass rings; the object glass at its wide end */
    k.stick([-0.15, y, 0], [0.15, y, 0], r * 0.92, r, LEATHER, 18);
    for (const x of [-0.15, 0.15]) k.cyl(r + 0.003, r + 0.003, 0.018, BRASS, [x, y, 0], [0, 0, Math.PI / 2], 18);
    k.put(new THREE.CircleGeometry(r * 0.8, 18).rotateY(Math.PI / 2), GLASS, [0.16, y, 0]);
    /* the brass draws, each a little narrower, out of the barrel's narrow end towards −x */
    let x = -0.15, rr = r * 0.82;
    for (let i = 0; i < 3; i++) {
      const len = Math.max(0.012, draws[i]!);
      k.stick([x - len, y, 0], [x, y, 0], rr, rr, BRASS, 16);
      k.cyl(rr + 0.002, rr + 0.002, 0.008, BRASS_DARK, [x - len, y, 0], [0, 0, Math.PI / 2], 16);
      x -= len; rr *= 0.86;
    }
    /* the eyepiece and its cap */
    k.cyl(rr * 0.9, rr * 1.1, 0.025, BRASS, [x - 0.012, y, 0], [0, 0, Math.PI / 2], 14);
    k.put(new THREE.CircleGeometry(rr * 0.5, 12).rotateY(-Math.PI / 2), GLASS, [x - 0.026, y, 0]);
    return k.done();
  },

  /** a plan of Moscow lying north up (−z); (1) the way from the hill to the Kremlin in red */
  'pokl-plan': (s) => {
    const k = new Kit(), W = 0.62, D = 0.48, y = 0.003, top = y + 0.0012;
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.02, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.012]).box(W - 0.02, 0.0005, 0.002, INK, [0, top, D / 2 - 0.012]);
    k.box(0.002, 0.0005, D - 0.02, INK, [-W / 2 + 0.012, top, 0]).box(0.002, 0.0005, D - 0.02, INK, [W / 2 - 0.012, top, 0]);
    const K: [number, number] = [0.05, -0.04];   // the Kremlin
    /* the built town inside the Kamer-Kollezhsky rampart, a pale field; the Earth Rampart and the boulevards; the rampart */
    const town: [number, number][] = [];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; town.push([K[0] + 0.225 * Math.cos(a), K[1] + 0.185 * Math.sin(a)]); }
    k.put(patch(town), TOWN, [0, top, 0]);
    ring(k, K[0], K[1], 0.23, 0.19, top + 0.0002, 0.0035, RAMPART, true);
    ring(k, K[0], K[1], 0.13, 0.11, top + 0.0002, 0.003, INK);
    ring(k, K[0], K[1], 0.07, 0.06, top + 0.0002, 0.0024, INK, false, Math.PI * 0.95, Math.PI * 2.05);
    /* the Moskva: from the west past the hill, its loops to the south, under the Kremlin, away to the south-east */
    const river: [number, number][] = [[-0.31, 0.0], [-0.24, -0.06], [-0.17, -0.02], [-0.15, 0.05], [-0.09, 0.11], [-0.03, 0.12], [0.0, 0.06], [0.02, 0.0], [0.06, -0.01], [0.1, 0.02], [0.16, 0.07], [0.22, 0.12], [0.31, 0.15]];
    line(k, river, top + 0.0004, 0.009, RIVER);
    /* the Kremlin, Kitay-gorod; the convents as small squares */
    k.put(patch([[-0.018, 0.014], [0.016, 0.016], [0.006, -0.02]]), RED, [K[0], top + 0.0006, K[1]]);
    k.box(0.03, 0.0005, 0.02, 0xc07850, [K[0] + 0.032, top + 0.0005, K[1] - 0.004]);
    for (const [cx, cz] of [[-0.06, 0.09], [0.12, 0.12], [0.16, -0.1], [-0.05, -0.14]] as const) k.box(0.012, 0.0005, 0.012, RED, [cx, top + 0.0005, cz]);
    /* roads from the gates: the Smolensk road from the west, and the others out of the town */
    const gateW: [number, number] = [K[0] - 0.235, K[1] + 0.03];
    line(k, [[-0.3, -0.02], [-0.26, -0.02], gateW, [K[0] - 0.13, K[1] + 0.01], [K[0] - 0.02, K[1]]], top + 0.0003, 0.003, INK);
    for (const a of [-1.3, -0.7, 0.1, 0.8, 1.5, 2.3]) line(k, [[K[0] + 0.2 * Math.cos(a), K[1] + 0.17 * Math.sin(a)], [K[0] + 0.3 * Math.cos(a), K[1] + 0.25 * Math.sin(a)]], top + 0.0003, 0.0022, INK);
    /* the hill in the west, hachured; the gate marked */
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(k, [[-0.265 + 0.012 * Math.cos(a), -0.06 + 0.01 * Math.sin(a)], [-0.265 + 0.022 * Math.cos(a), -0.06 + 0.018 * Math.sin(a)]], top + 0.0003, 0.0016, INK); }
    k.box(0.008, 0.0006, 0.008, INK, [gateW[0], top + 0.0006, gateW[1]]);
    /* the cartouche and the north arrow */
    k.box(0.15, 0.0005, 0.05, 0xd8ccb0, [-0.2, top + 0.0002, 0.19]);
    for (let i = 0; i < 3; i++) k.box(0.11 - i * 0.02, 0.0004, 0.004, INK, [-0.2, top + 0.0005, 0.176 + i * 0.012]);
    k.box(0.003, 0.0005, 0.04, INK, [0.26, top + 0.0005, -0.17]);
    k.put(patch([[-0.008, 0], [0.008, 0], [0, -0.016]]), INK, [0.26, top + 0.0006, -0.19]);
    if (s) {
      /* the way of 2 September: from the hill down the road, through the gate, to the Kremlin; flags at the gate and the Kremlin */
      line(k, [[-0.265, -0.05], [-0.24, -0.02], gateW, [K[0] - 0.13, K[1] + 0.01], [K[0] - 0.02, K[1]]], top + 0.0009, 0.005, RED, true);
      for (const [fx, fz] of [gateW, [K[0] - 0.005, K[1] - 0.005]] as [number, number][]) {
        k.stick([fx, 0.003, fz], [fx, 0.05, fz], 0.0012, 0.0012, INK, 5);
        k.box(0.022, 0.014, 0.0015, RED, [fx + 0.011, 0.043, fz]);
      }
    }
    return k.done();
  },

  /** a 6-pounder on its field carriage, the muzzle towards +x; (1) fired */
  'pokl-gun': (s) => {
    const k = new Kit(), R = 0.66, ay = R;
    for (const z of [-0.6, 0.6]) wheel(k, 0, ay, z, R);
    k.stick([0, ay, -0.72], [0, ay, 0.72], 0.05, 0.05, IRON, 10);
    /* the two cheeks of the trail, from over the axle down to the ground behind, and their transoms */
    const topE = (x: number) => 0.22 + ((x + 0.1) / -1.45) * -0.8, botE = (x: number) => -0.02 + ((x + 0.05) / -1.4) * -0.64;
    for (const z of [-0.13, 0.13]) {
      const g = new THREE.Shape();
      g.moveTo(0.35, 0.08); g.lineTo(0.35, 0.3); g.lineTo(-0.1, 0.22); g.lineTo(-1.55, -0.58); g.lineTo(-1.6, -0.66); g.lineTo(-1.45, -0.66); g.lineTo(-0.05, -0.02); g.lineTo(0.35, 0.08);
      k.put(new THREE.ExtrudeGeometry(g, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.035), OLIVE, [0, ay, z]);
    }
    for (const x of [-0.45, -0.95, -1.35]) k.box(0.08, 0.1, 0.26, OLIVE, [x, ay + (topE(x) + botE(x)) / 2, 0]);
    k.box(0.1, 0.05, 0.34, IRON, [-1.55, 0.025, 0]);
    /* the bronze barrel on its trunnions: the breech and its button, the muzzle swell; laid a little up */
    const barrel = new THREE.LatheGeometry(([[0.001, 0], [0.1, 0], [0.13, 0.036], [0.135, 0.108], [0.12, 0.18], [0.112, 0.5], [0.1, 1.08], [0.092, 1.35], [0.1, 1.4], [0.105, 1.46], [0.08, 1.476], [0.06, 1.476], [0.06, 1.4], [0.001, 1.4]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r, y)), 24)
      .rotateZ(-Math.PI / 2 + 0.04);
    k.put(barrel, BRONZE, [-0.42, ay + 0.3, 0]);
    k.ball(0.05, BRONZE, [-0.46, ay + 0.3, 0]);
    k.stick([0.14, ay + 0.3, -0.17], [0.14, ay + 0.3, 0.17], 0.045, 0.045, BRONZE, 12);
    k.box(0.2, 0.06, 0.2, OLIVE, [-0.22, ay + 0.18, 0]);
    if (s) {
      /* the shot: a flash at the muzzle and the white smoke rolling out */
      k.ball(0.08, FLASH, [1.1, ay + 0.36, 0], 0.7, 1);
      ([[1.15, 0.4, 0, 0.14], [1.2, 0.48, 0.08, 0.15], [1.18, 0.63, -0.06, 0.14], [1.05, 0.74, 0.05, 0.12]] as const)
        .forEach(([x, dy, z, r]) => k.ball(r, SMOKE, [x, ay + dy, z]));
    }
    return k.done();
  },

  /** the musket of 1777 lying on its left side, lock up; (1) the bayonet fixed */
  'pokl-musket': (s) => {
    const k = new Kit();
    musketBody(k, !!s, !s);
    return k.done();
  },

  /** B-56: the same musket stood in a stack, leant towards the stack's middle (−x of its foot… its own +x); (1) the bayonet fixed */
  'pokl-musket-stand': (s) => {
    const k = new Kit();
    standingMusket(k, [0, 0, 0], 0, !!s);
    return k.done();
  },

  /** B-56: a row of muskets stacked in threes along z: the middle stack (at the origin) lacks the one that stands at −x of it (the
   *  musket one takes up, 'pokl-musket-stand'), the stacks 1 m on either side are whole; the bayonets in their scabbards */
  'pokl-faisceaux': () => {
    const k = new Kit();
    for (const [cz, slots] of [[-1.0, [0, 1, 2]], [0, [1, 2]], [1.0, [0, 1, 2]]] as const) {
      for (const i of slots) {
        const a = (i * 2 * Math.PI) / 3 + (cz === 0 ? 0 : 0.35 * Math.sign(cz));
        /* the foot STACK_R out from the stack's middle, opposite the way it leans: a turn a about y sends +x to (cos a, −sin a) */
        standingMusket(k, [-STACK_R * Math.cos(a), 0, cz + STACK_R * Math.sin(a)], a, false);
      }
    }
    return k.done();
  },

  /** the fur cap of a grenadier of the Guard standing on its rim, the red plume at its left */
  'pokl-bearskin': () => {
    const k = new Kit();
    /* the fur: a drum fuller at the top, its crown rounded; a ruffle of tufts round it so it does not read as a pot */
    k.lathe([[0.001, 0], [0.105, 0], [0.11, 0.04], [0.125, 0.16], [0.138, 0.27], [0.13, 0.32], [0.1, 0.36], [0.05, 0.38], [0.001, 0.385]], FUR, [0, 0, 0], 0, 28);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2, h = 0.06 + (i % 5) * 0.06, r = 0.112 + h * 0.08;
      k.box(0.03, 0.05, 0.012, 0x221d18, [r * Math.cos(a), h, r * Math.sin(a)], [0, -a, 0.2 * ((i % 3) - 1)]);
    }
    /* the leather band at the rim and the chin scales hanging folded */
    k.cyl(0.107, 0.107, 0.02, 0x2a2420, [0, 0.012, 0], undefined, 28);
    for (const side of [-1, 1]) k.box(0.012, 0.09, 0.02, BRASS, [side * 0.108, 0.05, 0.0]);
    /* the red plume rising at the left side */
    k.stick([-0.13, 0.2, 0.0], [-0.135, 0.44, 0.0], 0.022, 0.012, PLUME, 10).ball(0.024, PLUME, [-0.133, 0.2, 0.0], 1.4);
    return k.done();
  },

  /** an officer's sketchbook; (1) open on a pencil sketch of the town from a hill */
  'pokl-sketchbook': (s) => {
    const k = new Kit(), W = 0.3, D = 0.22;
    if (!s) {
      k.box(W, 0.018, D, PAPER, [0, 0.009, 0]).box(W + 0.004, 0.003, D + 0.004, BOARD, [0, 0.0185, 0]).box(W + 0.004, 0.003, D + 0.004, BOARD, [0, 0.0015, 0]);
      for (let i = 0; i < 14; i++) k.flat(0.03 + (i % 4) * 0.01, 0.006, MARBLE, [-0.12 + (i * 0.019) % 0.25, 0.0202, -0.09 + ((i * 37) % 17) * 0.011], [0, (i % 5) * 0.7, 0]);
      k.box(0.03, 0.02, D + 0.006, LEATHER, [-W / 2 + 0.012, 0.01, 0]);
      return k.done();
    }
    /* open: two pages side by side on the boards */
    k.box(2 * W + 0.01, 0.004, D + 0.006, BOARD, [0, 0.002, 0]);
    for (const side of [-1, 1]) k.box(W - 0.006, 0.006, D - 0.004, PAPER, [side * W / 2, 0.007, 0]);
    const y = 0.0105;
    /* the right page: the horizon, the domes and bell towers, the river below; the left page: two lines of a note */
    line(k, [[0.02, 0.03], [0.28, 0.035]], y, 0.0015, PENCIL);
    const domes: [number, number, number][] = [[0.05, 0.03, 0.035], [0.08, 0.025, 0.05], [0.11, 0.03, 0.03], [0.14, 0.02, 0.075], [0.17, 0.03, 0.04], [0.2, 0.025, 0.055], [0.24, 0.03, 0.03]];
    for (const [x, w, h] of domes) {
      line(k, [[x - w / 4, 0.032], [x - w / 4, 0.032 - h], [x + w / 4, 0.032 - h], [x + w / 4, 0.032]], y, 0.0012, PENCIL);
      ring(k, x, 0.032 - h, w / 4, w / 4, y, 0.0012, PENCIL, false, Math.PI, Math.PI * 2);
      line(k, [[x, 0.032 - h - w / 4], [x, 0.032 - h - w / 4 - 0.012]], y, 0.0012, PENCIL);
    }
    line(k, [[0.02, 0.07], [0.09, 0.062], [0.16, 0.075], [0.28, 0.068]], y, 0.002, PENCIL);
    for (let i = 0; i < 3; i++) k.box(0.18 - i * 0.04, 0.0004, 0.0035, INK, [-0.16, y, -0.06 + i * 0.014]);
    k.box(0.06, 0.0004, 0.0035, INK, [-0.2, y, 0.07]);
    return k.done();
  },

  /** a gold pocket watch with its chain; (1) the lid open on the dial */
  'pokl-watch': (s) => {
    const k = new Kit(), r = 0.026, t = 0.011;
    k.cyl(r, r, t, GOLD, [0, t / 2, 0], undefined, 28);
    k.cyl(0.004, 0.004, 0.008, GOLD, [0, t / 2, -r - 0.003], [Math.PI / 2, 0, 0], 10);
    k.arc(0.007, 0.0012, GOLD, [0, t / 2, -r - 0.012], [0, 0, 0], Math.PI * 2, 5, 14);
    /* the chain in loose links over the cloth, ending in a key */
    for (let i = 0; i < 14; i++) k.arc(0.0035, 0.0009, GOLD, [-0.004 * i + 0.002, 0.002, -r - 0.02 - i * 0.0055], [Math.PI / 2, 0, (i % 2) * Math.PI / 2], Math.PI * 2, 4, 10);
    k.box(0.006, 0.003, 0.018, GOLD, [-0.06, 0.0015, -0.11]);
    if (s) {
      /* the dial: white enamel, the hours as marks, the two hands at two o'clock */
      k.put(new THREE.CircleGeometry(r * 0.86, 28).rotateX(-Math.PI / 2), ENAMEL, [0, t + 0.0006, 0]);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.flat(0.0015, 0.004, INK, [0.019 * Math.sin(a), t + 0.0009, -0.019 * Math.cos(a)], [0, -a, 0]); }
      k.flat(0.0016, 0.011, INK, [0.0045, t + 0.0011, -0.0028], [0, -Math.PI / 3, 0]).flat(0.0012, 0.017, INK, [0, t + 0.0012, -0.0085]);
      /* the lid standing open behind */
      k.cyl(r, r, 0.002, GOLD, [0, t + r * 0.9, r + 0.004], [Math.PI / 2 - 0.25, 0, 0], 28);
    } else {
      k.cyl(r * 0.96, r * 0.96, 0.002, 0xe0c060, [0, t + 0.001, 0], undefined, 28);
      for (let i = 0; i < 3; i++) k.arc(r * (0.3 + i * 0.22), 0.0008, 0xb8962e, [0, t + 0.0022, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 28);
    }
    return k.done();
  },

  /** a drum of the Guard on its lower hoop; (0) the sticks crossed on the head, (1) raised for the roll */
  'pokl-drum': (s) => {
    const k = new Kit(), R = 0.21, H = 0.4, hoop = 0.05;
    /* the brass shell between the two blue hoops; the calfskin head at the top */
    k.cyl(R - 0.004, R - 0.004, H - 2 * hoop + 0.01, BRASS, [0, H / 2, 0], undefined, 32);
    k.cyl(R + 0.008, R + 0.008, hoop, HOOP, [0, hoop / 2, 0], undefined, 32);
    k.cyl(R + 0.008, R + 0.008, hoop, HOOP, [0, H - hoop / 2, 0], undefined, 32);
    k.cyl(R - 0.006, R - 0.006, 0.004, HEAD, [0, H + 0.001, 0], undefined, 32);
    /* the cords from hoop to hoop in a zigzag, each pair drawn in by a leather brace; the air hole in the shell */
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 0.5) / n) * Math.PI * 2, r = R + 0.012;
      k.rod([r * Math.cos(a0), H - hoop, r * Math.sin(a0)], [r * Math.cos(a1), hoop, r * Math.sin(a1)], 0.005, CORD);
      k.rod([r * Math.cos(a1), hoop, r * Math.sin(a1)], [r * Math.cos(a0 + Math.PI * 2 / n), H - hoop, r * Math.sin(a0 + Math.PI * 2 / n)], 0.005, CORD);
      const am = (a0 + a1) / 2 + Math.PI / (2 * n);
      k.box(0.022, 0.034, 0.012, LEATHER, [(r + 0.004) * Math.cos(am), H * 0.36, (r + 0.004) * Math.sin(am)], [0, -am + Math.PI / 2, 0]);
    }
    k.cyl(0.006, 0.006, 0.006, BRASS_DARK, [0, H / 2, -R + 0.002], [Math.PI / 2, 0, 0], 10);
    /* the two sticks: crossed on the head, or held over it for the roll */
    if (!s) {
      k.stick([-0.17, H + 0.012, -0.08], [0.18, H + 0.012, 0.1], 0.009, 0.006, STICK, 8);
      k.stick([-0.15, H + 0.024, 0.11], [0.19, H + 0.024, -0.06], 0.009, 0.006, STICK, 8);
    } else {
      k.stick([-0.2, H + 0.3, 0.08], [-0.04, H + 0.06, -0.02], 0.009, 0.006, STICK, 8);
      k.stick([0.2, H + 0.18, 0.1], [0.05, H + 0.02, 0.01], 0.009, 0.006, STICK, 8);
      k.ball(0.012, STICK, [0.05, H + 0.02, 0.01]);
    }
    return k.done();
  },

  /** a grenadier's calfskin knapsack with the rolled greatcoat; (1) the flap back, the white gaiters and gloves of full dress on it */
  'pokl-pack': (s) => {
    const k = new Kit(), W = 0.4, D = 0.32, T = 0.13;
    /* the body lying on its back: calfskin with the hair on, the lighter patches of the hide */
    k.bevel(W, T, D, 0.02, CALF, [0, T / 2, 0]);
    for (let i = 0; i < 7; i++) k.put(new THREE.CircleGeometry(0.035 + (i % 3) * 0.014, 9).scale(1.5, 1, 1).rotateX(-Math.PI / 2), CALF_LIGHT, [-0.14 + (i * 0.047) % 0.28, T + 0.0012, -0.11 + ((i * 41) % 19) * 0.012], [0, i * 0.9, 0]);
    for (let i = 0; i < 3; i++) k.put(new THREE.CircleGeometry(0.018 + (i % 2) * 0.008, 9).scale(1.7, 0.8, 1), CALF_LIGHT, [-0.12 + i * 0.13, T * (0.4 + (i % 2) * 0.25), -D / 2 - 0.0012], [0, Math.PI, 0]);
    /* the white straps over the body, the buckles */
    for (const x of [-0.12, 0.12]) {
      k.box(0.03, 0.004, D + 0.004, BUFF, [x, T + 0.002, 0]);
      k.box(0.034, 0.012, 0.004, BRASS, [x, T * 0.7, -D / 2 - 0.003]);
    }
    /* the greatcoat rolled and strapped along the top edge */
    k.cyl(0.055, 0.055, W + 0.06, COAT, [0, T + 0.05, -D / 2 + 0.04], [0, 0, Math.PI / 2], 16);
    for (const x of [-0.15, 0, 0.15]) k.cyl(0.058, 0.058, 0.02, BUFF, [x, T + 0.05, -D / 2 + 0.04], [0, 0, Math.PI / 2], 16);
    if (s) {
      /* the flap thrown back towards +z; on the hide, the white gaiters folded and the white gloves */
      k.box(W - 0.01, 0.008, 0.22, CALF, [0, 0.004, D / 2 + 0.11]);
      k.box(0.12, 0.02, 0.26, WHITE, [-0.08, T + 0.012, 0.02], [0, 0.08, 0]);
      for (let i = 0; i < 7; i++) k.ball(0.006, 0xd8d2c2, [-0.12, T + 0.024, -0.09 + i * 0.03]);
      k.box(0.11, 0.02, 0.24, WHITE, [0.06, T + 0.03, 0.03], [0, -0.06, 0]);
      for (const z of [0.08, 0.14]) {
        k.box(0.09, 0.012, 0.05, WHITE, [0.1, T + 0.05, z], [0, 0.3, 0]);
        for (let f = 0; f < 4; f++) k.box(0.012, 0.01, 0.045, WHITE, [0.07 + f * 0.016, T + 0.05, z + 0.045], [0, 0.3, 0]);
      }
    } else {
      /* the flap closed over the front: a darker leather edge with its strap tab */
      k.box(W + 0.004, 0.004, 0.03, 0x4a2c1a, [0, T + 0.002, D / 2 - 0.012]);
      k.box(0.05, 0.004, 0.06, 0x4a2c1a, [0, T + 0.003, D / 2 - 0.04]);
    }
    return k.done();
  },

  /** B-54: an iron spade by a heap of fresh earth; (1) driven into the heap, more earth on it */
  'pokl-spade': (s) => {
    const k = new Kit();
    let seed = 13;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    /* the heap: a low mound of clods, the turned turf at its edge */
    const heap = (cx: number, cz: number, r: number, h: number, n: number) => {
      k.put(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, h, r * 0.8), EARTH, [cx, 0, cz]);
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, d = r * (0.3 + rnd() * 0.85), q = 0.025 + rnd() * 0.035;
        /* half sunk in the heap's skin, so they read as clods and not as spines */
        const y = Math.max(q * 0.45, h * Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))) - q * 0.25);
        k.put(new THREE.SphereGeometry(1, 7, 4).scale(q, q * 0.45, q * 0.85), rnd() < 0.6 ? EARTH_DARK : EARTH, [cx + Math.cos(a) * d, y, cz + Math.sin(a) * d * 0.8], [0, rnd() * 3, 0]);
      }
      for (let i = 0; i < 4; i++) {
        const a = 0.6 + i * 1.5 + rnd() * 0.4;
        k.box(0.12 + rnd() * 0.06, 0.04, 0.1, TURF, [cx + Math.cos(a) * r * 1.02, 0.04, cz + Math.sin(a) * r * 0.82], [0.2, a, 0.1]);
      }
    };
    /* the spade: a dished iron blade, its socket and the straight handle */
    const spade = (g: Kit) => {
      g.box(0.2, 0.004, 0.26, IRON_BLADE, [0, 0, -0.13]);
      for (const x of [-1, 1]) g.box(0.006, 0.02, 0.26, IRON_BLADE, [x * 0.098, 0.008, -0.13]);
      g.box(0.2, 0.004, 0.012, 0x8a8478, [0, 0.0005, -0.262]);
      g.cyl(0.022, 0.03, 0.12, IRON_BLADE, [0, 0.012, 0.05], [Math.PI / 2, 0, 0], 12);
      g.cyl(0.018, 0.018, 1.1, HANDLE, [0, 0.012, 0.66], [Math.PI / 2, 0, 0], 12);
      g.ball(0.022, HANDLE, [0, 0.012, 1.21], 0.9);
    };
    if (!s) {
      heap(0.3, -0.05, 0.36, 0.2, 18);
      k.group(spade, [-0.18, 0.02, -0.25], [0, 0.3, 0]);
      return k.done();
    }
    /* driven into a bigger heap at a slant: the blade hidden in the earth, the handle up */
    heap(0.3, -0.05, 0.48, 0.32, 30);
    k.group(spade, [0.3, 0.25, -0.02], [-1.05, 0, 0]);
    return k.done();
  },

  /** B-54: a gabion of wicker on its stakes, earth a third of the way up; (1) filled to the brim */
  'pokl-gabion': (s) => {
    const k = new Kit(), R = 0.3, H = 0.86;
    /* the ten stakes, their sharpened ends through the bottom and their heads above the weave */
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R;
      k.stick([x, 0.0, z], [x, H + 0.07, z], 0.013, 0.012, STAKE, 6);
    }
    /* the weave: bands of withies round the stakes, two tones in turn, a little in and out */
    for (let j = 0; j < 13; j++) {
      const y = 0.03 + j * 0.064, r = R + (j % 2 ? 0.006 : -0.002);
      k.arc(r, 0.019, j % 2 ? WICKER : WICKER_DARK, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 30);
    }
    /* the inside wall, so the basket reads as hollow from above */
    k.put(new THREE.CylinderGeometry(R - 0.016, R - 0.016, H - 0.02, 24, 1, true).scale(-1, 1, 1), WICKER_DARK, [0, (H - 0.02) / 2, 0]);
    /* the earth inside: a third of the way up, or heaped over the brim */
    const fill = s ? H - 0.02 : 0.3;
    k.cyl(R - 0.012, R - 0.012, 0.02, EARTH, [0, fill, 0], undefined, 24);
    if (s) {
      k.put(new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(R - 0.02, 0.09, R - 0.02), EARTH, [0, fill + 0.008, 0]);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.3;
        k.put(new THREE.SphereGeometry(1, 6, 4).scale(0.03, 0.02, 0.026), EARTH_DARK, [Math.cos(a) * 0.14, fill + 0.07, Math.sin(a) * 0.14]);
      }
    }
    /* withies cut for the next band, lying at its foot */
    for (let i = 0; i < 4; i++) k.stick([0.36, 0.008 + i * 0.012, -0.32 + i * 0.03], [-0.3, 0.008 + i * 0.012, -0.42 - i * 0.02], 0.006, 0.004, WICKER, 5);
    return k.done();
  },
};

export const FEEL_POKLONNAYA: Record<string, Feel> = {
  'pokl-spyglass': 'metal', 'pokl-plan': 'paper', 'pokl-gun': 'metal', 'pokl-musket': 'wood', 'pokl-musket-stand': 'wood', 'pokl-faisceaux': 'wood', 'pokl-bearskin': 'cloth',
  'pokl-sketchbook': 'paper', 'pokl-watch': 'metal', 'pokl-drum': 'wood', 'pokl-pack': 'cloth', 'pokl-spade': 'metal', 'pokl-gabion': 'wood',
};
