/* tests/river.test.ts — a town's river out of the relief's marks (field3d/river.ts, BOARD L-18): it is never torn, and its banks
   meet the water where the water ends. On the measured grounds of the four towns. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { City } from '../src/field3d/city';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { EDGE, LIFT, riverOf } from '../src/field3d/river';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

const TOWNS = ['smolensk', 'moscow', 'petersburg', 'paris'];
const read = async (id: string): Promise<Ground> => {
  const m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === id)!;
  const { heights, marks } = await groundOf(m);
  return new Ground(m, heights, marks);
};
/** the cells one can reach from a cell over neighbours that pass */
const reach = (cols: number, rows: number, from: number, ok: (k: number) => boolean, diagonal: boolean): Set<number> => {
  const seen = new Set([from]), queue = [from];
  for (let k = queue.pop(); k !== undefined; k = queue.pop()) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!diagonal && di && dj) continue;
    const i = (k % cols) + di, j = ((k / cols) | 0) + dj, q = j * cols + i;
    if (i >= 0 && j >= 0 && i < cols && j < rows && !seen.has(q) && ok(q)) { seen.add(q); queue.push(q); }
  }
  return seen;
};

describe('what stands by the river', () => {
  it('builds no house in the water, and brings every bridge to land', async () => {
    const g = await read('moscow'); g.fitRiver();
    const m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'moscow')!, plan = readPlan(relief(planOf(m.files.ground)), g)!;
    /* the quarters the river runs through: the plan's outlines and the survey's river differ by some tens of metres */
    const blocks = plan.city!.blocks.filter((b) => b.p.some((q) => g.waterAt(q.x, q.z) > EDGE)).slice(0, 40);
    expect(blocks.length).toBeGreaterThan(20);
    const c = new City(g, { ...plan.city!, blocks }, { ...plan.masonry!, walls: [], towers: [], buildings: [] }, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    expect(c.stats.houses).toBeGreaterThan(100);
    const at = (c.group.children[0] as THREE.Mesh).geometry.getAttribute('position');
    let deep = 0;
    for (let k = 0; k < at.count; k++) if (g.waterAt(at.getX(k), at.getZ(k)) > EDGE) deep++;
    expect(deep / at.count).toBeLessThan(.001);
    c.dispose();
    for (const id of ['moscow', 'smolensk']) {
      const gg = id === 'moscow' ? g : await read(id); if (gg !== g) gg.fitRiver();
      const mm = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === id)!, p = readPlan(relief(planOf(mm.files.ground)), gg)!;
      const bridges = p.masonry!.buildings.filter((b) => b.kind === 'bridge' && b.to);
      expect(bridges.length).toBeGreaterThan(0);
      for (const b of bridges) {
        const L = Math.hypot(b.to!.x - b.x, b.to!.z - b.z), ux = (b.to!.x - b.x) / L, uz = (b.to!.z - b.z) / L;
        const q = buildWorks(gg, [], [], { ...p.masonry!, walls: [], towers: [], castles: [], buildings: [b] }).getAttribute('position');
        let a = Infinity, z = -Infinity;
        for (let k = 0; k < q.count; k++) { const s = (q.getX(k) - b.x) * ux + (q.getZ(k) - b.z) * uz; a = Math.min(a, s); z = Math.max(z, s); }
        for (const s of [a, z]) expect(gg.waterAt(b.x + ux * s, b.z + uz * s)).toBeLessThan(EDGE);
      }
    }
  });
});

describe('a town’s river', () => {
  it.each(TOWNS)('%s: the water runs unbroken along the whole of its marks', async (id) => {
    const g = await read(id), r = riverOf(g)!, { cols, rows } = g;
    /* the river: the marks' longest body, a gap of a cell allowed */
    const wet = (k: number): boolean => (g.marks[k]! & 4) !== 0, near = new Uint8Array(cols * rows);
    for (let k = 0; k < near.length; k++) if (wet(k)) for (const d of [0, 1, cols, cols + 1]) near[k + d] = 1;
    const left = new Set<number>(); for (let k = 0; k < near.length; k++) if (wet(k)) left.add(k);
    let body: number[] = [];
    while (left.size) { const part = reach(cols, rows, left.values().next().value!, (k) => near[k] === 1, true); const own = [...part].filter((k) => left.delete(k)); if (own.length > body.length) body = own; }
    expect(body.length).toBeGreaterThan(300);
    const drawn = (k: number): boolean => r.share[k]! >= EDGE;
    const seen = reach(cols, rows, body.find(drawn)!, drawn, false);
    /* every cell of it is in the one sheet, or next to it */
    const off = body.filter((k) => ![0, 1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -1 - cols].some((d) => seen.has(k + d)));
    expect(off.length).toBe(0);
  });

  it.each(TOWNS)('%s: the bank crosses the water’s surface where the water ends', async (id) => {
    const g = await read(id), was = g.h.slice();
    g.fitRiver();
    const r = g.river!, { cols, rows } = g, off: number[] = [];
    let raised = 0, wrong = 0, touched = 0;
    for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) for (const d of [1, cols]) {
      const a = j * cols + i, b = a + d, sa = r.share[a]! - EDGE, sb = r.share[b]! - EDGE;
      if (sa * sb >= 0) continue;
      const ya = g.h[a]! - r.level[a]! - LIFT, yb = g.h[b]! - r.level[b]! - LIFT;
      if (ya * yb > 1e-4) wrong++;
      off.push(Math.abs(sa / (sa - sb) - ya / (ya - yb)));
    }
    off.sort((x, y) => x - y);
    /* within a third of a cell nearly everywhere: a smooth line, not a saw */
    expect(off[Math.floor(off.length * .9)]!).toBeLessThan(.34);
    for (let k = 0; k < was.length; k++) {
      if (r.share[k]! < .1) { if (g.h[k] !== was[k]) touched++; continue; }
      if (r.share[k]! < EDGE) raised = Math.max(raised, g.h[k]! - Math.max(was[k]!, r.level[k]! + LIFT));
    }
    /* the land keeps its side of the water at every bank, and is as surveyed away from it */
    expect({ wrong, touched }).toEqual({ wrong: 0, touched: 0 });
    expect(raised).toBeLessThan(.5);
  });
});
