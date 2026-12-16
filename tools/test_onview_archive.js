'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {OV_ARCHIVE_HOSTS:hosts,OV_ARCHIVE_LOANS:loans,OV_COLLECTION:works,OV_EVENTS:events,validateArchiveLoans}=require('./check_onview');

// This register uses one physical line per quotation. Fields can contain commas and doubled quotes.
function fields(line){
  const parts=line.match(/(?:"(?:[^"]|"")*"|[^",]+)(?=,|$)/g)||[];
  assert.equal(parts.join(','),line,'invalid CSV quoting');
  return parts.map(x=>x.startsWith('"')?x.slice(1,-1).replaceAll('""','"'):x);
}
function csv(name){
  const lines=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/',name+'.csv'),'utf8').trimEnd().split(/\r?\n/);
  const columns=fields(lines.shift());
  return lines.map(line=>{
    const parts=fields(line);
    assert.equal(columns.length,parts.length);
    return Object.fromEntries(columns.map((key,i)=>[key,parts[i]]));
  });
}
const russian=csv('met-tate-loans'), international=csv('met-visits');
const rows=[...russian,...international];
function interval(a,b){
  const date=(str,year)=>new Date(str+'T00:00:00Z').toLocaleDateString('en-US',{
    timeZone:'UTC',month:'long',day:'numeric',year:year?'numeric':undefined
  });
  return date(a,a.slice(0,4)!==b.slice(0,4))+'–'+date(b,true);
}
function checkRegister(records){
  const seen=new Set(),hashes=new Map();
  for(const r of records){
    const w=works.find(x=>x.id===r.id),l=loans.find(x=>x.id===r.loanId);
    assert(w&&l&&Object.hasOwn(l.numbers,w.id),'unknown archive pair');
    const key=l.id+'/'+w.id;
    assert(!seen.has(key),'duplicate proof');
    seen.add(key);
    assert.deepEqual([r.inventory,r.url,r.checked,r.size,r.artist,r.artistRu,r.title,r.titleRu,r.year,r.medium],
      [w.collection.inventory,w.collection.url,w.checked,w.size,w.artist,w.artistRu,w.title,w.titleRu,w.year,w.medium[1]],key+' object');
    assert.deepEqual([r.receivingInstitution,r.from,r.to,r.exhibitionRu,r.exhibition,r.catalogueNumber],
      [l.receivingInstitution,l.from,l.to,...l.title,l.numbers[w.id]],key+' exhibition');
    assert.equal(r.sourceKind,'lenderExhibitionHistory');
    assert.equal(r.block,'Exhibition History');
    assert.match(r.sha256,/^[0-9a-f]{64}$/);
    if(hashes.has(w.id))assert.equal(hashes.get(w.id),r.sha256);
    hashes.set(w.id,r.sha256);
    const h=hosts[l.receivingInstitution];
    const host=l.receivingInstitution==='hermitage'?'Leningrad [St. Petersburg]. State Hermitage Museum.':
      l.receivingInstitution==='pushkin'?(l.from.startsWith('1988')?'Moscow. Pushkin State Museum of Fine Arts.':'Moscow. State Pushkin Museum.'):
      l.receivingInstitution==='tokyo-national'?'Tokyo National Museum.':h.city+'. '+h.name[1]+'.';
    if(!['hermitage','pushkin'].includes(l.receivingInstitution)){
      assert.equal(r.receiver,host);
      assert(r.originalTitle&&/^\d{4}$/.test(r.accessionYear)&&r.accessionYear<r.from.slice(0,4),'loan must follow accession');
    }
    assert.equal(r.excerpt,host+' "'+(r.originalTitle||l.title[1])+'," '+interval(l.from,l.to)+', no. '+l.numbers[w.id]+'.');
  }
  assert.equal(new Set(hashes.values()).size,hashes.size);
  for(const l of loans)for(const id of Object.keys(l.numbers))assert(seen.has(l.id+'/'+id),'missing proof');
}
test('54 historical mentions refer to 27 distinct works in seven dated catalogues',()=>{
  validateArchiveLoans();
  assert.equal(loans.filter(l=>['hermitage','pushkin'].includes(l.receivingInstitution)).length,7);
  assert.equal(russian.length,54);
  assert.equal(new Set(russian.map(r=>r.id)).size,27);
  assert.equal(rows.filter(r=>r.receivingInstitution==='pushkin').length,27);
  assert.equal(rows.filter(r=>r.receivingInstitution==='hermitage').length,27);
  checkRegister(rows);
});
test('the Pushkin entry for The Fortune Teller does not imply a Leningrad stop',()=>{
  const which=id=>loans.filter(l=>['hermitage','pushkin'].includes(l.receivingInstitution)&&Object.hasOwn(l.numbers,id)).map(l=>[l.id,l.numbers[id]]);
  assert.deepEqual(which('met-437971'),[['met-hermitage-1975','30'],['met-pushkin-1975','30']]);
  assert.equal(works.find(w=>w.id==='met-437971').collection.inventory,'27.137');
  assert.deepEqual(which('met-436838'),[['met-pushkin-1975','47']]);
  assert.deepEqual(which('met-437430'),[['met-hermitage-1975','70'],['met-pushkin-1975','70'],
    ['met-hermitage-1988','23'],['met-pushkin-1988','23']]);
});
test('CSV requires exact cataloguing, document type, quotation and one row per pair',()=>{
  assert.throws(()=>checkRegister(rows.slice(1)),/missing proof/);
  assert.throws(()=>checkRegister([...rows,rows[0]]),/duplicate proof/);
  for(const key of ['id','inventory','artist','title','size','year','medium','from','to','catalogueNumber','excerpt','sourceKind','url','sha256']){
    assert.throws(()=>checkRegister([{...rows[0],[key]:'x'},...rows.slice(1)]));
  }
});
test('host institutions do not imply an address, a live event or public access today',()=>{
  const one=loans[0];
  const invalid=patch=>assert.throws(()=>validateArchiveLoans([{...one,...patch}]));
  for(const extra of ['venueId','status','lat','lon','permanent','starts','address'])invalid({[extra]:true});
  invalid({id:events[0].id});
  invalid({receivingInstitution:'met'});
  invalid({title:['Архив','']});
  invalid({from:'1975-02-29'});
  invalid({from:'1975-08-05'});
  invalid({to:'2999-01-01'});
  invalid({numbers:{}});
  invalid({numbers:{'met-437826':4}});
  invalid({numbers:{'met-437826':'04'}});
  invalid({numbers:{'met-437826':'4','met-435853':'4'}});
  invalid({numbers:{'unknown-art':'2'}});
});
test('wrong lender URLs, unchecked objects and duplicate displays are rejected',()=>{
  const first=loans[0],id='met-437826',w=works.find(o=>o.id===id);
  const patch=x=>validateArchiveLoans([first],works.map(o=>o===w?{...o,...x}:o));
  assert.throws(()=>patch({collection:{...w.collection,url:'https://www.metmuseum.org/art/collection/search/435853'}}),/lender record/);
  assert.throws(()=>patch({checked:'1975-06-01'}),/archive check date/);
  assert.throws(()=>patch({show:{from:first.from,to:first.to}}),/overlapping work/);
  assert.throws(()=>validateArchiveLoans([first,first]),/archive ID/);
  assert.throws(()=>validateArchiveLoans([first,{...first,id:'again'}]),/duplicate archive/);
  assert.throws(()=>validateArchiveLoans([first,{...first,id:'again',receivingInstitution:'pushkin'}]),/overlapping work/);
  const duplicate={id:'new',title:first.title,workIds:[id],from:first.from,to:first.to};
  assert.throws(()=>validateArchiveLoans([first],works,[...events,duplicate]),/calendar display/);
});

