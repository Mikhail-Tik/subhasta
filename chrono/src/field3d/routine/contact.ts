import * as THREE from 'three';
import type { Ground } from '../ground';

/** Soft ground contact in one transparent pass. Project all corners onto the
 * same triangle grid as the feet, including at a change in the street grade. */
export function contacts(g:Ground, count:number, sun?:THREE.Vector3) {
  // One short footprint and one soft projection per actor share the same batch.
  count *= 2;
  const geo=new THREE.BufferGeometry(), coords=new THREE.BufferAttribute(new Float32Array(12*count),3);
  const uv:number[]=[], indices:number[]=[];
  for (let i=0;i<count;i++) {
    const k=i*4;
    indices.push(k,k+1,k+2,k+2,k+3,k);
    const u=i%2?4:0;
    uv.push(u-1,-1,u-1,1,u+1,1,u+1,-1);
  }
  geo.setAttribute('position',coords.setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  const mat=new THREE.ShaderMaterial({
    depthWrite:false, transparent:true, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1,
    vertexShader:/* glsl */ `
      varying vec2 q;
      void main(){ q=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }
    `,
    fragmentShader:/* glsl */ `
      varying vec2 q;
      void main(){
        bool projected = q.x > 2.;
        vec2 p = projected ? q - vec2(4.,0.) : q;
        float falloff=1.-smoothstep(.035,1.,dot(p,p));
        gl_FragColor=vec4(.055,.06,.085,falloff*(projected ? .32 : .48));
      }
    `,
  });
  const mesh=new THREE.Mesh(geo,mat);
  mesh.frustumCulled=false;
  mesh.name='Контактные тени';
  let k=0;
  function quad(x:number,z:number,bearing:number,rx:number,rz:number) {
    const c=Math.cos(bearing),s=Math.sin(bearing);
    for (let i=0;i<4;i++) {
      const dx=i<2?-rx:rx, dz=i===0||i===3?-rz:rz;
      const X=x+dx*c-dz*s, Z=z+dx*s+dz*c;
      coords.setXYZ(k++,X,g.heightAt(X,Z)+.017,Z);
    }
  }
  return {
    mesh,
    add(x:number,z:number,bearing:number,rx:number,rz:number) {
      quad(x,z,bearing,rx,rz);
      if (sun && sun.y>.015) {
        const length=Math.min(4.5,1.65/sun.y);
        const dx=-sun.x*length, dz=-sun.z*length;
        quad(x+dx*.45,z+dz*.45,Math.atan2(-dx,dz),rx*.8,.62*Math.hypot(dx,dz)+.22);
      } else {
        quad(x,z,0,0,0);
      }
    },
    commit(){
      geo.setDrawRange(0,k/4*6);
      coords.needsUpdate=true;
      k=0;
    },
    dispose(){ geo.dispose(); mat.dispose(); },
  };
}
