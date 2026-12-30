import { describe, expect, it } from 'vitest';
import { CylinderGeometry, Mesh, PerspectiveCamera, Vector3 as V } from 'three';
import { enter, pushShip } from '../src/newton/journey';
import { grip } from '../src/newton/grip';
import { lighting } from '../src/newton/light';
import { palm } from '../src/newton/palm';
import { awake, castDuration, duration, seek, dropLimit, roomTime, hold, idleDelay, initial, letGo, revisit, tick, type State } from '../src/newton/journey';
import { home, launchPoint, ground, strength, toss, returnTime, stationTime } from '../src/newton/path';
import { gardenStep } from '../src/newton/motor';
import { place, words, lesson } from '../src/newton/cues';

function travel(u:State,seconds:number,events:string[]=[]){
  for(let i=0;i<Math.round(seconds*60);i++)tick(u,1/60,s=>events.push(s));
}
function start(u:State,power:number){
  hold(u);u.power=power;letGo(u);
}

describe('Бросай · решение за человеком',()=>{
  it('не оставляет автомату ни замах, ни следующий ход',()=>{
    const u=initial();
    travel(u,idleDelay-.1);expect(u.auto).toBe(false);expect(u.stage).toBe('aim');
    travel(u,2.2);expect(u.auto).toBe(true);expect(u.power).toBeGreaterThan(0);
    awake(u);expect(u.power).toBe(0);
    hold(u);travel(u,80);expect(u.auto).toBe(false);expect(u.stage).toBe('aim');
    u.power=.25;letGo(u);travel(u,10);expect(u.turn).toBe(1);expect(u.stage).toBe('aim');
    start(u,.1);travel(u,9.9);
    expect(u.turn).toBe(1);expect(u.retry).toBe(true);
    start(u,.72);travel(u,10);expect(u.turn).toBe(2);
    expect(u.trail[1][0]).toBeCloseTo(.72);
  });
  it('пассивный путь через все места и тишина после конца',()=>{
    const u=initial(),events:string[]=[],visits=new Set<string>();
    while(u.t<240&&u.stage!=='end'){visits.add(u.stage);travel(u,.05,events);}
    expect(u.t).toBeGreaterThan(179);expect(u.t).toBeLessThan(240);
    expect(u.stage).toBe('end');expect(words(u)).toBe('И она.');
    expect(visits).toEqual(new Set(['aim','cast','turn','catch','caught','miss','station','cabin','drift','cargo','burn','night']));
    expect(events.filter(k=>k==='thud')).toHaveLength(4);
    expect(events.filter(k=>k==='pass')).toHaveLength(0);
    expect(events.filter(k=>k==='sleeve')).toHaveLength(5);
    travel(u,41,events);expect(u.stage).toBe('end');
    hold(u);letGo(u);travel(u,1.5);
    expect(u.stage).toBe('end');expect(u.zoom).toBe(1);
    hold(u);travel(u,1.5);expect(u.zoom).toBe(0);
    revisit(u,0);expect(u.turn).toBe(0);
  });
  it('не заставляет сперва промахнуться, допускает слабый и чрезмерный замах',()=>{
    expect([.12,.29,.4,.8,1,1.4].map(v=>strength(3,v))).toEqual([-1,4,4,4,5,6]);
    const u=initial();revisit(u,3);start(u,1.4);travel(u,castDuration(u)+1);
    expect(u.stage).toBe('miss');expect(words(u)).toContain('слабее');
    start(u,1);expect(u.velocity).toBe(5);expect(u.high).toBe(true);
    travel(u,castDuration(u)+returnTime+2);expect(u.stage).toBe('turn');
    const events:string[]=[];
    hold(u);letGo(u);travel(u,returnTime+2,events);expect(u.stage).toBe('lost');
    expect(events).toEqual(['pass']);
    hold(u);letGo(u);travel(u,returnTime+1.4);expect(u.stage).toBe('lost');
    hold(u);travel(u,returnTime-.45);letGo(u);travel(u,.5);
    expect(u.stage).toBe('caught');
  });
  it('поздний хват не возвращает пролетевшее яблоко, но можно отмотать и поймать',()=>{
    const u=initial(),events:string[]=[];
    enter(u,'catch');
    travel(u,returnTime+46/60,events);
    hold(u);travel(u,.15,events);letGo(u);
    expect(u.stage).toBe('lost');
    expect(events).toEqual(['pass']);
    hold(u);letGo(u);
    seek(u,returnTime-.15);hold(u);letGo(u);
    expect(u.armed).toBe(true);
    seek(u,returnTime+.3);
    expect(u.armed).toBe(false);
    travel(u,.2,events);expect(u.stage).toBe('catch');
    expect(events).toEqual(['pass']);
    seek(u,returnTime-.1);hold(u);letGo(u);travel(u,.2,events);
    expect(u.stage).toBe('caught');
    expect(events).toEqual(['pass','thud']);
  });
  it('не даёт ответа на МКС до отпускания, позволяет ошибиться и исправить',()=>{
    const u=initial();revisit(u,6);travel(u,stationTime+.1);
    expect(u.stage).toBe('cabin');expect(words(u)).toMatch(/\?$/);
    expect(lesson(u).lines.join(' ')).not.toContain('без толчка');
    start(u,dropLimit+.1);travel(u,4);
    expect(u.stage).toBe('cabin');expect(u.retry).toBe(true);
    start(u,0);travel(u,2.5);expect(words(u)).toContain('вместе');
    travel(u,roomTime);expect(u.stage).toBe('cargo');
  });
  it('перематывает руку, яблоко и Землю за окном одним движением и отдаёт ход человеку',()=>{
    const u=initial();revisit(u,6);travel(u,stationTime+.1);
    for(const push of [.5,0]){
      start(u,push);travel(u,3.2);
      const {stationClock,t,age}=u;
      u.auto=true;
      seek(u,-1);
      expect(u.age).toBe(0);expect(u.auto).toBe(false);
      expect(u.stationClock).toBeCloseTo(stationClock-age);
      expect(u.t).toBeCloseTo(t-age);
      seek(u,age);
      expect(u.stationClock).toBeCloseTo(stationClock);
      expect(u.t).toBeCloseTo(t);
      seek(u,50);expect(u.age).toBe(push?3.8:roomTime);
      expect(u.stage).toBe('drift');
      travel(u,.1);
    }
    expect(u.stage).toBe('cargo');
    pushShip(u,'back');travel(u,duration(u)+.1);
    expect(u.stage).toBe('night');
    seek(u,9);expect(place(u)[1]).toBe('Вулсторп');
    seek(u,0);expect(place(u)[1]).toBe('120 км над Землёй');
    revisit(u,5);hold(u);letGo(u);travel(u,1);seek(u,returnTime+.4);seek(u,returnTime-1);
    hold(u);letGo(u);travel(u,1.2);expect(u.stage).toBe('caught');
    expect(duration(u)).toBeGreaterThan(3);
  });
  it('можно вернуться на каждый пройденный шаг и увидеть только его подсказку',()=>{
    const u=initial();travel(u,210);
    for(let i=9;i>=0;i--){
      revisit(u,i);
      const n=lesson(u).lines.length;
      expect(n).toBeGreaterThanOrEqual(3);expect(n).toBeLessThanOrEqual(5);
      expect(place(u)).toHaveLength(2);
      expect(u.auto).toBe(false);
      expect(u.completed).toBe(9);
    }
  });
});

