import type { Workshop } from './shop';
import { limit } from './geometry';
import { voyage } from './voyage';
const jobs=[
  ['Обшей корпус','В 1695 году Азов устоял. По морю в крепость шло подкрепление. Ко второму походу Пётр I велел строить флот.','Потяни вверх. Доски лягут на поперечные рёбра судна — шпангоуты.','Обшивка','Подогнать доски'],
  ['Подними мачты','Здесь есть лес и мастера, которые умеют строить суда. А как отсюда дойти до моря?','Тяни вверх. Вместе с мачтами появятся снасти и реи, на которых держатся паруса.','Мачты и снасти','Поднять мачты'],
  ['Распусти паруса','Так выглядит судно под парусами. Посмотри, как полотнища крепятся к поперечным реям.','Потяни вниз, чтобы развернуть паруса на модели.','Паруса','Развернуть паруса']
] as const;

export function yard(w:Workshop,finish:()=>void){
  const view=w.model('ship',0);
  function build(i:number){
    const [heading,body,direction,label,command]=jobs[i];
    w.panel(i,{at:'Воронеж · зима 1695–1696 годов',heading,body,help:direction});
    let n=0,y=0,initial=0;
    function set(t:number){
      n=limit(t);view?.drive(i+n);display(100*n);
    }
    function release(){
      if(n<.985)return;
      set(1);
      if(i<2){build(i+1);return}
      w.off();
      w.panel(3,{at:'Воронеж · весна 1696 года',heading:'Где же море?',body:'Корабль собран. До крепости ещё сотни километров. Найди водный путь от воронежской верфи к Азову.'});
      w.action('Развернуть карту',()=>voyage(w,finish,true));
    }
    const display=w.meter(label,100,v=>Math.round(v)+' %',n=>set(n/100),release);
    set(0);
    w.drag('lift',([,v])=>{y=v;initial=n},([,v])=>set(initial+(v-y)*(i===2?1:-1)/Math.min(205,w.stage.clientHeight*.46)),release);
    w.action(command,()=>{
      const from=n;
      w.animate(1100*(1-from),t=>set(from+(1-from)*t),release);
    });
  }
  build(0);
}
