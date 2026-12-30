import * as T from 'three';
import north from './plate-0.bin?url&no-inline';
import middle from './plate-1.bin?url&no-inline';
import south from './plate-2.bin?url&no-inline';
import {clamp,unit,W,H} from './route';

const count=28, stride=727*706*4;
export function tiles(){
  const worker=new Worker(new URL('./squares.ts',import.meta.url),{type:'module'});
  const bytes=new Uint8Array(stride*count),maps=new T.DataArrayTexture(bytes,727,706,count);
  maps.magFilter=maps.minFilter=T.LinearFilter;
  maps.addLayerUpdate(0);maps.needsUpdate=true;
  const lookup=new Uint8Array(24*12*4),index=new T.DataTexture(lookup,24,12);
  index.needsUpdate=true;
  const slots=Array.from({length:count},()=>({id:-1,seen:-1}));
  let busy=false, frame=0;
  const failed=new Set<number>();
  let result:{id:number;bytes:Uint8ClampedArray}|undefined;
  worker.onmessage=e=>{
    if(e.data.failed){failed.add(e.data.id);busy=false;}
    else result=e.data;
  };
  worker.onerror=()=>{busy=false;};
  function update(x:number,y:number,distance:number,dt:number,aspect:number){
    frame++;
    let dirty=false;
    if(result){
      busy=false;
      const slot=slots.reduce((a,b)=>a.seen<=b.seen?a:b), layer=slots.indexOf(slot);
      if(slot.id>=0)lookup.fill(0,slot.id*4,slot.id*4+4);
      bytes.set(result.bytes,stride*layer);
      maps.addLayerUpdate(layer);maps.needsUpdate=true;
      slot.seen=frame;slot.id=result.id;lookup[result.id*4]=layer+1;
      dirty=true; result=undefined;
    }
    for(const slot of slots){
      const k=slot.id*4+1;
      if(slot.id>=0&&lookup[k]<255){
        lookup[k]=Math.min(255,lookup[k]+Math.max(1,Math.round(Math.min(.06,dt)*640)));
        dirty=true;
      }
    }
    if(dirty)index.needsUpdate=true;
    if(distance>.39)return busy;
    const cx=clamp((x/unit+W/2)/722.5,0,23.99),cy=clamp((H/2-y/unit)/702,0,11.99);
    const wanted:number[]=[];
    for(let r=Math.max(0,Math.floor(cy)-3);r<=Math.min(11,Math.floor(cy)+3);r++)
      for(let c=Math.max(0,Math.floor(cx)-4);c<=Math.min(23,Math.floor(cx)+4);c++)wanted.push(c+r*24);
    const score=(i:number)=>((i%24+.5-cx)/clamp(aspect,1,1.65))**2+(Math.floor(i/24)+.5-cy)**2;
    wanted.sort((a,b)=>score(a)-score(b));
    let next=-1;
    for(const n of wanted.slice(0,22)){
      const i=lookup[n*4];
      if(i)slots[i-1].seen=frame;
      else if(next<0&&!failed.has(n))next=n;
    }
    if(!busy&&next>=0){
      busy=true;worker.postMessage({id:next,url:[north,middle,south][Math.floor(next/96)]});
    }
    return busy||dirty;
  }
  return {maps,index,update};
}
