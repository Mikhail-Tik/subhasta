import { sequence, type Beat } from './playScore';
import { playView } from './playView';
import { catcher } from './catch';
import { hints } from './playHint';
import { lesson } from './lesson';
import { lids } from './hours';
import { playStage } from './playStage';
import './play.css';

interface Rehearsal {
  state():Beat;
  targets():[number,number][];
  tick(dt:number):void;
  hold(on:boolean):void;
  restart():void;
  seek(n:number,phase:string,age:number):void;
  stats():unknown;
}
declare global { interface Window { __menPlay?:Rehearsal } }

export async function mendeleev(host:HTMLElement){
  const abort=new AbortController(),{signal}=abort;
  const root=document.createElement('div');
  root.className='mp';
  root.innerHTML=`<div class="mp-wait">Петербург · 1869<span>Сон Менделеева</span></div>`;
  host.replaceChildren(root);
  const capture=new URLSearchParams(location.search).has('capture');
  const score=sequence(),{s}=score;
  let held=false,fast=false,ended=false,last=0,raf=0,idle=0,initialized=false;
  let progress=0,started=false,down:null|{x:number;y:number}=null;
  const stage=await playStage(root,signal,()=>{if(initialized)paint()});
  const hand=catcher(stage);
  const ui=hints(root,stage,hand);
  const book=lesson(root,{signal,hold,restart,targets:ui.targets,fast:()=>fast,back,seek,
    prelude(){back(0,'prelude')}
  });
  function wake(){
    if(held||signal.aborted||document.hidden||ended)return;
    stage.wake();
    if(!capture&&!raf)raf=requestAnimationFrame(frame);
  }
  function hold(on:boolean){
    held=on;
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;
    if(on||document.hidden){stage.rest();down=null;fast=false}
    else wake();
  }
  function restart(){back(0)}
  function back(n:number,p?:string){seek(n,p??(n===0?'catch':n>=8?'predict':'come'),0)}
  function seek(n:number,p:string,a:number){
    ended=false;idle=progress=0;started=false;s.auto=false;
    score.seek(n,p,a);
    if(initialized){paint();wake()}
  }
  function paint(){
    score.tick(0);
    const {film,phase}=s;
    const {world}=stage;
    const shake=world.step(film,phase==='prelude'?undefined:{index:phase==='desk'?-1:s.index,age:s.sample,clock:s.clock,chalk:s.ink,link:s.line,bare:phase==='desk'});
    hand.step(s,progress);
    stage.draw(s.clock,playView(s,stage.camera.aspect,shake),phase==='prelude'?lids(film):0);
    ui.draw(s,started);
    root.dataset.phase=phase;root.dataset.sign=s.sign;
    book.step({...s});
    if(phase==='desk'&&!ended){ended=true;stage.rest();ui.layer.hidden=true;book.end()}
    else if(phase!=='desk')ui.layer.hidden=false;
  }
  function tick(dt:number){
    if(held||document.hidden||signal.aborted||ended)return;
    idle+=dt;
    if(idle>22&&!s.auto){score.automate();started=false;down=null}
    const before=s.phase;
    score.tick(Math.max(0,dt)*(fast?2:1));
    if(before!==s.phase){started=false;down=null}
    paint();
  }
  function frame(now:number){
    raf=0;
    if(held||signal.aborted||document.hidden||ended)return;
    if(stage.begin(now)!==null){
      const delta=last?Math.max(0,(now-last)/1000):0;
      last=now;tick(delta);
    }
    wake();
  }
  function interact(){idle=0;s.auto=false;wake()}
  function action(){
    if(['catch','try','place','predict'].includes(s.phase))score.advance(true);
    else if((s.phase==='show'||s.phase==='pair')&&s.age>2.6)score.advance(true);
    started=false;
    if(capture)paint();
  }
  const frozen=()=>held||document.hidden||ended||signal.aborted;
  const world=stage.canvas;
  world.addEventListener('pointerdown',e=>{
    if(frozen()||!e.isPrimary)return;
    interact();
    down={x:e.clientX,y:e.clientY};
    if(world.hasPointerCapture(e.pointerId)===false&&e.isTrusted)world.setPointerCapture(e.pointerId);
  },{signal});
  world.addEventListener('pointermove',e=>{
    if(frozen())return;
    interact();
    if(s.phase==='catch'){
      const x=e.clientX/root.clientWidth;
      progress=Math.max(0,Math.min(1,(.64-x)/.25));
      if(progress>.10)started=true;
      if(progress>.86&&s.age>.32)action();
      else if(capture)paint();
    }else if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>15)started=true;
  },{signal});
  world.addEventListener('pointerup',e=>{
    if(frozen()||!e.isPrimary||!down)return;
    interact();down=null;action();
  },{signal});
  world.addEventListener('pointercancel',()=>{down=null;started=false},{signal});
  world.addEventListener('wheel',e=>{
    if(frozen())return;
    e.preventDefault();interact();
    if(s.phase==='catch'){
      progress=Math.max(0,Math.min(1,progress+Math.abs(e.deltaX+e.deltaY)*.006));
      if(progress>.12)started=true;
      if(progress>.86)action();
    }
  },{passive:false,signal});
  addEventListener('keydown',e=>{
    if(frozen()||e.metaKey||e.altKey||e.ctrlKey||(e.target as HTMLElement)?.closest?.('.ml-ui,.ml-final,.mp-bar,dialog,input,textarea'))return;
    const {code}=e;
    if(code.startsWith('Shift')){fast=true;return}
    if(!['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyS','KeyW','KeyD'].includes(code))return;
    e.preventDefault();interact();
    if(!e.repeat)action();
  },{signal});
  addEventListener('keyup',e=>{if(e.code.startsWith('Shift'))fast=false},{signal});
  document.addEventListener('visibilitychange',()=>hold(held),{signal});
  if(capture)window.__menPlay={state:()=>({...s}),tick,targets:ui.targets,hold,restart,seek,stats:stage.stats};
  initialized=true;
  paint();
  root.querySelector('.mp-wait')?.remove();
  root.dataset.ready='yes';
  wake();
  return {leave(){
    hold(true);abort.abort();book.dispose();stage.dispose();root.remove();
    delete window.__menPlay;
  }};
}
