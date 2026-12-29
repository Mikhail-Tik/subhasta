import { describe, expect, it } from 'vitest';
import { Journey } from '../src/field3d/courier/journey';
import { course } from '../src/field3d/courier/course';
import { tick } from '../src/field3d/courier/ride';
import { meetings } from '../src/field3d/courier/crossings';
import { centre, yard, town } from '../src/field3d/courier/way';
import { ear } from '../src/field3d/courier/hoof';

describe('G-7. People on the road', () => {
  it('can answer once while moving, leave another question unanswered and revisit', () => {
    const j=new Journey([]), r=j.ride, c=r.encounters;
    r.speed=4;
    const stop=(x:number,dt:number)=>{
      r.x=x; r.z=centre(x)+2;
      r.elapsed+=dt;
      c.advance(r,dt);
      j.watch.step(r,dt);
    };
    stop(535,.1);stop(545,2.5);
    expect(c.asking).toBe(true);
    j.watch.read=true;
    expect(j.watch.line(r)).toContain('121');
    j.watch.read=false;
    stop(606,7);
    expect(c.silent).toBe(true);
    expect(c.answer()).toBe(false);
    stop(557,.1);stop(550,2.5);
    expect(c.visits.hail.count).toBe(2);
    expect(c.line()).toContain('Эй');
    j.act();
    expect(c.line()).toContain('Бородина');
    expect(r.speed).toBe(4);
    expect(c.answer()).toBe(false);
  });
  it('can take the right fork, draw water by hand and return to the same column', () => {
    const j=new Journey(course()), r=j.ride, w=r.water;
    const go=(n:number,pace=0,steer=0)=>{
      j.target=pace;
      for(let i=0;i<n;i++)j.advance(tick,steer);
    };
    go(260);go(130,0,1);go(574,2);go(99);go(100,0,-1);
    let served=false, blocked=0;
    for(let i=0;i<31000 && r.x<town-.04;i++){
      const x=r.x+3.65, yaw=-Math.atan2(3.65,r.z-centre(x)-yard(x));
      if(!served&&r.x+r.speed*r.speed/15.6>637.66){
        go(166);
        expect(w.here).toBe(true);
        expect(r.thirst).toBeGreaterThan(.6);
        w.take(false);expect(w.holding).toBe(false);
        j.act();go(360);expect(j.standing).toBe(true);
        const work=r.exertion, before=r.columnTime;
        j.act();go(145);
        expect(ear(r,false).splash).toBeGreaterThan(.5);
        go(260);
        expect(w.state).toBe('full');
        expect(w.filled).toBe(1);
        j.watch.read=true;
        expect(j.watch.line(r)).toContain('269');
        j.act();go(457);
        expect(w.contact).toBe(1);
        expect(w.filled).toBeLessThan(1);
        expect(ear(r,false).sip).toBe(1);
        j.changeSeat();go(340);
        expect(j.standing).toBe(true);
        expect(w.served).toBe(true);
        expect(r.exertion).toBeLessThan(work*.25);
        j.act();go(500);expect(w.holding).toBe(false);
        expect(r.columnTime-before).toBeGreaterThan(13);
        j.changeSeat();go(360);expect(j.inSaddle).toBe(true);
        served=true;
      }
      go(1,r.x<9 || r.x>611&&r.x<660 ? 2:3,Math.max(-1,Math.min(1,15*(yaw-r.yaw))));
      if(r.blocked)blocked++;
    }
    expect(served).toBe(true);
    expect(blocked).toBe(0);
    expect(r.x).toBeGreaterThan(town-.05);
    for(const m of meetings) {
      expect(m.duration).toBeGreaterThanOrEqual(5);
      expect(m.duration).toBeLessThanOrEqual(15);
      expect(r.encounters.visits[m.id].count).toBe(1);
    }
    j.reset();expect(j.ride.water.served).toBe(false);
    expect(j.ride.encounters.visits.hail.count).toBe(0);
  });
  it('adjusts focal distance independently of magnification with shift',()=>{
    const w=new Journey([]).watch;
    w.zoom(290);
    expect(w.focus).toBeGreaterThan(82);
    const distance=w.focus, fov=w.field;
    w.zoom(-390,true);
    expect(w.field).toBeLessThan(fov);
    expect(w.focus).toBe(distance);
    w.zoom(-1e4);expect(w.focus).toBe(22);
  });
});
