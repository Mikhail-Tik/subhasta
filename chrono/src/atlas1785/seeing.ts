import * as T from 'three';
import { clamp } from './route';

export type Arrow={text:string,point:()=>number[]};
export type Page={title:string;lines:Arrow[];tryIt:string;why:string;source:string};
export function projected(v:T.Vector3,c:T.Camera){
 const q=v.clone().project(c);
 return [(q.x+1)*.5,(1-q.y)*.5,q.z];
}

// Keep this panel independent of the camera, simulation, selected instrument
// and audio graph. Arrows are projected afresh even if an object is moving.
export function seeing(host:HTMLElement,read:()=>Page){
 const bar=document.createElement('aside');
 bar.className='geo-see';
 bar.innerHTML=`<button class="see-toggle" aria-expanded="false">Что я вижу</button>
 <svg hidden aria-hidden="true"><defs><marker id="leaf-tip" orient="auto" markerWidth="8" markerHeight="8" refX="7" refY="4"><path fill="#ffdc87" d="M0 0L8 4L0 8L2 4Z"/></marker></defs></svg>
 <section hidden aria-label="Что я вижу"></section>`;
 host.append(bar);
 const panel=bar.querySelector('section')!,toggle=bar.querySelector('button')!,svg=bar.querySelector('svg')!;
 let notes:Arrow[]=[],paths:SVGPathElement[]=[],anchors:HTMLElement[]=[];
 const shown=()=>!panel.hidden;
 function close(){
   host.classList.remove('reading');panel.hidden=true;svg.setAttribute('hidden','');toggle.setAttribute('aria-expanded','false');
   toggle.hidden=false;host.querySelector('canvas')?.focus({preventScroll:true});
 }
 function draw(){
   if(!shown())return;
   const w=host.clientWidth,h=host.clientHeight,rect=panel.getBoundingClientRect();
   for(const [i,n] of notes.entries()){
     const [px,py,z]=n.point(),r=anchors[i].getBoundingClientRect();
     const x=clamp(px*w,9,w-9),y=clamp(py*h,9,h-9);
     const right=rect.right<w*.7;
     const x0=right?rect.right:rect.left,y0=r.top+r.height*.5;
     const behind=z!==undefined&&(z< -1||z>1);
     const hide=behind||px<0||px>1||py<0||py>1||(x>rect.left&&x<rect.right&&y>rect.top&&y<rect.bottom)||y0>=rect.bottom||y0<=rect.top;
     const mobile=w<645;
     const bottom=panel.classList.contains('lower')&&!mobile;
     const u=mobile||bottom?clamp(x,rect.left+12,rect.right-12):x0;
     const v=mobile||bottom?rect.top:y0;
     paths[i].setAttribute('d',hide?'':`M${u} ${v} Q${mobile?u:(x+u)/2} ${mobile?(v+y)/2:v} ${x} ${y}`);
   }
 }
 function open(){
   const page=read();notes=page.lines;
   host.classList.add('reading');panel.hidden=false;toggle.hidden=true;toggle.setAttribute('aria-expanded','true');
   svg.removeAttribute('hidden');svg.querySelectorAll('.leader').forEach(x=>x.remove());
   panel.innerHTML=`<button aria-label="Закрыть вкладку">×</button><small>Что я вижу</small><h3>${page.title}</h3>${notes.map(n=>'<p>'+n.text+'</p>').join('')}<b>${page.tryIt}</b><details><summary>Почему так</summary>${page.why}</details><details><summary>Источник</summary>${page.source}</details>`;
   panel.scrollTop=0;panel.querySelector('button')!.onclick=close;
   anchors=Array.from(panel.querySelectorAll('p'));
   paths=notes.map(()=>{
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('class','leader');path.setAttribute('marker-end','url(#leaf-tip)');svg.append(path);return path;
   });
   const avg=notes.reduce((a,n)=>a+n.point()[0],0)/notes.length;
   const spread=notes.map(n=>n.point()[0]);
   panel.classList.toggle('lower',Math.min(...spread)<.26&&Math.max(...spread)>.74&&notes.length===3&&notes[2].point()[1]>.78);
   panel.classList.toggle('left',avg>.53);
   panel.querySelector('button')!.focus({preventScroll:true});draw();
 }
 toggle.onclick=open;panel.onscroll=draw;
 window.addEventListener('keydown',e=>{
   if(shown()){
     if(e.key==='Escape'){close();e.preventDefault();}
     e.stopImmediatePropagation();
   }
 },true);
 return {draw,open,shown,close};
}
