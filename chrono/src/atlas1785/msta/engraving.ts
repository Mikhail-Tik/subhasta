import north from '../plate-0.bin?url&no-inline'
import middle from '../plate-1.bin?url&no-inline'
import {paper,type C} from './canvas'

// Same six full-resolution squares as the wall magnifier. Keep only the
// view rectangle. If decoding is unavailable the full proof remains usable.
let detail:C|undefined
export function prepareDetail(){
 if(!window.Worker||!window.OffscreenCanvas)return
 const worker=new Worker(new URL('../squares.ts',import.meta.url),{type:'module'})
 const c=paper(1040,1510)
 let n=0
 const request=()=>{
   if(n===6){detail=c;worker.terminate();return}
   const x=4+n%2,y=2+Math.floor(n/2)
   worker.postMessage({id:x+y*24,url:y<4?north:middle})
 }
 worker.onerror=()=>worker.terminate()
 worker.onmessage=({data})=>{
   if(data.failed){worker.terminate();return}
   const x=4+n%2,y=2+Math.floor(n/2)
   c.putImageData(new ImageData(data.bytes,727,706),Math.floor(722.5*x)-3152,702*y-1822)
   n++;request()
 }
 request()
}
export function engrave(c:C,scale:number){
 if(detail&&scale>.79)c.drawImage(detail.canvas,-520,-755)
}
