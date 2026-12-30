import { evidence } from './evidence';
import type { Cut } from './audio';

export interface Actions {play:(cut:Cut)=>void; next:()=>void}
export function article(root:HTMLElement,act:Actions) {
  const fixed=new Set<number>();
  let selected=-1;
  const order=[2,0,3,1];
  root.innerHTML=`<div class="ga-post">
    <div class="ga-dawn">Ночь позади. В сентябре Академия печатает сообщение о галлии.</div>
    <article class="ga-leaf">
      <div class="ga-imprint">COMPTES RENDUS<i>971</i></div>
      <p>Выпуск от 22 ноября 1875</p>
      <h2>Галлий — это экаалюминий?</h2>
      <p>Д. Менделеев · по смыслу статьи</p>
      <div class="ga-citation">Почта Лекока · реконструкция</div>
    </article>
    <div class="ga-instruction"><button class="ga-next">Сверить с измерениями 1876 года →</button></div>
  </div>
  <div class="ga-papers" hidden>
    <article class="ga-leaf ga-print">
      <div class="ga-imprint">COMPTES RENDUS<i>969</i></div>
      <div class="ga-volume">Académie des sciences &ensp;·&ensp; Tome LXXXI</div>
      <h2>Экаалюминий</h2>
      <p>Д. Менделеев &ensp;·&ensp; 22 ноября 1875</p>
      <div class="ga-extract">${evidence.map((e,i)=>`<button data-left="${i}"><span>${e.name}</span><i></i><b>${e.theory}</b></button>`).join('')}</div>
      <div class="ga-citation">Прогноз 1871 года &emsp;·&emsp; Т. 81, с. 969–972<br>Изложение по статье &ensp;·&ensp; Реконструкция</div>
    </article>
    <article class="ga-leaf ga-record">
      <div class="ga-cell"><span>Al</span><b></b></div>
      <div class="ga-record-name">Записи у прибора</div>
      <h2>Галлий</h2>
      <p>Поль Эмиль Лекок де Буабодран</p>
      <div class="ga-notes">${order.map((n,i)=>`<button data-right="${i}" data-id="${n}"><strong>${evidence[n].value}</strong><span>${evidence[n].note}</span></button>`).join('')}</div>
      <div class="ga-citation">6 декабря 1875 · Т. 81, с. 1104 &ensp;·&ensp; 1 мая 1876 · Т. 82, с. 1036–1037<br>По сообщениям Лекока · реконструкция</div>
    </article>
    <div class="ga-pencil" aria-hidden="true"></div>
  </div>
  <div class="ga-instruction ga-pair" hidden aria-live="polite"></div>`;
  const message=root.querySelector<HTMLElement>('.ga-pair')!;
  const post=root.querySelector<HTMLElement>('.ga-post')!;
  const papers=root.querySelector<HTMLElement>('.ga-papers')!;
  post.querySelector('button')!.onclick=()=>{
    post.hidden=true;papers.hidden=message.hidden=false;root.dataset.stage='compare';
    act.play('page');reset();
  };
  const notes=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-right]'));
  const print=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-left]'));
  const cell=root.querySelector<HTMLElement>('.ga-cell b')!;
  const reset=()=>{
    fixed.clear();selected=-1;root.dataset.pairs='0';cell.textContent='';
    root.querySelector('.ga-print')!.classList.remove('ga-complete');
    order.splice(0,4,2,0,3,1);
    render();
    message.textContent='Перенесите записку «Сегодня» к атомной массе';
  };
  function render(){
    notes.forEach((el,i)=>{
      const n=order[i],row=evidence[n];
      el.dataset.id=String(n);el.classList.toggle('ga-today',n===0);
      el.querySelector('strong')!.textContent=row.value;
      el.querySelector('span')!.textContent=row.note;
      el.classList.toggle('ga-held',selected===i);
      for(const line of [el,print[i]]){
        line.classList.toggle('ga-attached',fixed.has(i));
        line.classList.toggle('ga-difference',fixed.has(i)&&i===3);
      }
    });
  }
  function place(from:number,to:number){
    if(from<0||to<0||fixed.has(from))return;
    if(!fixed.size&&order[from]!==0){message.textContent='Сначала сравните атомные массы';return;}
    const n=order[from];
    if(n!==to){
      message.textContent=evidence[to].theory+' и '+evidence[n].value+' — о разных свойствах';
      selected=from;render();return;
    }
    act.play('paper');selected=-1;
    [order[from],order[to]]=[order[to],order[from]];
    fixed.add(to);root.dataset.pairs=String(fixed.size);render();
    notes[to].animate([{transform:'translateX(-21%) rotate(-1deg)'},{}],{duration:to===3?640:380,easing:'ease-out'});
    message.textContent=evidence[n].compare;
    if(fixed.size===4){
      cell.textContent='Ga?';
      root.querySelector('.ga-print')!.classList.add('ga-complete');
      message.innerHTML='<button class="ga-next">Почему 4,7 вместо 5,9? К весам →</button> <button class="ga-retry">Заново</button>';
      message.querySelector<HTMLButtonElement>('.ga-next')!.onclick=act.next;
      message.querySelector<HTMLButtonElement>('.ga-retry')!.onclick=reset;
    }
  }
  notes.forEach((el,i)=>{
    let start:{x:number;y:number}|undefined;
    el.onpointerdown=e=>{
      if(fixed.size||!e.isPrimary)return;
      el.setPointerCapture(e.pointerId);
      start={x:e.clientX,y:e.clientY};selected=i;render();act.play('move');
      message.textContent=order[i]===0?'К какой строке относится масса?':'Возьмите голубую записку с массой';
    };
    el.onpointermove=e=>{
      if(!start)return;
      el.style.pointerEvents='none';
      el.style.transform='translate('+(e.clientX-start.x)+'px,'+(e.clientY-start.y)+'px) rotate(-2deg)';
    };
    const clear=()=>{start=undefined;el.style.transform='';el.style.pointerEvents='';};
    el.onpointercancel=clear;
    el.onpointerup=e=>{
      if(!start)return;
      const target=document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest<HTMLElement>('[data-left]')).find(Boolean);
      const r=print[0].getBoundingClientRect();
      const near=e.clientX>r.left-r.width*.12&&e.clientX<r.right+r.width*.24&&
        Math.abs(e.clientY-r.top-r.height*.5)<r.height*.86;
      clear();
      if(near||target)place(i,near?0:Number(target!.dataset.left));
    };
    el.onclick=e=>{if(!e.detail&&!fixed.has(i)){selected=i;render();message.textContent='Выберите строку статьи';}};
    print[i].onclick=()=>{if(fixed.size===4)return;if(selected>=0)place(selected,i);else message.textContent='Сначала возьмите запись о галлии';};
  });
  function mail(){
    root.dataset.stage='post';post.hidden=false;papers.hidden=message.hidden=true;
    reset();
  }
  mail();
  return {mail,advance(){
    if(!post.hidden){post.querySelector('button')!.click();return;}
    if(fixed.size===4){act.next();return;}
    place(order.indexOf(fixed.size),fixed.size);
  }};
}
