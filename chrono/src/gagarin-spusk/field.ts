import * as T from 'three';
import {batch,box,cable,disc,enamel,finishes,group,part,ring,type XYZ} from '../gagarin-1961/workshop';
import {rod,steel,type Look} from '../gagarin-1961/outdoors';
import {level} from '../gagarin-1961/plough';
import {gloves} from '../gagarin-1961/gloves';
import {descentBall} from '../gagarin-1961/return';
import type {Wardrobe} from '../gagarin-1961/skins';
import {ease,wave} from '../gagarin-zhizn/route';
import {floodplain} from './volga';
import {parachute} from './silk';
import type {ReturnState} from './course';

const V=T.Vector3;
const gait=[102.23,103.37,104.49,105.61];
function innerGlove(parent:T.Group){
  const hand=group(parent);
  const knit=steel(0x8694a3,.02),suit=steel(0xde490d,.06),seal=steel(0x35434d);
  const oval=(m:T.Material,p:XYZ,w:number,h:number,d:number)=>part(hand,m,new T.SphereGeometry(1,20,14),...p).scale.set(w,h,d);
  oval(knit,[0,32,0],43,56,29);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*19,l=[45,50,47,39][i];
    oval(knit,[x,55+l,-9],11-i*.51,l,13);
    for(let j=0;j<2;j++)ring(hand,seal,x,71+l*j*.72,-9,10-i*.5,1).rotation.x=1.57;
  }
  oval(knit,[-42,41,-6],15,34,16);
  rod(hand,suit,[0,-422,49],[0,-23,0],73,32,51);
  for(let j=0;j<24;j++)disc(hand,j<3?seal:suit,0,-14-8*j,0,49+6*Math.cos(j*1.61)+j*.65,11,28).rotation.x=1.57+.043*Math.cos(j);
  batch(hand);return hand;
}
function harness(scene:T.Scene){
  const seat=group(scene),frame=group(seat),seatBack=steel(0x4b503f),edge=steel(0x4c585d),black=steel(0x20252b);
  box(frame,seatBack,0,-.32,.19,.51,1.28,.14,.045);
  box(frame,seatBack,0,-.68,-.12,.54,.13,.61,.041);
  for(const k of [-1,1]){
    box(frame,edge,.29*k,-.37,-.21,.084,.159,.71,.024);
    box(frame,black,.29*k,-.27,-.21,.09,.065,.72,.024);
    rod(frame,edge,[k*.21,-.69,.19],[k*.21,-.82,-.7],.041);
    for(let i=0;i<11;i++)disc(frame,black,k*.28,-.36,-.56+i*.053,.019,.098,12).rotation.y=Math.PI/2;
  }
  batch(frame);
  const straps=group(scene),fabric=steel(0x635443),metal=steel(0xb5a985,.48);
  for(const k of [-1,1]){
    box(straps,fabric,k*.28,.16,-.119,.049,1.57,.016,.006).rotation.z=-k*.045;
    for(const side of [-1,1])box(straps,metal,k*.28+side*.019,.25,-.11,.002,1.26,.002);
    box(straps,metal,k*.28,.31,-.104,.066,.056,.014,.007);
    box(straps,black,k*.28,.31,-.092,.052,.037,.014);
    ring(straps,metal,k*.31,.935,-.10,.042,.007);
  }
  batch(straps);
  const shoes=group(scene),leather=enamel(0x342922),suit=enamel(0xdf5318);
  for(const side of [-1,1]){
    const foot=group(shoes,.107*side,0,0);
    const leg=group(foot);
    rod(leg,suit,[0,-.53,.08],[0,-.74,-.53],.128,32,.113);
    rod(leg,suit,[0,-.68,-.48],[0,-1.13,-.66],.109,32,.079);
    for(let j=0;j<15;j++)ring(leg,suit,0,-.71-.019*j,-.492-j*.007,.109-j*.0013+.005*Math.cos(j*1.34),.008).rotation.x=1.88+.06*Math.sin(j);
    box(leg,leather,0,-1.17,-.756,.163,.174,.317,.072);
    box(leg,black,0,-1.25,-.756,.179,.041,.336,.017);
    box(leg,leather,0,-1.076,-.669,.17,.2,.17,.051);
    for(let j=0;j<3;j++)box(leg,black,0,-1.02-j*.044,-.68,.182,.025,.177,.012);
    batch(leg);
  }
  const palms=group(scene);palms.scale.setScalar(.001);
  const pose=gloves(palms,finishes(),true,true);
  const [right,left]=palms.children;
  const liner=innerGlove(palms);
  const mirror=group(left,4,-80,73);
  disc(mirror,edge,0,0,0,36,7).scale.x=.86;
  disc(mirror,steel(0x96b3bc),0,0,5,32,3).scale.x=.86;
  ring(mirror,metal,0,0,7,32,2).scale.x=.86;
  cable(mirror,black,2,[[-17,-17,8],[-4,-4,8],[8,16,8]]);
  disc(mirror,enamel(0xba421b),8,14,9,6,3);
  const target=new V();
  return (s:number,origin:T.Vector3,yaw:number)=>{
    const free=ease(s,61.8,63.1),reach=wave(s,69,72.7,74.93,77.9),landing=ease(s,91,94);
    const peel=wave(s,97,98.76,99.9,101.43),off=ease(s,99.26,100.19),stand=ease(s,95,97.5);
    seat.visible=free<1;
    seat.position.copy(origin);seat.position.y-=free*21;seat.position.z-=free*4;seat.rotation.x=-free*1.68;
    straps.position.copy(origin);straps.visible=s<96.3;
    straps.rotation.z=.047*Math.sin(s*1.77)+ease(s,94.4,96.32)*1.33;
    straps.position.y-=ease(s,94.4,96.28)*1.9;
    shoes.position.copy(origin);shoes.visible=s<94.2;
    shoes.rotation.set(-landing*.45,yaw,.05*Math.sin(s*2.1));
    for(const [i,foot] of shoes.children.entries()){
      foot.rotation.x=-.23*free+.068*Math.sin(s*1.6+i*2.75);
      foot.rotation.z=.063*Math.sin(s*2.11+i*3.05);
    }
    palms.position.copy(origin);palms.rotation.y=yaw;
    pose(s,0,0);
    const grab=wave(s,58.21,61.3,67.93,70.49)+wave(s,77.46,79.81,91,94.42);
    const leftRise=wave(s,68.72,71.92,74.95,77.6);
    for(const [i,hand] of [right,left].entries()){
      const side=1-2*i,turn=i?leftRise:reach,grasp=grab*(1-.09*i);
      hand.position.set(side*231,-418+28*Math.sin(s*1.43+i)-stand*96,-536);
      hand.position.lerp(target.set(side*264,-68,-264),grasp);
      hand.position.lerp(target.set(i?-54:112,i?9:-141,i?-361:-283),turn);
      hand.position.lerp(target.set(i?-43:23,-167+(i?12:0),i?-302:-403),peel);
      hand.position.y+=11*Math.sin(1.92*s+i)+9*Math.cos(s*.68+i)*turn;
      hand.rotation.set(-.52+.37*grasp+.51*turn,.31*side-.41*turn,side*(.48-.46*grasp+.22*turn+.34*peel));
      hand.position.y-=off*(i?436:578);
      hand.position.x-=off*191;
    }
    liner.visible=off>.08;
    liner.position.set(13+157*off,-159+29*Math.sin(s*3.4)-381*ease(s,100.5,102.27),-387+23*off);
    liner.rotation.set(-.16,.17+.54*off,.76-.35*off);
  };
}

