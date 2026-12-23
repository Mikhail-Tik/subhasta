/* field3d/room/shore.ts — where one ground of an open 1:1 scene ends and another begins. A scene gives its land and its water as
   rectangles (types/sandbox.ts FabricPart, Water); in the country nothing ends along a ruler. From the edges of those rectangles run
   strips of the same ground: a bank that goes down into the river, now far out, now not at all, with its wet rim; tongues of sand, turf
   and earth into one another. The scene's data stay as they are: the strips only add to the land, and where people, boats, a jetty or
   things stand by the water the bank keeps to its place. The strips join the meshes of their materials: no draw call is added.

   A river that lies on the face of a meadow winds instead (`bendsOf`), its breadth kept.

   Pure functions of the scene's data: tested in tests/shore.test.ts. */
import * as THREE from 'three';
import type { FabricPart, RoomScene, Water } from '../../types/sandbox';
import { surfaced, type LaidWater } from './water';
import { noise2, smooth } from './wind';

/** ground ready to join the parts of its material: of the material's plain colour, or shaded by `colour` */
export function sheet(pos: number[], normal: number[], colour?: number[]): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry(), count = pos.length / 3;
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colour ?? new Float32Array(count * 3).fill(1), 3));
  geometry.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(count), 1));
  return geometry;
}

type Soil = 'grass' | 'earth' | 'sand';
/** who runs over whom where two grounds lie side by side */
const RANK: Record<Soil, number> = { earth: 0, grass: 1, sand: 2 };
interface Ground { x: number; z: number; hw: number; hd: number; c: number; s: number; top: number; soil: Soil }
export interface Strip { material: Soil; geometry: THREE.BufferGeometry; /** how far out it runs at its farthest, metres */ out: number }

const isSoil = (m: string): m is Soil => m === 'grass' || m === 'earth' || m === 'sand';
const turned = (p: FabricPart): [number, number] => { const a = ((p.turn ?? 0) * Math.PI) / 180; return [Math.cos(a), Math.sin(a)]; };
/** a place in the part's own axes (three turns +x towards −z) */
const local = (g: { x: number; z: number; c: number; s: number }, x: number, z: number): [number, number] => [(x - g.x) * g.c - (z - g.z) * g.s, (x - g.x) * g.s + (z - g.z) * g.c];
const within = (g: Ground, x: number, z: number): boolean => { const [u, v] = local(g, x, z); return Math.abs(u) <= g.hw && Math.abs(v) <= g.hd; };
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
/** the finest unevenness is left out where the places of an edge stand too far apart to carry it */
const fine = (x: number, z: number): number => 1 - smooth(20, 90, Math.hypot(x, z));

/** What the bank must not run under: how far a place is from the nearest person, thing, boat or structure. */
function clearance(parts: readonly FabricPart[], scene: ShoreScene, more: [number, number][] = []): (x: number, z: number) => number {
  const spots: [number, number][] = [...more,
    ...(scene.people ?? []).flatMap((p): [number, number][] => [[p.at[0], p.at[1]], ...(p.path ?? []).map((q): [number, number] => [q[0], q[1]])]),
    ...(scene.items ?? []).map((i): [number, number] => [i.at[0], i.at[2]]),
    ...(scene.clutter ?? []).flatMap((k) => k.at.map((a): [number, number] => [a[0], a[1]])),
  ];
  const built = parts.filter((p) => !isSoil(p.material) && p.at[1] < 0.6 && p.at[1] + p.size[1] > -1.2 && Math.max(p.size[0], p.size[2]) < 400)
    .map((p) => { const [c, s] = turned(p); return { x: p.at[0], z: p.at[2], c, s, hw: p.size[0] / 2, hd: p.size[2] / 2 }; });
  return (x, z) => {
    let d = Infinity;
    for (const [a, b] of spots) d = Math.min(d, Math.hypot(a - x, b - z));
    for (const b of built) { const [u, v] = local(b, x, z); d = Math.min(d, Math.hypot(Math.max(0, Math.abs(u) - b.hw), Math.max(0, Math.abs(v) - b.hd))); }
    return d;
  };
}

/** A river laid on the face of the land winds: how far it is moved across its rectangle at each place along it, metres. Its breadth stays
 *  as the scene gives it (the Nara's is on record); by a bridge, a ford, a boat, people and things it keeps to its place. */
