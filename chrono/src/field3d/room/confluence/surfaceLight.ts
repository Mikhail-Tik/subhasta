import * as THREE from 'three';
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
  const water={value:0},air={value:0};
  const beneath=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.RawShaderMaterial({
    glslVersion:THREE.GLSL3,
    transparent:true,depthTest:false,depthWrite:false,uniforms:{t:clock,water,air},
    vertexShader:vertex+'void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:fragment+`uniform float t,water,air;
      float hash(float f){return fract(sin(f*43.71)*635.48);}
      void main(){
        float lip=p.y-.5+.07*sin(13.*p.x+t*8.)+.026*cos(34.*p.x-t*11.)-water;
        float fog=1.-smoothstep(-.071,.064,lip);
        vec2 q=vec2(p.x*1.78,p.y);
        vec2 d=q-vec2(.58,.89);
        float light=.29*p.y+.7*exp(-dot(d,d)*2.7);
        vec2 g=(q+vec2(.041*t,0.))*vec2(6.,13.)/(.42+q.y);
        for(int j=1;j<5;j++){
          float f=float(j);
          g+=vec2(sin(g.y+t*.83+f),cos(g.x*.77-t*1.03-f))*(1.65/f);
        }
        float sun=abs(.47*sin(g.x)+.46*cos(g.y));
        vec3 col=mix(vec3(.127,.153,.116),vec3(.85,.79,.59),light*(.72+.29*sun));
        col+=light*light*vec3(.48,.52,.39)*pow(sun,4.);
        float drops=0.;
        for(int j=0;j<29;j++){
          float id=float(j),h=hash(id+3.),r=.005+.019*hash(id+29.);
          vec2 u=vec2(1.86*h,fract(hash(id-128.)+(.14+4.*r)*t)*1.19-.09);
          u.x+=.029*sin(t*5.+id+u.y*4.);
          vec2 s=(q-u)/r;float b=length(s*vec2(1.,1.2));
          col+=.26*exp(-78.*(b-.91)*(b-.91))*(.68+s.y)+.44*exp(-13.*dot(s-.33,s-.33));
          drops+=exp(-.26*dot(s,s));
        }
        col+=.19*exp(-370.*lip*lip);
        colourOut=vec4(col,clamp(fog+.17*air*drops,0.,1.));
      }`
  }));
  beneath.renderOrder=2100;beneath.name='Свет под поверхностью';beneath.frustumCulled=false;
  beneath.visible=false;parent.add(beneath);
  return (height:number,t:number,inWater:boolean)=>{
    const cycle=(t-ownBreath)%4;
    water.value=(-.08-height)*4.2;
    air.value=smooth(2.27,2.69,cycle)*smooth(3.96,2.85,cycle);
    beneath.visible=inWater && t>ownBreath && t<ownBreath+12 && (height<.105 || air.value>.002);
  };
}
