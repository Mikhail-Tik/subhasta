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
import { field, along, loop, reach, rings, slope, step, type Spot, type V3 as P3 } from './shared/form';
import { ASTRIDE, beard, eyebrow, moustache, blush, CALF, crown, CUFF, face, GAITER, hair, JACKBOOT, MAN, onHead, PALM, scales, SEAT, SHAROVARY, shoe, SKIRT, SLEEVE, some, sweep, tail, TROUSER, tube, type Ring } from './shared/manform';
import { COAT, plateEdge } from './shared/nap';
import { BACK, BIT, BODY, CREST, EYE, FACE, FORE, FORELEG, FRONT, HEAD, HINDLEG, HOOFS, LEG, NAPE, SPINE, TAIL, WHOLE } from './shared/horseform';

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
  linstock: 37, pouch: 38, charge: 39,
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
  fore: { x: 0.155, z: -0.52, top: 1.0, knee: 0.5, fetlock: 0.163, kneeBack: 0.015 },
  hind: { x: 0.15, z: 0.67, top: 1.06, knee: 0.585, fetlock: 0.163, hockBack: 0.095 },
  withers: 1.53,
} as const;
/** what the second number of `tint` says of a vertex: 0…1 on the hide — how much of a dark leg it is; else hair, or leather whatever its part */
export const HAIR = 1, LEATHER = 2;
/** the mark of a beard: the shader draws it on BEARDED of the men and sinks it under the skin of the rest */
export const BEARD = 3, BEARDED = 0.7;
/** the mark of a moustache: shown on those of the unit who wear one (shared/whiskers.ts), sunk under the skin of the rest */
export const MOUSTACHE = 2.4;
/** the mark of a militiaman's own sash: «кушакъ имѣть какой кто можетъ» (Viskovatov), so the shader gives each man one of the common dyes */
export const OWN_SASH = 4;

/** What a man wears or holds and can be without while the viewer has it in hand (crowd.ts `take`): the mark of each vertex; CROWN — the top of the head and
 *  the hair a hat hides, drawn only on one whose hat has been taken. */
export const WORN = { headgear: 1, carried: 2, pack: 3, bayonet: 4, belt: 5, side: 6 } as const;
export type Worn = keyof typeof WORN;
export const CROWN = -1;

/** The figure's builder: rounded pieces with their own normals, each vertex with its bone and part. */
export class Builder {
  readonly pos: number[] = [];
  readonly nrm: number[] = [];
  readonly bone: number[] = [];
  readonly part: number[] = [];
  /** see HAIR, LEATHER */
  readonly mark: number[] = [];
  /** see WORN; `wear` is the mark of what is laid now. It goes into the geometry when `takes` is set */
  readonly worn: number[] = [];
  wear = 0;
  takes = false;
  readonly idx: number[] = [];

  private push(p: readonly number[], n: readonly number[], bone: number, part: number, mark = 0): number {
    const i = this.pos.length / 3;
    this.pos.push(p[0]!, p[1]!, p[2]!); this.nrm.push(n[0]!, n[1]!, n[2]!); this.bone.push(bone); this.part.push(part); this.mark.push(mark); this.worn.push(this.wear);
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

  flat(q: V3[], bone: number, part: number): void {
    const [a, b, , d] = q as [V3, V3, V3, V3];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    const l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
    n = [n[0]! / l, n[1]! / l, n[2]! / l];
    const i = q.map((p) => this.push(p, n, bone, part));
    this.idx.push(i[0]!, i[1]!, i[2]!, i[0]!, i[2]!, i[3]!);
  }

  /** A grid of vertices (rings × segments) with their own normals, stitched into quads; `closed` joins the last segment to the first; `poles`:
   *  the first and the last ring are each one point, and the triangles with no surface there are left out. */
  private grid(rings: { p: V3; n: V3 }[][], bone: number, part: number, closed = true, poles = false): void {
    const base = this.pos.length / 3, seg = rings[0]!.length;
    for (const ring of rings) for (const v of ring) this.push(v.p, v.n, bone, part);
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < (closed ? seg : seg - 1); s++) {
      const a = base + r * seg + s, b = base + r * seg + ((s + 1) % seg), c = a + seg, d = b + seg;
      if (!poles || r > 0) this.idx.push(a, c, b);
      if (!poles || r < rings.length - 2) this.idx.push(b, c, d);
    }
  }

  /** A sheet of the skin of a form (shared/form.ts), each ring on the bone and with the mark it is given; `side` −1 lays it on the other side. */
  sheet(rows: readonly (readonly Spot[])[], bone: number | ((row: number) => number), part: number, o: { closed?: boolean; side?: 1 | -1; mark?: number | ((at: P3) => number); buried?: (at: P3) => boolean } = {}): this {
    const first = this.pos.length / 3, seg = rows[0]!.length, side = o.side ?? 1, mark = o.mark ?? 0;
    rows.forEach((row, r) => { for (const { p, n } of row) this.push([side * p[0], p[1], p[2]], [side * n[0], n[1], n[2]], typeof bone === 'number' ? bone : bone(r), part, typeof mark === 'number' ? mark : mark(p)); });
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < (o.closed === false ? seg - 1 : seg); i++) {
      const a = first + r * seg + i, b = first + r * seg + ((i + 1) % seg), c = a + seg, d = b + seg;
      /* a triangle of no size (a ring drawn together to a point) and one that lies deep under another skin are never seen: they are not laid */
      const j = (i + 1) % seg, same = (row: readonly Spot[]): boolean => Math.hypot(row[i]!.p[0] - row[j]!.p[0], row[i]!.p[1] - row[j]!.p[1], row[i]!.p[2] - row[j]!.p[2]) < 1e-6;
      const under = (...q: Spot[]): boolean => !!o.buried && q.every((s) => o.buried!(s.p)), [A, B, C, D] = [rows[r]![i]!, rows[r]![j]!, rows[r + 1]![i]!, rows[r + 1]![j]!];
      if (!same(rows[r]!) && !under(A, B, C)) this.idx.push(...(side < 0 ? [a, c, b] : [a, b, c]));
      if (!same(rows[r + 1]!) && !under(B, C, D)) this.idx.push(...(side < 0 ? [b, c, d] : [b, d, c]));
    }
    return this;
  }

  /** A strap or a rein from a point of one bone to a point of another: it follows both. */
  link(a: V3, boneA: number, b: V3, boneB: number, r: number, part: number, mark = 0, seg = 3): this {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(1, 0, 0).cross(d).normalize(), v = d.clone().cross(u), first = this.pos.length / 3;
    for (const [q, bone] of [[a, boneA], [b, boneB]] as const) for (let i = 0; i < seg; i++) {
      const t = (i / seg) * Math.PI * 2, n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t));
      this.push([q[0] + n.x * r, q[1] + n.y * r, q[2] + n.z * r], [n.x, n.y, n.z], bone, part, mark);
    }
    for (let i = 0; i < seg; i++) { const p = first + i, q = first + ((i + 1) % seg); this.idx.push(p, q, p + seg, q, q + seg, p + seg); }
    return this;
  }

  /** lays a thing that can be taken */
  as(what: Worn | null, lay: () => void): this { const was = this.wear; this.wear = what ? WORN[what] : CROWN; lay(); this.wear = was; return this; }

  /** marks every vertex laid since `from` */
  marked(from: number, mark: number): this { this.mark.fill(mark, from); return this; }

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
    this.grid(out, bone, part, true, true);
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

  /** A beam through sections of four corners each (round the section in one sense), its faces flat, its two ends closed. */
  beam(at: readonly (readonly [V3, V3, V3, V3])[], bone: number, part: number): this {
    for (let i = 0; i < at.length - 1; i++) for (let k = 0; k < 4; k++) { const a = at[i]!, b = at[i + 1]!, m = (k + 1) % 4; this.flat([a[k]!, a[m]!, b[m]!, b[k]!], bone, part); }
    const f = at[0]!, l = at[at.length - 1]!; this.flat([f[3], f[2], f[1], f[0]], bone, part); this.flat([...l], bone, part);
    return this;
  }

  /** A wheel about x with its hub at c, dished: the felloe `wide` across between the radii r0 and r1 stands `dish` further out (by the sign of
   *  c's x) than the nave; the tyre is of iron, the spokes square. */
  spoked(r0: number, r1: number, wide: number, dish: number, c: V3, bone: number, n: number, spokes: number, seg = 8): this {
    const out = Math.sign(c[0]) || 1, rim = c[0] + out * dish, at = (x: number, r: number, a: number): V3 => [x, c[1] + Math.cos(a) * r, c[2] + Math.sin(a) * r];
    const ring = (x0: number, a0: number, x1: number, a1: number, nx: number, nr: number, part: number): void => {
      const row = (x: number, r: number): Spot[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return { p: at(x, r, a), n: [nx, nr * Math.cos(a), nr * Math.sin(a)] }; });
      this.sheet([row(x0, a0), row(x1, a1)], bone, part);
    };
    const h = wide / 2;
    ring(rim - h, r1, rim + h, r1, 0, 1, P.steel); ring(rim + h, r0, rim - h, r0, 0, -1, P.wood);
    ring(rim + h, r1, rim + h, r0, 1, 0, P.wood); ring(rim - h, r0, rim - h, r1, -1, 0, P.wood);
    const nave = [[-0.13, 0.055], [-0.1, 0.085], [0, 0.1], [0.12, 0.078], [0.19, 0.052]].map(([x, r]) => [c[0] + out * x!, r! * (r1 / 0.73)] as const), rows = nave.map(([x, r], k): Spot[] => {
      const [x0, q0] = nave[Math.max(0, k - 1)]!, [x1, q1] = nave[Math.min(nave.length - 1, k + 1)]!, dx = x1 - x0, l = Math.hypot(dx, q1 - q0), nx = (-(q1 - q0) / l) * Math.sign(dx), nr = Math.abs(dx) / l;
      return Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2; return { p: at(x, r, a), n: [nx, nr * Math.cos(a), nr * Math.sin(a)] as const }; });
    });
    this.sheet(rows, bone, P.wood);
    const last = nave[nave.length - 1]!; this.cap([last[0] - out * 0.01, c[1], c[2]], [last[0] + out * 0.02, c[1], c[2]], last[1] * 0.9, last[1] * 0.8, bone, P.steel, seg, 0);   // the iron cap of the axle's end
    for (let i = 0; i < spokes; i++) { const a = ((i + 0.5) / spokes) * Math.PI * 2; this.link(at(c[0] + out * 0.015, 0.07, a), bone, at(rim, r0 + 0.01, a), bone, 0.026, P.wood, 0, 4); }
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

  /** `layer`: the thing a vertex belongs to (1…30), when a model holds many and a figure carries only some; 0 for the figure itself (openness). */
  geometry(layer?: (i: number) => number): THREE.InstancedBufferGeometry {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('bone', new THREE.Float32BufferAttribute(this.bone, 1));
    g.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 1));
    /* how open the point is to the sky and the air about it, and its mark (HAIR, LEATHER, a dark leg) */
    const open = openness(this, layer), tint = new Float32Array(open.length * 2);
    for (let i = 0; i < open.length; i++) { tint[i * 2] = open[i]!; tint[i * 2 + 1] = this.mark[i]!; }
    g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 2));
    if (this.takes) g.setAttribute('worn', new THREE.Float32BufferAttribute(open.map((_, i) => this.worn[i] ?? 0), 1));
    g.setIndex(this.idx);
    return g;
  }
}

/* what is carried is drawn at the origin of its bone, not where it is held: it neither shades the figure nor is shaded by it */
const LOOSE = new Set<number>([B.musket, B.rammer, B.linstock, B.pouch, B.charge]);
const CELL = 0.045;
/** How open each vertex of a figure is, 0…1: the figure is laid into cells of 4.5 cm, and ten rays from the point count the cells they
 *  meet within 35 cm and the ground. An arm shades the side of the coat, a rider his saddle, the horse its own belly. A thing of a layer is
 *  shaded by the figure and by itself, never by another thing. */
export function openness(b: Builder, layer: (i: number) => number = () => 0): Float32Array {
  const n = b.pos.length / 3, out = new Float32Array(n).fill(1), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], free = (i: number): boolean => LOOSE.has(b.bone[i]!) || b.part[i] === P.flash || b.worn[i] === CROWN;
  for (let i = 0; i < n; i++) if (!free(i)) for (let k = 0; k < 3; k++) { const v = b.pos[i * 3 + k]!; lo[k] = Math.min(lo[k]!, v); hi[k] = Math.max(hi[k]!, v); }
  if (!Number.isFinite(lo[0]!)) return out;
  const size = [0, 1, 2].map((k) => Math.ceil((hi[k]! - lo[k]!) / CELL) + 1) as V3, full = new Uint32Array(size[0] * size[1] * size[2]), [nx, ny, nz] = size;
  const cell = (x: number, y: number, z: number): number => { const i = Math.floor((x - lo[0]!) / CELL), j = Math.floor((y - lo[1]!) / CELL), k = Math.floor((z - lo[2]!) / CELL); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : i + nx * (j + ny * k); };
  for (let t = 0; t < b.idx.length; t += 3) {
    const [i, j, k] = [b.idx[t]! * 3, b.idx[t + 1]! * 3, b.idx[t + 2]! * 3]; if (free(i / 3)) continue;
    const own = 1 << layer(i / 3);
    const P0 = b.pos, e = Math.max(Math.hypot(P0[j]! - P0[i]!, P0[j + 1]! - P0[i + 1]!, P0[j + 2]! - P0[i + 2]!), Math.hypot(P0[k]! - P0[i]!, P0[k + 1]! - P0[i + 1]!, P0[k + 2]! - P0[i + 2]!), Math.hypot(P0[k]! - P0[j]!, P0[k + 1]! - P0[j + 1]!, P0[k + 2]! - P0[j + 2]!)), m = Math.min(24, Math.ceil(e / (CELL * 0.8)));
    for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const a = u / m, c = v / m, w = 1 - a - c, at = cell(P0[i]! * w + P0[j]! * a + P0[k]! * c, P0[i + 1]! * w + P0[j + 1]! * a + P0[k + 1]! * c, P0[i + 2]! * w + P0[j + 2]! * a + P0[k + 2]! * c); if (at >= 0) full[at] = full[at]! | own; }
  }
  const N = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    if (free(i)) continue;
    N.set(b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!); T.set(0, 1, 0); if (Math.abs(N.y) > 0.9) T.set(1, 0, 0); T.cross(N).normalize(); S.crossVectors(N, T);
    const x = b.pos[i * 3]! + N.x * 0.055, y = b.pos[i * 3 + 1]! + N.y * 0.055, z = b.pos[i * 3 + 2]! + N.z * 0.055;
    let shut = 0; const seen = 1 | (1 << layer(i));
    for (let r = 0; r < 10; r++) {
      const a = r * 2.399, up = r === 0 ? 1 : 0.92 - 0.058 * r, side = Math.sqrt(1 - up * up);
      d.copy(N).multiplyScalar(up).addScaledVector(T, side * Math.cos(a)).addScaledVector(S, side * Math.sin(a));
      for (const far of [0.045, 0.1, 0.18, 0.3]) { const h = y + d.y * far, at = cell(x + d.x * far, h, z + d.z * far); if ((at >= 0 && full[at]! & seen) || h < 0) { shut += h < 0 ? 0.6 : 1 - far * 1.6; break; } }
    }
    out[i] = 1 - shut / 10;
  }
  return out;
}

