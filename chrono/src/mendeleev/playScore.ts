import { FIRST } from './elements';
import { COMES, ease, smooth } from './hours';
import { openingOrder, reshuffle } from './puzzle';
import type { Moment } from './lesson';

export type Phase = 'prelude' | 'come' | 'catch' | 'land' | 'try' | 'show' | 'place' | 'predict' | 'pair' | 'leave' | 'desk';
export interface Beat extends Moment {
  auto:boolean; phase:Phase; order:readonly number[];
  /** Local time of this specimen. Zero is first contact with the cloth. */
  sample:number;
  ink:number; line:number;
  /** Current family under the hand. -1 means no choice. */
  hover:number; error:number; sinceError:number;
}
export const choices=(p:Phase)=>p==='place'||p==='predict';
export const waiting=(p:Phase)=>p==='catch'||p==='try'||choices(p);
export const trial=(i:number)=>i!==1&&i!==2;
export const first=(i:number):Phase=>i===0?'catch':'come';
export const impact=(i:number)=>i===0?2.44:i===7?.92:i>=8?.36:i<3?.30:.46;
export const still=(i:number)=>i===0||i===7?.91:i===4||i===5?-.09:i===3?.11:i===6?.22:i===12?.42:i===13?.38:.08;
export const writing=(i:number)=>i===0||i===7?3.35:i>=8?1.52:i===4||i===5?3.96:i<3?.32:i===6?2.43:1.67;
export const linking=(i:number)=>i===7?2.13:1.15;
export const span=(i:number)=>i===7?.94:.52;
export const showing=[6.7,1.86,1.86,5.9,5.45,5.65,5.45,7.9,3.05,2.78,2.78,3.64,3.52,3.75];
export const taking=(s:Beat)=>s.phase==='show'&&s.index>=7&&s.age>showing[s.index]-1.37;
export const journey=(i:number)=>i===6?1.75:i>=7?1.2:i===0?1.18:.8;
export const exposure=(i:number)=>i===7?7.05:2.12;
export function last(s:Beat){return s.index===s.order.at(-1)}
/** Looking across all seven families, as opposed to looking into one. */
export function across(s:Beat){
  const {phase:p,index:i,age:a}=s;
  if(choices(p))return 1;
  if(i>=7&&p==='show')return ease(showing[i]-.96,showing[i],a);
  if(i===7&&p==='pair')return 1-ease(.09,1.05,a);
  if(i>=8&&p==='pair')return 1;
  if(i>7&&p==='leave')return 1-ease(.04,1,a);
  return 0;
}

export function sequence(order:readonly number[]=openingOrder){
  const s:Beat={order,index:0,sign:'Li',auto:false,phase:'catch',age:0,clock:0,film:0,acted:false,sample:-1,ink:-1,line:-1,hover:-1,error:-1,sinceError:99};
  const phase=(name:Phase,acted=false)=>{
    s.phase=name;s.age=0;s.acted=acted;s.hover=s.error=-1;s.sinceError=99;
  };
  const back=(n:number,p?:string)=>{
    s.index=Math.max(0,Math.min(FIRST.length-1,Math.round(n)));
    s.sign=FIRST[s.index].sign;
    phase((p as Phase)||first(s.index));
  };
  const advance=(acted=false)=>{
    switch(s.phase){
      case 'prelude':back(0);break;
      case 'predict':phase('pair',acted);break;
      case 'catch':phase('land',acted);break;
      case 'come':case 'land':phase(trial(s.index)?'try':'show');break;
      case 'try':phase('show',acted);break;
      case 'show':if(s.index===7)phase('place');else if(s.index>7)phase('predict');else phase('leave');break;
      case 'place':phase('pair',acted);break;
      case 'pair':phase('leave');break;
      case 'leave':if(last(s))phase('desk');else back(s.order[s.order.indexOf(s.index)+1]);break;
    }
  };
  function duration(){
    const {phase:p,index:i}=s;
    switch(p){
      case 'prelude':return 7.7;
      case 'catch':return 5.9;
      case 'land':return 3.7;
      case 'come':return impact(i)+still(i);
      case 'predict':case 'place':return 6.5;
      case 'try':return 4.9;
      case 'show':return showing[i];
      case 'pair':return exposure(i)+(last(s)?2.05:0);
      case 'leave':return journey(i);
      case 'desk':return Infinity;
    }
  }
  function sample(){
    const {index:i,sign:g,phase:p,age:a}=s;
    const contact=i===11?1.9:i===13?1.45:still(i);
    let b:number;
    if(p==='prelude')b=-12;
    else if(p==='catch')b=-3;
    else if(p==='come'||p==='land')b=Math.min(still(i),a-impact(i));
    else if(p==='try')b=still(i);
    else if(p==='show')b=contact+a;
    else b=contact+showing[i]+(choices(p)?0:a)+(p==='leave'&&i>=7?exposure(i):0);
    s.sample=b;
    const write=writing(i);
    s.ink=p==='show'&&a>=write?smooth(write,write+.93,a)*1.08:['place','predict','pair','leave'].includes(p)?1.08:-1;
    const start=linking(i);
    s.line=p==='pair'&&a>=start?smooth(start,start+span(i),a)*1.08:p==='leave'?1.08:-1;
    s.film=p==='prelude'?a*9.15/7.7:Math.max(12.62,COMES[g]+b);
  }
  return {
    s, back, advance, duration,
    reshuffle(){s.order=reshuffle(s.order)},
    seek(n:number,p:string,a:number){back(n,p);s.age=Math.max(0,Math.min(a,duration()));sample()},
    automate(){
      if(!s.auto&&waiting(s.phase))s.age=Math.min(s.age,duration()-1.25);
      s.auto=true;
    },
    prelude(){back(0);phase('prelude')},
    tick(dt:number){
      s.clock+=dt;s.age+=dt;s.sinceError+=dt;
      while(s.age>=duration()){
        if(!s.auto&&waiting(s.phase))break;
        const extra=s.age-duration();advance();s.age=extra;
      }
      sample();
    }
  };
}