export function field(assets:Wardrobe){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.035,95000);
  const terrain=floodplain(scene,assets),gear=harness(scene);
  const main=parachute(scene,false),reserve=parachute(scene,true);
  const capsule=group(scene);descentBall(capsule,true);batch(capsule);
  const lid=group(scene),steelwork=steel(0x62625b,.44);
  disc(lid,steelwork,0,0,0,.46,.044,64);ring(lid,steelwork,0,0,0,.45,.029);
  disc(lid,steel(0x162334),0,0,.038,.16,.03);batch(lid);
  const eye=new V(),origin=new V();
  return (renderer:T.WebGLRenderer,q:ReturnState,look:Look,auto:boolean,quiet:boolean)=>{
    const s=q.s,settle=ease(s,94,96.16),stand=ease(s,95,97.45);
    const walk=gait.reduce((v,t)=>v+ease(s,t-.77,t+.09),0),swing=Math.sin(walk*Math.PI);
    const land=level(3.8,-9),x=3.8-.54*walk+.048*swing,z=-9-.345*walk;
    // Descend last metres against the exact same plough mesh as the steps.
    const drift=.19*q.h;
    const y=level(x,z)+1.61+q.h-.34*wave(s,55,55.32,61.3,62.8)
       -.58*wave(s,93.9,94.37,95.17,97.4)-.056*swing*swing;
    eye.set(x+.21*drift+Math.sin(s*1.25)*.087*(1-settle),y,z+drift);
    origin.copy(eye);
    terrain(eye,settle);
    const freed=ease(s,55,57.3);
    const step=wave(s,54.9,55.4,60.8,62.13);
    capsule.visible=s<61.7;
    capsule.position.copy(eye).add(new V(1.1+freed*9,-.3-freed*7-5*step,-2.93-freed*17));
    capsule.rotation.set(.47*s,.623*s,1.87);
    lid.visible=s<56.3;lid.position.copy(eye).add(new V(-.87-(s-55)*4,.1+5*(s-55),-2-6*(s-55)));
    lid.rotation.set(s*3,s*1.9,s);
    main(s,3.8+.21*drift,land+1.61+q.h,-9+drift);
    reserve(s,3.8+.21*drift,land+1.61+q.h,-9+drift);
    const tilt=auto?-.48-.34*wave(s,56,58,59,61)+1.78*wave(s,59.05,62.93,64.41,67.28)
      +.32*wave(s,65,69,73,75)+1.79*wave(s,73,76.48,78.56,81.43)
      -.34*wave(s,81,85,91.42,94.9)+.29*wave(s,94,95.85,96.44,98.07)+.448*ease(s,100,103):0;
    const yaw=auto?-.21+.32*Math.sin(s*.55)*wave(s,55,57,60,67)-.16*wave(s,65,70,77,80)-.29*wave(s,78,81,86,92)
      +.33*wave(s,91.9,96,97,99)+.53*ease(s,100.9,103.62):0;
    gear(s,origin,yaw);
    const pendulum=.078*(1-settle)*Math.sin((s-62)*1.83)+.29*wave(s,55,55.9,59,62)+.064*q.jolt;
    camera.position.copy(eye);
    camera.rotation.set(T.MathUtils.clamp(tilt+look.pitch,-1.554,1.554),yaw-look.yaw,
      (quiet?.13:1)*(pendulum+.02*swing),'YXZ');
    camera.fov=(72+9*wave(s,55,55.6,57,59)-9*stand)/look.zoom;
    camera.aspect=renderer.domElement.width/renderer.domElement.height;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    return {yaw,tilt};
  };
}
