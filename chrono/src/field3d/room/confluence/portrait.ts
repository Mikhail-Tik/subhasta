import * as THREE from 'three';
import type {Figure} from '../../../types/sandbox';
import {surface} from '../figure';
import {faceCode, STUFF} from '../cloth';
import {rng,seedOf,smooth} from '../wind';
import {Batch, colour, tau, type Point} from './batch';
import {near,middle} from './faces.generated';

const {abs,cos,exp,sin,PI}=Math;
const bell=(x:number,w:number)=>exp(-((x/w)**2));
const decode=(text:string)=>{
  const src=atob(text),bytes=new Uint8Array(src.length);
  for(let i=0;i<src.length;i++)bytes[i]=src.charCodeAt(i);
  const raw=new Uint16Array(bytes.buffer), vertex=new Int16Array(bytes.buffer);
  const count=raw[0]!;
  return {raw,vertex,count,indices:raw.subarray(1+count*8)};
};
// Other rooms import the same chunk. Only a batch that actually uses this
// local portrait needs its vertices. Release both levels with the batch.
const portraits=new WeakMap<Batch,{middle?:ReturnType<typeof decode>;near?:ReturnType<typeof decode>}>();
function portraitFor(b:Batch,fine:boolean){
  let pair=portraits.get(b);
  if(!pair)portraits.set(b,pair={});
  if(fine)return pair.near??=decode(near);
  return pair.middle??=decode(middle);
}

/** The HM08 head in camp.glb has a continuous neck. Preserve the UV seams and
 * authored normals. Blend below the chin to the torso's frame before batching. */
