import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { identity, people } from '../src/field3d/moscow-1993/witnesses';
import { armour, line } from '../src/field3d/moscow-1993/armour';
import { moment, length, fire } from '../src/field3d/moscow-1993/moment';
import { bridgeSound } from '../src/field3d/moscow-1993/sound';

describe('M-1 · Новоарбатский мост', () => {
  it('assigns different anonymous features to every passer-by', () => {
    const crowd=people();
    expect(crowd).toEqual(people());
    expect(crowd.length).toBeGreaterThan(30);
    expect(new Set(crowd.map(p=>JSON.stringify(identity(p)))).size).toBe(crowd.length);
    expect(crowd.some(p=>p.pose==='duck')).toBe(true);
    expect(crowd.some(p=>p.pose==='hurry')).toBe(true);
  });
  it('has four vehicles at the crossing and one reversible recoil', () => {
    expect(line).toHaveLength(4);
    const scene=new T.Scene(), tanks=armour(scene);
    const barrels=scene.getObjectsByProperty("name","barrel");
    expect(barrels).toHaveLength(4);
    tanks.update(.062);
    expect(barrels.filter(obj=>obj.position.z>0)).toHaveLength(1);
    tanks.update(-.1);
    expect(barrels.every(obj=>obj.position.z===0)).toBe(true);
  });
  it('delays the sound until after the flash, with a bounded, reproducible waveform', () => {
    expect(moment(fire/length).sound).toBeCloseTo(-.07);
    expect(moment(2).seconds).toBe(length);
    const rate=24000, sound=bridgeSound(rate);
    expect(sound).toHaveLength(length*rate);
    expect(sound.every(Number.isFinite)).toBe(true);
    expect(sound.every(s=>Math.abs(s)<.59)).toBe(true);
    const peak=(start:number)=>sound.slice(start*rate,(start+.3)*rate).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
    expect(peak(fire)).toBeGreaterThan(peak(1)*5);
    expect(sound.slice(fire*rate,fire*rate+2500)).toEqual(bridgeSound(rate).slice(fire*rate,fire*rate+2500));
  });
});

import { openings } from '../src/field3d/moscow-1993/windows';

it('keeps the four visible barrel axes on the scarred window lights in the river elevation',()=>{
  const scene=new T.Scene();
  const vehicles=armour(scene);
  vehicles.update(-1);
  scene.updateMatrixWorld(true);
  const barrels=scene.getObjectsByProperty('name','barrel');
  expect(barrels).toHaveLength(openings.length);
  barrels.forEach((barrel,i)=>{
    const end=new T.Vector3(...openings[i]);
    const start=barrel.getWorldPosition(new T.Vector3());
    const ray=new T.Ray(start,new T.Vector3(0,0,-1).transformDirection(barrel.matrixWorld));
    const at=ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-end.z),new T.Vector3());
    expect(at?.distanceTo(end)).toBeLessThan(.01);
    expect(Math.abs(end.x+14)).toBeLessThan(14);
    expect(end.y).toBeGreaterThan(49);
    expect(end.y).toBeLessThan(75);
  });
});

import { arrivals } from '../src/field3d/moscow-1993/sound';
it('keeps the onlookers apart from the armour and delays the second report across the river',()=>{
  const tanks=armour(new T.Scene());
  const space=people().flatMap(p=>line.map(t=>Math.hypot(p.x-t.x,p.z-t.z)));
  expect(Math.min(...space)).toBeGreaterThan(9);
  const ear=arrivals([0,1.65,0],tanks.muzzle);
  expect(ear.blast).toBeGreaterThan(.075);
  expect(ear.hit).toBeGreaterThan(ear.blast+1);
  expect(ear.hit).toBeLessThan(1.4);
  const f=12000,s=bridgeSound(f,ear);
  const energy=(t:number)=>s.slice((fire+t)*f,(fire+t+.06)*f).reduce((a,x)=>a+x*x,0);
  expect(energy(ear.hit)).toBeGreaterThan(energy(ear.hit-.1)*2);
});

