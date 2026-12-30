import * as T from 'three';
import { bench, painting, tex, group, amber, brass, V } from './joinery';
import { dividers } from './instruments';
import { surface } from './plate';
import { A,B,along,stepFor,span,nose,petersburg,printed,km,routeLength,half } from './questions';
import { clamp,ease, mix, type Point } from './route';

function dial(){
 const c=surface(1650,154);
 c.fillStyle='#d5ba80';c.fillRect(0,0,1650,154);
 c.strokeStyle='#4e2912';c.lineWidth=5;c.strokeRect(7,7,1636,140);
 c.lineWidth=2;c.strokeRect(14,14,1622,126);
 c.textAlign='center';c.font='bold 63px serif';c.fillStyle='#39220c';
 for(let i=0;i<=30;i++){
    const x=70+i*45;
    c.fillRect(x,19,i%5?2:4,i%5?27:54);
    if(i%10===0)c.fillText(String(i*50),x,119);
 }
 c.fillText('км',1549,97);return tex(c);
}
export function measure(p:T.Object3D){
 const layer=group(p),moving=group(layer),adjust=dividers(moving);
 const metres=stepFor(1500);
 const ruler=painting(layer,dial(),metres*1650/1350,metres*393/1350,-.39,-.287,.014);
 const start=new V(...petersburg,.012),end=new V(...nose,.012);
 const direction=end.clone().sub(start).normalize();
 const rulerOrigin=ruler.position.x-metres*755/1350;
 const pins=bench(layer);
 for(const v of [start,end]){
   pins.egg(v.x,v.y,.015,.008,.008,.008,0x922c1b);
   pins.ring(v.x,v.y,.013,.013,.0012,amber);
 }
 pins.finish(.14);
 const dots: T.Mesh[]=[];
 const pointMesh=new T.SphereGeometry(.004,10,8);
 const inks=[0x9b2712,0x5a130d].map(color=>new T.MeshBasicMaterial({color}));
 for(let i=0;i<42;i++){
   const bead=new T.Mesh(pointMesh,inks[i%2]);
   layer.add(bead);dots.push(bead);
 }
 const thread=new T.Mesh(new T.CylinderGeometry(.0013,.0013,1,8),new T.MeshBasicMaterial({color:0x8a2815}));
 layer.add(thread);thread.quaternion.setFromUnitVectors(new V(0,1,0),direction);
 const knob=bench(layer);knob.egg(0,0,0,.006,.008,.004,brass);
 const bead=knob.finish(.31);
 const selected=new V();
 let step=1000,travel=0,goal=0;
 function select(point:Point){
   const [x,y]=point;
   if(y<-.246&&Math.abs(x+.39)<metres*.72){
     step=clamp(Math.round((x-rulerOrigin)/metres*30)*50,250,1500);
     travel=goal=0;return;
   }
   goal=clamp(new V(x,y,.012).sub(start).dot(direction)/start.distanceTo(end))*span;
   if(goal>span-180)goal=span;
 }
 function update(dt:number){
   travel+=clamp(goal-travel,-dt*step*1.66,dt*step*1.66);
   const full=Math.floor(travel/step),frac=(travel-full*step)/step;
   const done=travel>=span-.001;
   const len=stepFor(travel), stride=stepFor(step);
   bead.position.set(rulerOrigin+stride,-.263,.026);
   for(let i=0;i<dots.length;i++){
     dots[i].visible=i<=full;
     if(dots[i].visible)dots[i].position.copy(start).addScaledVector(direction,stride*i);
   }
   selected.copy(start).addScaledVector(direction,len);
   thread.visible=len>.001;thread.position.lerpVectors(start,selected,.5);thread.scale.y=len;
   const w=Math.min(stride,stepFor(span-full*step));
   const a=start.clone().addScaledVector(direction,stride*full);
   const leg=Math.max(.134,w*.72);
   const bend=Math.sqrt(leg*leg-w*w*.25);
   const raise=done||travel+step*(1-frac)>span?0:ease(frac)*Math.PI;
   // Roll over the anchored foot. Both tips return to the line at every mark.
   const tilt=.697, yaw=Math.atan2(direction.y,direction.x);
   const sweep=new T.Quaternion().setFromAxisAngle(new V(0,1,0),raise+(full%2)*Math.PI);
   const tiltQ=new T.Quaternion().setFromAxisAngle(new V(1,0,0),tilt);
   const align=new T.Quaternion().setFromAxisAngle(new V(0,0,1),yaw);
   moving.position.copy(a).addScaledVector(direction,w*(1-.5*Math.cos(raise)));
   moving.position.add(new V(0,bend*Math.cos(tilt)-.5*w*Math.sin(raise)*Math.sin(tilt),bend*Math.sin(tilt)+.5*w*Math.sin(raise)*Math.cos(tilt)).applyQuaternion(align));
   moving.scale.setScalar(leg);moving.quaternion.copy(align).multiply(tiltQ).multiply(sweep);
   adjust(Math.asin(w/(2*leg)));
   return done?'По листу ≈ '+printed(span)+' км · '+full+' × '+step+' + '+printed(span-full*step):
     'Шаг '+step+' км   ·   '+printed(travel)+' км';
 }
 return {layer,select,update,selected,ruler,adjust:(d:number)=>{step=clamp(step+d,250,1500);travel=goal=0;},walk:()=>{goal=goal>=span?0:span;},reset:()=>{travel=goal=0;}};
}

