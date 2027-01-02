/* tools/pack.mjs — lays the build out beside the page, twice.

   Vite leaves dist/: index.html; the engine's script in parts (assets/*.js — the first screen's, and the parts a view reads when it
   is opened: the ground at 1:1, «Тактика», «Связи», the questions between the scenes, «Находки», the bench); one stylesheet; the
   fonts; and every cartridge cut into its core and shelves (era/). This writes
     ../docs/chrono/index.html, assets/, era/   the website's page and its parts; the relief is read from ../img/relief/ (already in docs/)
     dist-artifact/index.html, assets/, era/    the preview artifact's page (content only: the artifact adds its own document shell)
     dist-artifact/tex/…, audio/…               the relief and the voice it is published with
   Every path is relative to the page: the parts come from the page's own folder, nothing from elsewhere. The licences of what is
   built in go to licenses/ (the page carries the library's notice, as its licence asks; the fonts lie beside their texts).
   Run by `npm run pack`. */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { packVoices } from './voicepack.mjs';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dist = join(root, 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const assets = readdirSync(join(dist, 'assets'));
/* the site's lock hands a .bin over sealed (vite.config.ts, assetFileNames): such a file would reach the reader as noise */
if (assets.some((f) => f.endsWith('.bin'))) throw new Error(`the locked site cannot open .bin files: ${assets.filter((f) => f.endsWith('.bin')).join(', ')}`);
/* the first screen's script and styles are the ones the page names; the other parts are named by them, relative to their own
   place (a part read later brings its own styles) */
const entry = (html.match(/<script[^>]*type="module"[^>]*src="\.\/assets\/([^"]+\.js)"/) ?? [])[1];
const css = (html.match(/<link[^>]*rel="stylesheet"[^>]*href="\.\/assets\/([^"]+\.css)"/) ?? [])[1];
if (!entry || !css) throw new Error(`expected the page's script and stylesheet, found ${entry ?? 'no script'} and ${css ?? 'no stylesheet'}`);
const fonts = assets.filter((f) => f.endsWith('.woff2'));
const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? 'ChronoGlobe';
const relief = join(root, '..', 'docs', 'img', 'relief');

/* what is built in, and on what terms */
const modules = join(root, 'node_modules');
const LICENCES = [
  ['three-MIT.txt', 'three/LICENSE'],
  ['cormorant-garamond-OFL.txt', '@fontsource/cormorant-garamond/LICENSE'],
  ['manrope-OFL.txt', '@fontsource-variable/manrope/LICENSE'],
  ['jetbrains-mono-OFL.txt', '@fontsource-variable/jetbrains-mono/LICENSE'],
];
mkdirSync(join(root, 'licenses'), { recursive: true });
for (const [name, from] of LICENCES) copyFileSync(join(modules, from), join(root, 'licenses', name));
/* the parts of the page, the fonts with their licences (`assets/`), the cartridges (`era/`) and the world's own layers
   (`world/`: the rivers), beside a page */
/* the three fonts' licences in one file beside them (the preview holds at most 200 files): each font's own text, in turn */
const OFL = LICENCES.filter(([name]) => name.endsWith('-OFL.txt')).map(([name]) => name);
writeFileSync(join(root, 'licenses', 'fonts-OFL.txt'), OFL.map((name) => `==== ${name.replace(/-OFL\.txt$/, '')} ====\n\n${readFileSync(join(root, 'licenses', name), 'utf8').trim()}\n`).join('\n'));
/* an open tab keeps the parts it was built with: the website is rebuilt on every push, and a tab opened before it asks for its
   next part by the old name. So on the website a part with a content hash in its name that the new build no longer names stays
   beside the page for KEEP_DAYS from the build that dropped it (`kept.json` holds when each was dropped), then goes. Parts without
   a hash (fonts-OFL.txt) are simply written again. The artifact is a fresh folder every time. */
const KEEP_DAYS = 3;
const HASHED = /[-.][\w-]{8,10}\.(js|css|json|woff2|gz)$/;
const listed = (dir, sub) => existsSync(join(dir, sub)) ? readdirSync(join(dir, sub), { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => join(d.parentPath ?? d.path, d.name).slice(dir.length + 1).split('\\').join('/')) : [];
const keepOld = (dir, fresh, now) => {
  const book = join(dir, 'kept.json');
  const was = existsSync(book) ? JSON.parse(readFileSync(book, 'utf8')) : {};
  const kept = {};
  for (const sub of ['assets', 'era', 'world']) for (const f of listed(dir, sub)) {
    if (fresh.has(f)) continue;
    const since = was[f] ?? now;
    if (HASHED.test(f) && now - since < KEEP_DAYS * 864e5) kept[f] = since;
    else rmSync(join(dir, f), { force: true });
  }
  const sorted = Object.fromEntries(Object.entries(kept).sort(([a], [b]) => a.localeCompare(b)));
  if (Object.keys(sorted).length) writeFileSync(book, JSON.stringify(sorted, null, 1) + '\n');
  else rmSync(book, { force: true });
  return Object.keys(sorted).length;
};
const besides = (dir, keep = false) => {
  const fresh = new Set([...assets.map((f) => `assets/${f}`), 'assets/fonts-OFL.txt', ...listed(dist, 'era'), ...listed(dist, 'world')]);
  const kept = keep ? keepOld(dir, fresh, Date.now()) : 0;
  if (!keep) for (const sub of ['assets', 'era', 'world']) rmSync(join(dir, sub), { recursive: true, force: true });
  mkdirSync(join(dir, 'assets'), { recursive: true });
  for (const f of assets) copyFileSync(join(dist, 'assets', f), join(dir, 'assets', f));
  copyFileSync(join(root, 'licenses', 'fonts-OFL.txt'), join(dir, 'assets', 'fonts-OFL.txt'));
  for (const sub of ['era', 'world']) cpSync(join(dist, sub), join(dir, sub), { recursive: true });
  return kept;
};
const mit = readFileSync(join(modules, 'three', 'LICENSE'), 'utf8').trim().replace(/--+/g, '—');
const notices = `<!--\nIn the page's script (assets/*.js):\nthree.js — ${mit}\n\nBeside this page (assets/): Cormorant Garamond, Manrope, JetBrains Mono — SIL Open Font License 1.1 (the copyright and licence are in the fonts themselves; the licence texts lie next to them).\nRelief and rivers — Natural Earth, public domain.\nRelief of the battlefields (files beside the page, field/) — produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30 (licence: chrono/licenses/copernicus-worlddem-30.txt).\n-->`;

const style = `<link rel="stylesheet" href="assets/${css}">`;
/* the build's mark: the first screen's script (its name carries the content's hash) and the source's commit. The website writes it to
   build.json, and the page looks there when its tab comes back into view (and every ten minutes while it is in view): a newer
   build gets a quiet line offering to reload; the open film goes on with the parts it has (kept beside the page, above). */
/* what the website is made of (tools/fresh.mjs keeps the same list) */
const MADE_OF = ['chrono/src', 'chrono/index.html', 'chrono/vite.config.ts', 'chrono/tools/pack.mjs', 'chrono/package.json', 'chrono/package-lock.json'];
let commit = '', dirty = false;
const source = {};
try {
  const git = (cmd) => execSync(`git ${cmd}`, { cwd: join(root, '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  commit = git('rev-parse --short=12 HEAD');
  /* what the build is made of, by content (git's own hashes of each tree and file: they outlive a rebase, which a commit does not),
     and whether any of it had changes not yet committed when it was built (tools/fresh.mjs reads both) */
  for (const p of MADE_OF) { try { source[p] = git(`rev-parse HEAD:${p}`); } catch { /* not in this checkout */ } }
  dirty = git(`status --porcelain -- ${MADE_OF.join(' ')}`).length > 0;
} catch { /* no git */ }
const build = entry.replace(/\.js$/, '');
const watch = `<script>(function(){var me=${JSON.stringify(build)},shown=0,last=0;function look(){if(shown||document.hidden||Date.now()-last<6e4)return;last=Date.now();`
  + `fetch('build.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(b){if(!b||!b.build||b.build===me||shown)return;shown=1;`
  + `var n=document.createElement('div');n.className='cg-newbuild';n.setAttribute('role','status');`
  + `n.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;display:flex;gap:14px;align-items:center;padding:10px 16px;border-radius:12px;background:rgba(14,16,22,.88);color:#efe6d2;font:14px/1.3 Manrope,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);backdrop-filter:blur(8px)';`
  + `n.textContent='Вышла новая версия ChronoGlobe.';var a=document.createElement('button');a.type='button';a.textContent='Обновить';`
  + `a.style.cssText='font:inherit;color:#14120e;background:#d8b86a;border:0;border-radius:8px;padding:6px 12px;cursor:pointer';a.onclick=function(){location.reload()};`
  + `var x=document.createElement('button');x.type='button';x.textContent='Позже';x.style.cssText='font:inherit;color:#bfb49c;background:none;border:0;cursor:pointer';`
  + `x.onclick=function(){n.remove()};n.append(a,x);document.body.appendChild(n)}).catch(function(){})}`
  + `document.addEventListener('visibilitychange',look);setInterval(look,6e5)})();</script>`;
/* the first screen before the script (D-12): the product's name, the cartridge's title and the loading line are in the page itself,
   in the loader's own dress (styles in the page's stylesheet), so the reader never sees an empty page while the script comes; it
   stands until the page writes into #chrono (its own loader, the same picture, or a failure). And what the first frame reads (the
   default cartridge's core, the rivers, the globe's level 0 relief) is asked for beside the script, not after it: the page's own
   reads find them waiting (same mode, so nothing is read twice; the walk's first-screen weight would show it) */
const PRODUCT = (readFileSync(join(root, 'src', 'brand.ts'), 'utf8').match(/PRODUCT_NAME = '([^']+)'/) ?? [])[1] ?? 'ChronoGlobe';
const eraDirs = existsSync(join(dist, 'era')) ? readdirSync(join(dist, 'era')) : [];
/* the list of the cartridges lies in the full page's part (src/main.ts), read by the entry only for `?all` */
const entryText = assets.filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(dist, 'assets', f), 'utf8')).join('\n');
const firstEra = eraDirs.find((d) => [`default:"${d}"`, "default:`" + d + "`"].some((k) => entryText.includes(k))) ?? (eraDirs.length === 1 ? eraDirs[0] : undefined);
const firstCore = firstEra ? readdirSync(join(dist, 'era', firstEra)).find((f) => /^core\.\w+\.json$/.test(f)) : undefined;
const rivers = existsSync(join(dist, 'world')) ? readdirSync(join(dist, 'world')).find((f) => /^rivers\.\w+\.json$/.test(f)) : undefined;
let eraTitle = '';
try { eraTitle = JSON.parse(readFileSync(join(dist, 'era', firstEra, firstCore), 'utf8')).cartridge.title ?? ''; } catch { /* no title: the name alone */ }
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* Посетитель видит первый экран из двух входов (src/open): ни эпоха, ни реки, ни глобус ему не нужны и не запрашиваются. Всё, что ниже,
   просит и показывает заранее только полный вид, `?all` (src/open/places.ts wantsAll). */
const ALL = `new URLSearchParams(location.search).has('all')`;
/* раздел «8 класс» (`?all#8-klass`) — страница без глобуса и фильма: заранее ради неё ничего не просим */
const KLASS = `/^#8-klass(\\/|$)/.test(location.hash)`;
/* «Сетка» (`?all#setka`): то же, но страница тёмная с первого мига */
const SETKA = `/^#setka(\\/|$)/.test(location.hash)`;
const early = (tex) => `<script>if(${ALL}&&!${KLASS}&&!${SETKA}){var ask=function(h,a){var l=document.createElement('link');l.rel='preload';l.as=a;l.crossOrigin='anonymous';l.href=h;document.head.appendChild(l)};`
  + (firstCore ? `ask(${JSON.stringify(`era/${firstEra}/${firstCore}`)},'fetch');` : '') + (rivers ? `ask(${JSON.stringify(`world/${rivers}`)},'fetch');` : '')
  /* the globe's picture only when the page opens on the globe: an address straight into a place at 1:1 (#ground-…) draws no globe.
     Asked as the globe will read it (globe/earth.ts load): a fetch where the browser decodes pictures off the page's thread, an
     image where it does not — a preload of the other kind is not used, and the picture came twice (D-43) */
  + `if(!/^#ground-/.test(location.hash))ask(${JSON.stringify(`${tex}globe/0.jpg`)},typeof createImageBitmap==='function'?'fetch':'image')}`
  + `else document.documentElement.className=${KLASS}?'cg-doors cg-klass':'cg-doors'</script>`;
const boot = `<div class="cg-load cg-boot" aria-hidden="true" style="position:fixed;inset:0;z-index:1;display:grid;place-items:center;background:#07090D;color:#F2ECE1">`
  + `<div class="cg-load-in"><div class="cg-kick">${esc(PRODUCT)}</div><div class="cg-load-name">${esc(eraTitle)}</div><div class="cg-load-bar"><i></i></div>`
  + `<p>Загрузка</p></div></div>\n<style>#chrono:not(:empty)~.cg-boot,.cg-doors .cg-boot{display:none!important}.cg-doors,.cg-doors body{background:#140d0b}.cg-klass,.cg-klass body{color-scheme:light dark;background:light-dark(#fff,#111214)}</style>`;
const body = (tex, audio) => `<div id="chrono"></div>\n${boot}\n<script>window.__CHRONO_TEX=${JSON.stringify(tex)};window.__CHRONO_AUDIO=${JSON.stringify(audio)};try{var cgEra=new URLSearchParams(location.search).get('era');if(cgEra)window.__CHRONO_ERA=cgEra}catch(e){}</script>\n<script type="module" src="assets/${entry}"></script>`;

/* the website */
const site = `<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n` +
  `<meta name="robots" content="noindex,nofollow">\n<link rel="icon" href="data:,">\n<title>${title}</title>\n${notices}\n${style}\n${early('../img/relief/')}\n</head>\n<body>\n${body('../img/relief/', '../audio/')}\n${watch}\n</body>\n</html>\n`;
mkdirSync(join(root, '..', 'docs', 'chrono'), { recursive: true });
writeFileSync(join(root, '..', 'docs', 'chrono', 'index.html'), site);
const keptOld = besides(join(root, '..', 'docs', 'chrono'), true);
writeFileSync(join(root, '..', 'docs', 'chrono', 'build.json'), JSON.stringify({ build, commit, dirty, source }) + '\n');

/* the artifact: its page and the relief beside it */
const out = join(root, 'dist-artifact');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'tex', 'field'), { recursive: true });
besides(out);
/* the preview opens the default cartridge only (its page has no address to choose another, `?era=` is the website's): the other
   cartridges' files stay on the website, so the preview's count of files does not grow with each new era (tools/measure.mjs) */
for (const d of eraDirs) if (d !== firstEra) rmSync(join(out, 'era', d), { recursive: true, force: true });
writeFileSync(join(out, 'index.html'), `<title>${title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${notices}\n${style}\n<script>if(!${ALL})document.documentElement.className='cg-doors'</script>\n${body('tex/', 'audio/')}\n`);
/* the relief of the globe as its pyramid (tools/globe_tiles.py: level 0 for the first frame, level 1's 45° tiles of the whole earth,
   level 2's tiles of the cartridges' theatre), read by globe/earth.ts as the camera wants them */
const eras = join(root, 'src', 'data', 'eras');
/* levels 2–6 (tools/globe_fine.py, globe/fine/) stay on the website: a preview artifact holds at most 200 files, so its globe
   stops at level 1, and its list of fine tiles is empty (the page asks for none) */
const globe = readdirSync(join(relief, 'globe'), { recursive: true }).map(String).filter((f) => f.endsWith('.jpg') && !f.startsWith('fine') && !f.startsWith('2/')).sort().map((f) => `globe/${f}`);
mkdirSync(join(out, 'tex', 'globe', '1'), { recursive: true });
writeFileSync(join(out, 'tex', 'globe', 'fine.json'), JSON.stringify({ tiles: {} }));
mkdirSync(join(relief, 'field'), { recursive: true });
/* Austerlitz has a relief survey but no registered historical plan.
   Explicit JSON null lets the common optional plan loader use the relief
   without issuing a missing-resource error. Never overwrite a future plan. */
const moraviaPlan = join(relief,'field','austerlitz-plan1812.json');
if (!existsSync(moraviaPlan)) writeFileSync(moraviaPlan, 'null');
/* «Находки» (tools/gen_finds_1812.py): read by the page when the film is up (src/data/eras/page.ts, FINDS) */
writeFileSync(join(relief, 'field', '1812-finds.json'), JSON.stringify(JSON.parse(readFileSync(join(eras, '1812', 'finds.generated.json'), 'utf8'))));
/* a ground's plan of the time, its watercourses and its streets' life in one file, `<ground>-data.json` (field3d/fielddata.ts reads
   it, and the separate files where it is missing): three files a town become one (the preview holds at most 200 files) */
const MERGED = /^(.+)-(plan1812|streams|life)\.json$/;
const grounds = {};
for (const f of existsSync(join(relief, 'field')) ? readdirSync(join(relief, 'field')) : []) {
  const m = MERGED.exec(f);
  if (!m) continue;
  (grounds[m[1]] ??= {})[m[2] === 'plan1812' ? 'plan' : m[2]] = JSON.parse(readFileSync(join(relief, 'field', f), 'utf8'));
}
for (const [stem, data] of Object.entries(grounds)) writeFileSync(join(relief, 'field', `${stem}-data.json`), JSON.stringify(data));
/* the measured battlefields (tools/terrain_*.py): read only when a field is opened at 1:1 */
/* …and the pictures of the default cartridge only: another cartridge's (pictures-<era>.json) stays on the website, as its era/ files do */
const field = existsSync(join(relief, 'field')) ? readdirSync(join(relief, 'field')).filter((f) => !MERGED.test(f))
  .filter((f) => !/^(pictures|scenes)-/.test(f) || f === `pictures-${firstEra}.json` || f === `scenes-${firstEra}.json`).sort().map((f) => `field/${f}`) : [];
/* archive sheets beside the reconstructions (tools/gen_lessons_*.py): each with its item card and terms in the cartridge */
const archive = existsSync(join(relief, 'archive')) ? readdirSync(join(relief, 'archive')).sort().map((f) => `archive/${f}`) : [];
if (archive.length) mkdirSync(join(out, 'tex', 'archive'), { recursive: true });
const files = [...globe, ...field, ...archive];
for (const f of files) copyFileSync(join(relief, f), join(out, 'tex', f));
/* the narrator's recordings (tools/narrate.py), fetched one phase at a time when the voice is on */
const audioDir = join(root, '..', 'docs', 'audio');
if (existsSync(audioDir)) cpSync(audioDir, join(out, 'audio'), { recursive: true });
/* …but the preview holds at most 185 files (tools/measure.mjs), and a field's voice was one file a phase and a language (Borodino 58):
   in the preview each language of a field is one file, its phases one after another, and the manifest says where each lies
   (`pack`: file, first byte, bytes); field3d/narrator.ts takes the phase's piece. The website keeps one file a phase. */
packVoices(join(out, 'audio'));
const size = (dir, f) => statSync(join(dir, f)).size / 1024;
const kb = (n) => `${n.toFixed(0)} KB`;
const parts = assets.filter((f) => f.endsWith('.js')).map((f) => `${f === entry ? '*' : ''}${f.replace(/-[\w-]{8}\.js$/, '')} ${kb(size(join(dist, 'assets'), f))}`);
const dataFiles = ['era', 'world'].flatMap((sub) => readdirSync(join(dist, sub), { recursive: true }).filter((f) => String(f).endsWith('.json')).map((f) => `${sub}/${f}`));
const count = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).length;
const styles = assets.filter((f) => f.endsWith('.css')).map((f) => `${f === css ? '*' : ''}${f.replace(/-[\w-]{8}\.css$/, '')} ${kb(size(join(dist, 'assets'), f))}`);
console.log(`packed: page ${kb(Buffer.byteLength(site) / 1024)}; script parts (* the first screen's): ${parts.join(', ')}; styles ${styles.join(', ')}; `
  + `fonts ${fonts.length} files, ${kb(fonts.reduce((n, f) => n + size(join(dist, 'assets'), f), 0))}; data: ${dataFiles.map((f) => `${f.replace(/\.\w{10}\.json$/, '')} ${kb(size(dist, f))}`).join(', ')}; `
  + `website keeps ${keptOld} parts of earlier builds for open tabs; artifact: ${count(out)} files; relief beside it: ${files.length} files (globe ${globe.length})`);
