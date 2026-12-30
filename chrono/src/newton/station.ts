import { palm } from './palm';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V } from './light';

// Metres. NASA NP-2015-05-022-JSC, pp. 53–54 and STS-119 S119E010399.
// A simplified, unmarked assembly. Paired blankets, S/P radiator banks and
// the central row of pressurised modules are separate from the carrying truss.
const white=0xd7dce2, silver=0x919fb5, charcoal=0x242632, gold=0xdd9953;
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);

class Parts {
  parts:T.BufferGeometry[]=[];
  place(g:T.BufferGeometry,p:T.Vector3,colour:number){
    const c=new T.Color(colour),data=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<data.length;i+=3)c.toArray(data,i);
    g.setAttribute('color',new T.BufferAttribute(data,3));
    g.translate(p.x,p.y,p.z);
    this.parts.push(g);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,col:number){
    this.place(new T.BoxGeometry(w,h,d),new V(x,y,z),col);
  }
  pipe(a:T.Vector3,b:T.Vector3,r:number,col:number,n=8,r2=r){
    const axis=b.clone().sub(a);
    const g=new T.CylinderGeometry(r2,r,axis.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,axis.normalize()));
    this.place(g,a.clone().lerp(b,.5),col);
  }
  mesh(){
    const mesh=new T.Mesh(mergeGeometries(this.parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.18}));
    for(const g of this.parts)g.dispose();
    this.parts=[];
    return mesh;
  }
}
export function station(){
  const hull=new Parts(),array=new Parts(),fin=new Parts();
  for(const side of [-1,1]){
    for(let k=0;k<47;k+=2){
      const x=side*k;
      hull.box(x,0,0,2,1.45,1.42,k%10?silver:white);
      for(const d of [-1,1]){
        for(const b of [-1,1])hull.box(x,b*1.27,d*1.29,2.05,.17,.17,white);
        hull.pipe(new V(x-1,-1.22,d*1.26),new V(x+1,1.22,d*1.26),.097,white,4);
        hull.pipe(new V(x+1,-1.22,d*1.26),new V(x-1,1.22,d*1.26),.084,silver,4);
        hull.box(x+1,0,d*1.27,.15,2.6,.16,white);
      }
      if(k%6===0)hull.box(x,1.48,.14,1.61,.82,2.26,white);
    }
    for(const x of [32,47]){
      const centre=x*side;
      array.pipe(new V(centre,0,-36),new V(centre,0,36),.21,gold);
      for(const sign of [-1,1]){
        array.box(centre,0,sign*3.56,12.46,.88,.84,white);
        for(const d of [-1,1]){
          const ax=centre+3.45*d;
          array.box(ax,0,sign*20.18,6.17,.17,32.1,0x332332);
          for(let i=0;i<21;i++){
            const z=sign*(4.91+i*1.526);
            array.box(ax,.112,z,6.06,.084,1.45,i%5?0x353c62:0x5d5061);
            array.box(ax,-.112,z,6.06,.08,1.45,i%5?0x6b4741:0x594449);
            array.box(ax,0,z+.74,6.12,.29,.041,gold);
          }
          for(let k=-3;k<=3;k++)array.box(ax+k*.984,0,sign*20.18,.038,.31,32.04,gold);
        }
        // Roll-out panels partly overlap the older blankets.
        if(x===32 || side*sign>0){
          array.box(centre,.35,sign*13.31,6.46,.23,18.32,0x1b2643);
          for(let i=0;i<19;i++)array.box(centre,.48,sign*(4.6+i*.97),6.5,.032,.075,silver);
          array.box(centre,.41,sign*22.45,6.65,.49,.43,white);
        }
      }
    }
    for(let j=0;j<3;j++){
      const x=side*(11+j*4.53);
      fin.box(x,0,-10.8,4.35,.23,20.4,0xaebcd2);
      for(let k=0;k<8;k++)fin.box(x,0,-2.04-k*2.48,4.19,.29,2.33,white);
      fin.box(x,0,0,.51,.42,4,silver);
    }
    hull.box(side*21,1.64,0,3.14,.94,2.84,charcoal);
    hull.box(side*21,2.14,0,3.44,.37,2.88,white);
  }
  function module(p:T.Vector3,axis:T.Vector3,len:number,r:number,col:number){
    const at=(n:number)=>p.clone().addScaledVector(axis,n);
    hull.pipe(at(-len/2),at(len/2),r,col,28);
    for(const s of [-1,1]){
      hull.pipe(at(s*(len/2-.14)),at(s*(len/2+.77)),r,white,24,r*.65);
      hull.pipe(at(s*len/2),at(s*(len/2+.19)),r+.07,silver,24);
      hull.pipe(at(s*(len/2+.66)),at(s*(len/2+.89)),r*.69,charcoal,24);
    }
    for(let k=-2;k<=2;k++)hull.pipe(at(k*len/6),at(k*len/6+.069),r+.038,silver,24);
    if(axis===Z){
      for(let k=-1;k<=1;k++){
        hull.box(p.x+.12,p.y+r,p.z+k*len*.26,1.17,.22,1.07,silver);
        hull.box(p.x-.46,p.y+r+.12,p.z+k*len*.26,.98,.12,.86,white);
      }
      hull.box(p.x+r,p.y,p.z,.12,.157,len*.83,gold);
    }
  }
  module(new V(0,-3,1),Z,8.4,2.13,white);
  module(new V(0,-3,8.65),Z,5.39,2.18,0xb3bdca);
  module(new V(0,-3,-6.94),Z,5.3,2.09,white);
  module(new V(0,-3,-15.5),Z,10.4,1.97,silver);
  module(new V(0,-3,-27.4),Z,11.65,1.94,white);
  module(new V(-7.61,-3,8.65),X,10.31,2.17,white);
  module(new V(6.88,-3,8.65),X,7.38,2.11,silver);
  module(new V(-6.41,-3,-6.94),X,7.12,2.12,silver);
  module(new V(0,-8,-16.83),Y,8.12,1.93,white);
  module(new V(0,-3,14.7),Z,3,1.84,white);
  for(const s of [-1,1]){
    hull.box(8.56*s,-3,-29,13.42,.16,3.02,0x434268);
    for(let k=0;k<7;k++)hull.box(s*(3+k*2),-3,-29,.072,.21,3.06,silver);
  }
  const arm=[new V(-3,-1,-6),new V(-7,5,1),new V(-5,7,6),new V(-2,8,7)];
  for(let i=1;i<arm.length;i++){
    hull.pipe(arm[i-1],arm[i],.24,white,10);
    hull.place(new T.SphereGeometry(.54,10,8),arm[i],charcoal);
  }
  const group=new T.Group(),wings=array.mesh(),radiators=fin.mesh();
  wings.rotation.x=.79;radiators.rotation.x=-.85;
  group.add(wings,radiators,hull.mesh());
  return group;
}

