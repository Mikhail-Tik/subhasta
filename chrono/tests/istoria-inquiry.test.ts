import {describe,expect,it} from 'vitest';
import {inquiries,inquiry,decisions,table} from '../src/istoria/inquiry';
import {activities} from '../src/istoria/routes';
import {cases,search} from '../src/istoria/year';
import {read} from '../src/istoria/record';

describe('Четыре голоса',()=>{
 it('все роли опираются на разные выдержки и доступны из поиска и урока',()=>{
   expect(inquiries.map(f=>f.number)).toEqual([70,85,91,95]);
   expect(inquiries.map(f=>f.verdict)).toEqual([0,2,1,1]);
   expect(inquiry(94)).toBeUndefined();
   for(const f of inquiries){
     expect(new Set(f.cards.map(p=>p.role)).size).toBe(4);
     expect(new Set(f.cards.map(p=>p.piece)).size).toBe(4);
     expect(f.cards.length).toBe(4);
     expect(activities(f.number).some(a=>a.url==='voices/'+f.number)).toBe(true);
     expect(search(cases,f.title)).toContain(cases[f.number-1]);
     expect(decisions[f.verdict]).toBeTruthy();
     for(const u of [f.url,...(f.more||[]).map(a=>a[1])])expect(new URL(u).protocol).toBe('https:');
     for(const c of f.cards){
      expect(c.where.length).toBeGreaterThan(10);
      expect(c.key.length).toBeGreaterThan(20);
      expect(c.ask).toContain('?');
     }
   }
 });
 it('в тетради сохраняется только участие в известных обсуждениях',()=>{
   const keys=inquiries.map(a=>'voices-'+a.number);
   expect(read(JSON.stringify({labs:[...keys,keys[0],'voices-99','voices-095','voices-70x']})).labs).toEqual(keys);
 });
 it('для разбора нужны исходная версия, четыре прочтения, две опоры и повторное решение',()=>{
   const t=table();
   t.open(0);t.initial(3);t.initial(NaN);t.initial(-2);
   expect(t.count).toBe(0);expect(t.first).toBe(-1);
   t.initial(1);t.initial(2);
   expect(t.first).toBe(1);
   t.cite(0);expect(t.total).toBe(0);
   for(const i of [1,3,2,3,-1,4]){t.open(i);t.cite(i)}
   expect(t.count).toBe(3);
   expect(t.total).toBe(1);
   t.cite(3);t.vote(2);t.finish();
   expect(t.complete).toBe(false);
   t.open(0);expect(t.ready()).toBe(true);
   t.vote(0);t.cite(1);t.finish();expect(t.complete).toBe(false);
   expect(t.last).toBe(-1);t.cite(0);t.vote(1);t.vote(2);t.finish();
   expect(t.complete).toBe(true);
   t.vote(0);t.cite(0);expect(t.last).toBe(2);expect(t.total).toBe(2);
 });
 it('все 54 сочетания пары и двух решений доступны, оценка доводов остаётся за классом',()=>{
  for(let a=0;a<3;a++)for(let b=a+1;b<4;b++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const t=table();t.initial(i);[0,1,2,3].forEach(k=>t.open(k));
    t.cite(a);t.cite(b);t.vote(j);t.finish();
    expect([t.first,t.last,t.complete]).toEqual([i,j,true]);
  }
 });
});