import { Walk, quiet, storySecond, type Motion } from '../src/field3d/moscow-1993/walk';
import { toBridge,toWorld } from '../src/field3d/moscow-1993/gathering';
import { bearing } from '../src/field3d/moscow-1993/bridge';
import { duration,reportAt } from '../src/field3d/moscow-1993/moment';

describe('M-1 · прохожий',()=>{
  const go=(w:Walk,sec:number,keys:Partial<Motion>={})=>w.advance(w.time+sec,{...quiet,...keys});
  it('starts on foot, can stop at any time, returns to the exact firing mark at normal pace',()=>{
    const w=new Walk(),halt=new Walk();
    go(w,reportAt);go(halt,1);halt.look(.13,0);
    const u=halt.u;
    go(halt,8);
    expect(halt.u).toBeCloseTo(u);
    expect(w.u).toBeCloseTo(0);
    expect(w.v).toBeCloseTo(0);
    expect(storySecond(w.time)).toBeCloseTo(fire);
  });
  it('crouches, braces on the rail, and holds each object without changing history',()=>{
    const w=new Walk();go(w,22);
    go(w,1,{low:true});expect(w.low).toBeGreaterThan(.99);
    w.yaw=bearing+Math.PI;go(w,.85,{forward:1});go(w,1,{lean:true});
    expect(w.watched).toBe(true);
    expect(w.lean).toBeGreaterThan(.98);
    for(const i of [1,2,3,4] as const){
      w.take(i);expect(w.item).toBe(i);go(w,3);
      if(i===1)expect(w.words).toContain('Останкине');
      w.take(i);expect(w.item).toBe(0);
    }
    w.advance(duration,quiet);expect(w.ending).toContain('парапета');
  });
  it('can leave the bridge and reach shelter by walking, without having to escort anyone',()=>{
    const w=new Walk();go(w,19);
    w.yaw=bearing+Math.PI/2;go(w,19,{forward:1});
    w.yaw=bearing+Math.PI;go(w,5,{forward:1});
    expect(w.turned).toBe(true);
    expect(w.companion).toBeUndefined();
    w.advance(duration,quiet);expect(w.ending).toContain('За углом');
  });
  it('matches both coordinate systems and keeps the legs on the approach',()=>{
    const {x,z}=toWorld(-14.5,1.83),at=toBridge(x,z);
    expect(at.u).toBeCloseTo(-14.5);expect(at.v).toBeCloseTo(1.83);
    const w=new Walk();
    for(let i=0;i<80;i++){
      go(w,.1);
      const closest=Math.min(...people().map(p=>Math.hypot(w.point.x-p.x,w.point.z-p.z)));
      expect(closest).toBeGreaterThan(.46);
    }
  });
  it('lets a companion join, walk the distance, and stop at the corner',()=>{
    const w=new Walk();go(w,22);
    w.yaw=.16;go(w,1.93,{forward:1});go(w,2.5);
    expect(w.speaker).toBe(3);expect(w.asked).toBe(true);
    w.yaw=Math.PI+.16;go(w,1.93,{forward:1});
    expect(w.companion).toBeDefined();
    w.yaw=bearing+Math.PI/2;go(w,13.4,{forward:1});
    expect(w.helped).toBe(true);
    expect(w.companion?.walk).toBe(false);
    w.advance(duration,quiet);expect(w.ending).toContain('вдвоём');
  });
});

import { follow } from '../src/field3d/moscow-1993/replay';
it('replays all four conversations and four objects using only the ordinary controls',()=>{
  const w=new Walk();
  for(const [t,id] of [[20,4],[30,6],[40,5],[50,1],[70,2],[80,3],[90,4],[140,3]]){
    follow(w,t);
    expect(t>=50&&t<=90 ? w.item : w.speaker).toBe(id);
  }
  follow(w,180);
  expect(w.watched).toBe(true);
  expect(w.helped).toBe(true);
});

