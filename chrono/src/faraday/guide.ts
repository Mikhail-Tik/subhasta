import { sources } from '../../briefs/fizika-faradej/setka.json';
import type { Lesson, Mark } from './lesson';
import type { view } from './view';

// Three hit areas stay registered with the arc, including after rotation.
export function guide(root:HTMLElement, lesson:Lesson, display:Awaited<ReturnType<typeof view>>, start:()=>void) {
  const box=document.createElement('div');
  box.className='fa-guide';
  box.innerHTML='<div class="fa-cue" aria-live="polite"><small></small><h2></h2><button></button></div>';
  root.append(box);
  const h=box.querySelector('h2')!, hint=box.querySelector('small')!, act=box.querySelector('button')!;
  function wake(){ start(); display.wake(); }
  act.onclick=()=>{ lesson.action(); wake(); };
  const back=document.createElement('button');
  back.textContent='Вернуть магнит';
  back.className='fa-return';
  back.onclick=()=>{ lesson.returnMagnet(); wake(); };
  box.append(back);
  const marks=([-1,0,1] as Mark[]).map(sign=>{
    const b=document.createElement('button');
    b.className='fa-mark';
    b.setAttribute('aria-label','Поставить метку '+['слева','на нуле','справа'][sign+1]);
    b.onclick=()=>{ lesson.choose(sign); wake(); };
    box.append(b);
    return {b,sign};
  });
  const header=root.querySelector('header')!;
  const original=header.innerHTML;
  let prev='';
  return ()=>{
    const [title,help='',action='']=lesson.cue;
    const {lens:c,span}=display;
    const key=[title,help,action,lesson.mark,lesson.marking,c.tall,span.x,span.y].join('/');
    if(key===prev) return;
    prev=key;
    if(lesson.cranking!==(root.dataset.stage==='generator')){
      header.innerHTML=lesson.cranking
        ? '<a target="_blank" rel="noopener" href="'+sources.pixii.url+'">Ипполит Пикси · 1832</a><span>Принцип действия</span>'
        : original;
    }
    back.hidden=!lesson.cranking;
    root.dataset.stage=lesson.stage;
    h.textContent=title; hint.textContent=help;
    act.hidden=!action; act.textContent=action;
    for(const {b,sign} of marks){
      b.hidden=!lesson.marking && lesson.mark!==sign;
      b.disabled=!lesson.marking;
      b.setAttribute('aria-pressed',String(lesson.mark===sign));
      const a=c.zero+sign*1.04;
      const p=c.project(c.dial.x+48*Math.sin(a),c.dial.y+48*Math.cos(a),51);
      b.style.left=(50+p.x/span.x*100)+'%';
      b.style.top=(50+p.y/span.y*100)+'%';
    }
  };
}
