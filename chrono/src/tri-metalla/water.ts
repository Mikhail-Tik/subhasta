import * as T from 'three';
import { N, Pool } from '../alkali/pool';
import { DISH } from '../alkali/plates';
import { LIGHT } from '../alkali/light';
import { crest } from '../alkali/burst';

/** The height field is the same one the metal feels. Only a visible water
 * surface gets shaded. All three dishes share one draw and a single atlas. */
export const spacing = .21, tilt = .47, radius = DISH.r - DISH.wall;
const projection = /* glsl */ `
uniform sampler2D table, waves;
uniform vec4 frame, spot[3], source;
uniform float flick, detail[3];
varying vec2 xy;
${LIGHT}
${crest}
vec3 room(vec2 q) {
  vec2 uv = .5+(q-vec2(0.,.056))/vec2(.765,.540);
  return undo(texture2D(table,uv).rgb);
}
vec2 wave(vec2 uv) { return texture2D(waves,uv).rg; }
void main() {
  // q is in the plane of the photograph, in Blender metres. p lies on water.
  vec2 q = (xy-.5)*frame.xy + frame.zw;
  float dx = ${spacing};
  float k = clamp(floor(q.x/dx+.5),-1.,1.);
  int id = int(k+1.);
  vec2 p = vec2(q.x-k*dx,q.y/${tilt});
  vec4 metal = spot[id];
  vec2 d = p-metal.xy;
  float r = length(p);
  float lip = .0205-.47*sqrt(max(0.,.093*.093-p.x*p.x));
  float wet = (1.-smoothstep(.088,.0914,r))*smoothstep(lip-.002,lip+.003,q.y);
  vec3 c = room(q);
  float heat = source.w;
  vec2 lamp = vec2(q.x-dx-source.x, q.y-.47*source.y);
  vec3 violet = vec3(.61,.16,1.)*heat;
  if (wet>0.) {
    vec2 texel = vec2(1./${N}.,1./${N*3}.);
    vec2 uv = (.5+p*5.256)*vec2(1.,.333333)+vec2(0.,float(id)/3.);
    vec2 s = wave(uv);
    vec2 slope = vec2(wave(uv+vec2(texel.x,0)).x-wave(uv-vec2(texel.x,0)).x,
                      wave(uv+vec2(0,texel.y)).x-wave(uv-vec2(0,texel.y)).x)*334.;
    if (id==2) slope+=recoil(p);
    vec2 z = clamp(slope,vec2(-.55),vec2(.55));
    float fine = detail[id];
    // Keep the glass steady: fade the displaced view back into the meniscus.
    vec2 shift = (.022*z+vec2(0.,s.x))*(1.-smoothstep(.073,.091,r));
    vec3 base = room(q+shift);
    vec2 n = p+shift*2.;
    float glint = max(0.,dot(z,vec2(-.52,.87)));
    float wake = clamp(s.y*2.5,0.,1.);
    float edge = length(vec2(wave(uv+vec2(texel.x,0)).y-wave(uv-vec2(texel.x,0)).y,
                        wave(uv+vec2(0,texel.y)).y-wave(uv-vec2(0,texel.y)).y));
    vec3 pool = base*(1.+dot(z,vec2(-.46,1.3)))+vec3(.13,.158,.185)*(glint*1.2+.07*length(z));
    float granule = fract(sin(dot(floor(p*1160.),vec2(41.31,27.03)))*8192.);
    pool += vec3(.6,.74,.89)*wake*(.014+.19*smoothstep(.85,1.,granule))*fine;
    // A thread of bright ripples follows the path of the gas. The
    // instantaneous slope catches light even after the metal has passed.
    pool += vec3(.43,.55,.65)*(.235*edge+max(0.,z.y)*.84+abs(z.x)*.45)*fine;
    pool += vec3(.88,.55,.18)*smoothstep(.09,.34,length(z))*.24;
    pool *= 1.-.58*smoothstep(.02,.31,-z.y);
    float gap = max(.0001,metal.z);
    float touch = length(d*vec2(1.,.8))/gap;
    float rim = exp(-abs(touch-1.)*9.);
    pool *= 1.-.72*exp(-touch*touch*.77)*metal.w;
    pool += vec3(.36,.33,.28)*rim*metal.w;
    float mirror=length((d+vec2(z.x*.007,.010+z.y*.008))/vec2(gap*.88,gap*1.5));
    pool+=vec3(.14,.15,.17)*metal.w*exp(-abs(mirror-.66)*3.)*smoothstep(.0,.009,-d.y);
    if(id==2){
      // The reflection stretches out towards the eye, broken by the actual waves.
      vec2 a = n-source.xy;
      float span = smoothstep(-.088,0.,a.y)*(1.-smoothstep(.0,.012,a.y));
      float reflection=span*exp(-abs(a.x)*111.)*(.72+2.6*length(z));
      pool += violet*(.013+.29*exp(-length(d)*44.)+reflection*1.75);
      pool += vec3(.95,.62,.83)*reflection*heat*heat;
    }
    c = mix(c, pool, wet);
  }
  // Light travelling across wood, labels and both sides of the blown glass.
  float y = dot(c,vec3(.43,.45,.12));
  float range = 1./(1.+128.*dot(lamp,lamp));
  c *= flick * (1.-.18*heat);
  c += violet * (y*.91+.017) * range;
  c += vec3(.94,.65,1.)*heat*exp(-1800.*dot(lamp,lamp))*.13;
  gl_FragColor = vec4(c,1.);
}`;

export function tableLight(photo: T.Texture, source: T.Vector4, finale: T.Vector2) {
  const frame = new T.Vector4(), spot = Array.from({length:3},()=>new T.Vector4());
  const detail = new Float32Array([1,1,1]), flick = { value: 1 };
  const data = new Uint16Array(N*N*3*2);
  const atlas = new T.DataTexture(data,N,N*3,T.RGFormat,T.HalfFloatType);
  atlas.magFilter = atlas.minFilter = T.LinearFilter;
  const camera = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat = new T.ShaderMaterial({
    depthWrite:false, depthTest:false,
    uniforms:{ table:{value:photo}, waves:{value:atlas}, frame:{value:frame}, spot:{value:spot},
      source:{value:source}, finale:{value:finale}, detail:{value:detail}, flick },
    vertexShader:'varying vec2 xy; void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:projection,
  });
  const scene = new T.Scene(), panel = new T.Mesh(new T.PlaneGeometry(2,2), mat);
  scene.add(panel);
  return { frame, spot, detail, flick,
    upload(i:number,p:Pool) {
      const start = 2*i*N*N;
      for (let j=0;j<N*N;j++) {
        data[start+2*j] = T.DataUtils.toHalfFloat(p.h[j]!);
        data[start+2*j+1] = T.DataUtils.toHalfFloat(p.stir[j]!);
      }
      atlas.needsUpdate = true;
    },
    draw(renderer:T.WebGLRenderer){ renderer.render(scene,camera); },
    dispose(){ panel.geometry.dispose(); mat.dispose(); atlas.dispose(); photo.dispose(); },
  };
}
