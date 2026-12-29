/* field3d/works.ts — what men built on the field: the earthworks, the villages' houses, the church. One mesh, one draw call.

   Where each stands is the record's (the cartridge's point for the work or the village). What each looks like is a
   reconstruction, said so on the page:
     · a flèche — an arrow of two earthen faces opening to the rear; a lunette — a front and two flanks, open at the gorge; a
       redoubt — closed all round; the rampart about 2.2 m high and 7 m at the foot, the ditch before it, fresh-dug earth
       (thrown up in the days before the battle); the outline after the field-fortification drill of the time, not a survey;
     · a work whose record carries its outline (the cartridge's `line`: its faces and flanks as measured or as the record
       reconstructs them) is raised along that outline, not the drill's; an open work whose record says its gorge was closed by a
       palisade («палисад») gets a double row of logs across the gorge;
     · a village — log houses (izbas) with thatched roofs in two rows along a street that follows the slope's contour; the
       number of houses is a scheme, not a count from a source; a village the records call dismantled has no houses;
     · a stone church with its bell tower, where the cartridge marks one.
   The land under each vertex is the measured ground (Ground.heightAt), so the works sit on the relief. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';
import { SURFACE_GLSL } from './materials';
import { isLandmark } from './landmarks';
import { dnieperGate, portal } from './capitals/smolensk';
import type { Footing } from './footing';
import { deckOf } from './crossing';
import type { Ground } from './ground';
import type { Building, Masonry } from './plan1812';
import { church, lot, settle, type Village, well, type Street } from './village';

export interface Work {
  kind: 'fleche' | 'lunette' | 'redoubt'; x: number; z: number; yaw: number;
  /** the outline from the record, local metres (closed when its last point repeats its first) */
  trace?: { x: number; z: number }[];
  /** the record says the gorge was closed by a palisade */
  palisade?: boolean;
}
export type { Village } from './village';

const EARTH: [number, number, number] = [0.52, 0.42, 0.3], DITCH: [number, number, number] = [0.3, 0.25, 0.19];
const LOGS: [number, number, number] = [0.4, 0.34, 0.27];
const BRICK: [number, number, number] = [0.58, 0.33, 0.25], PLANK: [number, number, number] = [0.33, 0.27, 0.21];
/* the project's palette on stone: parchment plaster, leaf gold, cinnabar, lazurite; green-glazed tiles and iron roofs */
const WHITE: [number, number, number] = [0.9, 0.87, 0.8], GOLD: [number, number, number] = [0.83, 0.69, 0.22], RED: [number, number, number] = [0.72, 0.26, 0.19];
const BLUE: [number, number, number] = [0.5, 0.65, 0.79], TILE: [number, number, number] = [0.2, 0.36, 0.28], IRON: [number, number, number] = [0.3, 0.37, 0.33];

class Mesh {
  readonly pos: number[] = []; readonly nor: number[] = []; readonly col: number[] = []; readonly kind: number[] = [];
  // The two faces of a bank already have smooth vertex normals. Do not
  // calculate two flat normals, allocate their vectors and overwrite them.
  bank(p: THREE.Vector3, n: THREE.Vector3, rgb: [number, number, number]): void {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.col.push(rgb[0], rgb[1], rgb[2]);
    this.kind.push(0);
  }

  /* kind: -1 flattened sod, 0 earth, 1 logs, 2 thatch, 3 plaster, 4 metal roof, 5 brick, 5.25 gate lining, 6 brick under limewash (the Kremlin of 1812, A-33),
     10 + yaw (radians, always > 6.5) the top of a plank deck. */
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, rgb: [number, number, number], k: number): void {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    for (const p of [a, b, c]) { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.col.push(...rgb); this.kind.push(k); }
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: [number, number, number], k: number): void { this.tri(a, b, c, rgb, k); this.tri(a, c, d, rgb, k); }
}

/** A single producer for the synchronous survey tools and the view. The view
 *  yields between works before submitting any part of the scene for drawing. */
export function buildWorks(...args: Parameters<typeof stages>): THREE.BufferGeometry {
  const build = stages(...args);
  for (;;) {
    const step = build.next();
    if (step.done) return step.value;
  }
}

export async function prepareWorks(pause: () => Promise<void>, signal: AbortSignal,
  ...args: Parameters<typeof stages>): Promise<THREE.BufferGeometry | null> {
  const build = stages(...args);
  while (!signal.aborted) {
    await pause();
    if (signal.aborted) break;
    const step = build.next();
    if (step.done) return step.value;
  }
  return null;
}

