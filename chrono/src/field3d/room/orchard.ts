/* field3d/room/orchard.ts — the settings of «The Cherry Orchard» on the Art Theatre's stage (S-6): the drawing-room of the third act and the
   nursery of the fourth. Drawn after two photographs: act III in O. M. Sayler, «The Russian Theatre» (New York, 1922), plate facing p. 47
   (V. A. Simov's setting with later players in it), act IV in «Московский Художественный театр. 1898—1938» (М., 1938), p. 175. Both are black
   and white: the colours are ours. The shapes, not the photographs, are used. Built with the Kit of props.ts; streets.ts draws each as one
   instanced mesh. Base at y = 0; the wall-paper's leaves look to +z, the hall. */

import * as THREE from 'three';
import { Kit } from './props';
import { ARCH } from './theatre';

type P2 = [number, number];
const H = Math.PI / 2;
const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** the walls of act III as they stand on the stage: from x0 to x1, from y0 to y1, the openings left bare; shared with the scene's own walls */
export const DRAWING_ROOM = {
  top: 5.8,
  walls: [{ x0: -6.3, x1: -2.6, y0: 3.45 }, { x0: -2.6, x1: 3.3, y0: 0 }, { x0: 3.3, x1: 6.2, y0: 3.75 }],
  doors: [{ x0: -1.1, x1: 0.4, y1: 2.95 }, { x0: 1.45, x1: 2.95, y1: 2.9 }],
} as const;
/** the paper of the room: bare stems rise from the skirting and meet overhead in a net of leaves */
export function orchardPaperGeometry(): THREE.BufferGeometry {
  const { top, walls, doors } = DRAWING_ROOM, LEAF = [0x6e7a55, 0x86906a, 0x55623f, 0xf0ead6], BARK = 0x84694f;
  const tris: number[][] = LEAF.map(() => []), bark: number[] = [];
  const free = (x: number, y: number, m: number): boolean => walls.some((w) => x > w.x0 + m && x < w.x1 - m && y > w.y0 + m && y < top - m) && !doors.some((d) => x > d.x0 - m && x < d.x1 + m && y < d.y1 + m);
  let seed = 1; const rnd = (): number => hash(seed++);
  const quad = (to: number[], a: P2, b: P2, c: P2, d: P2, z: number): void => { to.push(a[0], a[1], z, b[0], b[1], z, c[0], c[1], z, a[0], a[1], z, c[0], c[1], z, d[0], d[1], z); };
  const leaf = (x: number, y: number, a: number, l: number): void => {
    if (!free(x, y, 0.1)) return;
    const c = Math.cos(a), s = Math.sin(a), w = l * 0.21, k = rnd() < 0.12 ? 3 : Math.floor(rnd() * 3);
    quad(tris[k]!, [x - c * l / 2, y - s * l / 2], [x + s * w, y - c * w], [x + c * l / 2, y + s * l / 2], [x - s * w, y + c * w], 0.004 + 0.003 * rnd());
  };
  /* a stem in short straight pieces, forking as it rises; the leaves sit in pairs on the thin ones */
  const grow = (x: number, y: number, a: number, w: number, len: number, deep: number): void => {
    const n = Math.max(2, Math.round(len / 0.3));
    for (let i = 0; i < n; i++) {
      const nx = x + Math.cos(a) * 0.3, ny = y + Math.sin(a) * 0.3, w1 = w * (1 - 0.35 * (i + 1) / n), c = -Math.sin(a), s = Math.cos(a);
      if (![0.25, 0.5, 0.75, 1].every((u) => free(x + (nx - x) * u, y + (ny - y) * u, 0.05))) return;
      quad(bark, [x + c * w, y + s * w], [x - c * w, y - s * w], [nx - c * w1, ny - s * w1], [nx + c * w1, ny + s * w1], 0.003);
      if (deep > 0) for (const m of [-1, 1]) if (rnd() < 0.42 + 0.3 * Math.min(1, y / 3)) leaf(x + Math.cos(a + m * 1.2) * 0.07, y + Math.sin(a + m * 1.2) * 0.07, a + m * (0.7 + 0.5 * rnd()), 0.125 + 0.06 * rnd());
      x = nx; y = ny; a += (rnd() - 0.5) * 0.34 + (1.45 - a) * 0.04;
      if (deep < 3 && i > 0 && rnd() < 0.46) grow(x, y, a + (rnd() < 0.5 ? -1 : 1) * (0.45 + 0.5 * rnd()), w * 0.55, len * (0.45 + 0.2 * rnd()), deep + 1);
    }
  };
  for (const [x, a] of [[-2.35, 1.5], [-2.0, 1.75], [-1.45, 1.5], [0.68, 1.75], [0.95, 1.45], [1.22, 1.62], [3.1, 1.6]] as const) grow(x, 0.16, a, 0.024, 5.2, 0);
  for (const [x, y] of [[-6.1, 3.6], [-4.9, 3.6], [-3.7, 3.6], [-2.8, 3.6], [3.7, 3.9], [4.8, 3.9], [5.9, 3.9]] as const) grow(x, y, 1.2 + 0.7 * hash(x), 0.012, 2.0, 1);
  /* what the stems do not reach is sown thinly, thicker overhead */
  for (let i = 0; i < 2900; i++) { const x = -6.2 + 12.3 * rnd(), y = 0.4 + 5.3 * Math.sqrt(rnd()); if (rnd() < 0.12 + 0.88 * Math.min(1, Math.max(0, (y - 1.6) / 2.2))) leaf(x, y, Math.PI * 2 * rnd(), 0.115 + 0.07 * rnd()); }
  const k = new Kit(), made = (p: number[]): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); return g; };
  k.put(made(bark), BARK, [0, 0, 0]);
  tris.forEach((t, i) => k.put(made(t), LEAF[i]!, [0, 0, 0]));
  return k.done();
}

