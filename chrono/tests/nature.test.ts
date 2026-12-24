import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import type { Grove, Road, RoomScene, Tree, Water } from '../src/types/sandbox';
import {
  buildGroves, buildOutdoors, buildSmoke, buildWater, foamAt, placeGrove, seasonOf, seedOf, shoreDistance, treeGeometry, TREE_HEIGHT, windOf,
} from '../src/field3d/room/nature';
import { leafSheet, TILES } from '../src/field3d/room/leaves';
import { buildClutter, buildRoads, CLUTTER, roadColumns, roadFrames, roadRibbon, type Thing } from '../src/field3d/room/streets';

const note = { text: 'test', provenance: [], evidence: 'reconstruction' as const, basis: 'test' };
const TREES: Tree[] = ['oak', 'birch', 'pine', 'spruce', 'lime', 'apple', 'willow', 'poplar', 'cypress', 'stone-pine', 'olive', 'shrub', 'reed'];
/* the people of a crowd, `sitter` and `stander`, are no things: tests/throng.test.ts */
const KINDS: Thing[] = ['cart', 'barrel', 'amphora', 'stele', 'lantern', 'torch', 'crate', 'sack', 'haystack', 'woodpile', 'boat', 'longship',
  'cog', 'cross', 'bench', 'well', 'bollard', 'fence', 'tent', 'bell', 'ship', 'anchor', 'cannon', 'jetty', 'cartwheel', 'stall',
  /* 2.11 */ 'campfire', 'shalash', /* 2.14 */ 'horse', /* 2.15 */ 'droshky', /* 2.16 */ 'chandelier', /* 2.19 */ 'arms-stack', /* 2.20 */ 'loom', 'gas-jet', 'bunk', 'peat', 'wall-lamp', 'portal', 'stage-curtain', 'theatre-seat', 'floodlight', 'hall-lamp', 'bronze-garland', 'bronze-apples', 'bronze-still', 'bronze-raised', 'piano', 'chair', 'caryatid', 'vase-denis',
  /* 2.21 */ 'armchair-silk', 'sofa-silk', 'armchair-modern', 'chair-cane', 'armchair-cane', 'chair-birch', 'chair-cretonne', 'armchair-cretonne', 'armchair-covered',
  'couch-cane', 'divan-turkish', 'bed-iron', 'camp-bed', 'table-dining', 'table-oak', 'table-small', 'table-round', 'table-round6', 'table-octagon',
  'table-card', 'table-cloth', 'desk-pedestal', 'desk-office', 'desk-lady', 'buffet', 'cupboard-low', 'wardrobe', 'bookcase', 'etagere',
  'dressing-table', 'washstand', 'flower-stand', 'wheelchair', 'trumeau', 'fireplace', 'piano-covered', 'plank-fence', 'painting-wood', 'painting-wood-black', 'painting-varnish',
  /* S-6 */ 'orchard-paper', 'ivy-column', 'lace-chair', 'candle-ring', 'curtain-open', 'nursery-window',

  /* 2.26 */ 'duma-seat', 'duma-desk', 'duma-desk-pad', 'chairman-chair', 'chairman-desk', 'kafedra', 'rail-oak', 'gallery-bench', 'wall-clock', 'portrait-full',
  'frame-empty', 'table-baize', 'table-committee', 'table-halfround', 'armchair-leather', 'sofa-leather', 'chair-leather', 'bench-silk', 'mirror-great',
  'board-bench', 'stool', 'desk-set', 'paper-heap', 'rifle-stack', 'greatcoat-sleeper',
  /* 2.27 */ 'sofa-worn', 'armchair-worn', 'chair-vienna', 'coats-hung', 'wash-set',
  /* 2.30 */ 'armchair-empire', 'sofa-empire', 'door-gilt', 'shawl-heap', 'chair-sheeted'];
const tris = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
const finite = (g: THREE.BufferGeometry) => Array.from(g.getAttribute('position').array).every(Number.isFinite);

