import * as T from 'three';
import proof from './truscott.webp?url';
import { height, random, surface } from './plate';
import { W, H, unit, volga, type Point } from './route';
import { upstream } from './questions';
import { tiles } from './tiles';

// A child's half-print. Build separate, incomplete pressure ridges, then
// distribute the chalk in clumps on their high points and dust on their sides.
function chalk(){
  const c=surface(400,472),r=random(37);
  const pads=[
    [153,343,59,59,-.4],[210,283,76,47,-.1],[267,329,40,84,.35],[195,399,47,21,.2],
    [78,292,29,48,-.71],[40,249,19,26,-.62],[120,211,20,28,-.27],[106,141,16,38,-.2],
    [94,85,15,19,-.16],[177,204,21,31,.03],[171,137,17,27,.01],[169,67,18,37,.03],
    [232,208,18,30,.12],[242,143,17,28,.14],[252,91,16,26,.15],[284,235,15,21,.33],
    [301,192,14,22,.34],[321,150,13,19,.42],
  ];
  c.fillStyle='#fff';
  for(const [x,y,w,h,rot] of pads){
    const pressure=.68+r()*.32;
    for(let i=0;i<w*h*5.5;i++){
      const a=r()*6.283, radius=Math.sqrt(r())*(r()<.07?1.55:1);
      const u=Math.cos(a)*radius*w,v=Math.sin(a)*radius*h;
      const p=x+u*Math.cos(rot)-v*Math.sin(rot), q=y+v*Math.cos(rot)+u*Math.sin(rot);
      const grain=.5+.24*Math.sin(p*.22+Math.cos(.241*q)*1.5)+.26*Math.sin(q*.16-.04*p);
      if(r()>.22+grain*.7||Math.abs(q-345+42*Math.cos(p*.02))<1+r()*4)continue;
      const z=.6+1.7*r()*r();
      c.globalAlpha=pressure*(.3+grain*.6)*(radius>1?.48:1);
      c.fillRect(p,q,z,z*.78);
    }
  }
  return new T.CanvasTexture(c.canvas);
}

// Encoded along the printed bank. Red is pressure, green a phase following
// the river downstream. Both branches converge at Tver.
function riverPrint(){
  const c=surface(1600,1856);
  c.fillStyle='black';c.fillRect(0,0,1600,1856);
  function draw(curve:Point[],offset:number){
    c.lineCap='round';
    for(let j=0;j<curve.length-1;j++){
      const [x,y]=curve[j],[xx,yy]=curve[j+1];
      for(let i=0;i<40;i++){
        const t=i/40;
        const u=((x+(xx-x)*t)/unit+W/2-3300)*2,v=(H/2-(y+(yy-y)*t)/unit-2400)*2;
        for(const [w,b] of [[17,32],[11,80],[7,182],[4,248]]){
          c.fillStyle='rgb('+b+','+Math.round(125+120*Math.sin((offset+j+t)*1.61))+','+Math.round(125+120*Math.cos((offset+j+t)*1.61))+')';
          c.beginPath();c.arc(u,v,w,0,Math.PI*2);c.fill();
        }
      }
    }
  }
  draw(upstream.slice(20).reverse(),20-upstream.length);
  draw([...[[3442,2714],[3462,2680],[3498,2675],[3510,2683],[3540,2696],[3564,2707],[3577,2714],[3598,2720]] as Point[]]
    .map(([x,y]):Point=>[(x-W/2)*unit,(H/2-y)*unit]).concat(volga.slice(15).map(([x,y]):Point=>[x,-y])),-9);
  return new T.CanvasTexture(c.canvas);
}

const vertex=`
attribute vec3 relief;
uniform float awake,clock,flatten;
uniform vec3 tip;
varying vec2 st;
varying vec3 wp;
varying float power;
void main(){
  vec3 p=position;
  float noise=sin(p.x*47.+sin(p.y*9.)+clock*.52);
  power=(1.-smoothstep(.012,.115,length(tip.xy-p.xy)))*awake;
  float loose=(1.-pow(abs(p.y)*2.8,4.));
  p.z=relief.x + relief.y*power + (.0015*noise+.00042*sin(109.*p.x+8.*p.y+clock))*loose;
  p.z+=.00096*power*relief.z*sin(p.y*480.+p.x*140.+clock*2.45);
  p.z*=1.-flatten;
  p.y-=max(0.,1.-p.x*p.x*1.87)*.004*(1.-flatten);
  wp=p;st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragment=`
