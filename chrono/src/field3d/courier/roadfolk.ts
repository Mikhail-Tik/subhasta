import * as T from 'three';
import { buildPeople, type OutOfDoors } from '../room/people';
import { soldierOf } from '../room/peoples';
import { BONES, type Bones, hang, layOut, led, qmul, turnX, turnY, type Arm, type V3 } from '../room/skeleton';
import { TO_CAP } from '../room/greetings';
import type { Act, Figure } from '../../types/sandbox';
import { type Air, atmosphere } from './air';
import { surfaceHeight } from './land';
import { centre, ease, well } from './way';
import type { Meeting } from './crossings';
import type { Journey } from './journey';
import { roadProps } from './roadprops';

const note:Figure['note']={text:'Встречный на большой дороге', evidence:'reconstruction', provenance:[],
  basis:'Утро 27 августа. Движение войск и обозов засвидетельствовано. Отдельные люди и жесты — реконструкция.'};
const spaces=new Set<string>();
type Spec = {
  id:string; meeting:Meeting|'water'|'town'; x:number; side:number; turn:number; act:Act;
  age?:number; hat?:'bare'|'forage'; lift?:number; sitting?:boolean; officer?:boolean;
};
const people:Spec[]=[
  {id:'path',meeting:'aside',x:63,side:3.05,turn:53,act:'listen'},
  {id:'old',meeting:'prayer',x:211,side:3.84,turn:47,act:'cross-self',age:46},
  {id:'nearest',meeting:'friends',x:280,side:3.57,turn:-79,act:'carry',hat:'forage'},
  {id:'other',meeting:'friends',x:280,side:4.55,turn:-79,act:'carry',hat:'bare'},
  {id:'sleep',meeting:'drummer',x:367.03,side:4.59,turn:57,act:'doze',lift:.61,sitting:true,hat:'bare',age:19},
  {id:'clear',meeting:'bridge',x:455.2,side:3.64,turn:62,act:'shout',officer:true},
  {id:'call',meeting:'hail',x:550,side:3.58,turn:32,act:'listen',officer:true,hat:'forage'},
  {id:well.person.id,meeting:'water',x:639.7,side:13.75,turn:48,act:'mend',age:43},
  {id:'nearWheel',meeting:'push',x:778.48,side:4.02,turn:-79,act:'hold',hat:'bare'},
  {id:'farWheel',meeting:'push',x:778.52,side:4.77,turn:-79,act:'hold',hat:'forage'},
  {id:'sole',meeting:'shoe',x:923.85,side:3.71,turn:74,act:'mend',sitting:true,hat:'bare'},
  {id:'relief',meeting:'shoe',x:925,side:4.12,turn:56,act:'laugh',hat:'forage'},
  {id:'arrival',meeting:'town',x:1005.1,side:4.28,turn:87,act:'wait',hat:'bare',sitting:true,lift:.55},
  {id:'splint',meeting:'town',x:1025.6,side:4.43,turn:43,act:'doze',sitting:true,lift:.56,hat:'forage'},
];

function figure(p:Spec):Figure {
  const woman=p.meeting==='water';
  const dress=woman?'rus-woman':p.officer?'guard-horse-officer-1812':'grenadier-coat-1812';
  const base={id:'road-'+p.id,dress} as const;
  // Use a recruit or a veteran from the appropriate part of P-17's
  // distribution. His face, height, whiskers and years then share an ID.
  let a=soldierOf(base);
  if (a && p.age) for (let n=1;n<=180 && Math.abs(a.years-p.age)>2;n++) {
    const id='road-'+p.id+n, b=soldierOf({id,dress})!;
    if (Math.abs(b.years-p.age)<Math.abs(a.years-p.age)) {a=b;Object.assign(base,{id})}
  }
  const civilian:Figure['palette']=[0xbeaf94,0x72342a,0xded0b1];
  return {...base,space:'field',pose:p.sitting?'sit':'stand',at:[0,0],
    wears:{kit:'off',hat:p.hat},turn:p.turn,years:a?.years??p.age??34,height:a?.height??(woman?1.59:1.742),
    palette:woman?civilian:p.officer?undefined:[0x26382e,0xa7987c,0xaf864a],
    does:[{act:p.act,note}], note};
}
const aim=(at:V3,curl=.43):Arm=>hang({at,free:true,curl,fingers:[.04,-.46,-.9],palm:[-1,.01,-.1]});
const wave=(a:number,b:number,t:number)=>ease(a,a+.58,t)*(1-ease(b-.76,b,t));

