import {faceRiver,beat} from './shoal';
import type { moment } from './rite';
import * as THREE from 'three';
import { atDetail, bareFoot, hand, hairOf, head, surface, trunk, trunkAt } from '../figure';
import { smooth } from '../wind';
import { type Point, Batch, colour, solid, tau } from './batch';
import { dippedHand } from './hand';
import { faceFor } from './bathers';
import type { Walk } from './walk';
import { wetTrail } from './wetTrail';
import { footing } from './walk';

const {sin,cos}=Math;
const skin=0xc38561, shirt=0xa28c69;
const up=new THREE.Vector3(0,1,0);

// The fingers of the shared hand curl along six rings. Interpolate those
// cross-sections at arm's length, with a shallow crease at both joints and
// a nail set flush against the outside of the last phalanx.
function fingers(b:Batch,k:number,curl=k>0?.19:.24){
  hand([0,0,0],k,curl).forEach((g,i)=>{
    if(!i){
      b.add(g,skin);
      b.oval([-.006*k,-.043,-.014],[.0169,.035,.022],0xc58563);
      b.oval([-.004*k,-.068,.016],[.014,.023,.018],0xbf7c5b);
      return;
    }
    const p=g.getAttribute('position'), rows:THREE.Vector3[]=[];
    for(let j=0;j<=6;j++){
      const centre=new THREE.Vector3();
      for(let n=0;n<6;n++)centre.add(new THREE.Vector3().fromBufferAttribute(p,j*6+n));
      rows.push(centre.divideScalar(6));
    }
    g.dispose();
    const path=new THREE.CatmullRomCurve3(rows),axis=new THREE.Vector3(0,0,k);
    const radius=[0,.0091,.0094,.0089,.0081,.0111][i]!;
    const bump=(v:number,c:number)=>Math.exp(-((v-c)**2)/.0023);
    function frame(v:number){
      const point=path.getPoint(v),dir=path.getTangent(v);
      const outward=axis.clone().cross(dir).normalize(),side=dir.cross(outward);
      return {point,outward,side};
    }
    b.add(surface(12,20,(u,v)=>{
      const {point,outward,side}=frame(v), a=tau*u;
      const r=radius*(1.11-.276*v+.072*(bump(v,.44)+bump(v,.76)))*Math.sqrt(1-smooth(.87,1,v)**2);
      return point.addScaledVector(outward,r*cos(a)).addScaledVector(side,r*sin(a)).toArray();
    },(u,v)=>.94+.09*sin(u*tau)-.148*(bump(v,.45)+bump(v,.764))+.122*v),skin);
    b.add(surface(8,7,(u,v)=>{
      const {point,outward,side}=frame(.784+.17*v);
      const w=(2*u-1)*.56*Math.sqrt(1-(2*v-1)**4);
      return point.addScaledVector(outward,radius*(.94-.33*w*w-.095*v)).addScaledVector(side,w*radius).toArray();
    },(_,v)=>.91+.22*smooth(.75,.94,v),{open:true}),0xd59b82);
  });
}