export type Headgear = 'shako' | 'kiver' | 'bearskin' | 'bicorne' | 'helmet' | 'cossack' | 'cap' | 'czapka' | 'colpack' | 'none';
export type Detail = 'hero' | 'near' | 'far';
const D = (d: Detail | 0 | 1): Detail => (d === 0 ? 'near' : d === 1 ? 'far' : d);

/** What a plate says of the cut of a coat (not its colours): lapels, epaulettes, a plume, tails, or a kaftan — skirts to the knee, a sash. Without a plate: a plain coat. */
/** `dark`: the scales on the shoulders of a cuirass are black as the plate (the Russian ones of 1812), not of brass; `braid`: a hussar's dolman, with its cords across the breast; `lapped`: buttoned over in two rows, `straps`: straps of cloth on the shoulders — both only where the plate's source says so (shared/nap.ts) */
export interface Cut { lapels: boolean; epaulettes: boolean; plume: boolean; tails: boolean; kaftan?: boolean; lapped?: boolean; straps?: boolean; braid?: boolean; dark?: boolean }
export const PLAIN: Cut = { lapels: false, epaulettes: false, plume: false, tails: true };
export function cutOf(d: UniformDrawing | null | undefined): Cut {
  if (!d) return PLAIN;
  const named = (c?: string): boolean => !!c && c !== 'unknown';
  return { lapels: d.body === 'lapelled-coat', epaulettes: !!d.epaulettes, plume: named(d.plume), tails: d.body !== 'kolet' && d.body !== 'dolman' && d.body !== 'kaftan', kaftan: d.body === 'kaftan', ...(d.body === 'dolman' ? { braid: true } : {}), ...(d.armour === 'cuirass-black' ? { dark: true } : {}) };
}
export const cutKey = (c: Cut): string => `${+c.lapels}${+c.epaulettes}${+c.plume}${+c.tails}${+!!c.kaftan}${c.lapped || c.straps ? `${+!!c.lapped}${+!!c.straps}` : ''}${c.braid ? 'b' : ''}${c.dark ? 'd' : ''}`;

/** a peak: a leaf round the brow, dropping towards its edge */
function visor(b: Builder, y: number, rx: number, rz: number, z: number, out: number, drop: number, bone: number, part: number, hero: boolean): void {
  const n = hero ? 9 : 5;
  b.sheet([0, 1].map((r) => Array.from({ length: n }, (_, i): Spot => { const a = ((i / (n - 1)) * 2 - 1) * 1.15, k = r * Math.cos(a * 1.3) ** 0.6 || 0; return { p: [Math.sin(a) * (rx + out * 0.35 * k), y - drop * k, z - Math.cos(a) * (rz + out * k)], n: [Math.sin(a) * 0.44, 0.898, -Math.cos(a) * 0.44] }; })), bone, part, { closed: false });
}
/** The headgear on a head whose crown is at `top`: shako (bell-topped, peaked), kiver (taller, straighter), bearskin, helmet,
 *  bicorne; the hero's with its plate, chin scales and, where the plate names one, its plume. */
export function headgear(b: Builder, kind: Headgear, top: number, detail: Detail | boolean, bone: number, z = 0, cut: Cut = PLAIN): void {
  const d: Detail = typeof detail === 'boolean' ? (detail ? 'near' : 'far') : detail, near = d !== 'far', hero = d === 'hero';
  const brow = top - 0.075;
  if (kind === 'shako' || kind === 'kiver') {
    /* the French shako widens evenly to its top; the kiver of 1812 is low, drawn in at its sides, with a wide and slightly sunken top */
    const kiver = kind === 'kiver', h = kiver ? 0.185 : 0.19, c = z + 0.004, prof: [number, number, number, number][] = kiver
      ? [[brow, 0.099, 0.107, c], [brow + 0.07, 0.097, 0.105, c], [brow + 0.135, 0.105, 0.113, c], [brow + h, 0.12, 0.127, c]] : [[brow, 0.099, 0.107, c], [brow + 0.095, 0.105, 0.113, c], [brow + h, 0.114, 0.122, c]];
    /* L-92: the grenadier's black horsehair plume, nine and a half vershoks high, one across at the foot and three and a quarter at the top (Viskovatov, part 10, p. 216); its top is rounded, and it stands behind the rosette */
    const sultan = (seg: number, rings: readonly [number, number][]): void => { b.lathe(rings.map(([t, r]) => [brow + h - 0.012 + 0.42 * t, r, r * 0.86, z - 0.098 + 0.012 * t]), 0, bone, P.plume, seg, true, false); };
    if (!near) { b.lathe([prof[0]!, prof[prof.length - 1]!], 0, bone, P.headgear, 5, true, false); if (kiver && cut.plume) sultan(4, [[0, 0.026], [1, 0.07]]); return; }
    const sg = hero ? 16 : 10;
    b.lathe(prof, 0, bone, P.headgear, sg, true, true);
    const wide = (y: number, k: 1 | 2): number => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1]![0]) i++; const [q, r] = [prof[i]!, prof[i + 1]!]; return q[k] + (r[k] - q[k]) * ((y - q[0]) / (r[0] - q[0])); };
    /* the bands of leather above and below, the peak */
    for (const [y0, y1] of hero ? [[brow - 0.002, brow + 0.014], [brow + h - 0.022, brow + h + 0.003]] : [[brow + h - 0.022, brow + h + 0.003]]) b.lathe([[y0!, wide(y0!, 1) + 0.003, wide(y0!, 2) + 0.003, c], [y1!, wide(y1!, 1) + 0.003, wide(y1!, 2) + 0.003, c]], 0, bone, P.boots, sg, false, false);
    visor(b, brow + 0.006, 0.099, 0.107, c, 0.056, 0.018, bone, P.boots, hero);   // (level enough to leave him his eyes)
    /* a point of its side: `a` round from the front to the right */
    const on = (y: number, a: number, off: number): Spot => { const rx = wide(y, 1), rz = wide(y, 2), nx = Math.sin(a) / rx, nz = -Math.cos(a) / rz, n = Math.hypot(nx, nz); return { p: [Math.sin(a) * rx + (nx / n) * off, y, c - Math.cos(a) * rz + (nz / n) * off], n: [nx / n, -0.12, nz / n] }; };
    if (!kiver) {
      /* the copper plate, a lozenge bent to the front (the regiment's number stood on it) */
      const mid = brow + h * 0.5; b.sheet([[0.056, 0], [0, 0.052], [-0.056, 0]].map(([dy, w]) => [1, 0, -1].map((k) => on(mid + dy!, (k * Math.max(0.002, w!)) / 0.11, 0.006 + 0.003 * (1 - Math.abs(k))))), bone, P.metal, { closed: false });
    } else {
      /* the copper grenade with its flame */
      const mid = brow + 0.062, n = hero ? 7 : 5;
      b.sheet([0.45, 1, 1, 0.45].map((w, r) => [1, 0.5, 0, -0.5, -1].map((k) => on(mid + 0.022 * (1 - (r * 2) / 3), (k * w * 0.021) / 0.1, 0.004 + 0.012 * (1 - k * k) * w))), bone, P.metal, { closed: false });
      b.sheet([[0.082, 0.05], [0.05, 0.85], [0.018, 0.4]].map(([dy, w]) => [1, 0, -1].map((k) => on(mid + dy!, (k * w! * 0.02) / 0.1, 0.007))), bone, P.metal, { closed: false });
      /* the cords (этишкет) hanging across the front from side to side, with the tassel on the right; the French had them no more from 1810 */
      b.sheet([0.006, -0.006].map((dy) => Array.from({ length: 2 * n - 1 }, (_, i) => { const u = i / (n - 1) - 1; return on(brow + 0.05 + 0.105 * u * u + dy, -u * 1.5, 0.007); })), bone, P.cords, { closed: false });
      if (hero) { const { p } = on(brow + 0.155, 1.5, 0.01); b.link([p[0], p[1], p[2]], bone, [p[0] + 0.004, p[1] - 0.12, p[2] + 0.01], bone, 0.005, P.cords); b.ell([p[0] + 0.006, p[1] - 0.14, p[2] + 0.012], [0.013, 0.026, 0.013], bone, P.cords, 5, 3); }
    }
    if (cut.plume && kiver) sultan(hero ? 9 : 6, hero ? [[0, 0.022], [0.3, 0.036], [0.8, 0.066], [0.91, 0.066], [0.975, 0.047], [1, 0.02]] : [[0, 0.022], [0.84, 0.069], [0.95, 0.06], [1, 0.028]]);
    if (cut.plume && hero && !kiver) b.cap([0, brow + h + 0.02, z - 0.1], [0, brow + h + 0.26, z - 0.11], 0.022, 0.03, bone, P.plume, 7, 2);
    else b.ell([0, brow + h + (kiver ? 0.004 : 0.026), z - (kiver ? 0.125 : 0.1)], kiver ? [0.021, 0.029, 0.011] : [0.021, 0.03, 0.021], bone, P.plume, 6, hero ? 4 : 3);   // the pompon; on a kiver the rosette (репеёк)
    if (hero) for (const s of [-1, 1] as const) b.sheet(scales(top - 1.695, z), bone, P.metal, { closed: false, side: s });
  } else if (kind === 'bearskin') {
    b.lathe([[brow, 0.1, 0.11, z], [brow + 0.18, 0.13, 0.135, z], [brow + 0.33, 0.11, 0.115, z], [brow + 0.36, 0.06, 0.06, z]], 0, bone, P.headgear, hero ? 14 : near ? 10 : 6);
    if (near) b.cyl(0.018, 0.024, 0.22, [0.11, brow + 0.22, z + 0.03], bone, P.plume, 5);
  } else if (kind === 'cossack') {
    /* a cap of lambskin five vershoks high (0.22 m), a little wider above, its curls catching the light; the cloth top; the cords across the front
       (Viskovatov, by the package's plate of a Don cossack: the top is of the piping's colour) */
    const h = 0.222, n = hero ? 18 : near ? 11 : 6, rows = hero ? 8 : near ? 5 : 2, c = z + 0.004, r = (t: number): number => 0.102 + 0.012 * t;
    b.sheet(Array.from({ length: rows }, (_, j) => Array.from({ length: n }, (_q, i): Spot => {
      const t = j / (rows - 1), a = ((i + (j % 2) * 0.5) / n) * Math.PI * 2, curl = near && j && j < rows - 1 ? 0.0035 * ((i * 7 + j * 5) % 3) : 0, k = r(1 - t) + curl;
      return { p: [Math.sin(a) * k, brow + h * (1 - t) - 0.004, c - Math.cos(a) * (k + 0.008)], n: [Math.sin(a), near ? ((i * 5 + j * 3) % 4 - 1.5) * 0.28 : 0, -Math.cos(a)] };
    })), bone, P.headgear);
    b.lathe([[brow + h - 0.006, 0.11, 0.118, c], [brow + h + 0.016, 0.096, 0.104, c], [brow + h + 0.026, 0.04, 0.045, c]], 0, bone, P.epaulettes, near ? n : 5, false, true);
    if (near) {
      const q = hero ? 13 : 7;
      b.sheet([0.006, -0.006].map((dy) => Array.from({ length: q }, (_, i): Spot => { const u = (2 * i) / (q - 1) - 1, a = -u * 1.45, k = 0.121; return { p: [Math.sin(a) * k, brow + 0.075 + 0.125 * u * u + dy, c - Math.cos(a) * (k + 0.008)], n: [Math.sin(a), 0, -Math.cos(a)] }; })), bone, P.cords, { closed: false });
      if (hero) { const x = Math.sin(1.45) * 0.122, w = c - Math.cos(1.45) * 0.13; b.link([x, brow + 0.2, w], bone, [x + 0.004, brow + 0.07, w + 0.006], bone, 0.005, P.cords); b.ell([x + 0.006, brow + 0.05, w + 0.008], [0.013, 0.026, 0.013], bone, P.cords, 6, 3); }
      if (cut.plume && hero) b.cap([-0.07, brow + h - 0.03, z - 0.09], [-0.072, brow + h + 0.17, z - 0.1], 0.02, 0.028, bone, P.plume, 7, 2);
    }
  } else if (kind === 'colpack') {
    /* the hussar's and the chasseur's cap of fur: lower than a bearskin and wider above, its bag of cloth hanging on the right */
    const n = hero ? 16 : near ? 10 : 6, c = z + 0.004;
    b.lathe([[brow - 0.004, 0.103, 0.112, c], [brow + 0.05, 0.112, 0.121, c], [brow + 0.17, 0.122, 0.13, c], [brow + 0.205, 0.108, 0.116, c], [brow + 0.215, 0.05, 0.056, c]].slice(near ? 0 : 2) as [number, number, number, number][], 0, bone, P.headgear, n, true, !near);
    if (near) {
      b.sheet([[0.2, 0.07, 0.05], [0.19, 0.122, 0.052], [0.12, 0.137, 0.04], [0.035, 0.133, 0.014]].map(([y, x, w]) => [-1, 0, 1].map((k): Spot => ({ p: [x! + (k ? -0.006 : 0.004), brow + y!, c + k * w!], n: [0.93, 0.2, 0.3 * k] }))), bone, P.epaulettes, { closed: false });
      if (cut.plume && hero) b.cap([0, brow + 0.19, z - 0.115], [0, brow + 0.43, z - 0.125], 0.02, 0.03, bone, P.plume, 7, 2);
      else b.ell([0, brow + 0.2, z - 0.115], [0.02, 0.028, 0.018], bone, P.plume, 6, 3);
      if (hero) for (const s of [-1, 1] as const) b.sheet(scales(top - 1.695, z), bone, P.metal, { closed: false, side: s });
    }
  } else if (kind === 'czapka') {
    /* the uhlan's cap: a skull of leather, a waist, and over it a square crown of cloth with a corner to the front; the braid round its edge, the peak */
    const c = z + 0.004, sg = hero ? 16 : near ? 8 : 4;
    if (!near) { b.sheet(tube([[brow + 0.21, 0, c, 0.01, 0.01, 1], [brow + 0.205, 0, c, 0.145, 0.15, 1], [brow + 0.08, 0, c, 0.095, 0.1, 1.4], [brow, 0, c, 0.1, 0.108]], 6), bone, P.headgear); return; }
    b.lathe([[brow - 0.004, 0.1, 0.108, c], [brow + 0.055, 0.1, 0.108, c], [brow + 0.085, 0.092, 0.1, c]], 0, bone, P.boots, sg, false, false);
    b.sheet(tube([[brow + 0.212, 0, c, 0.004, 0.004, 1], [brow + 0.208, 0, c, 0.15, 0.156, 1], [brow + 0.188, 0, c, 0.147, 0.153, 1], [brow + 0.125, 0, c, 0.108, 0.115, 1.25], [brow + 0.078, 0, c, 0.093, 0.101, 1.9]], sg), bone, P.headgear);
    b.sheet(tube([[brow + 0.209, 0, c, 0.1535, 0.1595, 1], [brow + 0.19, 0, c, 0.151, 0.157, 1]], sg), bone, P.cords);
    b.sheet(tube([[brow + 0.092, 0, c, 0.0965, 0.1045, 1.9], [brow + 0.077, 0, c, 0.0965, 0.1045, 1.9]], sg), bone, P.cords);
    visor(b, brow + 0.004, 0.1, 0.108, c, 0.054, 0.02, bone, P.boots, hero);
    if (cut.plume && hero) b.cap([-0.06, brow + 0.2, z - 0.09], [-0.062, brow + 0.42, z - 0.1], 0.02, 0.03, bone, P.plume, 7, 2);
    else b.ell([-0.05, brow + 0.215, z - 0.095], [0.019, 0.027, 0.017], bone, P.plume, 6, 3);   // the pompon, over the left front edge
    if (hero) for (const s of [-1, 1] as const) b.sheet(scales(top - 1.695, z), bone, P.metal, { closed: false, side: s });
  } else if (kind === 'cap') {
    /* the militia's soft cap of cloth: a band and a round crown a little wider than it; on its front the cross of brass, the monogram under it
       (the Moscow statute of 1812 as Viskovatov prints it, by the package's plate) */
    const c = z + 0.004, prof: [number, number, number, number][] = [[brow - 0.006, 0.1, 0.108, c], [brow + 0.06, 0.102, 0.11, c], [brow + 0.08, 0.122, 0.13, c], [brow + 0.102, 0.12, 0.128, c + 0.004], [brow + 0.116, 0.07, 0.076, c + 0.006]];
    if (!near) { b.lathe([prof[0]!, prof[3]!], 0, bone, P.headgear, 5, true, false); return; }
    b.lathe(prof, 0, bone, P.headgear, hero ? 16 : 10, true, false);
    /* the cross: four arms widening to their ends, bent to the band */
    const mid = brow + 0.039, arm = 0.018, on = (x: number, y: number): V3 => [x, mid + y, c - 0.1135 * Math.sqrt(1 - (x / 0.105) ** 2)], w = 0.0075, m = 0.0035;
    for (const q of [[on(-m, m), on(-arm, w), on(-arm, -w), on(-m, -m)], [on(m, -m), on(arm, -w), on(arm, w), on(m, m)], [on(m, m), on(w, arm), on(-w, arm), on(-m, m)], [on(-m, -m), on(-w, -arm), on(w, -arm), on(m, -m)], [on(-m, -m), on(m, -m), on(m, m), on(-m, m)]]) b.flat(q, bone, P.metal);
    if (hero) b.ell([0, brow + 0.01, c - 0.111], [0.012, 0.0075, 0.003], bone, P.metal, 6, 3);
  } else if (kind === 'bicorne') {
    /* two leaves of felt joined at the ends, worn across: the crown stands up in the middle, the points droop */
    if (!near) b.box(0.42, 0.15, 0.08, [0, brow + 0.08, z], bone, P.headgear, [0.5, 1]);
    else {
      const n = hero ? 13 : 9, rows = hero ? 5 : 3;
      for (const f of [-1, 1] as const) b.sheet(Array.from({ length: rows }, (_, r) => Array.from({ length: n }, (_q, i): Spot => {
        const u = (i / (n - 1)) * 2 - 1, v = r / (rows - 1), low = -0.012 - 0.045 * u * u, high = 0.185 - 0.16 * Math.abs(u) ** 1.7, round = Math.sqrt(Math.max(0, 1 - u * u)), dz = f * ((0.112 - 0.06 * v) * round ** 0.8 + 0.006 * (1 - v)), k = Math.hypot(u * 0.5, 0.45, 1);
        return { p: [0.215 * u, brow + low + (high - low) * v, z + dz], n: [(u * 0.5) / k, 0.45 / k, f / k] };
      })), bone, P.headgear, { closed: false });
      const w = 0.03; b.box(w, 0.075, 0.008, [0.07, brow + 0.1, z - 0.082], bone, P.metal, [1, 1], 0.3);                     // the loop of the cockade
      if (cut.plume && hero) b.cap([0.072, brow + 0.13, z - 0.075], [0.075, brow + 0.36, z - 0.065], 0.02, 0.03, bone, P.plume, 7, 2);
    }
  } else if (kind === 'helmet') {
    b.ell([0, brow + 0.035, z + 0.004], [0.105, 0.115, 0.12], bone, P.headgear, hero ? 12 : near ? 9 : 6, hero ? 6 : near ? 5 : 3);
    if (near) {
      /* the band with the plate, the peak, the comb over the crown and the horsehair along it */
      b.lathe([[brow - 0.004, 0.104, 0.12, z + 0.004], [brow + 0.028, 0.107, 0.122, z + 0.004]], 0, bone, P.metal, hero ? 14 : 9, false, false);
      visor(b, brow + 0.012, 0.102, 0.117, z + 0.004, 0.046, 0.014, bone, P.boots, hero);
      const n = hero ? 5 : 4, over = (t: number, r: number): V3 => { const a = -1.0 + 2.75 * t; return [0, brow + 0.03 + Math.cos(a) * r, z + 0.004 + Math.sin(a) * r * 1.04]; };
      for (let i = 0; i < n; i++) {
        const t = i / n, u = (i + 1) / n;
        b.cap(over(t, 0.118), over(u, 0.118), 0.016, 0.016, bone, P.metal, 4, 0);
        b.cap(over(t, 0.15), over(u, 0.15), 0.026 + 0.012 * Math.sin(Math.PI * t), 0.026 + 0.012 * Math.sin(Math.PI * u), bone, P.plume, hero ? 6 : 5, i === 0 || i === n - 1 ? 1 : 0);
      }
      if (hero) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.ell([s * 0.093, brow - 0.016 - i * 0.04, z - 0.03 + i * 0.008], [0.012, 0.021, 0.012], bone, P.metal, 4, 2);   // the chin scales
    }
  }
}

