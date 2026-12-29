import {createServer} from 'vite';
import {join} from 'node:path';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
export async function six(page,dir){
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,watch:null},appType:'custom'});
  const {seat,hub,docks,lookBack,nearGlass,reflection}=await server.ssrLoadModule('/src/gagarin-zhizn/freedom.ts');
  const {journey}=await server.ssrLoadModule('/src/gagarin-zhizn/journey.ts');
  await server.close();
  assert.equal(await page.evaluate(()=>window.__life.recorded),true,'cabin recordings');
  const {TOUR,FROM=0,TO,DEMO,RETAKE}=process.env;
  const draw=(t,e)=>page.evaluate(({t,e})=>{
    const start=performance.now();
    window.__life.direct(t,e);
    return {ms:performance.now()-start,...window.__life.frame};
  },{t,e});
  if(TOUR){
    const fps=30;
    await page.setViewportSize({width:1280,height:720});
    for(const route of TOUR.split(' ')){
      const [start,seconds]={seat:[277,40],inside:[311,60]}[route];
      const dest=join(process.env.RECORD_DIR??dir,route);
      mkdirSync(dest,{recursive:true});
      const steps=DEMO?DEMO.split(' ').map(Number):Array.from({length:(Number(TO??seconds)-Number(FROM))*fps},(_,i)=>Number(FROM)+i/fps);
      for(const t of steps){
        const ranges=process.env.RANGES?JSON.parse(process.env.RANGES)[route]:undefined;
        if(ranges&&!ranges.some(([from,to])=>t>=from&&t<to))continue;
        const index=Math.round(t*fps),name=join(dest,String(index).padStart(5,'0')+'.jpg');
        if(!RETAKE&&existsSync(name))continue;
        const frame=await draw(start+t,journey(route,t));
        const data=await page.screenshot({type:'jpeg',quality:95});
        assert.ok(data.length>6000,name);
        writeFileSync(name,data);
        assert.ok(frame.calls<=200&&frame.triangles<=3000000,JSON.stringify({route,t,frame}));
        if(index%30===0||DEMO)console.log(route,t,new Date().toISOString(),frame);
      }
    }
    return;
  }
  const cameras=[...docks,seat,nearGlass,reflection,lookBack,hub];
  const {IMAGES='10 3 2 9 1 0 5 6 7 4 11 8',SIZE=800,WHEN=281}=process.env;
  await page.setViewportSize({width:+SIZE,height:+SIZE*9/16});
  for (const key of IMAGES.split(' ')){
    const [i,s=WHEN]=key.split('@');
    const eye=i==='f'?undefined:{...cameras[+i],free:+i<8||+i===12,back:1,mirror:+i===10?1:0};
    const frame=await page.evaluate(({t,e})=>{window.__life.direct(t,e);return window.__life.frame;},{t:+s,e:eye});
    await page.screenshot({type:'jpeg',quality:95,path:join(dir,'p'+key+'.jpg')});
    console.log(key,frame,new Date().toISOString());
  }
}

// Real mouse and keyboard events; unlike the render fixture, the clock,
// shutter, movement and collision handling are all live.
export async function roam(page,dir){
  await page.setViewportSize({width:800,height:450});
  await page.evaluate(()=>window.__life.seek(283));
  const state=()=>page.evaluate(()=>{const l=window.__life;return {time:l.time,mode:l.observe.mode,eye:l.observe.eye};});
  const settle=async()=>page.waitForFunction(()=>window.__life.settled&&!window.__life.observe.busy);
  await page.mouse.move(385,169);await page.mouse.down();await page.mouse.move(431,181,{steps:2});await page.mouse.up();
  await settle();
  const before=await state();
  assert.equal(before.mode,'seat');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.__life.time>285);
  await page.keyboard.press('Space');
  await settle();
  const after=await state();
  assert.deepEqual(before.eye,after.eye);
  assert.ok(after.time>before.time);
  await page.keyboard.press('b');await settle();
  assert.equal((await state()).eye.mirror,1);
  await page.keyboard.press('o');await settle();
  assert.ok((await state()).eye.free);
  for(const i of [0,1,2]){
    await page.mouse.move(112+i*13,352);
    await page.locator('[data-port="'+i+'"]').click();await settle();
    assert.equal((await state()).mode,'inside');
  }
  await page.keyboard.press('h');await settle();
  assert.equal((await state()).mode,'seat');
  await page.keyboard.press('0');await settle();
  assert.equal((await state()).mode,'film');
  await page.evaluate(()=>window.__life.seek(369));
  const [x,y]=await page.evaluate(()=>window.__life.screen(26));
  await page.mouse.click(x*800,y*450);await settle();
  await page.screenshot({path:join(dir,'hold.jpg'),type:'jpeg',quality:95});
  await page.locator('.info').click();
  assert.match(await page.locator('aside').innerText(),/479/);
  await page.keyboard.press('Escape');
  console.log('roam',before,after);
}
