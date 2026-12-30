import * as T from 'three';
import { V } from './bench';
import { ease } from './physics';

// The value and the derivative of the same gently bevelled planes.
// Interpolating vertex normals across a facet used to break up its reflection.
const crystal = /* glsl */ `
vec4 side(vec3 d, vec3 plane) {
  float a=dot(d,plane);
  return vec4(plane*sign(a),abs(a));
}
vec4 joinPlanes(vec4 a, vec4 b) {
  const float bevel=.11;
  float w=clamp(.5+.5*(a.w-b.w)/bevel,0.,1.);
  return mix(b,a,w)+vec4(0.,0.,0.,bevel*w*(1.-w));
}
vec4 facet(vec3 d) {
  vec4 v=joinPlanes(side(d,vec3(1.,0.,-.19)*1.23),side(d,vec3(0.,1.,.23)*1.43));
  v=joinPlanes(v,side(d,vec3(.19,1.,-.1)*1.54));
  v=joinPlanes(v,side(d,vec3(.75,.71,-.38)*1.25));
  v=joinPlanes(v,side(d,vec3(.55,-.8,.8)*1.18));
  return joinPlanes(v,side(d,vec3(-.85,.89,-.34)*1.15));
}
`;

const vertexShader = /* glsl */ `
vec3 safeUnit(vec3 a){return a*inversesqrt(max(dot(a,a),1e-22));}
uniform float phase, seconds;
varying vec3 P,N,A;
varying float wet;
varying vec3 direction;
${crystal}
// A faceted crystal recedes into a sessile liquid cap. Rounded edges advance
// from the contact patch upwards. Small capillary waves damp away at rest.
vec3 point(vec3 d) {
  float w=smoothstep(.0,1.,phase*1.62-.31*(d.y+1.));
  float solid=1./max(facet(d).w,.00001)+.00022*sin(d.x*22.+d.y*5.)*sin(d.z*16.);
  vec3 a=d*solid*vec3(1.23,1.,.94)+vec3(0.,.63,0.);
  float ripple=.023*sin(5.*d.x+seconds*3.)*cos(6.*d.z+seconds*2.4)*sin(phase*3.14159);
  float edge=1.+.136*(1.-d.y*d.y)-.12*d.y+ripple;
  vec3 b=d*vec3(1.02*edge,.81,.94*edge)+vec3(0.,.48,0.);
  b.y+=.028*sin(d.x*3.+seconds*1.69)*cos(d.z*2.2)+ripple;
  b.y+=.014*sin(7.*d.z+d.x*4.+seconds*1.35);
  return mix(a,b,w);
}
void main() {
  vec3 d=safeUnit(position), t=safeUnit(cross(d,abs(d.x)>.8?vec3(0.,0.,1.):vec3(1.,0.,0.)));
  vec3 s=cross(d,t);
  vec3 n=cross(point(safeUnit(d+.004*t))-point(safeUnit(d-.004*t)),point(safeUnit(d+.004*s))-point(safeUnit(d-.004*s)));
  wet=smoothstep(.02,.98,phase*1.62-.31*(d.y+1.));
  direction=d; A=point(d); N=mat3(modelMatrix)*safeUnit(n);
  P=(modelMatrix*vec4(A,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const fragmentShader = /* glsl */ `