export function bendsOf(data: Pick<RoomScene, 'fabric' | 'water' | 'people' | 'items' | 'clutter' | 'roads'>): ReadonlyMap<string, (along: number) => number> {
  const out = new Map<string, (along: number) => number>();
  for (const w of surfaced(data.water ?? [], data.fabric)) {
    if (w.kind !== 'river' || !w.laid) continue;
    const [x0, x1, z0, z1] = w.bounds, flat = x1 - x0 > z1 - z0, wide = flat ? z1 - z0 : x1 - x0, from = flat ? x0 : z0, long = flat ? x1 - x0 : z1 - z0;
    const fords = (data.roads ?? []).flatMap((r) => r.line.slice(1).flatMap((b, i) => {
      const a = r.line[i]!, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
      return Array.from({ length: n + 1 }, (_, k): [number, number] => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]).filter(([x, z]) => x > x0 - 8 && x < x1 + 8 && z > z0 - 8 && z < z1 + 8);
    }));
    const free = clearance(data.fabric?.parts ?? [], data, fords), step = 4, n = Math.ceil(long / step), most = Math.min(0.42 * wide, 14);
    const shift = Array.from({ length: n + 1 }, (_, i) => {
      const s = from + i * step, near = Math.min(...[0, 0.5, 1].map((k) => (flat ? free(s, z0 + k * wide) : free(x0 + k * wide, s))));
      return smooth(6, 36, near) * most * (1.7 * (smooth(0.15, 0.85, noise2(s * 0.0105 + 3, 5)) - 0.5) + 0.5 * (noise2(s * 0.037, 11) - 0.5));
    });
    out.set(w.id, (at) => { const u = clamp((at - from) / step, 0, n - 1e-6), i = Math.floor(u); return shift[i]! + (shift[i + 1]! - shift[i]!) * (u - i); });
  }
  return out;
}

/** the scene as far as its shores need it */
export type ShoreScene = Partial<Pick<RoomScene, 'people' | 'items' | 'clutter'>> & { water?: LaidWater[] };

/** places along a side `len` long: close together near the scene's middle, far apart in the distance; `at(t)` the place at t 0..1 */
function along(len: number, at: (t: number) => [number, number]): number[] {
  const out = [0];
  for (let s = 0; s < len;) { const [x, z] = at(s / len); s += clamp(0.35 + 0.035 * Math.hypot(x, z), 0.35, 24); out.push(Math.min(1, s / len)); }
  return out;
}