/** A turned column on a square foot, twisted like a rope, ivy wound up in its groove. Its top is 3.45 m over the floor. */
export function ivyColumnGeometry(): THREE.BufferGeometry {
  const k = new Kit(), WHITE = 0xe6decb, STONE = 0xcfc4aa, n = 18, m = 54, y0 = 0.72, y1 = 3.3, R = 0.125, TURN = 5.2;
  k.box(0.44, 0.5, 0.44, STONE, [0, 0.25, 0]).box(0.5, 0.07, 0.5, WHITE, [0, 0.5, 0]).box(0.5, 0.09, 0.5, WHITE, [0, 0.045, 0]);
  k.lathe([[0.2, 0.53], [0.21, 0.57], [0.16, 0.61], [0.18, 0.65], [0.13, 0.72]], WHITE, [0, 0, 0], 0, 20).lathe([[0.13, 3.28], [0.17, 3.32], [0.15, 3.35], [0.21, 3.4], [0.21, 3.45], [0.001, 3.45]], WHITE, [0, 0, 0], 0, 20);
  const pos: number[] = [], idx: number[] = [], at = (a: number, y: number): [number, number, number] => { const r = R * (1 + 0.24 * Math.cos(2 * a - TURN * (y - y0))); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) pos.push(...at((i / n) * Math.PI * 2, y0 + ((y1 - y0) * j) / m));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  k.put(g, WHITE, [0, 0, 0]);
  /* the ivy is wound up in both grooves: leaves of five fingers, each a kite folded a little */
  for (let i = 0; i < 420; i++) {
    const y = y0 - 0.1 + (y1 - y0 + 0.15) * (i / 420), a = (TURN * (y - y0) + Math.PI) / 2 + (i % 2) * Math.PI + 0.7 * (hash(i) - 0.5), r = R * 0.95 + 0.03 + 0.03 * hash(i + 40), s = 0.032 + 0.022 * hash(i + 90);
    k.put(new THREE.CircleGeometry(s, 5, hash(i + 3) * 3), [0x4c5b38, 0x5f6d44, 0x3e4b2e][i % 3]!, [Math.cos(a) * r, y, Math.sin(a) * r], [0.5 * (hash(i + 7) - 0.7), H - a + 0.7 * (hash(i + 11) - 0.5), 0]);
  }
  return k.done();
}

