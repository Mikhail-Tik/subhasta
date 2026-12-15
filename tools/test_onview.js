'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {validate, ON_VIEW, ON_VIEW_PILOT, ovStatusAt} = require('./check_onview');
const anchor = ON_VIEW.find(w=>w.id==='hockney-pool');
require('./test_onview_sale_sources');
require('./test_onview_other_day');

test('every published record has a sale, identity, evidence note and check date', ()=>{
  validate(ON_VIEW);
  assert.equal(anchor.sale.price, 90312500);
  assert.equal(anchor.sale.lot, '9C');
  assert.equal(anchor.show.to, '2025-09-01');
  assert(anchor.sale.extraUrl && anchor.show.extraUrl);
});
test('Christie’s sale 23171 begins with ten consecutive paintings, including the negative searches', ()=>{
  assert.match(ON_VIEW_PILOT,/23171/);
  const pilot = ON_VIEW.filter(w=>w.pilot);
  assert.equal(pilot.length,10);
  pilot.forEach((w,i)=>{
    assert.equal(w.sale.house,'Christie’s');
    assert.equal(w.sale.date,'2024-05-14');
    assert.equal(w.sale.lot,(27+i)+'A');
    assert.equal(w.sale.url,'https://www.christies.com/en/lot/lot-'+(6482275+i));
  });
  assert(pilot.some(w=>w.show===null));
});
test('no manual confirmation, missing check date, copied auction page or malformed show can pass', ()=>{
  for (const corrupt of [
    w=>delete w.show.url, w=>w.show.url=' ', w=>w.show.url=w.sale.url,
    w=>w.show.url='javascript:void(0)', w=>delete w.checked, w=>w.checked='2026-02-30',
    w=>w.show.from=w.sale.date, w=>w.show.to='2025-04-01', w=>delete w.sale.url,
    w=>delete w.show, w=>w.medium=['',''], w=>w.show={permanent:true},
    w=>{w.show=null;w.status='confirmed';}, w=>{w.show=null;delete w.checked;}
  ]) {
    const work=structuredClone(anchor);
    corrupt(work);
    assert.throws(()=>validate([work]), assert.AssertionError);
  }
  assert.throws(()=>validate([anchor,anchor]),/duplicate ID/);
});
test('the opening and closing days are inclusive and an unknown show stays unknown', ()=>{
  const show=anchor.show;
  assert.equal(ovStatusAt(show,'2025-04-08'),'upcoming');
  assert.equal(ovStatusAt(show,'2025-04-09'),'current');
  assert.equal(ovStatusAt(show,'2025-09-01'),'current');
  assert.equal(ovStatusAt(show,'2025-09-02'),'ended');
  assert.equal(ovStatusAt(null,'2025-09-02'),'missing');
  assert.equal(ovStatusAt(ON_VIEW.find(w=>w.show?.permanent).show,'2026-12-15'),'permanent');
});

test('globe requires a finite and bounded position for both cities', ()=>{
  const {ON_VIEW_PLACES}=require('./check_onview');
  for(const name of [anchor.sale.city,anchor.show.city]){
    for(const ll of [[0,91], [-181,0], ['1',42], [NaN,12], [0], undefined]){
      const places=structuredClone(ON_VIEW_PLACES);
      places[name].ll=ll;
      assert.throws(()=>validate([anchor],places),/coordinates/);
    }
  }
  assert.throws(()=>validate([anchor],{}),/coordinates/);
  assert.deepEqual([...ON_VIEW_PLACES.Paris.ll],[2.35,48.86]);
});

test('height, width, optional depth and panel count retain the catalogue proportions', ()=>{
  const {ovDimensions}=require('./check_onview');
  assert.equal(ovDimensions(anchor.size).ratio,304.8/213.36);
  assert.equal(ovDimensions('3 × (198 × 147.5 cm)').ratio,3*147.5/198);
  assert.equal(ovDimensions('104.1 × 48.3 × 30.5 cm').ratio,48.3/104.1);
  for(const size of ['100 × 0 cm','-10 × 15 cm','2 × (5 × 5 cm','20 cm','7 × 7 in','× 8 cm','1 × 999 cm']){
    assert.throws(()=>validate([{...anchor,size}]),/proportions/);
  }
});
test('images require a local file, attribution, licence, museum and image source', ()=>{
  const work=ON_VIEW.find(w=>w.image);
  assert(work);
  for(const field of ['file','credit','url','rights','license','licenseUrl']){
    const image={...work.image};
    delete image[field];
    assert.throws(()=>validate([{...work,image}]),assert.AssertionError);
  }
  for(const file of ['../img.jpg','not-an-image.jpg','https://example.org/1.jpg']){
    assert.throws(()=>validate([{...work,image:{...work.image,file}}]),assert.AssertionError);
  }
});
test('auction results must belong to the house and negative findings need comparison records', ()=>{
  const negative=ON_VIEW.find(w=>!w.show);
  assert.throws(()=>validate([{...negative,comparisonUrl:undefined}]),/comparison/);
  assert.throws(()=>validate([{...anchor,sale:{...anchor.sale,url:anchor.show.url}}]),/auction source/);
  assert.throws(()=>validate([{...anchor,checked:'3000-01-01'}]),/check date/);
  const museum=ON_VIEW.find(w=>w.show?.permanent);
  assert.throws(()=>validate([{...museum,show:{...museum.show,url:''}}]),/source URL/);
  assert.throws(()=>validate([{...museum,checked:undefined}]),/check date/);
});

const {validateMuseums, OV_COLLECTION:works, OV_VENUES:venues, OV_EVENTS:events} = require('./check_onview');
function rejectMutation(mutate){
  const data=structuredClone({works,events,venues});
  mutate(data);
  assert.throws(()=>validateMuseums(data.works,data.events,data.venues),assert.AssertionError);
}
test('the collection catalogue supplements all existing lots without assuming auctions or displays',()=>{
  validateMuseums(works,events,venues);
  assert.equal(new Set([...ON_VIEW,...works].map(w=>w.id)).size,ON_VIEW.length+works.length);
  assert(works.length+ON_VIEW.length>=180);
  assert(works.some(w=>w.show===null)&&works.some(w=>w.show?.permanent));
  assert(works.every(w=>!w.sale));
  assert.equal(works.find(w=>w.id==='ru-gauguin-nave-nave-moe').collection.historicSale.lot,'23');
  assert.equal(works.find(w=>w.id==='ru-serov-europa').collection.inventory,'1535');
  assert.deepEqual([...new Set(events.map(e=>e.category))].sort(),['auction','concert','date','exhibition','lecture','performance','premiere','tour','workshop']);
  assert(events.length>=180);
  assert(events.some(e=>e.dateUrl));
  rejectMutation(d=>d.events[0].dateUrl='https://example.org/fake');
  for(const city of ['Moscow','Saint Petersburg','London','Basel','New York','Venice','Paris','Tokyo']){
    assert(events.some(e=>venues.some(v=>v.city===city&&e.venueId===v.venueId)),city);
  }
});
test('a venue must resolve to one plausible, bilingual physical address',()=>{
  for(const patch of [{lon:NaN},{lat:180},{lat:0,lon:0},{address:['','Street']},{venueId:''},{url:'https://other.org/venue'}]){
    rejectMutation(d=>Object.assign(d.venues[0],patch));
  }
  rejectMutation(d=>d.venues.push(d.venues[0]));
  rejectMutation(d=>d.works[0].collection.venueId='nowhere');
  rejectMutation(d=>d.works[0].show.city='New York');
  rejectMutation(d=>d.events[0].venueId='nowhere');
  rejectMutation(d=>d.events[0].lat=0);
});
test('museum identity, catalogue sources and public display require distinct checks',()=>{
  for(const bad of [
    w=>delete w.checked,w=>delete w.show.url,w=>delete w.collection.url,w=>w.collection.url='https://example.com/',
    w=>w.show.url=anchor.sale.url,w=>w.show.status='confirmed',w=>w.show.to='0001-01-01',
    w=>w.show.permanent=true,w=>w.sale=anchor.sale,w=>w.size='234 × -5 cm',w=>w.titleRu='',
    w=>w.medium=['',''],w=>w.note=null,w=>w.collection.provenance=[],w=>w.id=anchor.id
  ])rejectMutation(d=>bad(d.works.find(w=>w.show?.from)));
  rejectMutation(d=>d.works.push({...d.works[0],id:'other-id'}));
  rejectMutation(d=>delete d.works.find(w=>w.show?.permanent).show.url);
  rejectMutation(d=>d.works.find(w=>w.collection.historicSale).collection.historicSale.date='3000-02-01');
  rejectMutation(d=>d.works.find(w=>!w.show).status='confirmed');
});
test('event dates, categories, sources, two bilingual paragraphs and links are mandatory',()=>{
  for(const patch of [{from:'2025-02-30'},{to:'1999-01-01'},{checked:''},{category:'other'},{url:''},
    {status:'current'},{workIds:['not-a-work']},{description:[['a','b']]},{workIds:[anchor.id,anchor.id]}]){
    rejectMutation(d=>Object.assign(d.events[0],patch));
  }
  rejectMutation(d=>d.events.push({...d.events[0],id:'new-copy'}));
  for(const w of works.filter(w=>w.show?.from)){
    const x=w.show;
    assert(events.some(e=>e.workIds.includes(w.id)&&e.from===x.from&&e.to===x.to&&e.venueId===x.venueId),w.id);
  }
});

test('calendar dates advance at local midnight in each city',()=>{
  const {ovVenueDay}=require('./check_onview');
  const instant=new Date('2026-12-14T21:00:00Z');
  assert.equal(ovVenueDay('Moscow',instant),'2026-12-15');
  assert.equal(ovVenueDay('Saint Petersburg',instant),'2026-12-15');
  assert.equal(ovVenueDay('New York',instant),'2026-12-14');
  assert.equal(ovVenueDay('Paris',instant),'2026-12-14');
  assert.equal(ovVenueDay('Tokyo',instant),'2026-12-15');
});

const {validateWalks,OV_WALKS,OV_LENSES,OV_FOOT}=require('./check_onview');
test('every venue can start a walk and every editorial walk has three tasks',()=>{
  validateWalks();
  assert.equal(OV_LENSES.length,4);
  for(const stops of [[venues[0].venueId],[venues[0].venueId,venues[1].venueId],Array(3).fill(venues[0].venueId)]){
    assert.throws(()=>validateWalks([{...OV_WALKS[0],stops}]));
  }
  assert.throws(()=>validateWalks([{...OV_WALKS[0],lensId:'missing'}]));
  assert.throws(()=>validateWalks([], [{...OV_LENSES[0],prompts:[]}]));
  const bad=structuredClone(OV_FOOT);
  bad['msk-pushkin-museum']['msk-pushkin-gallery']=[-30,0];
  assert.throws(()=>validateWalks([],OV_LENSES,bad));
});

test('a gallery observed on a single date cannot become a perpetual recommendation',()=>{
  const snap=works.find(w=>w.show?.galleryAsOf);
  assert(snap);
  assert.equal(ovStatusAt(snap.show,snap.checked),'current');
  assert.equal(ovStatusAt(snap.show,'2030-01-01'),'snapshot');
  for(const patch of [{permanent:true},{from:snap.checked},{galleryAsOf:'2029-04-20'},{url:'https://www.metmuseum.org/hubs/open-access'}]){
    rejectMutation(d=>Object.assign(d.works.find(w=>w.id===snap.id).show,patch));
  }
  assert(works.length+ON_VIEW.length>=360);
});

test('programme gaps require dates and comparison links require a museum',()=>{
  rejectMutation(d=>d.works[0].comparisonUrl='https://example.com/fake');
  rejectMutation(d=>d.events[0].sessionDates=['2026-01-01']);
  rejectMutation(d=>d.events.find(e=>e.sessionDates).bySchedule=true);
  const dance=events.find(e=>e.id==='msk-ges2-masquerade');
  assert.deepEqual(dance.sessionDates,['2026-12-12','2026-12-26']);
});

test('regional programmes use local days and separate collections from touring works',()=>{
  const {ovVenueDay}=require('./check_onview');
  const t=new Date('2026-12-15T18:00:00Z');
  assert.equal(ovVenueDay('Novosibirsk',t),'2026-12-16');
  assert.equal(ovVenueDay('Yekaterinburg',t),'2026-12-15');
  for(const city of ['Nizhny Novgorod','Kazan','Yekaterinburg','Saransk','Novosibirsk']){
    const ids=venues.filter(v=>v.city===city).map(v=>v.venueId);
    assert(OV_WALKS.some(r=>r.stops.every(s=>ids.includes(s))));
    assert(events.some(e=>ids.includes(e.venueId)));
  }
  for(const id of ['ru-kuindzhi-rainbow','ru-kuindzhi-night-grazing']){
    const work=works.find(w=>w.id===id);
    assert.equal(work.show.city,'Kazan');
    assert(work.collection.venueId.startsWith('spb-'));
    assert(!events.find(e=>e.id==='nsk-kuindzhi').workIds.includes(id));
  }
});

test('street paths meet each public stop in order and match the walking matrix',()=>{
  const {validatePaths,OV_PATHS,OV_VENUES,OV_WALKS}=require('./check_onview');
  validatePaths();
  for(const {city} of OV_VENUES)assert(OV_WALKS.some(r=>OV_VENUES.find(v=>v.venueId===r.stops[0]).city===city));
  const p=structuredClone(OV_PATHS);
  p.volkhonka.line[1]=[25,66];
  assert.throws(()=>validatePaths(p),/length inconsistent/);
  p.volkhonka.line[0]=[25,66];
  assert.throws(()=>validatePaths(p),/off-site/);
});

