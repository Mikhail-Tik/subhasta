import * as T from 'three';
import { Batch, noise, paint, random, tau, type Point } from './forms';

// A stack of lit eddies. Shared texture, sorted back to front at construction.
// Motion is analytic, so seeking does not require a particle warm-up.
export function plumeTexture() {
  const f=noise(240);
  return paint(256,ctx=>{
    const p=ctx.createImageData(256,256);
    for(let j=0;j<256;j++) for(let i=0;i<256;i++) {
      const x=i/128-1, y=j/128-1;
      let n=0;
      for(let k=1;k<=64;k*=2) n+=(f(x*k+9,y*k+8)-.5)/k**.65;
      const d=1-Math.hypot(x,y);
      const a=T.MathUtils.smoothstep(d+.66*n,.02,.98)*T.MathUtils.smoothstep(d,0,.46);
      const c=211+58*x-24*y-157*n;
      p.data.set([c,c,c+4,a*245],(256*j+i)*4);
    }
    ctx.putImageData(p,0,0);
  });
}
import { openings } from './windows';
import { exposure, flight, ramp } from './moment';

// Instanced billboards use local directions of drift, not screen coordinates.
// Place the old smoke first, the new wisps at the windows last.
export function smoke(scene:T.Scene) {
  const map=plumeTexture(), rand=random(8128), pose=new T.Object3D();
  const count=204, particles=new T.InstancedMesh(new T.PlaneGeometry(),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.87,fog:false}),count);
  particles.frustumCulled=false;particles.renderOrder=1;
  scene.add(particles);
  const params=Array.from({length:count},(_,i)=>({
    id:1+i%3, seed:rand()*tau,drift:rand()-.5, offset:rand(), spin:rand()-.5, size:.54+rand()*.68,
  }));
  const soot=new T.Color(0x231f21),ash=new T.Color(0x9e9ba0),tone=new T.Color();
  particles.setColorAt(0,soot);
  return (s:number)=>{
    params.forEach(({id,seed,drift,offset,spin,size},i)=>{
      const [x,y,z]=openings[id];
      const layer=Math.floor(i/3);
      const t=(1-(layer+offset)/68+s*.018+1)%1;
      particles.setColorAt(i,tone.copy(soot).lerp(ash,t*.48+offset*.1));
      const h=74*t**1.42, w=size*(3.45+37*t**1.13);
      const bend=Math.sin(6*t+seed+s*.27);
      pose.position.set(x+1.5*t+26*t*t+drift*w*.69+.25*bend*w,y+h-.3+drift*w*.36,
        z+1.35+Math.min(4,h*.4)+offset*(1+7*t));
      pose.rotation.z=seed+spin*s*.41;
      pose.scale.set(w,w*(1.16+.18*bend),1);
      pose.updateMatrix();particles.setMatrixAt(i,pose.matrix);
    });
    particles.instanceMatrix.needsUpdate=true;particles.instanceColor!.needsUpdate=true;
  };
}