describe('Камера и предметы · метр по обе стороны ограды',()=>{
  it('до земли одна парабола, после отскока яблоко катится с опорой',()=>{
    for(let turn=0;turn<4;turn++)for(const side of [-1,0,1])for(const power of [0,.3,.36,.37,.55,.97,1]){
      const a=toss(turn,power,side);
      expect(a.at(0).distanceTo(launchPoint)).toBeLessThan(1e-8);
      const mid=a.time*.5,dt=.045;
      expect((a.at(mid-dt).y-2*a.at(mid).y+a.at(mid+dt).y)/(dt*dt)).toBeCloseTo(-9.80665,5);
      for(const t of [a.time,a.time+.27,a.time+.5,a.time+.94,a.time+1.7]){
        const p=a.at(t);expect(p.y-ground(p.x,p.z)).toBeCloseTo(.039,5);
      }
      expect(a.at(a.time+.12).y).toBeGreaterThan(a.at(a.time).y+.015);
    }
  });
  it('любой угол и замах, туда и обратно мимо земли, ствола, дома и изгороди',()=>{
    let tested=0;
    for(let turn=0;turn<3;turn++)for(let j=-5;j<=5;j++)for(let k=0;k<=31;k++){
      const a=toss(turn,k/20,j/5);
      for(let i=0;i<=300;i++){
        const dt=a.length*i/300;
        const camera=a.camera(dt).p,apple=a.at(dt/a.slow);
        for(const p of [camera,apple]){
          const gap=p.y-ground(p.x,p.z);
          if(gap<(p===camera?.25:.035))throw Error('Земля '+[turn,j,k,dt,p.toArray()]);
          if(p.z<=-10.45&&p.z>=-12.67&&p.y<2.82)throw Error('Ограда '+[turn,j,k,dt,p.toArray()]);
          if(p.x< -6.5||Math.hypot(p.x+2.55,p.z+9)<.82)throw Error('Дом или ствол');
          tested++;
        }
      }
    }
    expect(tested).toBe(635712);
  });
  it('свободная прогулка из каждой остановки во все стороны, включая полёт и возврат',()=>{
    function barrier(p:V){
      if(p.y<2.88&&p.z< -10.38&&p.z> -12.78&&Math.abs(p.x+13)>1.16)throw Error('Ограда');
      if(p.y<8.1&&Math.hypot(p.x+2.55,p.z+9)<.8199)throw Error('Ствол');
      if(p.z< -13.51||p.x< -19.61||p.x>9.06||p.z>10.11)throw Error('Двор');
    }
    for(const origin of [home,new V(-13,1.67,-8),new V(-13,1.67,-13.2),new V(-4,1.67,-9),new V(4,.4,-10),new V(0,22,0)]){
      for(let a=0;a<360;a+=5)for(const h of [-12,0,16]){
        const p=origin.clone(),q=p.clone().add(new V(30*Math.sin(a*Math.PI/180),h,30*Math.cos(a*Math.PI/180)));
        for(let k=0;k<80;k++){gardenStep(p,q,.46);barrier(p);}
        for(let k=0;k<350&&p.distanceTo(home)>.01;k++){gardenStep(p,home,.3,true);barrier(p);}
        expect(p.distanceTo(home)).toBeLessThan(.02);
      }
    }
  });
});

