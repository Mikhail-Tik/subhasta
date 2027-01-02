import type {Room} from './routes';
import { practical } from './practical';
export interface Actions {back:()=>void;finish:()=>void;courier:()=>void}
let resetMap:(()=>void)|undefined;
let resetTime:(()=>void)|undefined;
export function clearRounds(){
 resetMap?.();
 resetTime?.();
}
export async function activitiesRoom(ctx:Room,a:string,b:string,n:number,actions:Actions){
 const {signal,host}=ctx;
 if(a==='time'){
  const mod=await import('./time');
  if(!signal.aborted){resetTime=mod.resetTime;return mod.time(host,actions)}
 }else if(a==='atlas'){
  const mod=await import('./atlas');
  if(!signal.aborted){resetMap=mod.resetAtlas;return mod.atlas(host,actions)}
 }else if(a==='source'){
  const mod=await import('./archive');if(!signal.aborted)return mod.archive(host,n,actions);
 }else if(['engine','coast','yards'].includes(b)){
  const mod=await import('./bench');if(!signal.aborted)return mod.bench(host,b,actions);
 }else return practical(ctx,b,actions);
}
