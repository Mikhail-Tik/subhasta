import * as T from 'three';
import { Calm } from '../field3d/shared/calm';
import bench from './bench.webp?url&no-inline';
import grip from './grip.webp?url&no-inline';
import portrait from './portrait.webp?url&no-inline';

// Screen coordinates in units of the width of the original 16:9 plate.
// This is the lens and eye of tools/faraday/room.py. Positive y is down.
const eye = new T.Vector3(234, -416, 434);
const front = new T.Vector3(20, 21, 66).sub(eye).normalize();
const right = front.clone().cross(new T.Vector3(0,0,1)).normalize();
const down = front.clone().cross(right).normalize();
const focal = 51 / 36;
export function project(x: number, y: number, z: number) {
  const r = new T.Vector3(x,y,z).sub(eye);
  return new T.Vector2(r.dot(right), r.dot(down)).multiplyScalar(focal / r.dot(front));
}
const vertexShader = /* glsl */ `
varying vec2 ndc;
void main() {
  ndc = vec2(uv.x,1.-uv.y) - .5;
  gl_Position = vec4(position.xy,0.,1.);
}`;
const fragmentShader = /* glsl */ `
varying vec2 ndc;
uniform sampler2D room, hand;
uniform vec2 span, size;
uniform mat2 rotateBack;
uniform vec3 eye, front, right, down;
uniform float lens, angle;
vec2 imageUV(vec2 p) { return vec2(p.x,1.-p.y); }
float edge(float x, float radius) { return 1.-smoothstep(-radius,radius,x); }

vec3 dial(vec3 color, vec3 ray) {
  // The upper needle hangs 6.8 mm above the printed scale. Project its
  // horizontal motion and the shadow on the scale separately.
  vec2 dir=vec2(sin(angle),cos(angle));
  vec2 transverse=vec2(dir.y,-dir.x);
  vec2 center=vec2(18.,149.);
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
  return mix(color,paint,body*cap);
}
void main() {
  vec2 local=span*ndc;
  vec2 uv=.5+local/size;
  vec2 p=rotateBack*local;
  vec3 ray=front+(p.x*right+p.y*down)/lens;
  vec3 c=texture2D(room, imageUV(uv)).rgb;
  c=dial(c,ray);
  vec2 f=.5+(p-vec2(.48,.4))/1.12;
  vec4 arm=texture2D(hand,imageUV(clamp(f,0.,1.)));
  vec2 shadeAt=p-vec2(.43,.294);
  c*=1.-.34*exp(-dot(shadeAt*vec2(5.,9.),shadeAt*vec2(5.,9.)));
  // Preserve the very fine, matte grain lost in WebP, fixed to the skin.
  vec3 seed=fract(floor(f.xyx*1816.)*.1031);
  seed+=dot(seed,seed.yzx+33.33);
  float grain=fract((seed.x+seed.y)*seed.z)-.5;
  c=mix(c,arm.rgb+.024*grain*smoothstep(.07,.26,arm.r-arm.b),arm.a);
  // The wick and the thin blue rim are smaller than a chroma block in
  // the compressed plate. Restore that colour at the base of the flame.
  vec2 wick=(p-vec2(-.29084,-.1941))*vec2(165.,319.);
  float blue=exp(-dot(wick,wick)*.86)*smoothstep(.2,.72,abs(wick.x));
  c=mix(c,vec3(.31,.51,1.),min(1.,1.27*blue));
  float halo=length((p-vec2(-.294,-.208))*vec2(1.,.85));
  c+=vec3(1.,.52,.18)*.136*exp(-halo*31.);
  gl_FragColor=vec4(c,1.);
}`;

export async function view(root: HTMLElement, signal: AbortSignal) {
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  root.prepend(canvas);
  const scene = new T.Scene(), camera = new T.Camera();
  const loader = new T.TextureLoader();
  const tall = () => root.clientHeight > root.clientWidth;
  let vertical = tall();
  const [roomTex, handTex] = await Promise.all([vertical ? portrait : bench, grip].map((url) => loader.loadAsync(url)));
  const span = new T.Vector2(), size = new T.Vector2();
  const uniforms = {
    room: {value:roomTex}, hand: {value:handTex}, span:{value:span}, size:{value:size},
    rotateBack:{value:new T.Matrix2()}, eye:{value:eye}, front:{value:front},
    right:{value:right}, down:{value:down}, lens:{value:focal}, angle:{value:.5},
  };
  const material = new T.ShaderMaterial({uniforms, vertexShader, fragmentShader, depthTest:false, depthWrite:false});
  const surface = new T.Mesh(new T.PlaneGeometry(2,2), material);
  surface.frustumCulled = false;
  scene.add(surface);
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, {resize, signal});
  function resize() {
    const w=root.clientWidth, h=root.clientHeight;
    renderer.setPixelRatio(calm.ratio(w,h));
    renderer.setSize(w,h,false);
    if (vertical) size.set(.58,.58*2.2);
    else size.set(1,9/16);
    const a=vertical?.8:0;
    uniforms.rotateBack.value.set(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a));
    span.set(w,h).multiplyScalar(Math.min(size.x/w, size.y/h));
  }
  async function orient() {
    const tallNow=tall();
    if (vertical !== tallNow) {
      const next=await loader.loadAsync(tallNow ? portrait : bench);
      if (signal.aborted || tallNow!==tall()) { next.dispose(); return; }
      uniforms.room.value.dispose();
      uniforms.room.value=next;
      vertical=tallNow;
    }
    resize();
    calm.wake();
  }
  addEventListener('resize',orient,{signal});
  resize();
  await renderer.compileAsync(scene,camera);
  renderer.setAnimationLoop((now)=>{
    if (calm.begin(now)===null) return;
    renderer.render(scene,camera);
    calm.end();
    root.dataset.ready='true';
    calm.rest();
  });
  signal.addEventListener('abort',()=>{
    renderer.setAnimationLoop(null);
    surface.geometry.dispose(); material.dispose();
    uniforms.room.value.dispose(); handTex.dispose();
    calm.dispose(); renderer.dispose();
  }, {once:true});
  return {canvas};
}
