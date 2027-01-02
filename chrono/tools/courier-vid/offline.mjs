// From chrono/: node tools/courier-vid/offline.mjs <new-file.html>
// A private, portable review copy of the same scene. No server, shell or other lessons.
import { build } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const destination=process.argv[2];
if(!destination||!destination.endsWith('.html'))throw Error('Укажи имя отдельного файла .html');
const input=resolve(root,'courier-local-entry.js'),base='/__courier_offline__/';
const {output}=await build({
  root,configFile:false,base,publicDir:false,logLevel:'error',
  plugins:[{
    name:'courier-local',
    resolveId(id){if(id===input)return input},
    load(id){if(id===input)return `
      import './src/ui/styles/fonts.css';
      import './src/ui/styles/film.css';
      import { startCourier } from './src/field3d/courier';
      const note = document.querySelector('#arrival');
      startCourier(document.querySelector('#app')).then(()=>note.remove()).catch(error=>{
        console.error(error);
        window.frameElement?.dispatchEvent(new Event('failed'));
        note.textContent='Сцена не открылась. Открой сохранённый файл в браузере с WebGL 2.';
      });`},
  }],
  build:{write:false,modulePreload:false,cssCodeSplit:false,assetsInlineLimit:0,
    rolldownOptions:{input,output:{codeSplitting:false,format:'es'}}},
});
const chunks=output.filter(a=>a.type==='chunk');
if(chunks.length!==1)throw Error('Есть внешние скрипты');
let js=chunks[0].code;
let css=output.filter(a=>a.fileName.endsWith('.css')).map(a=>a.source).join('\n');
const mime={gz:'application/octet-stream',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg',bin:'application/octet-stream'};
for(const a of output){
  if(a.type!=='asset'||a.fileName.endsWith('.css'))continue;
  const data='data:'+(mime[a.fileName.split('.').pop()]||'application/octet-stream')+';base64,'+Buffer.from(a.source).toString('base64');
  js=js.replaceAll(base+a.fileName,data);
  css=css.replaceAll(base+a.fileName,data);
}
// The Vite preload helper contains a bare base without an asset.
js=js.replaceAll('`'+base+'`','``');
if(js.includes(base)||css.includes(base))throw Error('Остались внешние файлы');
const read=p=>readFileSync(resolve(root,p),'utf8');
const notices=read('LICENSES.md');
const credits=[
  ...['three','@fontsource/cormorant-garamond','@fontsource-variable/manrope','@fontsource-variable/jetbrains-mono'].map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE')),
  notices.split('\n').filter(line=>line.includes('courier/')).join('\n'),
  notices.slice(notices.indexOf('### G-7 · Дорога'),notices.indexOf('## «Восток»')),
].join('\n\n');
const html=`<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>Гонец · Утро после Бородина</title>
<style>${css}
#arrival{position:fixed;inset:0;display:grid;place-content:center;text-align:center;background:radial-gradient(ellipse at 40% 43%,#35221b,#110e0e 72%);font:500 16px/1.65 Manrope,system-ui;color:#e7cdab;padding:5vw;z-index:60}
#arrival b{font:500 clamp(38px,7vw,76px)/1.6 "Cormorant Garamond",Georgia;color:#f9e6c6}
</style><body><div id="app"></div>
<div id="arrival">27 августа 1812 года<b>Гонец</b>Загружается дорога к Можайску…</div>
<pre hidden id="licenses">${credits.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>
<script type="module">${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
writeFileSync(destination,html,{flag:'wx'});
console.log(destination,Buffer.byteLength(html),'bytes');