describe('groves: placement', () => {
  const grove: Grove = { tree: 'birch', at: [[1, 2], [5, 6, 12]], area: { bounds: [-50, 50, 10, 40], count: 60 }, note };
  it('is deterministic and fills the area with the count asked', () => {
    const a = placeGrove(grove, 7), b = placeGrove(grove, 7);
    expect(a).toEqual(b);
    expect(a).toHaveLength(62);
    for (const p of a.slice(2)) {
      expect(p.x).toBeGreaterThanOrEqual(-50); expect(p.x).toBeLessThanOrEqual(50);
      expect(p.z).toBeGreaterThanOrEqual(10); expect(p.z).toBeLessThanOrEqual(40);
    }
    expect(placeGrove(grove, 8)).not.toEqual(a);
  });
  it('keeps explicit trees where they stand and their given height', () => {
    const [p, q] = placeGrove(grove, 1);
    expect([p!.x, p!.z, q!.x, q!.z]).toEqual([1, 2, 5, 6]);
    expect(q!.height).toBe(12);
    expect(p!.height).toBeGreaterThan(TREE_HEIGHT.birch * 0.8);
  });
  it('spaces a scatter as a wood: no two trees almost on top of each other', () => {
    const p = placeGrove({ tree: 'oak', area: { bounds: [0, 100, 0, 100], count: 50 }, note }, 3);
    let min = Infinity;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) min = Math.min(min, Math.hypot(p[i]!.x - p[j]!.x, p[i]!.z - p[j]!.z));
    expect(min).toBeGreaterThan(3);
  });
  it('stands the trees on the grove\'s ground level (a plain below a hill)', () => {
    const g: Grove = { tree: 'olive', y: -66, at: [[0, 0]], area: { bounds: [0, 10, 0, 10], count: 3 }, note };
    expect(placeGrove(g, 1).map((p) => p.y)).toEqual([-66, -66, -66, -66]);
    expect(placeGrove({ ...g, y: undefined }, 1).every((p) => p.y === 0)).toBe(true);
    const built = buildGroves([g], 's')!, m = new THREE.Matrix4(), p = new THREE.Vector3();
    (built.group.children[0] as THREE.InstancedMesh).getMatrixAt(0, m);
    expect(p.setFromMatrixPosition(m).y).toBe(-66);
    built.dispose();
  });
  it('an area seed of its own overrides the scene seed', () => {
    const g: Grove = { tree: 'oak', area: { bounds: [0, 10, 0, 10], count: 5, seed: 42 }, note };
    expect(placeGrove(g, 1)).toEqual(placeGrove(g, 2));
  });
});