/** The legs: breeches or pantaloons that fold at the knee as one cloth, the gaiter over them, buttoned at the outer side, the shoe;
 *  `boots`: high boots instead, without the buttons. */
export function manLegs(b: Builder, detail: Detail, boots = false): void {
  const J = JOINT, near = detail !== 'far', hero = detail === 'hero', sg = hero ? 10 : 7;
  for (const [s, thigh, shin, foot] of [[-1, B.thighL, B.shinL, B.footL], [1, B.thighR, B.shinR, B.footR]] as const) {
    const x = 0.095 * s;
    if (near) {
      const legs = some(TROUSER, hero ? null : [0, 2, 4, 5, 7]);
      b.sheet(tube(legs, sg), (r) => (legs[r]![0] > J.kneeL[1] ? thigh : shin), P.trousers, { side: s });
      b.sheet(tube(some(GAITER, hero ? null : [0, 2, 4, 5]), sg), shin, P.boots, { side: s });
      b.sheet(shoe(hero ? 7 : 6, hero ? null : [0, 2, 3, 5]), foot, P.boots, { side: s });
      if (hero && !boots) for (let i = 0; i < 3; i++) b.ell([x + s * (0.06 - 0.006 * i), 0.36 - i * 0.09, 0.008], [0.004, 0.0075, 0.0075], shin, P.metal, 4, 2);
    } else {
      // The middle rank keeps the same continuous knee as the near man.
      // Spend the caps hidden inside it on the shape of the heel and toe.
      b.sheet(tube([[.92,.093,.007,.088,.098], TROUSER[4]!, TROUSER[6]!], 4), r => r < 2 ? thigh : shin, P.trousers, { side: s });
      b.sheet(tube(some(GAITER, [0, 5]), 4), shin, P.boots, { side: s });
      b.sheet(shoe(4, [0, 2, 5]), foot, P.boots, { side: s });
    }
  }
}

/** a strap of the knapsack: from its foot under the arm to the breast, up over the shoulder and down behind it, on the coat all the way */
const strap = (n: number): Spot[][] => {
  const line = Array.from({ length: n }, (_, i): Spot => {
    const t = i / (n - 1), off = 0.0185, side = onTrunk(MAN, 1.17, 0.98, off);
    if (!i) return { p: [0.138, 1.09, 0.15], n: [0.94, 0, 0.34] };
    if (t < 0.36) { const u = t / 0.36; return onTrunk(MAN, 1.12 + 0.05 * u * u, 2.35 - 1.37 * u, off); }
    const v = Math.min(1, (t - 0.36) / 0.46), y = 1.17 + 0.262 * v, x = side.p[0] + (0.121 - side.p[0]) * Math.sqrt(v), at = onTrunk(MAN, y, Math.asin(Math.min(0.97, x / onTrunk(MAN, y, Math.PI / 2, 0).p[0])), off);
    if (t <= 0.82) return at;
    const over = (t - 0.82) / 0.18; return { p: [at.p[0], 1.446 - 0.05 * over * over, at.p[2] + (0.108 - at.p[2]) * over], n: [0.25, 0.9 - 0.5 * over, -0.5 + 1.3 * over] };
  });
  return [1, -1].map((d) => line.map(({ p, n: o }, i) => {
    const a = line[Math.max(0, i - 1)]!.p, b = line[Math.min(n - 1, i + 1)]!.p, w = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(...o)).setLength(0.0135 * d);
    return { p: [p[0] + w.x, p[1] + w.y, p[2] + w.z] as V3, n: o };
  }));
};

/** The coat and the kit on it: trunk, collar, breast (lapels where the plate draws them), tails, epaulettes; the two cross belts over the
 *  shoulders with the cartridge box and the bayonet, the knapsack on its straps with the greatcoat rolled over it. */
