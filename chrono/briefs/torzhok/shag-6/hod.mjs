// Run with Node 24 from chrono. Use the same advance and contact cycle
// as the G-1 leg solve. Store the station of each hoof at landing.
import {runnerImport} from 'vite';
import {writeFileSync} from 'node:fs';
const {module:{progressOf}}=await runnerImport('./src/field3d/torzhok/postroad.ts',{configFile:false});
const hits=[];
for(const shaft of [true,false]){
  const stride=shaft?1.748:1.812;
  let last;
  for(let i=84*30;i<114*30;i++){
    const t=i/30,{d,z}=progressOf(t);
    const f=Math.max(0,Math.min(1,(t-(shaft?84.64:84.18))/(shaft?1:1.01)));
    const k=f*f*(3-2*f);
    const advance=shaft?.075*k:-.188+.35*k+.053*k*Math.sin(d*.86);
    const q=4*(8+(d+advance)/stride+(shaft?.42:.22));
    if(k&&last!==undefined&&Math.floor(q)>Math.floor(last)){
      const hoof=[0,2,1,3][Math.floor(q)%4];
      hits.push([Number((t+3).toFixed(4)),shaft,Number((z+2.936+advance+(hoof<2?.56:-.624)+.3195*stride).toFixed(3))]);
    }
    last=q;
  }
}
writeFileSync(new URL('hod.json',import.meta.url),JSON.stringify(hits.sort((a,b)=>a[0]-b[0]))+'\n');
