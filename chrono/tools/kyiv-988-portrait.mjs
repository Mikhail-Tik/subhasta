// Same camera-to-head distance, light and sampling for all three takes.
// Pass ?part=1, ?part=2 or ?part=3 in KYIV_URL on the Vite dev server.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export async function portraitStudy(page,root){
  await page.addStyleTag({content:'.river-view{visibility:hidden!important}'});
  const start=await page.evaluate(async()=>{
    const room=window.__chrono.standalone, r=window.__chrono.stage.renderer;
    window.draw=room.draw.bind(room);room.draw=()=>{};room.wait(false);
    const {moment}=await import('/src/field3d/room/confluence/rite.ts');
    const {scene}=window.take;
    const render=r.render;
    r.render=function(s,cam){
      // The four stills don't use any of the intermediate views. Keep
      // advancing the room, but do not rasterise that off-camera walk.
      if(s===scene && window.four && !window.pose)return;
      if(s===scene && window.pose){
        const {child:c}=moment('bank',window.pose);
        const camera=cam.clone();
        const x=c.x-c.lean,y=c.bed+1.075+c.sink+c.lift,z=c.z-c.sway;
        camera.position.set(x-.64,y+.152,z+.024);
        camera.lookAt(x,y-.036,z);camera.fov=23;
        if(window.four && window.pose===60.99){
          camera.position.set(x-.472,y+.096,z+.434);
          camera.lookAt(x,y-.035,z);
        }
        if(window.four && window.pose===64.74){
          camera.position.set(x-.676,y+.109,z+.033);
          camera.lookAt(x,y-.085,z);camera.fov=32;
        }
        camera.updateProjectionMatrix();
        return render.call(this,s,camera);
      }
      return render.apply(this,arguments);
    };
    return performance.now();
  });
  if(process.argv.includes('--four'))await page.evaluate(()=>{window.four=true;});
  let elapsed=0;
  async function draw(cmd,sec,pose){
    elapsed+=sec;
    return await page.evaluate(async({cmd,now,pose})=>{
      if(cmd)document.querySelector('[data-journey="'+cmd+'"]').click();
      window.pose=pose;
      const c=document.querySelector('.rm-host canvas').dataset,n=c.frame;
      for(let i=0;i<500;i++){
        window.draw(now,false);
        if(c.frame!==n)break;
        await new Promise(r=>setTimeout(r,24));
      }
      if(c.frame===n)throw Error('stale frame');
      return [c.triangles,c.calls];
    },{cmd,now:start+elapsed*1000,pose});
  }
  await draw('begin',0);
  for(let i=0;i<4;i++){await draw('',65);await draw('next',0.01);}
  await draw('',30);await draw('bank',.01);
  let last=0;
  const times=process.argv.includes('--four')?[60.6,60.99,62.44,64.74]:process.env.AT?process.env.AT.split(',').map(Number):Array.from({length:120},(_,i)=>60.6+i/30);
  const cdp=await page.context().newCDPSession(page);
  for(const [i,t] of times.entries()){
    const row=await draw('',t-last,t);
    if(row[0]>3000000 || row[1]>200)throw Error('Portrait exceeds budget at '+t);
    last=t;
    const frame=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true});
    writeFileSync(join(root,(process.argv.includes('--four')?['priamo','poluoborot','naklon','polotno'][i]:String(i).padStart(4,'0'))+'.jpg'),Buffer.from(frame.data,'base64'));
    if(i%10===0) console.log(t,...row,new Date());
  }
}