export function manTrunk(b: Builder, detail: Detail, cut: Cut = PLAIN, opts: { pack?: boolean; officer?: boolean; belts?: boolean } = {}): void {
  const near = detail !== 'far', hero = detail === 'hero', officer = !!opts.officer;
  if (!near) {
    b.lathe([[.84,.171,.126,.006], [.997,.149,.11], [1.35,.197,.132,-.006], [1.475,.09,.078]], 0, B.torso, P.coat, 6, false, false);
    if (cut.tails) for (const side of [-1, 1] as const) b.sheet(tail(2, 3), B.tails, P.coat, { closed: false, side });
    if (cut.kaftan) b.lathe([[0.52, 0.235, 0.21, 0.0], [1.0, 0.165, 0.12, 0.0]], 0, B.root, P.coat, 6, false, false);
    if (opts.pack !== false) b.as('pack', () => {
      // The roll bridges the straps at the same height in both models.
      const pack = tube([[1.388,0,.177,0,0], [1.37,0,.177,.146,.075,4], [1.049,0,.174,.154,.077,4]], 6);
      for (const p of pack[0]!) p.n = [0,1,0];
      b.sheet(pack, B.torso, P.pack);
      b.cap([-.15,1.412,.184], [.15,1.412,.184], .059,.059, B.torso, P.cloth, 3, 0);
      const band = (x: number, y: number, z: number, n: P3): Spot[] =>
        [-0.014, 0.014].map((dx) => ({ p: [x + dx, y, z], n }));
      const rows = [band(.092, 1.049, .251, [0, 0, 1]), band(.092, 1.37, .252, [0, .6, .8]),
        band(0.116, 1.47, -0.027, [0, 1, 0]), band(0.128, 1.14, -0.083, [0, 0, -1])];
      for (const side of [-1, 1] as const) b.sheet(rows, B.torso, P.belts, { closed: false, side });
    });
    return;
  }
  b.lathe(SEAT, 0, B.root, P.trousers, hero ? 10 : 6, false, false);
  b.lathe(some(MAN, hero ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 4, 5, 6, 7, 8]), 0, B.torso, P.coat, hero ? 14 : 9, false, false);
  b.lathe([[1.442, 0.073, 0.071, 0.004], [1.522, 0.066, 0.065, 0.004]], 0, B.torso, P.collar, hero ? 14 : 9, false, false);                 // the standing collar
  if (hero && cut.lapels) {
    /* the lapels, narrowing to the waist, each with its buttons */
    b.sheet(plastron(MAN, 1.0, 1.415, (t) => 0.78 - 0.36 * t, 5, 7), B.torso, P.lapels, { closed: false });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = i / 5, { p } = onTrunk(MAN, 1.39 - 0.36 * t, s * (0.66 - 0.32 * t), 0.009); b.ell([...p] as V3, [0.0085, 0.0085, 0.006], B.torso, P.metal, 4, 2); }
  } else if (cut.lapels) b.sheet(plastron(MAN, 1.0, 1.415, (t) => 0.78 - 0.36 * t, 3, 4), B.torso, P.lapels, { closed: false });
  /* without lapels the plates' drawings do not say single- or double-breasted: the coat shows its own cloth and no buttons are guessed */
  if (cut.tails) for (const s of [-1, 1] as const) {
    b.sheet(tail(hero ? 5 : 3, hero ? 5 : 4), B.tails, P.coat, { closed: false, side: s });
    if (hero) b.sheet(tail(4, 2, 0.015, true), B.tails, P.lapels, { closed: false, side: s });                                          // the turnback
  }
  if (cut.kaftan) {
    /* the skirts to the knee, in soft folds, the left breast lapped over the right down to the hem; the sash wound twice */
    const n = hero ? 20 : 10, rows = hero ? 5 : 3;
    b.sheet(Array.from({ length: rows }, (_, r) => Array.from({ length: n }, (_q, i): Spot => {
      const t = r / (rows - 1), a = (i / n) * Math.PI * 2, fold = 1 + 0.035 * t * Math.cos(a * (n / 2)), rx = (0.157 + 0.08 * t ** 0.8) * fold, rz = (0.115 + 0.097 * t ** 0.8) * fold;
      return { p: [Math.sin(a) * rx, 0.99 - 0.47 * t, -Math.cos(a) * rz], n: [Math.sin(a) / rx, 0.9, -Math.cos(a) / rz] };
    })), B.root, P.coat);
    if (hero) b.sheet([0, 1].map((k) => Array.from({ length: 9 }, (_, i): Spot => onTrunk(MAN, 1.43 - 0.05 * i, 0.5 - 0.045 * i - k * 0.1, k ? 0.004 : 0.0095))), B.torso, P.coat, { closed: false });
    const from = b.bone.length;
    b.lathe([[0.945, 0.18, 0.139, 0.002], [0.985, 0.171, 0.13, -0.002], [1.035, 0.163, 0.122, -0.004]], 0, B.torso, P.sash, hero ? 14 : 9, false, false);
    if (!officer) for (const dx of [0, 0.03]) b.cap([-0.09 - dx, 0.96, -0.115 + dx * 0.4], [-0.105 - dx * 1.3, 0.72 - dx, -0.165 + dx * 0.4], 0.012, 0.02, B.root, P.sash, hero ? 6 : 4, 1, [1, 0.5]);
    if (!officer) b.marked(from, OWN_SASH);
  }
  if (officer) {
    /* an officer: no cross belts and no cartridge box; a sash round the waist, its ends at the left hip; the sword's
       scabbard; epaulettes in the metal of the buttons (a reconstruction: the plates draw the rank and file) */
    if (!cut.kaftan) b.lathe([[0.945, 0.168, 0.128, 0.002], [0.985, 0.158, 0.118, -0.002], [1.03, 0.157, 0.116, -0.004]], 0, B.torso, P.sash, hero ? 14 : 9, false, false);
    for (const dx of [0, 0.035]) b.cap([-0.15 - dx, 0.96, 0.02 + dx], [-0.17 - dx, 0.7, 0.03 + dx], 0.014, 0.024, B.root, P.sash, 6, 1);
    b.cap([-0.18, 0.92, -0.03], [-0.23, 0.2, 0.2], 0.017, 0.011, B.root, P.boots, hero ? 7 : 5, 1, [1, 0.6]);
    if (hero) b.cap([-0.229, 0.22, 0.195], [-0.233, 0.15, 0.213], 0.013, 0.008, B.root, P.metal, 6, 1, [1, 0.6]);
  } else if (opts.belts !== false && !cut.kaftan) {
    /* the cross belts, the cartridge box's from the left shoulder, the bayonet's from the right: each lies on the coat all the way round */
    b.as('belt', () => b.sheet(sling(MAN, [-0.088, 1.42, 0], [0.155, 0.93, 0], 0.056, hero ? 17 : 10, cut.lapels ? 0.0125 : 0.0095), B.torso, P.belts));
    b.sheet(sling(MAN, [0.088, 1.42, 0], [-0.155, 0.93, 0], 0.056, hero ? 17 : 10, cut.lapels ? 0.0175 : 0.0145), B.torso, P.belts);
    const box = onTrunk(MAN, 0.92, 2.5, 0.04).p;
    b.as('belt', () => b.box(0.205, 0.135, 0.062, [box[0], 0.905, box[2]], B.root, P.boots, [1, 1], 0, -0.64));                                                  // the cartridge box
    if (hero) {
      b.as('belt', () => b.box(0.215, 0.092, 0.07, [box[0], 0.94, box[2]], B.root, P.boots, [1, 1], 0, -0.64));                                                  // its flap
      b.as('side', () => b.cap([-0.178, 0.94, 0.035], [-0.196, 0.6, 0.085], 0.014, 0.008, B.root, P.boots, 5, 0, [0.6, 1.2]));                                    // the bayonet's scabbard
    }
  }
  if (cut.straps && !cut.epaulettes && !officer) for (const s of [-1, 1] as const) {
    /* the strap of cloth on the shoulder, from the collar to the sleeve's head, over the belt */
    const from = b.bone.length, over = [[0.074, 1.477], [0.1, 1.474], [0.128, 1.468], [0.154, 1.46], [0.176, 1.446]] as const;
    b.sheet(some(over, hero ? null : [0, 2, 4]).map(([x, y], r, l) => [1, 0.86, -0.86, -1].map((k): Spot => ({ p: [x, y - (Math.abs(k) === 1 ? 0.005 : 0), 0.003 - k * (0.021 + 0.004 * (r / (l.length - 1)))], n: [0.12 + 0.3 * (r / (l.length - 1)), 1, -0.25 * k] }))), B.torso, P.epaulettes, { closed: false, side: s });
    b.marked(from, COAT.strap);
  }
  if (cut.epaulettes || officer) for (const s of [-1, 1]) {
    const part = officer ? P.metal : P.epaulettes;
    b.ell([s * 0.165, 1.444, 0.002], [0.074, 0.015, 0.056], B.torso, part, hero ? 9 : 6, 3);
    if (hero) b.lathe([[1.378, 0.066, 0.069, 0.002], [1.44, 0.052, 0.054, 0.002]], s * 0.186, B.torso, part, 9, false, false);               // the fringe
  }
  if (opts.pack !== false) b.as('pack', () => {
    /* the knapsack: a hide box with rounded edges, on two straps; the greatcoat rolled on it — the greatcoat's cloth, not the pack's */
    const rows: Ring[] = hero ? [[1.388, 0, 0.198, 0.02, 0.01, 4], [1.38, 0, 0.198, 0.143, 0.05, 5], [1.35, 0, 0.198, 0.154, 0.06, 5], [1.075, 0, 0.2, 0.154, 0.064, 5], [1.045, 0, 0.198, 0.14, 0.05, 5], [1.043, 0, 0.198, 0.02, 0.01, 4]]
      : [[1.385, 0, 0.198, 0.14, 0.05, 5], [1.34, 0, 0.198, 0.154, 0.06, 5], [1.05, 0, 0.2, 0.15, 0.06, 5]];
    b.sheet(tube(rows, hero ? 12 : 8, Math.PI / (hero ? 12 : 8)), B.torso, P.pack);
    b.cap([-0.15, 1.415, 0.2], [0.15, 1.415, 0.2], 0.056, 0.056, B.torso, P.cloth, hero ? 10 : 6, 1);
    for (const s of [-1, 1] as const) b.sheet(strap(hero ? 11 : 7), B.torso, P.belts, { closed: false, side: s });
    for (const x of [-0.085, 0.085]) {
      b.wheel(0.058, 0.02, [x, 1.415, 0.2], B.torso, P.belts, 7, false);
      b.box(0.018, 0.2, 0.004, [x, 1.27, 0.263], B.torso, P.belts);
    }
  });
}

/** Arms: a sleeve in one cloth over the elbow, the cuff, the hand half closed on what it holds (bones upper and fore arm each side). `seat`: a
 *  rider's — so much higher and further back, the left forearm brought in before the body by `inner`, for the bridle hand. */
export function manArms(b: Builder, detail: Detail, seat?: { y: number; z: number; inner: number }): void {
  const J = JOINT, near = detail !== 'far', hero = detail === 'hero', sg = hero ? (seat ? 8 : 9) : 6;
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    if (!near) {
      const sleeve: Ring[] = [[1.448,.143,0,0,0], [1.37,.19,.002,.069,.068], SLEEVE[5]!, CUFF[1]!];
      const skin = tube(sleeve, 4);
      for (const p of skin[0]!) p.n = [0,1,0];
      b.sheet(skin, r => r < 3 ? upper : fore, P.coat, { side: s });
      b.sheet(tube([PALM[0]!, [.838,.21,-.012,.03,.044], [.797,.202,-.01,0,0]], 3), fore, P.skin, { side: s });
      continue;
    }
    const lean = seat && s < 0 ? seat.inner / (J.elbowR[1] - 0.9) : 0, at = (x: number, y: number, z: number): V3 => (seat ? [x - lean * Math.min(J.elbowR[1] - 0.9, Math.max(0, J.elbowR[1] - y)), y + seat.y, z + seat.z] : [x, y, z]), out = (x: number, y: number, z: number): V3 => { const p = at(Math.abs(x), y, z); return [s * p[0], p[1], p[2]]; };
    const laid = (rows: Spot[][]): Spot[][] => (seat ? rows.map((row) => row.map(({ p, n }) => { const k = lean && p[1] < J.elbowR[1] && p[1] > 0.9 ? n[1] - lean * n[0] : n[1], l = Math.hypot(n[0], k, n[2]); return { p: at(...p), n: [n[0] / l, k / l, n[2] / l] as V3 }; })) : rows);
    const arm = some(SLEEVE, hero ? null : [0, 2, 3, 5, 6, 8]);
    b.sheet(laid(tube(arm, sg)), (r) => (arm[r]![0] > J.elbowR[1] ? upper : fore), P.coat, { side: s });
    b.sheet(laid(tube(some(CUFF, hero ? null : [0, 1]), sg)), fore, P.cuffs, { side: s });
    b.sheet(laid(tube(some(PALM, hero ? null : [0, 1, 3]), hero ? 7 : 5)), fore, P.skin, { side: s });
    /* the fingers bent towards the thigh, or round a musket; the thumb before them */
    if (hero) {
      for (let i = 0; i < 4; i++) { const z = -0.041 + i * 0.0175, long = [0.026, 0.03, 0.028, 0.022][i]!; b.link(out(s * 0.21, 0.833, z), fore, out(s * 0.204, 0.83 - long, z - 0.001), fore, 0.0088, P.skin, 0, 4); const tip = [out(s * 0.205, 0.832 - long, z - 0.001), out(s * 0.176, 0.826 - long * 0.62, z - 0.003)] as const; if (seat) b.link(tip[0], fore, tip[1], fore, 0.0082, P.skin, 0, 4); else b.cap(...tip, 0.0084, 0.0068, fore, P.skin, 4, 0); }
      b.cap(out(s * 0.202, 0.866, -0.042), out(s * 0.177, 0.834, -0.052), 0.0105, 0.0078, fore, P.skin, 4, 0);
    } else b.cap(out(s * 0.207, 0.824, -0.012), out(s * 0.184, 0.802, -0.016), 0.02, 0.015, fore, P.skin, 4, 0, [0.7, 1.6]);
  }
}

/** The head and the neck, the crown at y0 + 1.695: one skin over the skull, the brow, the nose, the cheekbones, the lips and the chin
 *  (shared/manform.ts); the ears, the eyes in their sockets, level brows; short hair with whiskers. `hat`: what a hat hides is left out;
 *  `bearded`: a full beard, shown by the shader on most of the men (peasants and cossacks by the prints of 1812–1814: a reconstruction);
 *  `lip`: a moustache, shown on those who wear one (shared/whiskers.ts). */
export function manHead(b: Builder, detail: Detail, z = 0, y0 = 0, hat = false, bearded = false, lip = false): void {
  if (detail === 'far') {
    // Crown, temples, jaw and neck share a single 20-triangle skin. The last ring
    // is inside the standing collar even on horseback, with the seat offset applied.
    const head = tube([[y0 + 1.70, 0, z, 0, 0], [y0 + 1.599, 0, z, 0.096, 0.11],
      [y0 + 1.53, 0, z - 0.006, 0.078, 0.09], [y0 + 1.415, 0, z + 0.005, 0.048, 0.047]], 4, Math.PI / 4);
    for (const crown of head[0]!) crown.n = [0, 1, 0];
    b.sheet(head, B.head, P.skin);
    return;
  }
  const hero = detail === 'hero', put = (rows: Spot[][]): Spot[][] => rows.map((row) => row.map(({ p, n }) => ({ p: [p[0], p[1] + y0, p[2] + z] as const, n })));
  b.cap([0, y0 + 1.45, z + 0.004], [0, y0 + 1.53, z + 0.008], 0.051, 0.05, B.head, P.skin, hero ? 9 : 6, 0);
  b.sheet(put(face(detail, hat)), B.head, P.skin, { mark: (p) => blush(p[0], p[1] - y0, p[2] - z) });
  b.sheet(put(hair(detail, hat)), B.head, P.hide, { closed: false });
  if (bearded) b.sheet(put(beard(detail)), B.head, P.hide, { closed: false, mark: BEARD });
  if (lip) b.sheet(put(moustache(detail)), B.head, P.hide, { closed: false, mark: MOUSTACHE });
  for (const s of [-1, 1]) {
    const from = b.bone.length; b.ell([s * 0.079, y0 + 1.583, z + 0.008], [0.009, 0.029, 0.018], B.head, P.skin, hero ? 5 : 4, 2); b.marked(from, 0.35);
    if (!hero) continue;
    const eye = onHead(5.5, 19.5, -0.0012).p;
    b.ell([s * eye[0], y0 + eye[1], z + eye[2]], [0.0115, 0.0052, 0.004], B.head, P.boots, 5, 2);
    b.sheet(put(eyebrow(s)), B.head, P.hide, { closed: false });
  }
}

