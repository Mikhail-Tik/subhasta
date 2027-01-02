/** Verify the real WebGL frame on the built page, then count overlap with
 * additive draws into a cleared buffer. No measurement pass in the lesson.
 * CHROME_PATH=/path/to/chromium node verify.mjs URL OUTPUT_DIRECTORY
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [url, destination] = process.argv.slice(2);
mkdirSync(destination, { recursive:true });
const b = await chromium.launch({ executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle=swiftshader'] });
const report=[];
try {
  for(const [width, height] of [[1792,1008],[390,844],[844,390]]) {
    const mobile = width<1000;
    const page=await b.newPage({viewport:{width,height},screen:{width,height},
      isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',e=>{if(e.type()==='error')console.log('console',e.text().slice(0,600))});
    page.on('response',r=>{if(r.status()>=400)console.log('http',r.url(),r.status())});
    await page.goto(url,{timeout:90000});
    await page.waitForFunction(()=>window.__chrono?.stage?.scene?.getObjectByName('verge'),null,{timeout:90000});
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:join(destination,mobile?width+'x'+height+'.jpg':'kadr.jpg'),quality:98});
    const detail=await page.evaluate(()=>{
      const {renderer:r,scene:s,camera:c}=window.__chrono.stage;
      const canvas=r.domElement,gl=r.getContext();
      const result={triangles:r.info.render.triangles,calls:r.info.render.calls,
        assets:Number(canvas.dataset.bytes),geometry:{},samples:gl.getParameter(gl.SAMPLES),
        bodyBytes:performance.getEntriesByType('resource').reduce((sum,item)=>sum+item.encodedBodySize,0)};
      for(const m of s.children){
        result.geometry[m.name]=m.geometry.index.count/3;
        m.visible=false;
      }
      // In a separate test run draw each grass card into one RGBA8 pixel
      // counter, first the full rectangle, then only texels passing cutout.
      const blade=s.getObjectByName('verge');
      blade.visible=true;
      const material=blade.material.clone();
      blade.material=material;
      material.depthTest=material.depthWrite=false;
      material.transparent=true;
      material.blending=2; // THREE.AdditiveBlending
      material.forceSinglePass=true;
      const source=material.fragmentShader.replace('vec4(rgb,alpha)','vec4(vec3(1./255.),1.)');
      function overlap(shader){
        material.fragmentShader=shader;material.needsUpdate=true;
        r.setClearColor(0x000000);
        r.render(s,c);
        const samples=new Uint8Array(canvas.width*canvas.height*4);
        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,samples);
        let hits=0,total=0,max=0;
        for(let i=0;i<samples.length;i+=4)if(samples[i]){
          max=Math.max(max,samples[i]);hits++;total+=samples[i];
        }
        return {max,covered:hits,averageOnCovered:+(total/Math.max(1,hits)).toFixed(3)};
      }
      result.quads=overlap(source.replace('if(c.a < .13) discard;',''));
      result.stems=overlap(source);
      result.glError=gl.getError();
      return result;
    });
    console.log(width,height,JSON.stringify(detail),errors);
    if(errors.length || detail.glError || !detail.stems.covered ||
        detail.triangles>(mobile?700000:1200000) || detail.assets>6000000 || detail.bodyBytes>6000000) throw Error('Outside limits');
    report.push({width,height,...detail});
    await page.close();
  }
  writeFileSync(join(destination,'ves.json'),JSON.stringify(report,null,2)+'\n');
} finally { await b.close() }
