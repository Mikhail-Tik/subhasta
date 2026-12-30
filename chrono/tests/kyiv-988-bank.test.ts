import {describe,it,expect} from 'vitest';
import {Color,Vector3} from 'three';
import {hairLine} from '../src/field3d/room/figure';
import {Batch} from '../src/field3d/room/confluence/batch';
import {wetLocks} from '../src/field3d/room/confluence/parting';

describe('Крещение Руси · встреча на берегу',()=>{
  it.each([1,2,3] as const)('пробор %i, один сустав на прядях и на коже',cut=>{
    const b=new Batch();
    b.neck=new Vector3(8.61,.37,5.45);
    b.sway=[1,1,.67];
    b.fabric=1;
    wetLocks(b,{jaw:.81,nose:.66,brow:1,long:1},hairLine('short',7,{fringe:.84}),
      new Color(0x966340),new Color(0xe5b591),cut);
    const g=b.geometry();
    const {joint,atlas,rest,position}=g.attributes;
    expect(g.index!.count/3).toBeLessThan(10500);
    expect(position!.count).toBeGreaterThan(1000);
    let distance=0;
    for(let i=0;i<position!.count;i++){
      const e=new Vector3().fromBufferAttribute(joint!,i).distanceTo(b.neck);
      distance=Math.max(e,distance,Math.abs(atlas!.getZ(i)+11),
        Math.abs(rest!.getY(i)-position!.getY(i)-1.585));
    }
    expect(distance).toBeLessThan(1e-6);
    g.dispose();
  });
});

import {PerspectiveCamera} from 'three';
import {atWater,Strand} from '../src/field3d/room/confluence/strand';
import {kyiv988} from '../src/data/eras/timemachine/kyiv-988';
import {bankCue,faceRiver} from '../src/field3d/room/confluence/shoal';

describe('Крещение Руси · свободный берег',()=>{
  it('оставляет название места в датировке и сохраняет подлинные названия источников',()=>{
    const visible=JSON.stringify([kyiv988,atWater],(key,value)=>
      key==='place'||key==='sources'?undefined:value);
    expect(visible).not.toMatch(/киев/iu);
    expect(kyiv988.place).toBe('Киев');
    expect(kyiv988.title).toBe('Крещение Руси');
    expect(JSON.stringify(kyiv988.sources)).toContain('Древний Киев');
  });

  it('до и после встречи можно стоять, идти, повернуть обратно и увидеть предмет',()=>{
    const camera=new PerspectiveCamera(64,16/9,.034,310);
    for(const after of [false,true]){
      const p=new Strand(after);
      p.move(5,1,0,0);expect(p.distance).toBe(0);
      const home=p.x;
      for(let i=0;i<14;i++)p.move(1/30,Math.PI/2,1,0);
      expect(p.x).toBeLessThan(home-.6);
      for(let i=0;i<14;i++)p.move(1/30,Math.PI/2,-1,0);
      expect(p.x).toBeCloseTo(home,5);
      for(const stop of atWater){
        p.x=stop.id==='boat'?-.43:stop.x;
        p.z=stop.z+(stop.id==='fire'?-1.56:1.21);
        camera.position.set(p.x,p.height+1.53,p.z);
        camera.lookAt(stop.x,stop.y,stop.z);
        expect(p.hint(camera)?.stop).toBe(stop);
        p.read();expect(p.hint(camera)?.open).toBe(true);
        p.move(6,0,0,0);expect(p.hint(camera)).toBeUndefined();
        expect(stop.source).toMatch(/(стб\.|с\.) [0-9]+/);
        camera.rotateY(Math.PI);expect(p.hint(camera)).toBeUndefined();
      }
    }
  });
  it('не выдаёт старика на берегу за человека в воде, не переставляет свидетелей',()=>{
    const person=kyiv988.people!.find(p=>p.id==='watcher')!;
    const point=atWater.find(s=>s.id==='watcher')!;
    expect([point.x,point.z]).toEqual(person.at);
    expect(person.depth).toBe(0);
    expect(person.note?.evidence).toBe('reconstruction');
    expect(atWater).toHaveLength(4);
  });
  it('между объятием и огнём взгляд на воду занимает несколько секунд',()=>{
    let previous=0;
    for(let i=1;i<90*30;i++){
      const t=bankCue(i/30);
      if(t<=previous || t-previous>1/30+1e-7)throw Error('Скачок времени');
      previous=t;
    }
    expect(bankCue(65)).toBe(65);
    expect(faceRiver(bankCue(67))).toBe(0);
    expect(faceRiver(bankCue(74))).toBeGreaterThan(2.7);
    expect(bankCue(78)).toBeCloseTo(69.6,5);
  });
});
