import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { noise2, seedOf } from '../wind';

/** Encode the nearest fixed source of a wake once, in bank coordinates. One lookup,
 *  not one calculation per person for every fragment. The current carries each crest. */
export function wakes(data:RoomScene) {
  const size=512, pixels=new Uint8Array(size*size*4);
  const centres = data.people!.filter(f=>(f.depth||0)>.1&&!f.path||f.dress==='byzantine-clergy');
  for (const {at:[x,z],id} of centres) {
    const u=x*size/24,v=(z+10)*size/24;
    for(let j=Math.max(0,Math.floor(v-32));j<Math.min(size,v+32);j++) {
      for(let i=Math.max(0,Math.floor(u-32));i<Math.min(size,u+32);i++) {
        const k=(j*size+i)*4;
        const reach=Math.max(0,1-Math.hypot(i-u,j-v)/32)*255;
        if(pixels[k+3]!>=reach) continue;
        pixels[k]=128+3.9*(i-u); pixels[k+1]=128+3.9*(j-v);
        pixels[k+2]=seedOf(id)%255; pixels[k+3]=reach;
      }
    }
  }
  const tex=new THREE.DataTexture(pixels,size,size);
  tex.magFilter=tex.minFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

/** Seamless, band-limited ripples and banks of mist from one periodic noise field. */
function current() {
  const n=256, pixels=new Uint8Array(n*n*4);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){
    const x=i/n, y=j/n, k=4*(j*n+i);
    for (let a=0;a<4;a++) {
      const q=[6,17,47,89][a]!;
      let sum=0;
      for(let u=0;u<2;u++) for(let v=0;v<2;v++) {
        sum+=(u?x:1-x)*(v?y:1-y)*noise2((x-u)*q,(y-v)*q);
      }
      pixels[k+a]=sum*255;
    }
  }
  const tex=new THREE.DataTexture(pixels,n,n);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipMapLinearFilter; tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

// Keep the common water mesh, mirror camera (including its dynamic quality controls),
// sky and clock. This reach has a shallow bed and many point sources of capillary waves.
const surface = /* glsl */ `
  uniform float uT, uSunK, uDay, uMirrorK, uLevel, morning;
  uniform vec3 uTop, uHorizon, uSun;
  uniform vec4 uMoon;
  uniform sampler2D uMirror, ripples, walkers;
  varying vec3 vWorld, vFlow, vTint;
  varying vec4 vMirror, vBox;
  #include <fog_pars_fragment>
  void main(){
    vec2 p=vWorld.xz, flow=vFlow.xy*vFlow.z;
    vec3 eye=cameraPosition-vWorld;
    float d=length(eye);
    vec3 V=eye/d;
    vec4 a=texture2D(ripples,(p-flow*uT*.64)*vec2(.09,.04));
    vec4 b=texture2D(ripples,(p.yx-flow.yx*uT*.88)*vec2(.28,.52)+a.rg*.05);
    vec2 g=(a.gb-.5)*.101+(b.rg-.5)*.068+(b.ba-.5)*.036;
    vec2 st=(p+vec2(0.,10.))/24.;
    vec4 wake=texture2D(walkers,st);
    vec2 off=(wake.rg-.502)*3.06;
    float span=length(off);
    float near=step(0.,min(min(st.x,1.-st.x),min(st.y,1.-st.y)))*smoothstep(.05,.22,wake.a);
    float wave=span*26.-uT*4.2+wake.b*6.28+b.g*.74;
    float rings=(sin(wave)+.41*sin(2.*wave+.8))*smoothstep(.13,.25,span)*wake.a*near;
    g+=off/max(span,.01)*rings*.089;
    vec3 N=normalize(vec3(-g.x,1.,-g.y));
    vec3 R=reflect(-V,N);
    float ndv=max(dot(N,V),0.);
    float f=.074+.89*pow(1.-ndv,3.6);
    vec3 sky=mix(uHorizon,uTop,smoothstep(0.,.8,abs(R.y)));
    sky=mix(sky,vec3(.95,.64,.34),morning*.29*(1.-abs(R.y)));
    vec3 refl=sky;
    if(uMirrorK>0. && abs(vWorld.y-uLevel)<.03) {
      vec2 h=normalize(V.xz+vec2(.0001));
      vec2 uv=vMirror.xy/vMirror.w + vec2(dot(vec2(-h.y,h.x),g)*.13,dot(h,g)*.41);
      vec3 seen=textureLod(uMirror,clamp(uv,.002,.998),.3+smoothstep(4.,25.,d)*1.6).rgb;
      refl=mix(sky,seen*.28,uMirrorK);
    }
    float shallow=1.-smoothstep(.55,3.65,p.x+a.r*.31);
    float shadow=near*(1.-smoothstep(.12,.58,span));
    vec3 bed=vTint*vec3(.63,.82,1.)*(.06+.94*uDay)*(.69+.61*a.r);
    bed=mix(bed,vec3(.125,.099,.056)*(.075+.925*uDay),shallow);
    vec3 c=mix(bed,refl,f)*(1.-.53*shadow);
    float flash=pow(max(0.,dot(R,uSun)),230.);
    float moon=pow(max(0.,dot(R,uMoon.xyz)),320.);
    c+=vec3(1.,.72,.36)*(flash*uSunK+uDay*(.7*pow(max(0.,rings),9.)+.098*max(0.,rings)));
    c+=vec3(.72,.83,1.)*moon*uMoon.w;
    c+=vec3(.14,.12,.086)*smoothstep(.78,.91,b.a)*a.g*uDay;
    gl_FragColor=vec4(c,.989-.56*shallow-.06*shadow);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export function river(data:RoomScene,group:THREE.Group,clock:THREE.IUniform<number>){
  const noise=current(), wake=wakes(data), morning={value:0}, day={value:0};
  // Broken veils at different distances leave the foreground crisp. The low edge
  // disappears into the ground and the top dissolves before it reaches the skyline.
  const fog=new THREE.ShaderMaterial({
    uniforms:{clock, morning, day, ripples:{value:noise}},
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    vertexShader:/* glsl */ `
      varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:/* glsl */ `
      varying vec2 v;
      uniform float clock, morning,day;
      uniform sampler2D ripples;
      void main(){
        vec2 st=vec2(v.x*6.-clock*.003,v.y*.48);
        vec4 n=texture2D(ripples,st);
        float a=(.45*n.r+.36*n.g+.19*n.b)*smoothstep(0.,.23,v.y)*(1.-smoothstep(.23,1.,v.y));
        gl_FragColor=vec4(mix(vec3(.37,.51,.66),vec3(.89,.71,.5),.3*morning),a*(.11*day+.58*morning));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `});
  for(const [x,z,height,wide] of [[-9,0,3.6,67],[-41,20,12,227],[-157,30,32,564],[-253,-34,39,883],[76,40,9,500]] as const) {
    const band=new THREE.Mesh(new THREE.PlaneGeometry(wide,height),fog);
    band.name='Речной туман';
    band.rotation.y=Math.PI/2;band.position.set(x,height*.32,z);
    group.add(band);
  }
  return {
    connect(g:THREE.Group) {
      const water=g.getObjectByName('Вода');
      if(!(water instanceof THREE.Mesh && water.material instanceof THREE.ShaderMaterial)) throw Error('Missing river surface');
      const m=water.material;
      Object.assign(m.uniforms,{ripples:{value:noise},walkers:{value:wake},morning});
      m.fragmentShader=surface;
    },
    light(k:number,dawn:number){day.value=k; morning.value=dawn;},
    dispose(){wake.dispose();noise.dispose();}
  };
}
