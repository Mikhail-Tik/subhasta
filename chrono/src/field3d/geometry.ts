/* field3d/geometry.ts — the figures of the field, built in code: a foot soldier, a horse with its rider, a gun.

   No model is borrowed: every figure is put together from boxes, prisms and cylinders at the sizes of a man, a horse and a gun,
   so it carries no one's licence and changes with the data (a kiver for one army, a shako for the other; a cuirass where the
   source names one). Each vertex knows its BONE — the joint it turns about, so the GPU can walk, run, aim and load thousands of
   figures in one call — and its PART — the piece of dress or kit it belongs to, so the colour comes from the regiment's palette
   row, never from the geometry. Sizes are in metres, the figure stands at the origin facing north (−z), x to its right. */
import * as THREE from 'three';

/* bones of a man (the foot soldier, the gunner and the rider share them) */
export const B = {
  root: 0, torso: 1, head: 2, thighL: 3, shinL: 4, thighR: 5, shinR: 6,
  upperArmL: 7, foreArmL: 8, upperArmR: 9, foreArmR: 10, musket: 11,
  /* the horse's own */
  body: 12, neck: 13, legFL: 14, legFLlow: 15, legFR: 16, legFRlow: 17, legHL: 18, legHLlow: 19, legHR: 20, legHRlow: 21, tail: 22,
  /* the gun's own */
  barrel: 23, carriage: 24, wheel: 25,
} as const;

/* parts: the columns of a palette row */
export const P = {
  coat: 0, collar: 1, cuffs: 2, lapels: 3, trousers: 4, headgear: 5, plume: 6, skin: 7, belts: 8, metal: 9, boots: 10,
  pack: 11, wood: 12, steel: 13, flash: 14, armour: 15,
} as const;
export const PARTS = 16;

/* joints of the man in his rest pose (the shader turns each bone about its joint) */
export const JOINT = {
  hipL: [-0.09, 0.92, 0], hipR: [0.09, 0.92, 0], kneeL: [-0.09, 0.5, 0], kneeR: [0.09, 0.5, 0],
  shoulderL: [-0.2, 1.4, 0], shoulderR: [0.2, 1.4, 0], elbowL: [-0.2, 1.11, 0], elbowR: [0.2, 1.11, 0], waist: [0, 0.95, 0], neck: [0, 1.48, 0],
} as const;

class Builder {
  readonly pos: number[] = [];
  readonly nrm: number[] = [];
  readonly bone: number[] = [];
  readonly part: number[] = [];
  readonly idx: number[] = [];

