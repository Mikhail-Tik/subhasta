import * as T from 'three';
import { clamp, lerp, smoothstep } from '../core/math';
import { V, picked, type Light } from './light';
import { palm } from './palm';
import { type State, dropLimit, roomTime } from './journey';
import { stationTime } from './path';

export function grip(light:Light) {
  const pivot=new T.Group(),rig=new T.Group(),{hand,pose}=palm(.54,true),fruit=picked(light);
  const body=fruit.children[0] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>;
  body.material.uniforms.sun.value.set(.89,.42,.51);
  pivot.add(rig);rig.add(hand);rig.scale.x=-1;
  rig.rotation.z=-.37;rig.rotation.y=.71;
  const offset=new V(.021,.051,-.003);
  const point=new V();
  function move(t:number,center:T.Vector3,open:number,roll=0) {
    pose(t,clamp(open));
    rig.rotation.z=-.37+roll+.22*open;rig.rotation.y=-.61+.53*open;
    hand.position.copy(offset).applyQuaternion(hand.quaternion).negate();
    pivot.position.copy(center);
    fruit.position.copy(center);
    fruit.rotation.set(.19+.02*Math.sin(3*t),-.29,-.13+roll);
  }
  function aim(t:number,aspect:number,pull:number,side:number,release:number,rise:number){
    const n=clamp(aspect/1.43,.37,1);
    const push=clamp(release), late=smoothstep(.71,1,push);
    const r=push*push;
    point.set((.088+.036*pull+.025*side)*n,-.033-.026*pull+.0017*Math.sin(2*t),-.339+.061*pull);
    point.lerp(new V(.035,.011,-.448),r);
    point.y-=(1-rise)*.28+.027*Math.sin(push*Math.PI);
    move(t,point,.53*late,lerp(-pull*.19,.26,r));
  }
  function atStation(u:State,aspect:number){
    const {stage,age,t}=u,rack=stage==='station';
    const gate=rack?1-smoothstep(0,2,age)+smoothstep(stationTime-2.8,stationTime,age):1;
    const k=rack?smoothstep(0,3,age):1,drift=stage==='drift'||stage==='night';
    const after=stage==='night'?roomTime+age:age;
    const fall=drift?smoothstep(.12,1.9,after):0;
    const p=new V(.045-.049*k,-.019+.006*k+.0013*Math.sin(t*1.6),-.375-.06*k);
    const open=drift?smoothstep(0,.45,after)*(u.drift>dropLimit?1-smoothstep(2.55,2.82,after):1):0;
    const swingIn=u.held?u.power:drift?u.drift*(1-smoothstep(0,.55,age)):0;
    p.add(new V(.041*swingIn,-.047*swingIn,.082*swingIn));
    move(t,p.clone().add(new V(.115*fall,-.38*(1-gate)-.062*fall,0)),open);
    fruit.position.copy(p);pivot.visible=fruit.visible=gate>.01;
    if(rack)fruit.position.y-=.38*(1-gate);
    if(drift){
      // Relative velocity is zero only on release without a push.
      const speed=u.drift>dropLimit?.062+.024*clamp(u.drift):.018*u.drift;
      const path=after*speed;
      // A shallow push across the window stays within reach of the same arm.
      const lateral=Math.min(1,aspect/1.6);
      fruit.position.add(new V(-path*lateral,.33*path,-.35*path));
      fruit.rotation.z+=after*(.052+speed*3);
      if(u.drift>dropLimit){
        const recover=smoothstep(2.74,3.8,age);
        fruit.position.lerp(p,recover);
        pivot.position.lerp(fruit.position,smoothstep(1.44,2.71,age));
      }
    }
  }
  return {pivot,fruit,aim,move,atStation};
}