describe('groves: seasons and trees', () => {
  it('reads the season from the date and the hemisphere', () => {
    expect(seasonOf('1812-10-15', 55).season).toBe('autumn');
    expect(seasonOf('1812-09-07', 55).k).toBeLessThan(seasonOf('1812-11-07', 55).k);
    expect(seasonOf('1755-01-25', 55).season).toBe('bare');
    expect(seasonOf('1755-07-25', 55).season).toBe('leaf');
    expect(seasonOf('1755-07-25', -34).season).toBe('bare');
    /* B-19: the latitude moves the dates — the south turns later in the autumn and leafs earlier in the spring */
    expect(seasonOf('-000781-09-15', 40).season).toBe('leaf');
    expect(seasonOf('-000781-11-15', 40).season).toBe('autumn');
    expect(seasonOf('1825-11-19', 57.06).season).toBe('bare');          // Mikhailovskoe, 7 (19) November 1825
    expect(seasonOf('1825-11-19', 41.9).season).toBe('autumn');         // Rome on the same day
    expect(seasonOf('0090-12-20', 41.9).season).toBe('bare');
    expect(seasonOf('1812-10-05', 55.16).k).toBeGreaterThan(0.9);       // Tarutino: the gold of early October
    expect(seasonOf('1812-09-13', 55.74).k).toBeLessThan(0.5);          // Fili: the first yellow
    expect(seasonOf('1755-04-20', 55.75).season).toBe('bare');          // Moscow before the buds break
    expect(seasonOf('1755-04-20', 41.9).season).toBe('leaf');           // Rome already in leaf
  });
  for (const tree of TREES) it(`${tree}: builds in every season, about its height, a light geometry`, () => {
    for (const season of ['leaf', 'autumn', 'bare'] as const) {
      const g = treeGeometry(tree, season, 9);
      expect(finite(g)).toBe(true);
      for (const a of ['normal', 'color', 'fall', 'sway', 'leaf']) expect(g.getAttribute(a).count).toBe(g.getAttribute('position').count);
      g.computeBoundingBox();
      const top = g.boundingBox!.max.y;
      expect(top).toBeGreaterThan(TREE_HEIGHT[tree] * 0.75);
      expect(top).toBeLessThan(TREE_HEIGHT[tree] * 1.3);
      expect(tris(g)).toBeLessThan(2600);
      g.dispose();
    }
  });
  it('BOARD L-47: a bare tree is limbs and fine twigs, with no solid lumps, and fills the outline its leaves had', () => {
    for (const tree of ['oak', 'lime', 'apple', 'birch', 'willow', 'poplar', 'shrub'] as const) {
      const g = treeGeometry(tree, 'bare', 11), full = treeGeometry(tree, 'leaf', 7), leaf = g.getAttribute('leaf'), card = g.getAttribute('card'), first = TILES.twigs / Object.keys(TILES).length;
      let twigs = 0, lumps = 0;
      for (let i = 0; i < leaf.count; i++) if (leaf.getX(i) > 0) { if (card.getX(i) > first) twigs++; else lumps++; }
      expect(lumps, tree).toBe(0); expect(twigs / 6, tree).toBeGreaterThan(15);
      g.computeBoundingBox(); full.computeBoundingBox();
      const wide = (b: THREE.Box3): number => b.max.x - b.min.x;
      expect(wide(g.boundingBox!) / wide(full.boundingBox!), tree).toBeGreaterThan(0.6); expect(wide(g.boundingBox!) / wide(full.boundingBox!), tree).toBeLessThan(1.25);
      g.dispose(); full.dispose();
    }
  });
  it('the sky shows through the painted twigs: they cover a part of their card, never most of it', () => {
    const { map, drop } = leafSheet(), { width, height } = map.image, data = map.image.data as Uint8Array, side = width / Object.keys(TILES).length;
    for (const tile of ['twigs', 'withes'] as const) {
      let on = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < side; x++) if (data[(y * width + TILES[tile] * side + x) * 4 + 3]! > 127) on++;
      expect(on / (side * height), tile).toBeGreaterThan(0.06); expect(on / (side * height), tile).toBeLessThan(0.4);
    }
    drop();
  });
  it('one instanced draw a kind, the same trees on every build', () => {
    const groves: Grove[] = [
      { tree: 'oak', area: { bounds: [0, 60, 0, 60], count: 30 }, note },
      { tree: 'birch', at: [[0, 0], [4, 4]], note },
      { tree: 'oak', at: [[-10, -10]], note },
      { tree: 'reed', area: { bounds: [0, 10, 70, 80], count: 20 }, note },
    ];
    const a = buildGroves(groves, 'scene', { date: '1812-08-26', lat: 55.5 })!, b = buildGroves(groves, 'scene', { date: '1812-08-26', lat: 55.5 })!;
    expect(a.draws).toBe(3);
    const meshes = a.group.children as THREE.InstancedMesh[];
    expect(meshes.map((m) => m.count)).toEqual([31, 2, 20]);
    expect(Array.from(meshes[0]!.instanceMatrix.array)).toEqual(Array.from((b.group.children[0] as THREE.InstancedMesh).instanceMatrix.array));
    expect(a.triangles).toBeLessThan(80000);
    a.dispose(); b.dispose();
  });
  it('the wind is a unit vector, the same for a scene', () => {
    const [x, z] = windOf('rome-forum');
    expect(Math.hypot(x, z)).toBeCloseTo(1, 6);
    expect(windOf('rome-forum')).toEqual([x, z]);
    expect(seedOf('a')).not.toBe(seedOf('b'));
  });
});

