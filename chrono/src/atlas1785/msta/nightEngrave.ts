import north from '../plate-0.bin?url&no-inline'
import middle from '../plate-1.bin?url&no-inline'
import {type C,paper} from './canvas'
import {fade} from './pilot'
import {print} from './chart'

// Keep the full-resolution copperplate at its own scale. A scan point
// is one screen point at 1280 × 720. Twer (3627, 2735) is our datum.
function onSheet(c:C){
 c.translate(708,430);c.rotate(-76*Math.PI/180)
 c.translate(-3627,-2735)
 c.imageSmoothingQuality='high'
}
let full:HTMLCanvasElement|undefined,loading=false
let proofSeen=false,firstDetail:number|undefined
async function stripe(url:string){
 const response=await fetch(url)
 if(!response.ok)throw Error('plate')
 const bytes=await response.arrayBuffer(),index=new DataView(bytes)
 if(index.getUint32(0)===0x53424832)throw Error('sealed plate')
 const off=4+index.getUint32(0,true)
 const blob=new Blob([bytes.slice(off+4,off+4+index.getUint32(off,true))],{type:'image/webp'})
 if(typeof createImageBitmap==='function'){
   try{return await createImageBitmap(blob)}catch{/* Try the regular image decoder. */}
 }
 const img=new Image(),src=URL.createObjectURL(blob)
 try{img.src=src;await img.decode();return img}finally{URL.revokeObjectURL(src)}
}
export async function warmScan(){
 if(loading)return
 loading=true
 try{
   // Each square has a four-pixel bleed on every side. Publish the
   // entire print atomically once both squares have been placed.
   const c=paper(1280,720)
   onSheet(c)
   const first=await stripe(north)
   c.drawImage(first,2886,-4)
   if('close' in first)first.close()
   const last=await stripe(middle)
   c.drawImage(last,2886,2804)
   if('close' in last)last.close()
   full=c.canvas
 }catch{loading=false}
}
export function engraving(c:C,time=performance.now()/1000){
 let detail=full?1:0
 if(full&&proofSeen){
   firstDetail??=time
   detail=fade((time-firstDetail)/.54)
   if(detail>=1)proofSeen=false
 }
 if(!full||detail<1){
   if(!full)proofSeen=true
   c.fillStyle='#efdbb1';c.fillRect(0,0,1280,720)
   if(print.naturalWidth){
     c.save();onSheet(c)
     c.drawImage(print,0,0,17340,8423)
     c.restore()
   }
 }
 if(full&&detail>0){
   c.save();c.globalAlpha*=detail;c.drawImage(full,0,0);c.restore()
 }
}
