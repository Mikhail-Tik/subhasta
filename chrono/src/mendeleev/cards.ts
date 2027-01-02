import type { Touch } from './cuts';
import { FIRST, LATER, type Element } from './elements';
import { approx, decimal, toLab } from './estimate';
import { ease } from './hours';
import { arsenic, dragMass, empty, initial, place, propose, zinc, type Layout } from './placement';
import './cards.css';

export type Position=[number,number];
const rows=Array.from({length:arsenic-zinc+1},(_,i)=>i+zinc);
const face=(e:Element)=>`<span>${e.sign}</span><b>${decimal(e.weight)}</b><em class="${e.hydride?'mf-h':'mf-cl'}">${'<i></i>'.repeat(e.atomicity)}</em>`;
const centre=(el:HTMLElement):Position=>{const b=el.getBoundingClientRect();return [b.left+b.width*.5,b.top+b.height*.5]};
const life='По сходству элементов выбирают, какие кристаллы проверить первыми.';
type Segment={tip:Position;end:Position};
const segment=():Segment=>({tip:[NaN,NaN],end:[NaN,NaN]});
function nearPencil({tip:[x,y],end:[a,b]}:Segment,px:number,py:number,radius:number){
  const dx=a-x,dy=b-y;
  const t=Math.max(0,Math.min(1,((px-x)*dx+(py-y)*dy)/Math.max(1,dx*dx+dy*dy)));
  return Math.hypot(px-x-t*dx,py-y-t*dy)<=radius;
}
export type TableMove={area:HTMLElement;state:Layout;acting?:HTMLElement;point?:Position;
  pencil:{live:Segment;home:Segment};tick:(dt:number,show:number)=>void};

