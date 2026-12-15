'use strict';
// One copy of the records, shared with the page and the negative tests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = ['data_onview.js','data_onview_museums.js','data_onview_walks.js','data_onview_foot.js','data_onview_people.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
const { ON_VIEW, ON_VIEW_PILOT, ON_VIEW_PLACES, OV_VENUES, OV_COLLECTION_OWNERS, OV_COLLECTION, OV_EVENTS, OV_ARCHIVE_HOSTS, OV_ARCHIVE_LOANS, OV_PEOPLE, OV_TIME_ZONES, ovVenueDay, ovDimensions, ovStatusAt, ovICalLine,ovInstants,ovWalkArrivals,ovArrivalCheck,ovFriendPairs,ovSections,ovQuizRoute,ovConnection,ovReachable,OV_ROLE_DECKS,ovVisitOptions,OV_PATHS,OV_LINK_PATHS,OV_EVENT_QUESTIONS,OV_QUIZZES, OV_LENSES, OV_WALKS, OV_FOOT } = vm.runInNewContext(source + '\n;({ON_VIEW, ON_VIEW_PILOT, ON_VIEW_PLACES, OV_VENUES, OV_COLLECTION_OWNERS, OV_COLLECTION, OV_EVENTS, OV_ARCHIVE_HOSTS, OV_ARCHIVE_LOANS, OV_PEOPLE, OV_TIME_ZONES, ovVenueDay, ovDimensions, ovStatusAt,ovICalLine,ovInstants,ovWalkArrivals,ovArrivalCheck,ovFriendPairs,ovSections,ovQuizRoute,ovConnection,ovReachable,OV_ROLE_DECKS,ovVisitOptions,OV_PATHS,OV_LINK_PATHS,OV_EVENT_QUESTIONS,OV_QUIZZES,OV_LENSES,OV_WALKS,OV_FOOT})',{TextEncoder});

