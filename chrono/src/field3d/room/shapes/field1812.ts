/* field3d/room/shapes/field1812.ts — the things of the grounds of 1812 (the cartridge's `fieldThings`, schema 2.7): what a walker
   finds on the field of Borodino, takes up and turns in the hand. Each is a scheme built to the measures its record on the
   cartridge's shelf gives (data/research/v82/field_things_1812.json names the edition and the page); what the record does not
   measure — the furniture of a stock, the length of a shaft, the look of a canister — is ours, and the thing's card says so.

   - field-musket: the Russian infantry musket of 1808 lying on its left side, lock up. The barrel 3 ft 8 in 9½ lines (1,142 m:
     В. Г. Фёдоров, прилож. № 2, с. 349); the whole length is not in the table — a scheme. (1) the bayonet fixed: 14 in 8½ lines
     from the socket (0,377 m), the socket 2 in 6⅔ lines (0,068 m).
   - field-bayonet: that bayonet alone: the socket, the elbow, the three-edged blade.
   - field-rifle: the jäger rifle with its sword-bayonet fixed, 5 ft 5,25 in in all (1,657 m), the barrel 2 ft 1,9 in (0,658 m),
     the blade 2 ft 1,25 in (0,641 m) (Фёдоров, с. 348).
   - field-tesak: the infantry tesak of 1807 by the museum's piece: 913 mm in all, the blade 767 × 32 mm, slightly curved, one edge,
     one broad fuller; a brass hilt with a heart-shaped cup, a knuckle bow, a round pommel (Е. П. Петрова, кат. № 3, с. 13).
   - field-shot-12, field-shot-6: a round shot of the 12-pounder (calibre 4,76 in) and of the 6-pounder (3,76 in) by Nilus's table
     (с. 16); the shot a little under the bore — the windage is ours.
   - field-shot-4: a round shot of the French 4-pounder of Gribeauval's system: the bore about 84 mm (Musée de l'Armée, Inv. O 83;
     O 106); the windage is ours.
   - field-canister: a canister for the ½-pood unicorn (calibre 6,102 in): a tin on a wooden foot; (1) the lid off, the cast-iron
     balls in sight (Нилус, с. 20: «картечь съ чугунными пулями»). The tin is a scheme.
   - field-pike: a Don Cossack's pike: the shaft red (Висковатов, ч. 18, с. 6); its length is not in the record — a scheme.
   - field-pistol: the cavalry pistol of 1809: the barrel 10 in 5½ lines (0,268 m: Фёдоров, с. 351); the rest a scheme.
   - field-dragoon-musket: the dragoon musket of 1809, shorter than the infantry's: the barrel 3 ft 1 in 1 line (0,942 m: Фёдоров,
     с. 350); the whole length a scheme. (1) its bayonet fixed, the same 14 in 8½ lines.
   - field-palash: a dragoon's broadsword «прежней формы», of the time of Paul I (Висковатов, ч. 11, с. 26): the shelf's record gives
     no measure of it — the blade's length, its two edges and the brass hilt with its bow are a scheme, and the card says so.
   - field-pouch: a grenadier's pouch by the regulation of 14 July 1808, lying on its back: black glossy leather, the lid 5¾ vershoks
     long at the top and 4¼ wide in the middle (25,6 × 18,9 cm), on it the brass grenade of three flames (Висковатов, ч. 10, с. 211).
     The box under the lid and the white belt are a scheme: the page says nothing of them.
   - field-sabre: the sabre of the Klingenthal works kept in the Moscow Kremlin Museums (Ор-4539): in its scabbard 105 cm in all;
     (1) drawn — 102 cm, the blade 88 × 3,5 cm — with the scabbard of 92 cm beside it. Steel, wood, iron by the record; the hilt's
     form and the blade's curve are not in it — a scheme.
   - field-map: the plan of the battle folded in four, as a sheet is carried; (1) spread: the sheet of N. D. Neelov's «План
     Бородинскаго сраженія» (1839), 10,2 × 8,6 km of land in its frame, with the villages, the works, the Kolocha and the New
     Smolensk road where the cartridge's ground has them inside that frame (the plan's tie: ±68 m). The drawing is a scheme of
     the sheet, not its facsimile: the scan is not in the build.
   - field-map-1812: the French survey of the field of 1812 (Pressat, Chevrier, Regnault) folded in four; (1) spread: the land it
     surveyed, about 6,4 × 6,2 km as the package ties it, with its woods in green where the survey's own cells have them
     (MAP_1812_WOODS: the share of wood in each of 22 × 20 parts of the sheet's box, from docs/img/relief/field/
     borodino-plan1812.json `survey`). A scheme of what the package holds of the sheet — its woods — not its facsimile. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const WALNUT = 0x6a4428, STEEL = 0x8d9296, STEEL_DARK = 0x4a4c4e, IRON = 0x2f2c2a, IRON_WORN = 0x4a3f38, BRASS = 0xc2a052, BRASS_DARK = 0x8a6e34;
const SCABBARD = 0x62676c, BUFF = 0xe2dccc, TIN = 0x9a9c98, TIN_DARK = 0x6e706c, WOOD = 0x8a6a48, RED = 0xa8302a, LEATHER = 0x3a2416;
type V3 = [number, number, number];

/** A long arm lying on its left side, lock up: the stock's outline drawn in the plane of the ground, `L` from butt to muzzle and
 *  `B` of it the barrel. The butt is at −x, the muzzle at +x. Returns the muzzle's place. */
