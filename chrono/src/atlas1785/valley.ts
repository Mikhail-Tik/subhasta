import * as T from 'three';
import { bend, ease, water } from './route';
import { random, surface } from './plate';

// No measured reconstruction of the banks. A vignette in the manner of the
// cartouche. Metres on this last leg are the units of shared/descent.ts.
const channel=(z:number)=>12*Math.sin(z*.024)+24*Math.sin(z*.011)+50*Math.sin(z*.005)-47*Math.sin(z*.014);
const width=(z:number)=>21+4*Math.sin(z*.043)+6*Math.cos(z*.023);
const bank=(x:number,z:number)=>Math.abs(x-channel(z))-width(z);
function altitude(x:number,z:number){
  const d=bank(x,z);
  return Math.min(d*.23,0)+ease(d/13)*1.38+ease(d/70)*(5.5+3*Math.sin(x*.097+z*.027)+2*Math.sin(z*.12))+
    ease((d-35)/155)*(13+7*Math.sin(x*.037+z*.027)+9*Math.cos(z*.026))+
    ease((-z-280)/440)*(27+18*Math.sin(x*.017+z*.015)+8*Math.cos(x*.035-z*.037))+
    .13*Math.sin(z*.59+x*.45);
}

// Cut four tree silhouettes into one plate, with a pale edge on the sun side.
function grove(){
  const c=surface(1024,512), rng=random(229);
  for(let i=0;i<4;i++){
    c.save(); c.translate(256*i+128,510);
    c.fillStyle='#46351c'; c.fillRect(-3,-445,6,450);
    for(let j=0;j<175;j++){
      const y=rng()*.92, s=j%2?1:-1;
      const x=s*(i<2?86*(.9-y*.86):95*Math.sqrt(1-(y*2-1)**2))*(.46+rng()*.5);
      const h=-68-y*390;
      c.lineWidth=1.5; c.strokeStyle='#38311f'; c.beginPath();c.moveTo(0,h);
      c.lineTo(x,h+(i<2?33:-12)); c.stroke();
      for(let k=0;k<65;k++){
        const u=rng(), radius=(i<2?1.4:3)+rng()*6;
        const v=h+(i<2?u*35:-15)+rng()*(i<2?21:43)-20;
        const p=x*(i<2?u:.50+u*.59)+rng()*14-7;
        const lit=rng()*.52-p*.004+(k%3===0?.21:0);
        c.fillStyle=lit>.8?'#a79c65':lit>.53?'#797944':lit>.24?'#4c5536':'#263a30';
        c.beginPath(); c.ellipse(p,v,radius,radius*.57,s*.42,0,7); c.fill();
      }
    }
    c.restore();
  }
  return new T.CanvasTexture(c.canvas);
}
const ink=`
uniform float appear;
varying vec3 pos;
float hash(vec2 p){ return fract(52.982*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 printColour(vec3 colour){
  float h=length(cameraPosition-pos);
  vec3 mist=vec3(.973,.851,.655);
  float line=sin(gl_FragCoord.x*1.3+gl_FragCoord.y*1.8);
  float grain=hash(gl_FragCoord.xy);
  colour=mix(colour,vec3(.90,.81,.61)*dot(colour,vec3(.35,.65,.32)),(1.-appear)*.88);
  colour*=.96+.056*grain-.065*line*(1.-smoothstep(0.,.6,colour.g));
  return mix(colour,mist,1.-exp(-h*22.));
}
float cover(){
  float d=distance(pos.xz,vec2(${bend[0]},${bend[1]}));
  return smoothstep(0.,.38,appear)*(1.-smoothstep(appear*.06,appear*.105+.0001,d));
}`;
const vertex=`
varying vec3 pos; varying vec3 here;
void main(){
  here=position;pos=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`;
