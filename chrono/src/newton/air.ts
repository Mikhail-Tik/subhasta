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
        // Close up, two layers slip past one another. Project the lower
        // textile of clouds on the 2 km shell, accounting for the limb.
        float nearView=amount*(1.-smoothstep(.095,.7,length(cameraPosition)-1.));
        float mu=clamp(dot(n,v),0.,1.);
        float dr=7./6371.;
        vec3 low=normalize(P-v*dr/max(.055,mu));
        // Rotate and warp the high frequencies in 3D, not in latitude
        // bands. Neighbouring cloud streets should never be repeats.
        vec3 wind=low+vec3(fine-.5,front-.5,fluff-.5)*.0029;
        vec3 swirl=wind.yzx+vec3(wind.z,-wind.x,wind.y)*.47;
        float lowDeck=field(wind*vec3(12.8,21.2,9.4)+drift*.42,w);
        float bumps=field(swirl*53.65+lowDeck*.52,w);
        float tufts=field(wind*136.83+bumps*.5,w);
        float cotton=.38*lowDeck+.23*bumps+.14*tufts+.14*fluff+.11*fine;
        float cloudlets=smoothstep(.49,.648,cotton+.104*(cloud-.4));
        float shadow=field(swirl*53.65+lowDeck*.52+sun*.045,w);
        float upper=field(wind*vec3(13.,27.,12.)+front*.75,w);
        float streak=smoothstep(.475,.709,.44*upper+.3*fine+.26*fluff);
        float veilHigh=cloud*(.37+.53*streak)+.23*streak;
        float cloudNear=mix(cloudlets*.89,1.,min(1.,veilHigh*.69));
        float layered=cloud*(.53+.31*fine)+.41*streak;
        cloud=mix(cloud,mix(layered,cloudNear,nearView),amount);
        float base=field((p+sun*.0032)*6.,w);
        float darkness=smoothstep(.525,.74,density+.27*(base-fluff))*(1.-cloud);
        float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
        vec3 silver=mix(vec3(.073,.098,.151),mix(vec3(1.,.718,.491),vec3(.995,.992,1.),smoothstep(.07,.44,day)),lit);
        vec3 c=silver*clamp(.75+.36*fine+.74*(fluff-base),.5,1.19);
        c=mix(c,vec3(.21,.49,.84)*(.29+lit),grazing*.74);
        c=mix(c,c*clamp(.92+.65*(bumps-shadow)+.42*(tufts-.41),.52,1.2),nearView);
        float a=visibility*clamp(cloud*.91+darkness*.36+.38*grazing,0.,.94);
        float night=1.-smoothstep(-.39,.09,day);
        float veil=night*visibility*.11;
        vec3 colour=mix(c*(1.-darkness*.72),vec3(.077,.161,.281),night*.72);
        gl_FragColor=vec4(colour,max(a,veil));
      }`
  }));
  sky.renderOrder=-3;
  return {sky,visibility,read};
}

// A single surface pass for a fast-moving observer. The relief atlas
// supplies the coastline and albedo. Short waves are a reconstruction,
// projected in object space so they stay fixed when the eye turns.
export function ocean(material:T.ShaderMaterial,light:Light){
  material.uniforms.grain=light.grain;
  material.fragmentShader=`
    uniform sampler2D baked,grain;
    uniform vec3 sun,camP;
    varying vec2 vUv;
    varying vec3 vP;
    float field(vec3 p,vec3 w){
      return dot(w,vec3(texture2D(grain,p.yz).r,texture2D(grain,p.zx).r,texture2D(grain,p.xy).r));
    }
    void main(){
      vec3 n=normalize(vP),v=normalize(camP-vP),w=n*n;
      float broad=field(n*4.,w),ridges=field(n*36.+broad*.43,w);
      float fine=field(n*145.+ridges*.18,w);
      vec4 atlas=texture2D(baked,vUv);
      float day=dot(n,sun),lit=smoothstep(-.09,.29,day);
      float water=smoothstep(.26,.76,atlas.a+.09*(ridges-.5));
      float fresnel=1.-clamp(dot(n,v),0.,1.);
      float surf=smoothstep(.74,.98,atlas.a);
      float nh=clamp(dot(n,normalize(v+sun)),0.,1.);
      float glint=(.27*pow(nh,34.)+.76*pow(nh,219.)+1.1*pow(nh,1340.))
        *clamp(.92+1.95*(fine-.5)+.85*(ridges-.5),.02,1.7)*smoothstep(.0,.21,day);
      vec3 warm=mix(vec3(1.,.66,.37),vec3(1.,.95,.86),smoothstep(.015,.6,day));
      vec3 sea=mix(vec3(.056,.53,.55),vec3(.027,.179,.36),.54+.46*surf);
      sea*=.64+.53*broad+.17*ridges;
      sea+=vec3(.024,.076,.09)*smoothstep(.57,.76,broad+.22*(ridges-.5));
      sea+=warm*glint;
      vec3 land=pow(max(atlas.rgb,vec3(.001)),vec3(.69))*vec3(.92,1.14,.96);
      land*=clamp(.71+.29*broad+.23*ridges+.09*fine,.55,1.33);
      vec3 ground=mix(land*warm,sea,water);
      float ice=smoothstep(.916,.968,abs(n.y)+.024*(broad-.44)+.012*(ridges-.5));
      vec3 cap=vec3(.83,.91,.99)*(.67+.36*broad+.15*ridges+.07*fine);
      ground=mix(ground,cap*warm,ice);
      ground=mix(vec3(.012,.052,.114)+.119*ground,ground,lit);
      float rim=pow(fresnel,3.);
      vec3 haze=mix(vec3(.045,.096,.188),vec3(.47,.71,.94),smoothstep(-.27,.36,day));
      gl_FragColor=vec4(mix(ground,haze,clamp(.081+rim*.94,0.,1.)),1.);
    }`;
}
