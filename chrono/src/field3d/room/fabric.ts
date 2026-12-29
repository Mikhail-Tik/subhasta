/* field3d/room/fabric.ts — a scene's building and ground from its data (types/sandbox.ts Fabric): every part a primitive in local
   metres; the parts of one material merged into one mesh, so a whole laboratory and its yard cost a dozen draws. The surface is the
   material's own painted texture (textures.ts: albedo, roughness, normal; UVs projected in world metres, so a brick is a brick's size
   on every wall), broken up by a deterministic grain and the ground's splash in the vertex colour. Until the painted texture arrives
   from its worker the material shows its plain colour. Windows show the scene's own view outside (a sky, a skyline, a river) by the
   direction one looks through them, so the panes do not read as grey cards. Nothing is fetched during a show. */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brushed } from './brush';
import type { Fabric, FabricPart, Material, RoomScene } from '../../types/sandbox';
import { RELIEF, TILE } from './textures';
import { expandArchitecture, LIT_GLOW, type Piece } from './architecture';
import { separateTops } from './layers';
import { requestSurface, texturesOf } from './surfaces';
import { buildFeatures } from './baroque';
import { buildCountry, CROWN_GLSL, takeLand } from './country';
import { buildSkyfire, takeFires } from './skyfire';
import { FAIR } from './atmosphere';
import { WET_NOISE, WET_ROUGH, WET_SHINE, wetSurface } from './weather';
import { VIEW_GLSL, VIEW_KIND, viewSeason, type ViewKind, type ViewSeason } from './windowview';
import { shoresOf, undercut } from './shore';
import { surfaced } from './water';
import { apronOf, brimsOf, notePlan, plateauGeometry, straw, SWARD_GLSL, treadsOf, TRODDEN_GLSL } from './land';

/** Colour, roughness and metalness of each material, read as 18th–19th-century surfaces: lime plaster, red brick, larch, iron. */
export const MATERIALS: Record<Material, { color: number; rough: number; metal: number; grain: number }> = {
  plaster: { color: 0xd9cfbd, rough: 0.93, metal: 0, grain: 0.06 },
  brick: { color: 0x9a4f36, rough: 0.9, metal: 0, grain: 0.14 },
  timber: { color: 0x6b4a2e, rough: 0.82, metal: 0, grain: 0.16 },
  board: { color: 0x8a6a48, rough: 0.78, metal: 0, grain: 0.12 },
  iron: { color: 0x2d2c2a, rough: 0.6, metal: 0.7, grain: 0.05 },
  copper: { color: 0xa6623a, rough: 0.45, metal: 0.85, grain: 0.06 },
  glass: { color: 0xbfd4d8, rough: 0.08, metal: 0, grain: 0 },
  stone: { color: 0x8d8a82, rough: 0.95, metal: 0, grain: 0.1 },
  snow: { color: 0xeef2f6, rough: 0.97, metal: 0, grain: 0.03 },
  roof: { color: 0x4d5a55, rough: 0.7, metal: 0.3, grain: 0.08 },
  cobble: { color: 0x6e6a63, rough: 0.96, metal: 0, grain: 0.18 },
  earth: { color: 0x5b4c3b, rough: 1, metal: 0, grain: 0.12 },
  cloth: { color: 0x5a3b33, rough: 0.98, metal: 0, grain: 0.05 },
  paper: { color: 0xe9dfc8, rough: 0.9, metal: 0, grain: 0.04 },
  water: { color: 0x34474f, rough: 0.12, metal: 0.1, grain: 0.02 },
  gilt: { color: 0xc9a04a, rough: 0.32, metal: 1, grain: 0.04 },
  ice: { color: 0xc9dbe4, rough: 0.35, metal: 0, grain: 0.05 },
  tuff: { color: 0xa86e5e, rough: 0.96, metal: 0, grain: 0.08 },
  mudbrick: { color: 0x9c7a58, rough: 0.97, metal: 0, grain: 0.1 },
  marble: { color: 0xe6e2da, rough: 0.35, metal: 0, grain: 0.03 },
  travertine: { color: 0xd6c6a4, rough: 0.82, metal: 0, grain: 0.06 },
  wallpaper: { color: 0x7a2228, rough: 0.7, metal: 0, grain: 0.02 },
  /* 2.21: the quiet wallpapers of a town house (textures.ts): the colour is the scene's tint */
  'paper-stripe': { color: 0xb0a890, rough: 0.7, metal: 0, grain: 0.01 }, 'paper-emboss': { color: 0xb0a890, rough: 0.7, metal: 0, grain: 0.01 },
  'paper-sprig': { color: 0xd6d4ca, rough: 0.76, metal: 0, grain: 0.01 }, 'paper-vase': { color: 0x96826a, rough: 0.74, metal: 0, grain: 0.01 },
  parquet: { color: 0x9a6a3c, rough: 0.55, metal: 0, grain: 0.06 },
  oak: { color: 0x5e4029, rough: 0.6, metal: 0, grain: 0.08 },
  fresco: { color: 0xd8cbb0, rough: 0.88, metal: 0, grain: 0.04 },
  bronze: { color: 0x9a7444, rough: 0.4, metal: 0.9, grain: 0.05 },
  grass: { color: 0x56683a, rough: 0.95, metal: 0, grain: 0.12 },
  tile: { color: 0xa25536, rough: 0.8, metal: 0, grain: 0.1 },
  log: { color: 0x6f5638, rough: 0.88, metal: 0, grain: 0.16 },
  shingle: { color: 0x7a6e5e, rough: 0.86, metal: 0, grain: 0.14 },
  thatch: { color: 0xa08a58, rough: 1, metal: 0, grain: 0.16 },
  books: { color: 0x5a3a2a, rough: 0.75, metal: 0, grain: 0.04 },
  limestone: { color: 0xe2d9c4, rough: 0.88, metal: 0, grain: 0.05 },
  sand: { color: 0xcdb78f, rough: 1, metal: 0, grain: 0.06 },
  /* the Baroque garden: clipped box and yew, the raked gravel of the walks */
  foliage: { color: 0x3c5230, rough: 0.92, metal: 0, grain: 0.16 },
  gravel: { color: 0xb3a587, rough: 0.98, metal: 0, grain: 0.12 },
};

/** The kit's geometry carries its own tint in the vertex colour; here the material (its colour or its painted texture) carries the
 *  hue, so the tint becomes a multiplier about the material's colour, and the surface gets UVs in world metres like every part. */
function asPart(g: THREE.BufferGeometry, name: Material): THREE.BufferGeometry {
  let geo = g.index ? g.toNonIndexed() : g;
  if (geo !== g) g.dispose();
  const c = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (c) {
    const base = new THREE.Color(MATERIALS[name].color);
    const lift = (v: number, b: number) => Math.min(1.6, v / Math.max(0.04, b));
    for (let i = 0; i < c.count; i++) c.setXYZ(i, lift(c.getX(i), base.r), lift(c.getY(i), base.g), lift(c.getZ(i), base.b));
  } else geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count * 3).fill(1), 3));
  if (!geo.getAttribute('glow')) geo.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count), 1));
  if (!geo.getAttribute('uv')) boxUv(geo, TILE[name] ?? 1);
  for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color', 'glow'].includes(k)) geo.deleteAttribute(k);
  return geo;
}

/** A hash of a point: the same grain on every run and every device. */
const grain = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

