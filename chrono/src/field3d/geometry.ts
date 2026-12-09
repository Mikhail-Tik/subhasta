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
   model and its motion.

   Three details: 'far' (about two hundred triangles), 'near' (about thirteen hundred) and 'hero' — the few men nearest the
   eye, with the cut their plate gives (lapels or a plain breast, epaulettes, a plume), buttons, a face, the musket's lock and
   ramrod, a horse's eyes, nostrils, mane, bridle, saddle and stirrups. The parts are built by exported functions (manLegs,
   manTrunk, manArms, manHead, headgear, musket, horseBody, rider): a single figure — a commander, a sovereign — is put
   together from the same pieces. */
import * as THREE from 'three';
import type { UniformDrawing } from '../types/chronoglobe';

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
  /* a gunner's rammer and sponge (shown in the hands of the first of each crew) */
  rammer: 34,
  /* the driver's seat on a team horse: his saddle and his legs (shown on the near horse of a pair only); a limber's wheels */
  seat: 35, lwheel: 36,
} as const;

/* parts: the columns of a palette row */
export const P = {
  coat: 0, collar: 1, cuffs: 2, lapels: 3, trousers: 4, headgear: 5, plume: 6, skin: 7, belts: 8, metal: 9, boots: 10,
  pack: 11, wood: 12, steel: 13, flash: 14, armour: 15,
  /* the saddle cloth (its colour is not on the plates: uncoloured), and a horse's own coat (a natural colour, not a uniform) */
  cloth: 16, hide: 17, epaulettes: 18,
  /* an officer's sash: the plates give the rank and file only, so its colour is never set — drawn uncoloured */
  sash: 19,
  /* the cords (этишкет) on the shako or kiver: the plates do not name their colour either */
  cords: 20,
} as const;
export const PARTS = 21;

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

/** The figure's builder: rounded pieces with their own normals, each vertex with its bone and part. */
export class Builder {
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

