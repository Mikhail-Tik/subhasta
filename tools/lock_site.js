#!/usr/bin/env node
/* tools/lock_site.js (v39) — the whole website behind one password.

     SITE_PASSWORD=… node tools/lock_site.js docs

   Run by .github/workflows/pages.yml on the copy of docs/ it deploys (the repository keeps the plain files). Every file under the
   folder is encrypted — the pages, the pictures, the relief, the data — so that nothing of the site can be read without the password.

   How it opens. Each page (any .html) is replaced by a small public gate and its encrypted text is written beside it (site.bin for an
   index.html, <name>.bin otherwise). Every other file is encrypted in place, under its own name. The reader types the password at a
   gate; the browser derives the key (PBKDF2-SHA-256, 600 000 rounds), checks it against the key's public fingerprint, keeps the key in
   the browser's own database as a non-extractable CryptoKey (for 12 hours, or 30 days with «Запомнить»), and installs a small service
   worker (sw.js, public, at the root of the site). From then on the service worker decrypts every page and file the site asks for, so
   the pages work exactly as they do unencrypted: pictures, textures, JSON and links included. «?lock» at the end of any address forgets
   the key on this device.

   The key is the same from one deploy to the next while the password stays the same (its salt is derived from the password), so a
   reader who asked to be remembered is not asked again after every push; a new password closes every device at once.
   Format of an encrypted file: "SBH2", one byte of flags (1 = gzip inside), a 12-byte IV, the AES-256-GCM ciphertext and tag.
   Text files are gzipped before encryption. A fresh random IV for every file and every deploy.

   Without SITE_PASSWORD the site is closed: every page becomes a gate that says so, and every other file is removed from the deployed
   copy (fails closed). Nothing about the password is ever printed — not its length either: the log of a workflow may be public.

   A guest password (v40). SITE_PASSWORD_GUEST (a repository secret, never a value in this public repository) opens the same site
   without changing the owner's password: the site's key is still derived from SITE_PASSWORD alone, so the owner's password and
   every remembered device keep working. The gate carries the site's key wrapped (AES-256-GCM) under the key derived from the guest
   password, with that key's public fingerprint; a reader who types the guest password unwraps the site's key in the browser and
   stores it like the owner's. Several guests: one password a line. Removing the secret removes the guest's door at the next deploy;
   a guest who kept the key stays in until SITE_PASSWORD changes. Current guest: Герман Тюрин (granted by the owner, 16 Dec 2026). */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { webcrypto } = require('crypto');
const subtle = webcrypto.subtle;
const dir = path.resolve(process.argv[2] || 'docs');
const ROUNDS = 600000;
const MAGIC = Buffer.from('SBH2');
const TEXT = /\.(html?|js|mjs|css|json|geojson|svg|txt|xml|csv|md|map)$/i;
const pw = process.env.SITE_PASSWORD || '';
const guests = (process.env.SITE_PASSWORD_GUEST || '').split(/\r?\n/).map((x) => x.trim()).filter((x) => x && x !== pw);

function walk(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) out.push(...walk(f));
    else out.push(f);
  }
  return out.sort();
}
const isPage = (f) => /\.html?$/i.test(f);
const binOf = (f) => path.join(path.dirname(f), /^index\.html?$/i.test(path.basename(f)) ? 'site.bin' : path.basename(f).replace(/\.html?$/i, '.bin'));
/* from a page to the root of the site, for the gate to find sw.js: '' at the root, '../' one folder down */
const rootOf = (f) => { const up = path.relative(path.dirname(f), dir); return up ? up.split(path.sep).join('/') + '/' : ''; };