export function relay(){
  const sat=new Parts();
  sat.box(0,0,0,3.2,3.67,3.35,gold);
  sat.pipe(new V(0,-1.46,0),new V(0,-2.86,0),.71,white,24,2.24);
  for(const s of [-1,1]){
    sat.box(s*8.7,0,0,14,3.1,.17,0x314379);
    for(let i=0;i<13;i++)sat.box(s*(2+i*1.12),0,0,.072,3.12,.18,white);
  }
  return sat.mesh();
}

// View through an illustrative observation port. Receding rings move past
// the eye as the section opens to show the same orbit from outside.
export function cabin(withHand=true){
  const room=new T.Group(),body=new Parts();
  const shell=(r:number,R:number,z:number,colour:number)=>{
    const ring=new T.RingGeometry(r,R,72);
    body.place(ring,new V(0,0,z),colour);
  };
  shell(.453,2,-.885,0xb8c4cf);
  for(const [r,t,z,col] of [[.437,.036,-.864,charcoal],[.467,.022,-.842,silver],[.51,.041,-.812,white],
    [.574,.006,-.812,charcoal],[.694,.08,-.766,0x647285],[.77,.02,-.693,white]]){
    body.place(new T.TorusGeometry(r,t,10,80),new V(0,0,z),col);
  }
  for(let k=0;k<36;k++){
    const a=k*Math.PI/18,x=.552*Math.cos(a),y=.552*Math.sin(a);
    body.pipe(new V(x,y,-.901),new V(x,y,-.796),.009,k%6?charcoal:gold,6);
  }
  for(const s of [-1,1]){
    body.pipe(new V(.608*s,-.206,-.641),new V(.608*s,.206,-.641),.018,0xc68449);
    for(const b of [-1,1]){
      const a=new V(.608*s,b*.207,-.641);
      body.pipe(a,a.clone().addScaledVector(Z,-.27),.022,white);
      body.box(.606*s,b*.219,-.793,.17,.08,.11,silver);
    }
    for(let j=0;j<5;j++){
      body.box(s*.71,-.157+j*.063,-.732,.104,.051,.056,charcoal);
      body.box(s*.71,-.157+j*.063,-.697,.069,.012,.02,j===0?0x65a7b5:silver);
    }
  }
  if(!withHand){
    // Observation port inspired by NASA Reference Guide to the ISS,
    // NP-2015-05-022-JSC, Cupola, p. 35. Reconstructed layout.
    // A blue handrail on two bent brackets bolted to the frame.
    const blue=0x3563a4;
    const grip=new V(-.488,0,-.732);
    for(const sign of [-1,1]){
      const bend=grip.clone().addScaledVector(Y,sign*.161);
      const base=bend.clone().add(new V(-.018,sign*.038,-.036));
      body.pipe(bend,base,.014,blue,18);
      body.pipe(base,new V(base.x,base.y,-.87),.014,silver,18);
      body.pipe(base.clone().addScaledVector(Z,-.023),new V(base.x,base.y,-.854),.028,charcoal,18);
      body.place(new T.SphereGeometry(.014,16,12),bend,blue);
    }
    body.pipe(grip.clone().addScaledVector(Y,-.161),grip.clone().addScaledVector(Y,.161),.014,blue,18);
    // A marker on the dark rim. Follow the ring so nothing floats.
    const tab=new T.BoxGeometry(.071,.024,.004).rotateZ(.77);
    body.place(tab,new V(-.305,.314,-.827),0xf4863d);
    // Robot workstation. The blue-green reticle is illustrative.
    body.box(.515,.046,-.752,.104,.064,.173,charcoal);
    body.box(.463,.045,-.675,.16,.134,.031,0x253041);
    body.box(.463,.049,-.658,.145,.103,.005,0x0c1722);
    body.box(.463,.049,-.654,.136,.093,.003,0x185765);
    for(let i=-3;i<=3;i++){
      const k=i*.014;
      body.box(.463+k,.049,-.652,.001,i?.009:.077,.001,0x95dcd8);
      if(Math.abs(i)<3)body.box(.463,.049+k,-.651,.009,.001,.001,0x95dcd8);
    }
    body.box(.463,.049,-.650,.117,.001,.001,0x95dcd8);
    body.place(new T.TorusGeometry(.023,.00086,5,40),new V(.463,.049,-.649),0xb0fff0);
    for(let i=0;i<6;i++)body.box(.403+i*.014,-.012,-.658,.009,.005,.005,i===0?0x9be8bb:silver);
  }
  room.add(body.mesh());
  const {hand,pose}=withHand?palm():{hand:new T.Group(),pose:(_t:number,_u:number)=>{}};room.add(hand);
  return {room,pose,slide:(u:number)=>{hand.position.y-=u*.57;hand.position.z-=u*.93;}};
}

