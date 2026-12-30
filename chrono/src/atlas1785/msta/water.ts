import heights from './relief.json'
import {clamp} from './pilot'

export const cols=heights[0].length,rows=heights.length
export const height=heights.flat(),left=180,top=148,sx=9.4,sy=7.5
export const xOf=(i:number)=>left+i%cols*sx,yOf=(i:number)=>top+Math.floor(i/cols)*sy
export const cell=(x:number,y:number)=>Math.round(clamp((y-top)/sy,0,rows-1))*cols+Math.round(clamp((x-left)/sx,0,cols-1))
export const side=new Int8Array(height.length)
export const downstream=new Int16Array(height.length).fill(-1)
export const divide:number[]=[]
const near=(i:number)=>{
 const list:number[]=[]
 for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   const k=i+y*cols+x
   if((x||y)&&k>=0&&k<height.length&&Math.abs(i%cols-k%cols)<=1)list.push(k)
 }
 return list
}
// Priority flood from the two open margins. On flats, follow a predecessor
// reached earlier by the flood. Then prefer the steepest of the lower neighbours.
function drain(){
 const level=height.slice(),queue:number[]=[],order:number[]=[]
 const push=(i:number)=>{
   let lo=0,hi=queue.length
   while(lo<hi){
     const mid=(lo+hi)>>1
     if(level[queue[mid]]>level[i])lo=mid+1
     else hi=mid
   }
   queue.splice(lo,0,i)
 }
 for(let y=0;y<rows;y++)for(const x of [0,cols-1]){
   side[y*cols+x]=x?2:1;push(y*cols+x)
 }
 while(queue.length){
   const i=queue.pop()!
   order.push(i)
   for(const k of near(i))if(!side[k]){
     side[k]=side[i];downstream[k]=i
     level[k]=Math.max(level[k],level[i])
     push(k)
   }
 }
 for(const i of order){
   if(downstream[i]<0)continue
   let grade=0
   for(const k of near(i)){
     const slope=(level[i]-level[k])/Math.hypot((i%cols-k%cols)*66,Math.floor(i/cols)-Math.floor(k/cols)?62:0)
     if(slope>grade){grade=slope;downstream[i]=k}
   }
   side[i]=side[downstream[i]]
 }
 for(const i of order)if(near(i).some(k=>side[i]!==side[k]))divide.push(i)
}
drain()
export const closest=(x:number,y:number)=>divide.reduce((a,b)=>
 (xOf(a)-x)**2+(yOf(a)-y)**2<(xOf(b)-x)**2+(yOf(b)-y)**2?a:b)
export function trail(i:number){
 const path:number[]=[]
 for(let k=i;k>=0;k=downstream[k])path.push(k)
 return path
}