/** what a hat hides (`manHead` leaves it out under one): the brow and the crown with their hair, marked CROWN */
function under(b: Builder, detail: Detail, z = 0, y0 = 0): void {
  if (detail === 'far') return;
  const { brow, locks } = crown(detail), put = (rows: Spot[][]): Spot[][] => rows.map((row) => row.map(({ p, n }) => ({ p: [p[0], p[1] + y0, p[2] + z] as const, n })));
  b.as(null, () => b.sheet(put(brow), B.head, P.skin, { closed: false }).sheet(put(locks), B.head, P.hide, { closed: false }));
}

/** The musket (butt at the origin of its bone, the muzzle at 1.47 m, the bayonet's point at 1.93 m): stock, barrel, bayonet, sling;
 *  the hero's with its lock, trigger guard, bands and ramrod. The flash at the muzzle is scaled up by the shader at the shot. */
export function musket(b: Builder, detail: Detail): void {
  if (detail !== 'far') {
    const hero = detail === 'hero';
    if (hero) b.lathe([[0.0, 0.022, 0.056, 0.012], [0.16, 0.0215, 0.046, 0.007], [0.3, 0.019, 0.031, 0.001], [0.37, 0.0165, 0.021, -0.003], [0.46, 0.0195, 0.027, -0.012], [1.3, 0.0155, 0.018, -0.022]], 0, B.musket, P.wood, 6, true, true);
    else {
      b.box(0.043, 0.34, 0.1, [0, 0.17, 0.004], B.musket, P.wood, [0.85, 0.5]);
      b.box(0.036, 0.95, 0.05, [0, 0.8, -0.014], B.musket, P.wood, [0.85, 0.8]);
    }
    b.cap([0, 0.45, -0.036], [0, 1.47, -0.036], 0.011, 0.0095, B.musket, P.steel, hero ? 8 : 5, 0);
    b.as('bayonet', () => b.cap([0, 1.47, -0.06], [0, 1.93, -0.06], 0.008, 0.002, B.musket, P.steel, hero ? 6 : 4, 0));
    /* the sling, a little slack along the stock */
    b.sheet((hero ? [[0.3, 0.036], [0.46, 0.047], [0.66, 0.045], [0.84, 0.026], [1.0, 0.004]] : [[0.3, 0.036], [0.66, 0.045], [1.0, 0.004]]).map(([y, z]) => [-0.012, 0.012].map((x) => ({ p: [x, y!, z!] as V3, n: [0, 0, 1] as V3 }))), B.musket, P.belts, { closed: false });
    if (hero) {
      b.box(0.012, 0.07, 0.035, [0.024, 0.5, -0.03], B.musket, P.steel);                                    // the lock
      b.box(0.006, 0.045, 0.014, [0.023, 0.535, -0.055], B.musket, P.steel, [1, 1], 0.6);                   // the cock
      b.box(0.012, 0.07, 0.02, [0, 0.44, 0.03], B.musket, P.steel, [1, 1], 0.4);                            // the trigger guard
      for (const y of [0.8, 1.2]) b.lathe([[y, 0.0205, 0.027, -0.023], [y + 0.014, 0.0205, 0.027, -0.023]], 0, B.musket, P.steel, 6, false, false);   // the bands
      b.cap([0, 0.62, -0.05], [0, 1.44, -0.05], 0.004, 0.004, B.musket, P.steel, 4, 0);                    // the ramrod
    }
    // The socket engages both the muzzle and the offset blade.
    b.as('bayonet', () => b.lathe([[1.42, 0.014, 0.014, -0.052], [1.48, 0.014, 0.014, -0.052]], 0, B.musket, P.steel, hero ? 6 : 4));
  } else {
    b.box(0.045, 1.3, 0.06, [0, 0.65, 0], B.musket, P.wood, [0.8, 0.6]);
    // Start inside the tapered fore-end, then follow the detailed mesh to its muzzle and point.
    b.lathe([[1.24, 0.013, 0.015, -0.016], [1.47, 0.01, 0.011, -0.036]], 0, B.musket, P.steel, 4, true, false);
    b.as('bayonet', () => b.lathe([[1.445, 0.012, 0.011, -0.042], [1.93, 0.002, 0.002, -0.06]], 0, B.musket, P.steel, 4, false, false));
  }
  b.box(0.16, 0.16, 0.16, [0, 1.5, -0.036], B.musket, P.flash);
}

/** A pike instead of the musket, its butt at the origin too: the shaft and the iron (its length, 2.6 m, is ours: the plate names the arm only). */
export function pike(b: Builder, detail: Detail): void {
  const hero = detail === 'hero', n = hero ? 7 : detail === 'near' ? 5 : 3;
  b.cap([0, 0, 0], [0, 2.4, 0], 0.017, 0.014, B.musket, P.wood, n, 0);
  b.cap([0, 2.36, 0], [0, 2.44, 0], 0.019, 0.013, B.musket, P.steel, n, 0).cap([0, 2.43, 0], [0, 2.5, 0], 0.008, 0.024, B.musket, P.steel, 4, 0, [1, 0.35]).cap([0, 2.5, 0], [0, 2.64, 0], 0.024, 0.001, B.musket, P.steel, 4, 0, [1, 0.35]);
}

/** A gunner's rammer with its sponge, 3 m long, held upright at the side (shown by the shader for the first man of a crew). */
export function rammer(b: Builder): void {
  b.cap([0, 0.02, 0], [0, 2.85, 0], 0.016, 0.016, B.rammer, P.wood, 5, 0);
  b.cap([0, 2.85, 0], [0, 3.05, 0], 0.045, 0.045, B.rammer, P.pack, 6, 1);
}

/** L-83 · data/research/v37/material.json, ru-gunners. Размеры, хват,
 *  обвязка заряда и форма пальника — допущение. Местное начало у ладоней. */
function gunnerTools(b: Builder, detail: Detail): void {
  if (detail === 'far') {
    // Open joints on the small shafts. The distant sprites are unchanged.
    b.lathe([[.02,.018,.018],[2.85,.016,.016]], 0, B.rammer, P.wood, 3, false, false);
    b.lathe([[2.85,.045,.045],[3.05,.045,.045]], 0, B.rammer, P.pack, 3, true, false);
    b.lathe([[-.46,.019,.019],[.97,.015,.015]], 0, B.linstock, P.wood, 3, false, false);
    b.lathe([[.96,.017,.017],[1.04,.011,.011,-.11]], 0, B.linstock, P.belts, 3, true, false);
    b.box(.29,.23,.14, [0,-.10,0], B.pouch, P.pack, [.86,.81]);
    b.lathe([[-.15,.06,.06],[.16,.056,.056]], 0, B.charge, P.belts, 3);
    return;
  }
  const n = 6;
  rammer(b);
  b.cap([0, -.46, 0], [0, .97, 0], .018, .013, B.linstock, P.wood, n, 0);
  b.cap([0, .96, .02], [0, 1.04, -.11], .016, .011, B.linstock, P.belts, n, 0);
  b.cap([0, .90, 0], [0, .99, 0], .021, .019, B.linstock, P.steel, n, 1);
  b.cap([0, 1.04, -.11], [0, 1.01, -.16], .012, .008, B.linstock, P.pack, 5, 1);
  b.box(.29, .23, .14, [0, -.10, 0], B.pouch, P.pack, [.86, .81]);
  b.box(.285, .10, .018, [0, -.04, -.068], B.pouch, P.boots);
  b.box(.035, .043, .02, [0, -.09, -.08], B.pouch, P.metal);
  // A cloth packet, pinched and tied just short of the mouth.
  b.lathe([[-.147,.05,.05],[-.127,.062,.06],[.113,.06,.059],[.14,.023,.023],[.173,.043,.037]], 0, B.charge, P.belts, 8);
  b.lathe([[.132,.038,.038],[.144,.029,.029]], 0, B.charge, P.pack, 8, false, false);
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

/** says of the coat's own vertices what lies on it (shared/nap.ts) */
function told(b: Builder, cut: Cut, belts: boolean): void {
  const mark = cut.lapped ? (belts ? COAT.lapped : COAT.plain) : belts ? COAT.belted : 0;
  if (mark) for (let i = 0; i < b.part.length; i++) if (b.part[i] === P.coat && b.bone[i] === B.torso) b.mark[i] = mark;
}

/** An officer on foot: the regiment's coat without the knapsack, the cross belts and the musket; a sash, epaulettes, the sword
 *  in his hand (bone `musket`: the shader carries it), its scabbard at the left hip. */
export function officer(detail: Detail | 0 | 1, hat: Headgear, opts: { cut?: Cut } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail), cut = opts.cut ?? PLAIN;
  manLegs(b, d, cut.kaftan);
  manTrunk(b, d, cut, { pack: false, officer: true }); told(b, cut, false);
  manArms(b, d);
  manHead(b, d, 0, 0, hat !== 'none', false, true);
  headgear(b, hat, 1.695, d, B.head, 0, cut);
  sword(b, d);
  return b.geometry();
}

/** The foot soldier. `detail` 'near' (0) is the near figure, 'far' (1) the far one, 'hero' the few nearest the eye with the cut
 *  of their plate. The musket is modelled upright, butt at the origin of its bone; the shader puts it on the shoulder, levels
 *  it, raises it to aim, rams the charge. */
export function infantryman(detail: Detail | 0 | 1, hat: Headgear, opts: { pack?: boolean; tails?: boolean; cut?: Cut; crew?: boolean; pike?: boolean } = {}): THREE.InstancedBufferGeometry {
  const b = new Builder(), d = D(detail);
  const cut = { ...(opts.cut ?? PLAIN), ...(opts.tails === false ? { tails: false } : {}) };
  manLegs(b, d, cut.kaftan);
  manTrunk(b, d, cut, { pack: opts.pack }); told(b, cut, !cut.kaftan);
  manArms(b, d);
  manHead(b, d, 0, 0, hat !== 'none', cut.kaftan, !cut.kaftan);
  b.takes = true;
  b.as('headgear', () => headgear(b, hat, 1.695, d, B.head, 0, cut));
  if (hat !== 'none') under(b, d);
  b.as('carried', () => { if (opts.pike) pike(b, d); else musket(b, d); });
  if (opts.crew) gunnerTools(b, d);
  return b.geometry();
}

/* the skin of the horse in each detail, laid once and copied into every figure */
interface Hide { body: Spot[][]; neckFrom: number; head: Spot[][]; fore: Spot[][]; hind: Spot[][]; mane: Spot[][]; tail: Spot[][] }
const HIDES = new Map<Detail, Hide>();
const mirrored = (at: P3, n: P3): Spot => ({ p: at, n });
function hide(detail: 'hero' | 'near'): Hide {
  const had = HIDES.get(detail); if (had) return had;
  const hero = detail === 'hero', pick = (a: number, b: number): number => (hero ? a : b);
  /* where the rings of the trunk stand along the spine: as many as before, close at the breast and the shoulder, where the form turns, and far apart on
     the barrel (found by the least distance between the triangles and the form) */
  const at = hero ? [0, 0.111, 0.188, 0.24, 0.433, 0.472, 0.513, 0.569, 0.596, 0.615, 0.643, 0.693, 0.78, 0.846, 0.918, 1] : [0, 0.088, 0.181, 0.236, 0.416, 0.44, 0.474, 0.534, 0.603, 0.655, 0.75, 0.86, 1];
  const body = rings(BODY, WHOLE, SPINE, at, pick(16, 12), 0.6, hero ? [4, 1] : [3, 1]), middle = (row: readonly Spot[]): number => row.reduce((z, q) => z + q.p[2], 0) / row.length;
  const mane: Spot[][] = [], tail: Spot[][] = [];
  { /* the mane: a sheet over the crest to the right side, its lower edge in locks; a row of points stands on the crest itself, and a short edge
       lies over it on the left: seen from there the hair rises above the neck and the neck does not cut through it */
    const cols = pick(25, 13), rows = pick(4, 3);
    for (let r = 0; r < rows; r++) mane.push(Array.from({ length: cols }, (_, i) => {
      const t = i / (cols - 1), { p, y, z } = along(CREST, t), v = r / (rows - 1), lock = i % 2 ? 0.75 + 0.25 * Math.sin(i * 1.3) : 0.42 + 0.3 * Math.sin(i * 1.7);
      const end = (1.42 + 0.26 * (v > 0.9 ? lock : 0.6)) * step(-0.06, 0.16, t) - 0.22, a = r === 0 ? -0.5 + 0.12 * (i % 2) : r === rows - 1 ? end : r === 1 ? (hero ? 0.04 : 0.3 * end) : 0.52 * end, off = r === 0 ? 0.01 : r === rows - 1 ? 0.022 : 0.034;
      const dx = Math.sin(a), up = Math.cos(a), dy = up * -z, dz = up * y, d = reach(BODY, p, dx, dy, dz, 0.5) + off, q: P3 = [p[0] + dx * d, p[1] + dy * d - 0.02 * v, p[2] + dz * d];
      const n = slope(BODY, ...q), sunk = Math.max(0, 0.009 - field(BODY, ...q));   // (at the withers the skin runs aslant to the crest: the hair is lifted clear of it)
      return mirrored([q[0] + n[0] * sunk, q[1] + n[1] * sunk, q[2] + n[2] * sunk], n);
    }));
  }
  { /* the tail: the dock and the hair about it, thin at the end */
    const rows = pick(8, 6), n = pick(8, 6);
    for (let r = 0; r < rows; r++) {
      const t = r / (rows - 1), { p, y, z } = along(TAIL, t), w = 0.03 + 0.052 * step(0.05, 0.55, t) - 0.074 * step(0.6, 1, t);
      tail.push(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = w * (1 + 0.16 * step(0.15, 0.5, t) * (i % 2 ? 1 : -1)), dx = Math.sin(a), up = Math.cos(a); return mirrored([p[0] + dx * k, p[1] + up * -z * k * 0.8, p[2] + up * y * k * 0.8], [dx, up * -z, up * y]); }));
    }
  }
  const made: Hide = { body, neckFrom: body.findIndex((row) => middle(row) < -0.66), head: rings(HEAD, NAPE, FACE, pick(10, 6), pick(12, 8), 0.2, hero ? [2, 3] : [1, 2]),
    fore: rings(FORE, FRONT, FORELEG, pick(10, 9), pick(8, 6), 0.12, [0, 0]), hind: rings(LEG, BACK, HINDLEG, pick(14, 11), pick(8, 7), 0.24, [0, 0]), mane, tail };
  HIDES.set(detail, made);
  return made;
}
/* a strap round the form: a band of its width, lying on the skin */
function strapped(l: { at: P3[]; out: P3[]; along: P3 }, wide: number, off = 0.007): Spot[][] {
  return [-0.5, 0.5].map((w) => l.at.map((p, i) => { const o = l.out[i]!; return mirrored([p[0] + o[0] * off + l.along[0] * wide * w, p[1] + o[1] * off + l.along[1] * wide * w, p[2] + o[2] * off + l.along[2] * wide * w], o); }));
}
/* where the reins leave the bit and where they lie before the withers */
const REINS: V3 = [0.05, 1.575, -0.56];

