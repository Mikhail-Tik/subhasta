// Fixed presentation times, same scene, portal, subtitles, camera and WebAudio
// graph as playback. Chromium compositor screenshots include all CSS effects.
// Split takes are resumable at any frame. No image interpolation or AI audio.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function record(page, dir, opts) {
  const fps=12;
  const from=Number(opts.FROM??0),to=Number(opts.TO??240);
  mkdirSync(dir,{recursive:true});
  await page.setViewportSize({width:960,height:540});
  if(opts.FOLEY){
    const pcm=join(dir,'noise.f32le');
    writeFileSync(pcm,'');
    await page.exposeFunction('sendSamples',data=>writeFileSync(pcm,Buffer.from(data,'base64'),{flag:'a'}));
    await page.evaluate(async()=>{
      const channel=await window.__flight.soundtrack(), bytes=new Uint8Array(channel.buffer);
      for(let i=0;i<bytes.length;i+=49152){
        await window.sendSamples(btoa(String.fromCharCode(...bytes.subarray(i,i+49152))));
      }
    });
    console.log('Recorded the Web Audio graph at 48 kHz.');
  }
  for(let i=Math.round(from*fps);i<Math.round(to*fps);i++){
    const path=join(dir,String(i).padStart(5,'0')+'.jpg');
    if(existsSync(path)&&!opts.RETAKE)continue;
    const t=i/fps;
    const outside=!!opts.EXTERIOR&&t>=100&&t<105;
    await page.evaluate(([t,side])=>{
      window.__flight.seek(t,true);
      if(side)document.querySelector('#side').click();
    },[t,outside]);
    if(outside||i===from*fps||i%fps===0||t===118||t===126) {
      await page.waitForFunction(()=>window.__flight.settled);
    }
    const data=await page.screenshot({type:'jpeg',quality:94});
    assert.equal(await page.locator('.cg-newbuild').count(),0,'build changed during take at '+t);
    assert.ok(data.length>6000,'empty frame at '+t);
    writeFileSync(path,data);
    if(i%fps===0)console.log('second',t,'bytes',data.length,new Date().toISOString());
  }
}
