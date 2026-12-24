/* field3d/room/mill.ts — the things of a cotton mill and of its workers' barrack that stand in rows (2.20): the power loom, the gas
   jet, the family's plank bed, the stack of peat. Built with the Kit of props.ts, base at y = 0, front towards −z; streets.ts draws
   each kind as one instanced mesh.

   The loom is the plain Lancashire calico loom of the third quarter of the 19th century as trade books draw it: two cast side
   frames, the breast beam and the cloth roll before the weaver, the sley (the swinging batten with the reed and a shuttle box at each
   end), two heald shafts, the warp beam behind, the driving pulleys at one side and the belt up to the line shaft under the ceiling.
   It is a type, not the measured machine of a particular mill; a scene's `note` says so.

   The motion is a function of the hall's own clock (`uRun`), which stands still once the hands stop work: the sley swings to and fro
   once a pick, the heald shafts change places every second pick. What moves is marked in the geometry's `glow` attribute, which a loom
   does not use for light: 2 the sley, 3 and 4 the two shafts, 5 the pulleys. */

import * as THREE from 'three';
import { Kit } from './props';

const CAST = 0x2b302d, STEEL = 0x7d8080, WOOD = 0x8a6a45, DARK = 0x5a4230, YARN = 0xe6dcc2, CLOTH = 0xefe8d6, BELT = 0x4e3626, BRASS = 0xa8863e;
const H = Math.PI / 2;

/** the width a loom takes in its row and the height of the line shaft over it, metres */
export const LOOM_PITCH = 2.2, SHAFT_Y = 3.55;
/** picks a second: some 160 a minute, a plain calico loom's pace */
export const PICKS = 160 / 60;

/** marks a run of parts as moving: `glow` carries the part's number */
const moving = (k: Kit, part: number, build: (k: Kit) => void) => {
  const sub = new Kit();
  build(sub);
  for (const g of sub.parts) { (g.getAttribute('glow').array as Float32Array).fill(part); k.parts.push(g); }
};

