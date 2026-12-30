// Decode away from the drawing thread. One 2898 × 2816 WebP carries
// a four-pixel bleed. Each child keeps two pixels of that overlap.
const bands = new Map<string,Promise<Blob[]>>();
const decoded = new Map<number,ImageBitmap>();
async function tile(id:number,url:string){
  const x=id%24,y=Math.floor(id/24),n=Math.floor(y/4)*6+Math.floor(x/4);
  if(!bands.has(url))bands.set(url,fetch(url).then(async r=>{
    if(!r.ok)throw Error('atlas');
    const data=new DataView(await r.arrayBuffer()); let at=0;
    return Array.from({length:6},()=>{
      const bytes=data.getUint32(at,true);at+=4;
      const blob=new Blob([new Uint8Array(data.buffer,at,bytes)],{type:'image/webp'});
      at+=bytes;return blob;
    });
  }));
  if(!decoded.has(n)){
    const blob=(await bands.get(url)!)[n%6];
    const image=await createImageBitmap(blob);
    if(decoded.size>=3){
      const first=decoded.keys().next().value!;
      decoded.get(first)!.close(); decoded.delete(first);
    }
    decoded.set(n,image);
  }
  const c=new OffscreenCanvas(727,706).getContext('2d',{willReadFrequently:true})!;
  c.drawImage(decoded.get(n)!, -2-Math.floor(x%4*722.5),-2-y%4*702);
  const bytes=c.getImageData(0,0,727,706).data;
  self.postMessage({id,bytes},{transfer:[bytes.buffer]});
}
self.onmessage=({data:{id,url}})=>void tile(id,url).catch(()=>self.postMessage({id,failed:true}));
export {};
