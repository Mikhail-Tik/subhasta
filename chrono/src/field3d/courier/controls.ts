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
  addEventListener('blur',()=>get().release(),{signal});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  let x=0,y=0,moved=0;
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    x=e.clientX;y=e.clientY;moved=0;
    if(e.button===2)get().journey.inspect=true;
  });
  canvas.addEventListener('pointerup',e=>{
    if(e.button===0&&moved<6&&canvas.hasPointerCapture(e.pointerId))tap(e.clientX,e.clientY);
  });
  canvas.addEventListener('lostpointercapture',()=>get().journey.inspect=false);
  canvas.addEventListener('pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    moved+=Math.hypot(e.clientX-x,e.clientY-y);
    if(moved>=6)get().look(e.clientX-x,e.clientY-y);
    x=e.clientX;y=e.clientY;
  });
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const step=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    get().wheel(e.deltaX*step,e.deltaY*step,e.shiftKey);
  },{passive:false});
  canvas.addEventListener('dblclick',()=>get().look(0,0,true));
}
