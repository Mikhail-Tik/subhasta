/* tools/pack.mjs — folds the build into one page, twice.

   Vite leaves dist/index.html with one script and one stylesheet beside it. This puts both inside the page and writes
     ../docs/chrono/index.html      the website's page; the relief is read from ../img/relief/ (already in docs/)
     dist-artifact/index.html       the preview artifact's page (content only: the artifact adds its own document shell);
     dist-artifact/tex/…            the relief files it is published with
   and copies the licences of what is built into the page to licenses/ (the page itself carries the library's notice, as its
   licence asks). Run by `npm run pack`. */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
const style = readFileSync(join(dist, 'assets', css[0]), 'utf8').replace(/<\/style/gi, '<\\/style');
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
const mit = readFileSync(join(modules, 'three', 'LICENSE'), 'utf8').trim().replace(/--+/g, '—');
const notices = `<!--\nBuilt into this page:\nthree.js — ${mit}\n\nCormorant Garamond, Manrope, JetBrains Mono — SIL Open Font License 1.1 (the copyright and licence are in the fonts themselves; texts in chrono/licenses/).\nRelief and rivers — Natural Earth, public domain.\n-->`;

const body = (tex) => `<div id="chrono"></div>\n<script>window.__CHRONO_TEX=${JSON.stringify(tex)};</script>\n<script type="module">${script}</script>`;

/* the website */
const site = `<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n` +
  `<meta name="robots" content="noindex,nofollow">\n<link rel="icon" href="data:,">\n<title>${title}</title>\n${notices}\n<style>${style}</style>\n</head>\n<body>\n${body('../img/relief/')}\n</body>\n</html>\n`;
mkdirSync(join(root, '..', 'docs', 'chrono'), { recursive: true });
writeFileSync(join(root, '..', 'docs', 'chrono', 'index.html'), site);

/* the artifact: its page and the relief beside it */
const out = join(root, 'dist-artifact');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'tex', 'hd'), { recursive: true });
writeFileSync(join(out, 'index.html'), `<title>${title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${notices}\n<style>${style}</style>\n${body('tex/')}\n`);
const tiles = (process.env.CHRONO_TILES ?? '8_1,9_1').split(',');
const files = ['relief-4k.jpg', 'ink-4k.jpg', ...tiles.map((t) => `hd/${t}.jpg`)];
for (const f of files) copyFileSync(join(relief, f), join(out, 'tex', f));
const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(0)} KB`;
console.log(`packed: page ${kb(site)} (script ${kb(script)}, styles ${kb(style)}); artifact files: ${files.join(', ')}`);
