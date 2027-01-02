import type { Ride } from './ride';
import { ease, roadOffset } from './way';

// All six exchanges are invented. The cited pages concern the movement of
// the army, villagers and carts. Nobody here is a named witness or knows
// what is inside the folded dispatch.
type Exchange = readonly [question:string, answer:string];
type Stop = {
  actor:string; x:number; side:number; speaker:string; call:string;
  lines:readonly [Exchange,Exchange]; context:string; source:string; basis:'reconstruction';
};
export const conversations = {
  march:{
    actor:'old', x:211, side:3.84, speaker:'Солдат', call:'Спросить солдата',
    lines:[
      ['Куда наши идут?', 'К Можайску. Сперва пушки прошли, теперь вот мы.'],
      ['А кто остался на поле?', 'Арьергард. Пока мы уходим, он нас прикрывает.'],
    ],
    context:'Следом за артиллерией к Можайску двинулись пехота и конница. К рассвету на поле оставался арьергард Платова.',
    source:'А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 267.',
    basis:'reconstruction',
  },
  yard:{
    actor:'yard-at-dawn', x:639.7, side:13.75, speaker:'Жительница', call:'Спросить у колодца',
    lines:[
      ['А где соседи?', 'В лес подались. Вон и я узел вяжу.'],
      ['Давно ушли?', 'Кто когда. Я всё своих ждала.'],
    ],
    context:'В окрестных селениях многие крестьяне уходили в лес. Об этом дворе, женщине и её близких сведений нет.',
    source:'А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 269.',
    basis:'reconstruction',
  },
  descent:{
    actor:'arrival', x:1004.43, side:4.20, speaker:'Солдат на подводе', call:'Спросить о спуске',
    lines:[
      ['В город проеду?', 'Тише на спуске. Тут дороги сходятся, воз к возу.'],
      ['А там кого везут?', 'Раненых. На всех и подвод не хватило.'],
    ],
    context:'Ермолов описал слияние дорог и крутой спуск к городу. О раненых на пути к Можайску и нехватке подвод писал Михайловский-Данилевский.',
    source:'А. П. Ермолов. Записки, 1991, с. 196–197. А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 269.',
    basis:'reconstruction',
  },
} as const satisfies Record<string,Stop>;

const roadStops=[conversations.march,conversations.descent];
const answerAt=2.08, nextAt=4.56, farewellAt=8.45;

// The only clock is the ride's. A rider who ignores the invitation loses
// no time. If called, the speaker waits for the horse to come within earshot.
export class Dialogue {
  private visited=new Set<Stop>();
  readonly heard=new Map<Stop,number>();
  current?:Stop;
  age=0;
  private started=0;
  private turn=0;
  private leaving=0;
  private braking=false;

  nearby(r:Ride,atWater:boolean) {
    if(this.current||r.delivery||r.water.holding)return;
    if(atWater) {
      const w=r.water;
      // Let her finish the line about the bucket before she answers.
      if(r.beside.side&&w.served&&w.returned>=0&&r.elapsed-w.returned>=1.15&&r.elapsed-w.returned<5.74&&
          !this.visited.has(conversations.yard))return conversations.yard;
      return;
    }
    if(r.beside.side)return;
    for(const stop of roadStops) {
      const left=stop.x-r.x;
      if(left>-.1 && left<21 && Math.abs(stop.side-roadOffset(r.x,r.z))<6 &&
          !this.visited.has(stop))return stop;
    }
  }
  get answering(){return this.age>=answerAt}
  get question(){return this.current&&this.turn===0&&this.age>=nextAt?this.current.lines[1][0]:''}
  get words(){return this.age>0?this.current?.lines[this.turn][this.answering?1:0]??'':''}
  get attention(){return this.current?(this.turn?1:ease(0,.94,this.age)):0}
  get atWell(){return this.current===conversations.yard}
  get waterView(){return ease(0,1,this.leaving)}
  halt(r:Ride) {
    if(this.current&&r.x+r.speed**2/15.6>=this.current.x-2.55)this.braking=true;
    return this.braking;
  }
  get mouth(){
    const t=this.age-answerAt;
    return ease(0,.22,t)*(1-ease(2.51,3.27,t))*(.45+.23*Math.sin(14.6*t)+.18*Math.sin(20.5*t));
  }
  ask(stop:Stop){
    if(this.current) {
      if(!this.question)return;
      this.turn=1;
    } else {
      this.current=stop;
      this.visited.add(stop);
      this.turn=0;
      this.started=0;
    }
    this.age=0;
  }
  leave(){
    this.current=undefined;
    this.braking=false;
    this.age=0;
  }
  advance(r:Ride,dt:number) {
    this.leaving=this.atWell?Math.min(1,this.leaving+dt*.94):Math.max(0,this.leaving-dt*.68);
    const stop=this.current;
    if(!stop)return;
    this.started+=dt;
    // Leave the normal farewells intact if the rider calls early.
    if(this.atWell&&r.elapsed-r.water.returned<4.72)return;
    if(stop.x-r.x>5.8) {
      if(this.started>16||r.blocked)this.leave();
      return;
    }
    this.age+=dt;
    if(this.age>=answerAt+1.8&&this.heard.get(stop)!==this.turn+1)this.heard.set(stop,this.turn+1);
    if(this.age>=(this.turn===0?farewellAt:6.55))this.leave();
  }
}
