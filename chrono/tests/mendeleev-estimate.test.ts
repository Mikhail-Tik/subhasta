import {expect,it} from 'vitest';
import {approx,decimal,estimate,parseMass,toLab} from '../src/mendeleev/estimate';
import {arsenic,empty,initial,place,propose} from '../src/mendeleev/placement';
it('rounds only after taking one or two steps over the two gaps',()=>{
  expect([decimal(approx(1)),decimal(approx(2))]).toEqual(['68,47','71,73']);
  expect([decimal(approx(1),1),decimal(approx(2),1)]).toEqual(['68,5','71,7']);
});
it('keeps the learner’s own estimate reversible and accepts a range',()=>{
  let p=place(initial(),arsenic);
  for(const n of empty)p=place(p,n);
  expect(p.tried).toBe(false);
  expect(propose(p,'').tried).toBe(false);
  expect(propose(p,'75')).toMatchObject({tried:true,phase:'quiet'});
  for(const ink of ['67','68','68.47','68,5','69,7','70']){
    expect(propose(p,ink)).toMatchObject({phase:'estimate',ink});
    expect(p.ink).toBe('');
  }
  for(const n of ['66','70,2','71,73','72,6','65.2','a','7e1','NaN','<x>'])expect(estimate(n).ok).toBe(false);
  expect(parseMass(' 68,4700 ')).toBe(68.47);
});
it('carries only a number and keeps the same file or site',()=>{
  for(const src of ['file:///home/test/urok.html','https://example.org/chrono/?all&capture=1#mendeleev-son']){
    const link=new URL(toLab(src,'68,45'));
    expect(link.searchParams.get('prognoz')).toBe('68.45');
    expect(link.searchParams.has('capture')).toBe(false);
    expect(link.hash).toBe('#gallij');
    expect(link.pathname).toBe(new URL(src).pathname);
    expect(toLab(link.href,'')).not.toContain('prognoz');
  }
});
