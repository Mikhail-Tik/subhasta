/* field3d/room/russian.ts — a Russian city on the skyline (schema 2.9): what the French saw of Moscow from the Poklonnaya Gora on
   2 (14) September 1812 — the parish churches with their onion domes, the Kremlin's walls and towers, the bell tower of Ivan the
   Great, the fields and the river between. Everything stands at its true bearing and keeps its true angle on the horizon; it is drawn
   nearer than it stands (a proxy), its distances pressed together in order, so that a far church never cuts through a nearer one,
   and hazed by its true distance. The shapes are types, not portraits of single buildings: what each one stands for is said in the
   scene's notes. */

import * as THREE from 'three';
import type { SkylineItem, V2, V3 } from '../../types/sandbox';
import type { Writer } from './baroque';

const D2R = Math.PI / 180;
const WALL = 0xe4ddcf, ROOF_GREEN = 0x4d6a55, ROOF_RED = 0x8c5040, GILT = 0xe0b84e, LEAD = 0x7f868c, KREMLIN = 0xd8c3b3,
  TENT = 0x55695a, DARK = 0x6a645c;

export type RussianItem = Extract<SkylineItem, { type: 'onion-church' | 'bell-tower' | 'walls' | 'town' | 'ground' | 'blaze' }>;
export const isRussian = (it: SkylineItem): it is RussianItem =>
  it.type === 'onion-church' || it.type === 'bell-tower' || it.type === 'walls' || it.type === 'town' || it.type === 'ground' || it.type === 'blaze';

/** a seeded stream of numbers in [0, 1) (the same town every visit) */
function stream(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* wooden houses of grey-brown logs, and plastered stone ones, white, cream or ochre (Labaume: «en bois, en pierre, en briques»);
   roofs of grey boards, or of iron painted green or red (the roofs' colours: ours) */
const HOUSE_WALLS = [0x8a7059, 0x7b6650, 0x9a846c, 0x857463, 0xd9cfbd, 0xd3bf92, 0xe3dccd];
const HOUSE_ROOFS = [0x625b52, 0x58534d, 0x5d7563, 0x8c5040, 0x6e6a64];
/* a village (L-73): log walls gone grey or brown, roofs of old thatch and of boards; no plaster, no painted iron (the shades: ours) */
const IZBA_WALLS = [0x7b6650, 0x6c5a48, 0x857463, 0x756a5c], IZBA_ROOFS = [0x8f815f, 0x7f7358, 0x9a8a66, 0x625b52, 0x766b55];
/** a few low houses are a village, not a quarter of a town */
export const isVillage = (it: { count: number; height?: V2 }): boolean => it.count <= 24 && !!it.height && it.height[1] <= 6;

/** a low house: walls, a gable or hipped roof, its yard (no plain shows between houses) */
function house(w: Writer, R: () => number, hRange: V2, izba = false) {
  const len = izba ? 9 + 7 * R() : 10 + 14 * R(), dep = izba ? 7 + 3 * R() : 8 + 6 * R(), k = hRange[0] + (hRange[1] - hRange[0]) * R(), h = izba ? k * 0.72 : k, roofH = dep * ((izba ? 0.42 : 0.3) + 0.2 * R());
  const walls = izba ? IZBA_WALLS : HOUSE_WALLS, roofs = izba ? IZBA_ROOFS : HOUSE_ROOFS;
  w.tint = 0x77705f;
  w.quad([-len, 0.1, -dep * 1.3], [len, 0.1, -dep * 1.3], [len, 0.1, dep * 1.3], [-len, 0.1, dep * 1.3], [0, 1, 0]);
  w.tint = walls[Math.floor(R() * walls.length)]!;
  w.box(-len / 2, len / 2, -2, h, -dep / 2, dep / 2, 'b');
  w.tint = roofs[Math.floor(R() * roofs.length)]!;
  const x0 = -len / 2 - 0.3, x1 = len / 2 + 0.3, z0 = -dep / 2 - 0.3, z1 = dep / 2 + 0.3, top = h + roofH, hip = R() < 0.5 ? dep / 2 : 0;
  w.quad([x0, h, z1], [x1, h, z1], [x1 - hip, top, 0], [x0 + hip, top, 0], [0, 0.6, 1]);
  w.quad([x1, h, z0], [x0, h, z0], [x0 + hip, top, 0], [x1 - hip, top, 0], [0, 0.6, -1]);
  w.tri([x0, h, z0], [x0, h, z1], [x0 + hip, top, 0], [-1, 0.4, 0]);
  w.tri([x1, h, z1], [x1, h, z0], [x1 - hip, top, 0], [1, 0.4, 0]);
}

const ring = (r: number, y: number, n: number, cx = 0, cz = 0, phase = 0): V3[] =>
  Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)] as V3; });
