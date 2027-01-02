import * as T from 'three'
import { NX, NY, LENGTH, WIDTH, FLOOR, DX } from './relief'
import type { River } from './flow'
import { grains } from './grain'
import { room } from './parts'

const sample = `
  uniform sampler2D grid;
  const vec2 dims=vec2(${NX}.,${NY}.);
  vec4 field(vec2 v){return texture2D(grid,(v*(dims-1.)+.5)/dims);}
  const vec2 size=vec2(${LENGTH},${WIDTH});
  const float cell=${DX};
  varying vec2 st;
  varying vec3 world,normalW;
`
const vert = sample+`
  float level(vec2 v){return dot(field(v).xy,vec2(1));}
  void main(){
    st=uv;
    vec2 d=cell/size;
    vec3 face=vec3(level(st-vec2(d.x,0))-level(st+vec2(d.x,0)),
      level(st-vec2(0,d.y))-level(st+vec2(0,d.y)),2.*cell);
    normalW=normalize(mat3(modelMatrix)*face);
    world=(modelMatrix*vec4(position.xy,level(st)+${FLOOR},1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
const frag = sample+room+`
  uniform sampler2D quartz;
  uniform float time,spare;
  uniform sampler2D motion;
  uniform vec2 stone;
  void main(){
    vec4 ground=field(st);
    vec2 xy=st*size;
    vec4 a=texture2D(quartz,xy*5.24);
    vec4 b=texture2D(quartz,xy*2.02+vec2(.16,.22));
    float fleck=(a.z-.395)+.28*(b.z-.395);
    float h=ground.r+ground.g;
    vec3 V=normalize(cameraPosition-world),L=normalize(flame-world);
    vec3 N=normalize(normalW);
    vec2 toLamp=vec2(.344*size.x,.64*size.y+ .23)-xy;
    float shade=1.;
    for(int i=1;i<=6;i++){
      if(spare>.5&&i>3)break;
      float t=float(i)*.012;
      float other=field(st+t*toLamp/size).x;
      shade=min(shade,1.-smoothstep(-.0006,.0012,other-h-(flame.z-world.z)*t));
    }
    float edge=min(min(xy.x,xy.y),min(size.x-xy.x,size.y-xy.y));
    float occlusion=.43+.57*smoothstep(0.,.009,edge);
    vec3 grit=normalize(N+vec3((a.xy-.5)*.24+(b.xy-.5)*.09,0.));
    float brightness=.71+.22*L.y+.09*L.x;
    float sun=max(.0,dot(grit,L))*shade;
    float wet=1.-smoothstep(.021,.030,h+.005*st.x+fleck*.002);
    float beach=smoothstep(.12,.92,ground.b+.22*fleck);
    vec3 ochre=mix(vec3(.52,.367,.227),vec3(.184,.115,.068),wet);
    ochre=mix(ochre,vec3(.786,.644,.45),beach);
    float grain=clamp(1.+1.12*fleck,.28,1.88);
    vec3 sand=ochre*grain*(.49+.18*grit.z+1.08*sun)*brightness;
    sand+=vec3(.64,.5,.33)*a.w*spot(reflect(-V,grit),L,58.)*shade;
    sand+=vec3(.52,.49,.43)*smoothstep(.58,.89,a.w)*(.19+wet*.62);
    sand+=vec3(.13,.119,.102)*wet*pow(max(.0,grit.z),11.)*a.w;
    sand+=vec3(.047,.061,.081)*max(0.,grit.x*-1.)*(.3+wet);
    sand*=occlusion;
    sand*=.56+.44*smoothstep(.009,.028,length(xy-stone+vec2(.001,.004)));
    float cover=smoothstep(.000115,.00054,ground.g+fleck*.00022);
    if(cover>.0){
      vec2 velocity=texture2D(motion,(st*(dims-1.)+.5)/dims).rg;
      float speed=length(velocity);
      vec2 nearTap=xy-vec2(.031,.139);
      float r=length(nearTap);
      vec2 rip=nearTap/max(r,.001)*sin(r*835.-time*15.)*.25*exp(-r*66.);
      // Two crossfading samples advected with the local, signed flow.
      float f=fract(time*2.2),g=fract(f+.5);
      vec2 drift=velocity*.218;
      vec2 first=xy-drift*(f-.5), second=xy-drift*(g-.5);
      float blend=abs(2.*f-1.);
      vec2 wrinkle=mix(texture2D(quartz,first*.49).xy,texture2D(quartz,second*.49).xy,blend)-.5;
      vec2 behind=xy-stone;
      float crest=abs(behind.y)-(.013+.33*behind.x);
      float wake=smoothstep(-.005,.012,behind.x)*exp(-abs(crest)*288.-max(0.,behind.x)*26.)*smoothstep(.012,.118,speed);
      float wave=sin(490.*xy.x+168.*xy.y-9.*time)+sin(464.*xy.y-122.*xy.x+time*3.);
      vec3 norm=normalize(mix(vec3(0,0,1),N,.55)+vec3(rip+(.089+.72*speed)*wrinkle+vec2(.006,.008)*wave+vec2(-.2,sign(behind.y)*.29)*wake,.0));
      vec3 R=reflect(-V,norm);
      float F=pow(1.-max(0.,dot(V,norm)),3.5);
      vec3 through=mix(sand,vec3(.163,.143,.085),smoothstep(.0,.009,ground.g));
      vec3 shine=studio(R,L,135.)+vec3(.11,.223,.288)*smoothstep(.45,.88,R.z);
      shine+=vec3(.35,.44,.55)*spot(R,normalize(vec3(.31,.76,.6)),220.);
      float haze=smoothstep(.004,.13,ground.a);
      float sparkle=mix(texture2D(quartz,first*2.4).w,texture2D(quartz,second*2.4).w,blend);
      through=mix(through,vec3(.363,.231,.113)+fleck*.08,haze*.94);
      through+=vec3(.63,.497,.302)*smoothstep(.34,.69,sparkle)*haze;
      vec3 stream=through*.95+shine*(.29+.39*F)*(.34+.66*shade);
      stream+=vec3(.34,.4,.47)*wake;
      if(spare<1.5)stream+=vec3(.58,.65,.73)*pow(max(.0,dot(R,normalize(vec3(-.04,.762,.649)))),224.)*.33;
      stream+=vec3(.48,.47,.426)*smoothstep(.115,.25,wrinkle.y*wave*.28)*.57;
      stream+=vec3(.84,.69,.51)*spot(R,L,273.)*shade;
      gl_FragColor=vec4(mix(sand,stream,cover),1.);
    }else gl_FragColor=vec4(sand,1.);
  }`

export function surface(){
  const buffer=new Uint16Array(4*NX*NY), motion=new Uint16Array(2*NX*NY)
  const grid=new T.DataTexture(buffer,NX,NY,T.RGBAFormat,T.HalfFloatType)
  const velocity=new T.DataTexture(motion,NX,NY,T.RGFormat,T.HalfFloatType)
  for(const t of [grid,velocity])t.magFilter=t.minFilter=T.LinearFilter
  const time={value:0},spare={value:0},stone=new T.Vector2(-1,-1)
  const material=new T.ShaderMaterial({
    vertexShader:vert,fragmentShader:frag,uniforms:{grid:{value:grid},motion:{value:velocity},quartz:{value:grains()},time,stone:{value:stone},spare}
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(LENGTH,WIDTH,NX-1,NY-1),material)
  const pack=T.DataUtils.toHalfFloat
  function update(state:River,level:number){
    time.value=state.time
    spare.value=level
    if(state.stone)stone.set(state.stone.u*LENGTH,state.stone.v*WIDTH)
    else stone.set(-1,-1)
    for(let i=0;i<NX*NY;i++){
      buffer[i*4]=pack(state.sand[i])
      buffer[i*4+1]=pack(state.water[i])
      buffer[i*4+2]=pack(state.fan[i])
      buffer[i*4+3]=pack(state.load[i]/Math.max(.0001,state.water[i]))
      motion[i*2]=pack(state.vx[i])
      motion[i*2+1]=pack(state.vy[i])
    }
    grid.needsUpdate=velocity.needsUpdate=true
  }
  return {mesh,update}
}
