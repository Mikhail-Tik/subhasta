import { angle, clamp, lines } from './physics';
import { position, signatures } from './light';
import { explain, type Context } from './explain';
import { correct, questions } from './questions';
import './guide.css';

export type XY=[number,number];
interface Settings extends Context {
  centre:number;
  project:(key:string)=>XY;
  tryPalm:(temp:number)=>void;
}
// The same optical projection as the plate. Re-evaluate on resize, without
// moving the instrument or touching the image in the eyepiece.
function locate(key:string,s:Settings,root:HTMLElement):XY {
  const w=root.clientWidth,h=root.clientHeight,x=w/2,y=h*(w<h?.439:.505);
  const span=Math.min(w*.78,h*1.42), u=Math.min(h*.15,w*.158);
  const ref=(nm:number)=>x+span*(-.45+.9*position(nm));
  switch(key){
    case 'wick':case 'arc':case 'tube':case 'metal':return s.project(key);
    case 'colour':return [x-span*.16,y];
    case 'unknown':return [x-span*.39,y+u*s.optic.offset];
    case 'compare':{
      const second=s.optic.offset<0, sample=signatures[Number(second)];
      return [x+span*(-.24+.68*position(lines[sample][0][0])),y+(second?u:-u)];
    }
    case 'needle':return [x,y-Math.min(h*.241,w*.205)*.63];
    case 'line':{
      const mode=s.optic.lesson;
      if(mode!=='search')return [ref(mode==='spark'?lines.zinc[1][0]:lines.sodium[0][0]),y];
      const mask=s.sample==='ore'&&s.optic.stencil>=.95&&!s.found;
      const values=s.sample!=='ore'?lines[s.sample].map(a=>a[0]):
        mask?[lines.gallium[0][0]]:[lines.gallium[0][0],...(s.second?[lines.gallium[1][0]]:[]),...lines.zinc.map(a=>a[0])];
      const delta=(nm:number)=>Math.min(w*.845,h*1.55)/.142*Math.tan(angle(nm)-angle(s.centre));
      const d=values.map(delta).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
      if(Math.abs(d)>Math.min(w*.455,h*.829))return [x,y+Math.min(h*.241,w*.205)*1.2];
      return [x+d,y+Math.min(h*.241,w*.205)*.51];
    }
    default:{
      const a=root.querySelector(key)?.getBoundingClientRect();
      return a?[a.left+a.width*.5,a.top+a.height*.5]:[x,y];
    }
  }
}
function arrows(root:HTMLElement,box:HTMLElement,svg:SVGElement,spots:XY[]){
  const W=root.clientWidth,H=root.clientHeight,w=box.offsetWidth,h=box.offsetHeight;
  const gap=Math.min(W*.032,H*.04);
  // Choose a free corner. A narrow screen can also put the note between targets.
  const candidates=[gap,H-h-gap,(H-h)/2].flatMap(top=>[gap,W-w-gap].map(left=>{
    let score=0;
    for(const [x,y] of spots){
      const dx=x-clamp(x,left,left+w),dy=y-clamp(y,top,top+h);
      const d=Math.hypot(dx,dy);
      score+=d<55?15000-d*100:d;
    }
    return {top,left,score};
  }));
  const {top,left}=candidates.sort((a,b)=>a.score-b.score)[0];
  box.style.left=left+'px';box.style.top=top+'px';
  svg.innerHTML=`<defs><marker id="ga-point" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1 L10 6 L1 11" fill="none" stroke="#ffe1a6" stroke-width="1.6"/></marker></defs>`;
  spots.forEach(([x,y],i)=>{
    x=clamp(x,10,W-10);y=clamp(y,10,H-10);
    const u=clamp(x,left+18,left+w-18),v=clamp(y,top+18,top+h-18);
    const dx=x-u,dy=y-v,len=Math.hypot(dx,dy);
    if(len<24)return;
    const bend=Math.min(48,len*.16)*(i?1:-1);
    const a=x-dx*11/len,b=y-dy*11/len;
    svg.insertAdjacentHTML('beforeend',`<path d="M${u} ${v} Q${(u+a)*.5-bend*dy/len} ${(v+b)*.5+bend*dx/len} ${a} ${b}" marker-end="url(#ga-point)"/><circle cx="${x}" cy="${y}" r="7"/>`);
  });
}

