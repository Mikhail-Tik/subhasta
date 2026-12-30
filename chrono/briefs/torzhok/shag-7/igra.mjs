// The normal entry point, native input events and F-45. No seek or take.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=process.env.DIR||join(tmpdir(),'torzhok-live');
mkdirSync(dir,{recursive:true});
const url=new URL(process.env.CHRONO_URL||'http://127.0.0.1:4173/chrono/');
url.search='?all&courier=01238';
url.hash='ground-torzhok-1812';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:[
  '--no-sandbox','--ignore-gpu-blocklist','--enable-webgl','--enable-unsafe-swiftshader',
  '--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer','--ozone-platform=headless','--enable-gpu'
]});
const p=await browser.newPage({viewport:{width:960,height:540}});
const errs=[];
p.on('pageerror',e=>errs.push(String(e)));
p.on('console',c=>{if(c.type()==='error')errs.push(c.text());});
p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url());});
p.setDefaultTimeout(380000);
await p.addInitScript(()=>{
  window.records=[];
  window.Audio=class extends Audio{
    constructor(...args){super(...args);window.records.push(this);}
  };
});
const look=async name=>{
  const info=await p.evaluate(()=>{
    const d=document.querySelector('canvas[data-torzhok]')?.dataset;
    return {
      url:location.href,tri:+d?.triangles,draw:+d?.calls,walk:d?.walk,way:d?.way,
      t:d?.time,stop:d?.paused,space:d?.view,frames:d?.frame,
      audio:window.records.map(a=>({time:a.currentTime,paused:a.paused})),
      text:document.body.innerText.trim().slice(0,240)
    };
  });
  console.log(name,JSON.stringify(info));
  return info;
};
const shot=async name=>p.screenshot({path:join(dir,'live-'+name+'.jpg'),quality:88,timeout:60000});
const wait=async goal=>p.waitForFunction(t=>+document.querySelector('canvas[data-torzhok]').dataset.time>=t,goal,{polling:400});
try{
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>+document.querySelector('canvas[data-torzhok]')?.dataset.frame>=2,undefined,{polling:500});
  await look('road');
  await p.keyboard.press('Space');
  await wait(8);
  const bridge=await look('bridge');
  assert.ok(bridge.audio.some(a=>a.time>4 && !a.paused));
  async function explain(place){
    await p.keyboard.press('KeyI');
    const view=p.locator('.way-notes');
    await view.waitFor({timeout:45000});
    const first=await look('read-'+place);
    assert.equal(first.stop,'true');
    const count=await view.locator('article').count();
    assert.ok(count>=3&&count<=5);
    assert.match(await view.locator('header').innerText(),/Торжок[\s\S]*Можайска[\s\S]*Петербурга/);
    assert.ok(first.audio.every(a=>a.paused));
    await view.locator('footer button').click({timeout:30000});
    assert.match(await view.locator('aside').innerText(),/Глушков/);
    await p.waitForTimeout(1500);
    const later=await look('inspect-'+place);
    assert.equal(later.t,first.t);
    assert.deepEqual(later.audio,first.audio);
    await p.keyboard.press('Escape');
    await view.waitFor({state:'hidden',timeout:45000});
    return first;
  }
  const frozen=await explain('road');
  await wait(+frozen.t+.235);
  assert.ok((await look('continued')).audio.some(a=>!a.paused));
  await wait(31);
  const s=await look('station');
  assert.equal(s.stop,'true');
  assert.equal(s.space,'yard');
  await shot('stop');
  const talk=p.locator('.rm-talk');
  await talk.waitFor({timeout:60000});
  assert.match(await talk.innerText(),/реконструкция/i);
  const yard=await explain('talk');
  assert.equal(yard.t,s.t);
  assert.equal(await talk.isVisible(),true);
  assert.equal(await talk.locator('.rm-talk-opt').count(),3);
  await talk.getByText('Ещё ответы').click({timeout:36000});
  assert.ok(await talk.locator('.rm-talk-opt').count()<=3);
  await talk.getByText('Сначала').click({timeout:36000});
  await talk.getByText('Источник',{exact:true}).click({timeout:36000});
  await p.waitForTimeout(1000);
  await look('source');
  await shot('source');
  const sheet=p.locator('.rm-sheet[data-figure="torzhok-driver"]');
  assert.match(await sheet.locator('.rm-cap').first().innerText(),/готовит\s+лошадей/);
  assert.match(await sheet.innerText(),/другую\s+станцию/);
  assert.ok(await p.locator('.rm-sheet[data-figure] details[open]').count()>=2);
  assert.equal(await talk.isVisible(),false);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(1200);
  assert.equal(await p.locator('.rm-sheet').isVisible(),false);
  assert.equal(await talk.isVisible(),true);
  await talk.locator('.rm-talk-opt').first().click({timeout:46000});
  await look('bagration');
  await p.waitForTimeout(2100);
  await shot('driver');
  assert.match(p.url(),/torzhok-driver.bagration.left-wing/);
  await p.keyboard.down('KeyS');
  await p.waitForTimeout(3500);
  await p.keyboard.up('KeyS');
  await p.keyboard.down('KeyD');
  await p.waitForTimeout(2900);
  await p.keyboard.up('KeyD');
  const y=await look('across');
  await shot('across');
  assert.equal(y.stop,'true');
  assert.ok(y.walk);
  await p.keyboard.press('Space');
  await wait(43);
  await look('porch');
  await wait(51);
  await look('hall');
  await wait(64);
  const r=await look('desk');
  assert.equal(r.space,'room');
  assert.equal(r.stop,'true');
  await shot('quiet');
  await talk.waitFor({timeout:40000});
  for (let i=0;i<6&&!(await talk.locator('.rm-talk-go').count());i++){
    await talk.locator('.rm-talk-opt').first().click({timeout:48000});
    await look('answered '+i);
  }
  await talk.locator('.rm-talk-go').click({timeout:48000});
  await p.waitForTimeout(1800);
  await look('report');
  await shot('report');
  await p.locator('.rm-desk').waitFor({timeout:40000});
  await p.locator('.rm-desk').getByText('Источник',{exact:true}).click({timeout:36000});
  assert.equal(await p.locator('.rm-desk').isVisible(),false);
  assert.ok(await p.locator('.rm-sheet[data-figure] details[open]').count()>=2);
  await p.locator('.rm-sheet-head button').click({timeout:36000});
  await p.locator('.rm-desk .rm-talk-opt').first().click({timeout:50000});
  await p.locator('.rm-desk .rm-talk-go').click({timeout:50000});
  await p.locator('.rm-paper-real').waitFor({timeout:40000});
  assert.match(p.url(),/torzhok-master.battle.all-day/);
  await shot('laid');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(900);
  await look('closed');
  assert.equal(await p.locator('.rm-desk').isVisible(),false);
  await p.keyboard.press('Space');
  await wait(67);
  await look('door');
  await wait(73);
  const fork=await look('fork');
  assert.equal(fork.stop,'true');
  await shot('choice');
  await p.mouse.click(603,305);
  await wait(74.12);
  const mounted=await look('white');
  assert.equal(mounted.way,'horse');
  assert.match(mounted.text,/Верхом · реконструкция/);
  await p.keyboard.press('Backspace');
  await p.waitForFunction(()=>+document.querySelector('canvas[data-torzhok]').dataset.time===73);
  assert.equal((await look('returned')).stop,'true');
  await shot('returned');
  await p.keyboard.down('KeyW');
  await wait(74.32);
  await p.keyboard.up('KeyW');
  assert.equal((await look('post')).way,'post');
  await wait(85.24);
  await shot('box');
  await wait(98);
  const bridgeBack=await look('bridge-back');
  assert.ok(bridgeBack.audio.some(a=>a.time>32&&a.time<39&&!a.paused));
  const prompt=p.locator('.way-prompt');
  await prompt.waitFor({timeout:80000});
  assert.match(await prompt.innerText(),/Что из армии/);
  await explain('street');
  assert.equal(await prompt.isVisible(),true);
  await p.keyboard.press('Digit1');
  await p.waitForFunction(()=>document.querySelector('.way-prompt strong')?.textContent.includes('Слышь'),undefined,{timeout:60000});
  await wait(117);
  assert.equal((await look('end')).stop,'true');
  await shot('end');
  assert.deepEqual(errs,[]);
  console.log('ok');
}catch(e){
  console.log(e,errs);
  await look('error');
  await shot('err');
  process.exitCode=1;
}finally{
  await browser.close();
}
