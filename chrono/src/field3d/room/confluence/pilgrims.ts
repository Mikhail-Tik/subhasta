import * as THREE from 'three';
import type { Figure, RoomScene } from '../../../types/sandbox';
import { bathers } from './bathers';
import { at, footing, pathAt, type Walk, type Lane } from './walk';
import { smooth, rng } from '../wind';

type Task='ride'|'rail'|'race'|'turn'|'quiet'|'whisper'|'answer'|'family';
type Company=[Task,number,number,number,number,number,boolean,Lane?];
// Role, where we draw level, lead (walking seconds), pace, lane offset,
// age, dress. A few travel the whole road. The others join at a bend.
const neighbours:Company[]=[
  ['ride',0,1.76,.931,-.87,31,false],
  ['family',0,2.13,.931,-1.46,26,true],
  ['rail',0,3.08,.41,2.04,73,true],
  ['quiet',0,5.59,.64,.86,53,false],
  ['race',4,-.26,1.51,.68,9,false],
  ['race',4,-1.38,1.55,1.35,12,false],
  ['whisper',0,7,.861,-.36,37,true],
  ['answer',0,6.92,.861,.34,39,false],
  ['turn',31,0,-.61,-1.41,48,false],
  ['quiet',21,5.36,.92,.92,46,true],
  ['family',26,5.9,.94,1.51,8,false],
  ['quiet',47,4.26,.88,-.96,24,false],
  ['family',52,3.08,.907,.94,39,true,'birches'],
  ['race',62,-.92,1.31,-.78,8,false,'birches'],
  ['race',62,-1.68,1.3,-1.42,11,false,'birches'],
  ['answer',60,6.68,.954,1.08,42,false],
  ['whisper',60,6.74,.954,.26,31,true],
  ['turn',79,0,-.54,1.11,56,true,'birches'],
  ['quiet',92,3.67,.853,-.97,61,true],
  ['family',91,5.23,.916,.97,36,false],
  ['family',91,4.89,.916,1.52,12,true],
  ['turn',109,0,-.64,1.26,22,false],
  ['quiet',119,2.64,.839,-.88,18,false],
  ['answer',123,4.06,.879,.84,25,false],
  ['whisper',123,4.13,.879,1.61,22,true],
  ['family',131,3.22,.684,-1.19,44,true],
  ['family',131,3.41,.684,-.59,10,false],
];

export function pilgrims(group:THREE.Group,data:RoomScene,clock:THREE.IUniform<number>){
  const rand=rng(42153);
  const crowd=neighbours.map(([role,start,lead,pace,side,years,woman,route='road'],i)=>{
    const frame=new THREE.Group();
    frame.name='Попутчики · '+role;group.add(frame);
    const height=years<14?.8+.053*years:(woman?1.53:1.62)+.162*rand();
    const person:Figure={
      id:'road/'+role+'/'+i,space:'shore',pose:'walk',at:[0,0],turn:0,
      dress:woman?'rus-woman':'rus-man',years,height,
      note:{text:'Попутчик',basis:'Собирательный образ',evidence:'reconstruction',provenance:data.lede.provenance}
    };
    const actors=[person];
    if(role==='ride')actors.push({...person,id:'shoulders',pose:'stand',years:3,height:.774});
    const mesh=bathers(actors,frame,clock);
    mesh.castShadow=false;mesh.receiveShadow=false;
    const step=mesh.userData.step.value as THREE.Vector4;
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.21,.84),new THREE.ShaderMaterial({
      vertexShader:'varying vec2 a;void main(){a=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 a;void main(){gl_FragColor=vec4(.092,.053,.022,.61*(1.-smoothstep(.04,1.,dot(a,a))));}',
      transparent:true,depthWrite:false,side:THREE.DoubleSide
    }));
    shadow.rotation.x=-Math.PI/2;
    frame.add(shadow);
    const offset=rand()*6.28, speed=(role==='race'?12.55:role==='rail'?5.63:8.61+.94*rand())*Math.sign(pace);
    return (w:Walk)=>{
      const t=w.time, ahead=Math.max(0,start-t-7);
      const point=start+lead+(t-start)*pace+(pace>.4&&pace<1?ahead*.67:0);
      frame.visible=point>.08&&point<154.6&&Math.abs(point-t)<14&&t<151 &&
        (pace>0 || Math.abs(t-start)<12);
      if(!frame.visible)return;
      // Walk around the viewer and the speakers, never through them.
      const pass=smooth(2,.46,Math.abs(point-t));
      let lane=side+Math.sign(side)*smooth(142,153,point)*11+.097*Math.sin(point*.71+offset);
      if(pass>0 && Math.abs(lane-w.side)<.97) lane+=pass*Math.sign(side)*(.97-Math.abs(lane-w.side));
      if(role==='rail')lane=2.117;
      if(start===0 && (role==='answer'||role==='whisper')){
        lane-=2.31*smooth(38,45,t)*smooth(54,49,t);
      }
      const pos=at(point,route,lane);
      if(Math.abs(point-t)<1.43&&pos.distanceToSquared(at(t,w.lane,w.side))<.52){
        const escape=at(point,route,lane+Math.sign(side)*.8);
        pos.copy(escape);
      }
      const dir=pathAt(point+.26,route).sub(pathAt(point-.26,route)).normalize().multiplyScalar(Math.sign(pace));
      const angle=Math.atan2(-dir.x,-dir.z);
      const m=role==='whisper'?-.38:role==='answer'?.32:0;
      const tilt=footing(pos.x+.35*dir.x,pos.z+.35*dir.z)-footing(pos.x-.35*dir.x,pos.z-.35*dir.z);
      frame.rotation.y=angle+.38*m;
      frame.position.copy(pos);frame.position.y+=.013;
      const phase=t*speed+offset;
      mesh.rotation.x=role==='race'?-.187:role==='rail'?-.112:role==='quiet'?-.067:-.024;
      mesh.position.z=-Math.sin(mesh.rotation.x)*.56;
      if(role==='rail'&&point<6.34){
        const grip=at(point+.028,'road',2.619);
        const along=pos.clone().sub(grip);
        frame.position.x=grip.x-.444*(-dir.z)-.11*dir.x;
        frame.position.z=grip.z-.444*dir.x-.11*dir.z;
        frame.position.y=footing(frame.position.x,frame.position.z)+.059;
        mesh.rotation.z=Math.max(-.39,Math.min(.31,-along.y*1.28));
      }
      step.set(phase,(role==='race'?.428:role==='rail'?.225:.36)*height/1.7,tilt/.7,m);
      shadow.position.set(0,.027,.019);
      shadow.rotation.x=-Math.PI/2+Math.atan(tilt/.7);
      shadow.rotation.y=(footing(pos.x-.25*dir.z,pos.z+.25*dir.x)-footing(pos.x+.25*dir.z,pos.z-.25*dir.x))/.5;
    };
  });
  return (w:Walk)=>{for(const move of crowd)move(w);};
}
