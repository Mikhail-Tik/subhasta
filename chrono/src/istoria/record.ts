import {inquiry} from './inquiry';
import {ticket} from './editor';
import { isNumber } from './year';
export interface Mark { step:number; misses:number; helped:boolean; done:boolean; first:boolean; round:number }
export interface RecordBook { revision:number; tasks:Record<number,Mark>; last:number; labels:string[]; portrait:string[]; labs:string[]; road:boolean; map:boolean; project:string[]; recalled:number[] }
export const empty=():Mark=>({step:0,misses:0,helped:false,done:false,first:false,round:0});
export const clean=():RecordBook=>({revision:0,tasks:{},last:0,labels:[],portrait:[],labs:[],road:false,map:false,project:[],recalled:[]});
const good=(v:unknown,max=10000):number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max?v:0;
export const storageKey='chrono.istoria.8.v1';
export function read(raw:string|null):RecordBook{
 const b=clean();
 if(!raw)return b;
 try{
  const s=JSON.parse(raw);
  if(!s||typeof s!=='object')return b;
  b.revision=good(s.revision,Number.MAX_SAFE_INTEGER);
  b.last=good(s.last,102);
  b.road=s.road===true;b.map=s.map===true;
  for(const field of ['project','portrait'] as const)if(Array.isArray(s[field]))b[field]=s[field].slice(0,5).map((x:unknown)=>typeof x==='string'?x.slice(0,650):'');
  if(Array.isArray(s.labels))b.labels=[...new Set<string>(s.labels.filter((v:unknown)=>typeof v==='string'&&ticket(v)))];
  if(Array.isArray(s.labs))b.labs=[...new Set<string>(s.labs.filter((v:unknown)=>typeof v==='string'&&(/^voices-[1-9]\d{1,2}$/.test(v)&&!!inquiry(Number(v.slice(7)))||/^(?:yards|engine|coast|school|taxes|gazette|france|bread|council|time|doc-(?:5|13|17|18|26|32))$/.test(v))))];
  if(Array.isArray(s.recalled))b.recalled=[...new Set<number>(s.recalled.filter(isNumber))];
  for(const [k,m] of Object.entries(s.tasks??{}) as [string,Partial<Mark>][]){
    if(!isNumber(+k)||!m||typeof m!=='object')continue;
    const step=good(m.step,3),done=m.done===true||step===3;
    b.tasks[+k]={step,done,misses:good(m.misses),helped:m.helped===true,round:good(m.round),first:done&&m.first===true};
  }
 }catch{return clean()}
 return b;
}
// Apply only changes made on this screen. An older tab must not put a
// cleared notebook back, nor replace work in other lessons or text fields.
export function reconcile(base:RecordBook,local:RecordBook,remote:RecordBook){
 if(base.revision!==remote.revision)return remote;
 const out=read(JSON.stringify(remote));
 if(local.last!==base.last)out.last=local.last;
 for(const [k,m] of Object.entries(local.tasks)){
  if(JSON.stringify(m)===JSON.stringify(base.tasks[+k]))continue;
  const newer=out.tasks[+k];
  const overwrite=!newer||JSON.stringify(newer)===JSON.stringify(base.tasks[+k])||
    m.round>newer.round||m.round===newer.round&&m.step>=newer.step;
  out.tasks[+k]={...(overwrite?m:newer),done:!!newer?.done||m.done,first:!!newer?.first||m.first};
 }
 for(const field of ['project','portrait'] as const){
  if(!local[field].length)continue;
  out[field]=Array.from({length:5},(_,i)=>(local[field][i]??"")!==(base[field][i]??"")?(local[field][i]??''):(remote[field][i]??''));
 }
 out.road||=local.road;out.map||=local.map;
 for(const field of ['labels','labs'] as const)out[field]=[...new Set([...remote[field],...local[field]])];
 const dropped=base.recalled.filter(n=>!local.recalled.includes(n));
 out.recalled=[...new Set([...remote.recalled.filter(n=>!dropped.includes(n)),...local.recalled.filter(n=>!base.recalled.includes(n))])];
 return out;
}
export function notebook(){
 const book=clean();
 let snapshot='',blocked=false;
 const refresh=()=>{
  if(blocked)return;
  try{
    const raw=localStorage.getItem(storageKey);
    Object.assign(book,read(raw));
    snapshot=JSON.stringify(book);
  }catch{blocked=true}
 };
 const save=(clear=false)=>{
  if(blocked)return 'blocked';
  try{
    const current=localStorage.getItem(storageKey);
    const remote=read(current),base=read(snapshot);
    if(!clear&&remote.revision!==base.revision){refresh();return 'reset'}
    if(clear)book.revision=remote.revision+1;
    const text=JSON.stringify(book);
    const merged=clear||current===snapshot?text:JSON.stringify(reconcile(base,book,remote));
    if(current!==merged)localStorage.setItem(storageKey,merged);
    snapshot=text;
    return 'ok';
  }catch{blocked=true;return 'blocked'}
 };
 refresh();
 return {book,refresh,save};
}
export function beginAgain(m:Mark):Mark{return {...empty(),done:m.done,first:m.first,round:m.round+1}}
export function step(m:Mark,choice:number){
 if(m.step>=3||!Number.isInteger(choice)||choice<0||choice>2)return false;
 if(m.step!==choice){m.misses++;return false}
 m.step++;
 if(m.step===3){m.done=true;m.first||=!m.misses&&!m.helped}
 return true;
}
export {shuffle} from './shuffle';
