import { ease, track, type Track } from './route';

export type Way='post'|'horse';
export const fork=73, finish=117;
export const roadTime=(s:number)=>s<=64?s:s>=fork?s-3:track(s,[[64,64],[66.4,65.1],[68.1,66],[69.7,66.85],[71.1,68.1],[73,70]]);
export const roadHeight=(z:number)=>.015+.083*(ease(18,18.6,z)-ease(25.45,26,z));
const mileage:Track=[[84.76,0],[85.16,.174],[85.45,.287],[86,.995],[88,4.457],[92,12.897],[96,21.68],[101,33.16],[107,48.695],[114,67.316]];
const lane:Track=[[0,1.26],[3,1.17],[11,.144],[14,.179],[22,.882],[33,1.16],[39,.694],[46,.38],[58,-1.162],[68,-1.254],[76,0]];
export function progressOf(t:number){
  const d=track(t,mileage);
  const z=1.373+d;
  const x=track(d,lane),yaw=Math.atan((track(d+1.7,lane)-track(d-1.7,lane))/3.4);
  const pull=ease(84.73,85.73,t);
  const tug=Math.sin((t-84.76)*9.8)*ease(84.76,85.04,t)*(1-ease(85.04,86.36,t));
  const rattle=(.009*Math.sin(d*6.55)+.0036*Math.sin(d*14.6)+.007*Math.sin(d*1.75))*pull;
  return {x,z,d,yaw,pull,tug,rattle};
}
export function choiceOf(x:number,z:number):Way|null {
  if(Math.hypot(x-1.26,z-.52)<1.96)return 'post';
  if(Math.hypot(x+1.39,z-.23)<1.83)return 'horse';
  return null;
}
export const byPost=(t:number)=>ease(70,72.75,t)*(1-ease(79.97,81.97,t));