  /** Another builder's figure put into this one: turned by `yaw` about y, moved to `at`, all its vertices on one bone. */
  merge(o: Builder, at: V3, yaw: number, bone: number): this {
    const base = this.pos.length / 3, c = Math.cos(yaw), s = Math.sin(yaw);
    for (let i = 0; i < o.pos.length / 3; i++) {
      const x = o.pos[i * 3]!, y = o.pos[i * 3 + 1]!, z = o.pos[i * 3 + 2]!, nx = o.nrm[i * 3]!, ny = o.nrm[i * 3 + 1]!, nz = o.nrm[i * 3 + 2]!;
      this.pos.push(c * x - s * z + at[0], y + at[1], s * x + c * z + at[2]); this.nrm.push(c * nx - s * nz, ny, s * nx + c * nz);
      this.bone.push(bone); this.part.push(o.part[i]!);
    }
    for (const k of o.idx) this.idx.push(base + k);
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
export type Detail = 'hero' | 'near' | 'far';
const D = (d: Detail | 0 | 1): Detail => (d === 0 ? 'near' : d === 1 ? 'far' : d);

/** What a plate says of the cut of a coat (not its colours): lapels, epaulettes, a plume, tails. Without a plate: a plain coat. */
export interface Cut { lapels: boolean; epaulettes: boolean; plume: boolean; tails: boolean }
export const PLAIN: Cut = { lapels: false, epaulettes: false, plume: false, tails: true };
export function cutOf(d: UniformDrawing | null | undefined): Cut {
  if (!d) return PLAIN;
  const named = (c?: string): boolean => !!c && c !== 'unknown';
  return { lapels: d.body === 'lapelled-coat', epaulettes: !!d.epaulettes, plume: named(d.plume), tails: d.body !== 'kolet' && d.body !== 'dolman' && d.body !== 'kaftan' };
}
export const cutKey = (c: Cut): string => `${+c.lapels}${+c.epaulettes}${+c.plume}${+c.tails}`;

/** The headgear on a head whose crown is at `top`: shako (bell-topped, peaked), kiver (taller, straighter), bearskin, helmet,
 *  bicorne; the hero's with its plate, chin scales and, where the plate names one, its plume. */
export function headgear(b: Builder, kind: Headgear, top: number, detail: Detail | boolean, bone: number, z = 0, cut: Cut = PLAIN): void {
  const d: Detail = typeof detail === 'boolean' ? (detail ? 'near' : 'far') : detail, near = d !== 'far', hero = d === 'hero';
  const brow = top - 0.075;
  if (kind === 'shako' || kind === 'kiver') {
    const h = kind === 'shako' ? 0.19 : 0.2, flare = kind === 'shako' ? 1.12 : 1.05;
    b.lathe([[brow, 0.098, 0.106, z + 0.004], [brow + h * 0.55, 0.101 * (1 + (flare - 1) * 0.5), 0.108 * (1 + (flare - 1) * 0.5), z + 0.004], [brow + h, 0.101 * flare, 0.108 * flare, z + 0.004]], 0, bone, P.headgear, hero ? 16 : near ? 10 : 5, true, near);
    if (near) {
      b.box(0.17, 0.012, 0.075, [0, brow + 0.006, z - 0.135], bone, P.boots, [1, 1], -0.22);             // the peak
      b.box(0.075, 0.075, 0.012, [0, brow + h * 0.48, z - 0.112], bone, P.metal);                         // the plate
      b.box(0.2, 0.014, 0.21, [0, brow + h - 0.008, z + 0.004], bone, P.boots, [1.06, 1.06]);              // the top band
      if (cut.plume && hero) b.cap([0, brow + h + 0.02, z - 0.09], [0, brow + h + 0.26, z - 0.1], 0.022, 0.03, bone, P.plume, 7, 2);
      else b.cyl(0.026, 0.03, 0.045, [0, brow + h + 0.03, z - 0.085], bone, P.plume, 6);                  // the pompon
    }
    if (near) {
      /* the cords (этишкет) across the front, from one side of the top to the other, with a tassel on the right */
      const cy = brow + h * 0.82, low = brow + h * 0.22;
      for (const s of [-1, 1]) b.cap([s * 0.1, cy, z - 0.03], [s * 0.012, low, z - 0.118], 0.006, 0.006, bone, P.cords, hero ? 5 : 4, 0);
      if (hero) { b.cap([0.104, cy, z - 0.02], [0.112, cy - 0.11, z + 0.0], 0.006, 0.006, bone, P.cords, 4, 0); b.ell([0.113, cy - 0.13, z + 0.002], [0.014, 0.024, 0.014], bone, P.cords, 6, 3); }
    }
    if (hero) {
      /* the plate's lozenge and the chin scales down both cheeks */
      b.box(0.05, 0.05, 0.01, [0, brow + h * 0.48, z - 0.12], bone, P.metal, [1, 1], 0, 0, Math.PI / 4);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ell([s * 0.094, brow - 0.012 - i * 0.03, z - 0.035 + i * 0.008], [0.012, 0.016, 0.012], bone, P.metal, 5, 3);
    }
  } else if (kind === 'bearskin') {
    b.lathe([[brow, 0.1, 0.11, z], [brow + 0.18, 0.13, 0.135, z], [brow + 0.33, 0.11, 0.115, z], [brow + 0.36, 0.06, 0.06, z]], 0, bone, P.headgear, hero ? 14 : near ? 10 : 6);
    if (near) b.cyl(0.018, 0.024, 0.22, [0.11, brow + 0.22, z + 0.03], bone, P.plume, 5);
  } else if (kind === 'bicorne') {
    b.box(0.42, 0.15, 0.08, [0, brow + 0.08, z], bone, P.headgear, [0.5, 1]);
  } else if (kind === 'helmet') {
    b.ell([0, brow + 0.04, z], [0.11, 0.1, 0.12], bone, P.headgear, hero ? 14 : near ? 10 : 6, hero ? 7 : near ? 5 : 3);
    if (near) {
      b.box(0.035, 0.1, 0.24, [0, brow + 0.15, z + 0.02], bone, P.metal);                                  // the crest
      b.cap([0, brow + 0.17, z - 0.08], [0, brow + 0.08, z + 0.24], 0.03, 0.05, bone, P.plume, 6, 1);     // the horsehair
      b.box(0.2, 0.012, 0.06, [0, brow - 0.02, z - 0.12], bone, P.metal, [1, 1], -0.2);                    // the peak
    }
  }
}

/** A man's legs: thighs, shins in gaiters, shoes (bones thigh, shin, foot each side). */
export function manLegs(b: Builder, detail: Detail): void {
  const J = JOINT, near = detail !== 'far', hero = detail === 'hero';
  const sg = hero ? 10 : near ? 7 : 4, cp = near ? 1 : 0;
  for (const [s, thigh, shin, foot] of [[-1, B.thighL, B.shinL, B.footL], [1, B.thighR, B.shinR, B.footR]] as const) {
    const x = 0.095 * s;
    b.cap([x, 0.92, 0.005], [x, J.kneeL[1], 0.0], 0.088, 0.062, thigh, P.trousers, sg, cp);                  // the thigh
    if (near) {
      b.cap([x, J.kneeL[1], 0.0], [x, 0.345, 0.01], 0.06, 0.049, shin, P.trousers, sg, 1);                   // the shin under the knee
      b.cap([x, 0.385, 0.012], [x, J.ankleL[1] + 0.02, 0.0], 0.057, 0.044, shin, P.boots, hero ? 9 : 6, 1);  // the gaiter, over the trousers
      b.ell([x, 0.05, -0.045], [0.048, 0.042, 0.128], foot, P.boots, hero ? 9 : 6, hero ? 5 : 3);          // the shoe
      if (hero) for (let i = 0; i < 5; i++) b.ell([x + s * 0.05, 0.12 + i * 0.05, -0.02], [0.007, 0.007, 0.007], shin, P.metal, 4, 2);  // the gaiter's buttons
    } else {
      b.cap([x, J.kneeL[1], 0.0], [x, J.ankleL[1], 0.0], 0.058, 0.045, shin, P.boots, 4, 0);
      b.box(0.09, 0.08, 0.24, [x, 0.04, -0.045], foot, P.boots);
    }
  }
}

/** The coat and the kit on it: trunk, collar, breast (lapels or the coat's own front, with its buttons), tails, epaulettes,
 *  waist and cross belts, cartridge box, knapsack with the greatcoat rolled on it. */
export function manTrunk(b: Builder, detail: Detail, cut: Cut = PLAIN, opts: { pack?: boolean; officer?: boolean } = {}): void {
  const near = detail !== 'far', hero = detail === 'hero', officer = !!opts.officer;
  if (near) b.lathe([[0.86, 0.165, 0.115, 0.0], [0.97, 0.152, 0.105, -0.004], [1.12, 0.168, 0.118, -0.01], [1.26, 0.182, 0.125, -0.008], [1.38, 0.2, 0.112, 0.0], [1.45, 0.12, 0.075, 0.0]], 0, B.torso, P.coat, hero ? 14 : 9);
  else b.lathe([[0.84, 0.165, 0.115], [1.12, 0.165, 0.118], [1.38, 0.2, 0.112], [1.46, 0.1, 0.07]], 0, B.torso, P.coat, 5);
  if (near) {
    b.lathe([[1.43, 0.07, 0.068], [1.5, 0.068, 0.066]], 0, B.torso, P.collar, hero ? 12 : 7, false, false);   // the standing collar
    if (hero && cut.lapels) {
      /* two lapels, narrowing to the waist, each with its buttons */
      for (const s of [-1, 1]) {
        b.box(0.085, 0.36, 0.014, [s * 0.05, 1.25, -0.126], B.torso, P.lapels, [1.3, 1], 0, 0, s * 0.06);
        for (let i = 0; i < 6; i++) b.ell([s * 0.085, 1.1 + i * 0.055, -0.135], [0.008, 0.008, 0.006], B.torso, P.metal, 5, 3);
      }
    } else {
      /* the breast: the plates' drawings do not say single- or double-breasted, so no row of buttons is guessed */
      b.box(0.2, 0.36, 0.02, [0, 1.25, -0.123], B.torso, P.lapels, [1.15, 1]);
    }
    /* the tails behind, from the waist to the middle of the thigh */
    if (cut.tails) for (const s of [-1, 1]) {
      b.box(0.13, 0.4, 0.025, [s * 0.072, 0.78, 0.115], B.tails, P.coat, [1.25, 1], 0.12);
      if (hero) b.box(0.03, 0.36, 0.028, [s * 0.11, 0.79, 0.118], B.tails, P.lapels, [1.2, 1], 0.12);      // the turnbacks' edge
    }
    if (officer) {
      /* an officer: no cross belts and no cartridge box; a sash round the waist, its ends at the left hip; the sword's
         scabbard; epaulettes in the metal of the buttons (a reconstruction: the plates draw the rank and file) */
      b.lathe([[0.9, 0.172, 0.125], [0.935, 0.178, 0.13], [0.975, 0.172, 0.124]], 0, B.root, P.sash, hero ? 14 : 9, false, false);
      for (const dx of [0, 0.035]) b.cap([-0.165 - dx, 0.9, 0.02 + dx], [-0.175 - dx, 0.68, 0.03 + dx], 0.016, 0.024, B.root, P.sash, 6, 1);
      b.cap([-0.19, 0.9, -0.03], [-0.23, 0.2, 0.2], 0.017, 0.011, B.root, P.boots, hero ? 7 : 5, 1, [1, 0.6]);
      if (hero) b.cap([-0.229, 0.22, 0.195], [-0.233, 0.15, 0.213], 0.013, 0.008, B.root, P.metal, 6, 1, [1, 0.6]);
      for (const s of [-1, 1]) {
        b.ell([s * 0.19, 1.43, 0.0], [0.065, 0.02, 0.058], B.torso, P.metal, hero ? 8 : 6, 3);
        if (hero) b.lathe([[1.355, 0.072, 0.062], [1.43, 0.056, 0.05]], s * 0.207, B.torso, P.metal, 8, false, false);
      }
    } else {
      b.lathe([[0.9, 0.17, 0.122], [0.96, 0.168, 0.12]], 0, B.root, P.belts, hero ? 14 : 9, false, false);    // the waist belt
      /* the cross belts: cartridge box from the left shoulder, bayonet from the right */
      for (const s of [-1, 1]) b.box(0.055, 0.6, 0.012, [0, 1.17, -0.132], B.torso, P.belts, [1, 1], 0, 0, s * 0.52);
      b.box(0.22, 0.15, 0.075, [0.06, 0.95, 0.16], B.root, P.boots, [1, 1], 0.1);                           // the cartridge box
      if (hero) {
        b.box(0.23, 0.07, 0.08, [0.06, 1.0, 0.165], B.root, P.boots, [1, 1], 0.1);                          // its flap
        b.box(0.045, 0.32, 0.03, [-0.17, 0.78, 0.06], B.root, P.boots, [1, 0.8], 0.15);                     // the bayonet's scabbard
      }
    }
    if (cut.epaulettes && !officer) for (const s of [-1, 1]) {
      b.ell([s * 0.19, 1.43, 0.0], [0.06, 0.018, 0.055], B.torso, P.epaulettes, hero ? 8 : 6, 3);
      if (hero) b.lathe([[1.36, 0.07, 0.06], [1.43, 0.055, 0.05]], s * 0.205, B.torso, P.epaulettes, 8, false, false);   // the fringe
    }
  } else if (cut.tails) b.box(0.26, 0.36, 0.03, [0, 0.8, 0.115], B.tails, P.coat, [1.2, 1], 0.12);
  if (opts.pack !== false) {
    /* the knapsack (rounded at its edges near the eye) and the greatcoat rolled on it — the greatcoat's cloth, not the pack's */
    if (near) b.lathe([[1.04, 0.125, 0.045, 0.2], [1.06, 0.15, 0.062, 0.2], [1.2, 0.155, 0.066, 0.2], [1.34, 0.15, 0.062, 0.2], [1.36, 0.125, 0.045, 0.2]], 0, B.torso, P.pack, hero ? 14 : 8);
    else b.box(0.3, 0.32, 0.12, [0, 1.2, 0.2], B.torso, P.pack, [0.98, 1]);
    if (near) b.cap([-0.17, 1.41, 0.2], [0.17, 1.41, 0.2], 0.056, 0.056, B.torso, P.cloth, hero ? 10 : 6, 1);
    if (hero) for (const s of [-1, 1]) b.box(0.025, 0.36, 0.01, [s * 0.1, 1.22, -0.12], B.torso, P.belts, [1, 1], -0.05);  // its straps
  }
}

/** Arms: sleeves, cuffs, hands (bones upper and fore arm each side). */
export function manArms(b: Builder, detail: Detail): void {
  const J = JOINT, near = detail !== 'far', hero = detail === 'hero', cp = near ? 1 : 0, sg = hero ? 9 : near ? 6 : 4;
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    const sx = J.shoulderR[0] * s, ex = J.elbowR[0] * s;
    b.cap([sx, J.shoulderR[1], 0], [ex, J.elbowR[1], 0.005], near ? 0.058 : 0.055, 0.046, upper, P.coat, sg, cp);
    b.cap([ex, J.elbowR[1], 0.005], [ex, 0.9, -0.01], 0.045, 0.037, fore, P.coat, sg, cp);
    if (near) {
      b.cap([ex, 0.93, -0.01], [ex, 0.88, -0.012], 0.046, 0.043, fore, P.cuffs, sg, 0);
      b.ell([ex, 0.83, -0.01], [0.032, 0.05, 0.042], fore, P.skin, hero ? 8 : 5, hero ? 5 : 3);
      if (hero) b.cap([ex + s * 0.018, 0.82, -0.04], [ex + s * 0.03, 0.79, -0.05], 0.013, 0.01, fore, P.skin, 5, 1);   // the thumb
    }
  }
}

/** The head and the neck, the crown at y0 + 1.695: a face without caricature — the nose, the brow, the ears, the eyes in their
 *  sockets, the chin. */
export function manHead(b: Builder, detail: Detail, z = 0, y0 = 0): void {
  const near = detail !== 'far', hero = detail === 'hero', y = (v: number): number => v + y0;
  if (near) {
    b.cap([0, y(1.45), z], [0, y(1.53), z + 0.005], 0.052, 0.05, B.head, P.skin, hero ? 9 : 6, 0);
    b.ell([0, y(1.588), z], [0.082, 0.113, 0.098], B.head, P.skin, hero ? 14 : 9, hero ? 10 : 6);
    b.box(0.026, 0.045, 0.03, [0, y(1.58), z - 0.096], B.head, P.skin, [0.6, 0.4], -0.25);
    for (const s of [-1, 1]) b.ell([s * 0.08, y(1.59), z + 0.005], [0.012, 0.03, 0.02], B.head, P.skin, hero ? 6 : 4, 2);
    if (hero) {
      /* a calm face: the chin, the cheekbones, eyes a little in their sockets under level brows, a closed mouth */
      b.ell([0, y(1.505), z - 0.074], [0.036, 0.026, 0.024], B.head, P.skin, 8, 4);                              // the chin
      for (const s of [-1, 1]) {
        b.ell([s * 0.045, y(1.575), z - 0.07], [0.028, 0.02, 0.022], B.head, P.skin, 7, 4);                     // the cheekbones
        b.ell([s * 0.03, y(1.603), z - 0.086], [0.0095, 0.0055, 0.005], B.head, P.boots, 6, 3);                 // the eyes
        b.box(0.03, 0.0055, 0.01, [s * 0.031, y(1.619), z - 0.09], B.head, P.hide, [1, 1], 0.08);               // the brows, level
      }
      b.box(0.03, 0.0045, 0.008, [0, y(1.541), z - 0.092], B.head, P.hide);                                      // the mouth, closed
    }
  } else b.ell([0, y(1.59), z], [0.08, 0.11, 0.095], B.head, P.skin, 5, 3);
}

/** The musket (butt at the origin of its bone, the muzzle at 1.47 m, the bayonet's point at 1.93 m): stock, barrel, bayonet, sling;
 *  the hero's with its lock, trigger guard, bands and ramrod. The flash at the muzzle is scaled up by the shader at the shot. */
export function musket(b: Builder, detail: Detail): void {
  if (detail !== 'far') {
    const hero = detail === 'hero';
    b.box(0.045, 0.34, 0.1, [0, 0.17, 0.0], B.musket, P.wood, [0.85, 0.55]);
    b.box(0.036, 0.95, 0.05, [0, 0.8, -0.012], B.musket, P.wood, [0.85, 0.8]);
    b.cap([0, 0.45, -0.036], [0, 1.47, -0.036], 0.011, 0.0095, B.musket, P.steel, hero ? 8 : 5, 0);
    b.cap([0, 1.47, -0.06], [0, 1.93, -0.06], 0.008, 0.002, B.musket, P.steel, hero ? 6 : 4, 0);
    b.box(0.008, 0.62, 0.008, [0, 0.95, 0.03], B.musket, P.belts);                                        // the sling
    if (hero) {
      b.box(0.012, 0.07, 0.035, [0.024, 0.5, -0.03], B.musket, P.steel);                                    // the lock
      b.box(0.006, 0.05, 0.015, [0.024, 0.53, -0.06], B.musket, P.steel, [1, 1], 0.6);                      // the cock
      b.box(0.012, 0.07, 0.02, [0, 0.44, 0.03], B.musket, P.steel, [1, 1], 0.4);                            // the trigger guard
      for (const y of [0.78, 1.0, 1.2]) b.lathe([[y, 0.022, 0.03, -0.022], [y + 0.012, 0.022, 0.03, -0.022]], 0, B.musket, P.steel, 6, false, false);   // the bands
      b.cap([0, 0.62, -0.05], [0, 1.44, -0.05], 0.004, 0.004, B.musket, P.steel, 4, 0);                    // the ramrod
      b.lathe([[1.42, 0.014, 0.014, -0.06], [1.48, 0.014, 0.014, -0.06]], 0, B.musket, P.steel, 6);         // the bayonet's socket
    }
  } else {
    b.box(0.045, 1.3, 0.06, [0, 0.65, 0], B.musket, P.wood, [0.8, 0.6]);
    b.box(0.012, 0.5, 0.012, [0, 1.68, -0.05], B.musket, P.steel);
  }
  b.box(0.16, 0.16, 0.16, [0, 1.5, -0.036], B.musket, P.flash);
}

/** A gunner's rammer with its sponge, 3 m long, held upright at the side (shown by the shader for the first man of a crew). */
export function rammer(b: Builder): void {
  b.cap([0, 0.02, 0], [0, 2.85, 0], 0.016, 0.016, B.rammer, P.wood, 5, 0);
  b.cap([0, 2.85, 0], [0, 3.05, 0], 0.045, 0.045, B.rammer, P.pack, 6, 1);
}

/** A sword, modelled upright with the grip at the origin of its bone: grip, pommel, a guard with its knuckle bow, the blade
 *  (0.82 m). The shader puts it in the right hand: at the carry against the shoulder, or pointed forward at the charge. */
export function sword(b: Builder, detail: Detail, bone: number = B.musket): void {
  const hero = detail === 'hero';
  b.cap([0, -0.05, 0], [0, 0.07, 0], 0.014, 0.013, bone, P.boots, hero ? 7 : 5, 1);                          // the grip
  b.ell([0, -0.075, 0], [0.018, 0.018, 0.018], bone, P.metal, 6, 3);                                        // the pommel
  b.ell([0, 0.085, 0], [0.02, 0.01, 0.05], bone, P.metal, hero ? 8 : 6, 3);                                 // the guard
  if (hero) b.cap([0, 0.08, -0.045], [0, -0.07, -0.02], 0.005, 0.005, bone, P.metal, 4, 0);                 // the knuckle bow
  b.cap([0, 0.09, 0], [0, 0.9, 0], 0.006, 0.0025, bone, P.steel, hero ? 6 : 4, 0, [1, 2.4]);                 // the blade
}

/** An officer on foot: the regiment's coat without the knapsack, the cross belts and the musket; a sash, epaulettes, the sword
 *  in his hand (bone `musket`: the shader carries it), its scabbard at the left hip. */
export function officer(detail: Detail | 0 | 1, hat: Headgear, opts: { cut?: Cut } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail), cut = opts.cut ?? PLAIN;
  manLegs(b, d);
  manTrunk(b, d, cut, { pack: false, officer: true });
  manArms(b, d);
  manHead(b, d);
  headgear(b, hat, 1.695, d, B.head, 0, cut);
  sword(b, d);
  return b.geometry();
}

