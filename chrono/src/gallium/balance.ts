import type { Actions } from './article';
import { density, forecast, format, predictedReading, trials } from './evidence';
import { clamp, ease } from './physics';
import { scales } from './scales';
import './balance.css';

type State = 'pick'|'air'|'water'|'lens'|'join'|'cooled'|'secondAir'|'secondWater';
const next:Record<State,State>={
  pick:'air',air:'water',water:'lens',lens:'join',join:'cooled',cooled:'secondAir',
  secondAir:'secondWater',secondWater:'pick',
};
const buttons:Record<State,string>={
  pick:'Взвесить в воздухе',air:'Опустить в воду',water:'Под лупу',
  lens:'Расплавить и соединить',join:'Остудить каплю',cooled:'Взвесить в воздухе',
  secondAir:'Опустить в воду',secondWater:'Взять на ладонь →',
};
export function balance(root:HTMLElement,act:Actions){
  root.innerHTML=`<div class="ga-machine">${scales}</div>
    <article class="ga-leaf ga-log">
      <div class="ga-edition"></div><h2></h2>
      <div class="ga-readings"></div>
      <div class="ga-inference"></div>
      <div class="ga-refs"></div>
    </article>
    <div class="ga-instruction"><button class="ga-next"></button><button class="ga-retry">Сначала</button></div>`;
  const item=<E extends Element=HTMLElement>(s:string)=>root.querySelector<E>(s)!;
  const svg=(id:string)=>item<SVGElement>('#g-'+id);
  const beam=svg('beam'),left=svg('left'),right=svg('right'),weight=svg('weight-right');
  const jack=svg('jack'),front=svg('front'),bead=svg('bead'),lens=svg('loupe'), pores=svg('pores');
  const major=svg('major'),specks=svg('specks');
  svg('weight-left').style.display='none';
  const title=item('h2'),book=item('.ga-readings'),info=item('.ga-inference'),refs=item('.ga-refs');
  const button=item<HTMLButtonElement>('.ga-next');
  let state:State='pick',guess=5,chosen=false,elapsed=0,last=0;
  const row=(label:string,value:string)=>`<div><span>${label}</span><b>${value}</b></div>`;
  const headline=document.createElement('div');
  headline.className='ga-headline';item('.ga-log').prepend(headline);
  function show(id:State){
    state=id;root.dataset.stage=id;elapsed=0;last=0;
    const second=['join','cooled','secondAir','secondWater'].includes(id);
    const measured=id==='water'||id==='secondWater';
    const weighed=measured||id==='air'||id==='secondAir';
    const trial=trials[second?1:0];
    const {air,submerged}=trial;
    const rho=density(air,submerged);
    const read=(x:number)=>format(x,2)+' мг';
    item('.ga-edition').textContent=second?'18 сентября 1876   ·   II':'1 мая 1876   ·   I';
    title.textContent=second?'Собранный металл':'Первая крупинка';
    book.innerHTML=row('В воздухе',weighed?read(air):'—')+row('В воде',measured?read(submerged):'—')+
      row('Разность',measured?read(air-submerged):'—');
    refs.textContent='Показания весов — реконструкция';
    button.textContent=buttons[id];button.disabled=false;
    if(id==='pick'){
      info.innerHTML=`<label>Какую плотность покажет опыт?<output></output>
        <input type="range" min="35" max="70" step="1" value="50" aria-label="Прогноз плотности в десятых г на кубический сантиметр"></label><small>Метка Менделеева — 5,9 г/см³</small>`;
      const range=item<HTMLInputElement>('input'),value=item('output');
      value.textContent='Прогноз Менделеева · 5,9 г/см³';
      button.disabled=!chosen;
      range.oninput=range.onchange=()=>{
        guess=Number(range.value)/10;chosen=true;if(mine!==undefined)mine=guess;button.disabled=false;root.dataset.chosen='yes';
        value.textContent='Моя метка — '+format(guess)+' г/см³';
      };
      range.onpointerdown=()=>{mine=guess;act.play('click');};
      range.onpointerup=()=>range.dispatchEvent(new Event('input'));
    } else if(id==='lens'){
      title.textContent='Что внутри?';
      book.innerHTML='<p>Если в металле есть пустоты, та же масса займёт больше места.</p>';
      info.innerHTML='<p>Вода вытолкнет образец сильнее. Как изменится показание?</p>';
      refs.textContent='Разрез под лупой — реконструкция гипотезы Лекока';
    }else if(id==='join'||id==='cooled'){
      title.textContent=id==='join'?'Одна капля':'Капля остыла';
      book.innerHTML='<p>Для новой проверки Лекок собрал больше металла — 0,58 г.</p>';
      info.innerHTML='<p>'+(id==='join'?'Капли сливаются. Перед взвешиванием дадим металлу затвердеть.':'Повторим оба взвешивания. Сравниваем плотность, а массы проб разные.')+'</p>';
      refs.textContent='Т. 83, с. 612–613 · Объединение капель — реконструкция';
    }else if(!measured){
      info.innerHTML=`<p>Если плотность ${format(guess)} г/см³, в воде весы покажут <b>${read(predictedReading(air,guess))}</b>.</p>`;
    }else{
      info.innerHTML=`<div class="ga-sum">${format(air,0)} / ${format(air-submerged,2)} ≈ <strong>${format(rho)} г/см³</strong></div>
        <div class="ga-compare"><i style="left:${100*(guess-3.5)/3.5}%"></i><b style="left:${100*(rho-3.5)/3.5}%"></b></div>
        <small>Твоя метка ${format(guess)} &ensp;·&ensp; Прогноз ${format(forecast)}</small>`;
      refs.innerHTML='Показания — реконструкция. '+trial.source+'<br>'+(second?
        'У Лекока в среднем 5,935. Лекок допускал пустоты, Менделеев — примесь натрия.':
        'У Лекока около 4,7. Чем объяснить разницу?');
    }
    const reading:Record<State,string>={
      pick:'Твоя метка',air:'В воздухе · 64 мг',water:'Плотность · 4,7 г/см³',
      lens:'Внутри пустоты?',join:'Собрали 0,58 г',cooled:'Металл затвердел',
      secondAir:'В воздухе · 580 мг',secondWater:'В среднем · 5,935 г/см³'
    };
    headline.textContent=reading[id];
    if(id!=='pick')act.play(measured?'glass':weighed?'weight':id==='lens'?'move':id==='join'?'pans':'click');
  }
  button.onclick=()=>{if(state==='secondWater')act.next();else show(next[state]);};
  let mine:number|undefined;
  const reset=()=>{chosen=false;guess=5;delete root.dataset.chosen;show('pick');};
  item('.ga-retry').onclick=reset;
  show('pick');
  function update(time:number){
    if(last)elapsed+=clamp(time-last,0,.35);
    last=time;
    const t=elapsed,look=state==='lens'||state==='join',water=state==='water'||state==='secondWater'||state==='lens';
    const air=state==='air'||state==='secondAir',second=state==='cooled'||state==='secondAir'||state==='secondWater';
    const immersion=water?(state==='lens'?1:ease(t/.72)):0;
    const oscillation=(delay:number)=>Math.exp(-3.4*delay)*Math.cos(9*delay);
    // Gravity lowers the loaded left pan. As the vessel rises, buoyancy
    // lifts it. Retaring the right pan restores level.
    const angle=water?3.5*ease(t/.58)*oscillation(Math.max(0,t-.56)):
      air?-4*oscillation(t):-4;
    const radians=angle*Math.PI/180,dy=250*Math.sin(radians),dx=250*Math.cos(radians);
    beam.setAttribute('transform',`translate(405 138) rotate(${angle})`);
    left.setAttribute('transform',`translate(${405-dx} ${138-dy})`);
    right.setAttribute('transform',`translate(${405+dx} ${138+dy})`);
    weight.style.display=air||water?'':'none';
    const factor=(second?1.46:.89)*(1-.07*immersion);
    weight.setAttribute('transform',`translate(0 230) scale(${factor}) translate(0 -230)`);
    bead.setAttribute('transform',`scale(${second?1:.51})`);
    for(const g of [jack,front])g.setAttribute('transform',`translate(0 ${109*(1-immersion)})`);
    lens.style.display=look?'':'none';
    if(look){
      const join=state==='join'?ease(t/1.85):0;
      const magnification=state==='lens'?ease(t/.42):1;
      lens.setAttribute('transform',`translate(268 384) scale(${.3+.7*magnification})`);
      major.setAttribute('transform',`scale(${state==='lens'?3.2:1.25+join*2.47})`);
      pores.style.display=state==='lens'?'':'none';
      specks.style.display=state==='join'&&join<.98?'':'none';
      specks.setAttribute('transform',`scale(${1-join*.9})`);
    }
    return state!=='pick'&&state!=='cooled'&&t<(state==='join'?1.88:state==='lens'?.45:2.1);
  }
  function advance(){
    if(state==='pick'&&!chosen){
      const range=item<HTMLInputElement>('input');
      range.value='59';range.dispatchEvent(new Event('input'));return;
    }
    button.click();
  }
  function record(){
    const copy=Array.from([title,book,info,refs],x=>x.cloneNode(true) as HTMLElement);
    for(const part of copy)part.querySelectorAll('b,span,div,p,small,br').forEach(el=>el.after(' '));
    return copy.map(x=>x.textContent?.trim()).join(' ');
  }
  /** The density the visitor marked by hand, never the one the show set by itself. */
  return {advance,reset,update,record,own:()=>mine};
}