it('кисть не меняет форму от количества кадров между двумя замахами',()=>{
  const {hand,pose}=palm(.54,true);
  function bones(){
    return hand.skeleton.bones.flatMap(bone=>bone.quaternion.toArray());
  }
  pose(12,.85);
  const expected=bones();
  for(let i=0;i<1800;i++)pose(i/60,(1+Math.cos(i/8))*.5);
  pose(12,.85);
  expect(bones()).toEqual(expected);
  hand.skeleton.dispose();hand.geometry.dispose();hand.material.dispose();
});

it('при перехвате в кабине дальний срез рукава остаётся за краем окна',()=>{
  const arm=grip(lighting()),u=initial();
  const tube=arm.pivot.getObjectByProperty('type','SkinnedMesh')!.children.find(
    x=>x instanceof Mesh&&x.geometry instanceof CylinderGeometry
  ) as Mesh<CylinderGeometry>;
  const pos=tube.geometry.attributes.position,edge:V[]=[];
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<-.269)edge.push(new V().fromBufferAttribute(pos,i));
  expect(edge.length).toBeGreaterThan(30);
  for(const aspect of [390/844,4/3,1.6,16/9]){
    const cam=new PerspectiveCamera(49,aspect,.01,6);
    for(const push of [.131,.36,.75,1,1.55]){
      revisit(u,7);start(u,push);
      for(let i=0;i<228;i++){
        u.t=156+i/60;u.age=i/60;
        arm.atStation(u,aspect);arm.pivot.updateMatrixWorld(true);
        for(const v of edge){
          const p=v.clone().applyMatrix4(tube.matrixWorld);
          if(p.z>=-cam.near)continue;
          p.project(cam);
          if(Math.max(Math.abs(p.x),Math.abs(p.y))<1.01)throw Error('Рукав '+[aspect,push,u.age,p.x,p.y]);
        }
      }
    }
  }
});