const square = (s: number, y: number, cx = 0, cz = 0): V3[] => [[cx - s, y, cz - s], [cx + s, y, cz - s], [cx + s, y, cz + s], [cx - s, y, cz + s]];

/** The pressed distance of a thing `d` metres off: true up to `near`, then a twentieth or so of every further metre — in order. */
function pressed(d: number, near: number, reach: number): number {
  return d <= near ? d : near + (d - near) * reach;
}

/** B-59: what is gilt shines in the sun: its glow is 2 + its haze, which the skyline's shader (fabric.ts) reads as gold lit by the
 *  sun's height — «un millier de clochers dorés et arrondis, qui, frappés par les rayons du soleil, ressemblaient de loin à autant de
 *  globes lumineux» (Labaume, p. 178; Ségur, t. II, p. 31: «le soleil faisait étinceler de mille couleurs cette grande cité»). */
function gilded(w: Writer, draw: () => void) {
  const haze = w.glow;
  if (haze >= 0 && haze < 1) w.glow = 2 + haze;
  draw();
  w.glow = haze;
}

/** An onion dome on a drum: the drum from y0 to y1, the onion above it, a cross. */
function onion(w: Writer, x: number, z: number, r: number, y0: number, y1: number, h: number, colour: number) {
  w.tint = WALL;
  w.lathe([[r, y0], [r, y1], [r * 1.06, y1 + 0.02 * h]], 10, [x, 0, z], false);
  w.tint = colour;
  const prof: V2[] = ([[1.06, 0.02], [1.3, 0.2], [1.36, 0.38], [1.16, 0.58], [0.66, 0.78], [0.24, 0.92], [0.06, 1]] as V2[])
    .map(([k, t]) => [r * k, y1 + t * h]);
  if (colour === GILT) gilded(w, () => w.lathe(prof, 10, [x, 0, z]));
  else w.lathe(prof, 10, [x, 0, z]);
  w.tint = DARK;
  w.box(x - r * 0.05, x + r * 0.05, y1 + h, y1 + h * 1.34, z - r * 0.05, z + r * 0.05, 'b');
  w.box(x - r * 0.24, x + r * 0.24, y1 + h * 1.2, y1 + h * 1.25, z - r * 0.05, z + r * 0.05);
}

