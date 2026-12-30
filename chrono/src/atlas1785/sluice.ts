import * as T from 'three';
import { group, bench, brass, amber, ebony, walnut } from './joinery';
import { gate } from './questions';
import { bend,water,ease } from './route';
import { random } from './plate';


// Bank both sides of the upper reach up to the natural banks. Without
// these shoulders the stored water could go around the closed gates.
function embankments(channel:T.Group){
 const r=random(198);
 for(const side of [-1,1]){
   const bank=new T.PlaneGeometry(1,1,52,86),a=bank.getAttribute('position'),uv=bank.getAttribute('uv');
   const tones=new Float32Array(a.count*3);
   for(let i=0;i<a.count;i++){
     const u=uv.getX(i),s=uv.getY(i),x=6.49+u*32,z=-46+61*s;
     const shoulder=ease((z+45+1.6*Math.sin(x*.47))/14)*ease((12-z+1.42*Math.cos(x*.36))/12);
     const crest=2.64-.27*ease((x-9)/6)-1.65*ease((x-17)/19);
     const noise=.12*Math.sin(x*1.8+z*.51)+.092*Math.cos(z*1.44)+.11*r();
     const h=-.85+shoulder*(crest+.85+noise)-2.9*ease((x-31)/7);
     a.setXYZ(i,side*x,h,z);
     const path=Math.abs(z+14+Math.sin(x*.23+side)*3);
     const tint=new T.Color(h<.66?0xb89c62:path<1.14?0xaa8756:r()>.27?0x73723e:0x717040);
     tint.multiplyScalar(.65+.28*r()+noise*.21).toArray(tones,3*i);
   }
   bank.setAttribute('color',new T.BufferAttribute(tones,3));
   bank.computeVertexNormals();
   const mesh=new T.Mesh(bank,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   channel.add(mesh);
 }
}


// Local coordinates in metres. One reach for the accumulated water.
// The windlass and its link to three different sets of gates are a model.
export function sluice(parent:T.Object3D){
 const basin=group(parent,bend[0],water,bend[1]);basin.scale.setScalar(.0001);
 embankments(basin);
 const walls=bench(basin),rng=random(887);
 const plank=()=>[0x8f6942,0x815233,0x885733,0x9c754c,0x59362a][Math.floor(rng()*5)];
 for(const s of [-1,1]){
   for(let i=0;i<10;i++)walls.box(6.54*s,-.63+i*.363,-13,.6,.354,37,plank());
   for(let i=0;i<26;i++){
     const z=5-i*1.48;
     walls.disc(6.03*s,1.03,z,.21,4.8,plank(),.187,12);
     walls.disc(6.03*s,3.02,z,.216,.129,ebony,.216,10);
     for(let j=0;j<4;j++)walls.box(8.73*s,2.88,z-j*.37,5.27,.22,.352,plank());
     if(i%2===1){
       walls.box(10*s,3.64,z,.21,1.37,.21,walnut);
     }
   }
   walls.rod([10*s,4.24,3.5],[10*s,4.24,-32],.091,walnut);
   for(const z of [-5,-30]){
     walls.box(5.77*s,3.32,z,.64,7.85,.6,0x64402b);
     for(const h of [1.4,3,5.84,6.66])walls.box(5.77*s,h,z,.68,.22,.658,ebony);
     walls.rod([5.77*s,5.5,z],[9*s,2.88,z],.161,0x986138);
     walls.rod([5.77*s,5.5,z],[6.37*s,2.87,z-3.6],.164,walnut);
   }
 }
 walls.box(0,7,-30,12.72,.59,.64,walnut);
 for(const x of [-5.7,5.7])walls.disc(x,7.4,-30,.5,.46,0x734428,.06,8);
 // Seven openings in the regulating work to the side, rendered as one control.
 for(let i=0;i<7;i++){
   const z=-7.3-i*2.74;
   walls.box(-9.5,4.51,z,2.38,2.88,.26,0x72543a);
   walls.box(-9.5,5.9,z-1.24,2.4,.25,2.74,0x523622);
   walls.box(-9.62,4.48,z-1.32,.2,2.58,2.26,0x55432d);
   walls.disc(-9.5,6.2,z-1.15,.11,.87,brass);
 }
 // One gauge post and the operator's platform in reach of the viewer.
 walls.box(-5.29,1.85,-7.37,.46,4.54,.4,0xd3b07c);
 for(let i=0;i<28;i++)walls.box(-5.29,4.03-i*.144,-7.16,i%4?.151:.42,.05,.078,0x301e13);
 for(let j=0;j<9;j++)walls.box(4.29,1.92,-2.55-j*.38,6.68,.24,.364,plank());
 for(const x of [1.29,2.18]){
   walls.box(x,2.6,-5.7,.24,2.53,.27,0x5c3921);
   walls.box(x,3.84,-5.7,.296,.19,.34,ebony);
 }
 walls.rod([1.62,3.41,-5.66],[1.62,3.41,-30],.13,walnut);
 walls.finish(.027);
 const winch=group(basin,1.62,3.41,-5.41),w=bench(winch);
 w.ring(0,0,0,.944,.089,walnut);
 for(const r of [.875,1.015])w.ring(0,0,.024,r,.024,brass);
 for(let j=0;j<8;j++){
   const t=j*.7854;
   const x=Math.cos(t),y=Math.sin(t);
   w.rod([0,0,0],[x*1.15,y*1.15,0],.047,0xba834b,.034);
   w.egg(x*1.15,y*1.15,0,.059,.059,.059,walnut);
 }
 w.rod([0,0,-.38],[0,0,.09],.193,walnut);
 w.rod([0,0,.09],[0,0,.15],.147,brass);w.rod([0,0,.15],[0,0,.2],.071,ebony);
 w.rod([0,.92,.02],[0,.92,.33],.05,amber);w.egg(0,.92,.33,.078,.081,.075,walnut);w.finish(.162);
 function panel(z:number){
   const g=group(basin,0,0,z),a=bench(g);
   for(let i=0;i<9;i++)a.box(0,-.26+i*.305,0,11.2,.298,.29,plank());
   for(const s of [-1,1]){
     a.box(5.33*s,1,.25,.194,2.75,.206,ebony);
     a.rod([s*.1,.05,.21],[5.2*s,2,.21],.147,walnut);
   }
   a.finish(.06);return g;
 }
 const exit=panel(-30),entry=panel(-5.91);
 const reach=group(basin,0,0,-17.85);
 const plane=new T.PlaneGeometry(12.51,24.04,39,88);plane.rotateX(-Math.PI/2);
 const clock={value:0};
 reach.add(new T.Mesh(plane,new T.ShaderMaterial({uniforms:{clock},vertexShader:
   'uniform float clock; varying vec3 p; void main(){p=position;p.y+=.014*sin(p.x*3.+p.z*2.+clock*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 p; uniform float clock;
   void main(){
    float wave=sin(p.x*27.+clock*2.+p.z*15.)*.14+sin(p.z*12.+sin(9.*p.x+clock)*.8+clock*2.)*.41+sin(73.*p.z+clock*4.);
    vec3 col=mix(vec3(.32,.5,.46),vec3(.13,.19,.13),smoothstep(2.7,6.,abs(p.x)+wave*.44));
    col+=vec3(.33,.26,.16)*smoothstep(.6,1.44,wave)+.048*wave;
    gl_FragColor=vec4(col,1.);
   }` })));
 const boat=group(basin,-.645,0,-16),hull=bench(boat);
 hull.box(0,.39,0,4.25,.56,9.9,0x542e19);
 for(const x of [-2.14,2.14])for(let j=0;j<6;j++)hull.box(x,.29+j*.164,0,.156,.155,10.14,plank());
 for(const z of [-5,5])for(let j=0;j<6;j++)hull.box(0,.29+j*.164,z,4.33,.155,.174,plank());
 for(let j=0;j<24;j++)hull.box(0,.69,-4.77+j*.413,4.17,.18,.4,plank());
 for(let i=0;i<53;i++){
   const j=i%35;
   hull.egg(j%5*.704-1.49+(i>34?.26:0),1.14+Math.floor(i/35)*.56,Math.floor(j/5)*.91-2.81,
     .395,.368,.505,i%3?0xc2a16f:0xab8752,10);
 }
 hull.rod([1.9,.73,3.47],[1.9,4.28,3.47],.072,ebony);
 hull.rod([1.9,3.85,3.47],[1.83,.45,-4.66],.021,amber);
 hull.finish();
 const people=[0,1,2].map(i=>{
   const g=i===0?group(boat,-1.32,.78,4.1):group(basin,i===1?7:-7,3,-13-4*i);
   const coat=i===2?0x60483a:i?0x3b4740:0x9f653f,a=bench(g);
   for(const s of [-1,1]){
     a.box(s*.119,.427,0,.171,.855,.19,0x433326);a.box(s*.119,.083,-.054,.184,.166,.284,ebony);
   }
   a.finish();
   const upper=group(g,0,.78,0),u=bench(upper);
   u.disc(0,.387,0,.289,.695,coat,.239,10);u.disc(0,.31,0,.287,.088,walnut);
   for(const s of [-1,1])u.rod([s*.225,.636,0],[s*.316,.227,-.165],.101,coat,.077);
   u.egg(0,.883,0,.135,.164,.147,0x643d28);u.disc(0,1.004,0,.258,.048,0x261f17);u.disc(0,1.087,0,.158,.151,ebony);
   u.finish();return upper;
 });
 return {basin,winch,exit,boat,update:(value:number,t:number)=>{
   const phase=gate(value); clock.value=t;
   winch.rotation.z=-value*Math.PI*2;
   entry.position.y=-2.52*phase.intake;
   reach.position.y=.063+1.528*phase.level;
   exit.position.y=-2.7*phase.outlet;
   boat.position.z=-16-29*phase.boat;
   boat.position.y=reach.position.y*(1-Math.max(0,Math.min(1,(phase.boat-.35)/.36)))+.031*Math.sin(t*1.83);
   boat.rotation.z=.011*Math.sin(t*1.32);
   people.forEach((person,i)=>{person.rotation.y=.115*Math.sin(t*(.64+.25*i)+i*3);person.rotation.x=.043*Math.cos(t*.87+i*2.16);});
 }};
}
