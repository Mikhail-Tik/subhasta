import * as T from 'three';
import { Calm } from '../shared/calm';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ease } from './way';
import type { Wardrobe } from './skins';

// Close examination, in centimetres. The fold, cord and wax have the same
// placement as the small packet that changes hands in dispatch.ts.
type Point = [number, number, number];
const { sin, cos, PI, abs, exp } = Math;
type Surface = (u:number,v:number)=>Point;
const bell=(x:number)=>exp(-x*x);
function panel(nx:number,ny:number,point:Surface,sx:number,sy:number) {
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[],c:number[]=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,k=xyz.length/3;
    xyz.push(...point(u,v));
    uv.push(u*sx+.12,v*sy+.17);
    // Polished edges and shallow variations in the oil on the leather.
    const a=.86+.18*sin(u*5+v*3)+.22*bell(50*Math.min(u,v,1-u,1-v));
    c.push(a,a,a);
    if(i&&j)faces.push(k-nx-2,k-nx-1,k,k,k-1,k-nx-2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
function thread(path:Point[],r:number,n=6){
  return new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),Math.max(4,path.length*2),r,n);
}
function add(group:T.Object3D,geo:T.BufferGeometry,mat:T.Material,at:Point=[0,0,0]){
  const m=new T.Mesh(geo,mat);
  m.castShadow=m.receiveShadow=true;
  m.position.set(...at);group.add(m);return m;
}
function bind(parent:T.Group, parts:T.BufferGeometry[], mat:T.Material){
  const merged=mergeGeometries(parts);
  parts.forEach(p=>p.dispose());
  return add(parent,merged,mat);
}
const metal=(color:number,roughness=.54,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
function sheet(group:T.Group,point:Surface,leather:T.Material,rim:T.Material,linen:T.Material,width:number,height:number) {
  add(group,panel(78,42,point,width/28,height/28),leather);
  const seams:T.BufferGeometry[]=[],ties:T.BufferGeometry[]=[];
  for(let side=0;side<4;side++){
    const length=side%2?height:width,steps=Math.ceil(length/.44);
    const at=(t:number,d:number):Point=>{
      const uv=side===0?[t,d/height]:side===1?[d/width,t]:side===2?[t,1-d/height]:[1-d/width,t];
      const p=point(uv[0],uv[1]);
      p[2]+=.037;
      return p;
    };
    seams.push(thread(Array.from({length:steps+1},(_,i)=>at(i/steps,.03)),.115));
    for(let i=1;i<steps-1;i++)ties.push(thread([at(i/steps,.49),at((i+.69)/steps,.45)],.034,4));
  }
  bind(group,seams,rim);bind(group,ties,linen);
}

function packet(){
  const fold=new T.Group();
  const paper=metal(0xe6cc94,.85,0),edge=metal(0xb99860,.9,0),flax=metal(0x88603a,.84,0);
  const wax=metal(0x972d19,.34,.04),red=metal(0xc44825,.38,.04);
  // Fibres and creases on both surfaces. No imitation signature or arms.
  let seed=3181;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const n=512,d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const j=4*(n*y+x),a=x/n,b=y/n;
    const grain=rand()*22+4*cos(y*1.16)+3*sin(y*.13+cos(x*.082))
      -19*bell((a-.49)*108)-9*bell((b-.44)*86)-14*bell(Math.min(a,b,1-a,1-b)*24);
    d[j]=d[j+1]=d[j+2]=Math.min(255,223+grain);d[j+3]=255;
  }
  const fibre=new T.DataTexture(d,n,n);
  fibre.generateMipmaps=true;fibre.magFilter=T.LinearFilter;fibre.minFilter=T.LinearMipmapLinearFilter;fibre.needsUpdate=true;
  paper.map=paper.bumpMap=fibre;paper.bumpScale=.105;
  for(let i=0;i<5;i++){
    const g=new RoundedBoxGeometry(22.2-i*.08,15.7,.156,1,.062);
    const m=add(fold,g,i%2?edge:paper,[.065*i,0,i*.158-.31]);m.rotation.z=i*.004;
  }
  const creases:T.BufferGeometry[]=[],cords:T.BufferGeometry[]=[];
  for(const a of [-1,1]){
    creases.push(thread([[a*10.93,7.8,.4],[a*6,3.33,.428],[.4,-2.6,.405]],.042));
    creases.push(thread([[a*10.86,-7.78,.398],[a*8.16,-3.86,.417],[a*6.1,-.9,.405]],.039));
  }
  for(const z of [-.54,.56]){
    cords.push(thread([[-11.13,-.9,z],[.5,-.9,z],[11.19,-.9,z]],.127,10));
    cords.push(thread([[.5,-7.9,z],[.5,-.9,z],[.5,7.9,z]],.137,10));
    for(const a of [-1,1]){
      if(z<0)continue;
      cords.push(thread([[a*11.11,-.9,.55],[a*11.23,-.9,.036],[a*11.11,-.9,-.55]],.13));
      cords.push(thread([[.5,a*7.87,.55],[.5,a*7.96,.036],[.5,a*7.87,-.55]],.13));
    }
  }
  bind(fold,creases,edge);bind(fold,cords,flax);
  const seal=new T.CylinderGeometry(1.79,1.84,.47,72,2);
  const p=seal.getAttribute('position');
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.039*sin(5*a)+.026*cos(11*a)+.024*sin(19*a);
    p.setXYZ(i,p.getX(i)*k,p.getY(i)+.012*cos(7*a)*Math.hypot(p.getX(i),p.getZ(i)),p.getZ(i)*k);
  }
  seal.computeVertexNormals();
  add(fold,seal,wax,[.5,-.9,.807]).rotation.x=Math.PI/2;
  add(fold,new T.CylinderGeometry(1.29,1.3,.035,56),wax,[.5,-.9,1.067]).rotation.x=PI/2;
  add(fold,new T.TorusGeometry(1.32,.147,10,58),red,[.5,-.9,1.057]);
  return {fold,fibre};
}

