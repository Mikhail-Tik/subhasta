/* Pure ES module. Bundle the seven JSON imports at integration time or
 * inject decoded modules. No global registration, storage or map dependency. */
export const modules = Object.freeze(['art','collectors','science','letters','state','institutions','sandbox_primitives']);
export const kinds = Object.freeze(['actors','artifacts','places','institutions','events','provenance_trails','walking_routes','quest_hooks']);
const pick = (v, lang) => typeof v === 'string' ? v : v?.[lang] ?? '';
const freeze = obj => {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    Object.values(obj).forEach(freeze);
  }
  return obj;
};
function must(ok, message) { if (!ok) throw new Error(message); }
export function dateLabel(date, lang='ru') {
  if (!date) return '';
  if (date.os) {
    const early = date.ns < '1582-10-15';
    const os = lang === 'en' ? 'OS' : 'ст. ст.';
    const ns = lang === 'en' ? (early ? 'proleptic Gregorian' : 'NS') : (early ? 'грег. проекция' : 'н. ст.');
    return date.os+' '+os+' / '+date.ns+' '+ns;
  }
  return date.ns || String(date.year) + (date.month ? '-'+String(date.month).padStart(2,'0') : date.endYear ? '–'+date.endYear : '');
}
export function makeAtlas(packs) {
  must(Array.isArray(packs) && packs.length === modules.length,'Expected seven research modules');
  const docs = new Map(packs.map(pack => [pack.module, pack]));
  const rows = new Map(), categories = new Map(), edges = new Map(), sources = new Map();
  const register = (entry, type) => {
    must(entry.id && !rows.has(entry.id) && !sources.has(entry.id),'Duplicate or missing ID '+entry.id);
    const value = freeze(structuredClone(entry));
    if (type === 'sources') {
      const url = new URL(value.url);
      must(url.protocol==='https:' && !url.username && !url.password && !url.port,'Unexpected URL '+entry.id);
      sources.set(value.id, value);
    } else {
      rows.set(value.id,value);
      categories.set(value.id,type);
      edges.set(value.id,new Set());
    }
  };
  for (const name of modules) {
    const pack = docs.get(name);
    must(pack?.version === '1.0','Bad or missing module '+name);
    for (const type of ['sources',...kinds]) for (const item of pack[type] ?? []) register(item,type);
  }
  const get = id => { must(rows.has(id),'Unknown item '+id); return rows.get(id); };
  const source = id => { must(sources.has(id),'Unknown source '+id); return sources.get(id); };
  for (const [id,r] of rows) {
    for (const part of [r,...(r.steps ?? []), r.display, ...(r.transaction?.valuesForReview ?? [])].filter(Boolean)) {
      (part.sources ?? []).forEach(source);
      if (part.catalog) source(part.catalog);
      for (const next of [...(part.links ?? []),part.holder,part.creation,part.artifact,part.place,part.target,part.custodian]) {
        if (!next || next === id) continue;
        get(next);
        edges.get(id).add(next);
        edges.get(next).add(id);
      }
    }
  }
  function list(kind) { return [...rows.values()].filter(r => !kind || categories.get(r.id) === kind); }
  function nearby(id,kind) {
    get(id);
    return [...edges.get(id)].map(get).filter(r => !kind || categories.get(r.id) === kind);
  }
  // Keep named geo fields at the boundary. Terminal uses [lon,lat], Chrono uses {lat,lng}.
  function pin(id) {
    const record = get(id);
    if (!record.geo) return null;
    const {lat,lon,precision,grade} = record.geo;
    must(Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon)<=180 && Math.abs(lat)<=90,'Invalid coordinates '+id);
    return {id,precision,grade,ll:[lon,lat],lat,lng:lon};
  }
  function stops(id) {
    const r = get(id);
    const path = r.steps ?? [{place:r.geo ? id : (r.place ?? r.creation), sources:r.sources}];
    return path.map((s,i) => {
      const target = s.target ? get(s.target) : null;
      const spot = s.place || (target?.geo ? target.id : (target?.place ?? target?.creation));
      const mapPoint = spot ? pin(spot) : null;
      if (mapPoint && (s.grade==='U' || (target ?? r).creationGrade==='U')) mapPoint.grade='U';
      return {i,record:target ?? r,step:s,pin:mapPoint,sources:s.sources.map(source)};
    });
  }
  function search(term,lang='ru',kind) {
    const fold = s => s.normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[‐‑–—]/g,'-');
    const q = fold(term).trim();
    return list(kind).filter(r => !q || fold([r.id,r.inventory,pick(r.title,lang),pick(r.text,lang),r.address,
      pick(r.title,lang==='ru'?'en':'ru'),dateLabel(r.date,lang)].join(' ')).includes(q));
  }
  // A composition stores references. The answer key remains in the teacher module.
  function compose(id) {
    const saved = id ? get(id) : null;
    if (saved) must(categories.get(id)==='quest_hooks','Expected a quest');
    let items = (saved?.steps ?? []).map((s,index) => ({target:s.target,template:id,index}));
    const check = x => {
      must(x && typeof x.target === 'string' && get(x.target) && categories.get(x.target)!=='quest_hooks','Select a non-quest card');
      if (x.template != null) {
        must(categories.get(x.template)==='quest_hooks' && Number.isInteger(x.index) && get(x.template).steps[x.index]?.target===x.target,'Invalid task reference');
        return {target:x.target,template:x.template,index:x.index};
      }
      must(typeof x.prompt === 'string' && x.prompt.trim() && x.prompt.length<=1000,'Question required, up to 1000 characters');
      return {target:x.target,prompt:x.prompt.trim()};
    };
    const position = n => must(Number.isInteger(n) && n>=0 && n<items.length,'Stop out of range');
    return {
      add(target,prompt) {must(items.length<50,'Limit 50'); items.push(check({target,prompt}));},
      move(a,b) { position(a);position(b); items.splice(b,0,items.splice(a,1)[0]); },
      remove(i) {position(i);items.splice(i,1);},
      export() {must(items.length>=2,'At least two stops');return {version:'1.0',kind:'subhasta-route',steps:items.map(check)};},
      restore(data) {
        must(data?.kind==='subhasta-route' && data.version==='1.0' && Array.isArray(data.steps)
          && data.steps.length>=2 && data.steps.length<=50,'Invalid itinerary');
        items=data.steps.map(check);
      },
      view(lang='ru',teacher=false) {
        return items.map(x => {
          const r=get(x.target);
          const task=x.template ? get(x.template).steps[x.index] : null;
          const card={target:r.id,title:pick(r.title,lang),prompt:task ? pick(task.prompt,lang) : x.prompt,
            sources:(task?.sources ?? r.sources).map(source)};
          if (teacher && task) card.answer=pick(task.answer,lang);
          return card;
        });
      },
    };
  }
  return Object.freeze({get,source,list,nearby,pin,stops,compose,search,kind:id=>categories.get(id)});
}

export async function loadAtlas(read) {
  // Supplying read(name) avoids network requests, including in a Vite single-file build.
  const loader = read ?? (async name => {
    const result = await fetch(new URL(name+'.json',import.meta.url));
    if (!result.ok) throw new Error('Module '+name+' HTTP '+result.status);
    return result.json();
  });
  return makeAtlas(await Promise.all(modules.map(loader)));
}
