import * as T from 'three';
import { describe,expect,it } from 'vitest';
import { existsSync,readFileSync } from 'node:fs';
import { exhibit,models } from '../src/istoria/art';
import type { Exhibit } from '../src/istoria/art/tools';

function make(kind:string){
  const material=new T.MeshBasicMaterial();
  const item=exhibit(kind,material);
  return { ...item,release(){
    item.root.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()});
    material.dispose();
  }};
}
function count(model:Exhibit,q:number){
  model.pose(q);
  model.root.updateMatrixWorld(true);
  let draws=0,triangles=0;
  const frame:number[]=[];
  model.root.traverseVisible(o=>{
    if(!(o instanceof T.Mesh))return;
    frame.push(...o.matrixWorld.elements);
    triangles+=o.geometry.index.count/3;
    draws++;
  });
  return {draws,triangles,frame};
}
describe('Витрина истории · осмотр музейных моделей',()=>{
  for(const kind of Object.keys(models))it(kind+' · геометрия, свободная перемотка, резервный кадр',()=>{
    const m=make(kind);
    let vertices=0;
    m.root.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      const geometry:T.BufferGeometry=o.geometry;
      const pos=geometry.getAttribute('position');
      for(const attr of ['normal','surface','position']){
        const part=geometry.getAttribute(attr);
        expect(part.count).toBe(pos.count);
        expect(part.array.every(Number.isFinite)).toBe(true);
      }
      expect(geometry.index!.array.every(v=>v<pos.count)).toBe(true);
      vertices+=pos.count;
    });
    expect(vertices).toBeGreaterThan(600);
    const samples=Array.from({length:4},(_,i)=>count(m,i));
    expect(samples[3].draws*2+1).toBeLessThan(120);
    expect(samples[3].triangles*2+2).toBeLessThan(360000);
    for(const [i,sample] of samples.entries()){
      expect(sample.frame.every(Number.isFinite)).toBe(true);
      if(i&&!(kind==="engine"&&i===3))expect(sample).not.toEqual(samples[i-1]);
    }
    for(let i=36;i>=0;i--){
      const sample=count(m,i/12);
      expect(sample.frame.every(Number.isFinite)).toBe(true);
      expect(sample.draws).toBeGreaterThan(0);
      if(i%12===0)expect(sample).toEqual(samples[i/12]);
    }
    const still='src/istoria/img/'+kind+'.webp';
    expect(existsSync(still)).toBe(true);
    expect(readFileSync(still).byteLength).toBeLessThan(180000);
    m.release();
  });
  it('на стапеле каждый этап добавляет части к готовому корпусу',()=>{
    const m=make('ship');
    const frames=[0,1,2,3].map(t=>count(m,t));
    for(let i=1;i<=3;i++)expect(frames[i].triangles).toBeGreaterThan(frames[i-1].triangles);
    for(const t of [.1,.8,1.1,1.9,2.8])expect(count(m,t).frame.slice(0,16)).toEqual(frames[0].frame);
    m.release();
  });
  it('подвесы вертикальны, гиря опускает чашу и две стопки её уравновешивают',()=>{
    const m=make('scales'),[,beam,l,r]=m.root.children;
    const check=(t:number)=>{
      m.pose(t);
      for(const pan of [l,r]){
        expect(pan.position.distanceTo(beam.position)).toBeCloseTo(1.49,7);
        expect(pan.rotation.z).toBe(0);
      }
      return r.position.y-l.position.y;
    };
    expect(check(0)).toBeCloseTo(0);
    const first=check(1),second=check(2);
    expect(first).toBeGreaterThan(second);expect(second).toBeGreaterThan(0);
    expect(check(3)).toBeCloseTo(0);
    m.release();
  });
  it('оттиск не появляется до касания, при выдвижении винт поднят',()=>{
    const m=make('press'),[,bed,,plate]=m.root.children;
    for(let i=0;i<=120;i++){
      const t=i/40;
      m.pose(t);
      if(t<1.93)expect(bed.children[0].visible).toBe(false);
      if(bed.position.z>.005)expect(plate.position.y).toBeCloseTo(2.002,5);
      if(t===2)expect(plate.position.y-.2365).toBeCloseTo(bed.position.y+.1855,4);
    }
    expect(bed.children[0].visible).toBe(true);
    m.release();
  });
  it('оба конца шатуна следуют за пальцем маховика и ползуном по всему ходу',()=>{
    const m=make('engine'),[,wheel,crosshead,rod]=m.root.children;
    m.pose(1);const top=crosshead.position.y;
    m.pose(2);const low=crosshead.position.y,at=wheel.rotation.z;
    expect(top-low).toBeGreaterThan(1);
    for(let i=0;i<=120;i++){
      const t=i/40;
      m.pose(t);
      const p=new T.Vector3(0,.437,.363).applyQuaternion(wheel.quaternion).add(wheel.position);
      expect(crosshead.position.distanceTo(p)).toBeCloseTo(2.318,6);
      expect(crosshead.position.y).toBeGreaterThanOrEqual(low-1e-6);
      expect(crosshead.position.y).toBeLessThanOrEqual(top+1e-6);
      expect(p.lerp(crosshead.position,.5).distanceTo(rod.position)).toBeCloseTo(0,6);
      expect(new T.Vector3(0,1,0).applyQuaternion(rod.quaternion).angleTo(crosshead.position.clone().sub(rod.position))).toBeLessThan(1e-6);
    }
    expect(at-wheel.rotation.z).toBeCloseTo(2*Math.PI,6);
    m.release();
  });
});