export function campPortrait(b:Batch,f:Pick<Figure,'id'|'years'|'dress'|'holds'>,skin:THREE.Color,hair:THREE.Color,old:number,body:THREE.Matrix4,fine:boolean){
  const age=f.years??31, youth=smooth(20,6,age), woman=f.dress==='rus-woman', delicate=woman?1:youth;
  const seed=seedOf(f.id), r=rng(seed), phase=r()*tau;
  const width=.949+.128*r()-.012*delicate+.092*youth, length=.955+.097*r()-.068*delicate-.061*youth;
  const cheek=.017+.053*r()+.033*delicate, chin=.91+.181*r()-.024*delicate+.057*youth;
  const nose=.005*r()-.002+.007*delicate+.005*youth, depth=.97+.06*r();
  const rest=b.frame.clone().invert().multiply(body).multiply(new THREE.Matrix4().makeTranslation(0,1.585,-.012));
  const {count,raw,vertex,indices}=portraitFor(b,fine);
  const p=new Float32Array(3*count),n=new Float32Array(3*count),uv=new Float32Array(3*count);
  const tile=delicate>.4?1:old>.24||seed%4===0?2:0;
  const lid=.0155*length, t=new THREE.Vector3();
  for(let i=0;i<count;i++){
    const j=1+i*8, x=vertex[j]!/10000,y=vertex[j+1]!/10000,z=vertex[j+2]!/10000;
    const jaw=smooth(-.017,-.102,y),toward=smooth(-.036,-.081,z);
    const jawline=1+(chin-1)*jaw+cheek*bell(y+.026,.033)*smooth(.022,.056,abs(x));
    const bridge=bell(x,.014)*bell(y+.016,.029)*toward;
    const chinTip=bell(y+.09,.026)*bell(x,.035)*toward;
    const babyFat=youth*bell(abs(x)-.039,.018)*bell(y+.031,.022)*toward;
    const smile=.0022*(.32+cos(phase))*smooth(.007,.023,abs(x))*bell(y+.045,.009)*toward;
    const eyelid=delicate*bell(abs(x)-.029,.013)*bell(y-.018,.004)*toward;
    t.set(x*(jawline*width-.095*youth*bell(y+.043,.013)*toward)+.0012*toward*sin(phase+44*y),
      y*length+.00155*sin(phase)*x/.076+.009*jaw*delicate*toward+.003*youth*smooth(.04,.11,y)
        +.0065*chinTip*youth+.0013*eyelid+smile,
      z*depth+bridge*nose+.006*jaw*delicate*toward-.0025*delicate*bell(y-.019,.022)*toward
        -.0027*bell(y+.047,.009)*toward*delicate-.007*babyFat+.004*chinTip*youth);
    // Do not drag the chin round with the neck when somebody looks back.
    const neck=smooth(-.067,-.125,y)*smooth(-.071,-.02,z);
    // Keep the nape inside a high collar when the mother inclines her head.
    if(neck>0)t.lerp(new THREE.Vector3(x*.82,y,.004+z*.77).applyMatrix4(rest),neck);
    t.toArray(p,3*i);
    for(let a=0;a<3;a++)n[3*i+a]=vertex[j+5+a]!/30000;
    const u=(raw[j+3]!/65535-.625)/.375,v=(raw[j+4]!/65535-.15625)/.84375;
    uv[3*i]=.5*((tile===1?1:0)+Math.max(.002,Math.min(.998,u)));
    uv[3*i+1]=.5*((tile===2?1:0)+Math.max(.002,Math.min(.998,v)));
    // The Aksel map includes a dark patch at the left eye. Blend to
    // bare skin through that orbit instead of painting it onto the eyelid.
    const orbit=bell(abs(x)-.03,.023)*bell(y-.016,.016)*toward;
    uv[3*i+2]=smooth(-.158,-.083,y)*smooth(.001,.036,u)*(tile===0?1-smooth(.08,.48,orbit):1);
  }
  const g=new THREE.BufferGeometry();
  for(const [key,data] of Object.entries({position:p,normal:n,atlas:uv}))g.setAttribute(key,new THREE.BufferAttribute(data,3));
  g.setIndex(new THREE.BufferAttribute(indices,1));
  b.fabric=STUFF.skin;b.fold=faceCode(1.585+lid,old,delicate?0:.34);
  b.add(g,skin);

  // Tapered ribbons attached to the skull. Use the same scale as the skin,
  // including for the cranium of a child. No extra draw for hair or eyes.
  b.frame.multiply(new THREE.Matrix4().makeScale(width,length,depth));
  const wisp=(path:(t:number)=>Point,radius:number,paint:THREE.Color,side=false,steps=4)=>{
    b.add(surface(1,steps,(u,v)=>{
      const a=path(v), w=(2*u-1)*radius*(1-v**1.7);
      if(side)a[2]+=w;else a[0]+=w;
      return a;
    },(_u,v)=>.72+.48*v,{open:true}),paint);
  };
  const eyeLevel=new THREE.Vector3(0,.014,-.078).applyMatrix4(b.frame).y-(b.neck?.y??0);
  const iris=[0x484833,0x3e2a1c,0x3e565c,0x5d4532,0x49402a][seed%5]!;
  const gaze=(f.holds?.0016:(r()-.5)*.0033), look=f.holds?-.0021:.001*(r()-.5);
  for(const k of [-1,1]){
    b.fabric=STUFF.eye;b.eye=eyeLevel;b.fold=0;
    const sx=k*.0295+.0012*sin(phase),sy=.015+.00052*k*sin(phase),sz=-.066-.0025*delicate;
    const size=fine?14:7;
    b.oval([sx,sy,sz],[.0146,.0141,.0147],0xcbbfb1,0,0,size);
    const ex=sx+gaze,ey=sy-.0007+look;
    b.oval([ex,ey,sz-.0139],[.0062,.0062,.00147],iris,0,0,size);
    b.oval([ex,ey,sz-.0152],[.003,.003,.00051],0x201b17,0,0,9);
    b.oval([ex-.0016,ey+.0012,sz-.01574],[.00079,.00071,.00019],colour(0xf2fcff,1.48),0,0,5);
    b.eye=0;b.fabric=STUFF.hair;b.fold=2.09;
    const shade=hair.clone().lerp(skin,.1+.12*youth).multiplyScalar(.94-.4*old);
    for(let j=0;j<(fine?86:6);j++){
      const u=r(),x=.009+.039*u,y=.028+.0049*sin(3.5*u)+r()*(.0053-.0028*delicate)+.002*delicate+.0008*k;
      const z=-.0937+.015*u**3-.002*delicate;
      wisp(t=>[k*(x+.007*t),y+.0016*sin(3.3*t)-.0015*u*t,z+.001*cos(5*t)+.004*u*t],.00086,shade, false,3);
    }
    b.fold=.19;
    if(fine)for(let j=0;j<18;j++){
      const x=.019+.021*r(),y=.016+.0027*sin((x-.019)*141);
      wisp(t=>[k*(x+.0007*t),y+.001*t,-.081+.005*((x-.029)/.011)**2-.002*delicate-.0025*t],.00023,shade,false,2);
    }
  }
  // The edge crosses the temples higher on the receding side.
  const hairline=(a:number)=>1.998-.63*cos(a)-old*.22*Math.max(0,cos(a))+
    .061*cos(5*a+phase)+.039*sin(17*a)+.021*cos(41*a+phase)+.059*youth+.062*sin(3*a+phase);
  const scalp=(a:number,u:number,puff:number):Point=>{
    const h=hairline(a)*u;
    const r=1.034+.018*youth+puff+sin(h)*(.027*cos(14*a+3*h+phase)+.019*sin(22*a-4*h));
    return [.083*sin(h)*sin(a)*r,.045+.096*cos(h)*r,.015-.107*sin(h)*cos(a)*r];
  };
  b.fold=0;
  b.add(surface(26,10,(u,v)=>scalp(tau*u,v*.992,-.006),undefined,{around:23,least:8}),hair.clone().multiplyScalar(.73));
  b.fold=.34;
  b.add(surface(fine?38:21,fine?12:6,(u,v)=>scalp(tau*u,v,0),(u,v)=>.79+.17*cos(u*tau*14+2*v)+.12*v,
    {thin:(_u,v)=>.088+.61*smooth(.74,1,v)}),hair);
  b.fold=.29;
  for(let j=0;j<(fine?(woman?77:147):14);j++){
    const a=r()*tau, dx=.11+r()*.23,end=.92+.18*r(), curl=phase+7*a;
    const tint=hair.clone().multiplyScalar(.65+1.15*r());
    wisp(v=>scalp(a+dx*(v-1)+.042*sin(curl+6*v),.15+(end-.15)*v,.054*sin(v*PI)+.019),
      .00094+r()*.00156,tint,abs(sin(a))>.71,6);
  }
  for(const k of [-1,1]){
    for(let j=0;j<(fine?44:6);j++){
      const x=.002+.062*r(),long=.007+.018*r()+.005*youth,offset=.002*r(), a=Math.asin(x/.081);
      const root=scalp(k*a,1,.014);
      wisp(t=>[root[0]-.007*t*sin(phase+k*8)+.006*t*t+.006*t*sin(a*13+phase),root[1]+.009-t*long,
        root[2]+.006*(1-t)-.002-offset-.001*sin(5*t)],.00051+r()*.00067,hair.clone().multiplyScalar(.76+r()*.77),false,5);
    }
    for(let j=0;j<(fine?38:6);j++){
      const z=-.044+.037*r(), drop=.035+.039*r(), off=.003*r();
      wisp(v=>[k*(.071+.007*sin(3*v)+off),.062-drop*v,z+.021*v*v],.0011+off*.19,hair,true,5);
    }
    if(!woman && age>24){
      const beard=.006+.009*(.55+.45*sin(phase))+old*.027;
      // A softer, broken undercoat anchored below the cheek. Individual
      // tapering hairs cross it, with their roots tucked into the skin.
      if(fine)b.add(surface(27,9,(u,v)=>{
        const a=u*1.35, x=.066*sin(a), y=-.074+.053*u*u;
        return [k*x*(1-.12*v),y-v*(.018+.74*beard)+.003*cos(33*a+phase),
          -.088+.069*(1-cos(a))-.011*sin(3*v)-.003*cos(a*19+phase)];
      },(u,v)=>.65+.16*sin(u*36+v*4+phase)+.23*v,{open:true,thin:(_u,v)=>.22+.57*(2*v-1)**4}),
      hair.clone().lerp(skin,.18));
      b.fold=.21;
      for(let j=0;j<(fine?109:12);j++){
        const u=r(),x=.0005+.024*u, y=-.035-.014*u*u-.006*r(), z=-.096+.013*u*u;
        const len=.003+(.011-.009*u*u)*r()+.004*old;
        wisp(v=>[k*(x+.008*v),y-len*v,z-.003*sin(4*v)+.012*u*v*v],.00048+.0007*r(),hair.clone().multiplyScalar(.45+1.06*r()));
      }
      for(let j=0;j<(fine?217:15);j++){
        const a=r()*1.4,x=.065*sin(a), y=-.068+.051*(a/1.4)**2-.022*r(),len=beard*(.81+r()*.74);
        const z=-.095+.069*(1-cos(a))+.007*r();
        wisp(v=>[k*x*(1-.17*v),y-v*len,z+.008-.016*sin(2.7*v)+v*.009],
          .00071+r()*.00138,hair.clone().lerp(skin,.059).multiplyScalar(.58+.97*r()),a>1,5);
      }
    }
  }
  if(!woman)return;
  const ker=f.id==='anxious'?0x895437:f.id==='mother'?0x9c4630:f.id==='sister'?0x4d565d:seed%2?0xbda983:0x877860;
  b.fabric=STUFF.linen;b.fold=0;
  const wrap=(a:number,v:number):Point=>{
    const front=Math.max(0,cos(a)), h=v*(2.45-1.26*front**.57+.049*sin(a*4+phase));
    const w=1+.027*sin(7*a+h*3)+.016*cos(12*a-h*2)+.025*smooth(.91,1,v);
    return [.101*sin(a)*sin(h)*w,.042+.112*cos(h)-.032*v**4*(1-front),.016-.128*cos(a)*sin(h)*w];
  };
  b.add(surface(39,17,(u,v)=>wrap(u*tau,v),(u,v)=>.88+.12*cos(u*tau*7+v*4)+.08*sin(3*v)),ker);
  b.add(surface(39,4,(u,v)=>{
    const [x,y,z]=wrap(u*tau,.85+.149*v);
    return [x*1.019,y+.002*sin(v*PI),z*1.024];
  },(_u,v)=>.85+.21*sin(3*v)),colour(ker,1.11));
  const tail=seed%2?1:-1;
  b.add(surface(19,9,(u,v)=>{
    const a=(.24+.52*u)*tau, [x,y,z]=wrap(a,.89);
    return [x*(1-.32*v)+tail*v*.029,y-.209*v+.025*sin(u*7)*v,z+.059*v+.009*sin(19*u+v*4)];
  },(u,v)=>.82+.14*sin(22*u+3*v),{open:true}),ker);
  b.fabric=STUFF.hair;b.fold=.23;
  for(let j=0;j<3;j++)b.add(surface(5,21,(u,v)=>{
    const a=j*tau/3+v*25, w=.009*(1-v*.61);
    return [tail*(.064+.047*v)+w*(cos(a)+cos(u*tau)),-.053-v*.267,.019-.109*v+w*(sin(a)+sin(u*tau))];
  }),hair);
  if(f.id==='mother'){
    b.fabric=STUFF.metal;b.fold=0;
    for(const k of [-1,1])b.add(new THREE.TorusGeometry(.016,.0017,5,21).rotateY(.7*k).translate(.082*k,-.036,-.028),0xb38644);
  }
}
