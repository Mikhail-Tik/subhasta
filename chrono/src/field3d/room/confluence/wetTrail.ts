import * as THREE from 'three';
import { childBed,silt } from './ground';
import { landingPoints } from './shoal';

// The same contact points drive the legs, splashes and damp impressions.
// Each mark pools around the ball of the foot and barely wets the arch.
export function wetTrail(parent:THREE.Group){
  const vertices:number[]=[],uv:number[]=[],indices:number[]=[],ends:number[]=[],times:number[]=[];
  const dab=(x:number,z:number,w:number,h:number)=>{
    const start=vertices.length/3;
    for(const u of [-1,0,1])for(const v of [-1,0,1]){
      const a=x+u*w,b=z+v*h;
      vertices.push(a,Math.max(.002,childBed(a,b),silt(a,b))+.012,b);
      uv.push(u,v);
    }
    for(const n of [0,1,3,4]){
      const a=start+n;
      indices.push(a,a+1,a+3,a+1,a+4,a+3);
    }
  };
  for(const [j,f] of landingPoints().entries()){
    if(f.y<-.076)continue;
    const k=j%2===0?1:-1;
    dab(f.x+.018,f.z,.052,.041);
    dab(f.x-.039,f.z-.014*k,.073,.024);
    dab(f.x-.077,f.z,.053,.047);
    for(let i=0;i<5;i++)dab(f.x-.111+.005*i,f.z+k*(.027-.014*i),.018-.0015*i,.013-.001*i);
    for(let i=0;i<9;i++)dab(f.x+.15*Math.cos(j*i+.15),f.z+.109*Math.sin(7*i+j),.014,.008);
    times.push(f.at);ends.push(indices.length);
  }
  const geometry=new THREE.BufferGeometry(),material=new THREE.RawShaderMaterial({
    glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,
    vertexShader:`precision highp float;
    uniform mat4 projectionMatrix,modelViewMatrix;
    in vec3 position;in vec2 uv;out vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;
    in vec2 v;out vec4 shade;
    void main(){float r=length(v)+.047*sin(16.*v.x+7.*v.y);
      shade=vec4(.091,.052,.027,.68*(1.-smoothstep(.41,.993,r)));}`});
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
  const trail=new THREE.Mesh(geometry,material);
  trail.visible=false;trail.name='Мокрый след на отмели';parent.add(trail);
  return (t:number)=>{
    let n=0;
    while(n<times.length && times[n]!<=t)n++;
    trail.visible=n>0;
    if(n)geometry.setDrawRange(0,ends[n-1]!);
  };
}
