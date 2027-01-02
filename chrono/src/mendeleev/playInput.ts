import { choices, first, trial, waiting, type Beat } from './playScore';
import type { Point } from './playHint';
import { touch, type Touch } from './playTouch';
import { FIRST } from './elements';
import { testPlace } from './puzzle';
import { rowOf } from './order';
import { ease } from './hours';

interface Controller {
  signal:AbortSignal;
  targets:()=>Point[];
  columns:(y:number)=>Point[];
  frozen:()=>boolean;
  access:()=>void;
  commit:()=>void;
  replay:(n:number,p:string)=>void;
  duration:()=>number;
}
/** How far a drag has gone along the way from one point to another, 1 the whole of it. */
const along=(dx:number,dy:number,[a,b]:Point,[u,v]:Point)=>(dx*(u-a)+dy*(v-b))/Math.max(1,(u-a)**2+(v-b)**2);
const clamp=(x:number,min=0,max=1)=>Math.max(min,Math.min(max,x));
type Down={x:number;y:number;hit:boolean;moved:boolean;age:number;reach:number;
  /** Put down away from the tool, so the drag counts from here. */ far:boolean;
  /** On the falling metal itself. */ metal:boolean};
export function playInput(canvas:HTMLCanvasElement,s:Beat,t:Touch,c:Controller){
  const {signal}=c;
  let down:Down|null=null;
  let fast=false,started=false,keys=false,wheel=0;
  let dx=0,dy=0,px=0,py=0,led=false;
  const w=()=>canvas.clientWidth,h=()=>canvas.clientHeight;
  function cancel(){
    down=null;started=keys=false;wheel=0;
  }
  function reset(){
    cancel();led=false;Object.assign(t,touch());px=py=dx=dy=0;
  }
  const inside=(x:number,y:number)=>([u,v]:Point)=>Math.hypot((x-u)/w(),(y-v)/h()*.7)<.103;
  function miss(row=-2){
    s.error=row;s.sinceError=0;started=false;keys=false;
  }
  function put(k:number){
    if(k<0){miss();return}
    s.hover=k;
    if(testPlace(s.order,s.index,k)!=='match'){miss(k);return}
    cancel();c.commit();
  }
  function row(x:number,y:number,drag=false){
    const slots=c.columns(y);
    if(slots.length!==7||x<.01*w()||x>.99*w()||y<h()*.096||y>h()*(drag?.83:.76))return -1;
    return slots.reduce((j,p,k)=>Math.abs(p[0]-x)<Math.abs(slots[j][0]-x)?k:j,0);
  }
  function point(e:PointerEvent){
    const x=e.clientX,y=e.clientY;
    const [a,b]=c.targets();
    if(!a)return;
    dx=(x/w()-.5)*2;dy=(y/h()-.5)*2;
    if(down&&Math.hypot(x-down.x,y-down.y)>8)down.moved=true;
    if(down?.hit&&down.moved&&(s.phase==='show'||s.phase==='pair')){
      // Pull on the sample itself to rewind or examine its response slowly.
      const length=c.duration();
      s.age=clamp(down.age+(x-down.x)/(w()*.54)*length,0,length-.001);
      return;
    }
    if(s.phase==='catch'){
      if(!down&&!inside(x,y)(a)&&(y<.22*h()||y>.88*h()))return;
      // Under a finger the palm goes as far as the finger does, wherever that
      // was put down. The mouse leads it by its place on the screen.
      t.reach=clamp(down&&b?Math.max(down.reach+along(x-down.x,y-down.y,b,a),down.hit?(.64-x/w())/.214:-1):(.64-x/w())/.214,-.18,1);
      // A mouse that has taken the palm keeps it. A lifted finger gives it back.
      led=!down;started=t.reach>.115;
      if(down?down.moved&&(down.metal||t.reach>.87):t.reach>.87&&Math.abs(x-a[0])<.135*w()){
        c.commit();cancel();
      }
      return;
    }
    if(s.phase==='try'&&down?.hit&&b){
      const u=b[0]-a[0],v=b[1]-a[1],d=Math.max(1,u*u+v*v);
      const [m,n]=down.far?[down.x,down.y]:a;
      t.reach=clamp(((x-m)*u+(y-n)*v)/d,-.4,1);
      t.cross=clamp(((y-n)*u-(x-m)*v)/d,-1,1);
      started=t.reach>.095;
    }
    if(choices(s.phase)){
      const k=row(x,y,!!down);
      s.hover=k;keys=false;
      if(down?.hit){
        const at=c.columns(y);
        t.row=clamp((x-at[0][0])*6/(at[6][0]-at[0][0]),0,6);
        t.reach=clamp((down.y-y)/(.179*h()),-.18,1);
        started=down.moved;
        if(started)s.sinceError=99;
      }
    }
  }
  canvas.addEventListener('pointerdown',e=>{
    if(c.frozen()||!e.isPrimary||e.button!==0)return;
    c.access();
    const x=e.clientX,y=e.clientY;
    const near=c.targets().some(inside(x,y)),body=y>.12*h()&&y<.9*h();
    const hit=(choices(s.phase)&&row(x,y,true)>=0)||near||(s.phase==='catch'&&x>.48*w()&&x<.88*w()&&y>.32*h()&&y<.83*h())||(s.phase==='try'&&body);
    down={x,y,hit,moved:false,age:s.age,reach:Math.max(0,t.reach),far:!near,metal:s.phase==='catch'&&c.targets().slice(0,1).some(inside(x,y))};
    if(!canvas.hasPointerCapture(e.pointerId)&&e.isTrusted)canvas.setPointerCapture(e.pointerId);
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    if(c.frozen()||!e.isPrimary)return;
    c.access();point(e);
  },{signal});
  canvas.addEventListener('pointerup',e=>{
    if(c.frozen()||!e.isPrimary||!down)return;
    c.access();
    const x=e.clientX,y=e.clientY,[a]=c.targets();
    const {moved,hit}=down;
    cancel();
    if(!a)return;
    if(choices(s.phase)){
      if(!moved&&Math.abs(x-a[0])<.071*w()&&Math.abs(y-a[1])<.063*h()){started=true;return}
      put(row(x,y,moved));return;
    }
    if(s.phase==='catch'){
      if(!moved&&y>.12*h()||inside(x,y)(a)||t.reach>.6)c.commit();
      else miss();
    }else if(s.phase==='try'){
      if(hit&&(!moved||c.targets().slice(1).some(inside(x,y))||(t.reach>.6&&Math.abs(t.cross)<.7)))c.commit();
      else miss();
    }else if(!moved&&hit&&s.age>.65&&(s.phase==='show'||s.phase==='pair')){
      c.replay(s.index,s.phase==='pair'?(s.index===7?'place':'predict'):trial(s.index)?'try':first(s.index));
    }
  },{signal});
  canvas.addEventListener('pointercancel',cancel,{signal});
  function nudge(direction:number){
    if(choices(s.phase)){
      const current=s.hover>=0?s.hover:Math.round(t.row);
      s.hover=clamp(current+direction,0,6);t.row=s.hover;
      s.sinceError=99;started=keys=true;
    }else if(s.phase==='try'||s.phase==='catch'){
      t.reach=clamp(t.reach+direction*.27,-.28,1);
      started=t.reach>.09;keys=true;
      if(t.reach>.96){cancel();c.commit()}
    }else{
      dx=clamp(dx+direction*.32,-1,1);
    }
  }
  function direction(horizontal:boolean){
    if(s.phase==='catch'&&horizontal)return -1;
    if(s.phase==='try'){
      const [a,b]=c.targets();
      const axis=horizontal?0:1;
      return a&&b&&b[axis]<a[axis]?-1:1;
    }
    return 1;
  }
  canvas.addEventListener('wheel',e=>{
    if(c.frozen()||e.ctrlKey||e.metaKey)return;
    e.preventDefault();c.access();
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    const sign=direction(horizontal);
    wheel+=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?14:1)*sign;
    if(Math.abs(wheel)>=32){nudge(Math.sign(wheel));wheel=0}
  },{passive:false,signal});
  addEventListener('keydown',e=>{
    if(c.frozen()||e.metaKey||e.altKey||e.ctrlKey||(e.target as HTMLElement)?.closest?.('.ml-ui,.ml-final,.mp-bar,dialog,input,textarea'))return;
    const {code}=e;
    if(code.startsWith('Shift')){fast=true;c.access();return}
    if(!['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyS','KeyW','KeyD'].includes(code))return;
    e.preventDefault();c.access();
    if(code==='Space'||code==='Enter'){
      if(e.repeat)return;
      if(choices(s.phase))put(s.hover>=0?s.hover:Math.round(t.row));
      else if(waiting(s.phase)){cancel();c.commit()}
      else if(s.phase==='show'&&s.age>1.5)c.replay(s.index,trial(s.index)?'try':first(s.index));
      return;
    }
    const left=code==='ArrowLeft'||code==='KeyA',right=code==='ArrowRight'||code==='KeyD';
    const dir=left||code==='ArrowUp'||code==='KeyW'?-1:1;
    nudge(dir*direction(left||right));
  },{signal});
  addEventListener('keyup',e=>{if(e.code.startsWith('Shift'))fast=false},{signal});
  addEventListener('blur',()=>{fast=false;cancel()},{signal});
  return {
    reset,cancel,rest(){fast=false;down=null},
    fast:()=>fast,started:()=>started,
    dragging:()=>!!down,
    studying:()=>!!down?.hit&&(s.phase==='show'||s.phase==='pair'),
    step(dt:number,duration:number){
      const u=1-Math.exp(-dt*13);
      px+=u*(dx-px);py+=u*(dy-py);
      if(s.auto&&waiting(s.phase)){
        const take=ease(duration-1.52,duration-.08,s.age);
        started=take>.04;
        if(choices(s.phase)){
          const dest=rowOf(FIRST[s.index]);
          t.row=3+(dest-3)*take;t.reach=take;if(take>.7)s.hover=dest;
        }else t.reach=take;
      }else if(!keys&&!down){
        // Left alone, the hand starts the movement and comes back. It asks to
        // be taken along, with no word to read.
        const lure=.23*Math.max(0,Math.sin((s.age-.5)*2.1))**2*Number(s.age>.5);
        if(s.phase==='try'){t.reach+=u*(lure-t.reach);t.cross*=1-u}
        if(s.phase==='catch'&&!led){t.reach+=.6*u*(1.35*lure-t.reach);started=false}
        if(choices(s.phase)){
          const reject=s.error>=0?1-ease(.37,1.06,s.sinceError):0;
          t.row+=u*(3+(s.error-3)*reject-t.row);
          t.reach+=u*(.34*reject-t.reach);
        }
      }
      return {px,py};
    }
  };
}
