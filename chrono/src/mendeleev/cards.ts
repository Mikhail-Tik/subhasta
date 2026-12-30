import type { Touch } from './cuts';
import { FIRST, LATER, type Element } from './elements';
import { join } from './guide';
import { arsenic, empty, initial, place, zinc, type Layout } from './placement';
import './cards.css';

export type Position=[number,number];
const rows=Array.from({length:arsenic-zinc+1},(_,i)=>i+zinc);
const face=(e:Element,formula:string)=>`<span>${e.sign}</span><b>${String(e.weight).replace('.',',')}</b><em>${formula}</em>`;
const centre=(el:HTMLElement):Position=>{const b=el.getBoundingClientRect();return [b.left+b.width*.5,b.top+b.height*.5]};
const life='В аккумуляторах пробуют заменить литий натрием. Оба образуют ионы с зарядом +1.';

export function cards(root:HTMLElement,signal:AbortSignal,play:(key:Touch,gain?:number,rate?:number)=>void,replay:()=>void) {
  const area=document.createElement('section');
  area.className='ml-final';area.hidden=true;area.setAttribute('aria-label','Карточки Менделеева');
  area.innerHTML=`<div class="mf-date">Петербург · 1869 <span>Реконструкция</span></div>
    <h2 class="mf-title"></h2>
    <div class="mf-table">
    ${[0,7].map(offset=>rows.map(row=>`<div class="mf-card mf-static">${face(FIRST[row+offset],join(row+offset))}</div>`).join('')).join('')}
    <div class="mf-card mf-static">${face(LATER[0],'ZnCl₂')}</div>
    ${rows.slice(1).map(row=>`<button data-slot="${row}" class="mf-slot" aria-label="Свободное место"></button>`).join('')}
    <button class="mf-card mf-as" aria-label="Мышьяк, 75. Перемести карточку">${face(LATER[1],'AsH₃')}</button></div>
    <div class="mf-foot">
      <div class="mf-speech" aria-live="polite"></div>
      <div class="mf-buttons">
        <button class="mf-undo">↶ &nbsp;Вернуть</button>
        <button class="mf-card mf-pack" aria-label="Взять чистую карточку"></button>
        <button class="mf-next">Через несколько лет &nbsp; →</button>
        <button class="mf-replay">Ещё раз</button>
        <a href="${location.pathname}#gallij" class="ml-keep">Открыть «Галлий» &nbsp; →</a>
      </div>
    </div>`;
  root.append(area);
  const el=(s:string)=>area.querySelector<HTMLElement>(s)!;
  const slots=Array.from(area.querySelectorAll<HTMLButtonElement>('[data-slot]'));
  const slot=(r:number)=>slots[r-zinc-1];
  const sheet=el('.mf-table'),as=el('.mf-as'),pack=el('.mf-pack'),note=el('.mf-speech');
  const undo=el('.mf-undo'),next=el('.mf-next'),again=el('.mf-replay'),door=el('.ml-keep');
  let state=initial(),history:Layout[]=[],cursor=0,held=false,timer=0,auto=false;
  type Drag={card:HTMLElement;x:number;y:number;active:boolean};
  let drag:Drag|undefined;
  function select(row:number){
    cursor=row;
    slots.forEach(b=>b.classList.toggle('mf-focus',Number(b.dataset.slot)===row));
  }
  function draw(){
    const p=state.phase;
    const light=p==='light',blank=p==='blank';
    area.dataset.now=p;
    el('.mf-date').firstChild!.textContent=light?'1875–1886 ':'Петербург · 1869 ';
    as.style.setProperty('--place',String(state.as-zinc));
    as.setAttribute('aria-disabled',String(light||p==='quiet'));
    for(const r of rows.slice(1)){
      const b=slot(r),white=state.blanks.includes(r);
      b.classList.toggle('mf-card',white);
      b.classList.toggle('mf-ga',light&&r===empty[0]);
      b.disabled=light||p==='quiet'||r===state.as;
      b.setAttribute('aria-label',(white?'Чистая карточка':'Место')+' под '+['алюминием','кремнием','фосфором'][r-zinc-1]);
      b.innerHTML=light&&white?(r===empty[0]?'<span>Ga</span><em>Галлий, 1875</em>':'<span>Ge</span><em>Германий, 1886</em>'):'';
    }
    el('.mf-title').textContent=light?'Свойства повторяются. Пустое место можно предсказать.':
      p==='quiet'?'Их ещё никто не видел':blank?(state.blanks.length?'Положи вторую карточку':'Положи чистые карточки в пропуски'):'Куда поставить мышьяк As?';
    note.textContent=state.note||(light?life:p==='quiet'?'На старом листке у двух мест стоят вопросы.':
      blank?'В NH₃, PH₃ и AsH₃ по три атома водорода.':'По массе мышьяк идёт сразу за цинком.');
    pack.hidden=!blank;next.hidden=p!=='quiet';undo.hidden=!history.length;
    again.hidden=door.hidden=!light;
    pack.classList.toggle('mf-single',state.blanks.length>0);
    select(0);
  }
  function move(row:number,moveAs=false){
    if(row<=0)return;
    const old=state;
    state=place(old,row,moveAs);
    if(state===old)return;
    history.push(old);
    if(history.length>64)history.shift();
    play(state.note?'slip':'card',state.note?.42:.63,1.08-.06*state.blanks.length);
    draw();schedule();
  }
  function back(){
    state=history.pop()??initial();play('slip',.51);draw();schedule();
  }
  function light(){
    history.push(state);state={...state,phase:'light',note:''};draw();
    play('ring',.29,.84);schedule();
  }
  function cancel(){
    if(drag){
      drag.card.classList.remove('mf-lift');
      drag.card.style.removeProperty('transform');
      drag=undefined;
    }
    select(0);
  }
  function rowAt(x:number,y:number){
    const rect=sheet.getBoundingClientRect();
    if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom+rect.height*.14)return 0;
    return Math.round((x-rect.left)/rect.width*4-.5)+zinc;
  }
  function schedule(){
    clearTimeout(timer);
    if(held||area.hidden||document.hidden||signal.aborted||state.phase==='light'||drag)return;
    // No animation loop over a stationary desk. Any input cancels the demonstration.
    timer=window.setTimeout(()=>{
      if(held||area.hidden||document.hidden||signal.aborted||drag)return;
      auto=true;
      if(state.phase==='move')move(arsenic);
      else if(state.phase==='blank')move(empty.find(r=>!state.blanks.includes(r))!);
      else light();
    },auto?(state.phase==='quiet'?4300:3200):22000);
  }
  function human(){auto=false;schedule()}
  area.addEventListener('pointerdown',e=>{
    if(held||!e.isPrimary||e.button!==0)return;
    human();
    if(state.phase==='quiet'||state.phase==='light')return;
    const near=(e.target as HTMLElement).closest<HTMLElement>('.mf-as,.mf-pack');
    if(near){
      drag={card:near,x:e.clientX,y:e.clientY,active:false};
      area.setPointerCapture(e.pointerId);near.classList.add('mf-lift');
      play('slip',.32,1.14);clearTimeout(timer);e.preventDefault();
    }
  },{signal});
  area.addEventListener('pointermove',e=>{
    if(held||!e.isPrimary)return;
    human();
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.active ||= Math.hypot(dx,dy)>5;
    drag.card.style.transform=`translate(${dx}px,${dy}px) rotate(${Math.max(-8,Math.min(8,dx*.023))}deg) scale(1.04)`;
    select(rowAt(e.clientX,e.clientY));
  },{signal});
  area.addEventListener('pointerup',e=>{
    if(!drag||held||!e.isPrimary)return;
    const {card,active}=drag;
    const row=rowAt(e.clientX,e.clientY);
    cancel();human();
    if(active&&row)move(row,card===as);
    else if(active){
      note.textContent='Отпусти карточку над столбцом.';play('slip',.3);
    }else if(card===as&&state.phase==='move')select(state.as);
    else if(card===pack)select(empty.find(v=>!state.blanks.includes(v))!);
  },{signal});
  area.addEventListener('pointercancel',()=>{cancel();human()},{signal});
  area.addEventListener('click',e=>{
    if(held)return;
    const b=(e.target as HTMLElement).closest('button');
    if(!b)return;
    human();b.blur();
    if(b===next)light();
    else if(b===undo)back();
    else if(b===again)replay();
    else if(b.dataset.slot)move(+b.dataset.slot);
  },{signal});
  function turn(d:number){
    if(state.phase==='quiet'||state.phase==='light')return;
    const at=cursor||state.as;
    select(at+d>arsenic?zinc+1:at+d<=zinc?arsenic:at+d);
  }
  let scroll=0;
  area.addEventListener('wheel',e=>{
    if(held||e.ctrlKey)return;
    e.preventDefault();human();scroll+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(Math.abs(scroll)>=38){turn(Math.sign(scroll));scroll=0}
  },{signal,passive:false});
  addEventListener('keydown',e=>{
    if(area.hidden||held||e.ctrlKey||e.altKey||e.metaKey)return;
    human();
    if((e.target as HTMLElement)?.closest?.('button,a,input,dialog')&&['Space','Enter'].includes(e.code))return;
    if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code))turn(-1);
    else if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(e.code))turn(1);
    else if(e.code==='Backspace'||e.code==='KeyZ')back();
    else if(e.code==='Space'||e.code==='Enter'){
      if(e.repeat)return;
      if(state.phase==='quiet')light();
      else if(state.phase==='light')door.click();
      else move(cursor||(state.phase==='move'?state.as:empty.find(r=>!state.blanks.includes(r))!));
    }else return;
    e.preventDefault();
  },{signal});
  document.addEventListener('visibilitychange',()=>{cancel();schedule()},{signal});
  return {
    start(demo=false){area.hidden=false;state=initial();history=[];auto=demo;scroll=0;draw();schedule();play('card',.45,.85)},
    close(){cancel();clearTimeout(timer);area.hidden=true;held=false},
    name(){return area.hidden?'':state.phase},
    hold(on:boolean){held=on;if(on)cancel();else auto=false;schedule()},
    targets():Position[]{return state.phase==='light'||state.phase==='quiet'?empty.map(n=>centre(slot(n))):[centre(as),centre(state.phase==='blank'?pack:el('.mf-static:nth-child(9)'))]}
  };
}
