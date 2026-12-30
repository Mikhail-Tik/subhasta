import * as T from 'three';
import type { Beat } from './playScore';
import type { Stage } from './playStage';
import type { catcher } from './catch';
import { FIRST } from './elements';

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Point=[number,number];
export function hints(root:HTMLElement,stage:Stage,hand:ReturnType<typeof catcher>){
  const layer=document.createElement('div');
  layer.className='mp-act';
  layer.innerHTML=`<div class="mp-date">Петербург · 1869</div>
    <div class="mp-legend" hidden><b>Легенда.</b> О сне рассказал Иностранцев через полвека, сам Менделеев о нём не писал.</div>
    <svg xmlns="http://www.w3.org/2000/svg" class="mp-track" hidden aria-hidden="true">
    <path class="mp-run"/><path class="mp-tip"/><circle class="mp-goal"/>
    <path class="mp-icon" d="M-6 9 L-14 -1 C-16 -4 -14 -7 -11 -5 L-6 -2 L-6 -14 A2.6 2.6 0 0 1 -1 -14 L-1 -6 Q0 -9 3 -6 Q5 -8 8 -5 Q11 -6 12 -2 L12 3 L8 10 L8 13 L-5 13 Z"/></svg>
    <div class="mp-hint" hidden></div><div class="mp-say" aria-live="polite"></div>`;
  root.append(layer);
  const el=(s:string)=>layer.querySelector<HTMLElement>('.mp-'+s)!;
  const line=el('say'),legend=el('legend'),hint=el('hint'),track=el('track');
  let targets:Point[]=[];
  const project=(point:T.Vector3):Point=>{
    const a=point.clone().project(stage.camera);
    return [(1+a.x)*root.clientWidth*.5,(1-a.y)*root.clientHeight*.5];
  };
  function guide(from:Point,to:Point,label:string,time:number){
    const [x,y]=from,[a,b]=to,w=root.clientWidth,h=root.clientHeight;
    const r=Math.min(w,h)*.046;
    const z=Math.min(1.9,Math.max(.9,h/680));
    const theta=Math.atan2(y-b,x-a),dx=Math.cos(theta),dy=Math.sin(theta);
    const X=a+(r+8)*dx,Y=b+(r+8)*dy;
    track.removeAttribute('hidden');hint.hidden=false;
    el('run').setAttribute('d',`M${x} ${y} L${X} ${Y}`);
    el('tip').setAttribute('d',`M${X+(dx*12-dy*6)*z} ${Y+(dy*12+dx*6)*z} L${X} ${Y} L${X+(dx*12+dy*6)*z} ${Y+(dy*12-dx*6)*z}`);
    el('goal').setAttribute('cx',String(a));el('goal').setAttribute('cy',String(b));
    el('goal').setAttribute('r',String(r*(1+.07*Math.sin(time*4))));
    const u=.22*(1-Math.cos(3.7*time));
    el('icon').setAttribute('transform',`translate(${x+(X-x)*u} ${y+(Y-y)*u}) scale(${z})`);
    if(hint.textContent!==label)hint.textContent=label;
    hint.style.left=`${Math.max(.23*w,Math.min(.77*w,(x+a)/2))}px`;
    hint.style.top=`${Math.min(.752*h,Math.max(y,b)+r+42*z)}px`;
  }
  return {
    layer, project, targets:()=>targets,
    draw(s:Beat,started:boolean){
      const p=s.phase,a=s.age,i=s.index,g=stage.world.things[s.sign];
      const first=p==='catch', water=p==='try'&&(i===0||i===7);
      const from=first?project(hand.palm):project(g.body.position.clone().add(v(0,.08,.07)));
      const to=first?project(v(-.38,.42,.195)):project(v(.02,.06,.10));
      targets=first?[project(hand.centre),from]:water?[from,to]:[from];
      const ask=(first||water)&&!started;
      if(ask)guide(from,to,first?'Подставь ладонь':'В воду — только крошку',a);
      else{hint.hidden=true;track.setAttribute('hidden','')}
      legend.hidden=!first;
      const e=FIRST[i];
      let message='';
      if(p==='land'&&a>.72&&a<2.6)message='Какой лёгкий!';
      if(p==='try'&&water)message='Такие опыты проводит только учитель.';
      if(p==='show'&&a>.62)message=i===0?'Литий плавает на воде и тихо шипит.':e.name+' '+e.does+'.';
      if(line.textContent!==message)line.textContent=message;
    }
  };
}