async function keyOf(password) {
  const enc = new TextEncoder();
  const salt = new Uint8Array(await subtle.digest('SHA-256', enc.encode(`subhasta-site-v2|${password}`))).slice(0, 16);
  const base = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const raw = new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ROUNDS, hash: 'SHA-256' }, base, 256));
  const kid = Buffer.from(await subtle.digest('SHA-256', Buffer.concat([Buffer.from('kid|'), Buffer.from(raw)]))).toString('hex').slice(0, 24);
  return { key: await subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), kid, raw };
}
/* the site's key wrapped for a guest: {k: the guest key's fingerprint, i: IV, w: the site's raw key sealed under the guest key} */
async function wrapFor(guest, siteRaw) {
  const g = await keyOf(guest);
  const wk = await subtle.importKey('raw', g.raw, 'AES-GCM', false, ['encrypt']);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const w = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: Buffer.from('wrap|' + g.kid) }, wk, siteRaw));
  return { k: g.kid, i: Buffer.from(iv).toString('base64'), w: Buffer.from(w).toString('base64') };
}
async function seal(key, bytes, gzip) {
  const body = gzip ? zlib.gzipSync(bytes, { level: 9 }) : bytes;
  const iv = webcrypto.getRandomValues(new Uint8Array(12));     // never the same IV twice under one key
  const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, body));
  return Buffer.concat([MAGIC, Buffer.from([gzip ? 1 : 0]), Buffer.from(iv), Buffer.from(ct)]);
}