/** The foot soldier. `detail` 'near' (0) is the near figure, 'far' (1) the far one, 'hero' the few nearest the eye with the cut
 *  of their plate. The musket is modelled upright, butt at the origin of its bone; the shader puts it on the shoulder, levels
 *  it, raises it to aim, rams the charge. */
export function infantryman(detail: Detail | 0 | 1, hat: Headgear, opts: { pack?: boolean; tails?: boolean; cut?: Cut; crew?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail);
  const cut = { ...(opts.cut ?? PLAIN), ...(opts.tails === false ? { tails: false } : {}) };
  manLegs(b, d);
  manTrunk(b, d, cut, { pack: opts.pack });
  manArms(b, d);
  manHead(b, d);
  headgear(b, hat, 1.695, d, B.head, 0, cut);
  musket(b, d);
  if (opts.crew && d !== 'far') rammer(b);
  return b.geometry();
}

/** A troop horse (withers at about 1.52 m), facing −z, without its rider: barrel, neck and head lofted to the horse's own
 *  profile (the crest rising from the withers to the poll, the throat, the jowl, the face narrowing to the muzzle), ears, eyes,
 *  nostrils, mane and forelock, the tail's dock and hair, four legs of two bones with the knee or the hock, the fetlock and a
 *  hoof; the tack by `tack`: a cavalry saddle on its shabraque with the breast strap and the girth ('cavalry'), or a draught
 *  collar with the traces ('team' — the saddle of the driver who rides the near horse is on bone `seat`). The far horse keeps the
 *  silhouette: a head on a neck, the legs with their joints, never a slab. */