/** A church: the cubic body (east is +x), its apse, a hipped roof, one or five heads; a refectory and a bell tower to the west. */
function onionChurch(w: Writer, H: number, W: number, heads: 1 | 5, gilt: boolean, belfry: number, roofRed: boolean) {
  const domeC = gilt ? GILT : LEAD, roof = roofRed ? ROOF_RED : ROOF_GREEN, eaves = 0.42 * H;
  w.tint = WALL;
  w.box(-0.6 * W, 0.6 * W, -2, eaves, -W / 2, W / 2, 'b');
  w.lathe([[0.3 * W, -2], [0.3 * W, eaves * 0.8]], 10, [0.6 * W, 0, 0], false);
  w.tint = roof;
  w.loft([square(0.62 * W, eaves).map(([x, y, z]) => [x, y, z * (W / 2) / (0.62 * W)] as V3),
    square(0.3 * W, eaves + 0.08 * H).map(([x, y, z]) => [x, y, z * 0.7] as V3)], true);
  w.lathe([[0.32 * W, eaves * 0.8], [0.12 * W, eaves * 0.9], [0.02, eaves * 0.94]], 10, [0.6 * W, 0, 0]);
  const top = eaves + 0.06 * H;
  if (heads === 5) {
    onion(w, 0, 0, 0.15 * W, top, top + 0.18 * H, 0.2 * H, domeC);
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) onion(w, dx * 0.27 * W, dz * 0.24 * W, 0.08 * W, top, top + 0.1 * H, 0.12 * H, domeC);
  } else onion(w, 0, 0, 0.17 * W, top, top + 0.2 * H, 0.22 * H, domeC);
  if (belfry > 0) {
    /* the refectory, low and long, and the tiered bell tower at its west end */
    w.tint = WALL;
    w.box(-1.35 * W, -0.6 * W, -2, 0.26 * H, -0.36 * W, 0.36 * W, 'b');
    w.tint = roof;
    w.loft([square(0.38 * W, 0.26 * H, -0.97 * W, 0), square(0.1 * W, 0.32 * H, -0.97 * W, 0)], true);
    const bx = -1.6 * W, s = Math.max(2.4, 0.2 * W);
    w.tint = WALL;
    w.box(bx - s, bx + s, -2, 0.42 * belfry, -s, s, 'b');
    w.loft([ring(s * 0.95, 0.42 * belfry, 8, bx, 0, Math.PI / 8), ring(s * 0.95, 0.62 * belfry, 8, bx, 0, Math.PI / 8)]);
    w.loft([ring(s * 0.72, 0.62 * belfry, 8, bx, 0, Math.PI / 8), ring(s * 0.72, 0.76 * belfry, 8, bx, 0, Math.PI / 8)], false, true);
    w.tint = roof;
    w.loft([ring(s * 0.78, 0.76 * belfry, 8, bx, 0, Math.PI / 8), ring(0.05, 0.94 * belfry, 8, bx, 0, Math.PI / 8)]);
    w.tint = gilt ? GILT : DARK;
    if (gilt) gilded(w, () => w.lathe([[0.14 * s, 0.94 * belfry], [0.3 * s, 0.96 * belfry], [0.05, belfry]], 8, [bx, 0, 0]));
    else w.lathe([[0.14 * s, 0.94 * belfry], [0.3 * s, 0.96 * belfry], [0.05, belfry]], 8, [bx, 0, 0]);
  }
  w.tint = null;
}

/** The tiered bell tower: octagons stepping in, the arches of the belfries in shadow, a drum and a gilt onion. */
function bellTower(w: Writer, H: number, W: number) {
  const r0 = W / 2, tiers: [number, number, number][] = [[r0, 0, 0.32], [0.84 * r0, 0.32, 0.53], [0.7 * r0, 0.53, 0.68]];
  for (const [r, a, b] of tiers) {
    w.tint = WALL;
    w.loft([ring(r, a * H - (a === 0 ? 2 : 0), 8, 0, 0, Math.PI / 8), ring(r, b * H, 8, 0, 0, Math.PI / 8)], false, false);
    /* a cornice, and under it the dark band of the bell openings */
    w.tint = DARK;
    w.loft([ring(r * 1.01, b * H - 0.07 * H, 8, 0, 0, Math.PI / 8), ring(r * 1.01, b * H - 0.025 * H, 8, 0, 0, Math.PI / 8)]);
    w.tint = WALL;
    w.loft([ring(r * 1.06, b * H, 8, 0, 0, Math.PI / 8), ring(r * 0.9, b * H + 0.008 * H, 8, 0, 0, Math.PI / 8)], true);
  }
  onion(w, 0, 0, 0.5 * r0, 0.68 * H, 0.79 * H, 0.16 * H, GILT);
  w.tint = null;
}

