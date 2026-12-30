import * as T from 'three';
import { clamp, lerp, smoothstep } from '../core/math';
import { V, picked, type Light } from './light';
import { type Articulation, palm } from './palm';
import { type State, dropLimit, roomTime } from './journey';
import { returnTime, stationTime } from './path';

export function grip(light:Light) {
  const pivot=new T.Group(),rig=new T.Group(),{hand,pose}=palm(.54,true),fruit=picked(light);
  const body=fruit.children[0] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>;
  body.material.uniforms.sun.value.set(.89,.42,.51);
  pivot.add(rig);rig.add(hand);rig.scale.x=-1;
  rig.rotation.z=-.37;rig.rotation.y=.71;
  const offset=new V(.021,.051,-.003);
  const cradle=new V(.017,.052,-.001);
  const point=new V();
  function move(t:number,center:T.Vector3,open:number,roll=0,spread?:Articulation) {
    pose(t,clamp(open),spread);
    rig.rotation.z=-.37+roll+.22*open;rig.rotation.y=-.61+(spread?.27:.53)*open;
    hand.position.copy(spread?cradle:offset).applyQuaternion(hand.quaternion).negate();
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
  const beat=(t:number)=>.0013*Math.sin(t*1.6);
  const center=(aspect:number)=>.045*Math.min(1,aspect/1.24);
  // The actor and camera share the final metres of the pass. The angular
  // distance from the horizon and the depth both fall towards the hand.
  function receive(u:State,aspect:number,shiftX=0,shiftY=0){
    const {stage,t}=u;
    if(stage==='lost'){fruit.visible=pivot.visible=false;return;}
    const caught=stage==='caught',age=caught?returnTime:u.age;
    const left=Math.max(0,returnTime-age),past=caught?u.age:0;
    const slip=Math.max(0,age-returnTime);
    const narrow=Math.min(1,aspect/1.24),room=smoothstep(.46,.88,aspect);
    const lift=smoothstep(1.05,3.56,age),reach=smoothstep(3.4,6,age);
    const spread=smoothstep(2.21,4.9,age),curl=smoothstep(.015,.63,past);
    const recoil=(1-Math.exp(-past*9))*(1-smoothstep(.35,1.42,past));
    const follow=smoothstep(.55,1.69,past),withdraw=smoothstep(.12,.81,slip);
    const under=.01*smoothstep(0,.29,left)*(1-smoothstep(.35,.91,left));
    const open=(.39+.61*spread)*(1-curl);
    const target=new V(
      narrow*(.021+.085*(1-lift)-.021*(lift-reach)+(.013+.022*room)*recoil+.024*follow),
      .009-.294*(1-lift)-.072*(1-reach)-under-.042*recoil-.028*follow+beat(t)*follow-.34*withdraw,
      -.385-.048*(1-reach)+(.082+.036*room)*recoil+.01*follow
    );
    const roll=-.105*(lift-reach)-.04*reach*(1-curl)-.157*recoil;
    move(t,target,open,roll,(i,delay)=>{
      const lag=[.184,.105,.041,0,.218][i]+delay;
      const extend=smoothstep(2.2+lag*1.9,4.7+lag*1.9,age);
      return (.37+.03*i+.025*Math.sin(i+t*2.1))*(1-extend)+extend*(1-smoothstep(lag,lag+.343,past));
    });
    pivot.visible=age>1.05&&withdraw<1;
    // Perspective projection of the spinning apple, including the change
    // of bearing as the viewer turns around. A miss skims over the palm.
    const d=.385+left*(.138+left*(.037+.034*left));
    const height=2*d*Math.tan(49*Math.PI/360);
    const angle=Math.PI*left/returnTime;
    if(!caught){
      fruit.position.set(
        lerp(.021*narrow,height*.03*aspect,smoothstep(0,returnTime,left))+height*(shiftX*aspect-.123*Math.sin(angle)),
        lerp(.009,height*.11,smoothstep(0,returnTime,left))+height*(shiftY+.169*Math.sin(angle)),
        -d
      );
      fruit.position.x-=slip*(.15+slip*.98);
      fruit.position.y+=slip*.13;
      fruit.position.z+=slip*.32;
    }
    const spin=left-slip;
    const stop=1-smoothstep(0,.52,past);
    fruit.rotation.set(.19+spin*(1.49+.39*left)+.17*stop+.02*Math.sin(3*t)*(1-stop),
      -.29+2.07*spin+.28*stop,-.13-.94*spin-.11*stop+roll);
    fruit.visible=slip<.74;
  }
  function atStation(u:State,aspect:number){
    const {stage,age,t}=u,rack=stage==='station';
    const gate=rack?1-smoothstep(0,2,age)+smoothstep(stationTime-2.8,stationTime,age):1;
    const k=rack?smoothstep(0,3,age):1,drift=stage==='drift'||stage==='night';
    const after=drift?(stage==='night'?roomTime+age:age):0;
    const pushed=drift&&u.drift>dropLimit;
    // The hand opens in waves from the thumb. Then the wrist turns and
    // the unweighted fingers settle at independently varying angles.
    const release=smoothstep(.02,.77,after),float=smoothstep(.18,2,after);
    const close=pushed?smoothstep(2.48,3.18,after):0;
    const reach=pushed?smoothstep(1.23,2.51,after):0;
    const recover=pushed?smoothstep(2.74,3.8,age):0;
    const relax=smoothstep(1.03,2.8,after)*(1-reach);
    const open=release*(1-close)*(1-.32*relax);
    const swingIn=u.held?u.power:drift?u.drift*(1-smoothstep(0,.55,after)):0;
    const p=new V(lerp(center(aspect),-.004,k),-.019+.006*k+beat(t-after*(1-recover)),-.375-.06*k);
    p.add(new V(.041*swingIn,-.047*swingIn,.082*swingIn));
    if(rack)p.y-=.38*(1-gate);
    if(drift){
      const speed=pushed?.062+.024*clamp(u.drift):.018*u.drift;
      const path=after*speed*(1-recover);
      p.add(new V(-path*Math.min(1,aspect/1.6),.33*path,-.35*path));
    }
    const back=float*(1-reach),sway=Math.sin(after*1.84);
    const wrist=new V(.106+.018*sway,-.073+.013*Math.cos(after*2.2),.034+.012*sway).multiplyScalar(back);
    if(pushed)wrist.x+=Math.min(1,aspect/1.6)*after*.045*(1-reach)*smoothstep(.36,.82,after);
    else wrist.x*=.59+.41*smoothstep(.46,.88,aspect);
    wrist.y-=.023*release*(1-reach);
    const roll=-.154*open-.13*relax+.083*back*sway;
    move(t,wrist.add(p),open,roll,(i,delay)=>{
      const lag=[.205,.155,.113,.08,0][i]+delay;
      const loose=relax*([.49,.41,.32,.18,.27][i]+.094*Math.sin(after*(2+i*.14)+i));
      return smoothstep(lag,lag+.54,after)*(1-loose)*(pushed?1-smoothstep(2.46+lag,2.86+lag,after):1);
    });
    pivot.visible=fruit.visible=gate>.01;
    fruit.position.copy(p);
    // The free apple stays beside the observer. Before looking through
    // the port the fingers close around it and bring it below the sill.
    if(drift&&!pushed){
      const take=smoothstep(roomTime-2.25,roomTime-1.32,after);
      const lower=smoothstep(roomTime-1.17,roomTime-.04,after);
      if(take){
        const settle=new V().copy(pivot.position).lerp(p,take);
        settle.y-=.385*lower;
        move(t,settle,open*(1-take),roll*(1-take),(i,delay)=>{
          const loose=relax*([.49,.41,.32,.18,.27][i]+.094*Math.sin(after*(2+i*.14)+i));
          return (1-loose)*(1-smoothstep(roomTime-1.6+delay,roomTime-1.16+delay,after));
        });
        fruit.position.copy(p);fruit.position.y-=.385*lower;
      }
    }
    if(drift)fruit.rotation.z=-.13+after*(.052+(pushed?.19:0))*(1-recover);
  }
  return {pivot,fruit,aim,move,receive,atStation,sun:body.material.uniforms.sun.value as T.Vector3};
}
