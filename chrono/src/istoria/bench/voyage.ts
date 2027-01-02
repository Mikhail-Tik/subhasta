import { get } from '../ui';
import { chart,charts,type Chart } from './chart';
import { bearing,delta,limit,norm,river,type Point } from './geometry';
import type { Workshop } from './shop';

const passages=[
  ['Пётр I · Северная война','Пройди Финский залив','Петербург вырос в устье Невы. Судно уже вышло из реки. Впереди длинный Финский залив, за ним открытая Балтика.'],
  ['Пётр I · 1700–1721 годы','Выйди на Балтику','За выход к Балтике Россия воевала со Швецией. За заливом открывался торговый путь к портам Северной Европы.'],
  ['Екатерина II · 1780-е годы','От верфи на юг','На верфи в Херсоне у Днепра строили корабли. Твоё судно уже у выхода в море. Оставь крымский берег слева по ходу судна.'],
  ['Екатерина II · 1780-е годы','Держи на Севастополь','В бухтах на юго-западе Крыма создавали базу Черноморского флота. На юге Россия соперничала с Османской империей.']
] as const;

function unfold(w:Workshop,id:Chart){
  w.clear(chart(id),id==='don'?'Современная основа · путь условный':'Современная основа · учебный курс');
  const el=(sel:string)=>w.stage.querySelector<SVGGraphicsElement>(sel)!;
  const board=el('svg'),boat=el('[data-boat]'),pointer=el('[data-pointer]'),goal=el('[data-goal]');
  const sailed=el('[data-sailed]');
  const place=(node:SVGGraphicsElement,[x,y]:Point,angle=0)=>node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
  function local([x,y]:Point){
    const r=w.stage.getBoundingClientRect(),matrix=board.getScreenCTM();
    if(!matrix)return [0,0];
    const p=new DOMPoint(x+r.left,y+r.top).matrixTransform(matrix.inverse());
    return [p.x,p.y];
  }
  function ship(p:Point,fraction:number){
    place(boat,p);
    sailed.setAttribute('stroke-dashoffset',String((1-fraction)*1000));
  }
  const aim=(p:Point,a:number)=>place(pointer,p,a);
  const to=(p:Point)=>place(goal,p);
  const done=()=>{pointer.style.display='none';goal.style.display='none'};
  return {local,ship,aim,to,done,track:charts[id].track};
}

function don(w:Workshop,finish:()=>void){
  const map=unfold(w,'don'),route=river(map.track);
  map.aim([-1000,0],0);map.to(map.track.at(-1)!);
  w.panel(3,{at:'Дон · весна 1696 года',heading:'Вниз по Дону',body:'Река Воронеж впадает в Дон. Проследи, как Дон огибает степь, подходит к Волге и снова поворачивает на запад.',help:'Веди фишку по синему руслу к Азову. Или двигай ползунок.'});
  let fraction=0;
  function release(){
    if(fraction<.981)return;
    w.off();set(1);map.done();
    w.panel(4,{at:'Азов · лето 1696 года',heading:'Кольцо замкнулось',body:'Реки связали далёкую верфь с крепостью. Армия осадила Азов с суши, а флот перекрыл путь подкреплениям со стороны моря. Крепость сдалась.'});
    w.action('К сюжету об осаде',finish);
  }
  function set(value:number){
    fraction=limit(value);
    display(100*fraction);map.ship(route.at(fraction),fraction);
  }
  const display=w.meter('Путь от верфи',100,v=>Math.round(v)+' %',n=>set(n/100),release);
  set(0);
  const travel=(p:Point)=>{
    const {gap,t}=route.nearest(map.local(p));
    if(gap<74)set(t);
  };
  w.drag('map',travel,travel,release);
  w.action('Пройти по реке',()=>{
    const from=fraction;
    w.animate(3800*(1-from),t=>set(from+(1-from)*t),release);
  });
}

export function voyage(w:Workshop,finish:()=>void,fromYard=false){
  if(fromYard){don(w,finish);return}
  function page(south:boolean){
    const map=unfold(w,south?'black':'baltic'),path=river(map.track);
    const len=(i:number)=>Math.hypot(map.track[i][0]-map.track[i+1][0],map.track[i][1]-map.track[i+1][1]);
    const halfway=len(0)/(len(0)+len(1));
    function leg(i:number){
      const step=i+(south?2:0),[at,heading,body]=passages[step];
      const a=map.track[i],b=map.track[i+1],from=i?halfway:0,to=i?1:halfway;
      map.ship(a,from);map.to(b);
      w.panel(step,{at,heading,body,help:'Направь стрелку на светлую метку. Поверни её на карте или коснись самой метки.'});
      const target=bearing(a,b);
      let angle=norm(target+(south?51:-58));
      const aligned=()=>Math.abs(delta(target,angle))<=7;
      const display=w.meter('Угол от севера',359,v=>norm(Math.round(v))+'°',change,snap);
      const cue=get(w.settings,'span'),slider=get(w.settings,'input');
      function change(n:number){
        angle=norm(n);display(angle);map.aim(a,angle);
        const turn=delta(angle,target);
        cue.textContent=aligned()?'Курс совпал':(turn>0?'Правее на ':'Левее на ')+Math.round(Math.abs(turn))+'°';
        slider.setAttribute('aria-valuetext',norm(Math.round(angle))+'°. '+cue.textContent);
        w.main.disabled=!aligned();
      }
      function snap(){
        if(aligned())change(target);
      }
      function touch(p:Point){
        const xy=map.local(p);
        if(Math.hypot(xy[0]-a[0],xy[1]-a[1])<24)return;
        change(Math.hypot(xy[0]-b[0],xy[1]-b[1])<50?target:bearing(a,xy));
      }
      w.drag('map',touch,touch,snap);
      w.action('Провести судно',()=>{
        if(!aligned())return;
        snap();w.off();map.done();
        w.animate(1100,f=>{
          const n=from+(to-from)*f;map.ship(path.at(n),n);
        },()=>{
          if(!i){ // Next leg keeps the already drawn course.
            w.stage.querySelectorAll<SVGGraphicsElement>('[data-pointer],[data-goal]').forEach(n=>n.style.display='');
            leg(1);
          }else if(!south){
            w.panel(2,{at:'Балтика · Северная Европа',heading:'Открой южную карту',body:'От Петербурга судно вышло на Балтику. За этот путь Россия боролась со Швецией. Перенесись во вторую половину XVIII века и сравни два побережья.'});
            w.action('К Чёрному морю',()=>page(true));
          }else{
            w.panel(4,{at:'Два побережья · XVIII век',heading:'Два пути в море',body:'При Петре I Россия закрепилась на Балтике в борьбе со Швецией. При Екатерине II — на Чёрном море в борьбе с Османской империей. На обоих берегах понадобились порты и верфи.'});
            w.action('К сюжету о двух морях',finish);
          }
        });
      });
      change(angle);
    }
    leg(0);
  }
  page(false);
}
