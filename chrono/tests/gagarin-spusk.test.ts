import {describe,it,expect} from 'vitest';
import {brake,flight,ms} from '../src/gagarin-zhizn/flight';
import {course,estimate,end,ground,peak,seconds,start} from '../src/gagarin-spusk/course';

describe('E-8 · спуск',()=>{
  it('continues the same clock and position at pressurisation',()=>{
    const q=course(0),p=flight(brake);
    expect(q.clock).toBe(ms(10,25,4.2));
    expect(q.lat).toBeCloseTo(p.lat,7);
    expect(q.lng).toBeCloseTo(p.lng,7);
    expect(q.h).toBeCloseTo(p.h*1000,5);
    expect(q.speed).toBeCloseTo(p.speed*1000,4);
    expect(estimate).toBeCloseTo(134,0);
    expect([.7,1.15,11.5,12].map(seconds)).toEqual([2.2,3.7,42.2,44]);
    expect(course(28).clock).toBeCloseTo(ms(10,36),6);
  });
  it('keeps physical and presentation time separate even across the two canopies',()=>{
    const q=course(55);
    expect(q.clock).toBeGreaterThanOrEqual(ms(10,42));
    expect(q.clock).toBeLessThan(ms(10,43));
    expect([55,62,68,ground].map(s=>course(s).h)).toEqual([7000,4000,3000,0]);
    expect(course(ground).clock).toBeCloseTo(ms(10,53));
    expect(course(ground).lat).toBeCloseTo(51+16/60,5);
    expect(course(ground).lng).toBeCloseTo(45+59/60,5);
    expect(course(ground).speed).toBe(0);
  });
  it('has no backward skip, invalid sample or subterranean frame',()=>{
    let p=course(start);
    for(let n=30*start+1;n<=30*end;n++){
      const q=course(n/30);
      if(!(q.time>p.time&&q.h<=p.h+.01&&q.h>=0&&Number.isFinite(q.speed+q.g)))throw Error('кадр '+n);
      p=q;
    }
    expect(course(12).speed).toBeGreaterThan(7300);
    expect(peak.g).toBeGreaterThan(8);
    expect(peak.g).toBeLessThan(12);
    expect(course(41.5).g).toBeCloseTo(peak.g);
    expect(course(81).h).toBeLessThan(1700);
  });
});
