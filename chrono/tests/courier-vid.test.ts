import { expect, it } from 'vitest';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { centre, fileBend } from '../src/field3d/courier/way';
import { loop, marcherX, order, present } from '../src/field3d/courier/formation';
import { ear } from '../src/field3d/courier/hoof';
import { softness } from '../src/field3d/courier/footing';

// Replay the controls of the ten-second free gallop from the delivery.
// Keep the four physics ticks per frame, including the last one before t=10.
it('the ten-second exit stays at a gallop, with two bystanders looking back and sound at actual foot plants',()=>{
  const j=new Journey(course()),g=new Guide(j),r=j.ride;
  g.urge(1);g.advance(3);g.urge(1);g.advance(209/30);
  const turned=new Set<number>();
  let gap=Infinity, wet=0,dry=0, previous=r.impacts;
  r.urgency=1;j.target=3;
  for(let i=0;i<1200;i++){
    const settle=-.16*r.speed*(Math.cos(r.yaw)+.19*Math.sin(r.yaw));
    const angle=-Math.atan2(3.65,r.z+settle-centre(r.x+3.65)-2.03)-r.yaw;
    j.advance(1/120,Math.min(1,Math.max(-1,6.5*Math.atan2(Math.sin(angle),Math.cos(angle)))));
    expect(r.gait).toBe(3);
    expect(r.blocked).toBe(false);
    if(r.impacts>previous){
      const h=r.feet.find(f=>f.hit.t===r.elapsed)!.hit, state=ear(r,false);
      expect(state.steps).toBe(previous+1);
      expect(state.softness).toBe(softness(h.x,h.z));
      if(h.wet>.91)wet++;
      if(h.wet<.15)dry++;
      previous=state.steps;
    }
    for(let k=0;k<order.length;k++){
      const o=order[k], m=r.passage.motion[k], t=r.columnTime+m.lag;
      const x=marcherX(k,loop(o.x+.83*t,r.x),t);
      if(!present(k,x,t))continue;
      if(m.signal>.6)turned.add(k);
      const z=centre(x)-3.24+o.z+fileBend(x,-3.24+o.z)+m.side;
      gap=Math.min(gap,Math.hypot(r.x-x,r.z-z));
    }
  }
  expect(turned.size).toBeGreaterThanOrEqual(2);
  expect(gap).toBeGreaterThanOrEqual(8);
  expect(Math.min(wet,dry)).toBeGreaterThan(0);
},30000);
