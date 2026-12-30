export type C=CanvasRenderingContext2D
export function paper(w:number,h:number){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})!
}
export function random(seed=33){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function patch(c:C,color:string|CanvasGradient,x:number,y:number,...a:number[]){
 c.fillStyle=color;c.beginPath();c.moveTo(x,y)
 for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
 c.closePath();c.fill()
}
export function line(c:C,color:string|CanvasGradient,w:number,x:number,y:number,u:number,v:number){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
export function grad(c:C,y:number,h:number,...colors:string[]){
 const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
}
