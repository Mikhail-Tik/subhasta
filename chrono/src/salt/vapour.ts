import * as T from 'three';

/** Periodic density field. Linear filtering and mip levels give the eddies a finite
 * scale even on a small screen. The three coordinates are in the flask's frame. */
export function density() {
  const n = 64, a = new Uint8Array(n ** 3);
  let seed = 173;
  for (let i = 0; i < a.length; ++i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    a[i] = seed >>> 24;
  }
  const data = new T.Data3DTexture(a, n, n, n);
  data.format = T.RedFormat;
  data.wrapS = data.wrapT = data.wrapR = T.RepeatWrapping;
  data.minFilter = data.magFilter = T.LinearFilter;
  data.needsUpdate = true;
  return data;
}

export const field = /* glsl */ `
uniform highp sampler3D curls;
uniform float time, heat, mist, gas, wave, spread;
uniform vec3 tip, hue, tint;
float swirl(vec3 p) {
  vec3 f = fract(p);
  return texture(curls, (floor(p) + f*f*(3.-2.*f)+.5)/64.).r - .5;
}
float turbulence(vec3 p) {
  return swirl(p) + .53*swirl(p*2.08) + .27*swirl(p*4.21) + .14*swirl(p*8.39);
}
float sqr(float x) {return x*x;}
// Radius inside the glass, measured along the profile in glass.py
float radius(float z) {
  float t = max(0.,z-.052);
  float r = sqrt(max(.0, .069*.069-sqr(min(.062,t)*.97)));
  r = mix(.029,r,1.-smoothstep(.106,.122,z));
  return r-.019*sqr(max(0.,(.042-z)/.034));
}
float wall(vec3 p) {
  return min(min(p.z-.008,.174-p.z),radius(p.z)-length(p.xy));
}
vec4 cloud(vec3 ray) {
  // March back to front. A ray through a lit cloud accumulates emission
  // behind successive, partially opaque layers of salt and chlorine.
  vec3 c = vec3(0.); float pass = 1.;
  vec3 seed=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  float shift=fract((seed.x+seed.y)*seed.z);
  int count = (mist<.001 && heat<.001) ? 12 : (spread>.96 ? 16 : STEPS);
  float depth = .146 / float(count);
  for (int i=0;i<count;++i) {
    float y=.073-(float(i)+shift)*depth;
    vec3 p=vec3(0.,-.48,.205)+ray*(.48+y);
    float edge=wall(p);
    if (edge<=0.) continue;
    float inside=smoothstep(0.,.003,edge);
    vec3 d=p-tip;
    float h=d.z, rise=clamp(h/.08,0.,1.);
    float fog=swirl(p*38.+vec3(-.27,.18,.06)*time);
    fog+=.53*swirl(p*90.+vec3(.28,-.09,.08)*time);
    float fill=1.-smoothstep(.054,.101,p.z+.034*fog+.013*wave*sin(time*9.+p.x*63.));
    float chlorine=gas*fill*inside*(.91+.84*fog);
    float fire=0., white=0.;
    if (spread>.0 && mist>.001) {
      float n2=swirl(p*52.-vec3(.21,.13,1.4)*time);
      float wisp=swirl(p*109.+vec3(n2*2.4)-vec3(0.,0.,1.1)*time);
      white=mist*max(0.,.44+.67*n2+.38*wisp)*(1.-smoothstep(.071,.16,p.z+.03*n2));
    }
    if (spread<1. && heat+mist>0.001 && (h>-.028 || spread>.01)) {
      vec3 uvw=d*80.-vec3(.18,-.11,3.35)*time;
      uvw.x+=.36*sin(h*252.-time*5.)+.17*sin(h*520.+time*11.);
      vec3 flow=vec3(swirl(uvw*.72),swirl(uvw*.61+13.),swirl(uvw*.64-7.));
      vec3 warp=uvw+flow*1.4;
      float n=turbulence(warp);
      // A broad hot pool, its edge torn by rising gas. The wisps above
      // have a longer, separate path. They do not trace the flame.
      vec3 gasFlow=d*96.-vec3(.41,-.22,3.82)*time;
      float eddy=swirl(gasFlow*.94+flow*.41);
      float split=swirl(gasFlow*2.14+vec3(3.,12.,8.));
      float taper=smoothstep(.005,.035,h);
      vec2 heart=d.xy+(.0024+.009*taper)*flow.xy;
      float r=max(.001,.0118*(1.-.88*taper)+.005*eddy+.003*split);
      float core=1.-smoothstep(r*.18,r,length(heart*vec2(.92,1.12)));
      float tipHeight=.021+.016*n+.014*eddy+.008*split;
      float torn=1.-smoothstep(tipHeight-.006,tipHeight+.006,h);
      fire=heat*torn*smoothstep(.001,.005,h)*core*(.74+.41*eddy);
      fire+=heat*.09*exp(-dot(d,d)*24500.);
      // Salt forms streaks in the cooler shear layer around the flame.
      float f=turbulence(warp*1.7+flow.yzx);
      float skin=length(d.xy+flow.xy*.028+vec2(-.011,.0)*rise)-.01-.014*rise+.016*n;
      float ribbon=exp(-abs(skin)*400.);
      float plumeWhite=mist*smoothstep(-.016,.026,h+.029*f)*
        ((1.-smoothstep(-.017,.012,skin))*(.31+.78*f)+ribbon*.83);
      plumeWhite*=1.-smoothstep(.060,.096,h+.028*n);
      white=mix(max(plumeWhite,0.),white,spread);
    } else {
      // Below the plume the new cloud must enter with the same weight.
      white*=spread;
    }
    float amount=depth*inside;
    if(y>0. && abs(d.x)<.014 && h<0. && h>-.009) amount*=.1;
    float a=exp(-amount*(white*58.+chlorine*8.));
    float light=heat*.00035/(.00045+dot(d,d));
    vec3 refl=mix(tint*(.16+light*.58),mix(vec3(.65,.65,.68),vec3(.30,.305,.32),spread)+hue*light*.57,clamp(white*4.,0.,1.));
    c=c*a+refl*(1.-a)+amount*fire*(hue*1080.+vec3(8.,5.,.41));
    pass*=a;
  }
  return vec4(c,1.-pass);
}
`;
