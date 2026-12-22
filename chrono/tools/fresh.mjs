/* tools/fresh.mjs — is the website in docs/chrono built from the source as it stands?

     node tools/fresh.mjs        (npm run fresh)

   `npm run pack` writes into docs/chrono/build.json (tools/pack.mjs) the source's commit and git's content hash of every part the
   build is made of. This compares those hashes with the working tree (a hash, unlike a commit, survives a rebase): any change to what the build is made of (chrono/src, the build's config and tools, the page, the
   packages) — committed or not — means the website is older than its source, and the files that differ are printed. It exits
   with 1 then (and when the build carries no commit), with 0 when the website is the source's own. Run it before a push of docs
   rebuilt, or before a show from a local copy. */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const book = join(repo, 'docs', 'chrono', 'build.json');
/* what the website is made of: the engine's source and data, the build's config and its own tools, the page, the packages
   (tools/pack.mjs records the same list) */
const MADE_OF = ['chrono/src', 'chrono/index.html', 'chrono/vite.config.ts', 'chrono/tools/pack.mjs', 'chrono/package.json', 'chrono/package-lock.json'];
const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

if (!existsSync(book)) { console.error('no docs/chrono/build.json: the website was built before builds were marked (npm run pack)'); process.exit(1); }
const { build, commit, dirty, source } = JSON.parse(readFileSync(book, 'utf8'));
if (!source || !Object.keys(source).length) { console.error(`the website (${build}) carries no record of its source: rebuild it (npm run pack)`); process.exit(1); }
/* compared by content (git's hashes of each tree and file, which a rebase keeps), against the working tree as it stands */
const files = [];
for (const p of MADE_OF) {
  let now = '';
  try { now = git('rev-parse', `HEAD:${p}`); } catch { /* not in this checkout */ }
  if (now === (source[p] ?? '')) continue;
  try { files.push(...git('diff', '--name-only', source[p] ?? '4b825dc642cb6eb9a060e54bf8d69288fbee4904', now || '4b825dc642cb6eb9a060e54bf8d69288fbee4904').split('\n').filter(Boolean).map((f) => `${p}/${f}`)); }
  catch { files.push(p); }
}
const loose = execFileSync('git', ['status', '--porcelain', '--', ...MADE_OF], { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean).map((l) => `${l.slice(3)} (not committed)`);
if (dirty) console.log('note: the website was built from a tree with changes not committed then');
if (files.length || loose.length) {
  console.log(`the website (${build}, built from ${commit}) is not its source's own: ${files.length + loose.length} file(s) differ`);
  for (const f of [...files, ...loose].slice(0, 20)) console.log(`  ${f}`);
  if (files.length + loose.length > 20) console.log(`  … and ${files.length + loose.length - 20} more`);
  console.log('rebuild it: npm run pack');
  process.exit(1);
}
console.log(`the website is its source's own (${build}, built from ${commit}${dirty ? ', with changes then not committed' : ''})`);