export function horseBody(b: Builder, detail: Detail, opts: { tack?: 'cavalry' | 'team' } = {}): void {
  const near = detail !== 'far', hero = detail === 'hero', H = HORSE, cp = near ? 1 : 0, tack = opts.tack ?? 'cavalry';
  const sg = hero ? 16 : near ? 11 : 6;
  /* the barrel: chest, belly, flank, quarters (sections along z: half-width, half-height, height of the centre) */
  b.loft(near
    ? [[-0.9, 0.08, 0.09, 1.24], [-0.84, 0.215, 0.235, 1.2], [-0.66, 0.25, 0.3, 1.2], [-0.3, 0.265, 0.32, 1.22], [0.05, 0.272, 0.322, 1.22],
      [0.4, 0.265, 0.31, 1.245], [0.62, 0.25, 0.29, 1.265], [0.78, 0.195, 0.23, 1.27], [0.88, 0.08, 0.1, 1.24]]
    : [[-0.86, 0.1, 0.12, 1.22], [-0.62, 0.22, 0.28, 1.2], [0.05, 0.25, 0.3, 1.23], [0.62, 0.23, 0.27, 1.27], [0.86, 0.1, 0.12, 1.24]], B.body, P.hide, sg);
  /* the neck: from the withers and the breast up to the poll, the crest convex, the throat rising to the jaw */
  b.loft(near
    ? [[-1.03, 0.078, 0.105, 1.84], [-0.97, 0.088, 0.14, 1.765], [-0.87, 0.1, 0.185, 1.64], [-0.76, 0.12, 0.235, 1.5], [-0.63, 0.145, 0.27, 1.38], [-0.46, 0.16, 0.26, 1.3]]
    : [[-1.02, 0.08, 0.11, 1.83], [-0.86, 0.1, 0.19, 1.63], [-0.66, 0.14, 0.27, 1.39], [-0.46, 0.16, 0.26, 1.3]], B.neck, P.hide, hero ? 14 : near ? 10 : 5);
  /* the head: the poll and the jowl, the flat of the face, the muzzle */
  b.loft(near
    ? [[-1.53, 0.048, 0.06, 1.59], [-1.47, 0.06, 0.09, 1.615], [-1.34, 0.066, 0.105, 1.7], [-1.21, 0.08, 0.122, 1.775], [-1.09, 0.096, 0.15, 1.81], [-0.98, 0.085, 0.14, 1.845]]
    : [[-1.5, 0.05, 0.07, 1.6], [-1.3, 0.068, 0.105, 1.71], [-1.08, 0.095, 0.15, 1.81], [-0.98, 0.085, 0.14, 1.845]], B.hhead, P.hide, hero ? 14 : near ? 10 : 5);
  for (const s of [-1, 1]) b.cap([s * 0.05, 1.96, -1.0], [s * 0.072, 2.11, -0.965], near ? 0.03 : 0.03, 0.006, B.hhead, P.hide, hero ? 7 : near ? 5 : 3, 0, [0.7, 1]);   // the ears
  if (near) {
    b.ell([0, 1.585, -1.47], [0.06, 0.07, 0.065], B.hhead, P.hide, hero ? 10 : 7, hero ? 6 : 4);                          // the muzzle
    for (const s of [-1, 1]) {
      b.ell([s * 0.089, 1.865, -1.115], [0.017, 0.021, 0.026], B.hhead, P.boots, hero ? 8 : 5, hero ? 5 : 3);             // the eyes
      b.ell([s * 0.03, 1.585, -1.525], [0.011, 0.017, 0.008], B.hhead, P.boots, 6, 3);                                    // the nostrils
    }
    /* the mane along the crest, the forelock between the ears */
    for (let i = 0; i < 6; i++) { const t = i / 5, z = -0.5 - t * 0.49, y = 1.58 + t * 0.38; b.cap([0, y, z], [0, y + 0.03, z - 0.1], 0.03, 0.025, B.neck, P.boots, 5, 1, [0.45, 1]); }
    b.cap([0, 2.0, -1.0], [0, 1.9, -1.1], 0.03, 0.018, B.hhead, P.boots, 5, 1, [0.6, 1]);
    /* the tail: the dock, and the hair falling from it */
    b.cap([0, 1.43, 0.84], [0, 1.22, 1.0], 0.06, 0.045, B.tail, P.hide, 7, 1);
    b.cap([0, 1.26, 0.99], [0, 0.6, 1.07], 0.045, 0.085, B.tail, P.boots, hero ? 10 : 7, 2, [0.55, 1]);
    /* the bridle: browband, cheek straps, noseband; the reins to the withers */
    b.cap([-0.085, 1.94, -1.02], [0.085, 1.94, -1.02], 0.008, 0.008, B.hhead, P.belts, 4, 0);
    for (const s of [-1, 1]) {
      b.cap([s * 0.088, 1.93, -1.03], [s * 0.065, 1.62, -1.4], 0.008, 0.008, B.hhead, P.belts, 4, 0);
      b.cap([s * 0.066, 1.62, -1.4], [s * 0.2, 1.58, -0.45], 0.006, 0.006, B.neck, P.belts, 4, 0);
    }
    b.cap([-0.07, 1.66, -1.4], [0.07, 1.66, -1.4], 0.012, 0.012, B.hhead, P.belts, 4, 0);
  } else {
    b.cap([0, 1.4, 0.85], [0, 0.75, 1.02], 0.055, 0.06, B.tail, P.boots, 4, 0, [0.6, 1]);
  }
  /* four legs: forearm (or gaskin), cannon, hoof; the knee, the hock and the fetlock round */
  const legs = [[-1, 'fore', B.legFL, B.legFLlow, B.hoofFL], [1, 'fore', B.legFR, B.legFRlow, B.hoofFR], [-1, 'hind', B.legHL, B.legHLlow, B.hoofHL], [1, 'hind', B.legHR, B.legHRlow, B.hoofHR]] as const;
  for (const [s, kind, up, low, hoof] of legs) {
    const L = kind === 'fore' ? H.fore : H.hind, x = L.x * s, back = kind === 'hind' ? H.hind.hockBack : 0, ls = hero ? 10 : near ? 7 : 4;
    if (kind === 'fore') b.cap([x, L.top + 0.18, L.z - 0.05], [x, L.knee, L.z], 0.125, 0.052, up, P.hide, ls, cp, [1, 0.85]);
    else b.cap([x, L.top + 0.14, L.z - 0.1], [x, L.knee, L.z + back], 0.14, 0.054, up, P.hide, ls, cp, [1, 0.78]);
    b.cap([x, L.knee, L.z + back], [x, L.fetlock + 0.02, L.z + back * 0.3], 0.046, 0.036, low, P.hide, ls, cp, [1, 1.12]);
    if (near) {
      b.ell([x, L.knee, L.z + back * (kind === 'hind' ? 1.25 : 1) + 0.008], [0.048, 0.06, 0.055], low, P.hide, ls, 4);              // the knee or the hock
      b.ell([x, L.fetlock, L.z + back * 0.3 + 0.006], [0.042, 0.048, 0.05], low, P.hide, ls, 4);                                 // the fetlock
      b.cap([x, L.fetlock, L.z + back * 0.3], [x, 0.075, L.z - 0.03], 0.034, 0.036, hoof, P.hide, ls, 1);                        // the pastern
      b.lathe([[0.0, 0.052, 0.058, L.z - 0.045], [0.04, 0.048, 0.054, L.z - 0.042], [0.085, 0.04, 0.043, L.z - 0.034]], x, hoof, P.boots, hero ? 10 : 7);   // the hoof
    } else b.lathe([[0.0, 0.05, 0.055, L.z - 0.04], [0.15, 0.04, 0.04, L.z - 0.02]], x, hoof, P.boots, 4);
  }
  if (!near) {
    if (tack === 'cavalry') b.box(0.5, 0.08, 0.6, [0, 1.56, 0.0], B.body, P.cloth, [0.85, 1]);
    return;
  }
  if (tack === 'cavalry') {
    /* the shabraque over the back and down both flanks, the saddle with its pommel and cantle, the holsters, the breast strap,
       the girth */
    b.box(0.42, 0.035, 0.64, [0, 1.548, 0.0], B.body, P.cloth);
    for (const s of [-1, 1]) b.box(0.03, 0.34, 0.64, [s * 0.236, 1.39, 0.0], B.body, P.cloth, [1, 1], 0, 0, s * 0.32);
    b.ell([0, 1.6, 0.0], [0.16, 0.055, 0.24], B.body, P.boots, hero ? 12 : 8, 4);
    b.ell([0, 1.64, -0.2], [0.09, 0.06, 0.05], B.body, P.boots, 7, 4);
    b.ell([0, 1.66, 0.22], [0.12, 0.07, 0.05], B.body, P.boots, 7, 4);
    b.cap([-0.2, 1.55, -0.62], [0.2, 1.55, -0.62], 0.05, 0.05, B.body, P.cloth, 6, 1);
    b.cap([-0.21, 1.3, -0.6], [0, 1.2, -0.85], 0.012, 0.012, B.body, P.belts, 4, 0); b.cap([0, 1.2, -0.85], [0.21, 1.3, -0.6], 0.012, 0.012, B.body, P.belts, 4, 0);
    b.loft([[-0.33, 0.256, 0.307, 1.23], [-0.28, 0.256, 0.307, 1.23]], B.body, P.belts, hero ? 14 : 10);
    if (hero) for (const s of [-1, 1]) {
      b.box(0.012, 0.5, 0.025, [s * 0.25, 1.36, -0.04], B.body, P.boots);                                 // the stirrup leathers
      b.box(0.07, 0.015, 0.11, [s * 0.27, 1.1, -0.24], B.body, P.steel);                                   // the stirrups
    }
  } else {
    /* a draught horse's collar round the base of the neck, the hames on it, the traces back along both flanks; a pad and girth;
       the driver's saddle (bone `seat`: only the near horse of a pair carries one) */
    const N = hero ? 12 : 8, cz = -0.68, cy = 1.36, ry = 0.25, rx = 0.17, tilt = 0.55;
    const ring = (k: number): V3 => { const a = (k / N) * Math.PI * 2, v = Math.sin(a) * ry; return [Math.cos(a) * rx, cy + v * Math.cos(tilt), cz - v * Math.sin(tilt)]; };
    for (let k = 0; k < N; k++) b.cap(ring(k), ring(k + 1), 0.034, 0.034, B.neck, P.boots, 5, 0);
    for (const s of [-1, 1]) {
      b.cap([s * 0.2, 1.22, -0.62], [s * 0.26, 1.18, 0.5], 0.011, 0.011, B.body, P.boots, 4, 0);
      b.cap([s * 0.26, 1.18, 0.5], [s * 0.3, 1.0, 1.4], 0.011, 0.011, B.body, P.boots, 4, 0);
    }
    b.loft([[-0.33, 0.256, 0.307, 1.23], [-0.26, 0.256, 0.307, 1.23]], B.body, P.boots, 10);
    b.ell([0, 1.58, -0.02], [0.15, 0.05, 0.22], B.seat, P.boots, 8, 4);
    b.box(0.4, 0.03, 0.5, [0, 1.545, -0.02], B.seat, P.cloth);
  }
}