test('an exhibition dossier belongs to this work and remains distinct from the programme page',()=>{
  const get=data=>data.find(w=>w.id==='ru-vangogh-prison-courtyard');
  assert.match(get(works).eventSources['flv-paris-morozov'],/#page=53$/);
  assert.equal(get(works).show.city,'Moscow');
  for(const key of ['unrelated','empty','copied']){
    rejectMutation(d=>{
      const w=get(d.works),id='flv-paris-morozov';
      if(key==='unrelated')w.eventSources['pushkin-fayet']=w.eventSources[id];
      else w.eventSources[id]=key==='empty'?'':d.events.find(e=>e.id===id).url;
    });
  }
});

test('civil meeting times distinguish daylight saving gaps, folds and offsets outside the visitor zone',()=>{
  const {ovInstants,ovICalLine}=require('./check_onview');
  function utc(city,when){return Array.from(ovInstants(city,when),n=>new Date(n).toISOString().slice(0,16));}
  assert.deepEqual(utc('London','2027-03-28T01:30'),[]);
  assert.deepEqual(utc('London','2027-10-31T01:30'),['2027-10-31T00:30','2027-10-31T01:30']);
  assert.deepEqual(utc('New York','2027-03-14T02:15'),[]);
  assert.deepEqual(utc('New York','2027-07-14T02:15'),['2027-07-14T06:15']);
  assert.deepEqual(utc('Moscow','2030-06-05T00:15'),['2030-06-04T21:15']);
  assert.deepEqual(utc('Tokyo','2030-02-30T10:00'),[]);
  const line='LOCATION:'+'Санкт-Петербург · 𝄞 '.repeat(10);
  const folded=ovICalLine(line);
  assert.equal(folded.replaceAll('\r\n ',''),line);
  for(const part of folded.split('\r\n'))assert(Buffer.byteLength(part)<=75&&!part.includes('�'));
});

test('venue topics are explicit and pair exercises trace back to distinct museum objects',()=>{
  assert(venues.every(v=>v.lensIds?.length));
  assert(venues.find(v=>v.venueId==='spb-dom-radio-nevsky').lensIds.includes('books'));
  assert(!venues.find(v=>v.venueId==='venice-arsenale').lensIds.includes('hidden'));
  for(const lensIds of [[],['books','books'],['not-a-lens']])rejectMutation(d=>d.venues[0].lensIds=lensIds);
  const {OV_QUIZZES}=require('./check_onview');
  assert.deepEqual(Object.keys(OV_QUIZZES).sort(),OV_WALKS.map(r=>r.routeId).sort());
  for(const questions of Object.values(OV_QUIZZES))assert.equal(new Set(questions.map(q=>q.question[0])).size,3);
});

test('the literary district has measured legs and archival loans never imply access today',()=>{
  const route=OV_WALKS.find(r=>r.routeId==='poets-fontanka');
  assert.deepEqual(route.stops,['spb-brodsky','spb-akhmatova','spb-dom-radio-nevsky']);
  assert(events.some(e=>e.id==='spb-gart-native-soil'&&e.venueId==='spb-akhmatova'));
  const storms=works.filter(w=>['Ж-4054','Ж-4072'].includes(w.collection.inventory));
  assert.equal(storms.length,2);
  assert.notEqual(storms[0].size,storms[1].size);
  assert.notEqual(storms[0].year,storms[1].year);
  for(const w of storms){
    assert.equal(ovStatusAt(w.show,w.checked),'ended');
    assert(Object.values(w.eventSources).some(url=>url.includes('rusmuseumvrm.ru')));
  }
});

test('a field question must have a source and its event must belong to this itinerary',()=>{
  const {OV_QUIZZES}=require('./check_onview');
  const subset={'poets-fontanka':structuredClone(OV_QUIZZES['poets-fontanka'])};
  for(const invalid of [[],['missing'],['msk-lito-diary']]){
    subset['poets-fontanka'][0].events=invalid;
    assert.throws(()=>validateWalks(undefined,undefined,undefined,subset),/quiz/);
  }
});

test('museum exhibition histories name the specific work and preserve the city of the display',()=>{
  const fireworks=events.find(e=>e.id==='met-2000-fireworks');
  assert.equal(fireworks.sourceKind,'exhibitionHistory');
  for(const id of fireworks.workIds){
    const w=works.find(w=>w.id===id);
    assert.equal(w.show.city,'New York');
    assert.equal(w.show.url,w.collection.url);
    assert.equal(w.image.license,'CC0');
  }
  rejectMutation(d=>d.events.find(e=>e.id===fireworks.id).workIds.push('met-432705'));
  rejectMutation(d=>d.events.find(e=>e.id===fireworks.id).sourceKind='press');
});

test('a portrait sitter, critic or composer cannot be substituted for the artist',()=>{
  const {validatePeople,OV_PEOPLE}=require('./check_onview');
  validatePeople();
  const gogol=OV_PEOPLE.find(p=>p.id==='nikolai-gogol');
  const roles=new Map(gogol.links.map(l=>[l.workId,l.kind]));
  assert.equal(roles.get('ru-bakst-nose'),'literary-author');
  assert.equal(roles.get('ru-bryullov-pompeii'),'critic');
  assert.equal(roles.get('yar-mikeshin-viy'),'literary-author');
  assert.equal(roles.get('ru-moller-gogol'),'depicted');
  assert.equal(roles.get('ru-bulgakova-gogol'),'depicted');
  for(const obj of [{kind:'artist'},{kind:'friend'},{url:gogol.links[1].url},{workId:'missing'}]){
    const copy=structuredClone(gogol);
    Object.assign(copy.links[0],obj);
    assert.throws(()=>validatePeople([copy]));
  }
});

test('guest QR grids match independently decoded reference symbols at version boundaries',()=>{
  const qr=require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../src/onview_qr.js'),'utf8')+'\novQr;');
  const vectors=[
    ["https://mikhail-tik.github.io/subhasta/#onview/join/msk-pushkin-museum.msk-pushkin-gallery.msk-ges-2~art~4~2028-06-15T17:30~",57,"ae21d637ade3cd4c8f2736d28c14fa75ea5dba118cd36860857f9540e7583bad"],
    ["https://mikhail-tik.github.io/subhasta/#onview/join/srn-erzia.srn-opera~art~4~~",41,"895331f52c0b288b6deafdebc679458a72beb069a535dd5f70ff1610edd3b5c0"],
    ["https://mikhail-tik.github.io/subhasta/#onview/join/paris-fondation-louis-vuitton.paris-jardin-acclimatation~hidden~10~2028-12-02T09:15~hockney-pool",57,"263a65bec6413a86da85a1ef2370fdafbd933bb8701bd4ae7d47c1d4dac8f8c7"],
    ["https://x.co/?aB1-cD#onview/join/srn-erzia.srn-opera~art~4~~",41,"2300312413c7cd070469e5d644fda4aee669eed554fadc521e16db4b66fe830d"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09#onview/join/srn-erzia.srn-opera~art~4~~",41,"0797c1f10e877a4fb21c57cd99a5c15a575d065da60cfe1c5804034919103ec9"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09a#onview/join/srn-erzia.srn-opera~art~4~~",57,"e4b24622443e02e94fa894889fcf33fabce216ad03961b0fc157f9d35c906106"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1#onview/join/srn-erzia.srn-opera~art~4~~",57,"c9afba5e485c87cd6fe24c1bbf326016d64307f11b00e7ecf1aa74c3a552229b"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-#onview/join/srn-erzia.srn-opera~art~4~~",73,"d0b51e0631b3e1e803e2fd7dbd0abdac55c8cd6163291b687ae9d313fb9a09c7"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09#onview/join/srn-erzia.srn-opera~art~4~~",73,"2bfe9862af244020811c2b615c469d822b7857fd5cc434af2e4b2fe79e6123e8"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09a#onview/join/srn-erzia.srn-opera~art~4~~",89,"9e315e2b831252616e8043d2a10d2a2fa8b6f1949af1c96a609b101129248167"],
    ["https://mikhail-tik.github.io/subhasta/?q=aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-cD09aB1-#onview/join/srn-erzia.srn-opera~art~4~~",89,"0038a134e71472ff429a6f55ef138d3f782ab78241f1435eafa7768edfcb6acc"]
  ];
  for(const [url,size,hash] of vectors){
    const grid=qr(url);
    assert.equal(grid.length,size);
    assert(grid.every(row=>row.length===size&&row.every(x=>typeof x==='boolean')));
    const bits=grid.map(row=>row.map(Number).join('')).join('');
    assert.equal(require('node:crypto').createHash('sha256').update(bits).digest('hex'),hash);
  }
  for(const invalid of ['','x'.repeat(551),'тест','https://example.org/\n'])assert.equal(qr(invalid),undefined);
});

test('all eligible extensions keep the directed street sections and the original quiz',()=>{
  const {OV_WALKS,OV_FOOT,OV_QUIZZES,ovQuizRoute,ovSections}=require('./check_onview');
  let count=0,withQuiz=0;
  for(const r of OV_WALKS.filter(r=>r.stops.length<4)){
    for(const end of Object.keys(OV_FOOT[r.stops.at(-1)])){
      if(r.stops.includes(end))continue;
      const stops=[...r.stops,end];
      assert(ovSections(stops).slice(0,-1).every(segment=>segment?.length>=2));
      if(OV_QUIZZES[r.routeId]){
        assert.equal(ovQuizRoute(stops)?.routeId,r.routeId);
        withQuiz++;
      }
      count++;
    }
  }
  assert(count>=419&&withQuiz>=326);
  assert(!ovQuizRoute(['msk-pushkin-gallery','msk-pushkin-museum','msk-ges-2']));
  assert.equal(ovSections(['msk-ges-2','msk-voznesensky'])[0],undefined);
});
test('a dated walk uses only confirmed sessions in the venue calendar',()=>{
  const {OV_VENUES,OV_EVENTS,ovVisitOptions}=require('./check_onview');
  for(const day of ['2026-12-19','2027-01-15'])for(const {venueId} of OV_VENUES){
    const expected=OV_EVENTS.filter(e=>e.venueId===venueId&&!e.bySchedule&&
      (e.sessionDates?e.sessionDates.includes(day):e.from<=day&&e.to>=day)).map(e=>e.id);
    assert.deepEqual(Array.from(ovVisitOptions(venueId,day),e=>e.id),expected);
  }
  assert(ovVisitOptions('spb-mariinsky','2026-12-19').some(e=>e.id==='spb-rossini-cinderella'));
});

test('Perm series never imply daily admission or a workshop between sessions',()=>{
  const {OV_EVENTS,ovVisitOptions}=require('./check_onview');
  const record=OV_EVENTS.find(e=>e.id==='perm-prehistoric-ornament');
  assert.equal(record.sessionDates.length,7);
  for(const day of record.sessionDates)assert(ovVisitOptions('perm-antiquities',day).some(e=>e.id===record.id));
  for(const day of ['2026-12-15','2027-01-03','2027-01-05']){
    assert(!ovVisitOptions('perm-antiquities',day).some(e=>['perm-minerals','perm-mammoth',record.id].includes(e.id)));
  }
});

test('a second exhibition in the Met catalogue needs a record for the very same work',()=>{
  const show=events.find(e=>e.id==='met-1993-havemeyer');
  const id=show.workIds.find(k=>works.find(w=>w.id===k).show?.from!==show.from);
  assert(id);
  rejectMutation(d=>delete d.works.find(w=>w.id===id).eventSources[show.id]);
  rejectMutation(d=>{d.works.find(w=>w.id===id).eventSources[show.id]=works.find(w=>w.id==='met-359815').collection.url;});
});

test('every Met exhibition-history link identifies a specific documented sheet',()=>{
  const fs=require('node:fs'),path=require('node:path');
  // Only the first three columns are IDs and a URL. Later free text can contain commas.
  const pairs=new Map();
  for(const name of ['met-exhibitions','met-stage-eventproof','met-paper-eventproof','met-calendar-history','met-tate-events','met-open-history']){
    const text=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/'+name+'.csv'),'utf8');
    for(const line of text.split(/\r?\n/).slice(1)){
      const [eventId,workId,url]=line.split(',',3);
      if(eventId&&workId&&url)pairs.set(eventId+'/'+workId,url);
    }
  }
  for(const e of events.filter(e=>e.url.startsWith('https://www.metmuseum.org/art/collection/search/'))){
    assert.equal(e.sourceKind,'exhibitionHistory');
    for(const id of e.workIds){
      const w=works.find(w=>w.id===id);
      assert.equal(pairs.get(e.id+'/'+id),w.collection.url,id);
    }
  }
  rejectMutation(d=>delete d.events.find(e=>e.id==='moma-1973-theatre').dateUrl);
  rejectMutation(d=>{d.events.find(e=>e.id==='moma-1973-theatre').dateUrl='https://raw.githubusercontent.com/other/archive.csv';});
});

test('winter closures and exceptional Tuesdays are bounded by the published programme',()=>{
  const {ovVisitOptions}=require('./check_onview');
  const has=(v,id,day)=>ovVisitOptions(v,day).some(e=>e.id===id);
  for(const day of ['2026-12-15','2026-12-22'])assert(!has('venice-rezzonico','venice-rubelli',day));
  for(const day of ['2026-12-29','2027-01-05']){
    assert(has('venice-rezzonico','venice-rubelli',day));
    assert(!has('venice-guggenheim','venice-fucina',day));
    assert(!has('venice-palazzo-grassi','venice-kanwar',day));
  }
  assert(!has('perm-gallery','perm-emotions','2027-01-01'));
  assert(has('perm-gallery','perm-emotions','2027-01-02'));
  assert(!has('venice-palazzo-grassi','venice-armitage','2026-12-25'));
  assert(has('venice-rezzonico','venice-rubelli','2026-12-25'));
  rejectMutation(d=>{d.venues.find(v=>v.calendar).calendar.closedDates.push('2030-01-01');});
});

test('general admission, exhibition-only closures and dated tours have different scopes',()=>{
  const {ovVisitOptions,OV_VENUES}=require('./check_onview');
  const listed=(venue,date)=>Array.from(ovVisitOptions(venue,date),e=>e.id);
  assert(!listed('msk-pushkin-museum','2026-12-18').includes('pushkin-pompadour'));
  assert(listed('msk-pushkin-gallery','2026-12-18').includes('pushkin-fayet'));
  assert(listed('msk-pushkin-museum','2027-01-04').includes('pushkin-japonism'));
  assert.equal(listed('msk-pushkin-richter','2027-01-04').length,0);
  const palace='spb-sheremetev-palace';
  assert(listed(palace,'2026-12-18').includes('spb-dmitriev-walk'));
  for(const day of ['2026-12-21','2026-12-28','2027-01-04']){
    assert(!OV_VENUES.find(v=>v.venueId===palace).calendar.closedDates.includes(day));
    assert(!listed(palace,day).includes('spb-dmitriev'));
  }
  assert(listed(palace,'2027-01-06').includes('spb-dmitriev'));
  rejectMutation(d=>{d.events.find(e=>e.id==='spb-dmitriev').calendar.url='https://example.org/page';});
  rejectMutation(d=>{d.venues.find(v=>v.calendar?.exceptions).calendar.exceptions[0].day='2027-01-10';});
});

test('two interests preserve direction, remove mirrors and respect closures, coverage and budget',()=>{
  const {OV_VENUES,ovFriendPairs,ovVisitOptions}=require('./check_onview');
  const date='2026-12-15';
  const places=new Map(OV_VENUES.map(v=>[v.venueId,v]));
  const counts=new Map(OV_VENUES.map(v=>[v.venueId,ovVisitOptions(v.venueId,date).length]));
  for(const city of new Set(OV_VENUES.map(v=>v.city)))for(const {lensId:a} of OV_LENSES)
  for(const {lensId:b} of OV_LENSES)for(const max of [15,30,60,0]){
    const {pairs,minimum}=ovFriendPairs(city,a,b,date,max);
    assert(pairs.length<=3);
    assert.equal(pairs.length>0,Number.isFinite(minimum)&&(!max||minimum<=max));
    if(['Moscow','Saint Petersburg'].includes(city))assert(pairs.length>0);
    const keys=new Set();
    for(const [i,{stops,leg,coverage}] of pairs.entries()){
      const [x,y]=stops;
      assert.notEqual(x,y);
      assert(places.get(x).lensIds.includes(a)&&places.get(y).lensIds.includes(b));
      assert(stops.every(id=>places.get(id).city===city&&!places.get(id).calendar?.closedDates.includes(date)));
      assert.deepEqual([...leg],OV_FOOT[x][y]);
      assert(!max||leg[1]<=max);
      assert.equal(coverage,stops.filter(id=>counts.get(id)>0).length);
      if(i)assert(pairs[i-1].coverage>=coverage);
      keys.add(stops.slice().sort().join('/'));
    }
    assert.equal(keys.size,pairs.length);
  }
  assert.equal(ovFriendPairs('Basel','art','history',date,15).minimum,23);
  assert.equal(ovFriendPairs('Tokyo','books','art',date,0).minimum,Infinity);
  const pinned='msk-pushkin-gallery';
  assert.equal(ovFriendPairs('Moscow','art','art','2027-01-01',0,pinned).pairs.length,0);
  const choices=ovFriendPairs('Moscow','art','art',date,0,pinned).pairs;
  assert(choices.length&&choices.every(p=>p.stops.includes(pinned)));
});

test('gallery hours and ticketed Christmas Eve are scoped to the correct building and date',()=>{
  const {ovVisitOptions,OV_VENUES}=require('./check_onview');
  for(const v of OV_VENUES.filter(v=>v.venueId.startsWith('msk-tretyakov-')&&v.calendar)){
    assert.equal(ovVisitOptions(v.venueId,'2026-12-31').length,0);
    assert(ovVisitOptions(v.venueId,'2027-01-04').length>0);
    assert.equal(v.calendar.hours.find(r=>r.from==='2027-01-01').open,'14:00');
  }
  assert.deepEqual(Array.from(ovVisitOptions('london-dickens','2026-12-24'),e=>e.id),['london-dickens-christmas-eve']);
  for(const day of ['2026-12-28','2026-12-29'])assert(ovVisitOptions('london-dickens',day).some(e=>e.id==='london-magic-lantern-city'));
  assert.equal(ovVisitOptions('london-soane','2027-01-06').length,0);
  assert(ovVisitOptions('london-wellcome','2026-12-28').length>0);
  for(const mutate of [r=>r.lastEntry='23:30',r=>r.from='2026-01-01',r=>r.close='24:10',r=>r.open=r.close])
    rejectMutation(d=>mutate(d.venues.find(v=>v.calendar?.hours).calendar.hours[0]));
});

test('an exhibition scale pair must name two distinct documented objects in that exhibition',()=>{
  const id='rm-2025-our-avant-garde';
  assert.deepEqual(events.find(e=>e.id===id).scalePair,['ru-goncharova-laundresses','ru-mashkov-pheasants']);
  for(const other of ['ru-benois-trianon','ru-goncharova-laundresses','invalid']){
    rejectMutation(d=>{d.events.find(e=>e.id===id).scalePair[1]=other;});
  }
  const trianon=works.find(w=>w.id==='ru-benois-trianon');
  assert.equal(trianon.show.from,'2020-12-09');
  assert.equal(events.find(e=>e.id==='rm-2010-benois-versailles').venueId,'spb-rusmuseum-mikhailovsky');
  assert.notEqual(trianon.show.venueId,'spb-rusmuseum-mikhailovsky');
});

test('a four-stop programme fits the canonical plan and guest QR size limits',()=>{
  const {OV_LENSES,OV_VENUES,OV_COLLECTION,OV_EVENTS,ON_VIEW}=require('./check_onview');
  const longest=ids=>Math.max(...ids.map(id=>id.length));
  const stops=4*longest(OV_VENUES.map(v=>v.venueId))+3;
  const event=longest(OV_EVENTS.map(e=>e.id));
  const theme=longest([...OV_COLLECTION,...ON_VIEW].map(w=>w.id));
  const extras='~p1:'.length+4*event+3;
  const code=stops+longest(OV_LENSES.map(l=>l.lensId))+'~~10~2026-12-26T12:00~'.length+Math.max(event,theme)+extras;
  assert(code+17<=480);
  assert(code+'https://mikhail-tik.github.io/subhasta/#onview/join/'.length<=550);
});

test('a single listing question cannot borrow evidence or score from another stop',()=>{
  const {OV_EVENT_QUESTIONS:q,validateListingQuestions:check}=require('./check_onview');
  check();
  assert(q.length>0);
  assert.throws(()=>check([q[0],q[0]]));
  assert.throws(()=>check([q[0],{...q[1],question:[q[1].question[0],' '+q[0].question[1].toUpperCase()]}]));
  for(const patch of [{correct:4},{events:['missing']},{events:q[0].events.concat(q[1].events)},{works:['ru-benois-trianon']},{why:['why','']}]){
    assert.throws(()=>check([{...q[0],...patch}]));
  }
});

test('the Serovs of 1903 have the same dimensions and different museum identities',()=>{
  const [a,b]=['ru-serov-yusupov-father','ru-serov-sumarokov-son'].map(id=>works.find(w=>w.id===id));
  assert.equal(a.year,b.year);assert.equal(a.size,b.size);
  assert.deepEqual([a.collection.inventory,b.collection.inventory],['Ж-4303','Ж-4304']);
  assert.notEqual(a.collection.url,b.collection.url);
  assert.notDeepEqual(a.collection.provenance,b.collection.provenance);
  assert.equal(a.show,null);assert.equal(b.show,null);
  const exhibition=events.find(e=>e.id==='rm-petrov-vodkin-2018');
  for(const id of ['ru-petrov-vodkin-dream','ru-petrov-vodkin-noon']){
    const record=works.find(w=>w.id===id);
    assert(exhibition.workIds.includes(id));
    assert.equal(record.show.url,exhibition.url);
    assert(record.show.extraUrl.includes('/vtours/petrov-vodkin/items/'));
  }
});

test('institution records carry an inventory, without assigning a street address or claiming a display',()=>{
  const get=data=>data.works.find(w=>w.id==='ru-aivazovsky-rainbow');
  const entries=works.filter(w=>w.collection.institutionId==='tretyakov');
  assert(entries.length>=19);
  const {collection:m,show}=get({works});
  assert.equal(m.inventory,'801');
  assert.equal(show,null);
  assert(!('venueId' in m));
  assert.equal(works.find(w=>w.id==='ru-shishkin-rye').collection.venueId,'msk-tretyakov-lavrushinsky');
  for(const change of [{institutionId:'constructor'},{institutionId:'unknown'},{inventory:undefined},{inventory:'837'},
    {venueId:'msk-tretyakov-lavrushinsky'},{url:'https://pushkinmuseum.art/collection/801'}]){
    rejectMutation(data=>Object.assign(get(data).collection,change));
  }
  rejectMutation(data=>get(data).show=data.works.find(w=>w.show?.permanent).show);
});

test('holiday walks with programmes at both stops have a question for each selection',()=>{
  const {OV_LENSES,OV_QUIZZES,OV_EVENT_QUESTIONS,ovFriendPairs,ovVisitOptions}=require('./check_onview');
  const covered=new Set([...Object.values(OV_QUIZZES).flat(),...OV_EVENT_QUESTIONS]
    .filter(q=>!q.routeOnly&&q.events?.length===1&&!q.works.length).map(q=>q.events[0]));
  let total=0;
  for(let i=0;i<16;i++){
    const day=new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10);
    for(const city of ['Moscow','Saint Petersburg']){
      const pairs=new Set(OV_LENSES.flatMap(a=>OV_LENSES.flatMap(b=>
        ovFriendPairs(city,a.lensId,b.lensId,day,30).pairs.map(p=>p.stops.join('.')))));
      for(const pair of pairs){
        const [left,right]=pair.split('.').map(id=>ovVisitOptions(id,day));
        for(const a of left)for(const b of right){
          total++;
          assert(covered.has(a.id)&&covered.has(b.id),[day,a.id,b.id].join(' '));
        }
      }
    }
  }
  // Monday and holiday closures are excluded even when a show spans the day.
  assert(total>=1067);
});

test('the two Roerich sheets require separate museum numbers and matching labels',()=>{
  const pair=items=>['ru-roerich-kiss','ru-roerich-kiss-1982'].map(id=>items.find(w=>w.id===id));
  const [a,b]=pair(works);
  assert.notEqual(a.collection.inventory,b.collection.inventory);
  assert.equal(a.comparisonUrl,b.collection.url);assert.equal(b.comparisonUrl,a.collection.url);
  rejectMutation(d=>{const [left,right]=pair(d.works);right.show.extraUrl=left.show.extraUrl;});
  rejectMutation(d=>{const [left,right]=pair(d.works);right.collection.inventory=left.collection.inventory;});
  rejectMutation(d=>{const [left,right]=pair(d.works);right.collection.url=left.collection.url;});
  rejectMutation(d=>{const [left]=pair(d.works);d.works.push({...left,id:'third-sheet'});});
  assert(works.filter(w=>w.sizeScope==='sight').length>=3);
  rejectMutation(d=>{pair(d.works)[0].sizeScope='frame';});
});

test('rolling calendars supplement direct pages, with dated listings and discrete sessions',()=>{
  const {ovVisitOptions}=require('./check_onview');
  const get=data=>data.events.find(e=>e.id==='london-norman-england');
  assert.match(get({events}).scheduleEntry.text,/1 October 2027.*27 February 2028/);
  rejectMutation(d=>delete get(d).scheduleEntry);
  rejectMutation(d=>get(d).scheduleEntry.text='Autumn');
  rejectMutation(d=>get(d).url=get(d).dateUrl);
  rejectMutation(d=>get(d).dateUrl='https://www.soane.org/');
  const candles=day=>ovVisitOptions('msk-scriabin','2026-12-'+day).some(e=>e.id==='msk-scriabin-candles');
  assert(candles(27)&&!candles(28)&&!candles(29)&&candles(30));
});

test('stage credits, portraits and documented gifts keep different roles',()=>{
  const {validatePeople,OV_PEOPLE}=require('./check_onview');
  const get=id=>OV_PEOPLE.find(p=>p.id===id);
  for(const id of ['ru-roerich-kiss','ru-roerich-kiss-1982']){
    for(const [name,kind] of [['nicholas-roerich','designer'],['igor-stravinsky','composer']]){
      const edge=get(name).links.find(e=>e.workId===id);
      assert.equal(edge.kind,kind);
      assert.equal(edge.url,works.find(w=>w.id===id).show.extraUrl);
    }
  }
  const choreography=get('vaslav-nijinsky').links.find(e=>e.workId==='ru-roerich-kiss');
  assert.equal(choreography.kind,'production-context');
  assert.equal(choreography.url,works.find(w=>w.id===choreography.workId).show.extraUrl);
  const g=get('evdokia-glebova');
  assert.equal(g.links.filter(l=>l.kind==='donor').length,5);
  assert.equal(g.links.find(l=>l.workId==='ru-filonov-glebova').kind,'depicted');
  assert.throws(()=>validatePeople([{...g,name:['Николай Рерих','Nicholas Roerich']}]));
});

test('each path step names the same object on both sides and works in reverse',()=>{
  const {OV_PEOPLE,ovConnection,ovReachable}=require('./check_onview');
  const byName=new Map(OV_PEOPLE.map(p=>[p.id,new Set(p.links.map(edge=>edge.workId))]));
  let total=0;
  for(const [start] of byName){
    const paths=ovReachable(start);
    for(const [end] of paths){
      const steps=ovConnection(start,end),back=ovConnection(end,start);
      assert(steps.length&&steps.length===back.length);
      const visited=new Set([start]);
      let prior=start;
      for(const [index,{from,to,workId}] of steps.entries()){
        assert.equal(prior,from);assert(!visited.has(to));
        assert(byName.get(from).has(workId)&&byName.get(to).has(workId));
        assert.equal(back.at(-1-index).workId,workId);
        assert.equal(paths.get(to).length,index+1);
        visited.add(to);prior=to;
      }
      assert.equal(prior,end);
      total++;
    }
  }
  assert(total>=5112);
  assert.equal(ovConnection('not-a-name','ivan-bilibin'),undefined);
  assert.equal(ovConnection('ivan-bilibin','ivan-bilibin'),undefined);
  const example=ovConnection('igor-stravinsky','ivan-bilibin');
  assert.deepEqual(Array.from(example,e=>e.workId),['ru-roerich-kiss','ru-kustodiev-roerich','ru-kustodiev-bilibin']);
});

test('shared role game requires two roles with the same inventory record and URL',()=>{
  const {OV_ROLE_DECKS,validateRoles}=require('./check_onview');
  validateRoles();
  assert(OV_ROLE_DECKS.length>=6);
  const [d]=structuredClone(OV_ROLE_DECKS);
  const trial=(i,v)=>{
    const copy=structuredClone(d);
    copy.rounds[0][i]=v;
    assert.throws(()=>validateRoles([copy]));
  };
  trial(1,'unknown-person');
  trial(2,'igor-stravinsky');
  trial(2,'sergei-diaghilev');
  trial(3,'designer');
  trial(4,['Question','']);
  assert.throws(()=>validateRoles([d,d]));
});

test('literary context cannot substitute for an explicit shared credit in a game',()=>{
  const {OV_PEOPLE,OV_ROLE_DECKS,validatePeople,validateRoles}=require('./check_onview');
  const author=structuredClone(OV_PEOPLE.find(p=>p.id==='william-shakespeare'));
  const role=author.links.find(l=>l.workId==='ru-vrubel-hamlet');
  assert.equal(role.contextWorkId,'met-376854');
  const deck=structuredClone(OV_ROLE_DECKS[0]);
  deck.rounds[0]=[role.workId,'mikhail-vrubel',author.id,'artist',['Вопрос','Question']];
  assert.throws(()=>validateRoles([deck]));
  role.contextWorkId=role.workId;
  assert.throws(()=>validatePeople([author]));
});

test('all winter page combinations have an individual source question at each stop',()=>{
  const {OV_QUIZZES,OV_EVENT_QUESTIONS,ovFriendPairs,ovVisitOptions}=require('./check_onview');
  const covered=new Set([...Object.values(OV_QUIZZES).flat(),...OV_EVENT_QUESTIONS]
    .filter(q=>!q.routeOnly&&q.events?.length===1&&!q.works.length).map(q=>q.events[0]));
  let pairs=0,entries=0;
  for(let i=0;i<16;i++){
    const day=new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10);
    for(const city of ['Moscow','Saint Petersburg']){
      const seen=new Set();
      for(const a of OV_LENSES)for(const b of OV_LENSES){
        const args=[city,a.lensId,b.lensId,day,30];
        const all=ovFriendPairs(...args,'',true).pairs;
        assert.deepEqual(all.slice(0,3),ovFriendPairs(...args).pairs);
        assert(all.some(p=>p.coverage===2));
        for(const {stops,coverage} of all){
          if(coverage!==2)continue;
          const key=stops.slice().sort().join('.');
          if(seen.has(key))continue;
          const [first,second]=stops.map(id=>ovVisitOptions(id,day));
          assert(first.length&&second.length);
          for(const e of [...first,...second])assert(covered.has(e.id),day+' '+e.id);
          pairs++;entries+=first.length*second.length;
          seen.add(key);
        }
      }
    }
    if(i===0)assert(pairs>=115&&entries>=485);
  }
  assert(pairs>=1426&&entries>=5406);
});

