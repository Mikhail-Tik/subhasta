/* field3d/room/shapes/kyiv.ts — things one takes into the hand for the scene: Крещение Руси, Киев 988. Built with the Kit of props.ts
   (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by shapes/index.ts.

   What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/kyiv-988.ts):
   - kyiv-encolpion: the Byzantine copper-alloy reliquary pendant cross of the 10th–11th century, The Met 2018.870.2 (10.3 × 5.6 ×
     1.6 cm), after the museum's photograph: Christ crucified in a long tunic, a figure at each end of the crossbar with a Greek line,
     two roundels and a tablet above the head, a barrel loop on a hinge; state 1 — the two halves opened on the hinge.
   - kyiv-dirham: the silver coin struck at Bukhara in 374 AH / 983–84 CE, The Met 39.40.127.61 (3.2 cm): Kufic lines in the field,
     a marginal legend between circles (the strokes are a pattern of the script, not a reading); state 1 — the reverse.
   - kyiv-sword: the 10th-century sword, The Met 55.46.1 (95.9 cm, blade 81 cm, guard 11 cm): a broad blade with a fuller, a short
     straight guard and a lobed cap of the pommel, after the photograph; state 1 — drawn and laid beside its scabbard (the scabbard
     is ours).
   - kyiv-srebrenik, kyiv-codex, kyiv-censer, kyiv-icon, kyiv-pot, kyiv-oar, kyiv-whorl: reconstructions of the type, each named in
     the scene with its basis. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

type V3 = [number, number, number];

const PATINA = 0x5f7f68, PATINA_HI = 0x8aa58c, CAVITY = 0x2a2620, LINEN = 0xd9cfb8;
const SILVER = 0xc2bdb2, SILVER_LO = 0x9d978b, OAK = 0x6a4a2c, OAK_DARK = 0x4a3220, LEATHER = 0x5a3520, BRASS = 0xb5934a;
const PARCH = 0xe6d8b8, INK = 0x2b2620, CINNABAR = 0xb03a26, GOLD = 0xd4af37, BRONZE = 0xa8803f, EMBER = 0xff7a30;
const STEEL = 0x7e8488, STEEL_DARK = 0x575c60, NIELLO = 0x2e2c2a, CRIMSON = 0x5c2420, FLESH = 0xc79a72, OCHRE = 0xc08a4a;
const CLAY = 0x6f5a46, SOOT = 0x3d342c, ASH = 0x8a7660, SLATE = 0xa65a4e, ROPE = 0xcbb894;

/** a fixed scatter in [0, 1): the same numbers on every build (no Math.random) */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** a cross of the encolpion type as an outline in the xy plane, its arms a little flared at the ends, extruded `depth` about z = 0 */
function crossBody(depth: number): THREE.BufferGeometry {
  const b = 0.0095, top = 0.031, bottom = -0.044, cy = 0.004, hb = 0.0092, R = 0.028, f = 0.0018;
  const s = new THREE.Shape();
  s.moveTo(-b - f, top); s.lineTo(b + f, top); s.lineTo(b, cy + hb); s.lineTo(R, cy + hb + f); s.lineTo(R, cy - hb - f);
  s.lineTo(b, cy - hb); s.lineTo(b + f, bottom); s.lineTo(-b - f, bottom); s.lineTo(-b, cy - hb); s.lineTo(-R, cy - hb - f);
  s.lineTo(-R, cy + hb + f); s.lineTo(-b, cy + hb); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 4 });
  return g.translate(0, 0, -depth / 2);
}

/** a small low-poly sphere (a bead, a granule, an ember): Kit.ball's 18 × 12 is far too fine at a millimetre */
function bead(c: Kit, r: number, color: number, at: V3, sy = 1, glow = 0, seg = 8) {
  c.put(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)).scale(1, sy, 1), color, at, undefined, glow);
}

/** Kufic-like lines: a baseline with upright strokes of seeded heights (a pattern of the script, not a text) */
function kufic(c: Kit, x0: number, x1: number, y: number, z: number, h: number, seed: number, color: number) {
  c.box(x1 - x0, 0.00045, 0.0006, color, [(x0 + x1) / 2, y, z]);
  for (let x = x0 + 0.0006, n = 0; x < x1 - 0.0004; n++) {
    const r = hash(seed + n * 7);
    const tall = r > 0.72 ? h : r > 0.35 ? h * 0.45 : h * 0.25;
    c.box(0.0005, tall, 0.0006, color, [x, y + tall / 2, z]);
    if (r < 0.15) c.box(0.0012, 0.0005, 0.0006, color, [x + 0.0006, y + h * 0.3, z]);
    x += 0.0007 + 0.0009 * hash(seed + n * 13);
  }
}

