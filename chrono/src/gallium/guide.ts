import { clamp, lines } from './physics';
import { position, signatures, visibleMarks } from './light';
import { explain, type Context } from './explain';
import { correct, questions, withTables } from './questions';
import './guide.css';

export type XY=[number,number];
interface Settings extends Context {
  centre:number;
  record:string;
  place:string;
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
    case 'pair':case 'line':{
      const mode=s.optic.lesson;
      if(mode!=='search')return [ref(mode==='spark'?lines.zinc[1][0]:lines.sodium[0][0]),y];
      const marks=visibleMarks(w,h,s.centre,s.sample,s.optic,s.second);
      const d=marks[key==='pair'?1:0];
      if(d===undefined)return [x,y+Math.min(h*.241,w*.205)*1.2];
      return [x+d,y+Math.min(h*.241,w*.205)*(key==='pair'?-.42:.51)];
    }
    default:{
      const a=root.querySelector(key)?.getBoundingClientRect();
      return a?[a.left+a.width*.5,a.top+a.height*.5]:[x,y];
    }
  }
}
function arrows(root:HTMLElement,box:HTMLElement,svg:SVGElement,spots:XY[]){
  const W=root.clientWidth,H=root.clientHeight,w=box.offsetWidth;
  const gap=Math.min(W*.032,H*.04);
  // For each side, exclude vertical bands containing an object under
  // the panel. Choose the tallest free strip. Long answers scroll inside.
  const space=H-2*gap;
  const candidates=[gap,W-w-gap].flatMap(left=>{
    const ys=spots.filter(([x])=>x>=left-38&&x<=left+w+38).map(([,y])=>y).sort((a,b)=>a-b);
    const bounds=[gap-38,...ys,H-gap+38];
    return bounds.slice(1).map((end,i)=>{
      const start=bounds[i]+38;
      const height=Math.min(space,end-38-start);
      return {left,start,height};
    });
  });
  const {left,start,height}=candidates.sort((a,b)=>b.height-a.height)[0];
  box.style.maxHeight=Math.min(space,Math.max(135,height))+'px';
  const h=box.offsetHeight;
  const top=clamp(start+(height-h)*.5,gap,H-h-gap);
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
      <div class="ga-heading"><h2>Что я вижу</h2>
      <button class="ga-dismiss" aria-label="Закрыть и продолжить">×</button></div>
      <section></section>
    </article>`;
  const box=dialog.querySelector<HTMLElement>('.ga-answer')!,area=box.querySelector('section')!;
  const svg=dialog.querySelector<SVGElement>('svg')!;

  const draw=()=>{
    if(!dialog.open)return;
    const s=context();
    const targets=explain(s).targets.map(key=>{
      if(key==='.ga-temp output'&&!root.querySelector<HTMLElement>('.ga-finale')!.hidden)return '.ga-exam';
      if(key==='.ga-notes button:not(.ga-attached),.ga-cell b:not(:empty)'&&s.stage==='compare')
        return root.querySelector('.ga-article')!.getAttribute('data-pairs')==='0'?'.ga-today':key;
      return key;
    });
    arrows(root,box,svg,targets.map(key=>locate(key,s,root)));
  };
  function show(){
    const s=context(),data=explain(s);
    dialog.dataset.part='look';
    area.innerHTML=`<details open><summary>Что передо мной</summary>
      ${data.lines.map(line=>'<p>'+line+'</p>').join('')}
      <details class="ga-why"><summary>Почему так</summary><p>${data.why}</p></details>
      <details><summary>Источник</summary><p>${data.ref}</p></details>
      </details>
      <details><summary>Где я в уроке</summary><p>${s.place}</p>
        ${s.record?'<p>'+s.record+'</p>':''}<p>${data.lesson}</p>
        <details><summary>Об опыте и упрощениях</summary>${original}</details></details>
      <details><summary>Проще</summary><p>${simple(s)}</p></details>
      <details><summary>Проверь себя</summary><div class="ga-practice"></div></details>`;
    const rows=Array.from(area.querySelectorAll<HTMLDetailsElement>(':scope > details'));
    for(const row of rows)row.ontoggle=()=>{
      if(row.open)for(const other of rows)if(other!==row)other.open=false;
      area.scrollTop=0;draw();
    };
    area.querySelector<HTMLButtonElement>('button')!.onclick=()=>dialog.close();
    if(s.view==='palm'){
      const why=area.querySelector('.ga-why')!;
      why.insertAdjacentHTML('beforeend',`<label>Если изменить температуру кожи?<br>
        <input aria-label="Температура ладони" type="range" min="26" max="36" value="${s.skin}"> <output>${s.skin} °C</output></label>
        <button>Проверить с начала</button>`);
      const r=why.querySelector('input')!;
      r.oninput=()=>{why.querySelector('output')!.textContent=r.value+' °C';};
      why.querySelector('button')!.onclick=()=>{dialog.close();s.tryPalm(Number(r.value));};
    }
    const task=area.querySelector('.ga-practice')!;
    const tasks=Object.values(questions).filter(q=>q.view===s.view);
    let i=0;
    const ask=()=>{
      const q=tasks[i];
      task.innerHTML=`<p>${q.ask}</p><form><input aria-label="Ваш ответ" autocomplete="off" inputmode="decimal"> ${q.unit}
        <button>Сверить</button></form><p role="status"></p>
        ${tasks.length>1?'<button class="ga-another">Ещё вопрос →</button>':''}<p class="ga-ref">${q.grade} класс · ${q.source}</p>`;
      const form=task.querySelector('form')!;
      form.onsubmit=e=>{
        e.preventDefault();
        task.querySelector('[role=status]')!.textContent=correct(q,form.querySelector('input')!.value)?
          q.explain+(q===questions.mass?' '+withTables:''):q.common;
      };
      const next=task.querySelector<HTMLButtonElement>('.ga-another');
      if(next)next.onclick=()=>{i=(i+1)%tasks.length;ask();};
    };
    ask();area.scrollTop=0;draw();
  }
  box.querySelector<HTMLButtonElement>('.ga-dismiss')!.onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  trigger.onclick=()=>{
    if(dialog.open)return;
    root.classList.add('ga-reading');quiet(true);
    dialog.showModal();show();
  };
  dialog.onclose=()=>{
    root.classList.remove('ga-reading');quiet(false);

  };
  const observer=new ResizeObserver(draw);
  observer.observe(root);observer.observe(box);
  return ()=>observer.disconnect();
}

function simple(s:Context){
  switch(s.view){
    case 'desk':return 'Смотрите в трубку. В ней свет разложится на цвета.';
    case 'eye':return s.optic.lesson==='lamp'?'Лампа даёт целую радугу. Сузьте щель, как будто прищурились.':
      s.optic.lesson==='match'?'Наложите полоски друг на друга. Если совпали все, вы узнали пробу.':
      s.sample==='ore'?'Спрячьте знакомые полоски. У цинка на месте фиолетовой полоски темно.':
      'Узнать элемент можно по тому, где стоят цветные полоски.';
    case 'article':return 'В таблице было пустое место. Менделеев описал, какой металл туда подойдёт. Подходит ли галлий?';
    case 'balance':return 'Вода поддерживает металл. Чем он объёмнее, тем сильнее она его выталкивает. Так весы помогают измерить объём.';
    case 'palm':return 'Лёд тает уже при нуле. Этому металлу нужно почти тридцать градусов. Тепла руки бывает достаточно.';
    case 'pen':return 'Сосчитайте, сколько весят два атома галлия. Какая это часть массы всего оксида?';
  }
}
