import { describe, expect, it } from 'vitest';
import { saddleProof } from '../src/field3d/torzhok/review';
import { torzhok1812 } from '../src/data/eras/timemachine/torzhok-1812';

describe('G-3: сравнение у крыльца', () => {
  it('оставляет обычный вход, память гонца и другие места без изменений', () => {
    expect(saddleProof(torzhok1812.id, 'yard', '?courier=abc')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'yard', '?torzhok=town')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'room', '?torzhok=saddle')).toBeNull();
    expect(saddleProof('fili-1812', 'yard', '?torzhok=saddle')).toBeNull();
  });
  it('пускает в оба кадра только из двора Торжка', () => {
    for (const view of ['before', 'saddle']) {
      expect(saddleProof(torzhok1812.id, torzhok1812.spaces[0].id, '?courier=abc&torzhok=' + view)).toBe(view);
    }
  });
});

import { entrance, section, threshold } from '../src/field3d/torzhok/review';
import { duration, route, saddle, sight, stop, track } from '../src/field3d/torzhok/route';

describe('G-3. Дорога, спешивание и стол в метрах F-45', () => {
  const hash='#ground-torzhok-1812';
  it('открывает путь вместе с памятью, оставляет доступ к исходной станции и сохранённой комнате', () => {
    expect(entrance(torzhok1812.id,'yard','?courier=abc',hash)).toBe('ride');
    expect(entrance(torzhok1812.id,'yard','?torzhok=station',hash)).toBeNull();
    expect(entrance(torzhok1812.id,'room','?torzhok=ride',hash)).toBeNull();
    expect(entrance(torzhok1812.id,'yard','',hash+'?hour=16')).toBeNull();
    expect(entrance('fili-1812','yard','?torzhok=ride',hash)).toBeNull();
  });
  it('не экстраполирует за последний ключ и не ползёт в паузе',()=>{
    const path=[[0,3],[8,-1],[20,-1],[21,4]] as const;
    expect([-1,0,8,11,16,20,21,64].map(t=>track(t,path))).toEqual([3,3,-1,-1,-1,-1,4,4]);
  });
  it('разделяет исходную постройку на оболочку, двор и комнату без пропусков и наложений',()=>{
    const parts=torzhok1812.fabric.parts;
    const sets=(['office','yard','shell'] as const).map(name=>parts.filter(p=>section(p)===name));
    expect(sets.every(group=>group.length>5)).toBe(true);
    expect(sets.flat()).toHaveLength(parts.length);
    expect(new Set(sets.flat())).toEqual(new Set(parts));
    expect(route(threshold).pz).toBeLessThan(-3.76);
    expect(route(threshold).pz).toBeGreaterThan(-5.5);
  });
  it('проходит ровно через седло, спешивается до передачи повода, посылает коня в сторону от входа',()=>{
    expect(route(saddle)).toMatchObject({x:-3.05,z:2.33,progress:1,pace:0});
    expect(sight(saddle)).toMatchObject({pitch:-.2,look:-.065,over:0});
    expect(route(stop)).toMatchObject({progress:0,pace:0});
    expect(route(43).x).toBeLessThan(-8);
    expect(route(duration).x).toBeLessThan(-10);
  });
  it('не перескакивает через ступени, не задевает косяки и смотрит через книгу на смотрителя',()=>{
    let prev=sight(0), max=0, open=0;
    for(let i=1;i<=duration*60;i++) {
      const t=i/60,v=sight(t),s=route(t);
      max=Math.max(max,Math.hypot(v.cx-prev.cx,v.cy-prev.cy,v.cz-prev.cz));
      if(s.pz< -5.26&&s.pz> -5.97)open=Math.max(open,Math.abs(s.px-.10));
      prev=v;
    }
    expect(max).toBeLessThan(.05);
    expect(open).toBeLessThan(.13);
    expect(prev.look).toBeCloseTo(Math.PI/2,1);
    expect(prev.cx).toBeGreaterThan(-.54);
    expect(prev.cz).toBeCloseTo(-7.57);
  });
});
