import * as T from 'three';
import { buildPeople, type OutOfDoors } from '../room/people';
import { soldierOf } from '../room/peoples';
import { expression, blink } from './glances';
import { KIND, BONES, SHOULDER, type Bones, hang, layOut, led, qmul, turnX, turnY, turnZ, turned, between, type Arm, type V3 } from '../room/skeleton';
import { TO_CAP } from '../room/greetings';
import type { Act, Figure } from '../../types/sandbox';
import { type Air, atmosphere } from './air';
import { surfaceHeight } from './land';
import { centre, ease, well } from './way';
import { meetings, wheelTravel, type Meeting } from './crossings';
import { conversations } from './dialogue';
import type { Journey } from './journey';
import { receiving } from './scenery';
import { roadProps } from './roadprops';

const note:Figure['note']={text:'Встречный на большой дороге', evidence:'reconstruction', provenance:[],
  basis:'Утро 27 августа. Движение войск и обозов засвидетельствовано. Отдельные люди и жесты — реконструкция.'};
const spaces=new Set<string>();
const up=new T.Vector3(0,1,0);
type Spec = {
  id:string; meeting:Meeting|'water'|'town'; x:number; side:number; turn:number; act:Act;
  age?:number; hat?:'bare'|'forage'; lift?:number; sitting?:boolean; officer?:boolean;
};
const people:Spec[]=[
  {id:'path',meeting:'aside',x:meetings[0].x,side:meetings[0].d,turn:33,act:'wait'},
  {id:'old',meeting:'prayer',x:conversations.march.x,side:conversations.march.side,turn:47,act:'wait',age:57},
  {id:'nearest',meeting:'friends',x:280,side:3.57,turn:-79,act:'carry',hat:'forage'},
  {id:'other',meeting:'friends',x:280,side:4.55,turn:-79,act:'carry',hat:'bare'},
  {id:'sleep',meeting:'drummer',x:367.03,side:4.59,turn:57,act:'doze',lift:.61,sitting:true,hat:'bare',age:19},
  {id:'clear',meeting:'bridge',x:455.38,side:3.64,turn:52,act:'wait',officer:true},
  {id:'call',meeting:'hail',x:550,side:3.58,turn:32,act:'listen',officer:true,hat:'forage'},
  {id:well.person.id,meeting:'water',x:conversations.yard.x,side:conversations.yard.side,turn:48,act:'listen',age:43},
  {id:'nearWheel',meeting:'push',x:778.542,side:4.132,turn:-79,act:'hold',hat:'bare'},
  {id:'farWheel',meeting:'push',x:778.612,side:4.77,turn:-66,act:'hold',hat:'forage'},
  {id:'sole',meeting:'shoe',x:923.85,side:3.71,turn:74,act:'mend',sitting:true,hat:'bare'},
  {id:'relief',meeting:'shoe',x:925,side:4.12,turn:56,act:'laugh',hat:'forage'},
  {id:'arrival',meeting:'town',x:conversations.descent.x,side:conversations.descent.side,turn:97,act:'wait',hat:'bare',sitting:true,lift:.664},
  // At the descent the wagons stand several abreast. Clothes and
  // individuals are reconstructed, no photographed wound or body.
  {id:'neighbour',meeting:'town',x:1033.27,side:4.28,turn:32,act:'listen',sitting:true,lift:.643,hat:'bare',age:37},
  {id:'wrapped',meeting:'town',x:1045.17,side:1.48,turn:48,act:'doze',sitting:true,lift:.664,hat:'bare',age:21},
  {id:'helping',meeting:'town',x:1044.93,side:2.11,turn:3,act:'wait',hat:'forage',age:48},
  {id:'worn',meeting:'town',x:1047.52,side:4.47,turn:7,act:'listen',hat:'bare',sitting:true,lift:.61,age:31},
  {id:'turning',meeting:'town',x:1051.7,side:4.07,turn:129,act:'listen',hat:'forage'},
  {id:'tired',meeting:'town',x:1051.39,side:-1.29,turn:93,act:'doze',sitting:true,lift:.56,hat:'forage',age:35},
  {id:'waiting',meeting:'town',x:1059.26,side:.45,turn:57,act:'listen',hat:'bare',sitting:true,lift:.57,age:19},
  {id:'bending',meeting:'town',x:1055.22,side:3.79,turn:-74,act:'mend',hat:'bare',age:26},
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
  const civilian:Figure['palette']=[0x744033,0xa38b67,0xa97748];
  return {...base,space:'field',pose:p.sitting?'sit':'stand',at:[0,0],
    wears:{kit:'off',hat:p.hat},turn:p.turn,years:a?.years??p.age??34,height:a?.height??(woman?1.59:1.742),
    palette:woman?civilian:p.officer?undefined:[0x26382e,0xa7987c,0xaf864a],
    does:[{act:p.act,note}], note};
}
const aim=(at:V3,curl=.43):Arm=>hang({at,free:true,curl,fingers:[.04,-.46,-.9],palm:[-1,.01,-.1]});
const wave=(a:number,b:number,t:number)=>ease(a,a+.58,t)*(1-ease(b-.76,b,t));