export function loomGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.82;
  for (const s of [-1, 1]) {
    const x = s * W;
    /* the cast side frame: two legs, a rail at the foot and the knee, the arm of the breast beam, the bracket of the top rail */
    k.box(0.05, 0.86, 0.09, CAST, [x, 0.43, -0.42]).box(0.05, 0.82, 0.09, CAST, [x, 0.41, 0.46]);
    k.box(0.05, 0.07, 0.94, CAST, [x, 0.14, 0.02]).box(0.05, 0.08, 1.06, CAST, [x, 0.8, 0.02]);
    k.rod([x, 0.17, -0.38], [x, 0.76, 0.1], 0.045, CAST).rod([x, 0.17, 0.42], [x, 0.76, 0.1], 0.045, CAST);
    k.box(0.12, 0.03, 0.18, CAST, [x, 0.015, -0.42]).box(0.12, 0.03, 0.18, CAST, [x, 0.015, 0.46]);
    k.rod([x, 0.82, 0.16], [x * 0.96, 1.42, 0.12], 0.045, CAST);
    /* the picking stick that throws the shuttle */
    k.rod([s * (W + 0.1), 0.24, 0.02], [s * (W + 0.03), 1.02, -0.16], 0.03, WOOD);
  }
  /* the top rail with its two rollers, the straps of the shafts */
  k.box(1.62, 0.06, 0.06, CAST, [0, 1.42, 0.12]);
  for (const z of [0.07, 0.17]) k.cyl(0.022, 0.022, 1.5, STEEL, [0, 1.36, z], [0, 0, H], 5);
  /* the breast beam and the woven cloth going down to its roll */
  k.box(1.66, 0.09, 0.07, WOOD, [0, 0.9, -0.52]);
  k.cyl(0.085, 0.085, 1.34, CLOTH, [0, 0.5, -0.36], [0, 0, H], 9).cyl(0.03, 0.03, 1.66, STEEL, [0, 0.5, -0.36], [0, 0, H], 5);
  k.box(1.3, 0.005, 0.36, CLOTH, [0, 0.948, -0.38]);
  k.put(new THREE.PlaneGeometry(1.3, 0.42).rotateY(Math.PI).rotateX(-0.2), CLOTH, [0, 0.74, -0.505]);
  /* the warp: from the back rest through the shafts to the fell of the cloth; its beam with two flanges behind */
  k.put(new THREE.PlaneGeometry(1.28, 0.78).rotateX(-H), YARN, [0, 0.95, 0.19]);
  k.put(new THREE.PlaneGeometry(1.28, 0.46).rotateX(-0.12), YARN, [0, 0.74, 0.6]);
  k.cyl(0.04, 0.04, 1.6, STEEL, [0, 0.94, 0.58], [0, 0, H], 5);
  k.cyl(0.15, 0.15, 1.3, YARN, [0, 0.46, 0.62], [0, 0, H], 10).cyl(0.04, 0.04, 1.68, WOOD, [0, 0.46, 0.62], [0, 0, H], 5);
  for (const s of [-1, 1]) k.cyl(0.25, 0.25, 0.025, CAST, [s * 0.67, 0.46, 0.62], [0, 0, H], 12);
  /* the crank shaft and the tappet shaft, their gear at the left end */
  k.cyl(0.025, 0.025, 1.9, STEEL, [0, 0.66, 0.32], [0, 0, H], 5).cyl(0.025, 0.025, 1.7, STEEL, [0, 0.3, 0.2], [0, 0, H], 5);
  k.cyl(0.1, 0.1, 0.05, CAST, [-W - 0.07, 0.66, 0.32], [0, 0, H], 10).cyl(0.2, 0.2, 0.05, CAST, [-W - 0.07, 0.36, 0.2], [0, 0, H], 12);
  /* the driving pulleys, fast and loose; the belt's two runs to the shaft under the ceiling, and the shaft over this loom */
  moving(k, 5, (m) => {
    for (const x of [0.96, 1.03]) {
      m.arc(0.15, 0.016, CAST, [x, 0.66, 0.32], [0, H, 0], Math.PI * 2, 4, 12).cyl(0.035, 0.035, 0.06, CAST, [x, 0.66, 0.32], [0, 0, H], 5);
      for (let i = 0; i < 3; i++) m.box(0.02, 0.28, 0.025, CAST, [x, 0.66, 0.32], [(i * Math.PI) / 3, 0, 0]);
    }
  });
  for (const s of [-1, 1]) k.rod([0.96, 0.68, 0.32 + s * 0.15], [0.96, SHAFT_Y, 0.32 + s * 0.17], 0.012, BELT).box(0.055, SHAFT_Y - 0.68, 0.006, BELT, [0.96, (SHAFT_Y + 0.68) / 2, 0.32 + s * 0.16]);
  k.cyl(0.03, 0.03, LOOM_PITCH, STEEL, [0, SHAFT_Y, 0.32], [0, 0, H], 5).cyl(0.17, 0.17, 0.12, CAST, [0.96, SHAFT_Y, 0.32], [0, 0, H], 10);
  k.box(0.06, 0.7, 0.05, CAST, [-1.05, SHAFT_Y + 0.33, 0.32]).box(0.14, 0.1, 0.14, CAST, [-1.05, SHAFT_Y, 0.32]);
  /* the sley on its swords: the race, the reed in its cap, the shuttle boxes, the shuttle in the right one */
  moving(k, 2, (m) => {
    for (const s of [-1, 1]) m.rod([s * 0.6, 0.12, -0.04], [s * 0.6, 0.9, -0.1], 0.045, CAST);
    m.box(1.86, 0.1, 0.09, WOOD, [0, 0.9, -0.1]).box(1.32, 0.035, 0.05, DARK, [0, 1.11, -0.06]);
    m.put(new THREE.PlaneGeometry(1.28, 0.14), STEEL, [0, 1.02, -0.062]);
    for (const s of [-1, 1]) m.box(0.3, 0.09, 0.02, WOOD, [s * 0.79, 0.99, -0.145]).box(0.3, 0.09, 0.02, WOOD, [s * 0.79, 0.99, -0.055]).box(0.3, 0.012, 0.04, STEEL, [s * 0.79, 1.04, -0.05]);
    m.put(new THREE.OctahedronGeometry(0.022, 1).scale(6, 1, 1), 0xb98a4a, [0.78, 0.975, -0.1]);
  });
  /* the two heald shafts */
  ([[3, 0.07], [4, 0.17]] as const).forEach(([part, z]) => moving(k, part, (m) => {
    m.box(1.4, 0.04, 0.018, WOOD, [0, 1.13, z]).box(1.4, 0.04, 0.018, WOOD, [0, 0.79, z]);
    m.put(new THREE.PlaneGeometry(1.3, 0.3), 0xcfc6ae, [0, 0.96, z]);
    for (const s of [-1, 1]) m.box(0.02, 0.38, 0.018, WOOD, [s * 0.69, 0.96, z]).box(0.012, 0.22, 0.012, BELT, [s * 0.45, 1.25, z]);
  }));
  /* the weaver's things on the loom: a tin of weft bobbins on the breast beam's arm, the lever of the starting handle */
  k.box(0.2, 0.09, 0.14, 0x7a7466, [-0.72, 0.99, -0.52]);
  for (let i = 0; i < 4; i++) k.cyl(0.014, 0.01, 0.12, YARN, [-0.77 + i * 0.035, 1.045, -0.52], [H, 0, 0], 5);
  k.rod([0.72, 0.62, -0.5], [0.76, 1.08, -0.56], 0.022, STEEL).put(new THREE.OctahedronGeometry(0.026, 0), BRASS, [0.76, 1.09, -0.56]);
  return k.done();
}

