import { Vector3 } from 'three';
import { smooth } from '../wind';
import { descent, heightAt } from './ridge';
import { silt } from './ground';

export type Ending='river'|'bank';
export type Lane='road'|'birches';
export const shore=157;
export const meetings=[
  {at:12,id:'memory',who:'Старик у поворота',act:'Поднять щепку',
    words:'Там, наверху, я клал хлеб перед Перуном. Когда его волокли вниз, я шёл следом. До самого Ручья.',
    find:'Свежий скол. Откуда эта щепка, я не знаю.',keepsake:'chip'},
  {at:47,id:'guard',who:'Дружинник',act:'Подтянуть ремешок',
    words:'Слышишь, сколько народу внизу? Поспеши. Позади тебя ещё целая улица.',
    find:'В глине отпечаток босой пятки. Кто-то разулся ещё на горе.',keepsake:'print'},
  {at:94,id:'joy',who:'Гончар',act:'Взять пряслице',
    words:'Моя жена давно крестилась. Сегодня впервые встану молиться рядом с ней. Вон она у лодок!',
    find:'Маленькое пряслице из розового камня. Гончар даёт мне подержать его на ладони.',keepsake:'spindle'},
  {at:145,id:'anxious',who:'Женщина с ребёнком',act:'Подхватить ребёнка',
    words:'Меня толкнули на спуске. Возьми его повыше, пока я поправлю платок. Страшно мне за него.',
    find:'Маленький кулак сжал мой палец. Я помогаю матери перехватить свёрток.',keepsake:'wrap'},
] as const;
export type Meeting=typeof meetings[number];
export const times=[...meetings.map(m=>m.at),shore];
export const endlines={
  river:'Вода до груди. Сначала перехватывает дух. Потом слышу, как рядом со мной выдыхает мальчик.',
  bank:'Остаюсь на песке. Из воды мне протягивают сухую рубаху. Держу её над головой, чтобы меня нашли.',
};
export const record='Дальше летопись рассказывает о строительстве церквей и книжном учении детей. Вход людей в Днепр описан в ней, наши встречи и выбор — реконструкция.';

// The lower road follows the polyline from the scene down to the ford.
// Each sample gives horizontal position in metres, with time in walking seconds.
const bends=[[0,451,150],[57,300,150],[91,200,105],[119,110,62],
  [140,40,26],[147,19,16],[150,11,12.4],[152.5,5.4,8.83],[155,1.11,5.53],[157,-.36,5.25]] as const;
export function pathAt(s:number,lane:Lane='road',side=0){
  let i=1;
  while(i<bends.length-1 && bends[i]![0]<s) i++;
  const [a,x,z]=bends[i-1]!,[t,u,v]=bends[i]!;
  const k=Math.min(1,Math.max(0,(s-a)/(t-a))),d=x+(u-x)*k;
  const fork=lane==='birches'? -8*smooth(49,64,s)*smooth(88,75,s):0;
  return new Vector3(-d,0,(d>=300?descent(d):z+(v-z)*k)+side+fork);
}

/** Match the piecewise planar relief, even across a diagonal of its 6 × 7 m cells.
 * Cached samples avoid querying the entire scene with a ray each step. */
const ground=new Map<number,number>();
function corner(i:number,j:number){
  const key=i*400+j;
  if(!ground.has(key)) ground.set(key,heightAt(-1110+930*i/153,-1300+2600*j/352)-.025);
  return ground.get(key)!;
}
export function footing(x:number,z:number){
  if(x>-180) return x>-8?Math.max(.004,silt(x,z)):.004;
  const u=(x+1110)*153/930,v=(z+1300)*352/2600;
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  const y=corner(i+1,j)*Math.min(a,1-b)+corner(i,j+1)*Math.min(1-a,b)
    +corner(i,j)*Math.max(0,1-a-b)+corner(i+1,j+1)*Math.max(0,a+b-1);
  return Math.max(.004,y);
}
export function at(s:number,lane:Lane='road',side=0){
  const p=pathAt(s,lane,side);
  p.y=footing(p.x,p.z)+.034;
  return p;
}

export type Mode='walk'|'meet'|'talk'|'hand'|'shore'|'choice'|'ending';
/** Only the walker has choices. No operation here mutates a scene or its chronicle. */
export class Walk {
  time=0;
  moving=true;
  side=0;
  lane:Lane='road';
  mode:Mode='walk';
  elapsed=0;
  stopping=0;
  ending?:Ending;
  barefoot=false;
  touched=false;
  readonly talked=new Set<string>();
  readonly acted=new Set<string>();
  get person(){return meetings[this.stopping];}
  get movingNow(){return this.mode==='walk' && this.moving;}
  get finished(){return this.mode==='ending' && this.elapsed>=7;}
  get immersion(){return this.ending==='river'?1.27*smooth(.35,6.5,this.elapsed):0;}
  get gesture(){return this.mode==='hand'?smooth(0,.86,this.elapsed)*smooth(4.3,3.3,this.elapsed):0;}
  enter(mode:Mode){this.elapsed=0;this.mode=mode;}
  advance(dt:number,strafe=0,back=false){
    this.elapsed+=Math.max(0,dt);
    if(this.mode!=='walk') return;
    this.side=Math.min(1.26,Math.max(-1.26,this.side+strafe*dt*1.37));
    if(back){
      this.time=Math.max(0,this.time-dt);
      if(this.stopping && this.time<times[this.stopping-1]!-2) this.stopping--;
    }else if(this.moving){
      this.time=Math.min(times[this.stopping]!,this.time+dt);
      if(this.time>=times[this.stopping]!) {
        this.enter(this.person?'meet':'shore');
        this.side=0;
      }
    }
  }
  speak(){
    if(this.mode==='meet' && this.person) {this.talked.add(this.person.id); this.enter('talk');}
  }
  act(){
    if(this.mode==='talk' && this.person) {this.acted.add(this.person.id);this.enter('hand');}
  }
  resume(lane:Lane=this.lane){
    if(!this.person || !['meet','talk','hand'].includes(this.mode))return;
    if(this.person.id==='guard')this.lane=lane;
    this.stopping++; this.moving=true;this.enter('walk');
  }
  touch(){
    if(this.mode!=='shore')return;
    this.touched=true;
    this.enter('choice');
  }
  decide(end:Ending){
    if(this.mode!=='choice' && this.mode!=='shore')return;
    this.ending=end;this.enter('ending');
  }
}