// Work on the shared skeleton after its breathing / looking poses. The
// model, skin, IK, cloth and eye movements all come from the room kit.
function posture(p:Spec,s:number,b:Bones,t:number,j:Journey,rows:Float32Array,board:T.Matrix4) {
  const visit=p.meeting==='town'||p.meeting==='water'?1:j.ride.encounters.visits[p.meeting].count;
  const again=visit>1?Math.sin(visit*1.89+.31*p.x):0;
  const lead=(side:-1|1,arm:Arm,k=1)=>led(b,side,arm,k,s,p.meeting==='water'?SHOULDER.woman:SHOULDER.man);
  const h=j.ride, watch=ease(28,6,Math.abs(h.x-p.x));
  const look=Math.atan2(p.x-h.x,centre(p.x)+p.side-h.z)-T.MathUtils.degToRad(p.turn);
  const glance=(f:number)=>{b.q[2]=qmul(turnY(f*T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.94,.94)),qmul(turnX(.17*f),b.q[2]))};
  switch(p.meeting) {
    case 'aside': {
      // Turn one shoulder out of the way, lift a warning hand and take
      // a little weight on the rear foot as the rider goes by.
      const hand=wave(.24,4.69,t), lean=wave(1.06,4.12,t);
      const side=again>0?-1:1;
      b.q[1]=qmul(turnZ(-.096*lean),qmul(turnY(-.21*hand),b.q[1]));
      b.t[2][0]+=.038*lean;
      b.t[14][2]+=.083;b.t[13][2]+=.032;
      lead(side===1?-1:1,hang({at:[.116,1.075+.041*lean,-.164],free:true,
        fingers:[-.6,-.57,-.33],palm:[-.32,.29,.9],curl:.49}));
      lead(side,hang({at:[.315+.187*lean,1.234+.074*Math.sin(t*2),-.246],free:true,
        palm:[.12,.22,-.93],fingers:[.91,.28,.07],curl:.16}),hand);
      break;
    }
    case 'prayer': {
      // Step clear, acknowledge the approaching rider, then uncover.
      // When he draws level, the gaze leaves the hand and follows him.
      const reach=wave(2.69,11.56,t),off=wave(3.36,10.84,t);
      const stoop=.128+.045*Math.sin(1.92*t)+.053*wave(1.17,4.23,t);
      b.q[1]=qmul(turnX(-stoop),b.q[1]);
      b.t[2][2]-=.393*stoop;b.t[2][1]-=.021-.009*Math.sin(t*1.82);
      lead(1,aim([.245,.91+.027*Math.cos(2.7*t),-.074],.37),reach);
      const lift=4*off*(1-off), follow=wave(4.97,10.32,t);
      glance(.69*wave(.36,3.68,t)+follow);
      b.q[2]=qmul(turnX(.195*follow),b.q[2]);
      b.q[1]=qmul(turnY(-.32*follow+.18*wave(1.04,3.8,t)),b.q[1]);
      b.q[2]=qmul(turnX(-.231*wave(4.31,6.15,t)-.12*wave(7.57,8.91,t)),b.q[2]);
      lead(-1,TO_CAP.right!,reach);
      lead(-1,aim([.321+.024*Math.sin(t*2),.929+.024*Math.sin(t*1.51),-.189],.82),off);
      if(off>0) {
        lead(-1,aim([.354,1.861,-.19],.77),lift*.72);
        const q=new T.Quaternion().fromArray(b.q[2]);
        const hat=new T.Vector3(0,.277*s,0).applyQuaternion(q).add(new T.Vector3(...b.t[2]));
        const wrist=new T.Vector3(...b.t[5]).add(new T.Vector3(-.047,-.136,-.127));
        hat.lerp(wrist,ease(0,.42,off));
        hat.y+=lift*.049;
        q.slerp(new T.Quaternion().setFromEuler(new T.Euler(.09*Math.sin(t*1.5),0,-.53)),off);
        hat.sub(new T.Vector3(0,1.727*s,0).applyQuaternion(q));
        rows[12*BONES+7]=1;
        q.toArray(rows,12*BONES+8);hat.toArray(rows,12*BONES+12);
      }
      const a=wave(4.07,7.38,t);
      if (a>0) {
        const place=new T.Vector3(.035,1.538,-.182)
          .lerp(new T.Vector3(.04,1.126,-.233),ease(4.83,5.36,t))
          .lerp(new T.Vector3(.19,1.342,-.208),ease(5.45,5.92,t))
          .lerp(new T.Vector3(-.114,1.333,-.203),ease(6.02,6.56,t));
        lead(1,hang({at:place.toArray(),free:true,fingers:[-.19,.87,.42],palm:[-.14,0,1],curl:.38+.25*a}),a);
      }
      break;
    }
    case 'friends': {
      const hand=p.id==='nearest'?1:-1;
      lead(hand,aim([.323,1.011,.214],.88)); break;
    }
    case 'drummer':
      b.q[2]=qmul(turnX(-.34+.055*Math.sin(t*1.29+again)),b.q[2]);break;
    case 'bridge': {
      const recognise=wave(.18,9.12,t);
      const order=wave(2.45,7.43,t), sweep=ease(2.53,3.82,t)-ease(4.33,5.09,t)+ease(5.16,6.45,t);
      b.q[2]=qmul(turnX(-.058*(1-recognise)),b.q[2]);
      lead(-1,hang({at:[.141,1.075+.018*Math.sin(2.03*t),-.183],free:true,
        fingers:[-.83,-.22,-.14],palm:[-.25,.5,.81],curl:.45}),recognise);
      b.q[1]=qmul(turnY((.19-.4*sweep)*order),b.q[1]);
      b.q[2]=qmul(turnY(-.38*wave(2.58,4.24,t)),b.q[2]);
      lead(1,hang({at:[.28+.376*sweep,1.49+.238*Math.sin(sweep*3.14)-.197*sweep,-.244],
        free:true,fingers:[.84,.42-.61*sweep,-.41],palm:[.06,.18,-.95],curl:.12+.17*(1-sweep)}),order);
      rows[12*BONES+15]=wave(3.02,5.35,t)*(.7+.27*Math.sin(14.2*t));
      break;
    }
    case 'hail': {
      glance(watch);
      const since=h.elapsed-h.encounters.replyAt;
      const answered=h.encounters.replyAt>=0;
      const reply=answered?wave(.16,2.6,since):0;
      const silence=h.encounters.silent?wave(7.57,10.24,t):0;
      const held=wave(.77,4.1,t);
      lead(-1,hang({at:[.212,.941,-.132],free:true,fingers:[.43,-.95,-.28],
        palm:[.12,-.11,1],curl:.37}),watch);
      if(answered) {
        const space=h.encounters.urgent;
        lead(-1,aim([space?.56:.318,space?1.34:1.096,-.26],.25),reply);
        b.q[1]=qmul(turnY(-reply*(space?.46:.17)),b.q[1]);
        b.q[2]=qmul(turnX(-.29*reply*Math.sin(Math.min(3.14,since*3))),b.q[2]);
      } else {
        b.q[2]=qmul(turnY(-.61*silence),b.q[2]);
        lead(-1,hang({at:[.39,1.11,-.321],free:true,palm:[0,1,0],fingers:[.41,0,-.88],curl:.13}),silence);
      }
      lead(1,hang({at:[.153,1.438,-.18],palm:[-1,0,.08],fingers:[-.35,.69,-.71],curl:.18}),held);
      rows[12*BONES+15]=wave(1.34,3.11,t)*(.45+.41*Math.sin(18*t));
      b.q[2]=qmul(turnX((h.encounters.answered?-.31:.079)*wave(4,5.55,t)),b.q[2]);
      break;
    }
    case 'water':{
      const since=h.elapsed-h.water.returned;
      const speaking=h.encounters.dialogue.waterView;
      const reply=Math.max(speaking,h.water.served&&h.water.returned>=0?wave(1.09,4.78,since):0);
      const listen=wave(1.7,4.54,t%17), tie=t%5.7;
      const pull=wave(.73,2.68,tie)*(1-reply*.74);
      const bend=.19+.076*pull-.127*reply;
      b.q[2]=qmul(turnX(-.45+.49*reply+.33*listen),b.q[2]);
      b.q[1]=qmul(turnX(-bend),b.q[1]);
      b.t[2][2]-=.42*bend;
      b.t[2][1]-=.064*bend;
      const away=h.water.returned>=0?ease(2.68,4.64,since)*(1-speaking):0;
      const sway=.047*Math.sin(2.07*t)+.069*pull;
      b.q[2]=qmul(turnY(.48*listen-.31*reply-.78*away),b.q[2]);
      b.q[1]=qmul(turnY(sway-.31*ease(3.41,5.1,since)*away),b.q[1]);
      b.t[2][0]+=.016*Math.sin(2.13*t)-.044*away;
      b.t[2][1]+=.007*Math.cos(3.14*t);
      for (const hand of [-1,1] as const) {
        // The left hand anchors the knot. The other takes up the slack
        // before pulling. A brief release lets her catch the next turn.
        const left=hand<0;
        const draw=wave(left?.67:.94,left?2.87:2.54,tie)*(1-.67*reply);
        const catchEnd=wave(left?3.54:2.76,left?5.54:4.65,tie);
        const twist=Math.sin(3.6*tie+.93*hand)*catchEnd;
        const at:V3=[.097+(left?.051:.118)*draw-.018*catchEnd,
          1.011+.061*draw-.034*hand+.029*twist,-.358+.047*draw-.032*twist];
        const curl=.79+.14*draw-.15*catchEnd;
        lead(hand,hang({at,free:true,curl,palm:[-1,.06+.21*twist,.16],fingers:[-.32,-.58,-.75]}));
      }
      rows[12*BONES+15]=reply*(1-speaking)*(.31+.24*Math.sin(t*17.2));
      break;
    }
    case 'push': {
      const near=p.id==='nearWheel';
      const beat=t-(near?0:.31);
      const effort=wave(.69,2.89,beat)+wave(3.09,4.9,beat)+wave(4.93,6.78,beat);
      const slip=near?ease(5.74,6.17,t)*(1-ease(6.28,7.21,t)):0;
      const laugh=near?0:wave(6.03,8.72,t);
      const brace=.29+.94*effort-.28*wave(6.92,9.51,t);
      const turn=near?wave(3.87,5.88,t):wave(5.06,8.58,t);
      const bow=(near?.302:.261)*brace+.237*slip-.076*turn+.084;
      // Pitch and yaw are applied about the waist. Carry the collar
      // and the base of the neck through exactly the same arc.
      const previous=turned(b.q[1],[0,.43*s,0]);
      b.q[1]=qmul(turnY(turn*(near?.52:.464)),qmul(turnX(-bow),b.q[1]));
      const neck=turned(b.q[1],[0,.43*s,0]);
      for(let i=0;i<3;i++)b.t[2][i]+=neck[i]-previous[i];
      b.q[2]=qmul(turnY(near?.23:-.074),qmul(turnX(-.23-.12*slip+.056*laugh*Math.sin(t*12.8)),b.q[2]));
      b.t[2][1]-=.009*effort*Math.sin(8.3*beat+again);
      if(near){
        for (const i of [0,1,2,9,12])b.t[i][1]-=.149*slip;
        b.t[14][2]+=.33*slip;
        b.t[13][2]-=.071*slip;
        b.t[10][2]-=.159*slip;
      }
      rows[12*BONES+15]=laugh*(.56+.39*Math.sin(t*12.8));
      // Follow the actual board as it rolls out of the rut. The heel
      // of the palm rests on its rear face; the fingers curl over the edge.
      const normal=new T.Vector3(0,0,-1).transformDirection(board);
      const wrist=new T.Vector3();
      for (const side of [-1,1] as const) {
        const lower=wave(near?6.13:6.56,9.6,t)*(side===1?.93:.64);
        const across=(near?-.287:.261)+side*.124;
        const level=.982+(near?.016:-.014)*side-.043*slip;
        wrist.set(across,level,1.113+.0255+.016*s).applyMatrix4(board).multiplyScalar(1/s);
        lead(side,hang({at:[side*wrist.x,wrist.y,wrist.z],free:true,
          palm:[side*normal.x,normal.y,normal.z],fingers:[.012,1,.023],curl:.27}));
        lead(side,aim([.245,.844,-.103],.34),lower);
      }
      break;
    }
    case 'shoe':
      if(!p.sitting) {
        glance(watch*.85);
        b.q[2]=qmul(turnX(.14*wave(4,7,t)),b.q[2]);
      }
      break;
    case 'town': {
      if(p.id==='wrapped'||p.id==='worn'||p.id==='splint'){
        const tilt=.19+.06*Math.sin(t*.72+p.x);
        b.q[2]=qmul(turnX(-tilt),b.q[2]);
        b.t[2][2]-=.038;
        const worn=p.id==='worn';
        lead(1,aim([worn?.024:-.095,worn?.627:.728,-.253],.54));
        lead(-1,worn?aim([.172,.594,-.373],.39):aim([.117,.787,-.214],.63));
        if(worn)glance(.5*watch);
      }
      if(p.id==='helping'){
        const arrive=ease(1022,1027,h.x);
        const take=ease(1.98,2.71,h.delivery), keep=ease(4.17,5.41,h.delivery);
        const bend=(.193+.121*Math.sin(t*1.41))*(1-arrive)+.034*arrive;
        b.q[2]=qmul(turnX((.57*arrive+.104*take)*(1-keep)),b.q[2]);
        b.q[1]=qmul(turnY(.18*take*(1-keep)),b.q[1]);
        b.q[1]=qmul(turnX(-bend),b.q[1]);b.q[2]=qmul(turnX(-.39),b.q[2]);
        b.t[2][2]-=.418*bend;
        lead(-1,aim([.111,1.173+.17*bend,-.529],.61));
        lead(1,aim([.176,1.068+.07*bend,-.412],.49));
        lead(1,aim([.24,.884+.072*Math.sin(3*t),-.13]),arrive);
        const grip=ease(3.21,3.83,h.delivery);
        lead(-1,hang({at:[.156,1.08+.04*Math.sin(t*2),-.197],free:true,curl:.31}),arrive);
        // The first palm goes under the fold. The thumb can close over
        // it while the four fingers remain under the paper. Both hands
        // breathe together once the second has taken the opposite edge.
        const settle=.012*Math.sin(2.2*h.delivery);
        // Finish lifting once the courier has started to release his
        // corner. Otherwise the two fingertips cross the folded paper.
        const lift=ease(2.85,3.56,h.delivery);
        lead(-1,hang({at:[.112,1.453+.132*lift,-.492],palm:[-.37+.16*grip,1,0],fingers:[.04,-.142,-1],free:true,curl:.196-.166*grip}),take);
        lead(-1,hang({at:[.091,1.161+settle,-.23],palm:[-.414,.96,-.232],fingers:[-.21,-.692,-1],free:true,curl:.043}),keep);
        const under=ease(3.91,5.54,h.delivery);
        lead(1,hang({at:[.054,1.138+settle-.068*Math.sin(Math.PI*under),-.224],
          palm:[-.02,.96,-.232],fingers:[-.13,-.646,-1],free:true,curl:.038*ease(5.31,5.88,h.delivery)}),under);
      }
      if(p.id==='turning')glance(.71*watch);
      if(p.id==='arrival'){
        lead(1,aim([.03,.706,-.229],.68));
        lead(-1,aim([.062,.636,-.255],.51));
        b.q[2]=qmul(turnX(-.179+.051*Math.sin(t*1.12)),b.q[2]);
      }
      break;
    }
  }
}

