import * as T from 'three';
import rig from '../lomonosov/live.json';
// Contiguous handL block only. The published site reserves .bin for sealed files.
import file from './hand.dat?url&no-inline';
import colour from '../lomonosov/lab-colour-own.webp?url&no-inline';
import bump from '../lomonosov/lab-normal-own.webp?url&no-inline';
import { type laboratory, V, wheel, wick } from './bench';
import { ease } from './physics';

// Same CC0 hand mesh and joint numbering as the neighbouring laboratory. All
// positions in metres. Bind space has fingers down -Y and this palm facing -X.
const centre = V(-.0187,-.068,-.0075);
const vertexShader = /* glsl */ `
attribute vec4 joint,weight;
uniform mat4 bones[17];
varying vec3 P,N,B;
varying vec2 U;
void main(){
  mat4 m=bones[int(joint.x)]*weight.x+bones[int(joint.y)]*weight.y+bones[int(joint.z)]*weight.z+bones[int(joint.w)]*weight.w;
  // Recess the three interdigital folds locally, before skinning.
  vec3 rest=position;
  for(int i=0;i<3;i++){
    float k=float(i);
    vec2 d=(rest.zy*1000.-vec2(12.6-k*21.6,-111.+k*6.7))/vec2(5.6,13.);
    rest.y+=.0062*exp(-dot(d,d));
  }
  vec4 p=m*vec4(rest,1.);
  P=(modelMatrix*vec4(p.xyz/max(p.w,.00001),1.)).xyz;
  N=mat3(modelMatrix)*mat3(m)*normal;
  B=position;
  U=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;

const fragmentShader = /* glsl */ `
vec3 safeUnit(vec3 a){return a*inversesqrt(max(dot(a,a),1e-22));}
uniform sampler2D colour, bump, noiseMap;
uniform vec3 centre, wick;
uniform float lightOn, holding, radius;
varying vec3 P,N,B;
varying vec2 U;
float crease(vec2 uv, float y,float a,float b,float span) {
  float x=uv.x;
  float d=(uv.y-(y+x*(a+b*x)))*.93;
  return (exp(-abs(d)*2.8)-.45*exp(-abs(d-.58)*3.))*(1.-smoothstep(span*.48,span,abs(x)));
}
void main() {
  vec3 v=safeUnit(cameraPosition-P), g=safeUnit(N), l=safeUnit(wick-P);
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec2 a=dFdx(U),b=dFdy(U);
  vec3 t=cross(dy,g)*a.x+cross(g,dx)*b.x;
  vec3 q=cross(dy,g)*a.y+cross(g,dx)*b.y;
  vec3 h=texture2D(bump,U).rgb*2.-1.;
  vec3 col=texture2D(colour,U).rgb;
  vec2 uv=vec2(B.z,B.y)*1000.;
  vec3 tooth=texture2D(noiseMap,(uv+vec2(B.x*540.,0.))*.0041).rgb-.5;
  vec3 n=safeUnit(g+(h.x*t+h.y*q)*.95*inversesqrt(max(1e-22,max(dot(t,t),dot(q,q))))+tooth*.096);
  float palm=1.-smoothstep(-.016,-.008,B.x);
  vec2 u=uv+.27*tooth.r+.25*sin(uv.yx*.48)+.13*sin(uv.yx);
  float folds=crease(u+vec2(12.,0.),-78.,-.28,.010,28.)+crease(u,-59.,-.47,-.009,34.)
    +.46*crease(u,-63.,-.3,.008,27.)+.35*crease(u+vec2(12.,0.),-84.,.29,.008,30.)
    +.5*crease(u.yx+vec2(50.,0.),-5.,-.08,.014,32.);
  float f=0., pad=0., shade=0.;
  for(int i=0;i<4;i++) {
    float x=float(i);
    vec2 finger=vec2((u.x-26.+x*22.)*.8,u.y-x*x*2.);
    vec2 bulb=vec2(finger.x*.13,(finger.y+113.)*.106);
    pad+=exp(-dot(bulb,bulb))*(.68+.3*sin(4.5*x));
    vec2 web=vec2((finger.x+8.6)*.152,(finger.y+108.)*.105);
    shade+=exp(-dot(web,web));
    f+=crease(finger,-106.,.11,.032,10.)+.65*crease(finger,-103.9,.1,.016,9.);
    f+=crease(finger,-131.,.06,.032,9.)+.65*crease(finger,-134.,.06,.03,10.)+crease(finger,-152.,-.06,.02,9.);
  }
  float wrinkle=(folds*.33+f*.28)*palm;
  // Local colour is in bind space so the mottling stays on the skin.
  vec3 tint=texture2D(noiseMap,(uv+vec2(21.,95.))*.00059).rgb-.5;
  float tips=smoothstep(.128,.173,-B.y);
  float blush=.5+.5*sin(.128*uv.x+.045*uv.y+2.*tint.r);
  float nl=dot(n,l), edge=pow(max(0.,1.-abs(dot(n,v))),3.);
  float wrapped=clamp((nl+.47)*.68,0.,1.);
  float scatter=smoothstep(.42,.99,dot(-v,l));
  vec3 warm=vec3(1.04,.795,.58)*(.32+.77*wrapped)+vec3(.39,.081,.022)*(.08+.075*scatter+edge*.12);
  vec3 sky=vec3(.40,.49,.65)*(.19+.73*max(0.,dot(n,safeUnit(vec3(-1.,.42,-.2)))));
  float glint=pow(max(dot(safeUnit(l+v),n),0.),32.);
  col=(col*vec3(.94,.92,.88)+.064*tooth.r)*(warm*lightOn+sky+vec3(.13,.056,.039));
  col+=vec3(.19,.12,.085)*(glint+.48*edge)*lightOn;
  float valley=.5+.5*cos(.54*u.y+.172*u.x+.002*u.x*u.x);
  col*=1.-.63*wrinkle;
  col+=vec3(.072,.021,-.016)*tint.g+vec3(.041,-.016,-.021)*(blush-.5);
  col+=tips*(vec3(.097,.034,.023)+vec3(.056,.036,.021)*(edge+.45*blush));
  col*=vec3(1.)+vec3(.072,-.067,-.049)*pad-vec3(.38,.33,.22)*min(1.,shade);
  col*=.965+.058*valley;
  col*=1.-.28*smoothstep(.016,.046,B.x*.2+abs(B.z))-.112*smoothstep(.083,.163,-B.y);
  col+=tooth.r*.036;
  col*=1.-.27*smoothstep(.024,.087,length(B.yz-centre.yz))*holding;
  col*=vec3(.97,.965,.98);
  col+=vec3(.12,.119,.14)*max(0.,dot(n,safeUnit(vec3(-1.,.12,.11))))*holding;
  vec2 local=(B.yz-centre.yz)/max(radius,.00001);
  float shadow=length(local+vec2(.13,-.12));
  float pool=length(local+vec2(.67,-.36));
  float contact=exp(-pow(shadow*.99,3.2))*.66+.47*exp(-pow(pool*.72,2.));
  col*=1.-clamp(contact*holding*palm,0.,.93);
  col+=holding*palm*(vec3(.38,.16,.055)*exp(-abs(shadow-1.12)*7.)*max(0.,local.x)
    +vec3(.055,.055,.081)*exp(-abs(shadow-1.36)*5.)*max(0.,-local.y));
  gl_FragColor=vec4(col,1.);
}`;

export async function hand(scene:T.Scene, bench:ReturnType<typeof laboratory>) {
  const loader=new T.TextureLoader();
  const [data,map,normal]=await Promise.all([fetch(file,{signal:AbortSignal.timeout(12000)}).then(res=>{
    if(!res.ok)throw Error('hand '+res.status);
    return res.arrayBuffer();
  }),loader.loadAsync(colour),loader.loadAsync(bump)]);
  const p=rig.parts.find(a=>a.item==='handL')!, g=new T.BufferGeometry();
  if(p.joints===undefined||p.weights===undefined)throw Error('hand data');
  const offset=(address:number)=>address-p.position;
  if(data.byteLength!==offset(p.weights)+p.vertices*4||new DataView(data).getUint32(0)===0x53424832)throw Error('hand size');
  const points=new Uint16Array(data,0,p.vertices*4), normals=new Int8Array(data,offset(p.normal),p.vertices*4);
  const links=new Uint8Array(data,offset(p.joints),p.vertices*4);
  const weights=new Uint8Array(data,offset(p.weights),p.vertices*4);
  const indices=new Uint32Array(data,offset(p.index),p.indices);
  if(links.some(i=>i>=17)||indices.some(i=>i>=p.vertices))throw Error('hand index');
  const a:number[]=[], b:number[]=[];
  for(let i=0;i<p.vertices;i++) for(let j=0;j<3;j++) {
    a.push(p.min[j]!+p.size[j]!*points[4*i+j]!/65535); b.push(normals[4*i+j]!/127);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(b,3));
  g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(data,offset(p.uv),p.vertices*2),2,true));
  g.setAttribute('joint',new T.BufferAttribute(links,4));
  g.setAttribute('weight',new T.BufferAttribute(weights,4,true));
  g.setIndex(new T.BufferAttribute(indices,1));
  const joints=rig.rig.joints.L.map(j=>V().fromArray(j));
  const bones=Array.from({length:17},()=>new T.Matrix4());
  const uniforms={bones:{value:bones},colour:{value:map},bump:{value:normal},noiseMap:{value:bench.noiseMap},
    centre:{value:centre},wick:{value:wick},lightOn:{value:1},holding:{value:0},radius:{value:.011}};
  const skin=new T.Mesh(g,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms}));
  const wrist=new T.Group();wrist.add(skin);scene.add(wrist);
  const cuff = (y:number,r:number,h:number,m:T.Material,top=r) => {
    const mesh=new T.Mesh(new T.CylinderGeometry(top,r,h,60),m);
    mesh.position.set(-.005,y,0);mesh.scale.z=1.22;wrist.add(mesh);
  };
  const linen=new T.MeshStandardMaterial({color:0xf7efe4,roughness:.84,emissive:0x342e29});
  cuff(.039,.031,.065,linen,.034);
  cuff(.01,.0318,.003,linen);cuff(.016,.0319,.0006,bench.iron);
  cuff(.198,.041,.28,bench.iron,.065);
  const stud=new T.Mesh(new T.SphereGeometry(.0048,24,12),bench.brass);
  stud.position.set(-.036,.029,.012);wrist.add(stud);
  const rest = new T.Matrix4().makeBasis(V(0,-1,0),V(-.88,0,.475).normalize(),V(-.475,0,-.88).normalize());
  const base=new T.Quaternion().setFromRotationMatrix(rest);
  const step=new T.Matrix4(), bend=new T.Matrix4(), euler=new T.Euler();
  const contact=V();
  function update(time:number, palm:boolean, since:number, light:number, radius:number, tube=false) {
    const reach=ease(since/.89)-ease((since-(tube?1.5:1.2))/.94);
    wrist.visible=palm||reach>.006;
    if(!wrist.visible) return;
    uniforms.lightOn.value=.32+.68*light;
    uniforms.holding.value=+palm; uniforms.radius.value=radius;
    const breath=.85*Math.sin(time*1.57)+.15*Math.sin(time*.67+.86);
    const lift=ease(since/1.7);
    for(let finger=0;finger<5;finger++) {
      step.identity();
      const lag=since-.075*finger;
      const flex=.039*Math.sin(time*(1.36+.07*finger)+finger*1.15)+.026*Math.sin(time*2.86+finger);
      const curl=palm ? .22*(1-ease(lag/1.65))+.045+.023*finger+flex :
        (finger===1?-.33:.35)+ease((lag-.52)/.43)*(finger===1?.18:.22)+flex;
      for(let j=0;j<3;j++) {
        const i=finger*3+j,o=joints[i]!;
        const x=finger===0 ? [.25,.08,.04][j]! : j===0?(finger-2.2)*-.051:0;
        const settle=.037*Math.sin((time-.087*j)*(1.73+finger*.133)+finger*2.62)*ease(lag/1.5);
        const z=finger===0 ? (palm?-.01:-.36)+flex : (palm?.16:0)-curl*(j===1?1.22:.83)+(palm?settle*(.55+.35*j):0);
        bend.makeRotationFromEuler(euler.set(x,0,z,'YXZ'));
        step.multiply(bend.setPosition(o)).multiply(bend.makeTranslation(-o.x,-o.y,-o.z));
        bones[i+1]!.copy(step);
      }
    }
    if(palm){
      wrist.quaternion.copy(base);
      wrist.rotateY(-.063+.062*Math.sin(time*.91)+.12*(1-lift));
      wrist.rotateZ(.053*breath-.085+.21*(1-lift));
      wrist.rotateX(.05*Math.sin(time*.7));
      contact.set(.002+.003*Math.sin(time*1.18),.100+.003*breath-.024*(1-lift),.32+.004*Math.sin(time*1.28)+.025*(1-lift));
      wrist.position.copy(contact).sub(V().copy(centre).applyQuaternion(wrist.quaternion));
    }else{
      // Reach the wick wheel in an arc. Anchor the fingertip, the wrist follows the turn.
      wrist.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,.91,.415).normalize(),V(.52,-.355,.777).normalize(),V(.854,.216,-.473).normalize()));
      wrist.rotateY(-.32*ease((since-.86)/.36));
      const tip=V();
      if(tube){wrist.rotateY(-.38);wrist.rotateX(.24);}
      tip.set(-.043,-.174,.035).applyMatrix4(bones[6]!).applyQuaternion(wrist.quaternion);
      wrist.position.copy(tube?bench.eyepiece:wheel).sub(tip);
      wrist.position.x+=.16*(1-reach);
      wrist.position.z+=.38*(1-reach)+.011;
      wrist.position.y+=.09*Math.sin(Math.PI*reach)-.135*(1-reach);
    }
  }
  return {update, wrist, contact};
}
