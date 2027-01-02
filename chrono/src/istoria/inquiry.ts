import source from './data/inquiries.json';
export interface Evidence {
  role:string; piece:string; where:string; ask:string; key:string;
}
export interface Inquiry {
  number:number; title:string; era:string; intro:string; question:string;
  claim:string; verdict:number; cards:Evidence[]; solution:string; limit:string; extra:string;
  edition:string; url:string; more?:string[][];
}
export const inquiries:Inquiry[]=source;
export const inquiry=(n:number)=>inquiries.find(c=>c.number===n);
export const decisions=['Подтверждено','Опровергнуто','Данных мало'] as const;
export const letters='АБВГ';

// The two votes and the participants’ choices belong to the discussion only.
// Two cited pieces are a prompt for oral argument. They are not graded by the app.
export function table(){
 const read=new Set<number>(), cited=new Set<number>();
 let first=-1,last=-1,complete=false;
 const card=(n:number)=>Number.isInteger(n)&&n>=0&&n<letters.length;
 const choice=(n:number)=>Number.isInteger(n)&&n>=0&&n<decisions.length;
 const ready=()=>read.size===letters.length&&cited.size===2;
 return {
   get first(){return first},get last(){return last},get complete(){return complete},
   initial(n:number){if(first<0&&choice(n))first=n},
   open(n:number){if(first>=0&&card(n)&&!complete)read.add(n)},
   has(n:number){return read.has(n)},get count(){return read.size},
   selected(n:number){return cited.has(n)},get total(){return cited.size},
   cite(n:number){
     if(complete||!read.has(n))return;
     if(!cited.delete(n)&&cited.size<2)cited.add(n);
     last=-1;
   },
   ready, vote(n:number){if(ready()&&choice(n)&&!complete)last=n},
   finish(){if(ready()&&choice(last))complete=true},
 };
}
