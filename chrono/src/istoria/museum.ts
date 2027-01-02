import {instrument} from './year';
import {bind,esc,get,icon,sheet} from './ui';
import type {Exhibit} from './model';
import type {View} from './art';

const stills=import.meta.glob<string>('./img/*.webp',{query:'?url',import:'default',eager:true});
export const poster=(kind:Exhibit)=>stills['./img/'+kind+'.webp'];
export function cabinet(kind:Exhibit,full=false){
 const name=instrument[kind].name;
 return `<figure class="hi-show${full?' hi-open':''}" data-kind="${kind}">
 <div class="hi-plinth">${poster(kind)?`<img class="hi-poster" src="${poster(kind)}" alt="Реконструкция. ${name}">`:''}
 <canvas role="img" tabindex="0" aria-label="${name}. Поверни стрелками, приблизь клавишей плюс."></canvas></div>
 <figcaption><button data-inspect>${icon('expand')} Осмотреть</button><span class="hi-turn">${icon('drag')} Потяни, чтобы повернуть</span>
 <span class="hi-lenses">${(['minus','plus','rotate'] as const).map((k,i)=>`<button data-zoom="${k}" aria-label="${['Отдалить','Приблизить','Исходный ракурс'][i]}">${icon(k)}</button>`).join('')}</span></figcaption>
 <div class="hi-inspection" hidden><button class="hi-small" data-fold>${icon('back')} Вернуться</button><div><span class="hi-eye">Реконструкция</span><h2>${name}</h2></div><button class="hi-small" data-info>О вещи</button></div>
 <div class="hi-stages" hidden>${instrument[kind].scenes.map((s,i)=>`<button data-phase="${i}"><b>${i+1}</b><span>${esc(s)}</span></button>`).join('')}</div>
 <span class="hi-curtain" aria-live="polite"></span></figure>`;
}
export function display(host:HTMLElement,kind:Exhibit,initial=3,full=false){
 const el=get(host,'.hi-show'),canvas=get<HTMLCanvasElement>(el,'canvas'),status=get(el,'.hi-curtain');
 let view:View|undefined,stopped=false,phase=initial,remember=phase,inspection=full;
 const touch=new Map<number,[number,number]>();
 const inspect=get(el,'[data-inspect]'),fold=get(el,'[data-fold]');
 const fallback=()=>{
   el.classList.add('hi-flat');
   status.textContent=poster(kind)?'Иллюстрация · 3D недоступно':'3D недоступно · задания работают';
   inspect.innerHTML='О предмете';inspect.onclick=info;
 };
 const info=()=>{const data=instrument[kind];sheet(data.name,`<p class="hi-eye">Реконструкция</p><p>${esc(data.look)}</p><ol>${data.scenes.map(n=>`<li>${esc(n)}</li>`).join('')}</ol><small>${esc(data.proof)}</small>`)};
 const select=(n:number)=>{
   phase=n;view?.phase(n);
   el.querySelectorAll<HTMLElement>('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.phase)===n)));
   el.dataset.phase=String(n);
 };
 const open=(on:boolean)=>{
   if(on)remember=phase;
   inspection=on;el.classList.toggle('hi-open',on);
   get(el,'.hi-inspection').hidden=get(el,'.hi-stages').hidden=!on;
   host.classList.toggle('hi-viewing',on);
   for(let node=el;node.parentElement&&node!==host.parentElement;node=node.parentElement){
     for(const e of node.parentElement.children)if(e instanceof HTMLElement&&e!==node)e.inert=on;
   }
   inspect.hidden=on;
   if(!on){select(remember);inspect.focus({preventScroll:true})}
   else{select(phase);fold.focus({preventScroll:true})}
 };
 const life=new AbortController();
 document.addEventListener('keydown',e=>{
   if(inspection&&e.key==='Escape'&&!document.querySelector('dialog[open]')) {e.preventDefault();open(false)}
 },{signal:life.signal});
 inspect.onclick=()=>open(true);fold.onclick=()=>open(false);
 bind(el,'[data-info]',info);
 bind(el,'[data-zoom]',b=>{if(b.dataset.zoom==='rotate')view?.reset();else view?.zoom(b.dataset.zoom==='plus'?1.17:1/1.17)});
 bind(el,'[data-phase]',b=>select(Number(b.dataset.phase)));
 const distance=()=>{
   const [a,b]=[...touch.values()];return a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):0;
 };
 canvas.onpointerdown=e=>{
  if(e.button!==0||touch.size>=2)return;
  canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);
 };
 canvas.onpointermove=e=>{
  const last=touch.get(e.pointerId);if(!last)return;
  const old=distance();
  touch.set(e.pointerId,[e.clientX,e.clientY]);
  if(touch.size===2){if(old>1)view?.zoom(distance()/old)}
  else view?.turn((e.clientX-last[0])*.011,(e.clientY-last[1])*.009);
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{touch.delete(e.pointerId)};
 canvas.onwheel=e=>{if(inspection||e.ctrlKey){e.preventDefault();view?.zoom(Math.exp(-Math.sign(e.deltaY)*.117))}};
 canvas.onkeydown=e=>{
   switch(e.key){
    case 'ArrowLeft':view?.turn(-.16,0);break;
    case 'ArrowRight':view?.turn(.16,0);break;
    case 'ArrowUp':view?.turn(0,.14);break;
    case 'ArrowDown':view?.turn(0,-.14);break;
    case '+':case '=':view?.zoom(1.15);break;
    case '-':view?.zoom(1/1.15);break;
    case 'Home':view?.reset();break;
    default:return;
   }
   e.preventDefault();
 };
 select(initial);
 if(full)open(true);
 void import('./art').then(({mount})=>{
  if(stopped||!el.isConnected)return;
  view=mount(canvas,kind,phase);
  el.classList.add('hi-ready');
 }).catch(err=>{if(!stopped){console.warn('Осмотр предмета',err);fallback()}});
 return {select,dispose(){
   stopped=true;life.abort();touch.clear();
   if(inspection)open(false);
   canvas.remove();view?.dispose();
 }};
}