test('linked walks use both existing pedestrian legs in order and keep original programme answers',()=>{
  const {OV_PATHS,OV_QUIZZES,OV_EVENTS,ovQuizRoute,OV_FOOT}=require('./check_onview');
  const names=[
    ['moscow-room-memory',['keys',1],['arbat',1]],
    ['petersburg-set-design',['spb-fontanka',1],['before-the-bell',0]]
  ];
  for(const [id,...parts] of names){
    const walk=OV_WALKS.find(w=>w.routeId===id);
    const legs=parts.map(([source,n])=>{
      const p=OV_PATHS[source];
      return p.line.slice(p.via[n],p.via[n+1]+1);
    });
    assert.deepEqual(legs[0].at(-1),legs[1][0]);
    assert.deepEqual(OV_PATHS[id].line,[...legs[0],...legs[1].slice(1)]);
    assert.equal(ovQuizRoute(walk.stops).routeId,id);
    for(const next of Object.keys(OV_FOOT[walk.stops.at(-1)])){
      if(!walk.stops.includes(next))assert.equal(ovQuizRoute([...walk.stops,next]).routeId,id);
    }
    OV_QUIZZES[id].forEach((q,i)=>q.events.forEach(event=>
      assert.equal(OV_EVENTS.find(e=>e.id===event).venueId,walk.stops[i])));
  }
  const variations=Object.values(OV_QUIZZES).flat().filter(q=>q.routeOnly);
  assert(variations.length>=3);
});