/** Triangles turned to face out of a convex solid whose inside holds (cx, cy, cz); flat normals. */
function convex(p: number[], cx: number, cy: number, cz: number): THREE.BufferGeometry {
  for (let t = 0; t < p.length; t += 9) {
    const ax = p[t + 3]! - p[t]!, ay = p[t + 4]! - p[t + 1]!, az = p[t + 5]! - p[t + 2]!;
    const bx = p[t + 6]! - p[t]!, by = p[t + 7]! - p[t + 1]!, bz = p[t + 8]! - p[t + 2]!;
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const mx = (p[t]! + p[t + 3]! + p[t + 6]!) / 3 - cx, my = (p[t + 1]! + p[t + 4]! + p[t + 7]!) / 3 - cy, mz = (p[t + 2]! + p[t + 5]! + p[t + 8]!) / 3 - cz;
    if (nx * mx + ny * my + nz * mz < 0) for (let k = 0; k < 3; k++) { const a = p[t + 3 + k]!; p[t + 3 + k] = p[t + 6 + k]!; p[t + 6 + k] = a; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

function gableGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  /* a pitched roof along z: ridge at the top, eaves at the two long sides, closed below (the eaves seen from the street) */
  const x = w / 2, z = d / 2;
  return convex([
    -x, 0, -z, x, 0, -z, 0, h, -z,  // front gable
    x, 0, z, -x, 0, z, 0, h, z,     // back gable
    -x, 0, z, -x, 0, -z, 0, h, -z, -x, 0, z, 0, h, -z, 0, h, z, // left slope
    x, 0, -z, x, 0, z, 0, h, z, x, 0, -z, 0, h, z, 0, h, -z,     // right slope
    -x, 0, -z, x, 0, -z, x, 0, z, -x, 0, -z, x, 0, z, -x, 0, z,  // soffit
  ], 0, h / 3, 0);
}

function hipGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  /* a hip roof: the ridge along z, shortened by half the span at each end (slopes at the same pitch all round) */
  const x = w / 2, z = d / 2, r = Math.max(0, z - x);
  return convex([
    -x, 0, -z, x, 0, -z, 0, h, -r,
    x, 0, z, -x, 0, z, 0, h, r,
    -x, 0, z, -x, 0, -z, 0, h, -r, -x, 0, z, 0, h, -r, 0, h, r,
    x, 0, -z, x, 0, z, 0, h, r, x, 0, -z, 0, h, r, 0, h, -r,
    -x, 0, -z, x, 0, -z, x, 0, z, -x, 0, -z, x, 0, z, -x, 0, z,
  ], 0, h / 3, 0);
}

/** A hill with a smooth crown: a disc of rings, its height a cosine of the distance from the centre, a gentle unevenness on it. */
function moundGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  /* on a heap a man can look down on, creases running to the middle read as the cut of a pie: its crown is quite smooth. A hill keeps
     its form, for what stands on it (moundAt, land.ts) */
  const small = w < 30 && d < 30;
  const rings = 12, seg = 32, p: number[] = [0, h, 0], idx: number[] = [];
  for (let i = 1; i <= rings; i++) {
    const r = i / rings;
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const uneven = small ? r * Math.sin(Math.PI * r) : Math.sin(Math.PI * r);
      const lump = 1 + 0.07 * Math.sin(3 * a + 1.3) * uneven + 0.04 * Math.sin(7 * a + 0.4) * uneven;
      p.push((Math.cos(a) * r * w) / 2, h * lump * (0.5 + 0.5 * Math.cos(Math.PI * r)), (Math.sin(a) * r * d) / 2);
    }
  }
  for (let j = 0; j < seg; j++) idx.push(0, 1 + ((j + 1) % seg), 1 + j);
  for (let i = 1; i < rings; i++) for (let j = 0; j < seg; j++) {
    const a = 1 + (i - 1) * seg + j, b = 1 + (i - 1) * seg + ((j + 1) % seg), c = a + seg, e = b + seg;
    idx.push(a, b, c, b, e, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The shape of a primitive before its place: built about its centre, turned by its own pitch and roll, set on its base. Shapes
 *  repeat (a colonnade's drums, a façade's windows), so each is built once and kept: positions and normals, non-indexed. */
const shapes = new Map<string, { pos: Float32Array; nor: Float32Array }>();
/** a block of turf or earth many metres high and wide is a hill of the country, not a thing with walls */
const isLand = (p: FabricPart): boolean => p.kind === 'box' && (p.material === 'grass' || p.material === 'earth') && p.size[1] > 8 && Math.min(p.size[0], p.size[2]) > 60;
/* Березина, Богданович, т. 3, с. 254 (berezina-1812.ts). Допущение — изломы кромок.
   The loose pieces are individually turned, unlike the continuous sheets of frozen ground. */
const isFloe = (p: FabricPart) => p.kind === 'box' && p.material === 'ice' && p.turn !== undefined;
function floeGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const p: number[] = [], n = 11;
  const edge = Array.from({ length: n }, (_, i) => {
    const a = (i + 0.4 * grain(w, i, d)) * 2 * Math.PI / n;
    const r = 0.34 + 0.16 * grain(d, i, w);
    const x = w * r * Math.cos(a), z = d * r * Math.sin(a);
    const chip = 0.82 + 0.16 * grain(x, 1, z);
    return { foot: [x, -h / 2, z], rim: [x, h * (0.05 + 0.18 * grain(x, 2, z)), z],
      top: [x * chip, h * (0.32 + 0.18 * grain(x, 3, z)), z * chip] };
  });
  for (let i = 0; i < n; i++) {
    const a = edge[i]!, b = edge[(i + 1) % n]!;
    p.push(0, h / 2, 0, ...a.top, ...b.top, 0, -h / 2, 0, ...b.foot, ...a.foot);
    p.push(...a.top, ...b.top, ...b.rim, ...b.rim, ...a.rim, ...a.top);
    p.push(...a.rim, ...b.rim, ...b.foot, ...b.foot, ...a.foot, ...a.rim);
  }
  return convex(p, 0, 0, 0);
}

function shapeOf(part: FabricPart): { pos: Float32Array; nor: Float32Array } {
  const pc = part as Piece, [w, h, d] = part.size;
  const key = `${part.kind}|${w}|${h}|${d}|${pc.seg ?? ''}|${pc.taper ?? ''}|${pc.half ? 1 : ''}|${pc.open ? 1 : ''}|${pc.hip ? 1 : ''}|${pc.pitch ?? ''}|${pc.roll ?? ''}|${isLand(part) ? 'land' : isFloe(part) ? 'floe' : ''}|${part.words ?? ''}|${part.bold ?? ''}|${part.soiled ? 1 : ''}`;
  const hit = shapes.get(key);
  if (hit) return hit;
  /* a broad thin disc (a turning stage) is looked at along its rim: it gets a round one */
  const seg = pc.seg ?? (part.kind === 'cylinder' && h < 0.2 && w > 3 ? 96 : 20);
  let g: THREE.BufferGeometry;
  switch (part.kind) {
    case 'gable': g = (pc.hip ? hipGeometry(w, h, d) : gableGeometry(w, h, d)).translate(0, -h / 2, 0); break;
    case 'cylinder': g = new THREE.CylinderGeometry((w / 2) * (pc.taper ?? 1), w / 2, h, seg, 1, !!pc.open, pc.half ? Math.PI / 2 : 0, pc.half ? Math.PI : Math.PI * 2); break;
    case 'cone': g = new THREE.ConeGeometry(w / 2, h, seg, 1); break;
    case 'pyramid': g = new THREE.ConeGeometry(Math.SQRT1_2, h, 4, 1).rotateY(Math.PI / 4).scale(w, 1, d); break;
    case 'dome': g = new THREE.SphereGeometry(w / 2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, (2 * h) / w, d / w).translate(0, -h / 2, 0); break;
    case 'lettering': { const { pos, nor } = brushed(part.words ?? '', w, h, part.bold, w + h); g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.translate(0, -h / 2, 0); break; }
    case 'mound': g = moundGeometry(w, h, d).translate(0, -h / 2, 0); break;
    default: g = isFloe(part) ? floeGeometry(w, h, d) : isLand(part) ? plateauGeometry(w, h, d) : part.soiled ? new THREE.BoxGeometry(w, h, d, ...([w, h, d].map((l) => Math.max(1, Math.min(48, Math.ceil(l / 0.16)))) as [number, number, number])) : new THREE.BoxGeometry(w, h, d);
  }
  const flat = g.index ? g.toNonIndexed() : g;
  if (pc.pitch) flat.rotateX((pc.pitch * Math.PI) / 180);
  if (pc.roll) flat.rotateZ((pc.roll * Math.PI) / 180);
  flat.translate(0, h / 2, 0);
  if (!flat.getAttribute('normal')) flat.computeVertexNormals();
  const shape = { pos: flat.getAttribute('position').array as Float32Array, nor: flat.getAttribute('normal').array as Float32Array };
  g.dispose(); flat.dispose();
  if (shapes.size > 4096) shapes.clear();
  shapes.set(key, shape);
  return shape;
}

/* R-17: hidden faces. Two boxes laid against each other — the courses of a wall, a wall run up to the face of another, a lintel on its
   jambs — each keep the face they touch with. Those faces lie at the very depth of the wall's own face along the seam, and the depth
   test cannot tell them apart there: some of their pixels come out in front, a dotted hairline in their own light down every seam
   (the stripes over the doors of the Ipatiev house, R-16). A face of a plain, unturned, opaque box that another such box covers face
   to face is not drawn; where it is covered only in part, only the rest of it is drawn, cut in rectangles. Nothing that can be seen
   is taken away: only what lies inside the masonry. */
type Rect = [number, number, number, number];
/** a face of an axis-aligned box: the axis of its normal (0 x, 1 y, 2 z), its side, the plane's coordinate, and its rectangle in
 *  the other two axes (in the order of the axes: x faces are (y, z), y faces (x, z), z faces (x, y)) */
interface Face { axis: 0 | 1 | 2; side: 1 | -1; at: number; rect: Rect; part: number }
const SEE_THROUGH: ReadonlySet<Material> = new Set(['glass', 'water', 'ice']);
const plainBox = (p: FabricPart): boolean => {
  const pc = p as Piece;
  return p.kind === 'box' && !p.dress && !((p.turn ?? 0) % 360) && !pc.roll && !pc.pitch && !SEE_THROUGH.has(p.material) && !isLand(p) && p.size.every((v) => v > 0);
};
const facesOf = (p: FabricPart, i: number): Face[] => {
  const [w, h, d] = p.size, [x, y, z] = p.at, X: [number, number] = [x - w / 2, x + w / 2], Y: [number, number] = [y, y + h], Z: [number, number] = [z - d / 2, z + d / 2];
  return [
    { axis: 0, side: -1, at: X[0], rect: [Y[0], Y[1], Z[0], Z[1]], part: i }, { axis: 0, side: 1, at: X[1], rect: [Y[0], Y[1], Z[0], Z[1]], part: i },
    { axis: 1, side: -1, at: Y[0], rect: [X[0], X[1], Z[0], Z[1]], part: i }, { axis: 1, side: 1, at: Y[1], rect: [X[0], X[1], Z[0], Z[1]], part: i },
    { axis: 2, side: -1, at: Z[0], rect: [X[0], X[1], Y[0], Y[1]], part: i }, { axis: 2, side: 1, at: Z[1], rect: [X[0], X[1], Y[0], Y[1]], part: i },
  ];
};
const EPS = 1e-4;
/** what is left of a rectangle when the rectangles over it are taken out, as rectangles (a grid on their edges, merged along rows) */
function uncovered(r: Rect, over: Rect[]): Rect[] {
  const us = [...new Set([r[0], r[1], ...over.flatMap((o) => [o[0], o[1]]).filter((u) => u > r[0] + EPS && u < r[1] - EPS)])].sort((a, b) => a - b);
  const vs = [...new Set([r[2], r[3], ...over.flatMap((o) => [o[2], o[3]]).filter((v) => v > r[2] + EPS && v < r[3] - EPS)])].sort((a, b) => a - b);
  const out: Rect[] = [];
  /* the runs of the row below, by their ends along u: a run that goes on unchanged into this row grows upwards instead of starting anew */
  let below = new Map<string, Rect>();
  for (let j = 0; j + 1 < vs.length; j++) {
    const vm = (vs[j]! + vs[j + 1]!) / 2, row = new Map<string, Rect>();
    let run: [number, number] | null = null;
    const end = () => {
      if (!run) return;
      const key = `${run[0]}|${run[1]}`, up = below.get(key);
      if (up) { up[3] = vs[j + 1]!; row.set(key, up); } else { const r: Rect = [run[0], run[1], vs[j]!, vs[j + 1]!]; out.push(r); row.set(key, r); }
      run = null;
    };
    for (let i = 0; i + 1 < us.length; i++) {
      const um = (us[i]! + us[i + 1]!) / 2, hid = over.some((o) => um > o[0] && um < o[1] && vm > o[2] && vm < o[3]);
      if (hid) { end(); continue; }
      if (run) run[1] = us[i + 1]!; else run = [us[i]!, us[i + 1]!];
    }
    end();
    below = row;
  }
  return out;
}
/** For each plain box with a face hidden in whole or in part: the rectangles of its faces left to draw, face by face (six lists). */
export function hiddenFaces(parts: readonly FabricPart[]): Map<number, Rect[][]> {
  const planes = new Map<string, Face[]>();
  parts.forEach((p, i) => {
    if (!plainBox(p)) return;
    for (const f of facesOf(p, i)) { const key = `${f.axis}|${Math.round(f.at / EPS)}`; const l = planes.get(key) ?? []; l.push(f); planes.set(key, l); }
  });
  const out = new Map<number, Rect[][]>();
  for (const list of planes.values()) {
    if (list.length < 2) continue;
    for (const f of list) {
      const over: Rect[] = [];
      for (const g of list) {
        if (g.side === f.side || g.part === f.part || Math.abs(g.at - f.at) > EPS) continue;
        const o: Rect = [Math.max(f.rect[0], g.rect[0]), Math.min(f.rect[1], g.rect[1]), Math.max(f.rect[2], g.rect[2]), Math.min(f.rect[3], g.rect[3])];
        if (o[1] - o[0] > EPS && o[3] - o[2] > EPS) over.push(o);
      }
      if (!over.length) continue;
      const faces = out.get(f.part) ?? facesOf(parts[f.part]!, f.part).map((e) => [e.rect]);
      faces[f.axis * 2 + (f.side > 0 ? 1 : 0)] = uncovered(f.rect, over);
      out.set(f.part, faces);
    }
  }
  return out;
}
/** the triangles of a box's faces cut to the rectangles left of them (world positions, outward normals, counter-clockwise outside) */
function cutBox(part: FabricPart, faces: Rect[][]): { pos: Float32Array; nor: Float32Array } {
  const pos: number[] = [], nor: number[] = [];
  const [w, , d] = part.size, [x, y, z] = part.at, h = part.size[1];
  const at = [[x - w / 2, x + w / 2], [y, y + h], [z - d / 2, z + d / 2]] as const;
  faces.forEach((rects, k) => {
    const axis = Math.floor(k / 2) as 0 | 1 | 2, side = k % 2 ? 1 : -1, c = at[axis][side > 0 ? 1 : 0];
    /* the face's two other axes, in the order the rectangle gives them */
    const [ua, va] = axis === 0 ? [1, 2] : axis === 1 ? [0, 2] : [0, 1];
    const n = [0, 0, 0]; n[axis] = side;
    for (const [u0, u1, v0, v1] of rects) {
      const corner = (u: number, v: number) => { const q = [0, 0, 0]; q[axis] = c; q[ua] = u; q[va] = v; return q; };
      let quad = [corner(u0, v0), corner(u1, v0), corner(u1, v1), corner(u0, v1)];
      /* wind it to face its normal: (b − a) × (c − a) · n > 0 */
      const [a0, b0, c0] = quad as [number[], number[], number[]];
      const e1 = [b0[0]! - a0[0]!, b0[1]! - a0[1]!, b0[2]! - a0[2]!], e2 = [c0[0]! - a0[0]!, c0[1]! - a0[1]!, c0[2]! - a0[2]!];
      const cr = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
      if (cr[0]! * n[0]! + cr[1]! * n[1]! + cr[2]! * n[2]! < 0) quad = [quad[0]!, quad[3]!, quad[2]!, quad[1]!];
      for (const q of [quad[0]!, quad[1]!, quad[2]!, quad[0]!, quad[2]!, quad[3]!]) { pos.push(...q); nor.push(...n); }
    }
  });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor) };
}

