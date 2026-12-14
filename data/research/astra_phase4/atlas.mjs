/* Pure ES module. Bundle the JSON imports at integration time or
 * inject decoded modules. No global registration, storage or map dependency. */
export const modules = Object.freeze(['art','collectors','science','letters','state','institutions','sandbox_primitives', 'exam_mappings', 'exam_quests', 'city_walks', 'painting_evidence', 'regions', 'regional_alignment', 'museum_trails', 'dillon', 'source_duels', 'museum_catalogue']);
export const kinds = Object.freeze(['actors','artifacts','places','institutions','events','provenance_trails','walking_routes','mappings','duels','quest_hooks','catalogue']);
const pick = (v, lang) => typeof v === 'string' ? v : v?.[lang] ?? '';
const freeze = obj => {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    Object.values(obj).forEach(freeze);
  }
  return obj;
};
function must(ok, message) { if (!ok) throw new Error(message); }
function append(index,key,value) {
  if (!index.has(key)) index.set(key,[]);
  index.get(key).push(value);
}
const fold = s => s.normalize('NFKC').toLowerCase().replaceAll('ё','е').replace(/[‐‑–—]/g,'-');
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
  must(Array.isArray(packs) && packs.length === modules.length,'Expected '+modules.length+' research modules');
  const docs = new Map(packs.map(pack => [pack.module, pack]));
  const rows = new Map(), categories = new Map(), edges = new Map(), sources = new Map();
  const byKind = new Map();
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
      append(byKind,type,value);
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
  const evidenceById = new Map();
  for (const item of packs.flatMap(pack=>pack.evidence??[])) {
    const e=freeze(structuredClone(item));
    must(get(e.artifact).medium==='painting' && get(e.trail).artifact===e.artifact,'Mismatched evidence '+e.artifact);
    must(!evidenceById.has(e.artifact),'Duplicate evidence '+e.artifact);
    e.sources.forEach(source);
    evidenceById.set(e.artifact,e);
    evidenceById.set(e.trail,e);
  }
  for (const [id,r] of rows) {
    for (const part of [r,...(r.steps ?? []), r.official?.title && r.official, r.witness, r.display, ...(r.transaction?.valuesForReview ?? [])].filter(Boolean)) {
      (part.sources ?? []).forEach(source);
      if (part.catalog) source(part.catalog);
      (part.pastSources ?? []).forEach(source);
      if (part.choices || part.correct!=null) {
        must(part.choices?.length===3 && Number.isInteger(part.correct) && part.correct>=0 && part.correct<3,'Invalid options '+id);
      }
      for (const next of [...(part.links ?? []),part.holder,part.creation,part.artifact,part.place,part.target,part.custodian,part.exhibit]) {
        if (!next || next === id) continue;
        get(next);
        edges.get(id).add(next);
        edges.get(next).add(id);
      }
    }
  }
  // Keep import order. The public list is mutable, the index stays private.
  const all = [...rows.values()];
  const group = kind => kind ? (byKind.get(kind) ?? []) : all;
  function list(kind) { return group(kind).slice(); }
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
      if (mapPoint) {
        // An address may be verified even when the link to a particular stop is weaker.
        const record = target ?? r;
        const linkGrade = spot===record.creation ? record.creationGrade : spot===record.place ? record.locationGrade : null;
        const grades = [mapPoint.grade,s.grade,linkGrade];
        if (grades.includes('U')) mapPoint.grade='U';
        else if (grades.includes('S')) mapPoint.grade='S';
      }
      return {i,record:target ?? r,step:s,pin:mapPoint,sources:s.sources.map(source)};
    });
  }
  // A query should not normalize the whole catalogue on every keystroke.
  // Cache only visited rows of supported languages, never arbitrary search terms.
  const searchKeys = new Map([['ru',new Map()],['en',new Map()]]);
  function search(term,lang='ru',kind) {
    const q = fold(term).trim();
    if (!q) return list(kind);
    const cache = searchKeys.get(lang);
    return group(kind).filter(r=>{
      let key = cache?.get(r.id);
      if (key===undefined) {
        key = fold([r.id,r.inventory,pick(r.title,lang),pick(r.text,lang),r.address,
          visits.get(r.id)?.inventory.map(x=>x.inventory).join(' '),r.exam,r.subject,
          r.arts?'МХК art history':'',r.code,r.skill,r.decade,r.official?.title?.[lang],
          r.witness?.title?.[lang],pick(r.title,lang==='ru'?'en':'ru'),dateLabel(r.date,lang)].join(' '));
        cache?.set(r.id,key);
      }
      return key.includes(q);
    });
  }
  // Index only direct exam references. Neighbourhood edges also contain inferred quests.
  const topics=new Map(), formats=new Map(), order=new Map(), match=new Map();
  for(const mapping of group('mappings')){
    order.set(mapping.id,order.size);
    if(!formats.has(mapping.skill))formats.set(mapping.skill,new Set());
    formats.get(mapping.skill).add(mapping.exam);
    for(const id of new Set(mapping.links))append(topics,id,{mapping,shared:[id]});
  }
  for(const v of topics.values())freeze(v);
  for (const card of [...group('quest_hooks'), ...group('walking_routes')]) {
    if (!card.skill) continue;
    const ids = new Set([card.id,...(card.links??[]), ...card.steps.flatMap(s=>[s.target,s.place,...(s.links??[])])].filter(Boolean));
    const matches = new Set();
    for(const id of ids)for(const {mapping} of topics.get(id)??[]){
      if(mapping.skill===card.skill)matches.add(mapping);
    }
    // Rank by overlap. Ties follow catalogue order regardless of which node matched first.
    const candidates = [...matches].map(m=>({
      mapping:m, shared:m.links.filter(id=>ids.has(id))
    })).sort((a,b)=>b.shared.length-a.shared.length || order.get(a.mapping.id)-order.get(b.mapping.id));
    const selected=[];
    for(const exam of ['ege','oge','vpr']){
      const exact=candidates.filter(m=>m.mapping.exam===exam);
      // A matching skill alone cannot justify a specific exam code.
      if (exact.length) selected.push(...exact);
      else if(formats.get(card.skill)?.has(exam)) selected.push({mapping:null,exam,skill:card.skill});
    }
    match.set(card.id,freeze(selected));
    for(const {mapping:m} of selected){
      if(!m)continue;
      edges.get(card.id).add(m.id); edges.get(m.id).add(card.id);
    }
  }
  function examLinks(id) { get(id); return match.get(id)??(['quest_hooks','walking_routes'].includes(categories.get(id))?[]:topics.get(id)??[]); }
  function evidence(id) { get(id); return evidenceById.get(id)??null; }
  // Only the explicit holder relationship assigns a collection item.
  // Proximity, a related exhibition and a custody record remain independent.
  const visits=new Map(), works=new Set([...group('artifacts'),...group('catalogue')]);
  const holdings=new Map(), custodians=new Map(), trailsByHolder=new Map();
  for(const work of works){
    if(work.holder)append(holdings,work.holder,work);
    if(work.custodian && work.custodian!==work.holder)append(custodians,work.custodian,work.id);
  }
  for(const trail of group('provenance_trails')){
    const work=get(trail.artifact);
    if(works.has(work) && work.holder)append(trailsByHolder,work.holder,trail.id);
  }
  // Index both directions of explicit references without promoting mere graph
  // neighbours. A physical stop outranks an exhibit, which outranks a thematic link.
  const linkedVenues=new Map(), routesByVenue=new Map();
  function linkRoutes(venue,record) {
    for(const id of record.links??[])if(categories.get(id)==='walking_routes')append(linkedVenues,id,venue);
  }
  for(const venue of group('institutions'))linkRoutes(venue.id,venue);
  for(const work of works)if(work.holder)linkRoutes(work.holder,work);
  for(const route of group('walking_routes')){
    const reasons=new Map();
    for(const id of [...(linkedVenues.get(route.id)??[]),...(route.links??[])])reasons.set(id,'linked');
    const exhibit=rows.get(route.exhibit);
    if(works.has(exhibit))reasons.set(exhibit.holder,'exhibit');
    for(const step of route.steps)reasons.set(step.place,'stop');
    const guided=canCompose(route.id);
    for(const [id,reason] of reasons)if(categories.get(id)==='institutions'){
      append(routesByVenue,id,{id:route.id,reason,guided});
    }
  }
  const plans=docs.get('museum_catalogue').visits;
  for (const plan of plans) {
    const id=plan.institution;
    must(categories.get(id)==='institutions' && !visits.has(id),'Invalid or duplicate venue '+id);
    const venue=get(id), focus=get(plan.focus), peer=get(plan.peer);
    must(categories.get(peer.id)==='institutions' && id!==peer.id,'Invalid peer '+id);
    const focusHolder=focus.holder, related=focusHolder!==id;
    must(works.has(focus) && categories.get(focusHolder)==='institutions','Unsupported object for '+id);
    must(!related || focusHolder!==peer.id,'Related visit needs a separate comparison venue '+id);
    const held=holdings.get(id)??[];
    const inventory=held.map(w=>({
      id:w.id,grade:w.grade,inventory:w.inventory??null,identifierType:w.identifierType??null,
      catalog:w.catalog??null,url:w.catalog?source(w.catalog).url:null,
      custodian:w.custodian??null
    }));
    const custody=custodians.get(id)??[];
    const routes=routesByVenue.get(id)??[];
    const trails=trailsByHolder.get(id)??[];
    const start=get(plan.start);
    must(start.id!==id && pin(start.id) && ['building','site'].includes(start.geo.precision),'Invalid local stop '+id);
    const a=pin(start.id), b=pin(id), rad=Math.PI/180;
    // Approximate, straight-line only. Never derive travel times or street directions from pins.
    const meters=6371008.8*rad*Math.hypot(a.lat-b.lat,(a.lng-b.lng)*Math.cos((a.lat+b.lat)*rad/2));
    must(meters>10 && meters<2200,'Check walking anchors '+id);
    const peerHasObjects=holdings.has(peer.id);
    const peerPrompt=peerHasObjects
      ? {ru:'Сопоставьте с точкой «'+peer.title.ru+'». Подберите для общего стенда ещё один источник. Назовите его хранителя и сформулируйте, что он добавляет к первому наблюдению.',
         en:'Compare with '+peer.title.en+'. Choose one more source for the display, name its custodian and explain what it adds to your first observation.'}
      : {ru:'Сопоставьте с точкой «'+peer.title.ru+'». Это контекстное учреждение или место без предмета в текущей выборке. Объясните, что его история добавляет к первому наблюдению.',
         en:'Compare with '+peer.title.en+'. This is a contextual institution or place with no object in the current selection. Explain what its history adds to your first observation.'};
    const steps=[
      {target:start.id,place:start.id,sources:start.sources,minutes:3,
       prompt:{ru:'Сравните место «'+start.title.ru+'» с источником. Назовите одну деталь, которую можно наблюдать сегодня, и одну, которую можно установить только по документу.',
         en:'Compare '+start.title.en+' with the source. Name one feature visible today and one that requires a document.'}},
      {target:id,place:id,sources:venue.sources,minutes:3,
       prompt:{ru:'Найдите здание по адресу. Какую веху в жизни учреждения обозначает дата в карточке? Отделите её от истории нынешнего здания.',
         en:'Find the address. Which institutional milestone does the date mark? Distinguish it from the history of the present building.'}},
      {target:focus.id,place:focus.holder,sources:focus.sources,minutes:6,prompt:plan.prompt},
      {target:peer.id,place:peer.id,sources:peer.sources,minutes:3,prompt:peerPrompt}
    ];
    for(const s of steps)must(pin(s.place) && s.sources.length && s.prompt.ru && s.prompt.en,'Invalid visit stop '+id);
    visits.set(id,freeze({institution:id,pin:pin(id),inventory,custody,routes,trails,
      visit:{format:'walk-and-compare',grade:'U',minutes:15,walk:[a.id,b.id],separationM:Math.round(meters/50)*50||50,
        focus:focus.id,focusHolder,peer:peer.id,related,steps}}));
  }
  must(group('institutions').length===visits.size,'Every institution needs a visit plan');
  function showcase(id) {
    must(visits.has(id),'No institution '+id);
    return visits.get(id);
  }
  function itinerary(id) {return visits.get(id)?.visit.steps??get(id).steps;}
  // A composition stores references. Answer keys in the research files stay out of exports.
  function canCompose(id) {
    const r=get(id);
    return visits.has(id) || categories.get(id)==='quest_hooks' || (categories.get(id)==='walking_routes'
      && r.steps.length>=2 && r.steps.every(s=>s.place && s.prompt && s.answer && s.sources.length));
  }
  function compose(id) {
    const saved = id ? get(id) : null;
    if (saved) must(canCompose(id),'Expected a quest or guided walk');
    let items = (saved?itinerary(id):[]).map((s,index) => ({target:s.target??s.place,template:id,index}));
    const check = x => {
      must(x && typeof x.target === 'string' && get(x.target) && categories.get(x.target)!=='quest_hooks','Select a non-quest card');
      if (x.template != null) {
        const step=itinerary(x.template)?.[x.index];
        must(canCompose(x.template) && Number.isInteger(x.index) && (step?.target??step?.place)===x.target,'Invalid task reference');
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
      // Expose only safe references even for a single unfinished stop.
      references() {return items.map(check);},
      // Check one attempt locally. No answers, attempts or identity enter the route file.
      assess(i, choice, lang='ru') {
        position(i);
        const x=items[i], task=x.template && itinerary(x.template)[x.index];
        must(task?.choices && Number.isInteger(choice) && choice>=0 && choice<task.choices.length,'Invalid attempt');
        return choice===task.correct
          ? {ok:true, explanation:pick(task.answer,lang)}
          : {ok:false};
      },
      view(lang='ru',teacher=false) {
        return items.map(x => {
          const r=get(x.target);
          const task=x.template ? itinerary(x.template)[x.index] : null;
          const card={target:r.id,title:pick(r.title,lang),prompt:task ? pick(task.prompt,lang) : x.prompt,
            sources:(task?.sources ?? r.sources).map(source)};
          if(task?.minutes)card.minutes=task.minutes;
          if(task && categories.get(x.template)==='walking_routes'){
            card.stopTitle=pick(task.title,lang);
            card.instructions=pick(task.text,lang);
            card.pin=stops(x.template)[x.index].pin;
          }
          if (visits.has(x.template)) {
            card.pin=pin(task.place);
            card.instructions=pick(r.text,lang);
            const label=lang==='ru'?['На улице','У здания','По каталогу','На глобусе']:['Street','Building','Catalogue','Globe'];
            card.stopTitle=label[x.index]+' · '+pick(get(task.place).title,lang);
          }
          if (task?.choices) card.choices=task.choices.map(o=>pick(o,lang));
          if (teacher && task?.answer) card.answer=pick(task.answer,lang);
          return card;
        });
      },
    };
  }
  return Object.freeze({get,source,list,nearby,pin,stops,compose,canCompose,search,examLinks,evidence,showcase,kind:id=>categories.get(id)});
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