// Leave only the ink of the previous label. There must never be two sets of
// active targets, even while rewinding a stroke or changing the window size.
function impression(item:HTMLElement){
  const box=item.getBoundingClientRect();
  const text=document.createElement('span'),src=getComputedStyle(item);
  text.textContent=item.textContent;text.setAttribute('aria-hidden','true');
  Object.assign(text.style,{
    position:'absolute',display:'flex',alignItems:'center',justifyContent:'center',
    left:box.x+'px',top:box.y+'px',width:box.width+'px',height:box.height+'px',
    boxSizing:'border-box',pointerEvents:'none',textAlign:src.textAlign,textWrap:src.textWrap,
    color:src.color,font:src.font,letterSpacing:src.letterSpacing,textShadow:src.textShadow,
    border:src.border,borderRadius:src.borderRadius,backgroundColor:src.backgroundColor,
  });
  return text;
}
export function cards(root:HTMLElement,signal:AbortSignal,play:(key:Touch,gain?:number,rate?:number)=>void,replay:()=>void,paint:(move:TableMove)=>void,skip:()=>void) {
  const area=document.createElement('section');
  area.className='ml-final';area.hidden=true;area.setAttribute('aria-label','Карточки Менделеева');
  area.innerHTML=`<div class="mf-date">Петербург · 1869 <span>Реконструкция</span></div>
    <h2 class="mf-title"></h2>
    <div class="mf-table">
    ${[0,7].map(offset=>rows.map(row=>`<div class="mf-card mf-static">${face(FIRST[row+offset])}</div>`).join('')).join('')}
    <div class="mf-card mf-static">${face(LATER[0])}</div>
    ${rows.slice(1).map(row=>`<button data-slot="${row}" class="mf-slot" aria-label="Свободное место"></button>`).join('')}
    <button class="mf-card mf-as" aria-label="Мышьяк, 75. Перемести карточку">${face(LATER[1])}</button>
    <input class="mf-write" maxlength="8" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Твоя оценка атомной массы первого неизвестного элемента" aria-describedby="mf-speech">
    </div>
    <div class="mf-foot">
      <div class="mf-speech" id="mf-speech" aria-live="polite"></div>
      <div class="mf-buttons">
        <button class="mf-undo">↶ &nbsp;Вернуть</button>
        <button class="mf-card mf-pack" aria-label="Взять чистую карточку"></button>
        <button class="mf-check">Записать</button>
        <button class="mf-next">Через шесть лет &nbsp; →</button>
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
  const check=el('.mf-check'),field=el('.mf-write') as HTMLInputElement;
  let point:Position|undefined;
  const pencil={live:segment(),home:segment()};
  const update=()=>paint({area,state,acting:drag?.card,point,tick,pencil});
  let state=initial(),history:Layout[]=[],cursor=0,held=false,timer=0,auto=false;
  type Drag={card:HTMLElement;x:number;y:number;active:boolean};
  let drag:Drag|undefined;
  let stroke:{id:number;y:number;pixels:number;before:Layout;since:number}|undefined;
  const date=el('.mf-date'),title=el('.mf-title'),foot=el('.mf-foot');
  const highlights=slots.map(()=>0);
  let guides=1,landed=1;
  const fades=new Map<HTMLElement,{past:HTMLElement[];time:number}>();
  function fadeIn(item:HTMLElement,past:HTMLElement[]){
    for(const prev of fades.get(item)?.past??[])prev.remove();
    item.style.opacity='0';
    area.append(...past);fades.set(item,{past,time:0});
  }
  function tick(dt:number,show:number){
    if(stroke)stroke.since+=dt;
    // A guide belongs to the felt. Do not paint it on top of the hand
    // and paper as they pass through the same patch of screen.
    landed=drag?0:landed+dt;
    const target=Number(!drag&&landed>.38);
    if(guides!==target){
      guides+=Math.sign(target-guides)*Math.min(Math.abs(target-guides),dt*7);
      sheet.style.setProperty('--guides',String(ease(0,1,guides)));
    }
    if(area.style.getPropertyValue('--appear')!==String(show))area.style.setProperty('--appear',String(show));
    for(const [item,fade] of fades){
      fade.time+=dt;
      const f=ease(.205,.45,fade.time);
      for(const prev of fade.past)prev.style.opacity=String(1-ease(0,.23,fade.time));
      item.style.opacity=String(f);
      if(f===1){
        fade.past.forEach(p=>p.remove());item.style.removeProperty('opacity');fades.delete(item);
      }
    }
    slots.forEach((b,i)=>{
      const lit=Number(!drag&&!b.disabled&&(Number(b.dataset.slot)===cursor||b.matches(':hover')));
      if(lit===highlights[i])return;
      const d=lit-highlights[i];
      highlights[i]+=Math.sign(d)*Math.min(Math.abs(d),dt*5);
      b.style.setProperty('--lit',String(ease(0,1,highlights[i])));
    });
  }
  function clearFades(){
    for(const [item,fade] of fades){
      fade.past.forEach(p=>p.remove());item.style.removeProperty('opacity');
    }
    fades.clear();
    for(const b of slots)b.style.removeProperty('--lit');
    highlights.fill(0);
  }
  function select(row:number){
    cursor=row;
    slots.forEach(b=>b.classList.toggle('mf-focus',Number(b.dataset.slot)===row));
  }
  function draw(){
    const p=state.phase;
    const light=p==='light',blank=p==='blank',writing=p==='quiet',predicted=p==='estimate';
    const oldPhase=area.dataset.now;
    const speech=light?life:predicted?'Менделеев в 1869 году предположил 68 и 70.':
      writing?state.tried?'От 65,2 до 75 три шага. Тебе нужен первый.':'Веди карандаш ↕ или набери число.':'';
    if(oldPhase){
      if((oldPhase==='light')!==light)fadeIn(date,[impression(date)]);
      if(oldPhase!==p||note.textContent!==speech||undo.hidden!==!history.length){
        const items=[note,undo,check,next,again,door].filter(i=>!i.hidden&&i.textContent&&i.offsetWidth);
        fadeIn(foot,items.map(impression));
      }
    }
    area.dataset.now=p;
    date.firstChild!.textContent=light?'Ga и Ge · массы сегодня ':'Петербург · 1869 ';
    as.style.setProperty('--place',String(state.as-zinc));
    as.setAttribute('aria-disabled',String(light||writing||predicted));
    as.tabIndex=light||writing||predicted?-1:0;
    for(const r of rows.slice(1)){
      const b=slot(r),white=state.blanks.includes(r);
      b.classList.toggle('mf-card',white);
      b.classList.toggle('mf-ga',light&&r===empty[0]);
      b.disabled=light||writing||predicted||r===state.as;
      b.setAttribute('aria-label',(white?'Чистая карточка':'Место')+' под '+['алюминием','кремнием','фосфором'][r-zinc-1]);
      b.textContent=light&&white?(r===empty[0]?`Галлий · 1875\nСегодня 69,7\nТы · ${state.ink}`:'Германий · 1886\nСегодня 72,6'):predicted&&white?(r===empty[0]?state.ink:decimal(approx(2),1)):'';
    }
    const heading=light?'Ты предсказал то, чего ещё никто не видел':
      predicted?'Шаги в природе не равны. Это прикидка.':
      writing?'Какую массу ты запишешь на первой чистой карточке?':
      blank?(state.blanks.length?'Остался ещё один пропуск':'Положи чистые карточки в пропуски'):'Под кем оставить мышьяк?';
    const words=state.note&&!predicted?state.note:heading;
    if(oldPhase&&title.textContent!==words)fadeIn(title,[impression(title)]);
    title.textContent=words;note.textContent=speech;
    field.hidden=check.hidden=!writing;
    if(field.value!==state.ink)field.value=state.ink;
    (door as HTMLAnchorElement).href=toLab(location.href,state.ink);
    pack.hidden=!blank;next.hidden=!predicted;undo.hidden=!history.length;
    again.hidden=door.hidden=!light;
    pack.classList.toggle('mf-single',state.blanks.length>0);
    select(0);update();
  }
  function endStroke(){
    if(!stroke)return;
    if(area.hasPointerCapture(stroke.id))area.releasePointerCapture(stroke.id);
    stroke=undefined;
  }
  function confirm(){
    endStroke();
    const old=state;
    state=propose(old,field.value);
    if(state===old)return;
    history.push(old);play(state.phase==='estimate'?'pen':'slip',.44);draw();
    if(state.phase==='quiet'){field.focus({preventScroll:true});field.select()}
  }
  function write(ink:string){
    if(field.value!==ink)field.value=ink;
    if(state.ink===ink)return;
    const retry=!!state.note;
    state={...state,ink,note:''};
    if(!stroke||stroke.since>.19){
      if(stroke)stroke.since=0;
      play('pen',stroke?.18:.26,.83+.17*Math.random());
    }
    if(retry)draw();else update();
  }
  field.addEventListener('input',()=>{endStroke();write(field.value)},{signal});
  function move(row:number,moveAs=false){
    if(row<=0)return;
    const old=state;
    state=place(old,row,moveAs);
    if(state===old)return;
    landed=0;
    history.push(old);
    if(history.length>64)history.shift();
    play(state.note?'slip':'card',state.note?.42:.63,1.08-.06*state.blanks.length);
    draw();schedule();
    if(state.phase==='quiet')field.focus({preventScroll:true});
  }
  function back(){
    state=history.pop()??initial();play('slip',.51);draw();schedule();
    if(state.phase==='quiet'){field.focus({preventScroll:true});field.select()}
  }
  function light(){
    if(state.phase!=='estimate')return;
    history.push(state);state={...state,phase:'light',note:''};draw();
    root.dispatchEvent(new CustomEvent('mp-light',{detail:Number(state.ink.replace(',','.'))}));
    play('ring',.29,.84);schedule();
  }
  function cancel(){
    if(stroke){
      state=stroke.before;endStroke();draw();
    }
    if(drag){
      drag.card.classList.remove('mf-lift');
      drag.card.style.removeProperty('transform');
      drag=undefined;
    }
    select(0);update();
  }
  function rowAt(x:number,y:number){
    const rect=sheet.getBoundingClientRect();
    if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom+rect.height*.14)return 0;
    return Math.round((x-rect.left)/rect.width*4-.5)+zinc;
  }
  function schedule(){
    clearTimeout(timer);
    if(held||area.hidden||document.hidden||signal.aborted||!['move','blank'].includes(state.phase)||drag||new URLSearchParams(location.search).has('capture'))return;
    // Any input cancels the demonstration. It stops before the first digit.
    timer=window.setTimeout(()=>{
      if(held||area.hidden||document.hidden||signal.aborted||drag||area.dataset.waking)return;
      auto=true;
      if(state.phase==='move')move(arsenic);
      else if(state.phase==='blank')move(empty.find(r=>!state.blanks.includes(r))!);
    },auto?3200:22000);
  }
  function human(){auto=false;schedule()}
  area.addEventListener('pointerdown',e=>{
    if(held||!e.isPrimary||e.button!==0)return;
    // The hand can take the card as soon as it comes into view, even if
    // the tilt down to the desk has not completely settled.
    const takeEarly=!!area.dataset.waking&&area.dataset.waking==='paper'&&state.phase==='move';
    if(area.dataset.waking){
      skip();
      if(!takeEarly)return;
      delete area.dataset.waking;
    }
    human();
    if(state.phase==='quiet'){
      if((e.target as HTMLElement).closest('button,a'))return;
      const b=field.getBoundingClientRect();
      const onPaper=e.clientX>=b.left-b.width*.12&&e.clientX<=b.right+b.width*.57&&
         e.clientY>=b.top-b.height*.33&&e.clientY<=b.bottom+b.height*.4;
      const onTool=(segment:Segment)=>nearPencil(segment,e.clientX,e.clientY,Math.max(22,b.height*.29));
      if(onPaper||onTool(pencil.live)||onTool(pencil.home)){
        stroke={id:e.pointerId,y:e.clientY,pixels:Math.max(2,Math.min(area.clientHeight,area.clientWidth*.81)/180),before:state,since:1};
        area.setPointerCapture(e.pointerId);field.focus({preventScroll:true});
        e.preventDefault();
      }
      return;
    }
    if(!['move','blank'].includes(state.phase))return;
    const near=takeEarly?as:(e.target as HTMLElement).closest<HTMLElement>('.mf-as,.mf-pack');
    if(near){
      drag={card:near,x:e.clientX,y:e.clientY,active:false};
      area.setPointerCapture(e.pointerId);near.classList.add('mf-lift');
      update();play('slip',.32,1.14);clearTimeout(timer);e.preventDefault();
    }
  },{signal});
  area.addEventListener('pointermove',e=>{
    if(held||!e.isPrimary)return;
    human();
    point=[e.clientX,e.clientY];
    if(stroke&&stroke.id===e.pointerId){
      write(dragMass(stroke.before.ink,stroke.y-e.clientY,stroke.pixels));return;
    }
    if(!drag){update();return}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.active ||= Math.hypot(dx,dy)>5;
    drag.card.style.transform=`translate(${dx}px,${dy}px) rotate(${Math.max(-8,Math.min(8,dx*.023))}deg) scale(1.04)`;
    select(rowAt(e.clientX,e.clientY));update();
  },{signal});
  area.addEventListener('pointerup',e=>{
    if(stroke&&stroke.id===e.pointerId){
      write(dragMass(stroke.before.ink,stroke.y-e.clientY,stroke.pixels));
      endStroke();field.select();return;
    }
    if(!drag||held||!e.isPrimary)return;
    const {card,active}=drag;
    const row=rowAt(e.clientX,e.clientY);
    cancel();human();
    if(active&&row)move(row,card===as);
    else if(active){
      note.textContent='Отпусти карточку над столбцом.';play('slip',.3);
    }else if(card===as&&state.phase==='move')move(row||state.as,true);
    else if(card===pack)select(empty.find(v=>!state.blanks.includes(v))!);
  },{signal});
  area.addEventListener('pointercancel',()=>{cancel();human()},{signal});
  area.addEventListener('click',e=>{
    if(held||area.dataset.waking)return;
    const b=(e.target as HTMLElement).closest('button');
    if(!b)return;
    human();b.blur();
    if(b===check)confirm();
    else if(b===next)light();
    else if(b===undo)back();
    else if(b===again)replay();
    else if(b.dataset.slot)move(+b.dataset.slot);
  },{signal});
  function turn(d:number){
    if(!['move','blank'].includes(state.phase))return;
    const at=cursor||state.as;
    select(at+d>arsenic?zinc+1:at+d<=zinc?arsenic:at+d);
    update();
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
    if(area.dataset.waking&&['Enter','Space'].includes(e.code)){e.preventDefault();skip();return}
    if(e.target===field){
      if(e.code==='Enter'||e.code==='Space'){e.preventDefault();confirm()}
      if(e.code==='ArrowUp'||e.code==='ArrowDown'){
        e.preventDefault();endStroke();write(dragMass(field.value,e.code==='ArrowUp'?1:-1,1));field.select();
      }
      return;
    }
    if((e.target===as||e.target===pack)&&['Space','Enter'].includes(e.code)){
      e.preventDefault();
      if(!e.repeat)move(cursor||(e.target===as?state.as:empty.find(r=>!state.blanks.includes(r))!),e.target===as);
      return;
    }
    if((e.target as HTMLElement)?.closest?.('button,a,input,dialog')&&['Space','Enter'].includes(e.code))return;
    if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(e.code))turn(-1);
    else if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(e.code))turn(1);
    else if(e.code==='Backspace'||e.code==='KeyZ')back();
    else if(e.code==='Space'||e.code==='Enter'){
      if(e.repeat)return;
      if(state.phase==='quiet')confirm();
      else if(state.phase==='estimate')light();
      else if(state.phase==='light')door.click();
      else move(cursor||(state.phase==='move'?state.as:empty.find(r=>!state.blanks.includes(r))!));
    }else return;
    e.preventDefault();
  },{signal});
  document.addEventListener('visibilitychange',()=>{cancel();schedule()},{signal});
  addEventListener('resize',()=>{clearFades();if(drag||stroke)cancel()},{signal});
  return {
    start(){area.hidden=false;delete area.dataset.now;point=undefined;state=initial();history=[];auto=false;scroll=0;guides=landed=1;sheet.style.removeProperty('--guides');draw();schedule();play('breath',.26,.85)},
    close(){cancel();clearFades();clearTimeout(timer);area.hidden=true;held=false},
    name(){return area.hidden?'':area.dataset.waking?'wake':state.tried&&state.phase==='quiet'?'retry':state.phase},
    hold(on:boolean){held=on;if(on)cancel();else{auto=false;if(!area.hidden&&state.phase==='quiet')field.focus({preventScroll:true})}schedule()},
    targets():Position[]{
      if(area.dataset.waking)return [[root.clientWidth*.4,root.clientHeight*.42]];
      return !['move','blank'].includes(state.phase)?empty.map(n=>centre(slot(n))):[centre(as),centre(state.phase==='blank'?pack:el('.mf-static:nth-child(9)'))]}
  };
}
