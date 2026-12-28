/* BOARD L-48: the shores of the 1:1 scenes (field3d/room/shore.ts, water.ts): no ground and no river ends along a ruler. */
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { FabricPart, RoomScene, Water } from '../src/types/sandbox';
import { bendsOf, shoresOf, undercut, type Strip } from '../src/field3d/room/shore';
import { buildFabric } from '../src/field3d/room/fabric';
import { mouthOf, surfaced } from '../src/field3d/room/water';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material']): FabricPart => ({ kind: 'box', at: [x, y, z], size: [w, h, d], material });
const river = (bounds: Water['bounds'], level: number, shores: Water['shores']): Water => ({ id: 'r', kind: 'river', bounds, level, shores } as Water);
const at = (s: Strip, i: number): [number, number, number] => { const p = s.geometry.getAttribute('position'); return [p.getX(i), p.getY(i), p.getZ(i)]; };
const all = (s: Strip): [number, number, number][] => Array.from({ length: s.geometry.getAttribute('position').count }, (_, i) => at(s, i));
/** how far the strip shows over the water east of x = 0, metre by metre of the bank */
const bank = (strips: Strip[], level: number): Map<number, number> => {
  const out = new Map<number, number>();
  for (const s of strips) for (const [x, y, z] of all(s)) if (y > level + 0.01 && x >= 0) { const k = Math.round(z / 4) * 4; out.set(k, Math.max(out.get(k) ?? 0, x)); }
  return out;
};

describe('the bank of a river', () => {
  const land = [box(-50, -0.3, 0, 100, 0.3, 400, 'sand')], water = [river([0, 200, -200, 200], -0.08, ['w'])];
  it('winds, goes down under the water, and is the same on every build', () => {
    const [strip, ...more] = shoresOf(land, { water }), out = [...bank([strip!], -0.08).values()];
    expect(more).toHaveLength(0); expect(strip!.material).toBe('sand');
    expect(Math.max(...out)).toBeGreaterThan(5); expect(Math.max(...out) - Math.min(...out)).toBeGreaterThan(4); expect(strip!.out).toBeLessThanOrEqual(14 + 46);
    expect(Math.min(...all(strip!).map((p) => p[1]))).toBeLessThan(-0.3);
    expect(Math.max(...all(strip!).map((p) => p[1]))).toBeLessThan(0.12);
    expect(Array.from(shoresOf(land, { water })[0]!.geometry.getAttribute('position').array)).toEqual(Array.from(strip!.geometry.getAttribute('position').array));
    const n = strip!.geometry.getAttribute('normal'); for (let i = 0; i < n.count; i++) expect(n.getY(i)).toBeGreaterThan(0);
  });
  it('keeps to its place where people stand in the water, and by a boat and a jetty', () => {
    const strips = shoresOf([...land, box(8, -0.4, 60, 16, 0.3, 4, 'board')], { water, people: [{ at: [4, 0] }] as never, clutter: [{ kind: 'boat', at: [[5, -60, 0, -0.08]] }] as never });
    for (const s of strips) for (const [x, y, z] of all(s)) if (y > -0.4 && x > 0.05) {
      expect(Math.hypot(x - 4, z), `${x},${z}`).toBeGreaterThan(1.5); expect(Math.hypot(x - 5, z + 60)).toBeGreaterThan(1.5);
      expect(x < 16 && Math.abs(z - 60) < 2, `under the jetty ${x},${z}`).toBe(false);
    }
  });
  it('a canal, a sea off a harbour and a pond have none of it', () => {
    for (const kind of ['canal', 'sea', 'pond'] as const) expect(shoresOf(land, { water: [{ ...water[0]!, kind }] })).toEqual([]);
  });
  it('is not drawn across the mouth of another river', async () => {
    const kyiv = await ROOM_SCENES['kyiv-988']!(), w = kyiv.water!;
    expect(mouthOf(w[0]!, w)).toEqual([3, -62, -40]); expect(mouthOf(w[2]!, w)).toEqual([0, -70, -42]);
    expect(mouthOf(river([0, 10, 0, 10], 0, ['n', 's', 'e', 'w']), [])).toEqual([-1, 0, 0]);
  });
});