  /** A box (optionally tapered: the top face scaled by `top`), centred at c, turned about x by `tilt` around its own centre. */
  box(w: number, h: number, d: number, c: [number, number, number], bone: number, part: number, top: [number, number] = [1, 1], tilt = 0): this {
    const [cx, cy, cz] = c, hx = w / 2, hy = h / 2, hz = d / 2;
    const v = (sx: number, sy: number, sz: number): [number, number, number] => {
      const k = sy > 0 ? top : [1, 1];
      let x = sx * hx * k[0]!, y = sy * hy, z = sz * hz * k[1]!;
      if (tilt) { const cs = Math.cos(tilt), sn = Math.sin(tilt); [y, z] = [cs * y - sn * z, sn * y + cs * z]; }
      return [cx + x, cy + y, cz + z];
    };
    const faces: [number, number, number][][] = [
      [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)], // +z (back)
      [v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1)], // −z (front)
      [v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1)], // +x
      [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)], // −x
      [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)], // top
      [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)], // bottom
    ];
    for (const f of faces) this.quad(f, bone, part);
    return this;
  }

  /** A cylinder along y (radius at the bottom r0, at the top r1), `n` sides, capped. */
  cyl(r0: number, r1: number, h: number, c: [number, number, number], bone: number, part: number, n = 8, capTop = true): this {
    const [cx, cy, cz] = c, y0 = cy - h / 2, y1 = cy + h / 2;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      /* wound so the outside faces out; the normal runs from the axis, so the light goes smoothly round */
      this.quad([[cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0], [cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0], [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1]], bone, part, [cx, cz]);
    }
    if (capTop) this.fan(cx, y1, cz, r1, n, bone, part, 1);
    this.fan(cx, y0, cz, r0, n, bone, part, -1);
    return this;
  }

  /** A cylinder lying along x (a wheel, an axle), centred at c. */
  wheel(r: number, w: number, c: [number, number, number], bone: number, part: number, n = 12): this {
    const start = this.pos.length / 3;
    this.cyl(r, r, w, [0, 0, 0], bone, part, n);
    /* turn the new vertices so the cylinder's axis lies along x, then move them into place */
    for (let i = start * 3; i < this.pos.length; i += 3) {
      const x = this.pos[i]!, y = this.pos[i + 1]!, nx = this.nrm[i]!, ny = this.nrm[i + 1]!;
      this.pos[i] = y + c[0]; this.pos[i + 1] = -x + c[1]; this.pos[i + 2] = this.pos[i + 2]! + c[2];
      this.nrm[i] = ny; this.nrm[i + 1] = -nx;
    }
    return this;
  }

  /** A cylinder along z (a gun's barrel lying forward), radius r0 at the breech (+z end) to r1 at the muzzle (−z end). */
  tube(r0: number, r1: number, len: number, c: [number, number, number], bone: number, part: number, n = 10): this {
    const start = this.pos.length / 3;
    this.cyl(r0, r1, len, [0, 0, 0], bone, part, n);
    for (let i = start * 3; i < this.pos.length; i += 3) {
      const y = this.pos[i + 1]!, z = this.pos[i + 2]!, ny = this.nrm[i + 1]!, nz = this.nrm[i + 2]!;
      /* y (the cylinder's axis) becomes −z: the narrow top end points forward */
      this.pos[i + 1] = z + c[1]; this.pos[i + 2] = -y + c[2]; this.pos[i] = this.pos[i]! + c[0];
      this.nrm[i + 1] = nz; this.nrm[i + 2] = -ny;
    }
    return this;
  }

  private fan(cx: number, y: number, cz: number, r: number, n: number, bone: number, part: number, dir: number): void {
    const base = this.pos.length / 3;
    this.push([cx, y, cz], [0, dir, 0], bone, part);
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; this.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [0, dir, 0], bone, part); }
    for (let i = 0; i < n; i++) dir > 0 ? this.idx.push(base, base + i + 2, base + i + 1) : this.idx.push(base, base + i + 1, base + i + 2);
  }

  private quad(q: [number, number, number][], bone: number, part: number, axis?: [number, number]): void {
    const [a, b, , d] = q as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
    n = [n[0]! / l, n[1]! / l, n[2]! / l];
    const base = this.pos.length / 3;
    for (const p of q) {
      /* a round surface takes its normal from the axis outwards, so the light runs smoothly round it */
      const nn = axis ? (() => { const dx = p[0] - axis[0], dz = p[2] - axis[1], r = Math.hypot(dx, dz) || 1; return [dx / r, 0, dz / r]; })() : n;
      this.push(p, nn as [number, number, number], bone, part);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  private push(p: readonly number[], n: readonly number[], bone: number, part: number): void {
    this.pos.push(p[0]!, p[1]!, p[2]!); this.nrm.push(n[0]!, n[1]!, n[2]!); this.bone.push(bone); this.part.push(part);
  }

  geometry(): THREE.InstancedBufferGeometry {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('bone', new THREE.Float32BufferAttribute(this.bone, 1));
    g.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 1));
    g.setIndex(this.idx);
    return g;
  }
}

export type Headgear = 'shako' | 'kiver' | 'bearskin' | 'bicorne' | 'helmet' | 'none';

/** The foot soldier. `detail` 0 is the near figure (a few hundred triangles), 1 the far one (a few dozen). The musket is
    modelled upright, butt at the origin of its bone; the shader puts it on the shoulder, levels it or raises it to aim. */
