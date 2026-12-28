import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { kyiv988 as scene } from '../src/data/eras/timemachine/kyiv-988';
import { faceFor as sharedFace } from '../src/field3d/room/people';
import { bathers, faceFor, staged, witnesses } from '../src/field3d/room/confluence/bathers';
import { heightAt, descent, offRoad } from '../src/field3d/room/confluence/ridge';
import { wakes } from '../src/field3d/room/confluence/river';
import { contacts, silt } from '../src/field3d/room/confluence/ground';
import { bank } from '../src/field3d/room/confluence/bank';
import { riverPlans } from '../src/field3d/room/confluence/register';

const people = scene.people!;
const shore = scene.spaces.find(s => s.id === 'shore')!;
const swimmers = people.filter(f => f.depth && f.depth > .1);
const water = scene.water!.find(w => w.id === 'dnepr')!;

describe('K-1, the view from the Dnieper', () => {
  it('opts in with this plan alone and keeps the bank within sight and the door accessible', () => {
    expect(riverPlans.has(scene.fabric)).toBe(true);
    expect(riverPlans.has({ ...scene.fabric })).toBe(false);
    expect(shore.eye[0]).toBeGreaterThan(0);
    expect(shore.aim[0]).toBeLessThan(0);
    expect(shore.doors?.some(d => d.to === 'tent')).toBe(true);
    expect(people.filter(staged).some(f => f.path || f.does?.length || f.id === 'vladimir')).toBe(false);
  });

  it('keeps two different depths, children above the water, and families with distinct faces', () => {
    expect(swimmers.some(f => (f.depth ?? 0) >= 1.35)).toBe(true);
    expect(swimmers.some(f => (f.depth ?? 0) < 1)).toBe(true);
    const carriers = swimmers.filter(f => f.holds === 'infant');
    expect(carriers.length).toBeGreaterThanOrEqual(2);
    for (const f of carriers) expect(1.28 * (f.height ?? 1.68) / 1.7 - f.depth!).toBeGreaterThan(water.level);
    const faces = people.map(f => staged(f) ? faceFor(f.id, f.years ?? 32).face : sharedFace(f, 0, 988));
    expect(new Set(faces.map(f => JSON.stringify(f))).size).toBe(people.length);
    expect(people.find(f => f.id === 'waiting')?.note?.evidence).toBe('reconstruction');
  });

  it('adds two wave fields at their overlap and leaves still water outside their reach', () => {
    const a = {...swimmers[0]!, at: [7, 3] as [number,number], id: 'a', path: undefined};
    const b = {...a, id: 'b', at: [8, 3] as [number,number]};
    const maps = [wakes({...scene, people:[a]}), wakes({...scene, people:[b]}), wakes({...scene, people:[a,b]})];
    const [x,y,sum] = maps.map(m => m.image.data);
    const k = 4 * (Math.floor(13*512/24)*512 + 160);
    for (const t of [x!,y!,sum!]) {
      expect(t[0]).toBe(128);
      expect(Math.max(...Array.from(t.slice(k,k+4), v => Math.abs(v-128)))).toBeGreaterThan(10);
    }
    for (let i=k; i<k+4; i++) expect(Math.abs(sum![i]! - x![i]! - y![i]! + 128)).toBeLessThanOrEqual(1);
    maps.forEach(m => m.dispose());
  });

  it('meets the tower and the floodplain without a vertical rim or trees on the descent', () => {
    expect(descent(466)).toBeCloseTo(150);
    expect(heightAt(-466,150)).toBeCloseTo(75);
    for(let z=-1300;z<=1300;z+=5) {
      expect(heightAt(-1110,z)).toBe(0);
      expect(heightAt(-180,z)).toBe(0);
    }
    for (let x=-1110;x<=-180;x+=5) {
      expect(heightAt(x,-1300)).toBe(0);
      expect(heightAt(x,1300)).toBe(0);
    }
    for(let d=300;d<=466;d++) {
      expect(offRoad(-d, descent(d))).toBe(false);
      expect(Math.abs(heightAt(-d,descent(d))-heightAt(-d-1,descent(d+1)))).toBeLessThan(3);
    }
  });

  it('places contact shadows on the same silt that descends below the waterline', () => {
    const shade=contacts(), group=new THREE.Group();
    for(let z=-4;z<12;z++) {
      expect(silt(-1,z)).toBeGreaterThan(water.level);
      expect(silt(3,z)).toBeLessThan(water.level);
      shade.mark(-1,z,.4);
    }
    shade.finish(group);
    expect(group.children).toHaveLength(1);
    const mesh=group.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.ShaderMaterial>;
    const p=mesh.geometry.getAttribute('position');
    for(let i=0;i<p.count;i++) {
      const above=p.getY(i)-silt(p.getX(i),p.getZ(i));
      expect(above).toBeGreaterThan(0);
      expect(above).toBeLessThan(.02);
    }
    mesh.geometry.dispose();
    mesh.material.dispose();
  });

  it('batches the families, the crowd and the foreshore into three finite indexed meshes', () => {
    const group = new THREE.Group();
    bathers(people.filter(staged),group,{value:0});
    witnesses(group);
    bank(scene,group);
    expect(group.children).toHaveLength(3);
    let count=0;
    for (const child of group.children) {
      const {geometry,material}=child as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
      count+=geometry.index!.count/3;
      for (const a of Object.values(geometry.attributes)) {
        expect(a.count).toBe(geometry.attributes.position!.count);
        expect(a.array.every(Number.isFinite)).toBe(true);
      }
      geometry.dispose();
      material.dispose();
    }
    expect(count).toBeLessThan(500000);
  });
});
