import './style.css';
import {files,type Case} from './cases';
import {edit,initial,repair} from './play';
import {esc,get,icon} from '../ui';

type Actions={back:()=>void;finish:()=>void};
const roman=['I','II','III'];
const divider='<span class="hisdoc-flourish" aria-hidden="true"><i></i></span>';
const engrave=(w:number,h:number,body:string)=>`<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
const crown=engrave(36,28,'<path d="M5 21l-4-15 10 7 7-10 7 10 10-7-4 15H5Zm1 4h24M12 16l.5 1m11-.5-.5 1M18 12v5"/>');

function rope(seat:number){
  const heights=[53,19,36], names=['А','Б','В'];
  // Values are invented for the satire exercise. The arc is a decorative diagram.
  return `<div class="hisdoc-race" aria-label="Результаты состязания">${heights.map((height,i)=>{
    const winner=seat===i;
    const y=68-height;
    return `<div class="${winner?'hisdoc-fav':''}">
      ${engrave(100,79,`<path d="M4 67Q50 72 96 67M6 61v15m88-15v15"/><path stroke-dasharray="2 4" opacity=".72" d="M11 67Q50 ${67-height*2} 89 67"/>
      <g transform="translate(50 ${y}) rotate(${i===0?105:12})"><circle cy="-9" r="3.8" fill="currentColor"/>
      <path stroke-width="2.5" d="M0-4L0 4M-11 -5L0 -2L10 -8M-9 11L0 4L10 10"/></g>`)}
      <strong>${names[i]} · ${[9,4,7][i]} дел.</strong>
      <span>${i===0?'Упал':'Устоял'}</span>
      <span>${[3,8,2][i]} ${i===1?'ошибок':'ошибки'}</span>
    </div>`;
  }).join('')}</div><p class="hisdoc-small">Высота прыжка в делениях. Внизу — сколько ошибок найдено в счетах.</p>`;
}
function coast(board:readonly number[]){
  const sketch=`<path d="M1 81Q54 85 77 72L142 77L160 72L189 73L201 69L228 70L242 66L300 69L333 59L376 57L407 37L420 37M4 90L83 86L151 93L203 82L254 79L322 80M220 70L259 32L280 39L302 16L387 51L405 38M302 16L291 40L302 39L281 56M280 39L272 56L252 62M259 32L252 51L230 68M313 31L332 48L361 54M328 50L304 51L285 60M38 76L28 60L125 55L99 75L38 76M58 59V20L36 53L58 53M58 26Q74 40 69 52H59M83 57V4L80 27L72 48H83M85 10Q101 28 103 48H85M113 55V23L128 45H113M113 33H104M58 26L83 4L113 23M38 67L111 64M8 64H20M149 66L185 65L170 70H156L149 66M335 59V12L359 18L335 24"/>
      <g opacity=".5" stroke-width=".9">${Array.from({length:11},(_,i)=>`<path d="M${220+i*8} 68l9 -8M${341+i*4} 55l-6 -8"/>`).join('')}</g>`;
  return `<div class="hisdoc-coast">${engrave(421,96,sketch)}
    ${board.map((v,i)=>`<b class="hisdoc-pin" style="left:${[36,67,84][i]}%">${v===2?'×':v===1?'?':v===0?'✓':i+1}</b>`).join('')}
    </div><p class="hisdoc-small">Условная схема. Галочка — видел, вопрос — ожидал, крест — в тексте нет.</p>`;
}

function task(c:Case,board:readonly number[],slip:number){
  const btn=(i:number,v:number,label:string)=>`<button type="button" data-action="set" data-key="r${i}c${v}" data-row="${i}" data-value="${v}" aria-pressed="${board[i]===v}">${esc(label)}</button>`;
  const rows=c.rows.map(({caption,choices},i)=>{
    const v=board[i];
    if(c.tool==='type')
      return `<div class="hisdoc-swap" data-line="${i}">
        <span>${esc(caption)}</span><button data-action="set" data-row="${i}" data-key="s${i}" data-value="${1-v}" aria-label="${esc(caption)}. Палата представителей — ${esc(choices[v])}. Сенат — ${esc(choices[1-v])}. Поменять местами">
          <span>${esc(choices[v])}</span>
          ${engrave(25,19,'<path d="M2 6H22l-5-5M23 13H3l5 5"/>')}
          <span>${esc(choices[1-v])}</span></button></div>`;
    if(c.tool==='strike'){
      const punctuation=['.','','.','.'][i];
      return `<span data-line="${i}">${esc(caption)}${i===0?' —':''} <button data-action="set" data-key="p${i}" data-row="${i}" data-value="${1-v}" aria-pressed="${!!v}" aria-label="${v?'Восстановить':'Вычеркнуть'} слова «${esc(choices[0])}»">${esc(choices[0])}</button>${punctuation}</span>`;
    }
    if(c.tool==='label'){
      return `<button class="hisdoc-slot" data-line="${i}" data-action="mount" data-key="m${i}" data-row="${i}" aria-label="${esc(caption)} ${v<0?'Без фрагмента':'Фрагмент '+roman[v]}"><b>${roman[v]??'+'}</b><span>${esc(caption)}</span></button>`;
    }
    return `<div class="hisdoc-row" data-line="${i}" role="group" aria-label="${esc(caption)}"><span>${c.tool==='chart'?`<b>${i+1}.</b> `:''}${esc(caption)}</span>
      <div class="hisdoc-options">${choices.map((t,j)=>btn(i,j,t)).join('')}</div></div>`;
  });
  const extra={
    rope:()=>rope(board[0]),
    chart:()=>coast(board),
    type:()=>'<div class="hisdoc-table"><b>Палата представителей</b><b>Сенат</b></div>',
    label:()=>`<div class="hisdoc-clips" role="group" aria-label="Выбор фрагмента"><span>Фрагмент</span>${roman.map((num,i)=>`<button data-action="slip" data-value="${i}" data-key="clip${i}" aria-pressed="${slip===i}">${num}</button>`).join('')}</div>`,
    strike:()=>'<div class="hisdoc-paper-title">Черновик · Париж</div>',
    seal:()=>`<div class="hisdoc-pending">${crown}<span>Проверка приказов</span><small>Решено · ${board.filter(v=>v>=0).length} / 3</small></div>`,
  }[c.tool]();
  return extra+`<div class="hisdoc-${c.tool}">${rows.join(' ')}</div>`;
}

export function archive(host:HTMLElement,n:number,actions:Actions):()=>void {
  const found=files.find(f=>f.n===n);
  if(!found)throw new RangeError('В архиве нет материала к этому уроку');
  const c:Case=found, s=c.source;
  const root=document.createElement('section');
  root.className='hisdoc-app';
  root.setAttribute('aria-label','Архив. '+s.name);
  root.innerHTML=`
   <header class="hisdoc-head">
    <button data-action="back">${icon('back')} Назад</button>
    <span>Архив&nbsp; · &nbsp;Урок ${n}</span>
    <button class="hisdoc-jump" data-action="jump">К заданию</button>
    <button data-action="source">${icon('book')} Источник</button>
   </header>
   <div class="hisdoc-wrap">
    <article class="hisdoc-paper" tabindex="-1">
     <div class="hisdoc-era">${esc(s.place)}</div>
     <h1>${esc(s.name)}</h1>
     <p class="hisdoc-by">${esc(s.by)}</p>
     ${divider}
     <div class="hisdoc-lang" role="group" aria-label="Язык текста">
       <button data-action="ru" aria-pressed="true">Перевод редакции</button>
       <button data-action="original" aria-pressed="false" aria-label="Оригинал ${s.lang==='en'?'на английском':'на французском'}">Оригинал</button>
     </div>
     <div class="hisdoc-quotes"></div>
     <footer class="hisdoc-note">${esc(s.kind)} · Фрагменты<em>${esc(s.certainty)}</em></footer>
    </article>
    <section class="hisdoc-work" tabindex="-1">
      <div class="hisdoc-cap">За работой · учебная реконструкция</div>
      <h2>${esc(c.problem)}</h2>
      <p class="hisdoc-intro">${esc(c.task)}</p>
      <div class="hisdoc-controls"></div>
      <p class="hisdoc-tip" role="status" tabindex="-1"></p>
      <div class="hisdoc-end" hidden>
        <div class="hisdoc-wax" aria-hidden="true">${icon('check')}</div>
        <h2 tabindex="-1">Сверено с текстом</h2>
        <p>${esc(c.result)}</p><blockquote>${esc(c.discuss)}</blockquote>
      </div>
      <div class="hisdoc-actions">
        <button class="hisdoc-primary" data-action="submit">${esc(c.submit)} ${icon('next')}</button>
        <button class="hisdoc-primary" data-action="finish" hidden>Записать в тетрадь ${icon('next')}</button>
        <button data-action="reset" aria-label="Начать заново" title="Начать заново">${icon('rotate')}</button>
      </div>
    </section>
   </div>
   <dialog class="hisdoc-info" aria-label="Источник">
     <button data-action="close" aria-label="Закрыть">${icon('close')}</button>
     <p class="hisdoc-cap">Архив · Урок ${n}</p><h2>${esc(s.name)}</h2>
     <p>${esc(s.by)}. ${esc(s.edition)}</p><p>${esc(s.where)}</p>
     <p>Отрывки даны в оригинале и в переводе редакции. ${s.excerpts.some(q=>q[1].includes('[…]'))?'Знаком […] отмечены пропуски. ':''}У электронной страницы нет собственной печатной нумерации.</p>
     <p>${esc(s.verified)} · Текст сверен с указанным изданием. ${esc(s.certainty)}. Задание и оформление листа — учебная реконструкция.</p>
   </dialog>`;
  host.replaceChildren(root);
  const source=get<HTMLDialogElement>(root,'dialog'),paper=get(root,'.hisdoc-quotes'),work=get(root,'.hisdoc-controls'),
    alert=get(root,'.hisdoc-tip'),done=get(root,'.hisdoc-end'),
    submit=get(root,'[data-action=submit]'),finish=get(root,'[data-action=finish]');
  let board:readonly number[]=initial(c),slip=-1,original=false,solved=false,exited=false;
  function lines(){
    get(root,'[data-action=ru]').setAttribute('aria-pressed',String(!original));
    get(root,'[data-action=original]').setAttribute('aria-pressed',String(original));
    paper.innerHTML=s.excerpts.map(([label,literal,ru],i)=>{
      const tag=c.tool==='label'&&!solved?'button':'div';
      return `<${tag} class="hisdoc-line" ${tag==='button'?`data-action="slip" data-key="q${i}" data-value="${i}" aria-pressed="${i===slip}"`:''}>
       <span class="hisdoc-index">${roman[i]}</span><span class="hisdoc-label">${esc(label)}</span>
       <span class="hisdoc-text" lang="${original?s.lang:'ru'}">${esc(original?literal:ru)}</span>
       </${tag}>`;
    }).join('');
  }
  function render(key?:string){
    work.innerHTML=solved?'':task(c,board,slip);
    get(root,'.hisdoc-intro').hidden=solved;
    done.hidden=finish.hidden=!solved;
    submit.hidden=solved;
    if(key)root.querySelector<HTMLElement>('[data-key="'+key+'"]')?.focus({preventScroll:true});
  }
  function warn(i:number,text:string){
    work.querySelector('[data-line="'+i+'"]')?.classList.add('hisdoc-check');
    alert.textContent=text;
    alert.focus();
  }
  function reset(){
    board=initial(c);slip=-1;solved=false;
    lines();render();get(root,'.hisdoc-work').scrollIntoView({block:'nearest'});
  }
  const jump=get(root,'.hisdoc-jump'),assignment=get(root,'.hisdoc-work'),documentCard=get(root,'.hisdoc-paper');
  function reading(){
    return assignment.getBoundingClientRect().top>root.getBoundingClientRect().top+root.clientHeight*.42;
  }
  function markPage(){
    const title=reading()?'К заданию':'К тексту';
    if(jump.textContent!==title)jump.textContent=title;
  }
  function click(event:MouseEvent){
    if(!(event.target instanceof Element)||exited)return;
    const b=event.target.closest<HTMLButtonElement>('button[data-action]');
    if(!b||!root.contains(b))return;
    const {action,key,row,value}=b.dataset,i=Number(row),v=Number(value);
    if(action==='jump'){
      const target=reading()?assignment:documentCard;
      target.focus({preventScroll:true});target.scrollIntoView({block:'start'});return;
    }
    if(action==='back'){exited=true;actions.back();return}
    if(action==='source'){source.showModal();return}
    if(action==='close'){source.close();return}
    if(action==='ru'||action==='original'){original=action==='original';lines();return}
    alert.textContent='';
    work.querySelector('.hisdoc-check')?.classList.remove('hisdoc-check');
    if(action==='reset'){reset();return}
    if(solved){if(action==='finish'){exited=true;actions.finish()}return}
    if(action==='slip'){
      slip=slip===v?-1:v;lines();render(key);return;
    }
    if(action==='mount'){
      if(slip<0){warn(i,'Сначала выбери фрагмент I, II или III. Его номер есть и над строками.');return}
      board=edit(c,board,i,slip);slip=-1;lines();render(key);return;
    }
    if(action==='set'){board=edit(c,board,i,v);render(key);return}
    if(action==='submit'){
      const fix=repair(c,board);
      if(fix){warn(fix.row,fix.reason);return}
      solved=true;slip=-1;lines();render();get(done,'h2').focus();
    }
  }
  root.addEventListener('click',click);root.addEventListener('scroll',markPage,{passive:true});
  lines();render();
  return ()=>{exited=true;root.removeEventListener('click',click);root.removeEventListener('scroll',markPage);source.close();root.remove()};
}