describe('two grounds side by side', () => {
  it('run into one another in tongues: the sand over the turf, a patch of earth over the meadow it lies on', () => {
    const side = shoresOf([box(-50, -0.3, 0, 100, 0.3, 100, 'grass'), box(50, -0.3, 0, 100, 0.3, 100, 'sand')]);
    expect(side.map((s) => s.material)).toEqual(['sand']);
    const patch = shoresOf([box(0, -0.3, 0, 100, 0.3, 100, 'grass'), { ...box(6, -0.03, 0, 6.5, 0.03, 4.2, 'earth'), turn: 18 }]);
    expect(patch.map((s) => s.material)).toEqual(['earth']); expect(patch[0]!.out).toBeGreaterThan(0.3); expect(patch[0]!.out).toBeLessThan(1.4);
    for (const p of all(patch[0]!)) { expect(p[1]).toBeGreaterThan(-0.07); expect(p[1]).toBeLessThan(0.04); }
  });
  it('the larger is cut away under the smaller, and together they cover what they covered', () => {
    const cut = undercut([box(0, -3, 0, 100, 3, 100, 'earth'), box(10, -0.02, 5, 12, 0.03, 40, 'sand')]);
    expect(cut).toHaveLength(5);
    const area = cut.reduce((s, p) => s + p.size[0] * p.size[2], 0); expect(area).toBeCloseTo(100 * 100);
    const apart = [box(0, 0, 0, 10, 1, 10, 'earth'), box(0, 2, 0, 4, 1, 4, 'sand')]; expect(undercut(apart)).toEqual(apart);
  });
});

describe('a river on the face of a meadow', () => {
  it('the Nara and the Sorot wind, and keep the breadth they are given', async () => {
    for (const id of ['tarutino-1812', 'pushkin-mikhailovskoe-1825']) {
      const scene = await ROOM_SCENES[id]!(), w = scene.water!.find((q) => q.kind === 'river')!, bend = bendsOf(scene).get(w.id)!;
      const s = Array.from({ length: 141 }, (_, i) => bend(-350 + i * 5));
      expect(Math.max(...s) - Math.min(...s), id).toBeGreaterThan(8); expect(Math.max(...s.map(Math.abs)), id).toBeLessThan(18);
      /* a bend, not a kink: over five metres of the river its line moves by less than three */
      s.slice(1).forEach((v, i) => expect(Math.abs(v - s[i]!)).toBeLessThan(3));
    }
  });
  it('keeps to its place at a bridge', async () => {
    const scene = await ROOM_SCENES['tarutino-1812']!(), w = scene.water!.find((q) => q.kind === 'river')!, bend = bendsOf(scene).get(w.id)!;
    const over = (scene.roads ?? []).flatMap((r) => r.line.slice(1).flatMap((b, i) => { const a = r.line[i]!; return Array.from({ length: 200 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 200, a[1] + ((b[1] - a[1]) * k) / 200] as const); }))
      .filter(([, z]) => z > w.bounds[2] - 4 && z < w.bounds[3] + 4);
    expect(over.length).toBeGreaterThan(0);
    for (const [x] of over) expect(Math.abs(bend(x))).toBeLessThan(0.5);
  });
  it('a pond given a few fingers over the turf is a pond of the meadow too: round-cornered', async () => {
    const s = await ROOM_SCENES['pushkin-mikhailovskoe-1825']!(); expect(surfaced(s.water!, s.fabric).every((w) => w.laid)).toBe(true);
  });
});

describe('the scenes', () => {
  /* a scene to a test: each has its own time (all in one took 42 s of its 60 alone, and more than 60 beside a build) */
  it.each(Object.keys(ROOM_SCENES))('%s: the banks and seams are drawn with the ground they belong to: not one draw call more', async (id) => {
    const s: RoomScene = await ROOM_SCENES[id as keyof typeof ROOM_SCENES](), count = (scene?: RoomScene): number => { const f = buildFabric(s.fabric, false, s.view ?? 'city', undefined, scene); let n = 0; f.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) n++; }); f.dispose(); return n; };
    expect(count(s), id).toBe(count());
  }, 60000);
  it('no palace garden, harbour or embankment is changed; the open banks stay within their weight', async () => {
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s: RoomScene = await load(), strips = shoresOf(s.fabric.parts, { ...s, water: surfaced(s.water ?? [], s.fabric) }), tris = strips.reduce((n, q) => n + q.geometry.getAttribute('position').count / 3, 0);
      expect(tris, id).toBeLessThan(14000); strips.forEach((q) => q.geometry.dispose());
      if (['vienna-belvedere-1759', 'kronstadt-1803', 'dostoevsky-1866', 'erebuni-782bc'].includes(id)) expect(strips, id).toEqual([]);
    }
  });
});
