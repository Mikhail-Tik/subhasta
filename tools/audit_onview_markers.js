'use strict';
// Exercise the page's canvas renderer with equal counts but different roles.
const {chromium}=require('playwright'),{server}=require('./audit_onview');
const assert=require('node:assert/strict');
async function run(){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    // Expose only the isolated test page's scene. No debug API ships.
    await p.route('**/index.html',async route=>{
      const res=await route.fetch(),html=await res.text(),anchor='function ovMakeGlobe(host,works,onCity){';
      assert(html.includes(anchor));
      await route.fulfill({response:res,body:html.replace(anchor,anchor+
        'window.testPins={get scene(){return ovScene;},reset:ovResults};')});
    });
    await p.goto('http://127.0.0.1:'+server.address().port+'/index.html#onview');
    await p.waitForSelector('#ov-list .ov-row');
    await p.waitForSelector('.ov-map canvas[data-center]');
    for(const width of [1440,390,834,1920]){
      await p.setViewportSize({width,height:920});
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const observations=await p.evaluate(()=>{
        const canvas=document.querySelector('.ov-map canvas');
        const c=canvas.getContext('2d');
        const name='Moscow',ovScene=window.testPins.scene;
        const pin=document.querySelector('.ov-map [data-ov-city="Moscow"] b');
        const observe=(origin,destination,only=false)=>{
          const fill=c.fill,paints=[];
          c.fill=function(...args){
            if(this.fillStyle==='#ffda8e'||this.fillStyle==='#b8e4cf')paints.push(this.fillStyle);
            return fill.apply(this,args);
          };
          ovScene.filter([{origin,destination}],only);
          ovScene.set(undefined,name);
          c.fill=fill;
          const sample=c.getImageData(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1);
          return [pin.textContent,...sample.data,paints.at(-1)];
        };
        const data=[observe(name,''),observe('',name),observe(name,name),observe(name,name,true)];
        window.testPins.reset();
        return data;
      });
      // The renderer should use the exact colour. On the actual raster,
      // edge antialiasing can shift the RGB values of the 2.65 px dot.
      for(const [k,row] of observations.entries()){
        assert.equal(row[0],'1');
        assert.equal(row[4],255);
        assert.equal(row[5],k%2?'#b8e4cf':'#ffda8e');
        assert(k%2?row[2]-row[1]>10:row[1]-row[2]>10,width+'px '+k+' '+row);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · 16 canvas samples with overlapping city roles and no count changes');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
