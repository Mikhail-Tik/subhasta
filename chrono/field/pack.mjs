import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readThemes, readPlates } from './catalog.mjs';
import { validateThemes } from './validate.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const local = path => readFileSync(join(root, path), 'utf8');
const args = process.argv.slice(2);
const output = args.includes('--output') ? resolve(args[args.indexOf('--output') + 1]) : resolve(root, '../../docs/chrono/field');
const themes = readThemes();
const plates = readPlates();
validateThemes(themes, plates);
const uri = (path, mime) => 'data:' + mime + ';base64,' + readFileSync(path).toString('base64');
const fontsRoot = resolve(root, '../node_modules/@fontsource/cormorant-garamond');
const fonts = ['latin','cyrillic'].map(subset => {
  const asset = uri(join(fontsRoot,'files','cormorant-garamond-' + subset + '-600-normal.woff2'), 'font/woff2');
  const range = subset === 'latin' ? 'U+0000-024F,U+2000-206F' : 'U+0400-052F';
  return "@font-face{font-family:FieldSerif;font-style:normal;font-weight:600;font-display:swap;src:url('" + asset + "') format('woff2');unicode-range:" + range + '}';
}).join('\n');
const illustrations = plates.map(plate => ({
  ...plate, image: uri(join(root, 'media', plate.file), plate.file.endsWith('.png') ? 'image/png' : plate.file.endsWith('.webp') ? 'image/webp' : 'image/jpeg')
}));
const script = [
  'const teaching=' + JSON.stringify(JSON.parse(local('teaching.json'))), 'const themes=' + JSON.stringify(themes), 'const plates=' + JSON.stringify(illustrations),
  local('map.js').replaceAll('__FIELD_GLOBE_TEXTURE__', uri(join(root,'media/world-relief.jpg'),'image/jpeg')),
  local('state.mjs').replace(/^export /gm,''), local('ground.js'), local('app.js')
].join(';\n').replace(/<\/script/gi, '<\\/script');
const style = [fonts,local('style.css'),local('map.css'),local('ground.css')].join('\n');
const html = local('template.html')
  .replace('<!-- FONT LICENSE -->', () => '<!-- ' + readFileSync(join(fontsRoot,'LICENSE'),'utf8').replaceAll('--','—') + ' -->')
  .replace('/* STYLES */', () => style)
  .replace('/* PROGRAM */', () => '(() => {\n"use strict";\n' + script + '\n})();');
const locations = {
  type:'FeatureCollection',
  features:themes.flatMap(theme => theme.scenes.map(scene => ({
    type:'Feature', id:scene.id, geometry:{type:'Point',coordinates:[scene.lon,scene.lat]},
    properties:{theme:theme.id, title:scene.title, place:scene.place, dateLabel:scene.date,
      startYear:scene.startYear, endYear:scene.endYear, precision:scene.precision, href:'index.html#field-' + scene.id}
  })))
};
const files = {'index.html':html, 'locations.geojson':JSON.stringify(locations,null,2)+'\n'};
for(const [name,content] of Object.entries(files)) {
  const file=join(output,name);
  if(args.includes('--check')) {
    if(readFileSync(file,'utf8') !== content) throw new Error('Rebuild field lessons: ' + file);
  } else {
    mkdirSync(output,{recursive:true}); writeFileSync(file,content);
  }
}
console.log('Field atlas: ' + themes.length + ' themes, ' + themes.flatMap(t => t.scenes).length + ' scenes, ' + (Buffer.byteLength(html)/1024).toFixed(0) + ' KiB.');
