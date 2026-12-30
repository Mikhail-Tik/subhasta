import {describe,it,expect} from 'vitest';
import {Freedom,clearance,clearLine,docks,hub,passage,position,seat} from '../src/gagarin-zhizn/freedom';

describe('E-6 · глаз и кресло',()=>{
  it('не отдаёт зрительский взгляд монтажу и не кувыркается',()=>{
    const f=new Freedom();
    f.take(283,-1);f.turn(.2,.03);
    const chosen={...f.at};
    f.take(446,-1);f.advance(.16);expect(f.at).toEqual(chosen);
    f.turn(-100,20);expect(f.at.pitch).toBeLessThan(Math.PI/2);expect(Math.abs(f.at.yaw)).toBeLessThan(2.7);
    f.reset();expect(f.eye).toBeUndefined();
  });
  it('проверяет путь между каждой парой остановок, включая закрытый проход через шлем',()=>{
    for(const a of [hub,...docks]){
      expect(clearance(position(a)),JSON.stringify(a)).toBeGreaterThan(1);
      for(const b of [hub,...docks]){
        const route=passage(a,b);
        expect(route.length,JSON.stringify([a,b])).toBeGreaterThan(1);
        for(let i=1;i<route.length;i++) expect(clearLine(route[i-1],route[i])).toBe(true);
      }
    }
    expect(clearLine(hub,seat)).toBe(false);
  });
  it('не пробивает спинку, тело и оболочку при запаздывании кадра',()=>{
    const f=new Freedom();f.inspect();
    for(let i=0;i<60;i++)f.advance(.017);
    expect(f.eye?.free).toBe(true);
    for(let i=0;i<3600;i++){
      f.turn(.017,.02*Math.cos(i*.06));
      f.thrust(230*Math.cos(.04*i),142*Math.sin(.037*i),291*Math.sin(i*.009));
      const from={...f.at};
      f.advance(i%41===0?1:.04);
      if(clearance(position(f.at))<.99)throw Error(JSON.stringify([from,f.at]));
    }
  });
});

import {journey} from '../src/gagarin-zhizn/journey';
it('проверяет каждый шаг камеры в минутном обходе всех трёх окон',()=>{
  for(let i=1;i<=1800;i++){
    const a=journey('inside',(i-1)/30),b=journey('inside',i/30);
    if(a.free&&b.free&&!clearLine(a,b))throw Error('Кадр '+i);
  }
});
