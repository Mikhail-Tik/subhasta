import { get,icon } from '../ui';
import { bearing,crank,delta,limit,type Point } from './geometry';
import type { Workshop } from './shop';

const at='Британия · рубеж XVIII и XIX веков';
const belt=(i:number)=>`<button aria-pressed="false" data-loom="${i}">
  <svg aria-hidden="true" viewBox="-90 -8 180 150" stroke="#e0ad68" fill="none" stroke-width="2">
    <path d="M-420 22H420M-420 28H420" stroke="#ebc882"/>
    <g class="hbench-strap">
      <path d="M-18 25A18 18 0 0 1 18 25L29 98A29 29 0 0 1 -29 98Z" stroke-width="6" stroke="#9d7046"/>
      <path data-stripe d="M-18 25A18 18 0 0 1 18 25L29 98A29 29 0 0 1 -29 98Z" stroke-dasharray="4 17"/>
    </g>
    <circle cy="25" r="16" fill="#281d18"/><circle cy="25" r="10"/>
    <path d="M-64 133H64M-46 133V75H44V132M-52 81H52" stroke="#986544" stroke-width="4"/>
    <circle cy="98" r="26" fill="#2a1b12"/>
    <g data-hub transform="rotate(0 0 98)">
      <path d="M0 72V124M-26 98H26M-18 80L18 116M18 80L-18 116"/>
      <circle cy="98" r="6" fill="#935427"/><circle cy="78" r="3" fill="#fee6b7"/>
    </g>
    <path data-axle d="M0 9V41M-16 25H16"/>
  </svg>
  <span>${icon('plus')} Ремень ${i}</span>
</button>`;

export function engine(w:Workshop,finish:()=>void){
  const view=w.model('engine',2);
  w.panel(0,{at,heading:'Поверни маховик',body:'Проведи пальцем по ободу по часовой стрелке. Сделай полный оборот и последи за тягой справа.',help:'На макете ты вращаешь колесо. В машине пар двигал поршень, а тяга передавала движение на вал.'});
  let fraction=0,previous:number|undefined;
  function set(t:number){
    fraction=limit(t);display(fraction*360);view?.drive(crank(fraction));
  }
  function release(){
    if(fraction<.982)return;
    set(1);w.off();transmission();
  }
  const display=w.meter('Поворот маховика',360,n=>Math.round(n)+'°',v=>set(v/360),release);
  set(0);
  function grab(p:Point){
    const [u,v]=view?.project(-.706,1.831,.434)??[.37,.56];
    const center=[u*w.stage.clientWidth,v*w.stage.clientHeight];
    return Math.hypot(center[0]-p[0],center[1]-p[1])<23?undefined:bearing(center,p);
  }
  w.drag('wheel',p=>{previous=grab(p)},p=>{
    const a=grab(p);
    if(previous!==undefined&&a!==undefined)set(fraction+delta(previous,a)/360);
    previous=a;
  },release);
  w.action('Повернуть на четверть',()=>{
    const start=fraction;
    w.animate(510,t=>set(start+.25*t),release);
  });

  function transmission(){
    w.panel(1,{at,heading:'Один вал, два станка',body:'От двигателя вдоль цеха идёт вал. Пока он неподвижен, соедини каждый станок с ним ремнём.',help:'Нажми на оба ремня. При запуске посмотри на светлые метки.'});
    w.settings.innerHTML=`<div class="hbench-belts">${belt(1)+belt(2)}</div>`;
    const controls=w.settings.querySelectorAll<HTMLButtonElement>('button');
    const connected=new Set<string>();
    let active=false;
    controls.forEach(el=>{
      const i=el.dataset.loom!;
      el.onclick=()=>{
        if(active)return;
        if(connected.has(i))connected.delete(i);else connected.add(i);
        const yes=connected.has(i);
        el.setAttribute('aria-pressed',String(yes));
        get(el,'span').innerHTML=`${icon(yes?'check':'plus')} Ремень ${i}`;
        w.main.disabled=connected.size<2;
      };
    });
    const rotors=w.settings.querySelectorAll('[data-hub]');
    const axles=w.settings.querySelectorAll('[data-axle]');
    const belts=w.settings.querySelectorAll('[data-stripe]');
    function spin(t:number){
      // Three turns on the 18-unit pulley = two on the 27-unit pulley.
      const wheel=t*3;
      view?.drive(crank(wheel%1));
      rotors.forEach(n=>n.setAttribute('transform',`rotate(${t*720} 0 98)`));
      axles.forEach(n=>n.setAttribute('transform',`rotate(${wheel*360} 0 25)`));
      belts.forEach(n=>n.setAttribute('stroke-dashoffset',String(-wheel*36*Math.PI)));
    }
    function conclude(){
      w.stop();
      w.panel(3,{at,heading:'Двигатель встал',body:'Остановились оба станка. Теперь время перерыва зависело от общего привода и правил фабрики. Что менялось для мастера, привыкшего работать дома?'});
      w.action('К сюжету о фабрике',finish);
    }
    w.action('Дать ход',()=>{
      active=true;
      controls.forEach(el=>{el.disabled=true});
      const drawing=w.settings.firstElementChild!;
      function end(){
        w.stop();
        w.panel(2,{at,heading:'Весь цех в одном ритме',body:'Один двигатель через вал и ремни вращал станки по всему цеху.',help:w.prefers.matches?'Можно изучить передачу по шагам.':'Понаблюдай за движением или останови общий привод.'});
        w.settings.append(drawing);
        w.action('Остановить привод',conclude);
        const replay=document.createElement('button');
        replay.className='hbench-repeat';replay.textContent=w.prefers.matches?'Ещё четверть оборота':'Повторить запуск';
        w.settings.append(replay);
        let step=1;
        replay.onclick=()=>{
          if(w.prefers.matches){step++;spin(step/12)}
          else run();
        };
      }
      function run(){
        if(w.prefers.matches){spin(1/12);end();return}
        w.panel(2,{at,heading:'Весь цех в одном ритме',body:'Останови общий привод. Проследи, что произойдёт с обоими станками.'});
        w.settings.append(drawing);
        w.animate(6500,spin,end);
        w.action('Остановить привод',conclude);
      }
      run();
    },false);
  }
}
