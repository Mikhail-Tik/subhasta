import * as T from 'three';
import { bench, tex, group, grain, painting, brass, walnut, ebony, ivory, amber } from './joinery';
import { random, surface } from './plate';

export const deskY=-.446;
function avenue(){
 const c=surface(1100,1350), r=random(1785);
 const fog=c.createLinearGradient(0,0,0,1350);
 fog.addColorStop(0,'#c6dce0');fog.addColorStop(.51,'#fff5d2');fog.addColorStop(1,'#af9c6a');
 c.fillStyle=fog;c.fillRect(0,0,1100,1350);
 c.fillStyle='#bda68a';c.fillRect(85,470,1050,263);
 c.fillStyle='#778183';c.beginPath();c.moveTo(10,469);c.lineTo(121,383);c.lineTo(1080,382);c.lineTo(1100,470);c.fill();
 c.fillStyle='#f9f2cb';c.fillRect(40,456,1060,22);c.fillRect(64,477,1050,112);
 for(let i=0;i<74;i++)c.fillRect(54+i*15,574,16,r()*45);
 for(let i=0;i<11;i++)for(let j=0;j<2;j++){
   const x=107+i*93,y=486+j*119;
   c.fillStyle='#fffce3';c.fillRect(x-5,y-4,52,92);
   c.fillStyle='#737b72';c.fillRect(x,y,42,82);
   c.fillStyle='#ffe7ba';c.fillRect(x+19,y,3,85);c.fillRect(x,y+28,40,3);
 }
 c.fillStyle='#939653';c.fillRect(0,734,1100,680);
 c.fillStyle='#e4c892';c.beginPath();c.moveTo(568,718);c.lineTo(684,718);c.lineTo(1080,1350);c.lineTo(-120,1350);c.fill();
 for(let i=0;i<4300;i++){
   const x=r()*1100,y=740+r()*650;c.fillStyle=i%2?'#58491823':'#fff6bf37';
   c.fillRect(x,y,4+r()*45,1+r()*3);
 }
 for(let i=10;i>=0;i--){
   const s=2.1/(i+1.5);
   for(const k of [-1,1]){
     const x=620+k*460*s,y=699+493*s;
     c.save();c.translate(x,y);c.scale(s,s);
     c.fillStyle='#53482c';c.beginPath();c.moveTo(-42,2);c.quadraticCurveTo(-16,-254,-51,-720);
     c.lineTo(12,-690);c.quadraticCurveTo(14,-200,38,8);c.fill();
     c.strokeStyle='#58472c';c.lineWidth=12;
     for(let j=0;j<8;j++){
       c.beginPath();c.moveTo(0,-243-40*j);c.lineTo((r()-.5)*425,-510-45*j);c.stroke();
     }
     for(let j=0;j<48;j++){
       const a=r()*Math.PI*2,rad=Math.sqrt(r()),u=rad*280*Math.cos(a),v=rad*435*Math.sin(a)-752;
       c.fillStyle=['#45532d','#647036','#869144','#abb24a','#c7c66b'][Math.floor(r()*3+rad*1.9)];
       for(let n=0;n<120;n++){
         const rr=5+r()*25;
         c.beginPath();c.ellipse(u+(r()-.5)*143,v+(r()-.5)*139,rr,rr*.62,r()*2,0,7);c.fill();
       }
     }
     c.restore();
   }
   c.fillStyle='rgba(255,249,221,.1)';c.fillRect(0,0,1100,1350);
 }
 const glow=c.createRadialGradient(719,554,12,719,554,560);
 glow.addColorStop(0,'#fffeddad');glow.addColorStop(1,'#fffcdc00');c.fillStyle=glow;c.fillRect(0,0,1100,1350);
 grain(c,12);return tex(c);
}
function finishWall(){
 const c=surface(2048,1024),r=random(703);
 c.fillStyle='#45534a';c.fillRect(0,0,2048,1024);
 for(let i=0;i<5600;i++){
   c.fillStyle=r()>.5?'#18291708':'#e2c69509';c.fillRect(r()*2048,r()*1024,4+r()*80,6+r()*22);
 }
 const g=c.createLinearGradient(22,0,1912,538);
 for(const [i,col] of ['#fff5c9e0','#f6d6a081','#fad79526','#a0884833','#26261919','#10150fc4'].entries())g.addColorStop(i/5,col);
 c.fillStyle=g;c.fillRect(0,0,2048,1024);
 c.shadowColor='#130700e0';c.shadowBlur=48;c.shadowOffsetX=27;c.shadowOffsetY=17;c.fillStyle='#31261e';
 c.fillRect(342,253,1364,515);c.shadowBlur=0;
 grain(c,17);return tex(c);
}
function tableTop(){
 const c=surface(2048,1024),rng=random(123);
 c.fillStyle='#7d4324';c.fillRect(0,0,2048,1024);
 for(let i=0;i<4200;i++){
   c.strokeStyle=i%3?'#32090023':'#ffb86430';c.lineWidth=rng()*1.65;
   const x=rng()*2500-700,y=rng()*1024;c.beginPath();c.moveTo(x,y);
   c.bezierCurveTo(x+231,y+21*rng(),x+315,y-36*rng(),x+884,y+9*rng());c.stroke();
 }
 for(const a of [15,18,42,51,80]){
    c.strokeStyle=a===42?'#381a12':'#d2a360';c.lineWidth=a===42?17:2;c.strokeRect(a,a,2048-2*a,1024-2*a);
 }
 for(let i=44;i<2020;i+=23){
    c.fillStyle='#bc8445';c.fillRect(i,35,10,14);c.fillRect(i,975,10,14);
 }
 c.fillStyle='#221914';c.fillRect(282,95,1454,834);c.fillStyle='#214541';c.fillRect(293,105,1432,812);
 c.strokeStyle='#cda364';
 for(const i of [0,7,22,25]){
   c.lineWidth=i===7?3:1.2;c.strokeRect(305+i,119+i,1407-2*i,784-2*i);
 }
 for(const x of [375,1644])for(const y of [188,833]){
   c.save();c.translate(x,y);
   for(let j=0;j<14;j++){c.rotate(Math.PI/7); c.beginPath(); c.ellipse(0,-19,6,17,0,0,7);c.stroke();}
   c.restore();
 }
 const g=c.createLinearGradient(0,0,1970,500);
 g.addColorStop(0,'#ffcd7987');g.addColorStop(.32,'#efad432f');g.addColorStop(.38,'#1708003a');g.addColorStop(.53,'#ffcb7034');g.addColorStop(.96,'#17090566');
 c.fillStyle=g;c.fillRect(0,0,2048,1024);grain(c,24);return tex(c);
}

