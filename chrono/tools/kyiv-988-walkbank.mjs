// Recorded visitor input only. This never writes the camera or the walker.
// Keep the four stops optional in the room, even on the second visit.
export function bankVisitor(page){
  const keys=[
    [0,-1.414,-.2],[1.51,-3.66,-.43],[4.88,-3.66,-.43],
    [6.61,-6.44,-.19],[10.75,-6.44,-.19],
    [11.43,-5.95,-.146],[15.92,-5.95,-.146],
    [16.64,-6.56,-.31],[18.64,-6.56,-.31],[19.32,-7.02,-.454],[24,-7.02,-.454],
  ];
  let yaw=-1.414,pitch=-.2,walking=false,seen=0;
  const notes=[[1.99,'fire'],[7.82,'family'],[12.89,'watcher'],[19.6,'boat']];
  return async time=>{
    const moving=time>=1.51 && time<1.85 || time>=6.62 && time<7.41 ||
      time>=11.44 && time<12.68 || time>=16.67 && time<19.01;
    if(moving!==walking){
      if(moving)await page.keyboard.down('w');
      else await page.keyboard.up('w');
      walking=moving;
    }
    let i=1;
    while(i<keys.length-1 && keys[i][0]<time)i++;
    const [a,x,y]=keys[i-1],[b,u,v]=keys[i];
    const f=Math.max(0,Math.min(1,(time-a)/(b-a))),k=f*f*(3-2*f);
    const dx=Math.round((yaw-x-(u-x)*k)/.004),dy=Math.round((pitch-y-(v-y)*k)/.004);
    if(Math.hypot(dx,dy)>=3){
      const size=page.viewportSize();
      await page.mouse.move(size.width*.5,size.height*.225);
      await page.mouse.down();
      await page.mouse.move(size.width*.5+dx,size.height*.225+dy);
      await page.mouse.up();
      yaw-=dx*.004;pitch-=dy*.004;
    }
    if(seen<notes.length && time>=notes[seen][0]){
      const subject=await page.locator('.river-view').getAttribute('data-focus');
      if(subject!==notes[seen][1])throw Error('Expected '+notes[seen][1]+' at '+time+', saw '+subject);
      await page.keyboard.press('e');
      seen++;
    }
  };
}
