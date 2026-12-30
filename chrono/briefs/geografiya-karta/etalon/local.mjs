// Run in chrono with node briefs/geografiya-karta/etalon/local.mjs /path/to/msta.html
// Vite inlines only this family's existing modules, art and recordings for an offline lesson.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {build}=await import(pathToFileURL(resolve('node_modules/vite/dist/node/index.js')))
const output=process.argv[2]
if(!output?.endsWith('.html'))throw Error('Укажите имя файла .html')
const main=resolve('src/atlas1785/lesson-local.ts')
const lesson=`import {openAtlas} from './index'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/cormorant-garamond/cyrillic-600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
if(location.search!=='?all')openAtlas(document.querySelector('main'))
else document.querySelector('main').innerHTML='<a href="?all&resume=1#karta-1785">Вернуться на Мсту</a>'`
const bundle=await build({configFile:false,publicDir:false,base:'./',plugins:[{
 name:'msta-local',enforce:'pre',
 resolveId(id){if(id===main)return main},
 load(id){if(id===main)return lesson},
 transform(code,id){
   if(!id.endsWith('.ts')||!id.includes('atlas1785/'))return
   code=code.replaceAll('?url&no-inline','?url')
   if(code.includes('new Worker(')){
     const file=id.endsWith('engraving.ts')?'../squares.ts':'./squares.ts'
     code="import Squares from '"+file+"?worker&inline'\n"+code.replace(/new Worker\(new URL\(.*?\),\{type:'module'\}\)/,'new Squares()')
   }
   return {code,map:null}
 }
}],build:{write:false,assetsInlineLimit:()=>true,target:'es2022',cssCodeSplit:false,modulePreload:false,
 rolldownOptions:{input:main,output:{codeSplitting:false}}}})
let css='',js=''
for(const item of bundle.output){
 if(item.type==='chunk')js+=item.code
 else if(item.fileName.endsWith('.css'))css+=item.source
 else throw Error('Не встроен '+item.fileName)
}
const licenses=['@fontsource-variable/manrope/LICENSE','@fontsource/cormorant-garamond/LICENSE','three/LICENSE'].map(p=>readFileSync(resolve('node_modules',p),'utf8')).join('\n')
const rights='Карта Трускота и Шмидта, 1776, LOC G7000 1776 .T7. Рельеф Mapzen Terrain Tiles, global SRTM terrain data courtesy of the U.S. Geological Survey. Звуки aporee 55366/63266 и 56670/64826, PDM. Craig Smith, USC Red Library и Gold Tape, CC0. Кисти MakeHuman HM08, MargaretToigo, CC0.'
writeFileSync(output,`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Проведи барку · Мста, июнь 1785</title><style>body{margin:0;background:#142621;color:#fff2d3;--sans:'Manrope',system-ui;--serif:'Cormorant Garamond',Georgia;font:18px var(--sans)}main>a{display:block;margin:40vh auto;width:fit-content;color:inherit}${css.replaceAll('Manrope Variable','Manrope')}</style></head><body><main id="chrono">Мста · Июнь 1785</main><script type="module">${js.replaceAll('</script','<\\/script')}</script><template>${(rights+'\n'+licenses).replaceAll('&','&amp;').replaceAll('<','&lt;')}</template></body></html>`)
console.log(output)