const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0,10) === s;
function link(url,venue=false) {
  assert(nonempty(url) && /^https:\/\/[^\s<>"]+$/.test(url), 'missing or invalid source URL');
  const u = new URL(url);
  assert(!u.username && !u.password && (u.pathname !== '/' || venue===true || u.hostname==='morozov.pushkinmuseum.art'), 'direct source required');
  return u.hostname.replace(/^www\./, '');
}
const saleHosts = new Map([
  ['Christie’s','christies.com'],['Sotheby’s','sothebys.com'],['Phillips','phillips.com'],
  ['Ketterer Kunst','kettererkunst.de'],['Dorotheum','dorotheum.com']
]);
function checkCity(name, places){
  const place=places[name];
  assert(place && nonempty(place.ru) && Array.isArray(place.ll) && place.ll.length === 2
    && place.ll.every(Number.isFinite) && Math.abs(place.ll[0])<=180 && Math.abs(place.ll[1])<=90,
    'missing or invalid coordinates for '+name);
}
function checkImage(img){
  assert(nonempty(img.credit) && ['CC0','CC BY 2.0','CC BY 4.0','CC BY-SA 3.0','CC BY-SA 4.0','Public Domain','NoC-CR 1.0'].includes(img.license),
    'missing credit or unsupported image licence');
  [img.url,img.rights,img.licenseUrl].forEach(link);
  assert(nonempty(img.file) && /^[a-z0-9-]+\.(jpg|png|webp)$/.test(img.file),'invalid preview path');
  const file=path.join(__dirname,'../docs/img/onview',img.file);
  assert(fs.existsSync(file) && fs.statSync(file).size>1000,'missing image '+img.file);
  if(img.caption)assert(Array.isArray(img.caption) && img.caption.length===2 && img.caption.every(nonempty),'image caption');
}
function validate(records, places=ON_VIEW_PLACES) {
  const ids = new Set(), sales = new Set(), lots = new Set();
  for (const work of records) {
    const {id, sale, show, checked, hammerId} = work;
    assert(nonempty(id) && /^[a-z0-9-]+$/.test(id) && !ids.has(id), 'missing or duplicate ID');
    ids.add(id);
    assert(!('status' in work), id+' status must be derived from the evidence');
    assert([work.artist,work.artistRu,work.title,work.year,work.size].every(nonempty), id+' identity');
    const shape=ovDimensions(work.size);
    assert(shape && shape.ratio>=0.03 && shape.ratio<=30, id+' invalid dimensions or proportions');
    if(work.image)checkImage(work.image);
    for (const pair of [work.medium, work.note, ...(work.location ? [work.location] : [])]) {
      assert(Array.isArray(pair) && pair.length === 2 && pair.every(nonempty), id+' bilingual evidence');
    }
    assert(isDay(checked) && checked<=new Date().toISOString().slice(0,10), id+' check date');
    assert(sale && [sale.house,sale.city,sale.lot].every(nonempty), id+' sale');
    assert(isDay(sale.date) && sale.date <= checked, id+' sale date');
    assert(Number.isSafeInteger(sale.price) && sale.price > 0 && /^[A-Z]{3}$/.test(sale.currency), id+' price');
    checkCity(sale.city,places);
    const house = link(sale.url);
    assert(saleHosts.get(sale.house)===house,id+' incorrect auction source');
    if (sale.extraUrl !== undefined) link(sale.extraUrl);
    if(sale.previousLot!==undefined||sale.priceUrl!==undefined){
      const p=sale.previousLot;
      assert(sale.priceUrl&&sale.priceUrl!==sale.url&&sale.priceUrl!==sale.extraUrl&&link(sale.priceUrl)===house,id+' price source');
      assert(p&&sale.extraUrl&&sale.extraUrl!==sale.url&&saleHosts.get(p.house)===link(sale.extraUrl)
        &&isDay(p.date)&&p.date<sale.date&&nonempty(p.lot),id+' previous lot');
    }
    if(sale.venueId!==undefined||sale.venueUrl!==undefined){
      const building=OV_VENUES.find(v=>v.venueId===sale.venueId);
      assert(building&&building.city===sale.city&&link(building.url)===house&&Object.keys(OV_FOOT[building.venueId]||{}).length,id+' auction building');
      assert(link(sale.venueUrl)===house&&sale.venueUrl!==building.url&&sale.venueUrl!==sale.url,id+' auction address document');
    }
    if (work.comparisonUrl !== undefined) link(work.comparisonUrl);
    const key = [sale.house,sale.city,sale.date,sale.lot].join('/');
    assert(!sales.has(key), id+' duplicate lot');
    sales.add(key);
    if (hammerId || !work.pilot) {
      assert(nonempty(hammerId) && !lots.has(hammerId), id+' missing or duplicate Hammer ID');
      lots.add(hammerId);
    }
    if (show === null) {
      assert(nonempty(work.comparisonUrl),id+' missing comparison or search record');
      continue;
    }
    assert(show && [show.title,show.venue,show.city].every(nonempty), id+' exhibition record');
    assert(!('status' in show), id+' manual exhibition status');
    checkCity(show.city,places);
    if(show.venueId!==undefined||show.venueUrl!==undefined){
      assert(nonempty(show.venueUrl)&&[show.url,show.extraUrl].includes(show.venueUrl),id+' unknown venue document');
      const building=OV_VENUES.find(v=>v.venueId===show.venueId);
      assert(building&&building.city===show.city&&Object.keys(OV_FOOT[building.venueId]||{}).length,id+' exhibition building');
      assert(show.permanent?building.name[1]===show.venue:OV_EVENTS.some(e=>e.venueId===show.venueId&&
        e.from===show.from&&e.to===show.to&&e.workIds.includes(id)&&[show.url,show.extraUrl].includes(e.url)),id+' display address document');
    }
    const organiser = link(show.url);
    assert(![...saleHosts.values()].includes(organiser),id+' use an institutional source for the display');
    assert(organiser !== house && !organiser.endsWith('.'+house), id+' independent organiser required');
    if (show.extraUrl !== undefined) link(show.extraUrl);
    assert(!('galleryAsOf' in show),id+' dated gallery snapshots require a museum record');
    if (show.permanent === true) {
      assert(show.from === undefined && show.to === undefined, id+' permanent display with dates');
    } else {
      assert(!show.permanent && isDay(show.from) && isDay(show.to)
        && sale.date < show.from && show.from <= show.to, id+' exhibition dates');
    }
  }
}

// Only institutions and their publishing partners can substantiate a museum entry.
// The Met publishes its digitised exhibition catalogues on this Sanity project.
const museumHosts = new Set(('yarartmuseum.ru newestmuseum.ru my.tretyakov.ru tretyakovgallery.ru pushkinmuseum.art '+
  'collection.pushkinmuseum.art morozov.pushkinmuseum.art rusmuseum.ru rusmuseumvrm.ru '+
  'fondationlouisvuitton.fr presse.fondationlouisvuitton.fr erarta.com rusimp.su garagemca.org ges-2.org izo-museum.ru tate.org.uk carnavalet.paris.fr petitpalais.paris.fr metmuseum.org isaw.nyu.edu moma.org cdn.sanity.io').split(' '));
const programmeHosts=new Set([...museumHosts,...('museecognacqjay.paris.fr maisonsvictorhugo.paris.fr tula.shm.ru oktavaklaster.ru tuldramteatr.ru soane.org dickensmuseum.com foundlingmuseum.org.uk bl.uk events.bl.uk wellcomecollection.org '+
  'permtuz.ru museumperm.ru permartmuseum.ru pinaultcollection.com gallerieaccademia.it guggenheim-venice.it carezzonico.visitmuve.it jardindacclimatation.fr tate.org.uk tinguely.ch tnm.jp chelopera.ru chelmusart.ru christies.com cosmoscow.com ekaterina-foundation.ru '+
  'arsenal-museum.art artmuseumnn.ru drama.nnov.ru kazan-kremlin.ru kazan-opera.ru yeltsin.ru uralopera.ru sgaf.ru i-z-o.art '+
  'nsartmuseum.ru novat.ru youmuseum.ru erzia-museum.ru muzteatr-saransk.ru mrkm.ru '+
  'data.cityofnewyork.us annanova-gallery.ru akhmatova.spb.ru mosconcert.moscow nebesnyymost.ru brodsky.online spbcult.ru bdt.spb.ru benois.theatre.ru bulgakovmuseum.ru centrezotov.ru dom.radio dombulgakova.ru electrotheatre.ru fomenki.ru '+
  'meloman.ru mikhailovsky.ru muar.ru musicaeterna.org mxat.ru mythgallery.art newhollandsp.ru pro-peredelkino.org '+
  'scriabinmuseum.ru sevcableport.ru theatremuseum.ru theatreofnations.ru voznesenskycenter.ru zaryadyehall.ru '+
  'ges-2.org gisich.com hermitageday.ru kunstmuseumbasel.ch labiennale.org mamm.art manege.spb.ru metmuseum.org '+
  'nmwa.go.jp ovcharenko.art popoffart.com royalacademy.org.uk sovcom.ru ton-center.ru triumph.gallery visit-petersburg.ru').split(' ')]);
function institutional(url,hosts=museumHosts,venue=false){
  const host=link(url,venue);
  assert(hosts.has(host),'unverified institution '+host);
  if(host==='cdn.sanity.io')assert(/^\/files\/cctd4ker\/production\/[a-f\d]+\.pdf$/.test(new URL(url).pathname),'unknown publication');
}
// The Met published the 1988 Hermitage loans as one scanned catalogue.
// Each inventory number must resolve to its own page, with dates on PDF page 5.
const hermitageMetPages={
  429:101,430:104,484:115,486:120,492:121,502:129,503:130,534:105,
  545:111,612:135,616:113,737:83,744:74,752:79,806:43,817:67,
  828:38,881:32,907:63,939:86,942:90,1021:93,1051:52,2822:56,
  2913:91,3654:137,3783:29,4612:47,5187:97,5599:35,8306:57,8523:39,
  548:109,919:59,934:87,982:46,6802:27
};
const hermitageMetPDF='https://cdn.sanity.io/files/cctd4ker/production/491977ded92dd72a2bc5f620b8142ef107627ee6.pdf#page=';
function hermitageMetEntry(id,m,x,events){
  if(m.institutionId!=='hermitage'||!Object.hasOwn(hermitageMetPages,m.inventory))return false;
  const page=hermitageMetPDF+hermitageMetPages[m.inventory];
  return m.url===page&&x?.url===page&&x.extraUrl===hermitageMetPDF+'5'&&
    x.venueId==='new-york-met-fifth-avenue'&&x.title==='Dutch and Flemish Paintings from the Hermitage'&&
    x.from==='1988-03-26'&&x.to==='1988-06-05'&&events.some(e=>
      e.id==='hermitage-dutch-flemish-met-1988'&&e.category==='exhibition'&&e.venueId===x.venueId&&
      e.from===x.from&&e.to===x.to&&e.url===x.extraUrl&&e.workIds.includes(id));
}
function validateMuseums(works,events,venues,places=ON_VIEW_PLACES){
  const ids=new Set(ON_VIEW.map(w=>w.id)), buildings=new Map(),sources=new Set(),objects=new Set(),lots=new Set();
  const unique=(set,key,msg)=>{assert(!set.has(key),'duplicate '+msg+' '+key);set.add(key);};
  const bilingual=(pair,id)=>assert(Array.isArray(pair)&&pair.length===2&&pair.every(nonempty),id+' bilingual text');
  function identity(o){
    assert(nonempty(o.id)&&/^[a-z0-9-]+$/.test(o.id),'invalid ID');
    unique(ids,o.id,'ID');
    assert(isDay(o.checked)&&o.checked<=new Date().toISOString().slice(0,10),o.id+' check date');
    assert(!('status' in o),o.id+' status must be derived');
  }
  function dates(o,id){
    assert(isDay(o.from)&&isDay(o.to)&&o.from<=o.to,id+' invalid date range');
  }
  function calendar(schedule,key){
    const {checked,through,closedDates,exceptions,url}=schedule;
    assert(isDay(checked)&&isDay(through)&&checked<=new Date().toISOString().slice(0,10)&&through>=checked,key+' schedule window');
    assert(Array.isArray(closedDates)&&(closedDates.length||schedule.hours?.length)&&closedDates.every((day,i)=>
      isDay(day)&&day>=checked&&day<=through&&(!i||day>closedDates[i-1])),key+' closure dates');
    if(url!==undefined)institutional(url,programmeHosts);
    if(schedule.hours!==undefined){
      const time=s=>typeof s==='string'&&/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(s);
      const ranges=schedule.hours;
      assert(url&&Array.isArray(ranges)&&ranges.length,key+' hours require a source');
      for(const [i,r] of ranges.entries()){
        dates(r,key);
        assert(r.from>=checked&&r.to<=through&&(!i||ranges[i-1].to<r.from),key+' hours window');
        assert(time(r.open)&&time(r.close)&&r.open<r.close,key+' inconsistent hours');
        if(r.lastEntry!==undefined)assert(time(r.lastEntry)&&r.open<=r.lastEntry&&r.lastEntry<=r.close,key+' last entry');
      }
    }
    if(schedule.dateSources!==undefined){
      const docs=schedule.dateSources;
      assert(docs&&typeof docs==='object'&&!Array.isArray(docs)&&Object.keys(docs).length,key+' sources by day');
      for(const [on,link] of Object.entries(docs)){
        assert(isDay(on)&&on>=checked&&on<=through&&(closedDates.includes(on)||
          schedule.hours?.some(r=>r.from<=on&&on<=r.to)),key+' no schedule for source date');
        // The December closure is published as a status banner on the
        // museum homepage, preserved with its exact text and SHA in the register.
        const notice=key==='msk-bulgakov-flat'&&on>='2026-12-15'&&on<='2026-12-21'&&
          closedDates.includes(on)&&link==='https://bulgakovmuseum.ru/';
        institutional(link,programmeHosts,notice);
      }
    }
    if(exceptions!==undefined){
      assert(Array.isArray(exceptions)&&new Set(exceptions.map(x=>x.day)).size===exceptions.length,key+' duplicate exceptions');
      for(const entry of exceptions){
        assert(closedDates.includes(entry.day),key+' exception outside closure');
        institutional(entry.url,programmeHosts);
        bilingual(entry.note,key);
      }
    }
  }
  for(const v of venues){
    const key=v.venueId;
    assert(nonempty(key)&&/^[a-z0-9-]+$/.test(key)&&!buildings.has(key),'invalid or duplicate venue ID');
    if(v.lensIds!==undefined)assert(Array.isArray(v.lensIds)&&v.lensIds.length&&new Set(v.lensIds).size===v.lensIds.length
      &&v.lensIds.every(id=>OV_LENSES.some(l=>l.lensId===id)),key+' invalid venue lens');
    checkCity(v.city,places);
    assert(OV_TIME_ZONES[v.city]&&isDay(ovVenueDay(v.city,new Date())),key+' invalid local time zone');
    const [lon,lat]=places[v.city].ll;
    assert(Number.isFinite(v.lon)&&Number.isFinite(v.lat)&&Math.abs(v.lat)<=90&&Math.abs(v.lon)<=180
      &&Math.hypot((v.lon-lon)*Math.cos(lat*Math.PI/180),v.lat-lat)<.55,key+' invalid building coordinates');
    if(v.calendar!==undefined)calendar(v.calendar,key);
    if(v.outdoorStop!==undefined)bilingual(v.outdoorStop,key);
    bilingual(v.name,key);bilingual(v.address,key);institutional(v.url,programmeHosts,true);
    buildings.set(key,v);
  }
  for(const w of works){
    const {id,collection:m,show:x}=w;
    identity(w);
    assert(!w.sale&&!w.hammerId&&!w.pilot&&m,id+' museum record');
    if('institutionId' in m){
      assert(!('venueId' in m)&&typeof m.institutionId==='string'&&Object.hasOwn(OV_COLLECTION_OWNERS,m.institutionId),id+' owner scope');
      const owner=OV_COLLECTION_OWNERS[m.institutionId];
      bilingual(owner.name,id);checkCity(owner.city,places);institutional(owner.url,museumHosts,true);
      const theme=OV_WALKS.find(r=>r.routeId===owner.routeId);
      assert(theme&&theme.stops.every(key=>buildings.get(key)?.city===owner.city),id+' local collection walk');
      assert(nonempty(m.inventory)&&(link(m.url)===owner.catalogueHost||hermitageMetEntry(id,m,x,events)),
        id+' collection owner evidence');
      assert(x===null||x?.venueId&&buildings.has(x.venueId)&&!x.permanent&&!x.galleryAsOf,id+' venue evidence missing');
    }else assert(buildings.has(m.venueId),id+' collection venue');
    assert([w.artist,w.artistRu,w.year,w.title,w.titleRu].every(nonempty),id+' identity');
    [w.medium,w.note,m.provenance].forEach(pair=>bilingual(pair,id));
    if(w.image)checkImage(w.image);
    const shape=ovDimensions(w.size);
    assert(shape&&shape.ratio>=.03&&shape.ratio<=30&&Number.isFinite(shape.ratio),id+' invalid proportions');
    if(w.sizeScope!==undefined)assert(w.sizeScope==='sight'&&shape.panels===1&&!shape.depth,id+' measurement type');
    if(w.sizeEvidence!==undefined)assert(shape.panels===1&&(
      (w.sizeEvidence==='unit-unprinted'&&!shape.depth)||
      (w.sizeEvidence==='axes-unlabelled'&&shape.depth&&!w.sizeScope)),id+' measurement evidence');
    // Only this documented pair may share the four identity fields.
    // Catalogue and exhibition label must independently identify each sheet.
    const sheet=id==='ru-roerich-kiss'?'1979':id==='ru-roerich-kiss-1982'?'1982':'';
    const signature=[w.artist,w.title,w.year,w.size].join('|').toLowerCase();
    if(sheet){
      const base='https://rusmuseumvrm.ru/data/';
      assert(signature==='nicholas roerich|kiss to the earth|1912|62 × 94 cm'&&
        w.titleRu==='Поцелуй Земле'&&w.medium[0]==='Картон, темпера'&&m.inventory==='Ж-'+sheet&&
        m.url===base+'collections/painting/19_20/rerih_n._k._poceluy_zemle._1912._zh-'+sheet+'/index.php'&&
        x?.extraUrl===base+'vtours/roerich/items/zh-'+sheet+'/index.php'&&
        events.some(e=>e.id==='rm-roerich-2020'&&e.url===x.url&&e.workIds.includes(id)&&e.scalePair?.includes(id)),id+' sheet evidence');
    }
    unique(objects,signature+(sheet==='1982'?'|Ж-1982':''),'object');
    if(m.catalogueWing!==undefined){
      bilingual(m.catalogueWing,id);
      assert(m.institutionId==='rusmuseum'&&!m.venueId&&m.catalogueWing[0]==='Флигель Росси'&&m.catalogueWing[1]==='Rossi Wing',id+' unverified wing');
    }
    if(m.inventory!==undefined){
      assert(nonempty(m.inventory),id+' inventory');
      const issuer=m.venueId?.startsWith('msk-tretyakov-')?'tretyakov':
        m.venueId?.startsWith('msk-pushkin-')?'pushkin':
        m.venueId?.startsWith('spb-rusmuseum-')?'rusmuseum':m.institutionId||m.venueId;
      unique(objects,issuer+'/'+m.inventory,'inventory');
    }
    if(w.comparisonUrl!==undefined)institutional(w.comparisonUrl);
    if(m.institutionId==='yarartmuseum'||m.venueId?.startsWith('yar-')){
      const mark='#:~:text=';
      const compact=s=>s.replace(/[«».\s]/g,'');
      const [catalogue,fragment]=m.url.split(mark);
      assert(/^https:\/\/yarartmuseum\.ru\/about\/collections\/[\w-]+\/$/.test(catalogue)&&fragment&&
        compact(decodeURIComponent(fragment))===compact(w.titleRu),id+' Yaroslavl object caption');
    }
    institutional(m.url);
    unique(sources,m.url,'catalogue entry');
    if(m.extraUrl!==undefined)link(m.extraUrl);
    if(m.historicSale){
      const s=m.historicSale;
      checkCity(s.city,places);
      bilingual(s.label,id);link(s.url);
      assert(isDay(s.date)&&s.date<=w.checked&&nonempty(s.lot)&&!('price' in s),id+' historic lot');
      unique(lots,[s.city,s.date,s.label[0],s.lot].join('/'),'historical sale');
    }
    for(const [eventId,document] of Object.entries(w.eventSources||{})){
      const event=events.find(e=>e.id===eventId);
      assert(event?.category==='exhibition'&&event.workIds.includes(w.id),id+' unrelated exhibition source');
      institutional(document);
      assert(document!==event.url,id+' exhibition detail must add evidence');
    }
    if(w.checkAccess)assert(x?.permanent&&events.some(e=>e.id===w.checkAccess&&e.venueId===x.venueId),id+' room access exception');
    if(x===null)continue;
    assert(x&&nonempty(x.title)&&nonempty(x.venue)&&!('status' in x),id+' display');
    assert(buildings.has(x.venueId)&&buildings.get(x.venueId).city===x.city,id+' display venue');
    institutional(x.url);
    if(x.extraUrl!==undefined)link(x.extraUrl);
    if('galleryAsOf' in x){
      assert(isDay(x.galleryAsOf)&&x.galleryAsOf===w.checked&&!('permanent' in x)&&!('from' in x)&&!('to' in x)
        &&x.venueId===m.venueId&&x.url===m.url&&nonempty(x.titleRu),id+' invalid dated gallery listing');
    }else if(x.permanent===true)assert(x.from===undefined&&x.to===undefined,id+' permanent display with dates');
    else{
      assert(!x.permanent,id+' permanent flag');
      dates(x,id);
      if(m.historicSale)assert(m.historicSale.date<x.from,id+' historic sale after display');
    }
  }
  const catalogue=new Set(ids),programmes=new Set();
  const momaRegister='https://raw.githubusercontent.com/MuseumofModernArt/exhibitions/master/MoMAExhibitions1929to1989.csv';
  for(const e of events){
    identity(e);
    assert(buildings.has(e.venueId),e.id+' event venue');
    assert(!['lat','lon','address','city'].some(k=>k in e),e.id+' use the venue address');
    assert(['exhibition','premiere','date','lecture','auction','performance','concert','tour','workshop'].includes(e.category),e.id+' event category');
    bilingual(e.title,e.id);dates(e,e.id);
    if(e.scalePair!==undefined){
      assert(e.category==='exhibition'&&Array.isArray(e.scalePair)&&e.scalePair.length===2&&
        new Set(e.scalePair).size===2&&e.scalePair.every(id=>{
          const w=works.find(item=>item.id===id),shape=w&&ovDimensions(w.size);
          return e.workIds.includes(id)&&shape?.panels===1&&!shape.depth;
        }),e.id+' invalid scale pair');
    }
    if(e.calendar!==undefined){
      calendar(e.calendar,e.id);
      assert(e.category==='exhibition'&&!e.bySchedule&&!e.sessionDates&&e.calendar.url&&
        !e.calendar.exceptions&&!e.calendar.hours&&e.from<e.to&&e.calendar.closedDates.every(d=>d>=e.from&&d<=e.to),e.id+' invalid exhibition schedule');
    }
    if(e.bySchedule!==undefined)assert(e.bySchedule===true&&!e.sessionDates,e.id+' schedule');
    if(e.sessionDates!==undefined){
      const days=e.sessionDates;
      assert(Array.isArray(days)&&days.length>=2&&days[0]===e.from&&days.at(-1)===e.to&&days.every((d,i)=>isDay(d)&&(!i||d>days[i-1])),e.id+' session dates');
    }
    if(e.fullRecordsByDay!==undefined){
      const urls=Object.values(e.startUrls||{});
      assert(e.fullRecordsByDay===true&&e.starts&&e.dateUrl&&urls.includes(e.url)&&
        urls.includes(e.dateUrl)&&new Set(urls).size===urls.length&&urls.length>1&&
        Object.keys(e.starts).every(day=>e.startUrls?.[day]),e.id+' missing dated programme');
    }
    if(e.starts!==undefined||e.startUrls!==undefined||e.finishes!==undefined||e.cast!==undefined){
      const starts=e.starts;
      assert(starts&&typeof starts==='object'&&!Array.isArray(starts)&&!e.bySchedule&&
        !e.sourceKind&&starts[e.from]&&(!e.sessionDates||e.sessionDates.every(day=>starts[day])),e.id+' start dates');
      for(const [day,times] of Object.entries(starts)){
        assert(isDay(day)&&e.from<=day&&day<=e.to&&(!e.sessionDates||e.sessionDates.includes(day))&&
          Array.isArray(times)&&times.length&&times.every((time,i)=>typeof time==='string'&&
          /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)&&(!i||times[i-1]<time)&&
          ovInstants(buildings.get(e.venueId).city,day+'T'+time).length===1),e.id+' invalid local session');
      }
      if(e.finishes!==undefined){
        const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length;
        const city=buildings.get(e.venueId).city;
        assert(dict(e.finishes),e.id+' finish dates');
        for(const [day,items] of Object.entries(e.finishes)){
          assert(isDay(day)&&starts[day]&&dict(items),e.id+' unknown finish date');
          for(const [start,entry] of Object.entries(items)){
            assert(starts[day].includes(start)&&dict(entry)&&typeof entry.at==='string'&&
              /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(entry.at),e.id+' invalid session finish');
            const endDay=entry.day===undefined?day:entry.day;
            assert(entry.day===undefined?entry.at>start:isDay(endDay)&&endDay<=e.to&&
              Date.parse(endDay)-Date.parse(day)===86400000,e.id+' invalid overnight date');
            const end=ovInstants(city,endDay+'T'+entry.at);
            assert(end.length===1&&end[0]>ovInstants(city,day+'T'+start)[0],e.id+' invalid end instant');
            institutional(entry.url,programmeHosts);
            assert([e.url,e.dateUrl].some(url=>url&&new URL(url).origin===new URL(entry.url).origin),e.id+' finish source mismatch');
          }
        }
      }
      if(e.cast!==undefined){
        const keyed=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&
          Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
        const days=Object.keys(starts);
        assert(keyed(e.cast,days)&&keyed(e.startUrls,days),e.id+' cast dates and sources');
        for(const day of days){
          assert(keyed(e.cast[day],starts[day]),e.id+' cast times');
          for(const at of starts[day])bilingual(e.cast[day][at],e.id+' cast');
        }
      }
      if(e.startUrls!==undefined){
        const urls=e.startUrls;
        assert(urls&&typeof urls==='object'&&!Array.isArray(urls)&&Object.keys(urls).length,e.id+' start sources');
        for(const [day,url] of Object.entries(urls)){
          // A theatre may publish a different calendar every month. The detail
          // article remains the source for the production, never for other casts.
          const base='https://mikhailovsky.ru/afisha/performances/';
          const calendar=e.cast&&e.venueId==='spb-mikhailovsky'&&e.url.startsWith(base+'detail/')&&
            (url===base+day.slice(0,4)+'/'+Number(day.slice(5,7))+'/'||
              url===base&&day.slice(0,7)===e.checked.slice(0,7));
          assert(isDay(day)&&starts[day]&&(calendar||!e.cast&&(url===e.dateUrl||url===e.url)),e.id+' start source not linked');
          institutional(url,programmeHosts);
        }
      }
    }
    institutional(e.url,programmeHosts);
    if(e.sourceKind!==undefined){
      assert(e.sourceKind==='exhibitionHistory'&&e.category==='exhibition'&&e.workIds.length
        &&e.workIds.some(id=>works.find(w=>w.id===id)?.collection.url===e.url),e.id+' exhibition history');
      for(const id of e.workIds){
        const w=works.find(w=>w.id===id);
        const direct=w?.show?.from===e.from&&w.show?.to===e.to&&w.show?.venueId===e.venueId
          &&w.collection.url===w.show.url;
        const loan=e.venueId==='new-york-moma'&&e.dateUrl===momaRegister;
        const dossier=w?.eventSources?.[e.id]===w?.collection.url&&(w?.collection.venueId===e.venueId||loan);
        // The catalogue record used as the event source is also proof
        // for that exact object. Other objects require their own records.
        const primary=w?.collection.venueId===e.venueId&&w?.collection.url===e.url;
        assert(w&&(primary||direct||dossier),e.id+' work exhibition history');
      }
    }
    if(e.id.startsWith('exhibition-')){
      const ref=ON_VIEW.find(w=>w.id===e.id.slice(11));
      assert(ref?.show&&e.category==='exhibition'&&e.workIds.length===1&&e.workIds[0]===ref.id&&
        ref.show.city===buildings.get(e.venueId).city&&ref.show.url===e.url&&ref.show.from===e.from&&ref.show.to===e.to,
        e.id+' Hammer exhibition mismatch');
    }
    if(e.scheduleEntry!==undefined){
      assert(e.dateUrl&&['ru','en'].includes(e.scheduleEntry.lang)&&nonempty(e.scheduleEntry.text)&&
        e.scheduleEntry.text.length<=250&&e.scheduleEntry.text.includes(e.from.slice(0,4)),e.id+' dated schedule evidence');
    }
    if(e.dateUrl!==undefined){
      // The secondary schedule can rotate on these organisers' homepages.
      // A separate, direct event page is mandatory even in these cases.
      const playbill=e.venueId==='srn-opera'&&e.dateUrl==='https://muzteatr-saransk.ru/'||
        !!e.scheduleEntry&&(
          e.id==='london-soane-spotlight'&&e.venueId==='london-soane'&&e.dateUrl==='https://www.soane.org/'&&e.from==='2027-01-29'&&e.to===e.from||
          e.id==='london-norman-england'&&e.venueId==='london-british-library'&&e.dateUrl==='https://events.bl.uk/'&&e.from==='2027-10-01'&&e.to==='2028-02-27');
      if(e.venueId==='new-york-moma'&&e.dateUrl===momaRegister){
        assert(e.id==='moma-1973-theatre'&&e.from==='1973-11-19'&&e.to==='1974-01-13','MoMA register 1048');
      }else institutional(e.dateUrl,programmeHosts,playbill);
      assert(e.dateUrl!==e.url,e.id+' duplicate date URL');
    }
    unique(programmes,[e.venueId,e.from,e.title[0]].join('|'),'event');
    assert(Array.isArray(e.description)&&e.description.length===2,e.id+' two paragraphs');
    e.description.forEach(p=>bilingual(p,e.id));
    if(e.access!==undefined){
      bilingual(e.access,e.id+' access conditions');
      assert(!e.sourceKind&&e.access.every(line=>line.length<=240&&!/[<>\r\n]/.test(line)),
        e.id+' invalid access conditions');
    }
    if(e.datedAccess!==undefined){
      const {days,text}=e.datedAccess||{};
      bilingual(text,e.id+' dated access');
      const venue=buildings.get(e.venueId);
      assert(!e.bySchedule&&!e.sourceKind&&text.every(line=>line.length<=240&&!/[<>\r\n]/.test(line))&&
        Array.isArray(days)&&days.length&&days.every((d,i)=>isDay(d)&&d>=e.from&&d<=e.to&&
          (!i||days[i-1]<d)&&(!e.sessionDates||e.sessionDates.includes(d))&&(!e.starts||e.starts[d])&&
          !e.calendar?.closedDates.includes(d)&&!(e.category==='exhibition'&&!e.sessionDates&&e.from<e.to&&
            venue.calendar?.closedDates.includes(d))),e.id+' invalid dated access');
    }
    if(e.entrance!==undefined){
      bilingual(e.entrance,e.id+' programme entrance');
      assert(!e.bySchedule&&e.sourceKind!=='exhibitionHistory'&&e.entrance.every(line=>
        line.length<=200&&!/[<>\r\n]/.test(line)),e.id+' invalid programme entrance');
    }
    assert(e.description[0].every((p,i)=>p!==e.description[1][i]),e.id+' duplicate paragraph');
    assert(Array.isArray(e.workIds)&&e.workIds.every(id=>catalogue.has(id))&&new Set(e.workIds).size===e.workIds.length,e.id+' invalid related work');
  }
  // A historical display must remain reachable from the city programme.
  for(const {id,show} of works)if(show?.from){
    assert(events.some(e=>e.venueId===show.venueId&&e.from===show.from&&e.to===show.to&&e.workIds.includes(id)),id+' display missing in calendar');
  }
}
function validateListingQuestions(questions=OV_EVENT_QUESTIONS){
  const titles=[0,1].map(i=>new Set(Object.values(OV_QUIZZES).flat().map(q=>q.question[i].normalize('NFC').trim().toLowerCase())));
  const known=new Set(Object.values(OV_QUIZZES).flat().filter(q=>!q.routeOnly&&!q.works.length&&q.events?.length===1).map(q=>q.events[0]));
  for(const q of questions){
    const id=q.events?.[0];
    assert(q.routeOnly===undefined&&Array.isArray(q.events)&&q.events.length===1&&Array.isArray(q.works)&&!q.works.length&&
      OV_EVENTS.some(e=>e.id===id)&&!known.has(id),'invalid or repeated listing question');
    known.add(id);
    assert(Array.isArray(q.choices)&&q.choices.length===3&&Number.isInteger(q.correct)&&q.choices[q.correct],'listing question answer');
    assert([q.question,q.why,...q.choices].every(p=>Array.isArray(p)&&p.length===2&&p.every(nonempty))&&
      [0,1].every(i=>new Set(q.choices.map(p=>p[i])).size===3),'listing question text');
    q.question.forEach((title,i)=>{
      const key=title.normalize('NFC').trim().toLowerCase();
      assert(!titles[i].has(key),'duplicate listing question');
      titles[i].add(key);
    });
  }
}
function validateWalks(routes=OV_WALKS,lenses=OV_LENSES,foot=OV_FOOT,quizzes=OV_QUIZZES){
  validateListingQuestions();
  const workIds=new Set([...ON_VIEW,...OV_COLLECTION].map(w=>w.id));
  for(const [route,qs] of Object.entries(quizzes)){
    assert(OV_WALKS.some(r=>r.routeId===route)&&qs.length===3,'quiz route');
    assert([0,1].every(l=>new Set(qs.map(q=>q.question[l])).size===3),'three distinct quiz questions');
    for(const q of qs){
      assert(q.works.length||q.events?.length,'quiz requires evidence');
      if(q.extracts!==undefined){
        assert(Array.isArray(q.extracts)&&q.extracts.length>0&&q.extracts.length===q.events?.length&&
          q.extracts.every((row,i)=>Array.isArray(row)&&row.length===3&&row[0]===q.events[i]&&
          row.slice(1).every(txt=>nonempty(txt)&&txt.length<=220&&!/[<>\r\n]/.test(txt))),
          'quiz extracts must follow the cited records');
      }
      if(q.routeOnly!==undefined){
        const programmes=[...Object.values(quizzes).flat(),...OV_EVENT_QUESTIONS];
        assert(q.routeOnly===true&&!q.works.length&&q.events?.length===1&&programmes.some(item=>
          !item.routeOnly&&!item.works.length&&item.events?.length===1&&item.events[0]===q.events[0]&&
          [0,1].every(i=>item.question[i]!==q.question[i])),'route variation needs an independent listing question');
      }
      if(q.events){
        const stops=OV_WALKS.find(r=>r.routeId===route).stops;
        assert(Array.isArray(q.events)&&q.events.length&&new Set(q.events).size===q.events.length
          &&q.events.every(id=>OV_EVENTS.some(e=>e.id===id&&stops.includes(e.venueId))),'quiz outside route');
      }
      assert(new Set(q.works).size===q.works.length&&q.works.every(id=>workIds.has(id)&&OV_COLLECTION.some(w=>w.id===id&&w.collection.inventory)),'quiz evidence');
      assert(Number.isInteger(q.correct)&&[0,1].every(l=>new Set(q.choices.map(p=>p[l])).size===q.choices.length),'quiz choices');
      assert(q.choices.length>=2&&q.choices[q.correct]&&[q.question,q.why,...q.choices].every(p=>p.length===2&&p.every(nonempty)),'quiz answers');
    }
  }
  const buildings=new Map(OV_VENUES.map(v=>[v.venueId,v.city]));
  const ids=new Set();
  const pair=p=>Array.isArray(p)&&p.length===2&&p.every(nonempty);
  for(const {lensId,name,prompts} of lenses){
    assert(/^[a-z][a-z0-9-]*$/.test(lensId)&&!ids.has(lensId)&&pair(name),'invalid lens');
    ids.add(lensId);
    assert(prompts.length===3&&prompts.every(pair)&&new Set(prompts.map(p=>p[0])).size===3,'three distinct tasks');
  }
  for(const [id,city] of buildings){
    assert(foot[id]&&Object.keys(foot[id]).length,'no walk from '+id);
    for(const [to,pair] of Object.entries(foot[id])){
      assert(city===buildings.get(to)&&id!==to&&pair.length===2&&pair.every(n=>Number.isInteger(n)&&n>0)&&foot[to]?.[id],'invalid foot connection '+id+' '+to);
    }
  }
  for(const r of routes){
    assert(/^[a-z][a-z0-9-]*$/.test(r.routeId)&&!ids.has(r.routeId)&&pair(r.title),'invalid route');
    ids.add(r.routeId);
    assert(lenses.some(l=>l.lensId===r.lensId),'unknown lens');
    assert(r.stops.length>=2&&r.stops.length<=4&&new Set(r.stops).size===r.stops.length,'two to four unique stops');
    assert(r.stops.every((s,i)=>buildings.has(s)&&(!i||foot[r.stops[i-1]][s])),'missing walking leg');
  }
}
function validatePaths(paths=OV_PATHS,links=OV_LINK_PATHS){
  const distance=([lon,lat],[x,y])=>Math.hypot((lon-x)*Math.cos((lat+y)*Math.PI/360),lat-y)*111195;
  assert.equal(Object.keys(paths).length,OV_WALKS.length,'one street path per itinerary');
  const included=new Set(OV_WALKS.flatMap(r=>r.stops.slice(1).map((v,i)=>r.stops[i]+'.'+v)));
  const extra=Object.keys(links).map(routeId=>{
    const stops=routeId.split('.');
    assert(stops.length===2&&!included.has(routeId)&&OV_FOOT[stops[0]]?.[stops[1]],'invalid additional walking leg');
    return {routeId,stops};
  });
  for(const {routeId,stops} of [...OV_WALKS,...extra]){
    const {line,via}=paths[routeId]||links[routeId]||{};
    assert(line&&via&&via.length===stops.length&&via[0]===0&&via.at(-1)===line.length-1,'path endpoints '+routeId);
    assert(line.every(p=>p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90),'invalid path vertex');
    for(let i=0;i<stops.length;i++){
      const {lon,lat}=OV_VENUES.find(v=>v.venueId===stops[i]);
      assert(Number.isInteger(via[i])&&line[via[i]]&&distance([lon,lat],line[via[i]])<=80,'off-site waypoint '+stops[i]);
      if(!i)continue;
      assert(via[i]>via[i-1],'wrong stop order');
      let m=0;
      for(let n=via[i-1];n<via[i];n++)m+=distance(line[n],line[n+1]);
      const expected=OV_FOOT[stops[i-1]][stops[i]][0];
      assert(Math.abs(m-expected)<=Math.max(2,expected*.02),'path length inconsistent with estimate '+routeId);
    }
  }
}
function validatePeople(people=OV_PEOPLE){
  // The Pushkin register identifies the painting. Its supplementary catalogue
  // or exhibition label can be the document that actually names its collector.
  const collectors=new Map([
    ['sergei-shchukin',['Сергей Щукин','Sergei Shchukin',/Серге[йя] Щукин/]],
    ['ivan-morozov',['Иван Морозов','Ivan Morozov',/Ивана? Морозов/]],
    ['mikhail-morozov',['Михаил Морозов','Mikhail Morozov',/Михаила? Морозов/]]
  ]);
  const ids=new Set(),works=new Map(OV_COLLECTION.map(w=>[w.id,w]));
  const types=new Set(['artist','studio-assistant','designer','performed-during-painting','composer','literary-author','depicted','critic','monument','interpretation','namesake','theatre','backstage-access','exhibition-context','production-context','donor','bequest','former-collection']);
  const bilingual=p=>Array.isArray(p)&&p.length===2&&p.every(nonempty);
  for(const p of people){
    assert(/^[a-z][a-z0-9-]*$/.test(p.id)&&!ids.has(p.id)&&bilingual(p.name)&&bilingual(p.role),'person identifier');
    ids.add(p.id);
    assert(p.links.length>=2&&new Set(p.links.map(l=>l.workId)).size===p.links.length,'distinct related works');
    for(const l of p.links){
      const w=works.get(l.workId);
      assert(w&&types.has(l.kind)&&bilingual(l.relation),'person connection');
      if(p.id==='vasily-repin'&&w.id==='ru-repin-jairus')assert.equal(l.kind,'performed-during-painting');
      if(p.id==='igor-stravinsky'&&w.id==='ru-goncharova-magus')assert.equal(l.kind,'production-context');
      if(l.kind==='performed-during-painting'){
        assert(p.id==='vasily-repin'&&p.name[0]==='Василий Репин'&&p.name[1]==='Vasily Repin'&&
          w.id==='ru-repin-jairus'&&w.collection.inventory==='Ж-4050'&&l.url===w.collection.url&&
          w.artistRu==='Илья Репин'&&/Бетховена/.test(l.relation[0])&&/Beethoven/.test(l.relation[1])&&
          p.links.some(e=>e.kind==='depicted'&&e.workId==='ru-repin-vasily'&&
            works.get(e.workId)?.collection.inventory==='Ж-2497'&&e.url===works.get(e.workId)?.collection.url),
          'unsupported studio performance');
      }
      // The same canvas documents three different roles. A critic quoted
      // by the museum is not one of the painter’s assistants.
      if (l.kind==='studio-assistant'||w.id==='ru-repin-council') {
        const role=new Map([
          ['boris-kustodiev',['Борис Кустодиев','Boris Kustodiev','studio-assistant']],
          ['ilya-repin',['Илья Репин','Ilya Repin','artist']],
          ['igor-grabar',['Игорь Грабарь','Igor Grabar','critic']]
        ]).get(p.id);
        assert(w.id==='ru-repin-council'&&w.collection.inventory==='Ж-4088'&&
          w.artistRu==='Илья Репин'&&l.url===w.collection.url&&role&&
          p.name[0]===role[0]&&p.name[1]===role[1]&&l.kind===role[2],'State Council role');
      }
      const collector=collectors.get(p.id);
      if(collector){
        const [ruName,enName,credit]=collector;
        const c=w.collection;
        const context=w.id==='ru-matisse-pink-studio';
        const separate=link(c.url)==='collection.pushkinmuseum.art'&&w.id!=='ru-munch-white-night';
        const expected=separate?c.extraUrl:c.url;
        assert(p.name[0]===ruName&&p.name[1]===enName&&credit.test(c.provenance[0])&&
          c.provenance[1].includes(enName)&&l.url===expected&&nonempty(l.url)&&
          l.kind===(context?'exhibition-context':'former-collection'),'unsupported collector or document');
      }else assert([w.collection.url,w.show?.extraUrl,w.show?.url].includes(l.url)&&nonempty(l.url),'connection source');
      if(l.contextWorkId!==undefined){
        assert(l.kind==='literary-author'&&l.workId!==l.contextWorkId&&
          p.links.some(ref=>ref.workId===l.contextWorkId&&ref.kind===l.kind&&!ref.contextWorkId&&
            ref.url===works.get(l.contextWorkId)?.collection.url),'literary context must have separate evidence');
      }
      const [ru,en]=w.collection.provenance;
      if(l.kind==='bequest'){
        // The Met distinguishes a direct bequest from an exchange,
        // another family member's gift or a purchase made with a fund.
        const credits=new Map([
          ['louisine-havemeyer','H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929.'],
          ['adelaide-milton-de-groot','Bequest of Miss Adelaide Milton de Groot (1876-1967), 1967.']
        ]);
        assert(l.url===w.collection.url&&en===credits.get(p.id)&&/завещание/i.test(ru)&&
          en.includes(p.name[1].split(' ').at(-1)),'unsupported bequest');
      }
      if(l.kind==='former-collection'&&!collector){
        const received=['Жб-1633','Жб-1634'].includes(w.collection.inventory)?'1926':'1920';
        // The catalogue lacks the acquisition credit for Lady in Lilac.
        // Here the Russian Museum gives it in the individual exhibition label.
        const label='https://rusmuseumvrm.ru/data/vtours/vrubel/items/zh-1833/index.php';
        const evidence=w.id==='ru-vrubel-lilac'?w.collection.inventory==='Ж-1833'&&l.url===label&&l.url===w.show?.extraUrl:l.url===w.collection.url;
        assert(evidence&&p.id==='aa-korovin'&&p.name[1].includes('A. A. Korovin')&&
          /A\. A\. Korovin/.test(en)&&en.includes('collection')&&en.includes(received)&&
          /из (собрания|коллекции) А\. А\. Коровина/.test(ru)&&ru.includes(received)&&
          l.relation.every(s=>!s.includes(received==='1926'?'1920':'1926')),'unsupported previous collection');
      }
      if(l.kind==='donor'){
        const surname=p.name[1].trim().split(/\s+/).at(-1);
        assert(l.url===w.collection.url&&w.collection.provenance[1].includes(surname)&&
          /\b(gift|gave|given|donated)\b/i.test(w.collection.provenance[1]),'unsupported gift attribution');
      }
      if(['artist','designer'].includes(l.kind)){
        // The Girl with a Fan entry gives both forms of Renoir’s name.
        const renoir=l.kind==='artist'&&p.id==='auguste-renoir'&&p.name[0]==='Огюст Ренуар'&&
          p.name[1]==='Auguste Renoir'&&w.artistRu==='Пьер Огюст Ренуар'&&w.artist==='Pierre-Auguste Renoir'&&
          l.url===w.collection.url;
        assert(p.name[0]===w.artistRu||renoir,'incorrect artist attribution');
      }
      institutional(l.url);
    }
  }
}
function validateRoles(decks=OV_ROLE_DECKS,people=OV_PEOPLE){
  const seen=new Set(),ids=new Set();
  const text=t=>Array.isArray(t)&&t.length===2&&t.every(nonempty);
  for(const d of decks){
    assert(/^[a-z][a-z-]+$/.test(d.id)&&!ids.has(d.id)&&d.rounds.length===3&&text(d.title),'role deck');
    ids.add(d.id);
    for(const [work,correct,other,kind,question] of d.rounds){
      const record=OV_COLLECTION.find(w=>w.id===work);
      assert(record&&record.collection.inventory&&!seen.has(work)&&text(question),'role prompt');
      seen.add(work);
      const [a,b]=[correct,other].map(id=>people.find(p=>p.id===id)?.links.find(l=>l.workId===work));
      assert(a&&b&&!a.contextWorkId&&!b.contextWorkId&&a.kind===kind&&b.kind!==kind&&a.url===b.url&&
        [record.collection.url,record.show?.extraUrl,record.show?.url].includes(a.url),'roles require one record and distinct evidence');
      institutional(a.url);
    }
  }
}
// Lender records identify individual works and institutions, not buildings.
// The separate register test verifies every title, number and date against a quotation.
function validateArchiveLoans(loans=OV_ARCHIVE_LOANS,works=OV_COLLECTION,events=OV_EVENTS){
  assert(Array.isArray(loans),'invalid loan archive');
  const workById=new Map(works.map(w=>[w.id,w]));
  const ids=new Set([...ON_VIEW,...works,...events].map(w=>w.id));
  const hosts=new Set(), appearances=new Map(), inventories=new Map();
  const overlap=(a,b)=>a.from<=b.to&&b.from<=a.to;
  const day=new Date().toISOString().slice(0,10);
  for(const loan of loans){
    assert(loan&&Object.keys(loan).sort().join(',')==='from,id,numbers,receivingInstitution,title,to','archive fields');
    const {id,receivingInstitution:host,title,from,to,numbers}=loan;
    assert(nonempty(id)&&/^[a-z0-9-]+$/.test(id)&&!ids.has(id),'duplicate or invalid archive ID');
    ids.add(id);
    assert(nonempty(host)&&Object.hasOwn(OV_ARCHIVE_HOSTS,host),id+' receiving institution');
    const receiver=OV_ARCHIVE_HOSTS[host];
    assert(Array.isArray(receiver.name)&&receiver.name.length===2&&receiver.name.every(nonempty),id+' host name');
    checkCity(receiver.city,ON_VIEW_PLACES);
    assert(Array.isArray(title)&&title.length===2&&title.every(nonempty),id+' bilingual archive title');
    assert(isDay(from)&&isDay(to)&&from<=to&&to<day,id+' archive dates');
    const key=[host,from,to,title[1]].join('/');
    assert(!hosts.has(key),id+' duplicate archive entry');
    hosts.add(key);
    assert(numbers&&typeof numbers==='object'&&!Array.isArray(numbers)&&Object.keys(numbers).length,id+' missing works');
    const seen=new Set();
    for(const [workId,number] of Object.entries(numbers)){
      assert(typeof number==='string'&&/^[1-9]\d*$/.test(number)&&!seen.has(number),id+' catalogue number');
      seen.add(number);
      const w=workById.get(workId), c=w?.collection;
      const match=/^met-([1-9]\d*)$/.exec(workId);
      assert(match&&c&&(c.institutionId==='met'||c.venueId==='new-york-met-fifth-avenue')&&
        c.url==='https://www.metmuseum.org/art/collection/search/'+match[1]&&nonempty(c.inventory),id+' lender record');
      assert(isDay(w.checked)&&w.checked>=to&&w.checked<=day,id+' archive check date');
      assert(!inventories.has(c.inventory)||inventories.get(c.inventory)===workId,id+' duplicate lender inventory');
      inventories.set(c.inventory,workId);
      const prior=appearances.get(workId)||[];
      assert(!prior.some(item=>overlap(item,loan))&&!(w.show?.from&&overlap(w.show,loan)),id+' overlapping work display');
      prior.push(loan);
      appearances.set(workId,prior);
      assert(!events.some(e=>overlap(e,loan)&&(e.workIds.includes(workId)||
        e.from===from&&e.to===to&&e.title[1]===title[1])),id+' duplicate calendar display');
    }
  }
}
if (require.main === module) {
  validatePeople();
  validateRoles();
  validatePaths();
  validateWalks();
  validateMuseums(OV_COLLECTION, OV_EVENTS, OV_VENUES);
  validateArchiveLoans();
  validate(ON_VIEW);
  link(ON_VIEW_PILOT);
  console.log('ON VIEW · '+ON_VIEW.length+' lots, '+OV_COLLECTION.length+' collection records, '+OV_EVENTS.length+' events, '+OV_VENUES.length+' venues checked');
}
module.exports = {validateArchiveLoans,validateRoles,validateListingQuestions,ovFriendPairs,ovSections,ovQuizRoute,ovConnection,ovReachable,OV_ROLE_DECKS,ovVisitOptions,validatePeople,ovICalLine,ovInstants,ovWalkArrivals,ovArrivalCheck,validatePaths,validateWalks,validateMuseums,validate,ovDimensions,ovStatusAt,ovVenueDay,
  ...structuredClone({ON_VIEW,ON_VIEW_PILOT,ON_VIEW_PLACES,OV_VENUES,OV_COLLECTION_OWNERS,OV_COLLECTION,OV_EVENTS,OV_ARCHIVE_HOSTS,OV_ARCHIVE_LOANS,OV_PEOPLE,OV_EVENT_QUESTIONS,OV_QUIZZES,OV_PATHS,OV_LINK_PATHS,OV_LENSES,OV_WALKS,OV_FOOT})};
