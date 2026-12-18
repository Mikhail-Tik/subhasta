/* ---- v67: the platform's shared helpers, in the app's scope (data in src/data_platform.js) ----
   plFoldSources(root, ru): the knowledge layer — every line of sources (links, V/S/U flags, map-point notes, coordinates: `.wd-srcs`)
   folds into a closed «Источник +» drawer, so a card's first screen is the history alone (CLAUDE.md §8, 8 December 2026).
   plSceneLink(id, ru): the bridge «Войти в 1:1 →» to a ChronoGlobe scene, or '' where ChronoGlobe is not beside the page.
   plCityZoomDoors(lat, lon, ru): the scenes within 30 km of a point, as bridges. */
function plFoldSources(root,ru){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.wd-srcs').forEach(s=>{if(s.closest('details.pl-src'))return;
    const prev=s.previousElementSibling;if(prev&&/^(sources|источники|source|источник)$/i.test((prev.textContent||'').trim()))prev.remove();
    const d=document.createElement('details');d.className='pl-src';const sm=document.createElement('summary');sm.textContent=ru?'Источник +':'Source +';d.appendChild(sm);
    s.parentNode.insertBefore(d,s);d.appendChild(s);});}
function plSceneLink(id,ru,label){const s=plScene(id);const h=plSceneHref(id);if(!s||!h)return '';const t=label||(ru?'Войти в 1:1 →':'Enter at 1:1 →');
  return `<a class="pl-1x1" href="${esc(h)}" title="${esc(ru?`${s.ru}, ${s.year<0?-s.year+' до н. э.':s.year}: ${s.ruWhat}`:`${s.en}, ${s.year<0?-s.year+' BC':s.year}: ${s.enWhat}`)}"><span class="pl-dia" aria-hidden="true"></span><span><b>${esc(ru?s.ru:s.en)}</b> <i>${s.year<0?(ru?-s.year+' до н. э.':-s.year+' BC'):s.year}</i></span><span class="pl-go">${esc(t)}</span></a>`;}
function plCityZoomDoors(lat,lon,ru){if(!Number.isFinite(lat)||!Number.isFinite(lon))return '';const near=plScenesNear(lat,lon,30).slice(0,3).map(s=>plSceneLink(s.id,ru)).filter(Boolean);
  return near.length?`<div class="wd-sec pl-doors"><span class="label sub">${ru?'Машина времени · 1:1':'The time machine · 1:1'}</span>${near.join('')}</div>`:'';}
