/* field3d/room/shapes/novgorod.ts — things one takes into the hand for the scene: Великий Новгород, Торговая сторона, 1270. Built with
   the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by shapes/index.ts.

   What the shapes rest on (the scene's own sources, data/research/v67/novgorod.md): the birch-bark letters are sheets 15–40 cm long and
   2–8 cm wide, the letters scratched on the inner, darker side (Зализняк, ДНД², с. 16–17); the stylus is a bent bone rod, pointed below
   and polished, with a hole at the top for hanging at the belt (НГБ I, с. 8). The seal, the ingot, the scales and the board with the
   route are drawn after the common type of their kind: no measured drawing was read, the scene says so for each. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const BARK_OUT = 0xece6d8, BARK_IN = 0xb3825a, SCRATCH = 0x5d3c24, LENTICEL = 0x3d3631;
const BONE = 0xdccfb0, BONE_DARK = 0xb9a888, LEAD = 0x7d8285, LEAD_DARK = 0x5d6164, CORD = 0x7a5c3a;
const SILVER = 0xc9c4b8, SILVER_DARK = 0x9d978a, OAK = 0x6d4c2e, PINE = 0xb08654, PINE_DARK = 0x8a6438, IRON = 0x34312d;
const PARCHMENT = 0xe4d5b2, INK = 0x2e2720, RIVER = 0x3f6f94, SEA = 0x9fb9c2, RED = 0xa3311f, GOLD = 0xd4af37, BRASS = 0xb5934a;

/** a fixed scatter in [0, 1): the same numbers on every build */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** A birch-bark letter: rolled (as it lay in the ground and as it was carried), or opened flat with its scratched lines. The sheet is
 *  given by its length and width; `torn` cuts the right end raggedly (a fragment), `lines` and `seed` make its rows of scratched
 *  letters (a pattern of strokes, not the text). */
function bark(len: number, wid: number, lines: number, seed: number, torn: boolean): Shape {
  return (s) => {
    const k = new Kit();
    if (!s) {
      /* the roll: the white outer bark outside, a few dark lenticels across it, the inner side showing at the ends */
      const r = Math.max(0.011, wid * 0.22);
      k.cyl(r, r, wid, BARK_OUT, [0, r, 0], [Math.PI / 2, 0, 0], 20);
      k.cyl(r * 0.62, r * 0.62, wid + 0.001, BARK_IN, [0, r, 0], [Math.PI / 2, 0, 0], 16);
      for (let i = 0; i < 9; i++) {
        const a = hash(seed + i) * Math.PI * 2, z = (hash(seed + 40 + i) - 0.5) * wid * 0.8;
        k.box(0.0012, 0.0006, 0.006 + hash(seed + 80 + i) * 0.006, LENTICEL, [Math.cos(a) * (r + 0.0003), r + Math.sin(a) * (r + 0.0003), z], [0, 0, a]);
      }
      /* the loose outer end lying on the table */
      k.box(0.03, 0.0012, wid * 0.96, BARK_OUT, [r * 0.9 + 0.012, 0.0006, 0]);
      return k.done();
    }
    /* opened: the sheet with its inner side up, the edges trimmed, a ragged tear for a fragment */
    const segs = 8, dx = len / segs;
    for (let i = 0; i < segs; i++) {
      const x = -len / 2 + dx * (i + 0.5);
      const w = torn && i === segs - 1 ? wid * (0.55 + 0.3 * hash(seed + 3)) : torn && i === segs - 2 ? wid * 0.9 : wid;
      const warp = 0.002 * Math.sin(i * 1.7 + seed);
      k.box(dx + 0.0004, 0.0012, w, BARK_IN, [x, 0.0006 + Math.abs(warp), (wid - w) / 2 * (hash(seed + i) > 0.5 ? 1 : -1)]);
      k.box(dx + 0.0004, 0.0006, w, BARK_OUT, [x, 0.0001 + Math.abs(warp), (wid - w) / 2 * (hash(seed + i) > 0.5 ? 1 : -1)]);
    }
    /* the rows of scratched letters: short strokes, upright and slanted, as a stylus leaves them */
    const rowH = wid / (lines + 1);
    for (let l = 0; l < lines; l++) {
      const z = -wid / 2 + rowH * (l + 1), end = len / 2 - (torn ? len * 0.16 : 0.012) - (l === lines - 1 ? len * 0.3 * hash(seed + l) : 0);
      for (let x = -len / 2 + 0.012, n = 0; x < end; n++) {
        const h = rowH * 0.55, kind = Math.floor(hash(seed * 7 + l * 131 + n) * 5);
        if (kind === 0) k.box(0.0007, 0.0004, h, SCRATCH, [x, 0.0014, z]);
        else if (kind === 1) k.box(0.0007, 0.0004, h, SCRATCH, [x, 0.0014, z], [0, 0.45, 0]);
        else if (kind === 2) k.box(0.0055, 0.0004, 0.0007, SCRATCH, [x + 0.0025, 0.0014, z]).box(0.0007, 0.0004, h, SCRATCH, [x, 0.0014, z]);
        else if (kind === 3) k.box(0.0007, 0.0004, h, SCRATCH, [x, 0.0014, z]).box(0.0007, 0.0004, h, SCRATCH, [x + 0.004, 0.0014, z]).box(0.0045, 0.0004, 0.0007, SCRATCH, [x + 0.002, 0.0014, z]);
        else k.arc(h * 0.32, 0.00035, SCRATCH, [x + 0.002, 0.0014, z], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 10);
        x += kind === 3 ? 0.0085 : kind === 2 ? 0.0078 : 0.0062;
      }
    }
    return k.done();
  };
}

