import { describe, expect, it } from 'vitest';
import { Journey } from '../src/field3d/courier/journey';
import { choices, urgent } from '../src/field3d/courier/crossings';
import { centre, roadOffset } from '../src/field3d/courier/way';
import { byReach, wagonClearance } from '../src/field3d/courier/formation';
import { canStand, type Obstacle } from '../src/field3d/courier/ride';
import { CatmullRomCurve3, Vector3 } from 'three';
import { strapCurve } from '../src/field3d/courier/rein';

function hailed() {
  const j=new Journey([]), r=j.ride, c=r.encounters;
  r.x=547;r.z=centre(r.x)+2;
  const step=(dt:number)=>{r.elapsed+=dt;c.advance(r,dt)};
  step(.02);step(1.67);
  expect(c.line()).toBe('«Ты откуда?»');
  step(2.2);
  expect(c.line()).toBe(choices);
  return {c,step};
}

describe('G-7 · Один голос и две реплики',()=>{
  it('remembers what was said and does not accept a second answer',()=>{
    const {c,step}=hailed();
    expect(c.answer(true)).toBe(true);
    expect(c.line()).toContain(urgent);
    expect(c.answer()).toBe(false);
    step(5);
    expect(c.silent).toBe(false);
    expect(c.line()).toBe('');
  });
  it('allows the rider to stay silent without a forced response',()=>{
    const {c,step}=hailed();
    step(5);
    expect(c.line()).toBe('');
    expect(c.silent).toBe(true);
    expect(c.answer()).toBe(false);
  });
  it('lets the rider peer closer and release without changing course',()=>{
    const a=new Journey([]),b=new Journey([]);
    a.inspect=true;
    for(let i=0;i<120;i++){
      a.advance(1/30,0);b.advance(1/30,0);
    }
    expect(a.attention).toBe(1);
    a.inspect=false;
    for(let i=0;i<32;i++){a.advance(1/30,0);b.advance(1/30,0)}
    expect(a.attention).toBe(0);
    expect([a.ride.x,a.ride.z,a.time]).toEqual([b.ride.x,b.ride.z,b.time]);
  });
});


it('shares the knot intervals without changing the centreline of the reins',()=>{
  const curve=strapCurve();
  curve.points.forEach((p,i)=>p.set(Math.sin(i*1.3),.81+.027*i,-.52*i+.49));
  const original=new CatmullRomCurve3(curve.points);
  for(const span of [true,false]){
    if(!span)curve.points[3].copy(curve.points[4]);
    curve.prepare();
    for(let i=0;i<=80;i++){
      const p=curve.getPoint(i/80,new Vector3());
      expect(p.distanceTo(original.getPoint(i/80))).toBeLessThan(1e-8);
    }
  }
});

it('retains every footprint and the exact room to swing the shafts at strip boundaries', () => {
  const objects: Obstacle[] = [];
  for (let i = -48; i <= 48; i++) {
    const x = i * 1.125;
    objects.push([x, centre(x) + 2 + 4.65 * Math.sin(i * .82), .31 + .23 * Math.cos(i), true]);
  }
  const room = wagonClearance(objects), nearby = byReach(objects, 1.7);
  for (let i = -320; i <= 320; i++) {
    const x = i / 8, z = centre(x) + 2.52 * Math.cos(i);
    const shift = 2.74 * (1 + Math.sin(i * .071));
    let full = shift;
    for (const [ox, oz, r] of objects) {
      const bank = roadOffset(ox, oz);
      if (bank > 0 && bank <= 6) {
        const distance = Math.max(0, ox - x - 3.72, x - ox - 1.12);
        full = Math.min(full, Math.max(0, bank - r - 1.13) + .65 * distance);
      }
    }
    expect(room(x, shift)).toBe(full);
    expect(canStand(x, z, i * .33, nearby(x))).toBe(canStand(x, z, i * .33, objects));
  }
});