vec3 safeUnit(vec3 a){return a*inversesqrt(max(dot(a,a),1e-22));}
uniform samplerCube room;
uniform mat3 turn;
varying vec3 direction;
${crystal}
uniform sampler2D noiseMap;
uniform vec3 lamp;
uniform float seconds;
varying vec3 P,N,A;
varying float wet;
void main(){
  vec3 v=safeUnit(cameraPosition-P), n=safeUnit(N);
  if(wet<.5) {
    vec3 d=safeUnit(direction);
    vec4 plane=facet(d);
    // Correct for the rounded support function and the crystal's aspect ratio.
    vec3 gradient=plane.xyz+d*(plane.w-dot(plane.xyz,d));
    vec3 face=safeUnit(turn*(gradient/vec3(1.23,1.,.94)));
    n=safeUnit(mix(face,n,smoothstep(0.,.5,wet)));
  }
  vec3 grit=texture2D(noiseMap,A.xz*.38+A.y*.12).rgb-.5;
  float grain=.5+.5*sin(134.*A.x+41.*A.y+grit.x*2.);
  // Skin oil dulls only a patch on the upper facets.
  vec2 thumb=A.xz-vec2(.18,-.21);
  thumb.x+=.31*thumb.y+.106*sin(thumb.y*7.);
  float radial=length(thumb*vec2(.91,1.39));
  float whorl=(.5+.5*sin(140.*radial+grit.g*1.3))*(1.-smoothstep(.19,.49,radial))*smoothstep(.63,1.14,A.y);
  // A film caught at the contact rim. Its fine folds reflect moving light.
  float phi=dot(A.xz,A.xz)>1e-12?atan(A.z,A.x):0.;
  float band=smoothstep(.90,1.1,length(A.xz))*(1.-smoothstep(.35,.83,A.y));
  float fold=sin(87.*phi+seconds*1.38+sin(33.*phi)*1.3+17.*A.y)*.041
            +sin(60.*A.y+phi*3.+sin(19.*phi)+seconds*.87)*.022;
  n=safeUnit(n+(.0008*grit+vec3(grain*.00018,0.,0.))*(1.-wet)
              +vec3(-A.z,.56,A.x)*wet*band*fold);
  vec3 r=reflect(-v,n);
  // Smooth the room on solid planes without blurring the moving liquid mirror.
  vec3 reflected=textureCube(room,r,(1.-wet)*(.33+2.85*whorl)).rgb;
  float spread=max(length(dFdx(r)),length(dFdy(r)));
  float roughness=clamp(log2(max(4.,spread*230.)),2.,6.);
  if(wet<.5)reflected=mix(textureLod(room,r,roughness+whorl*.9).rgb,reflected,smoothstep(0.,.5,wet));
  float rim=pow(max(0.,1.-abs(dot(n,v))),3.);
  float u=max(dot(r,safeUnit(lamp-P)),0.);
  vec3 silver=vec3(.53,.56,.60)*(.66+.32*n.y+.28*grit.y);
  vec3 lit=reflected*vec3(1.51,1.64,1.78)+vec3(.049,.062,.073);
  lit+=vec3(.13,.145,.16)*smoothstep(.05,.99,r.y)*(reflected.r+.13);
  lit+=vec3(.98,.76,.38)*(3.*pow(u,770.)+.58*pow(u,62.));
  vec3 ice=vec3(.48,.68,.88)*(.22+.78*pow(max(0.,dot(r,safeUnit(vec3(-.61,.76,.09)))),12.));
  vec3 polished=.18*silver+.87*lit+ice*.42;
  polished=mix(polished,vec3(.56,.61,.68),whorl*.36);
  polished=mix(polished,vec3(.68,.73,.78),.52*smoothstep(.12,.55,spread));
  vec3 c=mix(polished,lit,wet);
  c+=rim*vec3(.57,.66,.74);
  c*=.34+.66*smoothstep(-.035,.26,A.y);
  gl_FragColor=vec4(c,1.);
}`;

export function galliumDrop(scene:T.Scene, renderer:T.WebGLRenderer, noiseMap:T.Texture, light:T.Vector3) {
  // Capture the actual instrument, window, hand and lamp from just above the
  // palm. The silhouette is only visible to the six faces of the mirror.
  const mirror = new T.WebGLCubeRenderTarget(384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const camera=new T.CubeCamera(.001,4,mirror);
  const shadow=new T.Group();
  const dark=new T.MeshBasicMaterial({color:0x100f16});
  for(const [x,y,z,w,h,d] of [[0,.53,.48,.084,.116,.097],[0,.36,.584,.24,.118,.12],
    [.002,.57,.47,.091,.091,.099],[-.005,.521,.393,.014,.022,.019]]) {
    const part=new T.Mesh(new T.SphereGeometry(1,32,18),dark);
    part.position.set(x,y,z);part.scale.set(w,h,d);shadow.add(part);
  }
  // Light falls across the wall behind the observer through partly closed shutters.
  const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{
    const panel=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));
    panel.position.set(x,y,z);shadow.add(panel);
  };
  wall(0,1.44,0,2.4,.01,2.5,0xbdb7ae);
  for(let i=-3;i<=3;i++)wall(.355*i,1.39,0,.042,.09,2.5,0x2d2015);
  wall(0,.62,1.09,2.4,1.68,.01,0x7c756d);
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)wall(i*.26,.35+j*.26,1.07,.25,.24,.01,0xd3deeb);
  wall(1.,.51,0,.01,1.9,2.4,0x63514a);
  scene.add(shadow);shadow.visible=false;
  const uniforms={turn:{value:new T.Matrix3()},room:{value:mirror.texture},seconds:{value:0},phase:{value:0},lamp:{value:light},noiseMap:{value:noiseMap}};
  const drop=new T.Mesh(new T.SphereGeometry(1,144,88),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms}));
  scene.add(drop);drop.visible=false;
  drop.material.addEventListener('dispose',()=>mirror.dispose());

  // One face per frame behind the aperture. Rendering all six at once would
  // exceed the draw-call budget even though the room is captured only once.
  let face=0;
  function reflect(at:T.Vector3) {
    if(face===0){
      camera.position.copy(at).add(V(0,.017,0));
      camera.coordinateSystem=renderer.coordinateSystem;
      camera.updateMatrixWorld();
      camera.updateCoordinateSystem();
    }
    drop.visible=false;
    shadow.visible=true;
    const target=renderer.getRenderTarget();
    {
      mirror.texture.mipmapsAutoUpdate=face===5;
      renderer.setRenderTarget(mirror,face);
      renderer.render(scene,camera.children[face] as T.PerspectiveCamera);
      face++;
    }
    renderer.setRenderTarget(target);
    shadow.visible=false;
  }
  return function update(palm:boolean, t:number, phase:number, at:T.Vector3, turn:T.Quaternion) {
    drop.visible=palm;
    if(!palm)return true;
    if(face<6) {
      reflect(at);
      if(face<6)return false;
      drop.visible=true;
    }
    drop.position.copy(at);
    drop.quaternion.copy(turn).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2));
    drop.rotateY(.43);
    drop.scale.setScalar(.0104*(1-.047*ease(phase)));
    drop.updateMatrix();
    uniforms.turn.value.setFromMatrix4(drop.matrix);
    uniforms.seconds.value=t;uniforms.phase.value=phase;
    return true;
  };
}
