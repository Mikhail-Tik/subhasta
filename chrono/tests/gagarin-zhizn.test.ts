import { describe, expect, it } from 'vitest';
import { B, brake, clock, core, cutoff, events, flight, ms, mu, radius, release, visViva } from '../src/gagarin-zhizn/flight';

describe('E-4 · показания одного полёта',()=>{
  it('не смешивает программу с отчётом',()=>{
    expect([0,684.68,release,brake].map(clock)).toEqual(['09:06:59,7','09:18:24,4','09:18:28,0','10:25:04,2']);
    expect(events.find(e=>e[0]===684.68)?.[2]).toContain('109');
    expect(events.find(e=>e[0]===release)?.[2]).toContain('308');
    expect(flight(ms(7,10)).temp).toBeNull();
    expect(flight(ms(7,29)).temp).toBe(19);
    expect(flight(ms(9,21)).temp).toBe(20);
  });
  it('масса и число двигателей меняют опорную силу на границе команды',()=>{
    expect(flight(B-.001).g).toBeCloseTo(5,0);
    expect(flight(B).g).toBeLessThan(1.4);
    expect(flight(core).force).toBe(54.52);
    expect(flight(cutoff).force).toBe(0);
    expect(flight(cutoff).pitch).toBeNull();
    expect(flight(cutoff).g).toBe(0);
  });
  it('выходит на эллипс без скачка положения и скорости',()=>{
    const left=flight(release-.001),right=flight(release);
    for(const key of ['h','speed','lat','lng'] as const)expect(left[key]).toBeCloseTo(right[key],3);
    expect(right.h).toBe(181);
    expect(visViva(181)).toBeCloseTo(7.843,3);
    expect(flight(release+Math.PI*Math.sqrt((radius+254)**3/mu)).h).toBeCloseTo(327,5);
    expect(()=>flight(brake+1)).toThrow();
  });
  it('не пропускает секунды и не даёт невозможных значений',()=>{
    for(let t=0;t<=brake;t++){
      const p=flight(t);
      if(![p.lat,p.lng,p.speed,p.h,p.g,p.dip].every(Number.isFinite)||p.g<0||p.h<0||p.speed>=8)throw Error(String(t));
    }
  });
});

import { contact, frame, length, log, mission } from '../src/gagarin-zhizn/route';
it('не меняет местами команду, ответ, свет, отсечку и отделение',()=>{
  expect(frame(contact-.01).words?.[4]).toBe('Подъем!');
  expect(frame(contact).words?.[4]).toBe('Поехали!..');
  expect([contact,175,182,211,257,266].map(mission)).toEqual([0,B,150,core,cutoff,release]);
  expect([52,60,69,77].map(t=>frame(t).gap)).toEqual([1,0,1,0]);
  expect(frame(181.9).cover).toBe(0);
  expect(frame(184).cover).toBe(1);
  expect(frame(259).power).toBe(0);
  for(let i=1;i<=length*10;i++)expect(mission(i/10)).toBeGreaterThan(mission((i-1)/10));
  for(const [i,l] of log.entries())expect(l[1]).toBeLessThanOrEqual(log[i+1]?.[0]??length);
});