export const SHAPES_NOVGOROD: Record<string, Shape> = {
  /** №377: a fragment, its lower edge torn after four lines (ДНД², В 23) */
  'nov-bark-377': bark(0.24, 0.058, 4, 377, true),
  /** №351: the beginning of a letter or the second leaf of one: a short fragment of four lines (ДНД², В 20) */
  'nov-bark-351': bark(0.17, 0.05, 4, 351, true),
  /** №349: a long narrow strip of accounts, two lines kept (ДНД², В 19) */
  'nov-bark-349': bark(0.34, 0.032, 2, 349, true),

  /** the писало: a bone rod bent a little, pointed below, polished; its head a flat blade with a hole for a thong to hang it at the
   *  belt (НГБ I, с. 8), the thong through it. Laid on its side; state 1: taken up point down, as to write */
  'nov-pisalo': (s) => {
    const k = new Kit();
    const rod = (p: Kit) => {
      const pts: [number, number, number][] = [[0, 0, 0], [0.0015, 0.03, 0], [0.004, 0.065, 0], [0.0065, 0.098, 0]];
      p.stick(pts[0]!, pts[1]!, 0.0002, 0.0026, BONE, 10).stick(pts[1]!, pts[2]!, 0.0026, 0.0031, BONE, 10).stick(pts[2]!, pts[3]!, 0.0031, 0.0034, BONE, 10);
      /* the head: a flat spatula, a collar under it, a hole with the thong */
      p.box(0.012, 0.024, 0.0042, BONE, [0.0075, 0.111, 0], [0, 0, -0.07]);
      p.put(new THREE.CylinderGeometry(0.006, 0.006, 0.0042, 16, 1).rotateX(Math.PI / 2), BONE, [0.0083, 0.123, 0]);
      p.arc(0.0034, 0.0011, BONE_DARK, [0.0072, 0.099, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
      p.arc(0.0022, 0.0009, BONE_DARK, [0.0085, 0.121, 0], undefined, Math.PI * 2, 4, 12);
      /* three incised rings of ornament on the shank */
      for (const y of [0.074, 0.08, 0.086]) p.arc(0.0034, 0.0004, BONE_DARK, [0.005, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 14);
      p.arc(0.012, 0.0012, 0x5a3b22, [0.0085, 0.134, 0], undefined, Math.PI * 1.4, 4, 16);
    };
    if (!s) return k.group(rod, [-0.07, 0.0046, 0], [Math.PI / 2, Math.PI / 2, 0]).done();
    k.box(0.06, 0.006, 0.04, 0x8a6a48, [0, 0.003, 0]);
    return k.group(rod, [0, 0.006, 0], [0.12, 0, 0]).done();
  },

  /** a lead hanging seal (вислая печать): a thick disc struck on both sides, the cord through its channel; obverse a cross on steps
   *  with a beaded rim, reverse rows of an inscription (a pattern, not a reading). State 1: turned to the reverse */
  'nov-seal': (s) => {
    const k = new Kit();
    k.box(0.07, 0.006, 0.05, 0x6d4c2e, [0, 0.003, 0]);
    k.group((c) => {
      c.put(new THREE.SphereGeometry(0.016, 28, 14).scale(1, 1, 0.3), LEAD, [0, 0, 0]);
      c.arc(0.0148, 0.0012, LEAD_DARK, [0, 0, -0.0042], undefined, Math.PI * 2, 4, 36).arc(0.0148, 0.0012, LEAD_DARK, [0, 0, 0.0042], undefined, Math.PI * 2, 4, 36);
      for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; c.put(new THREE.SphereGeometry(0.0007, 6, 4), LEAD_DARK, [0.0133 * Math.cos(a), 0.0133 * Math.sin(a), -0.0046]); }
      /* the obverse: a cross with flared ends on three steps */
      c.box(0.0022, 0.016, 0.0012, LEAD_DARK, [0, 0.002, -0.0048]).box(0.011, 0.0022, 0.0012, LEAD_DARK, [0, 0.0055, -0.0048]);
      for (const [x, y, w, h] of [[0, 0.0102, 0.004, 0.0012], [0, -0.006, 0.004, 0.0012], [-0.0058, 0.0055, 0.0012, 0.004], [0.0058, 0.0055, 0.0012, 0.004]] as const)
        c.box(w, h, 0.0012, LEAD_DARK, [x, y, -0.0048]);
      for (let i = 0; i < 3; i++) c.box(0.006 + i * 0.003, 0.0012, 0.0012, LEAD_DARK, [0, -0.0073 - i * 0.0016, -0.0048]);
      /* the reverse: four rows of letters, short raised strokes */
      for (let r = 0; r < 4; r++) for (let n = 0; n < 6 - (r === 0 || r === 3 ? 1 : 0); n++) {
        const w = r === 0 || r === 3 ? 0.0168 : 0.021, x = -w / 2 + (n + 0.5) * (w / 6);
        c.box(0.0011, 0.0032, 0.0012, LEAD_DARK, [x, 0.0072 - r * 0.0048, 0.0048], [0, 0, hash(r * 11 + n) > 0.7 ? 0.5 : 0]);
      }
      /* the cord's channel and the twisted cord out of it */
      c.stick([0, 0.017, 0], [0, 0.028, 0], 0.0011, 0.0011, CORD, 6).stick([0, -0.017, 0], [0, -0.026, 0], 0.0011, 0.0011, CORD, 6);
      c.arc(0.006, 0.001, CORD, [0.004, 0.032, 0], undefined, Math.PI * 1.3, 4, 12);
    }, [0, 0.03, 0], [0, s ? Math.PI : 0, 0]);
    return k.done();
  },

  /** a silver ingot of the long Novgorod kind: a bar with a rounded, pitted top where the metal set in the mould, a flat underside;
   *  state 1: turned over, the flat face up (the shape is the common type of its kind, see the scene's note) */
  'nov-grivna': (s) => {
    const k = new Kit(), L = 0.17;
    k.box(0.22, 0.006, 0.06, 0x5a3b26, [0, 0.003, 0]);
    k.group((g) => {
      g.put(new THREE.CylinderGeometry(0.0085, 0.0085, L, 18, 6).rotateZ(Math.PI / 2).scale(1, 0.85, 1), SILVER, [0, 0, 0]);
      for (const m of [-1, 1]) g.put(new THREE.SphereGeometry(0.0085, 14, 10).scale(0.6, 0.85, 1), SILVER, [m * L / 2, 0, 0]);
      g.box(L, 0.002, 0.014, SILVER_DARK, [0, -0.0064, 0]);
      /* the pitted top and a nick cut to test the silver */
      for (let i = 0; i < 14; i++) g.ball(0.0012 + hash(i) * 0.001, SILVER_DARK, [(hash(i + 20) - 0.5) * L * 0.9, 0.0068, (hash(i + 40) - 0.5) * 0.008]);
      g.box(0.0015, 0.004, 0.012, SILVER_DARK, [0.05, 0.005, 0], [0, 0, 0.3]);
    }, [0, 0.0135, 0], [s ? Math.PI : 0, 0, 0]);
    return k.done();
  },

  /** merchant's scales: a turned post on a block, an iron beam with its pointer, two brass pans on cords; state 1: a weight set in the
   *  left pan and goods in the right, the beam level again */
  'nov-scales': (s) => {
    const k = new Kit();
    k.box(0.36, 0.05, 0.2, OAK, [0, 0.025, 0]).box(0.3, 0.012, 0.16, PINE_DARK, [0, 0.056, 0]);
    k.lathe([[0.022, 0], [0.018, 0.02], [0.014, 0.05], [0.013, 0.36], [0.017, 0.38], [0.012, 0.4]], OAK, [0, 0.062, 0]);
    const tilt = s ? 0 : 0.09, top = 0.47;
    k.box(0.34, 0.008, 0.008, IRON, [0, top, 0], [0, 0, tilt]).box(0.004, 0.05, 0.004, IRON, [0, top + 0.025, 0]);
    k.arc(0.012, 0.002, IRON, [0, top + 0.004, 0], undefined, Math.PI, 4, 12);
    for (const side of [-1, 1]) {
      const x = side * 0.165, y = top - side * tilt * 0.165;
      const pan = y - 0.21;
      for (const a of [0, 2.1, 4.2]) k.stick([x, y, 0], [x + 0.045 * Math.cos(a), pan + 0.012, 0.045 * Math.sin(a)], 0.0008, 0.0008, CORD, 4);
      k.lathe([[0.001, 0], [0.03, 0.002], [0.048, 0.012], [0.05, 0.014]], BRASS, [x, pan, 0], 0, 28);
      if (s && side < 0) k.cyl(0.012, 0.012, 0.018, 0x5a5a58, [x, pan + 0.012, 0], undefined, 16).cyl(0.007, 0.009, 0.012, 0x5a5a58, [x + 0.022, pan + 0.009, 0.01], undefined, 12);
      if (s && side > 0) k.box(0.05, 0.02, 0.035, 0xd8c79a, [x, pan + 0.016, 0]).box(0.03, 0.012, 0.025, 0x9a7a4a, [x + 0.004, pan + 0.031, 0]);
    }
    return k.done();
  },

  /** the way «из варяг в греки» drawn on a sheet of parchment nailed to a board: the Varangian sea above, the Neva, Lake Nevo, the
   *  Volkhov past Novgorod, Lake Ilmen, the Lovat, the portage, the Dnieper and the Pontic sea below, Tsargrad at its far shore (north
   *  towards −z). State 1: the way traced in red along the rivers, as the chronicle reads it */
  'nov-route': (s) => {
    const k = new Kit();
    k.bevel(0.5, 0.022, 0.72, 0.005, PINE, [0, 0.011, 0]);
    for (const z of [-0.2, 0.2]) k.box(0.5, 0.003, 0.004, PINE_DARK, [0, 0.0225, z]);
    k.box(0.44, 0.0012, 0.66, PARCHMENT, [0, 0.0226, 0]);
    for (const [x, z] of [[-0.21, -0.32], [0.21, -0.32], [-0.21, 0.32], [0.21, 0.32]] as const) k.cyl(0.004, 0.004, 0.003, IRON, [x, 0.0244, z], undefined, 8);
    const y = 0.0236;
    const blob = (x: number, z: number, rx: number, rz: number, c: number) =>
      k.put(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2).scale(rx, 1, rz), c, [x, y, z]);
    /* the seas: Varangian (Baltic) at the top left, Pontic (Black) at the bottom */
    blob(-0.15, -0.27, 0.09, 0.06, SEA); blob(0.02, 0.29, 0.17, 0.04, SEA);
    /* Lake Nevo (Ladoga), Lake Ilmen */
    blob(-0.02, -0.2, 0.05, 0.035, SEA); blob(0.0, -0.055, 0.03, 0.018, SEA);
    const line = (pts: [number, number][], w: number, c: number, yy = y + 0.0001, glow = 0) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, z0] = pts[i - 1]!, [x1, z1] = pts[i]!, dx = x1 - x0, dz = z1 - z0;
        k.put(new THREE.PlaneGeometry(Math.hypot(dx, dz) + w * 0.6, w).rotateX(-Math.PI / 2), c, [(x0 + x1) / 2, yy, (z0 + z1) / 2], [0, Math.atan2(-dz, dx), 0], glow);
      }
    };
    const neva: [number, number][] = [[-0.07, -0.205], [-0.1, -0.215], [-0.12, -0.235]];
    const volkhov: [number, number][] = [[0.0, -0.072], [0.004, -0.11], [-0.004, -0.15], [-0.01, -0.17]];
    const lovat: [number, number][] = [[0.0, -0.04], [-0.006, 0.0], [0.004, 0.04], [0.0, 0.07]];
    const dnieper: [number, number][] = [[-0.01, 0.1], [0.012, 0.14], [0.03, 0.18], [0.02, 0.22], [0.03, 0.255]];
    for (const r of [neva, volkhov, lovat, dnieper]) line(r, 0.0035, RIVER);
    /* the portage: a dashed line overland between the Lovat and the Dnieper */
    for (let i = 0; i < 4; i++) line([[0.0, 0.074 + i * 0.007], [-0.004, 0.078 + i * 0.007]], 0.002, INK);
    /* the sea way: Varangian sea to Rome and round to Tsargrad (a dotted arc along the left edge, as the chronicle says) */
    for (let i = 0; i < 16; i++) { const t = i / 15; k.box(0.003, 0.0005, 0.003, INK, [-0.19 + 0.02 * Math.sin(t * 3), y + 0.0003, -0.25 + t * 0.5]); }
    /* towns: Novgorod by the Volkhov's source, Tsargrad on the far shore; a red star for Novgorod */
    for (const [x, z] of [[0.006, -0.085], [0.1, 0.305]] as const) k.cyl(0.006, 0.006, 0.0012, s ? GOLD : INK, [x, y + 0.0004, z], undefined, 12, s ? 0.4 : 0);
    k.box(0.016, 0.0006, 0.003, RED, [0.006, y + 0.001, -0.085]).box(0.003, 0.0006, 0.016, RED, [0.006, y + 0.001, -0.085]);
    /* the title band at the top: strokes of a heading */
    for (let i = 0; i < 9; i++) k.box(0.012, 0.0004, 0.006, INK, [0.06 + i * 0.016, y + 0.0002, -0.3]);
    if (s) for (const r of [neva, volkhov, lovat, dnieper]) line(r, 0.0022, RED, y + 0.0006, 0.6);
    return k.done();
  },

  /** a short log from the pavement of the street, its end sawn to show the year rings, the bark still on it; state 1: turned end-on, a
   *  thread laid across the rings from the pith to the bark, as the dendrochronologist counts them */
  'nov-log': (s) => {
    const k = new Kit(), R = 0.11, L = 0.38;
    k.group((g) => {
      g.cyl(R, R * 0.97, L, 0x5e4630, [0, 0, 0], [0, 0, Math.PI / 2], 22);
      for (let i = 0; i < 10; i++) g.box(L * (0.5 + 0.4 * hash(i)), 0.004, 0.012, 0x4a3726, [(hash(i + 9) - 0.5) * 0.1, R * Math.cos(i * 0.63), R * Math.sin(i * 0.63)], [i * 0.63, 0, 0]);
      /* the sawn end: pale wood with the rings, wider in youth, close in age */
      g.put(new THREE.CircleGeometry(R * 0.93, 28).rotateY(-Math.PI / 2), 0xc9a774, [-L / 2 - 0.0012, 0, 0]);
      let r = 0.006;
      for (let i = 0; i < 26 && r < R * 0.9; i++) {
        g.put(new THREE.RingGeometry(r, r + 0.0011, 28).rotateY(-Math.PI / 2), 0x8f6a3c, [-L / 2 - 0.0016, 0, 0]);
        r += 0.0062 - i * 0.00017;
      }
      g.put(new THREE.CircleGeometry(0.004, 10).rotateY(-Math.PI / 2), 0x6e4a26, [-L / 2 - 0.002, 0, 0]);
      if (s) g.box(0.002, R * 0.9, 0.0015, 0xb3271c, [-L / 2 - 0.003, R * 0.45, 0], undefined, 0.4);
      /* an axe-cut notch and a peg hole: the timber was laid across the street's runners */
      g.box(0.05, 0.03, 0.05, 0x3d2c1d, [0.1, R - 0.01, 0]);
      g.cyl(0.012, 0.012, 0.02, 0x2f2216, [-0.06, R - 0.004, 0], undefined, 10);
    }, [0, R, 0], [0, s ? -Math.PI / 2 : 0, 0]);
    return k.done();
  },
};

export const FEEL_NOVGOROD: Record<string, Feel> = {
  'nov-bark-377': 'paper', 'nov-bark-351': 'paper', 'nov-bark-349': 'paper', 'nov-pisalo': 'wood', 'nov-seal': 'metal',
  'nov-grivna': 'metal', 'nov-scales': 'metal', 'nov-route': 'wood', 'nov-log': 'wood',
};
