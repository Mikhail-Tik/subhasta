import { diveStep } from '../globe/flight';
import { orbit } from './orbit';

// Screen seconds and hours/minutes/seconds in Moscow. Interior knots
// interpolate edits. They are not a new, second-accurate flight record.
const knots = [
  [0,6,50,0], [60,7,10,0], [65,7,50,0], [70,7,58,0], [78,8,25,0],
  [82,8,45,0], [84,9,3,0], [87,9,4,0], [90,9,6,0], [93,9,6,53],
  [100,9,6,59.7], [105,9,9,0], [108,9,10,0], [111,9,12,0],
  [116,9,18,18], [117,9,18,28], [126,9,21,0], [132,9,21,12],
  [138,9,26,0], [151,9,48,0], [162,10,4,0], [167,10,9,15],
  [174,10,18,0], [180,10,25,4.2], [184,10,25,48.2], [194,10,35,42],
  [206,10,42,0], [217,10,48,0], [228,10,53,0], [240,10,57,0],
];
export const length = 240;
export function elapsed(t:number) {
  const j=knots.findIndex(([at])=>t<=at);
  const b=j<0?knots.length-1:Math.max(1,j),a=b-1;
  const toSec=([,h,m,s]:number[])=>h*3600+m*60+s-33660;
  return toSec(knots[a])+(toSec(knots[b])-toSec(knots[a]))*
    (Math.min(length,Math.max(0,t))-knots[a][0])/(knots[b][0]-knots[a][0]);
}
export function track(t:number){
  const seconds=elapsed(t);
  const p=orbit(Math.max(-152,seconds));
  const f=Math.min(1,Math.max(0,(seconds+840.3)/688.3));
  return {...p,lat:46+(p.lat-46)*f, lng:((63+(p.lng-63)*f+540)%360)-180,km:p.km*Math.pow(f,.82)};
}
export const recording:[number,number,number,string,string][]= [
  [70,74,442,'Кедр','Люк открыт, проверяют сигнализаторы.'],
  [84,87,446,'Заря 1','Ключ на старт! Дается продувка.'],
  [87,90,446,'Заря 1','Ключ поставлен на дренаж.'],
  [90,93,446,'Заря 1','Идут наддувы, отошла кабель-мачта, все нормально.'],
  [93,95,446,'Заря 1','Дается зажигание...'],
  [95,96.6,446,'Заря 1','Предварительная ступень...'],
  [96.6,97.8,446,'Заря 1','Промежуточная...'],
  [97.8,99,446,'Заря 1','Главная...'],
  [99,100,446,'Заря 1','Подъем!'],
  [100,102.3,446,'Кедр','Поехали!..'],
  [102.3,105,446,'Кедр','Вибрация учащается, шум несколько нарастает...'],
  [108,111.5,447,'Кедр','...Сброс головного обтекателя... Вижу Землю...'],
  [126,130,448,'Кедр','В иллюминаторы наблюдаю землю, небо, горизонт.'],
  [138,141,448,'Кедр','Чувство невесомости нормальное.'],
  [151,154,453,'Кедр','Внимание. Нахожусь в тени Земли.'],
  [167,172,453,'Кедр','Внимание, внимание. 10 час 09 мин. 15 сек. Вышел из тени Земли.'],
];
export const lineAt=(t:number)=>recording.find(([a,b])=>t>=a&&t<b);
export function load(t:number){
  if(t<93||t>=206)return 0;
  if(t<116)return (.22+.78*Math.min(1,(t-93)/10))*(1-.83*Math.max(0,1-Math.abs(t-105)*3,1-Math.abs(t-111)*2));
  return t<180?0:t<194?.13:Math.sin((t-194)*Math.PI/12);
}
export function hatchGap(t:number) {
  const clamp=(x:number)=>Math.min(1,Math.max(0,x));
  return clamp((65-t)/3)+clamp((t-67)/3)-clamp((t-74)/3)+clamp((t-205.45)*3);
}
export const chapter=(t:number)=>Math.min(3,Math.floor(t/60));
export function stamp(t:number){
  return String(Math.floor(t/60)).padStart(2,'0')+' ∶ '+String(Math.floor(t%60)).padStart(2,'0');
}

// A single late frame at globe entry must not skip the entire descent.
// D-71 caps persistent delays at 1.5 s. Other edits keep their time.
export function screenStep(t:number,dt:number,slow:number){
  if(t>=126||t+dt<118)return dt;
  return Math.max(118-t,diveStep(dt,dt,slow));
}
export function externalLaunch(t:number,choice:boolean|null){
  return t>=94&&t<105&&(choice??t<100);
}