/** A troop horse (withers at about 1.53 m), facing −z, without its rider. Near the eye it is one living form (shared/horseform.ts, as in the
 *  1:1 scenes): each ring of its skin turns with one bone, so the neck nods and a knee folds without a gap. Ears, eyes, nostrils, a mane in
 *  locks, the tail; the tack by `tack`: a cavalry saddle on its shabraque with the cloak rolled before it, the breast strap and the girth
 *  ('cavalry'), or a draught collar with the traces ('team' — the saddle of the driver who rides the near horse is on bone `seat`). The far
 *  horse keeps the silhouette: a head on a neck, the legs with their joints, never a slab. */
export function horseBody(b: Builder, detail: Detail, opts: { tack?: 'cavalry' | 'team' | 'none' } = {}): void {
  const H = HORSE, tack = opts.tack ?? 'cavalry', limbs = [[-1, B.legFL, B.legFLlow, B.hoofFL, true], [1, B.legFR, B.legFRlow, B.hoofFR, true], [-1, B.legHL, B.legHLlow, B.hoofHL, false], [1, B.legHR, B.legHRlow, B.hoofHR, false]] as const;
  if (detail === 'far') {
    b.loft([[-0.8, 0.1, 0.12, 1.16], [-0.6, 0.21, 0.27, 1.17], [0.05, 0.255, 0.29, 1.17], [0.6, 0.22, 0.26, 1.23], [0.84, 0.09, 0.13, 1.26]], B.body, P.hide, 6);
    b.loft([[-1.03, 0.078, 0.1, 1.79], [-0.87, 0.095, 0.165, 1.58], [-0.68, 0.13, 0.25, 1.36], [-0.46, 0.15, 0.25, 1.25]], B.neck, P.hide, 5);
    b.loft([[-1.44, 0.045, 0.055, 1.43], [-1.28, 0.06, 0.09, 1.56], [-1.12, 0.08, 0.125, 1.73], [-1.0, 0.075, 0.1, 1.8]], B.hhead, P.hide, 5);
    for (const s of [-1, 1]) b.cap([s * 0.045, 1.86, -1.03], [s * 0.065, 2.0, -1.045], 0.028, 0.006, B.hhead, P.hide, 3, 0, [0.7, 1]);   // the ears
    const from = b.bone.length; b.cap([0, 1.36, 0.86], [0, 0.55, 1.04], 0.055, 0.06, B.tail, P.boots, 4, 0, [0.6, 1]); b.marked(from, HAIR);
    for (const [s, up, low, hoof, fore] of limbs) {
      const L = fore ? H.fore : H.hind, x = L.x * s, back = fore ? 0 : H.hind.hockBack;
      b.cap([x, L.top + (fore ? 0.18 : 0.14), L.z - (fore ? 0.02 : 0.12)], [x, L.knee, L.z + back], fore ? 0.12 : 0.14, 0.05, up, P.hide, 4, 0, [1, 0.8]);
      const at = b.bone.length; b.cap([x, L.knee, L.z + back], [x, L.fetlock, L.z + back * 0.4], 0.044, 0.036, low, P.hide, 4, 0, [1, 1.12]); b.marked(at, 0.9);
      b.lathe([[0.0, 0.05, 0.055, L.z - 0.04], [0.15, 0.04, 0.04, L.z - 0.02]], x, hoof, P.boots, 4);
    }
    if (tack === 'cavalry') b.box(0.52, 0.1, 0.66, [0, 1.5, 0.0], B.body, P.cloth, [0.7, 1]);
    return;
  }
  const hero = detail === 'hero', K = hide(detail);
  /* (what the cloth of the saddle covers is not laid) */
  b.sheet(K.body, (r) => (r >= K.neckFrom ? B.neck : B.body), P.hide, tack === 'cavalry' ? { buried: ([x, y, z]) => z > -0.34 && z < 0.4 && Math.atan2(Math.abs(x), y - 1.2) < 1.42 } : {});
  b.sheet(K.head, B.hhead, P.hide, { mark: (p) => 0.75 * step(1.52, 1.42, p[1]) });
  for (const [s, up, low, hoof, fore] of limbs) {
    const rows = fore ? K.fore : K.hind, L = fore ? H.fore : H.hind, height = (r: number): number => rows[r]!.reduce((y, q) => y + q.p[1], 0) / rows[r]!.length;
    b.sheet(rows, (r) => { const y = height(r); return y > L.knee + 0.02 ? up : y > L.fetlock + 0.01 ? low : hoof; }, P.hide, { side: s, mark: (p) => step(0.66, 0.42, p[1]), buried: (p) => field(BODY, ...p) < -0.02 });
    const [x, z] = HOOFS[fore ? 0 : 1], from = b.bone.length;
    b.lathe([[0.0, 0.058, 0.064, z - 0.012], [0.08, 0.047, 0.052, z + 0.006], [0.092, 0.036, 0.04, z + 0.014]], s * x, hoof, P.boots, hero ? 8 : 6);
    b.marked(from, LEATHER);
  }
  b.sheet(K.mane, B.neck, P.boots, { closed: false, side: 1, mark: HAIR });
  b.sheet(K.tail, B.tail, P.boots, { mark: HAIR });
  for (const s of [-1, 1] as const) {
    /* the ears: a leaf rolled about its own hollow */
    const rows = hero ? 4 : 3, n = hero ? 5 : 3;
    b.sheet(Array.from({ length: rows }, (_, r) => { const t = r / (rows - 1), w = 0.034 * Math.sqrt(Math.max(0, 1 - t)) * (0.75 + 0.9 * t * (1 - t)) + 0.0015; return Array.from({ length: n }, (_q, i) => { const a = -2.2 + (4.4 * i) / (n - 1), c = Math.sin(a), k = Math.cos(a); return mirrored([0.045 + 0.018 * t + c * w, 1.865 + 0.135 * t, -1.035 - 0.012 * t + 0.02 * t * t + k * w * 0.9], [c, 0.1, k]); }); }), B.hhead, P.hide, { closed: false, side: s, mark: 0.3 });
    const from = b.bone.length;
    b.ell([s * EYE[0], EYE[1], EYE[2]], [0.015, 0.017, 0.021], B.hhead, P.boots, hero ? 7 : 5, hero ? 4 : 3);                            // the eyes
    if (hero) b.ell([s * 0.043, 1.44, -1.436], [0.01, 0.019, 0.011], B.hhead, P.boots, 6, 2);                              // the nostrils
    b.marked(from, LEATHER);
  }
  { const from = b.bone.length; b.cap([0, 1.9, -1.05], [0.008, 1.78, -1.19], 0.03, 0.012, B.hhead, P.boots, 5, 1, [1, 0.5]); b.marked(from, HAIR); }   // the forelock
  /* the bridle: headpiece, noseband, cheek straps, the bit's rings, the reins to the withers (the rider's hand takes them on: rider) */
  const around = hero ? 12 : 8;
  b.sheet(strapped(loop(HEAD, FACE, 0.12, around, 0.2), 0.022), B.hhead, P.belts, { mark: LEATHER });
  b.sheet(strapped(loop(HEAD, FACE, 0.66, around, 0.2), 0.024), B.hhead, P.belts, { mark: LEATHER });
  for (const s of [-1, 1] as const) {
    const n = hero ? 5 : 3, side = Array.from({ length: n }, (_, i) => { const { p } = along(FACE, 0.12 + (0.66 / (n - 1)) * i); return [reach(HEAD, p, 1, 0, 0, 0.2), p[1], p[2]] as P3; });
    b.sheet(strapped({ at: side, out: side.map((): P3 => [1, 0, 0]), along: [0, 0.55, 0.83] }, 0.02), B.hhead, P.belts, { closed: false, side: s, mark: LEATHER });
    if (hero) b.ell([s * BIT[0], BIT[1], BIT[2]], [0.008, 0.024, 0.024], B.hhead, P.steel, 7, 3);
    b.link([s * BIT[0], BIT[1], BIT[2]], B.hhead, [s * REINS[0], REINS[1], REINS[2]], B.neck, 0.0065, P.belts, LEATHER);
  }
  const trunk = (z: number, from: number, to: number, n: number, off: number): Spot[] => Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * i) / (n - 1), d = reach(WHOLE, [0, 1.2, z], Math.sin(a), Math.cos(a), 0, 0.5) + off, q: P3 = [Math.sin(a) * d, 1.2 + Math.cos(a) * d, z]; return mirrored(q, slope(WHOLE, ...q));
  });
  const girth = (z: number, off: number, part: number, mark: number): void => { b.sheet([trunk(z + 0.03, 1.2, 5.08, hero ? 12 : 8, off), trunk(z - 0.03, 1.2, 5.08, hero ? 12 : 8, off)], B.body, part, { closed: false, mark }); };
  if (tack === 'cavalry') {
    /* the shabraque over the back and down both flanks, longer behind; the saddle with its pommel and cantle; the cloak rolled before
       it; the breast strap, the girth, the stirrups on their leathers */
    const cols = hero ? 6 : 4, n = hero ? 13 : 9;
    b.sheet(Array.from({ length: cols }, (_, c) => { const t = c / (cols - 1), end = 1.62 + 0.34 * step(0.35, 1, t) - 0.16 * (c === 0 || c === cols - 1 ? 1 : 0); return trunk(0.44 - 0.82 * (1 - t) + 0.02 * (t - 0.5), -end, end, n, 0.028); }).reverse(), B.body, P.cloth, { closed: false });
    b.ell([0, 1.545, 0.02], [0.17, 0.1, 0.27], B.body, P.boots, hero ? 10 : 7, 4);
    b.ell([0, 1.62, -0.2], [0.085, 0.075, 0.05], B.body, P.boots, 7, 4);
    b.ell([0, 1.64, 0.25], [0.13, 0.075, 0.05], B.body, P.boots, 7, 4);
    { /* the cloak, rolled and strapped over the pommel: it bends over the withers and hangs down both sides, one roll from end to end */
      const seg = hero ? 7 : 5, turns = hero ? [-1.2, -1.17, -1, -0.5, 0, 0.5, 1, 1.17, 1.2] : [-1.2, -1.12, -0.6, 0, 0.6, 1.12, 1.2], at = (t: number): V3 => [0.215 * t * (1 - 0.1 * t * t), 1.648 - 0.19 * Math.abs(t) ** 2.1, -0.3 - 0.03 * Math.abs(t)];
      b.sheet(turns.map((t, k) => {
        const c = at(t), a = at(t - 0.05), d = at(t + 0.05), l = Math.hypot(d[0] - a[0], d[1] - a[1]), x = (d[0] - a[0]) / l, y = (d[1] - a[1]) / l, end = k === 0 ? -1 : k === turns.length - 1 ? 1 : 0, r = end ? 0 : Math.abs(t) > 1.1 ? 0.036 : 0.056;
        return Array.from({ length: seg }, (_, i) => { const q = (i / seg) * Math.PI * 2, n: P3 = end ? [x * end, y * end, 0] : [-y * Math.cos(q), x * Math.cos(q), Math.sin(q)]; return mirrored([c[0] - y * Math.cos(q) * r, c[1] + x * Math.cos(q) * r, c[2] + Math.sin(q) * r], n); });
      }), B.body, P.cloth);
    }
    girth(-0.24, 0.036, P.belts, LEATHER);
    const breast = (w: number): Spot[] => Array.from({ length: hero ? 11 : 7 }, (_, i) => { const u = i / (hero ? 10 : 6) * 2 - 1, a = u * 1.5, y = 1.22 + 0.12 * u * u + w, d = reach(WHOLE, [0, y, -0.45], Math.sin(a), 0, -Math.cos(a), 0.6) + 0.028, q: P3 = [Math.sin(a) * d, y, -0.45 - Math.cos(a) * d]; return mirrored(q, slope(WHOLE, ...q)); });
    b.sheet([breast(0.014), breast(-0.014)], B.body, P.belts, { closed: false, mark: LEATHER });
    for (const s of [-1, 1]) {
      if (hero) b.box(0.012, 0.5, 0.028, [s * 0.292, 1.34, -0.14], B.body, P.boots, [1, 1], 0.12);                       // the stirrup leathers
      b.box(0.1, 0.014, 0.05, [s * 0.292, 1.02, -0.25], B.body, P.steel);                                             // the stirrups
      if (hero) for (const d of [-0.048, 0.048]) b.link([s * 0.292 + d, 1.02, -0.25], B.body, [s * 0.292, 1.15, -0.22], B.body, 0.0065, P.steel, 0, 4);
    }
  } else if (tack === 'team') {
    /* a draught horse's collar round the base of the neck, the hames on it, the traces back along both flanks; a pad and girth;
       the driver's saddle (bone `seat`: only the near horse of a pair carries one) */
    const N = hero ? 12 : 8, ring = loop(BODY, SPINE, 0.725, N, 0.5), at = (k: number): V3 => { const p = ring.at[k % N]!, o = ring.out[k % N]!; return [p[0] + o[0] * 0.016, p[1] + o[1] * 0.016, p[2] + o[2] * 0.016]; };
    for (let k = 0; k < N; k++) b.cap(at(k), at(k + 1), 0.036, 0.036, B.neck, P.boots, 5, 0);
    for (const s of [-1, 1]) {
      const side = (z: number): V3 => [s * (reach(WHOLE, [0, 1.19, z], 1, 0, 0, 0.5) + 0.013), 1.19, z], line: V3[] = [[s * 0.2, 1.2, -0.66], side(-0.4), side(-0.1), side(0.25), [s * 0.285, 1.17, 0.55]];
      for (let k = 0; k < line.length - 1; k++) b.cap(line[k]!, line[k + 1]!, 0.011, 0.011, B.body, P.boots, 4, 0);
      b.cap([s * 0.285, 1.17, 0.55], [s * 0.3, 1.0, 1.4], 0.011, 0.011, B.body, P.boots, 4, 0);
    }
    girth(-0.24, 0.01, P.boots, LEATHER);
    b.ell([0, 1.535, 0.0], [0.16, 0.09, 0.24], B.seat, P.boots, hero ? 10 : 7, 4);
    b.sheet([trunk(-0.27, -1.25, 1.25, 9, 0.014), trunk(0.27, -1.25, 1.25, 9, 0.014)], B.seat, P.cloth, { closed: false });
  }
}