function* stages(g: Pick<Ground, 'heightAt'> & Partial<Pick<Ground, 'waterAt'>>, works: Work[], villages: Village[], plan: Masonry | null = null, crossings: { x: number; z: number; to: { x: number; z: number }; w: number; logs?: Building['logs'] }[] = [], floor?: Footing, until = Infinity): Generator<void, THREE.BufferGeometry> {
  /* the log bridges of the plan's roads (field3d/brook.ts) stand among its buildings */
  const masonry: Masonry | null = crossings.length ? { ...(plan ?? { walls: [], towers: [], buildings: [] }), buildings: [...(plan?.buildings ?? []), ...crossings.map((c) => ({ kind: 'bridge' as const, name: '', yaw: 0, l: 0, h: 0, logs: 'whole' as const, ...c }))] } : plan;
  const m = new Mesh();
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  /* a rampart along a polyline: a trapezoid in section, its outer side to the front, the ditch a dark band before it */
  const rampart = (pts: [number, number][], closed: boolean, cx: number, cz: number, yaw: number): void => {
    const r = [Math.cos(yaw), Math.sin(yaw)], f = [Math.sin(yaw), -Math.cos(yaw)];
    raise(pts.map(([a, b]) => [cx + r[0]! * a + f[0]! * b, cz + r[1]! * a + f[1]! * b] as [number, number]), closed, cx, cz);
  };
  /* the same along an outline in local metres, its outer side away from (cx, cz) */
  const raise = (W: [number, number][], closed: boolean, cx: number, cz: number): void => {
    const n = W.length, nSeg = closed ? n : n - 1;
    /* each face's outward normal (away from the work's middle); at each corner the mitred normal, so the faces meet without gaps */
    const SN = Array.from({ length: nSeg }, (_, k) => {
      const [ax, az] = W[k]!, [bx, bz] = W[(k + 1) % n]!;
      const len = Math.hypot(bx - ax, bz - az) || 1;
      let ox = -(bz - az) / len, oz = (bx - ax) / len;
      if (ox * ((ax + bx) / 2 - cx) + oz * ((az + bz) / 2 - cz) < 0) { ox = -ox; oz = -oz; }
      return [ox, oz] as [number, number];
    });
    const VN = W.map((_, i) => {
      const p = closed ? SN[(i - 1 + nSeg) % nSeg]! : SN[i - 1] ?? SN[i]!, q = closed ? SN[i % nSeg]! : SN[i] ?? SN[i - 1]!;
      let mx = p[0] + q[0], mz = p[1] + q[1];
      const L = Math.hypot(mx, mz) || 1; mx /= L; mz /= L;
      const c = Math.max(0.35, mx * q[0] + mz * q[1]);
      return [mx / c, mz / c] as [number, number];
    });
    /* the section across, from the inner foot to beyond the ditch: a rounded crest 2.25 m high, the outer slope, the ditch's
       band before it (fresh-dug earth lighter on the crest, darker at the foot and in the ditch) */
    const prof: [number, number][] = [[-3.4, 0.03], [-2.4, 0.95], [-1.2, 1.85], [-0.3, 2.2], [0.7, 2.25], [1.8, 1.75], [3.0, 0.9], [4.0, 0.25], [4.6, 0.06], [7.6, 0.06], [8.4, 0.03]];
    const tint = (q: number): [number, number, number] => {
      const k = q === 8 ? 1 : q === 3 || q === 4 ? 1.06 : q <= 2 ? 0.99 : q === 9 ? 0.9 : 1.0;
      const b = q === 8 ? DITCH : EARTH;
      return [b[0] * k, b[1] * k, b[2] * k];
    };
    const at = (x: number, z: number, nx: number, nz: number, off: number, up: number): THREE.Vector3 => {
      /* Допущение: местные неровности насыпи. Sample the same point at a joint from both sides.
         Keep the surveyed trace, the feet and the bottom of the ditch in place. */
      const weight = Math.min(1, Math.max(0, (up - 0.06) / 0.8));
      const spread = off + weight * (0.2 * Math.sin(x * 1.7 + z * 0.9) + 0.12 * Math.cos(z * 2.9 - x + off));
      const px = x + nx * spread, pz = z + nz * spread;
      const rise = 0.09 * Math.sin(2.4 * px + 1.9 * pz) + 0.07 * Math.cos(3.7 * pz - px * 1.35);
      return V(px, g.heightAt(px, pz) + up + rise * weight, pz);
    };
    /* Adjacent faces share a section and its lighting. A flat normal per triangle
       makes a small change of height look like a sharp crease in raking light. */
    const sections: THREE.Vector3[][] = [];
    for (let k = 0; k < nSeg; k++) {
      const [ax, az] = W[k]!, [bx, bz] = W[(k + 1) % n]!, na = VN[k]!, nb = VN[(k + 1) % n]!;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.1));
      for (let st = 0; st < steps; st++) {
        const t = st / steps, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        const nx = na[0] + (nb[0] - na[0]) * t, nz = na[1] + (nb[1] - na[1]) * t;
        sections.push(prof.map(([o, h]) => at(x, z, nx, nz, o, h)));
      }
    }
    if (!closed) {
      const [x, z] = W[n - 1]!, [nx, nz] = VN[n - 1]!;
      sections.push(prof.map(([o, h]) => at(x, z, nx, nz, o, h)));
    }
    // Допущение: вынутая земля придавила траву вдоль внутренней подошвы.
    // Lay the outer fringe on the actual survey, sharing the inner edge with the
    // bank. Its irregular edge is visual only, never a step for the walker.
    const fringe = sections.map(([base, next]) => {
      const dx = base!.x - next!.x, dz = base!.z - next!.z;
      const k = (.51 + .19 * Math.sin(base!.x * 4.6 + base!.z * 2.1)) / Math.max(1e-6, Math.hypot(dx, dz));
      const x = base!.x + dx * k, z = base!.z + dz * k;
      return V(x, g.heightAt(x, z) + .035, z);
    });
    const colours = prof.map((_, q) => tint(q));
    const count = sections.length;
    const normals = sections.map((row, i) => {
      const prev = sections[i - 1] ?? (closed ? sections[count - 1]! : row);
      const next = sections[i + 1] ?? (closed ? sections[0]! : row);
      return row.map((p, j) => {
        const along = new THREE.Vector3().subVectors(next[j]!, prev[j]!);
        const across = new THREE.Vector3().subVectors(row[j + 1] ?? p, row[j - 1] ?? p);
        const normal = along.cross(across).normalize();
        return normal.y < 0 ? normal.negate() : normal;
      });
    });
    for (let i = 0; i < (closed ? count : count - 1); i++) {
      const j = (i + 1) % count, a = sections[i]!, b = sections[j]!, u = normals[i]!, v = normals[j]!;
      m.quad(fringe[i]!, fringe[j]!, b[0]!, a[0]!, EARTH, -1);
      for (let q = 0; q < prof.length - 1; q++) {
        floor?.quad(a[q]!, b[q]!, b[q + 1]!, a[q + 1]!);
        const c = colours[q]!;
        m.bank(a[q]!, u[q]!, c); m.bank(b[q]!, v[q]!, c); m.bank(b[q + 1]!, v[q + 1]!, c);
        m.bank(a[q]!, u[q]!, c); m.bank(b[q + 1]!, v[q + 1]!, c); m.bank(a[q + 1]!, u[q + 1]!, c);
      }
    }
    /* an open work's two ends: the section closed down to the ground */
    if (!closed) for (const i of [0, n - 1]) {
      const [x, z] = W[i]!, [nx, nz] = VN[i]!;
      const ring = prof.slice(0, 8).map(([o, h]) => at(x, z, nx, nz, o, h));
      for (let q = 1; q < ring.length - 1; q++) m.tri(ring[0]!, ring[q]!, ring[q + 1]!, EARTH, 0);
      for (let q = 1; q < ring.length - 1; q++) m.tri(ring[0]!, ring[q + 1]!, ring[q]!, EARTH, 0);
    }
  };
  /* a double row of logs 2.6 m high across an open work's gorge, 1.2 and 2.6 m inside the line between its ends */
  const palisade = (a: [number, number], b: [number, number], cx: number, cz: number): void => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    let nx = -uz, nz = ux;
    if (nx * (cx - (a[0] + b[0]) / 2) + nz * (cz - (a[1] + b[1]) / 2) < 0) { nx = -nx; nz = -nz; }
    for (const row of [1.2, 2.6]) {
      const n = Math.ceil(len / 4);
      for (let k = 0; k < n; k++) {
        const P = (t: number, off: number, h: number): THREE.Vector3 => {
          const x = a[0] + ux * len * t + nx * (row + off), z = a[1] + uz * len * t + nz * (row + off);
          return V(x, g.heightAt(x, z) + h, z);
        };
        const t0 = k / n, t1 = (k + 1) / n;
        for (const off of [-0.15, 0.15]) m.quad(P(t0, off, -0.2), P(t1, off, -0.2), P(t1, off, 2.6), P(t0, off, 2.6), LOGS, 1);
        m.quad(P(t0, -0.15, 2.6), P(t1, -0.15, 2.6), P(t1, 0.15, 2.6), P(t0, 0.15, 2.6), LOGS, 1);
      }
    }
  };
  for (const w of works) {
    if (w.trace && w.trace.length >= 2) {
      const T = w.trace.map((p) => [p.x, p.z] as [number, number]);
      const last = T[T.length - 1]!, closed = T.length > 3 && Math.hypot(last[0] - T[0]![0], last[1] - T[0]![1]) < 0.5;
      if (closed) T.pop();
      const cx = T.reduce((q, p) => q + p[0], 0) / T.length, cz = T.reduce((q, p) => q + p[1], 0) / T.length;
      raise(T, closed, cx, cz);
      if (w.palisade && !closed) palisade(T[0]!, T[T.length - 1]!, cx, cz);
      yield;
      continue;
    }
    if (w.kind === 'fleche') {
      /* three flèches side by side, the middle one a little back (reconstruction) */
      for (const [dx, dz] of [[-170, 0], [0, -35], [170, 0]] as [number, number][]) {
        rampart([[-34 + dx, -14 + dz], [dx, 16 + dz], [34 + dx, -14 + dz]], false, w.x, w.z, w.yaw);
      }
    } else if (w.kind === 'lunette') {
      rampart([[-55, -28], [-38, 12], [38, 12], [55, -28]], false, w.x, w.z, w.yaw);
    } else {
      const pts: [number, number][] = [];
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; pts.push([Math.sin(a) * 26, Math.cos(a) * 26]); }
      rampart(pts, true, w.x, w.z, w.yaw);
    }
    yield;
  }
  /* a town's stone house: plastered walls under a hipped iron roof, one or two storeys (a scheme, not a surveyed house) */
  const stoneHouse = (x: number, z: number, yaw: number, l: number, w: number, h: number): void => {
    const c = Math.cos(yaw), sn = Math.sin(yaw), y0 = g.heightAt(x, z) - 0.4;
    const P = (a: number, b: number, hh: number): THREE.Vector3 => V(x + c * a - sn * b, y0 + hh, z + sn * a + c * b);
    const q = [P(-l / 2, -w / 2, 0), P(l / 2, -w / 2, 0), P(l / 2, w / 2, 0), P(-l / 2, w / 2, 0)], Q = [P(-l / 2, -w / 2, h), P(l / 2, -w / 2, h), P(l / 2, w / 2, h), P(-l / 2, w / 2, h)];
    for (let i = 0; i < 4; i++) m.quad(q[i]!, q[(i + 1) % 4]!, Q[(i + 1) % 4]!, Q[i]!, WHITE, 3);
    const hw = Math.min(l, w) / 2, along = l >= w;
    const r0 = along ? P(-l / 2 + hw, 0, h + hw * 0.6) : P(0, -w / 2 + hw, h + hw * 0.6), r1 = along ? P(l / 2 - hw, 0, h + hw * 0.6) : P(0, w / 2 - hw, h + hw * 0.6);
    if (along) { m.quad(Q[0]!, Q[1]!, r1, r0, IRON, 4); m.quad(Q[2]!, Q[3]!, r0, r1, IRON, 4); m.tri(Q[1]!, Q[2]!, r1, IRON, 4); m.tri(Q[3]!, Q[0]!, r0, IRON, 4); }
    else { m.quad(Q[1]!, Q[2]!, r1, r0, IRON, 4); m.quad(Q[3]!, Q[0]!, r0, r1, IRON, 4); m.tri(Q[0]!, Q[1]!, r0, IRON, 4); m.tri(Q[2]!, Q[3]!, r1, IRON, 4); }
  };
  const height = (x: number, z: number): number => g.heightAt(x, z);
  for (const v of villages) {
    const at = v.laid ?? settle(v, height);
    /* an izba stands gable-end to the street, its yard and garden behind it (field3d/village.ts) */
    for (const q of at.lots) if (q.stone) stoneHouse(q.x, q.z, q.yaw, q.stone.l, q.stone.w, q.stone.h); else lot(m, height, q.x, q.z, q.yaw, q.seed, { planks: v.town, garden: q.garden ?? v.houses <= 20, plain: v.houses > 20, stack: q.stack });
    /* an Orthodox church stands with its altar (the apse) to the east */
    if (v.church) church(m, height, v.x, v.z);
    for (const q of at.wells) well(m, height, q.x, q.z, q.yaw);
  }
  /* stone: a fortress wall along its trace and the towers on it (the plan's file: field3d/plan1812.ts). The wall stands on the
     measured ground point by point, its top stepping with the slope; a walk behind the teeth, the teeth every 2.4 m (a scheme);
     a tower is a round or a four-sided shaft with a plank tent roof. Heights and thickness are the file's. */
  if (masonry) {
    const passage = dnieperGate(masonry);
    for (const w of masonry.walls) {
      /* A-33: the Kremlin's walls were limewashed in 1812: «указал город Кремль выбелить известью» (1680), and again in 1782—1783
         from the Spasskaya to the Beklemishevskaya tower, the Petrine bastions and the spans by the river (Bartenev, «Московский
         Кремль в старину и теперь», ч. 1, 1912, pp. 57, 107—108, 112, 115); thirty years on, the brick shows where the wash came off */
      const KW = w.id === 'kremlin' ? 6 : 5;
      const pts: { x: number; z: number }[] = [];
      for (let k = 0; k < w.pts.length - 1; k++) {
        const a = w.pts[k]!, b = w.pts[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 12));
        for (let i = 0; i < n; i++) pts.push({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n });
      }
      pts.push(w.pts[w.pts.length - 1]!);
      let cx = 0, cz = 0;
      for (const q of w.pts) { cx += q.x / w.pts.length; cz += q.z / w.pts.length; }
      const half = w.thickness / 2, H = w.height, tooth = 1.6;
      const side = (k: number): { ox: number; oz: number } => {
        const a = pts[Math.max(0, k - 1)]!, b = pts[Math.min(pts.length - 1, k + 1)]!, len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        let ox = -(b.z - a.z) / len, oz = (b.x - a.x) / len;
        if (ox * (pts[k]!.x - cx) + oz * (pts[k]!.z - cz) < 0) { ox = -ox; oz = -oz; }
        return { ox, oz };
      };
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k]!, b = pts[k + 1]!, sa = side(k), sb = side(k + 1);
        const ya = g.heightAt(a.x, a.z), yb = g.heightAt(b.x, b.z), top = Math.max(ya, yb) + H;
        const o0 = V(a.x + sa.ox * half, ya - 1, a.z + sa.oz * half), o1 = V(b.x + sb.ox * half, yb - 1, b.z + sb.oz * half);
        const i0 = V(a.x - sa.ox * half, ya - 1, a.z - sa.oz * half), i1 = V(b.x - sb.ox * half, yb - 1, b.z - sb.oz * half);
        const O0 = V(o0.x, top, o0.z), O1 = V(o1.x, top, o1.z), I0 = V(i0.x, top, i0.z), I1 = V(i1.x, top, i1.z);
        // Cut the curtain only inside the shaft. Splitting the faces keeps the original parapet and teeth.
        const wallFace = (a: THREE.Vector3, b: THREE.Vector3, A: THREE.Vector3, B: THREE.Vector3): void => {
          if (passage && Math.abs(a.z - passage.z) < portal.half && Math.abs(b.z - passage.z) < portal.half && a.x !== b.x) {
            const f = (x: number) => (x - a.x) / (b.x - a.x);
            const cut = portal.radius + 0.7, l = f(passage.x - cut), r = f(passage.x + cut);
            const start = Math.max(0, Math.min(l, r)), end = Math.min(1, Math.max(l, r));
            if (start < end) {
              if (start > 0) m.quad(a, a.clone().lerp(b, start), A.clone().lerp(B, start), A, BRICK, KW);
              if (end < 1) m.quad(a.clone().lerp(b, end), b, B, A.clone().lerp(B, end), BRICK, KW);
              return;
            }
          }
          m.quad(a, b, B, A, BRICK, KW);
        };
        wallFace(o1, o0, O1, O0); wallFace(i0, i1, I0, I1); m.quad(O0, I0, I1, O1, BRICK, KW);
        /* In Smolensk sample the parapet independently of the survey's 12 m
           steps. Допущение — шаг зубцов около 2,4 м, как в схеме выше. */
        const count = passage ? Math.max(1, Math.round(O0.distanceTo(O1) / 2.4)) : k % 2 === 0 ? 1 : 0;
        const inner0 = V(o0.x - sa.ox * 0.9, top, o0.z - sa.oz * 0.9), inner1 = V(o1.x - sb.ox * 0.9, top, o1.z - sb.oz * 0.9);
        const up = (q: THREE.Vector3): THREE.Vector3 => V(q.x, q.y + tooth, q.z);
        for (let i = 0; i < count; i++) {
          const left = passage ? (i + 0.18) / count : 0, right = passage ? (i + 0.82) / count : 1;
          const l = O0.clone().lerp(O1, left), r = O0.clone().lerp(O1, right);
          const t0 = inner0.clone().lerp(inner1, left), t1 = inner0.clone().lerp(inner1, right);
          const L = up(l), R = up(r), T0 = up(t0), T1 = up(t1);
          if (w.id === 'smolensk-wall') {
            // И. Э. Варыхалова. Смоленская крепость как источник эмоций.
            // Научный сборник Государственного музея «Смоленская крепость».
            // Смоленск, Свиток, 2025, с. 161. Допущение — пропорции выреза.
            const crown = [0, .16, .5, .84, 1];
            const lip = (a: THREE.Vector3, b: THREE.Vector3, t: number) => {
              const p = a.clone().lerp(b, t);
              p.y += tooth * (t === .5 ? .57 : 1);
              return p;
            };
            for (let j = 1; j < crown.length; j++) {
              const a = crown[j - 1]!, b = crown[j]!;
              const A = lip(l, r, a), B = lip(l, r, b), C = lip(t0, t1, a), D = lip(t0, t1, b);
              m.quad(l.clone().lerp(r, b), l.clone().lerp(r, a), A, B, BRICK, KW);
              m.quad(t0.clone().lerp(t1, a), t0.clone().lerp(t1, b), D, C, BRICK, KW);
              m.quad(A, C, D, B, BRICK, KW);
            }
          } else {
            m.quad(r, l, L, R, BRICK, KW); m.quad(t0, t1, T1, T0, BRICK, KW); m.quad(L, T0, T1, R, BRICK, KW);
          }
          m.quad(l, t0, T0, L, BRICK, KW); m.quad(t1, r, R, T1, BRICK, KW);
        }
      }
    }
    /* a body of revolution on n sides: rings of (radius, height) from the ground up; the last ring may close to a point */
    const lathe = (cx: number, cz: number, y0: number, prof: [number, number][], n: number, rgb: [number, number, number], k: number, turn = 0): void => {
      const ring = (r: number, h: number): THREE.Vector3[] => Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2; return V(cx + Math.cos(a) * r, y0 + h, cz + Math.sin(a) * r); });
      let prev = ring(prof[0]![0], prof[0]![1]);
      for (let q = 1; q < prof.length; q++) {
        const cur = ring(prof[q]![0], prof[q]![1]);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (prof[q]![0] < 0.01) m.tri(prev[j]!, prev[i]!, cur[0]!, rgb, k); else m.quad(prev[j]!, prev[i]!, cur[i]!, cur[j]!, rgb, k); }
        prev = cur;
      }
    };
    /* an onion dome on its drum */
    const dome = (cx: number, cz: number, y: number, r: number, rgb: [number, number, number], drum = r * 1.5): void => {
      lathe(cx, cz, y, [[r * 0.78, 0], [r * 0.78, drum]], 10, WHITE, 3);
      lathe(cx, cz, y + drum, [[r * 0.8, 0], [r * 1.08, r * 0.45], [r * 0.95, r * 0.95], [r * 0.5, r * 1.45], [r * 0.12, r * 1.95], [0, r * 2.5]], 10, rgb, 4);
    };
    const boxOn = (x: number, z: number, yaw: number, a0: number, a1: number, b0: number, b1: number, y0: number, h0: number, h1: number, rgb: [number, number, number], k: number, roof: [number, number, number] | null = null, lid = k): void => {
      const c = Math.cos(yaw), sn = Math.sin(yaw);
      const P = (a: number, b: number, hh: number): THREE.Vector3 => V(x + c * a - sn * b, y0 + hh, z + sn * a + c * b);
      const q = [P(a0, b0, h0), P(a1, b0, h0), P(a1, b1, h0), P(a0, b1, h0)], Q = [P(a0, b0, h1), P(a1, b0, h1), P(a1, b1, h1), P(a0, b1, h1)];
      for (let i = 0; i < 4; i++) { m.quad(q[i]!, q[(i + 1) % 4]!, Q[(i + 1) % 4]!, Q[i]!, rgb, k); m.quad(q[(i + 1) % 4]!, q[i]!, Q[i]!, Q[(i + 1) % 4]!, rgb, k); }
      if (!roof) { m.quad(Q[0]!, Q[1]!, Q[2]!, Q[3]!, rgb, lid); m.quad(Q[3]!, Q[2]!, Q[1]!, Q[0]!, rgb, lid); return; }
      const wd = Math.min(a1 - a0, b1 - b0), along = a1 - a0 >= b1 - b0, rise = wd * 0.3;
      const r0 = along ? P(a0 + wd / 2, (b0 + b1) / 2, h1 + rise) : P((a0 + a1) / 2, b0 + wd / 2, h1 + rise), r1 = along ? P(a1 - wd / 2, (b0 + b1) / 2, h1 + rise) : P((a0 + a1) / 2, b1 - wd / 2, h1 + rise);
      const two = (a: THREE.Vector3, b: THREE.Vector3, c2: THREE.Vector3, d?: THREE.Vector3): void => { if (d) { m.quad(a, b, c2, d, roof, 4); m.quad(d, c2, b, a, roof, 4); } else { m.tri(a, b, c2, roof, 4); m.tri(c2, b, a, roof, 4); } };
      if (along) { two(Q[0]!, Q[1]!, r1, r0); two(Q[2]!, Q[3]!, r0, r1); two(Q[1]!, Q[2]!, r1); two(Q[3]!, Q[0]!, r0); }
      else { two(Q[1]!, Q[2]!, r1, r0); two(Q[3]!, Q[0]!, r0, r1); two(Q[0]!, Q[1]!, r0); two(Q[2]!, Q[3]!, r1); }
    };
    for (const b of masonry.buildings) {
      /* a landmark in high detail (field3d/landmarks.ts, drawn there): nothing of its own here */
      if (isLandmark(b.name)) continue;
      const y0 = g.heightAt(b.x, b.z) - 0.6;
      if (b.kind === 'cathedral') {
        /* a cross-in-square church: the white cube divided by pilasters into three bays a side, each bay crowned by a rounded gable
           (zakomara), a slit window in each bay; three apses to the east; five gilt domes on drums */
        boxOn(b.x, b.z, b.yaw, -b.l / 2, b.l / 2, -b.w / 2, b.w / 2, y0, 0, b.h, WHITE, 3);
        const c = Math.cos(b.yaw), sn = Math.sin(b.yaw), at = (a: number, d: number): [number, number] => [b.x + c * a - sn * d, b.z + sn * a + c * d];
        const P3 = (a: number, d: number, h: number): THREE.Vector3 => { const [x, z] = at(a, d); return V(x, y0 + h, z); };
        /* each façade: [its middle along a or d, its half-length, which axis it runs along, its outward sign] */
        for (const [axis, half, side] of [['a', b.l / 2, -1], ['a', b.l / 2, 1], ['d', b.w / 2, -1], ['d', b.w / 2, 1]] as const) {
          const span = axis === 'a' ? b.l : b.w, off = axis === 'a' ? b.w / 2 : b.l / 2, bay = span / 3;
          const F = (u: number, h: number, out = 0): THREE.Vector3 => axis === 'a' ? P3(u, side * (off + out), h) : P3(side * (off + out), u, h);
          const quad = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, rgb: [number, number, number], k: number): void => { m.quad(p0, p1, p2, p3, rgb, k); m.quad(p3, p2, p1, p0, rgb, k); };
          for (let i = 0; i < 3; i++) {
            const u0 = -span / 2 + i * bay, u1 = u0 + bay, uc = (u0 + u1) / 2, r = bay / 2;
            /* the zakomara: a half-disc over the bay, its rim a little proud of the wall */
            const ring: THREE.Vector3[] = [];
            for (let q = 0; q <= 10; q++) { const t = Math.PI - (q / 10) * Math.PI; ring.push(F(uc + Math.cos(t) * r, b.h + Math.sin(t) * r * 0.9, 0.05)); }
            for (let q = 0; q < 10; q++) m.tri(F(uc, b.h, 0.05), ring[q]!, ring[q + 1]!, WHITE, 3), m.tri(F(uc, b.h, 0.05), ring[q + 1]!, ring[q]!, WHITE, 3);
            /* the rim's lead roof over the zakomara, from the rim back to the drum */
            for (let q = 0; q < 10; q++) quad(ring[q]!, ring[q + 1]!, P3(0, 0, b.h + r * 0.55), P3(0, 0, b.h + r * 0.55), [0.7, 0.62, 0.36], 4);
            /* the slit window, dark, at two thirds of the height */
            quad(F(uc - 0.45, b.h * 0.52, 0.06), F(uc + 0.45, b.h * 0.52, 0.06), F(uc + 0.45, b.h * 0.76, 0.06), F(uc - 0.45, b.h * 0.76, 0.06), [0.1, 0.09, 0.09], 4);
            /* the pilaster at the bay's edge */
            if (i > 0) quad(F(u0 - 0.6, 0, 0.12), F(u0 + 0.6, 0, 0.12), F(u0 + 0.6, b.h, 0.12), F(u0 - 0.6, b.h, 0.12), [0.95, 0.93, 0.87], 3);
          }
          void half;
        }
        for (const d of [-b.w * 0.3, 0, b.w * 0.3]) { const [ax, az] = at(b.l / 2, d); lathe(ax, az, y0, [[b.w * 0.16, 0], [b.w * 0.16, b.h * 0.8], [b.w * 0.12, b.h * 0.86], [0, b.h * 0.95]], 12, WHITE, 3); }
        const r = b.w * 0.14;
        { const [ax, az] = at(0, 0); dome(ax, az, y0 + b.h + r * 0.4, r * 1.35, GOLD, r * 2.6); }
        for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { const [ax, az] = at(a * b.l * 0.3, d * b.w * 0.3); dome(ax, az, y0 + b.h + r * 0.3, r, GOLD, r * 1.7); }
      } else if (b.kind === 'belltower') {
        /* a pillar of eight-sided tiers narrowing upward under one gilt dome (b.h — the whole height); the two upper tiers are the
           belfries, open in an arch on each of their eight faces */
        const r = b.w / 2, H = b.h;
        lathe(b.x, b.z, y0, [[r, 0], [r * 0.94, H * 0.45], [r * 0.78, H * 0.46], [r * 0.72, H * 0.66], [r * 0.58, H * 0.67], [r * 0.52, H * 0.8]], 8, WHITE, 3, Math.PI / 8);
        for (const [h0, h1, rr] of [[H * 0.36, H * 0.44, r * 0.95], [H * 0.56, H * 0.645, r * 0.74], [H * 0.71, H * 0.775, r * 0.57]] as const) {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx, half = rr * 0.26;
            const ap = (u: number, h: number): THREE.Vector3 => V(b.x + nx * (rr * 0.93 + 0.08) + tx * u, y0 + h, b.z + nz * (rr * 0.93 + 0.08) + tz * u);
            const top = h1 - half;
            const D: [number, number, number] = [0.08, 0.07, 0.07];
            m.quad(ap(-half, h0), ap(half, h0), ap(half, top), ap(-half, top), D, 4); m.quad(ap(-half, top), ap(half, top), ap(half, h0), ap(-half, h0), D, 4);
            for (let q = 0; q < 6; q++) {
              const t0 = Math.PI - (q / 6) * Math.PI, t1 = Math.PI - ((q + 1) / 6) * Math.PI, A = ap(0, top), B = ap(Math.cos(t0) * half, top + Math.sin(t0) * half), C = ap(Math.cos(t1) * half, top + Math.sin(t1) * half);
              m.tri(A, B, C, D, 4); m.tri(A, C, B, D, 4);
            }
          }
        }
        dome(b.x, b.z, y0 + H * 0.8, r * 0.5, GOLD, H * 0.07);
      } else if (b.kind === 'tentchurch') {
        /* a tall tent over the middle and eight chapels round it, each under its own coloured dome */
        const r = b.w / 2, H = b.h;
        lathe(b.x, b.z, y0, [[r * 0.42, 0], [r * 0.42, H * 0.42], [r * 0.3, H * 0.5], [r * 0.07, H * 0.9]], 8, RED, 5, Math.PI / 8);
        dome(b.x, b.z, y0 + H * 0.9, r * 0.09, GOLD, r * 0.1);
        for (let i = 0; i < 8; i++) {
          const a = b.yaw + (i / 8) * Math.PI * 2, rr = r * (i % 2 ? 0.62 : 0.82), hh = H * (i % 2 ? 0.3 : 0.4), cx = b.x + Math.cos(a) * rr, cz = b.z + Math.sin(a) * rr;
          lathe(cx, cz, y0, [[r * 0.17, 0], [r * 0.17, hh]], 8, RED, 5);
          dome(cx, cz, y0 + hh, r * 0.15, [GOLD, BLUE, TILE, RED][i % 4]!, r * 0.2);
        }
      } else if (b.kind === 'rotunda' && b.h < 4) {
        /* a low round stone platform (Лобное место): its wall, a parapet round the top with a gap for the steps, the flight down */
        const r = b.w / 2;
        lathe(b.x, b.z, y0, [[r, 0], [r, b.h + 0.6], [r - 0.6, b.h + 0.6], [0, b.h + 0.6]], 24, WHITE, 3);
        for (let i = 0; i < 24; i++) {
          if (i >= 22) continue;
          const a0 = (i / 24) * Math.PI * 2 + b.yaw, a1 = ((i + 1) / 24) * Math.PI * 2 + b.yaw, P = (a: number, rr: number, h: number): THREE.Vector3 => V(b.x + Math.cos(a) * rr, y0 + h, b.z + Math.sin(a) * rr);
          for (const [r0, r1] of [[r, r], [r - 0.45, r - 0.45]] as const) { m.quad(P(a1, r1, b.h + 0.6), P(a0, r0, b.h + 0.6), P(a0, r0, b.h + 1.6), P(a1, r1, b.h + 1.6), WHITE, 3); m.quad(P(a0, r0, b.h + 0.6), P(a1, r1, b.h + 0.6), P(a1, r1, b.h + 1.6), P(a0, r0, b.h + 1.6), WHITE, 3); }
          m.quad(P(a0, r, b.h + 1.6), P(a1, r, b.h + 1.6), P(a1, r - 0.45, b.h + 1.6), P(a0, r - 0.45, b.h + 1.6), WHITE, 3);
        }
        const a = (23 / 24) * Math.PI * 2 + b.yaw, ca = Math.cos(a), sa = Math.sin(a);
        for (let k = 0; k < 6; k++) boxOn(b.x + ca * (r + 0.5 + k * 0.45), b.z + sa * (r + 0.5 + k * 0.45), a, -0.25, 0.25, -1.4, 1.4, y0, 0, b.h + 0.6 - k * (b.h + 0.6) / 6, WHITE, 3);
      } else if (b.kind === 'rotunda') {
        /* a tall one is a round hall under an iron dome (the Senate's), a low one a stone ring all white (the Lobnoye Mesto) */
        if (b.h >= 8) {
          lathe(b.x, b.z, y0, [[b.w / 2, 0], [b.w / 2, b.h], [b.w * 0.53, b.h], [b.w * 0.53, b.h + 0.8], [b.w / 2, b.h + 0.8]], 24, WHITE, 3);
          lathe(b.x, b.z, y0 + b.h + 0.8, [[b.w / 2, 0], [b.w * 0.47, b.w * 0.15], [b.w * 0.39, b.w * 0.27], [b.w * 0.26, b.w * 0.36], [b.w * 0.1, b.w * 0.41], [0, b.w * 0.42]], 24, IRON, 4);
          lathe(b.x, b.z, y0 + b.h + 0.8 + b.w * 0.41, [[0.8, 0], [1, 0.8], [0.5, 1.6], [0, 1.9]], 8, GOLD, 4);
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), o = b.w / 2 + 0.06, h0 = b.h - 5.5, h1 = b.h - 1.5;
            const P = (s: number, h: number): THREE.Vector3 => V(b.x + ca * o - sa * s, y0 + h, b.z + sa * o + ca * s);
            m.quad(P(-0.9, h0), P(0.9, h0), P(0.9, h1), P(-0.9, h1), [0.1, 0.11, 0.13], 4); m.quad(P(-0.9, h1), P(0.9, h1), P(0.9, h0), P(-0.9, h0), [0.1, 0.11, 0.13], 4);
          }
        } else lathe(b.x, b.z, y0, [[b.w / 2, 0], [b.w / 2, b.h], [b.w * 0.46, b.h * 1.05], [b.w * 0.3, b.h * 1.3], [0, b.h * 1.42]], 16, WHITE, 3);
      } else if (b.kind === 'spire') {
        /* a Petersburg tower under a gilt needle: a square shaft in three narrowing tiers, a small cupola, the needle to b.h
           (a reconstruction: the plan gives the place, not the height) */
        const r = (b.w / 2) * Math.SQRT2, H = b.h, t = b.yaw + Math.PI / 4, OCH: [number, number, number] = [0.86, 0.76, 0.55];
        lathe(b.x, b.z, y0, [[r, 0], [r, H * 0.2], [r * 0.82, H * 0.2], [r * 0.82, H * 0.3], [r * 0.62, H * 0.3], [r * 0.62, H * 0.38]], 4, OCH, 3, t);
        lathe(b.x, b.z, y0 + H * 0.38, [[r * 0.5, 0], [r * 0.42, H * 0.03], [r * 0.24, H * 0.06]], 8, IRON, 4, t);
        lathe(b.x, b.z, y0 + H * 0.44, [[r * 0.24, 0], [r * 0.2, H * 0.08], [r * 0.05, H * 0.5], [0, H * 0.56]], 8, GOLD, 4, t);
      } else if (b.kind === 'domed') {
        /* a classical church: a plastered body under an iron roof, a drum and a low dome over its middle, a gilt lantern
           (a reconstruction: the plan gives the place and the size of the sign, not the building of 1812) */
        boxOn(b.x, b.z, b.yaw, -b.l / 2, b.l / 2, -b.w / 2, b.w / 2, y0, 0, b.h, WHITE, 3, IRON);
        const R = b.w * 0.28, yd = y0 + b.h, top = yd + b.w * 0.12 + R * 1.1, COP: [number, number, number] = [0.36, 0.45, 0.42];
        lathe(b.x, b.z, yd, [[R, 0], [R, top - yd]], 16, WHITE, 3);
        lathe(b.x, b.z, top, [[R * 1.04, 0], [R, R * 0.35], [R * 0.85, R * 0.68], [R * 0.55, R * 0.9], [R * 0.2, R], [0, R * 1.02]], 16, COP, 4);
        lathe(b.x, b.z, top + R * 0.98, [[R * 0.13, 0], [R * 0.13, R * 0.35], [0, R * 0.75]], 8, GOLD, 4);
      } else if (b.kind === 'gothic') {
        /* a Gothic cathedral (reconstruction): a tall nave under a lead roof between lower aisles, a transept, a half-octagonal apse
           to the east, two square towers at the west front (b.h the nave's eaves; the towers twice as high); no spire */
        const STO: [number, number, number] = [0.8, 0.76, 0.67], LEAD: [number, number, number] = [0.42, 0.45, 0.47];
        const nw = b.w * 0.36, H = b.h, L = b.l, tw = b.w * 0.42;
        boxOn(b.x, b.z, b.yaw, -L / 2 + tw, L / 2 - b.w * 0.25, -nw / 2, nw / 2, y0, 0, H, STO, 3, LEAD);
        for (const sd of [-1, 1]) boxOn(b.x, b.z, b.yaw, -L / 2 + tw, L / 2 - b.w * 0.25, sd > 0 ? nw / 2 : -b.w / 2, sd > 0 ? b.w / 2 : -nw / 2, y0, 0, H * 0.55, STO, 3, LEAD);
        boxOn(b.x, b.z, b.yaw, L * 0.05 - b.w * 0.12, L * 0.05 + b.w * 0.12, -b.w * 0.62, b.w * 0.62, y0, 0, H * 0.95, STO, 3, LEAD);
        { const c = Math.cos(b.yaw), sn = Math.sin(b.yaw), ax = b.x + c * (L / 2 - b.w * 0.25), az = b.z + sn * (L / 2 - b.w * 0.25);
          lathe(ax, az, y0, [[b.w * 0.25, 0], [b.w * 0.25, H * 0.9], [0, H * 1.25]], 8, STO, 3, b.yaw); }
        for (const sd of [-1, 1]) boxOn(b.x, b.z, b.yaw, -L / 2, -L / 2 + tw, sd > 0 ? 0.5 : -b.w / 2, sd > 0 ? b.w / 2 : -0.5, y0, 0, H * 2.05, STO, 3);
        boxOn(b.x, b.z, b.yaw, -L / 2, -L / 2 + tw * 0.9, -0.6, 0.6, y0, 0, H * 1.45, STO, 3);
      } else if (b.kind === 'column') {
        /* a column on its pedestal, a statue on top (reconstruction: the source names the column and the statue, not their size) */
        const BRONZE: [number, number, number] = [0.33, 0.3, 0.24], ped = 6;
        boxOn(b.x, b.z, b.yaw, -3.2, 3.2, -3.2, 3.2, y0, 0, ped, [0.7, 0.68, 0.62], 3);
        lathe(b.x, b.z, y0 + ped, [[2.1, 0], [1.85, (b.h - ped) * 0.85], [2.3, (b.h - ped) * 0.86], [2.3, (b.h - ped) * 0.9], [1.4, (b.h - ped) * 0.92]], 16, BRONZE, 4);
        lathe(b.x, b.z, y0 + ped + (b.h - ped) * 0.92, [[0.9, 0], [0.75, 2.2], [0.55, 3.6], [0.3, 4.1], [0, 4.3]], 8, BRONZE, 4);
      } else if (b.arcade) {
        /* trading rows with an arcade: field3d/city.ts draws them with the town */
      } else if (b.kind === 'bridge' && b.to) {
        /* a deck from bank to bank on piers every ≈ 28 m (the number of spans is a scheme) */
        const { a: e0, b: e1, ux, uz, len, top } = deckOf(g, b), dxx = e1.x - e0.x, dzz = e1.z - e0.z, yaw = Math.atan2(dzz, dxx), n = Math.max(2, Math.round(len / 28));
        const low = Math.min(g.heightAt(e0.x + dxx / 2, e0.z + dzz / 2), top - 6) - 2;
        const stone = b.h > 0, thick = len < 45 ? 0.4 : 1.6, deck = b.logs !== 'left', rest = b.logs !== 'taken';
        const boards = 10 + yaw;
        if (deck) boxOn(e0.x + dxx / 2, e0.z + dzz / 2, yaw, -len / 2, len / 2, -b.w / 2, b.w / 2, 0, top - thick, top, stone ? WHITE : PLANK, stone ? 3 : 1, null, stone ? 3 : boards);
        if (deck && floor) {
          const corner = (e: typeof e0, side: number) => V(e.x - uz * side * b.w / 2, top, e.z + ux * side * b.w / 2);
          floor.quad(corner(e0, -1), corner(e0, 1), corner(e1, 1), corner(e1, -1), until);
        }
        if (b.logs) {
          /* L-74: rows of four piles under a beam, a row to every five metres or so (a scheme). Their heads end in the deck, each at a
             height of its own: they show when the deck is taken up, and the beams go with it */
          const rows = Math.max(1, Math.round(len / 5) - 1), mx = e0.x + dxx / 2, mz = e0.z + dzz / 2, half = b.w / 2 - 0.35;
          for (let i = 1; i <= rows; i++) {
            const a = -len / 2 + (len * i) / (rows + 1);
            if (deck) boxOn(mx, mz, yaw, a - 0.15, a + 0.15, -half - 0.4, half + 0.4, 0, top - thick - 0.26, top - thick, LOGS, 1);
            if (rest) for (let j = 0; j < 4; j++) { const y = -half + (2 * half * j) / 3; boxOn(mx, mz, yaw, a - 0.13, a + 0.13, y - 0.13, y + 0.13, 0, low, top - 0.04 - 0.09 * ((i * 5 + j * 3) % 4), LOGS, 1); }
          }
        } else for (let i = 1; i < n; i++) { const t = len < 45 ? 0.3 : 2.2, o = len < 45 ? 0.2 : 1.5; boxOn(e0.x + (dxx * i) / n, e0.z + (dzz * i) / n, yaw, -t, t, -b.w / 2 - o, b.w / 2 + o, 0, low, top - thick, stone ? WHITE : LOGS, stone ? 3 : 1); }
        /* of logs or planks: a rail on posts at either side (a scheme) */
        if (!stone && deck) for (const s of [-1, 1]) {
          const y = s * (b.w / 2 - 0.12), mx = e0.x + dxx / 2, mz = e0.z + dzz / 2, posts = Math.max(3, Math.round(len / 2.6));
          boxOn(mx, mz, yaw, -len / 2, len / 2, y - 0.06, y + 0.06, 0, top + 0.86, top + 1, LOGS, 1);
          for (let i = 0; i <= posts; i++) { const at = -len / 2 + 0.1 + ((len - 0.2) * i) / posts; boxOn(mx, mz, yaw, at - 0.07, at + 0.07, y - 0.07, y + 0.07, 0, top, top + 0.86, LOGS, 1); }
        }
        /* the way up at either end: a filled ramp to the deck, so that no bridge ends in the air (a scheme, as the spans are) */
        if (rest) for (const [e, s] of [[e0, -1], [e1, 1]] as const) {
          const rise = top - g.heightAt(e.x, e.z), run = Math.min(40, Math.max(8, rise * 7)), hw = b.w / 2, rgb = stone ? WHITE : LOGS;
          const Q = (d: number, side: number, y: number): THREE.Vector3 => V(e.x + ux * s * d - uz * side * hw, y, e.z + uz * s * d + ux * side * hw);
          const foot = (side: number): number => g.heightAt(e.x + ux * s * run - uz * side * hw, e.z + uz * s * run + ux * side * hw) - 0.1;
          const a = Q(0, -1, top), c = Q(0, 1, top), p = Q(run, -1, foot(-1)), q = Q(run, 1, foot(1)), a1 = Q(0, -1, low), c1 = Q(0, 1, low);
          floor?.quad(a, c, q, p);
          m.quad(a, c, q, p, PLANK, stone ? 1 : boards); m.quad(p, q, c, a, PLANK, stone ? 1 : boards);
          if (b.logs) { m.quad(a, a1, c1, c, rgb, 1); m.quad(c, c1, a1, a, rgb, 1); }       // the wall of the bank under the deck's end
          for (const [u, v, w] of [[a, p, a1], [c, q, c1]] as const) { m.tri(u, v, w, rgb, stone ? 3 : 1); m.tri(w, v, u, rgb, stone ? 3 : 1); }
        }
      } else if (b.poly && b.poly.length >= 3) {
        /* a hall on the plan's own footprint (the outline is the sheet's, what stands on it reconstruction: the plan gives no façade
           and no height). Where the outline is wide enough, wings round a closed court: plastered walls with a row of windows to
           each storey outside and in, a white cornice, an iron roof from the outer eaves up to a ridge over the wings' middle and
           down to the court, an arch through the middle of the shortest side (the Senate's dome is the register's own rotunda in
           the triangle's corner). Where the outline is narrow, one long body under a hipped roof (the Arsenal's strip, as the sheet
           draws it). */
        const P = b.poly, n = P.length, H = b.h, wall: [number, number, number] = b.kind === 'rows' ? WHITE : [0.87, 0.8, 0.62];
        const both = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, rgb: [number, number, number], k: number): void => { m.quad(p0, p1, p2, p3, rgb, k); m.quad(p3, p2, p1, p0, rgb, k); };
        let area2 = 0;
        for (let i = 0; i < n; i++) { const a = P[i]!, c2 = P[(i + 1) % n]!; area2 += a.x * c2.z - c2.x * a.z; }
        const sg = area2 >= 0 ? 1 : -1;
        /* the inward unit normal of the edge from a to c */
        const inward = (a: { x: number; z: number }, c2: { x: number; z: number }): { x: number; z: number } => { const L = Math.hypot(c2.x - a.x, c2.z - a.z) || 1; return { x: (-sg * (c2.z - a.z)) / L, z: (sg * (c2.x - a.x)) / L }; };
        /* the outline moved in by t: each corner along its mitre */
        const inset = (t: number): { x: number; z: number }[] => P.map((p, i) => {
          const n1 = inward(P[(i + n - 1) % n]!, p), n2 = inward(p, P[(i + 1) % n]!), k = t / (1 + n1.x * n2.x + n1.z * n2.z);
          return { x: p.x + (n1.x + n2.x) * k, z: p.z + (n1.z + n2.z) * k };
        });
        let width = Infinity, short = 0;
        for (let i = 0; i < n; i++) {
          const a = P[i]!, c2 = P[(i + 1) % n]!, q = inward(a, c2);
          let far = 0;
          for (const v of P) far = Math.max(far, (v.x - a.x) * q.x + (v.z - a.z) * q.z);
          width = Math.min(width, far);
          if (Math.hypot(c2.x - a.x, c2.z - a.z) < Math.hypot(P[(short + 1) % n]!.x - P[short]!.x, P[(short + 1) % n]!.z - P[short]!.z)) short = i;
        }
        const foot = (p: { x: number; z: number }): number => Math.min(y0, g.heightAt(p.x, p.z) - 0.6);
        const top = y0 + H;
        /* a wall from a to c with its face to (ox, oz): plaster, the cornice, a row of windows to each storey (one every ≈ 4.2 m, a
           scheme); `gap` keeps the ground storeys clear over an arch */
        const facade = (a: { x: number; z: number }, c2: { x: number; z: number }, ox: number, oz: number, gap = 0): void => {
          both(V(a.x, foot(a), a.z), V(c2.x, foot(c2), c2.z), V(c2.x, top, c2.z), V(a.x, top, a.z), wall, 3);
          const L = Math.hypot(c2.x - a.x, c2.z - a.z), ux = (c2.x - a.x) / L, uz = (c2.z - a.z) / L;
          const Q = (u: number, h: number, o: number): THREE.Vector3 => V(a.x + ux * u + ox * o, y0 + h, a.z + uz * u + oz * o);
          both(Q(0, H - 0.7, 0.18), Q(L, H - 0.7, 0.18), Q(L, H, 0.18), Q(0, H, 0.18), WHITE, 3);
          both(Q(0, H - 0.7, 0.18), Q(L, H - 0.7, 0.18), Q(L, H - 0.7, 0), Q(0, H - 0.7, 0), WHITE, 3);
          if (L < 9) return;
          const storeys = Math.max(1, Math.floor(H / 5)), nw = Math.floor((L - 6) / 4.2);
          for (let i = 0; i < nw; i++) for (let st = 0; st < storeys; st++) {
            const u = 3 + (i + 0.5) * ((L - 6) / nw), h0 = 1.6 + st * 5 + (H - 0.7 - storeys * 5) / 2, h1 = h0 + 2.6;
            if (gap && st < 2 && Math.abs(u - L / 2) < gap) continue;
            both(Q(u - 0.85, h0 - 0.2, 0.06), Q(u + 0.85, h0 - 0.2, 0.06), Q(u + 0.85, h1 + 0.25, 0.06), Q(u - 0.85, h1 + 0.25, 0.06), WHITE, 3);
            both(Q(u - 0.6, h0, 0.09), Q(u + 0.6, h0, 0.09), Q(u + 0.6, h1, 0.09), Q(u - 0.6, h1, 0.09), [0.1, 0.11, 0.13], 4);
          }
        };
        /* an arch through a wing at the middle of the wall from a to c: a dark opening with a white ring, on the face (ox, oz) */
        const arch = (a: { x: number; z: number }, c2: { x: number; z: number }, ox: number, oz: number, w: number, h: number): void => {
          const L = Math.hypot(c2.x - a.x, c2.z - a.z), ux = (c2.x - a.x) / L, uz = (c2.z - a.z) / L, mid = L / 2, r = w / 2;
          const Q = (u: number, hh: number, o: number): THREE.Vector3 => V(a.x + ux * u + ox * o, y0 + hh, a.z + uz * u + oz * o);
          both(Q(mid - r, 0, 0.1), Q(mid + r, 0, 0.1), Q(mid + r, h - r, 0.1), Q(mid - r, h - r, 0.1), [0.08, 0.08, 0.09], 4);
          for (let j = 0; j < 10; j++) {
            const t0 = Math.PI - (j / 10) * Math.PI, t1 = Math.PI - ((j + 1) / 10) * Math.PI;
            both(Q(mid + Math.cos(t0) * r, h - r + Math.sin(t0) * r, 0.1), Q(mid + Math.cos(t1) * r, h - r + Math.sin(t1) * r, 0.1), Q(mid, h - r, 0.1), Q(mid, h - r, 0.1), [0.08, 0.08, 0.09], 4);
            both(Q(mid + Math.cos(t0) * r, h - r + Math.sin(t0) * r, 0.14), Q(mid + Math.cos(t1) * r, h - r + Math.sin(t1) * r, 0.14), Q(mid + Math.cos(t1) * (r + 0.7), h - r + Math.sin(t1) * (r + 0.7), 0.14), Q(mid + Math.cos(t0) * (r + 0.7), h - r + Math.sin(t0) * (r + 0.7), 0.14), WHITE, 3);
          }
        };
        const dep = Math.min(20, Math.max(14, width * 0.15));
        if (width >= dep * 2 + 24) {
          const I = inset(dep), M = inset(dep / 2), ridge = top + 0.3 + dep * 0.22;
          for (let i = 0; i < n; i++) {
            const k2 = (i + 1) % n, a = P[i]!, c2 = P[k2]!, q = inward(a, c2), gap = i === short ? 5 : 0;
            facade(a, c2, -q.x, -q.z, gap);
            facade(I[i]!, I[k2]!, q.x, q.z, gap);
            if (gap) { arch(a, c2, -q.x, -q.z, 6, 7.5); arch(I[i]!, I[k2]!, q.x, q.z, 6, 7.5); }
            both(V(a.x, top + 0.3, a.z), V(c2.x, top + 0.3, c2.z), V(M[k2]!.x, ridge, M[k2]!.z), V(M[i]!.x, ridge, M[i]!.z), IRON, 4);
            both(V(M[i]!.x, ridge, M[i]!.z), V(M[k2]!.x, ridge, M[k2]!.z), V(I[k2]!.x, top + 0.3, I[k2]!.z), V(I[i]!.x, top + 0.3, I[i]!.z), IRON, 4);
          }
        } else if (n === 4) {
          /* one long body: its two short ends are the hips, the ridge runs between them half the body's width in from each */
          const len = (i: number): number => Math.hypot(P[(i + 1) % 4]!.x - P[i]!.x, P[(i + 1) % 4]!.z - P[i]!.z);
          const e = len(0) + len(2) <= len(1) + len(3) ? 0 : 1, mid = (i: number): { x: number; z: number } => ({ x: (P[i]!.x + P[(i + 1) % 4]!.x) / 2, z: (P[i]!.z + P[(i + 1) % 4]!.z) / 2 });
          const m0 = mid(e), m1 = mid(e + 2), L = Math.hypot(m1.x - m0.x, m1.z - m0.z) || 1, half = Math.min(width / 2, L / 2 - 0.5), ridge = top + 0.3 + half * 0.5;
          const R0 = V(m0.x + ((m1.x - m0.x) / L) * half, ridge, m0.z + ((m1.z - m0.z) / L) * half), R1 = V(m1.x - ((m1.x - m0.x) / L) * half, ridge, m1.z - ((m1.z - m0.z) / L) * half);
          const E = (i: number): THREE.Vector3 => V(P[i % 4]!.x, top + 0.3, P[i % 4]!.z);
          for (let i = 0; i < 4; i++) { const q = inward(P[i]!, P[(i + 1) % 4]!); facade(P[i]!, P[(i + 1) % 4]!, -q.x, -q.z); }
          m.tri(E(e), E(e + 1), R0, IRON, 4); m.tri(R0, E(e + 1), E(e), IRON, 4);
          m.tri(E(e + 2), E(e + 3), R1, IRON, 4); m.tri(R1, E(e + 3), E(e + 2), IRON, 4);
          both(E(e + 1), E(e + 2), R1, R0, IRON, 4);
          both(E(e + 3), E(e + 4), R0, R1, IRON, 4);
        } else {
          /* any other outline: the walls with their windows, an iron roof gathered to the middle */
          let cx = 0, cz = 0;
          for (const q of P) { cx += q.x / n; cz += q.z / n; }
          const apex = V(cx, top + H * 0.22, cz);
          for (let i = 0; i < n; i++) {
            const a = P[i]!, c2 = P[(i + 1) % n]!, q = inward(a, c2);
            facade(a, c2, -q.x, -q.z);
            m.tri(V(a.x, top + 0.3, a.z), V(c2.x, top + 0.3, c2.z), apex, IRON, 4); m.tri(V(c2.x, top + 0.3, c2.z), V(a.x, top + 0.3, a.z), apex, IRON, 4);
          }
        }
      } else {
        boxOn(b.x, b.z, b.yaw, -b.l / 2, b.l / 2, -b.w / 2, b.w / 2, y0, 0, b.h, b.kind === 'rows' ? WHITE : [0.87, 0.8, 0.62], 3, IRON);
        /* the windows of a hall: rows of tall dark windows in white surrounds, a storey every ≈ 5 m (a scheme: the plan gives
           the footprint, not the façade) */
        const c = Math.cos(b.yaw), sn = Math.sin(b.yaw), storeys = Math.max(1, Math.floor(b.h / 5));
        const P = (a: number, d: number, h: number): THREE.Vector3 => V(b.x + c * a - sn * d, y0 + h, b.z + sn * a + c * d);
        const both = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, rgb: [number, number, number], k: number): void => { m.quad(p0, p1, p2, p3, rgb, k); m.quad(p3, p2, p1, p0, rgb, k); };
        for (const [along, half, off] of [[true, b.l / 2, b.w / 2], [false, b.w / 2, b.l / 2]] as const) for (const sd of [-1, 1]) {
          const n = Math.floor((half * 2 - 4) / 4.2);
          for (let i = 0; i < n; i++) for (let st = 0; st < storeys; st++) {
            const u = -half + 2 + (i + 0.5) * ((half * 2 - 4) / n), h0 = 1.6 + st * 5 + (b.h - storeys * 5) / 2, h1 = h0 + 2.6;
            const Q = (uu: number, hh: number, o: number): THREE.Vector3 => along ? P(uu, sd * (off + o), hh) : P(sd * (off + o), uu, hh);
            both(Q(u - 0.85, h0 - 0.2, 0.06), Q(u + 0.85, h0 - 0.2, 0.06), Q(u + 0.85, h1 + 0.25, 0.06), Q(u - 0.85, h1 + 0.25, 0.06), WHITE, 3);
            both(Q(u - 0.6, h0, 0.09), Q(u + 0.6, h0, 0.09), Q(u + 0.6, h1, 0.09), Q(u - 0.6, h1, 0.09), [0.1, 0.11, 0.13], 4);
          }
        }
      }
    }
    /* a castle (the plan's file: field3d/plan1812.ts) — the Bastille: the dry moat under the street (the land is cut away over it, field3d/
       ground.ts), the outer wall from the moat's floor up past the street, the towers and the curtains from the moat's floor to their
       height round the open courts, a parapet of merlons on their terraces, the bastion's revetment and its garden, the drawbridge raised
       before the gate. Outlines and heights are the file's; the stone's colour and the merlons are reconstruction. */
    for (const c of masonry.castles ?? []) {
      const n = c.body.length;
      const cx = c.body.reduce((a, p) => a + p.x, 0) / n, cz = c.body.reduce((a, p) => a + p.z, 0) / n;
      const street = g.heightAt(cx, cz), floor = street - c.moatDepth, top = street + c.height;
      const STO: [number, number, number] = [0.74, 0.71, 0.63], STO_D: [number, number, number] = [0.6, 0.58, 0.53], GRASS: [number, number, number] = [0.36, 0.43, 0.24];
      const both = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3, rgb: [number, number, number], k: number): void => { m.quad(a, b, d, e, rgb, k); m.quad(e, d, b, a, rgb, k); };
      const flat = (outer: { x: number; z: number }[], holes: { x: number; z: number }[][], y: number, rgb: [number, number, number], k: number): void => {
        const all = [...outer, ...holes.flat()];
        for (const [i, j, q] of THREE.ShapeUtils.triangulateShape(outer.map((p) => new THREE.Vector2(p.x, p.z)), holes.map((h) => h.map((p) => new THREE.Vector2(p.x, p.z))))) {
          const A = all[i]!, B = all[j]!, C = all[q]!;
          m.tri(V(A.x, y, A.z), V(B.x, y, B.z), V(C.x, y, C.z), rgb, k); m.tri(V(C.x, y, C.z), V(B.x, y, B.z), V(A.x, y, A.z), rgb, k);
        }
      };
      /* the moat's floor round the body, and the outer wall: its inner face from the floor, its top, its outer face from the street */
      flat(c.moat, [c.body], floor, DITCH, 0);
      for (let i = 0; i < c.moat.length; i++) {
        const a = c.moat[i]!, b = c.moat[(i + 1) % c.moat.length]!, L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        let ox = -(b.z - a.z) / L, oz = (b.x - a.x) / L;
        if (ox * ((a.x + b.x) / 2 - cx) + oz * ((a.z + b.z) / 2 - cz) < 0) { ox = -ox; oz = -oz; }
        const wt = street + c.outerWall, t = 1.8;
        both(V(a.x, floor, a.z), V(b.x, floor, b.z), V(b.x, wt, b.z), V(a.x, wt, a.z), STO_D, 3);
        both(V(a.x + ox * t, street - 0.5, a.z + oz * t), V(b.x + ox * t, street - 0.5, b.z + oz * t), V(b.x + ox * t, wt, b.z + oz * t), V(a.x + ox * t, wt, a.z + oz * t), STO_D, 3);
        both(V(a.x, wt, a.z), V(b.x, wt, b.z), V(b.x + ox * t, wt, b.z + oz * t), V(a.x + ox * t, wt, a.z + oz * t), STO_D, 3);
      }
      /* the curtains from the moat's floor, the terrace round the courts, the courts' walls from the street */
      for (let i = 0; i < n; i++) {
        const a = c.body[i]!, b = c.body[(i + 1) % n]!;
        both(V(a.x, floor, a.z), V(b.x, floor, b.z), V(b.x, top - 0.6, b.z), V(a.x, top - 0.6, a.z), STO, 3);
      }
      flat(c.body, c.courts, top - 0.6, STO_D, 3);
      for (const q of c.courts) for (let i = 0; i < q.length; i++) {
        const a = q[i]!, b = q[(i + 1) % q.length]!;
        both(V(a.x, street - 0.3, a.z), V(b.x, street - 0.3, b.z), V(b.x, top - 0.6, b.z), V(a.x, top - 0.6, a.z), STO, 3);
      }
      /* the towers: a shaft from the moat's floor, a slight batter at its foot, a parapet of merlons round its terrace */
      for (const t of c.towers) {
        const H = top - floor;
        lathe(t.x, t.z, floor, [[t.r * 1.06, 0], [t.r, H * 0.18], [t.r, H], [t.r * 0.86, H], [0, H]], 20, STO, 3);
        for (let i = 0; i < 12; i++) {
          const a0 = (i / 12) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / 24, r0 = t.r * 0.86, r1 = t.r;
          const P = (a: number, r: number, h: number): THREE.Vector3 => V(t.x + Math.cos(a) * r, top + h, t.z + Math.sin(a) * r);
          both(P(a0, r1, 0), P(a1, r1, 0), P(a1, r1, 1.5), P(a0, r1, 1.5), STO, 3);
          both(P(a0, r0, 0), P(a1, r0, 0), P(a1, r0, 1.5), P(a0, r0, 1.5), STO, 3);
          both(P(a0, r0, 1.5), P(a1, r0, 1.5), P(a1, r1, 1.5), P(a0, r1, 1.5), STO, 3);
        }
      }
      /* the bastion: its revetment from the moat's floor to two metres over the street, its garden on top */
      for (let i = 0; i < c.bastion.length; i++) {
        const a = c.bastion[i]!, b = c.bastion[(i + 1) % c.bastion.length]!;
        both(V(a.x, floor, a.z), V(b.x, floor, b.z), V(b.x, street + 2, b.z), V(a.x, street + 2, a.z), STO_D, 3);
      }
      flat(c.bastion, [], street + 2, GRASS, 0);
      /* the drawbridge before the gate, raised: its deck stands up against the gate */
      for (const br of c.bridges) {
        const dx = br.b.x - br.a.x, dz = br.b.z - br.a.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, px = -uz * br.width / 2, pz = ux * br.width / 2;
        if (br.up) both(V(br.a.x + px, street, br.a.z + pz), V(br.a.x - px, street, br.a.z - pz), V(br.a.x - px + ux * 0.4, street + L, br.a.z - pz + uz * 0.4), V(br.a.x + px + ux * 0.4, street + L, br.a.z + pz + uz * 0.4), PLANK, 1);
        else both(V(br.a.x + px, street, br.a.z + pz), V(br.a.x - px, street, br.a.z - pz), V(br.b.x - px, street, br.b.z - pz), V(br.b.x + px, street, br.b.z + pz), PLANK, 1);
      }
    }
    /* a tower standing on the Kremlin's wall is limewashed with it (A-33); the other walls' towers keep their brick */
    const kremlin = masonry.walls.find((w) => w.id === 'kremlin')?.pts ?? [];
    const onKremlin = (x: number, z: number): boolean => kremlin.some((a, k) => {
      const b = kremlin[k + 1]; if (!b) return false;
      const vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2));
      return Math.hypot(a.x + vx * t - x, a.z + vz * t - z) < 50;
    });
    for (const t of masonry.towers) {
      /* a landmark tower (field3d/landmarks.ts): drawn there */
      if (isLandmark(t.name)) continue;
      const KT = onKremlin(t.x, t.z) ? 6 : 5;
      if (t.tent !== undefined) {
        /* a tower under its 17th-century top: the shaft, a narrower tier, a tiled tent; a tent of 0 — a low round barbican */
        const y0 = g.heightAt(t.x, t.z) - 1.5, n = t.shape === 'round' ? 16 : 4, turn = t.shape === 'round' ? 0 : Math.PI / 4, r = (t.gate ? 8.5 : 6) * (t.shape === 'round' ? 1 : 1.414);
        if (t.tent <= 0) { lathe(t.x, t.z, y0, [[r * 1.3, 0], [r * 1.3, t.height], [0, t.height]], 16, WHITE, 3); continue; }
        lathe(t.x, t.z, y0, [[r, 0], [r, t.height], [r * 1.1, t.height], [r * 1.1, t.height + 2.2], [r * 0.62, t.height + 2.2], [r * 0.62, t.height + t.tent * 0.34]], n, BRICK, KT, turn);
        lathe(t.x, t.z, y0 + t.height + t.tent * 0.34, [[r * 0.7, 0], [r * 0.2, t.tent * 0.56], [0, t.tent * 0.66]], t.shape === 'round' ? 16 : 8, TILE, 4, turn);
        continue;
      }
      const y0 = g.heightAt(t.x, t.z) - 1.5, r = t.shape === 'round' ? 6.5 : 5.5, n = t.shape === 'round' ? 16 : 4, turn = t.shape === 'round' ? 0 : Math.PI / 4;
      const ring = (h: number, rr: number): THREE.Vector3[] => Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2; return V(t.x + Math.cos(a) * rr, y0 + h, t.z + Math.sin(a) * rr); });
      if (t === passage) {
        // A barrel vault instead of a black silhouette over solid brick. The roof is still the tower's own.
        const { radius, half, spring, front } = portal, floor = y0 + 1.5, top = t.height - 1.5;
        const shade: [number, number, number] = [0.31, 0.18, 0.14];
        for (const side of [-1, 1]) {
          // Continue the same reveal under the projecting portal. The ashlar
          // outside backs onto it, without a second surface in the same plane.
          const x = side * radius, back = side * (radius + 0.12);
          boxOn(t.x, t.z, 0, Math.min(x, back), Math.max(x, back), -front, -half, floor, -2, 10.6, BRICK, 5.25);
          boxOn(t.x, t.z, 0, Math.min(x, side * half), Math.max(x, side * half), -half, half, floor, -2, top, BRICK, 5.25);
        }
        const at = (i: number, z: number, cap = false) => {
          const angle = Math.PI * i / 16;
          return V(t.x + radius * Math.cos(angle), floor + (cap ? top : spring + radius * Math.sin(angle)), t.z + z);
        };
        for (let i = 0; i < 16; i++) {
          for (const z of [-half, half]) m.quad(at(i, z), at(i + 1, z), at(i + 1, z, true), at(i, z, true), BRICK, KT);
          m.quad(at(i, -front), at(i + 1, -front), at(i + 1, half), at(i, half), shade, KT);
        }
      }
      const R0 = ring(0, r * (t.shape === 'round' ? 1 : 1.414)), R1 = ring(t.height, r * (t.shape === 'round' ? 1 : 1.414)), R2 = ring(t.height, r * (t.shape === 'round' ? 1.12 : 1.58));
      const apex = V(t.x, y0 + t.height + r * 1.25, t.z);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (t !== passage) m.quad(R0[j]!, R0[i]!, R1[i]!, R1[j]!, BRICK, KT);
        m.tri(R2[j]!, R2[i]!, apex, PLANK, 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(m.col, 3));
  geo.setAttribute('aKind', new THREE.Float32BufferAttribute(m.kind, 1));
  geo.computeBoundingSphere();
  return geo;
}

