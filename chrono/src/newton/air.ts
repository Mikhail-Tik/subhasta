import coverUrl from './cover.dat?url&no-inline';
import * as T from 'three';
import { EARTH_KM as R } from '../core/math';
import type { Surface } from './surface';
import type { Light } from './light';

/** Triplanar, continuous across the Pacific. Coarse bands steer the fine
 * filaments. The lower (dark) lookup is displaced away from the sun. */
export function clouds(light:Light,sun:T.Vector3,atlas?:Surface){
  const visibility={value:0};
  // Global NCEP/NCAR Reanalysis 1. TCDC at time 405 on 12 April 1961,
  // rounded percentage on the Gaussian grid, north first, 0° east first.
  const cover={value:new T.DataTexture(new Uint8Array([50]),1,1,T.RedFormat)};
  cover.value.needsUpdate=true;
  async function read(){
    try {
      const bytes=new Uint8Array(await (await fetch(coverUrl)).arrayBuffer());
      if(String.fromCharCode(...bytes.subarray(0,4))==='SBH2'||bytes.length!==94*192||bytes.some(n=>n>100))throw new Error('Не прочитана сетка облачности');
      const tex=new T.DataTexture(bytes,192,94,T.RedFormat);
      tex.wrapS=T.RepeatWrapping;
      tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
      cover.value.dispose();cover.value=tex;
    }catch(e){console.warn('Облачность восстановлена по модели',e);}
  }
  const sky=new T.Mesh(new T.SphereGeometry(1+9/R,256,128),new T.ShaderMaterial({
    uniforms:{cover,grain:{value:atlas?.field??light.grain.value},sun:{value:sun},visibility},transparent:true,depthWrite:false,
    vertexShader:`varying vec3 P;
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D grain,cover;
      uniform float visibility;
      uniform vec3 sun;
      varying vec3 P;
      // Isotropic frequency spectrum with no privileged horizontal or
      // vertical axis. Incommensurate frequencies, projected on three faces.
      float field(vec3 p,vec3 w){
        return dot(w,vec3(texture2D(grain,p.yz).r,texture2D(grain,p.zx).r,texture2D(grain,p.xy).r))-.5;
      }
      void main(){
        vec3 n=normalize(P),v=normalize(cameraPosition-P),w=n*n;
        float day=dot(n,sun),lit=smoothstep(-.1,.31,day);
        float mu=clamp(dot(n,v),0.,1.);
        float front=field(n*1.33,w),curl=field(n.zxy*3.74+.13*front,w.zxy);
        vec3 drift=vec3(front,curl,front-curl);
        vec3 s=normalize(n+drift*.014);
        float lat=asin(clamp(s.y,-1.,1.));
        float lng=atan(-s.z,abs(s.x)<.000001?.000001:s.x);
        vec2 uv=vec2(lng/6.283185+.5/192.,.5-lat/3.14159265*94.5/94.);
        float wet=texture2D(cover,uv).r*2.55;
        // A footprint of many kilometres integrates cloudlets into
        // continuous fronts. There is no camera-distance level switch.
        float farView=smoothstep(.00035,.004,length(fwidth(n)));
        float air=(wet-.55)*.35+.44*front+.39*curl;
        // High spreading filaments and a broken cumulus layer beneath.
        // Move down seven km along the viewing ray, not along the normal.
        vec3 low=normalize(P-v*(7./6371.)/max(.055,mu));
        vec3 p=low+drift*.008;
        float bank=field(p*11.41,w);
        vec3 flow=p+vec3(bank,curl,-bank)*.0014;
        vec3 q=flow*47.15;
        float bumps=field(q,w);
        float small=field(flow.zxy*142.37+bumps*.025,w.zxy);
        float water=air+.51*bank+.58*bumps+.41*small;
        float puff=smoothstep(.058-.072*farView,.344+.132*farView,water);
        vec3 stream=(n+drift*.018)*vec3(3.62,14.62,3.1);
        stream.y+=.24*sin(18.*n.x+15.*n.z+1.7*front);
        float high=field(stream,w);
        float fibre=field(stream.yzx*4.78+high*.087,w.yzx);
        float veil=smoothstep(-.022-.084*farView,.37,air*.55+.57*high+.41*fibre)*.61;
        float cloud=puff*.92+veil*(1.-puff*.92);

        // Sunward face of a cloud and a softer shadow on the surface.
        vec3 ray=sun-n*day;
        vec3 offset=(ray/max(.28,day)-v/max(.14,mu))*(2./6371.);
        float edge=field(q+ray*.029,w);
        float shade=field(q+offset*47.15,w);
        float shadow=smoothstep(.058,.32,air+.51*bank+.51*shade)*.43*lit;
        float grazing=pow(1.-mu,4.);
        vec3 white=mix(vec3(1.,.67,.43),vec3(.999,.994,.99),smoothstep(.05,.47,day));
        float light=clamp(.854+.24*bank+.42*(bumps-edge)+.19*small,.51,1.16);
        vec3 c=mix(vec3(.065,.102,.16),white*mix(light,.98,veil),lit);
        c=mix(c,vec3(.21,.49,.84)*(.29+lit),grazing*.83);
        float a=clamp(cloud+.41*grazing,0.,.96);
        float b=shadow*(1.-a);
        vec3 colour=(c*a+vec3(.029,.064,.12)*b)/max(.00001,a+b);
        gl_FragColor=vec4(colour,visibility*(a+b)*smoothstep(.022,.077,mu));
      }`
  }));
  sky.renderOrder=-3;
  return {sky,visibility,read};
}