/** A gas pendant of a mill: an iron pipe from the ceiling, a cross arm, a flat batswing flame at each end. The burners' level is y = 0. */
export function gasJetGeometry(): THREE.BufferGeometry {
  const k = new Kit(), PIPE = 0x33312c;
  k.stick([0, 0.16, 0], [0, 2.4, 0], 0.013, 0.013, PIPE, 6).put(new THREE.OctahedronGeometry(0.035, 1), BRASS, [0, 0.16, 0]);
  for (const s of [-1, 1]) {
    k.stick([0, 0.16, 0], [s * 0.3, 0.16, 0], 0.01, 0.01, PIPE, 6).stick([s * 0.3, 0.16, 0], [s * 0.3, -0.06, 0], 0.01, 0.01, PIPE, 6);
    k.arc(0.05, 0.008, PIPE, [s * 0.35, -0.06, 0], [0, 0, Math.PI], Math.PI, 4, 6).cyl(0.012, 0.009, 0.04, BRASS, [s * 0.4, -0.04, 0], undefined, 6);
    k.box(0.03, 0.012, 0.012, BRASS, [s * 0.3, 0.05, 0.02]);
    /* the flame: a flat fan, blue and thin at the slit (left dark), yellow above */
    const fan = new THREE.CircleGeometry(0.062, 7, 0.25, Math.PI - 0.5);
    k.put(fan, 0xffe2a0, [s * 0.4, 0.0, 0], undefined, 1).put(fan.clone().rotateY(H).scale(1, 0.96, 0.5), 0xffe2a0, [s * 0.4, 0.0, 0], undefined, 1);
  }
  return k.done();
}

/** The family's bed in a barrack: a box of boards on trestles, a sack of straw, a patched quilt, two pillows; a trunk pushed under it.
 *  The head is at −z. */
export function bunkGeometry(): THREE.BufferGeometry {
  const k = new Kit(), BOARD = 0x86684a;
  for (const z of [-0.8, 0.8]) k.box(1.12, 0.46, 0.06, BOARD, [0, 0.23, z]);
  k.box(1.16, 0.05, 1.9, BOARD, [0, 0.48, 0]);
  k.box(1.16, 0.42, 0.04, BOARD, [0, 0.72, -0.96]).box(1.16, 0.16, 0.04, BOARD, [0, 0.58, 0.96]);
  for (const s of [-1, 1]) k.box(0.035, 0.14, 1.9, BOARD, [s * 0.58, 0.56, 0]);
  k.bevel(1.08, 0.14, 1.84, 0.03, 0xb7a883, [0, 0.58, 0]);
  /* the quilt of calico scraps: five by six patches, a little uneven, hanging over the edge */
  const PATCH = [0x7a4438, 0x56606e, 0xab9a7c, 0x6a4c50, 0x8c6c4a, 0x646c58, 0xb8ac96];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
    const n = Math.sin(i * 12.9 + j * 78.2) * 43758.5, r = n - Math.floor(n);
    k.box(0.226, 0.03, 0.232, PATCH[Math.floor(r * PATCH.length)]!, [-0.45 + i * 0.225, 0.665 + 0.012 * r, -0.26 + j * 0.23]);
  }
  for (const s of [-1, 1]) k.put(new THREE.SphereGeometry(0.25, 12, 8).scale(1, 0.32, 0.72), s < 0 ? 0xc4b8a0 : 0x9a5a48, [s * 0.27, 0.72, -0.68]);
  /* the trunk (укладка) under it, bound with tin */
  k.box(0.66, 0.32, 0.42, 0x3e5a4c, [0.12, 0.17, 0.42]);
  for (const s of [-1, 0, 1]) k.box(0.035, 0.33, 0.43, 0x8c8a80, [0.12 + s * 0.26, 0.17, 0.42]);
  return k.done();
}

