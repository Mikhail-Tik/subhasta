import { byRail, quiet, type Item, type Walk } from './walk';
import { labels } from './pockets';
import archive from '../../../briefs/moscow-1993/istochniki.md?raw';

export const el=(id:string)=>document.getElementById(id)!;
export const about=document.querySelector('dialog')!;
export const footer=document.querySelector('footer')!;
export const canvas=document.querySelector('canvas')!;
const button=(id:string)=>el(id) as HTMLButtonElement;
export const play=button('play'),silent=button('silent'),single=button('single');
const say=(id:string,text:string)=>{if(el(id).textContent!==text)el(id).textContent=text;};

function records(){
  say('archive',archive);
  const lines=archive.split('## Сколько людей погибло')[1].split('## Утро')[0].split('\n');
  const dl=document.querySelector('dl')!;
  for(const line of lines.filter(l=>l.startsWith('|')).slice(2)){
    const [,n,method,source]=line.split('|');
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),ref=document.createElement('small');
    dt.textContent=n;dd.textContent=method;ref.textContent=source.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'');
    dd.appendChild(ref);row.append(dt,dd);dl.appendChild(row);
  }
}
records();
export function end(w:Walk,immediate=false){
  footer.hidden=el('controls').hidden=el('mark').hidden=el('caption').hidden=true;
  say('memory','Из реконструкции · '+w.ending);
  el('ending').hidden=false;
  el('counts').hidden=!immediate;
  el('show').hidden=single.hidden=true;
  if(!immediate)setTimeout(()=>el('counts').hidden=false,3800);
}
function hide(node:HTMLElement,value:boolean){
  if(node.hidden!==value)node.hidden=value;
}
export function captions(w?:Walk,silent=false){
  const live=!!w;
  hide(footer,live);
  hide(el('mark'),!live);
  hide(el('controls'),!w||w.time<7.75||w.last);
  hide(el('caption'),!w?.words);
  if(!w)return;
  if(w.words){
    say('speaker',w.title+(w.speaker>=3?' · составленная реплика':''));
    say('words',w.words);
  }
  const near=byRail(w.u,w.v),item=w.nearby;
  hide(el('nearby'),!item&&!w.canOffer);
  if(item||w.canOffer)say('nearby',w.canOffer?'F · предложить на дорогу':['','E · приёмник','E · газета','E · листовка'][item]);
  say('things',w.item?'Убрать':el('inventory').hidden?'Вещи':'Закрыть');
  hide(el('brace'),!near||!!w.item);
  hide(el('duck'),!!w.item);
  say('hint',w.item?labels[w.item]:near?'Пробел · опереться':w.time<16?'WASD · идти     C · пригнуться     Мышь · оглядеться':
    silent?'Без звука':'');
}

export function controls(current:()=>Walk|undefined){
  const keys=new Set<string>();
  let pointer=-1,x=0,y=0,stick=-1,side=0,forward=0,sx=0,sy=0;
  const clear=()=>{pointer=stick=-1;side=forward=0;keys.clear();};
  const use=(n:Item)=>{
    current()?.take(n);
    el('inventory').hidden=true;
    canvas.focus();
  };
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-item]'))b.onclick=()=>use(Number(b.dataset.item) as Item);
  el('nearby').onclick=()=>{
    const w=current();
    if(w?.canOffer)w.offer();
    else if(w?.nearby)use(w.nearby);
    canvas.focus();
  };
  el('things').onclick=()=>{
    if(current()?.item)use(0);
    else el('inventory').hidden=!el('inventory').hidden;
  };
  el('help').onclick=el('about').onclick=()=>{clear();about.showModal();};
  el('notes').onclick=()=>{
    about.showModal();
    document.querySelector('details')!.open=true;
    el('archive').scrollIntoView();
  };
  for(const [id,key] of [['duck','KeyC'],['brace','Space']]){
    const hold=el(id);
    hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);keys.add(key);};
    hold.onlostpointercapture=()=>keys.delete(key);
  }
  window.addEventListener('blur',clear);
  window.addEventListener('keydown',e=>{
    const w=current();if(!w||about.open||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.target instanceof HTMLButtonElement && e.code==='Space')return;
    if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
    keys.add(e.code);
    if(e.repeat)return;
    if(/^Digit[1-4]$/.test(e.code))use(Number(e.code.at(-1)) as Item);
    else if(e.code==='KeyE')use(w.nearby);
    else if(e.code==='KeyF')w.offer();
    else if(e.code==='Escape')use(0);
    else if(e.code==='KeyI')el('things').click();
    else if(e.code==='KeyP')el('help').click();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  canvas.onwheel=e=>{const w=current();if(w?.item)w.zoom=Math.max(.8,Math.min(1.21,w.zoom-e.deltaY*.001));};
  canvas.onpointerdown=e=>{
    const w=current();if(!w)return;
    w.auto=false;
    canvas.setPointerCapture(e.pointerId);
    if(!w.item&&e.pointerType==='touch'&&e.clientX<innerWidth*.42){
      stick=e.pointerId;sx=e.clientX;sy=e.clientY;
    }else{pointer=e.pointerId;x=e.clientX;y=e.clientY;}
  };
  canvas.onpointermove=e=>{
    if(e.pointerId===pointer){
      current()?.look((x-e.clientX)*.0033,(y-e.clientY)*.0033);
      x=e.clientX;y=e.clientY;
    }else if(e.pointerId===stick){
      side=(e.clientX-sx)/52;forward=(sy-e.clientY)/52;
    }
  };
  canvas.onlostpointercapture=e=>{
    if(e.pointerId===pointer)pointer=-1;
    if(e.pointerId===stick){stick=-1;forward=side=0;}
  };
  const held=(k:string)=>Number(keys.has(k));
  return ()=>({...quiet,forward:held('KeyW')-held('KeyS')+forward,side:held('KeyD')-held('KeyA')+side,
    turn:held('ArrowLeft')-held('ArrowRight'),tilt:held('ArrowUp')-held('ArrowDown'),
    low:keys.has('KeyC'),lean:keys.has('Space')});
}
