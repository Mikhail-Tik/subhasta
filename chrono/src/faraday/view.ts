import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import bench from './bench.webp?url&no-inline';
import grip from './grip.webp?url&no-inline';
import portrait from './portrait.webp?url&no-inline';

import palm from './palm.webp?url&no-inline';
import { optics } from './camera';
import { carriage } from './cart';
import { apparatus } from './apparatus';

const vertexShader = /* glsl */ `
varying vec2 ndc;
void main() {
  ndc = vec2(uv.x,1.-uv.y) - .5;
  gl_Position = vec4(position.xy,0.,1.);
}`;
const fragmentShader = /* glsl */ `
varying vec2 ndc;
uniform sampler2D room;
uniform vec2 span, size;
uniform vec2 center,wickAt,wrist,shift,axis,mouth;
uniform float cart;
uniform vec3 eye, front, right, down;
uniform float lens, angle, reference, zero, extra;
vec2 imageUV(vec2 p) { return vec2(p.x,1.-p.y); }
float edge(float x, float radius) { return 1.-smoothstep(-radius,radius,x); }

vec3 dial(vec3 color, vec3 ray) {
  // The upper needle hangs 6.8 mm above the printed scale. Project its
  // horizontal motion and the shadow on the scale separately.
  vec2 dir=vec2(sin(angle),cos(angle));
  vec2 transverse=vec2(dir.y,-dir.x);

  vec2 p = eye.xy+ray.xy*((49.5-eye.z)/ray.z)-center;
  vec2 shadow = eye.xy+ray.xy*((42.7-eye.z)/ray.z)-center-vec2(4.9,5.7);
  float along=dot(p,dir);
  float across=dot(p,transverse);
  float dist=abs(along);
  float w=min(2.34-.008*dist,(48.-dist)*.13);
  float aa = max(.12,.52*fwidth(across));
  float body=edge(abs(across)-w,aa)*edge(dist-48.,aa);
  vec3 paint=along>0.?vec3(.74,.155,.067):vec3(.065,.082,.125);
  paint+=.09*edge(across,.22)+.1*exp(-abs(across)*5.);
  float blurred=edge(abs(dot(shadow,transverse))-1.9,2.35)*edge(abs(dot(shadow,dir))-46.,4.);
  color*=1.-.34*blurred;
  float cap=smoothstep(3.25,3.95,length(p-vec2(0.,1.1)));
  color=mix(color,paint,body*cap);
  if(reference!=0.){
    vec2 d=vec2(sin(zero+reference),cos(zero+reference));
    float line=edge(abs(dot(p,vec2(d.y,-d.x)))-.58,aa)*edge(abs(dot(p,d)-39.)-13.,aa);
    color=mix(color,vec3(.08,.31,.38),line);
  }
  return color;
}

// The existing winding supplies the highlights and the contact shadow.
// Reconstruct a second, offset layer at the actual cylinder intersection.
vec3 winding(vec3 color,vec3 ray) {
  vec2 o=eye.yz-vec2(0.,61.);
  float s=-dot(o,ray.yz)/dot(ray.yz,ray.yz);
  vec2 nearAxis=o+s*ray.yz;
  float q=19.05*19.05-dot(nearAxis,nearAxis);
  float t=s-sqrt(max(q,0.)/dot(ray.yz,ray.yz));
  vec3 hit=eye+t*ray;
  float across=hit.x+.30*atan(hit.y,hit.z-61.);
  float phase=3.355*across;
  float pitch=cos(phase)*smoothstep(0.,1.,3.14-fwidth(phase));
  float mask=smoothstep(0.,22.,q)*smoothstep(0.,2.,min(-hit.x-1.,164.+hit.x));
  vec3 copper=color*vec3(1.17,.97,.77)+vec3(.15,.052,.005);
  copper*=.91+.35*pitch;
  copper+=vec3(.23,.12,.07)*smoothstep(.7,1.,pitch);
  return mix(color,copper,mask*.69*extra);

}
void main() {
  vec2 local=span*ndc;
  vec2 uv=.5+local/size;
  vec2 p=local;
  vec3 ray=front+(p.x*right+p.y*down)/lens;
  // Shift the bench plane along the projected rail. Preserve the lamp
  // and instrument. The slack between winding and terminals bends.
  if(cart!=0.){
    vec2 relative=p-mouth;
    float y=dot(relative,vec2(-axis.y,axis.x));
    float scale=lens>2.?1.65:1.;
    float fixedPart=smoothstep(.057,.099,-y/scale);
    float base=1.-smoothstep(.136,.208,y/scale);
    float sides=1.-smoothstep(.246,.323,abs(dot(relative,axis)/scale+.123));
    uv+=shift/size*(1.-fixedPart)*base*sides;
  }
  vec3 c=texture2D(room, imageUV(uv)).rgb;
  if(extra>0.) c=winding(c,ray);
  c=dial(c,ray);
  vec2 shade=(p-wrist)*vec2(5.,8.);
  c*=1.-.38*exp(-dot(shade,shade));
  // The wick and the thin blue rim are smaller than a chroma block in
  // the compressed plate. Restore that colour at the base of the flame.
  vec2 wick=(p-wickAt)*vec2(165.,319.);
  float blue=exp(-dot(wick,wick)*.86)*smoothstep(.2,.72,abs(wick.x));
  c=mix(c,vec3(.31,.51,1.),min(1.,1.27*blue));
  float halo=length((p-wickAt+vec2(0.,.015))*vec2(1.,.85));
  c+=vec3(1.,.52,.18)*.136*exp(-halo*31.);
  gl_FragColor=vec4(c,1.);
}`;

