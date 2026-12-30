import { FIRST } from './elements';
import { COMES, ease, smooth } from './hours';
import type { Moment } from './lesson';

export type Phase = 'prelude' | 'come' | 'catch' | 'land' | 'try' | 'show' | 'place' | 'predict' | 'pair' | 'leave' | 'desk';
export interface Beat extends Moment {
  auto:boolean; phase:Phase;
  /** Local time of this specimen. Zero is first contact with the cloth. */
  sample:number;
  ink:number; line:number;
  /** Current family under the hand. -1 means no choice. */
  hover:number; error:number; sinceError:number;
}
export const choices=(p:Phase)=>p==='place'||p==='predict';
export const waiting=(p:Phase)=>p==='catch'||p==='try'||choices(p);
export const trial=(i:number)=>[0,3,4,5,7].includes(i);
export const first=(i:number):Phase=>i===0?'catch':i>=8?'predict':'come';
export const impact=(i:number)=>i===0?2.44:i===7?2.15:i>=8?3.12:1.48;
export const still=(i:number)=>i===0||i===7?.91:i===4||i===5?-.09:i===3?.11:.08;
export const writing=(i:number)=>i===0||i===7?3.35:i>=8?2.94:1.4;
export const showing=[6.7,5.6,5.3,6.1,5.9,5.9,6.6,7.9,4.7,5,4.65,5.1,5.25,5.2];
export const journey=(i:number)=>i===13?4.3:i===6?3.35:i>=7?2.17:1.45;
export const exposure=(i:number)=>i===7?8.15:4.5;
/** Looking across all seven families, as opposed to looking into one. */
export function across({phase:p,index:i,age:a}:Beat){
  if(choices(p))return 1;
  if(i===7&&p==='show')return ease(5.62,showing[i],a);
  if(i===7&&p==='pair'||i>7&&p==='come')return 1-ease(.06,2.02,a);
  if(i>=7&&i!==13&&p==='leave')return ease(0,journey(i),a);
  return 0;
}

export function sequence(){
  const s:Beat={index:0,sign:'Li',auto:false,phase:'catch',age:0,clock:0,film:0,acted:false,sample:-1,ink:-1,line:-1,hover:-1,error:-1,sinceError:99};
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
      case 'predict':phase('come',acted);break;
      case 'catch':phase('land',acted);break;
      case 'come':case 'land':phase(trial(s.index)?'try':'show');break;
      case 'try':phase('show',acted);break;
      case 'show':if(s.index===7)phase('place');else if(s.index>7)phase('pair');else phase('leave');break;
      case 'place':phase('pair',acted);break;
      case 'pair':phase('leave');break;
      case 'leave':if(s.index===13)phase('desk');else back(s.index+1);break;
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
      case 'pair':return exposure(i);
      case 'leave':return journey(i);
      case 'desk':return Infinity;
    }
  }
  function sample(){
    const {index:i,sign:g,phase:p,age:a}=s;
    let b:number;
    if(p==='prelude')b=-12;
    else if(p==='catch'||p==='predict')b=-3;
    else if(p==='come'||p==='land')b=Math.min(still(i),a-impact(i));
    else if(p==='try')b=still(i);
    else if(p==='show')b=still(i)+a;
    else b=still(i)+showing[i]+(p==='place'?0:a);
    s.sample=b;
    const write=writing(i);
    s.ink=p==='show'?smooth(write,write+.93,a)*1.08:['place','pair','leave'].includes(p)?1.08:-1;
    const start=i===7?2.13:.25;
    s.line=p==='pair'?smooth(start,start+(i===7?.94:.76),a)*1.08:p==='leave'?1.08:-1;
    s.film=p==='prelude'?a*9.15/7.7:Math.max(12.62,COMES[g]+b);
  }
  return {
    s, back, advance, duration,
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

