export interface Moment {index:number;sign:string;phase:string;age:number;clock:number;film:number;acted:boolean;auto?:boolean}
export interface Controls {
  hold(yes:boolean):void; restart():void; signal:AbortSignal;
  prelude?:()=>void; targets?:()=>[number,number][]; fast?:()=>boolean; back?:(n:number, phase?:string)=>void;seek?:(n:number,phase:string,age:number)=>void
}
export function lesson(_root:HTMLElement, _controls:Controls){
  return { step(_s:Moment){}, end(){}, dispose(){} };
}