type Frame = {stroke:number; cart:number; onCart:boolean; lift:number; rotation:number; turns:number; reference:number; bend:number; breath:number; angle:number; pole:number; roll:number; rest:boolean};
export async function view(root: HTMLElement, signal: AbortSignal, advance: (dt: number)=>Frame) {
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  root.prepend(canvas);
  const scene = new T.Scene();
  const loader = new T.TextureLoader();
  const tall = () => root.clientHeight > root.clientWidth;
  let c=optics(tall());
  const textures=(vertical:boolean)=>Promise.all((vertical?[portrait,palm]:[bench,grip]).map(u=>loader.loadAsync(u)));
  const [[room,hand],rig]=await Promise.all([textures(c.tall),apparatus(signal)]);
  let skin=hand;
  const cart=carriage();
  const span=new T.Vector2();
  function projection() {
    return {axis:c.axis,mouth:c.project(0,0,61),size:c.plate,eye:c.eye,front:c.front,right:c.right,down:c.down,
      lens:c.lens,center:c.dial,wickAt:c.wick};
  }
  const uniforms={shift:{value:new T.Vector2()},cart:{value:0},reference:{value:0},extra:{value:0},zero:{value:0},angle:{value:0},wrist:{value:new T.Vector2()}};
  const fields={...uniforms,room:{value:room},span:{value:span}};
  function setup() {
    for(const [name,value] of Object.entries(projection())) Object.assign(fields,{[name]:{value}});
    rig.camera(c,skin);
  }
  setup();
  const material = new T.ShaderMaterial({uniforms:fields, vertexShader, fragmentShader, depthTest:false, depthWrite:false});
  const surface = new T.Mesh(new T.PlaneGeometry(2,2), material);
  surface.frustumCulled=false;
  surface.renderOrder=-2;
  scene.add(surface,cart.body,rig.hand,rig.magnet,rig.wheel.foot,...rig.wheel.lights);
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, {resize,signal,pixels:CALM_PIXELS_4X});
  function resize() {
    const w=root.clientWidth, h=root.clientHeight;
    renderer.setPixelRatio(calm.ratio(w,h));
    renderer.setSize(w,h,false);
    span.copy(c.fit(w,h));
  }
  let version=0;
  async function orient() {
    const id=++version;
    if (c.tall!==tall()) {
      const next=await textures(tall());
      if (signal.aborted || id!==version) { next.forEach(t=>t.dispose()); return; }
      fields.room.value.dispose(); skin.dispose();
      [fields.room.value,skin]=next;
      c=optics(tall());
      setup();
      material.needsUpdate=true;
    }
    resize();
    calm.wake();
  }
  addEventListener('resize',orient,{signal});
  await orient();
  await renderer.compileAsync(scene,c.camera);
  function point(x:number,y:number) {
    const rect=canvas.getBoundingClientRect();
    return new T.Vector2((x-rect.left)/rect.width-.5,(y-rect.top)/rect.height-.5).multiply(span);
  }
  function draw(dt:number) {
    const state=advance(dt);
    cart.move(state.cart,state.onCart);
    uniforms.cart.value=state.cart;
    uniforms.shift.value=c.project(0,0,61).sub(c.project(-state.cart,0,61));
    uniforms.zero.value=c.zero;
    uniforms.reference.value=state.reference;
    uniforms.extra.value=state.turns>87?1:0;
    uniforms.angle.value=c.zero+state.angle;
    uniforms.wrist.value=state.lift>.5 ? c.project(99+980*(1-state.lift),0,0)
      : c.project(230-state.stroke-state.cart+state.lift*980,-50,0);
    rig.move(state.stroke+state.cart,state.bend,state.breath,state.pole,state.roll,state.lift,state.rotation,state.cart);
    renderer.render(scene,c.camera);
    if (!root.dataset.ready) root.dataset.ready='true';
    return state;
  }
  // An offline recorder supplies elapsed time between exposures. It uses
  // the same input handlers, integration, camera and draw call as the page.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('capture')) {
    const recorder=Object.assign(canvas,{expose:draw});
    recorder.expose(1/60);
  } else renderer.setAnimationLoop((now)=>{
    const dt=calm.begin(now);
    if (dt===null) return;
    const frame=draw(dt || 1/60);
    calm.end();
    if (frame.rest) calm.rest();
  });
  signal.addEventListener('abort',()=>{
    renderer.setAnimationLoop(null);
    surface.geometry.dispose(); material.dispose();
    fields.room.value.dispose(); skin.dispose(); rig.dispose(); cart.dispose();
    calm.dispose(); renderer.dispose();
  }, {once:true});
  return {canvas, point, span, get lens(){return c}, wake:()=>calm.wake()};
}