/** strokes of a legend round a coin's field, in the coin's own plane (xy), standing proud of the face at z */
function legendRing(c: Kit, r: number, n: number, z: number, from: number, span: number, len: number, seed: number, color: number) {
  for (let i = 0; i < n; i++) {
    const a = from + (i / n) * span, tall = len * (0.6 + 0.4 * hash(seed + i));
    c.box(0.0006, tall, 0.0006, color, [r * Math.cos(a), r * Math.sin(a), z], [0, 0, a - Math.PI / 2 + (hash(seed + i * 3) < 0.25 ? 0.6 : 0)]);
  }
}

/** a small coin stand of oak with the coin upright in it, the obverse to −z; state 1 turns the coin to show its reverse */
function coinOnStand(k: Kit, radius: number, s: number, face: (c: Kit, z: number) => void, back: (c: Kit, z: number) => void, metal: number) {
  k.bevel(radius * 2.4, 0.012, radius * 1.3, 0.002, OAK, [0, 0.006, 0]);
  k.box(radius * 2.1, 0.003, 0.004, OAK_DARK, [0, 0.0135, 0]);
  k.group((c) => {
    c.cyl(radius, radius, 0.0018, metal, [0, 0, 0], [Math.PI / 2, 0, 0], 40);
    for (const z of [-0.001, 0.001]) c.arc(radius - 0.0006, 0.0005, metal, [0, 0, z], undefined, Math.PI * 2, 4, 48);
    face(c, -0.0012);
    back(c, 0.0012);
  }, [0, 0.0135 + radius, 0], [0, s ? Math.PI : 0, 0]);
}