import { exposure, flinch, singleDuration } from '../src/field3d/moscow-1993/moment';
describe('М-1 · два фронта и пауза',()=>{
  it('separates the light, the flinch and the impact, keeping tracks planted',()=>{
    const scene=new T.Scene(),tanks=armour(scene);
    const ear=arrivals([0,1.65,0],tanks.muzzle);
    expect(exposure(-.01)).toBe(0);
    expect(exposure(.018)).toBeGreaterThan(.9);
    expect(exposure(ear.blast)).toBe(0);
    expect(flinch(.05,ear.blast).pitch).toBe(0);
    expect(Math.abs(flinch(ear.blast+.04,ear.blast).pitch)).toBeGreaterThan(.04);
    const gear=scene.getObjectsByProperty('name','running-gear');
    expect(gear).toHaveLength(4);
    const start=gear.map(g=>g.getWorldPosition(new T.Vector3()));
    tanks.update(.104);
    expect(gear.map(g=>g.getWorldPosition(new T.Vector3()))).toEqual(start);
    expect(scene.getObjectByName('barrel')!.position.z).toBeGreaterThan(.6);
  });
  it('lets the hit sound, then keeps more than three seconds nearly silent',()=>{
    const rate=16000,delay={blast:.107,hit:1.351};
    const s=bridgeSound(rate,delay,8);
    expect(singleDuration).toBeGreaterThan(fire+delay.hit+5.57);
    expect(s).toHaveLength(singleDuration*rate);
    const power=(from:number,to:number)=>{
      const block=s.slice((fire+delay.hit+from)*rate,(fire+delay.hit+to)*rate);
      return block.reduce((sum,v)=>sum+v*v,0)/block.length;
    };
    expect(power(.26,3.6)).toBeLessThan(.001*power(-2,-1.6));
    expect(power(3.94,4.74)).toBeGreaterThan(power(.26,3.6)*500);
  });
});

import { passage } from '../src/field3d/moscow-1993/replay';
import { loosePaper } from '../src/field3d/moscow-1993/gathering';
describe('М-1 · вещи на мосту',()=>{
  it('walks past the four objects without ever opening the inventory',()=>{
    const w=new Walk();
    for(let t=0;t<=180;t++){
      passage(w,t);
      expect(w.item).toBe(0);
      if(t===20)expect(w.speaker).toBe(4);
      if(t===30)expect(w.speaker).toBe(6);
      if(t===40)expect(w.nearby).toBe(2);
      if(t===50){expect(w.nearby).toBe(1);expect(w.speaker).toBe(1);}
      if(t===80){
        expect(w.nearby).toBe(3);
        expect(Math.hypot(w.point.x-loosePaper.x,w.point.z-loosePaper.z)).toBeLessThan(1.4);
      }
      if(t===140)expect(w.speaker).toBe(3);
    }
    expect(w.watched&&w.helped).toBe(true);
  });
  it('can offer money only in person after the request and still walk together',()=>{
    const w=new Walk();
    passage(w,10);w.take(4);w.offer();expect(w.offered).toBe(false);w.take(0);
    passage(w,140);w.take(4);expect(w.canOffer).toBe(true);w.offer();
    expect(w.offered).toBe(true);expect(w.item).toBe(0);
    expect(w.words).toContain('пройдите со мной');
    passage(w,180);expect(w.helped).toBe(true);
  });
  it('shows an anonymous family and groups by the railing',()=>{
    const all=people(),family=all.filter(a=>a.family);
    expect(family.map(a=>a.family)).toEqual(['parent','child']);
    expect(Math.hypot(family[0].x-family[1].x,family[0].z-family[1].z)).toBeLessThan(.61);
    expect(all.filter(p=>toBridge(p.x,p.z).v>1).length).toBeGreaterThan(14);
  });
});
