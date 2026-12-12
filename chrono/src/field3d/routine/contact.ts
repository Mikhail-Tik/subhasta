import * as THREE from 'three';
import type { Ground } from '../ground';

/** Soft ground contact in one transparent pass. Project all corners onto the
 * same triangle grid as the feet, including at a change in the street grade. */
export function contacts(g:Ground, count:number) {
  const geo=new THREE.BufferGeometry(), coords=new THREE.BufferAttribute(new Float32Array(12*count),3);
  const uv:number[]=[], indices:number[]=[];
  for (let i=0;i<count;i++) {
    const k=i*4;
    indices.push(k,k+1,k+2,k+2,k+3,k);
    uv.push(-1,-1,-1,1,1,1,1,-1);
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
      void main(){ gl_FragColor=vec4(.085,.07,.05,.39*max(0.,exp(-3.*dot(q,q))-.05)); }
    `,
  });
  const mesh=new THREE.Mesh(geo,mat);
  mesh.frustumCulled=false;
  mesh.name='Контактные тени';
  let k=0;
  return {
    mesh,
    add(x:number,z:number,bearing:number,rx:number,rz:number) {
      const c=Math.cos(bearing),s=Math.sin(bearing);
      for (let i=0;i<4;i++) {
        const dx=i<2?-rx:rx, dz=i===0||i===3?-rz:rz;
        const X=x+dx*c-dz*s, Z=z+dx*s+dz*c;
        coords.setXYZ(k++,X,g.heightAt(X,Z)+.017,Z);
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
