import * as T from 'three';
import { smoothstep } from '../core/math';
import type { State } from './journey';

// The engines and the streak of heated air are illustrations. A single
// feathered texture each, prepared at startup. No full-screen bloom pass.
export function plume(streak:boolean){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=64;
  const ctx=canvas.getContext('2d')!;
  const pixels=ctx.createImageData(256,64);
  for(let i=0;i<256*64;i++){
    const x=(i%256)/255,y=(Math.floor(i/256)-31.5)/32;
    const r=y/(.31+.57*(1-x)),tip=streak?.92:1;
    const core=Math.exp(-r*r*17)*x;
    const warm=Math.exp(-r*r*3)*smoothstep(0,tip,x);
    const cutoff=streak?1-smoothstep(.9,1,x):1;
    pixels.data.set([255,118+235*core,41+276*core,Math.min(1,core*1.62+warm*.8)*255*cutoff],4*i);
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(1,1).translate(streak?-.405:-.5,0,0);
  const mat=new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,blending:streak?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide});
  mat.forceSinglePass=true;
  return new T.Mesh(geo,mat);
}

export function positionCraft(ship:T.Mesh,jet:ReturnType<typeof plume>,u:State,time:number,fit:number,chart:number,remaining:number,turn:number){
  const d=u.direction,down=d==='down',sign=d==='back'?-1:1;
  const approach=u.stage==='cargo'?1-smoothstep(0,1.45,u.age):0;
  const heading=smoothstep(0,turn,time)*(remaining>=0?1:0);
  const fire=smoothstep(turn-.08,turn+.15,time)*(1-smoothstep(turn+.54,turn+.96,time));
  const depart=smoothstep(turn,turn+2.88,time)*(remaining>=0?1:0);
  const stay=remaining<0?1:1-smoothstep(turn,turn+2.88,time);
  // A drag carries the model before release. After the arc a fresh
  // vehicle comes back to the same starting point for the next try.
  const drag=2.38*stay;
  const x=(-.045+.046*Math.sin(u.t*.67)-2.44*approach+(down?0:sign*1.1*depart))*fit;
  ship.position.set(x+drag*u.dragX,.062+.017*Math.sin(u.t)-drag*u.dragY-(down?.82*depart:0),-2.6);
  ship.scale.setScalar(.203*fit*(1-.57*depart)*(1-smoothstep(.04,.98,chart)));
  const rest=new T.Quaternion().setFromEuler(new T.Euler(.17,-.54+.081*Math.sin(.54*u.t),.135));
  const attitude=new T.Quaternion().setFromEuler(down?new T.Euler(1.39,0,.12):new T.Euler(0,sign*1.36,.68));
  ship.quaternion.copy(rest).slerp(attitude,heading);
  jet.visible=fire>0;
  if(jet.visible){
    jet.position.set(0,0,-1.86);
    jet.rotation.set(0,-Math.PI/2,0);
    // Keep the plane of the plume broadside to the observer, even
    // during a radial impulse.
    jet.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),down?Math.PI/2:-.68));
    jet.scale.set(2.96*fire,1.66+.17*Math.sin(time*33),1);
    jet.material.opacity=fire;
  }
}