test('80 international exhibitions bind 140 separate catalogue entries to 72 objects',()=>{
  assert.equal(loans.length,87);
  assert.equal(international.length,140);
  assert.equal(new Set(international.map(r=>r.id)).size,72);
  assert.equal(new Set(international.map(r=>r.loanId)).size,80);
  assert.equal(new Set(rows.map(r=>r.id)).size,76);
  const shared=international.filter(r=>russian.some(other=>other.id===r.id));
  assert.equal(shared.length,53);
  assert.equal(new Set(shared.map(r=>r.id)).size,23);
  for(const [city,num] of [['Tokyo',21],['Paris',86],['London',33]])
    assert.equal(international.filter(r=>hosts[r.receivingInstitution].city===city).length,num);
  for(const h of new Set(international.map(r=>r.receivingInstitution))){
    assert.deepEqual(Object.keys(hosts[h]).sort(),['city','name']);
  }
  const route=id=>loans.filter(l=>l.numbers[id]).sort((x,y)=>x.from.localeCompare(y.from))
    .map(l=>[l.from,l.receivingInstitution,l.numbers[id]]);
  assert.deepEqual(route('met-437971'),[
    ['1975-05-22','hermitage','30'],['1975-08-28','pushkin','30'],['1988-01-14','grand-palais','47']
  ]);
  assert.deepEqual(route('met-437900'),[
    ['1972-08-10','tokyo-national','86'],['2006-10-04','grand-palais','29'],
    ['2007-02-03','royal-academy','27'],['2022-02-09','tokyo-nact','44']
  ]);
});
test('Original show titles, hosts and pre-loan accession dates must accompany translated titles',()=>{
  const sample=international.find(x=>x.originalTitle!==x.exhibition);
  assert(sample);
  for(const key of ['receiver','originalTitle','accessionYear']){
    const changed=rows.map(r=>r===sample?{...r,[key]:key==='accessionYear'?r.from.slice(0,4):'x'}:r);
    assert.throws(()=>checkRegister(changed));
  }
});
test('search uses each receiving city in both languages and preserves the historical name',()=>{
  const vm=require('node:vm');
  const site=vm.createContext({L10N:{lang:'en'},NOW:'2026-12-15',norm:s=>s,
    window:{addEventListener(){}},document:{addEventListener(){}},esc:String});
  for(const key of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview']){
    const file=path.join(__dirname,'../src',key+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
  }
  const {ovIndex,ovWorks,ON_VIEW_PLACES}=vm.runInContext('({ovIndex,ovWorks,ON_VIEW_PLACES})',site);
  const subject=ovIndex(ovWorks.get('met-437900'));
  assert.doesNotMatch(subject,/Москва|Moscow|Ленинград|Leningrad/);
  for(const e of loans){
    const city=hosts[e.receivingInstitution].city;
    for(const id of Object.keys(e.numbers)){
      const index=ovIndex(ovWorks.get(id));
      assert(index.includes(city)&&index.includes(ON_VIEW_PLACES[city].ru),id+' '+city);
      if(city==='Saint Petersburg'&&e.to<'1991-09-06')assert(index.includes('Ленинград Leningrad'));
    }
  }
});