export const SHAPES_KYIV: Record<string, Shape> = {
  /** a Byzantine reliquary pendant cross (encolpion) of the 10th–11th century, The Met 2018.870.2, 10.3 cm, upright on an oak block;
   *  state 1: the front half swung open on its hinge, the cavity for a relic inside (the bundle of linen is ours) */
  'kyiv-encolpion': (s) => {
    const k = new Kit(), hingeY = 0.031;
    k.bevel(0.07, 0.012, 0.04, 0.002, OAK, [0, 0.006, 0]);
    k.box(0.024, 0.003, 0.016, OAK_DARK, [0, 0.0135, 0]);
    const lift = 0.0135 + 0.044;
    const front = (f: Kit) => {
      f.put(crossBody(0.0055), PATINA, [0, 0, -0.0035]);
      const z = -0.0068;
      /* the Crucified in a long tunic (colobium): the body, the head with its halo, the arms along the crossbar, the footrest */
      f.put(new THREE.CylinderGeometry(0.0042, 0.0068, 0.034, 6, 1).scale(1, 1, 0.22), PATINA_HI, [0, -0.0135, z]);
      f.put(new THREE.SphereGeometry(0.0034, 12, 8).scale(1, 1.15, 0.35), PATINA_HI, [0, 0.0085, z]);
      f.arc(0.0058, 0.00055, PATINA_HI, [0, 0.0085, z + 0.0002], undefined, Math.PI * 2, 4, 28);
      f.box(0.035, 0.0026, 0.0011, PATINA_HI, [0, 0.0045, z]);
      for (const m of [-1, 1]) f.box(0.003, 0.0034, 0.0011, PATINA_HI, [m * 0.0185, 0.0045, z]);
      f.box(0.008, 0.0018, 0.0011, PATINA_HI, [0, -0.0325, z]);
      /* the tablet over the head and two roundels above it (sun and moon, as the photograph shows them) */
      f.box(0.008, 0.0055, 0.0009, PATINA_HI, [0, 0.0175, z]);
      f.box(0.006, 0.0009, 0.0011, PATINA, [0, 0.0175, z - 0.0003]).box(0.0009, 0.004, 0.0011, PATINA, [0, 0.0175, z - 0.0003]);
      for (const m of [-1, 1]) f.arc(0.0022, 0.00045, PATINA_HI, [m * 0.0055, 0.025, z], undefined, Math.PI * 2, 4, 18);
      /* a figure at each end of the crossbar, and a short Greek line under each arm (strokes, not letters) */
      for (const m of [-1, 1]) {
        f.box(0.0042, 0.011, 0.001, PATINA_HI, [m * 0.0225, 0.0012, z]);
        f.put(new THREE.SphereGeometry(0.0018, 8, 6).scale(1, 1.1, 0.35), PATINA_HI, [m * 0.0225, 0.0085, z]);
        for (let i = 0; i < 7; i++) f.box(0.0005, 0.0022, 0.0009, PATINA_HI, [m * (0.0105 + i * 0.0012), -0.0015, z], [0, 0, hash(i + (m > 0 ? 40 : 0)) < 0.3 ? 0.5 : 0]);
      }
      /* the beaded edge */
      for (let i = 0; i < 18; i++) bead(f, 0.0006, PATINA_HI, [(i % 2 ? 1 : -1) * 0.0098, -0.043 + i * 0.0022, z + 0.0002]);
    };
    const back = (b: Kit) => {
      b.put(crossBody(0.0055), PATINA, [0, 0, 0.0035]);
      /* the back half bears the Virgin orant, here as a plain relief: the cross's reverse is not in the museum's photograph */
      b.box(0.004, 0.022, 0.001, PATINA_HI, [0, -0.012, 0.0068]).put(new THREE.SphereGeometry(0.003, 10, 6).scale(1, 1.1, 0.35), PATINA_HI, [0, 0.005, 0.0068]);
      if (s) {
        b.box(0.0115, 0.052, 0.0012, CAVITY, [0, -0.012, 0.0006]).box(0.034, 0.0105, 0.0012, CAVITY, [0, 0.004, 0.0006]);
        b.put(new THREE.SphereGeometry(0.0032, 10, 8).scale(1, 1.8, 0.5), LINEN, [0, -0.006, -0.0002]);
      }
    };
    k.group((g) => {
      back(g);
      /* the hinge at the top: lugs, a pin and the barrel loop for the cord */
      g.box(0.012, 0.004, 0.012, PATINA, [0, hingeY + 0.002, 0]).cyl(0.0012, 0.0012, 0.016, BRONZE, [0, hingeY + 0.004, 0], [0, 0, Math.PI / 2], 8);
      g.box(0.006, 0.006, 0.006, PATINA, [0, hingeY + 0.0075, 0]);
      g.cyl(0.0048, 0.0048, 0.014, PATINA, [0, hingeY + 0.0145, 0], [0, 0, Math.PI / 2], 16);
      g.cyl(0.0022, 0.0022, 0.0145, CAVITY, [0, hingeY + 0.0145, 0], [0, 0, Math.PI / 2], 10);
      /* the pins at the foot that close the halves */
      for (const m of [-1, 0, 1]) g.cyl(0.0006, 0.0006, 0.003, BRONZE, [m * 0.003, -0.0455, 0], undefined, 6);
      g.group(front, [0, hingeY, 0], [s ? 0.95 : 0, 0, 0]);
    }, [0, lift, 0]);
    return k.done();
  },

  /** a chronicle as a parchment codex in wooden boards covered with leather, brass bosses and two clasps; state 1: open on a page of
   *  two columns with a cinnabar initial (the book is our image of a chronicle's copy, not a facsimile) */
  'kyiv-codex': (s) => {
    const k = new Kit(), W = 0.21, D = 0.29, T = 0.007;
    if (!s) {
      k.bevel(W, T, D, 0.002, LEATHER, [0, T / 2, 0]);
      k.box(W - 0.012, 0.05, D - 0.01, PARCH, [0.004, T + 0.025, 0]);
      k.bevel(W, T, D, 0.002, LEATHER, [0, T * 1.5 + 0.05, 0]);
      k.cyl(0.03, 0.03, D, LEATHER, [-W / 2 + 0.004, T + 0.025, 0], [Math.PI / 2, 0, 0], 12);
      const top = T * 2 + 0.05;
      for (const [x, z] of [[-0.07, -0.11], [0.07, -0.11], [-0.07, 0.11], [0.07, 0.11], [0, 0]] as const) {
        k.lathe([[0.001, 0], [0.012, 0], [0.011, 0.004], [0.004, 0.009], [0.001, 0.01]], BRASS, [x, top, z], 0, 14);
      }
      k.box(0.11, 0.0012, 0.11, OAK_DARK, [0, top + 0.0006, 0]).box(0.105, 0.0013, 0.105, LEATHER, [0, top + 0.0007, 0]);
      for (const z of [-0.07, 0.07]) {
        k.box(0.04, 0.003, 0.022, LEATHER, [W / 2 + 0.012, T + 0.026, z]).box(0.004, 0.06, 0.022, LEATHER, [W / 2 + 0.002, T + 0.026, z]);
        k.box(0.016, 0.004, 0.014, BRASS, [W / 2 - 0.008, top + 0.002, z]).box(0.012, 0.004, 0.012, BRASS, [W / 2 + 0.024, T + 0.028, z]);
      }
      return k.done();
    }
    for (const m of [-1, 1]) {
      k.bevel(W, T, D, 0.002, LEATHER, [m * (W / 2 + 0.004), T / 2, 0]);
      k.box(W - 0.012, 0.016, D - 0.012, PARCH, [m * (W / 2 + 0.002), T + 0.008, 0]);
      k.box(W - 0.03, 0.002, D - 0.03, PARCH, [m * (W / 2 + 0.006), T + 0.017, 0], [0, 0, m * -0.03]);
      /* two columns of writing, the lines of an uncial hand as strokes */
      for (let c = 0; c < 2; c++) for (let l = 0; l < 24; l++) {
        const len = 0.072 * (l === 23 ? 0.45 : 0.82 + 0.18 * hash(c * 50 + l + (m > 0 ? 400 : 0)));
        const x0 = m * (W / 2 + 0.006) - 0.083 + c * 0.088;
        k.flat(len, 0.0026, l === 0 && c === 0 && m < 0 ? CINNABAR : INK, [x0 + len / 2, T + 0.0186, -0.112 + l * 0.0098]);
      }
    }
    k.box(0.02, 0.0012, 0.024, CINNABAR, [-(W / 2 + 0.006) - 0.083 + 0.008, T + 0.019, -0.1]);
    k.cyl(0.006, 0.006, D - 0.01, PARCH, [0, T + 0.014, 0], [Math.PI / 2, 0, 0], 10);
    k.box(0.003, 0.0008, D - 0.02, CINNABAR, [0.003, T + 0.0205, 0]);
    return k.done();
  },

  /** a Byzantine hanging censer of bronze on three chains, hung from a small iron stand; state 1: lit — embers in the bowl.
   *  The form follows the hanging censers of Byzantium (The Met 1999.519.10, 6th century): the 10th-century piece is ours */
  'kyiv-censer': (s) => {
    const k = new Kit(), IRON = 0x2e2b28;
    /* the stand: three feet, a rod, an arm with a hook */
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.rod([0, 0.04, 0], [0.09 * Math.cos(a), 0.003, 0.09 * Math.sin(a)], 0.008, IRON); }
    k.stick([0, 0.03, 0], [0, 0.6, 0], 0.006, 0.005, IRON).rod([0, 0.6, 0], [0.13, 0.6, 0], 0.008, IRON);
    k.arc(0.012, 0.0025, IRON, [0.13, 0.588, 0], [0, 0, 0], Math.PI * 1.3, 6, 12);
    const cx = 0.13, base = 0.16;
    k.ring(0.016, 0.0028, BRONZE, [cx, 0.555, 0], [0, 0, 0]);
    /* the bowl on its foot, with an inner wall so it reads hollow from above */
    k.lathe([[0.001, 0], [0.032, 0], [0.034, 0.006], [0.022, 0.014], [0.026, 0.02], [0.046, 0.034], [0.058, 0.058], [0.062, 0.07],
      [0.057, 0.071], [0.052, 0.06], [0.04, 0.038], [0.001, 0.03]], BRONZE, [cx, base, 0], 0, 28);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; bead(k, 0.0018, BRONZE, [cx + 0.061 * Math.cos(a), base + 0.07, 0.061 * Math.sin(a)], 1, 0, 6); }
    /* three lugs and three chains of links up to the ring */
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * Math.PI * 2 + Math.PI / 6, lx = cx + 0.06 * Math.cos(a), lz = 0.06 * Math.sin(a);
      k.box(0.008, 0.012, 0.004, BRONZE, [lx, base + 0.076, lz], [0, -a, 0]);
      const a0: V3 = [lx, base + 0.082, lz], a1: V3 = [cx + 0.012 * Math.cos(a), 0.548, 0.012 * Math.sin(a)];
      const n = 16;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, p: V3 = [a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t, a0[2] + (a1[2] - a0[2]) * t];
        const dir = Math.atan2(a1[0] - a0[0], a1[1] - a0[1]);
        k.arc(0.0042, 0.0009, BRONZE, p, [0, i % 2 ? a : a + Math.PI / 2, -dir], Math.PI * 2, 3, 8);
      }
    }
    if (s) {
      for (let i = 0; i < 9; i++) {
        const a = hash(i) * Math.PI * 2, r = 0.03 * hash(i + 9);
        bead(k, 0.009 + 0.004 * hash(i + 20), i % 3 ? EMBER : 0xffb060, [cx + r * Math.cos(a), base + 0.05 + 0.004 * hash(i + 30), r * Math.sin(a)], 0.6, 1, 10);
      }
      bead(k, 0.012, 0xe8d9b0, [cx + 0.004, base + 0.064, 0.002], 0.5, 0.3, 10);
    } else {
      for (let i = 0; i < 6; i++) { const a = hash(i) * Math.PI * 2, r = 0.028 * hash(i + 9); bead(k, 0.01, ASH, [cx + r * Math.cos(a), base + 0.048, r * Math.sin(a)], 0.5, 0, 10); }
    }
    return k.done();
  },

  /** a silver coin of Bukhara, 374 AH / 983–84 CE (The Met 39.40.127.61, 3.2 cm), upright in an oak stand: Kufic lines in the field,
   *  a marginal legend between circles; state 1: the reverse */
  'kyiv-dirham': (s) => {
    const k = new Kit(), R = 0.016;
    const field = (c: Kit, z: number, seed: number) => {
      c.arc(0.0105, 0.00035, SILVER_LO, [0, 0, z], undefined, Math.PI * 2, 3, 40);
      c.arc(0.0145, 0.00035, SILVER_LO, [0, 0, z], undefined, Math.PI * 2, 3, 44);
      legendRing(c, 0.0126, 46, z, Math.PI * 0.62, Math.PI * 1.9, 0.0018, seed, SILVER);
      for (let i = 0; i < 5; i++) {
        const y = 0.0058 - i * 0.0029, half = Math.sqrt(Math.max(0, 0.0098 ** 2 - y * y)) - 0.0008;
        kufic(c, -half, half, y - 0.0009, z, 0.0021, seed + i * 31, SILVER);
      }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.4; bead(c, 0.0007, SILVER, [0.0152 * Math.cos(a), 0.0152 * Math.sin(a), z], 1, 0, 6); }
    };
    coinOnStand(k, R, s, (c, z) => field(c, z, 11), (c, z) => field(c, z, 77), SILVER);
    return k.done();
  },

  /** a srebrenik of Prince Vladimir of the first type (our reconstruction of the type): the prince on his throne with a cross, the
   *  sign of his house by his shoulder, a legend round; state 1: the reverse — Christ Pantocrator with the Gospel */
  'kyiv-srebrenik': (s) => {
    const k = new Kit(), R = 0.0135;
    const prince = (c: Kit, z: number) => {
      c.arc(0.0118, 0.0004, SILVER_LO, [0, 0, z], undefined, Math.PI * 2, 3, 40);
      legendRing(c, 0.0108, 34, z, Math.PI * 0.55, Math.PI * 1.9, 0.0016, 5, SILVER);
      /* the throne: a seat and a high back */
      c.box(0.011, 0.0012, 0.0006, SILVER, [0, -0.0052, z]).box(0.0009, 0.0085, 0.0006, SILVER, [-0.0052, -0.001, z]).box(0.0009, 0.0085, 0.0006, SILVER, [0.0052, -0.001, z]);
      /* the prince seated: the cloak, the head in a halo, the cross in his right hand */
      c.put(new THREE.CylinderGeometry(0.0022, 0.0042, 0.0085, 6, 1).scale(1, 1, 0.2), SILVER, [0, -0.0006, z]);
      c.box(0.0062, 0.0013, 0.0007, SILVER, [0, -0.0062, z]);
      c.put(new THREE.SphereGeometry(0.0018, 10, 6).scale(1, 1.15, 0.3), SILVER, [0, 0.0049, z]);
      c.arc(0.0028, 0.00035, SILVER, [0, 0.0049, z], undefined, Math.PI * 2, 3, 20);
      c.box(0.0005, 0.0062, 0.0006, SILVER, [0.0036, 0.0028, z]).box(0.0028, 0.0005, 0.0006, SILVER, [0.0036, 0.0046, z]);
      /* the sign of the house: a trident above the left shoulder */
      c.box(0.0005, 0.0026, 0.0006, SILVER, [-0.0042, 0.0058, z]).box(0.0026, 0.0005, 0.0006, SILVER, [-0.0042, 0.0046, z]);
      for (const m of [-1, 1]) c.box(0.0005, 0.0022, 0.0006, SILVER, [-0.0042 + m * 0.0012, 0.0057, z]);
    };
    const christ = (c: Kit, z: number) => {
      c.arc(0.0118, 0.0004, SILVER_LO, [0, 0, z], undefined, Math.PI * 2, 3, 40);
      legendRing(c, 0.0108, 34, z, Math.PI * 0.55, Math.PI * 1.9, 0.0016, 61, SILVER);
      c.put(new THREE.SphereGeometry(0.0062, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 0.18), SILVER, [0, -0.0068, z]);
      c.put(new THREE.SphereGeometry(0.0021, 10, 6).scale(1, 1.2, 0.3), SILVER, [0, 0.0015, z]);
      c.arc(0.0036, 0.00035, SILVER, [0, 0.0015, z], undefined, Math.PI * 2, 3, 22);
      for (const a of [0, Math.PI / 2, Math.PI]) c.box(0.0007, 0.0014, 0.0006, SILVER, [0.0029 * Math.cos(a), 0.0015 + 0.0029 * Math.sin(a), z], [0, 0, a - Math.PI / 2]);
      c.box(0.0034, 0.0042, 0.0008, SILVER, [-0.0018, -0.0045, z - Math.sign(z) * 0.0002]);
      c.box(0.0026, 0.0005, 0.0006, SILVER_LO, [-0.0018, -0.0045, z - Math.sign(z) * 0.0005]).box(0.0005, 0.0034, 0.0006, SILVER_LO, [-0.0018, -0.0045, z - Math.sign(z) * 0.0005]);
      c.box(0.0008, 0.0028, 0.0007, SILVER, [0.0024, -0.0032, z], [0, 0, 0.5]);
    };
    coinOnStand(k, R, s, prince, christ, SILVER_LO);
    return k.done();
  },

  /** a sword of the 10th century after The Met 55.46.1 (95.9 cm, blade 81 cm, guard 11 cm, 1021 g), laid on an oak board: a broad
   *  blade with a fuller, a short guard and a lobed pommel inlaid with silver; in a leather scabbard with a bronze chape (ours);
   *  state 1: drawn and laid beside the scabbard. Longer than a hand can turn: it is looked at, not taken up */
  'kyiv-sword': (s) => {
    const k = new Kit();
    k.bevel(1.08, 0.03, 0.2, 0.004, OAK, [0, 0.015, 0]);
    k.box(1.02, 0.002, 0.16, 0x7a5a3a, [0, 0.031, 0]);
    /* built along +y from the point (y = 0), width along z, thin along x; laid flat by a turn about z */
    const hilt = (h: Kit) => {
      h.box(0.022, 0.018, 0.11, NIELLO, [0, 0.818, 0]).box(0.0225, 0.004, 0.112, SILVER, [0, 0.81, 0]).box(0.0225, 0.004, 0.112, SILVER, [0, 0.826, 0]);
      h.lathe([[0.013, 0], [0.015, 0.02], [0.016, 0.045], [0.015, 0.07], [0.013, 0.09]], LEATHER, [0, 0.827, 0], 0, 10);
      for (let i = 0; i < 6; i++) h.arc(0.0155, 0.0012, 0x3a2418, [0, 0.84 + i * 0.013, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
      h.box(0.024, 0.016, 0.068, NIELLO, [0, 0.925, 0]).box(0.0245, 0.004, 0.07, SILVER, [0, 0.919, 0]);
      for (const zc of [-0.022, 0, 0.022]) h.put(new THREE.SphereGeometry(0.012, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.3, 0.95), zc ? SILVER : NIELLO, [0, 0.933, zc]);
      for (const zc of [-0.011, 0.011]) h.box(0.025, 0.014, 0.0025, SILVER, [0, 0.94, zc]);
    };
    const blade = (b: Kit) => {
      b.put(new THREE.CylinderGeometry(0.023, 0.006, 0.07, 4, 1).rotateY(Math.PI / 4).scale(0.15, 1, 1.02), STEEL, [0, 0.035, 0]);
      b.put(new THREE.CylinderGeometry(0.027, 0.023, 0.74, 4, 1).rotateY(Math.PI / 4).scale(0.15, 1, 1.02), STEEL, [0, 0.44, 0]);
      for (const m of [-1, 1]) b.box(0.0012, 0.68, 0.016, STEEL_DARK, [m * 0.0036, 0.45, 0]);
      hilt(b);
    };
    const scabbard = (c: Kit) => {
      c.put(new THREE.CylinderGeometry(0.036, 0.03, 0.8, 4, 1).rotateY(Math.PI / 4).scale(0.3, 1, 1.08), LEATHER, [0, 0.41, 0]);
      c.put(new THREE.CylinderGeometry(0.03, 0.012, 0.09, 4, 1).rotateY(Math.PI / 4).scale(0.4, 1, 1.1), BRONZE, [0, 0.045, 0]);
      c.box(0.022, 0.014, 0.075, BRONZE, [0, 0.8, 0]);
      for (let i = 0; i < 3; i++) c.box(0.019, 0.006, 0.07, 0x3a2418, [0, 0.62 - i * 0.06, 0]);
    };
    if (!s) return k.group((c) => { scabbard(c); hilt(c); }, [-0.48, 0.045, 0.0], [0, 0, -Math.PI / 2]).done();
    return k.group(blade, [-0.48, 0.04, -0.045], [0, 0, -Math.PI / 2]).group(scabbard, [-0.48, 0.048, 0.055], [0, 0, -Math.PI / 2]).done();
  },

  /** an icon on a board with raised margins (kovcheg), the Virgin holding the Child on a gold ground, leaning on an oak stand.
   *  The image type is ours: the chronicle names icons among the things brought from Korsun but does not describe them */
  'kyiv-icon': () => {
    const k = new Kit(), W = 0.3, H = 0.4, T = 0.024;
    k.bevel(0.36, 0.02, 0.14, 0.003, OAK, [0, 0.01, 0.02]);
    k.box(0.32, 0.018, 0.014, OAK_DARK, [0, 0.029, -0.034]);
    k.rod([0, 0.02, 0.085], [0, 0.32, 0.02], 0.018, OAK_DARK);
    k.group((g) => {
      g.box(W, H, T, OAK, [0, H / 2, 0]);
      g.box(W - 0.05, H - 0.05, 0.002, 0xc9a64a, [0, H / 2, -T / 2 + 0.003]);
      for (const m of [-1, 1]) { g.box(0.025, H, 0.006, 0x8a2a22, [m * (W / 2 - 0.0125), H / 2, -T / 2 - 0.001]); g.box(W, 0.025, 0.006, 0x8a2a22, [0, m > 0 ? H - 0.0125 : 0.0125, -T / 2 - 0.001]); }
      const z = -T / 2 + 0.0012;
      g.put(new THREE.SphereGeometry(0.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(0.85, 1.5, 0.08), CRIMSON, [0.005, 0.2, z]);
      g.put(new THREE.CylinderGeometry(0.055, 0.105, 0.2, 14, 1).scale(1, 1, 0.08), CRIMSON, [0.005, 0.1, z]);
      g.put(new THREE.SphereGeometry(0.052, 16, 10).scale(1, 1, 0.05), GOLD, [0.0, 0.3, z - 0.0016]);
      g.put(new THREE.SphereGeometry(0.03, 14, 10).scale(0.78, 1, 0.06), FLESH, [0.0, 0.295, z - 0.003]);
      g.put(new THREE.SphereGeometry(0.035, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(1.05, 1.25, 0.07), CRIMSON, [0.0, 0.282, z - 0.0035]);
      g.arc(0.0024, 0.0009, GOLD, [0.0, 0.335, z - 0.006], undefined, Math.PI * 2, 4, 10);
      g.put(new THREE.SphereGeometry(0.03, 14, 8).scale(1, 1, 0.05), GOLD, [-0.055, 0.215, z - 0.004]);
      g.put(new THREE.SphereGeometry(0.018, 12, 8).scale(0.85, 1, 0.06), FLESH, [-0.055, 0.212, z - 0.006]);
      g.put(new THREE.CylinderGeometry(0.018, 0.03, 0.08, 10, 1).scale(1, 1, 0.07), OCHRE, [-0.05, 0.16, z - 0.005]);
      g.put(new THREE.SphereGeometry(0.012, 10, 6).scale(1.2, 0.8, 0.07), FLESH, [-0.012, 0.165, z - 0.006]);
      for (const [x, y] of [[-0.1, 0.34], [-0.085, 0.34], [0.085, 0.34], [0.1, 0.34]] as const) g.box(0.009, 0.012, 0.001, CINNABAR, [x, y, z - 0.002]);
    }, [0, 0.036, 0], [0.14, 0, 0]);
    return k.done();
  },

  /** a cooking pot of the period, wheel-finished clay with a wavy line cut round the shoulder and soot on its belly (our
   *  reconstruction of the type) */
  'kyiv-pot': () => {
    const k = new Kit();
    k.lathe([[0.001, 0], [0.058, 0], [0.07, 0.03], [0.095, 0.09], [0.1, 0.125], [0.09, 0.16], [0.074, 0.18], [0.073, 0.188], [0.083, 0.2],
      [0.086, 0.208], [0.081, 0.211], [0.07, 0.197], [0.066, 0.186], [0.082, 0.16], [0.09, 0.125], [0.085, 0.09], [0.06, 0.02], [0.001, 0.012]], CLAY, [0, 0, 0], 0, 32);
    for (let band = 0; band < 3; band++) {
      const y0 = 0.135 + band * 0.012;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2, y = y0 + 0.004 * Math.sin(i * 1.0), r = 0.1 - (y - 0.125) * 0.29 + 0.0008;
        k.box(0.0095, 0.0011, 0.0012, 0x4a3b2e, [r * Math.cos(a), y, r * Math.sin(a)], [0, -a + Math.PI / 2, 0.35 * Math.cos(i * 1.0)]);
      }
    }
    for (let i = 0; i < 7; i++) {
      const a = hash(i) * Math.PI * 2, y = 0.03 + 0.06 * hash(i + 7);
      k.put(new THREE.SphereGeometry(0.03, 10, 6).scale(1, 0.8, 0.12), SOOT, [(0.07 + y * 0.28) * Math.cos(a), y, (0.07 + y * 0.28) * Math.sin(a)], [0, -a + Math.PI / 2, 0]);
    }
    k.ball(0.06, 0x7a6a4c, [0, 0.165, 0], 0.18);
    return k.done();
  },

  /** an oar of a river boat: a long round loom, a narrow blade, a grip worn smooth, laid on two chocks (our reconstruction of the
   *  type). Longer than a hand can turn: it is looked at, not taken up */
  'kyiv-oar': () => {
    const k = new Kit(), WOOD = 0x8a6a45, WORN = 0x9e7d55;
    for (const x of [-0.8, 0.7]) k.bevel(0.12, 0.07, 0.2, 0.01, OAK_DARK, [x, 0.035, 0]);
    k.stick([-1.42, 0.09, 0], [0.55, 0.09, 0], 0.024, 0.032, WOOD, 12);
    k.stick([-1.42, 0.09, 0], [-1.58, 0.09, 0], 0.024, 0.02, WORN, 10);
    /* the blade: an outline in the oar's plane, thin across */
    const blade = new THREE.Shape();
    blade.moveTo(0.5, -0.03); blade.lineTo(0.95, -0.068); blade.lineTo(1.33, -0.068);
    blade.quadraticCurveTo(1.41, -0.068, 1.41, 0); blade.quadraticCurveTo(1.41, 0.068, 1.33, 0.068);
    blade.lineTo(0.95, 0.068); blade.lineTo(0.5, 0.03); blade.closePath();
    k.put(new THREE.ExtrudeGeometry(blade, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 6 })
      .translate(0, 0, -0.01).rotateX(Math.PI / 2), WOOD, [0, 0.09, 0]);
    for (const x of [-0.25, -0.2]) k.arc(0.034, 0.006, ROPE, [x, 0.09, 0], [0, Math.PI / 2, 0], Math.PI * 2, 6, 16);
    return k.done();
  },

  /** a spindle of wood with its whorl of pink slate and a hank of spun linen on it, lying on a fold of cloth (the spindle and the
   *  thread are ours; the whorl after the slate whorls of the 10th–13th century) */
  'kyiv-whorl': () => {
    const k = new Kit();
    k.box(0.26, 0.006, 0.1, LINEN, [0, 0.003, 0]).box(0.24, 0.004, 0.05, 0xcfc4a8, [0.004, 0.008, 0.02]);
    k.group((g) => {
      g.stick([0, 0, 0], [0, 0.23, 0], 0.0035, 0.0055, 0xb58a5a, 8);
      g.stick([0, 0.23, 0], [0, 0.245, 0], 0.0055, 0.002, 0xb58a5a, 8);
      g.lathe([[0.004, 0], [0.009, 0.0004], [0.0125, 0.003], [0.013, 0.0065], [0.0125, 0.01], [0.009, 0.0126], [0.004, 0.013]], SLATE, [0, 0.03, 0], 0, 20);
      g.lathe([[0.0056, 0], [0.011, 0.01], [0.012, 0.05], [0.0105, 0.09], [0.0058, 0.105]], LINEN, [0, 0.06, 0], 0, 16);
      for (let i = 0; i < 9; i++) g.arc(0.0118, 0.0006, 0xc8bea6, [0, 0.07 + i * 0.009, 0], [Math.PI / 2 + 0.25, 0, 0], Math.PI * 2, 3, 18);
    }, [-0.12, 0.022, 0], [0, 0, -Math.PI / 2]);
    return k.done();
  },
};

export const FEEL_KYIV: Record<string, Feel> = {
  'kyiv-encolpion': 'metal', 'kyiv-codex': 'paper', 'kyiv-censer': 'metal', 'kyiv-dirham': 'metal', 'kyiv-srebrenik': 'metal',
  'kyiv-sword': 'metal', 'kyiv-icon': 'wood', 'kyiv-pot': 'clay', 'kyiv-oar': 'wood', 'kyiv-whorl': 'stone',
};
