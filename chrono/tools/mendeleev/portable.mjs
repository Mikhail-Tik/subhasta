import { build } from 'vite';
import { readFileSync,writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Standalone rehearsal copy for one classroom. The website stays split into chunks.
// Run after merging the authorised gallium polish, with the production font licences.
const root=fileURLToPath(new URL('../../',import.meta.url));
const entry=path.join(root,'portable.ts');
const src=`import './src/ui/styles/fonts.css';
import { mendeleev } from './src/mendeleev/index';
import { gallium } from './src/gallium/index';
const host=document.getElementById('app');
const inside=location.hash==='#gallij';
if(!inside) addEventListener('hashchange',()=>location.reload());
const play=inside?gallium:mendeleev;
play(host).catch(e=>{console.error(e);host.innerHTML='<p style="padding:10%">Страница не загрузилась. <a href="" style="color:#ffe4ae">Повторить</a></p>'});`;
const built=await build({configFile:false,root,publicDir:false,base:'./',logLevel:'error',plugins:[{name:'classroom',enforce:'pre',
  resolveId(id,from){if(id===entry)return entry;
    if(from&&id.endsWith('?url&no-inline'))return '\0embedded:'+path.resolve(path.dirname(from),id.split('?')[0]);
  },
  load(id){if(id===entry)return src;if(id.startsWith('\0embedded:')){
   const p=id.slice(10),mime={'.webp':'image/webp','.mp3':'audio/mpeg'}[path.extname(p)]||'application/octet-stream';
   return 'export default '+JSON.stringify('data:'+mime+';base64,'+readFileSync(p).toString('base64'))
  }}
}],build:{write:false,cssCodeSplit:false,modulePreload:false,assetsInlineLimit:20000000,target:'es2022',minify:true,rolldownOptions:{input:entry,output:{format:'es',codeSplitting:false}}}});
const code=built.output.find(f=>f.type==='chunk').code,css=built.output.find(f=>f.fileName.endsWith('.css')).source;
console.log(built.output.map(o=>o.fileName),code.length,css.length);
const licenses=['three-MIT','jetbrains-mono-OFL','manrope-OFL','cormorant-garamond-OFL'].map(n=>readFileSync(path.join(root,'licenses',n+'.txt'),'utf8')).join('\n');
writeFileSync(path.join(root,'briefs/mendeleev/noch-2/urok.html'),`<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#1d2519"><title>Поймай элемент · Сон Менделеева</title>
<style>*{box-sizing:border-box}body{margin:0;background:#19150d;color:#fff7e4;font-family:Manrope,system-ui,sans-serif}button{font:inherit;color:inherit}${css}</style>
</head><body><main id="app"></main>
<script type="module">${code.replaceAll(/<\/script/gi,'<\\/script')}</script>
<script type="text/plain" id="licenses">${licenses}</script></body></html>`.split('\n').map(line=>line.trimEnd().replace(/^[ \t]+/,indent=>indent.replaceAll('\t','  '))).join('\n')+'\n');