uniform sampler2D paper,idx,lime,flow;
uniform highp sampler2DArray details;
uniform vec3 tip,palm;
uniform vec2 lens;
uniform float clock,glass,definition,trace,flatten;
varying vec3 wp;
varying vec2 st;
varying float power;
float hash(vec2 p){ return fract(52.982*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 printAt(vec2 px){
  vec2 uv=px/vec2(17340.,8423.);
  vec3 low=texture2D(paper,uv).rgb;
  vec2 pos=clamp(floor(px/vec2(722.5,702.)),vec2(0.),vec2(23.,11.));
  vec2 entry=texture2D(idx,(pos+.5)/vec2(24.,12.)).rg;
  float strength=definition*entry.g;
  if(strength>.0){
    vec2 local=(px-floor(pos*vec2(722.5,702.))+2.)/vec2(727.,706.);
    vec3 hi=texture(details,vec3(local,round(entry.r*255.)-1.)).rgb;
    low=mix(low,hi,smoothstep(0.,1.,strength));
  }
  return low;
}
void main(){
  vec2 p=wp.xy;
  vec2 radial=p-lens;
  float r=length(radial)/max(glass,.000001);
  float inside=(1.-smoothstep(.987,1.,r))*step(.0001,glass);
  vec2 uv=st*vec2(17340.,8423.)+inside*vec2(-1.,1.)*radial*(.6-.068*pow(min(r,1.),6.))*11876.71;
  vec2 course=(uv-vec2(3300.,2400.))/vec2(800.,928.);
  vec3 mark=texture2D(flow,vec2(course.x,1.-course.y)).rgb;
  float moving=mark.r*max(power,trace);
  float a=clock*3.9;
  float f=dot(mark.gb*2.-1.,vec2(sin(a),cos(a)));
  float fleck=sin(.21*uv.x+.14*uv.y+clock*.7);
  vec3 ink=printAt(uv+moving*vec2(f*.8,.94*f+.22*fleck));
  ink*=1.-moving*(.26+.32*f+.07*fleck);
  vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
  float ridge=dot(n,normalize(vec3(-1.,.72,.73)))-.51;
  float band=p.x-.61*p.y+.027*sin(13.*p.y+clock*.34);
  float ray=1.-smoothstep(.34,.47,abs(band+.18));
  float lintel=smoothstep(.006,.06,abs(band+.32))*smoothstep(.017,.057,abs(.18*p.x+p.y-.11));
  float sun=(.48+.52*lintel)*ray;
  float shadow=1.-smoothstep(.295,.358,abs(p.y));
  float fibre=hash(floor(uv*1.4))-.5;
  float thread=sin(uv.x*.83+sin(uv.y*.49))*sin(uv.y*1.3+sin(uv.x*.21));
  vec3 light=mix(vec3(.87,.852,.82),vec3(1.02,.99,.935),.62-.47*p.x+.34*p.y);
  light+=vec3(.096,.073,.036)*sun;
  light-=.118*(1.-shadow)*(1.-definition);
  light+=.075*smoothstep(.1,.36,p.y);
  float cut=sin(p.x*2400.+p.y*1800.+wp.z*720.);
  ink*=light*(1.+clamp(ridge*(.52+.62*power),-.61,.28)+(.049*fibre+.014*thread)*definition-.105*power*max(0.,-ridge)*(1.+cut));
  vec2 ta=tip.xy+tip.z*vec2(.69,-.48),tb=palm.xy+palm.z*vec2(.69,-.48);
  vec2 v=tb-ta;
  float h=clamp(dot(p-ta,v)/max(.0001,dot(v,v)),0.,1.);
  float w=.002+h*.009;
  float pen=(1.-smoothstep(w*.6,w*1.9,length(p-ta-h*v)))*(.67-.5*h);
  ink*=1.-pen*(1.-flatten)*step(0.,palm.z);
  vec2 q=mat2(.97,.25,-.25,.97)*(p-vec2(.256,-.283));
  float dust=texture2D(lime,q/vec2(.113,.13)+.5).a;
  ink=mix(ink,vec3(1.,.998,.99),min(1.,dust*1.22));
  ink=mix(ink,ink*1.055+.01,inside);
  if(inside>0.){
    float glare=max(0.,1.-length(radial/glass+vec2(.43,-.57))*.96);
    ink+=vec3(.12,.15,.18)*glare*glare+.17*smoothstep(.89,1.,r);
  }
  gl_FragColor=vec4(ink,1.);
}`;
export async function hanging(parent:T.Object3D){
  const paper=await new T.TextureLoader().loadAsync(proof);
  paper.flipY=false;
  const stream=tiles();
  const uniforms={paper:{value:paper},idx:{value:stream.index},details:{value:stream.maps},flow:{value:riverPrint()},lime:{value:chalk()},
    tip:{value:new T.Vector3()},palm:{value:new T.Vector3()},clock:{value:0},awake:{value:0},flatten:{value:0},
    trace:{value:0},glass:{value:0},lens:{value:new T.Vector2()},definition:{value:0}};
  const g=new T.PlaneGeometry(1.46,H*unit,580,263),pos=g.getAttribute('position'),uv=g.getAttribute('uv'),data=[];
  for(let i=0;i<pos.count;i++){
    data.push(...height(pos.getX(i),-pos.getY(i)));
    uv.setY(i,1-uv.getY(i));
  }
  g.setAttribute('relief',new T.Float32BufferAttribute(data,3));
  parent.add(new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment})));
  return {u:uniforms,update:stream.update};
}
