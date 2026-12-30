import type { Touch } from './cuts';
export type Position=[number,number];
export interface DeskAPI {
  start():void; close():void; name():string; hold(on:boolean):void; targets():Position[];
}
export function cards(_root:HTMLElement,_signal:AbortSignal,_play:(key:Touch,gain?:number,rate?:number)=>void,_replay:()=>void):DeskAPI {
  return {start(){},close(){},name(){return ''},hold(){},targets(){return []}};
}
