import { playInput } from './playInput';
import { touch, trials } from './playTouch';
import { sequence, across, first, last as last_, waiting, type Beat } from './playScore';
import { playView } from './playView';
import type { Look } from './hours';
import { catcher } from './catch';
import { hints } from './playHint';
import { writingDesk, dawn, waking } from './writingDesk';
import type { TableMove } from './cards';
import { lesson } from './lesson';
import { ease, lids } from './hours';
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
  let held=false,ended=false,last=0,raf=0,idle=0,initialized=false;
  const stage=await playStage(root,signal,()=>{
    if(!initialized||document.hidden||signal.aborted)return;
    if(held||capture||(ended&&!paper.active))resizeStill();
  });
  const hand=catcher(stage);
  const lab=trials(stage),t=touch();
  const ui=hints(root,stage,hand,lab);
  // The last look of the dream and what lay in it. He wakes out of exactly that.
  let dreaming=false;
  let parting:{beat:Beat;look:Look}|undefined;
  const frozen=()=>held||document.hidden||ended||signal.aborted;
  const paper=writingDesk(stage);
  await stage.prepare();
  const input=playInput(stage.canvas,s,t,{signal,targets:ui.targets,columns:ui.columns,frozen,access,commit,replay:back,duration:score.duration});
  function resizeStill(){
    if(!stage.needsResize||document.hidden||signal.aborted)return;
    stage.resize();
    if(ended)paper.paint(0);else paint(0,true);
  }
  const controls={
    paintDesk(move:TableMove){if(ended){paper.change(move);wake()}},
    skip(){paper.scrub(dawn);wake()},signal,hold,restart,targets:ui.targets,fast:input.fast,back,seek,preview,access,
    prelude(){back(0,'prelude')}
  };
  const book=lesson(root,controls);
  function wake(){
    if(held||signal.aborted||document.hidden)return;
    if(ended&&!paper.active){stage.rest();last=0;return}
    stage.wake();
    if(!capture&&!raf)raf=requestAnimationFrame(frame);
  }
  function hold(on:boolean){
    held=on;
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;
    if(on||document.hidden){stage.rest();input.rest()}
    else{access();if(capture&&!ended&&!stage.needsResize)paint()}
    if(held||capture||(ended&&!paper.active))resizeStill();

  }
  function restart(){score.reshuffle();back(0)}
  function back(n:number,p?:string){seek(n,p??first(n),0)}
  function seek(n:number,p:string,a:number){
    if(ended){ended=false;book.closeDesk();paper.reset()}
    idle=0;input.reset();ui.reset();s.auto=false;parting=undefined;dreaming=false;stage.world.raw?.fade(1);
    score.seek(n,p,a);
    if(initialized&&!frozen()){if(capture)paint();wake()}
  }
  // A scrub is an explicit request for just one frame. It never starts the clock.
  function preview(n:number,p:string,a:number){
    if(!held){seek(n,p,a);return}
    if(document.hidden||signal.aborted)return;
    if(p==='desk'&&ended){paper.scrub(a);stage.resize();paper.paint(0);stage.rest();return}
    seek(n,p,a);
    stage.resize();paint(0,true);stage.rest();
  }
  function paint(dt=0,previewing=false){
    if(held&&!previewing||document.hidden||signal.aborted)return;
    score.tick(0);
    const {px,py}=input.step(dt,score.duration());
    const {film,phase}=s;
    const {world}=stage;
    lab.prepare(s);
    if(phase==='desk'&&parting){desk();return}
    const shake=world.step(film,phase==='prelude'?undefined:{index:phase==='desk'?-1:s.index,order:s.order,phase,age:s.sample,clock:s.clock,chalk:s.ink,link:s.line,bare:phase==='desk',across:across(s),testing:phase==='try'||phase==='show',...t});
    lab.respond(s,t);
    hand.step(s,t.reach,lab.grip,lab.active);
    if(phase==='desk'){desk();return}
    const look=playView(s,stage.camera.aspect,shake,px,py);
    if(phase==='leave'&&last_(s))parting={beat:{...s},look:{...look}};
    stage.draw(s.clock,look,phase==='prelude'?lids(film):0);
    ui.draw(s,t,input.started());
    root.dataset.phase=phase;root.dataset.sign=s.sign;
    book.step({...s});
    ui.layer.hidden=false;
  }
  function desk(dt=0){
    if(!ended){
      ended=true;ui.layer.hidden=true;root.dataset.phase='desk';
      dreaming=!!parting;
      paper.start(parting?.look);book.step({...s});book.end();
    }
    if(dreaming)dissolve();
    paper.paint(dt);
  }
  // The substances and their chalk go while his head still lies on the desk.
  // The cards are put down only when neither can be seen.
  function dissolve(){
    const {world}=stage,on=parting&&paper.time<waking;
    const b=on?{...parting!.beat,clock:s.clock+paper.time}:s;
    world.step(b.film,{index:on?b.index:-1,order:b.order,phase:b.phase,age:b.sample,clock:b.clock,chalk:b.ink,link:b.line,bare:!on,across:0,testing:false,...t});
    lab.respond(b,t);hand.step(b,0);
    world.raw?.fade(on?1-ease(.10,waking-.12,paper.time):1);
    if(!on)dreaming=false;
  }
  function tick(dt:number){
    if(held||document.hidden||signal.aborted)return;
    if(ended){
      const before=paper.time;
      if(paper.active)desk(dt);
      s.age=paper.time;book.step({...s});
      if(before<4.12&&s.age>=4.12)book.rustle();
      return;
    }
    const speed=input.fast()?2:1;
    const elapsed=input.studying()?0:Math.max(0,dt);
    const before=s.phase;
    if(waiting(before)&&idle+elapsed>22&&!s.auto&&!input.dragging()){
      const until=Math.max(0,22-idle);
      score.tick(until*speed);
      score.automate();
      input.cancel();
      score.tick((elapsed-until)*speed);
    }else score.tick(elapsed*speed);
    // Watching a reaction counts as observing it. The wait for the next
    // gesture starts only when that gesture is possible.
    idle=waiting(before)?idle+elapsed:0;
    if(before!==s.phase)changed();
    paint(dt);
  }
  function frame(now:number){
    raf=0;
    if(held||signal.aborted||document.hidden)return;
    if(ended&&!paper.active){stage.rest();last=0;return}
    if(stage.begin(now)!==null){
      const delta=last?Math.min(.12,Math.max(0,(now-last)/1000)):0;
      last=now;tick(delta);
    }
    wake();
  }
  function access(){
    idle=0;s.auto=false;wake();
  }
  function changed(){
    input.cancel();
    // A click carries the sample from where the hand actually was.
    if(s.phase!=='land'&&s.phase!=='show'&&s.phase!=='pair')Object.assign(t,touch());
  }
  function commit(){
    score.advance(true);changed();
    if(capture)paint();
  }
  document.addEventListener('visibilitychange',()=>hold(held),{signal});
  // The lesson around the scene hears one record of its end (klass/README.md).
  const began=performance.now();
  root.addEventListener('mp-light',e=>{
    const massa=(e as CustomEvent<number>).detail;
    dispatchEvent(new CustomEvent('urok-konec',{detail:{v:1,id:'element',done:true,sec:Math.round((performance.now()-began)/1000),data:massa>0?{massa}:{}}}));
  },{once:true,signal});
  if(capture)window.__menPlay={state:()=>({...s}),tick,targets:ui.targets,hold,restart,seek,stats:stage.stats};
  initialized=true;
  if(stage.needsResize)stage.resize();
  paint();
  root.querySelector('.mp-wait')?.remove();
  root.dataset.ready='true';
  wake();
  return {leave(){
    hold(true);abort.abort();book.dispose();paper.dispose();stage.dispose();root.remove();
    delete window.__menPlay;
  }};
}