const ground=ink+`
varying vec3 here;
void main(){
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  float sun=clamp(dot(n,normalize(vec3(-.6,.65,-.4))),0.,1.);
  float fleck=.5+.25*sin(here.z*1.3+here.x*.59)+.15*sin(here.x*3.+here.z*1.6);
  vec3 c=mix(vec3(.19,.24,.16),vec3(.69,.62,.31),fleck*sun);
  c=mix(vec3(.81,.67,.43),c,smoothstep(.22,1.4,here.y+fleck*.43));
  gl_FragColor=vec4(printColour(c)*(.68+sun*.42),cover());
}`;
const river=ink+`
uniform float clock;
uniform sampler2D chop;
float rip(vec2 p){return texture2D(chop,p*.015625).r-.5;}
varying vec3 here;
void main(){
  vec2 p=here.xz;
  vec3 look=normalize(pos-cameraPosition);
  float d=length(cameraPosition-pos);
  float flake=rip(p*vec2(1.8,8.)-vec2(clock,clock*4.));
  float roll=rip(p*vec2(.8,1.7)+vec2(clock,-clock*1.31));
  float ripple=flake*.98+roll*.91+sin(p.y*2.3-clock*3.+sin(p.x*.68+p.y*.9+clock))*.17+
    sin(p.x*1.9+p.y*7.4-clock*3.1+.65*sin(p.x+clock*3.))*.17+
    sin(p.x*3.+p.y*12.-clock*5.)*.13;
  ripple*=1.-smoothstep(.002,.011,d);
  float coast=smoothstep(.24,.69,abs(p.x)*.033+ripple*.36+.15*sin(36.*look.x+roll*3.));
  float gold=exp(-55.*pow(abs(look.x+.24+ripple*.17),2.));
  float shine=gold*smoothstep(.31,.55,ripple);
  vec3 mirror=mix(vec3(.84,.83,.69),vec3(.17,.26,.17),coast);
  vec3 c=mix(vec3(.15,.34,.34),mirror,clamp(.93+look.y*2.+ripple*.42,0.,1.));
  c+=vec3(.96,.75,.41)*(shine+.21*gold)+ripple*.079;
  gl_FragColor=vec4(printColour(c),cover());
}`;

