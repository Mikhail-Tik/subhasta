import {it,expect} from 'vitest';
import { Bond, radial, near, centre } from '../src/salt/bond';
import { radius, signAt, sites, indexOf, at, axes } from '../src/salt/lattice';
import { Vector2 } from 'three';

const enter=()=>{
  const b=new Bond();
  b.resize(1280,720);b.tick(1.65);
  return b;
};
it('каждый внутренний узел имеет шесть соседей противоположного знака',()=>{
  expect(sites.filter(s=>signAt(s)===1)).toHaveLength(32);
  for(const p of sites.filter(p=>p.every(x=>x===0||x===1))){
    expect(axes.map(d=>indexOf(at(p,d))).every(i=>i>=0&&signAt(sites[i]!)===-signAt(p))).toBe(true);
  }
  expect(radius(1)/radius(-1)).toBeCloseTo(102/181);
  expect(radial(-1,-1,2)).toBe(radial(1,1,1)/4);
  expect(radial(-1,1,1)).toBe(-radial(1,1,1));
});
it('полпути, внутренний электрон и неверное направление сохраняют атомы',()=>{
  const b=enter();
  expect(b.electrons()).toHaveLength(28);
  for(const id of [b.active,0,24]){
    const d=b.electrons()[id]!, p=id===b.active?new Vector2():new Vector2(1.33,0);
    b.down(d.p,.2);b.move(p);
    if(id!==b.active) expect(b.point(d).distanceTo(d.p)).toBeLessThan(.1);
    b.up(p);b.tick(.7);
    expect(b.point(d)).toEqual(d.p);expect(b.phase).toBe('give');
  }
});
it.each([[390,844],[844,390],[1280,720]])('перенос, отскок, три хода, поворот, шесть соседей и куб %i×%i',(w,h)=>{
  const b=enter();b.resize(w!,h!);
  b.key();b.tick(2.55);
  expect(b.phase).toBe('add');
  const same=b.projected(b.filled[0]!);
  b.down(b.source,.28);b.move(same);b.up(same);b.tick(.29);
  expect(b.moving.distanceTo(same)).toBeGreaterThan(.3);
  b.tick(1);expect(b.count).toBe(0);
  for(let i=0;i<3;i++){
    const aim=b.target;
    b.down(b.source,.27);b.move(aim);b.up(aim);b.tick(.47);
    expect(b.count).toBe(i+1);
  }
  expect(b.phase).toBe('grow');
  b.tick(1.34);
  expect(sites.filter((_,i)=>b.size(i)>0)).toHaveLength(7);
  expect([centre,...near].every(i=>b.size(i)===1)).toBe(true);
  const q=b.rotation.clone();
  b.down(new Vector2(),.3);b.move(new Vector2(1,.3));b.up(new Vector2(1,.3));
  expect(q.angleTo(b.rotation)).toBeGreaterThan(.3);
  b.tick(5.2);
  expect(sites.every((_,i)=>b.size(i)===1)).toBe(true);
  b.tick(4);expect(b.phase).toBe('back');
});
it('отпускание на самом Cl⁻ оставляет новый Na⁺ на виду',()=>{
  const b=enter();
  b.key();b.tick(2.55);
  const p=b.projected(centre);
  b.down(b.source,.28);b.move(p);b.up(p);b.tick(.6);
  expect(b.count).toBe(1);
  const k=b.filled[2]!;
  expect(b.local(k).distanceTo(b.local(centre))).toBeCloseTo(1);
  expect(b.projected(k).distanceTo(p)).toBeGreaterThan(.8);
});

it('при раннем повороте рост ждёт пальца и продолжается с выбранного ракурса',()=>{
  const b=enter();
  b.key();b.tick(2.55);
  for(let i=0;i<3;i++){
    const p=b.target;
    b.down(b.source,.28);b.move(p);b.up(p);b.tick(.49);
  }
  expect(b.phase).toBe('grow');
  b.tick(.33);
  const time=b.time, p=new Vector2(.77,.9);
  b.down(new Vector2(),.23);b.move(p);
  const q=b.rotation.clone();
  b.tick(1.53);
  expect(b.time).toBeCloseTo(time);
  b.up(p);b.tick(.13);
  expect(q.angleTo(b.rotation)).toBeLessThan(.01);
  b.tick(9);expect(b.phase).toBe('back');
});
