/* A town's houses have windows from afar as from near by (BOARD L-43): no storey is one dark strip of glass, no house far from the old centre
   stands blind to its yard, and beside the walker a Paris house gets its front in full. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

const FRONT = 7, TOWN = 8, PARTY = 9, LOGS = 10, BACK = 11, WING = 12, WING_P = 13;
const town = async (id: string, blocks: number): Promise<{ g: Ground; city: City; geo: THREE.BufferGeometry }> => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g)!;
  const city = new City(g, { ...plan.city!, blocks: plan.city!.blocks.slice(0, blocks) }, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) } }, plan.blazes);
  return { g, city, geo: (city.group.children[0] as THREE.Mesh).geometry };
};
/** every quad of a kind: its corners' places on the wall, its code, its width and height in metres */
const walls = (geo: THREE.BufferGeometry, kinds: number[]): { kind: number; code: number; w: number; h: number; corners: string }[] => {
  const pos = geo.getAttribute('position'), col = geo.getAttribute('color'), kind = geo.getAttribute('aKind'), out = [];
  for (let i = 0; i < kind.count;) {
    if (!kinds.includes(kind.getX(i))) { i++; continue; }
    const c = col.array as Uint8Array;
    out.push({ kind: kind.getX(i), code: c[i * 3 + 2]!, corners: [0, 1, 2, 3].map((k) => `${c[(i + k) * 3]! / 255}${c[(i + k) * 3 + 1]! / 255}`).join(),
      w: Math.hypot(pos.getX(i + 1) - pos.getX(i), pos.getZ(i + 1) - pos.getZ(i)), h: pos.getY(i + 3) - pos.getY(i) });
    i += 4;
  }
  return out;
};
/** the widest window drawn as one quad of glass, metres (kind 4 in the glass's colour; a shop's front, over 2.2 m high, has its own bars) */
const widestPane = (geo: THREE.BufferGeometry): number => {
  const pos = geo.getAttribute('position'), kind = geo.getAttribute('aKind'), c = geo.getAttribute('color').array as Uint8Array, at = geo.index!;
  let top = 0;
  for (let t = 0; t < at.count; t += 3) {
    const v = [at.getX(t), at.getX(t + 1), at.getX(t + 2)], a = v[0]!;
    if (kind.getX(a) !== 4 || c[a * 3]! > 31 || c[a * 3 + 1] !== 31 || c[a * 3 + 2] !== 38) continue;
    const y = v.map((q) => pos.getY(q));
    if (Math.max(...y) - Math.min(...y) > 2.2) continue;
    for (const q of v) top = Math.max(top, Math.hypot(pos.getX(q) - pos.getX(a), pos.getZ(q) - pos.getZ(a)));
  }
  return top;
};

describe('the houses of a town', async () => {
  const paris = await town('paris', 160), moscow = await town('moscow', 260);
  it('stand with a window beside a window, never one strip of glass a storey', () => {
    for (const t of [paris, moscow]) expect(widestPane(t.geo)).toBeLessThan(1.6);
  });
  it('carry their windows on the street and on the yard, as wide apart as a room', () => {
    const p = walls(paris.geo, [FRONT, PARTY, BACK]), m = walls(moscow.geo, [TOWN, LOGS]);
    const count = (list: { kind: number }[], k: number): number => list.filter((q) => q.kind === k).length;
    expect(count(p, FRONT)).toBeGreaterThan(300);
    expect(count(p, BACK)).toBeGreaterThanOrEqual(count(p, FRONT));   // near the old centre the front is built, the back is drawn
    expect(count(p, PARTY)).toBe(2 * count(p, BACK));
    expect(count(m, TOWN) + count(m, LOGS)).toBeGreaterThan(100);
    const yards = [...walls(paris.geo, [WING_P]), ...walls(moscow.geo, [WING])];
    expect(yards.length).toBeGreaterThan(400);
    for (const q of [...p, ...m, ...yards]) {
      expect(q.corners).toBe('00,10,11,01');
      const n = (q.code % 8) + 1, rows = (Math.floor(q.code / 8) % 4) + 1;
      if (q.kind !== PARTY && q.kind < WING) { expect(q.w / n).toBeGreaterThan(1.9); expect(q.w / n).toBeLessThan(5.5); }
      /* the shader finds the storeys by their number: the wall is as high as it reckons */
      if (q.kind === FRONT || q.kind === BACK || q.kind === PARTY) expect(q.h).toBeCloseTo(1.6 + 4.6 + 3.1 * rows, 1);
      if (q.kind === LOGS) expect(q.h).toBeCloseTo(rows === 1 ? 4.95 : 3, 1);
    }
  });
  it('light their windows in the evening, each window by its own turn, and hardly any where the town burns', () => {
    const lit = (city: City, hour: number, height: number): number => {
      const u = city.material.uniforms;
      (u.uSun!.value as THREE.Vector3).set(Math.sqrt(1 - height * height), height, 0);
      city.setMinute(hour * 60);
      return u.uWinLit!.value as number;
    };
    expect(lit(paris.city, 12, 0.6)).toBe(0);
    expect(lit(paris.city, 18, 0.01)).toBe(0);
    expect(lit(paris.city, 20, -0.3)).toBeGreaterThan(0.2);
    expect(lit(paris.city, 24 + 1, -0.5)).toBeLessThan(0.1);
    expect(lit(paris.city, 24 + 1, -0.5)).toBeGreaterThan(0.02);
    expect(lit(moscow.city, 20, -0.3)).toBeLessThan(0.05);
    /* the turns: every one of the sixteen is met among the built windows, and a whole window has one */
    const kind = paris.geo.getAttribute('aKind'), c = paris.geo.getAttribute('color').array as Uint8Array, at = paris.geo.index!, turns = new Set<number>();
    for (let t = 0; t < at.count; t += 6) {
      const a = at.getX(t);
      if (kind.getX(a) !== 4 || c[a * 3]! > 31 || c[a * 3 + 1] !== 31 || c[a * 3 + 2] !== 38) continue;
      turns.add(c[a * 3]!);
    }
    expect(turns.size).toBe(16);
  });
  it('get their fronts in full beside the walker, within the frame', () => {
    const spots = [[580, -174], [0, 0], [-300, 200]] as const;
    let most = 0;
    for (const [x, z] of spots) {
      paris.city.near3d(new THREE.Vector3(x, paris.g.heightAt(x, z) + 1.7, z));
      const near = paris.city.group.children.slice(1).filter((q) => q.visible && (q as THREE.Mesh).geometry.getAttribute('aKind')) as THREE.Mesh[];
      expect(near.length).toBeLessThanOrEqual(16);
      let tris = 0;
      for (const q of near) { tris += q.geometry.index!.count / 3; expect(widestPane(q.geometry)).toBeLessThan(1.6); }
      most = Math.max(most, tris);
    }
    expect(most).toBeGreaterThan(5000);
    expect(most).toBeLessThan(200_000);
  });
});
