import * as T from 'three';
import { ease } from './hours';
import { across, choices, last, showing, writing, type Beat } from './playScore';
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
function setHidden(el:Element,hidden:boolean){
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
      ${FIRST.slice(7).map(e=>`<div class="mp-gap"><small>${e.sign} ${mass(e)}</small></div>`).join('')}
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
  // Run fades on the same clock as the hand. Stopping the lesson freezes
  // the label at exactly the same point, including during a drag or replay.
  const fades=new Map([rack,token,track,hint,legend,proof,value,line].map(node=>[node,{level:0,show:false}]));
  const hide=(el:Element,hidden:boolean)=>{
    const fade=fades.get(el as HTMLElement);
    if(fade)fade.show=!hidden;
    else setHidden(el,hidden);
  };
  let previous=-1;
  function captions(s:Beat,next:string){
    const dt=previous<0?1:Math.max(0,s.clock-previous);
    previous=s.clock;
    for(const [node,f] of fades){
      if(node===line){
        if(f.level===0)write(line,next);
        f.show=!!next&&line.textContent===next;
      }
      f.level=Math.max(0,Math.min(1,f.level+dt*(f.show?5.5:-7)));
      setHidden(node,f.level===0);
      node.style.opacity=String(ease(0,1,f.level));
    }
  }
  let targets:Point[]=[],lower:Point[]=[];
  function columns(y:number):Point[]{
    return targets.slice(1).map(([x,t],i)=>{
      const [u,b]=lower[i];
      const f=b===t?0:Math.min(1,Math.max(0,(y-t)/(b-t)));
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
    const u=label.includes('крошку')?.015*(1-Math.cos(3.7*time)):.185+.18*(1-Math.cos(3.7*time));
    icon.setAttribute('transform',`translate(${x+(X-x)*u} ${y+(Y-y)*u}) scale(${z})`);
    hint.classList.remove('mp-key');
    write(hint,label);
    const half=hint.offsetWidth/2+10;
    const inside=(u:number)=>Math.max(half,Math.min(w-half,u));
    const bottle=label.includes('лучинку')||label.includes('ткань');
    place(hint,bottle&&w>h?[w*.292,b+.05*h]:[inside(Math.max(.23*w,Math.min(.77*w,(x+a)/2))),Math.min(.756*h,Math.max(y,b)+r+44*z)]);
  }
  function family(s:Beat,t:Touch,started:boolean){
    const h=root.clientHeight,w=root.clientWidth;
    const e=FIRST[s.index],na=s.index===7;
    const filled=occupied(s.order,s.index);
    const complete=s.phase==='pair';
    if(complete)filled.push(s.index-7);
    const centers=FIRST.slice(0,7).map(e=>project(stage.world.things[e.sign].at));
    const x=centers[0][0]+(centers[6][0]-centers[0][0])*t.row/6;
    const source:Point=project(stage.world.things[s.sign].body.position);
    targets=[source,...centers];
    lower=na?centers:lab.home.slice(7).map(project);
    const pick=s.sinceError<1.65&&s.error>=0?s.error:s.hover;
    for(const [i,slot] of slots.entries()){
      const row=FIRST[i];
      const [sx,sy]=centers[i];
      place(slot,[sx,sy-h*.154]);

      write(slot.children[1] as HTMLElement,na?row.name:mass(row));
      hide(slot.children[2],na);
      hide(gaps[i],na);
      hide(gaps[i].children[0],!filled.includes(i));
      place(gaps[i],lower[i]);
      gaps[i].classList.toggle('mp-empty',!filled.includes(i));
      gaps[i].classList.toggle('mp-selected',i===pick&&!filled.includes(i));
      const distance=Math.abs(source[0]-lower[i][0]);
      const above=(lower[i][1]+.085*h-source[1])/h;
      const cover=complete?0:(1-ease(.048,.128,distance/w))*ease(-.043,.02,above);
      (gaps[i].children[0] as HTMLElement).style.opacity=String(1-cover);

      slot.classList.toggle('mp-picked',pick===i);
      slot.classList.toggle('mp-tried',s.sinceError<1.65&&s.error===i);
    }
    const at:Point=na?[w*.22,h*.827]:[w*.241,h*.856];
    place(token,at);
    write(token.children[0] as HTMLElement,symbol(e));
    write(token.children[1] as HTMLElement,'');
    hide(old,pick<0||!na);hide(fresh,pick<0||!na);
    if(na&&pick>=0){
      const [a,b]=centers[pick],mid=(b+source[1])/2;
      const split=(s.sinceError<1.65?.035:.007)*h;
      old.setAttribute('d',`M${a} ${b+.034*h} Q${a} ${mid} ${(a+x)/2} ${mid-split}`);
      fresh.setAttribute('d',`M${x} ${source[1]} Q${x} ${mid} ${(a+x)/2} ${mid+split}`);
      old.classList.toggle('mp-faint',s.sinceError<1.65);
    }
    hide(token,complete||s.sinceError<5);
    hide(track,true);hide(hint,complete||started||s.sinceError<5);
    if(!started&&s.sinceError>=5){
      hint.classList.add('mp-key');
      write(hint,na?'Кто ещё шипел на воде?\nПеретащи натрий к паре.':'Золотая черта — атом хлора.\nГолубая — атом водорода.');
      place(hint,[Math.min(w*.788,w-hint.offsetWidth/2-8),h*.858]);
    }
  }
  // One count from the handbook, unlocked by the observation. The
  // notches stay beside the hand through a mistake, never on the label.
  function evidence(s:Beat){
    const {index:i,phase:p,age:a}=s,e=FIRST[i];
    const w=root.clientWidth,h=root.clientHeight;
    const sample=project(stage.world.things[e.sign].body.position);
    const rise=i>=8?across(s):0;
    const x=(1-rise)*Math.max(.108*w,Math.min(.892*w,sample[0]))+rise*.241*w;
    const recording=i>=8&&(p==='try'||p==='show');
    hide(value,!recording);
    if(recording){
      write(value,symbol(e));
      place(value,[x,h*(.826+.03*rise)]);
    }
    const start=i>=8?showing[i]-1.52:writing(i)+.3;
    const ok=i!==7&&(p==='show'&&a>=start||p==='predict'&&s.sinceError>=5);
    hide(proof,!ok);
    if(!ok)return;
    const react=s.sinceError<.85?Math.sin(21*s.sinceError)*(1-s.sinceError/.85):0;
    const sign=e.hydride?1:-1;
    const off=i>=8?.106:i===6?.243:.153;

    proof.classList.toggle('mp-gold',!e.hydride);
    for(let k=0;k<proof.children.length;k++)hide(proof.children[k],k>=e.atomicity);
    // The notches stand clear of the letters, however large these are.
    const clear=i>=8?Math.max(off*w,(Math.max(value.offsetWidth,token.offsetWidth)+proof.offsetWidth)/2+7):off*w;
    place(proof,[x+sign*(clear+.009*react*w),(i>=8?.826+.03*rise:.627)*h]);
  }
  return {
    layer, project,columns,targets:()=>targets,
    reset(){
      previous=-1;
      for(const f of fades.values()){f.level=0;f.show=false}
    },
    draw(s:Beat,t:Touch,started:boolean){
      const p=s.phase,a=s.age,i=s.index,g=stage.world.things[s.sign];
      const first=p==='catch',investigate=p==='try';
      const settled=p==='pair'&&last(s)&&a>1.76;
      hide(rack,!choices(p)&&!settled);
      if(choices(p)||settled)family(s,t,settled||started);
      else if(first||investigate){
        const from=first?project(hand.palm):project(lab.start);
        const to=first?project(v(-.38,.42,.195)):project(lab.end);
        targets=first?[project(hand.centre),from]:[from,to];
        if(i===10)targets.push(project(stage.world.things.C.body.position));
        if(!started)guide(from,to,first?'Подставь ладонь':instruction[i],a);
        else{hide(hint,true);hide(track,true)}
      }else{
        const here=g.body.position.clone().add(v(0,.106,.04));
        if(!g.body.visible||here.y>1.07)here.copy(g.at);
        targets=[project(here)];
        if(p==='leave'){
          const next=s.order[s.order.indexOf(i)+1];
          if(next!==undefined){
            const incoming=stage.world.things[FIRST[next].sign].body;
            if(incoming.visible)targets.push(project(here.copy(incoming.position).add(v(0,.10,.02))));
          }
        }
        if(p==='show'&&(i===0||i===7))targets.push(project(v(.02,.06,.1)));
        if(p==='pair')targets.push(project(stage.world.things[FIRST[i-7].sign].at));
        hide(hint,true);hide(track,true);
      }
      evidence(s);
      hide(legend,!first);
      const placing=choices(p);
      // The upper end of the sleeve follows the drag. Leave a free lane
      // for the hand, with the explanation on the opposite side.
      const quiet=placing&&s.sinceError>=5;
      const error=placing&&s.sinceError<5;
      line.classList.toggle('mp-reply',error);
      if(error)line.style.left=(s.error<2.85?'57%':'3%');
      else line.style.removeProperty('left');
      captions(s,quiet?'':speech(s));
    }
  };
}
