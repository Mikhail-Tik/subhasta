import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { shelter } from '../src/field3d/courier/boom';
import { course } from '../src/field3d/courier/course';
import { meetings } from '../src/field3d/courier/crossings';
import { column } from '../src/field3d/courier/formation';
import { surfaceHeight } from '../src/field3d/courier/land';
import { Ride, highObjects, origin, tick, trunks, type Obstacle } from '../src/field3d/courier/ride';
import { bearing, centre, wellZ } from '../src/field3d/courier/way';

const posts=[
  [origin.x,origin.z], [0,centre(0)+2.03], [130.4,centre(130.4)+25.94], [637.65,wellZ-.08],
  [1039.95,centre(1039.95)+2.03], ...meetings.map(m=>[m.x-1.84,centre(m.x-1.84)+2.03])
];
const things=course();
// Check against a direct world-space projection. Do not ask the production
// broad phase which bodies to check or assume it caught a contact.
function hit(r:Ride,world:readonly Obstacle[]) {
  const dx=-Math.sin(r.yaw),dz=-Math.cos(r.yaw);
  for(const [x,z,radius,high] of world) {
    if(Math.abs(x-r.x)>radius+2||Math.abs(z-r.z)>radius+2)continue;
    const d=Math.min(high?1.245:.71,Math.max(-.685,(x-r.x)*dx+(z-r.z)*dz));
    if((r.x+d*dx-x)**2+(r.z+d*dz-z)**2<(radius+.34699)**2)return [x,z,radius];
  }
}

describe('G-13 · stop and try every direction',()=>{
  it.each(posts)('at x %f z %f · sixteen headings, moving traffic and a full camera orbit',(x,z)=>{
    const camera=new PerspectiveCamera(), moving=column();
    const world=[...things,...trunks].filter(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+17);
    for(let k=0;k<16;k++) {
      const r=new Ride(things,2+Math.max(0,x)*.21);
      r.x=x;r.z=z;r.yaw=x===origin.x?origin.yaw:bearing;
      const direction=k*Math.PI/8;
      let lastX=x,lastZ=z;
      for(let i=0;i<530;i++){
        const angle=Math.atan2(Math.sin(direction-r.yaw),Math.cos(direction-r.yaw));
        r.step(i<252?0:3,Math.max(-1,Math.min(1,angle*18)));
        if (Math.hypot(r.x-lastX,r.z-lastZ)>5.841*tick)throw Error('jump across a contact');
        lastX=r.x;lastZ=r.z;
        const obstacle=hit(r,world)??hit(r,moving(r.columnTime,r.x,r.passage.motion))??(r.x>580?hit(r,r.queue.discs):undefined);
        if(obstacle)throw Error(JSON.stringify({k,i,x:r.x,z:r.z,yaw:r.yaw,obstacle}));
        if(i%16!==0)continue;
        const yaw=direction+i*.011;
        camera.position.set(r.x+4.1*Math.sin(yaw),surfaceHeight(r.x,r.z)+1.51,r.z+4.1*Math.cos(yaw));
        shelter(camera,r);
        const eye=camera.position;
        for(const o of world) {
          const radius=o[2]+.02;
          if(Math.abs(o[0]-eye.x)>radius||Math.abs(o[1]-eye.z)>radius)continue;
          if(Math.hypot(o[0]-eye.x,o[1]-eye.z)<radius && (highObjects.includes(o) ||
              eye.y<surfaceHeight(o[0],o[1])+(o[3]?2.1:.87))) throw Error('camera inside '+o);
        }
        for(const list of [moving(r.columnTime,r.x,r.passage.motion),r.queue.discs]){
          for(const [a,b,radius] of list) {
            if(Math.abs(a-eye.x)>radius+.04||Math.abs(b-eye.z)>radius+.04)continue;
            if(Math.hypot(a-eye.x,b-eye.z)<radius+.04 &&
              eye.y<surfaceHeight(a,b)+(radius>.5?2.66:2.22))throw Error('camera in column '+[a,b]);
          }
        }
        expect(eye.y).toBeGreaterThan(surfaceHeight(eye.x,eye.z)+.2);
      }
    }
  },20000);
});
