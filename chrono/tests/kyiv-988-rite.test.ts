import { describe, expect, it } from 'vitest';
import { kyiv988 as scene } from '../src/data/eras/timemachine/kyiv-988';
import { firstDip, finishAt, moment, ownBreath } from '../src/field3d/room/confluence/rite';
import { staged } from '../src/field3d/room/confluence/bathers';

describe('K-1 · обе стороны реки',()=>{
  it('никто с младенцем не погружается, у каждого участника есть тело и опора',()=>{
    const people=scene.people!;
    for(const id of Object.keys(firstDip)){
      const f=people.find(f=>f.id===id)!;
      expect(staged(f)).toBe(true);
      expect(f.holds).toBeFalsy();
      expect(f.depth).toBeGreaterThan(0);
      expect(firstDip[id]!+12).toBeLessThan(finishAt);
    }
  });
  it('три погружения с выходом на воздух, на берегу всё время сухо',()=>{
    for(const end of ['bank','river'] as const){
      let count=0,under=false,previous=moment(end,0),speed=0,nearest=99;
      const bathers=scene.people!.filter(f=>f.depth && !f.path);
      for(let k=0;k<78*30;k++){
        const frame=moment(end,k/30);
        if(frame.y<-.08&&!under)count++;
        under=frame.y<-.08;
        if(end==='bank' && frame.wet>0)throw Error('Мокрая рубаха на берегу');
        for(const person of bathers)nearest=Math.min(nearest,Math.hypot(person.at[0]-frame.x,person.at[1]-frame.z));
        speed=Math.max(speed,30*Math.hypot(frame.x-previous.x,frame.z-previous.z));
        previous=frame;
      }
      expect(count).toBe(end==='river'?3:0);
      expect(speed).toBeLessThan(1.45);
      expect(nearest).toBeGreaterThan(.41);
      expect(previous.wet).toBe(0);
      expect(previous.x).toBeLessThan(0);
    }
    for(let t=ownBreath;t<ownBreath+12;t+=4){
      expect(moment('river',t+1.42).y).toBeLessThan(-.3);
      expect(moment('river',t+3.21).y).toBeGreaterThan(.31);
    }
  });
  it('вид с воды удерживается пять секунд, оба пути сходятся у огня',()=>{
    for(const t of [21,23,26]){
      const f=moment('river',t);
      expect([f.x,f.z,f.fov]).toEqual([12.53,5.15,44.5]);
      expect(f.y).toBeCloseTo(1.7,1);
      expect(f.yaw).toBeCloseTo(-1.5*Math.PI,5);
    }
    expect(moment('bank',3).cloth).toBe(1);
    expect(moment('river',65.9).cloth).toBe(1);
    for(const t of [70,73,76]){
      const a=moment('bank',t),b=moment('river',t);
      expect([a.x,a.z,a.yaw]).toEqual([b.x,b.z,b.yaw]);
    }
  });
});
