import coverUrl from './cover.dat?url&no-inline';
import * as T from 'three';
import { EARTH_KM as R } from '../core/math';
import type { Light } from './light';

/** Triplanar, continuous across the Pacific. Coarse bands steer the fine
 * filaments. The lower (dark) lookup is displaced away from the sun. */
export function clouds(light:Light,sun:T.Vector3){
  const visibility={value:0}, amount={value:0};
  // Global NCEP/NCAR Reanalysis 1. TCDC at time 405 on 12 April 1961,
  // rounded percentage on the Gaussian grid, north first, 0° east first.
  const cover={value:new T.DataTexture(new Uint8Array([50]),1,1,T.RedFormat)};
  cover.value.needsUpdate=true;
  async function read(){
    try {
      const bytes=new Uint8Array(await (await fetch(coverUrl)).arrayBuffer());
      if(bytes.length!==94*192||bytes.some(n=>n>100))throw new Error('Не прочитана сетка облачности');
      const tex=new T.DataTexture(bytes,192,94,T.RedFormat);
      tex.wrapS=T.RepeatWrapping;
      tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
      cover.value.dispose();cover.value=tex;amount.value=1;
    }catch(e){console.warn('Облачность восстановлена по модели',e);}
  }
  const sky=new T.Mesh(new T.SphereGeometry(1+9/R,256,128),new T.ShaderMaterial({
    uniforms:{cover,amount,grain:light.grain,sun:{value:sun},visibility},transparent:true,depthWrite:false,
    vertexShader:`varying vec3 P;
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:`
      uniform sampler2D grain,cover;uniform float amount;uniform float visibility;uniform vec3 sun;varying vec3 P;
      float field(vec3 p,vec3 w){
        return dot(w,vec3(texture2D(grain,p.yz).r,texture2D(grain,p.zx).r,texture2D(grain,p.xy).r));
      }
      void main(){
        vec3 n=normalize(P),v=normalize(cameraPosition-P),w=n*n;
        float day=dot(n,sun),lit=smoothstep(-.1,.31,day);
        vec3 p=n*vec3(1.32,2.61,1.42);
        float curve=sin(8.*n.x+sin(5.*n.z))*sin(5.*n.y);
        p.xz+=vec2(.2,-.13)*curve;
        p.y+=.069*sin(17.*n.z+curve);
        float pressure=field(p*.63,w);
        vec3 drift=vec3(pressure-.5,field(p*1.2+.19,w)-.5,pressure-.5);
        p+=drift*.29;
        float front=field(p,w);
        p+=.115*vec3(front,-front,front);
        float fluff=field(p*6.,w),fine=field(p*23.,w);
        float density=.36*pressure+.25*front+.24*fluff+.15*fine;
        float england=1.-smoothstep(.055,.28,distance(n,vec3(.603,.797,.01)));
        vec2 uv=(n.xz+curve*.054)*vec2(10.,4.6);
        float deck=texture2D(grain,uv).r;
        float bands=texture2D(grain,uv*4.+vec2(deck*.2,.05)).r;
        float broken=texture2D(grain,uv*17.+bands*.29).r;
        float cloud=smoothstep(.488,.665,density);
        cloud=mix(cloud,smoothstep(.472,.704,.37*deck+.34*bands+.29*broken)*.84,england);
        if(amount>.5){
          float lat=asin(clamp(n.y,-1.,1.));
          float lng=atan(-n.z,abs(n.x)<.000001?.000001:n.x);
          vec2 location=vec2(lng/6.283185+.5/192.,.5-lat/3.14159265*94.5/94.);
          float measured=texture2D(cover,location).r*2.55;
          float frontEdge=texture2D(cover,location+.004*(p.xz+drift.xy)).r*2.55;
          float ripple=(fine-.5)*.79+(fluff-.5)*.42+(broken-.5)*.025;
          cloud=smoothstep(.19,.95,.68*measured+.32*frontEdge+ripple);
        }
        float base=field((p+sun*.0032)*6.,w);
        float darkness=smoothstep(.525,.74,density+.27*(base-fluff))*(1.-cloud);
        float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
        vec3 silver=mix(vec3(.073,.098,.151),mix(vec3(1.,.718,.491),vec3(.995,.992,1.),smoothstep(.07,.44,day)),lit);
        vec3 c=silver*clamp(.75+.36*fine+.74*(fluff-base),.5,1.19);
        c=mix(c,vec3(.21,.49,.84)*(.29+lit),grazing*.74);
        float a=visibility*clamp(cloud*.91+darkness*.36+.38*grazing,0.,.94);
        float night=1.-smoothstep(-.3,.09,day);
        float veil=night*visibility*.8;
        vec3 colour=mix(c*(1.-darkness*.72),vec3(.009,.019,.047),night*.85);
        gl_FragColor=vec4(colour,max(a,veil));
      }`
  }));
  sky.renderOrder=-3;
  return {sky,visibility,read};
}