export function model(maps:Wardrobe['maps']){
  const root=new T.Group(),bag=new T.Group(),flap=new T.Group();
  const {fold,fibre}=packet();
  root.add(bag,fold);bag.add(flap);
  const tan=new T.MeshStandardMaterial({color:0xbf7041,map:maps.hide,normalMap:maps['hide-NR'],
    normalScale:new T.Vector2(.69,.69),side:T.DoubleSide,vertexColors:true,roughness:.59});
  const russet=tan.clone();russet.color.set(0x8c4d30);
  const piping=metal(0x552818),linen=metal(0xac7841,.78,0),brass=metal(0xc79448,.29,.52);
  const dark=metal(0x2d170f,.88,0),trim=metal(0x763720,.55,0);
  const face:Surface=(u,v)=>{
    const h=u*2-1,corner=bell(v*9)*h**9;
    return [h*(15.92-.36*v)-.74*corner,-10+16.85*v+.56*abs(corner)-.6*v*(1-h*h)+.16*sin(h*7)*v,
      3.27-.78*h**6-.28*(1-v)**5+.105*sin(11*h+v*4)*v+.17*sin(23*v+h*8)*h**4];
  };
  sheet(bag,face,russet,piping,linen,32,17);
  add(bag,new RoundedBoxGeometry(31.72,19.06,.72,3,.35),dark,[0,-.44,-2.9]);
  add(bag,new RoundedBoxGeometry(30.83,1,5.76,3,.47),dark,[0,-9.35,-.03]);
  for(const sign of [-1,1]){
    const gusset:Surface=(u,v)=>[sign*(15.42-.64*sin(PI*u)*(.75+.22*sin(12*v))-.3*v),
      -9.64+16.24*v+.22*sin(u*5),-3+5.7*u];
    add(bag,panel(20,25,gusset,.23,.67),russet);
    add(bag,new T.TorusGeometry(1.21,.2,10,36),brass,[sign*15.72,6.47,.28]).rotation.y=PI*.37;
    const strap:Surface=(u,v)=>[sign*(15.53+(u-.5)*2.01+1.84*sin(PI*v)+.53*sin(6*v)),
      6.65+3.9*sin(PI*v)-15.7*v,1.02-6.9*v-.45*sin(PI*u)];
    add(bag,panel(10,44,strap,.087,.78),tan);
    for(const h of [0,1])add(bag,thread(Array.from({length:32},(_,i)=>strap(h,i/31)),.092),piping);
    add(bag,new RoundedBoxGeometry(2.16,4.51,.4,3,.2),trim,[sign*14.24,4.32,2.9]);
    add(bag,new T.SphereGeometry(.255,16,8),brass,[sign*14.26,3,3.13]);
  }
  flap.position.set(0,8.97,-2.96);
  const lid:Surface=(u,v)=>{
    const x=u*2-1,t=(1-v)*(19.45-2.11*x**4),turn=Math.min(PI*.5,Math.max(0,(t-4.48)/2.72));
    return [x*(16.14-.69*(1-v)**7),.08-.38*x*x-2.72*(1-cos(turn))-Math.max(0,t-8.75)
      +.163*cos(x*7+v*2),Math.min(t,4.48)+2.72*sin(turn)+(.24*cos(x*4)-.17*cos(x*10+v*4))*(1-v)];
  };
  sheet(flap,lid,tan,piping,linen,32,19);
  // A leather tongue lifts off the brass stud with the flap.
  const tab:Surface=(u,v)=>[3.32*(u-.5)*(1-.49*(1-v)**9),-15.78+8.83*v,7.93-.37*v+.075*sin(u*PI)];
  sheet(flap,tab,russet,piping,linen,3.32,8.8);
  for(const x of [-.91,.91])add(flap,new T.SphereGeometry(.207,18,12),brass,[x,-7.9,7.77]);
  add(bag,new T.CylinderGeometry(.4,.44,2.1,24),brass,[0,-4.84,4.31]).rotation.x=PI/2;
  add(bag,new T.SphereGeometry(.696,28,18),brass,[0,-4.84,5.37]).scale.z=.43;
  add(bag,new T.TorusGeometry(.61,.098,8,32),brass,[0,-4.84,3.44]);
  function pose(t:number,angle:number,pitch:number){
    const lid=ease(.08,.95,t), lift=ease(1,1.53,t), out=ease(1.41,1.97,t);
    root.rotation.set(.152+.25*lid-.402*out+pitch,-.215+.36*lid-.145*out+angle,.029-.083*out);
    flap.rotation.x=-2.82*lid;
    bag.position.set(0,-7*lid-38*out,-3.3*out);
    bag.visible=t<1.97;
    fold.position.set(-.16+.34*out,.33+9.32*lift-9.65*out,.05+6.1*out);
    fold.scale.setScalar(1+.29*out);
    fold.rotation.set(-.051+.103*out,-.062+.132*out,.01-.026*out);
    root.scale.setScalar(.94-.047*lid+.107*out);
  }
  return {root,pose,fibre,fold};
}