function arm(body:THREE.Group,k:number){
  const segments=Array.from({length:2},(_,i)=>{
    const b=new Batch();
    b.add(surface(14,15,(u,v)=>{
      const a=u*tau, r=(i?.053:.062)-v*(i?.016:.011)+.002*sin(4*a+v*2+k)
        +.004*sin(6*a+v*5)+.006*sin(21*v+2.6*sin(3*a)+k)*smooth(.44,.93,i?1-v:v);
      return [cos(a)*r,v,sin(a)*r];
    },(u,v)=>.91+.092*sin(u*25+v*2)),shirt);
    if(i){
      b.rod([0,.89,0],[0,.995,0],.044,.042,0x6a3925,14);
      b.rod([0,.926,0],[0,.947,0],.045,.044,0xd4b78f,14);
    }
    return solid(body,b.geometry(),'Льняной рукав');
  });
  const b=new Batch();
  fingers(b,k);
  const palm=solid(body,b.geometry(),'Ладонь');
  // Each phalanx has matching sections on the open and curled hand.
  // Interpolate only while picking up or releasing the cloth.
  const closing=new Batch();fingers(closing,k,.765);
  const closed=closing.geometry();
  const gripShape=['position','normal'].map(key=>{
    const a=palm.geometry.getAttribute(key),start=a.array.slice(),stop=closed.getAttribute(key).array;
    if(start.length!==stop.length)throw Error('Finger counts differ');
    return (q:number)=>{
      for(let i=0;i<start.length;i++)a.array[i]=start[i]!+q*(stop[i]!-start[i]!);
      a.needsUpdate=true;
    };
  });
  closed.dispose();
  let previousGrip=0;
  const moist=dippedHand(body,palm,segments[1]!);
  const elbowBatch=new Batch();
  elbowBatch.oval([0,0,0],[.059,.06,.061],shirt);
  const elbow=solid(body,elbowBatch.geometry(),'Локоть');
  const across=new THREE.Vector3(k*.34,-.81,-.48).normalize();
  const wrist=new THREE.Vector3(k*.54,-.118,.81).projectOnPlane(across).normalize();
  const cupped=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    across,wrist,across.clone().cross(wrist)));
  // Fingers go underneath the swaddling, curving back up beyond the wrist.
  const under=new THREE.Vector3(.17,-.85*k,.53*k).normalize();
  const along=new THREE.Vector3(.15*k,.53,.85).projectOnPlane(under).normalize();
  const support=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    under,along,under.clone().cross(along)));
  function fit(i:number,a:THREE.Vector3,b:THREE.Vector3){
    const mesh=segments[i]!, axis=b.clone().sub(a);
    mesh.position.copy(a);
    mesh.scale.y=axis.length();
    mesh.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  return (swing:number,near:boolean,reach:number,grip:number,wrap:number,cold:number,bend:number,wet:number,guide:number,damp:number,drawBack:number,dive:number,pin?:THREE.Vector3,rub=0,crown?:THREE.Vector3,stroke=0)=>{
    const point=new THREE.Vector3(.179*k,1.35,0);
    const joint=new THREE.Vector3(.224*k,1.095,-.046+swing*.118);
    const end=new THREE.Vector3(.214*k,.864,-.137+swing*.207);
    if(near){
      const show=Math.max(reach,grip,bend,wet,guide);
      joint.lerp(new THREE.Vector3(.27*k,1.19,-.204+swing*.055),show);
      end.lerp(new THREE.Vector3(.244*k,1.284+swing*.061,-.435+swing*.056),show);
    }
    const lift=k===1?reach:Math.max(reach*.52,wrap);
    joint.lerp(new THREE.Vector3(.267*k,1.17,-.262),lift);
    end.lerp(new THREE.Vector3(.147*k,1.351,-.574),lift);
    // The head rests higher than the feet, at the right side of the walker.
    joint.lerp(new THREE.Vector3(.256*k,1.091,-.341),wrap);
    end.lerp(new THREE.Vector3(.12*k-.02,1.195+.041*k,-.73),wrap);
    if(grip>0)end.set(.237*k,1.32+.016*k-.419*(1-grip),-.50+.106*(1-grip));
    if(pin){
      joint.lerp(new THREE.Vector3(.255*k,1.24,pin.z*.48),grip);
      end.lerp(pin,grip);
    }
    if(dive>0){
      joint.lerp(new THREE.Vector3(k*.275,1.176,-.24),dive);
      end.lerp(new THREE.Vector3(k*(.144+.045*cos(swing)),1.327+.039*k+.027*swing,-.49-.064*k),dive);
    }
    if(crown){
      joint.lerp(new THREE.Vector3(.324,1.39+.075*stroke,crown.z*.43),stroke);
      end.lerp(crown,stroke);
    }
    const pinch=grip*(1-.62*rub)*(1-stroke);
    if(pinch!==previousGrip){
      for(const set of gripShape)set(smooth(0,.78,pinch));
      previousGrip=pinch;
    }
    joint.lerp(new THREE.Vector3(.278*k,1.066,-.19),bend+wet);
    end.lerp(new THREE.Vector3(.152*k,.61,-.404),bend);
    end.lerp(new THREE.Vector3(.151*k,k===1?.863:1.109,-.556),wet);
    if(k===1 && drawBack>0){
      joint.lerp(new THREE.Vector3(.302,1.088,-.124),drawBack);
      end.lerp(new THREE.Vector3(.091,1.328,-.464),drawBack);
    }
    if(guide>0){
      joint.lerp(new THREE.Vector3(.29*k,1.31,-.192),guide);
      end.lerp(new THREE.Vector3(.247*k,1.549,-.478),guide);
    }
    end.y+=.017*sin(29*swing+4*k)*cold;
    fit(0,point,joint);fit(1,joint,end);
    elbow.position.copy(joint);
    palm.position.copy(end);
    palm.rotation.set((near?1.22:.2)+.45*lift+.23*grip,.54*k*lift,-k*(.16+lift*.76),'YXZ');
    if(grip>0)palm.rotation.set(1.31-.31*rub,-(.11+.33*rub)*k,-(.52-.28*rub)*k);
    if(lift>0)palm.quaternion.slerp(cupped,lift*(1-cold));
    if(wrap>0)palm.quaternion.slerp(support,wrap);
    if(bend+wet>0)palm.rotation.set(.68,-.19*k,-k*.24);
    if(k===1 && drawBack>0)palm.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.22,.54,-.49)),drawBack);
    if(guide>0)palm.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(2.17,.61,-.27)),guide);
    if(guide>0 && k<0)palm.rotation.set(1.34,.34*k,-k*.76);
    if(dive>0)palm.quaternion.slerp(new THREE.Quaternion().setFromEuler(
      new THREE.Euler(1.54-.19*k,.37*k+.16*swing,-.58*k)),dive);
    if(crown){
      const resting=new THREE.Quaternion().setFromEuler(new THREE.Euler(1.44,.14,1.35,'YZX'));
      palm.quaternion.slerp(resting,stroke);
    }
    moist((k>0?damp:cold)*(1-grip));
    return palm;
  };
}

