import { describe, it, expect } from 'vitest';
import { brake, ms, radius, mu, high, low, visViva } from '../src/gagarin-zhizn/flight';
import { length, mission, frame, log } from '../src/gagarin-zhizn/route';
import { attribution, below, contacts } from '../src/gagarin-zhizn/revolution';
import { sunlight } from '../src/gagarin-1961/orbit';
import { llToVec } from '../src/core/math';

describe('E-5 · единое время до наддува ТДУ',()=>{
  it('сохраняет документальные отметки и не начинает спуск',()=>{
    expect(length).toBe(480);
    expect([283,311,383,440,473,length,length+10].map(mission))
      .toEqual([ms(9,21),ms(9,26),ms(9,48),ms(10,9,15),ms(10,23),brake,brake]);
    expect([283,311,383,440,473].map(s=>below(frame(s)))).toEqual([
      'Восточная Сибирь','Камчатка','Тихий океан','Южная Атлантика','Атлантика у Африки']);
    expect(frame(311).lng).toBeCloseTo(159.455,2);
    expect(frame(440).lat).toBeCloseTo(-59.73,2);
    expect(frame(480).lng).toBeLessThan(4);
    expect(log.length).toBe(70);
    expect(attribution(contacts[0])).toContain('Колпашево');
    expect(attribution(frame(308).words!)).toContain('Елизово');
    expect(attribution(frame(399).words!)).toContain('Хабаровск');
  });
  it('в свободном полёте сохраняет удельную энергию и не путает две скорости',()=>{
    let prev=frame(270);
    for(let i=270*30;i<=length*30;i++){
      const p=frame(i/30);
      const energy=visViva(p.h)**2/2-mu/(p.h+radius);
      if(Math.abs(energy+mu/(2*radius+high+low))>1e-9||p.g!==0||p.speed>=visViva(p.h)||
         p.force!==0||p.t<prev.t||Math.abs((p.lng-prev.lng+540)%360-180)>.5)throw Error('Кадр '+i);
      prev=p;
    }
  });
  it('показывает величину расхождения края тени с наблюдением',()=>{
    const p=frame(440),sun=sunlight(p.t-ms(9,21)),up=llToVec(p.lat,p.lng);
    const h=Math.asin(up[0]*sun[0]+up[1]*sun[1]+up[2]*sun[2])+p.dip;
    expect(h*180/Math.PI).toBeCloseTo(-1.74,1);
  });
  it('удар, движение нити, свет и тишина следуют за командами',()=>{
    expect(frame(136).shock).toBeGreaterThan(0);
    expect(frame(158).rumble).toBeGreaterThan(.8);
    expect(frame(174).burden).toBeGreaterThan(.9);
    expect(frame(174.99).recoil).toBe(0);
    expect(frame(175.2).recoil).toBeGreaterThan(.5);
    expect(frame(179.5).recoil).toBe(0);
    expect(frame(182).beam).toBe(0);
    expect(frame(185).pass).toBeGreaterThan(frame(183).pass);
    expect(frame(184).beam).toBe(1);
    expect(frame(265).power).toBe(0);
    expect(frame(270).free).toBe(1);
  });
});
