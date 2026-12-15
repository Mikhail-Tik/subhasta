'use strict';
// Verify the actual cards rendered for museum plans, including guest routes.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const L10N={lang:'ru'};
const site=vm.createContext({
  L10N,NOW:'2026-12-15',window:{addEventListener(){}},document:{addEventListener(){}},
  esc:s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
});
for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_walks','onview_lens']){
  const file=path.join(__dirname,'../src',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const ov=vm.runInContext(`({OV_COLLECTION,ovFieldOpen,ovFieldPlan,ovField,ovFieldNote,ovFieldLink,ovStart,
  ovLensVenue,ovNeighbours,ovVenue,ovVenueLens,ovFieldMuseum,ovFieldHash,ovBadge,ovWorks,ovSource,ovText,ovTitle})`,site);
const starts=ov.OV_COLLECTION.filter(w=>ovLensVenueWithWalk(w));
function ovLensVenueWithWalk(w){const id=ov.ovLensVenue(w);return id&&ov.ovNeighbours(id).length;}
function inspect(w,v,plan){
  const html=ov.ovFieldNote(v,plan);
  const role=w.show?.venueId===v.venueId?(w.collection.venueId===v.venueId?'both':'display'):'collection';
  const card=html.match(/<div data-ol-work="[\s\S]*?<\/div>/)?.[0];
  assert.ok(card,w.id+' '+v.venueId);
  assert.ok(card.includes('data-ol-work="'+w.id+'" data-ol-site="'+role+'"'),w.id);
  assert.ok(card.includes('href="#onview/'+w.id+'"'),w.id);
  assert.ok(card.includes(site.esc(ov.ovTitle(w))),w.id);
  assert.ok(card.includes(site.esc(ov.ovText(...w.collection.provenance))),w.id);
  if(w.collection.inventory)assert.ok(card.includes(site.esc(w.collection.inventory)),w.id);
  assert.ok(card.includes(ov.ovBadge(w)),w.id);
  const sources=[...card.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(sources,[w.collection.url,...(w.show?[w.show.url]:[])].map(site.esc),w.id);
}
for(const lang of ['ru','en']){
  test(lang+' · preserve the selected museum work at every documented walk origin',t=>{
    L10N.lang=lang;
    assert(starts.length>=773);
    for(const w of starts){
      const id=ov.ovLensVenue(w),v=ov.ovVenue(id),plan=ov.ovStart(id+'~'+w.id);
      assert.equal(plan.subject,w.id);
      const path=ov.ovFieldLink(plan).slice('#onview/'.length);
      for(const suffix of ['','/guest']){
        assert(ov.ovFieldOpen(path+suffix));
        assert.equal(ov.ovFieldHash(),'onview/'+path+suffix);
        inspect(w,v,ov.ovField.route);
      }
      assert(ov.ovFieldOpen(ov.ovVenueLens(v).slice('onview/'.length)+'/work/'+w.id));
      inspect(w,v,ov.ovFieldPlan(id));
      const other=plan.stops[1];
      if(w.show?.venueId!==other&&w.collection.venueId!==other){
        assert.equal(ov.ovFieldMuseum(w.id,other),undefined);
        assert.doesNotMatch(ov.ovFieldNote(ov.ovVenue(other),plan),/data-ol-work=/);
      }
    }
    t.diagnostic(starts.length+' host, guest and direct entries');
  });
}
test('distinguish the owner and the display, a changed building, and an institutional record',()=>{
  L10N.lang='ru';
  const work=ov.ovWorks.get('ru-repin-volost-office');
  for(const id of ['spb-rusmuseum-mikhailovsky','yar-governor']){
    const p=ov.ovStart(id+'~'+work.id);
    inspect(work,ov.ovVenue(id),p);
    assert.equal(ov.ovFieldMuseum(work.id,id),work);
  }
  assert.equal(ov.ovFieldMuseum(work.id,'spb-rusmuseum-benois'),undefined);
  const stay=ov.ovStart('volkhonka');
  const ownerOnly=ov.OV_COLLECTION.find(w=>!ov.ovLensVenue(w));
  assert(ownerOnly);
  assert.doesNotMatch(ov.ovFieldNote(ov.ovVenue(stay.stops[0]),{...stay,subject:ownerOnly.id}),/data-ol-work=/);
  assert.equal(ov.ovFieldMuseum('hockney-pool','paris-fondation-louis-vuitton'),undefined);
});