export function infantryman(detail: 0 | 1, headgear: Headgear, opts: { pack?: boolean; tails?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const near = detail === 0;
  /* legs: thigh and shin, trousers; shoe at the foot */
  for (const [hipX, thigh, shin] of [[-0.09, B.thighL, B.shinL], [0.09, B.thighR, B.shinR]] as const) {
    b.box(0.15, 0.44, 0.17, [hipX, 0.71, 0], thigh, P.trousers, [1.08, 1.05]);
    b.box(0.12, 0.42, 0.13, [hipX, 0.29, 0], shin, P.trousers, [1.15, 1.1]);
    if (near) b.box(0.11, 0.07, 0.27, [hipX, 0.035, -0.05], shin, P.boots);
  }
  /* body: coat from the waist to the shoulders, the skirt and the tails behind */
  b.box(0.34, 0.5, 0.22, [0, 1.17, 0], B.torso, P.coat, [1.13, 1.0]);
  b.box(0.33, 0.16, 0.21, [0, 0.88, 0.0], B.root, P.coat, [1.0, 1.0]);
  if (near && opts.tails !== false) b.box(0.26, 0.42, 0.04, [0, 0.72, 0.12], B.root, P.lapels, [1.0, 1.0], 0.08);
  if (near) {
    b.box(0.3, 0.28, 0.02, [0, 1.25, -0.115], B.torso, P.lapels, [1.12, 1]); // the breast (lapels or plastron)
    b.box(0.2, 0.08, 0.2, [0, 1.47, 0], B.torso, P.collar); // the standing collar
    /* cross belts and the cartridge box */
    b.box(0.06, 0.62, 0.02, [0, 1.15, -0.125], B.torso, P.belts, [1, 1], 0).box(0.06, 0.62, 0.02, [0, 1.15, 0.125], B.torso, P.belts);
    b.box(0.24, 0.16, 0.08, [0, 0.94, 0.16], B.root, P.boots);
    if (opts.pack !== false) b.box(0.3, 0.34, 0.13, [0, 1.2, 0.18], B.torso, P.pack);
  }
  /* arms: coat sleeve, cuff, hand */
  for (const [x, upper, fore] of [[-0.2, B.upperArmL, B.foreArmL], [0.2, B.upperArmR, B.foreArmR]] as const) {
    b.box(0.1, 0.3, 0.11, [x, 1.25, 0], upper, P.coat);
    b.box(0.09, 0.2, 0.1, [x, 1.0, 0], fore, P.coat);
    if (near) b.box(0.1, 0.07, 0.11, [x, 0.9, 0], fore, P.cuffs);
    b.box(0.07, 0.08, 0.08, [x, 0.83, 0], fore, P.skin);
  }
  /* head and neck */
  b.box(0.1, 0.06, 0.1, [0, 1.51, 0], B.head, P.skin);
  if (near) b.cyl(0.095, 0.1, 0.21, [0, 1.62, 0], B.head, P.skin, 8);
  else b.box(0.19, 0.21, 0.2, [0, 1.62, 0], B.head, P.skin);
  /* headgear */
  if (headgear === 'shako' || headgear === 'kiver') {
    const flare = headgear === 'shako' ? 1.12 : 1.06;
    b.cyl(0.105, 0.105 * flare, 0.2, [0, 1.81, 0], B.head, P.headgear, near ? 10 : 6);
    if (near) {
      b.box(0.17, 0.02, 0.07, [0, 1.71, -0.12], B.head, P.boots); // the peak
      b.box(0.05, 0.06, 0.02, [0, 1.8, -0.112], B.head, P.metal); // the plate
      b.cyl(0.03, 0.03, 0.05, [0, 1.94, -0.04], B.head, P.plume, 6); // pompon
    }
  } else if (headgear === 'bearskin') {
    b.cyl(0.11, 0.13, 0.34, [0, 1.86, 0], B.head, P.headgear, near ? 10 : 6);
    if (near) b.cyl(0.02, 0.025, 0.22, [0.1, 1.9, 0.03], B.head, P.plume, 5);
  } else if (headgear === 'bicorne') {
    b.box(0.4, 0.16, 0.09, [0, 1.79, 0], B.head, P.headgear, [0.55, 1]);
  } else if (headgear === 'helmet') {
    b.cyl(0.11, 0.09, 0.16, [0, 1.79, 0], B.head, P.headgear, 10);
    if (near) b.box(0.04, 0.12, 0.26, [0, 1.9, 0.02], B.head, P.plume);
  }
  /* the musket: stock, barrel, bayonet (butt at 0, muzzle at 1.46 m, bayonet to 1.88 m) */
  b.box(0.05, 0.62, 0.09, [0, 0.31, 0], B.musket, P.wood, [0.8, 0.6]);
  b.box(0.04, 0.84, 0.045, [0, 1.04, 0], B.musket, P.wood);
  b.box(0.022, 1.46, 0.022, [0, 0.73, -0.035], B.musket, P.steel);
  if (near) b.box(0.012, 0.42, 0.012, [0.0, 1.67, -0.05], B.musket, P.steel);
  /* the flash at the muzzle: scaled up by the shader only at the instant of the shot */
  b.box(0.16, 0.16, 0.16, [0, 1.5, -0.035], B.musket, P.flash);
  return b.geometry();
}

/** A horse with its rider. The horse stands on its four legs facing −z; the rider sits on it (his legs fixed to the body). */
export function horseAndRider(detail: 0 | 1, headgear: Headgear, opts: { cuirass?: boolean; lance?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const near = detail === 0;
  /* horse body, neck, head, tail (part 'pack' is the horse's coat colour, 'boots' its dark points) */
  b.box(0.52, 0.62, 1.5, [0, 1.3, 0.05], B.body, P.pack, [0.95, 0.97]);
  b.box(0.3, 0.75, 0.36, [0, 1.75, -0.78], B.neck, P.pack, [0.75, 0.8], -0.55);
  b.box(0.22, 0.24, 0.58, [0, 2.05, -1.12], B.neck, P.pack, [0.9, 0.9], 0.55);
  if (near) b.box(0.08, 0.5, 0.14, [0, 1.2, 0.86], B.tail, P.boots, [0.6, 0.6], 0.35);
  /* four legs, two pieces each, with the joints at 1.0 m (upper) and 0.5 m (lower) */
  for (const [x, z, up, low] of [[-0.17, -0.55, B.legFL, B.legFLlow], [0.17, -0.55, B.legFR, B.legFRlow], [-0.17, 0.6, B.legHL, B.legHLlow], [0.17, 0.6, B.legHR, B.legHRlow]] as const) {
    b.box(0.13, 0.5, 0.17, [x, 0.98, z], up, P.pack, [1.3, 1.25]);
    b.box(0.08, 0.5, 0.09, [x, 0.45, z], low, P.pack);
    if (near) b.box(0.1, 0.08, 0.12, [x, 0.04, z - 0.01], low, P.boots);
  }
  /* saddle cloth */
  if (near) b.box(0.6, 0.3, 0.7, [0, 1.48, 0.12], B.body, P.lapels, [1, 1]);
  /* the rider: thighs along the horse, torso upright, arms, head */
  for (const x of [-0.24, 0.24]) {
    b.box(0.14, 0.14, 0.46, [x, 1.64, -0.08], B.body, P.trousers);
    b.box(0.11, 0.46, 0.13, [x * 1.08, 1.37, -0.28], B.body, P.boots);
  }
  b.box(0.36, 0.52, 0.24, [0, 1.98, 0.05], B.torso, P.coat, [1.1, 1]);
  if (opts.cuirass) b.box(0.38, 0.38, 0.27, [0, 2.0, 0.05], B.torso, P.armour, [1.12, 1]);
  else if (near) b.box(0.3, 0.3, 0.02, [0, 2.05, -0.075], B.torso, P.lapels, [1.1, 1]);
  for (const [x, upper, fore] of [[-0.21, B.upperArmL, B.foreArmL], [0.21, B.upperArmR, B.foreArmR]] as const) {
    b.box(0.1, 0.3, 0.11, [x, 2.06, 0.05], upper, P.coat);
    b.box(0.09, 0.28, 0.1, [x, 1.78, 0.05], fore, P.cuffs);
  }
  b.cyl(0.095, 0.1, 0.21, [0, 2.42, 0.05], B.head, P.skin, near ? 8 : 5);
  if (headgear === 'helmet') { b.cyl(0.11, 0.09, 0.16, [0, 2.59, 0.05], B.head, P.headgear, 10); if (near) b.box(0.04, 0.12, 0.28, [0, 2.7, 0.08], B.head, P.plume); }
  else if (headgear === 'bearskin') b.cyl(0.11, 0.13, 0.32, [0, 2.64, 0.05], B.head, P.headgear, 8);
  else if (headgear !== 'none') { b.cyl(0.105, 0.115, 0.2, [0, 2.6, 0.05], B.head, P.headgear, 8); if (near) b.cyl(0.03, 0.03, 0.05, [0, 2.73, 0.02], B.head, P.plume, 6); }
  /* the weapon in the right hand: a sabre (or a lance) held upright, carried by the shader */
  if (opts.lance) b.box(0.025, 2.9, 0.025, [0, 1.45, 0], B.musket, P.wood);
  else b.box(0.03, 0.9, 0.015, [0, 0.45, 0], B.musket, P.steel);
  return b.geometry();
}

/** A field gun on its carriage, facing −z, with its two wheels; `calibre` scales the barrel (a 12-pounder is the largest). */
export function gun(calibre: 'heavy' | 'light'): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const k = calibre === 'heavy' ? 1 : 0.82;
  /* barrel: the breech at the back, the muzzle forward */
  b.tube(0.17 * k, 0.12 * k, 2.3 * k, [0, 1.05, -0.35], B.barrel, P.metal, 12);
  b.cyl(0.08 * k, 0.08 * k, 0.1, [0, 1.05, 0.85 * k], B.barrel, P.metal, 8); // the cascabel
  /* carriage: two cheeks and the trail running back to the ground */
  b.box(0.1, 0.36, 1.2, [-0.2, 0.92, 0.25], B.carriage, P.wood, [1, 1], -0.12);
  b.box(0.1, 0.36, 1.2, [0.2, 0.92, 0.25], B.carriage, P.wood, [1, 1], -0.12);
  b.box(0.32, 0.18, 1.8, [0, 0.42, 1.55], B.carriage, P.wood, [1, 1], -0.42);
  b.box(1.5, 0.08, 0.08, [0, 0.7, 0], B.carriage, P.steel); // the axle
  /* wheels, 1.4 m across */
  b.wheel(0.7, 0.1, [-0.72, 0.7, 0], B.wheel, P.wood, 16);
  b.wheel(0.7, 0.1, [0.72, 0.7, 0], B.wheel, P.wood, 16);
  /* the flash and the first rush of smoke at the muzzle */
  b.box(0.7, 0.7, 0.9, [0, 1.05, -2.0], B.barrel, P.flash);
  return b.geometry();
}