/* The service worker: public, generic, holds no secret. It reads the key the gate stored and decrypts what the site asks for. */
const SW = `/* sw.js — opens the encrypted site for a reader whose browser holds the key (tools/lock_site.js writes this file). */
'use strict';
const DB = 'subhasta-lock', MAGIC = [83, 66, 72, 50];
const TYPES = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', geojson: 'application/geo+json', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8',
  xml: 'application/xml', csv: 'text/csv; charset=utf-8', md: 'text/markdown; charset=utf-8', map: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf',
  otf: 'font/otf', mp3: 'audio/mpeg', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf', wasm: 'application/wasm' };
let held = null;
const plainKept = new Map();          // a few decrypted media files, for the range requests a player makes one after another
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
/* the gate hands the key over before it reloads: Safari's worker can hang on its own IndexedDB read, and the gate is gone by the time
   the worker would ask it back. A message reaches a worker only from a page of its own origin; the key stays non-extractable. */
self.addEventListener('message', (e) => {
  const d = e.data, port = e.ports && e.ports[0];
  if (!d || d.sbh !== 'key') return;
  const rec = d.rec;
  if (rec && rec.key && rec.kid && rec.exp > Date.now()) held = rec;
  if (port) port.postMessage(!!held);
});
function store(mode, act) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('k');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('k', mode), q = act(tx.objectStore('k'));
      tx.oncomplete = () => { db.close(); resolve(q && q.result); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    };
  });
}
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/* the key, from this worker's memory, else from IndexedDB (a read that hangs — as it can in a restarted worker in Safari — is given
   up after 2.5 s and tried once more after listing the databases, which releases it), else from an open page of the site */
async function fromPage() {
  const wins = await self.clients.matchAll({ type: 'window' });
  for (const w of wins) {
    const rec = await within(new Promise((res) => { const ch = new MessageChannel(); ch.port1.onmessage = (e) => res(e.data); w.postMessage({ sbh: 'key?' }, [ch.port2]); }), 2500).catch(() => null);
    if (rec && rec.key) return rec;
  }
  return null;
}
async function key() {
  if (held && held.exp > Date.now()) return held;
  let rec = null;
  for (let i = 0; i < 2 && !rec; i++) {
    try { rec = await within(store('readonly', (s) => s.get('site')), 2500); }
    catch (e) { try { if (indexedDB.databases) await within(indexedDB.databases(), 1000); } catch (e2) { /* nothing to release */ } }
  }
  if (!rec) rec = await fromPage().catch(() => null);
  held = rec && rec.key && rec.exp > Date.now() ? rec : null;
  return held;
}
async function forget() { held = null; plainKept.clear(); try { await within(store('readwrite', (s) => s.delete('site')), 2500); } catch (e) { /* nothing to forget */ } }
const sealed = (u) => u.length > 33 && MAGIC.every((b, i) => u[i] === b);
async function open(rec, buf) {
  const u = new Uint8Array(buf);
  if (!sealed(u)) return null;
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(5, 17) }, rec.key, u.slice(17));
  if (!(u[4] & 1)) return plain;
  return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const typeOf = (p) => TYPES[(p.split('/').pop().split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
/* each opened page answers the worker's call for the key from its own IndexedDB (the page's own reads do not hang) */
const ANSWER = new TextEncoder().encode('\\n<script>(function(){var s=navigator.serviceWorker;if(!s)return;s.addEventListener("message",function(e){var p=e.ports&&e.ports[0];if(!e.data||e.data.sbh!=="key?"||!p)return;try{var o=indexedDB.open("' + DB + '",1);o.onerror=function(){p.postMessage(null);};o.onsuccess=function(){try{var q=o.result.transaction("k").objectStore("k").get("site");q.onsuccess=function(){p.postMessage(q.result||null);o.result.close();};q.onerror=function(){p.postMessage(null);};}catch(x){p.postMessage(null);}};}catch(x){p.postMessage(null);}});if(s.startMessages)s.startMessages();})();</script>\\n');
/* the gate, fresh from the server: a gate kept in the browser's cache would be an old gate after the lock changes */
const fresh = (req) => fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(req));
async function page(req, url) {
  const rec = await key();
  if (!rec) return fresh(req);
  let p = url.pathname;
  if (p.endsWith('/')) p += 'site.bin';
  else if (/\\/index\\.html?$/i.test(p)) p = p.replace(/index\\.html?$/i, 'site.bin');
  else if (/\\.html?$/i.test(p)) p = p.replace(/\\.html?$/i, '.bin');
  else p += '/site.bin';
  try {
    const r = await fetch(p, { cache: 'no-cache' });
    if (!r.ok) return fresh(req);
    const plain = await open(rec, await r.arrayBuffer());
    if (!plain) return fresh(req);
    return new Response(new Blob([plain, ANSWER]), { headers: { 'Content-Type': TYPES.html, 'Cache-Control': 'no-store' } });
  } catch (e) {
    await forget();                     // a key from an old password: back to the gate
    return fresh(req);
  }
}
const locked = () => new Response('Locked', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
/* a file: fetched whole by its own address (not by replaying the page's request, whose mode and range are the browser's own), opened,
   and handed back whole — or, for a player's range request, the part it asked for, cut from the opened file */
async function file(req, url) {
  const range = req.headers.get('range');
  let body = range ? plainKept.get(url.href) : null;
  const plainHeaders = { 'Content-Type': typeOf(url.pathname), 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  if (!body) {
    let r;
    try { r = await within(fetch(url.href, { credentials: 'same-origin', cache: 'no-cache' }), 60000); }
    catch (e) { return fetch(req); }
    if (!r.ok) return r;
    const buf = await r.arrayBuffer();
    if (!sealed(new Uint8Array(buf))) body = buf;
    else {
      const rec = await key();
      if (!rec) return locked();
      try { body = await open(rec, buf); } catch (e) { return locked(); }
    }
    if (range) { plainKept.set(url.href, body); while (plainKept.size > 6) plainKept.delete(plainKept.keys().next().value); }
  }
  if (!range) return new Response(body, { headers: plainHeaders });
  const n = body.byteLength, m = /bytes=(\\d*)-(\\d*)/.exec(range);
  let a = 0, b = n - 1;
  if (m && m[1] !== '') { a = +m[1]; if (m[2] !== '') b = Math.min(n - 1, +m[2]); }
  else if (m && m[2] !== '') a = Math.max(0, n - +m[2]);
  if (a > b || a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(body.slice(a, b + 1), { status: 206, headers: { ...plainHeaders, 'Content-Range': 'bytes ' + a + '-' + b + '/' + n, 'Content-Length': String(b - a + 1) } });
}
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname === new URL('sw.js', scope).pathname || /\\.bin$/i.test(url.pathname)) return;
  if (url.searchParams.has('lock')) { e.respondWith(forget().then(() => fetch(req))); return; }
  const last = url.pathname.split('/').pop();
  const isPage = req.mode === 'navigate' || last === '' || /\\.html?$/i.test(last) || !/\\./.test(last);
  e.respondWith(isPage ? page(req, url) : file(req, url));
});
`;