/* a rider is the man on foot lifted into the saddle: how much higher and further back (the shader of the squadrons turns his arms about the same places) */
const ASEAT = { y: 0.76, z: 0.05 } as const;
/* the rider's trunk: heights, half-widths, half-depths, the middle — the foot soldier's from the waist up, and his seat */
const RIDER: [number, number, number, number][] = [[1.6, 0.175, 0.15, 0.06], [1.68, 0.163, 0.125, 0.055], ...MAN.slice(2).map(([y, rx, rz, z]): [number, number, number, number] => [y + ASEAT.y, rx, rz, z + ASEAT.z])];
/* a point of the trunk at a height, `a` round from the front to the right */
function onTrunk(at: readonly [number, number, number, number][], y: number, a: number, off: number): Spot {
  let i = 0; while (i < at.length - 2 && y > at[i + 1]![0]) i++;
  const p = at[i]!, q = at[i + 1]!, t = Math.min(1, Math.max(0, (y - p[0]) / (q[0] - p[0]))), m = (k: 1 | 2 | 3): number => p[k] + (q[k] - p[k]) * t, rx = m(1), rz = m(2), dx = Math.sin(a) / rx, dz = -Math.cos(a) / rz, n = Math.hypot(dx, dz);
  return { p: [Math.sin(a) * rx + (dx / n) * off, y, m(3) - Math.cos(a) * rz + (dz / n) * off], n: [dx / n, 0, dz / n] };
}
/** A belt over one shoulder to the other hip: the cut of the trunk by a leaning plane, `wide` across, lying on the coat all the way round. */
export function sling(at: readonly [number, number, number, number][], shoulder: V3 | readonly number[], hip: readonly number[], wide: number, n: number, off = 0.009): Spot[][] {
  const m = (shoulder[1]! - hip[1]!) / (shoulder[0]! - hip[0]!), low = at[0]![0], high = at[at.length - 1]![0], w = (wide / 2) * Math.hypot(1, m);
  const lie = (a: number, d: number): Spot => {
    const f = (y: number): number => shoulder[1]! + d + m * (onTrunk(at, y, a, 0).p[0] - shoulder[0]!) - y;
    let lo = low, hi = high; for (let k = 0; k < 22; k++) { const y = (lo + hi) / 2; if (f(y) > 0) lo = y; else hi = y; }
    return onTrunk(at, (lo + hi) / 2, a, off);
  };
  /* its points stand by the belt's length, not round the man, and three times as close before as behind: across the breast it climbs half a metre
     within a third of a turn, where five points cut under the coat's swell; the back is under the knapsack */
  const N = 96, long = [0]; for (let k = 1, was = lie(0, 0).p; k <= N; k++) { const p = lie((k / N) * Math.PI * 2, 0).p; long.push(long[k - 1]! + Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]) * (Math.cos((k / N) * Math.PI * 2) > 0 ? 3 : 1)); was = p; }
  const turn = (i: number): number => { const want = (i / n) * long[N]!; let k = 1; while (k < N && long[k]! < want) k++; return ((k - 1 + (want - long[k - 1]!) / Math.max(1e-9, long[k]! - long[k - 1]!)) / N) * Math.PI * 2; };
  return [w, -w].map((d) => Array.from({ length: n }, (_, i) => lie(turn(i), d)));
}
/** A piece of cloth on the trunk — lapels, a plastron: from the angle −a to a at each height, narrowing as `half` says. */
export function plastron(at: readonly [number, number, number, number][], y0: number, y1: number, half: (t: number) => number, rows: number, n: number, off = 0.007): Spot[][] {
  return Array.from({ length: rows }, (_, r) => { const t = r / (rows - 1), y = y1 + (y0 - y1) * t; return Array.from({ length: n }, (_q, i) => onTrunk(at, y, (1 - (2 * i) / (n - 1)) * half(t), off)); });
}

/** The cuirass: two plates over the coat, hollowed for the neck and for the arms (the edge the shader reads: shared/nap.ts), the breast swelling to its ridge,
 *  the edge below turned out over the belt; over each shoulder a strap of scales — brass, or black with a copper tip on the Russian one of 1812. */
function cuirass(b: Builder, hero: boolean, dark: boolean): void {
  const n = hero ? 20 : 12, rows = hero ? [[1, 0.001], [1, 0.013], [0.66, 0.021], [0.28, 0.016], [0.08, 0.013], [0, 0.024]] : [[1, 0.013], [0.6, 0.02], [0.12, 0.014], [0, 0.023]];
  const at = (a: number, t: number, off: number): Spot => {
    let y = 1.95, s = onTrunk(RIDER, y, a, off);
    for (let k = 0; k < 4; k++) { const { top, low } = plateEdge(s.p[0], s.p[2] - ASEAT.z); y = ASEAT.y + low + (top - low) * t; s = onTrunk(RIDER, y, a, off); }
    return s;
  };
  const skin = rows.map(([t, off]) => Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return at(a, t!, off! + (t! > 0.2 && t! < 0.8 ? 0.006 * Math.max(0, Math.cos(a)) ** 6 : 0)); }));
  b.sheet(skin.map((row, r) => row.map(({ p }, i): Spot => {
    const L = row[(i + n - 1) % n]!.p, R = row[(i + 1) % n]!.p, U = skin[Math.max(hero && r > 0 ? 1 : 0, r - 1)]![i]!.p, D = skin[Math.min(rows.length - 1, r + 1)]![i]!.p, u = new THREE.Vector3(R[0] - L[0], R[1] - L[1], R[2] - L[2]), v = new THREE.Vector3(D[0] - U[0], D[1] - U[1], D[2] - U[2]);
    const q = u.cross(v).normalize(); if (q.x * p[0] + q.z * (p[2] - ASEAT.z) < 0) q.negate(); return { p, n: [q.x, q.y, q.z] };
  })), B.torso, P.armour);
  const m = hero ? 11 : 7, x = 0.112;
  for (const s of [-1, 1] as const) {
    /* the strap: up the breast, over the shoulder inside the sleeve's head, down behind; every other scale stands a little off */
    const line = Array.from({ length: m }, (_, i): { p: V3; n: V3 } => {
      const u = (i / (m - 1)) * 2 - 1, front = u < 0 ? -1 : 1, e = Math.abs(u), y = 2.205 - 0.09 * e ** 2.2, w = onTrunk(RIDER, y, Math.PI / 2, 0).p[0], a = Math.asin(Math.min(1, x / w)), f = onTrunk(RIDER, y, front < 0 ? a : Math.PI - a, 0.016 + (hero ? 0.0025 * (i % 2) : 0));
      return e < 0.05 ? { p: [x, 2.224, ASEAT.z + 0.004], n: [0.2, 0.98, 0] } : { p: [x, y + 0.014 * (1 - e), f.p[2]], n: [0.15, 1 - e * 0.85, front * (0.25 + 0.75 * e)] };
    });
    b.sheet([-0.021, 0, 0.021].map((d) => line.map(({ p, n: o }, i): Spot => { const tilt = hero ? (i % 2 ? 0.35 : -0.35) : 0, k = Math.hypot(o[0] + d * 14, o[1] + tilt, o[2]); return { p: [p[0] + d, p[1] - (d ? 0.004 : 0) - (d > 0 ? 0.006 : 0), p[2]], n: [(o[0] + d * 14) / k, (o[1] + tilt) / k, o[2] / k] }; })), B.torso, dark ? P.armour : P.metal, { closed: false, side: s });
    if (dark && hero) { const { p } = line[0]!; b.ell([s * p[0], p[1] - 0.004, p[2] - 0.004], [0.019, 0.016, 0.006], B.torso, P.metal, 6, 3); }
  }
}

/** The rider on a horse: the thighs along the flanks in one skin with the knee, high boots — cut low behind the knee — in the stirrups or wide trousers to the foot, the
 *  foot soldier's trunk and arms in the saddle with the collar, breast, shoulder belt and sword belt; the reins from the horse's withers in
 *  his left hand; a cuirass where the plate names one; the sabre (or the lance) in the right hand, carried by the shader, its scabbard at
 *  the left side. */
