import * as T from 'three';
import { QUAD_VERT } from '../globe/shaders';
import { randomSequence } from './workshop';

// Fixed eye for E-1. Cache only rigid surfaces, including their depth. The
// window, the clock, the navigation globe and the dust are still depth tested.
export function optics(renderer:T.WebGLRenderer, still:T.Scene, live:T.Scene, camera:T.PerspectiveCamera,staticRig=false) {
  const solid=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType});
  const contact=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const pixel=new T.Vector2();
  const quad=new T.PlaneGeometry(2,2);
  const shaded = new T.Mesh(quad,new T.ShaderMaterial({
    vertexShader:QUAD_VERT, fragmentShader: occlusion, depthTest:false,depthWrite:false,
    uniforms:{ albedo:{value:solid.texture}, z:{value:solid.depthTexture}, pixel:{value:pixel} },
  }));
  const cache=new T.Mesh(quad,new T.ShaderMaterial({
    vertexShader:QUAD_VERT,
    fragmentShader: /* glsl */ `
      uniform sampler2D plate, z;
      varying vec2 vUv;
      void main() {
        gl_FragDepth=texture2D(z,vUv).r;
        gl_FragColor=texture2D(plate,vUv);
        #include <colorspace_fragment>
      }`,
    uniforms:{plate:{value:contact.texture}, z:{value:solid.depthTexture}},
  }));
  cache.frustumCulled=false;
  cache.renderOrder=-10;
  live.add(cache);
  const lens=new T.Mesh(quad,new T.ShaderMaterial({
    vertexShader:QUAD_VERT,fragmentShader:visor,
    depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  }));
  lens.frustumCulled=false; lens.renderOrder=10;
  live.add(lens);
  const mote=dust(live);
  const screen=new T.Camera();
  let dirty=true,shadowReady=false;
  return {
    invalidate(){dirty=true;},
    resize(width:number,height:number) {
      solid.setSize(width,height);
      contact.setSize(width,height);
      pixel.set(1/width,1/height);
      dirty=true;
    },
    draw(seconds:number,float=true) {
      if(dirty){
        // The long route has a fixed light and fixed occluders. A turn
        // changes the colour/depth plate, never the light-space depth.
        renderer.shadowMap.needsUpdate=!staticRig||!shadowReady;
        renderer.setRenderTarget(solid);
        renderer.render(still,camera);
        shadowReady=true;
        renderer.setRenderTarget(contact);
        renderer.render(shaded,screen);
        renderer.setRenderTarget(null);
        dirty=false;
      }
      mote.value=seconds;
      mote.cloud.visible=float;
      renderer.render(live,camera);
    },
  };
}

function dust(scene:T.Scene) {
  const rng=randomSequence(104);
  const pos=[],speed=[];
  for(let i=0;i<51;i++){
    const distance=220+rng()*550;
    pos.push((rng()-.5)*.94*distance,(rng()-.5)*.67*distance,-distance);
    speed.push(rng()*2.4-1.2,rng()*2.4-1.2,rng());
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('drift',new T.Float32BufferAttribute(speed,3));
  const time={value:0};
  const mat=new T.ShaderMaterial({
    transparent:true, blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{time},
    vertexShader: /* glsl */ `
      attribute vec3 drift;
      uniform float time;
      varying float brightness;
      void main(){
        vec3 p=position;
        p.xy+=drift.xy*time;
        float r=drift.z;
        float blur=clamp((460.+p.z)/250.,0.,1.);
        gl_PointSize=3.+r*5.+blur*13.;
        brightness=(.19+.42*r)*(.8+.2*cos(time*.79+r*36.))*(1.-.77*blur);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: /* glsl */ `
      varying float brightness;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.84,.92,1.,brightness*(1.-smoothstep(.05,.45,r)));
      }`,
  });
  const cloud=new T.Points(g,mat);
  scene.add(cloud);
  return Object.assign(time,{cloud});
}

const occlusion=/* glsl */ `
uniform sampler2D z,albedo;
uniform vec2 pixel;
varying vec2 vUv;
float depth(vec2 uv){return 126000./(1800.-1730.*texture2D(z,uv).r);}
void main(){
  float d=depth(vUv);
  float occ=0.;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 halo=vec3(0.);
  for(int i=0;i<24;i++){
    float a=2.39996*float(i)+grain*6.28;
    float r=(float(i)+.5)/24.;
    vec2 offset=vec2(cos(a),sin(a))*pixel*(2.+r*r*56.);
    float dz=d-depth(vUv+offset);
    occ+=smoothstep(1.,6.+r*6.,dz)*(1.-smoothstep(10.,100.,dz));
    halo+=clamp(texture2D(albedo,vUv+offset).rgb-.54,0.,.7);
  }
  vec3 base=texture2D(albedo,vUv).rgb;
  base*=exp(-occ*.078);
  float falloff=1.-smoothstep(.1,.71,length(vUv-vec2(.59,.55)));
  base*=.57+.48*falloff;
  base+=halo*.011;
  // Slight toe in the blacks, filmic shoulder on the cabin lights.
  base=base*(1.98*base+.29)/(base*(2.*base+.62)+.30);
  gl_FragColor=vec4(base+(grain-.5)*.003,1.);
}`;

const visor=/* glsl */ `
varying vec2 vUv;
void main(){
  vec2 p=(vUv-.5)*vec2(1.78,1.);
  float r=length(p*vec2(.93,1.28));
  float vignette=smoothstep(.54,1.07,r);
  float d=length((p-vec2(.25,-.60))*vec2(.74,1.));
  float edge=exp(-abs(d-1.186)*129.)+.48*exp(-abs(d-1.193)*195.);
  float arc=exp(-abs(length((p-vec2(.91,.03))*vec2(.87,1.))-1.56)*47.);
  vec3 c=vec3(.51,.75,.94)*edge*.47*smoothstep(.08,.46,p.y)*exp(-abs(p.x+.31)*2.);
  c+=vec3(1.,.68,.31)*arc*.14*exp(-abs(p.y-.13)*4.);
  c+=vec3(.12,.26,.45)*exp(-length((p-vec2(.33,.08))*vec2(2.,5.)))*.19;
  c+=vec3(.025,.035,.06)*vignette;
  gl_FragColor=vec4(c,.65*vignette);
}`;
