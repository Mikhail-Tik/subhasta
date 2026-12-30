import { hand, seedOf } from '../subjects/hand';
import '../subjects/subjects.css';
import { clamp } from '../core/math';
import { questions } from './questions';
import { fall } from './physics';
import { forceRatio, weaker } from './motion';
import { pin } from './guide';
import './sheet.css';

const ns='http://www.w3.org/2000/svg';
const names=['m₁m₂','r','r²'] as const;
const km=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:1});

/** The pupil's pen from subjects, supplemented with G, a pair of m's
 * and a two-storey fraction. One stroke at a time, including the indices. */
function law(animated:boolean){
  const svg=hand('F =',seedOf('сад · тетрадь'));
  svg.setAttribute('viewBox','-13 -29 450 203');
  svg.setAttribute('aria-label','F = G · m₁m₂ / r²');
  const add=(d:string,w=5.8)=>{
    const line=document.createElementNS(ns,'path');
    line.setAttribute('d',d);line.setAttribute('stroke-width',String(w));svg.append(line);return line;
  };
  add('M188 39 C176 10 142 37 139 74 Q134 115 176 94 L182 70 L164 70');
  add('M211 68 l.6 -1',9);
  const m=(x:number)=>{
    add('M'+x+' 9 l-5 39 q8 -38 24 -35 q9 1 0 34 q9 -37 24 -35 q8 1 0 33 l8 -1');
  };
  m(251);add('M305 48 L317 39 L313 68',4);
  m(337);add('M393 49 C396 33 415 34 407 48 L391 67 L409 66',4);
  add('M237 77 Q308 74 421 75',4);
  add('M310 104 L303 149 Q311 107 331 106');
  add('M339 97 C344 83 364 87 354 102 L338 117 L358 116',4);
  if(animated){
    const strokes=svg.querySelectorAll('path'),each=3150/strokes.length;
    const pen=document.createElementNS(ns,'g');
    pen.innerHTML='<path fill="#745333" stroke="none" d="M0 0L6 -24L112 -136L126 -122L22 -8Z"/><path fill="#efd79b" stroke="none" d="M0 0L6 -24L22 -8Z"/><path stroke="#2b3a63" stroke-width="3" d="M0 0l5 -6"/><path stroke="#ae8659" stroke-width="4" d="M18 -26L112 -126"/>';
    // Index finger behind the shaft, thumb in front. The cuff pivots at the
    // wrist while the pen changes direction between individual strokes.
    pen.insertAdjacentHTML('afterbegin',`
      <g stroke="#81492f" stroke-width="2.1" stroke-linejoin="round">
        <path fill="#c37f55" d="M28 -33 Q25 -58 51 -68 L99 -74 Q119 -79 151 -49 L206 -15 L162 62 L122 38 Q88 42 75 30 L49 23 Q35 19 40 10 L32 4 Q18 -4 28 -14Z"/>
        <path fill="#e2a272" d="M31 -20 C21 -34 27 -53 55 -64 Q76 -74 95 -70 L124 -57 L103 -29 L73 -41 L52 -34 Q39 -12 31 -20Z"/>
        <path fill="none" d="M45 -42 Q52 -47 57 -40 M27 -5 Q50 1 74 8 M41 12 Q50 7 71 18"/>
        <path fill="#334664" stroke="#243147" d="M154 -50 Q196 -22 239 7 L227 98 L134 45 Q163 8 154 -50Z"/>
        <path fill="#eee3cb" d="M147 -52 L159 -42 Q165 10 145 50 L132 44 Q153 6 147 -52Z"/>
      </g>`);
    pen.insertAdjacentHTML('beforeend',`
      <g stroke="#925335" stroke-width="2" stroke-linecap="round">
        <path fill="#e1a173" d="M123 -32 C104 -30 82 -20 63 -24 L37 -28 C23 -27 19 -12 32 -3 Q61 16 88 13 L110 16"/>
        <path fill="#efbe9b" d="M35 -23 Q49 -24 55 -17 L50 -7 Q37 -6 30 -15Z"/>
        <path fill="none" d="M78 -16 L75 -4 M82 -15 L80 -6"/>
      </g>`);
    svg.append(pen);
    const frames:Keyframe[]=[];
    strokes.forEach((p,i)=>{
      p.setAttribute('pathLength','1');p.style.strokeDasharray='1 2';
      p.animate([{strokeDashoffset:1.01,opacity:0},{opacity:1,offset:.07},{strokeDashoffset:0,opacity:1}],
        {duration:each*.88,delay:i*each,fill:'both'});
      const mat=p.transform.baseVal.consolidate()?.matrix;
      for(let j=0;j<=20;j++){
        const point=p.getPointAtLength(p.getTotalLength()*j/20);
        const q=mat?point.matrixTransform(mat):point;
        frames.push({transform:'translate('+q.x+'px,'+q.y+'px) rotate('+(Math.sin((i+j/20)*1.42)*3.2)+'deg)',offset:(i+.88*j/20)/strokes.length,opacity:1});
      }
    });
    pen.style.opacity='0';frames.push({offset:1,opacity:0,transform:'translate(374px,108px)'});
    pen.animate(frames,{duration:3150,fill:'both'});
  }
  return svg;
}

