/* Lane L, L-60: round a man on foot the trees of a battlefield stand in the round — every one of the list, none lost, the same however the eye
   came; and the woods and fields wear the day of the year. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { foliageOn } from '../src/core/season';
import { NearTrees, SHAPES, shapeOf, unitShape } from '../src/field3d/neartrees';
import type { Trees } from '../src/field3d/trees';
import { LEAF, seasonOf, SWAY, treeGeometry, TREE_HEIGHT } from '../src/field3d/room/treekit';

const doy = (m: number, d: number): number => [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1]! + d;

/** a wood of its own: a tree every 7 m or so over a square of 400 m, all six kinds of the list */
function wood(): Trees {
  const out: number[] = [];
  for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) { const k = Math.abs(i * 31 + j * 17) % 6; out.push(i * 7 + (j % 3), j * 7 + (i % 2), k === 5 ? 3 + (i & 3) : k === 4 && j % 5 === 0 ? 6 : 18, k + 0.01 + 0.98 * Math.abs(Math.sin(i * 12.9 + j * 78.2))); }
  return { fallenRound: () => [], list: new Float32Array(out), count: out.length / 4, listed: 1, uniforms: { uNear: { value: new THREE.Vector2() }, uFoliage: { value: new THREE.Vector2() } } } as unknown as Trees;
}
/** the kinds' meshes, one draw a kind; beside them stands the one draw of what has fallen (L-107, tests/deadwood.test.ts) */
const kinds = (n: NearTrees): THREE.Mesh[] => (n.mesh.children as THREE.Mesh[]).filter((m) => m !== n.fallen.mesh);
const drawn = (n: NearTrees): number[][] => kinds(n).map((m) => { const g = m.geometry as THREE.InstancedBufferGeometry, a = g.getAttribute('aTree'); return a ? Array.from(a.array).slice(0, g.instanceCount * 4) : []; });

describe('the trees round a man on foot', () => {
  it('stand only when their shapes are read; until then the flat trees stand alone', () => {
    const t = wood(), n = new NearTrees(t, {});
    n.update(new THREE.Vector3(3, 2, 5), 2);
    expect((t.uniforms.uNear!.value as THREE.Vector2).y).toBe(0); expect(n.mesh.visible).toBe(false);
    n.dispose();
  });
  it('are every tree of the list within reach, each once, and the same however the eye came there', async () => {
    const t = wood(), a = new NearTrees(t, {}), b = new NearTrees(t, {});
    await a.dress('leaf'); await b.dress('leaf');
    const eye = new THREE.Vector3(31, 2, -17);
    a.update(eye, 2);
    for (const x of [-90, -40, 0, 20]) b.update(new THREE.Vector3(x, 2, x / 2), 2);
    b.update(eye, 2);
    expect(drawn(b)).toEqual(drawn(a));
    /* whoever can be seen in the round is there: the list reaches past the radius by more than the eye can move before it is made again */
    const near = new Set<string>(), have = drawn(a).flatMap((l) => Array.from({ length: l.length / 4 }, (_, i) => `${l[i * 4]},${l[i * 4 + 1]}`));
    for (let i = 0; i < t.count; i++) if (Math.hypot(t.list[i * 4]! - eye.x, t.list[i * 4 + 1]! - eye.z) <= 60) near.add(`${t.list[i * 4]},${t.list[i * 4 + 1]}`);
    expect(near.size).toBeGreaterThan(150);
    for (const k of near) expect(have).toContain(k);
    expect(new Set(have).size).toBe(have.length); expect(a.count).toBe(have.length);
    /* one draw a kind */
    expect(kinds(a).length).toBe(SHAPES.length); expect(SHAPES.length).toBeLessThanOrEqual(8);
    /* from the air none are needed, and the flat ones have the whole wood again */
    a.update(eye, 200); expect((t.uniforms.uNear!.value as THREE.Vector2).y).toBe(0); expect(a.mesh.visible).toBe(false);
    a.dispose(); b.dispose();
  });
  it('whoever asks while they are being built waits for the same build, and they stand when it settles (D-72)', async () => {
    const t = wood();
    let warmed = 0;
    const n = new NearTrees(t, {}, async () => { warmed++; });
    const a = n.dress('leaf'), b = n.dress('leaf');
    await n.ready();
    expect(kinds(n).length).toBe(SHAPES.length);
    await a; await b;
    expect(warmed).toBe(1);
    /* another season asked mid-build: the promise settles once that one stands */
    const c = n.dress('bare'); n.dress('leaf'); await c; await n.ready();
    expect(kinds(n).length).toBe(SHAPES.length);
    n.dispose();
  });
  it('have a shape for every kind of the list, a unit tall, light enough for a wood of them', () => {
    expect([0, 1, 2, 3, 4, 5].map((k) => SHAPES[shapeOf(k, k === 5 ? 4 : 18)])).toEqual(['spruce', 'pine', 'birch', 'lime', 'oak', 'shrub']);
    expect(SHAPES[shapeOf(4, 6)]).toBe('apple'); expect(SHAPES[shapeOf(5, 7)]).toBe('willow');
    for (const season of ['leaf', 'bare'] as const) SHAPES.forEach((tree, i) => {
      const g = treeGeometry(tree, season, 6), u = unitShape(g, i, TREE_HEIGHT[tree], new THREE.Color(LEAF[tree][0]).g, SWAY[tree]);
      u.computeBoundingBox(); expect(u.boundingBox!.max.y).toBeCloseTo(1, 3); expect(u.boundingBox!.min.y).toBeGreaterThan(-0.25);   /* a bush sits a little into the grass */
      expect(u.getAttribute('position').count / 3).toBeLessThanOrEqual(1400);
      const b = u.getAttribute('bend'); let leaves = 0; for (let k = 0; k < b.count; k++) if (b.getZ(k) === 1) leaves++;
      expect(leaves > 0).toBe(season === 'leaf' || tree === 'spruce' || tree === 'pine');
    });
  });
});

describe('the leaves of the day', () => {
  it('are one rule for the 1:1 scenes and the fields: Smolensk in leaf, Borodino turning, Austerlitz bare', () => {
    expect(foliageOn(doy(8, 16), 54.8)).toEqual({ season: 'leaf', k: 0 });
    const b = foliageOn(doy(9, 7), 55.5); expect(b.season).toBe('autumn'); expect(b.k).toBeGreaterThan(0.12); expect(b.k).toBeLessThan(0.3);
    expect(foliageOn(doy(12, 2), 49.1).season).toBe('bare');
    for (const [iso, m, d, lat] of [['1812-09-07', 9, 7, 55.5], ['1805-12-02', 12, 2, 49.1], ['1812-10-18', 10, 18, 55.3]] as const) { const { season, k } = seasonOf(iso, lat); expect({ season, k }).toEqual(foliageOn(doy(m, d), lat)); }
    /* a clock that runs past the year's end */
    expect(foliageOn(365 + doy(7, 1), 59.9)).toEqual(foliageOn(doy(7, 1), 59.9));
  });
});
