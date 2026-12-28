import { gateResidents } from "../src/field3d/life";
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

it('keeps the yoke, the second figure and their shadows off the road, then clears them before the fire', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'smolensk')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)),g)!, gate = dnieperGate(plan.masonry!)!;
  const city = new City(g,plan.city!,plan.masonry,new THREE.MeshBasicMaterial(),{uTime:{value:0}});
  const scene = new THREE.Scene(), eye = new THREE.Vector3(gate.x,g.heightAt(gate.x,gate.z),gate.z);
  const actors = gateResidents(scene,g,gate,{uSun:{value:new THREE.Vector3(.1,.7,.3)}});
  const women = scene.children[0] as THREE.Mesh<THREE.InstancedBufferGeometry>;
  const at = women.geometry.getAttribute('aAt');
  try {
    for (let i=0; i<=128; i++) {
      actors.update(i/4,eye,572,572);
      expect(women.visible).toBe(true);
      for (const j of [0,1]) {
        expect(at.getY(j)).toBeCloseTo(g.heightAt(at.getX(j),at.getZ(j)),3);
        for (const x of [-.86,0,.86]) {
          const px=at.getX(j)+x*Math.cos(at.getW(j)), pz=at.getZ(j)+x*Math.sin(at.getW(j));
          const road = gate.x - gateLane.west*THREE.MathUtils.smoothstep(pz-gate.z,gateLane.start,gateLane.end);
          expect(Math.abs(px-road)).toBeGreaterThan(3.6);
          expect(city.solidAt(px,pz)).toBe(false);
        }
      }
    }
    for (const m of [300,1440+17*60,2880+572]) {
      actors.update(0,eye,m%1440,m);
      expect(scene.children.every(c=>!c.visible)).toBe(true);
    }
  } finally { actors.dispose(); city.dispose(); }
  expect(scene.children).toHaveLength(0);
});