export function roadfolk(scene:T.Scene, camera:T.PerspectiveCamera,u:Air) {
  const field:OutOfDoors={uniforms:u, heightAt:()=>0,pars:atmosphere,
    main:`float k=.72+.105*n.y+.24*max(0.,dot(n,sun()));
      vec3 velvet=mix(base*.81,pow(max(outgoingLight,vec3(.001)),vec3(.455)),.66);
      float edge=pow(1.-abs(clamp(dot(n,normalize(cameraPosition-w)),-1.,1.)),3.);
      velvet+=vec3(.43,.233,.078)*edge*smoothstep(-.2,.69,dot(n,sun()));
      paint(air(velvet*k,w));`};
  const props=roadProps(scene,u), palm=new T.Vector3(), hand=new T.Quaternion();
  const board=new T.Matrix4(), actor=new T.Matrix4();
  const view=new T.Frustum(),projection=new T.Matrix4(),bound=new T.Sphere();
  const actors=people.map(p=>{
    const f=figure(p), s=f.height!/1.7;
    const human=buildPeople([f],{year:1812,field})!;
    human.fineNow();
    const gaze=expression(human.mesh,p.id,s);
    if(p.id==='helping'){
      // The paper rests across neighbouring fingers. Keep the thumb on
      // the near face and draw the fingertips closer, to the same fold.
      const {position,aSkin}=human.mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const code=aSkin.getX(i);
        if((code>>8)!==KIND.finger)continue;
        const h=.828-position.getY(i)/s;
        const z=position.getZ(i)/s;
        const pad=ease(.068,.138,h);
        position.setZ(i,s*(z-.21*pad*(z+.007)));
      }
    }
    if (p.meeting==='water') {
      // On the local dress only. Keep the shared face, kerchief and
      // moving sleeves. Pale linen shows at the sleeves and apron.
      const g=human.mesh.geometry, rest=g.attributes.position, dye=g.attributes.color;
      const colour=new T.Color();
      for(let i=0;i<rest.count;i++){
        const y=rest.getY(i), x=Math.abs(rest.getX(i)), z=rest.getZ(i);
        // Gather the last fold of the linen sleeve to the wrist.
        const arm=g.attributes.aSkin.getX(i)&15;
        const sleeve=arm===4||arm===7||arm===3||arm===6;
        if (sleeve&&y<.937*s){
          const snug=ease(.937,.835,y/s),w=SHOULDER.woman+.045;
          rest.setX(i,rest.getX(i)-Math.sign(rest.getX(i))*(x-s*w)*.26*snug);
          rest.setZ(i,z-(z+.005*s)*.21*snug);
        }
        // Broaden the bend over the two neighbouring rings. The cloth
        // needs some extra ease outside the elbow as the hands draw in.
        if(sleeve&&Math.abs(y/s-1.085)<.104){
          const skin=g.attributes.aSkin, upper=arm>=6?6:3;
          const h=1.085-y/s, extra=.13*Math.exp(-((h/.048)**2));
          skin.setX(i,(skin.getX(i)&~255)+upper+16*(upper+1));
          skin.setY(i,ease(-.104,.104,h));
          rest.setX(i,rest.getX(i)+Math.sign(rest.getX(i))*(x-s*(SHOULDER.woman+.035))*extra);
          rest.setZ(i,z+(z-.01*s)*extra);
        }
        if(y>1.46 || dye.getX(i)<.05 || dye.getY(i)>.57*dye.getX(i)) continue;
        const apron=y<.942&&y>.192&&z<0&&x<.12+.115*(.94-y);
        if(apron || (x>.165&&y>.78)) {
          colour.setHex(apron?0x967758:0xb49e7d);
          const hem=y<.24&&Math.sin(y*305)>0;
          colour.multiplyScalar((hem?.46:1)*(.83+.16*Math.sin(x*94+z*11)));
          dye.setXYZ(i,colour.r,colour.g,colour.b);
        }
      }
    }
    const mesh=human.mesh, far=mesh.children[0] as T.Mesh, shade=mesh.children[1];
    let rows:Float32Array|undefined;
    for(const layer of [mesh,far]) {
      const near=layer===mesh;
      const mat=layer.material as T.MeshStandardMaterial;
      const bind=mat.onBeforeCompile.bind(mat);
      mat.customProgramCacheKey=()=>near?'courier-road-near':'courier-road-far';
      mat.onBeforeCompile=(shader,renderer)=>{
        bind(shader,renderer);
        rows=shader.uniforms.uBones.value.image.data;
        // The same screen-space pattern on either side of each transition.
        // Every pixel is assigned to just one model, including on a seek.
        shader.vertexShader=shader.vertexShader
          .replace('vCamNear < 9.0','vCamNear < 9.4')
          .replace('vCamNear >= 9.0','vCamNear >= 8.6');
        shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',/* glsl */`
          #include <clipping_planes_fragment>
          float stipple=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if (stipple ${near?'<':'>='} smoothstep(8.6,9.4,vCamNear)) discard;
        `);
        if(!near)return;
        shader.uniforms.glance=gaze;
        shader.uniforms.eyeCentre={value:gaze.pivot};
        const eye='if (kind == '+KIND.lid+') { p.y = mix(';
        shader.vertexShader='uniform vec2 glance; uniform vec4 eyeCentre; varying float headDetail;\n'+shader.vertexShader
          .replace('aFace < .5 ||','aFace < .5 || (vCamNear > 6.2 && vCamNear < 7.3) ||')
          .replace('#include <begin_vertex>','#include <begin_vertex>\nheadDetail=aFace;')
          .replace(eye,/* glsl */`
            if(kind==${KIND.lid}){
              vec3 pivot=vec3(sign(p.x)*eyeCentre.x,eyeCentre.yz);
              vec2 sn=clamp(glance*skin.y*eyeCentre.w,vec2(-.22),vec2(.22));
              vec2 cs=sqrt(1.-sn*sn);
              p-=pivot;
              p.xz=mat2(cs.x,sn.x,-sn.x,cs.x)*p.xz;
              p.yz=mat2(cs.y,sn.y,-sn.y,cs.y)*p.yz;
              p+=pivot;
              p.y=mix(`);
        shader.fragmentShader='varying float headDetail;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',/* glsl */`
            if(headDetail>.5 && ((headDetail>1.5)==(stipple<smoothstep(6.2,7.3,vCamNear)))) discard;
            #include <color_fragment>
          `);
      };
    }
    scene.add(mesh);
    // Frustum culling and the distance gate happen before skinning.
    // Warm both meshes and the face during the 1-pixel preparation pass.
    mesh.position.set(p.x,surfaceHeight(p.x,centre(p.x)+p.side)+(p.lift??0),centre(p.x)+p.side);
    // A sling follows the forearm of the seated man. The cloth crosses
    // under his wrist and returns over the far shoulder.
    const injured=p.id==='wrapped'||p.id==='splint'||p.id==='worn';
    const sling=injured?new T.Mesh(new T.PlaneGeometry(1,1,8,16),
      new T.MeshStandardMaterial({side:T.DoubleSide,color:p.id==='wrapped'?0xc3b49a:0xa6987d,roughness:1})):null;
    if(sling){sling.frustumCulled=false;mesh.add(sling)}
    const bones:Bones={q:[],t:[],curl:[0,0]};
    for (let i=0;i<BONES;i++) {bones.q.push([0,0,0,1]);bones.t.push([0,0,0])}
    return {human,p,update(j:Journey,time:number,warm:boolean) {
      const r=j.ride, x=camera.position.x, gap=Math.abs(p.x-x);
      mesh.visible=warm || gap<46;
      if (!mesh.visible) return;
      const at=p.meeting==='water'||p.meeting==='town'?null:r.encounters.visits[p.meeting];
      const t=at?at.time:p.meeting==='water'?r.elapsed-r.water.arrived:time;
      const edge=p.meeting==='prayer';
      const offset=p.meeting==='aside'?1.59*ease(.88,2.87,t):edge?-1.08*(1-ease(.81,2.41,t)):0;
      const dx=p.meeting==='friends'?5.4*ease(.2,10.2,t):p.meeting==='push'?wheelTravel(t)*(p.id==='nearWheel'?.79:.93):0;
      const coming=p.id==='helping'?ease(1023,1038.5,r.x):0;
      const xx=p.x+dx+coming*(receiving[0]-p.x);
      const z=centre(xx)+p.side+offset+(p.id==='helping'?(receiving[1]-p.side)*ease(1021,1027,r.x):0);
      if(p.id==='helping')mesh.rotation.y=1.33*ease(0,.16,coming)*(1-ease(.74,1,coming))-.045*coming;
      mesh.position.set(xx,surfaceHeight(xx,z)+(p.lift??0),z);
      bound.center.copy(mesh.position);bound.center.y+=1.06;bound.radius=1.61;
      if(!warm&&!view.intersectsSphere(bound)){
        mesh.visible=false;
        if (p.id==='nearest')props.carry(mesh.position);
        return;
      }
      mesh.updateMatrixWorld();
      const d=Math.hypot(x-xx,camera.position.z-z);
      const close=warm||d<9.4;
      mesh.layers.mask=close?1:0;
      far.visible=warm||d>=8.6;
      shade.visible=warm || d<15;
      human.update(time+p.x*.72,'field',spaces);
      if (warm) for(const child of mesh.children) child.visible=true;
      if (!rows) return;
      // Use the current eye for the prepared head, including on a seek.
      // The default room selector remembers the previous render camera.
      const face=mesh.children[2]?.name==='Лицо вблизи'?mesh.children[2]:undefined;
      if (face) {
        face.visible=warm||d<7.3;
        const scale=12*BONES+1;
        rows[scale]=Math.abs(rows[scale])*(face.visible?-1:1);
      }
      for (let i=0;i<BONES;i++) {
        for (let k=0;k<4;k++) bones.q[i][k]=rows[12*i+k];
        for (let k=0;k<3;k++) bones.t[i][k]=rows[12*i+k+4];
      }
      bones.curl[0]=rows[12*BONES+2];bones.curl[1]=rows[12*BONES+3];
      if(p.meeting==='push') {
        props.stuck.updateMatrixWorld();
        actor.makeRotationY(T.MathUtils.degToRad(p.turn)).premultiply(mesh.matrixWorld);
        board.copy(actor).invert().multiply(props.stuck.matrixWorld);
      }
      posture(p,s,bones,t,j,rows,board);
      // Catch the rider's eye, then turn back to the work. The raised
      // chin, moving pupil and blink have independent rhythms. Let the
      // second man at the wagon look up only after his partner slips.
      const nearWheel=p.id==='nearWheel';
      const since=r.elapsed-r.water.returned;
      const reply=r.water.served&&r.water.returned>=0;
      const conversation=r.encounters.dialogue;
      const speaking=conversation.current?.actor===p.id;
      const attention=speaking?conversation.attention:p.id==='path'?wave(.49,4.47,t)
        :p.meeting==='hail'?ease(12,4,d)
        :p.id==='clear'?wave(.23,2.93,t)+wave(4.57,7.38,t)
        :p.meeting==='water'&&reply?wave(.67,3.66,since)
        :nearWheel?wave(3.78,5.78,t)
        :p.id==='farWheel'?wave(5.19,8.32,t)
        :p.id==='helping'?coming*(1-ease(2.91,4.51,r.delivery)):0;
      const clock=p.id==='helping'?r.delivery:t;
      const beat=p.id==='old'?3.85:nearWheel?4.29:p.id==='helping'?1.86:p.meeting==='water'?1.37:3.33;
      if(speaking||p.id==='path'||p.id==='clear'||p.meeting==='hail'||p.id==='old'||p.meeting==='push'||p.meeting==='water'||p.id==='helping'){
        const a=Math.atan2(xx-x,z-camera.position.z)-mesh.rotation.y-T.MathUtils.degToRad(p.turn);
        const yaw=Math.atan2(Math.sin(a),Math.cos(a));
        const pitch=Math.atan2(camera.position.y-mesh.position.y-1.568*s,Math.max(.36,d));
        const target=attention*(1-ease(2.29,2.99,Math.abs(yaw)));
        if(target>0){
          const limit=p.meeting==='push'?1.56:1.112;
          const sweep=T.MathUtils.clamp(.91*yaw,-limit,limit);
          const chin=T.MathUtils.clamp(pitch*.91+.056,-.216,.653);
          const roll=.033*Math.sin(1.3*clock+p.x);
          bones.q[2]=between(bones.q[2],qmul(turnY(sweep),qmul(turnX(chin),turnZ(roll))),target);
        }
        if(speaking&&attention){
          // A small nod on the reply. Keep the hands at the cap or the
          // woman's bundle and move only the head and lower lip.
          const u=conversation.age;
          const nod=wave(2.07,3.46,u)*Math.sin(6.43*(u-2.11));
          bones.q[2]=qmul(turnX(.065*nod),bones.q[2]);
          rows[12*BONES+15]=conversation.mouth*(p.meeting==='water'?.71:1);
        }
        const old=p.id==='old'&&!speaking?wave(4.52,9.92,t):0;
        rows[12*BONES]=blink(clock,beat);
        gaze.value.set(.0008*Math.sin(clock*1.59+p.x)-.00135*old-.0012*target*yaw,
          -.00118+.00309*old+.00212*target);
      }
      if(p.id==='helping'){
        const f=coming*4.56;
        for(const i of [9,12]){
          const a=2*Math.PI*f+(i===9?0:Math.PI);
          const k=ease(0,.12,coming)*(1-ease(.84,1,coming));
          bones.t[i+2][2]-=.225*Math.sin(a)*k;
          bones.t[i+2][1]+=.102*Math.max(0,Math.cos(a))*k;
          bones.t[i+1][2]-=.117*Math.sin(a)*k;
        }
        hand.fromArray(bones.q[5]);
        palm.set(.03*s,-.08*s,0).applyQuaternion(hand);
        const v=bones.t[5];
        palm.x+=v[0];palm.y+=v[1];palm.z+=v[2];
        palm.applyAxisAngle(up,T.MathUtils.degToRad(p.turn)).applyMatrix4(mesh.matrixWorld);
      }
      if (p.meeting==='water')props.tie(mesh.position,bones,p.turn,s);
      if(p.meeting==='push'){
        for(const i of [9,12]){
          const shift=dx/.42+(i===9?0:.5),f=shift-Math.floor(shift);
          bones.t[i+2][1]+=.07*Math.max(0,Math.sin(f*6.28));
          bones.t[i+2][2]-=.135*Math.sin(f*6.28);
        }
      }
      if (offset || dx && p.meeting==='friends') {
        const a=offset ? offset*6.14 : dx*5.69;
        const k=edge?wave(.65,2.57,t):offset?wave(.78,2.93,t):wave(.2,10.35,t);
        for (const i of [9,12]) {
          const step=k*Math.sin(a+(i===9?0:Math.PI));
          for (const m of [i+1,i+2]) {
            bones.t[m][2]-=step*(m===i+1?.117:.22)*(edge?-.73:1);
            bones.t[m][1]+=.063*Math.max(0,step);
            if(offset) bones.t[m][0]-=step*.134;
          }
        }
      }
      if (p.id==='nearest') props.carry(mesh.position);
      if(sling){
        const a=sling.geometry.attributes.position;
        const left=bones.t[3], elbow=bones.t[7], wrist=bones.t[8];
        const ang=p.turn*Math.PI/180, sn=Math.sin(ang),cs=Math.cos(ang);
        for(let i=0;i<a.count;i++){
          const k=Math.floor(i/9)/16, f=(i%9)/8;
          const end=ease(.53,.98,k);
          const tip=elbow[0]*f+wrist[0]*(1-f);
          const x=T.MathUtils.lerp(left[0]+.03*f,tip,k);
          const y=T.MathUtils.lerp(left[1],elbow[1]*f+wrist[1]*(1-f)-.048,k)-.029*Math.sin(f*Math.PI)*end;
          const z=T.MathUtils.lerp(left[2]-.063,elbow[2]*f+wrist[2]*(1-f)-.047,k)-.043*Math.sin(k*Math.PI)+.006*Math.sin(f*32+k*7);
          a.setXYZ(i,cs*x+sn*z,y,cs*z-sn*x);
        }
        a.needsUpdate=true;sling.geometry.computeVertexNormals();
      }
      layOut(bones,rows,0);
    }};
  });
  return {
    palm,
    update(j:Journey,t:number,warm=false) {
      props.update(j,t,warm);
      view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for(const a of actors)a.update(j,t,warm);
    },
    dispose(){for (const a of actors) a.human.dispose()},
  };
}
