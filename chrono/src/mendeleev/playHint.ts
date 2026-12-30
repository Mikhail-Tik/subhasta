import * as T from 'three';
import { ease } from './hours';
import { choices, showing, writing, type Beat } from './playScore';
import type { Stage } from './playStage';
import type { catcher } from './catch';
import type { trials, Touch } from './playTouch';
import { FIRST } from './elements';
import { occupied } from './puzzle';
import { instruction,mass,speech,symbol } from './playWords';

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
export type Point=[number,number];
const place=(el:HTMLElement,[x,y]:Point)=>{
  el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
};
function write(el:HTMLElement,t:string){if(el.textContent!==t)el.textContent=t}
function hide(el:Element,hidden:boolean){
  if(hidden!==el.hasAttribute('hidden'))el.toggleAttribute('hidden',hidden);
}

export function hints(root:HTMLElement,stage:Stage,hand:ReturnType<typeof catcher>,lab:ReturnType<typeof trials>){
  const layer=document.createElement('div');
  layer.className='mp-act';
  layer.innerHTML=`<div class="mp-date">Петербург · 1869</div>
    <div class="mp-legend" hidden><b>Легенда.</b> О сне рассказал Иностранцев через полвека, сам Менделеев о нём не писал.</div>
    <svg xmlns="http://www.w3.org/2000/svg" class="mp-track" hidden aria-hidden="true">
    <path class="mp-run"/><path class="mp-tip"/><circle class="mp-goal"/>
    <path class="mp-icon" d="M-6 9 L-14 -1 C-16 -4 -14 -7 -11 -5 L-6 -2 L-6 -14 A2.6 2.6 0 0 1 -1 -14 L-1 -6 Q0 -9 3 -6 Q5 -8 8 -5 Q11 -6 12 -2 L12 3 L8 10 L8 13 L-5 13 Z"/></svg>
    <div class="mp-rack" hidden>
      ${FIRST.slice(0,7).map(e=>`<div class="mp-slot"><span>${e.sign}</span><small>${e.name}</small><b class="mp-traits ${e.hydride?"mp-h":"mp-cl"}">${"<i></i>".repeat(e.atomicity)}</b></div>`).join('')}
      ${FIRST.slice(7).map(e=>`<div class="mp-gap"><small>${mass(e)}</small></div>`).join('')}
      <div class="mp-token"><span></span><small></small></div>
      <svg class="mp-match" xmlns="http://www.w3.org/2000/svg"><path class="mp-old"/><path class="mp-new"/></svg>
    </div>
    <div class="mp-evidence" hidden><i></i><i></i><i></i><i></i></div>
    <div class="mp-mass" hidden></div>
    <div class="mp-hint" hidden></div><div class="mp-say" aria-live="polite"></div>`;
  root.append(layer);
  const el=(s:string)=>layer.querySelector<HTMLElement>('.mp-'+s)!;
  const line=el('say'),legend=el('legend'),hint=el('hint'),track=el('track');
  const rack=el('rack'),token=el('token'),slots=[...layer.querySelectorAll<HTMLElement>('.mp-slot')];
  const gaps=[...layer.querySelectorAll<HTMLElement>('.mp-gap')];
  const old=el('old'),fresh=el('new'),icon=el('icon'),run=el('run'),tip=el('tip'),circle=el('goal');
  const proof=el('evidence'),value=el('mass');
  let targets:Point[]=[],lower:Point[]=[];
  function columns(y:number):Point[]{
    return targets.slice(1).map(([x,t],i)=>{
      const [u,b]=lower[i];
      const f=Math.min(1,Math.max(0,(y-t)/(b-t)));
      return [x+(u-x)*f,t+(b-t)*f];
    });
  }
  const temp=v(0,0,0);
  const project=(point:T.Vector3):Point=>{
    const a=temp.copy(point).project(stage.camera);
    return [(1+a.x)*root.clientWidth*.5,(1-a.y)*root.clientHeight*.5];
  };
  function guide(from:Point,to:Point,label:string,time:number){
    const [x,y]=from,[a,b]=to,w=root.clientWidth,h=root.clientHeight;
    const r=Math.min(w,h)*.041;
    const z=Math.min(1.8,Math.max(.68,h/760));
    const theta=Math.atan2(y-b,x-a),dx=Math.cos(theta),dy=Math.sin(theta);
    const X=a+(r+8)*dx,Y=b+(r+8)*dy;
    hide(track,false);hide(hint,false);
    run.setAttribute('d',`M${x} ${y} L${X} ${Y}`);
    tip.setAttribute('d',`M${X+(dx*12-dy*6)*z} ${Y+(dy*12+dx*6)*z} L${X} ${Y} L${X+(dx*12+dy*6)*z} ${Y+(dy*12-dx*6)*z}`);
    circle.setAttribute('cx',String(a));circle.setAttribute('cy',String(b));
    circle.setAttribute('r',String(r*(1+.07*Math.sin(time*4))));
    const u=label.includes('крошку')?.12+.058*(1-Math.cos(3.7*time)):.185+.18*(1-Math.cos(3.7*time));
    icon.setAttribute('transform',`translate(${x+(X-x)*u} ${y+(Y-y)*u}) scale(${z})`);
    write(hint,label);
    const bottle=label.includes('лучинку')||label.includes('ткань');
    place(hint,bottle&&w>h?[w*.292,b+.05*h]:[Math.max(.23*w,Math.min(.77*w,(x+a)/2)),Math.min(.756*h,Math.max(y,b)+r+44*z)]);
  }
  function family(s:Beat,t:Touch,started:boolean){
    const h=root.clientHeight,w=root.clientWidth;
    const e=FIRST[s.index],na=s.index===7;
    const filled=occupied(s.order,s.index);
    const scale=Math.min(w/1350,h/720);
    const centers=FIRST.slice(0,7).map(e=>project(stage.world.things[e.sign].at));
    const x=centers[0][0]+(centers[6][0]-centers[0][0])*t.row/6;
    const y=(na?.665:.744)*h;
    const source:Point=project(stage.world.things[s.sign].body.position);
    targets=[source,...centers];
    lower=na?centers:lab.home.slice(7).map(project);
    const pick=s.sinceError<1.65&&s.error>=0?s.error:s.hover;
    for(const [i,slot] of slots.entries()){
      const row=FIRST[i];
      const [sx,sy]=centers[i];
      place(slot,[sx,sy-h*.153]);

      write(slot.children[1] as HTMLElement,na?row.name:mass(row));
      hide(slot.children[2],na);
      hide(gaps[i],na);
      hide(gaps[i].children[0],!filled.includes(i));
      place(gaps[i],lower[i]);
      gaps[i].classList.toggle('mp-empty',!filled.includes(i));
      gaps[i].classList.toggle('mp-selected',i===pick);

      slot.classList.toggle('mp-picked',pick===i);
      slot.classList.toggle('mp-tried',s.sinceError<1.65&&s.error===i);
    }
    const at:Point=na?[source[0],source[1]+h*.113]:[source[0],h*.826];
    place(token,at);
    write(token.children[0] as HTMLElement,symbol(e));
    write(token.children[1] as HTMLElement,'');
    hide(old,pick<0||!na);hide(fresh,pick<0||!na);
    if(na&&pick>=0){
      const [a,b]=centers[pick],mid=.483*h;
      const lines=(n:number,top:boolean)=>{
        let path='';
        for(let j=0;j<n;j++){
          const dx=(j-(n-1)*.5)*Math.max(scale*9,4);
          const X=top?a:x,Y=top?b+h*.04:y-h*.091;
          path+=`M${X+dx} ${Y} Q${X+dx} ${mid} ${(a+x)/2+dx} ${mid+(top?-1:1)*h*(s.sinceError<1.65?.057:.009)}`;
        }
        return path;
      };
      old.setAttribute('d',lines(na?1:FIRST[pick].atomicity,true));
      fresh.setAttribute('d',lines(na?1:e.atomicity,false));
      old.classList.toggle('mp-faint',s.sinceError<1.65);
    }
    hide(track,true);hide(hint,started||s.sinceError<3);
    if(!started&&s.sinceError>=3){
      write(hint,na?'Перетащи натрий к паре':'Золотая черта — атом хлора · Голубая — водорода');
      place(hint,[w*.5,h*(na?.806:.48)]);
    }
  }
  // One count from the handbook, unlocked by the observation. The
  // notches stay beside the hand through a mistake, never on the label.
  function evidence(s:Beat){
    const {index:i,phase:p,age:a}=s,e=FIRST[i];
    const w=root.clientWidth,h=root.clientHeight;
    const sample=project(stage.world.things[e.sign].body.position);
    const x=Math.max(.108*w,Math.min(.892*w,sample[0]));
    const recording=i>=8&&(p==='try'||p==='show');
    hide(value,!recording);
    if(recording){
      write(value,symbol(e));
      place(value,[x,h*.826]);
    }
    const start=i>=8?showing[i]-1.52:writing(i)+.3;
    const ok=i!==7&&(p==='show'&&a>=start||p==='predict');
    hide(proof,!ok);
    if(!ok)return;
    const react=s.sinceError<.85?Math.sin(21*s.sinceError)*(1-s.sinceError/.85):0;
    const sign=e.hydride?1:-1;
    const off=i>=8?.088:.153;
    proof.style.opacity=String(p==='predict'?1:ease(start,start+.34,a));
    proof.classList.toggle('mp-blue',e.hydride);
    proof.classList.toggle('mp-gold',!e.hydride);
    for(let k=0;k<proof.children.length;k++)hide(proof.children[k],k>=e.atomicity);
    place(proof,[x+sign*(off+.009*react)*w,(i>=8?.742:.627)*h]);
  }
  return {
    layer, project,columns,targets:()=>targets,
    draw(s:Beat,t:Touch,started:boolean){
      const p=s.phase,a=s.age,i=s.index,g=stage.world.things[s.sign];
      const first=p==='catch',investigate=p==='try';
      hide(rack,!choices(p));
      if(choices(p))family(s,t,started);
      else if(first||investigate){
        const from=first?project(hand.palm):project(lab.start);
        const to=first?project(v(-.38,.42,.195)):project(lab.end);
        targets=first?[project(hand.centre),from]:[from,to];
        if(!started)guide(from,to,first?'Подставь ладонь':instruction[i],a);
        else{hide(hint,true);hide(track,true)}
      }else{
        const here=g.body.position.clone().add(v(0,.106,.04));
        if(!g.body.visible||here.y>1.07)here.copy(g.at);
        targets=[project(here)];
        if(p==='show'&&(i===0||i===7))targets.push(project(v(.02,.06,.1)));
        if(p==='pair')targets.push(project(stage.world.things[FIRST[i-7].sign].at));
        hide(hint,true);hide(track,true);
      }
      evidence(s);
      hide(legend,!first);
      write(line,speech(s));
    }
  };
}
