/* field3d/room/shapes/torzhok.ts — the things of the post station at Torzhok (data/eras/timemachine/torzhok-1812.ts; board F-45).
   Schemes of their kind: no document measures the samovar, the packet or the prints of that house.

   - torzhok-samovar: a brass samovar on its tray: the body, the neck with its lid, the chimney, the tap, two handles.
   - torzhok-packet: a packet for the sovereign: thick paper folded to an envelope, corded crosswise, five seals of red wax — one in
     the middle, one at each corner. It has no action: the rider does not open what he carries.
   - torzhok-kartinki: four prints in dark frames on a wall — «the story of the prodigal son» (Pushkin, «The Stationmaster»): each a
     pale sheet with a dark blot of a scene and a line of verse under it. Built upright, its back to the wall.
   - torzhok-bell: the bow of a troika's middle horse with its bell: the painted bow, the ring, the bell and its tongue. */
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const BRASS = 0xc09a4a, BRASS_DARK = 0x8a6c30, PAPER = 0xe6dcc4, PAPER_OLD = 0xd6caac, WAX = 0x9c2a22, CORD = 0x8a7a5c, FRAME = 0x3a2a1e, INK = 0x2b2622, WOOD = 0x6f563e, PAINT = 0x7a2f22;

export const SHAPES_TORZHOK: Record<string, Shape> = {
  'torzhok-samovar': () => {
    const k = new Kit();
    k.cyl(0.19, 0.19, 0.012, BRASS_DARK, [0, 0.006, 0], undefined, 20);
    k.cyl(0.07, 0.09, 0.05, BRASS_DARK, [0, 0.037, 0], undefined, 16);
    k.cyl(0.11, 0.135, 0.07, BRASS, [0, 0.097, 0], undefined, 20).cyl(0.135, 0.135, 0.17, BRASS, [0, 0.217, 0], undefined, 20).cyl(0.135, 0.1, 0.06, BRASS, [0, 0.332, 0], undefined, 20);
    k.cyl(0.1, 0.085, 0.03, BRASS_DARK, [0, 0.377, 0], undefined, 18).cyl(0.045, 0.04, 0.12, BRASS, [0, 0.452, 0], undefined, 12).cyl(0.055, 0.05, 0.02, BRASS_DARK, [0, 0.522, 0], undefined, 12);
    /* the tap, and a handle on either side */
    k.cyl(0.012, 0.012, 0.08, BRASS_DARK, [0, 0.13, 0.17], [Math.PI / 2, 0, 0], 8).box(0.012, 0.05, 0.03, BRASS_DARK, [0, 0.16, 0.2]);
    for (const s of [-1, 1]) k.box(0.012, 0.012, 0.05, BRASS_DARK, [s * 0.15, 0.27, 0]).box(0.035, 0.07, 0.018, 0x4a3324, [s * 0.185, 0.27, 0]);
    return k.done();
  },
  'torzhok-packet': () => {
    const k = new Kit(), W = 0.26, D = 0.17, top = 0.0125;
    k.box(W, 0.012, D, PAPER, [0, 0.006, 0]);
    k.box(W + 0.004, 0.0015, 0.004, CORD, [0, top, 0]).box(0.004, 0.0015, D + 0.004, CORD, [0, top, 0]);
    k.cyl(0.02, 0.021, 0.005, WAX, [0, top + 0.002, 0], undefined, 16);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.cyl(0.012, 0.013, 0.004, WAX, [x * (W / 2 - 0.03), top + 0.001, z * (D / 2 - 0.026)], undefined, 12);
    /* the lines of the address */
    for (let i = 0; i < 3; i++) k.box(0.1 - i * 0.02, 0.0006, 0.0022, INK, [-0.045, top, 0.035 + i * 0.012]);
    return k.done();
  },
  'torzhok-kartinki': () => {
    const k = new Kit(), w = 0.34, h = 0.27, gap = 0.08;
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * (w + gap), y = 0.16;
      k.box(w, h, 0.012, FRAME, [x, y, 0.006]).box(w - 0.04, h - 0.04, 0.004, i % 2 ? PAPER : PAPER_OLD, [x, y, 0.014]);
      /* the scene: a dark figure or two, a patch of ground; the verse under it */
      k.box(0.07, 0.1, 0.002, INK, [x - 0.05, y + 0.01, 0.017]).box(0.05, 0.08, 0.002, 0x5a4a3a, [x + 0.05, y, 0.017]).box(w - 0.1, 0.012, 0.002, 0x7a6a50, [x, y - 0.055, 0.017]);
      k.box(w - 0.09, 0.006, 0.002, INK, [x, y - 0.085, 0.017]).box(w - 0.14, 0.006, 0.002, INK, [x, y - 0.1, 0.017]);
    }
    return k.done();
  },
  'torzhok-bell': () => {
    const k = new Kit();
    /* the bow: a painted arch of bent wood in short straight pieces */
    const N = 12, R = 0.36;
    for (let i = 0; i < N; i++) {
      const a = Math.PI * (i + 0.5) / N;
      k.box((Math.PI * R) / N + 0.012, 0.05, 0.06, i % 3 ? WOOD : PAINT, [Math.cos(a) * R, Math.sin(a) * R * 1.25 + 0.03, 0], [0, 0, a + Math.PI / 2]);
    }
    k.cyl(0.008, 0.008, 0.05, BRASS_DARK, [0, R * 1.25 - 0.02, 0], undefined, 8);
    k.cyl(0.02, 0.05, 0.07, BRASS, [0, R * 1.25 - 0.08, 0], undefined, 14).cyl(0.052, 0.056, 0.012, BRASS, [0, R * 1.25 - 0.121, 0], undefined, 14);
    k.ball(0.012, BRASS_DARK, [0, R * 1.25 - 0.125, 0]);
    return k.done();
  },
};

export const FEEL_TORZHOK: Record<string, Feel> = { 'torzhok-samovar': 'metal', 'torzhok-packet': 'paper', 'torzhok-kartinki': 'paper', 'torzhok-bell': 'metal' };