function longarm(k: Kit, L: number, B: number): { muzzle: V3; mid: number; T: number } {
  const T = 0.044, mid = T / 2, s = L / 1.52, x0 = -L / 2, xm = L / 2, xb = xm - B;
  const p = new THREE.Shape();
  /* the stock: butt, wrist, the swell at the lock, the fore-end running under the barrel almost to the muzzle */
  const prof: [number, number][] = [[x0, 0], [x0 + 0.3 * s, 0.03], [xb + 0.06, 0.012], [xm - 0.1, 0.01], [xm - 0.1, 0.032], [xb + 0.19, 0.042], [xb + 0.04, 0.062], [xb - 0.08, 0.07], [x0, 0.14]];
  p.moveTo(prof[0]![0], prof[0]![1]);
  for (const [x, z] of prof.slice(1)) p.lineTo(x, z);
  p.lineTo(prof[0]![0], prof[0]![1]);
  k.put(new THREE.ExtrudeGeometry(p, { depth: T - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2), WALNUT, [0, T - 0.004, 0]);
  /* the barrel; three bands; the ramrod under it; the butt plate */
  k.stick([xb, mid, 0.004], [xm, mid, 0.004], 0.0158, 0.0125, STEEL, 14);
  for (const f of [0.38, 0.65, 0.9]) k.box(0.018, T + 0.008, 0.046, STEEL_DARK, [xb + B * f, mid, 0.016]);
  k.stick([xb + 0.16, mid, 0.026], [xm - 0.01, mid, 0.02], 0.0042, 0.0042, STEEL_DARK, 6);
  k.box(0.006, T + 0.004, 0.142, STEEL_DARK, [x0 - 0.003, mid, 0.069]);
  /* the lock facing up: its plate, the cock, the steel; the guard and the trigger under the wrist */
  k.box(0.16, 0.005, 0.032, STEEL_DARK, [xb, T + 0.002, 0.022]);
  k.box(0.014, 0.034, 0.012, STEEL_DARK, [xb - 0.05, T + 0.018, 0.012], [0, 0, 0.5]);
  k.box(0.022, 0.028, 0.008, STEEL, [xb + 0.025, T + 0.016, 0.004]);
  k.arc(0.036, 0.0032, STEEL_DARK, [xb + 0.07, mid, 0.06], [Math.PI / 2, 0, 0], Math.PI, 5, 14);
  return { muzzle: [xm, mid, 0.004], mid, T };
}
/** a socket bayonet on a muzzle at `m`: the socket over the barrel, the elbow, the three-edged blade of `len` */
function bayonet(k: Kit, m: V3, len: number, socket = 0.068) {
  k.cyl(0.0175, 0.0175, socket, STEEL, [m[0] - socket / 2 + 0.01, m[1], m[2]], [0, 0, Math.PI / 2], 12);
  k.rod([m[0] + 0.012, m[1], m[2]], [m[0] + 0.03, m[1], m[2] - 0.034], 0.008, STEEL);
  k.stick([m[0] + 0.03, m[1], m[2] - 0.034], [m[0] + 0.03 + len, m[1], m[2] - 0.034], 0.0125, 0.0008, STEEL, 3);
}

/* Neelov's sheet as the ground has it: each place as a share of the sheet's width (east) and height (south) from its middle —
   the cartridge's features inside the plan's frame (docs/img/relief/field/borodino-plan1812.json `frame`) */
const MAP_W = 0.62, MAP_D = 0.52, PAPER = 0xe9dfc6, PAPER_EDGE = 0xcdbf9c, INK = 0x2b2622, INK_RED = 0x8c3a2a, INK_BLUE = 0x4f6f8f;
const MAP_VILLAGES: [number, number][] = [[-0.004, -0.099], [0.067, 0.089], [-0.119, 0.145], [0.046, 0.314], [-0.167, 0.214], [0.181, -0.067]];
const MAP_WORKS: [number, number][] = [[-0.116, 0.192], [0.036, 0.132], [0.029, -0.001], [0.035, 0.163], [0.047, 0.139], [0.108, -0.139]];
/* the New Smolensk road through Borodino and Gorki, and the Kolocha from the south-west to the north-east: schemes of their run */
const MAP_ROAD: [number, number][] = [[-0.5, -0.02], [-0.2, -0.07], [-0.004, -0.099], [0.108, -0.139], [0.3, -0.19], [0.5, -0.22]];
const MAP_RIVER: [number, number][] = [[-0.5, 0.2], [-0.3, 0.08], [-0.12, -0.03], [-0.004, -0.085], [0.12, -0.2], [0.28, -0.33], [0.42, -0.5]];

/* the woods of the French sheet of 1812, north up: '#' — wood over half of the part, '+' — over a fifth */
export const MAP_1812_WOODS: readonly string[] = [
  '.............#++......', '....+#.......++#..###.', '++.+#++.......++.###..', '....##......+..#+##...', '....+.+...++...++++...',
  '..+..+...+..+.....+...', '.#..+...#++......#+.+.', '.#.....#+.......+#....', '.+..++++....+...+.....', '..++++++......+.#.....',
  '......+.........+.....', '.......+.+......#+....', '.......+...+.+...+#+##', '.....+.++.+#...+######', '.....++#####.+.#######',
  '.....+################', '....##################', '...#####+...##########', '.######+....##########', '.+######+...++++++....',
];
const WOOD_INK = 0x3f6b3a, WOOD_INK_PALE = 0x86a47c;

export const SHAPES_FIELD1812: Record<string, Shape> = {
  'field-map-1812': (s) => {
    const k = new Kit(), W = 0.54, D = 0.52;
    if (!s) {
      k.box(W / 2, 0.012, D / 2, PAPER, [0, 0.006, 0]);
      k.box(W / 2 - 0.006, 0.0006, 0.002, PAPER_EDGE, [0, 0.0124, 0]).box(0.002, 0.0006, D / 2 - 0.006, PAPER_EDGE, [0, 0.0124, 0]);
      /* a spot of the sheet's green on the packet tells it from the other map */
      k.box(0.05, 0.0006, 0.03, WOOD_INK, [W / 4 - 0.05, 0.0124, D / 4 - 0.04]);
      return k.done();
    }
    const top = 0.0034, inW = W - 0.06, inD = D - 0.06, cols = MAP_1812_WOODS[0]!.length, rows = MAP_1812_WOODS.length, cw = inW / cols, cd = inD / rows;
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.03, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.015]).box(W - 0.03, 0.0005, 0.002, INK, [0, top, D / 2 - 0.015]);
    k.box(0.002, 0.0005, D - 0.03, INK, [-W / 2 + 0.015, top, 0]).box(0.002, 0.0005, D - 0.03, INK, [W / 2 - 0.015, top, 0]);
    /* the woods: a run of like parts in a row is one stroke of the brush */
    MAP_1812_WOODS.forEach((row, r) => {
      for (let c = 0; c < cols;) {
        const ch = row[c]!;
        let e = c + 1;
        while (e < cols && row[e] === ch) e++;
        if (ch !== '.') k.box((e - c) * cw, 0.0005, cd * 0.92, ch === '#' ? WOOD_INK : WOOD_INK_PALE, [-inW / 2 + ((c + e) / 2) * cw, top, -inD / 2 + (r + 0.5) * cd]);
        c = e;
      }
    });
    return k.done();
  },
  'field-map': (s) => {
    const k = new Kit();
    if (!s) {
      /* folded in four: a packet of paper, its edges a little darker */
      k.box(MAP_W / 2, 0.012, MAP_D / 2, PAPER, [0, 0.006, 0]);
      k.box(MAP_W / 2 - 0.006, 0.0006, 0.002, PAPER_EDGE, [0, 0.0124, 0]).box(0.002, 0.0006, MAP_D / 2 - 0.006, PAPER_EDGE, [0, 0.0124, 0]);
      return k.done();
    }
    const top = 0.0034, at = (p: [number, number]): [number, number] => [p[0] * (MAP_W - 0.05), p[1] * (MAP_D - 0.05)];
    k.box(MAP_W, 0.003, MAP_D, PAPER, [0, 0.0015, 0]);
    /* the frame of the sheet */
    k.box(MAP_W - 0.03, 0.0005, 0.002, INK, [0, top, -MAP_D / 2 + 0.015]).box(MAP_W - 0.03, 0.0005, 0.002, INK, [0, top, MAP_D / 2 - 0.015]);
    k.box(0.002, 0.0005, MAP_D - 0.03, INK, [-MAP_W / 2 + 0.015, top, 0]).box(0.002, 0.0005, MAP_D - 0.03, INK, [MAP_W / 2 - 0.015, top, 0]);
    const line = (pts: [number, number][], colour: number, wide: number): void => {
      for (let i = 1; i < pts.length; i++) {
        const a = at(pts[i - 1]!), b = at(pts[i]!), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
        k.box(len + wide, 0.0005, wide, colour, [(a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2], [0, -Math.atan2(dz, dx), 0]);
      }
    };
    line(MAP_RIVER, INK_BLUE, 0.004); line(MAP_ROAD, INK, 0.0022);
    for (const v of MAP_VILLAGES) { const p = at(v); k.box(0.012, 0.0006, 0.008, INK, [p[0], top, p[1]]); }
    /* the works: a red tick open to the rear, as a plan draws a flèche */
    for (const w of MAP_WORKS) { const p = at(w); k.box(0.011, 0.0007, 0.0024, INK_RED, [p[0] - 0.004, top, p[1]], [0, 0.6, 0]).box(0.011, 0.0007, 0.0024, INK_RED, [p[0] + 0.004, top, p[1]], [0, -0.6, 0]); }
    return k.done();
  },
  'field-musket': (s) => {
    const k = new Kit(), a = longarm(k, 1.46, 1.142);
    /* the sling, white leather, from the middle band to the butt */
    k.rod([a.muzzle[0] - 0.42, a.mid, 0.04], [-0.1, a.mid, 0.108], 0.009, BUFF).rod([-0.1, a.mid, 0.108], [-0.56, a.mid, 0.1], 0.009, BUFF);
    if (s) bayonet(k, a.muzzle, 0.377);
    return k.done();
  },

  'field-dragoon-musket': (s) => {
    const k = new Kit(), a = longarm(k, 1.27, 0.942);
    k.rod([a.muzzle[0] - 0.36, a.mid, 0.04], [-0.08, a.mid, 0.104], 0.009, BUFF).rod([-0.08, a.mid, 0.104], [-0.48, a.mid, 0.098], 0.009, BUFF);
    if (s) bayonet(k, a.muzzle, 0.377);
    return k.done();
  },

  'field-sabre': (s) => {
    const k = new Kit(), y = 0.022, L = 0.88, bow = 0.05;
    /* a curve drawn flat on the ground from the guard at x = 0 to the point: the back of the blade, the edge towards +z */
    const back = (u: number, len: number): [number, number] => [u * len, -bow * Math.sin(Math.PI * u * 0.92) * (len / L)];
    const strip = (len: number, w0: number, w1: number, thick: number, color: number, at: [number, number, number]) => {
      const p = new THREE.Shape(), n = 14;
      p.moveTo(...back(0, len));
      for (let i = 1; i <= n; i++) p.lineTo(...back(i / n, len));
      for (let i = n; i >= 0; i--) { const [x, z] = back(i / n, len); p.lineTo(x, z + w0 + (w1 - w0) * (i / n)); }
      k.put(new THREE.ExtrudeGeometry(p, { depth: thick, bevelEnabled: false }).rotateX(Math.PI / 2), color, at);
    };
    /* the hilt: a wooden grip, an iron stirrup guard with its bow to the pommel */
    k.cyl(0.013, 0.015, 0.11, WALNUT, [-0.065, y, 0.012], [0, 0, Math.PI / 2], 10);
    k.ball(0.017, STEEL_DARK, [-0.125, y, 0.012], 0.9);
    k.box(0.012, 0.022, 0.085, STEEL_DARK, [-0.006, y, 0.02]);
    k.arc(0.06, 0.0035, STEEL_DARK, [-0.066, y, 0.03], [Math.PI / 2, 0, 0], Math.PI, 6, 16);
    if (s) {
      /* drawn: the blade bare, 88 × 3,5 cm, tapering to its point; the scabbard lies beside it */
      strip(L, 0.035, 0.004, 0.005, STEEL, [0, y + 0.0025, 0]);
      strip(0.92, 0.042, 0.03, 0.012, SCABBARD, [0.02, 0.012, 0.16]);
      for (const u of [0.06, 0.34]) { const [x, z] = back(u, 0.92); k.ring(0.012, 0.0025, STEEL, [0.02 + x, 0.02, 0.16 + z - 0.006], [Math.PI / 2, 0, 0]); }
    } else {
      /* in its scabbard: 105 cm from the pommel to the scabbard's shoe; two rings for the slings */
      strip(0.92, 0.042, 0.03, 0.014, SCABBARD, [0, y + 0.007, -0.003]);
      for (const u of [0.06, 0.34]) { const [x, z] = back(u, 0.92); k.ring(0.012, 0.0025, STEEL, [x, y + 0.006, z - 0.01], [Math.PI / 2, 0, 0]); }
    }
    return k.done();
  },

  'field-palash': () => {
    const k = new Kit(), y = 0.02, L = 0.9;
    /* the blade, flat on the ground: straight, a fuller down its middle, the point cut in at both edges */
    const blade = new THREE.Shape();
    blade.moveTo(0, -0.017); blade.lineTo(L - 0.07, -0.015); blade.lineTo(L, 0); blade.lineTo(L - 0.07, 0.015); blade.lineTo(0, 0.017); blade.lineTo(0, -0.017);
    k.put(new THREE.ExtrudeGeometry(blade, { depth: 0.005, bevelEnabled: false }).rotateX(Math.PI / 2), STEEL, [0, y + 0.0025, 0]);
    k.flat(L * 0.7, 0.008, STEEL_DARK, [L * 0.38, y + 0.0028, 0]);
    /* the hilt: a grip bound in leather, a brass cross with its shell, the bow up to the pommel */
    k.cyl(0.013, 0.015, 0.11, LEATHER, [-0.065, y, 0], [0, 0, Math.PI / 2], 10);
    k.ball(0.018, BRASS, [-0.128, y, 0], 0.9);
    k.box(0.012, 0.024, 0.1, BRASS, [-0.006, y, 0]);
    k.put(new THREE.CylinderGeometry(0.034, 0.034, 0.005, 14).rotateZ(Math.PI / 2).scale(1, 0.55, 1), BRASS_DARK, [-0.014, y, 0.03]);
    k.arc(0.062, 0.0035, BRASS, [-0.068, y, 0.022], [Math.PI / 2, 0, 0], Math.PI, 6, 16);
    return k.done();
  },

  'field-pouch': () => {
    const k = new Kit(), W = 0.256, H = 0.189, BLACK = 0x17181a, GLOSS = 0x2c2e33;
    /* the box, lying on its back; the lid over it: its upper edge the full 5¾ vershoks, its lower edge rounded in a little */
    k.box(0.23, 0.07, 0.13, BLACK, [0, 0.035, -0.02]);
    const lid = new THREE.Shape();
    lid.moveTo(-W / 2, -H / 2); lid.lineTo(W / 2, -H / 2); lid.lineTo(W / 2, H / 2 - 0.035);
    lid.quadraticCurveTo(W / 2 - 0.004, H / 2, W / 2 - 0.045, H / 2); lid.lineTo(-W / 2 + 0.045, H / 2);
    lid.quadraticCurveTo(-W / 2 + 0.004, H / 2, -W / 2, H / 2 - 0.035); lid.lineTo(-W / 2, -H / 2);
    k.put(new THREE.ExtrudeGeometry(lid, { depth: 0.006, bevelEnabled: false }).rotateX(Math.PI / 2), GLOSS, [0, 0.078, 0.01]);
    /* the brass grenade of three flames: the ball, and the flames rising towards the lid's upper edge */
    k.ball(0.019, BRASS, [0, 0.082, 0.028], 0.45);
    for (const [dx, len] of [[-0.02, 0.034], [0, 0.046], [0.02, 0.034]] as const) k.stick([dx * 0.4, 0.082, 0.016], [dx, 0.082, 0.016 - len], 0.007, 0.001, BRASS, 5);
    /* the belt it hung on, whitened: two ends from the box's corners */
    k.box(0.05, 0.004, 0.2, BUFF, [-0.09, 0.004, -0.17], [0, 0.25, 0]).box(0.05, 0.004, 0.2, BUFF, [0.09, 0.004, -0.17], [0, -0.25, 0]);
    return k.done();
  },

  'field-bayonet': () => {
    const k = new Kit(), y = 0.0175;
    /* lying on the ground: the socket with its slot, the elbow, the blade's three edges tapering to the point */
    k.cyl(0.0175, 0.0175, 0.068, STEEL, [-0.19, y, 0], [0, 0, Math.PI / 2], 14);
    k.box(0.03, 0.004, 0.006, STEEL_DARK, [-0.2, y * 2, 0]);
    k.rod([-0.156, y, 0], [-0.14, y, -0.034], 0.009, STEEL);
    k.stick([-0.14, 0.0125, -0.034], [0.237, 0.004, -0.034], 0.0125, 0.0008, STEEL, 3);
    return k.done();
  },

  'field-rifle': () => {
    const k = new Kit(), a = longarm(k, 1.03, 0.658);
    /* the sword-bayonet fixed at the muzzle's side: a brass grip against the barrel, a straight blade — 1,657 m in all */
    const x = a.muzzle[0] - 0.014, z = -0.026;
    k.box(0.1, 0.022, 0.018, BRASS, [x - 0.05, a.mid, z]);
    k.box(0.012, 0.03, 0.05, BRASS_DARK, [x, a.mid, z + 0.006]);
    const blade = new THREE.Shape();
    blade.moveTo(0, -0.013); blade.lineTo(0.56, -0.013); blade.lineTo(0.641, 0); blade.lineTo(0.56, 0.013); blade.lineTo(0, 0.013); blade.lineTo(0, -0.013);
    k.put(new THREE.ExtrudeGeometry(blade, { depth: 0.004, bevelEnabled: false }).rotateX(Math.PI / 2), STEEL, [x, a.mid + 0.002, z]);
    return k.done();
  },

  'field-tesak': () => {
    const k = new Kit(), y = 0.03;
    /* the blade: 767 × 32 mm, a slight curve, the edge towards +z, one broad fuller; drawn flat on the ground */
    const blade = new THREE.Shape(), n = 12, L = 0.767, bow = 0.022;
    const back = (u: number): [number, number] => [u * L, -bow * Math.sin(Math.PI * u) - 0.016];
    blade.moveTo(...back(0));
    for (let i = 1; i <= n; i++) blade.lineTo(...back(i / n));
    blade.lineTo(L, -0.012);
    for (let i = n - 1; i >= 0; i--) { const [x, z] = back(i / n); blade.lineTo(x, z + 0.032 * Math.min(1, (1 - i / n) * 7 + 0.12)); }
    k.put(new THREE.ExtrudeGeometry(blade, { depth: 0.005, bevelEnabled: false }).rotateX(Math.PI / 2), STEEL, [-0.31, y + 0.0025, 0]);
    for (let i = 1; i < 9; i++) { const [x, z] = back(i / 10); k.flat(L / 10, 0.011, STEEL_DARK, [-0.31 + x, y + 0.0028, z + 0.012], [0, -Math.atan2(-bow * Math.PI * Math.cos(Math.PI * i / 10), L) , 0]); }
    /* the hilt, brass: the ribbed grip, the round pommel with its button, the heart-shaped cup and the bow up to the pommel */
    k.cyl(0.014, 0.016, 0.1, BRASS, [-0.37, y, -0.014], [0, 0, Math.PI / 2], 10);
    for (const x of [-0.4, -0.38, -0.36, -0.34]) k.ring(0.0158, 0.0016, BRASS_DARK, [x, y, -0.014], [0, Math.PI / 2, 0]);
    k.ball(0.02, BRASS, [-0.432, y, -0.014], 1.1).ball(0.006, BRASS_DARK, [-0.455, y, -0.014]);
    k.put(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 16).rotateZ(Math.PI / 2).scale(1, 1, 1.5), BRASS, [-0.314, y, -0.004]);
    k.arc(0.062, 0.004, BRASS, [-0.372, y, 0.006], [Math.PI / 2, 0, 0], Math.PI, 6, 16);
    /* it rests on its cup and on its point: the blade slopes down to the ground */
    const g = k.done().rotateZ(-0.05);
    g.computeBoundingBox();
    g.translate(0, -g.boundingBox!.min.y, 0);
    g.computeBoundingSphere();
    return g;
  },

  'field-shot-12': () => new Kit().ball(0.0585, IRON, [0, 0.0585, 0]).ball(0.012, IRON_WORN, [0.03, 0.105, 0.012], 0.3).done(),
  'field-shot-6': () => new Kit().ball(0.0465, IRON, [0, 0.0465, 0]).ball(0.01, IRON_WORN, [-0.022, 0.083, 0.01], 0.3).done(),
  'field-shot-4': () => new Kit().ball(0.0408, IRON, [0, 0.0408, 0]).ball(0.009, IRON_WORN, [0.018, 0.073, -0.012], 0.3).done(),

  'field-canister': (s) => {
    const k = new Kit(), R = 0.074, H = 0.19;
    /* the wooden foot the charge is tied to, the tin above it with its soldered seam and two bands */
    k.cyl(R, R, 0.03, WOOD, [0, 0.015, 0], undefined, 22);
    k.cyl(R, R, H, TIN, [0, 0.03 + H / 2, 0], undefined, 22);
    for (const y of [0.05, 0.03 + H - 0.02]) k.ring(R + 0.001, 0.0025, TIN_DARK, [0, y, 0], [Math.PI / 2, 0, 0]);
    k.box(0.004, H, 0.004, TIN_DARK, [0, 0.03 + H / 2, R]);
    if (s) {
      /* opened: the lid lies beside it, and the top layer of cast-iron balls is in sight */
      k.cyl(R, R, 0.006, TIN_DARK, [0.2, 0.003, 0.04], undefined, 22);
      k.ball(0.021, IRON, [0, 0.03 + H - 0.006, 0]);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.ball(0.021, i % 2 ? IRON : IRON_WORN, [Math.cos(a) * 0.046, 0.03 + H - 0.008, Math.sin(a) * 0.046]); }
    } else k.cyl(R + 0.001, R + 0.001, 0.008, TIN_DARK, [0, 0.03 + H + 0.004, 0], undefined, 22);
    return k.done();
  },

  'field-pike': () => {
    const k = new Kit(), y = 0.016, L = 2.9;
    /* the red shaft; a narrow steel point with its socket; a leather loop for the arm at the middle, an iron shoe at the foot */
    k.stick([-L / 2, y, 0], [L / 2 - 0.2, y, 0], 0.016, 0.014, RED, 10);
    k.stick([L / 2 - 0.2, y, 0], [L / 2 - 0.08, y, 0], 0.013, 0.009, STEEL_DARK, 8);
    k.stick([L / 2 - 0.08, y, 0], [L / 2, y, 0], 0.012, 0.0006, STEEL, 4);
    k.arc(0.05, 0.004, LEATHER, [-0.1, y, 0.05], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 16);
    k.stick([-L / 2 - 0.05, y, 0], [-L / 2, y, 0], 0.008, 0.016, STEEL_DARK, 8);
    return k.done();
  },

  'field-pistol': () => {
    const k = new Kit(), T = 0.036, mid = T / 2;
    /* lying on its left side, lock up: the stock with its drooping grip and brass butt cap, the barrel 0,268 m, the lock, the guard */
    const p = new THREE.Shape();
    const prof: [number, number][] = [[-0.21, 0.11], [-0.17, 0.125], [-0.1, 0.05], [-0.05, 0.036], [0.19, 0.03], [0.19, 0.012], [-0.07, 0.004], [-0.12, 0.012], [-0.2, 0.085]];
    p.moveTo(prof[0]![0], prof[0]![1]);
    for (const [x, z] of prof.slice(1)) p.lineTo(x, z);
    p.lineTo(prof[0]![0], prof[0]![1]);
    k.put(new THREE.ExtrudeGeometry(p, { depth: T - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2), WALNUT, [0, T - 0.004, 0]);
    k.stick([-0.058, mid, 0.008], [0.21, mid, 0.008], 0.0135, 0.0115, STEEL, 12);
    k.ball(0.024, BRASS, [-0.19, mid, 0.118], 0.8);
    k.box(0.1, 0.005, 0.028, STEEL_DARK, [-0.06, T + 0.002, 0.02]);
    k.box(0.012, 0.028, 0.01, STEEL_DARK, [-0.1, T + 0.015, 0.012], [0, 0, 0.5]);
    k.box(0.018, 0.022, 0.007, STEEL, [-0.04, T + 0.013, 0.006]);
    k.arc(0.028, 0.003, BRASS_DARK, [-0.06, mid, 0.05], [Math.PI / 2, 0, 0], Math.PI, 5, 14);
    k.stick([-0.02, mid, 0.034], [0.19, mid, 0.03], 0.0036, 0.0036, WOOD, 6);
    return k.done();
  },
};

export const FEEL_FIELD1812: Record<string, Feel> = {
  'field-map': 'paper', 'field-map-1812': 'paper',
  'field-musket': 'wood', 'field-bayonet': 'metal', 'field-rifle': 'wood', 'field-tesak': 'metal', 'field-shot-12': 'metal', 'field-shot-6': 'metal',
  'field-canister': 'metal', 'field-pike': 'wood', 'field-pistol': 'wood', 'field-dragoon-musket': 'wood', 'field-sabre': 'metal', 'field-pouch': 'cloth', 'field-shot-4': 'metal', 'field-palash': 'metal',
};
