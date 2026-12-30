import { FIRST } from './elements';
import { COMES, smooth } from './hours';
import type { Moment } from './lesson';

export type Phase='prelude'|'come'|'catch'|'land'|'try'|'show'|'place'|'predict'|'pair'|'leave'|'desk';
export interface Beat extends Moment { auto:boolean; phase:Phase; sample:number; ink:number; line:number }
const first=(i:number):Phase=>i===0?'catch':i>=8?'predict':'come';
const byHand=(i:number)=>[0,3,4,5,7].includes(i);
export function sequence(){
  const s:Beat={index:0,sign:'Li',auto:false,phase:'catch',age:0,clock:0,film:0,acted:false,sample:-1,ink:-1,line:-1};
  const phase=(name:Phase,acted=false)=>{
    s.phase=name;s.age=0;s.acted=acted;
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
      case 'come':case 'land':phase(byHand(s.index)?'try':'show');break;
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
      case 'prelude':return 9.15;
      case 'catch':return 5.9;
      case 'land':return 3.7;
      case 'come':return i===7?3.5:2.05;
      case 'predict':return 6;
      case 'try':return 4.9;
      case 'show':return [6.2,4.7,4.4,5.9,5.7,5.7,5.6,5.5,4.7,5,4.65,5.1,4.65,5.2][i];
      case 'place':return 6;
      case 'pair':return i===7?5.8:3.6;
      case 'leave':return i===13?3.8:1.45;
      case 'desk':return Infinity;
    }
  }
  function sample(){
    const {index:i,sign:g,phase:p,age:a}=s;
    const split=i===0||i===7, dash=i===4||i===5;
    const stop=split?.91:dash?-.09:i===3?.065:.1;
    const wait=(i===0?2.44:i===7?2.15:1.32);
    let b:number;
    if(p==='prelude')b=-12;
    else if(p==='catch'||p==='predict') b=-3;
    else if(p==='come'||p==='land') b=Math.min(stop,a-wait);
    else if(p==='try') b=stop;
    else if(p==='show') b=stop+a;
    else b=stop+[6.2,4.7,4.4,5.9,5.7,5.7,5.6,5.5,4.7,5,4.65,5.1,4.65,5.2][i]+(p==='place'?0:a);
    s.sample=b;
    s.ink=p==='show'?smooth(split?1.6:1.4,split?2.55:2.32,a)*1.08:['place','pair','leave'].includes(p)?1.08:-1;
    s.line=p==='pair'?smooth(.75,1.56,a)*1.08:p==='leave'?1.08:-1;
    s.film=p==='prelude'?a:Math.max(12.62,COMES[g]+b);
  }
  return {
    s, back, advance, duration,
    seek(n:number,p:string,a:number){back(n,p);s.age=Math.max(0,Math.min(a,duration()));sample()},
    automate(){
      if(!s.auto && ['catch','try','predict','place'].includes(s.phase))s.age=Math.min(s.age,duration()-1.2);
      s.auto=true;
    },
    prelude(){back(0);phase('prelude')},
    tick(dt:number){
      s.clock+=dt;s.age+=dt;
      while(s.age>=duration()){
        if(!s.auto && ['catch','try','predict','place'].includes(s.phase))break;const extra=s.age-duration();advance();s.age=extra;}
      sample();
    }
  };
}