test('former collections and direct bequests do not imply gifts or a sale',()=>{
  const {OV_PEOPLE,validatePeople,ovConnection}=require('./check_onview');
  const person=id=>structuredClone(OV_PEOPLE.find(p=>p.id===id));
  for(const [owner,kind] of [['aa-korovin','former-collection'],['louisine-havemeyer','bequest'],['adelaide-milton-de-groot','bequest']]){
    const p=person(owner);
    validatePeople([p]);
    assert(p.links.every(l=>l.kind===kind));
    assert.throws(()=>validatePeople([{...p,id:'ivan-bilibin'}]));
    assert.throws(()=>validatePeople([{...p,name:['Другой человек','Different Person']}]));
    p.links[0].kind='donor';
    assert.throws(()=>validatePeople([p]));
  }
  const path=ovConnection('vsevolod-meyerhold','natalia-nordman');
  assert.deepEqual(Array.from(path,e=>e.to),['aa-korovin','natalia-nordman']);
  assert.deepEqual(Array.from(path,e=>e.workId),['ru-grigoriev-meyerhold','ru-repin-nordman-1911']);
  const met=ovConnection('henri-de-toulouse-lautrec','eugene-delacroix');
  assert.equal(met[0].to,'adelaide-milton-de-groot');
});

test('the allegories share a temporary venue, not an inventory number or accession date',()=>{
  const event=events.find(e=>e.id==='pushkin-pompadour');
  assert.deepEqual(Array.from(event.scalePair),['ru-pushkin-van-loo-comedy','ru-pushkin-van-loo-tragedy']);
  const data=[['Ж-742','122 × 157 cm','6 April 1925'],['Ж-741','121 × 151 cm','13 April 1927']];
  data.forEach(([inventory,size,accession],i)=>{
    const w=works.find(x=>x.id===event.scalePair[i]);
    assert.equal(w.collection.institutionId,'pushkin');
    assert.equal(w.collection.venueId,undefined);
    assert.equal(w.collection.inventory,inventory);
    assert(w.collection.provenance[1].includes(accession));
    assert.equal(w.size,size);
    assert.equal(w.show.venueId,'msk-pushkin-museum');
    assert.equal(w.show.url,event.url);
    assert.equal(w.show.to,event.to);
    assert.equal(w.comparisonUrl,works.find(x=>x.id===event.scalePair[1-i]).collection.url);
  });
  const gallery=works.find(w=>w.collection.venueId==='msk-pushkin-gallery');
  rejectMutation(d=>d.works.find(w=>w.id===gallery.id).collection.inventory='Ж-741');
  const sheet=works.find(w=>w.id==='ru-golovin-donna-anna');
  assert.equal(sheet.sizeScope,'sight');
  assert.equal(sheet.collection.inventory,'Ж-1943');
});

test('Met exhibition histories stay object-specific and future checklists are not confirmed visits',()=>{
  const {ovVisitOptions}=require('./check_onview');
  const event=events.find(e=>e.id==='met-2028-cassatt');
  assert.equal(event.workIds.length,15);
  for(const id of ['met-436002','met-436128','met-436173','met-437900'])assert(event.workIds.includes(id));
  assert(!ovVisitOptions(event.venueId,event.from).some(e=>e.id===event.id));
  const show=d=>d.events.find(e=>e.id==='met-2013-fashion');
  rejectMutation(d=>show(d).workIds.push('met-436135'));
  rejectMutation(d=>show(d).venueId='new-york-moma');
  rejectMutation(d=>show(d).url=works.find(w=>w.id==='met-436135').collection.url);
  for(const id of ['exhibition-warhol-marilyn','exhibition-picasso-green-leaves','exhibition-cezanne-estaque']){
    rejectMutation(d=>d.events.find(e=>e.id===id).workIds=[anchor.id]);
    rejectMutation(d=>d.events.find(e=>e.id===id).from='2001-01-01');
  }
});

test('winter suggestions use measured street lines without inferring a reverse path',()=>{
  const {ovFriendPairs,OV_LENSES,ovSections,OV_LINK_PATHS,OV_PATHS,validatePaths}=require('./check_onview');
  let sample=0;
  const distinct=new Set();
  for(const city of ['Moscow','Saint Petersburg','Kazan','Nizhny Novgorod']){
    for(const a of OV_LENSES)for(const b of OV_LENSES){
      const {pairs}=ovFriendPairs(city,a.lensId,b.lensId,'2026-12-26',30);
      for(const pair of pairs.filter(p=>p.coverage===2)){
        sample++;
        distinct.add(pair.stops.join('.'));
        assert(ovSections(pair.stops)[0]?.length>=2,pair.stops.join('.'));
      }
    }
  }
  assert(sample>=160&&distinct.size>=44);
  const key='spb-theatre-museum.spb-bdt-fontanka';
  const changed=structuredClone(OV_LINK_PATHS);
  assert.deepEqual(structuredClone(ovSections(key.split('.'))[0]),changed[key].line);
  changed[key].line.reverse();
  assert.throws(()=>validatePaths(OV_PATHS,changed),/off-site/);
  assert.throws(()=>validatePaths(OV_PATHS,{...OV_LINK_PATHS,'unknown.venue':changed[key]}),/additional walking leg/);
});

// Arrival checks run against the same data as the walk planner.
{
  const {OV_VENUES,OV_WALKS,OV_EVENTS,OV_FOOT,ovWalkArrivals,ovArrivalCheck}=require('./check_onview');
  const venue=id=>OV_VENUES.find(v=>v.venueId===id),event=id=>OV_EVENTS.find(e=>e.id===id);
  const doors=OV_WALKS.find(r=>r.routeId==='three-doors').stops;
  const london=['london-dickens','london-british-library'];
  const plan=(when,stops=doors,subject='',programmes=[])=>({when,stops,subject,programmes});
  const rows=(...args)=>Array.from(ovWalkArrivals(plan(...args)));
  const states=(...args)=>rows(...args).map(a=>a.status);

  test('Three Doors uses cumulative directed walking minutes without visit time',()=>{
    const selected=[ 'tretyakov-polenov-2026','tretyakov-bakst-2026' ];
    const route=Object.freeze(plan('2026-12-26T19:59',Object.freeze([...doors]),
        'tretyakov-icon-symbolism-2026',Object.freeze(selected)));
    const result=Array.from(ovWalkArrivals(route));
    assert.deepEqual(result.map(r=>[r.venueId,r.minutes,r.time,r.status]),[
      [doors[0],0,'19:59','within-hours'],[doors[1],3,'20:02','after-last-entry'],[doors[2],5,'20:04','after-last-entry']]);
    assert(result.every(r=>r.url===venue(r.venueId).calendar.url&&r.hours.lastEntry==='20:00'));
    assert.deepEqual(result,Array.from(ovWalkArrivals(route)));
    assert.deepEqual(states('2026-12-26T21:15'),Array(3).fill('after-close'));
  });

  test('Open, last entry and close have distinct boundaries',()=>{
    for(const [time,status] of [['09:59','before-open'],['10:00','within-hours'],['20:00','at-last-entry'],
      ['20:01','after-last-entry'],['21:00','at-close'],['21:01','after-close']])
      assert.equal(states('2026-12-26T'+time)[0],status);
    assert.deepEqual(states('2026-12-26T19:57'),['within-hours','at-last-entry','after-last-entry']);
  });

  test('Holidays override hours and date ranges do not leak beyond their endpoints',()=>{
    assert.deepEqual(states('2026-12-21T12:00'),Array(3).fill('venue-closed'));
    assert.deepEqual(states('2027-01-01T13:58'),['before-open','within-hours','within-hours']);
    assert.equal(rows('2027-01-01T15:00')[0].hours.open,'14:00');
    assert.equal(rows('2027-01-02T15:00')[0].hours.open,'10:00');
    assert.equal(rows('2027-01-10T21:00')[0].status,'at-last-entry');
    for(const when of ['2026-12-14T12:00','2027-01-11T21:00']){
      assert(rows(when).every(r=>r.status==='unknown'&&!r.hours&&!r.url));
    }
  });

  test('Crossing midnight uses the arrival day and New Year hours',()=>{
    assert.deepEqual(rows('2026-12-31T23:57').map(r=>[r.day,r.time,r.status]),[
      ['2026-12-31','23:57','venue-closed'],['2027-01-01','00:00','before-open'],['2027-01-01','00:02','before-open']]);
    assert.deepEqual(states('2027-01-10T23:58'),['after-close','unknown','unknown']);
  });

  test('A single documented day at the British Library gives no last-entry rule',()=>{
    assert.deepEqual(states('2026-12-31T16:42',london),['unknown','at-close']);
    const before=rows('2026-12-31T16:41',london)[1];
    assert.equal(before.time,'16:59');assert.equal(before.status,'within-hours');
    assert.equal(before.hours.lastEntry,undefined);
    assert.equal(states('2026-12-31T16:43',london)[1],'after-close');
    assert.equal(states('2026-12-30T16:43',london)[1],'unknown');
  });

  test('Absence of a calendar or hours never creates a visit window',()=>{
    assert.deepEqual(states('2026-12-26T15:00',['msk-ges-2','msk-pushkin-gallery']),['within-hours','within-hours']);
    assert.deepEqual(states('2027-01-11T15:00',['msk-ges-2','msk-pushkin-gallery']),['unknown','unknown']);
    const v=venue(doors[0]);
    assert.equal(ovArrivalCheck({...v,calendar:{...v.calendar,url:undefined}},'2026-12-26','22:00').status,'unknown');
    assert.equal(ovArrivalCheck(venue('venice-punta-dogana'),'2026-12-26','12:00').status,'outdoor');
  });

  test('A regular closure and its special ticketed programme have separate scopes',()=>{
    const a=rows('2026-12-24T17:30',london,'london-magic-lantern-city')[0];
    const b=rows('2026-12-24T17:30',london,'london-dickens-christmas-eve')[0];
    assert.equal(a.status,'venue-closed');assert.equal(b.status,'special');
    assert.equal(b.url,event('london-dickens-christmas-eve').url);
    assert.equal(a.url,b.url);assert.equal(a.note[0],b.note[0]);assert.equal(b.hours,undefined);
    const [building,gallery]=rows('2026-12-18T19:00',['msk-pushkin-museum','msk-pushkin-gallery'],'pushkin-pompadour');
    assert.equal(building.status,'venue-closed');
    assert.equal(building.url,venue('msk-pushkin-museum').calendar.exceptions[0].url);
    assert.equal(gallery.status,'within-hours');
  });

  test('An exhibition-only closure is neither a building closure nor a different programme',()=>{
    const pair=['spb-sheremetev-palace','spb-theatre-museum'];
    const row=rows('2026-12-21T12:00',pair,'',['spb-dmitriev'])[0];
    assert.equal(row.status,'event-closed');assert.equal(row.url,event('spb-dmitriev').calendar.url);
    assert.equal(states('2026-12-21T12:00',pair)[0],'within-hours');
    const tour=event('spb-dmitriev-walk');
    const v=venue(pair[0]);
    assert.equal(ovArrivalCheck(v,'2026-12-18','12:00',{...tour,starts:undefined}).status,'special');
    assert.equal(states('2026-12-18T12:00',pair,tour.id)[0],'before-start');
    assert.equal(states('2026-12-18T17:30',pair,tour.id)[0],'at-start');
    assert.equal(states('2026-12-21T12:00',pair,'spb-dmitriev-walk')[0],'unconfirmed');
  });

  test('Session dates do not imply hours. When midnight intervenes use the actual arrival date',()=>{
    const stops=['msk-pushkin-gallery','msk-ges-2'],id='msk-ges2-masquerade';
    const v=venue(stops[1]);
    assert.equal(ovArrivalCheck(v,'2026-12-26','12:00',{...event(id),starts:undefined}).status,'special');
    assert.equal(states('2026-12-26T12:00',stops,id)[1],'before-start');
    assert.equal(ovArrivalCheck(v,'2026-12-26','12:30',event(id)).status,'at-start');
    assert.equal(states('2026-12-25T12:00',stops,id)[1],'unconfirmed');
    assert.equal(states('2026-12-26T23:59',stops,id)[1],'unconfirmed');
    assert.equal(states('2026-12-26T12:00',stops,'msk-ges2-braille')[1],'unconfirmed');
    assert.equal(states('2026-12-26T12:00',stops,'ru-monet-luncheon-pushkin')[1],'within-hours');
  });

  test('An exhibition window must not apply to a separately timed performance',()=>{
    const v=venue(doors[0]);
    const synthetic={...event('tretyakov-icon-symbolism-2026'),category:'performance'};
    assert.equal(ovArrivalCheck(v,'2026-12-26','21:01',synthetic).status,'special');
    assert.equal(ovArrivalCheck(v,'2026-12-26','21:01',event('london-dickens-christmas-eve')).status,'after-close');
  });

  test('City clock advances by elapsed walking minutes across both London DST transitions',()=>{
    assert.deepEqual(rows('2027-03-28T00:55',london).map(r=>r.time),['00:55','02:13']);
    const fall=['london-dickens','london-tate-britain','london-tate-modern'];
    assert.deepEqual(rows('2027-10-31T00:55',fall).map(r=>[r.minutes,r.time]),[[0,'00:55'],[58,'01:53'],[103,'01:38']]);
    assert.deepEqual(rows('2027-03-28T01:15',london),[]);
    assert.deepEqual(rows('2027-10-31T01:15',london),[]);
  });

  test('No implicit current time, substitutions or partial schedules',()=>{
    for(const when of ['','2026-02-30T12:00','2026-12-26T24:00','garbage'])assert.deepEqual(rows(when),[]);
    for(const stops of [[],['unknown',doors[0]],[doors[0],'unknown'],[doors[0],london[1]],[doors[0],doors[0]]])
      assert.deepEqual(rows('2026-12-26T15:00',stops),[]);
  });

  test('All editorial walks respect the ordered network matrix',()=>{
    for(const {stops} of OV_WALKS){
      const out=rows('2026-12-26T12:00',stops);
      assert.equal(out.length,stops.length);
      for(let i=1;i<stops.length;i++)
        assert.equal(out[i].minutes-out[i-1].minutes,OV_FOOT[stops[i-1]][stops[i]][1]);
    }
  });
  test('a preliminary checklist never establishes admission on the arrival date',()=>{
    const venueId='new-york-met-fifth-avenue';
    assert.equal(ovArrivalCheck(venue(venueId),'2028-10-02','14:00',event('met-2028-cassatt')).status,'unconfirmed');
  });
}