// One pass for surface, sky reflection and glint. Never change a map at
// a camera distance threshold. The regional grids meet the world in a
// fixed spatial overlap, interpolated after filtering at every level.
export function ocean(material:T.ShaderMaterial,light:Light,atlas:Surface){
  material.uniforms.grain={value:atlas?.field??light.grain.value};
  if(atlas){
    material.uniforms.baked.value=atlas.globe;
    material.uniforms.district={value:atlas.district};
    material.uniforms.home={value:atlas.home};
  }
  material.fragmentShader=/* glsl */ `
    uniform sampler2D baked,grain,district,home;
    uniform vec3 sun,camP;
    varying vec2 vUv;
    varying vec3 vP;
    float field(vec3 p,vec3 w){
      return dot(w,vec3(texture2D(grain,p.yz).r,texture2D(grain,p.zx).r,texture2D(grain,p.xy).r))-.5;
    }
    float overlap(vec2 uv){
      vec2 d=min(uv,1.-uv);
      return smoothstep(0.,.127,min(d.x,d.y));
    }
    void main(){
      vec3 n=normalize(vP),v=normalize(camP-vP),w=n*n;
      float broad=field(n*16.62,w);
      float ridges=field(n.yzx*87.34+broad*.45,w.yzx);
      float fine=field(n.zxy*417.56+ridges*.38,w.zxy);
      vec4 map=texture2D(baked,vUv);
      ${atlas?`
        vec2 lonLat=(vUv-.5)*vec2(360.,180.);
        vec2 a=(lonLat-vec2(-9.,42.))/vec2(18.,16.);
        vec2 b=(lonLat-vec2(-4.625,48.5))/vec2(8.,6.);
        map=mix(map,texture2D(district,a),overlap(a));
        map=mix(map,texture2D(home,b),overlap(b));
      `:`
        map.rgb=pow(max(map.rgb,vec3(.001)),vec3(.73))*vec3(.97,1.13,1.);
      `}
      float day=dot(n,sun),lit=smoothstep(-.11,.27,day);
      float fresnel=1.-clamp(dot(n,v),0.,1.);
      float nh=clamp(dot(n,normalize(v+sun)),0.,1.);
      float glint=(.22*pow(nh,37.)+.58*pow(nh,236.)+.61*pow(nh,1210.))
        *clamp(1.+.56*fine+.32*ridges,.42,1.42)*smoothstep(.0,.21,day);
      vec3 warm=mix(vec3(1.,.66,.37),vec3(1.,.965,.9),smoothstep(.015,.6,day));
      vec3 sea=vec3(.021,.162,.329)*(.93+.27*broad+.085*ridges);
      sea+=warm*glint;
      float water=smoothstep(.28,.76,map.a+.14*ridges+.094*fine);
      vec3 land=map.rgb*clamp(1.+.19*broad+.37*ridges+.32*fine,.55,1.46);
      vec3 ground=mix(land*warm,sea,water);
      ground=mix(vec3(.012,.044,.092)+.108*ground,ground,lit);
      float rim=pow(fresnel,3.7);
      vec3 haze=mix(vec3(.045,.096,.188),vec3(.46,.699,.931),smoothstep(-.27,.36,day));
      gl_FragColor=vec4(mix(ground,haze,clamp(.048+rim*.98,0.,1.)),1.);
    }`;
}
