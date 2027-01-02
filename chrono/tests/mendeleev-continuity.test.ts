import { expect, it } from 'vitest';
import { across, sequence, showing } from '../src/mendeleev/playScore';
import { playView } from '../src/mendeleev/playView';
import { speech } from '../src/mendeleev/playWords';
import { openingOrder } from '../src/mendeleev/puzzle';

it('keeps the same camera on both sides of every handoff up to waking',()=>{
  // All possible last specimens, including the wheel by the lamp.
  for(let j=8;j<14;j++){
    const order=[...openingOrder.filter(n=>n!==j),j];
    const run=sequence(order);
    const view=()=>playView(run.s,16/9,0,.95,-.82);
    let steps=0;
    while(run.s.phase!=='desk'&&steps++<100){
      run.seek(run.s.index,run.s.phase,run.duration());
      const before=view();
      run.advance(true);
      run.tick(0);
      if(String(run.s.phase)==='desk')break;
      const after=view();
      for(const k of ['x','y','z','pitch','yaw','fov','focus'] as const){
        expect(after[k],run.s.sign+' '+run.s.phase+' '+k).toBeCloseTo(before[k],7);
      }
    }
    expect(steps).toBeLessThan(100);
  }
});
it('lifts in under a second, slows at both ends and reverses with a scrub',()=>{
  const run=sequence();
  for(let i=7;i<14;i++){
    function at(seconds:number){
      run.seek(i,'show',showing[i]-seconds);
      return across(run.s);
    }
    expect(at(.99)).toBe(0);
    expect(at(.48)).toBeCloseTo(.5);
    expect(at(.01)).toBeGreaterThan(.999);
    expect(at(0)).toBe(1);
    expect(at(.95)).toBeLessThan(.001);
    expect(at(.48)).toBeCloseTo(.5);
  }
});
it('keeps the teacher warning available at all three dangerous trials',()=>{
  const run=sequence();
  for(const i of [7,11,13]){
    run.seek(i,'try',1);
    run.s.sinceError=.2;
    expect(speech(run.s)).toContain('Такие опыты проводит только учитель');
  }
});