test('programme recommendations count the second venue on the local arrival day',()=>{
  const {ovFriendPairs,ovVisitOptions}=require('./check_onview');
  const pairs=ovFriendPairs('Moscow','books','history','2026-12-26',30,'msk-pushkin-gallery',true,'2026-12-26T23:55').pairs;
  const pair=pairs.find(p=>p.stops.join('.')==='msk-pushkin-gallery.msk-scriabin');
  assert.equal(pair.secondDay,'2026-12-27');
  const options=ovVisitOptions(pair.stops[1],pair.secondDay).map(e=>e.id);
  assert(options.includes('msk-scriabin-candles')&&!options.includes('msk-berezovsky-pupils'));
  assert.equal(pair.coverage,2);
});

test('regional winter pairs have questions at both stops, including the eight Yeltsin Centre dates',()=>{
  const {OV_QUIZZES,OV_EVENT_QUESTIONS,ovFriendPairs,ovVisitOptions}=require('./check_onview');
  const covered=new Set([...Object.values(OV_QUIZZES).flat(),...OV_EVENT_QUESTIONS]
    .filter(q=>!q.routeOnly&&q.events?.length===1&&!q.works.length).map(q=>q.events[0]));
  const show=events.find(e=>e.id==='ekb-resolutions');
  assert.equal(show.sessionDates.length,8);
  assert(show.description[1][0].includes('8 января'));
  for(const day of ['2027-01-01','2027-01-05','2027-01-09'])assert(!ovVisitOptions(show.venueId,day).some(e=>e.id===show.id));
  let total=0,combinations=0;
  for(let i=0;i<16;i++){
    const day=new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10);
    for(const city of ['Kazan','Nizhny Novgorod','Perm','Yekaterinburg','Novosibirsk','Venice']){
      const seen=new Set();
      for(const a of OV_LENSES)for(const b of OV_LENSES){
        for(const {stops,coverage} of ovFriendPairs(city,a.lensId,b.lensId,day,30,'',true).pairs){
          if(coverage!==2)continue;
          const key=stops.slice().sort().join('.');
          if(seen.has(key))continue;
          seen.add(key);
          const [left,right]=stops.map(v=>ovVisitOptions(v,day));
          for(const e of [...left,...right])assert(covered.has(e.id),day+' '+e.id);
          total++;combinations+=left.length*right.length;
        }
      }
    }
    if(!i)assert(total>=23&&combinations>=59);
  }
  assert(total>=295&&combinations>=832);
});

test('the new portrait, bequest and design rounds cite distinct works and preserve credit dates',()=>{
  const {OV_PEOPLE,OV_ROLE_DECKS,validatePeople}=require('./check_onview');
  assert(OV_ROLE_DECKS.length>=9);
  assert.deepEqual(['gifts','sitters','scenery'].map(id=>OV_ROLE_DECKS.find(d=>d.id===id).rounds.length),[3,3,3]);
  const owner=OV_PEOPLE.find(p=>p.id==='aa-korovin');
  for(const n of ['1633','1634']){
    const item=structuredClone(owner);
    const link=item.links.find(l=>l.workId==='ru-kandinsky-summer-'+n);
    assert(link.relation.every(s=>s.includes('1926')));
    link.relation[0]=link.relation[0].replace('1926','1920');
    assert.throws(()=>validatePeople([item]),/previous collection/);
  }
  const other=structuredClone(owner);
  const lilac=other.links.find(l=>l.workId==='ru-vrubel-lilac');
  assert(lilac.url.endsWith('/zh-1833/index.php'));
  lilac.url=works.find(w=>w.id===lilac.workId).collection.url;
  assert.throws(()=>validatePeople([other]),/previous collection/);
});

test('Yaroslavl distinguishes a dated loan, a study and the institution without a street pin',()=>{
  const {OV_FOOT,OV_QUIZZES,OV_WALKS,OV_EVENT_QUESTIONS,ovVisitOptions,ovVenueDay}=require('./check_onview');
  const picture=works.find(w=>w.id==='ru-repin-barge-haulers');
  const portrait=works.find(w=>w.id==='ru-repin-self-1878');
  assert.equal(picture.collection.inventory,'Ж-4056');
  assert(picture.collection.extraUrl.includes('7928'));
  assert.equal(picture.show.venueId,'yar-governor');
  assert.equal(picture.show.to,'2027-02-14');
  assert.equal(portrait.show.extraUrl,portrait.eventSources['yar-repin']);
  assert(portrait.eventSources['rm-repin-2019'].includes('4063'));
  assert(events.find(e=>e.id==='rm-repin-2019').workIds.includes(portrait.id));
  const loose=works.filter(w=>w.collection.institutionId==='yarartmuseum');
  assert(loose.length>=3);
  for(const work of loose)assert(!work.collection.venueId&&!work.show);
  assert.equal(ovVenueDay('Yaroslavl',new Date('2026-12-31T21:00:00Z')),'2027-01-01');
  const offered=date=>ovVisitOptions('yar-governor',date).map(e=>e.id);
  assert(offered('2026-12-26').includes('yar-cinderella'));
  assert(!offered('2026-12-29').includes('yar-cinderella'));
  assert(!offered('2027-01-01').length);
  const quests=[...OV_EVENT_QUESTIONS,...Object.values(OV_QUIZZES).flat()];
  const local=events.filter(e=>e.id.startsWith('yar-'));
  assert(local.length>=10);
  for(const e of local)assert(quests.some(q=>q.events?.includes(e.id)),e.id);
  for(const [routeId,m,minutes] of [['yar-volga',881,11],['yar-governor-hill',970,12]]){
    const {stops}=OV_WALKS.find(w=>w.routeId===routeId);
    assert.equal(OV_QUIZZES[routeId].length,3);
    const [a,b,c]=stops;
    for(const v of stops)for(const dest of stops)if(v!==dest)assert(OV_FOOT[v][dest][0]>0);
    assert.deepEqual(OV_FOOT[a][b].map((v,i)=>v+OV_FOOT[b][c][i]),[m,minutes]);
  }
});

test('late arrival ranks below equally covered options without hiding doors or inventing hours',()=>{
  const {ovFriendPairs,ovWalkArrivals,OV_LENSES}=require('./check_onview');
  const day='2026-12-26',late=day+'T19:59';
  let affected=0,unknown=0;
  for(const a of OV_LENSES)for(const b of OV_LENSES){
    const list=when=>ovFriendPairs('Moscow',a.lensId,b.lensId,day,30,'',true,when).pairs;
    const keys=xs=>xs.map(p=>p.stops.slice().sort().join('.')).sort();
    const pairs=list(late);
    assert.deepEqual(keys(pairs),keys(list(day+'T12:00')));
    for(const [i,pair] of pairs.entries()){
      const {stops,conflicts,coverage}=pair;
      const rows=ovWalkArrivals({stops,when:late,subject:''});
      assert.equal(conflicts,rows.filter(r=>['after-last-entry','at-last-entry','after-close','at-close'].includes(r.status)).length);
      if(conflicts)affected++;
      if(rows.some(r=>r.status==='unknown'))unknown++;
      if(i&&pairs[i-1].coverage===coverage)assert(conflicts>=pairs[i-1].conflicts);
    }
  }
  assert(affected>0&&unknown>0);
});

test('Saint Petersburg distinguishes holiday hours, conflicting notices and an exhibition closure',()=>{
  const {OV_VENUES,OV_EVENTS,ovArrivalCheck}=require('./check_onview');
  const at=(id,day,time,subject)=>ovArrivalCheck(OV_VENUES.find(v=>v.venueId===id),day,time,OV_EVENTS.find(e=>e.id===subject));
  const palace='spb-sheremetev-palace',flat='spb-rimsky-korsakov',theatre='spb-theatre-museum';
  assert.equal(at(palace,'2026-12-25','14:00').status,'venue-closed');
  assert.equal(at(flat,'2026-12-25','14:00').status,'within-hours');
  assert.equal(at(palace,'2027-01-04','14:00').status,'within-hours');
  assert.equal(at(palace,'2027-01-04','14:00','spb-dmitriev').status,'event-closed');
  assert.equal(at(palace,'2027-01-06','19:00').status,'at-last-entry');
  assert.equal(at(palace,'2027-01-06','19:01').status,'after-last-entry');
  assert.equal(at(palace,'2027-01-06','20:00').status,'at-close');
  assert.equal(at(flat,'2027-01-06','14:00').status,'venue-closed');
  const conflict=at(theatre,'2027-01-06','14:00');
  assert.equal(conflict.status,'unknown');
  assert.equal(conflict.hours,undefined);
  assert.equal(at(theatre,'2027-01-05','14:00').status,'venue-closed');
  assert.equal(at(theatre,'2027-01-07','14:00').status,'venue-closed');
  assert.equal(at(theatre,'2027-01-08','18:00').status,'at-last-entry');
  const screening=at(theatre,'2026-12-16','19:15','spb-video-lecture');
  assert.equal(screening.status,'after-start');
  assert.deepEqual([...screening.starts],['18:00']);
  const undated={...events.find(e=>e.id==='spb-video-lecture'),starts:undefined};
  assert.equal(ovArrivalCheck(OV_VENUES.find(v=>v.venueId===theatre),'2026-12-16','19:15',undated).status,'special');
});
test('Saint Petersburg ticket sales times do not establish a last admission',()=>{
  const {OV_VENUES,ovArrivalCheck}=require('./check_onview');
  for(const [key,time,close] of [
    ['spb-rusmuseum-marble','18:01','19:00'],['spb-rusmuseum-engineers-castle','18:01','19:00'],
    ['spb-anna-nova','19:31','20:00'],['spb-myth-gallery','18:30','19:00'],['spb-erarta','22:00','23:00']
  ]){
    const v=OV_VENUES.find(v=>v.venueId===key);
    const row=ovArrivalCheck(v,'2026-12-19',time);
    assert.equal(row.hours.close,close);
    assert.equal(row.hours.lastEntry,undefined);
    assert.equal(ovArrivalCheck(v,'2026-12-19',close).status,'at-close');
    assert.equal(ovArrivalCheck(v,'2026-12-31',time).status,'unknown');
  }
});
test('Saint Petersburg pairs exclude scheduled closures on the actual date',()=>{
  const {OV_VENUES,OV_LENSES,ovFriendPairs,ovVisitOptions}=require('./check_onview');
  for(const [day,ids] of [
    ['2026-12-28',['spb-anna-nova','spb-myth-gallery']],
    ['2026-12-29',['spb-erarta','spb-sheremetev-palace','spb-rusmuseum-marble','spb-rusmuseum-engineers-castle']],
    ['2027-01-03',['spb-theatre-museum']]
  ]){
    for(const id of ids){
      assert(OV_VENUES.find(v=>v.venueId===id).calendar.closedDates.includes(day));
      assert.equal(ovVisitOptions(id,day).length,0);
    }
    for(const a of OV_LENSES)for(const b of OV_LENSES){
      const {pairs}=ovFriendPairs('Saint Petersburg',a.lensId,b.lensId,day,30,'',true);
      assert(pairs.every(p=>p.stops.every(id=>!ids.includes(id))));
    }
  }
});

test('a daily opening calendar requires actual hours and a source when no closure is listed',()=>{
  const {validateMuseums}=require('./check_onview');
  const v=structuredClone(venues);
  const target=v.find(v=>v.venueId==='spb-erarta');
  const day='2026-12-19';
  target.calendar={checked:'2026-12-15',through:day,closedDates:[],url:target.calendar.url,hours:[{from:day,to:day,open:'11:00',close:'23:00'}]};
  validateMuseums(works,events,v);
  delete target.calendar.hours;
  assert.throws(()=>validateMuseums(works,events,v),/closure dates/);
});

test('special December hours cite the announcement for that date and building',()=>{
  const {ovArrivalCheck}=require('./check_onview');
  const at=(id,day,time)=>ovArrivalCheck(venues.find(v=>v.venueId===id),day,time);
  for(const date of ['2026-12-22','2026-12-24']){
    const main=at('msk-pushkin-museum',date,'17:01');
    const gallery=at('msk-pushkin-gallery',date,'17:01');
    assert.equal(main.status,'after-last-entry');
    assert.match(main.url,/december_evenin/);
    assert.equal(gallery.status,'within-hours');
    assert.notEqual(main.url,gallery.url);
  }
  assert.match(at('msk-pushkin-gallery','2026-12-31','16:01').url,/new_year/);
  for(const d of ['2026-12-22','2026-12-29'])assert.equal(at('msk-zotov',d,'13:00').status,'unknown');
  for(const id of ['msk-scriabin','msk-bulgakov-flat']){
    const date=id==='msk-scriabin'?'2026-12-25':'2026-12-19';
    assert.equal(at(id,date,'13:00').status,'venue-closed');
  }
  rejectMutation(data=>data.venues.find(v=>v.venueId==='msk-ges-2').calendar.dateSources={'2028-12-22':'https://ges-2.org/'});
  rejectMutation(data=>data.venues.find(v=>v.venueId==='msk-ges-2').calendar.dateSources={'2026-12-22':'https://example.org/'});
});

test('each Yaroslavl catalogue link selects the matching Russian caption without inferring a room',()=>{
  const local=works.filter(w=>w.collection.url.startsWith('https://yarartmuseum.ru/about/collections/'));
  assert(local.length>=46);
  assert.equal(new Set(local.map(w=>w.collection.url)).size,local.length);
  const exter=local.find(w=>w.id==='yar-exter-ballerina');
  assert.equal(exter.collection.inventory,'Р-6689');
  assert.equal(exter.show,null);
  assert(!exter.collection.venueId);
  for(const record of local.filter(w=>w.id!=='yar-procession-cross'))assert(record.collection.inventory);
  for(const other of [exter.collection.url.split('#')[0],local.find(w=>w.id==='yar-kandinsky-study').collection.url]){
    rejectMutation(data=>data.works.find(w=>w.id===exter.id).collection.url=other);
  }
});

test('auction lots have independent street addresses for sales and documented displays',()=>{
  const sales=ON_VIEW.filter(w=>w.sale.venueId);
  const shown=ON_VIEW.filter(w=>w.show?.venueId);
  assert.equal(sales.length,37);
  assert.equal(shown.length,10);
  assert.equal(new Set([...sales,...shown]).size,42);
  assert.equal(sales.filter(w=>w.pilot).length,10);
  assert.equal(anchor.sale.venueId,'new-york-christies');
  assert.equal(anchor.show.venueId,'paris-fondation-louis-vuitton');
  for(const id of ['rothko-orange','lichtenstein-flowered-hat'])assert(!ON_VIEW.find(w=>w.id===id).sale.venueId);
  for(const id of ['van-gogh-verger','cezanne-estaque']){
    const {show}=ON_VIEW.find(w=>w.id===id);
    assert.equal(show.venueUrl,show.extraUrl);
  }
  for(const mutate of [w=>delete w.sale.venueUrl,w=>w.sale.venueUrl=w.sale.url,
    w=>w.sale.venueId='new-york-met-fifth-avenue',w=>delete w.show.venueId,
    w=>w.show.venueUrl=w.sale.url,w=>w.show.venueId='new-york-christies']){
    const item=structuredClone(anchor);mutate(item);
    assert.throws(()=>validate([item]));
  }
});

