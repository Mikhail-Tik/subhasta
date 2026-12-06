/* field3d/geometry.ts — the figures of the field, built in code: a foot soldier, a horse with its rider, a gun.

   No model is borrowed: every figure is put together from rounded pieces — tapered capsules for limbs, lathed sections for
   the trunk, the shako and the horse's barrel, ellipsoids for the head, the hands and the hoofs — at the sizes of a man of
   about 1.70 m, a troop horse of about 1.55 m at the withers and a field gun, so it carries no one's licence and changes with
   the data (a kiver for one army, a shako for the other; a cuirass where the source names one). The normals are the pieces'
   own, so the light runs round a sleeve or a horse's flank instead of breaking on a box's edge.

   Each vertex knows its BONE — the joint it turns about, so the GPU can walk, run, aim and load thousands of figures in one
   call, with the feet and the hoofs set on the ground by the shader — and its PART — the piece of dress or kit it belongs to,
   so the colour comes from the regiment's palette row, never from the geometry. Sizes are in metres, the figure stands at the
   origin facing north (−z), x to its right. The joints the shader turns about are exported (JOINT, HORSE): one table for the
   model and its motion. */
import * as THREE from 'three';

/* bones of a man (the foot soldier, the gunner and the rider share them) */
export const B = {
  root: 0, torso: 1, head: 2, thighL: 3, shinL: 4, thighR: 5, shinR: 6,
  upperArmL: 7, foreArmL: 8, upperArmR: 9, foreArmR: 10, musket: 11,
  /* the horse's own */
  body: 12, neck: 13, legFL: 14, legFLlow: 15, legFR: 16, legFRlow: 17, legHL: 18, legHLlow: 19, legHR: 20, legHRlow: 21, tail: 22,
  /* the gun's own */
  barrel: 23, carriage: 24, wheel: 25,
  /* the feet and the hoofs (kept flat on the ground by the shader), the coat's tails, the horse's head */
  footL: 26, footR: 27, tails: 28, hoofFL: 29, hoofFR: 30, hoofHL: 31, hoofHR: 32, hhead: 33,
} as const;

/* parts: the columns of a palette row */
export const P = {
  coat: 0, collar: 1, cuffs: 2, lapels: 3, trousers: 4, headgear: 5, plume: 6, skin: 7, belts: 8, metal: 9, boots: 10,
  pack: 11, wood: 12, steel: 13, flash: 14, armour: 15,
  /* the saddle cloth (its colour is not on the plates: uncoloured), and a horse's own coat (a natural colour, not a uniform) */
  cloth: 16, hide: 17,
} as const;
export const PARTS = 18;

type V3 = [number, number, number];
/* the man's joints in his rest pose (the shader turns each bone about its joint) */
export const JOINT = {
  hipL: [-0.095, 0.9, 0], hipR: [0.095, 0.9, 0], kneeL: [-0.095, 0.48, 0], kneeR: [0.095, 0.48, 0],
  ankleL: [-0.095, 0.08, 0], ankleR: [0.095, 0.08, 0],
  shoulderL: [-0.19, 1.41, 0], shoulderR: [0.19, 1.41, 0], elbowL: [-0.215, 1.12, 0], elbowR: [0.215, 1.12, 0], waist: [0, 0.96, 0], neck: [0, 1.47, 0],
} as const;
/* the horse's joints: the elbow and the stifle (where a leg leaves the body), the knee and the hock, the fetlock */
export const HORSE = {
  fore: { x: 0.155, z: -0.56, top: 1.04, knee: 0.5, fetlock: 0.15 },
  hind: { x: 0.165, z: 0.6, top: 1.08, knee: 0.56, fetlock: 0.15, hockBack: 0.1 },
  withers: 1.52,
} as const;

class Builder {
  readonly pos: number[] = [];
  readonly nrm: number[] = [];
  readonly bone: number[] = [];
  readonly part: number[] = [];
  readonly idx: number[] = [];

  private push(p: readonly number[], n: readonly number[], bone: number, part: number): number {
    const i = this.pos.length / 3;
    this.pos.push(p[0]!, p[1]!, p[2]!); this.nrm.push(n[0]!, n[1]!, n[2]!); this.bone.push(bone); this.part.push(part);
    return i;
  }