/** A wall along a closed outline, with a tower at every corner and every so many metres between, and tall tented towers. */
function walls(w: Writer, outline: V2[], h: number, tall: [number, number][]) {
  const t = 6;
  w.tint = KREMLIN;
  const n = outline.length;
  for (let i = 0; i < n; i++) {
    const [ax, az] = outline[i]!, [bx, bz] = outline[(i + 1) % n]!;
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, nx = uz * t / 2, nz = -ux * t / 2;
    w.quad([ax + nx, -2, az + nz], [bx + nx, -2, bz + nz], [bx + nx, h, bz + nz], [ax + nx, h, az + nz], [nx, 0, nz]);
    w.quad([bx - nx, -2, bz - nz], [ax - nx, -2, az - nz], [ax - nx, h, az - nz], [bx - nx, h, bz - nz], [-nx, 0, -nz]);
    w.quad([ax + nx, h, az + nz], [bx + nx, h, bz + nz], [bx - nx, h, bz - nz], [ax - nx, h, az - nz], [0, 1, 0]);
    /* the lesser towers along the wall, about every 140 m */
    const k = Math.max(1, Math.round(len / 140));
    for (let j = 1; j < k; j++) {
      const x = ax + ((bx - ax) * j) / k, z = az + ((bz - az) * j) / k;
      w.tint = KREMLIN;
      w.box(x - 5, x + 5, -2, h * 1.45, z - 5, z + 5, 'b');
      w.tint = TENT;
      w.loft([square(5.6, h * 1.45, x, z), square(0.3, h * 2.3, x, z)]);
    }
    w.tint = KREMLIN;
  }
  const tallAt = new Map(tall);
  outline.forEach(([x, z], i) => {
    const top = tallAt.get(i);
    if (top) {
      /* a gate or a corner tower: the square body, a stage or two stepping in, the tent */
      w.tint = KREMLIN;
      w.box(x - 8, x + 8, -2, top * 0.42, z - 8, z + 8, 'b');
      w.box(x - 6, x + 6, top * 0.42, top * 0.6, z - 6, z + 6, 'b');
      w.loft([ring(4.6, top * 0.6, 8, x, z, Math.PI / 8), ring(4.6, top * 0.7, 8, x, z, Math.PI / 8)]);
      w.tint = TENT;
      w.loft([ring(5, top * 0.7, 8, x, z, Math.PI / 8), ring(0.2, top * 0.97, 8, x, z, Math.PI / 8)]);
      w.tint = GILT;
      gilded(w, () => w.box(x - 0.6, x + 0.6, top * 0.97, top, z - 0.6, z + 0.6, 'b'));
    } else {
      w.tint = KREMLIN;
      w.box(x - 6, x + 6, -2, h * 1.5, z - 6, z + 6, 'b');
      w.tint = TENT;
      w.loft([square(6.6, h * 1.5, x, z), square(0.3, h * 2.6, x, z)]);
    }
  });
  w.tint = null;
}

/** A quarter on fire (2.10): tongues of flame that shine by their own light, and above them the smoke, a column that widens and leans
 *  with the wind, lit red from below and grey-brown above. `fire` sets the glow of what burns (−1 − haze); the smoke takes the haze. */