/** Where the land is cut away over a castle's dry moat (field3d/ground.ts discards it): the moat's outline less the castle's body and
    towers, as a byte mask over their rectangle (256 texels a side). Null without a castle. */
export function castleCut(masonry: Masonry | null): { data: Uint8Array; n: number; rect: [number, number, number, number] } | null {
  const cs = masonry?.castles ?? [];
  if (!cs.length) return null;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const c of cs) for (const p of c.moat) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  x0 -= 4; z0 -= 4; x1 += 4; z1 += 4;
  const n = 256, data = new Uint8Array(n * n * 4);
  const inside = (x: number, z: number, P: { x: number; z: number }[]): boolean => {
    let on = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i]!, b = P[j]!; if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) on = !on; }
    return on;
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) / n) * (x1 - x0), z = z0 + ((j + 0.5) / n) * (z1 - z0);
    for (const c of cs) {
      if (!inside(x, z, c.moat) || inside(x, z, c.body)) continue;
      if (c.towers.some((t) => Math.hypot(x - t.x, z - t.z) < t.r - 0.3)) continue;
      data[(j * n + i) * 4] = 255; data[(j * n + i) * 4 + 3] = 255;
    }
  }
  return { data, n, rect: [x0, z0, x1, z1] };
}

export function worksMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  /* the solids' faces are wound by hand, not all of them outwards (the villages' houses and churches were seen inside out): both sides
     are drawn and the normal is turned to the eye */
  return new THREE.ShaderMaterial({
    uniforms: shared, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      void main() { vC = color; vN = normal; vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
      ${AIR_GLSL}
      ${SURFACE_GLSL}
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 n = normalize(vN), c = vC;
        if (dot(n, uEye - vW) < 0.0) n = -n;
        float d = length(vW - uEye), near_ = 1.0 - smoothstep(30.0, 400.0, d);
        if (vK < 0.5) {
          c *= 0.85 + 0.3 * n2(vW.xz * 0.7) * near_ + 0.1 * n2(vW.xz * 0.08);
          // Допущение: комья, осыпь, отпечатки лопаты и примятая трава.
          // World-space cells hold a fractured lump or a scoop. Change the
          // normal as well as the albedo so the cut faces follow the sun.
          if (d < 85.) {
            vec2 p = mat2(.8,.6,-.6,.8) * vW.xz;
            float up = vW.y - groundUnder(vW.xz);
            float foot = 1. - smoothstep(.05,.72,up);
            float grain = n2(p * 23.) - .5;
            float lump = n2(p * 4.6 + n2(p * 2.1)) - .5;
            float clay = n2(p * 1.63);
            float fine = 1. - smoothstep(.011,.05,length(fwidth(p)));
            float relief = 1. - smoothstep(30.,85.,d);
            // Erode the boundaries at three scales. No regularly spaced
            // centres: some of the turned soil lies in broad unbroken slabs.
            float bed = n2(p*2.7 + .61*lump);
            float rough = n2(p*10.4 + bed*1.8);
            float fracture = .55*lump + .37*(rough-.5) + .24*grain;
            float broken = smoothstep(.27,.65,clay + .38*foot);
            float stone = smoothstep(-.07,.19,fracture) * broken;
            float rim = smoothstep(-.19,-.08,fracture) * (1.-smoothstep(-.08,.01,fracture));
            vec2 cut = p * vec2(2.5,1.68) + vec2(clay*.53,.32*lump);
            float tool = h1(floor(cut)+13.);
            vec2 blade = fract(cut) - .5;
            blade.x += (.5-tool)*blade.y*.83;
            float edge = max(abs(blade.x)*1.24, abs(blade.y) + .9*blade.x*blade.x);
            float scoop = smoothstep(.63,.94,tool) * (1.-smoothstep(.23,.39,edge)) * (1.-foot);
            // Take the slope of the height field in metres, so a cut catches
            // sunlight differently on opposite faces of the earthwork.
            float h = .034*bed + .023*lump + .012*rough + .004*grain
                    + .018*stone - .032*scoop;
            vec3 dx = dFdx(vW), dy = dFdy(vW);
            vec3 rx = cross(dy,n), ry = cross(n,dx);
            float area = dot(dx,rx);
            vec3 grad = (rx*dFdx(h) + ry*dFdy(h))*sign(area)/max(1e-8,abs(area));
            n = normalize(n - clamp(grad,vec3(-.52),vec3(.52))*(.58*relief));
            c *= 1. + relief * (.34*lump + .23*(bed-.5) + .15*stone - .16*rim*broken
                    + scoop*(.04 - .96*blade.y)) + .25 * grain * fine;
            // Crumbs between the larger clods, and streaks of bent straw
            // pressed into the foot. Fade subpixel stems before they shimmer.
            float crumbs = smoothstep(.16,.35,grain+.23*lump);
            c *= 1. + fine * (.23 + .31*foot) * (crumbs-.24);
            float stalk = n2(vec2(p.x*46.,p.y*5.) + clay*3.);
            float sod = vK < -.5 ? .74 : .58 * (1.-smoothstep(.03,.19,up));
            c = mix(c, vec3(.43,.415,.195) * (.91+.55*clay+1.05*fine*(stalk-.5)),
                    sod * smoothstep(.18,.64,clay + .25*stalk - .29*stone) * relief);
          }
        }
        else if (vK > 1.1 && vK < 1.4) {                                                                     /* L-108: rods woven round stakes: over one, under the next */
          float along = dot(vW.xz, normalize(vec2(-n.z, n.x) + 1e-4)), h = vW.y / 0.055 + 0.6 * n2(vec2(along * 1.4, vW.y * 2.0)), row = floor(h), f = fract(h) - 0.5;
          float over = sin(along * 6.98 + row * 3.1416 + n2(vec2(row, 3.0)) * 0.9), fine = 1.0 - smoothstep(9.0, 34.0, d);
          c *= mix(0.82, (0.42 + 0.62 * (1.0 - 4.0 * f * f)) * (0.8 + 0.3 * over) * (0.8 + 0.42 * h1(vec2(row, floor(along * 0.9)))), fine);
          c *= 0.86 + 0.28 * n2(vec2(along * 0.8, vW.y * 5.0));
        }
        else if (vK < 1.5) c *= 1.0 - 0.28 * near_ * smoothstep(0.35, 0.5, abs(fract(vW.y / 0.24) - 0.5));  /* log courses */
        else if (vK > 2.2 && vK < 2.3) {                                                                     /* L-118: loose hay: stalks hanging down the rick's side */
          float round_ = atan(n.z, n.x) * 1.5 + dot(vW.xz, vec2(-n.z, n.x)), fine = 1.0 - smoothstep(9.0, 40.0, d);
          c *= 0.8 + 0.3 * n2(vec2(round_ * 2.2 + 0.5 * vW.y, vW.y * 1.1));
          c *= 1.0 + fine * (0.55 * n2(vec2(round_ * 34.0 + 5.0 * n2(vW.xz + vW.y), vW.y * 3.4)) - 0.28);
        }
        else if (vK < 2.5) c *= 0.82 + 0.3 * n2(vec2(vW.x + vW.z, vW.y * 6.0) * 3.0) * near_;                /* thatch */
        else if (vK > 3.5 && vK < 4.5) c *= 0.9 + 0.35 * pow(max(dot(n, normalize(uSun + normalize(uEye - vW))), 0.0), 12.0);     /* metal and glaze catch the sun */
        else if (vK > 2.5 && vK < 3.5) c *= 0.93 + 0.1 * n2(vW.xz * 0.2 + vW.y * 0.3);                                         /* limewash */
        else if (vK > 6.5) {
          /* Допущение: ширина досок, оттенки и рисунок волокон. The joints
             run across the bridge. Fade the subpixel ones towards the far bank. */
          vec2 axis = vec2(cos(vK - 10.0), sin(vK - 10.0));
          float along = dot(vW.xz, axis), across = dot(vW.xz, vec2(-axis.y, axis.x));
          float row = along / 0.29, board = floor(row), px = max(0.001, fwidth(row));
          float edge = abs(fract(row) - 0.5);
          float seam = smoothstep(0.478 - px, 0.495 + px, edge);
          float grain = n2(vec2(across * 1.8, row * 12.0 + 1.2 * sin(across * 1.6)));
          float timber = 0.17 * (h1(vec2(board, 2.0)) - 0.5) + 0.18 * (grain - 0.5) * (1.0 - smoothstep(0.03, 0.14, px));
          c *= 1.0 + (timber - 0.49 * seam) * (1.0 - smoothstep(0.12, 0.62, px));
        }
        else if (vK > 5.5) {                                                       /* A-33: brick under a limewash thirty years old */
          vec3 brick = c * (0.8 + 0.25 * n2(vec2(vW.x + vW.z, vW.y) * 0.35)) * (1.0 - 0.22 * near_ * smoothstep(0.4, 0.5, abs(fract(vW.y / 0.32) - 0.5)));
          vec3 lime = vec3(0.86, 0.84, 0.78) * (0.92 + 0.08 * n2(vec2(vW.x - vW.z, vW.y) * 0.8));
          /* where the wash came off: soft-edged patches of a few metres, finer flaking at their rims (no block of one cell shows) */
          vec2 q = vec2(vW.x + vW.z, vW.y * 1.4);
          float off = n2(q * 0.07) * 0.5 + n2(q * 0.23 + 7.0) * 0.32 + n2(q * 0.71 + 3.0) * 0.18 * near_;
          float bare = smoothstep(0.6, 0.76, off) * 0.75;
          brick = mix(brick, lime * 0.78, 0.28);                                         /* the brick keeps a film of old lime */
          c = mix(lime, brick, bare);
          c *= 1.0 - 0.1 * smoothstep(0.5, 0.9, n2(vec2((vW.x + vW.z) * 0.4, vW.y * 0.06)));   /* grey runs of soot and rain */
        }
        else if (vK > 4.5) {                                                                                 /* brick: courses, stains of three centuries */
          c *= 0.8 + 0.25 * n2(vec2(vW.x + vW.z, vW.y) * 0.35) + 0.12 * n2(vec2(vW.x - vW.z, vW.y * 3.0) * 2.0) * near_;
          c *= 1.0 - 0.22 * near_ * smoothstep(0.4, 0.5, abs(fract(vW.y / 0.32) - 0.5));
          if (vK > 5.1) {
            // Допущение. Staggered head joints follow the tower's .32 m courses.
            vec2 block = vec2(abs(n.x) > .5 ? vW.z : vW.x, vW.y) / vec2(.72, .32);
            block.x += .5 * mod(floor(block.y), 2.);
            float seam = abs(fract(block.x) - .5);
            float joint = smoothstep(.46, .495, seam);
            c *= 1. + (.14*(h1(floor(block))-.5) - .23*joint)*near_*(1.-smoothstep(12.,40.,d));
          }
          c = mix(c, vec3(0.62, 0.6, 0.54), 0.35 * smoothstep(0.55, 0.8, n2(vW.xz * 0.05 + vW.y * 0.11)));     /* lime wash left in patches */
        }
        c = weathered(c, n, vW, vK > 6.5 ? 1.0 : vK, d);
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
        vec3 col = matt(c, n, vW, lit);
        gl_FragColor = vec4(inAir(col, vW, d), 1.0);
      }`,
  });
}

/* ───────── B-67: the ground a work's men trod and the fire ploughed ───────── */
/** A strip of earth laid on the ground as the roads are (buildRoads, roadMaterial): soft at its sides, ruts down it. */
export interface GroundStrip { pts: { x: number; z: number }[]; width: number }
/* Z-7. A convex lunette has two wings well beyond the central approach.
 * Keep its traced floor with the other strips, in the same road draw. */
class BatteryFloor implements GroundStrip {
  constructor(readonly pts: GroundStrip['pts'], readonly width: number) {}

  // Subdivide a fan so that the centre follows the hill too. The radial
  // coordinate is continuous across every seam, including the open gorge.
  lay(g: Pick<Ground, 'heightAt'>, pos: number[], sides: number[], wear: number[]): void {
    const cx = this.pts.reduce((s,p) => s+p.x,0) / this.pts.length;
    const cz = this.pts.reduce((s,p) => s+p.z,0) / this.pts.length;
    const steps = Math.ceil(Math.max(this.width, ...this.pts.map(p => Math.hypot(p.x-cx,p.z-cz))) / 4);
    for (let k = 0; k < this.pts.length; k++) {
      let a = this.pts[k]!, b = this.pts[(k+1) % this.pts.length]!;
      if ((a.x-cx)*(b.z-cz) > (b.x-cx)*(a.z-cz)) [a,b] = [b,a];
      const vertex = (i: number, j: number) => {
        const x = cx + ((a.x-cx)*i + (b.x-cx)*j) / steps;
        const z = cz + ((a.z-cz)*i + (b.z-cz)*j) / steps;
        pos.push(x, g.heightAt(x,z) + .048, z);
        sides.push(0); wear.push(6 + (i+j)/steps);
      };
      for (let i = 0; i < steps; i++) for (let j = 0; j < steps-i; j++) {
        vertex(i,j); vertex(i+1,j); vertex(i,j+1);
        if (i+j+2 <= steps) { vertex(i+1,j); vertex(i+1,j+1); vertex(i,j+1); }
      }
    }
  }
}

/** What a work held in battle leaves on the ground, a reconstruction (no source draws the floor of a work on the day):
 *  - `trodden`: the floor inside the outline beaten bare by the gunners and the battalion behind them, the wheels of the guns
 *    run in through the gorge, and the way in from the rear, where the ammunition came up and the wounded were carried out;
 *  - `marks`, from the hour the work is first under fire: shell pits of turned earth inside and before the faces (a shell
 *    bursts in the ground), and the furrows of roundshot, which grazes and ricochets in the line of the fire (field3d/fire.ts),
 *    before the faces and, where it went over, behind the gorge. Placed by a fixed seed. */
export function workGround(w: Work, seed: number): { trodden: GroundStrip[]; marks: GroundStrip[] } | null {
  if (!w.trace || w.trace.length < 3) return null;
  let s = (seed * 2654435761) >>> 0;
  const rnd = (): number => { s = (s + 0x6d2b79f5) >>> 0; let q = s; q = Math.imul(q ^ (q >>> 15), q | 1); q ^= q + Math.imul(q ^ (q >>> 7), q | 61); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
  const T = w.trace.map((p) => ({ x: p.x, z: p.z })), last = T[T.length - 1]!;
  const closed = T.length > 3 && Math.hypot(last.x - T[0]!.x, last.z - T[0]!.z) < 0.5;
  if (closed) T.pop();
  const n = T.length, cx = T.reduce((q, p) => q + p.x, 0) / n, cz = T.reduce((q, p) => q + p.z, 0) / n;
  const inside = (x: number, z: number): boolean => {
    let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = T[i]!, b = T[j]!; if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) c = !c; }
    return c;
  };
  const faces = closed ? n : n - 1;
  const fromFaces = (x: number, z: number): number => {
    let d = Infinity;
    for (let k = 0; k < faces; k++) {
      const a = T[k]!, b = T[(k + 1) % n]!, ux = b.x - a.x, uz = b.z - a.z, L2 = ux * ux + uz * uz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * ux + (z - a.z) * uz) / L2));
      d = Math.min(d, Math.hypot(x - a.x - ux * t, z - a.z - uz * t));
    }
    return d;
  };
  /* the front: the way the work is turned (Work.yaw, to the enemy), x east and z south */
  const fx = Math.sin(w.yaw), fz = -Math.cos(w.yaw);
  const trodden: GroundStrip[] = [], marks: GroundStrip[] = [];
  const strip = (x: number, z: number, dx: number, dz: number, len: number, width: number, into: GroundStrip[]): void => {
    const l = Math.hypot(dx, dz) || 1;
    into.push({ pts: [{ x: x - (dx / l) * len / 2, z: z - (dz / l) * len / 2 }, { x: x + (dx / l) * len / 2, z: z + (dz / l) * len / 2 }], width });
  };
  if (!closed) {
    /* the gorge, its middle and the salient (the point of the outline farthest from it) */
    const a = T[0]!, b = T[n - 1]!, gx = (a.x + b.x) / 2, gz = (a.z + b.z) / 2, gw = Math.hypot(b.x - a.x, b.z - a.z);
    let sx = cx, sz = cz, far = -1;
    for (const p of T) { const d = Math.hypot(p.x - gx, p.z - gz); if (d > far) { far = d; sx = p.x; sz = p.z; } }
    const ax = sx - gx, az = sz - gz, aL = Math.hypot(ax, az) || 1, ux = ax / aL, uz = az / aL;
    if (aL > 8) {
      trodden.push({ pts: [{ x: gx - ux * 6, z: gz - uz * 6 }, { x: sx - ux * 6, z: sz - uz * 6 }], width: Math.max(6, Math.min(40, gw * 0.7)) });
      /* Run the last wheel marks into the beaten floor so the two soft ends overlap. */
      const into = Math.min(6, aL - 7);
      trodden.push({ pts: [{ x: gx - ux * 40, z: gz - uz * 40 }, { x: gx - ux * 4, z: gz - uz * 4 },
        { x: gx + ux * into, z: gz + uz * into }], width: 6 });
      if (w.kind === 'lunette' && T.length >= 5) trodden.push(new BatteryFloor(T, gw * .5));
    }
  } else {
    let r = Infinity;
    for (let k = 0; k < 24; k++) { const q = (k / 24) * Math.PI * 2; let d = 1; while (d < 400 && inside(cx + Math.cos(q) * d, cz + Math.sin(q) * d)) d += 1; r = Math.min(r, d); }
    if (r > 6 && r < 400) strip(cx, cz, fx, fz, r * 1.6, Math.min(60, r * 1.4), trodden);
  }
  /* the shell pits: two inside, clear of the rampart's inner slope, and six before the faces */
  for (let k = 0, tries = 0; k < 2 && tries < 80; tries++) {
    const x = cx + (rnd() - 0.5) * 60, z = cz + (rnd() - 0.5) * 60;
    if (!inside(x, z) || fromFaces(x, z) < 5) continue;
    strip(x, z, rnd() - 0.5, rnd() - 0.5, 1.4 + rnd() * 0.8, 1.6 + rnd() * 0.8, marks); k++;
  }
  for (let k = 0; k < 6; k++) {
    const f = Math.floor(rnd() * faces), a = T[f]!, b = T[(f + 1) % n]!, t = 0.15 + rnd() * 0.7;
    let ox = -(b.z - a.z), oz = b.x - a.x; const oL = Math.hypot(ox, oz) || 1; ox /= oL; oz /= oL;
    const mx = a.x + (b.x - a.x) * t, mz = a.z + (b.z - a.z) * t;
    if (inside(mx + ox * 2, mz + oz * 2)) { ox = -ox; oz = -oz; }
    const out = 10 + rnd() * 45;
    strip(mx + ox * out, mz + oz * out, rnd() - 0.5, rnd() - 0.5, 1.4 + rnd() * 0.9, 1.6 + rnd() * 0.9, marks);
  }
  /* the furrows of roundshot, in the line of the fire: before the work, and behind it where the ball went over */
  for (let k = 0; k < 6; k++) {
    const before = k < 4, d = before ? 15 + rnd() * 70 : 12 + rnd() * 50, side = (rnd() - 0.5) * 50;
    const x = cx + fx * (before ? d : -d) - fz * side, z = cz + fz * (before ? d : -d) + fx * side;
    if (inside(x, z) || fromFaces(x, z) < 6) continue;
    const yaw = (rnd() - 0.5) * 0.25;
    strip(x, z, fx * Math.cos(yaw) - fz * Math.sin(yaw), fz * Math.cos(yaw) + fx * Math.sin(yaw), 5 + rnd() * 9, 0.5 + rnd() * 0.3, marks);
  }
  return { trodden, marks };
}

/* ───────── roads: packed earth with the ruts of the carts, laid on the ground ───────── */
export function buildRoads(g: Pick<Ground, 'heightAt'>, roads: GroundStrip[], firstWorn: number | 'shot' = roads.length): THREE.BufferGeometry {
  const pos: number[] = [], side: number[] = [], wear: number[] = [];
  for (const [index, r] of roads.entries()) {
    if (r instanceof BatteryFloor) { r.lay(g, pos, side, wear); continue; }
    // One coordinate per complete trace. -1 for surveyed roads, 0..1 for an
    // approach, 2..3 for a shell pit and 4..5 for the longer furrow of a ball.
    const offset = firstWorn === 'shot' ? (r.width < 1 ? 4 : 2) : index >= firstWorn ? 0 : -1;
    const pts: { x: number; z: number }[] = [];
    for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k]!, b = r.pts[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 6));
      for (let q = 0; q < n; q++) pts.push({ x: a.x + ((b.x - a.x) * q) / n, z: a.z + ((b.z - a.z) * q) / n });
    }
    pts.push(r.pts[r.pts.length - 1]!);
    /* smooth the corners a little (the road was drawn by hand on the plan) */
    for (let pass = 0; pass < 2; pass++) for (let k = 1; k < pts.length - 1; k++) {
      pts[k] = { x: (pts[k - 1]!.x + 2 * pts[k]!.x + pts[k + 1]!.x) / 4, z: (pts[k - 1]!.z + 2 * pts[k]!.z + pts[k + 1]!.z) / 4 };
    }
    const w = r.width / 2;
    /* L-108: two lengths of a road meet in one edge at a bend, the sideways reach halfway between theirs: each with its own left a wedge
       of grass across the road on the outer side */
    const way = pts.slice(1).map((b, k) => { const a = pts[k]!, len = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: -(b.z - a.z) / len, z: (b.x - a.x) / len }; });
    const reach = pts.map((_, k) => {
      const a = way[Math.max(0, k - 1)]!, b = way[Math.min(way.length - 1, k)]!, x = a.x + b.x, z = a.z + b.z, l = Math.hypot(x, z);
      if (l < 1e-6) return b;
      const long = Math.min(1.5, 2 / l) / l; return { x: x * long, z: z * long };
    });
    /* a street that ends in the grass wears out over its last ten metres: -1 the road, -2 its very end */
    const run = [0]; for (let k = 1; k < pts.length; k++) run.push(run[k - 1]! + Math.hypot(pts[k]!.x - pts[k - 1]!.x, pts[k]!.z - pts[k - 1]!.z));
    const worn = (k: number): number => (r.pts as Street).open ? -1 - Math.max(0, 1 - Math.min(run[k]!, run[run.length - 1]! - run[k]!) / 10) : -1;
    for (let k = 0; k < pts.length - 1; k++) {
      const v = (i: number, s: number): [number, number, number] => { const p = pts[i]!, n = reach[i]!, x = p.x + n.x * w * s, z = p.z + n.z * w * s; return [x, g.heightAt(x, z) + 0.14, z]; };
      const quad: [number, number, number, number][] = [];
      for (const [i, s] of [[k, -1], [k + 1, 1], [k + 1, -1], [k, -1], [k, 1], [k + 1, 1]] as [number, number][]) { const q = v(i, s); quad.push([q[0], q[1], q[2], s]); }
      for (const q of quad) { pos.push(q[0], q[1], q[2]); side.push(q[3]); }
      const start = offset < 0 ? worn(k) : offset + k / (pts.length - 1);
      const end = offset < 0 ? worn(k + 1) : offset + (k + 1) / (pts.length - 1);
      wear.push(start, end, end, start, start, end);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  geo.setAttribute('aWear', new THREE.Float32BufferAttribute(wear, 1));
  geo.computeBoundingSphere();
  return geo;
}

export function roadMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `attribute float aSide; attribute float aWear; varying float vWear; varying float vS; varying vec3 vW;
      void main() { vWear = aWear; vS = aSide; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uRainFilm;
      ${AIR_GLSL}
      varying float vWear; varying float vS; varying vec3 vW;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float s = abs(vS), d = length(vW - uEye), near_ = 1.0 - smoothstep(20.0, 300.0, d);
        vec2 p = vW.xz;
        float hollow = n2(p*.6);
        vec3 c = vec3(.47,.41,.31) * (.85+.25*hollow);
        // Narrow, paired wheel tracks follow the surveyed road ribbon.
        // Rain fills the depressions, morning mist leaves a damp rim.
        float fine = 1.-smoothstep(.012,.08,fwidth(vS));
        float grains = (n2(p*5.6)-.5)*fine;
        float across = vS + (n2(p*.085)-.5)*.145 + grains*.028;
        float rut = (1.-smoothstep(.012,.058,abs(abs(across)-.15)))*near_*fine;
        float wet = max(.34*uMist.z,uRainFilm);
        float pool = rut * smoothstep(.34,.7,hollow+grains*.37)*wet;
        c *= 1.+.2*grains-.14*wet;
        c = mix(c,vec3(.26,.195,.135),rut*(.51+.34*wet));
        c = mix(c, vec3(0.44, 0.47, 0.30), (1.0 - smoothstep(0.0, 0.14, s)) * 0.35);
        /* L-108: past -1 the open end of a street runs out into the grass */
        float a = 1.0 - smoothstep(0.7, 1.0, s + (n2(vW.xz * 0.35) - 0.5) * 0.25 + max(0.0, -1.0 - vWear) * (0.95 + 0.5 * hollow));
        if (vWear > 5.5) {
          // Следы ног и колёс внутри люнета. Направление, шаг,
          // ширина колеи и степень вытаптывания — допущение.
          float span = length(fwidth(p));
          float close = 1.-smoothstep(.026,.14,span);
          float patchTone = n2(p*.155);
          float dirt = .37*(patchTone-.5) + .38*(hollow-.5) + .24*grains;
          float edge = vWear-6. + .22*dirt;
          a = (1.-smoothstep(.67,.988,edge)) * (1.-smoothstep(6.94,7.,vWear)) * (.95+.05*patchTone);
          c = mix(vec3(.385,.29,.187), vec3(.603,.511,.397), smoothstep(-.24,.23,dirt));
          if (close > .0) {
            vec2 q = vec2(dot(p,vec2(.866,-.5)),dot(p,vec2(.5,.866)));
            float line = floor(q.y/5.);
            float across_ = mod(q.y,5.)-2.5 + .93*(n2(q*.094)-.5) + .06*grains;
            float groove = abs(abs(across_)-.76);
            float worn = smoothstep(.29,.6,n2(vec2(q.x*.19,line)));
            float track = (1.-smoothstep(.046,.125,groove))*worn;
            float bank = 1.-smoothstep(.0,.05,abs(groove-.14));
            vec2 stepAt = q / vec2(.65,.86);
            vec2 id = floor(stepAt);
            float facing = (h1(id+6.)-.5)*3.1;
            vec2 boot = (fract(stepAt)-.5)*vec2(.65,.86) - .24*(vec2(h1(id),h1(id+3.))-.5);
            boot = mat2(cos(facing),sin(facing),-sin(facing),cos(facing))*boot;
            float toe = length((boot-vec2(.058,0.))/vec2(.103,.059));
            float heel = length((boot+vec2(.081,0.))/vec2(.051,.047));
            float print_ = (1.-smoothstep(.64,1.18,min(toe,heel)+grains*.38))*smoothstep(.24,.65,h1(id+.7));
            float grit = (n2(p*24.)-.5)*(1.-smoothstep(.012,.05,span));
            float clod = (n2(p*10.4 + grains)-.5);
            c *= 1. + close*(.23*grains + .32*clod + .42*grit + .23*bank*worn - .32*track - .35*print_);
          }
          pool = 0.;
        } else if (vWear > 1.5) {
          // Допущение: у воронки рваная кромка, за ударом ядра остаётся
          // мелеющая борозда. Ни колеи, ни прямого среза в конце следа.
          bool furrow = vWear > 3.5;
          float t = vWear - (furrow ? 4. : 2.);
          float chip = n2(p * 3.7 + hollow) - .5;
          float side = vS + .37 * (hollow - .5) + .19 * chip;
          float r = length(vec2(side * (furrow ? .94 + 1.35*t : 1.08), 2.*t - 1.));
          float rim = r + (.29 * chip + .21 * grains) * smoothstep(.0, .82, r);
          a = (1. - smoothstep(.55, 1., rim)) * (1. - smoothstep(.88, 1., s))
              * smoothstep(.0,.13,t) * (1. - smoothstep(.76,1.,t));
          a *= (.75 + .42 * chip) * (furrow ? 1. - .42 * t : 1.);
          c = mix(vec3(.255,.185,.123), vec3(.59,.49,.32), smoothstep(.23,.74,rim)) * (1. + .45 * chip);
          pool = 0.;
        } else if (vWear >= 0.0) {
          /* Допущение: пятна вытоптанной травы и расходящиеся следы у входа. */
          float bend = 0.68 * (n2(p * .12) - .5);
          float edge = abs(vS + bend) + .25 * (hollow - .5);
          float path = smoothstep(0., .58, vWear);
          a *= (1. - smoothstep(.36 + .18 * path, .78 + .22 * path, edge))
             * smoothstep(0., .45, vWear) * (1. - smoothstep(.72, 1., vWear))
             * (.4 + .6 * hollow);
        }
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 sz = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / sz).r; }
        lit *= sunShadow(vW+vec3(0.,.15,0.));
        vec3 col = c * (mix(uGround, uSky, 0.75) * 0.85 + uSunColour * max(uSun.y, 0.0) * 0.6 * lit / max(uSun.y, 0.08) * 0.55);
        if (pool > .001) {
          vec3 ray = reflect((vW-uEye)/max(.001,d),normalize(vec3(grains*.06,1.,grains*.04)));
          float grazing = 1.-clamp(ray.y,0.,1.);
          col = mix(col,mix(uSky,uFarAir,grazing),pool*(.07+.57*pow(grazing,4.)));
          col += uSunColour * lit * pool * pow(max(dot(ray,uSun),0.),94.);
        }
        gl_FragColor = vec4(inAir(col, vW, d), a * 0.92);
      }`,
  });
}
