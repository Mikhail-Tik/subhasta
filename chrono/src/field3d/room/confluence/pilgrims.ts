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
    // The detailed directional shadow map ends at the bank. Up the hill use
    // one decal with two contacts and a diffuse shadow in the sun direction.
    const groundPlane=new THREE.Vector2(), shadowDir=new THREE.Vector2(), shoes=new THREE.Vector4();
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.68,3.68).rotateX(-Math.PI/2),new THREE.ShaderMaterial({
      uniforms:{groundPlane:{value:groundPlane},shadowDir:{value:shadowDir},shoes:{value:shoes}},
      vertexShader:`
        varying vec2 a;
        uniform vec2 groundPlane,shadowDir;
        void main(){
          a=position.xz+.67*shadowDir;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(a.x,dot(a,groundPlane),a.y,1.);
        }`,
      fragmentShader:`
        varying vec2 a;
        uniform vec2 shadowDir;
        uniform vec4 shoes;
        float spot(vec2 d){return 1.-smoothstep(.025,1.,dot(d,d));}
        void main(){
          vec2 d=vec2(dot(a,shadowDir),dot(a,vec2(-shadowDir.y,shadowDir.x)));
          float shade=.32*spot((d-vec2(.86,0.))/vec2(1.46,.42));
          shade+=.29*spot(a/vec2(.44,.63));
          shade+=.38*shoes.z*spot((a-vec2(shoes.x,shoes.y))/vec2(.19,.32));
          shade+=.38*shoes.w*spot((a+vec2(shoes.x,shoes.y))/vec2(.19,.32));
          gl_FragColor=vec4(.081,.047,.023,min(.76,shade));
        }`,
      transparent:true,depthWrite:false,side:THREE.DoubleSide
    }));
    frame.add(shadow);
    const offset=rand()*6.28, speed=(role==='race'?12.55:role==='rail'?5.63:8.61+.94*rand());
    let last=0, activity=1;
    return (w:Walk,sun:THREE.Vector3)=>{
      const t=w.time, ahead=Math.max(0,start-t-7);
      const elapsed=Math.min(.25,Math.max(0,clock.value-last));
      last=clock.value;
      activity+=Math.min(1,elapsed*6)*((w.movingNow?1:0)-activity);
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
      frame.position.copy(pos);
      const verge=smooth(route==='birches'?.58:1.41,route==='birches'?1.22:2.42,Math.abs(lane));
      const onTrail=(1-verge)*smooth(143,142,point);
      frame.position.y+=onTrail*(.026+.019*smooth(58,64,point))-.022*(1-onTrail);
      // Accumulate gait along the road, including backwards travellers. Move
      // the feet slowly to rest while the walker stops to talk or listen.
      const phase=(point-start)*speed/Math.max(.7,Math.abs(pace))+offset;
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
      const resting=phase+Math.atan2(Math.cos(phase),Math.sin(phase))*(1-activity);
      step.set(resting,(role==='race'?.468:role==='rail'?.225:.396)*height/1.7*(.23+.77*activity),tilt/.7,m);
      const c=Math.cos(frame.rotation.y),s=Math.sin(frame.rotation.y);
      groundPlane.set((footing(pos.x+.25*c,pos.z-.25*s)-footing(pos.x-.25*c,pos.z+.25*s))/.5,-tilt/.7);
      shadowDir.set(-sun.x*c+sun.z*s,-sun.x*s-sun.z*c).normalize();
      shoes.set(.099*height/1.7,-Math.asin(.97*Math.sin(step.x))*.76*step.y,
        1-Math.max(0,Math.cos(step.x)),1+Math.min(0,Math.cos(step.x)));
      shadow.position.set(0,.031+.041*verge,0);
    };
  });
  return (w:Walk,sun:THREE.Vector3)=>{for(const move of crowd)move(w,sun);};
}