function leg(body:THREE.Group,k:number) {
  const pivot=new THREE.Group();pivot.position.set(k*.094,.86,0);body.add(pivot);
  const thigh=new Batch();
  thigh.rod([0,0,0],[0,-.412,0],.091,.061,0x5b4637,10);
  thigh.oval([0,-.403,0],[.063,.071,.063],0x584636,0,0,9);
  solid(pivot,thigh.geometry(),'Бедро');
  const knee=new THREE.Group();
  pivot.add(knee);knee.position.y=-.408;
  const shin=new THREE.Group();knee.add(shin);shin.position.y=.408;
  const b=new Batch();
  b.rod([0,-.399,0],[0,-.787,0],.064,.042,0x564739,10);
  for(let j=0;j<6;j++){
    const y=-.703+j*.041,r=.048+j*.003;
    b.rod([0,y,0],[0,y+.051,0],r,r+.003,colour(0x826449,1+.08*sin(j+k)),10);
  }
  // An articulated heel is visible when a foot turns out of the shoe.
  const ankle=new THREE.Group();shin.add(ankle);ankle.position.y=-.789;
  const foot=new Batch(true);
  bareFoot(0,k).forEach(g=>foot.add(g.scale(1.115,1.18,1.22).translate(0,-.062,0),skin));
  foot.oval([0,-.018,.028],[.035,.044,.046],skin,0,0,13);
  foot.oval([.033*k,.009,.012],[.009,.012,.013],0xba7758,0,0,10);
  foot.oval([-.031*k,.016,.006],[.008,.012,.013],0xc28562,0,0,9);
  for(const [i,x] of [-.024,-.003,.0135,.0285,.041].entries()){
    const z=[-.176,-.174,-.163,-.152,-.136][i]!;
    foot.oval([x*1.115*k,i?-.045:-.037,z],[i?.0053:.008,.0028,i?.006:.008],0xdb9e84,0,0,8);
  }
  const toes=solid(ankle,foot.geometry(),'Стопа');

  solid(shin,b.geometry(),'Нога');
  const footwear=new Batch();
  footwear.oval([0,-.803,-.055],[.064,.063,.149],0x5d3822,0,0,12);
  footwear.oval([0,-.839,-.058],[.067,.017,.156],0x402919,0,0,12);
  footwear.rod([0,-.779,0],[0,-.718,0],.065,.059,0x754932,12);
  const boot=solid(shin,footwear.geometry(),'Обувь');
  return (gait:number,bare:boolean,stoop=0,advance?:number)=>{
    pivot.position.y=.871+.168*stoop-.027*Math.abs(gait);
    pivot.rotation.x=.317*gait;
    knee.rotation.x=0;pivot.scale.y=1;
    if(stoop>0){
      const lifted=k>0?1:.37;
      pivot.rotation.x=stoop*(.29+.14*lifted);
      knee.rotation.x=stoop*.49;
      pivot.position.y=.865+.322*stoop;
      ankle.rotation.set(-.83*stoop,-k*.26,k*stoop*.34);
    }else ankle.rotation.set(0,-.086*k,0);
    if(advance!==undefined){
      const lift=Math.max(0,advance);
      const bend=.097+.87*lift*lift;
      pivot.rotation.x=.362*gait+.48*bend;
      knee.rotation.x=-bend;
      const a=pivot.rotation.x+body.rotation.x;
      const reach=.408*cos(a)+.448*cos(a-bend);
      const z=.86*sin(body.rotation.x)-.408*sin(a)-.448*sin(a-bend);
      const x=pivot.position.x;
      const angle=body.rotation.y;
      const target=footing(body.position.x+x*cos(angle)+z*sin(angle),body.position.z+z*cos(angle)-x*sin(angle));
      const length=body.position.y+.86-target-.057-.142*lift;
      pivot.position.y=.86;
      pivot.scale.y=Math.max(.81,Math.min(1.16,length/reach));
    }
    boot.visible=!bare;
    toes.visible=bare;
  };
}

