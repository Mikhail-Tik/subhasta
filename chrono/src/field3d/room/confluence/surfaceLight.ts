import * as THREE from 'three';
import {surface} from '../figure';
import {Batch, solid, colour,tau} from './batch';
import {smooth} from '../wind';
import {ownBreath} from './rite';
import {silt} from './ground';

/** A small fire in a hollow above the strand line, with a bed of coals.
 * All ash, stones and charred ends share one draw. */
export function shelter(parent:THREE.Group,clock:THREE.IUniform<number>){
  const x=-2.08,z=7.35,y=silt(x,z)+.045, b=new Batch(true);
  const {sin,cos}=Math;
  b.place(x,y,z);
  b.oval([0,0,0],[.39,.04,.33],0x46342a,0,0,16);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    b.oval([.339*cos(a),.019,.285*sin(a)],[.047+.029*cos(i*2),.063,.068],
      colour(0x776450,.65+.24*sin(i*5)),.27*i,0,8);
  }
  for(let i=0;i<7;i++){
    const a=i*2.7;
    b.rod([.31*cos(a),.052,.27*sin(a)],[.078*cos(a+.39),.168+.048*cos(i),.093*sin(a)],.034,.024,0x392119,7);
  }
  for(let i=0;i<42;i++){
    const r=.029*Math.sqrt(i);
    b.oval([r*sin(i*6.74),.057,r*cos(i*6.74)],[.024,.018,.024],i%3?0x822415:0xe27b2e,0,0,4);
  }
  // A linen shirt over a low rail in the lee of the fire. Keep clear
  // of the path from the hearth and the two people behind it.
  b.place(x+.93,y,z+.42,-.28);
  for(const k of [-1,1])b.rod([k*.37,-.06,.04],[k*.34,.8,0],.026,.018,0x5a3827);
  b.rod([-.41,.747,0],[.4,.76,0],.025,.017,0x946039);
  for(const k of [-1,1]){
    b.add(surface(24,17,(u,v)=>{
      const t=u*2-1;
      return [.282*t+.025*v*sin(4*u),.796-.573*v-.14*v*t*t+.02*sin(9*u+4*v)*v,
        k*(.033+.08*v+.035*sin(31*u+v*2)*v+.009*cos(u*13))];
    },(u,v)=>.77+.15*cos(31*u+v*2),{open:true}),0xc5aa7d);
  }
  solid(parent,b.geometry(),'Угли, камни и обгорелые ветки');
  const pos:number[]=[],uv:number[]=[],ix:number[]=[];
  for(let j=0;j<11;j++){
    for(let i=0;i<=10;i++)for(const k of [-1,1]){
      const n=pos.length/3,a=j*2.38,v=i*.1;
      const r=.039*k*(1-v*v);
      pos.push(.031*Math.sqrt(j)*cos(a)+r*cos(a),.064+v*(.29+.098*sin(j*4)),.034*Math.sqrt(j)*sin(a)+r*sin(a));
      uv.push(k,v);
      if(i>0&&k===1)ix.push(n-3,n-2,n,n-3,n,n-1);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  // These two effects write their own colours without light, tone mapping
  // or output conversion. Use the same program on the screen and in the
  // water's linear render target. Only their uniforms and transforms vary.
  const vertex=`precision highp float;
    in vec3 position; in vec2 uv; out vec2 p;
    uniform mat4 projectionMatrix,modelViewMatrix;`;
  const fragment=`precision highp float; in vec2 p; out vec4 colourOut;`;
  const flame=new THREE.Mesh(g,new THREE.RawShaderMaterial({
    glslVersion:THREE.GLSL3,
    uniforms:{t:clock},side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false,transparent:true,
    blending:THREE.AdditiveBlending,
    vertexShader:vertex+`uniform float t;void main(){
      vec3 s=position;
      float phase=sin(8.*t+23.*s.z-7.*uv.y);
      s.x+=uv.y*(.053*phase+.056*uv.y);
      s.y*=.94+.23*cos(t*9.+position.x*17.+.79*phase);
      s.z+=.028*sin(12.*t-5.*uv.y)*uv.y;
      p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(s,1.);
    }`,
    fragmentShader:fragment+`void main(){
      float k=(1.-p.x*p.x)*(1.-p.y);
      colourOut=vec4(1.,.34+.49*k,.09+.21*k,k*.85);
    }`}));
  flame.name='Огонь у воды';flame.position.set(x,y,z);parent.add(flame);
  // The eye really goes below the moving water surface. Extinction is
  // continuous through the meniscus. Light from above breaks into caustics.
  const water={value:0},air={value:0},breath={value:new THREE.Vector2()};
  const beneath=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.RawShaderMaterial({
    glslVersion:THREE.GLSL3,
    transparent:true,depthTest:false,depthWrite:false,uniforms:{t:clock,water,air,breath},
    vertexShader:vertex+'void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:fragment+`uniform float t,water,air;uniform vec2 breath;
      float hash(float f){return fract(sin(f*43.71)*635.48);}
      void main(){
        float lip=p.y-.5+.07*sin(13.*p.x+t*8.)+.026*cos(34.*p.x-t*11.)-water;
        float fog=1.-smoothstep(-.071,.064,lip);
        vec2 q=vec2(p.x*1.78,p.y);
        float turn=breath.x,age=breath.y;
        float ceiling=smoothstep(.11,.93,p.y+.15*turn-.39*(1.-smoothstep(.95,1.7,age)));
        vec2 sun=q-vec2(.63+.284*turn,1.03-.11*turn);
        float beam=exp(-dot(sun,sun)*5.66);
        vec2 cell=(q+vec2(.31*sin(t*.13)+.09*turn,.27*turn))*vec2(9.,19.)/(.37+p.y);
        for(int j=1;j<4;j++){
          float f=float(j);
          cell+=vec2(sin(cell.y+t*.83+f),cos(cell.x*.77-t*1.03-f))*(1.68/f);
        }
        float ray=abs(.52*sin(cell.x)+.48*cos(cell.y));
        float light=ceiling*(.24+.68*beam)*(.57+.46*ray);
        float caustic=ceiling*pow(ray,6.)*(.36+beam);
        vec3 col=mix(vec3(.114,.169,.116),vec3(.86,.782,.55),light);
        col+=vec3(.82,.8,.74)*caustic;
        col+=vec3(.29,.244,.125)*beam*ceiling*(.52+.48*ray);
        // Silt at two focal distances moves more slowly than the exhalation.
        for(int layer=0;layer<2;layer++){
          float n=float(layer);
          vec2 xy=(q+vec2(.036*t,.024*t))*(21.+19.*n);
          float h=hash(dot(floor(xy),vec2(11.,147.)));
          vec2 point=fract(xy)-.19-.65*vec2(hash(752.*h),h);
          col+=.29*exp(-195.*dot(point,point))*h*h;
        }
        float bubbles=0.,drops=0.;
        for(int j=0;j<27;j++){
          float id=float(j)+turn*37.,h=hash(id+3.),seed=hash(id+29.);
          // The small bubbles overtake one another as the head comes up.
          float v=(age-.38-h*1.05)*(.61+.793*seed);
          float r=(.005+.023*seed*seed)*(.85+.31*v);
          float spread=(.31+.44*v)*(h-.53);
          vec2 u=vec2(.83+spread+.173*sin(turn*4.+.53)+.041*sin(t*4.+id+v*6.),v);
          vec2 s=(q-u)/r;
          float b=length(s*vec2(1.,1.06+.18*sin(id+t*9.)));
          if(b<1.28){
            float rim=exp(-52.*(b-.91)*(b-.91));
            bubbles+=rim;
            col+=.37*rim*(.6+s.y)+.89*exp(-21.*dot(s-.34,s-.34));
          }
          if(air>.001){
            vec2 drip=vec2(1.86*h,seed*1.44+.72-.83*pow(max(.0,age-2.42),1.44));
            vec2 drop=(q-drip)/(.012+.021*hash(id-13.));
            drop.y*=.18+.41*seed;
            drops+=exp(-.53*dot(drop,drop));
          }
        }
        col+=.34*exp(-370.*lip*lip);
        float film=air*(.14+.13*sin(15.*q.x+t)+.35*drops);
        col=mix(col,vec3(.89,.813,.673),air*.81);
        // Preserve the world behind this thin layer. Extinction along the
        // sight line is done in metres by the camera fog and cloth shader.
        colourOut=vec4(col,clamp(fog*(.32+.38*ceiling+.19*caustic+.4*bubbles)+film,0.,.984));
      }`
  }));
  beneath.renderOrder=2100;beneath.name='Свет под поверхностью';beneath.frustumCulled=false;
  beneath.visible=false;parent.add(beneath);
  return (height:number,t:number,inWater:boolean)=>{
    const cycle=(t-ownBreath)%4;
    breath.value.set(Math.floor((t-ownBreath)/4),cycle);
    water.value=(-.08-height)*4.2;
    air.value=smooth(2.27,2.69,cycle)*smooth(3.96,2.85,cycle);
    beneath.visible=inWater && t>ownBreath && t<ownBreath+12 && (height<.105 || air.value>.002);
  };
}
