import { landingPoints,reunion } from '../src/field3d/room/confluence/shoal';
import { describe, expect, it } from 'vitest';
import { kyiv988 as scene } from '../src/data/eras/timemachine/kyiv-988';
import { firstDip, finishAt, moment, ownBreath } from '../src/field3d/room/confluence/rite';
import { childBed,riverBed } from '../src/field3d/room/confluence/ground';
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
  it('на отмели ноги ребёнка на дне, в конце сухое полотно доходит до плеч',()=>{
    const others=scene.people!.filter(p=>p.id!=='little-son' && !p.path);
    const bed=riverBed(scene.people!);
    let delta=0,nearest=99,previous=moment('bank',48).child;
    for(let f=48*30;f<=76*30;f++){
      const shot=moment('bank',f/30),child=shot.child;
      delta=Math.max(delta,Math.abs(bed(child.x,child.z)-child.bed));
      nearest=Math.min(nearest,...others.map(p=>Math.hypot(child.x-p.at[0],child.z-p.at[1])));
      if(child.x>previous.x || previous.x-child.x>.035)throw Error('Скачок на отмели');
      previous=child;
    }
    expect(delta).toBeLessThan(.012);
    expect(nearest).toBeGreaterThan(.39);
    expect(previous.bed).toBeGreaterThan(-.08);
    expect(moment('bank',63).cloth).toBe(1);
    expect(moment('bank',65).child.cover).toBe(1);
    expect(moment('river',65).child.cover).toBe(0);
    expect(moment('river',65).child.x).toBe(8.61);
  });
  it('три разных взгляда под водой, возвращение сына и решение старика',()=>{
    const eyes=[1.32,5.32,9.32].map(t=>moment('river',ownBreath+t));
    expect(eyes[0]!.pitch).toBeLessThan(-.5);
    expect(eyes[1]!.y).toBeLessThan(eyes[0]!.y-.12);
    expect(eyes[2]!.pitch).toBeGreaterThan(.25);
    expect(firstDip.grandfather).toBeGreaterThan(ownBreath+6);
    expect(firstDip.grandfather).toBeLessThan(ownBreath+7);
    expect(firstDip['little-son']!+10.9).toBeLessThan(ownBreath+12);
    expect(moment('bank',firstDip['little-son']!+10.9).child.walk).toBe(0);
    expect(moment('bank',54).child.walk).toBeGreaterThan(.9);
  });
});

describe('K-1 · встреча на берегу',()=>{
  it('вес на опорной ноге, места шагов совпадают с дном и следами',()=>{
    let prev=reunion(48,true),slip=0,flight=0;
    for(let i=1;i<=16*120;i++){
      const now=reunion(48+i/120,true);
      flight=Math.max(flight,Math.min(now.left.air,now.right.air));
      for(const side of ['left','right'] as const){
        const a=prev[side],b=now[side];
        if(a.air<.00001 && b.air<.00001)slip=Math.max(slip,Math.hypot(a.x-b.x,a.z-b.z));
      }
      prev=now;
    }
    expect(flight).toBe(0);
    expect(slip).toBeLessThan(.0001);
    const landings=landingPoints();
    expect(landingPoints()).toBe(landings);
    expect(landings).toHaveLength(26);
    expect(landings.filter(f=>f.y>-.08).length).toBeGreaterThan(2);
    for(const [i,p] of landings.entries()){
      const foot=reunion(p.at,true)[i%2===0?'left':'right'];
      expect(foot.x).toBeCloseTo(p.x,5);expect(foot.z).toBeCloseTo(p.z,5);
      expect(p.y).toBeCloseTo(childBed(p.x,p.z),5);
      if(i>0)expect(p.at).toBeGreaterThan(landings[i-1]!.at);
    }
  });
  it('сын пригибается, затем прижимается к родителю, руки ещё на плечах',()=>{
    const duck=moment('bank',62.5),embrace=moment('bank',64.82);
    expect(duck.child.duck).toBe(1);expect(duck.child.cover).toBeLessThan(1);
    expect(embrace.child.lean).toBeGreaterThan(duck.child.lean);
    expect(embrace.child.rub).toBe(1);expect(embrace.cloth).toBe(1);
    expect(moment('river',64.82).child.rub).toBe(0);
  });
});
