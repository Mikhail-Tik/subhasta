import * as T from 'three';
import {batch,box,cable,disc,enamel,finishes,group,part,ring} from '../gagarin-1961/workshop';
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
    for(let j=0;j<12;j++){
      const z=-.225-j*.024;
      ring(leg,j===3||j===6?leather:suit,0,-.636-j*.008,z,.122+.006*Math.sin(j*1.46),j===3?.012:.008)
        .rotation.set(-.32+.05*Math.cos(j),Math.sin(j)*.047,0);
    }
    cable(leg,leather,.003,[[.065*side,-.46,.02],[.073*side,-.548,-.21],[.075*side,-.58,-.31],[.063*side,-.64,-.46]]);
    rod(leg,suit,[0,-.68,-.48],[0,-1.13,-.66],.109,32,.079);
    for(let j=0;j<15;j++)ring(leg,suit,0,-.71-.019*j,-.492-j*.007,.109-j*.0013+.005*Math.cos(j*1.34),.008).rotation.x=1.88+.06*Math.sin(j);
    box(leg,leather,0,-1.17,-.756,.163,.174,.317,.072);
    box(leg,black,0,-1.25,-.756,.179,.041,.336,.017);
    box(leg,leather,0,-1.076,-.669,.17,.2,.17,.051);
    for(let j=0;j<3;j++)box(leg,black,0,-1.02-j*.044,-.68,.182,.025,.177,.012);
    batch(leg);
  }
  const palms=group(scene);palms.scale.setScalar(.001);
  let shell!:T.Group,liner!:T.Group;
  const pose=gloves(palms,finishes(),true,true,(a,b)=>{shell=a;liner=b;});
  const [right,left]=palms.children;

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
    shoes.rotation.set(.28*free-.23*landing,yaw,.05*Math.sin(s*2.1));
    for(const [i,foot] of shoes.children.entries()){
      foot.rotation.x=-.23*free+.068*Math.sin(s*1.6+i*2.75);
      foot.rotation.z=.063*Math.sin(s*2.11+i*3.05);
    }
    palms.position.copy(origin);palms.rotation.y=yaw;
    pose(s,0,peel*(1-off)*1.4);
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
      const drop=ease(s,100.36,102.18);
      hand.position.x+=off*(i?-93:115);
      hand.position.y-=off*(i?72:6)+drop*(i?161:100);
      hand.rotation.y+=off*(i?.27:-.38);
      hand.rotation.z-=off*(i?.08:.18);
    }
    liner.visible=off>0;
    // Match the grip on the fingertips, then carry the loose glove away
    // along the arc of the left wrist while the right wrist draws back.
    const carried=ease(s,99.7,101.1);
    shell.position.set(-82*off+carried*86,201*off-carried*331,7*off);
    shell.rotation.set(-.21*off,.18*off,-.27*off-.98*carried);
    if(off>0){
      right.updateMatrix();left.updateMatrix();
      target.set(-12,91,-50).applyMatrix4(left.matrix).applyMatrix4(new T.Matrix4().copy(right.matrix).invert());
      shell.position.lerp(target,off);
    }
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
      -.34*wave(s,81,85,91.42,94.9)+.29*wave(s,94,95.85,96.44,98.07)+.397*ease(s,100,103):0;
    const yaw=auto?-.21+.32*Math.sin(s*.55)*wave(s,55,57,60,67)-.16*wave(s,65,70,77,80)-.29*wave(s,78,81,86,92)
      +.33*wave(s,91.9,96,97,99)+.187*ease(s,100.9,103.62):0;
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
