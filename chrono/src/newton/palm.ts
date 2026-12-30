import * as T from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { clamp, lerp, smoothstep } from '../core/math';
import { V } from './light';

// Little finger to thumb. The final two joints follow the knuckle.
export type Articulation=(finger:number,delay:number)=>number;
type Digit={base:T.Bone;mid:T.Bone;tip:T.Bone;length:number;width:number};
const unit=.147,N=84;
const point=(i:number)=>(2*i/N-1)*unit;

/** Rest pose in metres, palm upwards. Blend the soft pads into one surface
 * once. The changing grip only moves bones, never remeshes on a frame. */
export function palm(sleeveLength=.54,close=false){
  const wrist=new T.Bone(),bones=[wrist],digits:Digit[]=[];
  const cloth=new T.MeshStandardMaterial({color:close?0x343946:0x354a68,roughness:.9});
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
  const mc=new MarchingCubes(N,skin,false,false,50000);
  mc.isolation=0;
  mc.field.fill(-.1);
  function pad(x:number,y:number,z:number,w:number,h:number,d:number,blend:number){
    const span=(v:number,r:number)=>[clamp(Math.floor((1+(v-r-.018)/unit)*N/2),0,N),clamp(Math.ceil((1+(v+r+.018)/unit)*N/2),0,N)];
    const [a,b]=span(x,w),[c,e]=span(y,h),[f,g]=span(z,d);
    for(let k=f;k<g;k++)for(let j=c;j<e;j++)for(let i=a;i<b;i++){
      const idx=i+N*(j+N*k),current=mc.field[idx];
      const r=1-Math.sqrt(((point(i)-x)/w)**2+((point(j)-y)/h)**2+((point(k)-z)/d)**2);
      const v=r*Math.min(w,h,d);
      const t=Math.max(0,blend-Math.abs(current-v));
      mc.field[idx]=Math.max(current,v)+t*t/(4*blend);
    }
  }
  pad(-.098,-.006,0,.071,.022,.033,.01);
  pad(-.033,-.002,-.003,.049,.016,.04,.011);
  pad(.003,-.001,-.002,.036,.0143,.043,.008);
  pad(-.026,.009,.019,.037,.013,.018,.01);
  pad(-.029,.004,-.026,.038,.014,.014,.009);
  for(let i=0;i<5;i++){
    const thumb=i===4,base=new T.Bone(),mid=new T.Bone(),tip=new T.Bone();
    const length=[.065,.079,.087,.08,.063][i],width=[.0078,.009,.0095,.009,.0118][i];
    base.position.set(thumb?-.034:.022-Math.abs(i-2)*.005,thumb?.008:.001,thumb?.031:(i-1.61)*.021);
    base.rotation.y=thumb?-.962:(1.58-i)*.087;
    mid.position.x=length*.46;tip.position.x=length*.307;
    wrist.add(base);base.add(mid);mid.add(tip);
    bones.push(base,mid,tip);digits.push({base,mid,tip,length,width});
    for(let j=0;j<=14;j++){
      const t=j/14,p=new V(length*t,0,0).applyQuaternion(base.quaternion).add(base.position);
      const r=width*(1.05-t*.21+.084*Math.cos(t*14));
      pad(p.x,p.y,p.z,r,r,r*.95,j<3?.006:.002);
    }
  }
  mc.update();
  const geom=new T.BufferGeometry(),len=mc.geometry.drawRange.count;
  for(const [name,f] of [['position',unit],['normal',1]] as const){
    const a=mc.geometry.attributes[name].array.slice(0,len*3);
    geom.setAttribute(name,new T.Float32BufferAttribute(a.map(v=>v*f),3));
  }
  geom.normalizeNormals();mc.geometry.dispose();
  const vertices=geom.attributes.position,weights=[],indices=[],hue=[];
  for(let j=0;j<vertices.count;j++){
    const p=new V().fromBufferAttribute(vertices,j);
    let best=1,k=0,along=0;
    digits.forEach(({base,length},i)=>{
      const q=p.clone().sub(base.position).applyQuaternion(base.quaternion.clone().invert());
      const d=(q.x-clamp(q.x,0,length))**2+q.y*q.y+q.z*q.z;
      if(d<best){k=i;best=d;along=q.x/length;}
    });
    const w=smoothstep(-.18,.24,along)*(1-smoothstep(.016,.036,Math.sqrt(best)));
    const tip=smoothstep(.673,.862,along),mid=smoothstep(.32,.55,along)-tip;
    const joint=k*3+1;
    indices.push(0,joint,joint+1,joint+2);weights.push(1-w,w*(1-tip-mid),w*mid,w*tip);
    const crease=Math.exp(-(((along-.46)*44)**2))+Math.exp(-(((along-.767)*54)**2));
    let light=1-.21*w*crease+.018*Math.sin(p.x*900+p.z*1133);
    if(close){
      const wrinkle=Math.abs(p.x+.033-.23*p.z+.001*Math.sin(700*p.z));
      const shadow=smoothstep(-.004,.018,p.y)*(1-smoothstep(.006,.032,Math.abs(p.z)));
      const web=Math.max(0,1-Math.sqrt(best)/.026)*smoothstep(.22,.02,along);
      light*=1-.39*shadow-.1*web-.08*Math.exp(-2000*wrinkle)-.1*w*crease;
      light*=.986+.019*Math.sin(p.z*3902+p.x*3755)*Math.cos(p.y*3489);
    }
    const nail=along>.916&&p.y<digits[k].base.position.y-.004&&w>.8;
    hue.push((close?.61:.69)*light,(nail?.36:close?.246:.281)*light,(nail?.24:close?.132:.158)*light);
  }
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geom.setAttribute('color',new T.Float32BufferAttribute(hue,3));
  const hand=new T.SkinnedMesh(geom,skin);hand.add(wrist);
  hand.bind(new T.Skeleton(bones));hand.frustumCulled=false;
  const sleeve=new T.Mesh(new T.CylinderGeometry(close?.034:.041,close?.047:.056,sleeveLength,36,48),cloth);
  const pos=sleeve.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const k=y>sleeveLength*.5-.035?.95+.021*Math.cos(1280*y):1+.049*Math.sin(y*121+x*47)+.037*Math.cos(y*193-z*22);
    pos.setXYZ(i,x*k,y,z*k*(close?.85:1));
  }
  sleeve.geometry.computeVertexNormals();
  sleeve.position.set((close?-.112:-.1)-sleeveLength*.497,-.006-sleeveLength*.058,0);sleeve.rotation.z=-1.46;hand.add(sleeve);
  if(close){
    // Narrow linen shirt, folded selvedge and a pair of sewn seams.
    function band(start:number,length:number,radius:number,colour:number){
      const b=new T.Mesh(new T.CylinderGeometry(radius*.95,radius,length,52,5),
        new T.MeshStandardMaterial({color:colour,roughness:.83}));
      b.scale.z=.99;b.position.y=sleeveLength/2+start-length/2;
      sleeve.add(b);return b;
    }
    band(.036,.038,.037,0xc5b398);
    for(const y of [.036,.033,.008])band(y,.0015,.037,0xeee0bf);
    band(.004,.043,.0394,0x393b48);
    for(const y of [.004,.002,-.034,-.037])band(y,.0014,.0394,0x826042);
    const button=new T.Mesh(new T.SphereGeometry(.0057,22,12),new T.MeshStandardMaterial({color:0xb79053,metalness:.38}));
    button.position.set(-.009,sleeveLength/2-.016,.032);button.scale.z=.35;sleeve.add(button);
    for(const [i,{tip,width,length}] of digits.entries()){
      const nail=new T.Mesh(new T.SphereGeometry(1,24,14),new T.MeshStandardMaterial({color:0xd19982,roughness:.63}));
      nail.scale.set(length*.076,width*.17,width*.557);
      nail.position.set(length*.198,-width*.813,0);
      if(i===4)nail.rotation.x=-.22;
      tip.add(nail);
    }
  }
  function pose(t:number,u:number,spread?:Articulation){
    const a=smoothstep(.02,.91,u);
    hand.position.set(-.041-.069*a,-.057-.047*u+.0017*Math.sin(2*t),-.502+.026*a);
    hand.rotation.set(.25+.34*u,-.26+.38*u,.09-.18*u+.018*Math.cos(2.43*t));
    if(spread){
      hand.rotation.x=.25+.085*u;
      hand.rotation.y=-.26+.086*u;
    }
    digits.forEach(({base,mid,tip},i)=>{
      if(spread){
        // An opposed thumb, and a fan that opens from the index side.
        // Retain some curl even in extension. All angles are absolute,
        // so the joints follow the same path when time runs backwards.
        const a=spread(i,0),b=spread(i,.044),c=spread(i,.093);
        const breathe=.019*Math.sin(1.7*t+i*2.3);
        base.rotation.z=lerp([.46,.337,.43,.548,1.1][i],[.14,.108,.061,.017,.67][i],a)+breathe;
        mid.rotation.z=lerp([.76,.73,.72,.735,.39][i],[.29,.23,.18,.125,.18][i],b);
        tip.rotation.z=lerp([.47,.54,.52,.61,.45][i],[.18,.14,.116,.073,.12][i],c);
        base.rotation.y=lerp([.14,.03,-.025,-.092,-.26][i],[.245,.089,-.083,-.32,-.81][i],a);
        return;
      }
      const flex=(lag:number)=>1-smoothstep(.03*i+lag,.77+.03*i+lag,u);
      const drift=.028*Math.sin(i+t*2.2);
      base.rotation.z=(i===4?.88:.49)*flex(0)+drift;
      mid.rotation.z=(i===4?.36:.58)*flex(.042)+.055;
      tip.rotation.z=.41*flex(.086)+.039;
      base.rotation.y=i===4?-.43-.57*u:(1.58-i)*.087;
      if(close){
        const spread=[-.068,-.022,.012,.071,.028][i];
        base.rotation.z+=(i===4?.17:.045)*flex(.04);
        base.rotation.y+=spread*(.2+u);
      }
    });
  }
  return {hand,pose};
}