// The road is paused here. One extra context while inspecting, no continuous
// WebGL loop when the lid is still or when another document is in front.
export function closeUp(canvas:HTMLCanvasElement,maps:Wardrobe['maps'],signal:AbortSignal){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.16;
  const camera=new T.PerspectiveCamera(32,1,.5,220);
  const scene=new T.Scene(),bag=model(maps);
  const key=new T.DirectionalLight(0xffddad,3.94);
  key.position.set(-28,34,32);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:100});
  key.shadow.normalBias=.038;
  key.shadow.bias=-.00019;
  key.shadow.radius=3.4;
  const rim=new T.DirectionalLight(0xffbd77,3.8);
  rim.position.set(7,14,-16);
  scene.add(bag.root,key,rim,new T.HemisphereLight(0xfff3e6,0xc49d92,1.37));
  const calm=new Calm(renderer.getContext() as WebGL2RenderingContext,{signal,pixels:1_350_000,most:2,floor:.8,resize:size});
  function size(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    const res=calm.ratio(w,h);
    renderer.setSize(Math.floor(w*res),Math.floor(h*res),false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  function render(t:number,angle:number,pitch:number,delivered:boolean){
    bag.pose(t,angle,pitch);
    bag.fold.visible=!delivered;
    camera.position.z=Math.max(41/camera.aspect,31+12*ease(0,1,t)-11*ease(1,2,t))/(2*Math.tan(camera.fov*PI/360));
    renderer.render(scene,camera);
    calm.end();
  }
  function dispose(){
    bag.root.traverse(o=>{
      if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
    });
    calm.dispose();bag.fibre.dispose();key.shadow.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
  return {size,render,dispose,calm};
}
