import * as T from 'three';
import relief from '../../../docs/img/relief/globe/0.jpg?url&no-inline';
import { bench, tex, group, painting, brass, walnut, ebony, ivory, amber, shadow, V } from './joinery';
import { surface } from './plate';
import { feather } from './room';
import { deskY } from './study';
import { A,B,along,half,xyz } from './questions';
import { type Point } from './route';

export const tools=['Лупа','Циркуль','Глобус','Компас','Октант','Часы','Хронометр','Подзорная труба','Атлас','Перо и тушь','Табакерка'];
function dial(clock:boolean){
 const c=surface(512,512);
 c.translate(256,256);c.fillStyle=clock?'#f4e7c6':'#d8c08e';c.fillRect(-256,-256,512,512);
 for(const r of [122,140,204,221,232,241]){
    c.strokeStyle='#502f1c';c.lineWidth=r===204?4:1.5;c.beginPath();c.arc(0,0,r,0,7);c.stroke();
 }
 for(let i=0;i<120;i++){
   c.fillStyle='#301d13';c.fillRect(-1,-231,i%5===0?4:2,i%5===0?24:10);c.rotate(Math.PI/60);
 }
 c.textAlign='center';c.font='bold 38px serif';
 const labels=clock?['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']:['N','','E','','S','','W',''];
 for(const label of labels){
   c.fillStyle='#291e15';c.fillText(label,0,-157);
   if(!clock){
     for(const s of [-1,1]){
       c.fillStyle=s<0?'#273233':'#ad7042';c.beginPath();c.moveTo(0,-146);c.lineTo(27*s,-34);c.lineTo(0,0);c.fill();
     }
   }
   c.rotate(2*Math.PI/labels.length);
 }
 return tex(c);
}
function timepiece(p:T.Group,clock:boolean,nav:boolean){
 const a=bench(p),r=clock?.049:.061;
 if(nav||!clock){
   a.box(0,.029,0,r*2.74,.058,r*2.74,walnut);
   a.box(0,.058,0,r*2.72,.004,r*2.72,brass);
   a.box(0,.061,0,r*2.59,.003,r*2.59,ebony);
   for(const k of [-1,1])for(const s of [-1,1])a.disc(k*r*1.14,.064,s*r*1.14,.004,.003,brass);
 }
 const y=nav||!clock?.065:.017;
 a.disc(0,y-.009,0,r*1.125,.019,nav||!clock?brass:0xc3bdb1);
 for(const s of [1,1.11])a.ring(0,y,0,r*s,.0033,nav||!clock?amber:0xd5c9af).rotation.x=Math.PI/2;
 const mat=new T.MeshBasicMaterial({map:dial(clock)});
 const face=new T.Mesh(new T.CircleGeometry(r,68),mat);
 face.position.y=y+.001;face.rotation.x=-Math.PI/2;p.add(face);
 if(clock){
   if(!nav){
    a.disc(0,.011,-.056,.006,.021,amber).rotation.x=Math.PI/2;
    a.ring(0,.013,-.072,.013,.002,0xc3bdb1).rotation.x=-Math.PI/2;
   }
   for(const [angle,l] of [[nav?-.78:1.04,.030],[2.78,.044]]){
     a.rod([0,y+.003,0],[Math.sin(angle)*l,y+.003,-Math.cos(angle)*l],.0028,0x2c1d19,.0006);
   }
 } else {
   for(const k of [-1,1])a.rod([0,y+.004,0],[k*.011,y+.004,k*.052],.006,k===1?0xd6d4b9:0x8d331c,.0002);
 }
 a.disc(0,y+.004,0,.004,.009,brass);a.finish(.37);
}
function octant(g:T.Group){
 const a=bench(g);
 for(const s of [-1,1]){
   a.rod([0,.012,-.119],[s*.093,.012,.098],.012,walnut,.011,8);
   a.rod([0,.023,-.119],[s*.093,.023,.098],.0017,brass);
 }
 for(let i=0;i<=56;i++){
   const t=-.41+i*.82/56, x=Math.sin(t),z=Math.cos(t);
   a.box(x*.235,.014,z*.235-.119,.005,.023,.024,walnut).rotation.y=t;
   a.box(x*.234,.026,z*.234-.119,.004,.003,.011,ivory).rotation.y=t;
   a.box(x*.234,.028,z*.234-.119,.00065,.002,i%4?.005:.01,ebony).rotation.y=t;
 }
 a.box(0,.014,.016,.119,.013,.022,walnut);a.box(0,.021,.016,.062,.003,.013,ivory);
 a.rod([0,.032,-.119],[.031,.032,.126],.007,brass,.009);
 a.disc(0,.031,-.119,.024,.013,brass);
 a.disc(0,.04,-.119,.009,.008,ebony);
 for(const s of [-1,1]){
   a.box(.039*s,.047,-.032,.022,.038,.007,brass);
   a.box(.039*s,.046,-.027,.018,.03,.003,0x4e6462);
 }
 a.finish(.19);
}
function telescope(p:T.Group){
 const a=bench(p);
 for(let i=0;i<4;i++){
   const x=-.121+.065*i,r=.029-.0048*i;
   a.rod([x,.031,0],[x+.069,.031,0],r,i===0?0x933e1f:brass);
   for(const k of [.001,.007,.059])a.rod([x+k,.031,0],[x+k+.004,.031,0],r+.002,k===.007?ebony:amber);
 }
 a.rod([-.124,.031,0],[-.118,.031,0],.023,0x213837);
 a.rod([.135,.031,0],[.151,.031,0],.017,ebony);
 a.finish(.2);
}
function book(p:T.Group){
 const a=bench(p);a.box(0,.03,0,.197,.048,.233,0xe6c183);
 for(let i=0;i<8;i++)a.box(0,.01+.005*i,0,.199,.0008,.234,0x987453);
 for(const y of [.005,.056])a.box(0,y,0,.213,.009,.246,0x513027);
 a.rod([-.101,.03,.122],[-.101,.03,-.122],.03,0x432018);
 for(const s of [-1,1]){
   a.box(s*.081,.061,0,.001,.001,.214,brass);a.box(0,.061,s*.107,.163,.001,.001,brass);
   for(let j=0;j<2;j++)a.rod([-.101,.03,s*(.108-j*.025)],[-.101,.03,s*(.103-j*.025)],.031,brass);
 }
 a.box(.018,.042,.14,.023,.001,.079,0x912716);
 for(const r of [.034,.037,.06])a.ring(0,.061,0,r,.00094,brass).rotation.x=-Math.PI/2;
 a.finish(.051);
}
function writing(p:T.Group){
 const a=bench(p);
 a.disc(0,.007,0,.069,.014,brass,.064,10);
 a.turned(0,0,0,[[.041,.01],[.047,.018],[.04,.063],[.029,.07],[.027,.085]],0x16302b);
 a.disc(0,.083,0,.031,.007,brass);
 a.disc(0,.087,0,.022,.002,0x090906);
 a.finish(.24);
 const pen=painting(p,feather(),.058,.245,-.047,.174,.003,true);pen.rotation.z=.5;
}
export function lens(g:T.Group){
 const a=bench(g);
 a.ring(0,0,0,1.035,.055,brass);a.ring(0,0,.041,1.002,.017,amber);
 a.ring(0,0,.028,1.085,.018,ebony);
 a.rod([0,-1,0],[0,-1.44,0],.15,brass,.093);
 a.rod([0,-1.32,0],[0,-3.56,0],.12,ivory,.165,24);
 for(const y of [-1.42,-1.53,-3.29,-3.44])a.rod([0,y,0],[0,y-.04,0],y< -3?.18:.145,brass);
 a.egg(0,-3.58,0,.185,.205,.185,ivory);a.finish(.39);
}
export function dividers(g:T.Group){
 const top=bench(g);
 top.disc(0,0,0,.064,.07,brass).rotation.x=Math.PI/2;
 top.disc(0,0,.042,.043,.021,ebony).rotation.x=Math.PI/2;
 top.disc(0,0,.058,.029,.021,amber).rotation.x=Math.PI/2;
 top.box(0,0,.071,.039,.004,.004,ebony);top.finish(.31);
 const legs=[-1,1].map(k=>{
    const leg=group(g,0,0,k*.012),a=bench(leg);
    a.rod([0,0,0],[0,-.69,0],.042,brass,.016,8);
    a.rod([0,-.08,.03],[0,-.61,.012],.005,amber,.002);
    a.rod([0,-.66,0],[0,-1,0],.018,0x6c7473,.0015);
    a.rod([0,-.63,0],[0,-.69,0],.022,ebony);
    for(const h of [-.62,-.66,-.69])a.rod([0,h,0],[0,h-.009,0],.022,brass);
    a.finish(.34);return leg;
 });
 return (angle:number)=>{legs[0].rotation.z=-angle;legs[1].rotation.z=angle;};
}
export const globeRadius=.128;
export async function globe(p:T.Group){
 const g=group(p,0,.196,0);
 const a=bench(p);
 a.turned(0,0,0,[[0,0],[.106,0],[.104,.011],[.073,.021],[.053,.026],[.023,.043],[.041,.053]],ebony);
 a.disc(0,.013,0,.093,.004,brass);
 a.ring(0,.196,0,.142,.0046,brass,6.284,96).rotation.y=.68;
 for(const k of [-1,1]){
   a.disc(0,.196+k*.143,0,.008,.024,brass);
   a.egg(0,.196+k*.153,0,.007,.011,.007,amber);
 }
 for(let j=0;j<4;j++){
   const x=.122*Math.cos(j*1.571+.8),z=.122*Math.sin(j*1.571+.8);
   a.turned(x,0,z,[[.013,0],[.014,.016],[.009,.03],[.012,.048],[.008,.077],[.013,.114],[.011,.138],[.018,.147]],walnut);
 }
 for(const [r,y,colour] of [[.147,.142,walnut],[.149,.147,brass],[.147,.151,ebony]])a.ring(0,y,0,r,.006,colour,6.284,96).rotation.x=-Math.PI/2;
 a.finish(.14);
 const map=await new T.TextureLoader().loadAsync(relief);
 const sphere=new T.Mesh(new T.SphereGeometry(globeRadius,120,80),new T.ShaderMaterial({
 uniforms:{chart:{value:map}},vertexShader:`
 varying vec2 st;varying vec3 n;
 void main(){st=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 st;varying vec3 n;uniform sampler2D chart;
 void main(){
  vec3 rgb=texture2D(chart,vec2(st.x,1.-(1.-st.y)*.666667)).rgb;
  float dry=1.-smoothstep(-.01,.04,rgb.b-rgb.r);
  float coast=length(fwidth(dry));
  vec3 land=vec3(.86,.68,.397)*(.56+.83*rgb.g);
  vec3 sea=vec3(.19,.42,.40)*(.58+.69*rgb.b);
  vec3 color=mix(sea,land,dry)-min(.21,coast*.68);
  vec2 q=st*vec2(36.,18.);
  vec2 d=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.001));
  color*=.72+.28*smoothstep(.1,.98,min(d.x,d.y));
  vec3 N=normalize(n);
  float light=clamp(dot(N,normalize(vec3(-.8,.9,1.))),0.,1.);
  float sheen=pow(max(0.,dot(N,normalize(vec3(-.5,.52,1.)))),17.);
  color=color*(.46+.66*light)+.093*sheen;
  gl_FragColor=vec4(color,1.);
 }`}));
 g.add(sphere);
 const pin=bench(g);
 for(const pt of [A,B]){
   const v=new V(...xyz(pt));pin.rod(v.clone().multiplyScalar(.128).toArray(),v.clone().multiplyScalar(.139).toArray(),.0017,brass);
   const w=v.multiplyScalar(.14);pin.egg(w.x,w.y,w.z,.0056,.0056,.0056,0xaa2918);
 }
 pin.finish(.24);
 const knot=new T.Mesh(new T.SphereGeometry(.0056,20,16),new T.MeshBasicMaterial({color:0xfff2aa}));g.add(knot);
 const thread=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xffdb79}));
 thread.frustumCulled=false;g.add(thread);
 const pose=new T.Quaternion().setFromUnitVectors(new V(...xyz(half)),new V(0,0,1));
 const west=new V(...xyz(A)).applyQuaternion(pose);
 pose.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),Math.PI-Math.atan2(west.y,west.x)));
 g.quaternion.copy(pose);
 function tie(point:Point){
   const verts=[];
   for(let i=0;i<=64;i++){
     const v=i<32?along(A,point,i/32):along(point,B,(i-32)/32);
     verts.push(new V(...xyz(v)).multiplyScalar(globeRadius+.002));
   }
   knot.position.fromArray(xyz(point)).multiplyScalar(globeRadius+.004);
   thread.geometry.dispose();
   thread.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(verts),96,.00147,6,false);
 }
 tie(half);thread.visible=knot.visible=false;
 return {g,sphere,thread,knot,tie,pose};
}
export async function instruments(p:T.Object3D){
 const locations=[
  [-.274,.016,.51,-.31],[-.041,.021,.536,.31],[.517,0,.444,.09],
  [-.471,0,.441,.32],[.148,0,.572,.39],[-.129,.001,.446,-.6],
  [.327,.002,.538,-.17],[-.242,.001,.79,-.15],[-.59,.001,.653,-.19],
  [-.484,.001,.725,.32],[.343,.001,.756,.12],
 ];
 for(const v of locations)v[2]-=.175;
 const groups=locations.map(([x,y,z,spin])=>{
   const g=group(p,x,deskY+y,z);g.rotation.y=spin;return g;
 });
 const scale=[.068,.235,.16,.086,.134,.062,.083,.16,.124,.087,.058];
 const handle=group(groups[0]);lens(handle);handle.rotation.x=-Math.PI/2;handle.scale.setScalar(.067);
 const rim=new T.Mesh(new T.CircleGeometry(.065,64),new T.MeshPhongMaterial({transparent:true,color:0xaddacd,opacity:.26,shininess:77}));
 rim.rotation.x=-Math.PI/2;groups[0].add(rim);
 const leg=group(groups[1]);dividers(leg)(.235);leg.rotation.x=-Math.PI/2;leg.scale.setScalar(.214);
 const world=await globe(groups[2]);
 timepiece(groups[3],false,false);octant(groups[4]);timepiece(groups[5],true,false);
 timepiece(groups[6],true,true);telescope(groups[7]);book(groups[8]);writing(groups[9]);
 const snuff=bench(groups[10]);snuff.disc(0,.018,0,.056,.033,0x163832);
 snuff.disc(0,.034,0,.057,.007,brass);snuff.disc(0,.039,0,.052,.004,0x17433e);
 snuff.ring(0,.042,0,.039,.0016,amber).rotation.x=Math.PI/2;
 snuff.egg(0,.042,0,.019,.009,.023,0xcab598);snuff.finish(.22);
 const shades=groups.map((g,i)=>{
   const {x,z}=g.position,s=scale[i];
   const w=shadow(p,x+.25*s,z+s*.15,(i===1?1.13:2.9)*s,(i===1?1:2.2)*s,deskY+.001);
   if(i===1){w.position.x-=.033;w.position.z+=.084;w.rotation.z=1.86;}
   return w;
 });
 return {groups,world,locations,scale,shades};
}
