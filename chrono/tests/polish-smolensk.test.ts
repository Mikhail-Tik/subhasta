import * as THREE from 'three';
import { expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { dnieperGate, gateLane } from '../src/field3d/capitals/smolensk';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

async function smolensk() {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'smolensk')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g)!;
  const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
  return { g, city, plan, gate: dnieperGate(plan.masonry!)! };
}

it('Smolensk — the cart track clears the vault and both lots up to the street on the plan', async () => {
  const { city, plan, gate } = await smolensk();
  const { west, start, end, join, finish } = gateLane;
  try {
    for (let dz = -8; dz <= finish; dz += 0.25) {
      const axis = gate.x - west * THREE.MathUtils.smoothstep(dz, start, end) - 0.023 * Math.min(dz, 0);
      for (const dx of [-1.7, 0, 1.7]) expect(city.solidAt(axis + dx, gate.z + dz)).toBe(false);
    }
    // Red channel in the street mask, along the clear strip at x = 12.
    expect(plan.city!.paving!.file).toBe('field/smolensk-city1912.png');
    expect(gate.x - west).toBeCloseTo(12.1, 1);
    expect(gate.z + join).toBeGreaterThan(-855);
    expect(gate.z + finish).toBeLessThan(-849);
  } finally { city.dispose(); }
});

it('Smolensk — the windowed rear wall opposite the gate stands above the slope on a level plinth', async () => {
  const { g, city } = await smolensk();
  try {
    const geo = (city.group.children[0] as THREE.Mesh).geometry;
    const pos = geo.getAttribute('position'), kind = geo.getAttribute('aKind'), bottoms: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      if (kind.getX(i) !== 14 || x < 16 || x > 44 || z < -874 || z > -865) continue;
      expect(pos.getY(i)).toBeGreaterThan(g.heightAt(x, z) + 0.25);
      bottoms.push(pos.getY(i));
    }
    expect(bottoms).toHaveLength(4);
    expect(bottoms.sort((a, b) => a - b)[0]).toBeCloseTo(bottoms[1]!, 4);
  } finally { city.dispose(); }
});

it('Smolensk — one brick reveal and vault from the portal through the tower', async () => {
  const { g, gate, plan, city } = await smolensk();
  const geo = buildWorks(g, [], [], plan.masonry!);
  const wall = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  try {
    const y = g.heightAt(gate.x, gate.z);
    for (const z of [-8.3, -6.5, -5.51, -5.49, 0, 5.3]) {
      const eye = new THREE.Vector3(gate.x, y + 1.7, gate.z + z);
      for (const x of [-1, 1]) {
        const hit = new THREE.Raycaster(eye, new THREE.Vector3(x, 0, 0)).intersectObject(wall)[0]!;
        expect(hit.distance).toBeCloseTo(2.3, 3);
        expect(geo.getAttribute('aKind').getX(hit.face!.a)).toBe(5.25);
      }
      const cap = new THREE.Raycaster(eye, new THREE.Vector3(0, 1, 0)).intersectObject(wall)[0]!;
      expect(cap.point.y - y).toBeCloseTo(8.9, 3);
    }
  } finally { geo.dispose(); wall.material.dispose(); city.dispose(); }
});
