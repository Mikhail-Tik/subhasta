import * as T from 'three';
import handFile from './hand.dat?url&no-inline';
import { crank } from './crank';
import type { Lens } from './camera';

async function geometry(signal: AbortSignal) {
  const file=await fetch(handFile,{signal});
  if (!file.ok || !file.body) throw Error('Не загрузилась модель кисти');
  const data=await new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [n,faces]=new Uint32Array(data,0,2);
  const packed=new Int16Array(data,8,n*4);
  const p=new Float32Array(3*n), kind=new Uint8Array(n);
  for (let i=0;i<n;i++) {
    for(let j=0;j<3;j++) p[i*3+j]=packed[i*4+j]/32;
    kind[i]=packed[i*4+3];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('kind',new T.BufferAttribute(kind,1));
  g.setIndex(new T.BufferAttribute(new Uint16Array(data,8+n*8,faces*3),1));
  return g;
}

// Project baked illumination from the reference camera onto the actual
// contact surfaces. Steel and fingertips share the WebGL depth buffer.
const handVertex=/* glsl */ `
uniform vec3 eye,front,right,down;
uniform vec2 crop,extent;
uniform float lens,travel,bend,breath,roll,rise;
attribute float kind;
varying float surface;
varying vec3 imageCoord;
void main(){
  vec3 r=position-eye;
  imageCoord=vec3(dot(r,right)*lens,dot(r,down)*lens,dot(r,front));
  surface=kind;
  vec3 p=position;
  float wrist=smoothstep(170.,300.,p.x);
  // Slide the shaft through the fingers to the balance point, turn
  // between thumb and index, then catch it by the other end.
  float lift=sin(roll);
  float a=.48*sin(2.*roll)*(1.-.68*wrist);
  vec2 local=p.xz-vec2(168.,61.);
  p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*local+vec2(168.,61.);
  p.x-=travel+wrist*bend+lift*26.;
  p.z+=lift*rise*(1.-.46*wrist);
  p.y-=lift*(6.+max(0.,p.z-140.)*.12);
  p.z+=breath*wrist;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const handFragment=/* glsl */ `
uniform sampler2D hand;
uniform vec2 crop,extent;
varying float surface;
varying vec3 imageCoord;
void main(){
  vec2 f=.5+(imageCoord.xy/imageCoord.z-crop)/extent;
  vec4 a=texture2D(hand,vec2(f.x,1.-f.y));
  vec3 fallback=surface<1.5?vec3(.51,.31,.21):surface<2.5?vec3(.43,.32,.21):vec3(.065,.049,.046);
  vec3 seed=fract(floor(f.xyx*1860.)*.1031);
  seed+=dot(seed,seed.yzx+33.33);
  float grain=fract((seed.x+seed.y)*seed.z)-.5;
  gl_FragColor=vec4(mix(fallback,a.rgb,smoothstep(.12,.7,a.a))+.024*grain,1.);
}`;
const metalVertex=/* glsl */ `
varying vec3 p,world,n;
void main(){
  p=position;
  world=(modelMatrix*vec4(position,1.)).xyz;
  n=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const metalFragment=/* glsl */ `
varying vec3 p,world,n;
uniform float pole,cart;
uniform bool inTube;
uniform vec3 eye;
float stripe(float x,float c,float w) {
  float u=(x-c)/w;
  return exp(-u*u);
}
void main(){
  if(inTube && world.x+cart<4.){
    float t=(4.-cart-eye.x)/(world.x-eye.x);
    if(length(mix(eye,world,t).yz-vec2(0.,61.))>10.319)discard;
  }
  vec3 nn=normalize(n),v=normalize(eye-world);
  float a=dot(nn,normalize(vec3(-.16,-.32,.935)));
  float b=dot(nn,normalize(vec3(-.14,-.94,.3)));
  float q=dot(nn,normalize(vec3(-.08,.22,.98)));
  vec3 steel=vec3(.085,.092,.112)+vec3(.21,.208,.203)*stripe(a,.91,.11)
   +vec3(.30,.38,.5)*stripe(b,.985,.026)+vec3(.63,.46,.28)*stripe(q,.98,.015)
   +vec3(.13,.14,.17)*stripe(b,.88,.12);
  steel+=vec3(.20,.18,.16)*pow(1.-max(0.,dot(nn,v)),3.);
  steel*=.74+.26*smoothstep(.0,.11,107.95-abs(p.x));
  float dist=107.95+p.x*pole;
  float ring=abs(dist-11.);
  // Only the north-seeking pole is marked. The design of the mark
  // is a reconstruction, independent of the signed field strength.
  float border=1.-smoothstep(4.8,5.1,ring);
  vec3 enamel=vec3(.62,.155,.056)*(.57+.58*max(a,0.))+.10*steel;
  vec3 painted=mix(steel,enamel,border)+vec3(.94,.61,.25)*stripe(ring,5.,.46);
  // A light engraved N on the round surface, seen from both cameras.
  vec2 t=vec2((dist-11.)/3.,dot(p.yz,normalize(vec2(.88,.48)))/3.9);
  float letter=min(abs(abs(t.x)-.72),abs(t.y+1.34*t.x)*.61);
  if(abs(t.y)<1. && abs(t.x)<1. && p.z>0.)
    painted=mix(painted,vec3(1.,.92,.63),1.-smoothstep(.09,.24,letter));
  if(inTube) painted*=.58+.42*smoothstep(1.,20.,world.x+cart);
  gl_FragColor=vec4(painted,1.);
}`;

export async function apparatus(signal:AbortSignal) {
  const wheel=crank();
  const shape=await geometry(signal);
  const uniforms={
    eye:{value:new T.Vector3()},front:{value:new T.Vector3()},right:{value:new T.Vector3()},down:{value:new T.Vector3()},
    crop:{value:new T.Vector2()},extent:{value:new T.Vector2()},lens:{value:1},hand:{value:new T.Texture()},
    rise:{value:51},cart:{value:0},roll:{value:0},travel:{value:0},bend:{value:0},breath:{value:0},pole:{value:1},inTube:{value:true},
  };
  const hand=new T.Mesh(shape,new T.ShaderMaterial({uniforms,vertexShader:handVertex,fragmentShader:handFragment,side:T.DoubleSide}));
  hand.frustumCulled=false;
  const shaft=new T.CylinderGeometry(9.525,9.525,215.9,80).rotateZ(-Math.PI/2);
  const magnet=new T.Mesh(shaft,new T.ShaderMaterial({uniforms,vertexShader:metalVertex,fragmentShader:metalFragment}));
  function camera(c:Lens,tex:T.Texture) {
    for(const key of ['eye','front','right','down','lens'] as const) uniforms[key].value=c[key];
    // At the landscape crest the lower end clears the table by at least
    // 61 - hypot(107.95 - 51, 9.525) mm, with the marked tip still in view.
    uniforms.rise.value=c.tall ? 78 : 51;
    uniforms.crop.value=c.uv; uniforms.extent.value=c.size;
    uniforms.hand.value=tex;
  }
  function move(stroke:number,bend:number,breath:number,pole:number,roll:number,lift:number,rotation:number,cart:number) {
    uniforms.cart.value=cart;
    const drive=lift>.5;
    const t=Math.max(0,2*lift-1);
    wheel.foot.visible=drive;
    wheel.foot.position.x=99+490*(1-t);
    wheel.rotor.rotation.z=rotation;
    hand.visible=!drive;
    magnet.scale.x=drive?.60:1;
    magnet.rotation.z=drive?rotation:0;
    if(drive){
      magnet.rotation.y=0;
      uniforms.inTube.value=false;
      uniforms.pole.value=pole;
      magnet.position.set(wheel.foot.position.x,0,61);
      return;
    }
    stroke-=lift*980;
    uniforms.travel.value=stroke;
    uniforms.bend.value=bend;
    uniforms.breath.value=breath;
    uniforms.pole.value=pole;
    uniforms.roll.value=roll;
    uniforms.inTube.value=!roll;
    magnet.rotation.y=roll;
    magnet.position.set(124.95-stroke+17*Math.sin(roll),-6*Math.sin(roll),61+uniforms.rise.value*Math.sin(roll));
  }
  return {hand,magnet,camera,move,wheel,dispose() {
    wheel.dispose();
    shape.dispose(); shaft.dispose(); hand.material.dispose(); magnet.material.dispose();
  }};
}
