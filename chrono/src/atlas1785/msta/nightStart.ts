import {leaf} from './leaf'
import {warmMap} from './nightChart'
import {prepareNightGate} from './nightGate'
import {prepareNightPort} from './nightPort'
import {display} from './display'
import {riverSound} from './sound'
import {picture,advance,message} from './nightPicture'
import {print} from './chart'
import {library,notes,source,life} from './nightNotes'
import {initial,point,action,touch,tick,comparing,approaching,lastIncident,names,sailing} from './nightJourney'
import {clamp,fade} from './pilot'
import './deck.css'

const session='msta-1785-finish'
type Page=''|'see'|'guide'|'pause'
const clock=(t:number)=>Math.floor(t/60)+'∶'+String(Math.floor(t%60)).padStart(2,'0')
export function start(host:HTMLElement){
 host.classList.add('voyage')
 host.innerHTML=`<div class="mobile" aria-live="polite"></div>
 <button class="primary" hidden></button>
 <nav class="quick" aria-label="Управление">
   <div><button data-page="pause" aria-label="Пауза и повтор">Ⅱ <span>Пауза</span></button>
   <button data-back aria-label="Вернуть пять секунд">↶ 5 с</button></div>
   <div><button data-page="see">Что я вижу</button><button data-page="guide" aria-label="Справка и карта"><b>i</b></button></div>
 </nav>
 <svg aria-hidden="true"></svg><section class="pop" role="dialog" aria-modal="true" hidden></section>`
 const el=<T extends HTMLElement=HTMLElement>(q:string)=>host.querySelector<T>(q)!
 const mobile=el('.mobile'),nav=el('.quick'),next=el<HTMLButtonElement>('.primary'),pop=el('.pop'),arrows=host.querySelector('svg')!
 const fold=leaf(),draw=picture(),audio=riverSound(),keys=new Set<string>()
 let s=initial(1+Math.floor(Math.random()*120)),past=[structuredClone(s)],index=-1
 if(new URLSearchParams(location.search).has('resume'))try{
    const data=JSON.parse(sessionStorage.getItem(session)??'null')
    if(data?.s&&data.past?.length){s=data.s;past=data.past}
 }catch{/* Private storage can be unavailable. */}
 let still=0,opacity=1
 function reveal(){
   still=0
   nav.style.visibility=''
   if(!page)wake()
 }
 function controls(dt:number){
   still+=dt
   if(nav.querySelector(':focus-visible'))still=0
   const to=still<3?1:0
   opacity=clamp(opacity+dt*(to?6.4:-2.7))
   const alpha=String(fade(opacity))
   if(nav.style.opacity!==alpha)nav.style.opacity=alpha
   nav.style.visibility=opacity===0?'hidden':''
 }
 let preparing=0;let page:Page='',auto=false,idle=0,steering=0,holding=false,drag=false,origin=0,held=0,decay=0
 let muted=false,timer=0,from:HTMLElement|null=null
 const scale=()=>Math.min(innerWidth/1280,innerHeight/720)
 const screen=(x:number,y:number)=>[innerWidth/2+(x-640)*scale(),innerHeight/2+(y-360)*scale()]
 function release(){s.drawing=s.pouring=false;s.edit=-1;keys.clear();steering=decay=0;holding=drag=false}
 function manual(){
   auto=false;idle=s.answered=0;clearTimeout(timer)
   if(!page)wake()
 }
 function record(force=false){
   const end=past.at(-1)!
   if(force||s.stage!==end.stage||s.time-end.time>=.1)past.push(structuredClone(s))
 }
 function select(i:number){
   fold.reset()
   index=clamp(i,0,past.length-1);s=structuredClone(past[index])
   release();wake()
 }
 function resume(){
   if(index>=0){past.length=index+1;index=-1}
   page='';reveal();pop.hidden=true;arrows.replaceChildren();nav.hidden=false
   next.hidden=!advance(s);audio.quiet(false);manual()
   if(from?.isConnected&&from.matches(':focus-visible'))from.focus({preventScroll:true});else canvas.focus({preventScroll:true})
   from=null
 }
 function rewind(){
   let i=past.length-1
   while(i>0&&past[i].time>s.time-5)i--
   select(i);resume()
 }
 function primary(){
   if(page)return
   audio.wake();manual()
   if(s.stage===8){s=initial(s.p.seed+1);past=[structuredClone(s)];index=-1;release();resume();return}
   action(s);record(true)
 }
 function resize(){
   const [x,y]=screen(640,641)
   Object.assign(next.style,{width:360*scale()+'px',height:64*scale()+'px',left:x+'px',top:y+'px'})
   if(page==='see')leaders()
 }
 const down=(...codes:string[])=>+codes.some(k=>keys.has(k))
 function frame(dt:number){
   const horizontal=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')
   const vertical=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')
   if(holding||keys.size)idle=0
   else idle+=dt
   if(idle>=45)auto=true
   const speed=down('ShiftLeft','ShiftRight')?2.4:1
   const oar=sailing(s)
   const dx=oar?horizontal||-vertical||steering:horizontal
   const span=dt*speed,count=Math.max(1,Math.ceil(span*60-.0001))
   const before=s.stage
   for(let i=0;i<count;i++){
     tick(s,span/count,dx,vertical,auto)
     if(before!==s.stage){release();break}
   }
   if(!holding&&decay>0){decay-=dt;if(decay<=0)steering=0}
   record()
   const flow=s.stage===5?s.lift:s.stage===4&&s.age-(s.pours.at(-1)?.t??-10)<1?.71:0
   audio.update(s.p,sailing(s),flow,s.p.hit,s.p.pole,s.p.rumble)
 }
 const {canvas,wake}=display(host,(c,_dt,spare)=>{
   fold.show(c,s,()=>draw(c,s,spare,auto))
   if(s.stage>=2&&!preparing){preparing=1;warmMap();prepareNightGate()}
   if(s.stage>=3&&preparing===1){preparing=2;prepareNightPort()}
   const msg=message(s),button=advance(s)
   if(mobile.textContent!==msg){mobile.textContent=msg;canvas.setAttribute('aria-label',names[s.stage]+'. '+msg)}
   if(next.textContent!==button)next.textContent=button
   next.hidden=!!page||!button
   canvas.style.cursor=s.planning?'crosshair':s.stage===3?'pointer':s.stage===4?'crosshair':holding?'grabbing':'grab'
   canvas.dataset.stage=String(s.stage);canvas.dataset.planning=String(s.planning);canvas.dataset.mark=String(s.marks.length);canvas.dataset.seed=String(s.p.seed);canvas.dataset.t=s.time.toFixed(3)
   canvas.dataset.z=s.p.z.toFixed(3);canvas.dataset.x=s.p.x.toFixed(3)
   canvas.dataset.auto=String(auto);canvas.dataset.wet=String(s.p.wet)
   if(page)return false
   if(s.stage===8&&s.age>=10)return opacity>0&&still<4
   if((s.stage===4||s.planning)&&!auto&&!holding&&!keys.size&&s.age-s.changedAt>1.55&&opacity===0){
     clearTimeout(timer)
     timer=window.setTimeout(()=>{idle=45;wake()},(45-idle)*1000)
     return false
   }
   return true
 },(c,dt)=>{
   if(!page){controls(dt);if(s.stage!==8||s.age<10)frame(dt)}
   fold.before(c,s)
 })
 for(const name of ['pointermove','pointerdown','keydown','wheel','focusin'])window.addEventListener(name,reveal,{capture:true,passive:true})
 canvas.tabIndex=-1;resize()
 print.onload=()=>wake()
 function leaders(){
   if(page!=='see')return
   const b=pop.getBoundingClientRect(),right=pop.classList.contains('right'),low=innerWidth/innerHeight<=1.2
   let svg='<defs><marker id="pointer" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff3c6"/></marker></defs>'
   notes(s)[0].forEach(([x,y],i)=>{
     const [u,v]=screen(x,y)
     const m=el('[data-mark="'+i+'"]').getBoundingClientRect()
     const x0=low?b.left+b.width*(i+1)/4:right?b.left:b.right
     const y0=low?b.top:clamp(m.y+m.height/2,b.top+3,b.bottom-3)
     const a=Math.atan2(v-y0,u-x0)
     const dx=Math.cos(a),dy=Math.sin(a)
     svg+='<path d="M'+x0+' '+y0+' L'+(u-dx*19)+' '+(v-dy*19)+'" stroke="#fff3c6" stroke-width="2" marker-end="url(#pointer)"/><circle cx="'+u+'" cy="'+v+'" r="14" stroke="#ffe5a6" fill="#182c29"/><text x="'+u+'" y="'+(v+5)+'" fill="white" font-size="15" text-anchor="middle">'+(i+1)+'</text>'
   })
   arrows.innerHTML=svg
 }
 function show(kind:Page){
   if(!kind){resume();return}
   if(!page){from=document.activeElement as HTMLElement;record(true)}
   manual();page=kind;release();audio.quiet(true)
   nav.hidden=next.hidden=true;pop.hidden=false;arrows.replaceChildren()
   pop.className='pop'
   const close='<button data-close aria-label="Закрыть">×</button>'
   if(kind==='see'){
     const [marks,tryIt,detail]=notes(s)
     // The full terrain model and its limits remain in the reference book.
     const why=s.stage===4?'Вода бежит вниз от гребня. Здесь юг вверху. Рельеф современный, каналы не учтены.':detail
     pop.classList.add('sight')
     if(s.stage===3||s.stage===4&&s.x<449||(s.stage===6||s.stage===7)&&!s.planning&&comparing(s.p))pop.classList.add('right')
     pop.innerHTML=close+'<h2>Что я вижу</h2>'+marks.map(([, ,text],i)=>'<p class="mark" data-mark="'+i+'"><b>'+(i+1)+'</b>'+text+'</p>').join('')+'<p>'+tryIt+'</p><details><summary>Почему так</summary><p>'+why+'</p><small>'+source(s)+'</small></details>'
     const details=pop.querySelector('details')!
     details.ontoggle=()=>{
       if(page!=='see'||!details.isConnected)return
       if(details.open)pop.scrollTop=Math.min(pop.scrollHeight-pop.clientHeight,details.offsetTop)
       else pop.scrollTop=0
       leaders()
     }
   }else if(kind==='guide'){
     pop.innerHTML=close+library(s)
     for(const a of pop.querySelectorAll<HTMLAnchorElement>('[data-book]'))a.onclick=()=>{
       try{sessionStorage.setItem(session,JSON.stringify({s,past}))}catch{try{sessionStorage.setItem(session,JSON.stringify({s,past:[initial(),s]}))}catch{/* no storage */}}
     }
   }else{
     let links=''
     for(let i=0;i<past.length;i++)if(i===0||past[i-1].stage!==past[i].stage)links+='<button data-stop="'+i+'">'+past[i].stage+' · '+names[past[i].stage]+'</button>'
     let fork=-1;for(let i=1;i<past.length;i++)if(approaching(past[i])&&!approaching(past[i-1]))fork=i
     if(fork>=0)links+='<button data-stop="'+fork+'">Снова выбрать рукав</button>'
     const event=lastIncident(past)
     if(event)links+='<button data-stop="'+event.start+'">'+event.cause+' · '+clock(event.time)+'</button>'
     pop.innerHTML=close+'<h2>Пауза</h2><button data-go>Продолжить</button><button data-hush></button><a href="?all">Выйти</a><h3>Вернуться к моменту · <output></output></h3><input type="range" min="0" max="'+(past.length-1)+'" aria-label="Момент пути"><div>'+links+'</div><small>Перетащи ползунок и продолжи с выбранного места. Shift ускоряет ход.</small>'+(s.stage===8?'<p>'+life+'</p>':'')
     const range=el<HTMLInputElement>('input[type=range]')
     range.value=String(index<0?past.length-1:index)
     const at=()=>{el('.pop output').textContent=clock(s.time)+' · '+names[s.stage]}
     range.oninput=()=>{select(+range.value);at()}
     at()
     el('[data-go]').onclick=resume
     const hush=el('[data-hush]')
     const sound=()=>{hush.textContent=muted?'Включить звук':'Без звука'}
     sound();hush.onclick=()=>{muted=audio.mute();audio.quiet(true);sound()}
     for(const b of pop.querySelectorAll<HTMLButtonElement>('[data-stop]'))b.onclick=()=>{select(+b.dataset.stop!);resume()}
   }
   pop.scrollTop=0;pop.setAttribute('aria-label',el('.pop h2').textContent!)
   const closeButton=el('[data-close]');closeButton.onclick=resume;closeButton.focus({preventScroll:true})
   leaders()
 }
 pop.onscroll=leaders
 nav.onclick=e=>{
   const b=(e.target as HTMLElement).closest('button')
   if(!b)return
   audio.wake()
   if(b.dataset.page)show(b.dataset.page as Page)
   else rewind()
 }
 next.onclick=primary
 const coords=(e:PointerEvent)=>[640+(e.clientX-innerWidth/2)/scale(),360+(e.clientY-innerHeight/2)/scale()] as const
 canvas.onpointerdown=e=>{
   if(page){resume();return}
   if(e.button!==0||!e.isPrimary&&e.isTrusted)return
   const [x,y]=coords(e)
   audio.wake();manual();canvas.focus({preventScroll:true})
   if(advance(s)&&x>=460&&x<=820&&y>600&&y<683){primary();return}
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
   holding=true;origin=x
   if(sailing(s)){
     held=Math.abs(x-640)<88?0:clamp((x-640)/350,-1,1)
     steering=held

   }else if(s.planning||s.stage===3||s.stage===4||s.stage===5){
     drag=s.stage!==5||Math.abs(x-640)<230
     if(drag){s.pouring=s.stage===4;touch(s,x,y)}
   }
 }
 canvas.onpointermove=e=>{
   if(page||s.stage===8)return
   manual()
   const [x,y]=coords(e)
   if(sailing(s)){
     if(holding)steering=clamp(held+(x-origin)/252,-1,1)
   }else if(s.planning||s.stage===3||s.stage===4||s.stage===5){
     if(drag&&holding){
       touch(s,x,y,false)
     }else if(s.stage!==5)point(s,x,y)
   }
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{
   holding=drag=s.drawing=s.pouring=false;s.edit=-1
   decay=.15
 }
 canvas.onwheel=e=>{
   if(page)return
   e.preventDefault();manual()
   const k=e.deltaMode===1?16:1,dx=e.deltaX*k,dy=e.deltaY*k
   const d=Math.abs(dx)>Math.abs(dy)?dx:dy
   if(s.planning||s.stage===3||s.stage===4)point(s,s.x+(dx||dy)*1.5,s.y+(dx?dy:0))
   else if(s.stage===5){s.target=clamp(s.target-d/355);s.moved=true}
   else{steering=clamp(steering*.79+d*.039,-1,1);decay=.28}
 }
 window.addEventListener('pointermove',()=>{if(!page&&s.stage!==8&&(idle>0||auto))manual()})
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.code==='Escape'){e.preventDefault();if(!e.repeat)show(page?'':'pause');return}
   if(page){
     if(e.code==='Tab'){
       const all=Array.from(pop.querySelectorAll<HTMLElement>('button,a,input,summary')).filter(a=>a.offsetHeight)
       if(document.activeElement===all[e.shiftKey?0:all.length-1]){e.preventDefault();all[e.shiftKey?all.length-1:0].focus()}
     }
     return
   }
   if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible'))return
   manual()
   if(e.code==='KeyI'){show('guide');return}
   if(e.code==='KeyR'){rewind();return}
   if(!/^(Arrow(Up|Down|Left|Right)|Key[WASD]|Shift(Left|Right)|Space|Enter)$/.test(e.code))return
   if(e.code==='Enter'&&document.activeElement?.matches('button'))return
   e.preventDefault();audio.wake()
   if(['Space','Enter'].includes(e.code)){if(!e.repeat)primary()}
   else keys.add(e.code)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',release)
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{
   release();clearTimeout(timer);idle=0;auto=false;audio.quiet(document.hidden||!!page)
 })
}