function gate(opts) {
  const closed = !!opts.closed;
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Subhasta</title><meta name="robots" content="noindex,nofollow">
<style>
:root{--bg:#f4f0e6;--fg:#1c1a17;--mute:#6b645a;--rule:#d9d1c1;--gilt:#8a6a24;--err:#9b2c22;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#121110;--fg:#ece6da;--mute:#a59d8f;--rule:#34302a;--gilt:#c9a45a;--err:#e0857a;color-scheme:dark}}
*{box-sizing:border-box}html,body{height:100%}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;display:grid;place-items:center;padding:24px max(16px,env(safe-area-inset-left)) 24px max(16px,env(safe-area-inset-right))}
main{width:min(380px,100%)}
.w{font:400 30px/1 Georgia,"Times New Roman",serif;letter-spacing:.32em;margin:0 0 6px}.w b{font-weight:400;color:var(--gilt)}
.m{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:0 0 28px}
label{display:block;font-size:13px;color:var(--mute);margin:0 0 6px}
input[type=password]{width:100%;font:inherit;font-size:16px;padding:11px 12px;border:1px solid var(--rule);border-radius:6px;background:transparent;color:var(--fg)}
input[type=password]:focus{outline:2px solid var(--gilt);outline-offset:1px}
.r{display:flex;align-items:center;gap:8px;margin:12px 0 18px;font-size:13px;color:var(--mute)}
button{font-family:inherit;font-weight:600;font-size:13px;line-height:1;letter-spacing:.12em;text-transform:uppercase;padding:12px 18px;border-radius:6px;border:1px solid var(--gilt);background:var(--gilt);color:var(--bg);cursor:pointer}
button:disabled{opacity:.6;cursor:progress}
.e{min-height:1.5em;margin:12px 0 0;font-size:13px;color:var(--err)}.n{margin-top:26px;font-size:12px;color:var(--mute)}
</style></head><body><main>
<p class="w">SUB<b>HASTA</b></p><p class="m" id="m">${closed ? 'Сайт закрыт · Closed for now' : 'Закрытый атлас · A private atlas'}</p>
${closed ? '<p>Сайт закрыт, пока владелец не задаст пароль.</p><p>The site is closed until its owner sets a password.</p>' : `<form id="f" autocomplete="on">
<label for="p">Пароль · Password</label><input id="p" type="password" name="password" autocomplete="current-password" required autofocus>
<div class="r"><input id="k" type="checkbox"><label for="k" style="margin:0">Запомнить на этом устройстве на 30 дней · Remember for 30 days</label></div>
<button id="b" type="submit">Войти · Enter</button><p class="e" id="e" role="alert"></p></form>
<p class="n">Сайт зашифрован целиком (AES-256): страницы, изображения и данные открываются только в вашем браузере и только с паролем. Чтобы закрыть его на этом устройстве, добавьте к адресу <b>?lock</b>.</p>
<script>
(function(){var KID='${opts.kid}',ROOT='${opts.root}',ROUNDS=${ROUNDS},DB='subhasta-lock',WRAPS=${JSON.stringify(opts.wraps || [])};
var $=function(i){return document.getElementById(i);},te=new TextEncoder();
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2);}).join('');}
function fail(msg){$('b').disabled=false;$('b').textContent='Войти · Enter';$('e').textContent=msg;}
function store(mode,act){return new Promise(function(res,rej){var o=indexedDB.open(DB,1);o.onupgradeneeded=function(){o.result.createObjectStore('k');};o.onerror=function(){rej(o.error);};
  o.onsuccess=function(){var db=o.result,tx=db.transaction('k',mode),q=act(tx.objectStore('k'));tx.oncomplete=function(){db.close();res(q&&q.result);};tx.onerror=function(){db.close();rej(tx.error);};};});}
function derive(pw){return crypto.subtle.digest('SHA-256',te.encode('subhasta-site-v2|'+pw)).then(function(h){var salt=new Uint8Array(h).slice(0,16);
  return crypto.subtle.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:ROUNDS,hash:'SHA-256'},k,256);});})
  .then(function(raw){var tag=new Uint8Array(4+raw.byteLength);tag.set(te.encode('kid|'));tag.set(new Uint8Array(raw),4);
  return crypto.subtle.digest('SHA-256',tag).then(function(d){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']).then(function(key){return{key:key,kid:hex(d).slice(0,24)};});});});}
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
/* a guest password: unwrap the site's key with it; the site's key is then kept like the owner's (non-extractable) */
function unwrap(r){var w=null;for(var i=0;i<WRAPS.length;i++)if(WRAPS[i].k===r.kid)w=WRAPS[i];if(!w)return Promise.resolve(null);
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b64(w.i),additionalData:te.encode('wrap|'+w.k)},r.key,b64(w.w)).then(function(raw){
  return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);}).then(function(key){return{key:key,kid:KID};});}
/* the service worker opens every page and file once the key is in this browser; a reload hands the page to it */
/* when the worker hands the gate back (iPhone Safari can refuse a worker's answer to a page's own load), the gate opens the page
   itself: the sealed page is read, opened and written in place; its pictures and files still come through the worker, which holds
   the key by message */
function binPath(){var p=location.pathname;if(/\\/$/.test(p))return p+'site.bin';if(/\\/index\\.html?$/i.test(p))return p.replace(/index\\.html?$/i,'site.bin');
  if(/\\.html?$/i.test(p))return p.replace(/\\.html?$/i,'.bin');return p+'/site.bin';}
function inPage(rec){if(!rec){fail('Не удалось открыть сайт: обновите страницу. · Could not open: reload the page.');return;}
  return fetch(binPath(),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('bin '+r.status);return r.arrayBuffer();}).then(function(buf){var u=new Uint8Array(buf);
    if(u.length<34||String.fromCharCode(u[0],u[1],u[2],u[3])!=='SBH2')throw new Error('not sealed');
    return crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(5,17)},rec.key,u.slice(17)).then(function(plain){
      if(!(u[4]&1))return plain;return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();});})
  .then(function(plain){var html=new TextDecoder().decode(plain);sessionStorage.removeItem('sbh-reload');document.open();document.write(html);document.close();})
  .catch(function(){fail('Не удалось открыть сайт: обновите страницу. · Could not open: reload the page.');});}
/* the key goes to the worker by message (answered, or given up after 3 s), so the reload never waits on the worker's own storage */
function hand(reg,rec){var w=reg&&(reg.active||reg.waiting||reg.installing);if(!w||!rec)return Promise.resolve();
  return new Promise(function(res){var ch=new MessageChannel(),t=setTimeout(res,3000);ch.port1.onmessage=function(){clearTimeout(t);res();};
  try{w.postMessage({sbh:'key',rec:rec},[ch.port2]);}catch(x){clearTimeout(t);res();}});}
function go(rec){return navigator.serviceWorker.register(ROOT+'sw.js',{scope:ROOT||'./'}).then(function(){return navigator.serviceWorker.ready;}).then(function(reg){return hand(reg,rec);}).then(function(){
  var last=+(sessionStorage.getItem('sbh-reload')||0);if(Date.now()-last<8000){return inPage(rec);}
  sessionStorage.setItem('sbh-reload',String(Date.now()));location.reload();});}
if(!(window.crypto&&crypto.subtle&&window.indexedDB&&('serviceWorker' in navigator)&&window.DecompressionStream)){$('e').textContent='Этот браузер не может открыть зашифрованный сайт (нужны WebCrypto и Service Worker по HTTPS; в приватном окне некоторых браузеров они отключены). · This browser cannot open the encrypted site.';$('b').disabled=true;return;}
store('readonly',function(s){return s.get('site');}).then(function(rec){if(rec&&rec.kid===KID&&rec.exp>Date.now()){$('m').textContent='Открываем… · Opening…';$('b').disabled=true;return go(rec);}}).catch(function(){});
$('f').addEventListener('submit',function(ev){ev.preventDefault();var pw=$('p').value;if(!pw)return;$('b').disabled=true;$('b').textContent='Открываем… · Opening…';$('e').textContent='';
  var keep=!!$('k').checked;derive(pw).then(function(r){return r.kid===KID?r:unwrap(r);}).then(function(r){if(!r||r.kid!==KID){fail('Неверный пароль. · Wrong password.');return;}
    var rec={kid:r.kid,key:r.key,exp:Date.now()+(keep?30*864e5:12*36e5)};
    return store('readwrite',function(s){return s.put(rec,'site');}).then(function(){sessionStorage.removeItem('sbh-reload');return go(rec);});})
  .catch(function(){fail('Не удалось открыть: попробуйте ещё раз. · Could not open: try again.');});});
})();
</script>`}
</main></body></html>`;
}

(async () => {
  if (!fs.existsSync(path.join(dir, 'index.html'))) { console.error(`no ${path.join(dir, 'index.html')}`); process.exit(1); }
  const all = walk(dir).filter((f) => path.basename(f) !== 'sw.js');
  const pages = all.filter(isPage), other = all.filter((f) => !isPage(f));
  if (!pw) {
    for (const f of pages) fs.writeFileSync(f, gate({ closed: true }));
    for (const f of other) fs.unlinkSync(f);
    console.log(`SITE_PASSWORD is not set: the site is closed (${pages.length} page${pages.length === 1 ? '' : 's'} show the closed gate; ${other.length} other files are left out of the deployed copy). Set the repository secret SITE_PASSWORD (Settings → Secrets and variables → Actions) and run the workflow again.`);
    if (process.env.SITE_PASSWORD_SAVED_AS_VARIABLE === 'true') console.log('A repository VARIABLE with the password\'s name exists. A variable is not secret and is not read: delete it and save the same value under Settings → Secrets and variables → Actions → Secrets.');
    return;
  }
  const { key, kid, raw } = await keyOf(pw);
  const wraps = [];
  for (const g of guests) wraps.push(await wrapFor(g, raw));
  let bytesIn = 0, bytesOut = 0;
  for (const f of other) {
    const plain = fs.readFileSync(f);
    if (plain.length > 4 && plain.subarray(0, 4).equals(MAGIC)) continue;   // already sealed (a second run)
    const out = await seal(key, plain, TEXT.test(f));
    fs.writeFileSync(f, out);
    bytesIn += plain.length; bytesOut += out.length;
  }
  for (const f of pages) {
    const html = fs.readFileSync(f);
    const out = await seal(key, html, true);
    fs.writeFileSync(binOf(f), out);
    fs.writeFileSync(f, gate({ kid, root: rootOf(f), wraps }));
    console.log(`locked page: ${path.relative(dir, f)} — ${html.length >> 10} KB`);
  }
  fs.writeFileSync(path.join(dir, 'sw.js'), SW);
  console.log(`locked files: ${other.length} (${(bytesIn / 1048576).toFixed(1)} MB → ${(bytesOut / 1048576).toFixed(1)} MB); sw.js written; ${ROUNDS} PBKDF2 rounds; guest passwords: ${guests.length}`);
})().catch((e) => { console.error(e); process.exit(1); });