/** An armchair of the old house: a round buttoned back, a dark frame, flowered stuff, a square of white lace pinned cornerwise on the back; it looks to −z. */
export function laceChairGeometry(): THREE.BufferGeometry {
  const k = new Kit(), WOOD = 0x3c281c, STUFF = 0xa89a80, FLOWER = [0x8a5148, 0x6d7550, 0xc9b48e], LACE = 0xf4f0e4;
  /* the back: an oval cushion in its frame, leaning */
  k.group((b) => {
    b.put(new THREE.SphereGeometry(0.32, 22, 14).scale(1, 1.22, 0.24), STUFF, [0, 0, 0]).put(new THREE.TorusGeometry(0.325, 0.026, 8, 36).scale(1, 1.22, 1), WOOD, [0, 0, 0.025]);
    b.put(new THREE.TorusGeometry(0.07, 0.022, 6, 14, Math.PI), WOOD, [0, 0.4, 0.02]);
    b.box(0.31, 0.31, 0.006, LACE, [0, 0.04, -0.083], [0, 0, Math.PI / 4]);
    for (let i = 0; i < 9; i++) for (const m of [0, 1]) b.cyl(0.013, 0.013, 0.005, LACE, [(m ? -1 : 1) * (0.215 - i * 0.026), 0.04 - i * 0.026, -0.082], [H, 0, 0], 8);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.13 + 0.16 * hash(i), x = Math.cos(a) * r, y = Math.sin(a) * r * 1.15; if (Math.abs(x) + Math.abs(y - 0.04) > 0.24) b.put(new THREE.CircleGeometry(0.02 + 0.012 * hash(i + 5), 6), FLOWER[i % 3]!, [x, y, -0.079 * Math.sqrt(Math.max(0.05, 1 - (x / 0.32) ** 2 - (y / 0.39) ** 2)) - 0.004], [0, Math.PI, 0]); }
  }, [0, 0.82, 0.25], [0.2, 0, 0]);
  /* the seat, its fringe, the legs, the short arms */
  k.put(new THREE.SphereGeometry(0.33, 22, 12).scale(1.02, 0.3, 0.95), STUFF, [0, 0.41, -0.04]).cyl(0.325, 0.325, 0.1, WOOD, [0, 0.34, -0.04], undefined, 26).cyl(0.332, 0.336, 0.055, 0x8a7458, [0, 0.29, -0.04], undefined, 26);
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.07 + 0.2 * hash(i + 20); k.flat(0.05, 0.035, FLOWER[i % 3]!, [Math.cos(a) * r, 0.41 + 0.099 * Math.sqrt(1 - (r / 0.335) ** 2) + 0.004, -0.04 + Math.sin(a) * r], [0, a, 0]); }
  for (const s of [-1, 1]) {
    k.stick([s * 0.22, 0.3, -0.24], [s * 0.25, 0, -0.29], 0.026, 0.014, WOOD, 8).stick([s * 0.2, 0.3, 0.2], [s * 0.23, 0, 0.29], 0.024, 0.015, WOOD, 8);
    k.stick([s * 0.31, 0.68, 0.17], [s * 0.36, 0.6, -0.1], 0.022, 0.026, WOOD, 8).stick([s * 0.36, 0.6, -0.1], [s * 0.32, 0.36, -0.14], 0.024, 0.018, WOOD, 8).put(new THREE.SphereGeometry(0.05, 10, 8).scale(0.9, 0.7, 1.7), STUFF, [s * 0.345, 0.655, 0.0]);
  }
  return k.done();
}

/** A hanging ring of candles, as in the rooms beyond the door; the hook is y = 0. The flames glow. */
export function candleRingGeometry(): THREE.BufferGeometry {
  const k = new Kit(), BR = 0x7a5e30;
  k.stick([0, 0, 0], [0, -0.75, 0], 0.008, 0.008, BR, 6).ball(0.06, BR, [0, -0.78, 0], 1.3).lathe([[0.001, -0.02], [0.09, 0.01], [0.15, 0.07], [0.13, 0.08], [0.001, 0.04]], BR, [0, -0.98, 0], 0, 20).stick([0, -0.8, 0], [0, -0.95, 0], 0.015, 0.03, BR, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    k.stick([x * 0.12, -0.92, z * 0.12], [x * 0.3, -1.0, z * 0.3], 0.01, 0.009, BR, 6).stick([x * 0.3, -1.0, z * 0.3], [x * 0.4, -0.88, z * 0.4], 0.009, 0.009, BR, 6);
    k.cyl(0.03, 0.022, 0.018, BR, [x * 0.4, -0.875, z * 0.4], undefined, 10).cyl(0.0095, 0.0095, 0.12, 0xf0e8d2, [x * 0.4, -0.806, z * 0.4], undefined, 8).put(new THREE.SphereGeometry(0.011, 8, 6).scale(0.8, 1.9, 0.8), 0xffd890, [x * 0.4, -0.727, z * 0.4], undefined, 1);
  }
  return k.done();
}

