import { FIRST } from './elements';
import { cards, type Position, type TableMove } from './cards';
import { hear } from './hear';
import { read, tableTurn, problem } from './guide';
import { sequence, first, trial } from './playScore';
import './lesson.css';

export interface Moment {order?:readonly number[];index:number;sign:string;phase:string;age:number;clock:number;film:number;acted:boolean;sample?:number;error?:number;auto?:boolean}
export interface Controls {
  paintDesk(move:TableMove):void; skip():void;
  hold(yes:boolean):void; restart():void; signal:AbortSignal;
  preview?:(n:number,phase:string,age:number)=>void;
  access?:()=>void; prelude?:()=>void; targets?:()=>Position[]; fast?:()=>boolean;
  back?:(n:number,phase?:string)=>void;seek?:(n:number,phase:string,age:number)=>void;
}

export function moments(index:number,prelude=false,order?:readonly number[]){
  const line=sequence(order), spans:{phase:string,start:number,length:number}[]=[];
  let total=0;
  line.back(index,prelude?'prelude':first(index));
  while(line.s.index===index&&line.s.phase!=='desk'){
    spans.push({phase:line.s.phase,start:total,length:line.duration()});
    total+=line.duration();line.advance();
    if(prelude)break;
  }
  return {total,spans};
}
const icon=(d:string)=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const soundOn='M3 9 L7 9 12 5 V19 L7 15 H3 Z M16 9 Q19 12 16 15 M19 6 Q25 12 19 18';
const soundOff='M3 9 L7 9 12 5 V19 L7 15 H3 Z M16 10 l5 5 M16 15 l5 -5';
const close=`<button class="ml-close" data-go="resume" aria-label="Закрыть">${icon('M6 6 L18 18 M6 18 L18 6')}</button>`;

