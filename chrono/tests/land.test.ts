import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildFabric } from '../src/field3d/room/fabric';
import { apronOf, buildTurf, planOf, plateauGeometry } from '../src/field3d/room/land';
import { LEAF_CUT_GLSL, leafSheet, onSheet, TILES, type Tile } from '../src/field3d/room/leaves';
import { treeGeometry, TREE_HEIGHT } from '../src/field3d/room/nature';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { FabricPart, RoomScene, Tree, Water } from '../src/types/sandbox';

/* L-10: the ground and the trees of the 1:1 scenes */
const scene = (parts: FabricPart[], over: Partial<RoomScene> = {}): RoomScene => ({
  id: 'x', date: '1812-07-01', lat: 55, items: [], fabric: { parts }, spaces: [{ id: 'yard', name: '', kind: 'yard', bounds: [-20, 20, -20, 20], ceiling: 40 }], ...over,
} as unknown as RoomScene);
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material']): FabricPart => ({ kind: 'box', at: [x, y, z], size: [w, h, d], material } as FabricPart);
const planned = (data: RoomScene) => {
  const built = buildFabric(data.fabric, true), map = new Map<FabricPart['material'], THREE.BufferGeometry>();
  built.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && ['grass', 'earth', 'board', 'brick'].includes(m.name)) map.set(m.name as FabricPart['material'], m.geometry); });
  const plan = planOf(data, map)!;
  return { built, plan, at: (x: number, z: number) => plan.top[Math.floor((z - plan.z0) / plan.cell) * plan.nx + Math.floor((x - plan.x0) / plan.cell)]! };
};

describe('the standing grass', () => {
  it('grows on turf only: not on a path, in a house, on a road, in the water or under a thing', () => {
    const data = scene([box(0, -0.3, 0, 200, 0.3, 200, 'grass'), box(8, -0.28, 0, 3, 0.3, 40, 'earth'), box(-10, 0, -10, 6, 0.1, 6, 'board'), box(-10, 3, -10, 7, 0.2, 7, 'brick'), box(-10, 2.4, 8, 6, 0.2, 6, 'brick')], {
      roads: [{ line: [[-20, 15], [20, 15]], width: 3, surface: 'dirt', note: {} }], water: [{ id: 'w', kind: 'pond', bounds: [12, 18, -18, -12], level: -0.05, note: {} }],
      items: [{ id: 'i', at: [0, 0, 0] }],
    } as unknown as Partial<RoomScene>);
    const { built, at } = planned(data);
    expect(at(3, 3)).toBeCloseTo(0, 5);
    for (const [x, z, what] of [[8, 5, 'path'], [-10, -10, 'house'], [2, 15, 'road'], [15, -15, 'pond'], [0, 0, 'thing']] as const) expect(at(x, z), what).toBeNaN();
    /* under a bough or an eave higher than a man it still grows */
    expect(at(-10, 8)).toBeCloseTo(0, 5);
    built.dispose();
  });

  it('is one draw, and none where there is no turf', () => {
    const data = scene([box(0, -0.3, 0, 200, 0.3, 200, 'grass')]), built = buildFabric(data.fabric, true), turf = buildTurf(data, [1, 0], 0, '')!;
    expect(turf.draws).toBe(1); expect((turf.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount * 7).toBeLessThan(110000);
    turf.dispose(); built.dispose();
    const bare = scene([box(0, -0.3, 0, 200, 0.3, 200, 'earth')]), other = buildFabric(bare.fabric, true);
    expect(buildTurf(bare, [1, 0], 0, '')).toBeNull(); other.dispose();
  });
});

describe('the land', () => {
  it('a plateau keeps its given top and runs out in slopes, no wall anywhere', () => {
    const g = plateauGeometry(480, 80, 900), p = g.getAttribute('position'), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    let steepest = 1, topX = 0, down = 0;
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      n.subVectors(b, a).cross(c.clone().sub(a)); if (n.length() < 1e-3) continue; n.normalize();
      if (n.y < 0) down++;
      steepest = Math.min(steepest, n.y);
      for (const v of [a, b, c]) if (v.y > 39.99) topX = Math.max(topX, Math.abs(v.x));
    }
    expect(topX).toBeCloseTo(240, 3); expect(down).toBe(0); expect(steepest).toBeGreaterThan(0.38);
    g.dispose();
  });
});

