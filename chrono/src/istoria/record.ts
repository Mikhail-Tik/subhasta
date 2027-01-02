import {ticket} from './editor';
import { isNumber } from './year';
export interface Mark { step:number; misses:number; helped:boolean; done:boolean; first:boolean; round:number }
export interface RecordBook { tasks:Record<number,Mark>; last:number; labels:string[]; portrait:string[]; labs:string[]; road:boolean; map:boolean; project:string[]; recalled:number[] }
export const empty=():Mark=>({step:0,misses:0,helped:false,done:false,first:false,round:0});
export const clean=():RecordBook=>({tasks:{},last:0,labels:[],portrait:[],labs:[],road:false,map:false,project:[],recalled:[]});
const good=(v:unknown,max=10000):number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max?v:0;
const storageKey='chrono.istoria.8.v1';
export function read(raw:string|null):RecordBook{
 const b=clean();
 if(!raw)return b;
 try{
  const s=JSON.parse(raw);
  if(!s||typeof s!=='object')return b;
  b.last=good(s.last,102);
  b.road=s.road===true;b.map=s.map===true;
  for(const field of ['project','portrait'] as const)if(Array.isArray(s[field]))b[field]=s[field].slice(0,5).map((x:unknown)=>typeof x==='string'?x.slice(0,650):'');
  if(Array.isArray(s.labels))b.labels=[...new Set<string>(s.labels.filter((v:unknown)=>typeof v==='string'&&ticket(v)))];
  if(Array.isArray(s.labs))b.labs=[...new Set<string>(s.labs.filter((v:unknown)=>typeof v==='string'&&/^(?:yards|engine|coast|school|taxes|gazette|france|bread|council|time|doc-(?:5|13|17|18|26|32))$/.test(v)))];
  if(Array.isArray(s.recalled))b.recalled=[...new Set<number>(s.recalled.filter(isNumber))];
  for(const [k,m] of Object.entries(s.tasks??{}) as [string,Partial<Mark>][]){
    if(!isNumber(+k)||!m||typeof m!=='object')continue;
    const step=good(m.step,3),done=m.done===true||step===3;
    b.tasks[+k]={step,done,misses:good(m.misses),helped:m.helped===true,round:good(m.round),first:done&&m.first===true};
  }
 }catch{return clean()}
 return b;
}
export function getBook(){try{return read(localStorage.getItem(storageKey))}catch{return clean()}}
export function persist(book:RecordBook){try{localStorage.setItem(storageKey,JSON.stringify(book));return true}catch{return false}}
export function beginAgain(m:Mark):Mark{return {...empty(),done:m.done,first:m.first,round:m.round+1}}
export function step(m:Mark,choice:number){
 if(m.step>=3||!Number.isInteger(choice)||choice<0||choice>2)return false;
 if(m.step!==choice){m.misses++;return false}
 m.step++;
 if(m.step===3){m.done=true;m.first||=!m.misses&&!m.helped}
 return true;
}
export {shuffle} from './shuffle';
