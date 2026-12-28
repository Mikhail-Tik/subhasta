import * as THREE from 'three';
import { noise2, smooth } from '../wind';

/** The bank meets the existing sand plane away from the landing. Sample the same
 *  surface for footprints, the bottoms of garments and contact shadows. */
export function silt(x:number,z:number) {
  const grain=noise2(x*7,z*7), edge=noise2(x,z*.66);
  const y=.011+.018*grain+.021*edge-.13*Math.max(0,x+.24-edge)**1.7;
  return y-.08*smooth(5,8,-x)-.08*smooth(17,19,Math.abs(z-5));
}

export type Contact = (x:number,z:number,width:number) => void;

/** Attenuation of indirect light underneath groups and bundles. The sun's own
 *  shadows are cast by the meshes. Keep these soft footprints on one draw. */
export function contacts() {
  const p:number[]=[], uv:number[]=[], ix:number[]=[];
  const mark:Contact = (x,z,radius)=>{
    const start=p.length/3;
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const u=x+radius*i, v=z+.86*radius*j;
      p.push(u,Math.max(.004,silt(u,v))+.011,v);
      uv.push(i,j);
    }
    for(const at of [0,1,3,4]){
      const k=start+at;
      ix.push(k,k+1,k+3,k+1,k+4,k+3);
    }
  };
  function finish(group:THREE.Group) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);
    const shadow = new THREE.Mesh(g,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v; void main(){float k=1.-smoothstep(.0,1.,dot(v,v));gl_FragColor=vec4(.039,.028,.021,.54*k*k);}',
    }));
    shadow.renderOrder=-2;
    shadow.name='Тени у земли';
    group.add(shadow);
  }
  return {mark,finish};
}
