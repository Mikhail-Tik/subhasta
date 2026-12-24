/* field3d/room/shapes/petrovsky.ts — things one takes into the hand for the scene: Петровский дворец, утро 5 (17) сентября 1812
   года, лагерь IV корпуса у дворца. Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z).
   Registered in SHAPES by shapes/index.ts. What each shape follows (the scene's data says the same with its sources,
   data/eras/timemachine/petrovsky-1812.ts):

   - petr-plate: a porcelain plate with a gilt rim and a blue band, a silver beaker standing by it, on a board laid over a
     drum-head; (1) the beaker tipped into the plate's hollow. Camped in the fields in the rain, the soldier «mangeait dans des
     assiettes de porcelaine, buvait dans des vases d'argent» (Labaume, 1814, p. 223). The pattern of the plate and the beaker is
     ours: the source names no maker.
   - petr-tallcap: a tall cap of black lambskin with a cloth crown, one of the dresses of the camp's «carnival»: «l'autre le haut
     bonnet des Persans, des Baskirs ou des Kalmouks» (Labaume, p. 222); (1) turned over, its red lining. Its cut is ours.
   - petr-bundle: a refugee's bundle: a big kerchief knotted over what was saved, a pot and a pair of boots tied on top; (1) the
     knot undone, the kerchief open. Labaume saw the inhabitants «traîner sur de mauvaises voitures tout ce qu'ils avaient pu
     sauver de leurs maisons incendiées» (p. 214). What lies in it is ours.
   - petr-letter (B-24): Napoleon's letter to Alexander I, written by hand (Ségur, t. II, p. 58): the sheet open with its lines;
     (1) folded in three and sealed with red wax. The same sheet and seal as Napoleon's letter to Kutuzov at Tarutino (tar-letter),
     its states the other way round. The hand, the sheet and the seal are ours.
   - petr-furs (B-45): furs thrown down by the soldiers' fire: a cloth-covered fur coat bundled with its deep collar, a fox pelt with
     its brush over it, a dark sable stole at its foot; (1) the coat spread open, its fur lining up. Labaume saw soldiers
     throw «sur leurs épaules, sans choix ni discernement, les fourrures les plus estimées… des pelisses de femmes et d'enfans»
     (1814, p. 205); Bourgogne slept «sur de belles fourrures que nos soldats avaient rapportées en quantité» (Mémoires, 1910, p. 30).
     Which furs and what cloth: ours.
   - petr-dish (B-54): a round silver dish with a beaded rim on the staff's table in the garden, a black flat cake baked under the
     ashes on it and a piece of horse meat, charred outside; (1) the cake broken in two, its dark crumb. In the camps «des plats
     d'argent dans lesquels ils n'avaient à manger qu'une pâte noire, cuite sous la cendre, et des chairs de cheval à demi grillées»
     (Ségur, t. II, 1826, p. 59). The dish's make and pattern are ours.
   - petr-shawl (B-54): a Kashmir shawl folded square, its deep red field, a border of pine-cone figures in gold, green and blue,
     the fringe at its end; (1) spread open, the white centre and the border all round. «A leurs pieds étaient étendus ou amoncelés
     les schalls de cachemire» (Ségur, p. 59). Its colours and pattern are ours.
   - petr-halter (B-54): a horse's halter of rope lying at the foot of a lime, its lead rope tied round a stake driven into the
     ground; (1) untied, the rope coiled loose. The staffs' horses were «attachés sous des acacias ou des tilleuls» (Labaume, 1814,
     p. 222). The halter's make is ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';
import { SHAPES_TARUTINO } from './tarutino';

const PORCELAIN = 0xf1eee6, GILT = 0xc9a24a, COBALT = 0x2c4a8c, SILVER = 0xc9cbc8, BOARD = 0x8a6a45, DRUM = 0x6a4a2e;
const LAMB = 0x1e1b19, CLOTH = 0x7a2a26, LINING = 0xa63a2e, KERCHIEF = 0xb8483a, KERCHIEF2 = 0x2f3a6a, IRON = 0x2c2a28, LEATHER = 0x3a2a1e;
const FOX = 0xb0602a, FOX_LIGHT = 0xe8dcc8, SABLE = 0x3a2a20, MARTEN = 0x6a4a30, PLUM = 0x5a2a3a, SILK = 0xc8b89a;
const CAKE = 0x2a2420, ASH = 0x77706a, CRUMB = 0x3e332a, MEAT = 0x6a3626, CHAR = 0x2a1a14, SHAWL = 0x8e2420, SHAWL_CENTRE = 0xe6dcc4;
const BOTEH = [0xc9a24a, 0x2e5a3a, 0x2c4a8c, 0xe6dcc4], ROPE = 0xb09a72, ROPE_DARK = 0x8a7452, STAKE = 0x6a5236;

export const SHAPES_PETROVSKY: Record<string, Shape> = {
  /** B-24: a letter written by hand, open; (1) folded in three and sealed */
  'petr-letter': (s) => SHAPES_TARUTINO['tar-letter']!(s ? 0 : 1),
  /** a porcelain plate and a silver beaker on a board over a drum; (1) the beaker tipped into the plate */
  'petr-plate': (s) => {
    const k = new Kit();
    /* the drum and the board laid across it as a table */
    k.cyl(0.2, 0.2, 0.34, DRUM, [0, 0.17, 0], undefined, 24);
    for (const y of [0.02, 0.32]) k.arc(0.203, 0.012, 0xb8a27a, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 28);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      k.stick([Math.cos(a) * 0.205, 0.03, Math.sin(a) * 0.205], [Math.cos(a + 0.31) * 0.205, 0.31, Math.sin(a + 0.31) * 0.205], 0.003, 0.003, 0xd8cfb8, 4);
    }
    k.box(0.5, 0.022, 0.3, BOARD, [0, 0.351, 0]);
    const top = 0.362;
    /* the plate: a shallow lathe, its gilt rim and blue band */
    k.lathe([[0, 0], [0.062, 0], [0.07, 0.004], [0.08, 0.008], [0.118, 0.018], [0.122, 0.021], [0.114, 0.02], [0.078, 0.011], [0, 0.008]], PORCELAIN, [-0.06, top, 0.01], 0, 36);
    k.arc(0.12, 0.0022, GILT, [-0.06, top + 0.0205, 0.01], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 36);
    k.arc(0.1, 0.004, COBALT, [-0.06, top + 0.0165, 0.01], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 36);
    /* the silver beaker: standing beside the plate, or tipped into its hollow */
    const beaker = (b: Kit) => {
      b.lathe([[0, 0], [0.026, 0], [0.028, 0.006], [0.024, 0.012], [0.028, 0.07], [0.033, 0.095], [0.0305, 0.095], [0.025, 0.07], [0, 0.07]], SILVER, [0, 0, 0], 0, 24);
      b.arc(0.0315, 0.0016, GILT, [0, 0.093, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 24);
    };
    if (!s) k.group(beaker, [0.13, top, -0.03]);
    else k.group(beaker, [-0.03, top + 0.04, 0.02], [0, 0.4, 1.25]);
    return k.done();
  },
  /** a tall lambskin cap with a cloth crown; (1) upturned, the red lining */
  'petr-tallcap': (s) => {
    const k = new Kit();
    if (!s) {
      /* standing on its rim: the lambskin body, a little wider at its top, curls on it; the cloth crown sunk into it */
      k.lathe([[0.001, 0], [0.105, 0], [0.11, 0.06], [0.118, 0.2], [0.124, 0.29], [0.118, 0.3], [0.001, 0.3]], LAMB, [0, 0, 0], 0, 28);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.399, y = 0.02 + ((i * 37) % 27) * 0.01, r = 0.106 + (y / 0.3) * 0.016;
        k.put(new THREE.SphereGeometry(0.017, 6, 4).scale(1, 0.8, 1), 0x2a2622, [Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      k.lathe([[0.001, 0.27], [0.09, 0.27], [0.098, 0.29], [0.07, 0.33], [0.001, 0.34]], CLOTH, [0, 0, 0], 0, 24);
      k.ball(0.014, 0xc9a24a, [0, 0.342, 0]);
      return k.done();
    }
    /* turned over: the crown down, the red lining showing in the open rim */
    k.group((g) => {
      g.lathe([[0.001, 0], [0.105, 0], [0.11, 0.06], [0.118, 0.2], [0.124, 0.29], [0.118, 0.3], [0.001, 0.3]], LAMB, [0, 0, 0], 0, 28);
      g.lathe([[0.001, 0.012], [0.098, 0.012], [0.102, 0.06], [0.11, 0.2], [0.115, 0.296], [0.001, 0.296]], LINING, [0, 0.004, 0], 0, 28);
    }, [0, 0.3, 0], [Math.PI, 0, 0]);
    return k.done();
  },
  /** a refugee's bundle: a knotted kerchief, a pot and boots tied on; (1) the knot undone, the kerchief spread */
  'petr-bundle': (s) => {
    const k = new Kit();
    if (!s) {
      k.put(new THREE.SphereGeometry(0.2, 20, 14).scale(1, 0.72, 0.85).translate(0, 0.14, 0), KERCHIEF, [0, 0, 0]);
      for (const [x, z, r] of [[-0.11, -0.08, 0.6], [0.1, 0.09, -0.4]] as const) k.put(new THREE.ConeGeometry(0.05, 0.12, 10).translate(0, 0.06, 0), KERCHIEF, [x, 0.24, z], [r, 0, -r]);
      k.ball(0.045, KERCHIEF, [0, 0.27, 0], 0.8);
      for (let i = 0; i < 4; i++) k.arc(0.19 - i * 0.002, 0.004, KERCHIEF2, [0, 0.14, 0], [Math.PI / 2, (i * Math.PI) / 4, 0], Math.PI, 4, 20);
      /* a pot and a pair of boots tied on top */
      k.lathe([[0.001, 0], [0.045, 0], [0.06, 0.05], [0.055, 0.09], [0.05, 0.1], [0.001, 0.1]], IRON, [0.02, 0.27, -0.04], 0, 18);
      for (const x of [-0.05, 0.05]) {
        k.box(0.05, 0.2, 0.06, LEATHER, [x - 0.12, 0.3, 0.06], [0, 0, 0.9]);
        k.box(0.05, 0.05, 0.12, LEATHER, [x - 0.2, 0.25, 0.08], [0, 0, 0.9]);
      }
      return k.done();
    }
    /* undone: the kerchief spread flat, its corners out; the pot, the boots, a loaf and a folded cloth lie on it */
    k.put(new THREE.PlaneGeometry(0.62, 0.62, 6, 6).rotateX(-Math.PI / 2).rotateY(0.5), KERCHIEF, [0, 0.004, 0]);
    for (let i = 0; i < 4; i++) k.flat(0.6, 0.01, KERCHIEF2, [0, 0.006, 0], [0, 0.5 + (i * Math.PI) / 2, 0]);
    k.lathe([[0.001, 0], [0.045, 0], [0.06, 0.05], [0.055, 0.09], [0.05, 0.1], [0.001, 0.1]], IRON, [0.12, 0.005, -0.06], 0, 18);
    for (const z of [0.04, 0.12]) { k.box(0.06, 0.05, 0.22, LEATHER, [-0.12, 0.03, z]); k.box(0.06, 0.16, 0.06, LEATHER, [-0.12, 0.1, z + 0.09]); }
    k.put(new THREE.SphereGeometry(0.07, 16, 10).scale(1.3, 0.6, 1), 0x9a6a3a, [0.08, 0.03, 0.12]);
    k.box(0.12, 0.016, 0.15, 0xd8cfb8, [-0.02, 0.012, -0.15], [0, 0.3, 0]);
    return k.done();
  },
  /** B-45: furs by the fire: a fur coat bundled, a fox pelt and a sable stole over it; (1) the coat spread open on its fur lining */
  'petr-furs': (s) => {
    const k = new Kit();
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    /* fur: many soft tufts of two tones over a patch, so it reads as hair and not as a board */
    const tufts = (cx: number, cy: number, cz: number, rx: number, rz: number, n: number, a: number, b: number, lift = 0.012) => {
      for (let i = 0; i < n; i++) {
        const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
        if (u * u + v * v > 1) continue;
        k.put(new THREE.SphereGeometry(1, 5, 3).scale(0.026 + rnd() * 0.018, 0.01 + rnd() * 0.008, 0.016 + rnd() * 0.01), rnd() < 0.55 ? a : b,
          [cx + u * rx, cy + lift * (1 - u * u - v * v) + rnd() * 0.004, cz + v * rz], [0, rnd() * Math.PI, 0]);
      }
    };
    /* a soft round tube along points: a stole of fur */
    const tube = (pts: [number, number, number][], r: number, color: number) =>
      k.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 24, r, 8, false), color, [0, 0, 0]);
    /* a fox pelt: a soft long body covered in tufts, the bushy brush with its white tip */
    const fox = (x: number, y: number, z: number, turn: number) => k.group((g) => {
      g.put(new THREE.SphereGeometry(1, 16, 8).scale(0.2, 0.026, 0.1), FOX, [0, 0.02, 0]);
      for (let i = 0; i < 30; i++) {
        const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
        g.put(new THREE.SphereGeometry(1, 5, 3).scale(0.03 + rnd() * 0.02, 0.01, 0.022 + rnd() * 0.012), rnd() < 0.6 ? FOX : rnd() < 0.5 ? 0xc98a4a : 0x8a4a22,
          [u * 0.17, 0.036 + (1 - u * u) * 0.008, v * 0.075 * Math.sqrt(1 - u * u * 0.6)], [0, rnd() * Math.PI, 0]);
      }
      g.put(new THREE.SphereGeometry(1, 14, 8).scale(0.15, 0.04, 0.05), FOX, [-0.3, 0.03, 0.03], [0, -0.25, 0]);
      g.put(new THREE.SphereGeometry(1, 10, 6).scale(0.045, 0.032, 0.036), FOX_LIGHT, [-0.44, 0.03, 0.065], [0, -0.25, 0]);
    }, [x, y, z], [0, turn, 0]);
    if (!s) {
      /* the coat bundled: plum cloth outside, a deep fur collar and the fur at the hem showing */
      k.put(new THREE.SphereGeometry(1, 20, 10).scale(0.36, 0.12, 0.26), PLUM, [0, 0.1, 0]);
      k.put(new THREE.SphereGeometry(1, 16, 8).scale(0.3, 0.07, 0.2), 0x6a3446, [0.04, 0.16, -0.02]);
      tube([[-0.28, 0.17, -0.12], [-0.14, 0.2, -0.2], [0.04, 0.21, -0.22], [0.2, 0.19, -0.17], [0.3, 0.15, -0.08]], 0.05, MARTEN);
      tufts(0.01, 0.2, -0.19, 0.27, 0.05, 30, MARTEN, 0x7a5838, 0.03);
      tufts(0, 0.03, 0.22, 0.3, 0.05, 40, MARTEN, 0x7a5636, 0.02);
      for (let i = 0; i < 4; i++) k.ball(0.011, 0xc9a24a, [0.2, 0.2 - i * 0.03, -0.15 + i * 0.07]);
      fox(0.05, 0.2, 0.06, 0.5);
      /* a sable stole, dark and soft, curled at the foot of the heap */
      tube([[-0.05, 0.035, 0.36], [-0.2, 0.035, 0.42], [-0.38, 0.035, 0.36], [-0.44, 0.035, 0.22], [-0.36, 0.035, 0.12]], 0.035, SABLE);
      tufts(-0.25, 0.05, 0.32, 0.18, 0.1, 30, SABLE, 0x4a382a, 0.02);
      return k.done();
    }
    /* spread open: the cloth face down, the fur lining up and thick, the sleeves out, the silk at the hem */
    k.put(new THREE.SphereGeometry(1, 20, 6).scale(0.46, 0.02, 0.5), PLUM, [0, 0.02, 0]);
    tufts(0, 0.03, 0, 0.42, 0.46, 150, MARTEN, 0x7a5636, 0.018);
    for (const x of [-1, 1]) { k.put(new THREE.SphereGeometry(1, 12, 6).scale(0.18, 0.04, 0.09), PLUM, [x * 0.56, 0.03, -0.3], [0, x * 0.25, 0]); tufts(x * 0.7, 0.05, -0.33, 0.05, 0.06, 14, MARTEN, 0x7a5636); }
    k.box(0.8, 0.006, 0.05, SILK, [0, 0.022, 0.48]);
    fox(0.62, 0.0, 0.46, 0.2);
    tube([[-0.78, 0.035, 0.42], [-0.62, 0.035, 0.5], [-0.46, 0.035, 0.44], [-0.32, 0.035, 0.52]], 0.035, SABLE);
    return k.done();
  },

  /** B-54: a silver dish with a black cake of ashes and a piece of horse meat; (1) the cake broken in two */
  'petr-dish': (s) => {
    const k = new Kit();
    let seed = 59;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    /* the dish: a shallow well and a broad rim, beads round its edge */
    k.lathe([[0, 0], [0.11, 0], [0.12, 0.006], [0.13, 0.016], [0.19, 0.024], [0.196, 0.028], [0.188, 0.028], [0.128, 0.02], [0.118, 0.012], [0, 0.01]], SILVER, [0, 0, 0], 0, 40);
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; k.put(new THREE.SphereGeometry(0.0045, 6, 4), 0xdcdedb, [Math.cos(a) * 0.19, 0.029, Math.sin(a) * 0.19]); }
    k.arc(0.124, 0.002, 0xa8aaa6, [0, 0.016, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 36);
    const top = 0.012;
    /* the black cake: flat, cracked, ash on its crust */
    const cake = (g: Kit, half: boolean) => {
      if (!half) g.put(new THREE.SphereGeometry(1, 18, 8).scale(0.085, 0.022, 0.08), CAKE, [0, 0.014, 0]);
      else {
        g.put(new THREE.CylinderGeometry(0.084, 0.084, 0.03, 18, 1, false, 0, Math.PI), CAKE, [0, 0.015, 0]);
        g.box(0.166, 0.028, 0.004, CRUMB, [0, 0.015, 0.0015]);
      }
      for (let i = 0; i < 12; i++) {
        const a = rnd() * Math.PI * (half ? 1 : 2), d = rnd() * 0.07;
        g.put(new THREE.CircleGeometry(0.006 + rnd() * 0.008, 6).rotateX(-Math.PI / 2), ASH, [Math.sin(a) * d, half ? 0.0305 : 0.035, Math.cos(a) * d]);
      }
    };
    if (!s) k.group((g) => cake(g, false), [-0.04, top, 0.02]);
    else {
      k.group((g) => cake(g, true), [-0.07, top, 0.03], [0, 0.4, 0]);
      k.group((g) => cake(g, true), [0.0, top, -0.02], [0, 0.4 + Math.PI, 0]);
    }
    /* the horse meat, half grilled: red at the cut, black where the fire took it */
    /* a flat, uneven strip cut from the haunch: two lumps run together, the fibre showing at the cut, charred patches over it */
    k.put(new THREE.SphereGeometry(1, 12, 6).scale(0.058, 0.014, 0.026), MEAT, [0.08, top + 0.012, -0.048], [0, 0.6, 0]);
    k.put(new THREE.SphereGeometry(1, 10, 6).scale(0.032, 0.012, 0.022), 0x5a2a20, [0.118, top + 0.012, -0.072], [0, 0.9, 0]);
    k.box(0.004, 0.018, 0.04, 0x9a4a3a, [0.035, top + 0.012, -0.022], [0, 0.6, 0]);
    for (let i = 0; i < 9; i++) k.put(new THREE.SphereGeometry(1, 6, 3).scale(0.014, 0.004, 0.01), CHAR, [0.06 + rnd() * 0.06, top + 0.023, -0.07 + rnd() * 0.04], [0, rnd() * 3, 0]);
    return k.done();
  },

  /** B-54: a Kashmir shawl folded square; (1) spread open, its border of pine-cone figures and its fringe */
  'petr-shawl': (s) => {
    const k = new Kit();
    /* a pine-cone figure (boteh): a teardrop of colour with a curled tip, flat on the cloth */
    const boteh = (x: number, y: number, z: number, turn: number, c: number, sc = 1) => {
      k.put(new THREE.SphereGeometry(1, 8, 4).scale(0.022 * sc, 0.002, 0.012 * sc), c, [x, y, z], [0, turn, 0]);
      k.put(new THREE.SphereGeometry(1, 6, 3).scale(0.009 * sc, 0.002, 0.007 * sc), c, [x + Math.cos(turn) * 0.022 * sc, y + 0.0005, z - Math.sin(turn) * 0.022 * sc], [0, turn + 0.9, 0]);
    };
    const fringe = (x0: number, x1: number, z: number, y: number, dir: number) => {
      for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24; k.box(0.003, 0.002, 0.05, i % 2 ? SHAWL : BOTEH[0]!, [x, y, z + dir * 0.025]); }
    };
    if (!s) {
      /* folded: six layers, a little uneven, the border showing at the folded edges */
      const W = 0.34, D = 0.3;
      for (let i = 0; i < 6; i++) k.box(W - (i % 2) * 0.006, 0.006, D - (i % 3) * 0.004, SHAWL, [(i % 2) * 0.003, 0.003 + i * 0.006, (i % 3) * 0.002]);
      k.box(W + 0.002, 0.036, 0.018, 0x6e1c18, [0, 0.018, -D / 2 + 0.008]);
      const y = 0.0365;
      for (let i = 0; i < 7; i++) boteh(-0.14 + i * 0.047, y, -0.115, 0.4, BOTEH[i % 3]!);
      for (let i = 0; i < 6; i++) boteh(0.13, y, -0.07 + i * 0.04, -1.2, BOTEH[(i + 1) % 3]!);
      k.box(W - 0.06, 0.0015, 0.004, BOTEH[0]!, [0, y, -0.09]);
      fringe(-W / 2 + 0.01, W / 2 - 0.01, D / 2, 0.034, 1);
      return k.done();
    }
    /* spread: the red field, the white centre, the border all round, the fringe at both ends */
    const W = 1.2, D = 1.0, y = 0.004;
    k.box(W, 0.004, D, SHAWL, [0, 0.002, 0]);
    k.box(W * 0.42, 0.0015, D * 0.4, SHAWL_CENTRE, [0, y + 0.0008, 0]);
    for (let i = 0; i < 5; i++) boteh(-0.16 + i * 0.08, y + 0.0016, 0, 0.3 + i * 1.3, BOTEH[i % 3]!, 1.4);
    for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) boteh(cx * 0.4, y, cz * 0.32, 0.785 + cx * cz, BOTEH[0]!, 2.2);
    for (let i = 0; i < 18; i++) {
      const x = -0.54 + i * 0.0635;
      boteh(x, y, -0.43, 0.3, BOTEH[i % 3]!); boteh(x, y, 0.43, Math.PI + 0.3, BOTEH[(i + 1) % 3]!);
    }
    for (let i = 0; i < 14; i++) {
      const z = -0.36 + i * 0.055;
      boteh(-0.55, y, z, -1.27, BOTEH[(i + 2) % 3]!); boteh(0.55, y, z, 1.87, BOTEH[i % 3]!);
    }
    for (const z of [-1, 1]) k.box(W - 0.04, 0.0012, 0.008, BOTEH[0]!, [0, y + 0.0005, z * 0.38]);
    fringe(-W / 2 + 0.02, W / 2 - 0.02, D / 2, 0.003, 1);
    fringe(-W / 2 + 0.02, W / 2 - 0.02, -D / 2, 0.003, -1);
    return k.done();
  },

  /** B-54: a rope halter at the foot of a lime, its lead tied round a stake; (1) untied, the rope coiled loose */
  'petr-halter': (s) => {
    const k = new Kit();
    const tube = (pts: [number, number, number][], r: number, color: number, segs = 40) =>
      k.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), segs, r, 6, false), color, [0, 0, 0]);
    /* the halter lying flat: the noseband loop, the cheek pieces, the crown loop over the poll, the iron ring under the jaw */
    const R = 0.012;
    const loop = (cx: number, cz: number, rx: number, rz: number, n = 14): [number, number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, R, cz + Math.sin(a) * rz]; });
    tube(loop(-0.05, -0.32, 0.11, 0.07), R, ROPE, 36);
    tube(loop(-0.05, -0.08, 0.17, 0.12), R, ROPE, 40);
    for (const x of [-1, 1]) tube([[-0.05 + x * 0.1, R, -0.27], [-0.05 + x * 0.13, R, -0.19], [-0.05 + x * 0.16, R, -0.11]], R, ROPE_DARK, 12);
    k.arc(0.026, 0.005, 0x3a3836, [-0.05, 0.005, -0.215], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 18);
    if (!s) {
      /* the stake driven in by the tree, the lead rope wound three times round its head and run back to the ring */
      k.stick([0.34, 0, 0.18], [0.34, 0.42, 0.18], 0.022, 0.018, STAKE, 8);
      k.cyl(0.02, 0.0, 0.03, STAKE, [0.34, 0.435, 0.18], undefined, 8);
      for (let i = 0; i < 3; i++) k.arc(0.026, 0.009, i % 2 ? ROPE_DARK : ROPE, [0.34, 0.3 + i * 0.022, 0.18], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 16);
      tube([[0.34, 0.3, 0.155], [0.3, 0.18, 0.06], [0.2, 0.03, -0.08], [0.06, R, -0.19], [-0.03, R, -0.215]], 0.01, ROPE, 24);
      return k.done();
    }
    /* untied: the stake alone, the rope coiled loose on the grass beside the halter */
    k.stick([0.34, 0, 0.18], [0.34, 0.42, 0.18], 0.022, 0.018, STAKE, 8);
    k.cyl(0.02, 0.0, 0.03, STAKE, [0.34, 0.435, 0.18], undefined, 8);
    const coil: [number, number, number][] = Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2 * 3, r = 0.13 + (i / 40) * 0.035;
      return [0.32 + Math.cos(a) * r, 0.01 + (i % 13) * 0.0014, -0.18 + Math.sin(a) * r * 0.9];
    });
    tube([[-0.03, R, -0.215], [0.08, 0.01, -0.24], ...coil], 0.01, ROPE, 120);
    return k.done();
  },
};

export const FEEL_PETROVSKY: Record<string, Feel> = { 'petr-letter': 'paper', 'petr-plate': 'clay', 'petr-tallcap': 'cloth', 'petr-bundle': 'cloth', 'petr-furs': 'cloth',
  'petr-dish': 'metal', 'petr-shawl': 'cloth', 'petr-halter': 'cloth' };