test('each walking start agrees with the individual venue and auction evidence registers',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const read=slug=>fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/hammer-walks-'+slug+'.csv'),'utf8').split('\n');
  const showing=read('matched'),sales=read('auction');
  for(const w of ON_VIEW){
    const entry=showing.find(r=>r.startsWith(w.id+','));
    const room=sales.find(r=>r.startsWith(w.id+',')&&!r.includes(',branch-only,'));
    assert.equal(!!entry,!!w.show?.venueId,w.id);
    assert.equal(!!room,!!w.sale.venueId,w.id);
    if(entry)assert(entry.startsWith(w.id+','+w.show.venueId+',')&&entry.includes(w.show.venueUrl),w.id);
    if(room)assert(room.startsWith(w.id+','+w.sale.venueId+',')&&room.includes(w.sale.url)&&
      room.includes(w.sale.venueUrl)&&room.includes(','+w.sale.date+','+w.sale.lot+','),w.id);
  }
});

test('concerts, overnight starts and multiple local performances use the arrival clock',()=>{
  const {ovArrivalCheck,ovWalkArrivals,ovVisitOptions}=require('./check_onview');
  const at=(id,day,time)=>{
    const e=events.find(e=>e.id===id);
    return ovArrivalCheck(venues.find(v=>v.venueId===e.venueId),day,time,e);
  };
  const sample=events.filter(e=>e.starts);
  assert(sample.length>=72);
  assert(sample.flatMap(e=>Object.values(e.starts).flat()).length>=83);
  const stops=['msk-pushkin-gallery','msk-scriabin'];
  for(const [start,eta,kind] of [['16:40','16:59','before-start'],['16:41','17:00','at-start'],['16:45','17:04','after-start']]){
    const row=ovWalkArrivals({stops,when:'2026-12-26T'+start,subject:'pushkin-food',programmes:['msk-berezovsky-pupils']})[1];
    assert.equal(row.time,eta);assert.equal(row.status,kind);
    assert.deepEqual([...row.starts],['17:00']);
  }
  const flute='spb-magic-flute-mariinsky';
  for(const [time,status] of [['12:45','before-start'],['13:00','at-start'],['13:01','before-start'],['18:01','after-start']]){
    const row=at(flute,'2026-12-31',time);
    assert.equal(row.status,status);
    assert.deepEqual([...row.starts],['13:00','18:00']);
  }
  const candles='msk-scriabin-candles';
  assert.equal(at(candles,'2026-12-27','18:20').status,'after-start');
  const later=at(candles,'2026-12-30','18:20');
  assert.equal(later.status,'before-start');
  assert.equal(later.url,events.find(e=>e.id===candles).dateUrl);
  assert(!ovVisitOptions('spb-manege','2026-12-20').some(e=>e.id==='night-at-manege-2026'));
  assert.equal(at('night-at-manege-2026','2026-12-20','09:00').status,'unconfirmed');
});
test('start fields reject wrong dates, duplicate times and unrelated documents',()=>{
  const id='spb-magic-flute-mariinsky',day='2026-12-31';
  for(const edit of [e=>e.starts={},e=>e.starts[day]=['19:00','18:00'],e=>e.starts[day]=['19:00','19:00'],
    e=>e.starts[day]=['25:00'],e=>e.starts['2026-12-30']=['13:00'],e=>e.startUrls={[day]:'https://www.metmuseum.org/art'}]){
    rejectMutation(data=>edit(data.events.find(e=>e.id===id)));
  }
});

test('Tula joins three addresses, a winter schedule, two matinees and 36 document games',()=>{
  const {OV_FOOT,OV_QUIZZES,OV_WALKS,OV_EVENT_QUESTIONS,ovVisitOptions,ovVenueDay}=require('./check_onview');
  assert.equal(ovVenueDay('Tula',new Date('2026-12-31T21:00:00Z')),'2027-01-01');
  const offered=date=>ovVisitOptions('tul-shm',date).map(e=>e.id);
  assert(offered('2026-12-26').includes('tul-silver'));
  for(const d of ['2026-12-31','2027-01-01','2027-01-26'])assert(!offered(d).length,d);
  const quests=[...OV_EVENT_QUESTIONS,...Object.values(OV_QUIZZES).flat()];
  const local=events.filter(e=>e.id.startsWith('tul-'));
  assert(local.length>=36);
  assert(local.flatMap(e=>Object.values(e.starts||{}).flat()).length>=66);
  for(const e of local)assert(quests.some(q=>q.events?.length===1&&q.events[0]===e.id),e.id);
  const day='2026-12-26';
  const prince=ovVisitOptions('tul-drama',day).find(e=>e.id==='tul-prince');
  assert.deepEqual([...prince.starts[day]],['11:00','14:00']);
  const {stops}=OV_WALKS.find(w=>w.routeId==='tul-stage');
  assert.equal(OV_QUIZZES['tul-stage'].length,3);
  const [a,b,c]=stops;
  for(const v of stops)for(const dest of stops)if(v!==dest)assert(OV_FOOT[v][dest][0]>0);
  assert.deepEqual(OV_FOOT[a][b].map((v,i)=>v+OV_FOOT[b][c][i]),[1694,23]);
});

require('./test_onview_sessions');

test('Russian catalogue numbers distinguish the study, cast, painting and two published dates',()=>{
  const {ovDimensions}=require('./check_onview');
  const study=works.find(w=>w.id==='ru-bryullov-pompeii-study');
  const cast=works.find(w=>w.id==='ru-serov-europa-bronze');
  const fruit=works.find(w=>w.id==='ru-pushkin-cezanne-peaches-pears');
  assert.equal(study.collection.inventory,'11015');
  assert.equal(study.size,'58 × 76 cm');
  const canvas=works.find(w=>w.collection.url===study.comparisonUrl);
  assert(canvas.collection.inventory.includes('5084'));
  assert.equal(cast.collection.inventory,'4041');
  assert.equal(ovDimensions(cast.size).depth,23.5);
  const painting=works.find(w=>w.collection.url===cast.comparisonUrl);
  assert(!ovDimensions(painting.size).depth);
  assert.equal(fruit.collection.inventory,'Ж-3415');
  assert.equal(fruit.year,'1890–1894');
  assert(fruit.note.every(text=>text.includes('1895')));
  assert.equal(fruit.collection.extraUrl,'https://morozov.pushkinmuseum.art/');
  for(const item of [study,cast,fruit])assert.equal(item.show,null);
});

test('Samoilov apartment, Radio House and Theatre Museum have separate programmes and two-way streets',()=>{
  const {OV_FOOT,OV_QUIZZES,OV_WALKS,OV_EVENT_QUESTIONS,ovVisitOptions,ovWalkArrivals}=require('./check_onview');
  const {stops}=OV_WALKS.find(w=>w.routeId==='spb-actors');
  const [a,b,c]=stops;
  assert.equal(a,'spb-samoilov');
  assert.equal(OV_QUIZZES['spb-actors'].length,3);
  for(const v of venues.filter(v=>v.city==='Saint Petersburg'&&v.venueId!==a)){
    assert(OV_FOOT[a][v.venueId][0]>0&&OV_FOOT[v.venueId][a][0]>0);
  }
  assert.deepEqual(OV_FOOT[a][b].map((v,i)=>v+OV_FOOT[b][c][i]),[1322,18]);
  const local=events.filter(e=>e.venueId===a);
  assert(local.length>=5);
  for(const e of local)assert(OV_EVENT_QUESTIONS.some(q=>q.events[0]===e.id));
  const subject='spb-samoilov-wednesday';
  const at=when=>ovWalkArrivals({stops,when,subject})[0].status;
  assert.equal(at('2026-12-23T18:30'),'at-start');
  assert.equal(at('2026-12-24T18:30'),'unconfirmed');
  const concert=ovVisitOptions(a,'2026-12-31').find(e=>e.id==='spb-samoilov-concert');
  assert.deepEqual([...concert.starts['2026-12-31']],['17:00']);
  const venue=venues.find(v=>v.venueId===a);
  const {ovArrivalCheck}=require('./check_onview');
  assert.equal(ovArrivalCheck(venue,'2026-12-31','17:00').status,'unknown');
  assert.equal(ovArrivalCheck(venue,'2026-12-31','17:00',concert).status,'at-start');
  assert(concert.description[1].every(text=>text.includes('2026')&&text.includes('2027')));
  assert.equal(ovArrivalCheck(venue,'2027-01-09','12:00').status,'unknown');
});

test('Hermitage collection references do not invent a palace and four Russian loans have separate evidence',()=>{
  const {OV_COLLECTION_OWNERS,OV_WALKS}=require('./check_onview');
  const owner=OV_COLLECTION_OWNERS.hermitage;
  assert.equal(owner.routeId,'palace-square');
  assert(OV_WALKS.some(r=>r.routeId===owner.routeId));
  const local=works.filter(w=>w.collection.institutionId==='hermitage');
  assert(local.length>=20);
  const collioure=local.find(w=>w.id==='ru-matisse-collioure');
  assert.equal(collioure.collection.inventory,'8997');
  assert(!collioure.collection.venueId&&!collioure.show);
  const cow=works.find(w=>w.id==='ru-malevich-cow-violin');
  assert.equal(cow.collection.inventory,'ЖБ-1550');
  assert.match(cow.note[0],/холст/);
  assert.match(cow.note[1],/canvas/);
  for(const [id,day] of [['ru-rokotov-senyavin','rm-catherine-2018'],['ru-benois-interior','rm-benois-2020'],
    ['ru-kurdov-lanterns','rm-filonov-school-2023'],['ru-repin-volost-office','yar-repin']]){
    const event=events.find(e=>e.id===day),work=works.find(w=>w.id===id);
    assert(event.workIds.includes(id));
    assert.equal(event.venueId,work.show.venueId);
    assert.equal(event.from,work.show.from);
    assert.equal(event.to,work.show.to);
    assert.notEqual(work.collection.url,work.show.url);
  }
});

test('Russian Museum buildings stay separate from historic events and unpinned wings',()=>{
  const wave=works.find(w=>w.id==='ru-aivazovsky-wave');
  assert.equal(wave.collection.venueId,'spb-rusmuseum-mikhailovsky');
  const wing=works.find(w=>w.id==='ru-roerich-overseas');
  assert.equal(wing.collection.institutionId,'rusmuseum');
  assert(!wing.collection.venueId);
  assert(wing.note.every(text=>text.includes('41')));
  const verified=works.filter(w=>w.collection.institutionId==='rusmuseum'&&w.show?.venueId);
  assert(verified.length>=5);
  for(const w of verified)assert(!w.collection.venueId&&w.show.url);
});

require('./test_onview_bounds');

test('Music in the studio is neither an authorship nor a score for the depicted work',()=>{
  const {OV_PEOPLE,OV_ROLE_DECKS,validatePeople}=require('./check_onview');
  for(const [id,workId,role] of [['vasily-repin','ru-repin-jairus','performed-during-painting'],
    ['igor-stravinsky','ru-goncharova-magus','production-context']]){
    const p=structuredClone(OV_PEOPLE.find(o=>o.id===id));
    const link=p.links.find(l=>l.workId===workId);
    assert.equal(link.kind,role);
    validatePeople([p]);
    link.kind='composer';
    assert.throws(()=>validatePeople([p]));
  }
  const wrong=structuredClone(OV_PEOPLE.find(p=>p.id==='vasily-repin'));
  wrong.id='ilya-repin';
  assert.throws(()=>validatePeople([wrong]));
  for(const deck of ['music-in-the-studio','portraits-and-studies'])
    assert.equal(OV_ROLE_DECKS.find(d=>d.id===deck).rounds.length,3);
});

test('an explicit theatre schedule takes precedence for times while conflicting BDT starts stay open',()=>{
  const {ovArrivalCheck}=require('./check_onview');
  const at=(id,day,time,choice)=>{
    const e=events.find(e=>e.id===id),v=venues.find(v=>v.venueId===e.venueId);
    return ovArrivalCheck(v,day,time,e,choice&&day+'T'+choice);
  };
  const row=at('msk-adams-will','2026-12-28','18:47');
  assert.equal(row.status,'before-start');
  assert.equal(row.url,'https://fomenki.ru/timetable/12-2026/');
  assert.equal(at('msk-lito-diary','2026-12-19','14:00').status,'at-start');
  for(const [id,day,time,first] of [['msk-christmas-memory','2026-12-31','12:01','12:00'],
    ['msk-zotov-minor','2027-01-30','18:01','18:00'],['msk-blue-blue-bird','2027-01-06','13:01','13:00']]){
    assert.equal(at(id,day,time).status,'before-start');
    assert.equal(at(id,day,time,first).status,'after-start');
  }
  for(const id of ['spb-bdt-backstage','spb-bdt-if-only']){
    const e=events.find(e=>e.id===id);
    assert(!e.starts);
  }
});

test('The Marais uses local time and real street lengths, with separate records for simultaneous tours',()=>{
  const {OV_FOOT,OV_QUIZZES,OV_WALKS,OV_EVENT_QUESTIONS,ovVisitOptions,ovWalkArrivals}=require('./check_onview');
  const {stops}=OV_WALKS.find(w=>w.routeId==='paris-marais');
  const [a,b,c]=stops;
  assert.equal(OV_QUIZZES['paris-marais'].length,3);
  assert.deepEqual(OV_FOOT[a][b].map((v,i)=>v+OV_FOOT[b][c][i]),[752,11]);
  const local=events.filter(e=>/^par-(hugo|car|cog)-/.test(e.id));
  assert(local.length>=29);
  for(const e of local)assert(OV_EVENT_QUESTIONS.some(q=>q.events[0]===e.id),e.id);
  const day='2026-12-19';
  assert(ovVisitOptions(b,day).some(e=>e.id==='par-car-villegle-tour'&&e.starts[day][0]==='10:00'));
  assert(!ovVisitOptions(c,day).some(e=>e.id==='par-hugo-architecture'));
  const same=ovVisitOptions(c,'2026-12-16').filter(e=>e.starts?.['2026-12-16']?.includes('16:00'));
  assert.equal(same.length,2);
  assert.notEqual(same[0].id,same[1].id);
  const rows=ovWalkArrivals({stops,when:day+'T14:20',subject:'par-cog-art-vivre',programmes:['par-car-easy-read','par-hugo-life']});
  assert.equal(rows[0].status,'before-start');
  assert.equal(rows[2].time,'14:31');
  assert.equal(rows[2].status,'after-start');
});

test('separate locations survive a visiting loan and dates retain the language of the inventory',()=>{
  const byId=id=>works.find(w=>w.id===id);
  const loan=byId('ru-repin-volost-office');
  assert.equal(loan.collection.venueId,'spb-rusmuseum-mikhailovsky');
  assert.equal(loan.show.venueId,'yar-governor');
  assert.equal(byId('ru-aivazovsky-ninth-wave').collection.venueId,'spb-rusmuseum-mikhailovsky');
  const later=byId('paris-pdut941');
  assert.equal(later.yearRu,'вторая половина XVII века');
  assert.equal(byId('paris-ppp4900').yearRu,'20 июня 1807 года');
});