/** The strips of a scene's open ground. */
export function shoresOf(parts: readonly FabricPart[], scene: ShoreScene = {}): Strip[] {
  const lands: Ground[] = parts.flatMap((p) => {
    if (p.kind !== 'box' || p.dress || p.tint !== undefined || !isSoil(p.material) || Math.min(p.size[0], p.size[2]) < 2) return [];
    const [c, s] = turned(p); return [{ x: p.at[0], z: p.at[2], hw: p.size[0] / 2, hd: p.size[2] / 2, c, s, top: p.at[1] + p.size[1], soil: p.material }];
  });
  if (!lands.length) return [];
  const free = clearance(parts, scene), rivers = (scene.water ?? []).filter((w) => w.kind === 'river'), strips: Strip[] = [];
  /** the ground that shows at a place, of what lies within a hand's breadth of `top` */
  const shows = (x: number, z: number, top: number): Ground | null => {
    let best: Ground | null = null;
    for (const g of lands) if (Math.abs(g.top - top) < 0.12 && within(g, x, z) && (!best || g.top > best.top || (g.top === best.top && g.hw * g.hd < best.hw * best.hd))) best = g;
    return best;
  };
  const wet = (x: number, z: number, top: number): Water | null =>
    rivers.find((w) => !w.laid && x > w.bounds[0] && x < w.bounds[1] && z > w.bounds[2] && z < w.bounds[3] && w.level < top + 0.02 && w.level > top - 1.6) ?? null;

  for (const g of lands) {
    /* round the rectangle: a place of its edge, the way out from it; a corner looks out three ways */
    const ring: { x: number; z: number; ox: number; oz: number }[] = [], small = Math.min(g.hw, g.hd) * 2;
    const put = (u: number, v: number, ou: number, ov: number): void => { const l = Math.hypot(ou, ov); ou /= l; ov /= l; ring.push({ x: g.x + u * g.c + v * g.s, z: g.z - u * g.s + v * g.c, ox: ou * g.c + ov * g.s, oz: -ou * g.s + ov * g.c }); };
    for (const [ax, az, bx, bz, ou, ov] of [[-1, -1, 1, -1, 0, -1], [1, -1, 1, 1, 1, 0], [1, 1, -1, 1, 0, 1], [-1, 1, -1, -1, -1, 0]] as const) {
      const at = (t: number): [number, number] => [(ax + (bx - ax) * t) * g.hw, (az + (bz - az) * t) * g.hd];
      const ts = along(Math.hypot((bx - ax) * g.hw, (bz - az) * g.hd), (t) => { const [u, v] = at(t); return [g.x + u * g.c + v * g.s, g.z - u * g.s + v * g.c]; });
      for (const t of ts) put(...at(t), ou, ov);
      put(bx * g.hw, bz * g.hd, ou + (bx - ax) * 0.5, ov + (bz - az) * 0.5);
    }
    const reach = ring.map((r): { out: number; water: Water | null; over: number; same?: boolean; hid?: boolean } => {
      const none = { out: 0, water: null, over: g.top }, qx = r.x + r.ox * 0.6, qz = r.z + r.oz * 0.6, ix = r.x - r.ox * 0.6, iz = r.z - r.oz * 0.6;
      if (shows(ix, iz, g.top) !== g) return { ...none, hid: true };
      const there = shows(qx, qz, g.top), room = (free(r.x, r.z) - 2.5) * 0.85;
      if (!there) {
        const w = wet(qx, qz, g.top);
        if (!w) return none;
        const far = Math.hypot(r.x, r.z), most = Math.min(14, 0.24 * Math.min(w.bounds[1] - w.bounds[0], w.bounds[3] - w.bounds[2]));
        /* bays and points a couple of times as long as the water is wide, and smaller ones along them */
        const f = 1 / clamp(1.4 * most / 0.24, 16, 42);
        const n = 0.56 * smooth(0.15, 0.85, noise2(r.x * f + 4.5, r.z * f + 0.5)) + 0.34 * noise2(r.x * 0.1, r.z * 0.1 + 9) + 0.1 * fine(r.x, r.z) * noise2(r.x * 0.43 + 2, r.z * 0.43);
        const broad = most > 13 ? 0.05 * Math.max(0, far - 120) * noise2(r.x * 0.0061 + 1, r.z * 0.0061 + 3) : 0;
        return { out: clamp(most * (0.12 + 1.05 * n) + Math.min(46, broad), 0, Math.max(0, room)), water: w, over: g.top };
      }
      if (there.soil === g.soil) return { ...none, same: true };
      const lies = within(there, ix, iz) && g.hw * g.hd < there.hw * there.hd;
      if (!lies && (within(there, ix, iz) || RANK[g.soil] < RANK[there.soil])) return none;
      const most = Math.min(Math.max(5, Math.min(10, 0.12 * small)), 0.3 * small), n = 0.3 * noise2(r.x * 0.06 + 7.5, r.z * 0.06 + 0.5) + 0.38 * noise2(r.x * 0.21 + 7, r.z * 0.21) + 0.32 * fine(r.x, r.z) * noise2(r.x * 0.83, r.z * 0.83 + 5);
      return { out: clamp(most * (0.08 + 1.1 * n), 0, Math.max(0, free(r.x, r.z) - 0.7)), water: null, over: Math.max(g.top, there.top) };
    });
    /* no strip ends in a wedge or a spike: from one place to the next it grows by no more than the way between them, from nought where
       another ground covers this one's edge or there is nothing to run into */
    const n = ring.length;
    for (let turn = 0; turn < 2; turn++) for (const way of [1, -1]) for (let i = 0; i < n; i++) {
      const k = way > 0 ? i : n - 1 - i, b = (k - way + n) % n;
      if (!reach[b]!.same) reach[k]!.out = Math.min(reach[k]!.out, reach[b]!.out + 0.8 * Math.hypot(ring[k]!.x - ring[b]!.x, ring[k]!.z - ring[b]!.z));
    }
    const strip = lay(ring.map((r, i) => ({ ...r, ...reach[i]!, top: g.top })), g.soil);
    if (strip) strips.push(strip);
  }
  return strips;
}

/** The parts as they are drawn: a level ground is cut away where another ground lies on it within a hand's breadth (sand spread on the
 *  earth, a centimetre up), or from afar the two would flicker through each other. */
