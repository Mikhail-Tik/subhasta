/* tools/pack.mjs — folds the build into one page, twice.

   Vite leaves dist/index.html with one script and one stylesheet beside it. This puts both inside the page and writes
     ../docs/chrono/index.html      the website's page; the relief is read from ../img/relief/ (already in docs/)
     dist-artifact/index.html       the preview artifact's page (content only: the artifact adds its own document shell);
     dist-artifact/tex/…            the relief files it is published with
   and copies the licences of what is built into the page to licenses/ (the page itself carries the library's notice, as its
   licence asks). Run by `npm run pack`. */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dist = join(root, 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const assets = readdirSync(join(dist, 'assets'));
const js = assets.filter((f) => f.endsWith('.js'));
const css = assets.filter((f) => f.endsWith('.css'));
if (js.length !== 1 || css.length !== 1) throw new Error(`expected one script and one stylesheet, found ${js.length} and ${css.length}`);
const script = readFileSync(join(dist, 'assets', js[0]), 'utf8').replace(/<\/script/gi, '<\\/script');
/* the fonts are files beside the page (assets/), each with its family's licence: the styles folded into the page point there */
const fonts = assets.filter((f) => f.endsWith('.woff2'));
const style = readFileSync(join(dist, 'assets', css[0]), 'utf8').replace(/<\/style/gi, '<\\/style').replace(/url\(\.\/([^)]+\.woff2)\)/g, 'url(assets/$1)');
const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? 'ChronoGlobe';
const relief = join(root, '..', 'docs', 'img', 'relief');

/* what is built into the page, and on what terms */
const modules = join(root, 'node_modules');
const LICENCES = [
  ['three-MIT.txt', 'three/LICENSE'],
  ['cormorant-garamond-OFL.txt', '@fontsource/cormorant-garamond/LICENSE'],
  ['manrope-OFL.txt', '@fontsource-variable/manrope/LICENSE'],
  ['jetbrains-mono-OFL.txt', '@fontsource-variable/jetbrains-mono/LICENSE'],
];
mkdirSync(join(root, 'licenses'), { recursive: true });
for (const [name, from] of LICENCES) copyFileSync(join(modules, from), join(root, 'licenses', name));
/* the fonts and their licences, beside a page: `assets/` next to it */
const OFL = LICENCES.filter(([name]) => name.endsWith('-OFL.txt')).map(([name]) => name);
const besides = (dir) => {
  rmSync(join(dir, 'assets'), { recursive: true, force: true });
  mkdirSync(join(dir, 'assets'), { recursive: true });
  for (const f of fonts) copyFileSync(join(dist, 'assets', f), join(dir, 'assets', f));
  for (const name of OFL) copyFileSync(join(root, 'licenses', name), join(dir, 'assets', name));
};
const mit = readFileSync(join(modules, 'three', 'LICENSE'), 'utf8').trim().replace(/--+/g, '—');
const notices = `<!--\nBuilt into this page:\nthree.js — ${mit}\n\nBeside this page (assets/): Cormorant Garamond, Manrope, JetBrains Mono — SIL Open Font License 1.1 (the copyright and licence are in the fonts themselves; the licence texts lie next to them).\nRelief and rivers — Natural Earth, public domain.\nRelief of the battlefields (files beside the page, field/) — produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30 (licence: chrono/licenses/copernicus-worlddem-30.txt).\n-->`;

const body = (tex, audio) => `<div id="chrono"></div>\n<script>window.__CHRONO_TEX=${JSON.stringify(tex)};window.__CHRONO_AUDIO=${JSON.stringify(audio)};</script>\n<script type="module">${script}</script>`;

/* the website */
const site = `<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n` +
  `<meta name="robots" content="noindex,nofollow">\n<link rel="icon" href="data:,">\n<title>${title}</title>\n${notices}\n<style>${style}</style>\n</head>\n<body>\n${body('../img/relief/', '../audio/')}\n</body>\n</html>\n`;
mkdirSync(join(root, '..', 'docs', 'chrono'), { recursive: true });
writeFileSync(join(root, '..', 'docs', 'chrono', 'index.html'), site);
besides(join(root, '..', 'docs', 'chrono'));

