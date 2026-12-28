// D-71. Fresh contexts, automatic quality, no Shift or shortened flight.
import {chromium} from 'playwright';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
const base=path.resolve(process.cwd(),'../docs');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mp3':'audio/mpeg','.mp4':'audio/mp4','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const rel=decodeURIComponent(new URL(req.url,'http://x').pathname).slice(1);
  const file=path.resolve(base,rel);
  if(!file.startsWith(base+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
  const size=fs.statSync(file).size;
  const match=/^bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
  const start=match?Number(match[1]):0,end=match?.[2]?Math.min(size-1,Number(match[2])):size-1;
  if(start>end){res.writeHead(416).end();return}
  res.writeHead(match?206:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1,...(match?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})});
  fs.createReadStream(file,{start,end}).pipe(res);
});
const result=[];
await new Promise(done=>server.listen(0,'127.0.0.1',done));
try{
  for(let i=0;i<3;i++){
    const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
    try{
      const page=await browser.newPage({viewport:{width:1920,height:1080}});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(300000);
      await page.goto('http://127.0.0.1:'+server.address().port+'/chrono/index.html');
      await page.waitForFunction(()=>!!window.__chrono?.firstFrame);
      await page.waitForTimeout(8000);
      await page.evaluate(()=>{performance.mark('k988-load');location.hash='#ground-kyiv-988';});
      await page.waitForFunction(()=>document.querySelector('.rm-host canvas')?.dataset.arriving==='false'&&!document.querySelector('.rm-haze'));
      const report=await page.evaluate(()=>{
        performance.mark('k988-clear');
        const marks=performance.getEntriesByType('mark').filter(m=>m.name.startsWith('k988-'));
        return Object.fromEntries(marks.map(m=>[m.name.slice(5),Math.round(m.startTime-marks[0].startTime)]));
      });
      result.push({ms:report,errors});console.log(i,JSON.stringify(result.at(-1)));
      if(errors.length)process.exitCode=1;
    } finally{await browser.close();}
  }
  fs.writeFileSync(process.argv[2]||'briefs/kyiv-988/shag-3/entry.json',JSON.stringify(result,null,2)+'\n');
} finally{server.close();}