export function notebook(showHelp:()=>void){
  const desk=document.createElement('dialog');
  desk.className='phy-desk';desk.setAttribute('aria-label','Тетрадь по физике');
  document.body.append(desk);
  desk.innerHTML=`<div class="sj-desk">
    <div class="sj-place">
    <article class="sj-paper sj-sheet">
      <header><span>Почему Луна не падает</span><span>9 класс · Физика</span></header>
      <div class="sj-seen">Вдвое дальше от центра — вчетверо слабее.</div>
      <div class="phy-puzzle">
        <div class="phy-formula">
          <span>F = G · </span>
          <div><button data-target="0" aria-label="В числитель">вверху</button><button data-target="1" aria-label="В знаменатель">внизу</button></div>
        </div>
        <div class="phy-tiles">${names.map((n,i)=>'<button draggable="true" data-piece="'+i+'">'+n+'</button>').join('')}</div>
        <p class="sj-says" aria-live="polite">Перенесите величины к дроби или нажмите сначала на величину, затем на её место.</p>
      </div>
      <div class="phy-law sj-line" hidden></div>
      <div class="sj-aside">m₁ и m₂ — массы. Яблоко тоже тянет Землю. Расстояние r измеряют между центрами. G — гравитационная постоянная.</div>
      <div class="phy-measure">
        <svg viewBox="0 0 480 92" role="img" aria-label="Радиус от центра и высота от поверхности">
          <circle cx="51" cy="45" r="42" fill="#a2b9b2" stroke="#3a606b" stroke-width="1.4"/>
          <path d="M51 45H93" stroke="#243f68" stroke-width="2"/><circle cx="51" cy="45" r="3" fill="#243f68"/>
          <text x="65" y="37">R</text><path class="phy-hline" d="M93 45H177" stroke="#9a4827" stroke-width="2"/>
          <text class="phy-hlabel" x="132" y="35">h</text><circle class="phy-body" cx="177" cy="45" r="5" fill="#9a4827"/>
          <text class="phy-rt" x="259" y="31">r = R + h</text>
          <text class="phy-ft" x="259" y="62"></text>
        </svg>
        <label>От центра <input type="range" min="1" max="4" step="0.1" value="2" aria-label="Расстояние от центра Земли в радиусах"><output>2R</output></label>
      </div>
      <div class="phy-drop"><button class="sj-plain" data-note="try">Проба на 1 с · сдвиг увеличен</button><span aria-live="polite"></span></div>
      <form class="sj-task" hidden>
        <div>${questions.page.exam}</div>
        <label class="sj-answer">h = <input type="text" inputmode="decimal" autocomplete="off" aria-label="Ответ в километрах"> км <button type="submit" class="sj-plain">Проверить</button></label>
        <p aria-live="polite" class="sj-says"></p>
      </form>
      <footer><span>ОГЭ · 6–7 &nbsp; ЕГЭ · 2 &nbsp; Авторская задача</span><button class="sj-plain" data-note="again">Собрать заново</button></footer>
    </article></div>
    <aside class="sj-book">
      <h2>Моя тетрадь</h2>
      <ol><li><button class="sj-small sj-paper" data-note="ink"><span>Почему Луна не падает</span><b>Собрать формулу</b></button></li></ol>
      <p>Ньютон писал об отношениях величин. Обозначение G появилось почти два века спустя.</p>
      <div><button class="sj-plain" data-note="help">Что я вижу</button><button class="sj-plain" data-note="close">К опыту</button></div>
    </aside>
  </div>`;
  const $=<E extends HTMLElement>(s:string)=>desk.querySelector<E>(s)!;
  const note=(key:string)=>$<HTMLButtonElement>('[data-note="'+key+'"]');
  const puzzle=$('.phy-puzzle'),formula=$('.phy-law'),form=$<HTMLFormElement>('form');
  const feedback=$('.phy-puzzle p'),answer=$('.sj-task p'),box=$<HTMLInputElement>('.sj-answer input');
  const tiles=Array.from(desk.querySelectorAll<HTMLButtonElement>('[data-piece]'));
  const slots=Array.from(desk.querySelectorAll<HTMLButtonElement>('[data-target]'));
  const slide=$<HTMLInputElement>('.phy-measure input');
  const state=[-1,-1];
  let picked=-1,recorded=false;
  const measure=()=>{
    const r=Number(slide.value),x=51+r*42;
    $('output').textContent=km(r)+'R';
    $('.phy-hline').setAttribute('d','M93 45H'+x);
    $('.phy-body').setAttribute('cx',String(x));
    $('.phy-hlabel').textContent=r>1.27?'h':'';
    $('.phy-hlabel').setAttribute('x',String((x+93)/2-4));
    $('.phy-rt').textContent='r = '+km(r)+'R   ·   h = '+km(r-1)+'R';
    $('.phy-ft').textContent='Сила от исходной   '+(forceRatio(r)*100).toLocaleString('ru-RU',{maximumFractionDigits:1})+' %';
  };
  const fallMsg=$('.phy-drop span');
  slide.oninput=()=>{measure();fallMsg.textContent='';};
  measure();
  note('try').onclick=()=>{
    const r=Number(slide.value),s=fall(1)*forceRatio(r);
    fallMsg.textContent='Падение за 1 с при '+km(r)+'R ≈ '+s.toLocaleString('ru-RU',{maximumFractionDigits:r<3?1:2})+' м';
    $('.phy-body').animate(Array.from({length:31},(_,i)=>({transform:'translateX('+(-39*forceRatio(r)*(i/30)**2)+'px)'})),{duration:1000});
  };
  const select=(i:number)=>{
    picked=i;tiles.forEach((tile,k)=>tile.setAttribute('aria-pressed',String(i===k)));
  };
  function write(){
    formula.hidden=form.hidden=false;puzzle.hidden=true;
    formula.replaceChildren(law(true));recorded=true;
    note('ink').querySelector('b')!.replaceChildren(law(false));
  }
  function place(row:number,which:number){
    if(which<0||which>2)return;
    if(state[1-row]===which)state[1-row]=-1;
    state[row]=which;
    slots.forEach((slot,i)=>slot.textContent=state[i]<0?(i?'внизу':'вверху'):names[state[i]]);
    select(-1);
    if(state.includes(-1)){feedback.textContent='Теперь заполните вторую часть дроби.';return;}
    if(state[0]===0&&state[1]===2){write();return;}
    const power=[0,1,2][state[0]]-[0,1,2][state[1]];
    const change=2**power;
    feedback.textContent='Если удвоить r, по этой догадке сила '+(change>=1?'вырастет в '+change:'уменьшится в '+1/change)+' раза. В опыте остаётся четверть. Попробуйте ещё раз.';
  }
  tiles.forEach((tile,i)=>{
    tile.onclick=()=>select(i);
    tile.ondragstart=e=>{select(i);e.dataTransfer?.setData('text/plain',String(i));};
    tile.onpointerdown=e=>{if(e.pointerType!=='mouse')select(i);};
    tile.onpointerup=e=>{
      if(e.pointerType==='mouse')return;
      const s=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');
      if(s)place(+(s as HTMLElement).dataset.target!,i);
    };
  });
  slots.forEach((slot,i)=>{
    slot.onclick=()=>place(i,picked);
    slot.ondragover=e=>e.preventDefault();
    slot.ondrop=e=>{e.preventDefault();place(i,picked);};
  });
  note('again').onclick=()=>{
    form.hidden=formula.hidden=true;puzzle.hidden=false;select(-1);state.fill(-1);
    slots[0].textContent='вверху';slots[1].textContent='внизу';
    feedback.textContent='Что поставить над чертой? Что под ней?';
  };
  note('ink').onclick=()=>{if(recorded)write();else tiles[0].focus();};
  form.onsubmit=e=>{
    e.preventDefault();
    const v=box.value.trim().replace(/\s/g,'').replace(',','.');
    const h=Number(v),R=6400;
    if(!v||!Number.isFinite(h)||h<0){answer.textContent='Укажите высоту в километрах.';return;}
    const ratio=1/forceRatio(1+h/R);
    slide.value=String(clamp(1+h/R,1,4));measure();fallMsg.textContent='';
    if(h===weaker(9,R))answer.textContent='Сошлось. Три радиуса от центра. Над поверхностью 3R − R = 2R = 12 800 км.';
    else if(h===3*R)answer.textContent='3R — расстояние от центра. При высоте 3R до центра уже 4R, сила в 16 раз меньше. Вычтите один радиус.';
    else answer.textContent='От центра получится '+km(h+R)+' км. Остаётся '+km(100/ratio)+' % исходной силы. Для одной девятой нужно 3R от центра.'+(h>3*R?' На рисунке шкала до 4R.':'');
  };
  note('help').onclick=showHelp;note('close').onclick=()=>desk.close();
  return {desk,open:()=>desk.showModal(),get written(){return !formula.hidden;},pins:()=>[
    pin('Формула',puzzle.hidden?formula:$('.phy-formula')),pin('Центр',$('.phy-measure circle')),pin('Тело',$('.phy-body'))]};
}