function shadow(parent:THREE.Group) {
  // One articulated silhouette projected downhill onto the sampled path.
  const p:number[]=[],ix:number[]=[], uv:number[]=[];
  for(let i=0;i<=25;i++){
    const k=i*2;
    for(const sign of [-1,1]){p.push(0,0,0);uv.push(sign,i/25);}
    if(i)ix.push(k-2,k-1,k,k-1,k,k+1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;
      void main(){float f=1.-smoothstep(.67,1.,abs(v.x));f*=smoothstep(.06,.27,abs(v.x))+.96*smoothstep(.34,.5,v.y);
      gl_FragColor=vec4(.058,.052,.081,.42*min(f,1.)*(1.-smoothstep(.93,1.,v.y)));}`});
  const mesh=new THREE.Mesh(g,m);
  mesh.frustumCulled=false;mesh.name='Моя тень';parent.add(mesh);
  return (p:THREE.Vector3,gait:number,light:THREE.Vector3)=>{
    const dst=g.getAttribute('position');
    mesh.visible=p.x<.45 && light.y>.07;
    if(!mesh.visible)return;
    for(let i=0;i<=25;i++)for(const [j,k] of [-1,1].entries()){
      const v=i/25, reach=v*1.7/Math.max(.19,light.y);
      const w=(.216+.144*smooth(.4,.65,v)-.235*smooth(.78,.86,v))*k+.059*gait*(1-v);
      const x=p.x-light.x*reach+light.z*w,z=p.z-light.z*reach-light.x*w;
      dst.setXYZ(i*2+j,x,footing(x,z)+.067,z);
    }
    dst.needsUpdate=true;
  };
}

export function traveller(world:THREE.Group) {
  const body=new THREE.Group();
  body.name='Горожанин';world.add(body);
  const b=new Batch();
  b.add(trunk(.82,1.45,43,false,.016),shirt);
  b.rod([0,.661,0],[0,.97,0],.204,.167,shirt,16);
  b.rod([0,.967,0],[0,1.015,0],.175,.167,0x4f3323,18);
  b.rod([0,1.385,0],[0,1.551,0],.067,.048,skin,12);
  const shirtFront=solid(body,b.geometry(),'Рубаха');
  const h=new Batch(),{face,seed}=faceFor('resident-988',27);
  h.place(0,1.574,-.017);
  h.add(head(face,colour(skin),colour(0x513529)),0xffffff);
  hairOf('long',face,seed,{curl:.54,nape:.61,volume:.32}).forEach(g=>h.add(g,0x50372b));
  const skull=solid(body,h.geometry(),'Затылок');
  // A second surface across the shoulder seam and loose, overlapping shirt
  // panels. Only seen over the shoulder, never between the eyes and a hand.
  const linen=new Batch();
  for(const k of [-1,1]){
    linen.oval([k*.168,1.339,.002],[.088,.082,.081],colour(shirt,.93),0,.13*k,14);
  }
  linen.add(surface(54,37,(u,v)=>{
    const y=1.001+.436*v,a=tau*u;
    const folds=.006*cos(6*a+3*v)+.0037*sin(9*a-v*9)+.0047*sin((v+sin(2*a+v)*.26)*26)*(1-v);
    const [x,z]=trunkAt(y,cos(a),sin(a),(.023+folds)*smooth(1.474,1.383,y));
    return [x,y,z];
  },(u,v)=>.8+.11*cos(6*tau*u+3*v)+.066*sin(tau*9*u-9*v)+.13*v),shirt);
  linen.add(surface(54,17,(u,v)=>{
    const a=u*tau,w=.18+(.044+.012*cos(6*a+v*1.4)+.009*sin(9*a-v*4))*(1-v);
    return [cos(a)*w,.61+v*.362+.023*sin(3*a+1.7)*(1-v),sin(a)*w*(.94+.076*cos(a-v))];
  },(u,v)=>.86+.13*cos(6*u*tau+v*1.4)+.053*sin(9*u*tau-4*v)),shirt);
  linen.add(surface(45,5,(u,v)=>{
    const a=tau*u,w=.181+.014*sin(v*3.1);
    return [cos(a)*w,.962+.051*v+.013*sin(a+.6),sin(a)*w*.962];
  },(_u,v)=>.72+.19*sin(3.12*v)),0x664936);
  linen.oval([-.162,.897,.14],[.084,.101,.051],0x64402c,-.17,0,13);
  linen.oval([-.162,.941,.169],[.081,.046,.034],0x79573a,-.17,0,13);
  linen.rod([-.16,.917,.201],[-.141,.847,.178],.006,.003,0x473022);
  linen.rod([-.192,.977,.102],[-.131,.997,.16],.013,.011,0x765133);
  const reverse=solid(body,linen.geometry(),'Полотнища рубахи и поясная сумка');
  const limbs=atDetail(1,()=>[-1,1].map(k=>({k,arm:arm(body,k),leg:leg(body,k)})));
  const leftBehind=new Batch();
  for(const k of [-1,1]){
    leftBehind.oval([.49,.043,5.58+k*.091],[.148,.058,.062],0x644027,0,0,12);
    leftBehind.oval([.428,.087,5.58+k*.091],[.051,.027,.043],0x271d18);
  }
  const pair=solid(world,leftBehind.geometry(),'Снятая обувь');
  const mark=shadow(world),prints=wetTrail(world);
  const beads=new Batch();
  for(let i=0;i<6;i++)beads.oval([.011*sin(i*8),.008*i,.017*cos(i*6.8)],[.003,.007,.003],0xedede0,0,0,4);
  const drops=solid(body,beads.geometry(),'Капли с пальцев');
  const interval=(t:number,start:number,duration:number)=>smooth(start,start+.62,t)*smooth(start+duration,start+duration-.75,t);
  const spindle=new Batch();
  spindle.add(new THREE.TorusGeometry(.019,.009,9,24).rotateY(-Math.PI/2),0xab715b);
  const stone=solid(body,spindle.geometry(),'Пряслице');
  const wood=new Batch();
  wood.rod([0,.048,-.004],[.004,-.057,.014],.012,.003,0xb28253,4);
  // A ragged, split face with a little of the bark still on the reverse.
  for(let j=0;j<13;j++){
    const x=(j-6)*.0036, split=.009*sin(8*j)+.006*cos(15*j);
    const a:Point=[x,.049+split,-.012],c:Point=[.004+.62*x,-.054+.012*cos(5*j),.012];
    wood.rod(a,c,.0035,.0021,colour(j%4?0xc79559:0x996334,.87+.16*sin(j)),4);
    wood.rod([x,.041+split,.0006],[.002+.62*x,-.042,.022],.0024,.0028,0x60442b,3);
  }
  const chip=solid(body,wood.geometry(),'Щепка');
  const fabric=new Batch();
  // Pinch the same two corners between thumb and forefinger as the
  // gathered cloth sags. The lower folds open as it is lifted.
  const warp:number[]=[],weft:number[]=[];
  const hem=(u:number,v:number):Point=>{
    warp.push(u);weft.push(v);
    const t=u*2-1,gather=sin(3.14159*u),rise=(1-v)*Math.abs(t);
    return [t*(.18+.091*v+.009*sin(19*u+v*4)*v),.017-.542*v-.082*gather
      +.009*sin(21*u)*gather+.009*t,-.017-.017*rise+
      (.022*sin(u*24+v*4)+.012*cos(38*u-4*v)+.007*sin(81*u+7*v))*(1-.88*rise)+.073*v];
  };
  fabric.add(surface(73,31,hem,(u,v)=>.879+.086*sin(24*u+4*v)+.069*cos(38*u-4*v)+.019*sin(210*u),{open:true}),0xd3c2a5);
  fabric.add(surface(73,4,(u,v)=>{
    const [x,y,z]=hem(u,v*.02);return [x,y,z+.002+.003*sin(Math.PI*v)];
  },(_u,v)=>.86+.11*sin(Math.PI*v),{open:true}),0xe0c9a7);
  // Turn the selvage back around the same two corners. The rolled rim
  // follows both hands even as the warp fans out over the shoulders.
  for(const side of [-1,1]){
    fabric.add(surface(5,31,(u,v)=>{
      const [x,y,z]=hem(side<0?.009*u:1-.009*u,v);
      return [x+.003*side*sin(Math.PI*u),y,z+.003*sin(Math.PI*u)];
    },(u,v)=>.8+.21*sin(u*3.14)+.057*cos(v*71)),0xe2c9a1);
  }
  const clothSize=fabric.count;
  for(const k of [-1,1]){
    fabric.oval([.18*k,.014+k*.009,-.033],[.017,.024,.019],0xcdbda1,.42*k,0,10);
    fabric.rod([k*.18,.017+.009*k,-.034],[k*.184,.045+.009*k,-.027],.016,.011,0xd8c9a7,9);
  }
  const cloth=solid(body,fabric.geometry(),'Сухое полотно');
  cloth.position.set(0,1.45,-.527);
  // The same piece of flax changes hands. Use its own vertices from the
  // two pinched corners to the hem. Its middle passes over the head first.
  const weave=cloth.geometry.getAttribute('position'),flat=weave.clone();
  const upAxis=new THREE.Vector3(0,1,0),edge=new THREE.Vector3(),target=new THREE.Vector3();
  const covered=flat.clone();
  const colourMap=cloth.geometry.getAttribute('color'),dryTone=colourMap.clone();
  let lastTuck=0;
  // The first few centimetres rest on the shoulders. From the sleeve
  // seam down the warp hangs freely. Keep the front open at the neck.
  for(let i=0;i<flat.count;i++){
    edge.fromBufferAttribute(flat,i);
    if(i>=clothSize){
      const k=Math.sign(edge.x);
      covered.setXYZ(i,.046*k+.84*(edge.x-.18*k),-.012+.69*edge.y,.114+.68*(edge.z+.033));
      continue;
    }
    const v=weft[i]!,u=warp[i]!,a=(u*2-1)*(2.762+.168*smooth(0,.35,v));
    const yoke=smooth(0,.19,v),fold=(.007*sin(46*u-3*v)+.005*cos(79*u+sin(11*v)))*(.32+.68*yoke);
    const front=smooth(.38,1,Math.abs(u-.5)*2);
    const turn=smooth(.865,1,Math.abs(2*u-1)),curl=sin(3.1416*turn);
    const held=turn*(1-smooth(.08,.55,v));
    const width=.102+.047*yoke+.012*v;
    const tuck=.004*sin(Math.PI*u)-.008*held;
    const shoulder=.009*sin(a)**2+.018*front;
    const drop=smooth(.034,.111,Math.abs(sin(a))*.122)*(.006+.021*yoke);
    const drape=smooth(0,.52,v),ridge=.004*cos(39*u+3*v+.7*sin(27*u))+.003*sin(57*u-v*4);
    covered.setXYZ(i,(width+fold+.65*ridge)*sin(a)+.009*held*Math.sign(a),
      .049-tuck-.046*front-.036*yoke+shoulder*(1-.54*yoke)-.529*Math.max(0,v-.163)+.38*fold+.004*sin(17*u+v)+.39*ridge-drop-.008*curl,
      -(.079+.014*yoke+.011*v+fold+ridge)*cos(a)+(.034-.042*drape)*front+.03*held-.012*curl+.009*smooth(1.19,1.86,Math.abs(a)));
  }
  let bent=false,previousWrap=-1;
  const drift=new Batch();
  drift.add(surface(29,14,(u,v)=>{
    const fold=sin(13*u-4*v)+.43*sin(38*u+4*v);
    return [(.198+.031*v)*(u-.5),1.22+.011*fold+.064*v*v+.016*sin(11*v+u*3),
      -.078-.191*v-.017*fold];
  },(u,v)=>.71+.17*sin(24*u-3*v)+.092*sin(53*u+4*v),{open:true}),0x756049);
  const loose=solid(body,drift.geometry(),'Край мокрого полотна');
  const floating=loose.geometry.getAttribute('position'),rest=floating.clone();
  loose.visible=false;
  return (w:Walk,p:THREE.Vector3,yaw:number,back:boolean,sun:THREE.Vector3,clock:number,bend:number,wet:number,shot?:ReturnType<typeof moment>,stroll?:{distance:number;walking:boolean})=>{
    const cold=shot?.wet??0, step=stroll?stroll.distance*5.24:w.time*5.1;
    const gait=stroll?(stroll.walking?sin(step):0):w.movingNow?sin(step):(shot?.walking??0)*.57*sin(3.93*w.elapsed);
    const lifted=w.mode==='choice'?smooth(1.82,2.47,w.elapsed)*smooth(3.62,2.63,w.elapsed):0;
    const grip=shot?.cloth??0,dive=shot?.d??0;
    loose.visible=dive>.01;
    if(loose.visible){
      for(let i=0;i<rest.count;i++){
        const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i),tip=smooth(-.1,-.269,z);
        floating.setXYZ(i,x+.021*tip*sin(clock*4.4+z*21),y-.22*(1-dive)
          +tip*(.024*sin(19*x+clock*5.2)+.025*cos(z*41+clock*3.4)),z);
      }
      floating.needsUpdate=true;loose.geometry.computeVertexNormals();
    }
    pair.visible=w.barefoot;
    const reach=Math.max(w.gesture,wet,cold*(.26+.09*sin(4*clock)));
    body.position.copy(p);
    if(back && w.movingNow)body.position.y+=.014*cos(step*2)-.028;
    body.rotation.z=back?.032*gait:0;
    body.rotation.x=back && w.movingNow?-.079:0;
    if(bend>0) for(const limb of limbs){
      // Bring a foot up toward each hand while stooping over the ties.
      limb.leg((limb.k>0?1.96:1.34)*bend,w.barefoot,bend);
    }
    body.rotation.y=yaw;skull.visible=back;
    shirtFront.scale.z=back?1:.60;reverse.visible=true;
    reverse.scale.set(back?1:.93,1,back?1:.69);
    reverse.position.z=back?0:.012;
    shirtFront.visible=back || !bend;
    mark(p,gait,sun);
    prints(w.ending==='bank'?w.elapsed:-1);
    const wrap=shot?.child.cover??0;
    cloth.position.x=0;cloth.rotation.y=0;
    cloth.visible=grip>.01||wrap>0;cloth.scale.y=.51+.49*grip;cloth.position.y=1.315-.419*(1-grip)+.004*sin(2*clock);
    cloth.position.z=-.51+.106*(1-grip)+.004*cos(clock*2);cloth.rotation.z=.038+.016*sin(clock*3);
    if(shot && wrap>0){
      const child=shot.child;
      // Gather the hem before crossing the forehead. Only let it fall
      // when the middle has cleared the nape, then draw in the two ends.
      const up=smooth(0,.31,wrap),across=smooth(.29,.66,wrap),down=smooth(.66,1,wrap);
      const raised=up-down;
      target.set(child.x-child.lean,child.bed+.942+child.sink+.45*child.lift+.004*sin(2.87*clock),child.z-child.sway)
        .sub(p).applyAxisAngle(upAxis,-yaw);
      cloth.position.lerp(target,across);
      cloth.position.y+=raised*(child.bed+1.318-p.y-cloth.position.y);
      cloth.rotation.z*=1-up;
      cloth.rotation.y=(-Math.PI/2-yaw+faceRiver(w.elapsed))*across;
      cloth.scale.y=1;
      if(previousWrap!==wrap || child.rub>0 || wrap===1 && grip>0 || lastTuck!==child.gather){
        lastTuck=child.gather;
        for(let i=0;i<flat.count;i++){
          edge.fromBufferAttribute(flat,i);
          const x=covered.getX(i),y=covered.getY(i);
          const opening=across*(1-smooth(.75,.978,wrap));
          const front=smooth(.02,.114,covered.getZ(i));
          const press=child.rub*smooth(-.28,-.054,y)*sin(9.7*w.elapsed+6*x+11*y);
          const pull=child.gather*front*smooth(-.32,-.04,y);
          const side=Math.sign(x);
          const fingers=smooth(.071,.042,Math.abs(x))*front;
          const pinch=pull*fingers;
          const hold=across*fingers*smooth(-.22,-.066,y);
          // The double fold sits between the thumb and the bent middle
          // finger. Move it with the rising wrist, behind the knuckles.
          const hemX=side*(.049+.53*(Math.abs(x)-.048)+.002*sin(133*y));
          const hemY=-.01*side+.004*child.breath-.015*(1-child.gather);
          const fan=pull*Math.sin(134*x+.83*sin(32*y));
          const wet=across*(.82-.26*smooth(-.29,.02,y)+.09*sin(27*x+7*y)+.068*cos(36*y+12*x));
          colourMap.setXYZ(i,dryTone.getX(i)*(1-.44*wet),dryTone.getY(i)*(1-.43*wet),dryTone.getZ(i)*(1-.41*wet));
          const rise=(edge.y+(y-edge.y)*across)*(1-.869*raised)+.008*press+
            .031*pull-.006*across*(1-front);
          const gathered=rise+hold*(hemY-.016-.31*y)+.011*pinch;
          const corner=x+(hemX-x)*hold;
          weave.setXYZ(i,edge.x+(corner-edge.x)*across-(.004*pull+.004*press-.003*fan)*side+.074*opening*front*side,
            gathered-.027*hold*smooth(.024,.103,gathered),
            edge.z+(covered.getZ(i)-edge.z)*across+.005*press+.012*pull+.006*fan+
            .039*opening*front-.027*opening*(1-front)+hold*(.105+.008*child.gather-covered.getZ(i)));
        }
        colourMap.needsUpdate=true;weave.needsUpdate=true;cloth.geometry.computeVertexNormals();
      }
      bent=true;
    }else if(bent){
      colourMap.array.set(dryTone.array);lastTuck=0;
      for(let i=0;i<flat.count;i++)weave.setXYZ(i,flat.getX(i),flat.getY(i),flat.getZ(i));
      colourMap.needsUpdate=true;weave.needsUpdate=true;cloth.geometry.computeVertexNormals();bent=false;
    }
    previousWrap=wrap;
    for(const limb of limbs){
      if(!bend)limb.leg(gait*limb.k,w.barefoot,0,back && w.movingNow?cos(step)*limb.k:undefined);
      const guide=w.movingNow&&limb.k===1?(w.lane==='birches'?interval(w.time,63.48,1.81):0):0;
      const rub=shot?.child.rub??0,stroke=sin(9.7*w.elapsed+limb.k*.84);
      const pin=wrap>0 && grip>0?new THREE.Vector3(
        limb.k*(.237-.089*smooth(.29,.66,wrap)+rub*(.028-.016*stroke)+.096*smooth(.29,.64,wrap)*(1-smooth(.73,.98,wrap))),
        .021-.041*smooth(.66,1,wrap)+rub*(.057*stroke-.033),
        .014+.151*smooth(.29,.66,wrap)+rub*(.023*stroke-.041))
        .applyEuler(cloth.rotation).add(cloth.position):undefined;
      const caress=limb.k===1 && w.ending==='bank' && shot?beat(w.elapsed,65.13,65.78,66.24,66.7):0;
      const c=shot?.child;
      const crown=c && caress?new THREE.Vector3(
        c.x-c.lean-.118+.063*smooth(65.8,66.3,w.elapsed),
        c.bed+1.176+c.sink+.45*c.lift+.086*sin(Math.PI*caress),
        c.z+.054+.334*(1-caress))
        .sub(p).applyAxisAngle(upAxis,-yaw):undefined;
      const palm=limb.arm(limb.k*(gait+.06*cos(clock*2.7)+cold*sin(9*clock)),!back,reach,grip,
        w.person?.id==='anxious'?w.gesture:0,cold,bend,wet,guide,w.touched?(w.mode==='choice'?smooth(.79,1.18,w.elapsed):1):cold,lifted,dive,pin,rub,crown,caress);
      if(limb.k===1){
        drops.visible=w.mode==='choice' && w.elapsed>2.31 && wet>.22;
        if(drops.visible){
          const fall=(w.elapsed*3.1)%1;
          drops.position.set(-.017,-.121,.011).applyQuaternion(palm.quaternion).add(palm.position);
          drops.position.y-=.06+.22*fall*fall;
        }
        stone.visible=w.gesture>.28 && w.person?.keepsake==='spindle';
        chip.visible=w.gesture>.28 && w.person?.keepsake==='chip';
        for(const item of [stone,chip])if(item.visible){
          item.quaternion.copy(palm.quaternion);
          item.position.set(-.029,-.066,.004).applyQuaternion(palm.quaternion).add(palm.position);
        }
      }
    }
  };
}