export function guide(root:HTMLElement,dialog:HTMLDialogElement,context:()=>Settings,quiet:(on:boolean)=>void){
  const original=dialog.innerHTML;
  const trigger=root.querySelector<HTMLButtonElement>('.ga-about')!;
  trigger.setAttribute('aria-haspopup','dialog');
  dialog.className='ga-guide';dialog.setAttribute('aria-label','Что я вижу');
  dialog.innerHTML=`<svg class="ga-arrows" aria-hidden="true"></svg>
    <article class="ga-answer" tabindex="-1" autofocus>
      <div class="ga-heading"><button data-part="look">Что я вижу</button>
      <button data-part="info" title="Об опыте и упрощениях" aria-label="Об опыте и упрощениях">i</button>
      <button class="ga-dismiss" aria-label="Закрыть и продолжить">×</button></div>
      <section></section>
      <div class="ga-more">
        <button data-part="why">Почему так</button>
        <button data-part="lesson">На уроке</button>
        <button data-part="task">На экзамене</button>
        <button data-part="ref">Источник</button>
      </div>
    </article>`;
  const box=dialog.querySelector<HTMLElement>('.ga-answer')!, area=box.querySelector('section')!;
  const svg=dialog.querySelector<SVGElement>('svg')!;
  const buttons=Array.from(box.querySelectorAll<HTMLButtonElement>('[data-part]'));
  let active='', running:Animation[]=[];
  const draw=()=>{
    if(!dialog.open)return;
    const s=context();
    svg.replaceChildren();
    if(active==='look')arrows(root,box,svg,explain(s).targets.map(key=>locate(key,s,root)));
    else{box.style.left='50%';box.style.top='50%';}
  };
  function set(part:string){
    const s=context(),data=explain(s);
    active=part;dialog.dataset.part=part;
    for(const button of buttons)button.setAttribute('aria-pressed',String(part===button.dataset.part));
    if(part==='look'){
      area.replaceChildren();
      for(const line of data.lines){
        const p=document.createElement('p');p.textContent=line;area.append(p);
      }
    }else if(part==='info'){
      area.innerHTML=original;
      area.querySelector('button')!.onclick=()=>dialog.close();
    }else if(part==='task'){
      const tasks=Object.values(questions).filter(q=>q.view===s.view);
      let i=0;
      const ask=()=>{
        const q=tasks[i];
        area.innerHTML=`<small>${q.grade} класс · Тренировка</small><p>${q.ask}</p>
          <form><input aria-label="Ваш ответ" autocomplete="off" inputmode="decimal"> ${q.unit}
          <button>Сверить</button></form><p role="status"></p>
          ${tasks.length>1?'<button class="ga-another">Ещё задача →</button>':''}<p class="ga-ref">${q.source}</p>`;
        const form=area.querySelector('form')!;
        form.onsubmit=e=>{
          e.preventDefault();
          area.querySelector('[role=status]')!.textContent=correct(q,form.querySelector('input')!.value)?q.explain:q.common;
        };
        const next=area.querySelector<HTMLButtonElement>('.ga-another');
        if(next)next.onclick=()=>{i=(i+1)%tasks.length;ask();};
      };
      ask();
    }else{
      const p=document.createElement('p');
      p.textContent=part==='lesson'?data.lesson:part==='why'?data.why:data.ref;
      area.replaceChildren(p);
      if(s.view==='palm'&&part==='why'){
        area.insertAdjacentHTML('beforeend',`<label>Если изменить температуру кожи?<br>
          <input aria-label="Температура ладони" type="range" min="26" max="36" value="${s.skin}"> <output>${s.skin} °C</output></label>
          <button>Проверить с начала</button>`);
        const r=area.querySelector('input')!;
        r.oninput=()=>{area.querySelector('output')!.textContent=r.value+' °C';};
        area.querySelector('button')!.onclick=()=>{dialog.close();s.tryPalm(Number(r.value));};
      }
    }
    area.scrollTop=0;draw();
  }
  for(const button of buttons)button.onclick=()=>set(button.dataset.part!);
  box.querySelector<HTMLButtonElement>('.ga-dismiss')!.onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  trigger.onclick=()=>{
    if(dialog.open)return;
    running=root.getAnimations({subtree:true}).filter(a=>a.playState==='running');
    running.forEach(a=>a.pause());
    root.classList.add('ga-reading');quiet(true);
    dialog.showModal();set('look');
  };
  dialog.onclose=()=>{
    root.classList.remove('ga-reading');quiet(false);
    running.forEach(a=>a.play());running=[];
  };
  const observer=new ResizeObserver(draw);
  observer.observe(root);observer.observe(box);
  return ()=>observer.disconnect();
}