/** The curtain drawn right back while a play goes on: each half gathered against the portal. At the portal's own origin. */
export function curtainOpenGeometry(): THREE.BufferGeometry {
  const k = new Kit(), { r, y, stage } = ARCH, PALE = 0xa79f80, DEEP = 0x5f5a42, RAIL = 8.3;
  for (const m of [-1, 1]) {
    const x0 = 5.55, x1 = r - 0.04, n = 16;
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, x = (a + b) / 2, up = Math.min(RAIL, y + Math.sqrt(Math.max(0, r * r - x * x)) - 0.05), za = i % 2 ? 0.13 : -0.13;
      for (const [y0, y1, c] of [[stage + 0.04, 3.05, DEEP], [3.05, up, PALE]] as const) if (y1 > y0) k.box(Math.hypot(b - a, 0.26) + 0.004, y1 - y0, 0.012, c, [m * x, (y0 + y1) / 2, -0.75], [0, Math.atan2(za * 2, b - a) * m, 0]);
    }
  }
  /* the pelmet over the opening, sown with small triangles, as over the drawn curtain */
  const half = Math.sqrt(r * r - (RAIL - y) ** 2), s = new THREE.Shape(), a = Math.asin((RAIL - y) / r);
  s.moveTo(-half, RAIL); s.absarc(0, y, r, Math.PI - a, a, true); s.closePath();
  k.put(new THREE.ShapeGeometry(s, 32), 0x9a9272, [0, 0, -0.56]).box(2 * half, 0.1, 0.08, 0x3f2c1c, [0, RAIL, -0.58]);
  for (let i = 0; i < 17; i++) {
    const u = (i % 6) - 2.5 + (i % 12 > 5 ? 0.5 : 0), x = u * 1.55, yy = RAIL + 0.5 + Math.floor(i / 6) * 0.85;
    if (Math.hypot(x, yy - y) < r - 0.4) k.put(new THREE.RingGeometry(0.1, 0.19, 3, 1, -H), 0x5a5440, [x, yy, -0.553]).put(new THREE.CircleGeometry(0.045, 3, -H), 0xc8bf9c, [x, yy, -0.552]);
  }
  return k.done();
}

/** A tall window of the nursery with its half-round light, the shutters to behind it: day comes through the cracks. It looks to −z, its sill at the floor. */
export function nurseryWindowGeometry(): THREE.BufferGeometry {
  const k = new Kit(), WHITE = 0xcfc7b2, BOARD = 0x4a4438, DAY = 0xe8ecdc, W = 0.5, SPRING = 2.75;
  for (const s of [-1, 1]) k.box(0.15, SPRING, 0.12, WHITE, [s * (W + 0.075), SPRING / 2, 0]).box(0.05, 2.35, 0.06, WHITE, [s * (W - 0.02), 1.3, 0]);
  k.box(2 * W + 0.3, 0.16, 0.13, WHITE, [0, 0.08, 0]).box(2 * W + 0.36, 0.13, 0.16, WHITE, [0, SPRING - 0.06, 0]).box(2 * W, 0.045, 0.05, WHITE, [0, 1.35, 0]).box(0.045, 2.5, 0.05, WHITE, [0, 1.35, 0]).box(2 * W, 0.045, 0.05, WHITE, [0, 2.1, 0]);
  k.put(new THREE.TorusGeometry(W + 0.075, 0.075, 6, 24, Math.PI), WHITE, [0, SPRING, 0]).put(new THREE.TorusGeometry(0.16, 0.025, 5, 12, Math.PI), WHITE, [0, SPRING, 0]);
  for (const a of [0.55, 1.05, H, 2.09, 2.59]) k.rod([Math.cos(a) * 0.16, SPRING + Math.sin(a) * 0.16, 0], [Math.cos(a) * W, SPRING + Math.sin(a) * W, 0], 0.03, WHITE);
  /* the boards of the shutters behind, and the light between them */
  k.box(2 * W, SPRING, 0.02, BOARD, [0, SPRING / 2, 0.07]).put(new THREE.CircleGeometry(W, 20, 0, Math.PI), 0x8e9488, [0, SPRING, 0.06], [0, Math.PI, 0], 0.25);
  for (const [x, w, y0, y1] of [[-0.31, 0.012, 0.3, 2.6], [-0.12, 0.02, 0.2, 2.6], [0.02, 0.03, 0.35, 2.55], [0.2, 0.012, 0.2, 2.4], [0.36, 0.018, 0.5, 2.6]] as const) k.box(w, y1 - y0, 0.004, DAY, [x, (y0 + y1) / 2, 0.056], undefined, 0.6);
  return k.done();
}