/** A small kerosene lamp on the wall: a tin bracket and reflector, a glass chimney over the flame. Its back is at z = 0, it looks to −z;
 *  the burner's level is y = 0. */
export function wallLampGeometry(): THREE.BufferGeometry {
  const k = new Kit(), TIN = 0x8f8d84;
  k.box(0.03, 0.3, 0.012, TIN, [0, -0.02, -0.006]).cyl(0.095, 0.095, 0.006, 0xb9b6aa, [0, 0.07, -0.016], [H, 0, 0], 18);
  k.box(0.02, 0.012, 0.09, TIN, [0, -0.135, -0.05]).lathe([[0.001, 0], [0.05, 0], [0.055, 0.02], [0.05, 0.05], [0.022, 0.066], [0.02, 0.08]], 0x5a6a5e, [0, -0.13, -0.09], 0, 14);
  k.cyl(0.02, 0.024, 0.02, BRASS, [0, -0.04, -0.09], undefined, 12);
  k.lathe([[0.02, 0], [0.034, 0.035], [0.02, 0.09], [0.017, 0.17]], 0xf4d9a0, [0, -0.03, -0.09], 0.55, 14);
  k.put(new THREE.SphereGeometry(0.011, 8, 8).scale(1, 2.4, 0.6), 0xffdf9a, [0, 0.01, -0.09], undefined, 1);
  return k.done();
}

/** A stack of cut peat, two metres and a half long, under a cap of snow. */
export function peatGeometry(): THREE.BufferGeometry {
  const k = new Kit(), PEAT = [0x2e2118, 0x3a2a1c, 0x45321f, 0x271c14];
  for (let c = 0; c < 9; c++) {
    const y = 0.065 + c * 0.128, inset = 0.03 * c;
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
      const n = Math.sin(c * 31.7 + i * 17.3 + s * 5.1) * 43758.5, r = n - Math.floor(n);
      k.box(0.265 - 0.03 * r, 0.12, 0.3, PEAT[Math.floor(r * 4)]!, [-1.16 + inset * 0.4 + i * 0.286 + 0.02 * (r - 0.5), y, s * (0.52 - inset) + 0.03 * (r - 0.5)], [0, 0.12 * (r - 0.5), 0]);
    }
    if (c < 8) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.box(0.3, 0.12, 0.28, PEAT[(c + j) % 4]!, [s * (1.14 - inset * 0.6), y, -0.3 + j * 0.3]);
  }
  k.put(new THREE.SphereGeometry(1, 18, 6, 0, Math.PI * 2, 0, H).scale(1.26, 0.16, 0.5), 0xe9edf1, [0, 1.16, 0]);
  return k.done();
}

/** What moves on a loom, by the hall's clock: a chunk for the vertex shader; `uRun` in seconds, each loom on its own beat. */
export const LOOM_GLSL = /* glsl */ `
  { float part = glow, own = fract(sin(dot(instanceMatrix[3].xz, vec2(12.99, 78.23))) * 43758.5);
    float turn = 6.28319 * (uRun * ${PICKS.toFixed(4)} * (.96 + .08 * own) + own);
    if (part > 1.5 && part < 2.5) {
      float a = .11 * cos(turn), c = cos(a), s = sin(a); vec2 q = transformed.yz - vec2(.12, -.04);
      transformed.yz = vec2(.12, -.04) + vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    } else if (part > 2.5 && part < 4.5) transformed.y += (part < 3.5 ? 1. : -1.) * .045 * clamp(1.6 * sin(turn * .5), -1., 1.);
    else if (part > 4.5) { float c = cos(turn), s = sin(turn); vec2 q = transformed.yz - vec2(.66, .32); transformed.yz = vec2(.66, .32) + vec2(c * q.x - s * q.y, s * q.x + c * q.y); }
  }`;

/** the material of the looms: iron and wood by the vertex colours, moved by the clock */
export function loomMaterial(uRun: { value: number }): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRun = uRun;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nuniform float uRun;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + LOOM_GLSL);
  };
  material.customProgramCacheKey = () => 'room-loom';
  return material;
}

/** Whether a thing at [x, y, z] stands in the hall whose work stops: its rectangle, from its floor to its ceiling. */
export const inHall = (space: { bounds: [number, number, number, number]; floor?: number; ceiling: number }, x: number, y: number, z: number): boolean =>
  x >= space.bounds[0] - 1 && x <= space.bounds[1] + 1 && z >= space.bounds[2] - 1 && z <= space.bounds[3] + 1 && y >= (space.floor ?? 0) - 0.5 && y <= (space.floor ?? 0) + space.ceiling + 1;
