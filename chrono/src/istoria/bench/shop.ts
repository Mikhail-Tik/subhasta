import { get,icon } from '../ui';
import { mount,type WorkView } from '../art';
import type { Point } from './geometry';
import { limit } from './geometry';
import { drawing } from './draft';

export interface Panel {
  at:string;
  heading:string;
  body:string;
  help?:string;
}

// One root per activity. We keep the same canvas across the work steps.
export function workshop(host:HTMLElement,task:string,steps:number){
  host.innerHTML=`<section class="hbench">
    <header class="hbench-head">
      <button data-back>${icon('back')} Назад</button>
      <b>${task}</b><span></span>
      <button data-reset aria-label="Начать сначала" title="Начать сначала">${icon('rotate')}</button>
      <button data-info>${icon('book')} Источники</button>
    </header>
    <div class="hbench-work">
      <figure class="hbench-exhibit">
        <div class="hbench-stage"></div>
        <figcaption></figcaption>
      </figure>
      <article class="hbench-panel">
        <div class="hbench-progress" aria-label="Ход работы"></div>
        <div class="hbench-copy" aria-live="polite" aria-atomic="true"></div>
        <div class="hbench-settings"></div>
        <button class="hbench-main"></button>
      </article>
    </div>
  </section>`;
  const root=get(host,'.hbench'),stage=get(root,'.hbench-stage'),caption=get(root,'figcaption');
  const progress=get(root,'.hbench-progress'),copy=get(root,'.hbench-copy');
  const settings=get(root,'.hbench-settings'),main=get<HTMLButtonElement>(root,'.hbench-main');
  const prefers=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,disposed=false,view:Pick<WorkView,'drive'|'dispose'|'project'>|undefined,detach=()=>{};
  function stop(){
    cancelAnimationFrame(frame);frame=0;main.disabled=false;
  }
  function animate(ms:number,run:(fraction:number)=>void,then:()=>void){
    stop();
    if(prefers.matches){run(1);then();return}
    let start=0;
    main.disabled=true;
    function tick(now:number){
      if(disposed)return;
      if(!start)start=now;
      const f=limit((now-start)/ms);
      run(f);
      if(f<1)frame=requestAnimationFrame(tick);
      else {stop();then()}
    }
    frame=requestAnimationFrame(tick);
  }
  function action(title:string,act:()=>void,enabled=true){
    main.innerHTML=`${title} ${icon('next')}`;main.disabled=!enabled;main.onclick=act;
  }
  function panel(step:number,{at,heading,body,help}:Panel){
    const follow=settings.contains(document.activeElement);
    settings.replaceChildren();
    progress.innerHTML=`<span>${Math.min(step+1,steps)} / ${steps}</span>${Array.from({length:steps},(_,i)=>`<i class="${i<step?'hbench-done':step===i?'hbench-active':''}"></i>`).join('')}`;
    copy.innerHTML=`<div>${at}</div><h1 tabindex="-1">${heading}</h1><p>${body}</p>${help?`<p class="hbench-help">${help}</p>`:''}`;
    if(follow)get(copy,'h1').focus({preventScroll:true});
    if(step===steps)progress.innerHTML=`${icon('check')} Готово`;
  }
  function meter(label:string,max:number,out:(val:number)=>string,move:(n:number)=>void,release:()=>void){
    settings.innerHTML=`<label class="hbench-meter"><span>${label}</span>
      <output></output><input type="range" aria-label="${label}" min="0" max="${max}" step="1"></label>`;
    const input=get<HTMLInputElement>(settings,'input'),value=get(settings,'output');
    input.oninput=()=>{if(!frame)move(input.valueAsNumber)};
    input.onchange=()=>{if(!frame)release()};
    return (v:number)=>{
      input.value=String(Math.round(v));value.textContent=out(v);
      input.setAttribute('aria-valuetext',value.textContent);
    };
  }
  function off(){
    stop();detach();detach=()=>{};
    stage.removeAttribute('data-drag');
    stage.onpointerdown=stage.onpointermove=stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=null;
  }
  function clear(html='',title=''){
    off();
    stage.innerHTML=html;caption.textContent=title;
    view?.dispose();view=undefined;
  }
  function model(kind:'engine'|'ship',pose:number){
    clear('<canvas></canvas>','Учебная модель · реконструкция');
    const canvas=get<HTMLCanvasElement>(stage,'canvas');
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',kind==='ship'?'Парусный корабль на стапеле':'Маховик и поршень паровой машины');
    try {view=mount(canvas,kind,pose)}
    catch {
      view=drawing(stage,kind,pose);
      caption.textContent='Рабочая схема · реконструкция';
    }
    return view;
  }
  function drag(kind:string,start:(p:Point)=>void,move:(p:Point)=>void,end:()=>void){
    off();stage.dataset.drag=kind;
    let id:number|undefined;
    const local=(e:PointerEvent)=>{
      const r=stage.getBoundingClientRect();
      return [e.clientX-r.left,e.clientY-r.top];
    };
    stage.onpointerdown=e=>{
      if(frame||id!==undefined||e.button!==0)return;
      e.preventDefault();id=e.pointerId;stage.setPointerCapture(id);start(local(e));
    };
    stage.onpointermove=e=>{if(!frame&&e.pointerId===id)move(local(e))};
    stage.onpointercancel=e=>{if(e.pointerId===id)id=undefined};
    stage.onpointerup=stage.onlostpointercapture=e=>{
      if(e.pointerId!==id)return;
      id=undefined;if(!frame)end();
    };
    detach=()=>{if(id!==undefined&&stage.hasPointerCapture(id))stage.releasePointerCapture(id)};
  }
  return {
    root,stage,settings,main,caption,action,animate,stop,panel,meter,clear,off,model,drag,prefers,
    dispose(){disposed=true;clear();root.remove()}
  };
}
export type Workshop=ReturnType<typeof workshop>;