test('the catalogue can name the Rossi Wing without inventing a nearby entrance',()=>{
  const wings=works.filter(w=>w.collection.catalogueWing);
  assert(wings.length>=10);
  assert(wings.every(w=>!w.collection.venueId&&w.collection.institutionId==='rusmuseum'));
  rejectMutation(({works})=>{works.find(w=>w.collection.venueId).collection.catalogueWing=['Флигель Росси','Rossi Wing'];});
});

test('Carnavalet evening talks use the Orangerie door on rue Payenne, independent of daytime museum hours',()=>{
  const {OV_FOOT,OV_LINK_PATHS,ovVisitOptions,ovWalkArrivals}=require('./check_onview');
  const a='paris-carnavalet',b='par-carnavalet-orangerie';
  const v=venues.find(v=>v.venueId===b);
  assert(v.address[1].startsWith('14 rue Payenne'));
  assert(!v.hours);
  for(const [from,to] of [[a,b],[b,a]]){
    assert.deepEqual(OV_FOOT[from][to],[113,2]);
    assert(OV_LINK_PATHS[from+'.'+to]);
  }
  assert.equal(events.filter(e=>e.venueId===b).length,4);
  for(const [date,id,time] of [
    ['2026-11-12','par-car-villegle-film','19:00'],
    ['2026-11-26','par-car-paris-walls','19:15'],
    ['2027-01-21','par-car-construction','19:00'],
    ['2027-02-04','par-car-street-art','19:00']
  ]){
    const e=events.find(e=>e.id===id);
    assert.equal(e.venueId,b);
    assert.deepEqual(e.starts[date],[time]);
    assert(!ovVisitOptions(a,date).some(e=>e.id===id));
    if(date>'2027'){
      const [,arrival]=ovWalkArrivals({stops:[a,b],when:date+'T18:53',programmes:[id]});
      assert.equal(arrival.time,'18:55');
      assert.equal(arrival.status,'before-start');
    }
  }
});
require('./test_onview_field_works');

test('regional listings and London talks distinguish reception from performance time',()=>{
  const {ovArrivalCheck}=require('./check_onview');
  for(const [id,day,time] of [
    ['yar-film-music','2026-12-31','18:30'],
    ['london-dickens-hawksley','2026-12-23','17:15'],
    ['kzn-butterfly','2026-12-16','18:00']
  ]){
    const e=events.find(e=>e.id===id),v=venues.find(v=>v.venueId===e.venueId);
    assert.equal(ovArrivalCheck(v,day,time,e).status,'at-start');
    assert.equal(ovArrivalCheck(v,day,time.slice(0,3)+'00',e).status,time.endsWith('00')?'at-start':'before-start');
  }
  const e=events.find(e=>e.id==='ekb-snow-queen'),v=venues.find(v=>v.venueId===e.venueId);
  const day='2026-12-20';
  assert.equal(ovArrivalCheck(v,day,'12:00',e).status,'before-start');
  assert.equal(ovArrivalCheck(v,day,'12:00',e,day+'T11:00').status,'after-start');
});

test('five document walks reuse the same street lines and preserve the general event questions',()=>{
  const {OV_WALKS,OV_QUIZZES,OV_FOOT,ovSections,ovQuizRoute}=require('./check_onview');
  const seen=new Set();
  for(const [id,m,t] of [['msk-pocket-show',1611,21],['msk-arbat-fable',770,10],['spb-gart-duet',1997,26],['spb-suitcase',633,8],['spb-poem-score',673,9]]){
    const {stops}=OV_WALKS.find(r=>r.routeId===id);
    assert.equal(ovQuizRoute(stops).routeId,id);
    const legs=stops.slice(1).map((v,i)=>OV_FOOT[stops[i]][v]);
    assert.equal(ovSections(stops).length,legs.length);
    assert.equal(legs.reduce((v,x)=>v+x[0],0),m);
    assert.equal(legs.reduce((v,x)=>v+x[1],0),t);
    for(const q of OV_QUIZZES[id]){
      assert(q.routeOnly);
      assert.equal(q.events.length,1);
      seen.add(q.events[0]);
    }
  }
  assert.equal(seen.size,15);
});

test('explicit session finishes require an existing start, local time and organiser evidence',()=>{
  for(const mutate of [
    e=>{e.finishes={};},
    e=>{e.starts=undefined;},
    e=>{e.finishes['2026-12-16']['15:01']=e.finishes['2026-12-16']['15:00'];},
    (e,f)=>{f.url='https://www.maisonsvictorhugo.paris.fr/paris/agenda?event=332';},
    (e,f)=>{delete f.url;}, (e,f)=>{f.at='24:01';}, (e,f)=>{f.at='15:00';}
  ])rejectMutation(data=>{
    const e=data.events.find(e=>e.id==='par-car-hat');
    mutate(e,e.finishes['2026-12-16']['15:00']);
  });
});

test('sessions that run past midnight require a published end date inside the programme',()=>{
  const night=events.find(e=>e.id==='night-at-manege-2026');
  assert.equal(night.finishes['2026-12-19']['21:30'].day,'2026-12-20');
  for(const day of [undefined,'2026-12-19','2026-12-21','2026-12-99','']){
    rejectMutation(data=>{data.events.find(e=>e.id===night.id).finishes['2026-12-19']['21:30'].day=day;});
  }
  const e=events.find(e=>e.id==='ekb-resolutions');
  assert.equal(e.finishes['2026-12-30']['19:00'].at,'20:30');
});
require('./test_onview_day_plan');

test('Met floor records, dated prints and unlocated Tate holdings are distinct',()=>{
  const find=id=>works.find(w=>w.id===id);
  const c=find('met-436002'),bakst=find('met-335003'),tate=find('tate-t06802');
  assert.equal(c.collection.inventory,'29.100.57');
  assert.equal(c.show.title,'Gallery 811');
  assert.equal(c.show.galleryAsOf,c.checked);
  assert.equal(c.image.license,'CC0');
  assert(!c.show.permanent);
  assert.equal(bakst.show.to,'2017-08-07');
  assert.equal(bakst.collection.institutionId,'met');
  assert(!bakst.collection.venueId);
  assert(!tate.show&&!tate.collection.venueId&&tate.collection.institutionId==='tate');
  assert(!tate.image);
  assert(events.find(e=>e.id==='met-1974-venetian').workIds.includes('met-437826'));
});
require('./test_onview_next');
require('./test_onview_archive');
require('./test_onview_collectors');

test('published hours for architectural lectures, ballets and timed tours',()=>{
  const item=id=>events.find(e=>e.id===id);
  assert.deepEqual(item('spb-fokine').starts['2026-02-15'],['13:00','19:00']);
  assert.deepEqual(item('msk-vitberg-herzen').starts['2027-01-19'],['19:00']);
  assert.deepEqual(item('msk-melnikov-building').starts['2026-12-15'],['19:00']);
  assert.equal(item('london-soane-twilight').finishes['2027-01-23']['18:00'].at,'19:00');
  for(const day of ['2026-12-20','2026-12-27']){
    assert.equal(item('ekb-under-the-dome').finishes[day]['17:00'].at,'19:00');
  }
});
require('./test_onview_diary');

test('five regional walks compare two independent local records',()=>{
  const {OV_WALKS,OV_QUIZZES,OV_FOOT,ovSections,ovQuizRoute}=require('./check_onview');
  const seen=new Set();
  for(const [id,m,t] of [['kzn-two-banks', 193, 3], ['nn-winter-games', 785, 10], ['venice-drawing-glass', 973, 13], ['spb-fan-dream', 944, 13], ['venice-two-views', 1026, 14]]){
    const {stops}=OV_WALKS.find(r=>r.routeId===id);
    assert.equal(ovQuizRoute(stops).routeId,id);
    const legs=stops.slice(1).map((v,i)=>OV_FOOT[stops[i]][v]);
    assert.equal(ovSections(stops).length,legs.length);
    assert.equal(legs.reduce((v,x)=>v+x[0],0),m);
    assert.equal(legs.reduce((v,x)=>v+x[1],0),t);
    const [a,b,pair]=OV_QUIZZES[id];
    assert(a.routeOnly&&b.routeOnly);
    assert.equal(a.events.length,1);
    assert.equal(b.events.length,1);
    assert.deepEqual([...pair.events].sort(),[a.events[0],b.events[0]].sort());
    for(const q of [a,b,pair])seen.add(q.question[0]);
  }
  assert.equal(seen.size,15);
});

test('Chelyabinsk keeps the opera calendar separate from the gallery and from days without performances',()=>{
  const {OV_VENUES,OV_EVENTS,ovVisitOptions}=require('./check_onview');
  const sample=OV_EVENTS.filter(e=>e.id.startsWith('chel-'));
  assert.equal(sample.length,20);
  const shows=sample.filter(e=>e.venueId==='chelyabinsk-opera');
  assert.equal(shows.length,17);
  const times=items=>items.flatMap(e=>Object.values(e.starts).flat()).length;
  assert.equal(times(shows),54);
  assert.equal(times(sample),73);
  const tour=sample.find(e=>e.id==='chel-gallery-tours');
  assert.equal(tour.venueId,'chelyabinsk-art-gallery');
  assert.equal(times([tour]),17);
  const play=day=>ovVisitOptions('chelyabinsk-opera',day).some(e=>e.id==='chel-twelve-months');
  assert(play('2026-12-25')&&!play('2026-12-26')&&play('2026-12-27'));
  const {calendar}=OV_VENUES.find(v=>v.venueId===tour.venueId);
  assert(calendar.closedDates.includes('2027-01-02'));
  assert(!calendar.closedDates.includes('2027-01-03'));
  assert.equal(calendar.through,'2027-01-10');
});
test('only bilingual and bounded entrance instructions can appear against a listing',()=>{
  const listings=events.filter(e=>e.entrance);
  assert(listings.length>=42);
  assert.equal(listings.find(e=>e.id==='spb-sheremetev-fir').entrance[1],'Use the entrance to the South / Gallery Wing. White Hall.');
  for(const invalid of [['Вход'],['',''],['Вход','<hidden>'],['Вход','x'.repeat(201)]]){
    rejectMutation(data=>{data.events.find(e=>e.id==='spb-sheremetev-fir').entrance=invalid;});
  }
});

test('equal Venice walks keep the meeting point and the two document games',()=>{
  const {ovFriendPairs,ovQuizRoute,ovSections}=require('./check_onview');
  const start='venice-rezzonico',a='venice-guggenheim',b='venice-palazzo-grassi';
  const get=(pin,taste='history',budget=15)=>ovFriendPairs('Venice','art',taste,'2026-12-26',budget,pin,true,
    '2026-12-26T11:00',['venice-rubelli']).pairs;
  assert.equal(get(start,'books').length,0);
  const routes=get(start);
  for(const [end,id] of [[a,'venice-drawing-glass'],[b,'venice-two-views']]){
    const pair=routes.find(r=>r.stops.includes(end));
    assert.deepEqual([...pair.stops],[start,end]);
    assert(ovSections(pair.stops)[0]);
    assert.equal(ovQuizRoute(pair.stops).routeId,id);
    assert.equal(get(end).find(r=>r.stops.includes(start)).stops[0],end);
    assert(!get(start,'history',12).some(r=>r.stops.includes(end)));
    assert.equal(get('').find(r=>r.stops.includes(end)&&r.stops.includes(start)).stops[0],start);
  }
});

test('keeping the second exhibition does not turn it into a new meeting point on equal legs',()=>{
  const {ovFriendPairs}=require('./check_onview');
  const a='msk-pushkin-gallery',b='msk-pushkin-museum';
  const {pairs}=ovFriendPairs('Moscow','art','art','2026-12-26',30,b,true,'2026-12-26T12:00',
    ['pushkin-food','pushkin-japonism'],undefined,a);
  assert.deepEqual([...pairs.find(p=>p.stops.includes(a)).stops],[a,b]);
});

test('Kazan adds a route connecting the Hermitage-Kazan Centre to the cathedral',()=>{
  const {OV_WALKS,OV_QUIZZES,OV_FOOT,ovSections,ovQuizRoute}=require('./check_onview');
  const seen=new Set();
  for(const [id,m,t] of [['kzn-symbols', 214, 3]]){
    const {stops}=OV_WALKS.find(r=>r.routeId===id);
    assert.equal(ovQuizRoute(stops).routeId,id);
    const legs=stops.slice(1).map((v,i)=>OV_FOOT[stops[i]][v]);
    assert.equal(ovSections(stops).length,legs.length);
    assert.equal(legs.reduce((v,x)=>v+x[0],0),m);
    assert.equal(legs.reduce((v,x)=>v+x[1],0),t);
    const [a,pair,b]=OV_QUIZZES[id];
    assert(a.routeOnly&&b.routeOnly);
    assert.equal(a.events.length,1);
    assert.equal(b.events.length,1);
    assert.deepEqual([...pair.events],[a.events[0],'kzn-imperial-ball']);
    assert.equal(b.events[0],'kzn-meeting-place');
    for(const q of [a,b,pair])seen.add(q.question[0]);
  }
  assert.equal(seen.size,3);
});

test('Kazan calendars respect late days, closures and the limit of the published schedule',()=>{
  const {OV_VENUES,ovVisitOptions,ovFriendPairs,ovArrivalCheck,ovWalkArrivals}=require('./check_onview');
  const stops=["kzn-hermitage","kzn-annunciation","kzn-sandetsky","kzn-modern","kzn-khazine"];
  const day=n=>'2026-12-'+n;
  for(const site of stops){
    const v=OV_VENUES.find(v=>v.venueId===site);
    assert.equal(ovVisitOptions(site,day(21)).length,0);
    for(let d=14;d<=28;d++){
      const check=(time,expected)=>{
        const row=ovArrivalCheck(v,day(d),time);
        assert.equal(row.status,expected);
        assert(!row.hours?.lastEntry);
      };
      if(d===14||d===28){check('12:00','unknown');continue;}
      if(d===21){check('12:00','venue-closed');continue;}
      const late=site==='kzn-modern'||(['kzn-hermitage','kzn-annunciation'].includes(site)?[18,25]:[17,24]).includes(d);
      check(late?'10:59':'09:59','before-open');
      check(late?'11:00':'10:00','within-hours');
      check(late?'19:59':'17:59','within-hours');
      check(late?'20:00':'18:00','at-close');
      check(late?'20:01':'18:01','after-close');
    }
  }
  for(const d of [20,21,26]){
    const when=day(d)+'T12:00';
    const plan={stops:['kzn-hermitage','kzn-annunciation'],subject:'kzn-nicholas',programmes:['kzn-meeting-place'],when};
    const {pairs}=ovFriendPairs('Kazan','art','history',day(d),15,'',true,when);
    assert.equal(pairs.length===0,d===21);
    const rows=ovWalkArrivals(plan);
    assert.equal(rows.length,2);
    assert(rows.every(r=>r.status===(d===21?'venue-closed':'within-hours')));
    assert(!ovVisitOptions('kzn-hermitage',day(d)).some(e=>e.id==='kzn-imperial-ball'));
  }
});
require('./test_onview_petersburg_art');