/* the artifact: its page and the relief beside it */
const out = join(root, 'dist-artifact');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'tex', 'hd'), { recursive: true });
mkdirSync(join(out, 'tex', 'field'), { recursive: true });
besides(out);
writeFileSync(join(out, 'index.html'), `<title>${title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${notices}\n<style>${style}</style>\n${body('tex/', 'audio/')}\n`);
/* the close tiles of the relief the cartridges' cameras ever look at (22.5° tiles, as globe/earth.ts cuts the theatre) */
const eras = join(root, 'src', 'data', 'eras');
const want = new Set();
for (const era of readdirSync(eras, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const targets = [];
  for (const f of readdirSync(join(eras, era.name, 'chapters')).filter((n) => n.endsWith('.json'))) {
    const c = JSON.parse(readFileSync(join(eras, era.name, 'chapters', f), 'utf8'));
    targets.push(c.camera.target, ...c.narrativeBeats.filter((b) => b.camera).map((b) => b.camera.target));
  }
  if (!targets.length) continue;
  const lng = targets.map((p) => p.lng), lat = targets.map((p) => p.lat);
  const west = Math.min(...lng) - 6, east = Math.max(...lng) + 6, south = Math.min(...lat) - 6, north = Math.max(...lat) + 6;
  const col = (v) => Math.min(15, Math.max(0, Math.floor((v + 180) / 22.5))), row = (v) => Math.min(7, Math.max(0, Math.floor((90 - v) / 22.5)));
  /* the same choice as closeTiles() in globe/earth.ts: of the tiles the theatre touches, the two columns and rows covering most of it */
  const pick = (from, to, a, b, span) => {
    if (to - from <= 1) return [from, to];
    const cover = (k) => { const [x0, x1] = span(k); return Math.max(0, Math.min(x1, b) - Math.max(x0, a)); };
    let best = from;
    for (let i = from + 1; i < to; i++) if (cover(i) + cover(i + 1) > cover(best) + cover(best + 1) + 1e-9) best = i;
    return [best, best + 1];
  };
  const [c0, c1] = pick(col(west), col(east), west, east, (k) => [k * 22.5 - 180, (k + 1) * 22.5 - 180]);
  const [r0, r1] = pick(row(north), row(south), south, north, (k) => [90 - (k + 1) * 22.5, 90 - k * 22.5]);
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) want.add(`${c}_${r}`);
}
const tiles = [...want].sort();
/* the cartridges' heavy shelves, read by the page beside the relief (src/data/eras/page.ts) */
mkdirSync(join(relief, 'field'), { recursive: true });
writeFileSync(join(relief, 'field', '1812-battles.json'), JSON.stringify(JSON.parse(readFileSync(join(eras, '1812', 'battles.generated.json'), 'utf8'))));
/* «Находки» (tools/gen_finds_1812.py): read by the page when the film is up (src/data/eras/page.ts, FINDS) */
writeFileSync(join(relief, 'field', '1812-finds.json'), JSON.stringify(JSON.parse(readFileSync(join(eras, '1812', 'finds.generated.json'), 'utf8'))));
/* the measured battlefields (tools/terrain_*.py): read only when a field is opened at 1:1 */
const field = existsSync(join(relief, 'field')) ? readdirSync(join(relief, 'field')).sort().map((f) => `field/${f}`) : [];
/* archive sheets beside the reconstructions (tools/gen_lessons_*.py): each with its item card and terms in the cartridge */
const archive = existsSync(join(relief, 'archive')) ? readdirSync(join(relief, 'archive')).sort().map((f) => `archive/${f}`) : [];
if (archive.length) mkdirSync(join(out, 'tex', 'archive'), { recursive: true });
const files = ['relief-4k.jpg', 'ink-4k.jpg', ...tiles.map((t) => `hd/${t}.jpg`), ...field, ...archive];
for (const f of files) copyFileSync(join(relief, f), join(out, 'tex', f));
/* the narrator's recordings (tools/narrate.py), fetched one phase at a time when the voice is on */
const audioDir = join(root, '..', 'docs', 'audio');
if (existsSync(audioDir)) cpSync(audioDir, join(out, 'audio'), { recursive: true });
const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(0)} KB`;
const fontKb = fonts.reduce((n, f) => n + statSync(join(dist, 'assets', f)).size, 0) / 1024;
console.log(`packed: page ${kb(site)} (script ${kb(script)}, styles ${kb(style)}); fonts beside it ${fonts.length} files, ${fontKb.toFixed(0)} KB; artifact files: ${files.join(', ')}`);