export function discharge(scene:T.Scene,muzzle:Point) {
  const map=plumeTexture(), rand=random(697);
  const flashLight=new T.PointLight(0xffe5bb,0,61);
  flashLight.position.set(...muzzle);scene.add(flashLight);
  // The incandescent core breaks up at the boundary of several
  // overlapping gas lobes. Cut the edge with the same turbulent field
  // used in the first cold billow. Keep the silhouette of the muzzle.
  const shine=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,fog:false});
  const flash=new T.InstancedMesh(new T.PlaneGeometry(),shine,32);
  flash.position.copy(flashLight.position);flash.renderOrder=5;
  const gas=new T.Object3D(),flame=random(1593);
  for(let i=0;i<32;i++){
    const turn=tau*flame(),span=i<8?.059:flame()**.75*.72;
    const width=.58+flame()*.85;
    gas.position.set(Math.sin(turn)*span-.047,.11+Math.cos(turn)*span,-.11-flame()*.86);
    gas.scale.set(width,width*(.66+flame()*.56),1);
    gas.rotation.z=tau*flame();gas.updateMatrix();
    flash.setMatrixAt(i,gas.matrix);
    flash.setColorAt(i,new T.Color(i<8?0xffeed4:i%4?0xffaf4a:0xb25b24));
  }
  scene.add(flash);
  const impact=new T.Vector3(...openings[0]);
  const hole=new Batch();
  hole.box([0,0,0],[2.56,2.6,.12],0x191617);
  for(let i=0;i<33;i++){
    const a=i*tau/33;
    hole.box([1.25*Math.cos(a),1.36*Math.sin(a),.19],[.3+rand()*.56,.2+rand()*.62,.2],i%4?0x373435:0x83796b,[.2,0,rand()]);
  }
  const scar=hole.mesh(scene);
  scar.position.copy(impact);scar.position.z+=.17;
  // The lit sash covers the dark opening until it separates from the masonry.
  const frame=new Batch();
  frame.box([0,0,0],[2.61,2.71,.065],0x657584);
  for(const x of [-1.29,.31,1.29])frame.box([x,0,.07],[.145,2.78,.13],0xdad6ca);
  for(const y of [-1.31,.51,1.31])frame.box([0,y,.08],[2.7,.14,.15],0xe0dac8);
  const sash=frame.mesh(scene);
  const chips=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xffffff}),100);
  chips.frustumCulled=false;scene.add(chips);
  const fragments=Array.from({length:chips.count},(_,i)=>{
    chips.setColorAt(i,new T.Color([0x443c38,0xfff7e9,0x726458,0xe0d8cd][i%4]));
    return {vx:rand()*25-12.5,vy:rand()*12-4,vz:rand()*13+2,r:.12+rand()**3*.5};
  });
  // Separate bursts at the facade, around the track, over the deck and out
  // of the muzzle. Age controls diameter and dissipation independently.
  const bursts=[
    {at:impact,lag:flight,base:3,grow:26,c:0xfff5e2,decay:.86,n:34},
    {at:new T.Vector3(6.78,.07,-28.9),lag:.027,base:.73,grow:7.5,c:0xe4d4b8,decay:1.2,n:34},
    {at:new T.Vector3(6.78,1.54,-28.9),lag:.015,base:.5,grow:3.4,c:0xf1e5d1,decay:1.91,n:19},
    {at:flashLight.position,lag:0,base:.98,grow:10.6,c:0xf9f6e8,decay:.82,n:34},
    {at:impact,lag:flight+.23,base:1,grow:7.9,c:0x393538,decay:.07,n:25},
    {at:new T.Vector3(4.7,.04,-29),lag:.064,base:.92,grow:4.2,c:0xdbc9ae,decay:.92,n:45},
  ].map((b,i)=>{
    const m=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,color:b.c,fog:false,
    }),b.n);
    m.renderOrder=[2.7,3.5,3.6,3,2,4][i]; m.frustumCulled=false;scene.add(m);
    const p=Array.from({length:b.n},(_,j)=>({a:j*tau/b.n,w:.65+rand()*.85,r:rand(),speed:rand()+.4}));
    return {...b,m,p};
  });
  const puff=new T.Object3D();
  return (dt:number)=>{
    const t=Math.max(dt,0);
    const pulse=exposure(dt);
    flashLight.intensity=6600*pulse;
    flash.visible=pulse>.02;
    flash.scale.setScalar(1.65+1.76*ramp(t,0,.034));shine.opacity=Math.min(1,1.63*pulse);
    const e=dt-flight;
    scar.visible=e>=0;
    sash.visible=e<3.98;
    const f=Math.max(0,e);
    sash.position.set(impact.x-.13-6.1*f,impact.y+2.3*f-4.9*f*f,impact.z+.02+9.7*f);
    sash.rotation.set(4.9*f,-3.8*f,2.19*f);
    chips.visible=e>=0 && e<4.3;
    if(chips.visible) {
      fragments.forEach(({vx,vy,vz,r},j)=>{
        puff.position.set(impact.x+vx*e,impact.y+vy*e-4.9*e*e,impact.z+.5+vz*e);
        puff.scale.set(r*(j%7===0?2.4:1),.61*r,r*(1-ramp(e,2.6,4.3)));
        puff.rotation.set(e*vx,e*vy,e*vz*2);puff.updateMatrix();chips.setMatrixAt(j,puff.matrix);
      }); chips.instanceMatrix.needsUpdate=true;
    }
    bursts.forEach(({m,lag,base,grow,decay,p,at},layer)=>{
      const age=dt-lag;
      m.visible=age>=0 && age<6/decay;
      if(!m.visible)return;
      const ground=layer===1, deck=layer===2, dust=ground||deck, front=layer===5;
      m.material.opacity=(front?.49:dust?.81:.99)*Math.exp(-age*decay)*ramp(age,0,.026);
      if(front&&age>1.83){m.visible=false;return;}
      p.forEach(({a,w,r,speed},i)=>{
        const u=age*speed, v=Math.sqrt(Math.min(u,3)), dx=Math.cos(a),dy=Math.sin(a);
        const size=w*(base+v*grow);
        const radius=r*(ground?2.45+v*6.5:deck?2.56:size*.46);
        if(front){
          // The moving band lifts local road grit. Along the viewer's lane
          // the front arrives before the slower roll from beneath the tank.
          const x=(i%15-7)*1.21+(r-.5)*1.9;
          const z=at.z+Math.min(39,age*(31+speed*5))+dy*3.6-2*dx;
          puff.position.set(x,.09+r*.65+age*r*.83,z);
          puff.scale.set(size*1.14,size*(.28+.25*r),1);
          puff.rotation.set(0,0,dx*.19);
        }else{
          const lift=layer===4?age*2.08:layer===3?1.9*age:age*.93;
          puff.position.set(at.x+dx*radius+age*(layer===3?3.3:.91),
            at.y+(dust?.13+v*r*.81:dy*radius+lift),
            at.z+(dust?dy*radius:layer===3?-v*6*r:3+v*6*r));
          puff.scale.set(size,dust?.42*size:size,1);
          puff.rotation.set(0,0,dust?.11*dy:a+age*(.5-r));
        }
        puff.updateMatrix();m.setMatrixAt(i,puff.matrix);
      });
      m.instanceMatrix.needsUpdate=true;
    });
  };
}
