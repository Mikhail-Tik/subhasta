import {grad,type C} from './canvas'
import {fade} from './pilot'
import {type Night} from './nightJourney'

// Keep one opaque impression at the original resolution. Normal river
// frames need neither a second drawing nor a copy to another surface.
export function leaf(){
 let last='',turn='',start=0
 const sheet=document.createElement('canvas')
 const print=sheet.getContext('2d',{alpha:false})!
 function reset(){last=turn=''}
 function before(c:C,s:Night){
   const view=s.stage+(s.planning?'p':'')
   if(last!==view){
     if(last&&view!=='2'){
       const {a,e,f}=c.getTransform()
       const w=Math.round(1280*a),h=Math.round(720*a)
       if(sheet.width!==w||sheet.height!==h){sheet.width=w;sheet.height=h}
       print.drawImage(c.canvas,e,f,1280*a,720*a,0,0,w,h)
       turn=view;start=s.time
     }
     last=view
   }
 }
 function show(c:C,s:Night,paint:()=>void){
   const t=fade((s.time-start)/(turn==='3'?1.26:1.03))
   if(!turn||t>=1){turn='';paint();return}
   const incoming=turn==='3'||turn==='4'||turn.endsWith('p')
   const y=720*(incoming?1-t:t)
   if(incoming)c.drawImage(sheet,0,0,1280,720)
   else paint()
   c.save()
   c.translate(0,y)
   const bend=Math.sin(Math.PI*t)
   const rise=turn==='8'?0:bend*22
   // The lower edge stays on the knees as the folded leaf opens.
   if(turn==='3'){
     c.translate(640,0);c.scale(.65+t*.35,.58+t*.42);c.translate(-640,0)
   }
   c.fillStyle=grad(c,-36,36,'#1e130700','#1e130797')
   c.fillRect(0,-36,1280,36)
   c.beginPath();c.rect(0,0,1280,720);c.clip()
   if(incoming)paint()
   else c.drawImage(sheet,0,0,1280,720)
   if(rise>.05){
     c.fillStyle=grad(c,0,rise*1.7,'#785030','#f2da9e','#c2a476','#60422900')
     c.fillRect(0,0,1280,rise*1.7)
   }
   c.restore()
 }
 return {before,show,reset}
}