/** The geometry of one primitive in the scene: its shape turned about y and moved to its place, with UVs in metres, the vertex
 *  colour and the glow. `faces`: what is left to draw of a plain box's faces where others hide them (hiddenFaces). */
export function partGeometry(part: FabricPart, faces?: Rect[][]): THREE.BufferGeometry {
  const h = part.size[1], [ox, oy] = part.at;
  let pos: Float32Array, nor: Float32Array, local: { pos: ArrayLike<number>; nor: ArrayLike<number> };
  if (faces) {
    ({ pos, nor } = cutBox(part, faces));
    /* a cut box is never turned: its own frame is the world's, moved to the part's foot */
    const lp = new Float32Array(pos.length), oz = part.at[2];
    for (let i = 0; i < pos.length; i += 3) { lp[i] = pos[i]! - ox; lp[i + 1] = pos[i + 1]! - oy; lp[i + 2] = pos[i + 2]! - oz; }
    local = { pos: lp, nor };
  } else {
    const shape = shapeOf(part), n0 = shape.pos.length / 3, oz = part.at[2];
    local = shape;
    const a = ((part.turn ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    pos = new Float32Array(n0 * 3); nor = new Float32Array(n0 * 3);
    for (let i = 0; i < n0 * 3; i += 3) {
      const x = shape.pos[i]!, z = shape.pos[i + 2]!, nx = shape.nor[i]!, nz = shape.nor[i + 2]!;
      pos[i] = ox + c * x + s * z; pos[i + 1] = oy + shape.pos[i + 1]!; pos[i + 2] = oz - s * x + c * z;
      nor[i] = c * nx + s * nz; nor[i + 1] = shape.nor[i + 1]!; nor[i + 2] = -s * nx + c * nz;
    }
  }
  const n = pos.length / 3;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  boxUv(g, TILE[part.material] ?? 1, (part as Piece).vOff ?? 0);
  grainUv(g, part, local.pos, local.nor);
  /* the grain: lime and brick are never one flat colour; the wash of a painted wall; the foot of a wall that stands on the ground
     darker where the earth meets it (a contact shadow and the splash of the ground). The colour of the material itself is the
     material's (its plain colour or its painted texture): the vertex carries only this modulation. */
  const m = MATERIALS[part.material], colors = new Float32Array(n * 3), wash = washOf(part);
  const floe = isFloe(part);
  const grounded = oy < 0.5 && part.kind !== 'mound' && h > 0.25 && !UNSHADED.has(part.material);
  for (let i = 0; i < n * 3; i += 3) {
    const x = pos[i]!, y = pos[i + 1]!, z = pos[i + 2]!;
    if (part.soiled) {
      const [r, gr, b] = soil(x, y, z, (y - oy) / h, part.soiled);
      colors[i] = r * wash[0]; colors[i + 1] = gr * wash[1]; colors[i + 2] = b * wash[2];
      continue;
    }
    const k = 1 - m.grain * 0.6 * grain(Math.floor(x * 1.3), Math.floor(y * 1.3), Math.floor(z * 1.3));
    const t = grounded ? Math.min(1, Math.max(0, (y - oy) / 0.6)) : 1;
    /* The thinner, wet edge lets the darker river show through. */
    const wet = floe ? 0.58 + 0.42 * Math.min(1, (y - oy) / h) : 1;
    const v = wet * k * (grounded ? 0.7 + 0.3 * t * t * (3 - 2 * t) : 1);
    colors[i] = v * wash[0]; colors[i + 1] = v * wash[1]; colors[i + 2] = v * wash[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const glow = new Float32Array(n).fill(part.glow ?? 0);
  /* a lit pane: the candle stands low behind it, so the light goes down from the sill to the head */
  if (part.material === 'glass' && part.glow === LIT_GLOW) {
    const y = g.getAttribute('position'); g.computeBoundingBox(); const { min, max } = g.boundingBox!;
    for (let i = 0; i < n; i++) glow[i] = LIT_GLOW + 0.025 - 0.05 * ((y.getY(i) - min.y) / Math.max(1e-3, max.y - min.y));
  }
  g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
  return g;
}

/** Materials whose foot is not darkened: they are the ground, or light itself. */
const UNSHADED: ReadonlySet<Material> = new Set(['snow', 'glass', 'grass', 'earth', 'sand', 'water', 'ice']);
/** The wash of a tinted part: the tint over the material's own colour (linear), so the surface reads as the tint, its texture kept. */
export function washOf(part: FabricPart): [number, number, number] {
  if (part.tint === undefined) return [1, 1, 1];
  const t = new THREE.Color(part.tint), m = new THREE.Color(MATERIALS[part.material].color);
  /* a light tint over a dark material (a cream tent over the cloth's madder, a pale board) needs a large lift: held at 4 it came out
     pink or grey; the vertex colour is a float and carries the whole ratio */
  const q = (a: number, b: number) => Math.min(32, a / Math.max(0.02, b));
  return [q(t.r, m.r), q(t.g, m.g), q(t.b, m.b)];
}

/** Smooth noise of a place, 0..1. */
function cloud(x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t: number): number => t * t * (3 - 2 * t), a = s(x - X), b = s(y - Y), c = s(z - Z);
  const at = (i: number, j: number, k: number): number => { const v = Math.sin((X + i) * 127.1 + (Y + j) * 311.7 + (Z + k) * 74.7) * 43758.5453; return v - Math.floor(v); };
  const row = (j: number, k: number): number => at(0, j, k) * (1 - a) + at(1, j, k) * a, layer = (k: number): number => row(0, k) * (1 - b) + row(1, k) * b;
  return layer(0) * (1 - c) + layer(1) * c;
}
/** 2.22: what the years leave on a wall: the smoke of lamps and pipes under the ceiling, patches of damp and grease, thin runs of wet. */
function soil(x: number, y: number, z: number, up: number, k: number): [number, number, number] {
  const patch = 0.62 * cloud(x * 1.1, y * 1.1, z * 1.1) + 0.38 * cloud(x * 3.3 + 9, y * 2.7, z * 3.3), run = cloud(x * 6.5, y * 0.55, z * 6.5);
  const smoke = Math.max(0, up - 0.55 + 0.3 * (patch - 0.5)) / 0.45, damp = Math.max(0, patch - 0.5) * 2, wet = Math.max(0, run - 0.68) * 1.6;
  const v = 1 - k * Math.min(0.88, 0.55 * smoke * smoke + 0.72 * damp + 0.45 * wet);
  return [v, v * (1 - 0.05 * k * damp), v * (1 - 0.16 * k * (damp + smoke * 0.4))];
}
/** H-19: a leg, a post, a rail, a shelf is sawn along the grain: on a piece of wood much longer than it is thick the painted fibres run its length,
 *  whichever way it stands, and no two pieces show the same cut. Walls, floors and decks keep the courses of boxUv. */
const SAWN: ReadonlySet<Material> = new Set(['timber', 'oak', 'board']);
function grainUv(g: THREE.BufferGeometry, part: FabricPart, pos: ArrayLike<number>, nor: ArrayLike<number>): void {
  if (!SAWN.has(part.material) || (part.kind !== 'box' && part.kind !== 'cylinder') || part.roll || (part as Piece).pitch) return;
  const size = part.size, long = size.indexOf(Math.max(...size)), rest = [0, 1, 2].filter((k) => k !== long), thick = Math.max(size[rest[0]!]!, size[rest[1]!]!);
  if (thick > 0.6 || size[long]! < 1.6 * thick) return;
  const uv = g.getAttribute('uv') as THREE.BufferAttribute, tile = TILE[part.material] ?? 1, off = Math.abs(Math.sin(part.at[0] * 12.9 + part.at[1] * 37.1 + part.at[2] * 78.2)) * 7;
  for (let t = 0; t < uv.count; t += 3) {
    const n = [0, 1, 2].map((k) => Math.abs(nor[t * 3 + k]! + nor[t * 3 + 3 + k]! + nor[t * 3 + 6 + k]!)), face = n.indexOf(Math.max(...n));
    /* the end of the piece keeps its own mapping: the cut across the fibres */
    if (face === long) continue;
    const across = rest.find((k) => k !== face)!;
    for (let k = 0; k < 3; k++) { const i = (t + k) * 3; uv.setXY(t + k, (pos[i + long]! + off) / tile, (pos[i + across]! + off * 0.37 + (face === rest[0] ? 0.21 : 0)) / tile); }
  }
}

/** UVs by the face's direction, in metres over the tile: walls read their courses level, floors and roofs from above; the sign
 *  follows the face so that the relief of the normal map is lit the same way on every side. */
export function boxUv(g: THREE.BufferGeometry, tile: number, vOff = 0) {
  const pos = g.getAttribute('position').array, nor = g.getAttribute('normal').array, n = pos.length / 3, uv = new Float32Array(n * 2);
  for (let t = 0; t < n; t += 3) {
    /* one direction a triangle, from its mean normal */
    const j = t * 3;
    const nx = nor[j]! + nor[j + 3]! + nor[j + 6]!, ny = nor[j + 1]! + nor[j + 4]! + nor[j + 7]!, nz = nor[j + 2]! + nor[j + 5]! + nor[j + 8]!;
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    for (let k = 0; k < 3; k++) {
      const x = pos[j + k * 3]!, y = pos[j + k * 3 + 1]! + vOff, z = pos[j + k * 3 + 2]!;
      let u: number, v: number;
      if (ay >= ax && ay >= az) { u = x; v = ny > 0 ? -z : z; }
      else if (ax >= az) { u = nx > 0 ? -z : z; v = y; }
      else { u = nz > 0 ? x : -x; v = y; }
      uv[(t + k) * 2] = u / tile; uv[(t + k) * 2 + 1] = v / tile;
    }
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}

export interface BuiltFabric {
  group: THREE.Group;
  /** the materials whose panes and mouths give light; set each frame from the sky and the fire */
  setLight(sky: number, fire: number): void;
  /** B-59: how much the sun shines on the skyline's gilding (0 at night or under cloud, 1 in a clear sun), by the scene's light */
  setGilt?(k: number): void;
  /** the colours of the sky seen through the panes (overhead, the horizon on the sun's side and away from it), the sun, and whether
   *  the eye is inside */
  setView(top: THREE.Color, low: THREE.Color, inside: boolean, sun?: THREE.Vector3, anti?: THREE.Color): void;
  /** paint the surfaces at a size (pixels a side); each arrives on its own, the largest first */
  paint(size: number): void;
  /** how many painted surfaces are on (for the checks that wait for the finished frame) */
  readonly painted: number;
  /** each frame: the near/far detail by the eye's distance, the water's time (seconds), the haze of the skyline */
  update(eye: THREE.Vector3, seconds: number, haze: THREE.Color): void;
  /** moving water: the scene must be drawn every frame */
  readonly animated: boolean;
  /** what the sun's shadow has to cover (the buildings and the garden's tall things), or null for the default */
  readonly shadowBox: THREE.Box3 | null;
  dispose(): void;
}

/** What the rain wets (weather.ts): the ground, with pools in its hollows, and the roofs, which shed it. */
const POOLS = new Set<Material>(['earth', 'sand', 'gravel', 'cobble']), SHEDS = new Set<Material>(['grass', 'roof', 'tile', 'shingle', 'thatch']);
/** The materials a wide scene lies on: read so that no tile repeats from the air (see GROUND_MAP). */
const GROUND = new Set<Material>(['grass', 'earth', 'sand', 'snow', 'gravel']);
const GROUND_NOISE = /* glsl */ `
float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(gHash(i), gHash(i + vec2(1., 0.)), f.x), mix(gHash(i + vec2(0., 1.)), gHash(i + vec2(1., 1.)), f.x), f.y);
}`;
const GROUND_MAP = /* glsl */ `
#ifdef USE_MAP
  vec4 g1 = texture2D(map, vMapUv);
  vec4 g2 = texture2D(map, vMapUv * .29 + vec2(.43, .17));
  vec3 gMean = texture2D(map, vMapUv, 14.).rgb;
  float gFar = smoothstep(10., 110., length(vGroundP - cameraPosition));
  vec3 gTex = mix(mix(g1.rgb, g2.rgb, .4), gMean, .85 * gFar);
  float gMacro = .55 * gNoise(vGroundP.xz * .017) + .3 * gNoise(vGroundP.xz * .052 + 7.3) + .15 * gNoise(vGroundP.xz * .19 + 3.1);
  gTex *= .82 + .34 * gMacro;
  #ifdef GROUND_GRASS
    /* drier, yellower ground in broad patches; a deeper green in the hollows */
    gTex *= mix(vec3(.9, 1.02, .9), vec3(1.14, 1.06, .78), smoothstep(.42, .78, gMacro));
    #ifdef GROUND_SWARD
      /* open country is a meadow, not a lawn: rank and cropped, dry and bare by places and by the season (land.ts) */
      float gEye = length(vGroundP - cameraPosition);
      /* from afar the patches run together into the colour of the country */
      vec3 gSward = sward(vGroundP.xz, 1. - smoothstep(25., 90., gEye));
      gTex *= mix(swardTint(gSward), swardTint(vec3(.4, .12 + .55 * uStraw, .06)), .82 * smoothstep(30., 150., gEye));
      /* the tussocks: seen from the air as well as from the path, each with its lit side and its shade */
      float gPx = max(length(dFdx(vGroundP.xz)), length(dFdy(vGroundP.xz))), gTus = tussocks(vGroundP.xz, gPx), gSide = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 gSun = inverseTransformDirection(directionalLights[0].direction, viewMatrix);
        gSide = (gTus - tussocks(vGroundP.xz + .34 * gSun.xz / max(.2, length(gSun.xz)), gPx)) * smoothstep(.02, .2, gSun.y);
      #endif
      gTex *= max(.45, 1. + (.5 * gTus + .95 * gSide) * smoothstep(1.5, 9., gEye) * (1. - .7 * gSward.z));
    #endif
    /* the country beyond the scene (from a hundred metres out, on the level): strips of field, each its own — meadow, stubble, fallow —
       with uneven edges, instead of one green to the horizon; ours, no survey behind it */
    float gOut = smoothstep(90., 190., length(vGroundP.xz)) * smoothstep(4., 1., abs(vGroundP.y));
    if (gOut > 0.) {
      vec2 gf = mat2(.94, .34, -.34, .94) * vGroundP.xz + 16. * vec2(gNoise(vGroundP.xz * .011), gNoise(vGroundP.xz * .013 + 5.)), gs = vec2(230., 84.);
      gf.x += 90. * gHash(vec2(floor(gf.y / gs.y), 3.)); vec2 gc = floor(gf / gs), ge = abs(fract(gf / gs) - .5) * gs; float gk = gHash(gc + 1.7);
      vec3 gField = gk < .4 ? vec3(1.) : gk < .66 ? vec3(1.75, 1.36, 1.2) : gk < .8 ? vec3(1.25, .86, .9) : vec3(.74, .86, .8);
      gField *= .94 + .12 * step(.5, fract(gf.y * (gk > .4 && gk < .8 ? .16 : 0.)));
      gField = mix(gField, vec3(.72, .84, .7), smoothstep(4.5, 1.5, min(gs.x * .5 - ge.x, gs.y * .5 - ge.y)));
      gTex *= mix(vec3(1.), gField, gOut * .85);
    }
  #endif
  #ifdef GROUND_WILD
    /* bare ground away from where people tread: thin turf takes it back, patch by patch, whole beyond the last yards */
    float gWild = smoothstep(38., 150., length(vGroundP.xz)) * smoothstep(4., 1., abs(vGroundP.y));
    gTex *= mix(vec3(1.), vec3(.72, 1.02, .62), gWild * smoothstep(.62 - .5 * gWild, .78 - .5 * gWild, gMacro));
  #endif
  diffuseColor.rgb *= gTex;
  #ifdef GROUND_WILD
    /* and what the feet and the wheels have left on it (land.ts), on the level only */
    float gUp = smoothstep(.86, .97, abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y));
    vec4 gTrod = trodden(diffuseColor.rgb, vGroundP.xz, length(vGroundP - cameraPosition), 1.);
    diffuseColor.rgb = mix(diffuseColor.rgb, gTrod.rgb, gUp); gDamp = gTrod.w * gUp;
  #endif
#endif`;

/** One mesh a material. The glow attribute lifts the emissive of a pane by the sky's light and of a furnace's mouth by its fire. */
export function buildFabric(fabric: Fabric, shadows: boolean, view: ViewKind = 'city', season: ViewSeason = { autumn: 0, bare: false, snow: false }, scene?: Pick<RoomScene, 'water' | 'people' | 'items' | 'clutter'>, weather: { cover: number; wet: number } = { cover: FAIR, wet: 0 }): BuiltFabric {
  const group = new THREE.Group();
  group.name = 'Здание';
  const byMaterial = new Map<Material, THREE.BufferGeometry[]>();
  /* L-72: earth trodden bare on the turf is laid with the roads (nature.ts), not as a slab */
  const trodden = new Set(treadsOf(fabric).map((t) => t.part)), solid = trodden.size ? fabric.parts.filter((p) => !trodden.has(p)) : fabric.parts;
  const parts = expandArchitecture(separateTops(undercut(solid, isLand))), hidden = hiddenFaces(parts);
  parts.forEach((part, i) => {
    const list = byMaterial.get(part.material) ?? [];
    byMaterial.set(part.material, list);
    const faces = hidden.get(i);
    /* a box hidden whole (inside the masonry) draws nothing */
    if (faces && faces.every((f) => !f.length)) return;
    list.push(partGeometry(part, faces));
  });
  /* the parametric features (a palace, its garden, the skyline): always-drawn geometry joins the parts of its material */
  /* the far ground of an open scene is laid by country.ts, behind all that the scene shows on it (its fires too) */
  const { features: open, lands } = takeLand(fabric.features);
  const { features, stands } = takeFires(open);
  const built = features?.length ? buildFeatures(features) : null;
  for (const [name, g] of built?.base ?? []) {
    const list = byMaterial.get(name) ?? [];
    list.push(asPart(g, name));
    byMaterial.set(name, list);
  }
  /* the ground goes on beyond the scene's own sheet of it */
  const proxies = (fabric.features ?? []).flatMap((f) => ('proxy' in f && typeof f.proxy === 'number' ? [f.proxy] : []));
  const apron = apronOf(fabric.parts, proxies.length ? Math.min(...proxies) : undefined, scene?.water);
  /* in the sheet's own wash, or its edge would show as a change of colour */
  if (apron) { const c = apron.geometry.getAttribute('color'), wash = washOf(apron.like); for (let i = 0; i < c.count; i++) c.setXYZ(i, ...wash); }
  for (const more of [...(apron ? [apron] : []), ...brimsOf(fabric.parts), ...(built?.groups.length ? [] : shoresOf(solid, { ...scene, water: surfaced(scene?.water ?? [], fabric) }))]) { boxUv(more.geometry, TILE[more.material] ?? 1); byMaterial.get(more.material)!.push(more.geometry); }
  const uniforms = {
    uSky: { value: 1 }, uFire: { value: 0 }, uGilt: { value: 0 }, uSkyTop: { value: new THREE.Color(0x9aa9b4) }, uSkyLow: { value: new THREE.Color(0xc9cdd0) }, uSkyAnti: { value: new THREE.Color(0xc9cdd0) },
    uViewKind: { value: VIEW_KIND[view] }, uSeason: { value: viewSeason(season) }, uClear: { value: season.open ? 1 : 0 }, uViewSun: { value: new THREE.Vector3(0.3, 0.6, 0.4) }, uViewTime: { value: 0 }, uViewCover: { value: weather.cover }, uWet: { value: weather.wet }, uInside: { value: 1 }, uTime: { value: 0 }, uHaze: { value: new THREE.Color(0x9aa9b4) },
  };
  const materials = new Map<Material, THREE.MeshStandardMaterial>(), geometries: THREE.BufferGeometry[] = [], area = new Map<Material, number>();
  const textures: THREE.Texture[] = [];
  let painted = 0, disposed = false;
  /** open country; a palace's garden is laid out and kept: its beds stay bare and its lawns mown */
  const wild = !built?.groups.length;
  /* a painted material is built with its maps from the start: a blank albedo (white, its alpha keeping the plain roughness: ×1.15
     in the shader) and a flat normal, both one texel. The program it is compiled with before the first frame is then the one
     its painted surface needs, and the surface arriving only swaps two textures. A map first given later compiled the material
     anew on the frame that drew it: nine programs at once in a scene, the frame stopped while the viewer walked (D-42) */
  const blank = (rgba: number[], srgb: boolean): THREE.DataTexture => {
    const t = new THREE.DataTexture(new Uint8Array(rgba), 1, 1, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true;
    textures.push(t);
    return t;
  };
  const blankMap = blank([255, 255, 255, Math.round(255 / 1.15)], true), blankNormal = blank([128, 128, 255, 255], false);
  /** the material of a name, once: its plain colour until its painted surface arrives; panes see the scene's view; water runs */
  const materialOf = (name: Material): THREE.MeshStandardMaterial => {
    const have = materials.get(name);
    if (have) return have;
    const m = MATERIALS[name];
    const material = new THREE.MeshStandardMaterial({
      color: m.color, vertexColors: true, roughness: m.rough, metalness: m.metal,
      transparent: name === 'glass', opacity: name === 'glass' ? 0.9 : 1, depthWrite: name !== 'glass',
      envMapIntensity: name === 'water' ? 0.45 : m.metal > 0.5 ? 1 : name === 'foliage' || name === 'grass' ? 0.2 : 0.35,
      ...(TILE[name] ? { map: blankMap, normalMap: blankNormal } : {}),
    });
    const glows = name === 'glass' || name === 'brick' || name === 'iron' || name === 'stone';
    const ground = GROUND.has(name), wet = weather.wet > 0 && (POOLS.has(name) || SHEDS.has(name));
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { uStraw: straw });
      /* the painted roughness rides in the albedo's alpha */
      shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n#ifdef USE_MAP\nroughnessFactor *= texture2D( map, vMapUv ).a * 1.15;\n#ifdef GROUND_WILD\nroughnessFactor *= 1. - .3 * gDamp;\n#endif\n#endif')
        .replace('#include <map_fragment>', ground ? GROUND_MAP : '#ifdef USE_MAP\nvec4 sampledDiffuseColor = texture2D( map, vMapUv );\ndiffuseColor.rgb *= sampledDiffuseColor.rgb;\n#endif');
      if (ground) {
        /* the ground of a wide scene: no tile may show from the air — a second, larger reading of the same surface, the fine grain
           fading to its own mean with distance, and broad patches in world space (a meadow drier here, a field darker there) */
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vGroundP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGroundP = (modelMatrix * vec4(transformed, 1.)).xyz;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGroundP;
${name === 'grass' ? '#define GROUND_GRASS' + (wild ? '\n#define GROUND_SWARD\n' + SWARD_GLSL : '') : wild && name === 'earth' ? '#define GROUND_WILD\nfloat gDamp = 0.;\n' + TRODDEN_GLSL : ''}
${GROUND_NOISE}`);
        /* the ground is not a table: the light falls on it as on soft swells, seen from near and from far */
        if (name === 'grass' || name === 'earth') shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 q = vGroundP.xz * .06; float e = .35, h0 = gNoise(q);
  normal = normalize(normal - ${name === 'grass' ? '.34' : '.2'} * (viewMatrix * vec4(gNoise(q + vec2(e, 0.)) - h0, 0., gNoise(q + vec2(0., e)) - h0, 0.)).xyz); }`);
      } else if (name === 'foliage') {
        /* clipped box and yew: a repeated piece is stretched to its length, so its leaves are laid on by its true size, each piece from
           another corner of the surface; light comes through the leaves, and the depth between them is green, not black */
        shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
#if defined( USE_MAP ) && defined( USE_INSTANCING )
{ vec3 lp = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)), ln = abs(normal);
  vMapUv = (ln.y >= ln.x && ln.y >= ln.z ? lp.xz : ln.x >= ln.z ? lp.zy : lp.xy) / ${(TILE.foliage ?? 1).toFixed(2)} + fract(instanceMatrix[3].xz * .37);
  #ifdef USE_NORMALMAP
    vNormalMapUv = vMapUv;
  #endif
}
#endif`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = diffuseColor.rgb * 1.12 + vec3(.021, .036, .011);');
      } else if (glows) {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vWorldDir;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldDir = (modelMatrix * vec4(transformed, 1.)).xyz - cameraPosition;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSky;\nuniform float uFire;\nuniform float uClear;\nuniform float uTime;\nvarying float vGlow;\nvarying vec3 vWorldDir;\n' + (name === 'glass' ? VIEW_GLSL : ''))
          .replace('#include <emissivemap_fragment>', name === 'glass'
            /* inside: the view beyond the pane, by the sky's light; outside: the pane darkens and takes the sky's reflection */
            ? '#include <emissivemap_fragment>\n/* from the street the pane is a mirror: it shows what stands across the way */\nvec3 pane = inverseTransformDirection(normal, viewMatrix), way = normalize(vWorldDir);\nif (uInside < .5) way = reflect(way, dot(pane, way) > 0. ? -pane : pane);\nvec3 seen = uClear * uInside > .5 ? uSkyLow : viewOf(way);\nfloat graze = pow(1. - min(1., abs(dot(pane, normalize(vWorldDir)))), 4.);\ntotalEmissiveRadiance += vGlow * seen * mix(.16 + .6 * graze, mix(1.1, .5, uClear), uInside);\ndiffuseColor.rgb *= mix(.35, .0, uInside);\ndiffuseColor.a = mix(diffuseColor.a, mix(1., .06, uClear), uInside);' +
              /* B-58: after dusk a clear pane seen from a lit room is dark, as a window at night is: the night behind it, little of the yard
                 lit by the room's own light, a fire beyond it still showing (alpha .86 lets an eighth through) */
              '\ndiffuseColor.a = mix(diffuseColor.a, .86, uInside * uClear * (1. - smoothstep(.1, .55, uSky)));' +
              /* a dressed window marked lit (architecture.ts LIT_GLOW) shows a candle behind it from the street at dusk and at night: amber,
                 weaker than an open fire, low in the pane, a little alive */
              '\nfloat lamp = step(.27, vGlow) * step(vGlow, .33) * (1. - uInside) * (1. - smoothstep(.12, .55, uSky)), low = clamp((vGlow - .275) / .05, 0., 1.);\ndiffuseColor.rgb *= 1. - .8 * lamp; totalEmissiveRadiance = totalEmissiveRadiance * (1. - .75 * lamp) + lamp * mix(vec3(.035, .012, .002), vec3(.15, .056, .009), low) * (1. + .05 * sin(uTime * 6.1) + .04 * sin(uTime * 9.7 + 1.));'
            : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uFire * vec3(1.,.42,.12) * 2.4;');
      } else if (name === 'water') {
        /* water: the sky in it at a grazing look, a slow ripple; where it falls (glow = metres along the fall) bands of foam run down
           with the time, and a jet is a screen-door spray — a function of the seconds only */
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vWorldP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\nvWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uHaze;\nvarying float vGlow;\nvarying vec3 vWorldP;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            float flow = vGlow >= 1000. ? vGlow - 1000. : vGlow;
            if (vGlow >= 1000. && (fract(flow * 2.1 - uTime * 2.6) < .22 || fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < .25 + .25 * smoothstep(0., 4., flow))) discard;
            float band = vGlow > 0. ? smoothstep(.55, 1., fract(flow * 1.7 - uTime * 1.9)) * .38 + .08 : 0.;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .85, .87), band);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            if (vGlow <= 0.) {
              normal = normalize(normal + .035 * vec3(sin(vWorldP.x * 2.3 + uTime * 1.1) + sin(vWorldP.z * 1.7 - uTime * .8), 0., cos(vWorldP.z * 2.9 + uTime * .9)));
              float fres = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
              totalEmissiveRadiance += uHaze * (.12 + .5 * fres);
            }`);
      }
      if (wet) {
        shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec3 vWetP;\nvoid main() {')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvec4 wetP = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwetP = instanceMatrix * wetP;\n#endif\nvWetP = (modelMatrix * wetP).xyz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', `varying vec3 vWetP;\nuniform float uWet, uTime; uniform vec3 uSkyLow;\n${WET_NOISE}\nvoid main() {`)
          .replace('#include <color_fragment>', '#include <color_fragment>\n' + wetSurface(POOLS.has(name)))
          .replace('#include <metalnessmap_fragment>', WET_ROUGH + '\n#include <metalnessmap_fragment>')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + WET_SHINE);
      }
    };
    material.customProgramCacheKey = () => 'room-fabric-' + name + (glows ? '-glow' : ground ? (wild ? '-wild' : '-ground') : '') + (wet ? '-wet' : '');
    materials.set(name, material);
    return material;
  };
  const meshOf = (name: Material, geometry: THREE.BufferGeometry, label: string): THREE.Mesh => {
    geometries.push(geometry);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new THREE.Vector3());
    area.set(name, (area.get(name) ?? 0) + size.x * size.z + size.y * (size.x + size.z));
    const mesh = new THREE.Mesh(geometry, materialOf(name));
    mesh.name = label;
    mesh.castShadow = shadows && name !== 'glass' && name !== 'snow' && name !== 'water' && name !== 'grass' && name !== 'earth' && name !== 'gravel' && name !== 'sand';
    mesh.receiveShadow = shadows && name !== 'glass';
    group.add(mesh);
    return mesh;
  };
  const plan = new Map<Material, THREE.BufferGeometry>();
  for (const [name, list] of byMaterial) {
    if (!list.length) continue;
    const geometry = mergeGeometries(list, false)!;
    list.forEach((g) => g.dispose());
    meshOf(name, geometry, name);
    plan.set(name, geometry);
  }
  /* what is turf here and what lies on it, for the standing grass */
  if (wild) notePlan(fabric, plan);
  /* near and far detail: one mesh a material a group, shown by the eye's distance to the group's box */
  const lods: { far: number; box: THREE.Box3; near: THREE.Object3D[]; farParts: THREE.Object3D[] }[] = [];
  for (const g of built?.groups ?? []) {
    lods.push({
      far: g.far, box: g.box,
      near: [...g.near].map(([name, geo]) => meshOf(name, asPart(geo, name), `${g.name}·${name}`)),
      farParts: [...g.farParts].map(([name, geo]) => meshOf(name, asPart(geo, name), `${g.name}·${name}·far`)),
    });
  }
  /* repeats: one instanced mesh a prototype (a baluster, a yew, a vase) */
  const instanced: { mesh: THREE.InstancedMesh; far: number; box: THREE.Box3 }[] = [];
  for (const e of built?.instanced ?? []) {
    const geometry = asPart(e.geometry, e.material);
    geometries.push(geometry);
    const mesh = new THREE.InstancedMesh(geometry, materialOf(e.material), e.matrices.length);
    e.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    if (e.tones.some((t) => t !== 1)) e.tones.forEach((t, i) => mesh.setColorAt(i, new THREE.Color(t, t, t * 0.96)));
    mesh.computeBoundingSphere();
    mesh.name = e.key;
    mesh.castShadow = mesh.receiveShadow = shadows;
    group.add(mesh);
    instanced.push({ mesh, far: e.far, box: e.box });
  }
  /* the skyline: its own haze by its true distance, no fog (it stands at a proxy distance) */
  const extra: THREE.Material[] = [];
  const far = [built?.skyline ?? null, ...lands.map((l) => buildCountry(l, season))].filter((g): g is THREE.BufferGeometry => !!g);
  if (far.length) {
    /* the towns and hills of a skyline have no crowns of the country's kind */
    if (lands.length) for (const g of far) if (!g.getAttribute('crown')) g.setAttribute('crown', new THREE.BufferAttribute(new Int8Array(g.getAttribute('position').count * 4), 4, true));
    const skyline = far.length > 1 ? mergeGeometries(far, false)! : far[0]!;
    if (far.length > 1) for (const g of far) g.dispose();
    geometries.push(skyline);
    const sky = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, fog: false });
    sky.onBeforeCompile = (shader) => {
      shader.uniforms.uHaze = uniforms.uHaze;
      shader.uniforms.uGilt = uniforms.uGilt;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vHaze;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHaze = glow;');
      /* the crowns of the far woods: a ragged edge, boughs, tiers (country.ts) */
      if (lands.length) {
        for (const k of ['uSkyLow', 'uSkyTop', 'uSkyAnti', 'uViewSun'] as const) shader.uniforms[k] = uniforms[k];
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 crown;\nvarying vec4 vCrown;\nvarying vec3 vFar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrown = crown;\nvFar = position;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uSkyLow, uSkyTop, uSkyAnti, uViewSun;\nvarying vec3 vFar;\n${CROWN_GLSL}`)
          .replace('#include <color_fragment>', '#include <color_fragment>\nif (vCrown.w > .1) { float px = fwidth(vCrown.x) + fwidth(vCrown.y), shade = crownAt(vCrown, px); if (shade < 0.) discard; diffuseColor.rgb *= shade; }')
          /* far water (L-73): the sky at a low look, its ripples in long streaks over the depth of the water's own colour */
          .replace('#include <opaque_fragment>', `if (vCrown.w < -.5) {
  float look = normalize(cameraPosition - vFar).y, streak = crNoise(vec2(atan(vFar.x, -vFar.z) * 46., length(vFar.xz) * 2.3)) - .5;
  /* the ripples lift the look: what lies in the water is the sky some way over the horizon, away from the sun or towards it */
  vec3 brim = mix(uSkyAnti, uSkyLow, .5 + .5 * dot(normalize(vFar.xz), normalize(uViewSun.xz + 1e-4))), sky = mix(brim, uSkyTop, clamp(.34 + 2.2 * look + .5 * streak, 0., 1.));
  outgoingLight = mix(diffuseColor.rgb * dot(brim, vec3(.3333)), sky, .74 - .4 * smoothstep(.02, .5, look) + .16 * streak);
}
#include <opaque_fragment>`);
      }
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze;\nuniform float uGilt;\nvarying float vHaze;')
        .replace('#include <fog_fragment>',
          /* a glow below zero is a fire's own light (2.10): its colour shines whatever the sun, hazed by −1 − glow. The haze is mixed in
             where the scene's fog is, after the colour is the screen's: it has to be the screen's too, or the distance darkens */
          'vec3 air = linearToOutputTexel(vec4(uHaze, 1.0)).rgb;\n' +
            /* B-59: a glow of 2 and over is gilding (russian.ts `gilded`): in the sun (uGilt, the scene's sun through its weather) it shines
               gold, brighter than its light alone gives, and the haze takes less of it — «autant de globes lumineux» (Labaume, p. 178);
               under cloud, at dusk and at night it is metal again */
            'float sunK = uGilt, gold = vHaze >= 2.0 ? 1.0 : 0.0, gh = vHaze - 2.0;\n' +
            /* B-64: brighter still, and the air takes a third of what it takes of plaster: a gilt head in the sun is the brightest thing
               on the horizon, the first the eye finds */
            'vec3 lit = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(vColor.rgb * 2.1, 1.0)).rgb, 0.9 * sunK);\n' +
            'gl_FragColor.rgb = vHaze < 0.0 ? mix(vColor.rgb * 1.7, air, clamp(-vHaze - 1.0, 0.0, 1.0) * 0.55) : gold > 0.5 ? mix(lit, air, gh * (1.0 - 0.66 * sunK)) : mix(gl_FragColor.rgb, air, vHaze);');
    };
    sky.customProgramCacheKey = () => (lands.length ? 'room-skyline-country' : 'room-skyline');
    extra.push(sky);
    const mesh = new THREE.Mesh(skyline, sky);
    mesh.name = 'skyline';
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  /* a city on fire on that skyline: its smoke and flames move by the clock (skyfire.ts) */
  const skyfire = buildSkyfire(stands, uniforms);
  if (skyfire) group.add(skyfire.group);
  return {
    group,
    setLight(sky, fire) { uniforms.uSky.value = sky; uniforms.uFire.value = fire; },
    setGilt(k) { uniforms.uGilt.value = k; },
    setView(top, low, inside, sun, anti = low) { uniforms.uSkyAnti.value.copy(anti); if (sun) uniforms.uViewSun.value.copy(sun); uniforms.uSkyTop.value.copy(top); uniforms.uSkyLow.value.copy(low); uniforms.uInside.value = inside ? 1 : 0; },
    paint(size) {
      const order = [...materials.keys()].filter((k) => TILE[k]).sort((a, b) => (area.get(b) ?? 0) - (area.get(a) ?? 0));
      /* the painted surfaces are laid on together: a material that gains its first map is compiled again (new defines), and
         one stall when they are all in is better than a stall for every surface as it arrives while the viewer walks */
      void Promise.all(order.map((kind) => requestSurface(kind, size).then((surface) => ({ kind, surface }), () => ({ kind, surface: null })))).then((all) => {
        for (const { kind, surface } of all) {
          const material = materials.get(kind);
          if (!surface || disposed || !material) continue;
          const t = texturesOf(surface);
          textures.push(t.map, t.normalMap);
          const fresh = !material.map || !material.normalMap;
          if (material.map !== blankMap) material.map?.dispose();
          if (material.normalMap !== blankNormal) material.normalMap?.dispose();
          material.map = t.map;
          material.normalMap = t.normalMap;
          /* a true sun rakes the ground: its grain is drawn a little shallower than a wall's */
          const r = (RELIEF[kind] ?? 0.6) * (GROUND.has(kind) ? 0.65 : 1);
          material.normalScale.set(r, r);
          material.color.set(0xffffff);
          material.roughness = 1;
          if (fresh) material.needsUpdate = true;   /* a new size of the same maps keeps the program */
          painted++;
        }
      });
    },
    get painted() { return painted; },
    animated: !!built?.animated || !!skyfire,
    shadowBox: built?.shadowBox ?? null,
    update(eye, seconds, haze) {
      uniforms.uTime.value = uniforms.uViewTime.value = seconds;
      uniforms.uHaze.value.copy(haze);
      for (const l of lods) {
        const near = l.box.distanceToPoint(eye) < l.far;
        l.near.forEach((m) => { m.visible = near; });
        l.farParts.forEach((m) => { m.visible = !near; });
      }
      for (const i of instanced) i.mesh.visible = i.box.distanceToPoint(eye) < i.far;
    },
    dispose() {
      disposed = true;
      // Each placed part owns its transformed arrays. The unplaced templates only
      // save work while assembling the room and need not follow us back to the globe.
      shapes.clear();
      skyfire?.dispose();
      group.removeFromParent();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      extra.forEach((m) => m.dispose());
      instanced.forEach((i) => i.mesh.dispose());
      textures.forEach((t) => t.dispose());
      /* …and let go of: whatever still points at this scene keeps no shapes with it */
      geometries.length = instanced.length = textures.length = extra.length = 0; materials.clear(); group.clear();
    },
  };
}