  /** A box (optionally tapered: the top face scaled by `top`), centred at c, turned about x by `tilt` round its own centre. */
  box(w: number, h: number, d: number, c: V3, bone: number, part: number, top: [number, number] = [1, 1], tilt = 0, yaw = 0, roll = 0): this {
    const [cx, cy, cz] = c, hx = w / 2, hy = h / 2, hz = d / 2;
    const rot = (x: number, y: number, z: number): V3 => {
      if (roll) { const cs = Math.cos(roll), sn = Math.sin(roll); [x, y] = [cs * x - sn * y, sn * x + cs * y]; }
      if (tilt) { const cs = Math.cos(tilt), sn = Math.sin(tilt); [y, z] = [cs * y - sn * z, sn * y + cs * z]; }
      if (yaw) { const cs = Math.cos(yaw), sn = Math.sin(yaw); [x, z] = [cs * x - sn * z, sn * x + cs * z]; }
      return [x, y, z];
    };
    const v = (sx: number, sy: number, sz: number): V3 => {
      const k = sy > 0 ? top : [1, 1];
      const [x, y, z] = rot(sx * hx * k[0]!, sy * hy, sz * hz * k[1]!);
      return [cx + x, cy + y, cz + z];
    };
    const faces: V3[][] = [
      [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)], [v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1)],
      [v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1)], [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)],
      [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)], [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)],
    ];
    for (const f of faces) this.flat(f, bone, part);
    return this;
  }

  private flat(q: V3[], bone: number, part: number): void {
    const [a, b, , d] = q as [V3, V3, V3, V3];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
    n = [n[0]! / l, n[1]! / l, n[2]! / l];
    const i = q.map((p) => this.push(p, n, bone, part));
    this.idx.push(i[0]!, i[1]!, i[2]!, i[0]!, i[2]!, i[3]!);
  }

  /** A grid of vertices (rings × segments) with their own normals, stitched into quads; `closed` joins the last segment to the first. */
  private grid(rings: { p: V3; n: V3 }[][], bone: number, part: number, closed = true): void {
    const base = this.pos.length / 3, seg = rings[0]!.length;
    for (const ring of rings) for (const v of ring) this.push(v.p, v.n, bone, part);
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < (closed ? seg : seg - 1); s++) {
      const a = base + r * seg + s, b = base + r * seg + ((s + 1) % seg), c = a + seg, d = b + seg;
      this.idx.push(a, c, b, b, c, d);
    }
  }

  /** An ellipsoid of radii r round c, `seg` round and `rings` from pole to pole. */
  ell(c: V3, r: V3, bone: number, part: number, seg = 8, rings = 6): this {
    const out: { p: V3; n: V3 }[][] = [];
    for (let i = 0; i <= rings; i++) {
      const th = (i / rings) * Math.PI, sy = Math.cos(th), sr = Math.sin(th), ring: { p: V3; n: V3 }[] = [];
      for (let s = 0; s < seg; s++) {
        const ph = (s / seg) * Math.PI * 2, x = Math.cos(ph) * sr, z = Math.sin(ph) * sr;
        const n: V3 = [x / r[0], sy / r[1], z / r[2]], l = Math.hypot(...n);
        ring.push({ p: [c[0] + x * r[0], c[1] + sy * r[1], c[2] + z * r[2]], n: [n[0] / l, n[1] / l, n[2] / l] });
      }
      out.push(ring);
    }
    this.grid(out, bone, part);
    return this;
  }

  /** A tapered capsule from a (radius ra) to b (radius rb): a limb, a stock, a barrel; rounded ends of `cap` rings. */
  cap(a: V3, b: V3, ra: number, rb: number, bone: number, part: number, seg = 8, cap = 2, flat: [number, number] = [1, 1]): this {
    const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(ax[0]!, ax[1]!, ax[2]!) || 1;
    const t = [ax[0]! / len, ax[1]! / len, ax[2]! / len];
    /* two directions across the axis */
    const ref = Math.abs(t[1]!) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let u = [t[1]! * ref[2]! - t[2]! * ref[1]!, t[2]! * ref[0]! - t[0]! * ref[2]!, t[0]! * ref[1]! - t[1]! * ref[0]!];
    const ul = Math.hypot(u[0]!, u[1]!, u[2]!); u = u.map((q) => q / ul);
    const w = [t[1]! * u[2]! - t[2]! * u[1]!, t[2]! * u[0]! - t[0]! * u[2]!, t[0]! * u[1]! - t[1]! * u[0]!];
    const rings: { p: V3; n: V3 }[][] = [];
    const ring = (o: number[], r: number, along: number): void => {
      const out: { p: V3; n: V3 }[] = [];
      for (let s = 0; s < seg; s++) {
        const ph = (s / seg) * Math.PI * 2, cu = Math.cos(ph) * flat[0], cw = Math.sin(ph) * flat[1];
        const d = [u[0]! * cu + w[0]! * cw, u[1]! * cu + w[1]! * cw, u[2]! * cu + w[2]! * cw];
        const nn = [d[0]! * Math.sqrt(1 - along * along) + t[0]! * along, d[1]! * Math.sqrt(1 - along * along) + t[1]! * along, d[2]! * Math.sqrt(1 - along * along) + t[2]! * along];
        const nl = Math.hypot(nn[0]!, nn[1]!, nn[2]!) || 1;
        out.push({ p: [o[0]! + d[0]! * r, o[1]! + d[1]! * r, o[2]! + d[2]! * r], n: [nn[0]! / nl, nn[1]! / nl, nn[2]! / nl] });
      }
      rings.push(out);
    };
    /* the end cap at a, the body, the end cap at b */
    for (let k = cap; k >= 1; k--) {
      const th = (k / (cap + 1)) * (Math.PI / 2), s = Math.sin(th), co = Math.cos(th);
      ring([a[0] - t[0]! * s * ra, a[1] - t[1]! * s * ra, a[2] - t[2]! * s * ra], ra * co, -s);
    }
    ring(a, ra, 0); ring(b, rb, 0);
    for (let k = 1; k <= cap; k++) {
      const th = (k / (cap + 1)) * (Math.PI / 2), s = Math.sin(th), co = Math.cos(th);
      ring([b[0] + t[0]! * s * rb, b[1] + t[1]! * s * rb, b[2] + t[2]! * s * rb], rb * co, s);
    }
    this.grid(rings, bone, part);
    /* close the two ends with a point each */
    const first = this.pos.length / 3 - rings.length * seg, last = this.pos.length / 3 - seg;
    const tip = (o: number[], n: number[], ring0: number, flip: boolean): void => {
      const c = this.push(o, n, bone, part);
      for (let s = 0; s < seg; s++) { const i0 = ring0 + s, i1 = ring0 + ((s + 1) % seg); if (flip) this.idx.push(c, i1, i0); else this.idx.push(c, i0, i1); }
    };
    tip([a[0] - t[0]! * ra, a[1] - t[1]! * ra, a[2] - t[2]! * ra], [-t[0]!, -t[1]!, -t[2]!], first, false);
    tip([b[0] + t[0]! * rb, b[1] + t[1]! * rb, b[2] + t[2]! * rb], t, last, true);
    return this;
  }

  /** A trunk lathed along y from elliptic sections [y, half-width x, half-depth z, z of the section's centre]. */
  lathe(sec: [number, number, number, number?][], cx: number, bone: number, part: number, seg = 10, capTop = true, capBottom = true): this {
    const rings: { p: V3; n: V3 }[][] = [];
    for (let i = 0; i < sec.length; i++) {
      const [y, rx, rz, cz = 0] = sec[i]!;
      const prev = sec[Math.max(0, i - 1)]!, next = sec[Math.min(sec.length - 1, i + 1)]!;
      /* the slope of the outline gives the normal its tilt */
      const dy = next[0] - prev[0] || 1e-3, dr = (next[1] + next[2]) / 2 - (prev[1] + prev[2]) / 2;
      const ring: { p: V3; n: V3 }[] = [];
      for (let s = 0; s < seg; s++) {
        const ph = (s / seg) * Math.PI * 2, x = Math.cos(ph), z = Math.sin(ph);
        const n: V3 = [x / rx, -dr / dy / ((rx + rz) / 2), z / rz], l = Math.hypot(...n);
        ring.push({ p: [cx + x * rx, y, cz + z * rz], n: [n[0] / l, n[1] / l, n[2] / l] });
      }
      rings.push(ring);
    }
    const base = this.pos.length / 3;
    this.grid(rings, bone, part);
    const end = (i: number, up: boolean): void => {
      const [y, , , cz = 0] = sec[i]!, ring0 = base + i * seg;
      const c = this.push([cx, y, cz], [0, up ? 1 : -1, 0], bone, part);
      for (let s = 0; s < seg; s++) { const i0 = ring0 + s, i1 = ring0 + ((s + 1) % seg); if (up) this.idx.push(c, i1, i0); else this.idx.push(c, i0, i1); }
    };
    if (capTop) end(sec.length - 1, true);
    if (capBottom) end(0, false);
    return this;
  }

  /** A body lathed along z (a horse's barrel, a gun's barrel): sections [z, half-width x, half-height y, y of the centre]. */
  loft(sec: [number, number, number, number][], bone: number, part: number, seg = 10): this {
    const rings: { p: V3; n: V3 }[][] = [];
    for (let i = 0; i < sec.length; i++) {
      const [z, rx, ry, cy] = sec[i]!;
      const prev = sec[Math.max(0, i - 1)]!, next = sec[Math.min(sec.length - 1, i + 1)]!;
      const dz = next[0] - prev[0] || 1e-3, dr = (next[1] + next[2]) / 2 - (prev[1] + prev[2]) / 2;
      const ring: { p: V3; n: V3 }[] = [];
      for (let s = 0; s < seg; s++) {
        const ph = (s / seg) * Math.PI * 2, x = Math.cos(ph), y = Math.sin(ph);
        const n: V3 = [x / rx, y / ry, -dr / dz / ((rx + ry) / 2)], l = Math.hypot(...n);
        ring.push({ p: [x * rx, cy + y * ry, z], n: [n[0] / l, n[1] / l, n[2] / l] });
      }
      rings.push(ring);
    }
    const base = this.pos.length / 3;
    this.grid(rings, bone, part);
    for (const [i, dir] of [[0, -1], [sec.length - 1, 1]] as const) {
      const [z, , , cy] = sec[i]!, ring0 = base + i * seg;
      const c = this.push([0, cy, z], [0, 0, dir], bone, part);
      for (let s = 0; s < seg; s++) { const i0 = ring0 + s, i1 = ring0 + ((s + 1) % seg); if (dir > 0) this.idx.push(c, i0, i1); else this.idx.push(c, i1, i0); }
    }
    return this;
  }

  /** A cylinder along y (radius at the bottom r0, at the top r1), `n` sides, capped. */
  cyl(r0: number, r1: number, h: number, c: V3, bone: number, part: number, n = 8): this {
    return this.lathe([[c[1] - h / 2, r0, r0, c[2]], [c[1] + h / 2, r1, r1, c[2]]], c[0], bone, part, n);
  }

  /** A cylinder lying along x (a wheel, an axle), centred at c. */
  wheel(r: number, w: number, c: V3, bone: number, part: number, n = 12, solid = true): this {
    const start = this.pos.length / 3;
    this.lathe([[-w / 2, r, r], [w / 2, r, r]], 0, bone, part, n, solid, solid);
    for (let i = start * 3; i < this.pos.length; i += 3) {
      const x = this.pos[i]!, y = this.pos[i + 1]!, z = this.pos[i + 2]!, nx = this.nrm[i]!, ny = this.nrm[i + 1]!, nz = this.nrm[i + 2]!;
      this.pos[i] = y + c[0]; this.pos[i + 1] = x + c[1]; this.pos[i + 2] = z + c[2];
      this.nrm[i] = ny; this.nrm[i + 1] = nx; this.nrm[i + 2] = nz;
    }
    return this;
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

/* the headgear on a head whose crown is at `top`: shako (bell-topped, peaked), kiver (taller, straighter), bearskin, helmet */
function headgear(b: Builder, kind: Headgear, top: number, near: boolean, bone: number, z = 0): void {
  const brow = top - 0.075;
  if (kind === 'shako' || kind === 'kiver') {
    const h = kind === 'shako' ? 0.19 : 0.2, flare = kind === 'shako' ? 1.12 : 1.05;
    b.lathe([[brow, 0.098, 0.106, z + 0.004], [brow + h * 0.55, 0.101 * (1 + (flare - 1) * 0.5), 0.108 * (1 + (flare - 1) * 0.5), z + 0.004], [brow + h, 0.101 * flare, 0.108 * flare, z + 0.004]], 0, bone, P.headgear, near ? 10 : 5, true, near);
    if (near) {
      b.box(0.17, 0.012, 0.075, [0, brow + 0.006, z - 0.135], bone, P.boots, [1, 1], -0.22);             // the peak
      b.box(0.075, 0.075, 0.012, [0, brow + h * 0.48, z - 0.112], bone, P.metal);                         // the plate
      b.cyl(0.026, 0.03, 0.045, [0, brow + h + 0.03, z - 0.085], bone, P.plume, 6);                // the pompon
      b.box(0.2, 0.014, 0.21, [0, brow + h - 0.008, z + 0.004], bone, P.boots, [1.06, 1.06]);              // the top band
    }
  } else if (kind === 'bearskin') {
    b.lathe([[brow, 0.1, 0.11, z], [brow + 0.18, 0.13, 0.135, z], [brow + 0.33, 0.11, 0.115, z], [brow + 0.36, 0.06, 0.06, z]], 0, bone, P.headgear, near ? 10 : 6);
    if (near) b.cyl(0.018, 0.024, 0.22, [0.11, brow + 0.22, z + 0.03], bone, P.plume, 5);
  } else if (kind === 'bicorne') {
    b.box(0.42, 0.15, 0.08, [0, brow + 0.08, z], bone, P.headgear, [0.5, 1]);
  } else if (kind === 'helmet') {
    b.ell([0, brow + 0.04, z], [0.11, 0.1, 0.12], bone, P.headgear, near ? 10 : 6, near ? 5 : 3);
    if (near) {
      b.box(0.035, 0.1, 0.24, [0, brow + 0.15, z + 0.02], bone, P.metal);                                  // the crest
      b.cap([0, brow + 0.17, z - 0.08], [0, brow + 0.08, z + 0.24], 0.03, 0.05, bone, P.plume, 6, 1);     // the horsehair
      b.box(0.2, 0.012, 0.06, [0, brow - 0.02, z - 0.12], bone, P.metal, [1, 1], -0.2);                    // the peak
    }
  }
}

/** The foot soldier. `detail` 0 is the near figure (rounded, about twelve hundred triangles), 1 the far one (about two
    hundred). The musket is modelled upright, butt at the origin of its bone; the shader puts it on the shoulder, levels it,
    raises it to aim, rams the charge. */
export function infantryman(detail: 0 | 1, hat: Headgear, opts: { pack?: boolean; tails?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const near = detail === 0;
  const J = JOINT;
  const sg = near ? 7 : 4, cp = near ? 1 : 0;
  for (const [s, thigh, shin, foot] of [[-1, B.thighL, B.shinL, B.footL], [1, B.thighR, B.shinR, B.footR]] as const) {
    const x = 0.095 * s;
    b.cap([x, 0.92, 0.005], [x, J.kneeL[1], 0.0], 0.088, 0.062, thigh, P.trousers, sg, cp);                  // the thigh
    if (near) {
      b.cap([x, J.kneeL[1], 0.0], [x, 0.3, 0.012], 0.06, 0.05, shin, P.trousers, 7, 1);                      // the shin under the knee
      b.cap([x, 0.36, 0.012], [x, J.ankleL[1] + 0.02, 0.0], 0.052, 0.042, shin, P.boots, 6, 1);              // the gaiter
      b.ell([x, 0.05, -0.045], [0.048, 0.042, 0.128], foot, P.boots, 6, 3);                                 // the shoe
    } else {
      b.cap([x, J.kneeL[1], 0.0], [x, J.ankleL[1], 0.0], 0.058, 0.045, shin, P.boots, 4, 0);
      b.box(0.09, 0.08, 0.24, [x, 0.04, -0.045], foot, P.boots);
    }
  }
  /* the trunk: hips, waist, chest, shoulders — the coat */
  if (near) b.lathe([[0.86, 0.165, 0.115, 0.0], [0.97, 0.152, 0.105, -0.004], [1.12, 0.168, 0.118, -0.01], [1.26, 0.182, 0.125, -0.008], [1.38, 0.2, 0.112, 0.0], [1.45, 0.12, 0.075, 0.0]], 0, B.torso, P.coat, 9);
  else b.lathe([[0.84, 0.165, 0.115], [1.12, 0.165, 0.118], [1.38, 0.2, 0.112], [1.46, 0.1, 0.07]], 0, B.torso, P.coat, 5);
  if (near) {
    b.lathe([[1.43, 0.07, 0.068], [1.5, 0.068, 0.066]], 0, B.torso, P.collar, 7, false, false);         // the standing collar
    b.box(0.2, 0.36, 0.02, [0, 1.25, -0.123], B.torso, P.lapels, [1.15, 1]);                            // the breast: lapels or plastron
    /* the tails behind, from the waist to the middle of the thigh */
    if (opts.tails !== false) for (const s of [-1, 1]) b.box(0.13, 0.4, 0.025, [s * 0.072, 0.78, 0.115], B.tails, P.coat, [1.25, 1], 0.12);
    b.lathe([[0.9, 0.17, 0.122], [0.96, 0.168, 0.12]], 0, B.root, P.belts, 9, false, false);            // the waist belt
    /* the cross belts: cartridge box from the left shoulder, bayonet from the right */
    for (const s of [-1, 1]) b.box(0.055, 0.6, 0.012, [0, 1.17, -0.132], B.torso, P.belts, [1, 1], 0, 0, s * 0.52);
    b.box(0.22, 0.15, 0.075, [0.06, 0.95, 0.16], B.root, P.boots, [1, 1], 0.1);                         // the cartridge box
  } else if (opts.tails !== false) b.box(0.26, 0.36, 0.03, [0, 0.8, 0.115], B.tails, P.coat, [1.2, 1], 0.12);
  if (opts.pack !== false) {
    b.box(0.3, 0.32, 0.12, [0, 1.2, 0.2], B.torso, P.pack, [0.98, 1]);                                  // the knapsack
    if (near) b.cap([-0.17, 1.4, 0.2], [0.17, 1.4, 0.2], 0.055, 0.055, B.torso, P.pack, 6, 1);           // the greatcoat rolled on it
  }
  /* arms: sleeve, cuff, hand */
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    const sx = J.shoulderR[0] * s, ex = J.elbowR[0] * s;
    b.cap([sx, J.shoulderR[1], 0], [ex, J.elbowR[1], 0.005], near ? 0.058 : 0.055, 0.046, upper, P.coat, near ? 6 : 4, cp);
    b.cap([ex, J.elbowR[1], 0.005], [ex, 0.9, -0.01], 0.045, 0.037, fore, P.coat, near ? 6 : 4, cp);
    if (near) {
      b.cap([ex, 0.93, -0.01], [ex, 0.88, -0.012], 0.046, 0.043, fore, P.cuffs, 6, 0);
      b.ell([ex, 0.83, -0.01], [0.032, 0.05, 0.042], fore, P.skin, 5, 3);
    }
  }
  /* head and neck: face, a nose, ears */
  if (near) {
    b.cap([0, 1.45, 0.0], [0, 1.53, 0.005], 0.052, 0.05, B.head, P.skin, 6, 0);
    b.ell([0, 1.59, 0.0], [0.078, 0.105, 0.094], B.head, P.skin, 9, 6);
    b.box(0.026, 0.045, 0.03, [0, 1.58, -0.096], B.head, P.skin, [0.6, 0.4], -0.25);
    for (const s of [-1, 1]) b.ell([s * 0.08, 1.59, 0.005], [0.012, 0.03, 0.02], B.head, P.skin, 4, 2);
  } else b.ell([0, 1.59, 0], [0.08, 0.11, 0.095], B.head, P.skin, 5, 3);
  headgear(b, hat, 1.695, near, B.head);
  /* the musket: butt, stock, barrel, bayonet (butt at 0, muzzle at 1.47 m, the bayonet's point at 1.93 m) */
  if (near) {
    b.box(0.045, 0.34, 0.1, [0, 0.17, 0.0], B.musket, P.wood, [0.85, 0.55]);
    b.box(0.036, 0.95, 0.05, [0, 0.8, -0.012], B.musket, P.wood, [0.85, 0.8]);
    b.cap([0, 0.45, -0.036], [0, 1.47, -0.036], 0.011, 0.0095, B.musket, P.steel, 5, 0);
    b.cap([0, 1.47, -0.06], [0, 1.93, -0.06], 0.008, 0.002, B.musket, P.steel, 4, 0);
    b.box(0.008, 0.62, 0.008, [0, 0.95, 0.03], B.musket, P.belts);                                        // the sling
  } else {
    b.box(0.045, 1.3, 0.06, [0, 0.65, 0], B.musket, P.wood, [0.8, 0.6]);
    b.box(0.012, 0.5, 0.012, [0, 1.68, -0.05], B.musket, P.steel);
  }
  /* the flash at the muzzle: scaled up by the shader only at the instant of the shot */
  b.box(0.16, 0.16, 0.16, [0, 1.5, -0.036], B.musket, P.flash);
  return b.geometry();
}

/** A horse with its rider. The horse stands on its four legs facing −z (withers at about 1.52 m); the rider sits on it, his
    legs fixed to the horse's body. Each leg is two bones and a hoof: the shader sets the hoof on the ground and bends the knee
    or the hock to reach it, by the gait. */
export function horseAndRider(detail: 0 | 1, hat: Headgear, opts: { cuirass?: boolean; lance?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const near = detail === 0, H = HORSE;
  const cp = near ? 1 : 0;
  /* the barrel: chest, belly, flank, quarters (sections along z: half-width, half-height, height of the centre) */
  b.loft(near
    ? [[-0.86, 0.06, 0.08, 1.27], [-0.8, 0.17, 0.2, 1.22], [-0.62, 0.22, 0.27, 1.2], [-0.3, 0.24, 0.3, 1.24], [0.05, 0.25, 0.3, 1.25],
      [0.4, 0.24, 0.29, 1.28], [0.62, 0.22, 0.27, 1.3], [0.78, 0.16, 0.21, 1.28], [0.86, 0.06, 0.08, 1.22]]
    : [[-0.84, 0.1, 0.12, 1.25], [-0.6, 0.22, 0.27, 1.2], [0.05, 0.25, 0.3, 1.25], [0.62, 0.22, 0.27, 1.3], [0.84, 0.1, 0.12, 1.24]], B.body, P.hide, near ? 10 : 6);
  /* the neck rising forward from the withers, and the head */
  b.cap([0, 1.36, -0.66], [0, 1.83, -1.0], 0.2, 0.12, B.neck, P.hide, near ? 8 : 5, cp, [0.62, 1]);
  b.cap([0, 1.9, -1.02], [0, 1.6, -1.42], 0.1, 0.07, B.hhead, P.hide, near ? 7 : 4, cp, [0.78, 1]);   // the head, down to the muzzle
  if (near) {
    b.box(0.05, 0.5, 0.12, [0, 1.74, -0.8], B.neck, P.boots, [1, 0.7], -0.6);                           // the mane
    b.ell([0, 1.57, -1.44], [0.07, 0.07, 0.08], B.hhead, P.hide, 6, 3);                                 // the muzzle
    for (const s of [-1, 1]) b.cap([s * 0.05, 1.98, -1.02], [s * 0.065, 2.1, -1.0], 0.025, 0.008, B.hhead, P.hide, 4, 0);  // ears
    b.box(0.2, 0.03, 0.03, [0, 1.63, -1.36], B.hhead, P.belts);                                          // the bridle's noseband
    b.cap([0, 1.36, 0.86], [0, 0.82, 1.0], 0.07, 0.04, B.tail, P.boots, 6, 1);                           // the tail
  } else b.box(0.08, 0.5, 0.1, [0, 1.1, 0.92], B.tail, P.boots, [0.6, 0.6], 0.35);
  /* four legs: forearm (or gaskin), cannon, hoof */
  const legs = [[-1, 'fore', B.legFL, B.legFLlow, B.hoofFL], [1, 'fore', B.legFR, B.legFRlow, B.hoofFR], [-1, 'hind', B.legHL, B.legHLlow, B.hoofHL], [1, 'hind', B.legHR, B.legHRlow, B.hoofHR]] as const;
  for (const [s, kind, up, low, hoof] of legs) {
    const L = kind === 'fore' ? H.fore : H.hind, x = L.x * s, back = kind === 'hind' ? H.hind.hockBack : 0;
    if (kind === 'fore') b.cap([x, L.top + 0.06, L.z - 0.02], [x, L.knee, L.z], 0.085, 0.05, up, P.hide, near ? 6 : 4, cp, [1, 0.8]);
    else b.cap([x, L.top + 0.1, L.z - 0.1], [x, L.knee, L.z + back], 0.11, 0.05, up, P.hide, near ? 6 : 4, cp, [1, 0.75]);
    b.cap([x, L.knee, L.z + back], [x, L.fetlock, L.z + back * 0.3], 0.042, 0.033, low, P.hide, near ? 6 : 4, cp);
    if (near) b.cap([x, L.fetlock, L.z + back * 0.3], [x, 0.05, L.z - 0.04], 0.034, 0.04, hoof, P.boots, 5, 1);
    else b.box(0.08, 0.15, 0.1, [x, 0.075, L.z - 0.02], hoof, P.boots);
  }
  if (near) {
    b.box(0.56, 0.06, 0.62, [0, 1.56, 0.0], B.body, P.cloth, [1, 1]);                                    // the saddle cloth
    b.box(0.36, 0.1, 0.42, [0, 1.6, 0.0], B.body, P.boots, [0.9, 0.9]);                                  // the saddle
    b.cap([-0.2, 1.56, -0.62], [0.2, 1.56, -0.62], 0.05, 0.05, B.body, P.hide, 5, 1);                    // the holsters' roll
  }
  /* the rider: thighs along the flanks, boots down, the torso upright, arms, head */
  for (const s of [-1, 1]) {
    b.cap([s * 0.15, 1.72, 0.08], [s * 0.27, 1.52, -0.28], 0.075, 0.06, B.body, P.trousers, near ? 6 : 4, cp);
    b.cap([s * 0.27, 1.52, -0.28], [s * 0.28, 1.08, -0.18], 0.058, 0.05, B.body, P.boots, near ? 6 : 4, cp);
    if (near) b.ell([s * 0.28, 1.05, -0.24], [0.045, 0.04, 0.12], B.body, P.boots, 5, 3);
  }
  const top = 2.48;
  if (near) {
    b.lathe([[1.68, 0.17, 0.12, 0.05], [1.85, 0.16, 0.11, 0.05], [2.0, 0.18, 0.12, 0.045], [2.12, 0.2, 0.11, 0.05], [2.2, 0.11, 0.07, 0.05]], 0, B.torso, P.coat, 9);
    b.lathe([[2.18, 0.068, 0.066, 0.05], [2.24, 0.066, 0.064, 0.05]], 0, B.torso, P.collar, 7, false, false);
  } else b.lathe([[1.68, 0.17, 0.12, 0.05], [2.12, 0.19, 0.11, 0.05], [2.2, 0.1, 0.07, 0.05]], 0, B.torso, P.coat, 5);
  if (opts.cuirass) b.lathe([[1.82, 0.185, 0.132, 0.05], [2.0, 0.198, 0.138, 0.045], [2.13, 0.205, 0.125, 0.05]], 0, B.torso, P.armour, near ? 9 : 5, false, false);
  else if (near) b.box(0.22, 0.3, 0.02, [0, 2.0, -0.075], B.torso, P.lapels, [1.1, 1]);
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    b.cap([s * 0.2, 2.15, 0.05], [s * 0.22, 1.88, 0.05], 0.055, 0.046, upper, P.coat, near ? 6 : 4, cp);
    b.cap([s * 0.22, 1.88, 0.05], [s * 0.22, 1.64, 0.04], 0.046, 0.04, fore, P.cuffs, near ? 6 : 4, cp);
    if (near) b.ell([s * 0.22, 1.6, 0.04], [0.032, 0.045, 0.04], fore, P.skin, 5, 3);
  }
  if (near) b.cap([0, 2.18, 0.05], [0, 2.27, 0.055], 0.05, 0.048, B.head, P.skin, 6, 0);
  b.ell([0, 2.375, 0.05], [0.078, 0.105, 0.094], B.head, P.skin, near ? 9 : 5, near ? 6 : 3);
  if (hat !== 'none') headgear(b, hat, top, near, B.head, 0.05);
  /* the weapon in the right hand: a sabre (or a lance) held upright, carried by the shader */
  if (opts.lance) b.box(0.025, 2.9, 0.025, [0, 1.45, 0], B.musket, P.wood);
  else { b.box(0.028, 0.86, 0.012, [0, 0.47, 0], B.musket, P.steel, [0.5, 1]); if (near) b.box(0.04, 0.14, 0.03, [0, 0.03, 0], B.musket, P.metal); }
  return b.geometry();
}

/** A field gun on its carriage, facing −z, with its two wheels; `calibre` scales the barrel (a 12-pounder is the largest). */
export function gun(calibre: 'heavy' | 'light'): THREE.InstancedBufferGeometry {
  const b = new Builder();
  const k = calibre === 'heavy' ? 1 : 0.82;
  /* barrel: the breech at the back, the muzzle forward, a swell at the muzzle */
  b.loft([[-1.5 * k, 0.11 * k, 0.11 * k, 1.05], [-1.42 * k, 0.1 * k, 0.1 * k, 1.05], [-1.2 * k, 0.095 * k, 0.095 * k, 1.05], [0.3 * k, 0.15 * k, 0.15 * k, 1.05],
    [0.62 * k, 0.17 * k, 0.17 * k, 1.05], [0.75 * k, 0.12 * k, 0.12 * k, 1.05], [0.85 * k, 0.06 * k, 0.06 * k, 1.05]], B.barrel, P.metal, 12);
  /* carriage: two cheeks and the trail running back to the ground */
  b.box(0.1, 0.36, 1.2, [-0.2, 0.92, 0.25], B.carriage, P.wood, [1, 1], -0.12);
  b.box(0.1, 0.36, 1.2, [0.2, 0.92, 0.25], B.carriage, P.wood, [1, 1], -0.12);
  b.box(0.32, 0.18, 1.8, [0, 0.42, 1.55], B.carriage, P.wood, [1, 1], -0.42);
  b.box(1.5, 0.08, 0.08, [0, 0.7, 0], B.carriage, P.steel); // the axle
  /* wheels, 1.4 m across: a rim and its spokes */
  for (const s of [-1, 1]) {
    b.wheel(0.7, 0.1, [0.72 * s, 0.7, 0], B.wheel, P.wood, 18, false).wheel(0.62, 0.1, [0.72 * s, 0.7, 0], B.wheel, P.wood, 18, false);
    b.wheel(0.13, 0.22, [0.72 * s, 0.7, 0], B.wheel, P.wood, 8);
    for (let i = 0; i < 6; i++) b.box(0.04, 1.3, 0.04, [0.72 * s, 0.7, 0], B.wheel, P.wood, [1, 1], (i / 6) * Math.PI);
  }
  /* the flash and the first rush of smoke at the muzzle */
  b.box(0.7, 0.7, 0.9, [0, 1.05, -2.0], B.barrel, P.flash);
  return b.geometry();
}
