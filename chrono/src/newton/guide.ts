import { moments, questions, type Place } from './questions';
import { clamp } from '../core/math';

export type Pin={label:string;x:number;y:number};
export const pin=(label:string,el:Element)=>{
  const box=el.getBoundingClientRect();
  return {label,x:box.left+box.width/2,y:box.top+box.height/2};
};
export type View={place:Place;pins:Pin[];moment?:keyof typeof moments};
export function guide(root:HTMLElement,read:()=>View){
  const panel=document.createElement('dialog');
  panel.className='phy-guide';panel.setAttribute('aria-label','Что я вижу');
  root.append(panel);
  panel.innerHTML=`<svg aria-hidden="true"></svg>
    <article>
      <button type="button" aria-label="Закрыть подсказку" autofocus>×</button>
      <small>Что я вижу</small><h2></h2><div></div>
      <details><summary>Почему так?</summary><p></p></details>
      <details><summary>На уроке</summary><p></p></details>
      <details><summary>На экзамене</summary><p></p><details><summary>Сверить ответ</summary><p></p></details></details>
      <details><summary>Источник</summary><p></p></details>
    </article>`;
  const card=panel.querySelector('article')!,svg=panel.querySelector('svg')!;
  const close=()=>panel.close();
  panel.querySelector('button')!.onclick=close;
  panel.onclick=e=>{if(e.target===panel)close();};
  function locate(){
    if(!panel.open)return;
    const {pins,place}=read(),w=innerWidth,h=innerHeight;
    const seen=pins.filter(p=>p.x>1&&p.y>1&&p.x<w-1&&p.y<h-1);
    const margin=Math.min(w*.028,33);
    const width=card.offsetWidth,height=card.offsetHeight;
    const centre=place==='compare'&&w>780;
    let best=-Infinity;
    for(const left of centre?[(w-width)*.5]:[margin,w-width-margin])for(const top of [margin,h-height-margin]){
      const cost=seen.reduce((score,p)=>{
        const d=Math.hypot(p.x-clamp(p.x,left,left+width),p.y-clamp(p.y,top,top+height));
        return score+(d<30?-1000:Math.min(300,d));
      },0);
      if(cost>best){best=cost;card.style.left=left+'px';card.style.top=top+'px';}
    }
    const b=card.getBoundingClientRect(),scale=clamp(w/1060,.83,1.5);
    const labels:{x:number;y:number}[]=[];
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.innerHTML=`<defs><marker id="phy-arrow" refX="6" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 1L7 4L0 7" fill="none" stroke="#ffe1a3" stroke-width="1.4"/></marker></defs>`;
    for(const p of seen){
      const size=(p.label.length*8.2+26)*scale;
      const atRight=centre?p.x<w/2:b.x>w*.4;
      let x=p.x+(atRight?-1:1)*(size*.5+54*scale),y=p.y+(p.y<h*.48?66:-67)*scale;
      if(x+size/2>w-4 || x-size/2<4)x=p.x+(atRight?1:-1)*(size*.5+47*scale);
      x=clamp(x,5+size*.5,w-5-size*.5);y=clamp(y,28,h-28);
      if(!centre&&x>b.left-size*.51&&x<b.right+size*.51&&y>b.top-22&&y<b.bottom+22)y=b.top>h*.23?b.top-41:b.bottom+41;
      for(const q of labels)if(Math.abs(q.x-x)<size&&Math.abs(q.y-y)<36*scale)y+=y<h/2?54*scale:-54*scale;
      if(y>h-14||y<14)y=clamp(p.y+(p.y<h/2?1:-1)*62,22,h-22);
      labels.push({x,y});
      const length=Math.max(1,Math.hypot(p.x-x,p.y-y)),u=Math.max(.18,1-15*scale/length);
      svg.insertAdjacentHTML('beforeend',`<g>
        <path d="M${x} ${y} L${x+(p.x-x)*u} ${y+(p.y-y)*u}" marker-end="url(#phy-arrow)" stroke="#ffe1a3" stroke-width="2" />
        <rect x="${x-size/2}" y="${y-15*scale}" width="${size}" height="${30*scale}" rx="${15*scale}" fill="#101622" fill-opacity=".92" stroke="#ffdf9277"/>
        <text x="${x}" y="${y+5*scale}" text-anchor="middle" fill="#ffeac1" font-size="${15*scale}">${p.label}</text></g>`);
    }
  }
  new ResizeObserver(locate).observe(card);
  addEventListener('resize',locate);
  function open(){
    const {place,moment}=read(),q=questions[place];
    const lines=moment?moments[moment]:q.lines;
    for(const d of panel.querySelectorAll('details'))d.open=false;
    panel.querySelector('h2')!.textContent=q.question;
    panel.querySelector('div')!.innerHTML=lines.map(l=>'<p>'+l+'</p>').join('');
    const notes=[q.why,q.grade+' класс · '+q.lesson,q.exam,q.answer().toLocaleString('ru-RU',{maximumFractionDigits:q.digits})+' '+q.unit,q.source];
    panel.querySelectorAll('details > p').forEach((p,i)=>p.textContent=notes[i]);
    panel.showModal();card.scrollTop=0;locate();
  }
  return {open,panel};
}
