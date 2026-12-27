import * as THREE from 'three';
import { expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

it('Smolensk: the road passes through both faces and the curtain, under a closed vault', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'smolensk')!;
  const { heights, marks } = await groundOf(m), ground = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), ground)!.masonry!;
  const { x, z } = plan.towers.find(t => t.name.startsWith('Днепровская'))!;
  const y = ground.heightAt(x, z);
  const mesh = new THREE.Mesh(buildWorks(ground, [], [], plan), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const ray = (dx: number, dy: number, dz: number, direction: THREE.Vector3, far: number) =>
    new THREE.Raycaster(new THREE.Vector3(x + dx, y + dy, z + dz), direction, 0, far).intersectObject(mesh).length;
  for (const side of [-1, 1]) {
    const into = new THREE.Vector3(0, 0, side);
    for (const offset of [-1.8, 0, 1.8]) expect(ray(offset, 1.7, -10 * side, into, 20)).toBe(0);
    expect(ray(3, 1.7, -10 * side, into, 20)).toBeGreaterThan(0);
    expect(ray(0, 10, -10 * side, into, 20)).toBeGreaterThan(0);
    expect(ray(0, 1.7, 0, new THREE.Vector3(side, 0, 0), 2.4)).toBeGreaterThan(0);
  }
  expect(ray(0, 0, 0, new THREE.Vector3(0, 1, 0), 9)).toBeGreaterThan(0);
});

it('Smolensk: ten teeth and their gaps on two 12 m survey intervals', () => {
  const wall = { id: 'test', name: '', pts: [{ x: 0, z: 0 }, { x: 24, z: 0 }], height: 9, thickness: 4 };
  const gate = { name: 'Днепровская', x: 50, z: 0, height: 15, gate: true, shape: 'square' as const };
  const geo = buildWorks({ heightAt: () => 0 }, [], [], { walls: [wall], towers: [gate], buildings: [] });
  const pos = geo.getAttribute('position'), edges = new Set<number>();
  for (let i = 0; i < pos.count; i++) {
    if (pos.getX(i) < 25 && pos.getY(i) > 9) edges.add(pos.getX(i));
  }
  const xs = [...edges].sort((a, b) => a - b);
  expect(xs.length).toBe(20);
  for (let i = 0; i < xs.length; i += 2) {
    expect(xs[i + 1]! - xs[i]!).toBeCloseTo(2.4 * 0.64);
    if (i > 0) expect(xs[i]! - xs[i - 2]!).toBeCloseTo(2.4);
  }
});

it('only the Smolensk curtain has a V cut across the whole thickness of every merlon', () => {
  const gate = { name: 'Днепровская', x: 50, z: 0, height: 15, gate: true, shape: 'square' as const };
  for (const id of ['smolensk-wall', 'kremlin']) {
    const wall = { id, name: '', pts: [{ x: 0, z: 0 }, { x: 24, z: 0 }], height: 9, thickness: 4 };
    const geo = buildWorks({ heightAt: () => 0 }, [], [], { walls: [wall], towers: [gate], buildings: [] });
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const top = (x: number, z: number) => new THREE.Raycaster(
      new THREE.Vector3(x, 20, z), new THREE.Vector3(0, -1, 0)
    ).intersectObject(mesh)[0]!.point.y;
    for (let i = 0; i < 10; i++) for (const z of [1.15, 1.95]) {
      const x = 1.2 + 2.4*i;
      expect(top(x-.65, z)).toBeCloseTo(10.6);
      expect(top(x+.65, z)).toBeCloseTo(10.6);
      expect(top(x, z)).toBeCloseTo(id === 'smolensk-wall' ? 9.912 : 10.6);
      expect(top(x+1, z)).toBeCloseTo(9);
    }
  }
});
