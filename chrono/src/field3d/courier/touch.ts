import type { Guide } from './guide';

type Finger={role:'rein'|'gaze';rim:boolean; x:number; y:number; ax:number; ay:number; from:number; moved:number; turning:boolean};
const within=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));

// One thumb holds the reins. The place where it lands is the middle, so
// nothing has to be drawn or aimed at. Sideways turns, a stroke upwards
// urges the horse on by one gait, a stroke down collects it. A second
// finger, or one that starts above the horizon, moves only the eyes.
// Distances are in CSS pixels, scaled to the shorter side of the screen.
export const reach=()=>within(Math.min(innerWidth,innerHeight)*.2,58,120);
export const stride=()=>within(Math.min(innerWidth,innerHeight)*.12,40,76);
export function fingers(canvas:HTMLCanvasElement, get:()=>Guide, signal:AbortSignal,
    tap:(x:number,y:number)=>void, horizon:()=>number, sign?:HTMLElement) {
  const down=new Map<number,Finger>();
  let hold=0, spread=0, pressed=-1e4;
  const touch=(e:PointerEvent)=>e.pointerType==='touch'||e.pointerType==='pen';
  const still=()=>{clearTimeout(hold);hold=0;get().up('MouseRun')};
  const reins=(g:Guide)=>g.started&&g.journey.inSaddle&&!g.ending&&!g.journey.watch.holding;
  const gap=()=>{const [a,b]=[...down.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  function let_go() {
    down.clear();spread=0;still();get().loose();
  }
  signal.addEventListener('abort',let_go,{once:true});
  addEventListener('blur',let_go,{signal});
  document.addEventListener('visibilitychange',let_go,{signal});
  // Safari enlarges the page under a pinch even with touch-action off.
  for(const name of ['gesturestart','gesturechange'])
    document.addEventListener(name,e=>e.preventDefault(),{signal,passive:false});
  // The one button lies under the same thumb. A stroke that begins on it
  // is still a stroke, a plain touch presses the button.
  const start=(e:PointerEvent)=>{
    if(!touch(e))return;
    // The first finger on the glass: whatever was still held is not.
    if(e.isPrimary&&down.size)let_go();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const g=get(),first=[...down.values()][0];
    const rim=g.journey.watch.observing&&Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight/2)>.45*Math.min(innerWidth,innerHeight);
    const f:Finger={rim,role:!first&&reins(g)&&e.clientY>horizon()?'rein':'gaze',
      x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY,from:e.timeStamp,moved:0,turning:false};
    // Two fingers landing together are a pinch. A later one just looks.
    if(first&&down.size===1&&(first.role==='gaze'||e.timeStamp-first.from<170&&first.moved<9)){
      if(first.role==='rein'){still();g.loose();first.role='gaze'}
      down.set(e.pointerId,f);
      spread=gap();
      return;
    }
    down.set(e.pointerId,f);
    if(f.role==='gaze'){g.gazing=true;return}
    g.rein(0);
    hold=window.setTimeout(()=>{
      hold=0;
      if(get()===g&&f.moved<9&&down.get(e.pointerId)===f&&reins(g))g.down('MouseRun');
    },260);
  };
  const move=(e:PointerEvent)=>{
    const f=down.get(e.pointerId);
    if(!f)return;
    const g=get(),dx=e.clientX-f.x,dy=e.clientY-f.y;
    f.x=e.clientX;f.y=e.clientY;f.moved+=Math.hypot(dx,dy);
    if(f.moved<9)return;
    if(hold){clearTimeout(hold);hold=0}
    if(f.role==='rein'){
      if(!reins(g)){g.loose();return}
      const range=reach(), step=stride();
      const across=f.x-f.ax, up=f.ay-f.y;
      // A stroke along the neck is not a turn, however crooked it is.
      if(!f.turning&&Math.abs(across)>range*.2&&Math.abs(across)>.75*Math.abs(up))f.turning=true;
      if(Math.abs(across)>range)f.ax=f.x-Math.sign(across)*range;
      const u=within(across/range,-1,1);
      // A slow pull down never begins with a gallop.
      if(up<-9)g.up('MouseRun');
      g.rein(f.turning?-Math.sign(u)*Math.max(0,Math.abs(u)-.12)/.88:0);
      if(Math.abs(up)>step){
        if(up<0)g.up('MouseRun');
        g.urge(up>0?1:-1);
        f.ay=f.y;
      }
      return;
    }
    if(spread&&down.size===2){
      const now=gap(),j=g.journey;
      if(j.watch.observing)j.watch.pinch(now/spread);
      else if(now<spread*.8)j.third=true;
      else if(now>spread*1.25)j.third=false;
      else return;
      spread=now;
      return;
    }
    // Take hold of the picture itself. Only a thing in the hand turns
    // along with the finger.
    const j=g.journey, side=j.ride.water.holding||j.watch.holding&&!j.watch.observing?1:-1;
    // Keep the focus gesture off the image. A pinch never changes
    // focus, even if a finger landed on the dark band around the lens.
    if(j.watch.observing&&f.rim) j.watch.zoom(-dy*1250/Math.min(innerWidth,innerHeight));
    else g.look(side*dx,side*dy);
  };
  const end=(e:PointerEvent)=>{
    const f=down.get(e.pointerId);
    if(!f)return;
    down.delete(e.pointerId);
    const g=get();
    if(f.role==='rein'){still();g.loose()}
    if(![...down.values()].some(a=>a.role==='gaze'))g.gazing=false;
    if(e.type==='pointerup'&&!spread&&f.moved<9&&e.timeStamp-f.from<420){
      if(e.currentTarget===sign){pressed=e.timeStamp;sign!.click()}
      else tap(e.clientX,e.clientY);
    }
    if(!down.size)spread=0;
  };
  // The browser's own click after such a touch would press it twice.
  sign?.addEventListener('click',e=>{if(e.isTrusted&&e.timeStamp-pressed<700)e.stopImmediatePropagation()},{signal,capture:true});
  for(const item of sign?[canvas,sign]:[canvas]){
    item.addEventListener('pointerdown',start,{signal});
    item.addEventListener('pointermove',move,{signal});
    for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)item.addEventListener(name,end,{signal});
  }
}