describe('water', () => {
  const river: Water = { id: 'r', kind: 'river', bounds: [-100, 100, 0, 40], level: -0.4, flow: [90, 0.6], shores: ['n', 's'], note };
  it('measures the distance to its land sides only', () => {
    expect(shoreDistance(river, 0, 0)).toBe(0);
    expect(shoreDistance(river, 0, 20)).toBe(20);
    expect(shoreDistance(river, 99, 20)).toBe(20);
    expect(shoreDistance({ ...river, shores: [] }, 0, 0)).toBe(Infinity);
  });
  it('foams at the shore and not mid-river, at every second', () => {
    for (let t = 0; t < 30; t += 1.7) {
      expect(foamAt(river, 3, 0, t)).toBeGreaterThan(0.3);
      expect(foamAt(river, 3, 39.98, t)).toBeGreaterThan(0.3);
      expect(foamAt(river, 3, 20, t)).toBe(0);
      expect(foamAt(river, 3, 0.2, t)).toBe(foamAt(river, 3, 0.2, t));
    }
    expect(foamAt({ ...river, shores: undefined }, 3, 0, 1)).toBe(0);
  });
  it('the foam band moves with time', () => {
    const at = [0, 1, 2, 3, 4, 5].map((t) => foamAt(river, 12.3, 0.6, t * 2.3));
    expect(new Set(at.map((v) => v.toFixed(4))).size).toBeGreaterThan(1);
  });
  it('all the water of a scene is one mesh', () => {
    const w = buildWater([river, { id: 'p', kind: 'pond', bounds: [0, 10, 50, 60], level: 0, note }])!;
    expect(w.mesh.isMesh).toBe(true);
    expect(w.mesh.geometry.getAttribute('aShore').count).toBe(w.mesh.geometry.getAttribute('position').count);
    expect(tris(w.mesh.geometry)).toBeLessThan(2000);
    w.dispose();
    expect(buildWater([])).toBeNull();
  });
});

describe('streets: clutter', () => {
  it('every kind of the schema has a geometry, and nothing else', () => {
    expect(Object.keys(CLUTTER).sort()).toEqual([...KINDS].sort());
  });
  for (const kind of KINDS) it(`${kind}: finite, coloured, of its size, light`, () => {
    const g = CLUTTER[kind]();
    expect(finite(g)).toBe(true);
    expect(g.getAttribute('color').count).toBe(g.getAttribute('position').count);
    expect(g.getAttribute('glow').count).toBe(g.getAttribute('position').count);
    g.computeBoundingBox();
    const size = g.boundingBox!.getSize(new THREE.Vector3());
    const big = kind === 'ship' || kind === 'cog' || kind === 'longship' || kind === 'portal' || kind === 'stage-curtain' || kind === 'curtain-open' || kind === 'orchard-paper';
    expect(Math.max(size.x, size.y, size.z)).toBeLessThan(big ? 45 : 7);
    expect(Math.max(size.x, size.y, size.z)).toBeGreaterThan(0.3);
    expect(tris(g)).toBeLessThan(8000);
    g.dispose();
  });
  it('only the lantern, the torch, the bivouac fire and the lamps give light', () => {
    /* a loom marks in `glow` what moves (mill.ts), it does not shine */
    for (const kind of KINDS.filter((k) => k !== 'loom')) {
      const g = CLUTTER[kind](), glow = Array.from(g.getAttribute('glow').array).some((v) => v > 0.5);
      expect(glow).toBe(kind === 'lantern' || kind === 'torch' || kind === 'campfire' || kind === 'chandelier' || kind === 'gas-jet' || kind === 'wall-lamp' || kind === 'floodlight' || kind === 'hall-lamp' || kind === 'candle-ring' || kind === 'nursery-window');
      g.dispose();
    }
  });
  it('leaves the people of a crowd to the tailor (throng.ts)', () => {
    expect(buildClutter([{ kind: 'stander', at: [[0, 0]], note }, { kind: 'sitter', at: [[1, 1]], note }])).toBeNull();
  });
  it('one instanced draw a kind, `at` read as x, z, turn, y', () => {
    const c = buildClutter([
      { kind: 'barrel', at: [[1, 2], [3, 4, 90, 1.5]], note },
      { kind: 'barrel', at: [[5, 6]], scale: 2, note },
      { kind: 'torch', at: [[0, 0]], note },
    ])!;
    expect(c.draws).toBe(2);
    expect(c.animated).toBe(true);
    const barrels = c.group.children[0] as THREE.InstancedMesh, m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    expect(barrels.count).toBe(3);
    barrels.getMatrixAt(1, m); m.decompose(p, q, s);
    expect([p.x, p.y, p.z]).toEqual([3, 1.5, 4]);
    expect(new THREE.Euler().setFromQuaternion(q).y).toBeCloseTo(Math.PI / 2, 5);
    barrels.getMatrixAt(2, m); m.decompose(p, q, s);
    expect(s.x).toBeCloseTo(2, 6);
    c.dispose();
  });
});

