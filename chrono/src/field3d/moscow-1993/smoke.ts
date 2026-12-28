import * as T from 'three';
import { noise, paint, random, tau, type Point } from './forms';

// A stack of lit eddies. Shared texture, sorted back to front at construction.
// Motion is analytic, so seeking does not require a particle warm-up.
function plumeTexture() {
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
export function smoke(scene:T.Scene) {
  const texture=plumeTexture();
  const rand=random(8128), dummy=new T.Object3D();
  const smoke=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    transparent:true,map:texture,depthWrite:false,opacity:.61,fog:false,
  }),145);
  smoke.frustumCulled=false;
  smoke.renderOrder=1;
  scene.add(smoke);
  const eddies=Array.from({length:smoke.count},(_,i)=>{
    const up=i/smoke.count, side=i%4===0;
    const x=(side?-8:-19)+up*48+(rand()-.5)*(8+36*up);
    const y=55+up*102+(rand()-.5)*11;
    const z=-328+rand()*9;
    const size=(13+up*49)*(.6+rand()*.74);
    const col=new T.Color(0x2f2b32).lerp(new T.Color(0xa3a4aa),up*.71+rand()*.24);
    smoke.setColorAt(i,col);
    return {x,y,z,size,a:rand()*tau,up};
  });
  return (seconds:number)=>{
    eddies.forEach(({x,y,z,size,a,up},i)=>{
      dummy.position.set(x+seconds*(.18+.75*up)+Math.sin(a+seconds*.52),y+seconds*(.41+up*.72),z);
      dummy.rotation.z=a+.19*seconds*Math.cos(a);
      dummy.scale.setScalar(size*(1+.08*Math.sin(a+seconds)));
      dummy.updateMatrix();
      smoke.setMatrixAt(i,dummy.matrix);
    });
    smoke.instanceMatrix.needsUpdate=true;
  };
}

export function discharge(scene:T.Scene, muzzle:Point) {
  const light=new T.PointLight(0xffb060,0,10);
  light.position.set(...muzzle);scene.add(light);
  const flash=new T.Sprite(new T.SpriteMaterial({map:paint(128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fffae3');g.addColorStop(.22,'#ffd083ed');g.addColorStop(1,'#ff913000');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  }),blending:T.AdditiveBlending,depthWrite:false}));
  flash.position.copy(light.position);flash.renderOrder=4;scene.add(flash);
  const map=plumeTexture();
  const vapour=[false,true].map(floor=>{
    const cloud=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,color:floor?0x958a7c:0xd0c6ac,
    }),floor?4:6);
    cloud.renderOrder=floor?3:2;
    cloud.frustumCulled=false;
    scene.add(cloud);
    return cloud;
  });
  const puff=new T.Object3D();
  return (elapsed:number)=>{
    const t=Math.max(0,elapsed), pulse=elapsed>=0?Math.exp(-t*20):0;
    light.intensity=120*pulse;
    flash.material.opacity=pulse;
    flash.scale.setScalar(3+t);
    vapour.forEach((cloud,layer)=>{
      const floor=layer===1;
      cloud.material.opacity=(floor ? .43 : .76)*(1-Math.exp(-32*t))*Math.exp(-.67*t);
      for(let j=0;j<cloud.count;j++){
        const i=j+6*layer;
        puff.position.set(muzzle[0]+Math.cos(i*17)*(.64+t*.7)+.64*t,
          floor ? .21 : muzzle[1]+.53*t+.61*Math.sin(i*8),
          muzzle[2]+(floor ? 3 : -1-t)+Math.cos(i));
        puff.scale.setScalar(1+Math.sqrt(t)*(3.8+i*.29));
        puff.rotation.z=i+t*.39;
        puff.updateMatrix();
        cloud.setMatrixAt(j,puff.matrix);
      }
      cloud.instanceMatrix.needsUpdate=true;
    });
  };
}