// An uncrewed supply craft. Long axis along z, twin photovoltaic wings,
// docking collar towards the observer. One draw call, no extra maps.
export function freighter(){
  const m=new Parts();
  const ring=(z:number,r:number,d:number,col:number)=>{
    m.place(new T.TorusGeometry(r,d,7,36),new V(0,0,z),col);
  };
  const barrel=(a:number,b:number,r:number,end:number,c:number)=>{
    m.pipe(new V(0,0,a),new V(0,0,b),r,c,36,end);
  };
  barrel(-1.6,-.91,.86,.97,0x424f66);
  barrel(-.91,.02,.97,.94,0xa9b2b7);
  barrel(.02,1.15,.95,.90,white);
  barrel(1.16,1.61,.9,.52,0xb9b3a8);
  barrel(1.61,1.81,.50,.50,charcoal);
  ring(-1.59,.83,.052,gold);ring(-.92,.97,.04,silver);
  ring(-.065,.95,.055,charcoal);ring(.06,.95,.026,gold);
  ring(1.16,.885,.05,gold);ring(1.75,.49,.046,white);
  ring(1.81,.34,.027,silver);barrel(1.815,1.82,.23,.23,0x111c2e);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=Math.cos(a),y=Math.sin(a);
    m.pipe(new V(.958*x,.958*y,-.89),new V(.933*x,.933*y,0),.032,white,6);
    m.pipe(new V(.94*x,.94*y,.14),new V(.889*x,.889*y,1.14),.019,silver,5);
    if(i%4===0)m.box(.95*x,.95*y,.95,.16,.16,.32,charcoal);
    m.box(.449*x,.449*y,1.856,.044,.044,.036,gold);
  }
  for(const s of [-1,1]){
    m.box(1.14*s,0,-.42,.58,.19,.16,gold);
    m.box(2.84*s,0,-.42,3.08,1.22,.044,gold);
    for(let i=0;i<9;i++){
      const x=(1.492+i*.337)*s;
      m.box(x,0,-.417,.309,1.15,.047,i%2?0x203d72:0x314b85);
      for(let k=-2;k<=2;k++)m.box(x,k*.192,-.39,.31,.008,.003,0x9bb3d2);
    }
    m.pipe(new V(.65*s,.62,1),new V(.82*s,1.39,.82),.022,white);
    m.box(.82*s,1.39,.82,.15,.09,.21,charcoal);
  }
  // Recessed nozzle. Local +z is the nose, exhaust goes towards -z.
  barrel(-1.86,-1.59,.39,.21,charcoal);ring(-1.86,.36,.045,silver);
  return m.mesh();
}