test('Yeltsin Centre slots follow each programme and its local date',()=>{
  const {OV_EVENTS,ovVisitOptions,ovInstants}=require('./check_onview');
  const fs=require('node:fs');
  const records=fs.readFileSync(require('node:path').join(__dirname,'../audit/on-view/evidence/yeltsin-controls.csv'),'utf8').trim().split(/\r?\n/).slice(1);
  assert.equal(records.length,64);
  const matched=new Set();
  for(const row of records){
    const id=row.split(',')[0],e=OV_EVENTS.find(x=>x.id===id);
    assert.equal(e.venueId,'ekb-yeltsin');
    matched.add(id);
    const [start,end,utcStart,utcEnd]=row.match(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ?/g);
    const day=start.slice(0,10),slot=start.slice(11,16);
    assert(e.starts[day].includes(slot));
    assert.equal(e.finishes[day][slot].at,end.slice(11,16));
    assert.equal(ovInstants('Yekaterinburg',start.slice(0,16))[0],Date.parse(utcStart+'Z'));
    assert.equal(ovInstants('Yekaterinburg',end.slice(0,16))[0],Date.parse(utcEnd+'Z'));
    assert(ovVisitOptions(e.venueId,day).some(x=>x.id===id));
  }
  assert.equal(matched.size,25);
  const gifts=OV_EVENTS.find(e=>e.id==='ekb-little-gifts');
  assert.equal(gifts.finishes['2027-01-30']['14:00'].at,'15:00');
});
require('./test_onview_early_records');
test('session calendars cannot silently replace complete programme documents',()=>{
  const dated='spb-sheremetev-fir';
  const get=(data,id)=>data.events.find(e=>e.id===id);
  assert(events.find(e=>e.id===dated).fullRecordsByDay);
  rejectMutation(data=>{get(data,'msk-cabaret').fullRecordsByDay=true;});
  rejectMutation(data=>{delete get(data,dated).startUrls['2026-12-27'];});
  rejectMutation(data=>{get(data,dated).startUrls['2026-12-26']=get(data,dated).dateUrl;});
  rejectMutation(data=>{get(data,dated).fullRecordsByDay='true';});
});
require('./test_onview_reverse');
require('./test_onview_petersburg_people');
require('./test_onview_cast');

test('participation and sensory notices use the organiser and do not create sessions',()=>{
  const {OV_EVENTS,ovVisitOptions}=require('./check_onview');
  const txt=require('node:fs').readFileSync(require('node:path').join(__dirname,'../audit/on-view/evidence/programme-conditions.csv'),'utf8').trimEnd();
  const [head,...rows]=txt.split(/\r?\n/);
  const fields=head.split(',');
  assert.equal(rows.length,69);
  let undated=0;
  for(const line of rows){
    const cells=Array.from((line+',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
      m=>m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]);
    assert.equal(cells.length,fields.length);
    const r=Object.fromEntries(fields.map((key,i)=>[key,cells[i]]));
    const e=OV_EVENTS.find(x=>x.id===r.id);
    assert.equal(e.url,r.url);
    assert.equal(e.venueId,r.venueId);
    assert.equal(e.checked,r.checked);
    assert.deepEqual([...e.access],[r.instructionRu,r.instructionEn]);
    assert.match(r.sha256,/^[a-f0-9]{64}$/);
    assert(r.quote1);
    if(e.bySchedule){
      assert(!ovVisitOptions(e.venueId,e.from).some(x=>x.id===e.id));
      undated++;
    }else assert(ovVisitOptions(e.venueId,r.firstChoice).some(x=>x.id===e.id));
  }
  assert.equal(undated,7);
});
require('./test_onview_round');

test('Nizhny Novgorod connects the Arsenal and the embankment',()=>{
  const {OV_WALKS,OV_QUIZZES,OV_FOOT,ovSections,ovQuizRoute}=require('./check_onview');
  const seen=new Set();
  for(const [id,m,t] of [['nn-original', 523, 7]]){
    const {stops}=OV_WALKS.find(r=>r.routeId===id);
    assert.equal(ovQuizRoute(stops).routeId,id);
    const legs=stops.slice(1).map((v,i)=>OV_FOOT[stops[i]][v]);
    assert.equal(ovSections(stops).length,legs.length);
    assert.equal(legs.reduce((v,x)=>v+x[0],0),m);
    assert.equal(legs.reduce((v,x)=>v+x[1],0),t);
    const [a,pair,b]=OV_QUIZZES[id];
    assert(a.routeOnly&&b.routeOnly);
    assert.equal(a.events.length,1);
    assert.equal(b.events.length,1);
    assert.deepEqual([...pair.events],[a.events[0],'nn-tsarskoye-selo']);
    assert.equal(b.events[0],'nn-tsarskoye-selo');
    for(const q of [a,b,pair])seen.add(q.question[0]);
  }
  assert.equal(seen.size,3);
});

test('Nizhny calendars respect late days, closures and the limit of the published schedule',()=>{
  const {OV_VENUES,ovVisitOptions,ovFriendPairs,ovArrivalCheck,ovWalkArrivals}=require('./check_onview');
  const stops=["nn-arsenal","nn-art-west","nn-art-xx"];
  const day=n=>'2026-12-'+n;
  for(const site of stops){
    const v=OV_VENUES.find(v=>v.venueId===site);
    assert.equal(ovVisitOptions(site,day(21)).length,0);
    for(let d=14;d<=28;d++){
      const check=(time,expected)=>{
        const row=ovArrivalCheck(v,day(d),time);
        assert.equal(row.status,expected);
        assert(!row.hours?.lastEntry);
      };
      if(d===14||d===28){check('12:00','unknown');continue;}
      if(d===21){check('12:00','venue-closed');continue;}
      const dayOfWeek=new Date(day(d)).getUTCDay();
      const weekend=dayOfWeek===0||dayOfWeek===6;
      const opening=site==='nn-arsenal'?(weekend?10:12):dayOfWeek===4?12:dayOfWeek===0||dayOfWeek>=5?11:10;
      const closing=site==='nn-arsenal'?20:opening+8;
      check(String(opening-1).padStart(2,'0')+':59','before-open');
      check(opening+':00','within-hours');
      check(closing-1+':59','within-hours');
      check(closing+':00','at-close');
      check(closing+':01','after-close');
    }
  }
  for(const d of [20,21,26]){
    const when=day(d)+'T12:00';
    const plan={stops:['nn-arsenal','nn-art-west'],subject:'nn-leger',programmes:['nn-tsarskoye-selo'],when};
    const {pairs}=ovFriendPairs('Nizhny Novgorod','art','history',day(d),15,'',true,when);
    assert.equal(pairs.length===0,d===21);
    const rows=ovWalkArrivals(plan);
    assert.equal(rows.length,2);
    assert(rows.every(r=>r.status===(d===21?'venue-closed':'within-hours')));
  }
});

test('The Snow Maiden has separate literary, musical and visual evidence',()=>{
  const {OV_ROLE_DECKS,OV_PEOPLE,OV_COLLECTION}=require('./check_onview');
  const {rounds}=OV_ROLE_DECKS.find(d=>d.id==='winter-stage');
  assert.deepEqual(Array.from(rounds,r=>r[3]),['literary-author','composer','designer']);
  assert.deepEqual(Array.from(rounds,r=>r[1]),['alexander-ostrovsky','nikolai-rimsky-korsakov','alexander-benois']);
  const [id,composer,painter]=rounds[1];
  assert.equal(id,'yar-roerich-yarilo');
  const link=person=>OV_PEOPLE.find(x=>x.id===person).links.find(x=>x.workId===id);
  assert.equal(link(composer).url,link(painter).url);
  assert.equal(link(painter).kind,'designer');
  assert.equal(link(composer).kind,'composer');
  assert.match(link(composer).url,/^https:\/\/yarartmuseum\.ru\//);
  assert.match(link(painter).relation[0],/Р-5389/);
  assert(OV_COLLECTION.find(w=>w.id===id));
});
require('./test_onview_hermitage_met');
test('Petersburg winter listings separate a cast, city programme, rink schedule and gallery archive',()=>{
  const {OV_EVENTS,ovVisitOptions,OV_EVENT_QUESTIONS}=require('./check_onview');
  const ids=["spb-rimsky-balakirev","spb-rimsky-festive-walk","spb-rimsky-christmas-angels","spb-dmitriev-chukovsky","spb-italian-community","spb-ice-sound","spb-m2-christmas-tale","spb-m2-aida","spb-m2-dead-souls","spb-m2-butterfly","spb-m2-boris","spb-hall-france","spb-hall-firebird","spb-hall-taurida","spb-hall-brahms","spb-hall-britten","spb-anna-trauma","spb-anna-water","spb-anna-trap","spb-anna-lost-adults","spb-anna-time-of-earth","spb-anna-seventh-heaven","spb-anna-open-storage","spb-anna-surprise","spb-anna-fox-fire","spb-anna-memory"];
  const data=ids.map(id=>OV_EVENTS.find(e=>e.id===id));
  assert.equal(data.filter(e=>e.url.startsWith('https://spbcult.ru/')).length,10);
  assert.equal(data.filter(e=>e.venueId==='spb-anna-nova'&&e.to<'2026-01-01').length,10);
  const sessions=data.flatMap(e=>Object.entries(e.starts||{}).flatMap(([day,times])=>times.map(t=>[e,day,t])));
  assert.equal(sessions.length,24);
  for(const [e,day] of sessions)assert(ovVisitOptions(e.venueId,day).some(row=>row.id===e.id),e.id);
  assert.equal(sessions.filter(([e,day,t])=>e.finishes?.[day]?.[t]?.at==='21:30').length,8);
  assert.equal(OV_EVENT_QUESTIONS.filter(q=>ids.includes(q.events[0])).length,26);
  const tour=data.find(e=>e.id==='spb-dmitriev-chukovsky');
  assert.deepEqual(Object.keys(tour.starts),['2027-01-23','2027-01-30']);
  assert(!ovVisitOptions(tour.venueId,'2027-01-24').some(e=>e.id===tour.id));
});
test('two three-stop walks keep all four directed lines and check each comparison against its last source',()=>{
  const {OV_WALKS,OV_QUIZZES,OV_EVENTS,OV_FOOT,OV_LINK_PATHS,ovSections,ovQuizRoute,ovWalkArrivals}=require('./check_onview');
  const hash=line=>require('node:crypto').createHash('sha256').update(JSON.stringify(line)).digest('hex').slice(0,16);
  const examples=[
    ['msk-labels',['msk-pushkin-museum','msk-bulgakov-arbat','msk-scriabin'],['pushkin-japonism','msk-bulgakov-moscow','msk-sperling'],
      ['f617d643d537e2cc','bae0d7dc0365ca71'],[1530,20]],
    ['spb-last-scene',['spb-sheremetev-palace','spb-samoilov','spb-anna-nova'],['spb-dmitriev','spb-samoilov-visitor','spb-ozymandias'],
      ['a3b1613621999376','a9d816c6bc4a9c8f'],[2021,27]]
  ];
  for(const [id,stops,events,hashes,totals] of examples){
    assert.deepEqual([...OV_WALKS.find(w=>w.routeId===id).stops],stops);
    assert.equal(ovQuizRoute(stops).routeId,id);
    const legs=ovSections(stops);
    assert.deepEqual(Array.from(legs,hash),hashes);
    assert.deepEqual(legs[0].at(-1),legs[1][0]);
    assert.deepEqual([0,1].map(j=>stops.slice(1).reduce((n,b,i)=>n+OV_FOOT[stops[i]][b][j],0)),totals);
    stops.slice(1).forEach((b,i)=>assert(!OV_LINK_PATHS[stops[i]+'.'+b]));
    OV_QUIZZES[id].forEach((q,i)=>{
      assert.deepEqual(Array.from(q.extracts,t=>t[0]),Array.from(q.events));
      assert.equal(q.events.at(-1),events[i]);
      assert.equal(Math.max(...q.events.map(event=>stops.indexOf(OV_EVENTS.find(e=>e.id===event).venueId))),i);
      if(q.events.length===1)assert(q.routeOnly);
    });
    const p={stops,when:'2026-12-27T14:00',subject:events[0],programmes:events.slice(1)};
    const rows=ovWalkArrivals(p);
    assert.deepEqual(Array.from(rows,r=>r.status),['within-hours',id==='msk-labels'?'within-hours':'before-start','within-hours']);
    assert.equal(rows[2].minutes,totals[1]);
    if(id==='spb-last-scene'){
      assert.deepEqual(Array.from(rows[1].starts),['17:00']);
      assert.equal(ovWalkArrivals({...p,when:'2026-12-26T14:00'})[1].status,'unconfirmed');
    }
  }
});

test('walk excerpts follow the event and are backed by a dated quotation',()=>{
  const {OV_QUIZZES,OV_EVENTS,validateWalks}=require('./check_onview');
  const text=require('node:fs').readFileSync(require('node:path').join(__dirname,'../audit/on-view/evidence/walk-extracts.csv'),'utf8');
  let count=0;
  for(const [id,qs] of Object.entries(OV_QUIZZES)){
    for(const [i,q] of qs.entries())for(const [event,quote,en]of q.extracts||[]){
      const row=OV_EVENTS.find(e=>e.id===event);
      const line=text.split('\n').find(x=>x.startsWith([id,i+1,event,row.url,row.checked].join(',')+','));
      assert(line&&line.includes(quote.replaceAll('"','""'))&&line.includes(en.replaceAll('"','""')));
      count++;
    }
  }
  assert(count>=23);
  assert.equal(count,text.trimEnd().split('\n').length-1);
  for(const bad of [[],[['fake','цитата','source']],[['nn-leger','цитата','']],[['nn-leger','<br>','line']]]){
    const edit=structuredClone(OV_QUIZZES);
    edit['nn-original'][0].extracts=bad;
    assert.throws(()=>validateWalks(undefined,undefined,undefined,edit),/extracts/);
  }
});
test('Kazan school bookings and Yekaterinburg admission terms follow their source without creating a session',()=>{
  const {OV_EVENTS,ovVisitOptions}=require('./check_onview');
  const records=require('node:fs').readFileSync(require('node:path').join(__dirname,'../audit/on-view/evidence/kazan-ekaterinburg-conditions.csv'),'utf8').trim().split(/\r?\n/);
  assert.equal(records.length,26);
  for(const line of records.slice(1)){
    const [id,venue,,date,url,sha,ru,en,proof]=Array.from((line+',').matchAll(/("(?:[^"]|"")*"|[^",]*),/g),
      m=>m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]);
    const e=OV_EVENTS.find(e=>e.id===id);
    assert.deepEqual([e.venueId,e.checked,e.url,...e.access],[venue,date,url,ru,en]);
    assert.match(sha,/^[0-9a-f]{64}$/);assert(proof);
    if(id==='kzn-imperial-ball'){
      assert.match(ru,/25 до 35/);assert(e.bySchedule);
      assert(!ovVisitOptions(venue,'2026-12-26').some(other=>other.id===id));
    }else assert.equal(e.venueId,'ekb-yeltsin');
  }
});
require('./test_onview_met_open');
require('./test_onview_preview_labels');
require('./test_onview_russian_folio');
require('./test_onview_studios');
require('./test_onview_dated_access');
require('./test_onview_music_poster');
require('./test_onview_markers');
require('./test_onview_duets');
