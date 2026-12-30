// From chrono/ run node briefs/fizika-nyuton/noch-2/urok.mjs.
// Pack just the Newton entry for opening from Finder without a web server.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, loadConfigFromFile } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const mime = { '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.dat': 'application/octet-stream', '.pdf': 'application/pdf' };
const data = file => 'data:' + mime[extname(file)] + ';base64,' + readFileSync(resolve(root, file)).toString('base64');

// Same relief as the project preview in tools/pack.mjs. Keep the globe's
// normal decoding paths (including the TextureLoader fallback on Safari).
const folder = '../docs/img/relief/globe/';
const paths = ['0.jpg', ...readdirSync(resolve(root, folder, '1')).filter(f => f.endsWith('.jpg')).sort().map(f => '1/' + f)];
if (paths.length !== 33) throw Error('Expected one globe and 32 tiles');
const pictures = Object.fromEntries(paths.map(path => ['tex/globe/' + path, data(folder + path)]));
const offline = {
  name: 'newton-offline',
  enforce: 'pre',
  load(id) {
    if (id.includes('/src/newton/') && id.endsWith('no-inline')) {
      return 'export default ' + JSON.stringify(data(id.split('?')[0]));
    }
  },
  transform(code, id) {
    if (!id.endsWith('/src/globe/earth.ts')) return;
    const picture = 'function load(url: string): Promise<THREE.Texture> {';
    const list = '`${this.base}globe/fine.json`';
    if (!code.includes(picture) || !code.includes(list)) throw Error('Check relief addresses');
    return 'const pictures=' + JSON.stringify(pictures) + ';\n' +
      code.replace(picture, picture + 'url = pictures[url];')
          .replace(list, '"data:application/json,%7B%22tiles%22%3A%7B%7D%7D"');
  }
};
const project = await loadConfigFromFile({ command: 'build', mode: 'production' }, resolve(root, 'vite.config.ts'));
const shaders = project.config.plugins.filter(p => ['glsl-trim', 'three-shader-indent'].includes(p.name));
const result = await build({
  root, configFile: false, publicDir: false, plugins: [...shaders, offline],
  resolve: project.config.resolve,
  build: {
    write: false, target: 'es2022', minify: true, cssCodeSplit: false, modulePreload: false,
    lib: { entry: resolve(root, 'src/newton/index.ts'), formats: ['iife'], name: 'Apple', fileName: 'apple' },
    rolldownOptions: { output: { codeSplitting: false } }
  }
});
const files = (Array.isArray(result) ? result[0] : result).output;
const js = files.find(x => x.type === 'chunk').code.replace(/[ \t]+$/gm, '');
const css = files.find(x => x.fileName.endsWith('.css')).source;
if (files.length !== 2 || /<\/script/i.test(js)) throw Error('Check offline assets');
const fonts = read('src/ui/styles/fonts.css').replace(/url\('([^']+)'\)/g, (_, path) =>
  'url(data:font/woff2;base64,' + readFileSync(resolve(root, 'src/ui/styles', path)).toString('base64') + ')');
const page = read('src/ui/styles/film.css').split('.cg{')[0];
const credits = read('licenses/three-MIT.txt') + '\n' + read('licenses/fonts-OFL.txt') + '\n' +
  read('briefs/fizika-nyuton/istochniki.md').split('## Материалы сцены и права')[1];
const html = `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Бросай · Ньютон и яблоня</title>
<style>${fonts}\n${page}\n${css}
#done{margin:auto;padding:8vh 5vw;max-width:34em;font:600 clamp(18px,2vw,32px)/1.5 var(--sans)}
#done h1{font:500 2.3em var(--serif)}#done a{color:#ffdfa2;display:inline-block;margin:0 1.5em 1em 0}
</style></head>
<body>
<div id="chrono"></div>
<section id="done" hidden><h1>Бросай · Ньютон и яблоня</h1>
<p>Урок окончен. Можно закрыть вкладку.</p>
<a href="?all#nyuton">Начать сначала</a>
<a id="print" download="uchitel.pdf" href="${data(resolve(here, 'uchitel.pdf'))}">Лист учителя · PDF</a></section>
<script type="module">
${js}
const params = new URLSearchParams(location.search);
const host = document.getElementById('chrono');
if (params.has('end')) {
  document.getElementById('done').hidden = false;
} else {
  // file URLs have no referrer. Use the history entry saved by the
  // experience on the way out, preserving the exact instant on return.
  document.addEventListener('click', e => {
    if (e.target.closest('[data-id="story"]') && params.has('back') && history.length > 1) {
      e.preventDefault();
      e.stopPropagation();
      history.back();
    }
    const link = e.target.closest('a[data-experiment]');
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      const dst = new URL(link.href);
      dst.searchParams.set('back', '1');
      link.href = dst.href;
    }
  }, true);
  const controls = new MutationObserver(() => {
    const exit = host.querySelector('.ny aside a[href="./"]');
    if (!exit) return;
    exit.href = '?end';
    const sheet = document.getElementById('print').cloneNode(true);
    sheet.removeAttribute('id');
    exit.before(sheet);
  });
  if (!params.has('study')) {
    const opening = new MutationObserver(() => {
      const panel = host.querySelector('.ny aside');
      if (panel) {
        opening.disconnect();
        controls.observe(panel, {childList:true});
      }
    });
    opening.observe(host, {childList:true});
  }
  Apple.newton(host).catch(error => {
    console.error(error);
    host.textContent = 'Не удалось открыть сад. Проверь поддержку WebGL 2 в браузере.';
  });
}
</script>
<script type="text/plain" id="licenses">
${readFileSync(resolve(here, "zemlia.md"), "utf8")}
NCEP Reanalysis data provided by the NOAA PSL, Boulder, Colorado, USA, from https://psl.noaa.gov/.
${credits}
</script></body></html>`;
writeFileSync(resolve(here, 'urok.html'), html);
console.log('urok.html', Buffer.byteLength(html), 'bytes');
