import type { Actions } from './article';
import { oxide } from './evidence';
import { chemical, correct, questions, withTables } from './questions';
import './writing.css';

// A light pencilled guide in page coordinates. Keep only the visitor's own strokes as ink.
const letters=[
  'M122 60 C122 13 55 30 37 95 C15 170 81 171 111 116 L84 117 L126 113 L113 155',
  'M201 96 C178 56 135 119 151 147 C169 172 202 112 206 86 C200 107 184 166 219 148',
  'M228 155 C241 129 264 144 249 162 L222 188 Q246 182 256 188',
  'M337 40 C277 26 246 155 309 157 C369 158 384 9 318 43',
  'M374 146 Q413 134 391 158 L378 165 C422 153 393 201 365 185'
];
type Point=[number,number];
type Sheet={ink:Point[][]; formula:string; book:boolean; values:string[]};
const key='chrono.gallij.sheet.2';
function read():Sheet {
  try{
    const saved=JSON.parse(localStorage.getItem(key)??'null');
    if(Array.isArray(saved?.ink)&&saved.ink.every((a:Point[])=>Array.isArray(a)&&a.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))&&
      typeof saved?.formula==='string' && Array.isArray(saved.values)&&saved.values.every((v:string)=>typeof v==='string'))return saved;
  }catch{ /* A private window may have disabled storage. */ }
  return {ink:[],formula:'',book:false,values:[]};
}
export function writing(el:HTMLElement,act:Pick<Actions,'play'>){
  const sheet=read();
  el.innerHTML=`<div class="ga-papers ga-deskbook">
    <article class="ga-leaf ga-worksheet">
      <div class="ga-sheet-cap">Химия &ensp; / &ensp; Лист опыта</div>
      <h2>Галлий</h2>
      <p>Оксид галлия(III) &emsp; Ga (+3) &ensp; O (−2)</p>
      <svg class="ga-nib" viewBox="0 0 438 222" role="img" aria-label="Поле для письма. Обведите формулу оксида галлия">
        <g fill="none" stroke="#5e719044" stroke-linecap="round" stroke-linejoin="round" stroke-width="6">
          ${letters.map(d=>`<path data-guide d="${d}"/>`).join('')}
        </g>
        <g class="ga-ink" fill="none" stroke="#183e6a" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.5"></g>
        <text x="219" y="138" text-anchor="middle" fill="#183e6a" font-size="102" font-style="italic"></text>
      </svg>
      <div class="ga-corrections">
        <button class="ga-undo">Убрать штрих</button>
        <button class="ga-keyboard">Клавиатура</button>
        <input hidden aria-label="Формула латиницей" spellcheck="false" autocomplete="off" maxlength="12" placeholder="Формула">
      </div>
      <button class="ga-bind">Лист в тетрадь →</button>
      <div class="ga-local"></div>
    </article>
    <article class="ga-leaf ga-journal">
      <div class="ga-sheet-cap">Химия &ensp; / &ensp; Задача в формате ОГЭ</div>
      <div class="ga-empty"><h2>Мои опыты</h2><p>Напишите формулу по бледным линиям и вложите лист в тетрадь.</p></div>
      <form autocomplete="off">
        <label class="ga-fraction">${questions.mass.ask}
          <span><input data-q="mass" inputmode="decimal" maxlength="8" aria-label="Доля галлия в процентах"> %</span>
        </label>
        <button type="submit">Проверить</button>
        <div class="ga-maths"></div>
        <button class="ga-step" type="button">Решение по шагам</button>
      </form>
    </article>
    <div class="ga-pencil" aria-hidden="true"></div>
  </div>
  <div class="ga-instruction" role="status"></div>`;
  const get=<T extends Element=HTMLElement>(s:string)=>el.querySelector<T>(s)!;
  const pad=get<SVGSVGElement>('.ga-nib'),ink=get<SVGGElement>('.ga-ink');
  const typed=get<HTMLInputElement>('.ga-corrections input'), bind=get<HTMLButtonElement>('.ga-bind');
  const form=get<HTMLFormElement>('form'),hint=get('.ga-instruction'),buttons=get('.ga-corrections');
  const input=get<HTMLInputElement>('[data-q=mass]');
  const samples=Array.from(pad.querySelectorAll<SVGPathElement>('[data-guide]'),path=>{
    const len=path.getTotalLength();
    return Array.from({length:36},(_,i)=>path.getPointAtLength(len*i/35));
  });
  const save=()=>{
    try{localStorage.setItem(key,JSON.stringify(sheet));}
    catch{get('.ga-local').textContent='Лист останется до закрытия страницы';}
  };
  function mark(points:Point[]){
    const path=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    ink.append(path);path.setAttribute('points',points.join(' '));return path;
  }
  sheet.ink.forEach(mark);
  function progress(){
    const points=sheet.ink.flat();
    const hits=samples.map(group=>group.filter(p=>points.some(([x,y])=>(p.x-x)**2+(p.y-y)**2<15**2)).length);
    const enough=hits.every(n=>n>=23);
    const ready=typed.hidden?enough:chemical(typed.value);
    get('svg text').textContent=!typed.hidden&&ready?oxide:'';
    get<SVGGElement>('svg g').style.visibility=ready?'hidden':'visible';
    ink.style.visibility=typed.hidden?'visible':'hidden';
    if(!sheet.book&&el.dataset.stage==='write')hint.textContent=ready?'Формула готова':typed.hidden?
      points.length?'Допишите выделенные знаки':'Обведите формулу рукой':'Введите формулу латиницей, индексы можно писать цифрами';
    samples.forEach((_,i)=>pad.querySelectorAll('[data-guide]')[i].setAttribute('stroke',hits[i]>=23?'transparent':'#5e719055'));
    return ready;
  }
  let stroke:Point[]|undefined, shape:SVGPolylineElement|undefined;
  const trace=(e:PointerEvent)=>{
    if(!stroke||!shape)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pad.getScreenCTM()!.inverse());
    const last=stroke[stroke.length-1];
    const x=Math.round(p.x),y=Math.round(p.y);
    if(x<0||x>438||y<0||y>222)return;
    const n=last?Math.ceil(Math.hypot(last[0]-x,last[1]-y)/5):1;
    for(let i=1;i<n;i++)stroke.push([Math.round(last[0]+(x-last[0])*i/n),Math.round(last[1]+(y-last[1])*i/n)]);
    if(n>0)stroke.push([x,y]);
    shape.setAttribute('points',stroke.join(' '));
  };
  pad.onpointerdown=e=>{
    if(sheet.book||!typed.hidden||!e.isPrimary)return;
    pad.setPointerCapture(e.pointerId);stroke=[];sheet.ink.push(stroke);shape=mark(stroke);trace(e);
    act.play(sheet.ink.length%2?'pen':'pen2');
  };
  pad.onpointermove=e=>{if(e.isPrimary)trace(e);};
  pad.onpointerup=pad.onpointercancel=e=>{
    if(!stroke||!e.isPrimary)return;
    trace(e);stroke=undefined;shape=undefined;progress();save();
  };
  get('.ga-undo').onclick=()=>{sheet.ink.pop();ink.lastElementChild?.remove();progress();save();};
  function type(on:boolean){
    get('.ga-undo').hidden=on;typed.hidden=!on;
    get('.ga-keyboard').textContent=on?'От руки':'Клавиатура';
    sheet.formula=on?typed.value:'';progress();
  }
  typed.value=sheet.formula;type(!!sheet.formula);
  typed.oninput=()=>{sheet.formula=typed.value;progress();save();};
  typed.onkeydown=e=>{if(e.key==='Enter')bind.click();};
  get('.ga-keyboard').onclick=()=>{type(!!typed.hidden);if(!typed.hidden)typed.focus();save();};
  const math=get('.ga-maths'),solution=get('.ga-step');
  const steps=[
    '1. Два атома Ga дают 2 × 70 = 140.',
    '2. С кислородом получим 140 + 3 × 16 = 188.',
    '3. Доля Ga равна 140 / 188 × 100 % ≈ 74,5 %.',
    withTables
  ];
  solution.onclick=()=>{
    if(math.childElementCount===steps.length){math.replaceChildren();solution.textContent='Решение по шагам';return;}
    const line=document.createElement('p');line.textContent=steps[math.childElementCount];math.append(line);
    solution.textContent=['','Дальше →','Дальше →','С точными массами','Свернуть решение'][math.childElementCount];
  };
  function check(){
    if(!correct(questions.mass,input.value)){
      hint.textContent=input.value?'Сравните массу двух Ga с массой всего оксида.':'Впишите долю галлия в процентах.';
      input.focus();return;
    }
    hint.textContent=input.value.replace(',','.').includes('74.4')?'С табличными массами получается 74,4 %.':'С округлёнными массами получается 74,5 %.';
    el.dataset.stage='done';get('form button').textContent='Проверено';
    hint.insertAdjacentHTML('beforeend',' <button type="button" class="ga-next">К началу сайта →</button>');
    hint.querySelector('button')!.onclick=()=>{history.replaceState(null,'',location.pathname);location.reload();};
  }
  form.onsubmit=e=>{e.preventDefault();act.play('paper');check();};
  input.value=sheet.values[0]??'';
  input.oninput=()=>{
    sheet.values[0]=input.value;save();
    el.dataset.stage='quiz';get('form button').textContent='Проверить';
    hint.textContent='';
  };
  function show(){
    const bound=sheet.book;
    el.dataset.stage='quiz';
    buttons.hidden=bound;get('.ga-empty').hidden=true;
    bind.textContent=bound?'Вернуть лист':'Лист в тетрадь →';
    get('.ga-local').textContent=bound?'Лист в тетради на этом устройстве':'';
    hint.textContent='';
    if(correct(questions.mass,input.value))check();
  }
  pad.addEventListener('pointerdown',()=>{if(!sheet.book){el.dataset.stage='write';progress();}});
  typed.addEventListener('focus',()=>{el.dataset.stage='write';progress();});
  bind.onclick=()=>{
    if(!sheet.book&&!progress()){
      hint.textContent=typed.hidden?'Пройдите пером по каждому бледному знаку':'Проверьте регистр и индексы. На два Ga приходится три O.';return;
    }
    sheet.book=!sheet.book;act.play('page');show();save();
    get('.ga-worksheet').animate([{translate:'0'},{translate:'5% -3%',rotate:'3deg'},{translate:'0'}],{duration:460});
  };
  show();
}
