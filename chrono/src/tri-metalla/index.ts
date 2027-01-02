import { stage } from './stage';
import './style.css';

const svg=(d:string)=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
export async function trio(host:HTMLElement){
  const root=document.createElement('main'), ctrl=new AbortController();
  root.className='tri';host.replaceChildren(root);
  root.innerHTML=`<div class="tr-pane"></div>
  <header class="tr-top"><div><button class="tr-pause" aria-label="Пауза">${svg('M9 6v12M15 6v12')}</button><span>Реконструкция опыта</span></div>
  <div><button class="tr-sound">${svg('M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14')} Звук</button>
  <button class="tr-about">${svg('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11v6M12 7v.5')} Щелочные металлы</button></div></header>
  <h1 class="tr-ask">Какой самый бурный?</h1>
  <aside class="tr-col">${['Li','Na','K','Rb','Cs'].map((s,i)=>`<button class="tr-cell ${i<3?'tr-warm':'tr-dim'}"><i>${[3,11,19,37,55][i]}</i><b>${s}</b></button>`).join('')}</aside>
  <div class="tr-note">Дома не повторяй: этот опыт делает учитель за защитным экраном.</div>`;
  const t=await stage(root,ctrl.signal,true);
  t.dishes.forEach(({score:s,foam,world},i)=>{
    s.lower=1;s.grab();s.release();
    for(let j=0;j<[110,65,39][i];j++){
      for(let n=0;n<3;n++)s.step(1/90,world);
      world.pool.step(1/30); foam.step(1/30,(x,y)=>world.pool.height(x,y));
    }
  });
  t.draw(4.1);
  Object.assign(window,{__trio:t});
}