function blaze(w: Writer, size: number, height: number, wind: number, lean: number, seed: number, fire: number, haze: number) {
  const R = stream(seed), b = wind * D2R, k = Math.tan(lean * D2R), dir: [number, number] = [Math.sin(b), -Math.cos(b)];
  /* the flames: a cluster of tall narrow cones over the quarter */
  w.glow = fire;
  const n = 5 + Math.floor(R() * 5);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, r = size * 0.42 * Math.sqrt(R()), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = size * (0.18 + 0.32 * R()), rad = size * (0.06 + 0.07 * R());
    w.tint = R() < 0.5 ? 0xff8a2a : 0xffb347;
    w.lathe([[rad, -2], [rad * 0.85, h * 0.35], [rad * 0.4, h * 0.75], [0.3, h]], 7, [x, 0, z], false, R() * 3);
    w.tint = 0xd8461a;
    w.lathe([[rad * 1.3, -2], [rad * 1.1, h * 0.25], [0.3, h * 0.45]], 7, [x, 0, z], false);
  }
  /* the smoke: puffs from the top of the flames up, each pushed downwind, larger and paler than the last; the lowest lit red */
  const puffs = 12;
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1), y = size * 0.35 + (height - size * 0.35) * Math.pow(t, 0.85);
    const rad = size * (0.32 + 0.95 * t) * (0.8 + 0.4 * R()), drift = (y - size * 0.3) * k;
    const sx = dir[0] * drift + (R() - 0.5) * rad * 0.6, sz = dir[1] * drift + (R() - 0.5) * rad * 0.6;
    if (i === 0) { w.glow = fire; w.tint = 0x6e3622; }
    else { w.glow = haze; w.tint = t < 0.3 ? 0x3f3631 : t < 0.65 ? 0x564e48 : 0x726a62; }
    w.ball(rad, [sx, y, sz], 0.8, 1, 0.22, seed * 31 + i);
    if (i > 2 && R() < 0.6) w.ball(rad * 0.7, [sx + (R() - 0.5) * rad, y + rad * 0.3, sz + (R() - 0.5) * rad], 0.8, 1, 0.22, seed * 57 + i);
  }
  w.tint = null;
}

/**
 * Write one item into the skyline: placed at its bearing, at its pressed distance and scaled about the eye so that its angle on the
 * horizon is the true one, hazed by its true distance (`vis`: the distance at which two thirds of the colour is gone).
 */
export function russianItem(w: Writer, it: RussianItem, near: number, reach: number, vis: number) {
  const put = (bearing: number, distance: number, base: number, turn: number, build: () => void) => {
    const b = bearing * D2R, s = pressed(distance, near, reach) / distance;
    w.frame(new THREE.Matrix4().makeScale(s, s, s).multiply(new THREE.Matrix4().makeTranslation(Math.sin(b) * distance, base, -Math.cos(b) * distance))
      .multiply(new THREE.Matrix4().makeRotationY(turn * D2R)));
    w.glow = 1 - Math.exp(-distance / vis);
    build();
    w.frame(null);
    w.glow = 0;
  };
  switch (it.type) {
    case 'onion-church':
      put(it.bearing, it.distance, it.base ?? 0, it.turn ?? 0, () => onionChurch(w, it.height, it.width, it.heads, !!it.gilt, it.belfry ?? 0, (Math.round(it.bearing * 7 + it.distance) & 3) === 0));
      break;
    case 'bell-tower':
      put(it.bearing, it.distance, it.base ?? 0, it.turn ?? 0, () => bellTower(w, it.height, it.width));
      break;
    case 'walls':
      put(it.bearing, it.distance, it.base ?? 0, 0, () => walls(w, it.outline, it.height, it.towers ?? []));
      break;
    case 'town': {
      const R = stream(it.seed), [b0, b1raw] = it.bearing, b1 = b1raw < b0 ? b1raw + 360 : b1raw;
      for (let i = 0; i < it.count; i++) {
        /* evenly over the sector's area: the square root spreads them out to its far edge */
        const br = b0 + (b1 - b0) * R(), u = R(), d = Math.sqrt(it.distance[0] ** 2 + u * (it.distance[1] ** 2 - it.distance[0] ** 2));
        const turn = br + (R() < 0.5 ? 0 : 90) + (R() - 0.5) * 20;
        put(br, d, it.base ?? 0, turn, () => house(w, R, it.height ?? [5, 11], isVillage(it)));
      }
      w.tint = null;
      break;
    }
    case 'blaze':
      put(it.bearing, it.distance, it.base ?? 0, 0, () => {
        const haze = 1 - Math.exp(-it.distance / vis);
        blaze(w, it.size, it.height, it.wind, it.lean, it.seed, -1 - haze, haze);
      });
      break;
    case 'ground': break;             // the far land is laid by country.ts, with its fields, folds and woods
  }
}