// Work on the shared skeleton after its breathing / looking poses. The
// model, skin, IK, cloth and eye movements all come from the room kit.
function posture(p:Spec,s:number,b:Bones,t:number,j:Journey,rows:Float32Array) {
  const visit=p.meeting==='town'||p.meeting==='water'?1:j.ride.encounters.visits[p.meeting].count;
  const again=visit>1?Math.sin(visit*1.89+.31*p.x):0;
  const lead=(side:-1|1,arm:Arm,k=1)=>led(b,side,arm,k,s,.185);
  const h=j.ride, watch=ease(28,6,Math.abs(h.x-p.x));
  const look=Math.atan2(p.x-h.x,centre(p.x)+p.side-h.z)-T.MathUtils.degToRad(p.turn);
  const glance=(f:number)=>{b.q[2]=qmul(turnY(f*T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.94,.94)),qmul(turnX(.17*f),b.q[2]))};
  switch(p.meeting) {
    case 'aside':
      glance(watch); lead(again>0?-1:1,aim([.16,1.22,-.18]),wave(.8,6.3,t)); break;
    case 'prayer': {
      const reach=wave(.25,8.55,t),off=wave(1,7.85,t);
      // Take the brim in the LEFT hand. The right stays free for the
      // forehead, chest and shoulders. The shako follows that same wrist.
      lead(-1,TO_CAP.right!,reach);
      lead(-1,aim([.34,.94,-.236],.82),off);
      if (off>0) {
        const q=new T.Quaternion().fromArray(b.q[2]);
        const hat=new T.Vector3(0,.277*s,0).applyQuaternion(q).add(new T.Vector3(...b.t[2]));
        const wrist=new T.Vector3(...b.t[5]).add(new T.Vector3(-.065,-.08,-.111));
        hat.lerp(wrist,off);
        q.slerp(new T.Quaternion().setFromEuler(new T.Euler(.14,0,-.58)),off);
        hat.sub(new T.Vector3(0,1.727*s,0).applyQuaternion(q));
        rows[12*BONES+7]=1;
        q.toArray(rows,12*BONES+8);hat.toArray(rows,12*BONES+12);
      }
      const a=wave(3.61,7.85,t);
      t-=1.8;
      const place=new T.Vector3(.045,1.536,-.188)
        .lerp(new T.Vector3(.04,1.128,-.233),ease(2.96,3.59,t))
        .lerp(new T.Vector3(.193,1.333,-.208),ease(3.84,4.33,t))
        .lerp(new T.Vector3(-.107,1.345,-.204),ease(4.58,5.05,t));
      lead(1,hang({at:place.toArray(),free:true,fingers:[-.19,.87,.42],palm:[-.14,0,1],curl:.48}),a);
      b.q[2]=qmul(turnX(-.35*wave(5,7,t)),b.q[2]);
      break;
    }
    case 'friends': {
      const hand=p.id==='nearest'?1:-1;
      lead(hand,aim([.323,1.011,.214],.88)); break;
    }
    case 'drummer':
      b.q[2]=qmul(turnX(-.34+.055*Math.sin(t*1.29+again)),b.q[2]);break;
    case 'bridge':
      glance(watch);
      lead(1,hang({at:[.43+.18*Math.sin(t*3+again),1.55+.21*Math.cos(t*3+again),-.315],fingers:[.6,.18,-.8],palm:[-.31,0,-.9],curl:.1}),wave(.22,7.18,t));break;
    case 'hail': {
      glance(watch);
      const held=wave(.77,6.2,t);
      lead(1,hang({at:[.153,1.438,-.18],palm:[-1,0,.08],fingers:[-.35,.69,-.71],curl:.18}),held);
      rows[12*BONES+15]=held*(.53+.36*Math.sin(18*t));
      b.q[2]=qmul(turnX((h.encounters.answered?-.31:.079)*wave(4,5.55,t)),b.q[2]);
      break;
    }
    case 'water':{
      const reply=h.water.served && h.water.returned>=0?wave(0,6,h.elapsed-h.water.returned):0;
      glance(Math.max(reply,.85*watch*wave(1,13,t%17)));
      lead(1,aim([.172,1.111,-.193],.61),reply);
      b.q[2]=qmul(turnX(.13*reply*Math.sin(2.6*t)),b.q[2]);
      rows[12*BONES+15]=reply*(.42+.31*Math.sin(t*17.2));
      break;
    }
    case 'push': {
      const shove=.5+.5*Math.sin(t*2.46+again+(p.id==='nearWheel'?0:.64));
      b.q[2]=qmul(turnX(-.38+.12*shove),b.q[2]);
      b.q[1]=qmul(turnX(-.19-.05*shove),b.q[1]);
      for(const m of [2,3,6])b.t[m][2]-=.12+.034*shove;
      for (const side of [-1,1] as const) lead(side,hang({at:[.086,1.038+.04*shove,-.416],free:true,palm:[.09,-.35,-1],fingers:[.07,.9,-.35],curl:.22}));
      break;
    }
    case 'shoe':
      if(!p.sitting) {
        glance(watch*.85);
        b.q[2]=qmul(turnX(.14*wave(4,7,t)),b.q[2]);
      }
      break;
    case 'town': {
      if(p.id==='arrival'){
        lead(1,aim([.03,1.116,-.229],.68));
        lead(-1,aim([.062,1.046,-.255],.51));
        b.q[2]=qmul(turnX(-.179+.051*Math.sin(t*1.12)),b.q[2]);
      }
      break;
    }
  }
}

