// From chrono run: node tools/istoria/offline.mjs /tmp/istoria.html /tmp/courier.html
// Build the second file with tools/courier-vid/offline.mjs first.
import { build } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const destination=process.argv[2];
const ride=readFileSync(process.argv[3],'utf8');
if(!ride.includes('id="licenses"')||!ride.includes('Гонец'))throw Error('Ожидается автономный файл «Гонец» с указанием авторства.');
const rideData=JSON.stringify(ride).replaceAll('<','\\u003c');
if(!destination||!destination.endsWith('.html'))throw Error('Укажи имя отдельного файла .html');
const input=resolve(root,'history-local-entry.js'),base='/__courier_offline__/';
const {output}=await build({
  root,configFile:false,base,publicDir:false,logLevel:'error',
  plugins:[{
    name:'history-local',
    resolveId(id){if(id===input)return input},
    load(id){if(id===input)return `
      import './src/ui/styles/fonts.css';
      import './src/ui/styles/film.css';
      import { istoria } from './src/istoria';
      const data=document.getElementById('ride-data');
      istoria(document.getElementById('app'),JSON.parse(data.textContent));
      data.remove();document.getElementById('arrival').remove();`},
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
  'Карта и схемы. Современная географическая основа Natural Earth (public domain).',
  'Сведения о текстах и реконструкциях доступны в каждом уроке и практикуме.',
  'Указания к поездке также встроены в документ сцены.',
  ...['three','@fontsource/cormorant-garamond','@fontsource-variable/manrope','@fontsource-variable/jetbrains-mono'].map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE')),
  notices.split('\n').filter(line=>line.includes('courier/')).join('\n'),
  notices.slice(notices.indexOf('### G-7 · Дорога'),notices.indexOf('## «Восток»')),
].join('\n\n');
const html=`<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>История · 8 класс</title>
<style>${css}
#arrival{position:fixed;inset:0;display:grid;place-content:center;text-align:center;background:radial-gradient(ellipse at 40% 43%,#35221b,#110e0e 72%);font:500 16px/1.65 Manrope,system-ui;color:#e7cdab;padding:5vw;z-index:60}
#arrival b{font:500 clamp(38px,7vw,76px)/1.6 "Cormorant Garamond",Georgia;color:#f9e6c6}
</style><body><div id="app"></div>
<div id="arrival">8 класс<b>История</b>Открываем мастерскую…</div>
<pre hidden id="licenses">${credits.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>
<script id="ride-data" type="application/json">${rideData}</script>\n<script type="module">${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
writeFileSync(destination,html,{flag:'wx'});
console.log(destination,Buffer.byteLength(html),'bytes');
