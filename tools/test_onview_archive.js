'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {OV_ARCHIVE_LOANS:loans,OV_COLLECTION:works,OV_EVENTS:events,validateArchiveLoans}=require('./check_onview');

// This register uses one physical line per quotation. Fields can contain commas and doubled quotes.
function fields(line){
  const parts=line.match(/(?:"(?:[^"]|"")*"|[^",]+)(?=,|$)/g)||[];
  assert.equal(parts.join(','),line,'invalid CSV quoting');
  return parts.map(x=>x.startsWith('"')?x.slice(1,-1).replaceAll('""','"'):x);
}
const lines=fs.readFileSync(path.join(__dirname,'../audit/on-view/evidence/met-tate-loans.csv'),'utf8').trimEnd().split(/\r?\n/);
const columns=fields(lines.shift());
const rows=lines.map(line=>{
  const parts=fields(line);
  assert.equal(columns.length,parts.length);
  return Object.fromEntries(columns.map((key,i)=>[key,parts[i]]));
});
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
    const host=l.receivingInstitution==='hermitage'?'Leningrad [St. Petersburg]. State Hermitage Museum.':
      l.from.startsWith('1988')?'Moscow. Pushkin State Museum of Fine Arts.':'Moscow. State Pushkin Museum.';
    assert.equal(r.excerpt,host+' "'+l.title[1]+'," '+interval(l.from,l.to)+', no. '+l.numbers[w.id]+'.');
  }
  assert.equal(new Set(hashes.values()).size,hashes.size);
  for(const l of loans)for(const id of Object.keys(l.numbers))assert(seen.has(l.id+'/'+id),'missing proof');
}
test('52 historical mentions refer to 26 distinct works in seven dated catalogues',()=>{
  validateArchiveLoans();
  assert.equal(loans.length,7);
  assert.equal(rows.length,52);
  assert.equal(new Set(rows.map(r=>r.id)).size,26);
  assert.equal(rows.filter(r=>r.receivingInstitution==='pushkin').length,26);
  assert.equal(rows.filter(r=>r.receivingInstitution==='hermitage').length,26);
  checkRegister(rows);
});
test('the Pushkin entry for The Fortune Teller does not imply a Leningrad stop',()=>{
  const which=id=>loans.filter(l=>Object.hasOwn(l.numbers,id)).map(l=>[l.id,l.numbers[id]]);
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