// The grid is a separate equidistant cylindrical construction. It is never
// passed off as the (unknown here) projection used by the engravers.
export function flatChart(p:T.Object3D){
 const sheet=group(p);const c=surface(1600,720),map=tex(c);
 const frame=painting(sheet,map,1.37,.616,0,0,.042);
 const b=bench(sheet);
 for(const s of [-1,1])b.rod([-.708,.313*s,.048],[.708,.313*s,.048],.012,0x603716);
 b.finish(.07);
 const west=138,east=1460, top=116;
 const project=([lat,lon]:Point):Point=>[mix(west,east,(lon-A[1])/(B[1]-A[1])),top+(90-lat)*11.7];
 function draw(knot:Point,taut:boolean){
   c.fillStyle='#f2e2bf';c.fillRect(0,0,1600,720);
   c.strokeStyle='#997749';c.lineWidth=3;c.strokeRect(28,24,1544,672);
   c.font='bold 45px serif';c.textAlign='center';c.fillStyle='#302319';
   c.fillText('Нить на развёрнутой сетке',800,79);
   c.font='26px serif';c.lineWidth=1.2;c.strokeStyle='#95826a';
   for(let i=0;i<=16;i++){
     const lon=30+i*10,x=project([60,lon])[0];
     c.beginPath();c.moveTo(x,top);c.lineTo(x,top+468);c.stroke();
     if(i%3===0)c.fillText(lon+'°',x,620);
   }
   for(let i=0;i<5;i++){
     const y=top+i*117;c.beginPath();c.moveTo(west,y);c.lineTo(east,y);c.stroke();
     c.fillText(90-i*10+'°',82,y+8);
   }
   c.lineWidth=4;c.strokeStyle='#805c42';c.setLineDash([13,10]);
   c.beginPath();c.moveTo(...project(A));c.lineTo(...project(B));c.stroke();
   c.setLineDash([]);c.strokeStyle='#00645e';c.lineWidth=8;c.beginPath();
   for(let i=0;i<=144;i++){
      const v=along(A,B,i/144);c.lineTo(...project(v));
   }
   c.stroke();
   if(!taut){
     c.strokeStyle='#9b431d';c.lineWidth=4;c.beginPath();
     for(let i=0;i<=144;i++)c.lineTo(...project(i<72?along(A,knot,i/72):along(knot,B,i/72-1)));
     c.stroke();
   }
   for(const pt of [A,B]){
     const [x,y]=project(pt);c.beginPath();c.fillStyle='#812c16';c.arc(x,y,12,0,7);c.fill();
     c.fillStyle='#382617';c.textAlign=pt===A?'left':'right';
     c.font='bold 32px serif';c.fillText(pt===A?'Петербург':'Край карты',x,y+53);
   }
   c.fillStyle='#155450';c.textAlign='center';c.font='bold 33px serif';
   c.fillText('По сфере  '+printed(km(A,B))+' км'+(taut?'':'     ·     С булавкой  '+printed(routeLength(knot))+' км'),800,668);
   map.needsUpdate=true;
 }
 draw(half,true);
 return {sheet,frame,draw};
}
