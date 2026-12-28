import * as THREE from 'three';
import { expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { dnieperGate, gateLane, roadside } from '../src/field3d/capitals/smolensk';
import { Workshop } from '../src/field3d/capitals/workshop';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

it('keeps loose boards and rubble outside masonry and the gate passage on both shoulders', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'smolensk')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)),g)!, gate = dnieperGate(plan.masonry!)!;
  const city = new City(g,plan.city!,plan.masonry,new THREE.MeshBasicMaterial(),{uTime:{value:0}});
  const kit = new Workshop(g), scene = new THREE.Scene();
  roadside(kit, gate);
  const props = kit.addTo(scene,false), sides = new Set<number>();
  try {
    scene.traverse(obj => {
      if (!(obj instanceof THREE.InstancedMesh)) return;
      const matrix = new THREE.Matrix4(), vertex = new THREE.Vector3();
      for (let i=0; i<obj.count; i++) {
        obj.getMatrixAt(i,matrix);
        for (const x of [-.5,.5]) for (const z of [-.5,.5]) {
          vertex.set(x,-.5,z).applyMatrix4(matrix);
          const dx = vertex.x - gate.x, dz = vertex.z - gate.z;
          const offset = dx + gateLane.west*THREE.MathUtils.smoothstep(dz, gateLane.start, gateLane.end);
          sides.add(Math.sign(offset));
          expect(Math.abs(offset),String([dx,dz])).toBeGreaterThan(3.6);
          expect(city.solidAt(vertex.x,vertex.z),String([dx,dz])).toBe(false);
        }
      }
    });
    expect(sides.size).toBe(2);
  } finally { props.dispose(); city.dispose(); }
});