/** The rider on a horse: thighs along the flanks, boots, the torso upright, arms, head and headgear; a cuirass where the plate
 *  names one; the sabre (or the lance) in the right hand, carried by the shader. */
export function rider(b: Builder, detail: Detail, hat: Headgear, cut: Cut = PLAIN, opts: { cuirass?: boolean; lance?: boolean; unarmed?: boolean; seat?: number } = {}): void {
  const near = detail !== 'far', hero = detail === 'hero', cp = near ? 1 : 0, sg = hero ? 9 : near ? 6 : 4, legs = opts.seat ?? B.body;
  for (const s of [-1, 1]) {
    b.cap([s * 0.15, 1.72, 0.08], [s * 0.27, 1.52, -0.28], 0.075, 0.06, legs, P.trousers, sg, cp);
    b.cap([s * 0.262, 1.548, -0.25], [s * 0.28, 1.08, -0.18], 0.068, 0.05, legs, P.boots, sg, cp);   // the boot, over the knee
    if (near) b.ell([s * 0.28, 1.05, -0.24], [0.045, 0.04, 0.12], legs, P.boots, 5, 3);
  }
  if (near) {
    b.lathe([[1.68, 0.17, 0.12, 0.05], [1.85, 0.16, 0.11, 0.05], [2.0, 0.18, 0.12, 0.045], [2.12, 0.2, 0.11, 0.05], [2.2, 0.11, 0.07, 0.05]], 0, B.torso, P.coat, hero ? 14 : 9);
    b.lathe([[2.18, 0.068, 0.066, 0.05], [2.24, 0.066, 0.064, 0.05]], 0, B.torso, P.collar, 7, false, false);
  } else b.lathe([[1.68, 0.17, 0.12, 0.05], [2.12, 0.19, 0.11, 0.05], [2.2, 0.1, 0.07, 0.05]], 0, B.torso, P.coat, 5);
  if (opts.cuirass) b.lathe([[1.82, 0.185, 0.132, 0.05], [2.0, 0.198, 0.138, 0.045], [2.13, 0.205, 0.125, 0.05]], 0, B.torso, P.armour, hero ? 14 : near ? 9 : 5, false, false);
  else if (near) b.box(0.22, 0.3, 0.02, [0, 2.0, -0.075], B.torso, P.lapels, [1.1, 1]);
  if (near && cut.epaulettes) for (const s of [-1, 1]) b.ell([s * 0.19, 2.2, 0.05], [0.06, 0.018, 0.055], B.torso, P.epaulettes, 6, 3);
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    b.cap([s * 0.2, 2.15, 0.05], [s * 0.22, 1.88, 0.05], 0.055, 0.046, upper, P.coat, sg, cp);
    b.cap([s * 0.22, 1.88, 0.05], [s * 0.22, 1.64, 0.04], 0.046, 0.04, fore, P.cuffs, sg, cp);
    if (near) b.ell([s * 0.22, 1.6, 0.04], [0.032, 0.045, 0.04], fore, P.skin, 5, 3);
  }
  manHead(b, detail, 0.05, 0.785);
  if (hat !== 'none') headgear(b, hat, 2.48, detail, B.head, 0.05, cut);
  if (opts.unarmed) return;
  if (opts.lance) b.box(0.025, 2.9, 0.025, [0, 1.45, 0], B.musket, P.wood);
  else { b.box(0.028, 0.86, 0.012, [0, 0.47, 0], B.musket, P.steel, [0.5, 1]); if (near) b.box(0.04, 0.14, 0.03, [0, 0.03, 0], B.musket, P.metal); }
}