export function roadfolk(scene:T.Scene, camera:T.PerspectiveCamera,u:Air) {
  const field:OutOfDoors={uniforms:u, heightAt:()=>0,pars:atmosphere,
    main:`float k=.72+.105*n.y+.24*max(0.,dot(n,sun()));
      vec3 velvet=mix(base*.88,pow(max(outgoingLight,vec3(.001)),vec3(.455)),.53);
      float edge=pow(1.-abs(clamp(dot(n,normalize(cameraPosition-w)),-1.,1.)),3.);
      velvet+=vec3(.43,.233,.078)*edge*smoothstep(-.2,.69,dot(n,sun()));
      paint(air(velvet*k,w));`};
  const props=roadProps(scene,u);
  const actors=people.map(p=>{
    const f=figure(p), s=f.height!/1.7;
    const human=buildPeople([f],{year:1812,field})!;
    human.fineNow();
    const mesh=human.mesh, far=mesh.children[0], shade=mesh.children[1];
    let rows:Float32Array|undefined;
    const mat=mesh.material as T.MeshStandardMaterial;
    const bind=mat.onBeforeCompile.bind(mat);
    mat.onBeforeCompile=(shader,renderer)=>{
      bind(shader,renderer);
      rows=shader.uniforms.uBones.value.image.data;
    };
    scene.add(mesh);
    // Frustum culling and the distance gate happen before skinning.
    // Warm both meshes and the face during the 1-pixel preparation pass.
    mesh.position.set(p.x,surfaceHeight(p.x,centre(p.x)+p.side)+(p.lift??0),centre(p.x)+p.side);
    const bones:Bones={q:[],t:[],curl:[0,0]};
    for (let i=0;i<BONES;i++) {bones.q.push([0,0,0,1]);bones.t.push([0,0,0])}
    return {human,p,update(j:Journey,time:number,warm:boolean) {
      const r=j.ride, x=camera.position.x, gap=Math.abs(p.x-x);
      mesh.visible=warm || gap<46;
      if (!mesh.visible) return;
      const at=p.meeting==='water'||p.meeting==='town'?null:r.encounters.visits[p.meeting];
      const t=at?at.time:p.meeting==='water'?r.elapsed-r.water.arrived:time;
      const offset=p.meeting==='aside'?1.59*ease(.88,2.87,t):0;
      const dx=p.meeting==='friends'?5.4*ease(.2,10.2,t):p.meeting==='push'?.124*ease(.1,8,t):0;
      const xx=p.x+dx, z=centre(xx)+p.side+offset;
      mesh.position.set(xx,surfaceHeight(xx,z)+(p.lift??0),z);
      mesh.updateMatrixWorld();
      const d=camera.position.distanceTo(mesh.position);
      const close=warm||d<10;
      mesh.layers.mask=close?1:0;
      far.visible=warm||d>8;
      shade.visible=warm || d<15;
      human.update(p.meeting==='prayer' ? 1.6 : time+p.x*.72,'field',spaces);
      if (warm) for(const child of mesh.children) child.visible=true;
      if (!rows) return;
      for (let i=0;i<BONES;i++) {
        for (let k=0;k<4;k++) bones.q[i][k]=rows[12*i+k];
        for (let k=0;k<3;k++) bones.t[i][k]=rows[12*i+k+4];
      }
      bones.curl[0]=rows[12*BONES+2];bones.curl[1]=rows[12*BONES+3];
      posture(p,s,bones,t,j,rows);
      if (offset || dx && p.meeting==='friends') {
        const a=offset ? offset*6.14 : dx*5.69;
        const k=offset?wave(.78,2.93,t):wave(.2,10.35,t);
        for (const i of [9,12]) {
          const step=k*Math.sin(a+(i===9?0:Math.PI));
          for (const m of [i+1,i+2]) {
            bones.t[m][2]-=step*(m===i+1?.117:.22);
            bones.t[m][1]+=.063*Math.max(0,step);
            if(offset) bones.t[m][0]+=step*.134;
          }
        }
      }
      if (p.id==='nearest') props.carry(mesh.position);
      layOut(bones,rows,0);
    }};
  });
  return {
    update(j:Journey,t:number,warm=false) {props.update(j,t,warm);for(const a of actors) a.update(j,t,warm)},
    dispose(){for (const a of actors) a.human.dispose()},
  };
}
