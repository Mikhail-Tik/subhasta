import { describe, expect, it } from 'vitest';
import { Walk, at, meetings, record, shore, times } from '../src/field3d/room/confluence/walk';
import { kyiv988 } from '../src/data/eras/timemachine/kyiv-988';

describe('A townsman on the descent',()=>{
  it('lets the player pass by every meeting, stop and retrace steps',()=>{
    const w=new Walk();
    w.advance(7);w.moving=false;w.advance(600);
    expect(w.time).toBe(7);
    w.advance(2,0,true);
    expect(w.time).toBe(5);
    w.moving=true;
    for(const t of times) {
      w.advance(200);
      expect(w.time).toBe(t);
      if(t<shore)w.resume();
    }
    expect(w.talked.size+w.acted.size).toBe(0);
    expect(w.mode).toBe('shore');
    w.decide('bank');w.advance(10);
    expect(w.finished).toBe(true);
    expect(w.immersion).toBe(0);
  });

  it('stages four separate gestures and lets the two trails rejoin at the ford',()=>{
    const w=new Walk();
    for(const person of meetings){
      w.advance(70);
      expect(w.person).toEqual(person);
      w.speak();w.act();w.advance(1.5);
      expect(w.gesture).toBeCloseTo(1);
      w.resume('birches');
    }
    expect(w.acted.size).toBe(4);
    expect(w.talked.size).toBe(4);
    expect(w.lane).toBe('birches');
    expect(at(66).distanceTo(at(66,w.lane))).toBeGreaterThan(5);
    expect(at(97)).toEqual(at(97,w.lane));
    expect(at(0).y).toBeGreaterThan(65);
    for(let t=.1;t<shore;t+=.1){
      const p=at(t,w.lane);
      expect(p.distanceTo(at(t-.1,w.lane))).toBeLessThan(1.25);
      expect(p.y).toBeGreaterThanOrEqual(0);
    }
  });

  it('allows both outcomes with or without shoes, without changing the historical record',()=>{
    const before=JSON.stringify(kyiv988);
    for(const end of ['bank','river'] as const) for(const barefoot of [false,true]){
      const w=new Walk();
      while(w.time<shore){w.advance(300);w.resume();}
      w.barefoot=barefoot; w.touch();w.decide(end);w.advance(8);
      expect(w.immersion).toBe(end==='river'?1.27:0);
      expect(w.finished).toBe(true);
      w.decide(end==='river'?'bank':'river');
      expect(w.ending).toBe(end);
    }
    expect(record).toContain('реконструкция');
    expect(JSON.stringify(kyiv988)).toBe(before);
  });
});