export function rider(b: Builder, detail: Detail, hat: Headgear, cut: Cut = PLAIN, opts: { cuirass?: boolean; lance?: boolean; unarmed?: boolean; seat?: number } = {}): void {
  const near = detail !== 'far', hero = detail === 'hero', sg = hero ? 8 : near ? 6 : 4, legs = opts.seat ?? B.body, inner = near ? 0.13 : 0;
  if (near) {
    /* what is under the coat, in the boot and in the saddle is not laid */
    const inside = ([x, y, z]: Spot['p']): boolean => y > 1.6 && y < 1.8 && (x / 0.16) ** 2 + ((z - 0.057) / 0.12) ** 2 < 1;
    for (const s of [-1, 1] as const) {
      if (cut.kaftan) {
        /* wide trousers down to the foot with the stripe of the piping's colour, the skirt of the coat over the thigh */
        b.sheet(sweep(some(SHAROVARY, hero ? [0, 1, 2, 4, 5] : [0, 2, 3, 5]), sg), legs, P.trousers, { side: s });
        b.sheet(sweep(some(SKIRT, hero ? null : [0, 2]), sg), legs, P.coat, { side: s, buried: inside });
        if (hero) b.link([s * 0.36, 1.49, -0.262], legs, [s * 0.353, 1.11, -0.182], legs, 0.009, P.epaulettes, 0, 4);
      } else {
        b.sheet(sweep(some(ASTRIDE, hero ? null : [0, 2, 4]), sg), legs, P.trousers, { side: s, buried: inside });
        b.sheet(sweep(some(JACKBOOT, hero ? [0, 1, 3, 4, 6, 7] : [1, 3, 5, 7]), sg, CALF).map((row, r) => (r < (hero ? 2 : 1) ? row.map(({ p, n }): Spot => ({ p: [p[0], p[1] - 0.012 - 0.6 * (p[2] + 0.302), p[2]], n })) : row)), legs, P.boots, { side: s });
      }
      b.sheet(shoe(hero ? 6 : 5, hero ? [0, 1, 2, 3, 5] : [0, 2, 3, 5]).map((row) => row.map(({ p, n }): Spot => ({ p: [p[0] + 0.199, p[1] + 1.018, p[2] - 0.168], n }))), legs, P.boots, { side: s });
    }
    const round = hero ? 14 : 10;
    b.sheet((hero ? RIDER : RIDER.filter((_, i) => i !== 3)).map(([y]) => Array.from({ length: round }, (_, i): Spot => onTrunk(RIDER, y, -(i / round) * Math.PI * 2, 0))), B.torso, P.coat,
      { buried: ([x, y, z]) => { if (y < 1.7 && z < 0.1) return true; if (!opts.cuirass) return false; const { top, low } = plateEdge(x, z - ASEAT.z); return y - ASEAT.y < top - 0.01 && y - ASEAT.y > low - 0.02; } });
    b.lathe([[2.2, 0.074, 0.072, 0.054], [2.286, 0.066, 0.065, 0.054]], 0, B.torso, P.collar, hero ? 10 : 8, false, false);
    if (cut.kaftan) {
      b.lathe([[1.7, 0.174, 0.133, 0.053], [1.735, 0.172, 0.13, 0.052], [1.79, 0.162, 0.123, 0.047]], 0, B.torso, P.sash, hero ? 12 : 9, false, false);
      b.ell([0, 1.67, 0.13], [0.2, 0.09, 0.14], B.torso, P.coat, hero ? 9 : 8, hero ? 4 : 3);                                          // the skirts behind, on the saddle
      b.lathe([[2.276, 0.0685, 0.0675, 0.054], [2.288, 0.0675, 0.0665, 0.054]], 0, B.torso, P.epaulettes, hero ? 9 : 7, false, false);     // the collar's piping
    } else b.lathe([[1.725, 0.166, 0.127, 0.052], [1.765, 0.158, 0.119, 0.05]], 0, B.torso, P.belts, hero ? 14 : 9, false, false);     // the sword belt
    if (opts.cuirass) cuirass(b, hero, !!cut.dark);
    else {
      /* a hussar's dolman: the cords from the middle of the breast to either side, the longest above */
      if (cut.braid) for (let i = 0, n = hero ? 9 : 5; i < n; i++) {
        const t = i / (n - 1), y = 2.135 - 0.29 * t, half = 0.86 - 0.36 * t, w = hero ? 0.0065 : 0.011;
        b.sheet([w, -w].map((dy) => Array.from({ length: hero ? 5 : 3 }, (_, k) => onTrunk(RIDER, y + dy, half * (1 - (2 * k) / (hero ? 4 : 2)), hero ? 0.008 : 0.012))), B.torso, P.cords, { closed: false });
      }
      else if (!cut.kaftan) b.sheet(plastron(RIDER, 1.8, 2.165, (t) => (cut.lapels ? 0.98 - 0.42 * t : 0.62 - 0.12 * t), hero ? 5 : 3, hero ? 7 : 5), B.torso, P.lapels, { closed: false });
      if (hero && !cut.kaftan && !cut.braid) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const { p } = onTrunk(RIDER, 1.84 + i * 0.065, s * ((cut.lapels ? 0.6 : 0.4) + i * 0.05), 0.009); b.ell([...p] as V3, [0.01, 0.01, 0.007], B.torso, P.metal, 4, 2); }
      if (!opts.unarmed) b.sheet(sling(RIDER, [0.09, 2.185, 0], [-0.155, 1.76, 0], 0.045, hero ? 18 : 10, 0.0125), B.torso, P.belts);        // the cartridge box's belt
    }
    if (cut.epaulettes) for (const s of [-1, 1]) {
      b.ell([s * 0.165, 2.206, 0.052], [0.074, 0.016, 0.056], B.torso, P.epaulettes, hero ? 8 : 6, 3);
      if (hero) b.lathe([[2.138, 0.066, 0.069, 0.052], [2.2, 0.052, 0.054, 0.052]], s * 0.186, B.torso, P.epaulettes, 8, false, false);
    }
    manArms(b, detail, { ...ASEAT, inner });
    for (const s of [-1, 1]) b.link([s * REINS[0], REINS[1], REINS[2]], B.neck, [-0.2 + inner + s * 0.012, 1.6, 0.03], B.foreArmL, 0.0065, P.belts, LEATHER);
  } else {
    for (const s of [-1, 1]) {
      b.cap([s * 0.115, 1.715, 0.07], [s * 0.275, 1.51, -0.27], 0.094, 0.07, legs, P.trousers, sg, 0);
      if (cut.kaftan) b.cap([s * 0.276, 1.535, -0.27], [s * 0.292, 1.1, -0.18], 0.077, 0.06, legs, P.trousers, sg, 0).cap([s * 0.1, 1.76, 0.09], [s * 0.238, 1.55, -0.2], 0.115, 0.1, legs, P.coat, sg, 0);
      else b.cap([s * 0.275, 1.548, -0.26], [s * 0.288, 1.08, -0.2], 0.074, 0.05, legs, P.boots, sg, 0);
    }
    b.lathe([[1.66, 0.17, 0.12, 0.05], [2.12, 0.19, 0.11, 0.05], [2.2, 0.1, 0.07, 0.05]], 0, B.torso, P.coat, 5);
    if (opts.cuirass) b.lathe([[1.82, 0.185, 0.132, 0.05], [2.0, 0.198, 0.138, 0.045], [2.13, 0.205, 0.125, 0.05]], 0, B.torso, P.armour, 5, false, false);
    for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
      b.cap([s * 0.195, 2.14, 0.05], [s * 0.22, 1.88, 0.05], 0.063, 0.047, upper, P.coat, sg, 0);
      b.cap([s * 0.22, 1.88, 0.05], [s * 0.22, 1.655, 0.04], 0.047, 0.037, fore, P.coat, sg, 0);
    }
  }
  manHead(b, detail, ASEAT.z, ASEAT.y, hat !== 'none', cut.kaftan);
  if (hat !== 'none') { b.as('headgear', () => headgear(b, hat, ASEAT.y + 1.695, detail, B.head, ASEAT.z, cut)); if (b.takes) under(b, detail, ASEAT.z, ASEAT.y); }
  if (opts.unarmed) return;
  if (near) b.as('side', () => b.cap([-0.2, 1.7, 0.08], [-0.33, 0.98, 0.36], 0.02, 0.013, legs, P.steel, 5, hero ? 1 : 0, [0.6, 1.2]));                     // the scabbard
  b.as(opts.lance ? 'carried' : 'side', () => {
    if (opts.lance) b.cap([0, -0.75, 0], [0, 1.95, 0], 0.014, 0.012, B.musket, P.wood, near ? 5 : 3, 0).cap([0, 1.95, 0], [0, 2.17, 0], 0.017, 0.002, B.musket, P.steel, near ? 4 : 3, 0);
    else if (near) sword(b, detail);
    else b.box(0.028, 0.86, 0.012, [0, 0.47, 0], B.musket, P.steel, [0.5, 1]);
  });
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
  b.takes = true;
  horseBody(b, d);
  rider(b, d, hat, opts.cut ?? PLAIN, opts);
  return b.geometry();
}

/** The limber's axle behind the gun's, m; its team's pairs stand at TEAM behind the gun (field3d/drill.ts, crowd.ts 'team'). */
export const LIMBER = 7.5;
/** the radius of the gun's wheels and of its limber's, half the track, the height of the barrel's axis, where the flash begins */
export const GUN = { wheel: 0.73, low: 0.62, track: 0.74, axis: 1.08, flash: -1.12 } as const;
export const TEAM = [LIMBER + 2.6, LIMBER + 5.5] as const;

/** A field gun on its carriage, facing −z, with its limber behind. The barrel is the Russian piece of 1805 by Nilus's table (the package's
 *  `ru-12pdr-medium-1805`: 4.76 in, 16½ calibres long; `ru-6pdr-1805`: 3.76 in, 17 calibres); the height and the length of the whole are
 *  the museum's for a Gribeauval 12-pounder on its carriage (1.50 × 2.30 m); the rest of the carriage and the limber are a scheme. `far`: the
 *  same silhouette in fewer faces, for the batteries beyond GUN_NEAR of field3d/crowd.ts. */
export function gun(calibre: 'heavy' | 'light', far = false, close = false): THREE.InstancedBufferGeometry {
  const b = new Builder(), heavy = calibre === 'heavy', bore = heavy ? 4.76 * 0.0254 : 3.76 * 0.0254, long = bore * (heavy ? 16.5 : 17), y = GUN.axis;
  /* the barrel: the breech ring, two reinforces and the chase, each a step thinner, the swell of the muzzle and the bore */
  const back = 0.43 * long - 0.05, z = (t: number): number => back - long * t;
  const form = [[0, 1.5], [0.025, 1.5], [0.032, 1.42], [0.3, 1.34], [0.306, 1.26], [0.47, 1.2], [0.476, 1.12], [0.89, 0.92], [0.945, 1.16], [0.975, 1.14], [1, 1.0]].reverse();
  b.loft((far ? form.filter((_, i) => [0, 2, 3, 7, 10].includes(i)) : form).map(([t, r]) => [z(t!), r! * bore, r! * bore, y]), B.barrel, P.metal, far ? 8 : 14);
  b.loft([[z(1) - 0.002, bore * 0.5, bore * 0.5, y], [z(1) + 0.01, bore * 0.5, bore * 0.5, y]], B.barrel, P.boots, far ? 6 : 10);
  if (!far) b.cap([0, y, back - 0.01], [0, y, back + bore * 0.75], bore * 0.42, bore * 0.3, B.barrel, P.metal, 7, 0).ell([0, y, back + bore * 1.05], [bore * 0.48, bore * 0.48, bore * 0.5], B.barrel, P.metal, 8, 5);   // the cascabel
  const half = bore * 1.26 + 0.012, thick = heavy ? 0.1 : 0.085, tz = -0.05;
  b.cap([-half - thick, y, tz], [half + thick, y, tz], bore * 0.5, bore * 0.5, B.barrel, P.metal, 8, 0);                      // the trunnions
  if (heavy && !far) for (const s of [-1, 1]) {                                                                                      // the handles over the point of balance
    const h = (t: number, up: number): V3 => [s * bore * 0.62, y + bore * up, z(t)];
    b.link(h(0.36, 0.95), B.barrel, h(0.375, 1.75), B.barrel, 0.017, P.metal, 0, 4).link(h(0.375, 1.75), B.barrel, h(0.455, 1.75), B.barrel, 0.017, P.metal, 0, 4).link(h(0.455, 1.75), B.barrel, h(0.47, 0.9), B.barrel, 0.017, P.metal, 0, 4);
  }
  /* the carriage: two cheeks cut in one curve, level under the barrel and falling to the ground, drawing together to the trail */
  const cheek = [[-0.42, 1.0, 0.8], [-0.36, 1.05, 0.72], [tz, 1.06, 0.66], [0.4, 0.98, 0.62], [0.95, 0.7, 0.42], [1.5, 0.4, 0.17], [1.84, 0.25, 0.03], [1.9, 0.2, 0.06]] as const;
  const off = (q: number): number => half + (0.1 - half) * step(0, 1.7, q);
  for (const s of [-1, 1]) {
    b.beam(cheek.map(([q, t, u]) => { const i0 = s * off(q), i1 = s * (off(q) + thick), a = s > 0 ? i0 : i1, d = s > 0 ? i1 : i0; return [[a, u, q], [d, u, q], [d, t, q], [a, t, q]]; }), B.carriage, P.wood);
    if (far) continue;
    b.box(thick + 0.02, 0.03, 0.2, [s * (half + thick / 2), y + bore * 0.52 + 0.008, tz], B.carriage, P.steel);                // the cap over the trunnion
    for (const q of [-0.3, 0.5]) b.box(thick + 0.012, 0.36, 0.035, [s * (off(q) + thick / 2), q < 0 ? 0.88 : 0.77, q], B.carriage, P.steel, [1, 1], q < 0 ? 0 : -0.2);   // iron straps
  }
  b.box(half * 2, 0.16, 0.12, [0, 0.82, -0.3], B.carriage, P.wood).box(half * 1.9, 0.12, 0.14, [0, 0.72, 0.42], B.carriage, P.wood).box(0.3, 0.16, 0.26, [0, 0.16, 1.74], B.carriage, P.wood, [1, 1], -0.4);   // the transoms
  if (!far) {
    b.cap([0, 0.74, 0.44], [0, y - bore * 1.36, 0.5 * back + 0.2], 0.022, 0.022, B.carriage, P.steel, 6, 0).box(0.14, 0.02, 0.02, [0, 0.83, 0.45], B.carriage, P.steel);   // the elevating screw
  }
  b.cap([0, 0.2, 1.78], [0, 0.62, 2.5], 0.028, 0.02, B.carriage, P.wood, 6, 1);                                             // the handspike in the trail (правило)
  b.box(1.2, 0.12, 0.12, [0, GUN.wheel, 0], B.carriage, P.wood).box(1.72, 0.06, 0.06, [0, GUN.wheel, 0], B.carriage, P.steel);   // the axle tree and its iron
  if (!far) b.lathe([[0.4, 0.09, 0.09, 0.0], [0.62, 0.115, 0.115, 0.0]], half + thick + 0.16, B.carriage, P.wood, 8, false, true).lathe([[0.55, 0.114, 0.114], [0.58, 0.117, 0.117]], half + thick + 0.16, B.carriage, P.steel, 8, false, false);   // the bucket under it
  for (const s of [-1, 1]) b.spoked(0.63, GUN.wheel, 0.075, 0.05, [GUN.track * s, GUN.wheel, 0], B.wheel, far ? 14 : close ? 64 : 24, 12, far ? 4 : close ? 16 : 8);
  /* the limber behind it, turned away from the enemy: two lower wheels, the axle, the ammunition chest with its pitched lid, the pole (its
     team of four horses is drawn by the crowd as horses, field3d/crowd.ts 'team'; the limber and the team are a scheme: the package does
     not describe them) */
  const lz = LIMBER;
  for (const s of [-1, 1]) b.spoked(0.53, GUN.low, 0.07, 0.045, [GUN.track * s, GUN.low, lz], B.lwheel, far ? 12 : close ? 56 : 20, 10, far ? 4 : close ? 16 : 8);
  b.box(1.2, 0.11, 0.11, [0, GUN.low, lz], B.carriage, P.wood).box(1.7, 0.055, 0.055, [0, GUN.low, lz], B.carriage, P.steel);
  for (const s of [-1, 1]) b.box(0.07, 0.09, 1.5, [s * 0.3, 0.76, lz + 0.25], B.carriage, P.wood);
  const chest = (q: number): [V3, V3, V3, V3] => [[-0.44, 0.81, lz + q], [0.44, 0.81, lz + q], [0.44, 1.2, lz + q], [-0.44, 1.2, lz + q]];
  b.beam([chest(-0.27), chest(0.27)], B.carriage, P.wood);
  b.beam([-0.47, 0.47].map((x) => [[x, 1.2, lz + 0.31], [x, 1.2, lz - 0.31], [x, 1.345, lz - 0.02], [x, 1.345, lz + 0.02]] as [V3, V3, V3, V3]), B.carriage, P.wood);
  if (!far) for (const x of [-0.25, 0.25]) b.box(0.04, 0.4, 0.565, [x, 1.005, lz], B.carriage, P.steel);
  b.cap([0, 0.74, lz + 0.5], [0, 0.82, lz + 3.9], 0.045, 0.034, B.carriage, P.wood, 6, 0).box(1.3, 0.07, 0.07, [0, 0.78, lz + 1.0], B.carriage, P.wood);
  /* the flash and the first rush of smoke at the muzzle */
  b.box(0.7, 0.7, 0.9, [0, y, GUN.flash - 0.45], B.barrel, P.flash);
  return b.geometry();
}