// A second, dry arm of the valley curls round an old bar. Distances here
// are invented for the demonstration and are not survey data.
function shoal(x:number,z:number){
  const point=Math.exp(-(((z+88)/41)**2))*(x>channel(z)?10:0);
  const lake=Math.abs(Math.hypot((x+58+.2*z)/47,(z+135)/70)-1)*44-5.9;
  const old=Math.max(lake,x+32);
  const d=bank(x,z)+point+.65*Math.sin(z*.15+x*.22)+1.5*Math.cos(z*.089-x*.11);
  if(old<2)return old*.24;
  const bed=d<0?d*.23:(1-Math.exp(-d/37))*5.1+.35*Math.sin(x*.31+z*.24)*ease(d/12);
  return Math.min(old*.24,bed+ease((d-21)/80)*altitude(x,z));
}
const track=(x:number,z:number)=>Math.abs(x-(23+(-z-32)*.63+5*Math.sin(z*.149)));
export function valley(scene:T.Scene,clock:T.IUniform<number>,wild=false){
  const group=new T.Group();
  group.position.set(bend[0],water,bend[1]);group.scale.setScalar(.0001);scene.add(group);
  const appear={value:0}, rng=random(717);
  const geo=new T.PlaneGeometry(1,1,wild?280:170,wild?410:250), p=geo.getAttribute('position');
  for(let i=0;i<p.count;i++){
    const a=p.getX(i)*2, b=p.getY(i)*2;
    const z=-b*(240+Math.abs(b)*(b<0?280:840));
    const x=channel(z)+a*(68+a*a*670);
    p.setXYZ(i,x,wild?shoal(x,z):altitude(x,z),z);
  }
  const sand=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{appear},vertexShader:vertex,fragmentShader:wild?ground.replace('gl_FragColor=vec4(printColour(c)*',`
  float road=abs(here.x-(23.+(-here.z-32.)*.63+5.*sin(here.z*.149)));
  float track=(1.-smoothstep(1.92,2.53,road))*(1.-smoothstep(-35.,-26.,here.z));
  c=mix(c,vec3(.83,.685,.436)*(.9+.11*fleck),track*.95);
  c*=1.-track*.24*(1.-smoothstep(.1,.42,abs(road-1.14)));
  gl_FragColor=vec4(printColour(c)*`):ground,transparent:true}));
  sand.renderOrder=6; group.add(sand);
  const values=Uint8Array.from({length:64*64},()=>rng()*256);
  const chop=new T.DataTexture(values,64,64,T.RedFormat);
  chop.minFilter=chop.magFilter=T.LinearFilter;chop.wrapS=chop.wrapT=T.RepeatWrapping;chop.needsUpdate=true;
  const lake=new T.Mesh(new T.PlaneGeometry(1480,1600).rotateX(-Math.PI/2).translate(0,0,-280),
    new T.ShaderMaterial({uniforms:{appear,clock,chop:{value:chop}},vertexShader:vertex,fragmentShader:river,transparent:true}));
  lake.renderOrder=7;group.add(lake);
  const sky=new T.Mesh(new T.SphereGeometry(1080,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthTest:false,depthWrite:false,transparent:true,uniforms:{appear},
    vertexShader:vertex,fragmentShader:`
    varying vec3 pos; uniform float appear;
    void main(){
      vec3 d=normalize(pos-cameraPosition);
      float beam=length(d-vec3(-.24,.107,-.965));
      float cloud=.48+.24*sin(d.x*11.+d.y*52.)+.14*sin(d.x*24.+d.y*142.)+.1*sin(d.x*62.-d.y*70.);
      vec3 c=mix(vec3(1.,.86,.63),vec3(.44,.67,.72),smoothstep(-.03,.46,d.y));
      c=mix(c,vec3(.99,.89,.72),smoothstep(.54,.92,cloud)*.54);
      c+=vec3(.65,.45,.28)*exp(-beam*7.)+.33*(1.-smoothstep(.025,.028,beam));
      gl_FragColor=vec4(c,smoothstep(.63,.99,appear));
    }`}));
  if(wild)sky.material.depthTest=true;
  sky.renderOrder=5; group.add(sky);

  const count=4450;
  const trees=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,uniforms:{appear,trees:{value:grove()}},
    vertexShader:`
      varying vec2 st; varying vec3 pos;
      void main(){
        st=vec2((uv.x+mod(float(gl_InstanceID),4.))*.25,uv.y);
        vec3 q=instanceMatrix[3].xyz;
        float h=instanceMatrix[1].y;
        vec2 right=normalize(vec2(viewMatrix[0].x,viewMatrix[2].x));
        q.xz+=right*instanceMatrix[0].x*position.x;
        q.y+=(position.y+.46)*h;
        pos=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,fragmentShader:ink+`
        varying vec2 st; uniform sampler2D trees;
        void main(){
          vec4 colour=texture2D(trees,st);
          if(colour.a<.39)discard;
          gl_FragColor=vec4(printColour(colour.rgb*(.68+.47*st.y)),cover());
        }`}),count);
  const matrix=new T.Matrix4();
  for(let i=0;i<count;i++){
    const z=145-rng()*(i<700?265:850), s=rng()>.5?1:-1;
    const gap=(i%5===0?1:6)+Math.pow(rng(),2)*(i<700?66:355);
    const x=channel(z)+s*(width(z)+gap);
    let h=(gap<6?1.5:6.2)*(.64+rng()*1.95);
    if(wild){
       const clearing=Math.sin(.065*x+.046*z)*Math.cos(.025*x-.072*z);
       h*=.71+.27*Math.cos(.078*z)+.17*Math.sin(x*.22)+.28*rng();
       if(clearing>.381||shoal(x,z)<1.34||gap<6+rng()*13||track(x,z)<5.5||Math.hypot(x-45,z+64)<21)h=0;
    }
    trees.setMatrixAt(i,matrix.makeScale(h*(gap<6?1.4:.58+rng()*.59),h,h).setPosition(x,(wild?shoal(x,z):altitude(x,z))-.24,z));
  }
  trees.renderOrder=8;group.add(trees);
  if(wild){
    // Varied silhouettes and crown colour while the map is seen from above.
    const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
      new T.MeshLambertMaterial({transparent:true,flatShading:true,depthWrite:false}),count);
    const base=new T.Matrix4();
    for(let j=0;j<count;j++){
      trees.getMatrixAt(j,base);const v=base.elements,h=v[5],w=v[0];
      const x=v[12],z=v[14];
      const clr=new T.Color([0x88944b,0x52713d,0x526334,0x2f5137,0x3a582b,0x879156,0x525532][j%7]);
      crowns.setColorAt(j,clr);
      crowns.setMatrixAt(j,matrix.makeScale(w*.32,h*(j%4<2?.35:.22),w*.34).setPosition(x,v[13]+h*.58,z));
    }
    crowns.renderOrder=7;group.add(crowns);
    crowns.onBeforeRender=(_r,_s,c)=>{crowns.material.opacity=ease((c.position.y-.002)/.009)*ease(appear.value/.48);};
    for(const m of [sand.material,lake.material,trees.material]){
      m.fragmentShader=m.fragmentShader.replace('(1.-appear)*.88','1.-smoothstep(.42,.93,appear)').replace('*.065*line','*.065*line');
    }
  }
  return (k:number)=>{
    group.visible=k>0;
    appear.value=k;
  };
}
