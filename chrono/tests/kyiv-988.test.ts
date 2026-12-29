import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { kyiv988 as scene } from '../src/data/eras/timemachine/kyiv-988';
import { faceFor as sharedFace } from '../src/field3d/room/people';
import { bathers, faceFor, staged, witnesses } from '../src/field3d/room/confluence/bathers';
import { heightAt, descent, offRoad } from '../src/field3d/room/confluence/ridge';
import { economy } from '../src/field3d/room/confluence/distance';
import { wakes } from '../src/field3d/room/confluence/river';
import { contacts, riverBed, silt } from '../src/field3d/room/confluence/ground';
import { bank } from '../src/field3d/room/confluence/bank';
import { riverPlans } from '../src/field3d/room/confluence/register';
import { pathAt, shore as endOfTrail } from '../src/field3d/room/confluence/walk';

const people = scene.people!;
const shore = scene.spaces.find(s => s.id === 'shore')!;
const swimmers = people.filter(f => f.depth && f.depth > .1);
const water = scene.water!.find(w => w.id === 'dnepr')!;

describe('K-1, the view from the Dnieper', () => {
  it('opts in with this plan alone and keeps the bank within sight and the door accessible', () => {
    expect(riverPlans.has(scene.fabric)).toBe(true);
    expect(typeof riverPlans.get(scene.fabric)).toBe('function');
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

describe('K-1, the second view',()=>{
  it('keeps the original link and sources under the new title',()=>{
    expect(scene.id).toBe('kyiv-988');
    expect(scene.title).toBe('Крещение Руси');
    expect(scene.place).toBe('Киев');
    expect(scene.hour).toBe(6.5);
    expect(scene.dateLine).toContain('988');
    expect(JSON.stringify([scene.lede,scene.people,scene.clutter,scene.items])).not.toMatch(/киевлян/iu);
    expect(scene.clutter!.find(c=>c.kind==='cross')?.note?.evidence).toBe('reconstruction');
    const [older,reader]=['priest-1','priest-2'].map(id=>people.find(f=>f.id===id)!);
    expect(older!.years!-reader!.years!).toBeGreaterThan(20);
    expect(reader!.height!-older!.height!).toBeGreaterThan(.12);
  });
  it('preserves hair and brow thinning, body-space weave, and blink attributes after batching',()=>{
    const group=new THREE.Group();
    const near=['mother','grandfather','little-son','cold','sister','uncle'];
    bathers(people.filter(f=>near.includes(f.id)),group,{value:.2});
    const m=group.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
    const g=m.geometry, thread=g.getAttribute('thread'), joint=g.getAttribute('joint');
    const hair=new Set<number>(), brows=new Set<number>(), eyes=new Set<number>(), drops=new Set<number>();
    for(let i=0;i<thread.count;i++) {
      const type=thread.getX(i),thin=thread.getY(i),person=thread.getZ(i);
      if(type===1 && thin>.2 && thin<.9) hair.add(person);
      if(type===1 && thin>2) brows.add(person);
      if(type===9 && joint.getW(i)>0) eyes.add(person);
      if(type===10) drops.add(person);
    }
    expect(hair.size).toBe(6);
    expect(brows.size).toBe(6);
    expect(eyes.size).toBe(6);
    expect(drops.size).toBeGreaterThan(0);
    expect(g.getAttribute('rest').count).toBe(thread.count);
    // P-16's skin weights occupy 2..3 in the existing batch, so older
    // middle-distance maps alone must not satisfy a close-up test.
    const sheet=g.getAttribute('atlas'), painted=new Set<number>();
    for(let i=0;i<sheet.count;i++)if(sheet.getZ(i)>2.5)painted.add(thread.getZ(i));
    expect(painted.size).toBe(near.length);
    m.material.dispose();g.dispose();
  });
});


describe('K-1, descent and arrival',()=>{
  it('leaves the last bend at the cross free of faces in the first-person view',()=>{
    const group=new THREE.Group();
    const route=Array.from({length:241},(_,i)=>pathAt(endOfTrail-12+i/20));
    let closest=Infinity;
    witnesses(group,(x,z)=>{
      for(const p of route)closest=Math.min(closest,Math.hypot(p.x-x,p.z-z));
    });
    expect(closest).toBeGreaterThan(.72);
    expect(closest).toBeLessThan(3);
    for(const child of group.children)if(child instanceof THREE.Mesh){
      child.geometry.dispose();child.material.dispose();
    }
  });
  it('carries both feet of each reader on the bank above the shallows',()=>{
    const bed=riverBed(people), readers=people.filter(f=>f.dress==='byzantine-clergy');
    expect(readers.length).toBe(3);
    for(const {at:[x,z],id} of readers){
      for(const dx of [-.16,0,.16])for(const dz of [-.16,0,.16]){
        const y=bed(x+dx,z+dz);
        expect(y,id).toBeGreaterThan(water.level);
        expect(Math.abs(y),id).toBeLessThan(.012);
      }
    }
    // Preserve the dip where the traveller submerges the right hand.
    expect(bed(1.986,5.471)).toBeLessThan(water.level-.12);
  });
  it('supports the complete body of every bather on the silt, including the moving elder',()=>{
    const bed=riverBed(people);
    for(const f of swimmers) {
      expect(Math.abs(bed(...f.at)+f.depth!), f.id).toBeLessThan(.01);
      if(!staged(f))continue;
      const group=new THREE.Group();
      const mesh=bathers([f],group,{value:.01});
      const p=mesh.geometry.getAttribute('position');
      const atlas=mesh.geometry.getAttribute('atlas');
      let bottom=Infinity,texels=0;
      for(let j=0;j<p.count;j++){
        bottom=Math.min(bottom,p.getY(j));
        if(atlas.getZ(j)>.9)texels++;
      }
      expect(texels, f.id).toBeGreaterThan(200);
      expect(Math.abs(bottom+f.depth!),f.id).toBeLessThan(.02);
      mesh.geometry.dispose();mesh.material.dispose();
    }
    for(let z=-6;z<=14;z+=.2){
      const x=z<5?14+(z+6)*2/11:16-(z-5)*2/9;
      expect(bed(x,z)).toBeCloseTo(-1,3);
    }
  });
});

describe('K-1, indices for the bank and its reflection',()=>{
  it.each([4,65536])('keeps both passes and the last vertex at index %i',last=>{
    const g=new THREE.BufferGeometry();
    const p=new THREE.BufferAttribute(new Float32Array((last+1)*3),3);
    p.setXYZ(1,.001,0,0); // Same distant cell as 0
    p.setXYZ(2,0,1,0);
    p.setXYZ(3,1,0,0);
    p.setXYZ(last,1,1,0);
    g.setAttribute('position',p);
    const full=[0,1,2,1,3,2,2,3,last];
    g.setIndex(full);
    const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial());
    economy(mesh,.02,eye=>eye.z>10);
    expect(Array.from(g.index!.array)).toEqual([...full,0,3,2,2,3,last]);
    expect(g.drawRange).toEqual({start:0,count:9});
    const camera=new THREE.Camera(),scene=new THREE.Scene();
    function pass(z:number,mirror:boolean){
      camera.position.z=z;
      const renderer={getRenderTarget:()=>mirror?{}:null} as THREE.WebGLRenderer;
      mesh.onBeforeRender(renderer,scene,camera,g,mesh.material,new THREE.Group());
      return {...g.drawRange};
    }
    expect(pass(12,false)).toEqual({start:9,count:6});
    expect(pass(1,true)).toEqual({start:9,count:6});
    expect(pass(1,false)).toEqual({start:0,count:9});
    mesh.material.dispose();g.dispose();
  });
});
