/* Summer light study • U. The local clock is an apparent solar clock. Its
 * latitude is real but its compass is rotated for the illustrative streets.
 * Reflections use a simple envelope of the banks, without a second camera. */
import {facadeRuns} from './canal.mjs';

const radians = Math.PI / 180;
const smooth = (a,b,x) => {
  const t = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};

function noiseTexture(T) {
  // One seeded, periodic field for the two shaders. A second noise channel
  // avoids a costly finite-difference normal at every fragment of the water.
  const pixels = new Uint8Array(256*256*4);
  let seed = 1876;
  for (let i=0;i<pixels.length;i++) {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    pixels[i]=seed >>> 24;
  }
  const map = new T.DataTexture(pixels,256,256,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

// At one texel per metre this costs 2 KiB and is only changed on year jumps.
// Read dimensions and colours from the same runs that generate the buildings.
function bankTexture(T) {
  const pixels=new Uint8Array(256*2*4),colour=new T.Color();
  const map=new T.DataTexture(pixels,256,2,T.RGBAFormat);
  let previousYear;
  function refresh(year) {
    if(year===previousYear)return;
    previousYear=year;
    pixels.fill(0);
    for(const {x,edges,colours,heights} of facadeRuns(year)){
      for(let j=0;j<colours.length;j++){
        colour.setHex(colours[j]);
        for(let z=edges[j];z<edges[j+1];z++){
          const k=4*((x<0?0:256)+z+130);
          pixels[k]=Math.round(colour.r*255);
          pixels[k+1]=Math.round(colour.g*255);
          pixels[k+2]=Math.round(colour.b*255);
          pixels[k+3]=Math.round(heights[j]*8);
        }
      }
    }
    map.needsUpdate=true;
  }
  return {map,refresh};
}

const common = /* glsl */`
uniform sampler2D uField;
uniform float uTime, uDay, uWarm, uStars;
uniform vec3 uSun, uHorizon, uZenith, uRadiance;

vec3 atmosphere(vec3 d) {
  float h=max(0.,d.y);
  float aerosol=exp(-3.65*h);
  float mu=max(0.,dot(uSun,d));
  vec3 c=mix(uZenith,uHorizon,aerosol);
  // Dust scatters more light in the solar direction.
  c+=uRadiance*(.19*mu*mu*mu*mu*aerosol+.32*pow(mu,24.)+1.55*pow(mu,280.));
  c+=vec3(.48,.065,.009)*uWarm*pow(mu,6.)*aerosol;
  return c;
}
vec4 field(vec2 p) {
  vec2 f=fract(p);
  return texture2D(uField,(floor(p)+f*f*(3.-2.*f)+.5)/256.);
}`;

const vault = /* glsl */`
varying vec3 vRay;
void main() {
  vRay=position;
  vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=clip.xyww;
}`;
const air = /* glsl */`
varying vec3 vRay;
${common}
float vapour(vec2 p) {
  mat2 turn=mat2(1.69,1.17,-1.17,1.69);
  float n=.49*field(p).r; p=turn*p;
  n+=.265*field(p).g; p=turn*p;
  n+=.14*field(p).b; p=turn*p;
  n+=.07*field(p).r; p=turn*p;
  return n+.035*field(p).a;
}
void main() {
  vec3 d=normalize(vRay);
  float h=max(0.,d.y);
  vec3 sky=atmosphere(d);
  float cosine=max(0.,dot(d,uSun));
  float rim=length(d-uSun);
  sky+=uRadiance*(1.-smoothstep(.0055,.0075,rim))*10.;
  if(uStars>.01 && d.y>0.) {
    vec2 q=d.xz*380./(d.y+1.);
    vec2 cell=fract(q);
    vec4 random=textureLod(uField,(floor(q)+.5)/256.,0.);
    float star=1.-smoothstep(.0,.23,length(cell-.2-.6*random.xy));
    sky+=vec3(.72,.83,1.)*uStars*star*step(.986,random.z)*smoothstep(.06,.42,h);
  }

  // Project two layers onto the dome, compressing their apparent scale near
  // the horizon. Offset samples give the low cloud an illuminated rim.
  vec2 p=d.xz*(1.55/(h+.057))+vec2(uTime*.005,-uTime*.0025);
  vec2 offset=normalize(uSun.xz+vec2(.0001))*.137;
  float n=vapour(p);
  float shade=clamp(.54+3.5*(n-vapour(p+offset)),0.,1.);
  float mask=smoothstep(.477,.693,n)*smoothstep(.015,.2,h);
  vec3 shadow=mix(uHorizon*.36,vec3(.34,.425,.56),uDay);
  vec3 cloud=mix(shadow,shadow+uRadiance*1.18,shade);
  cloud+=uRadiance*pow(cosine,10.)*(1.-mask)*1.25;
  sky=mix(sky,cloud,mask*.91);
  // High, wind-sheared streaks.
  float streak=field(p*vec2(1.3,6.)+uTime*.008).g*.65+field(p*4.3).a*.35;
  sky+=smoothstep(.55,.94,streak)*smoothstep(.05,.25,h)*uRadiance*.105;
  gl_FragColor=vec4(sky,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const canalVertex = /* glsl */`
varying vec3 vWorld;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  vWorld=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const canalFragment = /* glsl */`
varying vec3 vWorld;
uniform sampler2D uBanks;
${common}
// Architectural colour reflected in a moving surface. Keep the quay in
// front of the recessed facades and soften fine detail with distance.
vec3 bank(vec3 p,vec3 ray,vec3 sky){
  bool farBank=ray.x<0.;
  float direction=max(.001,abs(ray.x));
  float t=abs((farBank?-32.:-6.)-p.x)/direction;
  float y=p.y+t*ray.y;
  float z=p.z+t*ray.z;
  float light=.112+.888*uDay;
  float dusk=1.-smoothstep(6.5/85.,21./85.,uSun.y);
  float seam=1.-smoothstep(-.04,.06,y);
  vec3 wall=vec3(.135,.16,.17)*light*(.65+.4*field(vec2(z*.95,y*3.)).r);
  vec3 reflection=sky;
  float range=t+ (farBank?6.:14.)/direction;
  if(range<172.) {
    vec2 f=vec2(p.z+range*ray.z,p.y+range*ray.y);
    vec4 run=texture2D(uBanks,vec2((f.x+130.)/256.,farBank?.25:.75));
    float top=run.a*(255./8.);
    vec2 pane=fract(vec2(f.x,f.y-.56)/vec2(3.45,3.75));
    float windows=step(.3,pane.x)*step(pane.x,.72)*step(.28,pane.y)*step(pane.y,.88);
    float bay=fract(sin(dot(floor(vec2(farBank?-38.:8.,f.x)*.49)+floor(f.y*.26),vec2(38.9,73.92)))*4923.);
    vec3 glass=mix(vec3(.065,.11,.14)*light,vec3(1.35,.60,.15),
      dusk*step(.53,bay));
    float lit=max(0.,farBank?uSun.x:-uSun.x);
    vec3 facade=mix(run.rgb*(.43+.68*lit)*light,glass,windows);
    facade=mix(facade,vec3(.082,.112,.134)*light,step(top,f.y));
    reflection=mix(sky,facade,step(.01,run.a)*(1.-smoothstep(top+1.,top+3.53,f.y))*(1.-smoothstep(45.,172.,range)));
  }
  // End of each vista. Approximate the gallery and the large church
  // windows on the opposite landing; the ripples break up small details.
  bool north=ray.z<0.;
  float end=abs((north?-84.:51.)-p.z)/max(.001,abs(ray.z));
  if(end<t) {
    float front=end+(north?5.:11.)/max(.001,abs(ray.z));
    vec2 f=p.xy+front*ray.xy;
    float h=13.;
    if(north) {
      h=abs(f.x+6.83)<13.?19.:0.;
      if(abs(f.x+6.83)<6.4)h=31.;
      if(abs(f.x+15.91)<3.24 || abs(f.x-2.25)<3.24)h=23.;
    }
    vec2 pane=fract((f-vec2(.3,.9))/(north?vec2(3.596,7.32):vec2(3.45,3.75)));
    float window=step(.26,pane.x)*step(pane.x,.74)*step(.22,pane.y)*step(pane.y,.94);
    vec3 endWall=north?vec3(.37,.40,.31):vec3(.35,.28,.21);
    endWall=mix(endWall,vec3(.06,.09,.107),max(window,step(h-1.,f.y)));
    float haze=smoothstep(18.,128.,front);
    vec3 face=mix(endWall*light,uHorizon,haze*.68);
    reflection=mix(sky,face,step(.1,h)*(1.-smoothstep(h-1.,h+.9,f.y)));
    reflection=mix(reflection,wall,1.-smoothstep(-.04,.06,p.y+end*ray.y));
  }
  // Nearest bridge lantern on this bank. Measure the miss distance in
  // metres, so a glint narrows when viewed from the far end of the quay.
  float axis=-17.+(farBank?-26.:0.)*.80978;
  vec3 lamp=vec3((farBank?-32.:-6.)-p.x,5.436,axis+sign(z-axis)*10.294-p.z);
  float along=max(0.,dot(lamp,ray));
  float miss=max(0.,dot(lamp,lamp)-along*along);
  reflection+=vec3(1.,.48,.13)*(.35+3.5*dusk)/(1.+miss*5.);
  return mix(reflection,wall,seam*(1.-smoothstep(35.,115.,t)));
}
void main(){
  vec3 p=vWorld;
  vec3 eye=normalize(cameraPosition-p);
  float distanceToEye=length(cameraPosition-p);
  float edge=max(0.,min(-6.-p.x,p.x+32.));
  vec2 q=p.xz;
  // Along-channel current, a cross-wind and small capillary waves.
  vec4 swell=field(q*vec2(.76,1.55)+uTime*vec2(.12,-.37));
  vec4 crosswind=field(q*vec2(2.1,5.8)+swell.xy+uTime*vec2(-.46,.18));
  vec4 ripple=field(q*vec2(6.,13.)+crosswind.yz+uTime*vec2(.37,-.98));
  vec2 slope=(swell.zx-.5)*.073+(crosswind.xy-.5)*.095+(ripple.xy-.5)*.085;
  slope*=1.-.65*smoothstep(15.,95.,distanceToEye);
  vec3 normal=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-eye,normal);
  float spec=max(0.,dot(uSun,ray));
  vec3 sky=atmosphere(ray)+uRadiance*(.58*pow(spec,97.)+7.4*pow(spec,2000.));
  vec3 reflected=bank(p,ray,sky);
  // The oblique bridge is centred at z = -17 on the eastern quay.
  float axis=p.z+17.-(p.x+6.)*.80978;
  vec3 rayStep=ray*(1.5/max(.015,ray.y));
  vec3 deck=p+rayStep;
  float cover=(1.-smoothstep(9.3,10.9,abs(axis+rayStep.z-rayStep.x*.80978)))
    *step(-32.,deck.x)*step(deck.x,-6.);
  float crossing=ray.z-ray.x*.80978;
  if(abs(crossing)>.001){
    float t=(sign(axis)*10.294-axis)/crossing;
    vec3 pier=p+t*ray;
    float arch=(pier.x+19.)/13.;
    if(t>0. && abs(arch)<1. && pier.y>-.35-.98*arch*arch){
      cover=max(cover,1.-smoothstep(.01,.14,pier.y));
      float rail=(1.-smoothstep(1.14,1.2,pier.y))*step(.75,fract(pier.x*3.));
      cover=max(cover,rail);
    }
  }
  reflected=mix(reflected,vec3(.025,.034,.038)*(.25+.75*uDay),cover);
  // Slab intersection with the lighter's hull and contact shadow.
  vec2 hull=p.xz-vec2(-27.8,-3.);
  vec2 size=vec2(1.3,5.56);
  vec2 inv=1./max(vec2(.0001),abs(ray.xz));
  vec2 first=(-sign(ray.xz)*hull-size)*inv;
  vec2 last=first+2.*size*inv;
  float hit=max(first.x,first.y);
  if(hit>=0. && hit<min(last.x,last.y) && hit*ray.y<.97 && ray.y>0.)
    reflected=vec3(.14,.072,.034)*(.13+.87*uDay);
  edge=min(edge,length(max(vec2(0.),abs(hull)-size)));
  float openSky=smoothstep(8.,11.,abs(axis))*smoothstep(.0,1.4,edge);
  float fresnel=.055+.87*pow(1.-clamp(dot(eye,normal),0.,1.),3.7);
  vec3 deep=mix(vec3(.005,.012,.021),vec3(.026,.081,.085),uDay);
  vec3 water=mix(deep*(.74+.44*swell.y),reflected,fresnel);
  water*=mix(.48,1.,openSky);
  float lace=(1.-smoothstep(.01,.27,edge))*smoothstep(.36,.80,ripple.z*.74+swell.w*.26);
  water+=lace*vec3(.25,.28,.255)*(.1+.9*uDay);
  float haze=1.-exp(-.000074*distanceToEye*distanceToEye);
  gl_FragColor=vec4(mix(water,uHorizon,haze),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createSky(T,scene,camera,renderer) {
  const oldFog=scene.fog, fog=new T.FogExp2(0xb5c6d5,.0085);
  scene.fog=fog;
  const sun=new T.DirectionalLight(0xffebcd,3.4);
  const hemi=new T.HemisphereLight(0xc4dcff,0xc6ad97,1.8);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(Math.min(2048,renderer.capabilities.maxTextureSize));
  Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:172});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00024;
  sun.shadow.normalBias=.038;
  sun.shadow.radius=2.1;
  const field=noiseTexture(T), banks=bankTexture(T), direction=new T.Vector3(), face=new T.Vector3();
  const horizon=new T.Color(), zenith=new T.Color(), radiance=new T.Color(), scratch=new T.Color();
  const uniforms={uField:{value:field},uTime:{value:0},uDay:{value:1},uWarm:{value:0},uStars:{value:0},
    uSun:{value:direction},uHorizon:{value:horizon},uZenith:{value:zenith},uRadiance:{value:radiance}};
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    uniforms,vertexShader:vault,fragmentShader:air,side:T.BackSide,depthWrite:false
  }));
  sky.frustumCulled=false;
  sky.renderOrder=9999;
  const water=new T.Mesh(new T.PlaneGeometry(26,190),new T.ShaderMaterial({
    uniforms:{...uniforms,uBanks:{value:banks.map}},vertexShader:canalVertex,fragmentShader:canalFragment
  }));
  water.rotation.x=-Math.PI/2;
  water.position.set(-19,-1.5,-35);
  scene.add(sun,sun.target,hemi,sky,water);

  function update(seconds,hour,city,dayOfYear=196,year=1876) {
    const latitude=(city==='spb'?59.94:55.75)*radians;
    const dec=23.44*radians*Math.sin((dayOfYear-81)*2*Math.PI/365.2425);
    const hourAngle=(hour-12)*15*radians;
    const east=-Math.cos(dec)*Math.sin(hourAngle);
    const north=Math.cos(latitude)*Math.sin(dec)-Math.sin(latitude)*Math.cos(dec)*Math.cos(hourAngle);
    const up=Math.sin(latitude)*Math.sin(dec)+Math.cos(latitude)*Math.cos(dec)*Math.cos(hourAngle);
    direction.set(.788*east+.616*north,up,.616*east-.788*north).normalize();
    const day=smooth(-.14,.21,up), warm=(1-smooth(.015,.46,up))*smooth(-.18,.01,up);
    const visible=smooth(-.046,.06,up);
    uniforms.uTime.value=seconds;
    uniforms.uDay.value=day;
    uniforms.uWarm.value=warm;
    uniforms.uStars.value=1-smooth(-.21,-.054,up);
    water.visible=city==='spb';
    if(water.visible)banks.refresh(year);
    horizon.setRGB(.023,.044,.079).lerp(scratch.setRGB(.72,.855,.91),day)
      .lerp(scratch.setRGB(.97,.48,.236),warm*.7);
    zenith.setRGB(.003,.009,.031).lerp(scratch.setRGB(.036,.155,.414),day);
    radiance.setRGB(1,.95,.86).lerp(scratch.setRGB(1.55,.47,.128),warm)
      .multiplyScalar(.18*day+.82*visible);
    fog.color.setHex(0x25364e).lerp(scratch.setHex(0xc0d1dc),day)
      .lerp(scratch.setHex(0xffc18b),warm*.49);
    fog.density=.0089+.003*(1-day);
    hemi.color.setHex(0x83afff).lerp(scratch.setHex(0xd1e4ff),day);
    hemi.groundColor.setHex(0x706e88).lerp(scratch.setHex(0xc0ab91),day);
    hemi.intensity=.55+1.23*day;
    sun.color.setHex(0xffefd9).lerp(scratch.setHex(0xffab62),warm);
    sun.intensity=visible*(1.72+1.9*smooth(0,.48,up));

    // Project the shadow volume ahead of the observer. Snap its origin to
    // shadow texels in light space, avoiding crawl on stationary buildings.
    camera.getWorldDirection(face);
    face.y=0;
    face.normalize().multiplyScalar(16).add(camera.position);
    face.y=5;
    const light=sun.position.copy(direction);
    light.y=Math.max(.075,light.y);
    light.normalize();
    const right=sun.shadow.camera.up;
    const step=68/sun.shadow.mapSize.x;
    shadowX.crossVectors(right,light).normalize();
    shadowY.crossVectors(light,shadowX);
    const x=face.dot(shadowX),y=face.dot(shadowY);
    face.addScaledVector(shadowX,Math.round(x/step)*step-x)
      .addScaledVector(shadowY,Math.round(y/step)*step-y);
    sun.target.position.copy(face);
    light.multiplyScalar(85).add(face);
  }
  const shadowX=new T.Vector3(),shadowY=new T.Vector3();
  update(0,17,'spb');
  function dispose() {
    if(scene.fog===fog)scene.fog=oldFog;
    scene.remove(sky,water,sun,sun.target,hemi);
    for(const obj of [sky,water]) { obj.geometry.dispose();obj.material.dispose(); }
    field.dispose();
    banks.map.dispose();
    sun.dispose();
    hemi.dispose();
  }
  return {update,dispose,sun,hemi};
}
