'use strict';
// The shipped image, museum record and licence must agree in both languages.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {OV_COLLECTION}=require('./check_onview');
const {server}=require('./audit_onview');
const ids=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/met-open-works.csv'),'utf8')
  .trim().split(/\r?\n/).slice(1).map(row=>row.split(',')[0]);
async function run(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const b=await chromium.launch({executablePath:process.env.CHROME,headless:true});
  const errors=[],dir=process.env.OV_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  try{
    const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.addInitScript(()=>localStorage.setItem('subhasta.seen','true'));
    const base=origin+'/index.html#onview/';
    await p.goto(base+ids[0]);await p.waitForSelector('#ov-record .ov-picture');
    let n=0;
    for(const [index,lang]of ['ru','en'].entries()){
      if(!(await p.getAttribute('html','lang')).startsWith(lang))await p.click('#langBtn');
      await p.waitForSelector('html[lang|='+lang+'] #ov-record');
      for(const theme of ['light','dark']){
        if(((await p.getAttribute('html','data-theme'))||'light')!==theme)await p.click('#themeBtn');
        for(const width of [390,834,1440,1920]){
          await p.setViewportSize({width,height:width===390?950:1080});
          for(const id of ids){
            const w=OV_COLLECTION.find(x=>x.id===id),img=w.image;
            await p.goto(base+id);
            const photo=p.locator('#ov-record .ov-object img[src="img/onview/'+img.file+'"]');
            await photo.waitFor();
            const label=await photo.evaluate(async el=>{
              el.scrollIntoView({block:'center',behavior:'instant'});await el.decode();
              if(!el.naturalWidth||!el.naturalHeight)throw Error('Empty photograph');
              return el.alt;
            });
            assert(label.includes(index?w.artist:w.artistRu),id);
            const credit=p.locator('#ov-record .ov-object .ov-credit');
            assert((await credit.textContent()).includes(img.caption[index]));
            assert.deepEqual(await credit.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
              [img.rights,img.licenseUrl,img.url]);
            assert(await credit.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),id);
            if(dir&&['met-436282','met-330129','met-389410'].includes(id)&&
              (width===390&&theme==='light'&&index===0||width===1440&&theme==='dark'&&index===1)){
              await p.evaluate(()=>window.scrollTo(0,0));
              await p.screenshot({path:path.join(dir,id+'-'+lang+'.jpg'),quality:94});
            }
            n++;
          }
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS ·',n,'Open Access records, decoded photographs, captions, CC0 and source links');
  }finally{await b.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
