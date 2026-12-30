import assert from 'node:assert/strict';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import { join } from 'node:path';

// Fixed steps of the actual route. The press is on the first frame following
// "Подъем!". The interactive gate is tested separately with a real key.
export async function record(page,dir,env){
  const fps=30;
  mkdirSync(dir,{recursive:true});
  if(env.FOLEY){
    const pcm=join(dir,'cabin.f32le');
    writeFileSync(pcm,'');
    await page.exposeFunction('sendSamples',data=>writeFileSync(pcm,Buffer.from(data,'base64'),{flag:'a'}));
    await page.evaluate(async()=>{
      const channel=await window.__life.soundtrack(),bytes=new Uint8Array(channel.buffer);
      for(let i=0;i<bytes.length;i+=49152){
        await window.sendSamples(btoa(String.fromCharCode(...bytes.subarray(i,i+49152))));
      }
    });
    console.log('48 kHz mono · 480 s');
  }
  await page.setViewportSize({width:1280,height:720});
  const from=Math.round(Number(env.FROM??0)*fps),end=Math.round(Number(env.TO??480)*fps);
  for(let i=from;i<end;i++){
    const name=join(dir,String(i).padStart(5,'0')+'.jpg');
    if(existsSync(name)&&!env.RETAKE)continue;
    await page.evaluate(t=>window.__life.seek(t,true),i/fps);
    const data=await page.screenshot({type:'jpeg',quality:94});
    assert.ok(data.length>6000,'empty frame '+i);
    writeFileSync(name,data);
    if(i%fps===0) {
      assert.equal(await page.locator('.cg-newbuild').count(),0,'version changed mid-take');
      console.log(i/fps,new Date().toISOString(),await page.evaluate(()=>window.__life.peak));
    }
  }
}
