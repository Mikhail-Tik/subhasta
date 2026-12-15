'use strict';
const test = require('node:test');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {OV_COLLECTION} = require('./check_onview');

// One line per museum object. Double quotes and commas occur in titles and extracts.
function fields(line){
  const result=[];
  for(const token of (line+',').matchAll(/(?:"((?:""|[^"])*)"|([^",]*)),/g)){
    result.push(token[1]===undefined?token[2]:token[1].replace(/""/g,'"'));
  }
  return result;
}
const file=path.join(__dirname,'../audit/on-view/evidence/early-museum-records.csv');
const [columns,...lines]=fs.readFileSync(file,'utf8').trimEnd().split(/\r?\n/).map(fields);
const records=lines.map(row=>{
  assert.equal(row.length,columns.length,row[0]);
  return Object.fromEntries(columns.map((key,k)=>[key,row[k]]));
});
const canon=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]/gu,'');
const dimensions=s=>Array.from(s.matchAll(/\d+(?:[.,]\d+)?/g),m=>Number(m[0].replace(',','.')));
const byId=new Map(OV_COLLECTION.map(w=>[w.id,w]));
function artist(s){
  return s.replace('Якоби (Якобий)','Якоби').replace('Пабло Руис Пикассо','Пабло Пикассо')
    .replace('(автор)','').trim().split(/\s+/).map(canon).sort();
}
function dateLabel(s){
  return s.replace(/^(?:Ок\.|Около|c\.|≈|about)\s*/,'ca ').replace(/\s*[-–]\s*/g,'-')
    .replace(' или ',' / ').replace('1910-е','1910s').replace(/^(?:Ноябрь|Июнь) /,'');
}
function medium(s){
  return s.toLowerCase().replace(/^холст, масло$/,'масло на холсте')
    .replace(/^бумага, пастель$/,'пастель на бумаге').replace('ультрахром принт','печать ultrachrome')
    .replace('картон, см.техника','картон, смешанная техника')
    .replace('холст, наклеенный на дерево, масло','холст на дереве, масло')
    .replace('oil on canvas (transferred to a new canvas)','oil on canvas')
    .replace(/^oil on canvas \(transferred from wood in (1846|1823)\)$/,'oil, transferred from panel to canvas');
}
function verifyRecord(r){
  const id=r.id,w=byId.get(id);
  assert(w,id);
  const m=w.collection,ru=r.language==='ru';
  assert.equal(m.url,r.url,id);
  const expected=r.unitEvidence==='unit-unprinted'?'unit-unprinted':id==='ru-chahal-popolo'?'axes-unlabelled':undefined;
  assert.equal(w.sizeEvidence,expected,id);
  assert.equal(r.artist,ru?w.artistRu:w.artist,id);
  assert.equal(r.title,ru?w.titleRu:w.title,id);
  assert.equal(r.medium,w.medium[ru?0:1],id);
  assert.equal(r.year,w.year,id);
  assert.equal(r.sizeCm,w.size,id);
  assert.equal(r.inventory,m.inventory||'',id);
  assert.deepEqual(artist(r.sourceArtist),artist(r.artist),id);
  assert.equal(canon(r.sourceTitle.replace(/^Картина\. /,'')),canon(r.title),id);
  assert.equal(dateLabel(r.sourceYear),dateLabel(r.year),id);
  assert.deepEqual(dimensions(r.sourceDimensions),dimensions(w.size),id);
  assert.equal(canon(r.sourceInventory.replace(/^Инв\.[: ]*/,'')),canon(r.inventory),id);
  assert.equal(r.unitEvidence,/(?:см|cm)(?:[. ]|$)/i.test(r.sourceDimensions)?'cm':'unit-unprinted',id);
  assert.match(r.sha256,/^[a-f0-9]{64}$/,id);
  const quote=[r.excerpt,r.detail,r.supportExcerpt].join(' ');
  for(const key of ['sourceTitle','sourceDimensions','sourceInventory','sourceYear']){
    if(r[key])assert(quote.includes(r[key]),id+' '+key);
  }
  assert.equal(medium(r.sourceMedium),medium(r.medium),id);
  assert(r.sourceMedium.split(',').every(x=>quote.includes(x.trim())),id);
  if(r.method==='scanned-catalogue'){
    assert.equal(r.language,'en',id);
    assert.match(r.url,/\.pdf#page=\d+$/,id);
  }else{
    assert.equal(r.language,'ru',id);
    assert(quote.includes(r.sourceArtist),id);
  }
  if(r.supportMethod==='second-page-text'){
    assert.equal(r.method,'archived-page-text',id);
    assert.equal(r.supportUrl,r.url,id);
  }else if(r.supportMethod==='archived-object-html'){
    assert.equal(r.supportUrl,m.extraUrl,id);
    assert(r.supportExcerpt.includes(r.sourceDimensions),id);
  }else{
    assert.equal(r.supportUrl+r.supportSha256,'',id);
  }
  if(r.supportUrl)assert.match(r.supportSha256,/^[a-f0-9]{64}$/,id);
}
test('early museum records retain work identity, full dimensions and the archived document manifest',()=>{
  assert.equal(new Set(records.map(r=>r.id)).size,records.length);
  for(const r of records)verifyRecord(r);
  const manifest=records.map(r=>[r.id,r.url,r.sha256,r.supportUrl,r.supportSha256].join('\t')).sort().join('\n');
  assert.equal(createHash('sha256').update(manifest).digest('hex'),
    '0d83174bdb4d40c70ad94b5da1996fc108f062c1e5267fb3b07192961eaf9c01');
});
test('the register rejects conflicting titles, swapped axes and invented inventory numbers',()=>{
  const leaf=records.find(r=>r.id==='ru-chahal-popolo');
  const empty=records.find(r=>r.id==='ru-yakhnin-self-portrait-two');
  for(const bad of [{...leaf,sourceTitle:'Другой лист'},{...leaf,sourceDimensions:'108,2 × 77,1 × 3,2 см'},
    {...leaf,sourceDimensions:'77,1 × 108,2 см'},{...empty,sourceInventory:'CT514'}]){
    assert.throws(()=>verifyRecord(bad),assert.AssertionError);
  }
});

test('unit assumptions follow the pair, while unlabelled axes never enter a flat comparison',()=>{
  const L10N={lang:'ru'};
  const site=vm.createContext({L10N,NOW:'2026-12-15',window:{addEventListener(){}},document:{addEventListener(){}},esc:String});
  for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks','onview_calendar','onview','onview_compare']){
    const file=path.join(__dirname,'../src',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
  }
  const api=vm.runInContext('({ovWorks,ovSize,ovSizeNote,ovScaleNote,ovSilhouettes,ovCounterparts,ovOpenPair,pair:()=>ovPair})',site);
  const get=id=>api.ovWorks.get(id);
  const a=get('ru-malevich-black-square'),b=get('ru-malevich-black-square-rm');
  const c=get('ru-chahal-popolo'),sight=Array.from(api.ovWorks.values()).find(w=>w.sizeScope==='sight');
  api.ovOpenPair('compare/'+a.id+'/'+b.id);
  assert.deepEqual(Array.from(api.pair(),w=>w.id),[a.id,b.id]);
  assert.equal(api.ovCounterparts(c).length,0);
  for(const lang of ['ru','en']){
    L10N.lang=lang;
    const ru=lang==='ru';
    assert.equal(api.ovSize(a),ru?'79,5 × 79,5':'79.5 × 79.5');
    assert.match(api.ovSize(b),ru?/ см$/:/ cm$/);
    assert.match(api.ovSize(c),ru?/77,1 × 108,2 × 3,2 см/:/77.1 × 108.2 × 3.2 cm/);
    assert.match(api.ovSizeNote(c),ru?/первым двум/:/first two/);
    assert.equal(api.ovSizeNote(b),'');
    assert.equal(api.ovSizeNote(sight),'');
    assert.match(api.ovSize(sight),ru?/в свету/:/sight size/);
    for(const r of records.filter(r=>r.unitEvidence==='unit-unprinted')){
      const w=get(r.id),note=api.ovSizeNote(w);
      assert.match(note,ru?/единица измерения не указана/:/no unit of measurement/);
      if(r.supportMethod==='archived-object-html')assert(note.includes(r.supportUrl));
    }
    for(const pair of [[a,b],[b,a],[a,get('ru-malevich-haymaking')],[b,sight]]){
      const note=api.ovScaleNote(pair);
      for(const [i,w] of pair.entries())assert.equal(note.includes('0'+(i+1)),!!w.sizeEvidence);
      for(const overlap of [false,true]){
        const svg=api.ovSilhouettes(pair,overlap);
        assert.equal(svg.includes(ru?'см*':'cm*'),!!note);
        assert.equal(svg.includes(ru?'при условии':'assuming measurements'),!!note);
      }
    }
  }
});
