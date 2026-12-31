import type { Guide } from './guide';

// No gesture is required to advance. Trackpad deltas are in CSS pixels
// except on devices that report lines or pages.
export function controls(canvas: HTMLCanvasElement, get:()=>Guide, reset:()=>void, signal:AbortSignal, tap:(x:number,y:number)=>void) {
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    if(e.target instanceof HTMLButtonElement&&(e.code==='Space'||e.code==='Enter'))return;
    if (e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
    if(e.code==='KeyR')reset();else get().down(e.code);
  },{signal});
  addEventListener('keyup',e=>get().up(e.code),{signal});
  let timer=0;
  function releaseRun(){
    clearTimeout(timer);
    timer=0;
    get().up('MouseRun');
  }
  signal.addEventListener('abort',releaseRun,{once:true});
  addEventListener('blur',()=>{releaseRun();get().release()},{signal});
  document.addEventListener('visibilitychange',releaseRun,{signal});
  addEventListener('keydown',e=>{
    if(e.key==='Escape'||e.code==='KeyI'||e.code==='KeyR')releaseRun();
  },{capture:true,signal});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  let x=0,y=0,moved=0;
  // A finger has its own reins (touch.ts). Everything here is the mouse.
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen')return;
    canvas.setPointerCapture(e.pointerId);
    x=e.clientX;y=e.clientY;moved=0;
    if(e.button===2)get().journey.inspect=true;
    const g=get();
    // Leave a short click and a drag to the object or the rider's gaze.
    if(e.button===0&&g.journey.inSaddle&&!g.ending&&!g.atWater&&!g.stopped)
      timer=window.setTimeout(()=>{
        timer=0;
        if(get()===g&&moved<6&&canvas.hasPointerCapture(e.pointerId))g.down('MouseRun');
      },235);
  });
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen')return;
    releaseRun();
    if(e.button===0&&moved<6&&canvas.hasPointerCapture(e.pointerId))tap(e.clientX,e.clientY);
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen')return;
    releaseRun();get().journey.inspect=false});
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen'||!canvas.hasPointerCapture(e.pointerId))return;
    moved+=Math.hypot(e.clientX-x,e.clientY-y);
    if(moved>=6&&timer)releaseRun();
    if(moved>=6)get().look(e.clientX-x,e.clientY-y);
    x=e.clientX;y=e.clientY;
  });
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const step=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    get().wheel(e.deltaX*step,e.deltaY*step,e.shiftKey);
  },{passive:false});
  canvas.addEventListener('dblclick',()=>{if(!get().touch)get().look(0,0,true)});
}