describe('streets: roads and smoke', () => {
  const road: Road = { line: [[0, 0], [10, 0]], width: 4, surface: 'dirt', note };
  it('a ribbon: rows along the line, columns across', () => {
    const plain = roadRibbon(road);
    expect(roadColumns(road)).toHaveLength(3);
    expect(plain.position.length / 3).toBe(4 * 3);
    expect(plain.index.length / 3).toBe(3 * 2 * 2);
    const rutted = roadRibbon({ ...road, ruts: true });
    expect(roadColumns({ ...road, ruts: true })).toHaveLength(9);
    expect(rutted.position.length / 3).toBe(4 * 9);
    /* a narrow lane has no room for ruts */
    expect(roadColumns({ ...road, width: 1.5, ruts: true })).toHaveLength(3);
  });
  it('lies at the road\'s own level', () => {
    const low = roadRibbon({ ...road, y: -66 }), flat = roadRibbon(road);
    for (let i = 1; i < low.position.length; i += 3) expect(low.position[i]! - flat.position[i]!).toBeCloseTo(-66, 6);
    const r = buildRoads([{ ...road, surface: 'timber', kerbs: true, y: -66 }])!;
    r.mesh.geometry.computeBoundingBox();
    expect(r.mesh.geometry.boundingBox!.min.y).toBeGreaterThan(-66.2);
    expect(r.mesh.geometry.boundingBox!.max.y).toBeLessThan(-65.5);
    r.dispose();
  });
  it('mitres its joins: the edges stay parallel round a corner', () => {
    const f = roadFrames([[0, 0], [10, 0], [10, 10]], 100);
    expect(f).toHaveLength(3);
    expect(Math.hypot(f[1]!.nx, f[1]!.nz)).toBeCloseTo(Math.SQRT2, 6);
    expect(f[2]!.s).toBeCloseTo(20, 6);
  });
  it('UVs in metres over the surface tile', () => {
    const r = roadRibbon(road);
    /* earth: 3 m a tile; the last row 10 m along */
    expect(r.uv[r.uv.length - 1]).toBeCloseTo(10 / 3, 6);
  });
  it('all the roads are one draw, kerbs and timber roadways included', () => {
    const r = buildRoads([road, { line: [[0, 10], [30, 10], [30, 40]], width: 5, surface: 'timber', note },
      { line: [[0, 20], [20, 25]], width: 6, surface: 'cobble', kerbs: true, ruts: true, note }])!;
    expect(r.mesh.isMesh).toBe(true);
    expect(finite(r.mesh.geometry)).toBe(true);
    for (const a of ['normal', 'ruv', 'color', 'surf']) expect(r.mesh.geometry.getAttribute(a).count).toBe(r.mesh.geometry.getAttribute('position').count);
    expect(tris(r.mesh.geometry)).toBeLessThan(20000);
    r.dispose();
  });
  it('smoke: one draw for every mouth', () => {
    const s = buildSmoke([[0, 8, 0], [10, 6, 3]], [1, 0], 40)!;
    expect((s.points.geometry as THREE.InstancedBufferGeometry).instanceCount).toBe(80);
    s.dispose();
    expect(buildSmoke([])).toBeNull();
  });
});

describe('the outdoors of a scene', () => {
  it('gathers its classes, one draw each, within the budget', () => {
    const data = {
      id: 'test-yard', date: '1812-10-02', lat: 55.7,
      water: [{ id: 'w', kind: 'river', bounds: [-80, 80, 30, 60], level: -0.5, flow: [80, 0.5], shores: ['n'], note }],
      groves: [{ tree: 'birch', area: { bounds: [-40, 40, -60, -20], count: 40 }, note }, { tree: 'spruce', at: [[10, 10]], note }],
      clutter: [{ kind: 'cart', at: [[2, 2]], note }, { kind: 'lantern', at: [[0, 4], [6, 4]], note }],
      roads: [{ line: [[-30, 0], [30, 0]], width: 4, surface: 'dirt', ruts: true, note }],
      smoke: [[0, 9, -5]],
    } as unknown as RoomScene;
    const o = buildOutdoors(data)!;
    expect(o.draws).toBe(1 + 2 + 2 + 1 + 1);
    expect(o.update(1.5)).toBe(true);
    o.dispose();
    expect(buildOutdoors({ id: 'empty', date: '2000-01-01', lat: 0 } as unknown as RoomScene)).toBeNull();
  });
});
