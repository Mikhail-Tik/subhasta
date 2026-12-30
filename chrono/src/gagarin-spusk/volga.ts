import * as T from 'three';
import {daylight} from '../gagarin-1961/outdoors';
import {level,ploughland} from '../gagarin-1961/plough';
import {batch,box,group,part,randomSequence} from '../gagarin-1961/workshop';
import type {Wardrobe} from '../gagarin-1961/skins';

// Aerial reconstruction. A spring channel with two banks, side arms,
// shoals, irregular long holdings and a causeway. No modern map imagery.
export function floodplain(scene:T.Scene,assets:Wardrobe){
  const sky=daylight(scene,true);sky.scale.setScalar(110);
  const skyMaterial=sky.material as T.ShaderMaterial;
  skyMaterial.fragmentShader=weather+skyMaterial.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
    vec2 here=(v.xz/max(.09,v.y))*vec2(1.24,2.94);
    float vapour=n(here)+.47*n(here*2.72)+.16*n(here*9.);
    c=mix(c,vec3(.82,.82,.79),smoothstep(.88,1.3,vapour)*smoothstep(.02,.3,v.y)*.73);
    gl_FragColor=vec4(c,1.);
  `);
  const sun=scene.children.find((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight)!;
  sun.castShadow=false;
  scene.fog=new T.FogExp2(0xc4ccd2,.002);
  const fade={value:0};
  const plain=part(scene,new T.ShaderMaterial({
    uniforms:{fade},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec3 land;
    void main(){land=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:weather+`
    varying vec3 land;
    uniform float fade;
    void main(){
      vec2 p=land.xz*.001; float dist=length(land-cameraPosition);
      float stripe=length(p);
      float mask=mix(1.,smoothstep(.38,.75,stripe),fade);
      if(mask<.001)discard;
      float bent=p.y+.53*sin(.61*p.x)+.24*sin(p.x*1.73)+.095*sin(p.x*3.13);
      float f=n(p*1.89)+.46*n(p*6.)+.24*n(p*16.)+.11*n(p*47.);
      float river=bent+2.16+.25*(f-.65);
      float width=.65+.16*sin(.47*p.x)+.07*sin(2.43*p.x);
      float coast=abs(river)-width;
      float arm=abs(river+.91+.27*sin(1.45*p.x)+.056*sin(p.x*6.))-.034-.086*smoothstep(.22,.93,n(p));
      float island=abs(river+.24+.08*cos(p.x*2.2))-.24+.12*(p.x-1.05)*(p.x-1.05);
      float wet=min(arm,max(coast,-island));
      vec2 q=mat2(.91,-.41,.41,.91)*p;
      q+=.25*vec2(n(p*.33),n(p*.36+24.))+.008*f;
      float row=floor(q.y*2.71);
      vec2 grid=vec2((q.x+3.2*h(vec2(row,32.)))*(.81+h(vec2(row,23.))),q.y*2.71);
      float parcel=h(floor(grid)),t=n(p*.79);
      float wheat=smoothstep(.15,.82,parcel*.82+.22*t);
      vec3 ground=mix(vec3(.10,.047,.019),vec3(.366,.245,.113),wheat);
      ground=mix(ground,vec3(.116,.146,.045),smoothstep(.62,.82,t+.17*f));
      float strips=.92+.07*sin(grid.y*349.+p.x*3.);
      ground*=strips*(.61+.44*f+.11*n(q*119.));
      float belt=min(abs(fract(grid.y)-.5),abs(fract(grid.x)-.5));
      ground=mix(ground,vec3(.038,.059,.029),(1.-smoothstep(.002,.017,belt))*smoothstep(.4,.76,f));
      float marsh=1.-smoothstep(.042,.43,wet+.22*(f-.7));
      ground=mix(ground,vec3(.046,.067,.029)*(.44+.9*f),marsh*.95);
      ground+=vec3(.31,.22,.108)*(1.-smoothstep(.007,.047,abs(wet)))*(.45+.55*f);
      float wave=.036*n(p*vec2(43.,118.))+.035*n(p*vec2(7.,26.));
      vec3 blue=vec3(.024,.123,.217)+vec3(.31,.50,.73)*wave+vec3(.066,.11,.093)*exp(-abs(wet)*10.);
      blue+=vec3(.61,.55,.41)*pow(max(0.,dot(normalize(cameraPosition-land),normalize(vec3(-.85,1.,-.46)))),74.)*(.53+wave*7.);
      float water=1.-smoothstep(-.009,.004,wet);
      vec3 c=mix(ground,blue,water);
      float road=abs(p.x-.26*p.y-2.33);
      c=mix(c,vec3(.32,.28,.23),1.-smoothstep(.005,.016,road));
      float settlement=1.-smoothstep(.12,.47,road+.28*t);
      c+=settlement*step(.8,h(floor(p*91.)))*vec3(.32,.28,.24)*(1.-water);
      c*=.68+.32*smoothstep(.29,.96,n(p*.52)+.21*n(p*4.3));
      float haze=1.-exp(-dist*.000068);
      c=mix(c,vec3(.56,.647,.705),haze);
      gl_FragColor=vec4(c,mask);
      #include <colorspace_fragment>
    }`,
  }),new T.PlaneGeometry(120000,120000).rotateX(-Math.PI/2),0,0,0);
  plain.renderOrder=-2;
  const patch=new T.Scene(),local=ploughland(patch,assets,true);
  const foreground=group(scene);foreground.add(...patch.children);
  // Two distant scale silhouettes. They remain well beyond the encounter.
  const rand=randomSequence(117);
  for(let i=0;i<2;i++){
    const x=8+i*1.4,z=-78-i*1.4,scale=i?.68:1;
    const person=group(foreground);
    const coat=new T.MeshStandardMaterial({color:i?0x76543f:0x45342d});
    const wrap=new T.MeshStandardMaterial({color:i?0xb7a28a:0xd6c2a4});
    part(person,coat,new T.CylinderGeometry(.18,.32,1.07,10),0,.84,0);
    part(person,wrap,new T.SphereGeometry(.173,10,8),0,1.51,0);
    for(const k of [-1,1])box(person,coat,.126*k,.21,0,.13,.42,.15);
    batch(person);person.position.set(x,level(x,z),z);person.rotation.y=rand();person.scale.setScalar(scale);
  }
  const fog=scene.fog;
  return (eye:T.Vector3,spill:number)=>{
    sky.position.copy(eye);fade.value=1-T.MathUtils.smoothstep(eye.y,104,339);
    foreground.visible=fade.value>.002;
    if(foreground.visible)local(eye.y,0,spill);
    fog.density=.00012+.00294*(1-T.MathUtils.smoothstep(eye.y,6,173));
  };
}
const weather=`
float h(vec2 q){vec3 p=fract(q.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n(vec2 q){
  vec2 u=fract(q);u=u*u*(3.-2.*u);vec2 i=floor(q);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);
}
`;