describe('the country beyond', () => {
  it('goes on from the edge of the sheet to the haze or to the town on the horizon, face up, with no gap at the corners', () => {
    for (const [proxy, far] of [[undefined, 1500], [720, 669.6]] as const) {
      const a = apronOf([box(0, -0.06, 0, 500, 0.05, 500, 'grass')], proxy)!, p = a.geometry.getAttribute('position');
      let area = 0, out = 0;
      for (let i = 0; i < p.count; i += 3) {
        const [ax, az, bx, bz, cx, cz] = [p.getX(i), p.getZ(i), p.getX(i + 1), p.getZ(i + 1), p.getX(i + 2), p.getZ(i + 2)], s = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
        expect(s).toBeGreaterThan(-1e-3); area += s / 2;
        for (const k of [i, i + 1, i + 2]) out = Math.max(out, Math.hypot(p.getX(k), p.getZ(k)));
      }
      expect(out).toBeCloseTo(far, 1); expect(area / (Math.PI * far * far - 250000)).toBeCloseTo(1, 1);
      a.geometry.dispose();
    }
    /* a sheet that reaches the haze by itself, or a street with no land, gets none */
    expect(apronOf([box(0, -0.1, 0, 2000, 0.05, 2000, 'grass')])).toBeNull(); expect(apronOf([box(0, -0.1, 0, 60, 0.05, 60, 'earth')])).toBeNull();
  });
  it('a court of trodden earth, of snow or of paving goes on too, in its own wash; an indoor floor does not (L-49)', () => {
    for (const m of ['earth', 'snow', 'cobble'] as const) { const court = { ...box(0, -0.06, 0, 96, 0.05, 80, m), tint: 0x9aa3b0 }, a = apronOf([court])!; expect(a.material).toBe(m); expect(a.like).toBe(court); a.geometry.dispose(); }
    expect(apronOf([box(0, -0.06, 0, 96, 0.05, 80, 'parquet')])).toBeNull();
  });
  it('goes round what lies lower beside the sheet, a canal and its farther quay, and never over it', async () => {
    /** is the place under one of the ring's triangles */
    const over = (parts: FabricPart[], water: Water[], x: number, z: number): boolean => {
      const p = apronOf(parts, undefined, water)!.geometry.getAttribute('position');
      const side = (i: number, j: number): number => (p.getX(j) - p.getX(i)) * (z - p.getZ(i)) - (p.getZ(j) - p.getZ(i)) * (x - p.getX(i));
      for (let i = 0; i < p.count; i += 3) { const a = side(i, i + 1), b = side(i + 1, i + 2), c = side(i + 2, i); if ((a > 1e-3 && b > 1e-3 && c > 1e-3) || (a < -1e-3 && b < -1e-3 && c < -1e-3)) return true; }
      return false;
    };
    const quays = [box(0, -0.06, 0, 240, 0.06, 130, 'cobble'), box(0, -0.06, 95, 240, 0.06, 20, 'cobble')], canal = { id: 'c', kind: 'canal', bounds: [-120, 120, 65, 85], level: -1.9 } as unknown as Water;
    expect(over(quays.slice(0, 1), [], 3, 75)).toBe(true); expect(over(quays, [canal], 3, 75)).toBe(false); expect(over(quays, [canal], 3, 97)).toBe(false); expect(over(quays, [canal], 3, 131)).toBe(true);
    /* and so in every scene: no water that lies lower is covered */
    let seen = 0;
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(), a = apronOf(s.fabric.parts, undefined, s.water); if (!a) continue;
      const y = a.geometry.getAttribute('position').getY(0);
      for (const w of (s.water ?? []).filter((q) => q.level < y - 0.05)) for (const u of [0.07, 0.5, 0.93]) for (const v of [0.1, 0.5, 0.9]) {
        const [x0, x1, z0, z1] = w.bounds; seen++; expect(over(s.fabric.parts, s.water!, x0 + (x1 - x0) * u, z0 + (z1 - z0) * v), `${id} ${w.id}`).toBe(false);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('the trees', () => {
  it('every kind stands at its height, its crown of leaves cut from the sheet, light enough for a wood', () => {
    for (const tree of Object.keys(TREE_HEIGHT) as Tree[]) {
      const g = treeGeometry(tree, 'leaf'), card = g.getAttribute('card'), p = g.getAttribute('position'); g.computeBoundingBox();
      let cards = 0, bad = 0;
      for (let i = 0; i < card.count; i++) { if (card.getX(i) >= 0) cards++; if (!Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)) || card.getX(i) > 1 || card.getY(i) > 1) bad++; }
      expect(bad, tree).toBe(0); expect(g.boundingBox!.max.y, tree).toBeCloseTo(TREE_HEIGHT[tree], 3);
      expect(p.count / 3, tree).toBeLessThan(1500);
      if (tree !== 'reed') expect(cards, tree).toBeGreaterThan(300);
      g.dispose();
    }
  });

  it('the sheet has leaf and gap in every tile, is the same at every build and goes when the last scene lets it go', () => {
    const one = leafSheet(), two = leafSheet(), px = one.map.image.data as Uint8Array, w = one.map.image.width as number, h = one.map.image.height as number;
    expect(two.map).toBe(one.map);
    for (const tile of Object.keys(TILES) as Tile[]) {
      let on = 0; const [u0] = onSheet(tile, 0, 0), [u1] = onSheet(tile, 1, 1), x0 = Math.ceil(u0 * w), x1 = Math.floor(u1 * w);
      for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) if (px[(y * w + x) * 4 + 3]! > 127) on++;
      const share = on / ((x1 - x0) * h);
      /* leaves close most of their tile; bare twigs (L-47) leave the sky between them */
      const [least, most] = tile === 'twigs' || tile === 'withes' ? [0.1, 0.4] : [0.25, 0.93];
      expect(share, tile).toBeGreaterThan(least); expect(share, tile).toBeLessThan(most);
    }
    const copy = px.slice(); let gone = 0; one.map.addEventListener('dispose', () => gone++);
    one.drop(); one.drop(); expect(gone).toBe(0); two.drop(); expect(gone).toBe(1);
    const again = leafSheet(); expect(again.map).not.toBe(one.map); expect((again.map.image.data as Uint8Array).every((v, i) => v === copy[i])).toBe(true); again.drop();
    expect(LEAF_CUT_GLSL).toContain('discard');
  });
});
