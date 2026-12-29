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

// These projected shadows are unlit in both passes. A raw program has no
// output colour-space or tone-mapping variants in the reflection.
const projection=`precision highp float;
  in vec3 position; in vec2 uv; out vec2 v;
  uniform mat4 projectionMatrix,modelViewMatrix;
  void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const ink='precision highp float;in vec2 v;out vec4 shade;';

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
    const shadow = new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,
      transparent:true,depthWrite:false,
      vertexShader:projection,
      fragmentShader:ink+'void main(){float k=1.-smoothstep(.0,1.,dot(v,v));shade=vec4(.039,.028,.021,.54*k*k);}',
    }));
    shadow.renderOrder=-2;
    shadow.name='Тени у земли';
    group.add(shadow);
  }
  return {mark,finish};
}

/** Broad penumbra on the sand beyond the small high-resolution shadow map.
 * Project a tapered silhouette down the solar ray. At noon it lies at the feet.
 * Keep the projection out of the river and off elevated walkways. */
export function longShadows(group:THREE.Group){
  const people:number[][]=[], p:number[]=[],uv:number[]=[],ix:number[]=[];
  const material=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,
    uniforms:{opacity:{value:0}},
    vertexShader:projection,
    fragmentShader:ink+`uniform float opacity;
      void main(){
        float width=.61+.23*smoothstep(.28,.53,v.y)-.37*smoothstep(.78,.93,v.y);
        float edge=1.-smoothstep(width-.34,width+.09,abs(v.x));
        shade=vec4(.048,.049,.074,opacity*edge*(1.-smoothstep(.9,1.,v.y)));
      }`,
    transparent:true,side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false
  });
  const g=new THREE.BufferGeometry();
  const mark=(x:number,z:number,h:number)=>{
    if(x>1.6 || x<-58) return;
    people.push([x,z,h]);
    for(let i=0;i<=13;i++){
      const start=p.length/3;
      for(const k of [-1,1]) {p.push(x,0,z);uv.push(k,i/13);}
      if(i) ix.push(start-2,start,start+1,start-2,start+1,start-1);
    }
  };
  const finish=()=>{
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix);
    const mesh=new THREE.Mesh(g,material);
    mesh.name='Тени от низкого солнца';mesh.renderOrder=-3;
    group.add(mesh);
  };
  const light=(dir:THREE.Vector3)=>{
    const dst=g.getAttribute('position');
    const ground=Math.max(.01,Math.hypot(dir.x,dir.z)), y=Math.max(.16,dir.y);
    let j=0;
    for(const [x,z,h] of people as [number,number,number][]){
      for(let i=0;i<=13;i++)for(const k of [-1,1]){
        const w=k*h*.218,d=h*i/(y*13);
        const u=x-dir.x*d+dir.z*w/ground, v=z-dir.z*d-dir.x*w/ground;
        dst.setXYZ(j++,u,Math.max(.003,silt(u,v))+.009,v);
      }
    }
    dst.needsUpdate=true;
    g.computeBoundingSphere();
    material.uniforms.opacity!.value=.48*smooth(0,.24,dir.y)*smooth(.93,.45,dir.y);
  };
  return {mark,finish,light};
}

// Narrow shoal behind the chest-deep adults. The curve passes between
// the listener and the father and levels out at the boy's starting place.
export const childLine=(x:number)=>5.14+.31*smooth(5.6,8.61,x)-.51*smooth(1.2,4.1,x)*smooth(7.7,4.12,x);
export const childBed=(x:number,z:number)=>silt(Math.min(x,.28),z)*(1-smooth(.25,1.7,x))
  -.67*smooth(.28,6.09,x);

// A continuous bed under the landing. Flat pockets reach right under the
// feet of each standing person. The river surface remains at its recorded level.
export function riverBed(people:readonly {at:readonly number[],depth?:number,path?:unknown}[]){
  const anchors=people.filter(p=>p.depth && !p.path);
  // The readers stand at ground zero, even where the natural shelf dips
  // below the surface. Carry sand out from the bank to both feet. Derive
  // the footprint from the cast, so it follows any change of blocking.
  const margin=people.filter(p=>!p.depth && !p.path && p.at[0]!>0 && p.at[0]!<1.6);
  return (x:number,z:number)=>{
    const sand=silt(x,z);
    let bed=-.08-Math.min(2.94,.16*x+.04*noise2(x,z));
    let nearest=9;
    for(const a of anchors){
      const d=Math.hypot(x-a.at[0]!,z-a.at[1]!);
      if(d<nearest)nearest=d;
    }
    let sum=0,weight=0;
    for(const a of anchors) {
      const d=Math.hypot(x-a.at[0]!,z-a.at[1]!);
      const w=smooth(nearest+.72,nearest+.025,d);
      weight+=w;sum-=a.depth!*w;
    }
    if(weight)bed+=(sum/weight-bed)*smooth(2,.45,nearest);
    // The moving elder follows the channel between the three waypoints.
    if(z>=-6.5 && z<=14.5){
      const line=z<5?14+(z+6)*2/11:16-(z-5)*2/9;
      bed+=(-1-bed)*smooth(.92,.39,Math.abs(line-x));
    }
    let y=sand+(bed-sand)*smooth(1.72,2.5,x);
    if(x>-.14 && x<2.5)for(const p of margin){
      const dx=x-p.at[0]!,dz=z-p.at[1]!;
      const reach=smooth(.94,.47,Math.hypot(dx>0?1.16*dx:.52*dx,dz));
      y+=(.004-y)*reach*smooth(-.14,.22,x);
    }
    // Two shallow bars at the landing and behind the families. Keep the
    // original level below each person, including the woman beside the bar.
    const bar=smooth(1.25,.32,Math.hypot(x-12.53,z-5.15))*smooth(.34,.72,nearest);
    y+=(-.131-y)*bar;
    const ledge=smooth(.92,.24,Math.abs(z-4.87))*smooth(2,.98,x);
    if(x>.16)y+=(.001-y)*ledge*smooth(.16,.56,x);
    if(x>0 && x<8.92 && z>4 && z<6.2){
      const width=smooth(.47,.141,Math.abs(z-childLine(x)))*smooth(8.92,8.59,x);
      y+=(childBed(x,z)-y)*width;
    }
    return y;
  };
}