export function lesson(root:HTMLElement,c:Controls){
  const {signal}=c;
  const ears=hear(root,signal);
  const desk=cards(root,signal,ears.play,()=>{desk.close();ears.clear();c.restart();resume()},c.paintDesk,c.skip);
  let s:Moment={index:0,phase:'catch',sign:'Li',age:0,clock:0,film:0,acted:false};
  let muted=false;
  const bar=document.createElement('nav');
  bar.className='mp-bar';bar.setAttribute('aria-label','Управление сценой');
  bar.innerHTML=`<button data-go="audio" aria-label="Выключить звук" title="Выключить звук">${icon(soundOn)}</button>
    <button data-go="info" aria-label="Что я вижу" title="Что я вижу"><i>i</i><span>Что я вижу</span></button>
    <button data-go="pause" aria-label="Пауза и выход" title="Пауза и выход · Esc">${icon('M9 6 V18 M15 6 V18')}</button>`;
  const dialog=document.createElement('dialog');
  dialog.className='ml-ui';
  dialog.setAttribute('aria-labelledby','ml-title');
  root.append(bar,dialog);
  const isFinal=()=>s.phase==='desk';
  const targets=()=>isFinal()?desk.targets():c.targets?.()??[];
  function resume(){
    if(!dialog.open)return;
    dialog.close();dialog.replaceChildren();root.removeAttribute('data-panel');
    (document.activeElement as HTMLElement)?.blur?.();
    ears.pause(false);desk.hold(false);c.hold(false);
  }
  function jump(n:number,phase?:string){
    desk.close();ears.clear();
    c.back?.(n,phase);resume();
  }
  function arrows(){
    const svg=dialog.querySelector('svg.ml-arrows');
    const paper=dialog.querySelector('.ml-paper');
    if(!svg||!paper)return;
    const {width:w,height:h}=root.getBoundingClientRect();
    const points=targets().filter(([x,y])=>x>0&&x<w&&y>0&&y<h);
    const family=points.length===8&&['place','predict'].includes(s.phase);
    dialog.classList.toggle('ml-family',family);
    const left=family?points[0][0]>w*.5:points.reduce((sum,z)=>sum+z[0],0)>points.length*w*.5;
    dialog.classList.toggle('ml-west',left);
    const b=paper.getBoundingClientRect();
    const k=Math.min(1.5,Math.max(.68,h/730));
    const overlay=points.slice(0,family?1:2).map(([x,y],i)=>{
      const startY=b.top+b.height*(.36+i*.23);
      let a=left?b.right:b.left,t=startY;
      if(x>=b.left&&x<=b.right){
        if(y>=b.top&&y<=b.bottom)return '';
        a=b.left+.5*b.width;t=y<b.top?b.top:b.bottom;
      }
      const d=Math.atan2(y-t,x-a),S=Math.sin(d),C=Math.cos(d);
      const X=x-27*k*C,Y=y-27*k*S;
      const p=11*k;
      return `<path d="M${a} ${t} L${X} ${Y}" stroke-dasharray="4 5"/>
      <path d="M${X-p*C+p*S*.58} ${Y-p*S-p*C*.58} L${X} ${Y} L${X-p*C-p*S*.58} ${Y-p*S+p*C*.58}"/>
      <circle cx="${x}" cy="${y}" r="${18*k}"/>`;
    });
    if(family){
      // Frame the whole set. Picking out one candidate would look like the answer.
      const row=points.slice(1),xs=row.map(q=>q[0]),ys=row.map(q=>q[1]);
      const from=Math.min(...xs)-w*.047,to=Math.max(...xs)+w*.047;
      const top=Math.min(...ys)-h*.071, bottom=Math.max(...ys)+h*.077;
      overlay.push(`<rect x="${from}" y="${top}" width="${to-from}" height="${bottom-top}" rx="20" stroke-dasharray="5 7"/>`);
    }
    svg.innerHTML=overlay.join('');
  }
  function open(mode:'info'|'pause'){
    c.hold(true);desk.hold(true);ears.pause(true);
    root.dataset.panel=mode;
    dialog.className='ml-ui ml-'+mode;
    if(mode==='info'){
      const info=read(s,desk.name());
      dialog.innerHTML=`<svg class="ml-arrows" aria-hidden="true"></svg>
        <section class="ml-paper">${close}
        <small>Что я вижу</small><h2 id="ml-title">${info.name}</h2>
        <div class="ml-lines">${info.intro.map(x=>`<p>${x}</p>`).join('')}</div>
        <details><summary>Почему так</summary><p>${info.more}</p>
        ${isFinal()?'<p>Атомные массы в старой раскладке взяты из таблицы 1869 года. На карточках открытых позже элементов приведены современные значения.</p>':'<p>У твёрдых образцов одинаковый объём, 12 см³. Удар подсказывает плотность. Мел показывает относительную атомную массу по таблице 1869 года.</p>'}
        <p>Опыты здесь виртуальные. В классе за них отвечает учитель. Ядовитые вещества остаются на экране.</p></details>
        <details><summary>Формулы и свойства</summary><p>${info.details}</p></details>
        <details><summary>От листка к таблице</summary>${tableTurn()}</details>
        <details><summary>Задача в духе ОГЭ</summary>${problem()}</details>
        <details><summary>Что повторяется в атоме</summary><p>${info.electrons}</p></details>
        <details><summary>Источник</summary><p><a target="_blank" rel="noopener noreferrer" href="${info.url}">${info.source} ↗</a></p>${isFinal()?'<p><a target="_blank" rel="noopener noreferrer" href="https://ciaaw.org/atomic-weights.htm">CIAAW · современные атомные массы ↗</a></p>':''}</details>
        <button class="ml-link" data-go="pause">К любому опыту</button>
        </section>`;
    }else{
      const n=s.index, end=isFinal(), pre=s.phase==='prelude';
      const route=end?{total:4.8,spans:[{phase:'desk',start:0,length:4.8}]}:moments(n,pre,s.order);
      const part=route.spans.find(v=>v.phase===s.phase);
      const at=part?part.start+Math.min(part.length-.01,s.age):0;
      dialog.innerHTML=`<section class="ml-paper">${close}
        <small>Петербург · 1869</small><h2 id="ml-title">${end?'За столом':pre?'Перед сном':FIRST[n].name}</h2>
        <label class="ml-time">${end?'Пробуждение':'Выбери момент'}<input type="range" aria-label="Момент опыта" step=".02" min="0" max="${route.total-.02}" value="${at}"></label>
        <div class="ml-picks">${FIRST.map((q,i)=>`<button data-index="${i}" title="${q.name}" aria-label="${q.name}" aria-pressed="${!pre&&!end&&n===i}">${q.sign}</button>`).join('')}</div>
        <div class="ml-sides"><button data-go="before">Как начался сон</button><button data-go="end">К карточкам</button></div>
        <p class="ml-keys">Движение · мышь, трекпад, стрелки или WASD<br>Пробел · действие &nbsp; Shift · быстрее &nbsp; Esc · пауза</p>
        <div class="ml-sides"><button data-go="repeat">Повторить жест</button><button class="ml-keep" data-go="resume">Продолжить</button></div>
        <a class="ml-link" href="${location.pathname}">Выйти из сна</a>
        </section>`;
      dialog.querySelector('input')?.addEventListener('input',e=>{
        const pos=+(e.currentTarget as HTMLInputElement).value;
        const target=route.spans.filter(q=>q.start<=pos).at(-1)!;
        ears.clear();c.preview?.(n,target.phase,pos-target.start);
      });
    }
    if(!dialog.open)dialog.showModal();
    dialog.querySelector<HTMLElement>('.ml-close')?.focus({preventScroll:true});
    arrows();
  }
  const onClick=(e:Event)=>{
    const el=e.target as HTMLElement;
    if(el===dialog){resume();return}
    const btn=el.closest('button');
    if(!btn)return;
    const {go,index,turn,choice}=btn.dataset;
    if(go==='resume')resume();
    if(go==='info'||go==='pause')open(go);
    if(go==='audio'){
      muted=!muted;ears.mute(muted);c.access?.();
      btn.innerHTML=icon(muted?soundOff:soundOn);
      btn.title=muted?'Включить звук':'Выключить звук';
      btn.setAttribute('aria-label',btn.title);btn.blur();
    }
    if(index!==undefined)jump(+index);
    if(go==='before')jump(0,'prelude');
    if(go==='end'||go==='repeat'&&isFinal())jump(s.order?.at(-1)??13,'desk');
    else if(go==='repeat'){
      const n=s.index;
      jump(n,s.phase==='prelude'?'prelude':n===7&&['place','pair','leave'].includes(s.phase)?'place':
        s.phase==='catch'||s.phase==='land'?'catch':trial(n)&&s.phase!=='come'?'try':first(n));
    }
    if(turn!==undefined){
      const modern=dialog.querySelector('.ml-grid')!.classList.toggle('ml-turned');
      btn.textContent=modern?'К листку 1869 года':'Повернуть листок';
      dialog.querySelector('[data-note]')!.textContent=modern?
        'Школьный фрагмент. Сверху вниз — одна группа. Здесь только два ряда из сна, без благородных газов.':
        '1869 · реконструкция. Родня по строкам. В оригинале Li и Na идут за F и Cl.';
    }
    if(choice!==undefined){
      const all=Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-choice]'));
      const active=()=>all.filter(b=>b.getAttribute('aria-pressed')==='true');
      if(!active().includes(btn)&&active().length===2)active().forEach(b=>b.setAttribute('aria-pressed','false'));
      btn.setAttribute('aria-pressed',String(!active().includes(btn)));
      const pair=active();
      dialog.querySelector('[data-answer]')!.textContent=pair.length<2?'':pair.every(b=>[9,2].includes(+b.dataset.choice!))?
        'Именно так. У обоих по три внешних электрона.':'Сравни ещё раз. '+pair.map(b=>FIRST[+b.dataset.choice!].sign+' · группа '+[1,2,13,14,15,16,17][+b.dataset.choice!%7]).join(', ')+'.';
    }
  };
  bar.addEventListener('click',onClick,{signal});dialog.addEventListener('click',onClick,{signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();resume()},{signal});
  addEventListener('keydown',e=>{
    if(e.code!=='Escape'||signal.aborted||e.repeat)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(dialog.open)resume();else open('pause');
  },{capture:true,signal});
  addEventListener('resize',arrows,{signal});
  return {
    step(next:Moment){s=next;ears.step(s)},
    end(){desk.start()},
    rustle(){ears.play('slip',.43,.82)},
    closeDesk(){desk.close()},
    dispose(){desk.close();ears.dispose();dialog.remove();bar.remove()}
  };
}