/** A horse of a gun's team in harness, facing −z, with its driver in the saddle: the shader shows the driver and his saddle on
 *  the near (left) horse of each pair only, as the drivers rode (a reconstruction: the package does not describe the teams). */
export function teamHorse(detail: Detail | 0 | 1, hat: Headgear): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail);
  horseBody(b, d, { tack: 'team' });
  rider(b, d, hat, PLAIN, { unarmed: true, seat: B.seat });
  return b.geometry();
}

/** A horse with its rider. The horse stands on its four legs facing −z (withers at about 1.52 m); the rider sits on it, his
    legs fixed to the horse's body. Each leg is two bones and a hoof: the shader sets the hoof on the ground and bends the knee
    or the hock to reach it, by the gait. */
export function horseAndRider(detail: Detail | 0 | 1, hat: Headgear, opts: { cuirass?: boolean; lance?: boolean; cut?: Cut } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail);
  horseBody(b, d);
  rider(b, d, hat, opts.cut ?? PLAIN, opts);
  return b.geometry();
}

/** The limber's axle behind the gun's, m; its team's pairs stand at TEAM behind the gun (field3d/drill.ts, crowd.ts 'team'). */
export const LIMBER = 7.5;
export const TEAM = [LIMBER + 2.6, LIMBER + 5.5] as const;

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
  /* the limber behind it, turned away from the enemy: two wheels, the axle, the ammunition chest, the pole (its team of four
     horses is drawn by the crowd as horses, field3d/crowd.ts 'team'; the limber and the team are a scheme: the package does not
     describe them) */
  const lz = LIMBER;
  for (const s of [-1, 1]) {
    b.wheel(0.62, 0.09, [0.68 * s, 0.62, lz], B.lwheel, P.wood, 16, false).wheel(0.55, 0.09, [0.68 * s, 0.62, lz], B.lwheel, P.wood, 16, false);
    b.wheel(0.11, 0.18, [0.68 * s, 0.62, lz], B.lwheel, P.wood, 8);
    for (let i = 0; i < 5; i++) b.box(0.035, 1.12, 0.035, [0.68 * s, 0.62, lz], B.lwheel, P.wood, [1, 1], (i / 5) * Math.PI);
  }
  b.box(1.36, 0.07, 0.07, [0, 0.62, lz], B.carriage, P.steel);
  b.box(0.9, 0.42, 0.55, [0, 1.0, lz], B.carriage, P.wood, [0.96, 0.96]);
  b.box(0.07, 0.07, 3.6, [0, 0.72, lz + 2.1], B.carriage, P.wood, [1, 1], -0.03);
  /* the flash and the first rush of smoke at the muzzle */
  b.box(0.7, 0.7, 0.9, [0, 1.05, -2.0], B.barrel, P.flash);
  return b.geometry();
}
