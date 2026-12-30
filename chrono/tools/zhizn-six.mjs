import {createServer} from 'vite';
import {join} from 'node:path';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
export async function six(page,dir){
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,watch:null},appType:'custom'});
  const {seat,hub,docks,lookBack,nearGlass,reflection}=await server.ssrLoadModule('/src/gagarin-zhizn/freedom.ts');
  const {journey}=await server.ssrLoadModule('/src/gagarin-zhizn/journey.ts');
  const {vantage,circuit,passagePad}=await server.ssrLoadModule('/src/gagarin-zhizn/outer.ts');
  await server.close();
  assert.equal(await page.evaluate(()=>window.__life.recorded),true,'cabin recordings');
  const {TOUR,FROM=0,TO,DEMO,RETAKE}=process.env;
  const draw=(t,e,o)=>page.evaluate(({t,e,o})=>{
    const start=performance.now();
    window.__life.direct(t,e,o);
    return {ms:performance.now()-start,...window.__life.frame};
  },{t,e,o});
  if(process.env.PROBE){
    const size=Number(process.env.SIZE??800);
    await page.setViewportSize({width:size,height:size*9/16});
    for(const key of process.env.PROBE.split(' ')){
      const time=+key;
      if(key.startsWith('g')){
        const {eye,out}=passagePad(Number(key.slice(1)));
        console.log(key,await draw(55,eye,out));
      }else if(key.startsWith('a')){
        const [height,distance,angle,cut]=key.slice(1).split(',').map(Number);
        console.log(key,await draw(55,undefined,{...vantage(true),height,distance,angle,cut}));
      }else if(key==='block'){
        console.log(key,await draw(289,undefined,{...vantage(),block:true}));
      }else{
        const {eye,out}=circuit(time);
        console.log(key,await draw(Number(process.env.WHEN??269)+time,eye,out));
      }
      await page.screenshot({type:'jpeg',quality:94,path:join(dir,'o'+key+'.jpg')});
    }
    return;
  }
  if(TOUR){
    const fps=30;
    await page.setViewportSize({width:1280,height:720});
    for(const route of TOUR.split(' ')){
      const [start,seconds]={seat:[277,40],inside:[311,60],outside:[Number(process.env.WHEN??269),40]}[route];
      const dest=join(process.env.RECORD_DIR??dir,route);
      mkdirSync(dest,{recursive:true});
      const steps=DEMO?DEMO.split(' ').map(Number):Array.from({length:(Number(TO??seconds)-Number(FROM))*fps},(_,i)=>Number(FROM)+i/fps);
      for(const t of steps){
        const ranges=process.env.RANGES?JSON.parse(process.env.RANGES)[route]:undefined;
        if(ranges&&!ranges.some(([from,to])=>t>=from&&t<to))continue;
        const index=Math.round(t*fps),name=join(dest,String(index).padStart(5,'0')+'.jpg');
        if(!RETAKE&&existsSync(name))continue;
        const {eye,out}=route==='outside'?circuit(t):{eye:journey(route,t)};
        const frame=await draw(start+t,eye,out);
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

// Exercise the live input path separately from the fixed-time camera route.
export async function exterior(page,dir){
  await page.setViewportSize({width:800,height:450});
  const seek=t=>page.evaluate(t=>window.__life.seek(t),t);
  const settle=()=>page.waitForFunction(()=>window.__life.settled&&!window.__life.observe.busy);
  const at=async label=>{
    await settle();
    const state=await page.evaluate(()=>{
      const {around,observe,frame}=window.__life;
      return {mode:observe.mode,active:around.active,...around.view?.out,...frame};
    });
    console.log(label,state);
    return state;
  };
  const press=async key=>{await page.keyboard.press(key);return at(key);};
  const click=async id=>{
    await page.mouse.move(364,236);
    await page.locator(id).click();
    return at(id);
  };
  const shot=key=>page.screenshot({path:join(dir,key+'.jpg'),quality:94,type:'jpeg'});
  await seek(281);
  assert.equal((await press('x')).turn,1);
  assert.equal((await press('c')).cut,1);
  await shot('section');
  assert.equal((await click('#stage')).block,true);
  await shot('stage');
  assert.equal((await click('#stage')).block,false);
  assert.equal((await click('#peek')).zoom,1);
  assert.ok(await page.locator('button.info').isHidden());
  await shot('peek');
  assert.equal((await press('h')).mode,'seat');
  assert.equal((await press('0')).mode,'film');
  await seek(99);
  assert.equal((await press('x')).pad,true);
  assert.equal((await press('c')).cut,0);
  assert.equal((await click('[data-height="-2.8"]')).height,-2.8);
  await shot('nozzles');
  assert.equal((await click('[data-height="31.6"]')).height,31.6);
  assert.equal((await press('c')).cut,1);
  await shot('nose');
  assert.equal((await press('h')).active,false);
  await seek(315);
  await page.keyboard.press('x');
  assert.equal((await press('h')).active,false);
  assert.equal((await press('0')).mode,'film');
}

// Chromium touch emulation. The browser synthesises pointer capture,
// including the change from two contacts back to one.
export async function finger(page,dir){
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>window.__life.seek(281));
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))});
  const state=async()=>{
    await page.waitForFunction(()=>window.__life.settled&&!window.__life.observe.busy);
    return page.evaluate(()=>window.__life.observe.eye);
  };
  await touch('touchStart',[200,350]);
  await touch('touchMove',[148,320]);
  await touch('touchEnd');
  const start=await state();
  assert.ok(start&&!start.free);
  await page.keyboard.press('o');
  const before=await state();
  assert.ok(before.free);
  await touch('touchStart',[125,352],[245,352]);
  await touch('touchMove',[114,362],[266,362]);
  await touch('touchEnd');
  const moved=await state();
  console.log('touch',before,moved);
  assert.ok(Math.hypot(moved.x-before.x,moved.y-before.y,moved.z-before.z)>1);
  assert.equal(moved.yaw,before.yaw);
  await touch('touchStart',[150,270]);
  await touch('touchMove',[185,303]);
  await touch('touchEnd');
  await page.screenshot({type:'jpeg',quality:94,path:join(dir,'touch.jpg')});
  assert.notEqual((await state()).yaw,before.yaw);
  await page.mouse.move(175,275);
  const {x,y,width,height}=await page.locator('#home').boundingBox();
  assert.ok(x>=0&&y>=0&&x+width<=390&&y+height<=844);
  await touch('touchStart',[x+width/2,y+height/2]);await touch('touchEnd');
  assert.equal((await state()).free,false);
  await cdp.detach();
}