function visitor(p:T.Object3D){
 const figure=group(p,-.881,-.85,.129), body=bench(figure);
 const dark=0x221c24,light=0x49353b;
 body.turned(0,0,0,[[.205,.001],[.185,.093],[.135,.333],[.139,.376],[.071,.51],[.085,.61],[.076,.66],[.036,.69]],dark);
 body.egg(0,.63,.006,.094,.072,.071,dark);
 for(let i=0;i<19;i++){
   const a=i*6.283/19;body.rod([.055*Math.sin(a),.51,.049*Math.cos(a)],[.176*Math.sin(a),.035,.18*Math.cos(a)],.012,0x201b23,.034);
 }
 body.disc(0,.507,0,.074,.023,light,.079);
 body.disc(0,.68,0,.037,.079,0x312323);
 body.turned(0,.665,0,[[.066,.002],[.083,.014],[.05,.026],[.037,.033]],0x725c4a);
 body.finish();
 const head=group(figure,0,.744,0),h=bench(head);
 h.egg(.007,0,0,.05,.064,.05,0x291e1c);
 h.egg(-.01,.039,-.008,.064,.063,.066,0x382d2e);
 h.egg(-.051,.01,-.035,.054,.057,.048,0x372c29);
 h.egg(.055,-.001,.004,.012,.009,.009,0x291f1e);
 for(let j=0;j<22;j++)h.egg(-.027+.043*Math.cos(j*.9),.029+.036*Math.sin(j*.9),.029,.021,.021,.024,0x30272a);
 h.egg(.01,-.022,.052,.003,.011,.003,amber);h.finish(.008);
 const arm=group(figure,.007,.636,.057),a=bench(arm);
 a.rod([0,0,0],[.016,-.158,.042],.039,dark,.028);
 a.rod([.016,-.158,.042],[.12,-.091,0],.028,light,.019);
 a.rod([.088,-.114,.015],[.116,-.093,.002],.03,0x967456,.018);
 a.egg(.129,-.08,-.005,.032,.014,.013,0x463329);
 a.finish();
 return (t:number)=>{
   head.rotation.y=.21*Math.sin(t*.77)-.23;head.rotation.z=.065*Math.sin(t*1.12);
   figure.rotation.y=-.39+.04*Math.sin((t-.21)*.77);
   arm.rotation.z=.18*Math.sin((t-.49)*.77);arm.rotation.y=.11*Math.cos((t-.65)*.93);
 };
}
export function study(p:T.Object3D){
 p.add(new T.HemisphereLight(0xfff2db,0xb39280,1.27));
 const sun=new T.DirectionalLight(0xffe8c4,2.06);sun.position.set(-2,2.72,1.01);p.add(sun);
 const fill=new T.DirectionalLight(0xe6efff,.44);fill.position.set(.7,.01,2);p.add(fill);
 painting(p,finishWall(),1.79,1.438,.084,0,-.092);
 const w=bench(p);
 w.box(0,.64,-.119,4.7,3.5,.015,0x435347);
 for(const y of [.395,-.395]){
   const s=Math.sign(y);
   w.rod([-.768,y-.025*s,.001],[.768,y-.025*s,.001],.017,walnut,.017,44);
   for(const a of [-1,1]){
     w.rod([a*.748,y-.025*s,.001],[a*.767,y-.025*s,.001],.019,brass,.019);
     w.egg(a*.782,y-.025*s,.001,.021,.021,.021,ebony);
     w.egg(a*.802,y-.025*s,.001,.008,.01,.01,brass);
   }
 }
 w.box(0,0,-.01,1.48,.738,.005,0xb1986c);
 for(const s of [-1,1]){
   w.rod([s*.614,.376,-.014],[s*.467,.504,-.065],.003,0xb0986d);
   w.egg(s*.467,.504,-.069,.012,.012,.028,brass);
 }
 w.box(0,-.68,-.06,3,.54,.033,0x3b2117);
 for(let j=-5;j<=5;j++)w.box(j*.209,-.676,-.036,.013,.51,.02,0x512f1e);
 for(const y of [-.41,-.428,-.854])w.box(0,y,-.038,2.61,.012,.067,walnut);
 const win=group(p,-1.053,-.019,-.038);win.rotation.y=.46;
 painting(win,avenue(),.526,1.255,0,0,.002);
 const frame=bench(win);
 for(let i=0;i<=4;i++)frame.box(-.265+i*.1325,0,.017,i%2?.009:.018,1.28,.036,ivory);
 for(let i=0;i<=6;i++)frame.box(0,-.625+i*.208,.019,.546,i===3?.026:.01,.036,ivory);
 frame.box(0,-.631,.038,.588,.032,.181,0xe1c795);
 frame.box(-.33,.06,.01,.14,1.48,.09,0x294137);frame.finish(.015,.052);
 // The atlas press with uneven shelves and hand-tooled spines.
 const rng=random(122);
 w.box(1.09,0,-.115,.577,1.72,.12,0x261b11);
 for(const x of [.81,1.358]){
   w.box(x,-.09,.005,.036,1.62,.178,walnut);w.box(x,-.09,.099,.019,1.62,.019,0x4b2111);
 }
 for(let row=0;row<6;row++){
   const y=-.872+row*.268;
   w.box(1.085,y,.036,.567,.022,.157,0x50301b);
   w.box(1.085,y+.01,.112,.59,.008,.021,walnut);
   let x=.835;
   while(x<1.28){
     const b=.025+.045*rng(),h=.123+rng()*.118;
     const color=[0x522117,0x784528,0x33231f,0x30403c,0x6a492b,0x32271d][Math.floor(rng()*6)];
     w.box(x+b/2,y+.012+h/2,.024,b-.003,h,.109,color);
     for(const k of [.11,.19,.72,.88])w.box(x+b/2,y+.012+k*h,.08,b-.003,.002,.004,k>.7?brass:0x9d6a39);
     w.box(x+b/2,y+.012+h*.61,.08,b*.66,.019,.004,0x2c1815);
     x+=b;
   }
 }
 const floor=surface(1024,1024);
 floor.fillStyle='#341a0b';floor.fillRect(0,0,1024,1024);
 for(let i=-16;i<17;i++)for(let j=-4;j<18;j++){
   const x=i*45+j*180,y=-i*45+j*180;
   floor.fillStyle=['#6a3824','#8f5633','#6d3d23','#a46642'][Math.floor(rng()*4)];floor.fillRect(x,y,44,179);
   floor.fillStyle=['#794c32','#633218','#9c6a49'][Math.floor(rng()*3)];floor.fillRect(x+45,y,179,44);
 }
 const parquet=painting(p,tex(floor),4,3,0,-.911,.99);parquet.rotation.x=-Math.PI/2;
 w.finish(.033);
 const table=group(p,0,0,-.175),b=bench(table);
 b.box(0,deskY-.046,.55,1.59,.087,.69,0x4b2313);
 b.box(0,deskY-.017,.55,1.608,.019,.696,walnut);
 b.box(0,deskY-.028,.55,1.604,.002,.694,brass);
 for(const x of [-.712,.712])for(const z of [.278,.817]){
   b.turned(x,-.91,z,[[.026,0],[.034,.05],[.026,.09],[.04,.26],[.057,.286],[.048,.33],[.06,.396]],walnut);
   b.disc(x,-.638,z,.059,.009,brass);
 }
 for(const x of [-.48,0,.48]){
   b.box(x,deskY-.082,.85,.465,.079,.071,walnut);
   b.egg(x,deskY-.08,.897,.021,.014,.015,brass);
 }
 b.finish(.033);
 const surfaceMap=painting(table,tableTop(),1.593,.694,0,deskY,.55);surfaceMap.rotation.x=-Math.PI/2;
 return visitor(p);
}
