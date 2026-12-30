import * as T from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { clamp, lerp, smoothstep } from '../core/math';
import { random, V } from './light';

// Little finger to thumb. The final two joints follow the knuckle.
export type Articulation=(finger:number,delay:number)=>number;
type Digit={base:T.Bone;mid:T.Bone;tip:T.Bone;length:number;width:number};
const unit=.147,N=84;
const point=(i:number)=>(2*i/N-1)*unit;

// The weave stays in the garment's own coordinates. Mipmaps average the
// individual threads before they get smaller than a pixel, also on the cuff.
function surface(wool:boolean){
  const size=128,pixels=new Uint8Array(size*size*4),rand=random(wool?319:701);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+size*y);
    const twill=((x+2*Math.floor(y/2))%8)<4;
    const grain=wool?(twill?11:-11)+(y%2?12:-12)+52*(rand()-.5):34*(rand()-.5);
    pixels[i]=pixels[i+1]=pixels[i+2]=204+grain;pixels[i+3]=255;
  }
  const map=new T.DataTexture(pixels,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.needsUpdate=true;
  return map;
}

/** Rest pose in metres, palm upwards. Blend the soft pads into one surface
 * once. The changing grip only moves bones, never remeshes on a frame. */
export function palm(sleeveLength=.54,close=false){
  const wrist=new T.Bone(),bones=[wrist],digits:Digit[]=[];
  const weave=close?surface(true):null;
  const cloth=new T.MeshStandardMaterial({color:close?0x4c5464:0x354a68,roughness:.97,map:weave,vertexColors:close});
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:close?.88:.78,map:close?surface(false):null});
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
  const vertices=geom.attributes.position,weights=[],indices=[],hue=[],uv=[];
  for(let j=0;j<vertices.count;j++){
    const p=new V().fromBufferAttribute(vertices,j);
    let best=1,k=0,along=0,thumbDist=1,otherDist=1;
    digits.forEach(({base,length},i)=>{
      const q=p.clone().sub(base.position).applyQuaternion(base.quaternion.clone().invert());
      const d=(q.x-clamp(q.x,0,length))**2+q.y*q.y+q.z*q.z;
      if(i===4)thumbDist=d;else otherDist=Math.min(otherDist,d);
      if(d<best){k=i;best=d;along=q.x/length;}
    });
    // At the web the closest digit switches abruptly. Fade its influence
    // to the wrist where distances tie. No change to the joints.
    const webMix=close?smoothstep(0,.02,Math.abs(Math.sqrt(thumbDist)-Math.sqrt(otherDist))):1;
    const w=webMix*smoothstep(-.18,.24,along)*(1-smoothstep(.016,.036,Math.sqrt(best)));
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
    if(close){
      // Pads and knuckles flush a little. Place the creases in the bind
      // pose so they follow the palm instead of swimming across it.
      const pad=w*(.56*tip+.37*mid+.33*crease);
      const soft=smoothstep(-.004,.009,p.y)*(1-w);
      const fold=(x:number)=>Math.exp(-(((p.x-x)/.0022)**2));
      const line=fold(.004-.23*p.z-8*p.z*p.z)+.8*fold(-.009+.27*p.z);
      const thenar=fold(-.019+.68*p.z-15*p.z*p.z)*smoothstep(-.012,.018,p.z);
      light*=1-soft*(.26*line+.3*thenar);
      const blush=.06*Math.sin(126*p.x+57*p.z)+.04*Math.cos(266*p.z-95*p.y);
      light*=1.25;
      hue.push(.61*light*(1+.09*pad+blush),(nail?.36:.255)*light*(1-.12*pad),(nail?.24:.154)*light*(1-.09*pad-blush));
      uv.push((p.x+.38*p.y)*22,(p.z-.63*p.y)*22);
    }else hue.push(.69*light,(nail?.36:.281)*light,(nail?.24:.158)*light);
  }
  if(close)geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geom.setAttribute('color',new T.Float32BufferAttribute(hue,3));
  const hand=new T.SkinnedMesh(geom,skin);hand.add(wrist);
  hand.bind(new T.Skeleton(bones));hand.frustumCulled=false;
  const sides=close?28:36,rows=close?60:48;
  const sleeve=new T.Mesh(new T.CylinderGeometry(close?.034:.041,close?.047:.056,sleeveLength,sides,rows),cloth);
  const {position:pos,uv:st}=sleeve.geometry.attributes,shade=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    if(close){
      // Opposed folds, not successive rings. Pin the cloth under the
      // wristband and take up its slack on the inside of the forearm.
      const a=Math.atan2(x,z),d=sleeveLength*.5-y,loose=smoothstep(.037,.075,d);
      const pleat=(at:number,skew:number,width:number,side:number)=>{
        const t=(d-at-skew*Math.sin(a+side))/width;
        return (.62+.38*Math.cos(a-side))*(Math.exp(-t*t)-.85*Math.exp(-((t-1.48)**2)));
      };
      const fold=.17*pleat(.071,.016,.013,.3)+.21*pleat(.128,-.03,.016,-.3)
        +.16*pleat(.193,.019,.017,1.4)+.12*pleat(.256,-.048,.018,-1.1)
        +.23*pleat(.337,.036,.023,.4)+.18*pleat(.403,-.04,.022,-1.4)+.14*pleat(.495,.015,.025,.8);
      const k=1+loose*(fold+.04*Math.sin(a*4+d*17)+.026*Math.cos(a*7-d*5));
      pos.setXYZ(i,x*k,y,z*k*.88);
      const value=(.73+.43*loose)*(1+1.82*fold);
      shade.push(value,value,value);
      st.setXY(i,st.getX(i)*4,d*16);
      continue;
    }
    const k=y>sleeveLength*.5-.035?.95+.021*Math.cos(1280*y):1+.049*Math.sin(y*121+x*47)+.037*Math.cos(y*193-z*22);
    pos.setXYZ(i,x*k,y,z*k*(close?.85:1));
  }
  if(close)sleeve.geometry.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  sleeve.geometry.computeVertexNormals();
  if(close){
    // Share smooth normals across the wrap in texture coordinates.
    const n=sleeve.geometry.attributes.normal;
    for(let j=0;j<=rows;j++){
      const left=j*(sides+1),right=left+sides;
      const a=new V().fromBufferAttribute(n,left).add(new V().fromBufferAttribute(n,right)).normalize();
      for(const i of [left,right])n.setXYZ(i,a.x,a.y,a.z);
    }
  }
  sleeve.position.set((close?-.112:-.1)-sleeveLength*.497,-.006-sleeveLength*.058,0);sleeve.rotation.z=-1.46;hand.add(sleeve);
  if(close){
    // Narrow linen shirt, folded selvedge and a pair of sewn seams.
    function band(start:number,length:number,radius:number,colour:number){
      // Rolled edges stand clear of both caps. No coplanar thread faces.
      const thread=length<.002;
      const linen=start>.004,top=linen?.036:.004,span=linen?.038:.043;
      const edge=(y:number)=>radius*(.95+.05*(top-y)/span)+.00022;
      const g=new T.CylinderGeometry(thread?edge(start):radius*.95,thread?edge(start-length):radius,length,52,thread?1:5,thread);
      const tex=g.attributes.uv,tone=[];
      for(let i=0;i<tex.count;i++){
        const p=g.attributes.position;
        const r=Math.hypot(p.getX(i),p.getZ(i));
        const rim=Math.abs(g.attributes.normal.getY(i))>.5;
        const shade=rim?(r<.001?.09:.81):1;
        tone.push(shade,shade,shade);
        tex.setXY(i,tex.getX(i)*4,tex.getY(i)*length*16);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
      const b=new T.Mesh(g,new T.MeshStandardMaterial({color:colour,roughness:.91,map:weave,vertexColors:true}));
      b.material.color.multiplyScalar(1.25);
      b.scale.z=.99;b.position.y=sleeveLength/2+start-length/2;
      sleeve.add(b);return b;
    }
    band(.036,.038,.037,0xc5b398);
    for(const y of [.036,.033,.008])band(y,.0015,.037,0xeee0bf);
    band(.004,.043,.0394,0x404653);
    for(const y of [.004,.002,-.034,-.037])band(y,.0014,.0394,0x826042);
    const button=new T.Mesh(new T.SphereGeometry(.0057,22,12),new T.MeshStandardMaterial({color:0xb79053,metalness:.38}));
    button.position.set(-.009,sleeveLength/2-.016,.0364);button.scale.z=.35;sleeve.add(button);
    for(const [i,{tip,width,length}] of digits.entries()){
      const nail=new T.Mesh(new T.SphereGeometry(1,24,14),new T.MeshStandardMaterial({color:0xcf937d,roughness:.67}));
      nail.scale.set(length*.073,width*.219,width*.51);
      nail.position.set(length*.181,-width*.75,0);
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