export function undercut(parts: readonly FabricPart[], skip: (p: FabricPart) => boolean = () => false): FabricPart[] {
  const level = (p: FabricPart): boolean => p.kind === 'box' && !p.turn && !p.dress && isSoil(p.material) && !skip(p) && Math.min(p.size[0], p.size[2]) >= 2;
  return parts.flatMap((p) => {
    if (!level(p)) return [p];
    let left = [p];
    for (const q of parts) {
      if (q === p || !level(q) || q.size[0] * q.size[2] >= p.size[0] * p.size[2]) continue;
      const lift = q.at[1] + q.size[1] - p.at[1] - p.size[1];
      if (lift < -0.001 || lift > 0.05) continue;
      const [qx0, qx1, qz0, qz1] = [q.at[0] - q.size[0] / 2, q.at[0] + q.size[0] / 2, q.at[2] - q.size[2] / 2, q.at[2] + q.size[2] / 2];
      left = left.flatMap((r) => {
        const x0 = r.at[0] - r.size[0] / 2, x1 = x0 + r.size[0], z0 = r.at[2] - r.size[2] / 2, z1 = z0 + r.size[2];
        const a = Math.max(x0, qx0), b = Math.min(x1, qx1), c = Math.max(z0, qz0), d = Math.min(z1, qz1);
        if (b - a < 0.01 || d - c < 0.01) return [r];
        const piece = (u0: number, u1: number, v0: number, v1: number): FabricPart[] => (u1 - u0 < 0.01 || v1 - v0 < 0.01 ? [] : [{ ...r, at: [(u0 + u1) / 2, r.at[1], (v0 + v1) / 2], size: [u1 - u0, r.size[1], v1 - v0] }]);
        return [...piece(x0, x1, z0, c), ...piece(x0, x1, d, z1), ...piece(x0, a, c, d), ...piece(b, x1, c, d)];
      });
    }
    return left;
  });
}

interface Edge { x: number; z: number; ox: number; oz: number; out: number; water: Water | null; over: number; top: number; hid?: boolean }
/** the ground laid out from a closed edge, `out` metres at each of its places: down into the water with a wet rim, or thinly over its neighbour */
function lay(edge: Edge[], soil: Soil): Strip | null {
  if (!edge.some((e) => e.out > 0.05)) return null;
  const rows = [0, 0.12, 0.36, 0.62, 0.82, 1], pos: number[] = [], normal: number[] = [], colour: number[] = [];
  type P = { x: number; y: number; z: number; shade: readonly [number, number, number] };
  const grid = edge.map((e): P[] => rows.map((t): P => {
    const x = e.x + e.ox * e.out * t, z = e.z + e.oz * e.out * t, w = e.water, whole = smooth(0, 0.6, e.out);
    /* where the strip is nought it lies in the edge, and dips under whatever covers the edge there */
    if (e.hid) return { x, z, y: e.top - 0.06, shade: [1, 1, 1] };
    if (!w) return { x, z, y: t === 0 ? e.top : e.top + (e.over + 0.035 * (1 - 0.86 * t ** 3) - e.top) * whole, shade: [1, 1, 1] };
    /* the rim: the last yards before the water are wet, turf gives way to silt there */
    const rim = clamp((t - 0.4) / 0.4, 0, 1), damp = soil === 'sand' ? [0.52, 0.5, 0.48] : soil === 'grass' ? [0.92, 0.5, 0.5] : [0.55, 0.55, 0.55];
    const shade = damp.map((d) => 1 + (d - 1) * rim) as [number, number, number], lump = 0.03 * (noise2(x * 0.9, z * 0.9) - 0.5);
    /* a low swell before the water, as the floods leave it; where two grounds meet at the bank the lighter lies on top */
    const fall = e.top - w.level, k = clamp(t / 0.82, 0, 1);
    return { x, z, shade, y: t === 0 ? e.top : e.top - fall * (k * k * (3 - 2 * k)) + (t < 0.9 ? (0.012 + 0.012 * RANK[soil] + lump * k + 0.06 * Math.sin(Math.PI * Math.min(1, k * 1.05))) * whole : 0) - 0.5 * clamp((t - 0.82) / 0.18, 0, 1) };
  }));
  const put = (a: P, b: P, c: P): void => {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz);
    if (l < 1e-6) return;
    /* the strip is looked at from above, whichever way its edge runs */
    const flip = ny < 0; if (flip) { nx = -nx; ny = -ny; nz = -nz; }
    for (const p of flip ? [a, c, b] : [a, b, c]) { pos.push(p.x, p.y, p.z); normal.push(nx / l, ny / l, nz / l); colour.push(...p.shade); }
  };
  const n = edge.length;
  for (let i = 0; i < n; i++) {
    const a = grid[i]!, b = grid[(i + 1) % n]!;
    if (edge[i]!.out < 0.02 && edge[(i + 1) % n]!.out < 0.02) continue;
    for (let j = 0; j + 1 < rows.length; j++) { put(a[j]!, b[j]!, a[j + 1]!); put(b[j]!, b[j + 1]!, a[j + 1]!); }
  }
  return pos.length ? { material: soil, geometry: sheet(pos, normal, colour), out: Math.max(...edge.map((e) => e.out)) } : null;
}
