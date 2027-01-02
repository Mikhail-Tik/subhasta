import {describe,expect,it} from 'vitest';
import {item} from '../src/istoria/year';
import {choose,compareDates,deal,needle,next,pairs,start,tick,verify} from '../src/istoria/time/years';

describe('В одно время',()=>{
 it('Собирает независимые пары из двух разделов программы с проверяемыми источниками',()=>{
   expect(pairs.map(p=>p.date)).toEqual([1714,1755,1759,1775,1785,1787,1799,1804,1807,1812,1815,1825]);
   for(const p of pairs){
     expect(p.world.lesson).toBeLessThanOrEqual(34);
     expect(p.russia.lesson).toBeGreaterThanOrEqual(35);
     for(const side of [p.world,p.russia]){
       expect(item(side.lesson)?.ref).toBeTruthy();
       expect(side.title).not.toContain(String(p.date));
       expect(side.place).toBeTruthy();
     }
     expect(p.compare.length).toBeGreaterThan(60);
     expect(p.ask.endsWith('?')).toBe(true);
   }
 });
 it('Первый поворот связывает общеевропейскую историю с Бородином',()=>{
   const [first]=deal();
   expect(pairs[first]).toMatchObject({date:1812,world:{lesson:16},russia:{lesson:94}});
 });
 it('Любой раунд предлагает все годы ровно один раз',()=>{
   for(const value of [0,.357,.999999]){
      const order=deal(()=>value);
      expect([...order].sort((a,b)=>a-b)).toEqual(pairs.map((_,i)=>i));
   }
 });
 it('Механическая стрелка попадает на отметку с любой стороны и проходит через верх',()=>{
   for(let i=0;i<12;i++){
     for(const offset of [-.46,0,.46]){
       const angle=2*Math.PI*(i+offset)/12;
       expect(needle(31*Math.sin(angle),-31*Math.cos(angle))).toBe(i);
     }
   }
   expect(tick(-1)).toBe(11);expect(tick(12)).toBe(0);
 });
 it('При неверной дате подсказывает направление и точное число лет',()=>{
   expect(compareDates(3,4)).toBe('Сдвинь стрелку на 10 лет назад.');
   expect(compareDates(5,4)).toBe('Сдвинь стрелку на 2 года вперёд.');
   expect(compareDates(1,0)).toBe('Сдвинь стрелку на 41 год вперёд.');
   expect(compareDates(11,0)).toBe('Сдвинь стрелку на 111 лет вперёд.');
   expect(compareDates(8,8)).toBeNull();
 });
 it('Нельзя перескочить задачу или получить вторую отметку за неё',()=>{
   const r=start(()=>.42);next(r);expect(r.round).toBe(0);
   choose(r,-5);expect(verify(r)).toContain('Выбери');
   expect(r.misses).toBe(0);
   choose(r,1);expect(verify(r)).toBeTruthy();expect(r.solved).toBe(false);
   choose(r,9);expect(verify(r)).toBeNull();expect(r.first).toBe(0);
   choose(r,2);expect(r.choice).toBe(9);next(r);
   for(let i=1;i<12;i++){
      expect(r.misses).toBe(0);expect(r.choice).toBeNull();expect(r.round).toBe(i);
      choose(r,r.order[i]);verify(r);verify(r);
      expect(r.first).toBe(i);next(r);
   }
   expect(r.round).toBe(11);expect(r.solved).toBe(true);
   const again=start();expect(again.round).toBe(0);expect(again.first).toBe(0);expect(again.choice).toBeNull();
 });
});
