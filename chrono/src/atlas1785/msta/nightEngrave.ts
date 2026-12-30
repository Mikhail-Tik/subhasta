import north from '../plate-0.bin?url&no-inline'
import middle from '../plate-1.bin?url&no-inline'
import {type C,paper} from './canvas'
import {print} from './chart'

// TwER is at (3627, 2735) on the 17340 × 8423 scan. Use the original
// copperplate squares, four pixels of overlap on each side. The two large
// WebPs already packed in the cabinet cover this view in its entirety.
function onSheet(c:C){
 c.translate(780,485);c.rotate(-76*Math.PI/180)
 c.scale(1.85,1.85);c.translate(-3627,-2735)
 c.imageSmoothingQuality='high'
}
let full:HTMLCanvasElement|undefined,loading=false
async function stripe(url:string){
 const response=await fetch(url)
 if(!response.ok)throw Error('plate')
 const bytes=await response.arrayBuffer(),index=new DataView(bytes)
 const off=4+index.getUint32(0,true)
 const blob=new Blob([bytes.slice(off+4,off+4+index.getUint32(off,true))],{type:'image/webp'})
 if(typeof createImageBitmap==='function')return createImageBitmap(blob)
 const img=new Image(),src=URL.createObjectURL(blob)
 try{img.src=src;await img.decode();return img}finally{URL.revokeObjectURL(src)}
}
export async function warmScan(){
 if(loading)return
 loading=true
 try{
   // Both pieces are decoded once. Leave the scan of the full sheet in
   // place until both are drawn. Never expose white or partial tiles.
   const c=paper(1792,1008)
   c.scale(1.4,1.4);onSheet(c)
   const first=await stripe(north)
   c.drawImage(first,2886,-4)
   if('close' in first)first.close()
   const last=await stripe(middle)
   c.drawImage(last,2886,2804)
   if('close' in last)last.close()
   full=c.canvas
 }catch{loading=false}
}
export function engraving(c:C){
 if(full){c.drawImage(full,0,0,1280,720);return}
 c.fillStyle='#efdbb1';c.fillRect(0,0,1280,720)
 if(print.naturalWidth){
   c.save();onSheet(c)
   c.drawImage(print,0,0,17340,8423)
   c.restore()
 }
}
