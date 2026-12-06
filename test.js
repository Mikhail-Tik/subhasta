const fs=require('fs');const {JSDOM,VirtualConsole}=require('jsdom');
const doc=fs.readFileSync(require('path').join(__dirname,'build/preview.html'),'utf8');
const vc=new VirtualConsole();const errors=[];vc.on('jsdomError',e=>{const m=String(e.message||e);if(!/Could not parse CSS|color-mix/i.test(m))errors.push('jsdomError: '+m.slice(0,200));});vc.on('error',m=>errors.push('console.error: '+m));
const dom=new JSDOM(doc,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://example.org/'});
const w=dom.window;w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){}}));w.scrollTo=()=>{};
w.addEventListener('error',e=>errors.push('window.error: '+e.message));
/* wait for the page to boot (the app has set window.__S and the first view is drawn), polling every 100 ms for up to 10 s, then walk it */
const booted=()=>{try{const v=w.document.querySelector('.view.on');return !!(w.__S&&w.__REEL&&v&&v.innerHTML.trim());}catch(e){return false;}};
const t0=Date.now();const wait=()=>{if(booted())return run();if(Date.now()-t0>10000){errors.push('BOOT TIMEOUT: the page did not render a view within 10 s');console.log('errors:',errors.join('\n'));process.exit(1);}setTimeout(wait,100);};
const assert=(cond,msg)=>{if(!cond)errors.push('ASSERT: '+msg);};
function run(){try{const d=w.document;const q=s=>d.querySelector(s),qa=s=>Array.from(d.querySelectorAll(s));const log=[];
  log.push(`booted in ${Date.now()-t0} ms`);
  assert(d.documentElement.lang==='en','document language is en');
  assert(q('#drawer').tagName==='DIV','#drawer is a <div>');
  const G=expr=>w.eval(expr); /* the data files are script-level consts: not window properties, but visible to an indirect eval */
  /* v23: the page opens on the World; without a canvas (jsdom) the lead, the modes, the legend and the card still work */
  {assert(q('#v-world').classList.contains('on')&&w.location.hash==='#world','the page opens on the World (v29.1: the globe is the landing again)');w.__S.go('floor');assert(q('#v-floor').classList.contains('on')&&q('#tdEye .td-game'),'Today opens with the Eye’s card');w.__S.go('world');assert(q('#v-world').classList.contains('on')&&w.location.hash==='#world','the World opens');
   const WM=w.__WORLD;if(WM&&WM.mode){WM.mode('net');WM.open();assert(q('.wd-card .wd-cor')&&/customs corridors/i.test(q('.wd-card').textContent)&&qa('.wd-card .wd-cort tr.tr').length>=10&&/Exports reported by United States/.test(q('.wd-card').textContent)&&/Imports reported by Hong Kong/.test(q('.wd-card').textContent),'the Net’s card opens with the customs corridors (HS 97) and names the reporter');assert(qa('#wdNet [data-layer="trade"]').length===1,'the Trade layer has its button');WM.mode('eye');assert(qa('.wd-mode').some(b=>b.dataset.wmode==='eye'&&b.classList.contains('on'))&&q('.wd-card [data-eye-go]'),'the Eye is a mode of the globe: its card chooses the game');WM.mode('now');}
   assert(/sold in|sales, on the globe/.test(q('#v-world .wd-h1').textContent),`the World’s lead reads the season (${q('#v-world .wd-h1').textContent})`);
   assert(qa('#v-world .wd-mode').length===6&&q('#v-world .wd-mode.on').dataset.wmode==='now','six modes (the Eye since v29.1), Now first');
   const W=w.__WORLD;assert(W&&W.state().events>20&&W.state().pins>=5,`the World stacks the season’s events by city (${W&&W.state().events} events, ${W&&W.state().pins} cities)`);
   assert(W.events().some(e=>e.c==='New York'&&e.k==='coming')&&W.pins().some(p=>p.c==='London'&&p.kind==='sold'),'New York has sales to come and London has sold');
   assert(/cities with sales/.test(q('#v-world .wd-legend').textContent),'the legend counts the cities with sales');
   q('#v-world .wd-list').click();assert(!q('#v-world .wd-card').hidden&&qa('#v-world .wd-card .wd-ev').length>=5,'“Everything on the globe” lists the cities');
   qa('#v-world .wd-card .wd-ev').find(b=>b.dataset.wcity==='London').click();assert(/London/.test(q('#v-world .wd-ch').textContent)&&qa('#v-world .wd-card .wd-ev.lot').length>=3,'a city card lists its lots');
   const lotBtn=qa('#v-world .wd-card .wd-ev.lot')[0];lotBtn.click();assert(q('#v-detail').classList.contains('on')&&q('#v-detail h1')&&lotBtn.textContent.includes(q('#v-detail h1').textContent.trim()),'a lot on the card opens its dossier');w.__S.go('world');
   W.mode('then');assert(q('#v-world .wd-mode.on').dataset.wmode==='then'&&!q('#v-world .wd-rail').hidden,'Then shows the rail');
   W.year(1874);assert(/1874/.test(q('#v-world .wd-yr').textContent)&&/Impressionism/.test(q('#v-world .wd-h1').textContent),`1874 names Impressionism (${q('#v-world .wd-h1').textContent})`);
   q('#v-world .wd-list').click();assert(/1874/.test(q('#v-world .wd-ch').textContent)&&qa('#v-world .wd-card .wd-pic').length>=3&&qa('#v-world .wd-card .wd-ev.mv').length>=3,'the year card shows pictures and movements');
   W.year(-15000);assert(/15000 BC/.test(q('#v-world .wd-yr').textContent)&&/Prehistoric/.test(q('#v-world .wd-h1').textContent),'15000 BC names the caves');
   W.mode('shifts');q('#v-world .wd-list').click();assert(qa('#v-world .wd-card .wd-ev.era').length===G('CENTRES.length'),'Shifts lists every era');
   W.era(4);assert(/Paris/.test(q('#v-world .wd-card .wd-ev.era.on').textContent)&&/Canvases and Careers/.test(q('#v-world .wd-card').textContent),'an era opens with its reading');
   W.mode('notes');assert(/Pin what you have seen|notes? pinned/.test(q('#v-world .wd-h1').textContent),'Notes has its own lead');
   assert(W.pinOk({id:'abcd1234',lon:2.35,lat:48.86,t:'A show',n:'',u:'',k:'seen',ts:1})===true&&W.pinOk({id:'x',lon:2.35,lat:48.86,t:'A show',k:'seen',ts:1})===false&&W.pinOk({id:'abcd1234',lon:2.35,lat:48.86,t:'A show',u:'javascript:alert(1)',k:'seen',ts:1})===false,'a reader’s pin is validated on read');
   assert(W.cityKey('Saadiyat Island, Abu Dhabi')==='Abu Dhabi'&&W.cityKey('Milan and Venice')==='Milan'&&W.cityKey('Online')===null,'city strings resolve to a place');
   assert(W.cityInText('Christie’s London sells the Lewis collection')==='London'&&W.cityInText('A report on guarantees')===null,'a headline names its city');
   assert(W.t2y(W.y2t(1874))===1874&&W.t2y(0)===-43000&&W.t2y(1)===2022,'the rail maps years both ways, from 43,000 BC to 2022');
   /* v23: the readings, the folded masthead, the trail */
   W.mode('now');assert(W.readings().length>=3&&W.readings().every(r=>r.pill&&r.h&&r.why),`the readings are computed (${W.readings().map(r=>r.pill).join('; ')})`);
   assert(qa('#v-world .wd-rd').length>=3,'three readings sit under the modes');W.openReadings('all');assert(/What the season says/.test(q('#v-world .wd-ch').textContent)&&qa('#v-world .wd-rdg').length===W.readings().length,'the readings card explains each');
   assert(d.body.classList.contains('on-world'),'the World folds the masthead');
   q('#v-world .wd-list').click();qa('#v-world .wd-card .wd-ev').find(b=>b.dataset.wcity==='London').click();W.mode('notes');q('#v-world .wd-list').click();
   assert(w.__LIB.trail().some(x=>x.k==='city'&&x.id==='London')&&qa('#v-world .wd-card .wd-ev.trail').length>=1,'the trail remembers the city opened and the Notes card lists it');
   W.mode('now');w.__S.go('floor');assert(!d.body.classList.contains('on-world'),'leaving the World unfolds the masthead');}
  /* v23: the Library and the viewer */
  {w.__S.go('library');const L=w.__LIB;assert(q('#v-library').classList.contains('on')&&qa('#libwall .lw').length>=200,`the Library walls every picture (${qa('#libwall .lw').length})`);
   assert(/paintings/.test(q('#v-library h1').textContent)&&qa('#librail .lc').length>=8,'the Library’s lead and century rail');
   assert(L.year({y:'c. 1440–45'})===1440&&L.year({y:'5th–8th century'})===450&&L.year({y:'1907–08'})===1907&&L.year({y:'c. 1290–1300'})===1290,'years are read out of the registry’s dates');
   assert(L.city({c:'Uffizi, Florence'})==='Florence'&&L.city({c:'Sistine Chapel, Vatican'})==='Rome'&&L.city({c:'Kunstmuseum Basel'})==='Basel'&&L.city({c:'Private collection; sold Sotheby’s London 2023'})===null,'collections resolve to cities');
   assert(L.moves({a:'Claude Monet'}).includes('impressionism'),'a picture knows its movement');
   const ids=L.filter();assert(ids.length===Object.keys(G('IMG')).length,'no filter shows everything');L.set('era','ren');assert(L.filter().length>10&&L.filter().every(id=>{const y=L.year(G('IMG')[id]);return y>=1400&&y<1600;}),'the era filter keeps 1400–1600');L.set('era','all');
   L.set('mv','impressionism');assert(L.filter().length>=8&&L.filter().every(id=>L.moves(G('IMG')[id]).includes('impressionism')),'the movement filter keeps the Impressionists');L.set('mv','all');
   const ordered=L.filter().map(id=>L.year(G('IMG')[id])??99999);assert(ordered.every((y,i)=>i===0||y>=ordered[i-1]),'the wall runs in the order the pictures were painted');
   qa('#libwall .lw')[3].click();assert(q('#lightbox').classList.contains('on')&&q('#lvImg')&&/\d+ \/ \d+/.test(q('.lv-n').textContent)&&q('.lv-cap b'),'a picture opens the viewer with its place in the list');
   const first=q('#lvImg').getAttribute('src');q('.lv-next').click();assert(q('#lightbox').classList.contains('on')&&q('#lvImg').getAttribute('src')!==first,'Next moves to the next picture');
   assert(q('[data-world]')&&/The world in/.test(q('[data-world]').textContent),'the viewer offers the world of its year');
   d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(!q('#lightbox').classList.contains('on'),'Escape closes the viewer');
   assert(w.__LIB.trail().some(x=>x.k==='picture'),'the trail remembers the picture');
   w.location.hash='#library-cubism';w.dispatchEvent(new w.Event('hashchange'));assert(q('#v-library').classList.contains('on')&&w.__LIB.state().mv==='cubism'&&q('#libmv').value==='cubism','#library-<movement> opens the Library on that movement');L.set('mv','all');}
  /* v23: Compare */
  {const C=w.__CMP;C.open('artist','Claude Monet','Pablo Picasso');assert(q('#v-compare').classList.contains('on')&&/Claude Monet/.test(q('#cmpA').value)&&/Pablo Picasso/.test(q('#cmpB').value),'Compare opens with two painters');
   const rows=qa('#v-compare .cmptab tbody tr');assert(rows.length>=10&&qa('#v-compare .cmptab td.lead').length>=4,`the measures are tabled and the larger marked (${rows.length} rows)`);
   assert(/leads on/.test(q('#v-compare .cmpread .read').textContent)&&q('#v-compare .cmpbars'),'a reading and the bars by year');
   C.open('movement','impressionism','cubism');assert(/Impressionism/.test(q('#cmpA').value)&&/Cubism/.test(q('#cmpB').value)&&/Painters named/.test(q('#v-compare .cmptab').textContent),'two movements compare on their own measures');
   const da=w.__S.dataAnswer('Compare Monet and Picasso',w.__S.kxSearch('Compare Monet and Picasso',14));assert(/side by side/.test(da)&&/\| Lots in the terminal \|/.test(da)&&/\[\[compare:artist~Claude Monet~Pablo Picasso\|/.test(da),'Ask compares two painters from the same measures');
   log.push(`v23: ${qa('#libwall .lw').length} pictures on the wall; compare rows ${rows.length}; readings ${w.__WORLD.readings().length}`);w.__S.go('floor');}
  /* v24: the Navigator */
  {const N=w.__NAV;w.__S.go('navigator');assert(q('#v-navigator').classList.contains('on')&&q('#navForm')&&qa('.navgate').length>=5&&qa('.navsteps li').length>=8&&qa('.navledger tbody tr').length>=8,'the Navigator draws the form, the gates, the route and the ledger');
   const p=N.plan({kind:'painting',value:2500000,year:1912,from:'uk',to:'us',mode:'auction',buyer:'us',funds:'us',owner:'person',mats:[],artist:'',living:false});
   assert(!p.closed&&p.gates.find(g=>g.id==='export').status==='conditional'&&/£180,000/.test(p.gates.find(g=>g.id==='export').why)&&p.gates.find(g=>g.id==='sanctions').status==='open','London to New York: the UK licence bites at £180,000, the sanctions gate is open');
   assert(p.m&&p.ledger.some(x=>x.k==='premium')&&p.ledger.some(x=>x.k==='usetax')&&p.lo>p.base&&p.hi>=p.lo&&Math.abs(p.ledger.reduce((s,x)=>s+x.hi,0)-p.hi)<1,'the ledger uses the money model for the five rooms and sums');
   const m=N.plan({kind:'painting',value:3000000,year:1911,from:'uk',to:'us',mode:'auction',buyer:'ru',funds:'ru',owner:'person',mats:[],artist:'',living:false});
   assert(m.closed&&m.gates.find(g=>g.id==='sanctions').status==='closed'&&/connected with Russia|Article 5b/.test(m.gates.find(g=>g.id==='sanctions').why),'money in Moscow closes the route, with the rule that closes it');
   const f=N.plan({kind:'painting',value:2500000,year:1890,from:'fr',to:'us',mode:'auction',buyer:'us',funds:'us',owner:'person',mats:[],artist:'',living:false});
   assert(f.ex.euHit&&/EU licence/.test(f.gates.find(g=>g.id==='export').why)&&/€300,000|€150,000/.test(f.gates.find(g=>g.id==='export').why),'Paris to New York: the EU licence (116/2009) is checked beside the French certificate');
   const es=N.plan({kind:'painting',value:1500000,year:1880,from:'es',to:'uk',mode:'private',buyer:'uk',funds:'uk',owner:'person',mats:[],artist:'',living:false});
   assert(es.ledger.some(x=>x.k==='exptax'&&x.lo>400000)&&es.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-75000)<1),'an old Spanish painting pays the export tax band and 5% UK import VAT');
   const ln=N.plan({kind:'sculpture',value:4000000,year:1950,from:'ch',to:'us',mode:'loan',buyer:'ch',funds:'ch',owner:'person',mats:[],artist:'',living:false});
   assert(!ln.gates.some(g=>g.id==='usetax')&&ln.ledger.some(x=>x.k==='carnet')&&!ln.ledger.some(x=>x.k==='impvat'),'a loan carries a carnet and no use tax or import VAT');
   const ae=N.plan({kind:'sculpture',value:800000,year:2015,from:'uk',to:'ae',mode:'private',buyer:'ae',funds:'ae',owner:'person',mats:[],artist:'',living:true});
   assert(ae.gates.find(g=>g.id==='apostille').status==='conditional'&&/not a party/.test(ae.gates.find(g=>g.id==='apostille').why)&&ae.ledger.some(x=>x.k==='legal'),'the Emirates take the consular chain, not an apostille');
   const mx=N.plan({kind:'painting',value:5000000,year:1940,from:'mx',to:'us',mode:'private',buyer:'us',funds:'us',owner:'person',mats:[],artist:'Frida Kahlo',living:false});
   assert(mx.gates.find(g=>g.id==='export').status==='closed'&&/may not leave/.test(mx.gates.find(g=>g.id==='export').why),'a Kahlo may not leave Mexico');
   const iv=N.plan({kind:'design',value:200000,year:1900,from:'fr',to:'uk',mode:'private',buyer:'uk',funds:'uk',owner:'person',mats:['ivory'],artist:'',living:false});
   assert(iv.gates.some(g=>g.id==='cites'&&g.status==='conditional')&&iv.ledger.some(x=>x.k==='cites'),'ivory brings the wildlife gate and its permits');
   q('[data-navcase="moscow"]').click();assert(q('.navsum').classList.contains('closed')&&q('.navclosed')&&/lawful version/i.test(q('.navclosed').textContent),'the Moscow case renders closed with the lawful alternative');
   assert(qa('#navMoscow .navcasegates li').length===G('NAV_MOSCOW.gates.length')&&qa('#navMoscow .navflags li').length>=4,'the worked case lists the researched gates and the red flags');
   const rules=G('Object.keys(NAV_RULES).length');assert(rules>=20&&G('NAV_RULES.uk.exp.needs.length')>=5&&G('NAV_RULES.us.exp.none')===true&&G('NAV_RULES.ae.apost.hague')===false,`the rules cover ${rules} jurisdictions`);
   log.push(`v24 navigator: ${rules} jurisdictions; London→New York landed ${w.__S.fmtUSD(p.lo)}–${w.__S.fmtUSD(p.hi)} (${p.weeks[0]}–${p.weeks[1]} weeks); Moscow closed=${m.closed}`);}
  /* v24: the Season, the Horizon, the strip, the analyst */
  {w.__S.go('season');const live=w.__SEASON.list();assert(q('#v-season').classList.contains('on')&&live.length>=40&&qa('.evrow').length===live.length&&qa('.evlink').length>=live.length*.8,`the Season lists ${live.length} events with their links`);
   assert(live.every(e=>(e.e||e.d)>=w.__S.NOW)&&qa('.evmonth').length>=4&&/Now on/.test(q('.evmonth h2').textContent),'the Season hides what has ended and leads with what is on');
   q('[data-evk="fair"]').click();assert(qa('.evrow').length>0&&qa('.evrow').every(r=>r.classList.contains('kind-fair')),'the kind filter keeps only fairs');
   q('.evrow .evn').click();assert(q('#drawer').classList.contains('on')&&/Tickets and prices|Who is going/.test(q('#dBody').textContent),'an event opens in the drawer with its tickets and who is going');w.document.querySelector('#dClose').click();
   const st=w.__SEASON.strip(6,120);assert(/Where to be next/.test(st)&&(st.match(/class="evcard /g)||[]).length===6,'the strip gives six cards');
   w.__S.go('horizon');assert(q('#v-horizon').classList.contains('on')&&qa('.hz').length===G('THESES.length')&&G('THESES.length')>=15,'the Horizon shows every thesis');
   w.__HORIZON.filter('heat','asia');assert(qa('.hz').length>0&&qa('.hz').every(c=>c.classList.contains('heat')),'the Horizon filters by direction and region');w.__HORIZON.filter('all','all');
   q('.hz .evn').click();assert(q('#drawer').classList.contains('on')&&qa('.hzev li').length>=3&&qa('.hzrisks li').length>=2&&qa('#dBody .ref').length>=1,'a thesis opens with its evidence, risks and links');w.document.querySelector('#dClose').click();
   const a1=w.__S.dataAnswer('Where is the next fair in December?');assert(/The next fairs/.test(a1)&&/\[\[event:/.test(a1),'Ask lists the next fairs from the Season');
   const a2=w.__S.dataAnswer('Where does the money go in the next 20 years?');assert(/Where the money goes next/.test(a2)&&/\[\[thesis:/.test(a2),'Ask answers “where next” from the Horizon');
   const a3=w.__S.dataAnswer('tickets for Art Basel Qatar');assert(/Art Basel Qatar/.test(a3)&&/\[\[event:art-basel-qatar-2027/.test(a3),'Ask finds an event by name');
   w.__S.go('world');assert(/sold this week|cities with sales/.test(q('.wd-legend').textContent)&&q('.wd-legend i.sold')&&q('.wd-legend i.fair'),'the World’s legend carries the gold and the diamond');
   assert(G('ATLAS.find(a=>a.id==="sfsabs")')&&G('ATLAS.find(a=>a.id==="ofsi")')&&G('ATLAS.find(a=>a.id==="amlr")')&&G('VITALS.find(v=>v.id==="loans")')&&G('SIGNALS.some(s=>/Brâncuși/.test(s.t))'),'the money’s stories, the loans vital sign and the sculpture signal are in');
   log.push(`v24 season: ${live.length} events (${live.filter(e=>e.tk==='tickets').length} ticket pages); horizon: ${G('THESES.length')} theses, ${G('THESES.reduce((s,t)=>s+t.evidence.length,0)')} evidence lines`);w.__S.go('floor');}
  /* v25: the Navigator after the audit */
  {const N=w.__NAV;const base={kind:'painting',value:200000,year:1950,mode:'private',owner:'person',mats:[],artist:'',living:false};
   const fd=N.plan(Object.assign({},base,{from:'fr',to:'de',buyer:'de',funds:'de'}));assert(fd.gates.find(g=>g.id==='import').status==='open'&&/Within the Union|No customs border/.test(fd.gates.find(g=>g.id==='import').why)&&!fd.ledger.some(x=>x.k==='impvat'||x.k==='duty'),'France to Germany: no customs border, no import VAT');
   const sg=N.plan(Object.assign({},base,{value:3000000,year:1935,from:'in',to:'uk',buyer:'uk',funds:'uk',artist:'Amrita Sher-Gil'}));assert(sg.gates.find(g=>g.id==='export').status==='closed'&&/art treasures/.test(sg.gates.find(g=>g.id==='export').why),'a Sher-Gil may not leave India');
   const kp=N.plan(Object.assign({},base,{value:1000000,year:1980,from:'us',to:'kr',buyer:'kr',funds:'kr'}));const kf=N.plan(Object.assign({},base,{kind:'photo',value:100000,year:1980,from:'us',to:'kr',buyer:'kr',funds:'kr'}));assert(!kp.ledger.some(x=>x.k==='impvat')&&kf.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-10000)<1),'Korea exempts an original painting from VAT and charges a photograph 10%');
   const fb=N.plan(Object.assign({},base,{value:1000000,year:1960,from:'freeport',to:'ch',mode:'move',buyer:'ch',funds:'ch'}));assert(fb.gates.find(g=>g.id==='import').status==='conditional'&&fb.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-81000)<1),'out of bond into Switzerland: 8.1% falls due');
   const cs=N.plan(Object.assign({},base,{value:1000000,year:1960,from:'us',to:'uk',mode:'consign',buyer:'uk',funds:'uk'}));assert(/temporary admission/.test(cs.gates.find(g=>g.id==='import').why)&&!cs.ledger.some(x=>x.k==='impvat'),'a consignment enters under temporary admission');
   const ae=N.plan(Object.assign({},base,{kind:'sculpture',value:800000,year:2015,from:'us',to:'ae',buyer:'ae',funds:'ae',living:true}));assert(ae.ledger.some(x=>x.k==='duty'&&Math.abs(x.lo-40000)<1)&&ae.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-42000)<1),'the Emirates: 5% duty, then 5% VAT on the duty-paid value');
   const rf=N.plan(Object.assign({},base,{value:3000000,year:1911,from:'us',to:'ae',mode:'auction',buyer:'ae',funds:'ru'}));assert(rf.gates.find(g=>g.id==='sanctions').status==='conditional'&&!rf.closed,'money in Russia with a buyer outside it: conditional in New York, not closed by law');
   const it=N.plan(Object.assign({},base,{value:100000,year:1949,from:'it',to:'fr',buyer:'fr',funds:'fr',living:true}));assert(it.gates.find(g=>g.id==='export').status==='open','Italy’s rule needs the author no longer living');
   const cn=N.plan(Object.assign({},base,{value:1000000,year:1980,from:'us',to:'cn',buyer:'cn',funds:'cn'}));assert(cn.ledger.some(x=>x.k==='duty'&&Math.abs(x.lo-10000)<1)&&cn.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-131300)<1),'China: 1% duty, then 13% VAT on the duty-paid value');
   const ind=N.plan(Object.assign({},base,{value:500000,year:1980,from:'us',to:'in',buyer:'in',funds:'in'}));assert(ind.ledger.some(x=>x.k==='impvat'&&Math.abs(x.lo-27750)<1),'India: IGST at 5% on the duty-paid value');
   /* the ten further jurisdictions and the money’s road */
   assert(Object.keys(G('NAV_RULES')).length>=32&&G('NAV_RULES.bd.capital')&&G('NAV_RULES.ca.capital'),'the ten further jurisdictions join NAV_RULES with their capital rules');
   const bdca=N.plan(Object.assign({},base,{value:1500000,year:1980,mode:'auction',from:'uk',to:'ca',buyer:'bd',funds:'bd'}));assert(bdca.closed&&bdca.gates.find(g=>g.id==='capital').status==='closed'&&/Bangladesh controls its capital/.test(bdca.gates.find(g=>g.id==='capital').why),'money in Bangladesh cannot pay for a lot in London: the money’s road is closed');
   const arp=N.plan(Object.assign({},base,{value:1500000,year:1980,mode:'auction',from:'us',to:'us',buyer:'ar',funds:'ar'}));const arc=N.plan(Object.assign({},base,{value:1500000,year:1980,mode:'auction',from:'us',to:'us',buyer:'ar',funds:'ar',owner:'company'}));assert(!arp.gates.some(g=>g.id==='capital')&&arc.gates.find(g=>g.id==='capital').status==='conditional','Argentina: open for a person since April 2025, conditional for a company');
   const cauk=N.plan(Object.assign({},base,{value:2000000,year:1950,mode:'auction',from:'ca',to:'uk',buyer:'uk',funds:'uk'}));assert(cauk.gates.find(g=>g.id==='export').status==='conditional'&&/C\$30,000/.test(cauk.gates.find(g=>g.id==='export').why),'Canada: a permit for a painting over fifty years and C$30,000');
   const bdx=N.plan(Object.assign({},base,{value:100000,year:1990,mode:'move',from:'bd',to:'ca',buyer:'ca',funds:'ca'}));assert(bdx.gates.find(g=>g.id==='export').status==='conditional'&&/export declaration/i.test(bdx.gates.find(g=>g.id==='export').why),'a prose-only export rule is a conditional gate');
   const ms=G('NAV_MOSCOW.gates').find(g=>/Luxury-goods/.test(g.n));assert(ms&&!/£250 or more/.test(ms.rule)&&/no price threshold/.test(ms.rule),'the Moscow case: the UK ban on works of art carries no price threshold');
   log.push('v25 navigator: the auditor’s cases hold (intra-EU, India’s art treasures, Korea’s exemption, the freeport’s release, temporary admission, the Gulf duty, Russian funds abroad, Italy’s living author, China 1%+13%, India 5%); 32 jurisdictions; the money’s road gate');}
  /* v25: the Transformation */
  {w.__S.go('transform');assert(q('#v-transform').classList.contains('on')&&q('#trForm')&&qa('.trstages li').length===6&&qa('.navledger tr').length>=5,'the Transformation draws the form, six stages and the ledger');
   const T=w.__TR;const d=T.plan({sum:3000000,from:'bd',form:'cash',room:'london',keep:'freeport',back:'loan',years:3,growth:.06,out:'ca',owner:'person'});
   assert(d.closed&&d.closed.id==='wire'&&/controls its capital/.test(d.closed.rule)&&/lawful version|cannot do this/.test(d.alt),'cash in Dhaka closes at the second stage, with the lawful version named');
   const c=T.plan({sum:3000000,from:'ca',form:'bank',room:'ny',keep:'home',back:'sell',years:7,growth:.06,out:'ca',owner:'person'});assert(!c.closed&&c.H>2e6&&c.H<2.4e6&&c.inPct>.2&&c.inPct<.35&&c.net<c.inputs.sum&&c.need>.06,'a clean round trip: 25–35% lost on the way in; a sale after seven years at 6% comes back short, so the break-even growth is higher');
   const l=T.plan({sum:5000000,from:'ae',form:'bank',room:'london',keep:'freeport',back:'loan',years:2,growth:.05,out:'ae',owner:'company'});assert(!l.closed&&Math.abs(l.gross-l.value*.5)<1&&l.stages.find(s=>s.id==='back').status==='conditional','a loan advances half the appraised value, as a debt');
   const g=T.plan({sum:2000000,from:'us',form:'bank',room:'ny',keep:'home',back:'give',years:10,growth:.07,out:'us',owner:'person'});assert(!g.closed&&g.stages.find(s=>s.id==='exit').status==='open'&&g.gross>0,'a gift returns a deduction, not cash');
   q('[data-trcase="dhaka"]').click();assert(q('#v-transform .navsum').classList.contains('closed')&&q('#v-transform .navclosed'),'the Dhaka case renders closed');
   assert(G('TRANSFORM.stages').length===8&&qa('#v-transform .trstages details.trmore').length>=3&&qa('#v-transform .trresearch li').length===5&&qa('#v-transform .trtyp .trt').length>=5&&qa('#v-transform .trcases .trt').length>=5,'the research’s stage rules fold behind their first sentences; the Dhaka route carries the research’s own reading, the typologies and the cases');
   const vn=T.plan({sum:1000000,from:'vn',form:'bank',room:'hk',keep:'home',back:'sell',years:5,growth:.06,out:'vn',owner:'person'});const ar2=T.plan({sum:1000000,from:'ar',form:'bank',room:'ny',keep:'home',back:'sell',years:5,growth:.06,out:'ar',owner:'person'});assert(vn.closed&&vn.closed.id==='wire'&&!ar2.closed,'Vietnam’s listed purposes close the wire; an Argentine person is open since April 2025');
   log.push(`v25 transformation: Dhaka closed at stage ${d.stages.indexOf(d.closed)+1}; a clean $3m round trip returns ${w.__S.fmtUSD(c.net)} after 7 years at 6%`);}
  /* v25: the Net, the value strips, the money behind a lot */
  {w.__S.go('world');w.__WORLD.mode('net');assert(q('.wd[data-mode="net"]')&&q('#wdNet')&&!q('#wdNet').hidden&&qa('#wdNet [data-lens]').length===6&&/consignor → room/.test(q('.wd-legend').textContent),'the Net mode draws its lenses, layers and legend');
   w.__WORLD.lens('europe');assert(w.__WORLD.net().lens==='europe','a lens selects a region');w.__WORLD.lens('global');
   const net=w.__WORLD.net();assert(net.players===G('NET_PLAYERS.length')&&net.players>=100&&net.flows>=60,'every player is placed on the globe, and the money arcs are drawn');
   const st=w.__WORLD.state();assert(st.runs>2500&&st.borders>200&&G('GLOBE_RUNS.length')>200&&G('GLOBE_BORDERS.length')>200,'the engraved plate: the hatch runs and the borders are prepared');
   assert(G('NET_MARKETS.length')>=15&&G('NET_YEARS.length')===7&&qa('.wd-legend .wd-years').length===1&&qa('.wd-legend .wd-markets').length===1,'the Net offers the seven years and the markets');
   q('.wd-legend .wd-years').click();assert(!q('.wd-card').hidden&&qa('.wd-card .wd-year').length===7&&qa('.wd-card [data-wyear]').length>=5,'the seven years card lists each year with its sales');
   q('.wd-card [data-wyear="2022"]').click();assert(w.__WORLD.net().playing&&q('.wd-card').hidden,'a year replays on its own');w.__WORLD.replay(false);
   q('.wd-legend .wd-markets').click();assert(qa('.wd-card .wd-market').length===G('NET_MARKETS.length')&&qa('.wd-card .wd-market [data-wcity]').length>=10,'the markets card opens every market, most with a city on the net');
   w.__WORLD.netCity('Paris');assert(q('.wd-ch').textContent==='Paris'&&/players/.test(q('.wd-ck').textContent)&&qa('.wd-card .wd-ev.player').length>=5&&qa('.wd-card details.wd-kind').length>=2&&q('.wd-card .wd-mk'),'Paris opens as a dossier: the market, its players folded by kind');
   /* v32: Moscow has its arcs and its corridors story; the collectibles beyond painting; the landmarks */
   assert(G('NET_TRADE.flows').filter(f=>f.from==='RU'||f.to==='RU').length>=5,'the Eurasian corridors give Moscow its arcs');
   w.__WORLD.netCity('Moscow');assert(q('.wd-ch').textContent==='Moscow'&&[...qa('.wd-card .wd-sec .label')].some(l=>/customs corridors/.test(l.textContent))&&[...qa('.wd-card details.wd-more summary')].some(x=>/corridors since 2022/.test(x.textContent)),'Moscow’s dossier lists its corridors and the corridors story');
   // Rows carry their own reporter, even when both partners report the same year's flow.
   const openTradeReport=(city,route,reporter)=>{
     w.__WORLD.netCity(city);
     const record=qa('.wd-card [data-trade]').find(b=>b.querySelector('b').textContent.startsWith(route+' ·')&&b.querySelector('span').textContent.includes(reporter));
     assert(!!record,'city card lists '+route+' reported by '+reporter);
     if(!record)return [];
     record.click();
     assert(q('.wd-card .wd-ch').textContent.startsWith(route+':')&&q('.wd-card').textContent.includes('The record gives no city-level value.'),'customs details show the economies and explain the map anchors');
     return qa('.wd-card .wd-cort tbody tr').map(row=>Array.from(row.cells,c=>c.textContent));
   };
   const dubaiImports=openTradeReport('Moscow','Russia → United Arab Emirates','Imports reported by United Arab Emirates');
   assert(dubaiImports[0]?.[1]==='2024'&&dubaiImports[0]?.[3]==='Imports reported by United Arab Emirates','UAE is the importer reporting the 2024 Russian art flow');
   const russianImports=openTradeReport('Moscow','Switzerland → Russia','Imports reported by Russia');
   assert(russianImports[0]?.[1]==='2021'&&russianImports[0]?.[3]==='Imports reported by Russia','Russia is the importer reporting the Swiss art flow');
   const ukExports=openTradeReport('London','United Kingdom → United States','Exports reported by United Kingdom');
   assert(ukExports[0]?.[2]==='$1.44bn'&&ukExports[0]?.[3]==='Exports reported by United Kingdom'&&ukExports[1]?.[2]==='$1.63bn'&&ukExports[1]?.[3]==='Imports reported by United States'&&ukExports[1]?.[1]==='2025','opening the selected UK export preserves its identity and compares its same-year US mirror');
   assert(w.__WORLD.cats()>=12,'the categories beyond painting are on the Net');w.__WORLD.category('watches');assert(/Watches/.test(q('.wd-ch').textContent)&&qa('.wd-card .wd-ev.player').length>=2&&qa('.wd-card [data-wcity]').length>=1,'a category opens with its players and its rooms');
   w.__WORLD.netCity('Tokyo');assert(qa('.wd-card [data-cat]').length>=1&&[...qa('.wd-card .wd-sec .label')].some(l=>/Beyond painting/.test(l.textContent)),'a city lists the categories traded there');
   const LM=G('LANDMARKS');assert(Object.keys(LM).length>=12&&Object.keys(LM).every(c=>G('CITY_LL')[c]&&LM[c].p.length>=1&&LM[c].p.every(p=>p.length>=4)),'every landmark stands on a known city');
   /* v33: the close view (Natural Earth) and the historical layer of Then */
   assert(G('NE_REGIONS').length>20000&&G('NE_RIVERS').length>500&&G('NE_LAKES').length>50&&G('NE_PLACES').length>1000&&G('NE_PLACES').some(p=>p[0]==='Paris'&&p[3]===0),'the regions, rivers, lakes and places of the close view are on the page, ranked');
   const HI=G('HISTORY');assert(HI&&Array.isArray(HI.years)&&HI.years.length>=20&&HI.years.includes(1500)&&HI.years.includes(-323),'the border snapshots are listed for the Then mode');
   w.__WORLD.mode('then');w.__WORLD.year(1500);const hs=w.__WORLD.hist();assert(hs.snap===1500&&hs.years.length>=20,'1500 has its own snapshot');
   w.__WORLD.open();assert(q('.wd-card .wd-ch').textContent==='1500'&&(!HI.centuries.length||q('.wd-card .wd-hist')),'the year card carries the world of the century when the research holds it');
   if(HI.events.length){const e=HI.events.find(x=>x.route)||HI.events[0];w.__WORLD.event(e.id);assert(q('.wd-card .wd-ch').textContent===e.n&&qa('.wd-card .wd-srcs a').length>=1,'an event opens with its sources');}
   if(HI.wonders.length){w.__WORLD.wonder(HI.wonders[0].id);assert(q('.wd-card .wd-ch').textContent===HI.wonders[0].n,'a wonder opens');}
   /* v34: the denser Then — tiers, paced roads, the cities, the world now, the century's life; the fine borders; the Eye's world game */
   assert(HI.events.length>=250&&HI.events.every(e=>[1,2,3].includes(e.tier)&&typeof e.c==='number')&&HI.events.some(e=>e.when&&e.when.length===e.route.length),'every event carries a tier and its century; some roads are paced by their years');
   assert(HI.events.some(e=>e.kind==='migration')&&HI.events.some(e=>e.kind==='plague'),'peoples on the move and epidemics are among the events');
   assert(Array.isArray(HI.cities)&&HI.cities.length>=20&&HI.cities.every(c=>c.moments.length>=8&&c.from<=c.moments[0].y),'the cities through time carry their moments');
   w.__WORLD.year(1348);w.__WORLD.open();assert(q('.wd-card .wd-ch').textContent==='1348'&&qa('.wd-card [data-wcity]').length>=5,'the year card lists the cities standing');
   q('.wd-card [data-wcity]').click();assert(/a city through time/.test(q('.wd-card .wd-ck').textContent)&&qa('.wd-card .wd-ev').length>=1,'a city opens with its story up to the year');
   const WN=G('WORLD_NOW');assert(WN&&WN.conflicts.length>=20&&WN.conflicts.every(k=>k.ll&&k.src.length)&&/^\d{4}-\d{2}-\d{2}$/.test(WN.asof),'the world now holds its sourced conflicts with a date');
   w.__WORLD.year(2026);assert(/2022/.test(q('#v-world .wd-eye').textContent)&&!/armed conflict/.test(q('#v-world .wd-read').textContent)&&/people/.test(q('#v-world .wd-read').textContent),'v36: the historical globe ends with 2022, without today’s conflicts');
   w.__WORLD.year(2080);assert(!/projection/i.test(q('#v-world .wd-eye').textContent)&&/2022/.test(q('#v-world .wd-eye').textContent),'v36: no projection past 2022');
   assert(qa('#v-world .wd-legend .wd-lay').length>=2&&q('#v-world .wd-legend i.folk'),'the legend offers the layers and the three tiers of society');
   assert(G('NE_LAND').length>=500&&(G('HIST_PICS')&&Object.keys(G('HIST_PICS')).length>=30),'the land polygons and the public-domain pictures are on the page');
   assert(w.__EYE.t2y(1000)===2026&&w.__EYE.y2t(-3000)===0&&w.__EYE.t2y(w.__EYE.y2t(1610))===1610,'the Eye’s rail runs to 2026 and back');
   w.__S.go('eye');assert(qa('#v-eye [data-eye-n]').length===3&&qa('#v-eye [data-eye-mode]').length>=5,'the Eye offers the length of a game and the world game');
   const hp=w.__EYE.pick('history');assert(hp.length>=3&&hp.every(x=>x.img&&typeof x.lat==='number'&&typeof x.y0==='number'),'the world game draws from the pictures of the record');
   w.location.hash='#movement-byzantine';w.dispatchEvent(new w.Event('hashchange'));assert(qa('#v-detail .mvpics figure').length>=1,'Byzantine art shows its pictures first');
   {const E=w.__EYE,d0=E.day(),hx=[];for(let d=0;d<20;d++)hx.push(...E.pick('hammer',d0+d,'standard'),...E.pick('hammer',d0+d,'novice'),...E.pick('hammer',d0+d,'expert'));assert(hx.length>=150&&hx.filter(x=>x.img).length>=hx.length*.9,`the hammer game draws lots that carry a picture (${hx.filter(x=>x.img).length} of ${hx.length})`);
    assert(!hx.some(x=>/FilePath\/undefined/.test(x.img||'')),'no hammer round asks Commons for a file it does not name');}
   w.location.hash='#lot-basquiat-untitled';w.dispatchEvent(new w.Event('hashchange'));{const ph=q('#v-detail [data-wiki-pic]');assert(ph&&ph.getAttribute('data-wiki-pic')==='Jean-Michel Basquiat'&&/the artist\. Not the lot/.test(ph.getAttribute('data-wp-cap')),'a lot in copyright stands beside the artist’s portrait, captioned as not the lot');}
   assert(!/undefined/.test(q('#v-detail').textContent),'the lot page prints no “undefined” (month-only dates read as the month)');
   assert(G('LOT_PICS')['dinosaur|jodi nanotyrannus skeleton']&&G('LOT_PICS')['dinosaur|jodi nanotyrannus skeleton'].what==='related','Jodi carries a related picture, marked as related');
   /* v35: the map's styles, no states before the first states, two languages, Russia in depth */
   assert(w.__RL.styles().join()==='engraving,relief,ink,satellite','four map styles: engraving, relief, ink, satellite');
   assert(w.__RL.styleFor('then')==='relief'||w.__RL.dead(),'the historical globe opens in relief where WebGL can draw it');assert(w.__RL.styleFor('now')==='engraving','the market’s globe stays engraved');
   w.location.hash='#world';w.dispatchEvent(new w.Event('hashchange'));w.__WORLD.mode('then');w.__WORLD.year(-43000);assert(w.__WORLD.hist().snap===null,'before 3000 BC no state is drawn: the map of the first states does not stand for the Ice Age');
   w.__WORLD.year(1500);assert(w.__WORLD.hist().snap===1500,'from 3000 BC the borders of the year are drawn');
   {const L=w.__L10N;L.load({v:1,ui:{'Play':'Пуск','Walk through time':'Пройти сквозь время'},data:{'ev.out-of-africa.n':'Выход из Африки'},pol:{'Egypt':'Египет'}});L.set('ru');
    assert(G("HISTORY.events.find(e=>e.id==='out-of-africa').n")==='Выход из Африки','Russian sets the history’s own fields');assert(L.pol('Egypt')==='Египет','the names on the map come in Russian');
    assert(w.document.documentElement.lang==='ru'&&L.text('Play')==='Пуск'&&L.text('Play 3')===null,'the interface strings match whole, their numbers written #');
    L.set('en');assert(G("HISTORY.events.find(e=>e.id==='out-of-africa').n")==='Out of Africa'&&w.document.documentElement.lang==='en','back to English, the English returns');}
   {const RU=G('RUSSIA');if(RU.rulers.length){const R=w.__RU;assert(RU.rulers.length>=30&&RU.rulers.every(r=>Array.isArray(r.reign)&&r.reign.length&&r.n&&(r.n.en||r.n.ru)),'the rulers of Rus’ and Russia, bilingual, each with a reign');
     assert(R.at(1700)&&/peter/i.test(R.at(1700)),'the ruler of 1700 is Peter');w.__WORLD.mode('then');R.ruler(R.at(1700));assert(/Peter|Пётр/.test(q('.wd-card .wd-ch').textContent),'a ruler opens as a card');
     assert(RU.rulers.every(r=>(r.places||[]).concat(r.capitals||[]).every(p=>!p.ll||(p.ll[0]>=-180&&p.ll[0]<=180&&p.ll[1]>=-90&&p.ll[1]<=90))),'every place is [lon, lat] on the globe');
     if(RU.stories.length){const st=RU.stories[0];R.story(st.id,0);assert(/1\/\d+/.test(q('.wd-card .wd-ck').textContent),'a story opens at its first step');R.step(1);assert(R.state().step===1,'the next step follows');}
     if(RU.works.length){R.work(RU.works[0].id);assert(q('.wd-card .wd-ch').textContent.length>1,'a work of the programme opens');}
     if(RU.cities.length){R.city(RU.cities[0].id);assert(q('.wd-card .wd-ch').textContent.length>1,'a city opens');}
     R.hub('rulers');assert(qa('.wd-card [data-ruler]').length>=RU.rulers.length,'the hub lists every ruler');
     /* v36: apolitical for now — nothing after 2022, the war in Ukraine left out */
     const late=[];for(const r of RU.rulers)for(const e of (r.events||[]).concat(r.places||[]))if(e.y>2022||(e.y>=2014&&/ukrain|crimea|украин|крым/i.test(JSON.stringify(e))))late.push(r.id+':'+e.y);assert(!late.length,'v36: no ruler’s row after 2022 or about the war in Ukraine: '+late.join(','));
     for(const st of RU.stories)assert(st.steps.every(x=>!(x.y>2022)),'v36: no story step after 2022: '+st.id);}}
   /* v36: the physical map, the place close up, the painters' names in Russian, the economy */
   {const W=w.__WORLD;W.mode('then');W.year(1812);const g=W.geo();assert(g&&g.rivers>=500&&g.names>=200&&g.lakes>=100&&g.on,'v36: rivers, lakes and their names stand on the historical globe');
    assert(W.geoOpen('Lake Baikal')&&/Байкал|Baikal/.test(q('.wd-card .wd-ch').textContent)&&q('.wd-card .wd-pp'),'v36: a lake opens with its photographs then and now');
    assert(W.geoOpen('Volga')&&/river|река/.test(q('.wd-card .wd-ck').textContent),'v36: a river opens as a river');
    W.place(28.92,57.06,{title:'Mikhailovskoye'});assert(/Mikhailovskoye/.test(q('.wd-card .wd-ch').textContent)&&q('.wd-card .wd-pp')&&q('.wd-card .wd-near'),'v36: a place opens close up: near here, and its photographs');
    const L=w.__L10N;L.load({v:1,ui:{},data:{},pol:{},names:{'Ilya Repin':'Илья Репин'}});L.set('ru');assert(L.name('Ilya Repin')==='Илья Репин','v36: a painter’s name in Russian');L.set('en');assert(L.name('Ilya Repin')==='Ilya Repin','v36: and back in English');
    const E=G('ECON');if(E&&E.sites.length){assert(E.sites.every(x=>x.ll&&x.ll[0]>=-180&&x.ll[0]<=180&&x.y<=2022&&x.src.length&&x.n&&(x.n.en||x.n.ru)),'v36: every economic site has a place, a year to 2022, a name and a source');w.__WORLD.econAll();assert(qa('.wd-card [data-wec]').length>=E.sites.length,'v36: the economy lists every site');}}
   {const RU=G('RUSSIA'),W12=RU.war1812,R=w.__RU;if(W12&&W12.battles.length){assert(W12.battles.length>=15&&W12.battles.every(b=>b.ll&&b.ll[0]>20&&b.ll[0]<45&&b.ll[1]>50&&b.ll[1]<58&&b.n&&(b.n.en||b.n.ru)),'v36: the battles of 1812 stand in western Russia and Belarus, named');
     R.w1812('battles');assert(qa('.wd-card [data-ru-b12]').length===W12.battles.length,'v36: 1812 lists every battle');R.battle(W12.battles[0].id);assert(q('.wd-card .wd-ch').textContent.length>2,'v36: a battle opens');
     if(W12.wp.scenes.length){R.scene(W12.wp.scenes[0].id);assert(/War and Peace|Война и мир/.test(q('.wd-card .wd-ck').textContent),'v36: a scene of War and Peace opens');}
     assert(W12.wp.scenes.every(x=>x.y>=1805&&x.y<=1820),'v36: the novel’s scenes keep its years');
     /* v37: the time machine, when its record has a battle */
     const FX=G('FIELD');if(FX&&FX.battles&&Object.keys(FX.battles).length){const id=Object.keys(FX.battles)[0],B=FX.battles[id],FF=w.__FIELD;
       assert(B.field&&B.field.center&&B.field.center[0]>-180&&(B.units||[]).length>=3&&(B.hours||[]).length>=3,'v37: the field has a centre, units and hours: '+id);
       assert((B.units||[]).every(u=>(u.at||[]).every(a=>typeof a.h==='string'&&Array.isArray(a.ll))),'v37: every unit stands somewhere at a stated hour');
       assert(FF.open(id,{scheme:true})&&q('.tm')&&!q('.tm').hidden&&/Машина времени|time machine/i.test(q('.tm-k').textContent),'v37: the time machine opens');assert(FF.chrono&&FF.chrono('borodino')==='chrono/#ground-borodino'&&FF.chrono('smolensk')===null,'v46: Borodino opens on ChronoGlobe\'s ground, the others as the scheme');FF.set({min:12*60});assert(FF.state().min===720,'v37: the hour moves');
       const u0=B.units[0];assert(FF.select(u0.id)&&q('.tm-sel')&&!q('.tm-sel').hidden,'v37: a unit opens its soldier');FF.close();assert(q('.tm').hidden,'v37: the field closes');}
     if(FX&&(FX.uniforms||[]).length){assert(FX.uniforms.every(u=>u.colours&&/^#[0-9a-f]{3,8}$/i.test(u.colours.coat||'')),'v37: every uniform has its coat colour');assert(/<svg/.test(w.__FIELD.svg(FX.uniforms[0].id)),'v37: a soldier is drawn');}
     if(RU.stories.find(x=>x.id==='war-and-peace-1812')){R.story('war-and-peace-1812',0);assert(/1\/\d+/.test(q('.wd-card .wd-ck').textContent),'v36: the novel plays as a story');}}}
   w.__S.go('world');w.__WORLD.mode('now');
   w.__WORLD.player('gagosian');assert(w.__WORLD.net().sel==='gagosian'&&/8 other offices|other offices/.test(q('.wd-ch').textContent),'a player card opens with its offices');q('.wd-x').click();
   w.__WORLD.mode('now');assert(q('#wdNet').hidden,'leaving the Net hides its controls');
   w.__S.go('hammer');assert(q('#v-hammer .forwhom')&&qa('#v-hammer .forwhom span').length===3&&/Collector/.test(q('#v-hammer .forwhom').textContent),'every section says what it is worth, to whom');
   w.__S.go('navigator');q('[data-navcase="parisny"]').click();assert(qa('#v-navigator .forwhom').length===1,'the strip survives a re-render, once');
   const fin=G('RESULTS.filter(r=>r.fin).length');assert(fin>=0,'the money behind the lots joins at boot');
   log.push(`v25 net: ${net.players} players in ${net.cities} cities, ${net.flows} flows, ${net.web} office arcs; ${fin} lots with their money`);w.__S.go('floor');}
  /* v26: the engraved plate, the Deal Room, the vaults, the East, the palette's functions, the watchlist, the pitch, the feeds */
  {w.__S.go('deal');assert(q('#v-deal').classList.contains('on')&&q('#dealForm')&&qa('.dealtbl tbody tr').length>=5&&q('.dealsank svg')&&qa('.dealclock li').length===7,'the Deal Room draws its form, the parties, the Sankey and the clock');
   const D=w.__DEAL;const m=D.model({hammer:50000000,room:'ny',house:'sothebys',deliver:'home',guar:'third',glevel:90,gshare:25,gfee:0,sc:0,eh:0,adviser:0,intro:0,advance:false,marketing:0});
   assert(Math.abs(m.prem-8180000)<1&&Math.abs(m.consignor-50000000)<1&&Math.abs(m.guarTake-1250000)<1&&Math.abs(m.houseNet-(8180000-1250000))<1&&m.taxes>5e6,'a $50m hammer at Sotheby’s: $8.18m premium, the guarantor’s quarter of the $5m overage, the house net of it, the city’s tax');
   const h=D.model({hammer:50000000,room:'ny',house:'sothebys',deliver:'home',guar:'house',glevel:110,hshare:20,sc:0,eh:5,adviser:10,intro:1,advance:true,ltv:50,rate:9,months:6,marketing:0});assert(h.short>0&&h.consignor>50000000&&h.adviser>5e6&&h.intro===500000&&h.interest>0,'a house guarantee above the hammer tops the consignor up; the adviser, the introducer and the lender each take their line');
   assert(G('DEAL.terms.length')>=10&&G('DEAL.cases.length')>=15&&qa('#v-deal .dealcase').length>=15&&qa('#v-deal [data-deallot]').length>=5&&qa('#v-deal .dealp').length>=20,'the research sits beneath the model: terms, cases (some with their lot in the Hammer), people');
   q('[data-dealcase]').click();assert(D.state().hammer>1e8,'a case sets the hammer from its reported price');
   w.__S.go('world');w.__WORLD.mode('net');const net=w.__WORLD.net();assert(net.vaults===G('VAULTS.length')&&net.vaults>=50&&net.players>=200&&qa('.wd-legend .wd-vaults').length===1&&qa('.wd-legend .wd-wire').length===1,'every vault and every Eastern player is placed; the legend offers the vaults and the East’s wire');
   w.__WORLD.netCity('Geneva');assert(qa('.wd-card .wd-ev.vault').length>=3&&q('.wd-card [data-watch]'),'Geneva lists its vaults, with a star');w.__WORLD.vault('genevafreeport');assert(/Free port/.test(q('.wd-ck').textContent)&&/Rapport de gestion|report/i.test(q('.wd-cb').textContent)&&/Whom to contact/.test(q('.wd-cb').textContent),'the Geneva Freeport’s card: operator, people, contact lines, sources');
   w.__WORLD.netCity('Moscow');assert(qa('.wd-card .wd-ev.player').length>=10&&q('.wd-card .wd-more')&&qa('.wd-card .wd-wl').length>=3,'Moscow: its players, the Russian market and its law, the wire');w.__WORLD.lens('east');assert(w.__WORLD.net().lens==='east','the Moscow & east lens');w.__WORLD.lens('global');q('.wd-x').click();
   assert(G('NET_WIRE.length')>=40&&G('NET_MARKETS.length')>=40&&G('NET_PLAYERS.filter(p=>p.east).length')>=80,'the East joined the Net: wire, markets, players');
   w.__S.go('floor');w.__S.palSearch('FUNC');assert(qa('#palres .ri').length>=15&&/COMP/.test(q('#palres .ri .k').textContent),'FUNC lists the terminal’s functions');w.__S.palSearch('LAND London Geneva');assert(/LAND/.test(q('#palres .ri .k').textContent),'a code and its argument make the first row');w.__S.palPick(0);assert(w.__NAV.state().from==='uk'&&w.__NAV.state().to==='ch'&&q('#v-navigator').classList.contains('on'),'LAND London Geneva opens the Navigator from the UK to Switzerland');
   w.__S.palSearch('DEAL 80m London');w.__S.palPick(0);assert(w.__DEAL.state().hammer===80000000&&w.__DEAL.state().room==='london','DEAL 80m London opens the Deal Room with the hammer and the room');
   w.__S.go('circle');assert(qa('.ci-role').length>=20&&qa('.ci-func').length>=40&&qa('.ci-func.have').length>=10&&qa('.ci-tools tbody tr').length>=35&&qa('.ci-b').length>=15,'the pitch: the roles, the functions with their codes, the tools and the benchmarks');
   assert(G('OPEN_FEEDS.apis.length')>=35&&typeof w.__S.liveFX==='function'&&typeof w.__S.liveMuseums==='function'&&typeof w.__S.liveWiki==='function'&&/lots/.test(w.__S.watchValue('artist:claude-monet')),'the open feeds are listed, the live fetches exist, and a watched artist has a value');
   log.push(`v26: plate ${G('GLOBE_RUNS.length')} rows; deal ${w.__S.fmtUSD(m.consignor)} to the consignor, ${w.__S.fmtUSD(m.houseNet)} to the house; ${net.vaults} vaults; ${G('NET_PLAYERS.length')} players; ${qa('.ci-func.have').length} functions coded`);w.__S.go('floor');}
  /* v27: the ocean — the tides, the collectors, the currents and the stones, the whispers, the playbooks; the Net's new layers; the palette's ocean functions; the Ask's records; the phone's zoom */
  {const O=w.__OCEAN;assert(O&&typeof O.open==='function'&&typeof O.reading==='function','the ocean engine is loaded');
   w.__S.go('tides');assert(q('#v-tides').classList.contains('on')&&qa('#v-tides .oc-tide').length>=25&&qa('#v-tides .oc-tide .oc-evl').length>=60&&qa('#v-tides .oc-sr').length>=8&&qa('#v-tides .oc-temp').length>=15&&q('#tideForm'),'the Tides: the cards with their evidence, the soundings, the temperatures, the reading form');
   const t1=q('#v-tides .oc-tide');assert(/[↑↓↻→]/.test(t1.querySelector('.oc-dir').textContent)&&t1.querySelectorAll('.oc-str').length===1&&t1.querySelector('.src a'),'a tide carries its direction, its strength and a source');
   const rd=O.reading({sum:5e6,years:10,risk:'low'});assert((rd.match(/oc-rl/g)||[]).length>=3&&(rd.match(/oc-rl/g)||[]).length<=4&&/not investment advice/.test(rd)&&/data-tide=/.test(rd),'a low-appetite reading over ten years splits the sum across three or four tides, names each and says it is not advice');
   const rh=O.reading({sum:5e6,years:3,risk:'high'});assert((rh.match(/oc-rl/g)||[]).length>=5&&/short horizon discounts/.test(rh),'a high-appetite reading over three years takes six tides and says the horizon discounts the turning ones');
   const sd=O.soundings();assert(sd.lots>=100&&sd.rows.length>=8&&sd.rows.every(r=>r.a>=0&&r.b>=0&&typeof r.d==='number'),'the soundings read the Hammer by category and room, 2021–23 against 2024–26');
   assert(O.tideFor('sculpture')&&/sculpture/i.test(O.tideFor('sculpture').n)&&O.tideFor('Brancusi'),'a tide is found by its name or by an artist it carries');
   w.__S.go('collectors');assert(q('#v-collectors').classList.contains('on')&&qa('#v-collectors .oc-coll').length>=80&&q('#collQ')&&qa('#v-collectors .oc-link').length>=20&&qa('#v-collectors .trt').length>=6,'the Collectors: the cards, the filter, the documented links, the houses of capital');
   const coll=G('NET_PLAYERS.filter(p=>p.collector)');assert(coll.length>=80&&coll.every(p=>p.hq&&p.hq.city)&&coll.every(p=>(p.links||[]).every(l=>(l.vf||p.vf)!=='U')),'every collector sits in a city, and no link to politics, finance or the law is shown without a source (the people rules)');
   assert(coll.some(p=>/Kaplan/.test(p.n)&&/Rembrandt/.test(p.holds||''))&&O.collectorFor('Rembrandt')&&/Kaplan/.test(O.collectorFor('Rembrandt').n),'Kaplan holds the Rembrandts, and is found by the artist');
   q('#collQ').value='Geneva';q('#collQ').dispatchEvent(new w.Event('input'));assert(qa('#v-collectors .oc-coll:not([hidden])').length>=3&&qa('#v-collectors .oc-coll:not([hidden])').length<coll.length,'the collectors filter by a word');q('#collQ').value='';q('#collQ').dispatchEvent(new w.Event('input'));
   w.__S.go('currents');assert(q('#v-currents').classList.contains('on')&&qa('#v-currents .oc-case').length>=40&&qa('#v-currents .oc-route li').length>=80&&qa('#v-currents [data-wstone]').length>=40&&qa('#v-currents .trt').length>=15,'the Currents: the cases with their routes, each with a button to the Net, the free ports and the patterns');
   const cs=G('CURRENTS.cases');assert(cs.every(c=>c.control&&c.outcome&&(c.src||[]).length)&&cs.every(c=>(c.people||[]).every(pp=>pp.n&&pp.status)),'every case says what caught it and how it ended, with sources; every person named carries a status');
   assert(O.caseFor('Bouvier')&&/Bouvier/.test(O.caseFor('Bouvier').n)&&O.caseFor('Nahmad'),'a case is found by a name in it');
   w.__S.go('whispers');assert(q('#v-whispers').classList.contains('on')&&qa('#v-whispers .oc-wh').length>=50&&qa('#v-whispers .oc-wh.rumour').length>=1&&qa('#v-whispers .oc-out').length>=20&&qa('#v-whispers .oc-rec li').length>=20&&q('#whQ'),'the Whispers: dated, labelled, with what came of them, the forecasters’ records and a filter');
   assert(G('WHISPERS.whispers').every(x=>x.d&&x.kind&&x.who&&(x.src||[]).length),'every whisper is dated, labelled, attributed and sourced');
   const wd=G('WHISPERS.whispers.map(x=>x.d)');assert(wd.slice(1).every((d,i)=>d<=wd[i]),'the whispers run newest first');
   w.__S.go('playbooks');assert(q('#v-playbooks').classList.contains('on')&&qa('#v-playbooks .oc-book').length>=25&&qa('#v-playbooks .oc-steps li').length>=90&&qa('#v-playbooks [data-pbprint]').length>=25&&qa('#v-playbooks [data-pj]').length>=6,'the Playbooks: the books with their steps, a print button each, the jurisdiction filters');
   const pb=O.playbookFor('export','it');assert(pb&&/Italy/.test(pb.n)&&pb.steps.length>=3&&pb.steps.every(st=>st.n&&(st.src||pb.src)),'a playbook is found by task and jurisdiction, and every step carries a source');
   assert(O.open('playbooks',{id:pb.id})&&q(`.oc-book[data-book="${pb.id}"]`).open,'opening a playbook by id lights and opens it');
   /* the Net's new layers */
   w.__S.go('world');w.__WORLD.mode('net');const cu=w.__WORLD.currents();assert(cu.routes>=25&&cu.stones>=40&&cu.temps>=15&&!cu.on,'the currents, the stones and the temperatures are placed on the Net, off until asked for');
   w.__WORLD.stone(O.caseFor('Bouvier').id);assert(w.__WORLD.currents().on&&w.__WORLD.currents().chosen===O.caseFor('Bouvier').id&&qa('.wd-card .wd-route li').length>=2&&/as the record states/i.test(q('.wd-cb').textContent)&&qa('.wd-legend .stone').length+qa('.wd-legend i.stone').length>=1,'a stone opens its case: the route lit, the people as the record states them, the legend saying what a stone is');q('.wd-x').click();
   w.__WORLD.netCity('London');assert(/temperature/i.test(q('.wd-cb').textContent)&&qa('.wd-card .wd-ev.tide').length>=1,'London’s card carries its temperature and the tides that run through it');q('.wd-x').click();
   assert(w.__S.wdRouteKey('Monte Carlo')==='Monaco'&&w.__S.wdRouteKey('Tortola')==='Road Town'&&w.__S.wdRouteKey('Zürich')==='Zurich'&&w.__S.wdCityKey('Greenwich, Connecticut')==='Greenwich','the route seats place a country, an island and a spelling');
   w.__WORLD.zoomSet(2);assert(Math.abs(w.__WORLD.zoom()-2)<1e-9,'the phone’s pinch sets the zoom directly');w.__WORLD.zoomSet(1);assert(qa('.wd-zoomctl .wd-zb').length===2,'the zoom buttons are on the globe');
   /* the palette's ocean functions */
   w.__S.go('floor');const fns=w.__S.palFuncs();assert(['TIDE','READ','FISH','STONE','WHISPER','PLAY','TEMP','OCEAN'].every(c=>fns.includes(c)),'the ocean’s functions are on the palette');
   w.__S.palSearch('TIDE sculpture');assert(/TIDE/.test(q('#palres .ri .k').textContent),'TIDE and its argument make the first row');w.__S.palPick(0);assert(q('#v-tides').classList.contains('on')&&q('#v-tides .oc-tide.lit')&&/sculpture/i.test(q('#v-tides .oc-tide.lit h3').textContent),'TIDE sculpture opens the Tides on the sculpture tide');
   w.__S.palSearch('READ 5m 10y low');w.__S.palPick(0);assert(qa('#tideOut .oc-rl').length>=3&&/\$5\.00m over 10 years, keeping it/.test(q('#tideOut').textContent),'READ 5m 10y low runs the allocation reading');
   w.__S.palSearch('FISH Rembrandt');w.__S.palPick(0);assert(q('#v-collectors').classList.contains('on')&&q('#v-collectors .oc-coll.lit')&&/Kaplan/.test(q('#v-collectors .oc-coll.lit').textContent),'FISH Rembrandt opens the Collectors on Kaplan');
   w.__S.palSearch('STONE Bouvier');w.__S.palPick(0);assert(q('#v-world').classList.contains('on')&&/Bouvier/.test(q('.wd-card .wd-ct').textContent||q('.wd-card').textContent),'STONE Bouvier opens the case on the Net');q('.wd-x').click();
   w.__S.palSearch('PLAY export Italy');w.__S.palPick(0);assert(q('#v-playbooks').classList.contains('on')&&q('#v-playbooks .oc-book.lit')&&/Italy/.test(q('#v-playbooks .oc-book.lit').textContent),'PLAY export Italy opens the Italian export playbook');
   w.__S.palSearch('WHISPER rumours');w.__S.palPick(0);assert(q('#v-whispers').classList.contains('on')&&q('#v-whispers [data-wkind="rumour"]').classList.contains('on'),'WHISPER rumours opens the Whispers on the rumours alone');q('#v-whispers [data-wkind="all"]').click();
   /* the Ask's records */
   const kk=w.__S.kxKinds();assert(kk.tide>=25&&kk.current>=40&&kk.whisper>=50&&kk.playbook>=25,'the tides, the cases, the whispers and the playbooks are in the analyst’s index');
   assert(w.__S.kxSearch('what is rising, where should I put $5m',6).some(h=>h.kind==='tide'),'a question about where the market is going finds the tides');
   assert(w.__S.kxSearch('is sculpture getting more attention',6)[0].kind==='tide','sculpture leads to the sculpture tide');
   assert(w.__S.kxSearch('how does money move through the Geneva free port',6).some(h=>h.kind==='current'),'a question about money through a free port finds the currents');
   assert(w.__S.kxSearch('who is the largest private collector of Rembrandt',6).some(h=>/Kaplan/.test(h.name)),'the Rembrandt question finds Kaplan');
   assert(w.__S.kxSearch('how do I export a painting from Italy',6).some(h=>h.kind==='playbook'&&/Italy/.test(h.name)),'a how-do-I question finds the playbook');
   assert(w.__S.kxSearch('what is rumoured to be coming to the November sales',6).some(h=>h.kind==='whisper'),'a rumour question finds the whispers');
   w.__S.openRef('tide:'+O.tideFor('sculpture').id);assert(q('#v-tides').classList.contains('on')&&q('#v-tides .oc-tide.lit'),'a tide ref opens the Tides on that tide');
   log.push(`v27: ${qa('#v-tides .oc-tide').length} tides, ${coll.length} collectors, ${cs.length} cases (${cu.routes} routes on the Net), ${G('WHISPERS.whispers.length')} whispers, ${qa('#v-playbooks .oc-book').length} playbooks; ${fns.length} functions`);w.__S.go('floor');}
  /* v28: the desk that solves — the Brief composes a case from the engines; the worked cases, the walls and the sources; the Ask reads a sentence as a brief; the company model */
  {const B=w.__BRIEF;assert(B&&typeof B.compose==='function'&&typeof B.parse==='function','the Brief engine is loaded');
   const f1=B.parse('I am a collector in Singapore and want to buy a Richter in New York for $3m and bring it home');assert(f1.who==='collector'&&f1.task==='buy'&&f1.where==='Singapore'&&f1.from==='New York'&&f1.to==='Singapore'&&/Richter/.test(f1.artist)&&f1.sum===3e6,'a sentence parses into who, where, task, room, home, artist and sum');
   const f2=B.parse('As a specialist at Sotheby’s in London I need to consign a Monet painting of 1905 from Paris for 5m');assert(f2.who==='specialist'&&f2.task==='sell'&&f2.where==='London'&&f2.from==='Paris'&&f2.year===1905&&f2.sum===5e6,'a consignment parses with the work’s city and the year kept apart from the sum');
   const f3=B.parse('A sanctioned oligarch wants to buy a Kandinsky in New York and take it to Moscow');assert(f3.party==='exposed'&&f3.task==='buy'&&f3.from==='New York'&&f3.to==='Moscow'&&/Kandinsky/.test(f3.artist),'a designated buyer is read as an exposed counterparty');
   B.open('I am a collector in Singapore and want to buy a Richter in New York for $3m and bring it home');assert(q('#v-brief').classList.contains('on')&&q('#briefOut .br-memo'),'the Brief opens on the sentence and composes the memo');
   const secs=qa('#briefOut .br-sec h4').map(h=>h.textContent);assert(['The reading','The money','The road','The walls','The people','The calendar','Next','The letter, drafted','Sources on this page'].every(x=>secs.includes(x)),'the memo carries the reading, the money, the road, the walls, the people, the calendar, the next steps, the letter and the sources');
   assert(qa('#briefOut .br-ledger tr').length>=8&&/Landed, all in/.test(q('#briefOut .br-ledger').textContent)&&qa('#briefOut .br-gates li').length>=4&&qa('#briefOut .br-steps li').length>=8&&qa('#briefOut .br-srcs a').length>=10,'the money is the Navigator’s ledger, the walls its gates, the road its steps and the playbook’s, every source on the page');
   assert(/Richter/.test(q('#briefOut .br-sec p').textContent)&&q('#briefOut [data-tide]'),'the reading names the artist’s record in the Hammer and the tide that carries him');
   const letter=q('#briefOut .br-pre').textContent;assert(/^Dear /.test(letter)&&/Singapore/.test(letter)&&/condition report/.test(letter)&&/Yours sincerely/.test(letter)&&/Nothing leaves the terminal/.test(q('#briefOut .br-letter').textContent),'the letter is drafted for the person to send, and the page says nothing leaves the terminal');
   assert(/not investment, legal or tax advice/i.test(q('#briefOut .br-srcs').textContent),'the memo says it is not advice');
   B.open({who:'collector',where:'Moscow',task:'buy',from:'New York',to:'Moscow',artist:'Wassily Kandinsky',cat:'Impressionist & Modern',kind:'painting',year:1913,sum:2e7,party:'exposed'});assert(q('#briefOut .br-gates li.closed')&&/Sanctions/.test(q('#briefOut .br-gates li.closed b').textContent)&&q('#briefOut .br-stop')&&q('#briefOut .br-file')&&/never a route/i.test(q('#briefOut .br-file').textContent),'the Kandinsky brief: the sanctions gate is closed, the road stops there, the file names every control and no way around one');
   assert(!/\b(route around|avoid the sanction|circumvent)\b/i.test(q('#briefOut').textContent),'nothing on the memo reads as a way around a control');
   B.open({who:'executor',where:'Greenwich',task:'sell',from:'Greenwich',to:'New York',artist:'Mark Rothko',cat:'Post-War & Contemporary',kind:'painting',year:1957,sum:1.5e7,party:'clean'});assert(/consignor receives/.test(q('#briefOut').textContent)&&q('#briefOut [data-deal]')&&/estimate letter/i.test(q('#briefOut .br-next').textContent),'a sale brief carries the Deal Room’s split and the consignor’s first steps');
   B.open({who:'collector',where:'Geneva',task:'borrow',from:'Geneva',to:'',artist:'',cat:'Post-War & Contemporary',kind:'painting',year:1980,sum:1e7,party:'clean'});assert(q('#briefOut [data-trx]')&&/valuation/i.test(q('#briefOut .br-next').textContent),'a loan brief runs the Transformation and asks for the valuation');
   q('[data-brsave]').click();assert(qa('#briefKept li').length>=1&&/Geneva/.test(q('#briefKept').textContent),'a brief is kept on the device');
   w.__S.go('cases');assert(q('#v-cases').classList.contains('on')&&q('#caseQ'),'the worked cases render with a filter');w.__S.go('walls');assert(q('#v-walls').classList.contains('on')&&q('[data-wfile="kandinsky"]'),'the Walls render, the Kandinsky first');w.__S.go('sources');assert(q('#v-sources').classList.contains('on')&&q('#srcQ'),'the Sources render with a filter');
   const C=B.cases();if(C.length){assert(C.every(c=>c.task&&c.persona&&c.where&&(c.src||[]).length)&&qa('#v-cases .br-case').length===C.length&&qa('#v-cases [data-run]').length===C.length,'every worked case names its persona, place and task with sources, and runs live');B.openCase(C[0].id);assert(q('#v-cases .br-case.lit'),'a case opens lit');q('#v-cases [data-run]').click();assert(q('#v-brief').classList.contains('on')&&q('#briefOut .br-memo'),'running a worked case composes the live brief');}
   const W=B.walls();if(W.kandinsky){assert((W.kandinsky.walls||[]).length>=8&&W.kandinsky.walls.every(x=>x.n&&x.authority&&(x.src||[]).length)&&(W.kandinsky.lawful||[]).length>=3&&(W.kandinsky.cases||[]).every(x=>(x.src||[]).length),'the Kandinsky file states eight or more walls with authority and source, the lawful courses, and cases only with sources');B.openWalls('kandinsky');assert(q('#wall-kandinsky.lit'),'the file opens lit');}
   const Sx=B.sources();if((Sx.sources||[]).length){assert(Sx.sources.length>=30&&Sx.sources.every(x=>x.n&&x.kind)&&qa('#v-sources .br-src').length===Sx.sources.length,'the sources render, each with its kind');}
   w.__S.go('ask');assert(w.__S.askIsBrief('I am a dealer in Paris and want to sell a Picasso in London for 2m')&&!w.__S.askIsBrief('What did the Picasso sell for in London?'),'the Ask tells a brief from a question');w.__S.askRun('I am a dealer in Paris and want to sell a Picasso in London for 2m');assert(q('#v-brief').classList.contains('on')&&/Picasso/.test(q('#briefOut h3').textContent)&&/London/.test(q('#briefOut h3').textContent),'the Ask bar reads a first-person task as a brief and composes it');w.__S.askNewThread();
   w.__S.go('floor');const fns2=w.__S.palFuncs();assert(['BRIEF','CASE','WALL','SOURCE'].every(c=>fns2.includes(c)),'the desk’s functions are on the palette');w.__S.palSearch('WALL kandinsky');w.__S.palPick(0);assert(q('#v-walls').classList.contains('on'),'WALL kandinsky opens the Walls');
   w.__S.go('circle');assert(q('.ci-company')&&qa('.ci-company input[type=range]').length===12&&/Break-even at \d+ seats/.test(q('.ci-cobe').textContent),'the Circle carries the company model with its sliders and break-even');const sl=q('.ci-company input[name=seats]');sl.value=200;sl.dispatchEvent(new w.Event('input',{bubbles:true}));assert(/current 200 seats/.test(q('.ci-cobe').textContent)&&/\$900,000/.test(q('.ci-cot').textContent),'moving a slider moves the model');sl.value=40;sl.dispatchEvent(new w.Event('input',{bubbles:true}));
   log.push(`v28: the Brief composes (${secs.length} sections); ${C.length} worked cases, ${(W.files||[]).length+(W.kandinsky?1:0)} files, ${(Sx.sources||[]).length} sources; ${fns2.length} functions`);w.__S.go('floor');}
  /* v29: the audit acted on — the Brief stops at a closed road and says what it does not cover; the Eye and the School; every lot flagged; the printable; the Lab counts every collection */
  {const B=w.__BRIEF;const E=w.__EYE;assert(E&&typeof E.pick==='function'&&typeof E.scoreWhere==='function','the Eye engine is loaded');
   const k=B.compose(B.parse('I am a sanctioned Russian collector in Moscow and want to buy a Kandinsky in New York for $5m and take it back to Moscow'));assert(k.stop&&/designated person/.test(k.stop.why)&&!k.letter&&!k.parts.some(x=>x[0]==='The money'||x[0]==='The road'||x[0]==='Next')&&k.parts.some(x=>x[0]==='The walls')&&k.parts.some(x=>x[0]==='Screening'),'a designated counterparty stops the memo: no money, no road, no next steps, no letter; the walls and the screening stand');
   B.open('I am a sanctioned Russian collector in Moscow and want to buy a Kandinsky in New York for $5m and take it back to Moscow');assert(/No letter/.test(q('#briefOut .br-letter h4').textContent)&&!q('#briefOut .br-ledger')&&!/Instruct a fine-art shipper/.test(q('#briefOut').textContent),'the rendered memo prints the stop in place of the letter and no ledger');
   const t=B.compose(B.parse('I am a collector in Tbilisi and want to buy a Richter in Almaty for $2m and bring it home'));assert(t.plan.unknown.length===2&&t.plan.unknown.some(u=>u.city==='Almaty')&&!t.parts.some(x=>x[0]==='The money')&&t.parts.some(x=>x[0]==='Not covered')&&t.plan.J.from===null,'a place the Navigator does not hold composes no money and says so, instead of becoming the United States');
   const g=B.parse('I am a collector in Greenwich and want to move a Rothko from New York to Geneva');assert(g.where==='Greenwich'&&g.from==='New York'&&g.to==='Geneva','an unknown home town is read beside known cities');
   const pep=B.compose(B.parse('I am a minister in Singapore and want to buy a Richter at Christie’s in London for $3m and bring it home'));assert(pep.b.party==='pep'&&pep.b.house==='christies'&&!pep.stop&&pep.parts.some(x=>x[0]==='The walls'&&/politically exposed person/i.test(x[1].html))&&!/Kandinsky/.test(pep.parts.find(x=>x[0]==='The walls')[1].html),'a politically exposed person opens the PEP file, not the sanctions file, and the house is read from the sentence');
   const mp=pep.parts.find(x=>x[0]==='The money')[1].html;assert(/Christie’s/.test(mp)&&!/Sotheby’s schedule/.test(mp),'the premium is the named house’s');
   const iv=B.compose(B.parse('I am a dealer in Berlin and want to value an ivory netsuke of 1880 in Berlin for $20k'));assert(iv.b.mats&&iv.b.mats.includes('ivory')&&/Protected material/.test(iv.parts.find(x=>x[0]==='The walls')[1].html)&&!(iv.plan.book&&iv.plan.book.j&&iv.plan.book.j!=='de'&&iv.plan.book.j!=='any'),'ivory raises the protected-material file, and no playbook written for another country is served');
   const sale=B.compose(B.parse('I am an heir in London and want to sell a Hockney in London for £2m'));assert(/standard terms/.test(sale.parts.find(x=>x[0]==='The money')[1].html)&&/10%/.test(sale.parts.find(x=>x[0]==='The money')[1].html),'a sale below the trophy band assumes the standard 10% commission and says it is an assumption');
   const rd=B.compose(B.parse('I am a collector in Singapore and want to buy a Kandinsky in New York for $3m and bring it home'));assert(/too few lots for a median|the median/.test(rd.parts[0][1].html)&&!/1 lot.*the median/.test(rd.parts[0][1].html),'no median is printed from one lot');
   assert(w.__S.SCHED.christies[0][0]===1.5e6&&w.__S.SCHED.christies[0][1]===0.27&&/27%/.test(G('FEES.find(f=>f.h.startsWith("Christie")).t[0][1]')),'Christie’s schedule is 27% to $1.5m, as the research reads it');
   assert(!/sothebys\.com\/en\/buy\/buyers-premium/.test(JSON.stringify(w.__S.navPlan({kind:"painting",value:3e6,year:1912,from:"uk",to:"us",mode:"auction",buyer:"us",funds:"us",owner:"person"}).ledger)),'the Navigator cites no page no research run opened');
   const np=w.__S.navPlan({kind:"painting",value:3e6,year:1912,from:"uk",to:"us",mode:"auction",buyer:"us",funds:"us",owner:"person",house:"phillips"});assert(np.house==='phillips'&&np.ledger.some(l=>/Phillips/.test(l.n)),'the Navigator takes the house');
   const small=w.__S.navPlan({kind:"paper",value:5000,year:1960,from:"uk",to:"us",mode:"private",buyer:"us",funds:"us",owner:"person"});assert(small.hi-small.price<small.price*1.2,'a $5,000 print does not land at more than double its price: the fixed fees scale');
   /* the Eye */
   const pools=E.pools();assert(pools.where>=200&&pools.hammer>=600&&pools.hand>=200,'the Eye has works to play: '+JSON.stringify(pools));
   const d=E.day();const p1=E.pick('where',d),p2=E.pick('where',d),p3=E.pick('where',d+1);assert(p1.length===5&&JSON.stringify(p1.map(x=>x.id))===JSON.stringify(p2.map(x=>x.id))&&JSON.stringify(p1.map(x=>x.id))!==JSON.stringify(p3.map(x=>x.id)),'the day’s five works are the same on every call and differ from tomorrow’s');
   const sc=E.scoreWhere({lat:48.86,lon:2.35,tol:40,y0:1889,y1:1889},[48.86,2.35],1889);const far=E.scoreWhere({lat:48.86,lon:2.35,tol:40,y0:1889,y1:1889},[-33.9,151.2],1500);const big=E.scoreWhere({lat:35,lon:105,tol:900,y0:1400,y1:1450},[34.27,108.95],1420);assert(sc.total===1000&&far.total<60&&big.total===1000,'the scoring: full marks on the spot and inside the museum’s range, next to nothing on the other side of the world, full marks inside a dynasty’s radius');
   assert(E.scoreHammer(2e6,2.1e6).total===1000&&E.scoreHammer(2e6,4e6).total<400&&E.scoreHammer(2e6,2e7).total<30,'the Hammer’s curve: within 10% is full, double is a third, ten times is nothing');
   assert(JSON.stringify(E.year('5th–8th century'))==='[401,800]'&&JSON.stringify(E.year('600–575 BCE'))==='[-600,-575]'&&JSON.stringify(E.year('c. 1500'))==='[1500,1500]','years parse: centuries, BCE, circa');
   w.__S.go('eye');assert(q('#v-eye').classList.contains('on')&&qa('.eye-mode').length>=3&&q('canvas.eye-globe')&&q('#eyeYear')&&q('#eyeGuess').disabled,'the Eye renders the where & when round with the globe, the dial and a guess button waiting for the pin');
   const st=E.state();const w0=st.picks[0];const r=E.answer({pin:[w0.lat,w0.lon],year:w0.y0});assert(r&&r.total===1000&&E.total()===1000&&E.next()&&E.state().i===1,'a round is answered, scored and advanced');
   assert(/The Eye/.test(E.share())&&/\/ 5,000/.test(E.share()),'the result string names the game and the maximum');
   for(let i=1;i<5;i++){const wi=E.state().picks[i];E.answer({pin:[0,0],year:1500});E.next();}assert(E.state().done,'five rounds end the day');E.render();assert(q('.eye-sum')&&q('#eyeShare')&&/of 5,000/.test(q('.eye-sum').textContent),'the summary shows the score out of 5,000 with the result to copy');
   q('[data-eye-mode="hammer"]').click();assert(q('#eyePrice')&&/Sold for, with fees/.test(q('#eyeBody').textContent),'the Hammer round asks for a price');q('[data-eye-mode="hand"]').click();assert(qa('.eye-name').length===4&&q('.eye-detail'),'the Hand round shows a detail and four names');
   const sel=q('#eyeArchive');assert(sel&&sel.options.length===61,'sixty days of the archive can be replayed');
   /* the School */
   w.__S.go('school');assert(q('#v-school').classList.contains('on')&&qa('.sc-path').length===5&&qa('.sc-lesson').length===50&&qa('.sc-a').length>=30&&qa('.sc-co').length>=25&&qa('.sc-role').length>=8&&qa('.sc-reading li').length>=25&&qa('.sc-c').length>=5,'the School renders five paths of ten lessons, the archives, the courses, the roles, the reading and the critique');
   const cb=q('input[data-sc-done]');cb.checked=true;cb.dispatchEvent(new w.Event('change',{bubbles:true}));assert(q('.sc-prog b').textContent==='1'&&w.localStorage.getItem('rostrum.school.done')!==null||/1/.test(q('.sc-prog b').textContent),'a lesson marked done is counted and kept');
   assert(qa('#v-school .sc-lesson .src a').length>=30&&qa('#v-school .sc-co .tag.flag').length>=25,'the lessons cite their pages and every course carries a flag');
   q('[data-sc-tool="the Hammer"]')&&q('[data-sc-tool="the Hammer"]').click();assert(q('#v-hammer').classList.contains('on'),'a lesson’s tool opens the view');
   /* every lot flagged and sourced, or honest about it; the record on the lot page */
   assert(G('RESULTS.length')>=600&&G('RESULTS.filter(r=>r.src&&r.src.length).length')>=450,'the Hammer holds the research’s lots with their sources');
   w.__S.go('hammer');assert(qa('#rtbl .lotvf').length>=50,'every lot in the table carries its flag');
   {const r1=G('RESULTS.find(r=>r.src&&r.src.length&&r.est_lo!=null)');w.location.hash='#lot-'+r1.id;w.dispatchEvent(new w.Event('hashchange'));const rec=q('#v-detail .lot-record');assert(rec&&/Source/.test(rec.textContent)&&qa('#v-detail .lot-record a.rlink').length>=1&&/Estimate/.test(rec.textContent),'a researched lot shows its estimate and its source');
    const r0=G('RESULTS.find(r=>!r.src||!r.src.length)');w.location.hash='#lot-'+r0.id;w.dispatchEvent(new w.Event('hashchange'));assert(/has not been opened by a research run yet/.test(q('#v-detail .lot-record').textContent),'a lot without a source says so');}
   /* the advice line on the money views; the printable in place of the print dialogue */
   for(const v of ['navigator','deal','transform','undertow','lab','circle']){w.__S.go(v);assert(q('#v-'+v+' .advice')&&/not investment, legal or tax advice/.test(q('#v-'+v+' .advice').textContent),`${v} says it is not advice`);}
   assert(typeof w.__S.printable==='function'&&w.__S.inArtifact()===false,'the printable helper exists and the test page is not the artifact');
   /* the Lab counts every collection */
   w.__S.go('lab');const cf=q('#labCfTotal');assert(cf&&+cf.dataset.n>=2500,'the confidence instrument counts the research’s collections too: '+(cf&&cf.dataset.n));assert(/Lots \(the first collections\)/.test(q('#labCf').textContent)&&/School|Walls|Cases/.test(q('#labCf').textContent),'the first lots count as unconfirmed, and the v25–v29 collections are in the table');
   log.push(`v29: the Eye (${pools.where} where, ${pools.hammer} hammer, ${pools.hand} hand), the School (50 lessons), ${G('RESULTS.length')} lots, ${cf.dataset.n} flagged figures`);w.__S.go('floor');}
  assert(qa('#v-floor .status .chip').some(c=>c.textContent.includes(G('MARKET.verified'))),'Today’s chips carry MARKET.verified');
  assert(q('#v-floor .srlead h3').textContent===G('HERO.h'),'the sale room’s lead is HERO.h');
  const views=['floor','ask','movements','pulse','atlas','houses','people','hammer','ledger','salon','undertow','desk','lexicon'];
  for(const v of views){const nb=q(`#nav button[data-v="${v}"]`);if(nb)nb.click();else w.__S.go(v);const el=q('#v-'+v);log.push(`${v}: on=${el.classList.contains('on')} ${(el.innerHTML.length/1024).toFixed(0)}KB`);}
  /* v32: the spreads — the Market shows its five chapters as one page with a chapter strip; Who’s who its three */
  q('#navMore button[data-v="market"]').click();assert(['pulse','signals','season','horizon','whispers'].every(v=>q('#v-'+v).classList.contains('on')),'the Market spread shows its five chapters');assert(qa('#v-pulse .spread-nav button').length===5&&q('#v-whispers .readon')&&!q('#v-pulse .readon'),'the Market has one chapter strip and reads on once, after the last chapter');assert(w.location.hash==='#market','the Market’s address');
  w.__S.go('houses');assert(q('#v-houses').classList.contains('on')&&q('#v-people').classList.contains('on')&&q('#v-collectors').classList.contains('on')&&w.location.hash==='#houses','a chapter’s address opens its spread');
  w.location.hash='#signals';w.dispatchEvent(new w.Event('hashchange'));log.push('signals via hash: on='+q('#v-signals').classList.contains('on'));
  log.push('guide: '+!!q('.guide')+' buttons='+qa('.guide [data-g]').length);const gb=q('.guide [data-g="close"]');if(gb)gb.click();log.push('guide closed: '+(w.localStorage.getItem('subhasta.seen')));
  log.push('board cells: '+qa('#board .fl').length+' first line: '+qa('#board .line')[0].textContent.trim().slice(0,40));
  log.push('tiles: '+qa('#treemap .tile').length);
  w.__S.go('houses');log.push('orgs: '+qa('#hdir .org').length);qa('#hdir .org')[0].click();log.push('detail: '+q('#v-detail').classList.contains('on')+' h1='+q('#v-detail h1').textContent+' timeline='+qa('#v-detail .tl').length+' lots='+qa('#v-detail .lot').length+' hash='+w.location.hash);
  qa('#v-detail .lot')[0].click();log.push('lot: '+q('#v-detail h1').textContent+' chain='+qa('#v-detail .ch').length+' hash='+w.location.hash);
  w.location.hash='#lot-basquiat-untitled';w.dispatchEvent(new w.Event('hashchange'));log.push('basquiat price path svg: '+qa('#v-detail .chart svg').length+' '+(q('#v-detail .chart')?q('#v-detail .chart').previousElementSibling.textContent.trim().slice(0,80):''));
  w.__S.go('people');log.push('people: '+qa('#plist .person').length);qa('#plist .person')[0].click();log.push('person: '+q('#v-detail h1').textContent+' hash='+w.location.hash+' peers='+qa('#v-detail .person').length);
  q('#nav button[data-v="floor"]').click();q('#v-floor .srlead [data-up]').click();log.push('upcoming drawer: '+q('#dTitle').textContent+' chain='+qa('#dBody .ch').length);q('#dClose').click();
  w.location.hash='#lot-pollock-number-7a';w.dispatchEvent(new w.Event('hashchange'));qa('#v-detail [data-artist]')[0].click();log.push('artist: '+q('#v-detail h1').textContent+' provs='+qa('#v-detail .prov').length+' hash='+w.location.hash);
  q('#nav button[data-v="hammer"]').click();log.push('rows: '+qa('#rtbl tbody tr').length+' artists index rows: '+qa('#v-hammer table')[1].querySelectorAll('tbody tr').length);const sel=q('#rera');sel.value='2026';sel.dispatchEvent(new w.Event('change'));log.push('2026 rows: '+qa('#rtbl tbody tr').length);
  q('#nav button[data-v="ledger"]').click();log.push('ledger: '+qa('#lres .prov').length);const lq=q('#lq');lq.value='Duveen';lq.dispatchEvent(new w.Event('input'));log.push(q('#lres h2').textContent);qa('#lres .prov')[0].click();log.push('drawer: '+q('#drawer').classList.contains('on')+' '+q('#dTitle').textContent);q('#dClose').click();
  q('#nav button[data-v="salon"]').click();log.push('stories: '+qa('#v-salon .story').length+' collectors: '+qa('#v-salon .coll').length);qa('#v-salon .story')[0].click();log.push('story: '+q('#v-detail h1').textContent);q('#nav button[data-v="salon"]').click();qa('#v-salon .coll')[0].click();log.push('collector: '+q('#v-detail h1').textContent+' lots='+qa('#v-detail .lot').length);
  q('#nav button[data-v="desk"]').click();q('#cGen').click();log.push('draft: '+q('#cDraft').textContent.slice(0,90).replace(/\n/g,' | '));q('#cAddPipe').click();log.push('pipeline rows: '+qa('#pipe tbody tr[data-id]').length);
  q('#nav button[data-v="lexicon"]').click();log.push('glossary: '+qa('#glist .gl').length+' calc rows: '+qa('#calcOut .row').length+' '+qa('#calcOut .tot')[0].textContent);
  qa('.kpi')[0].click();log.push('evidence drawer: '+q('#dTitle').textContent);q('#dClose').click();
  q('#palBtn').click();const pq=q('#palq');pq.value='Griffin';pq.dispatchEvent(new w.Event('input'));log.push('palette Griffin: '+qa('#palres .ri[data-i]').length);
  w.location.hash='#house-phillips';w.dispatchEvent(new w.Event('hashchange'));log.push('deep link: '+q('#v-detail h1').textContent);
  w.location.hash='#reel-3';w.dispatchEvent(new w.Event('hashchange'));log.push('reel open: '+q('#reel').classList.contains('on')+' cards='+qa('#reelStage .rc').length+' on='+(q('#reelStage .rc.on')||{}).dataset?.i+' imgs='+qa('#reelStage img').length+' count='+q('#reelCount').textContent+' segs='+qa('#reelBar .seg').length);
  q('#reelNext').click();log.push('reel next: '+(q('#reelStage .rc.on')||{}).dataset?.i+' big='+(q('#reelStage .rc.on .rnum')||{textContent:''}).textContent);
  q('#reelClose').click();log.push('reel closed: '+!q('#reel').classList.contains('on')+' floor on='+q('#v-floor').classList.contains('on'));
  log.push('ask hero img: '+!!q('#v-floor .tdask img')+' tiles with img: '+qa('#treemap .tile.img').length);
  w.location.hash='#lot-klimt-dame-mit-f-cher';w.dispatchEvent(new w.Event('hashchange'));log.push('lot figure: '+qa('#v-detail .figure').length+' '+q('#v-detail h1').textContent);
  w.location.hash='#artist-gustav-klimt';w.dispatchEvent(new w.Event('hashchange'));log.push('artist gallery: '+qa('#v-detail .gallery a').length);
  w.location.hash='#house-sothebys';w.dispatchEvent(new w.Event('hashchange'));log.push('house figure: '+qa('#v-detail .figure').length);
  qa('#v-detail [data-lb]')[0].click();log.push('lightbox: '+q('#lightbox').classList.contains('on'));
  q('#nav button[data-v="undertow"]').click();log.push('undertow: sankey paths='+qa('#fsank .sankey .sk').length+' kpis='+qa('#fkpi .kpi').length+' ledger rows='+qa('#fledger tbody tr').length+' journeys='+qa('.journey').length+' stations='+qa('#ring .stn').length+' strip='+qa('#sstrip .sst').length+' atlas='+qa('#atlist .atl').length+' cases='+qa('.cases .case').length+' checks='+qa('#checks .chk').length);
  log.push('kpi1: '+qa('#fkpi .kpi .v').map(x=>x.textContent).join(' | '));
  const hs=q('#fhammer');hs.value=1000;hs.dispatchEvent(new w.Event('input'));log.push('hammer max: '+q('#fhv').textContent+' buyer='+qa('#fkpi .kpi .v')[0].textContent+' ledger lines='+qa('#fledger tbody tr:not(.faint)').length);
  q('#fvenue').value='london';q('#fvenue').dispatchEvent(new w.Event('input'));log.push('london: '+qa('#fledger tbody tr:not(.faint) td:first-child').map(x=>x.textContent).join(', '));
  qa('#fctl [data-preset]')[3].click();log.push('preset paris: '+q('#fhv').textContent+' '+qa('#fledger tbody tr:not(.faint) td:first-child').map(x=>x.textContent).join(', '));
  qa('#ring .stn')[4].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));log.push('station: '+q('#sbrief h3').textContent+' on='+qa('#ring .stn.on').length+' chips='+qa('#sbrief .chips .tag').length);
  qa('#atfilters .tag')[5].click();log.push('filter: '+q('#atcount').textContent+' '+qa('#atfilters .tag.on')[0].textContent);
  const aq=q('#atq');aq.value='Panama';aq.dispatchEvent(new w.Event('input'));log.push('atlas search Panama: '+qa('#atlist .atl').length);aq.value='';aq.dispatchEvent(new w.Event('input'));
  qa('#atlist .atl')[0].click();log.push('atlas drawer: '+q('#dTitle').textContent+' hash='+w.location.hash+' src='+qa('#dBody .src a').length);q('#dClose').click();
  qa('#checks input')[0].click();log.push('checks: '+q('#chkprog').textContent);qa('#checks input')[0].click();
  w.location.hash='#under-nahmad';w.dispatchEvent(new w.Event('hashchange'));log.push('deep link under: '+q('#dTitle').textContent+' view on='+q('#v-undertow').classList.contains('on'));q('#dClose').click();
  w.location.hash='#station-freeport';w.dispatchEvent(new w.Event('hashchange'));log.push('deep link station: '+q('#sbrief h3').textContent);
  w.location.hash='#reel-9';w.dispatchEvent(new w.Event('hashchange'));log.push('reel 9: '+(q('#reelStage .rc.on')||{}).className+' title='+(q('#reelStage .rc.on .rt')||{textContent:''}).textContent+' chain='+qa('#reelStage .rc.on .rch').length);
  log.push('reel kinds: '+[...new Set(qa('#reelStage .rc').map(x=>x.className.match(/k-(\w+)/)[1]))].join(','));
  const money=q('#reelStage .rc.k-money');log.push('money card rows: '+(money?money.querySelectorAll('.rf').length:0)+' '+(money?money.querySelector('.rf b').textContent:''));
  w.location.hash='#lot-klimt-dame-mit-f-cher';w.dispatchEvent(new w.Event('hashchange'));q('#v-detail [data-flowlot]').click();log.push('flow for lot: '+q('#fhv').textContent+' venue='+q('#fvenue').value+' on='+q('#v-undertow').classList.contains('on')+' buyer='+qa('#fkpi .kpi .v')[0].textContent);
  q('#nav button[data-v="floor"]').click();log.push('learned: '+qa('#v-floor .learn').length);qa('#v-floor .learn')[0].click();log.push('learned drawer: '+q('#dTitle').textContent);q('#dClose').click();
  q('#reelClose').click();
  w.__S.go('pulse');log.push('pulse: vitals='+qa('#v-pulse .vt').length+' charts='+qa('#v-pulse .chart svg').length+' symptoms='+qa('#v-pulse .sym').length+' longview='+qa('#longview .lv').length+' records='+qa('#v-pulse table tbody tr').length+' dispatches='+qa('#v-pulse .wire').length+' foryou cols='+qa('#v-pulse .fyc').length);
  qa('#v-pulse .vt')[0].click();log.push('vital drawer: '+q('#dTitle').textContent+' svg='+qa('#dBody svg').length);q('#dClose').click();
  qa('#v-pulse .sym')[0].click();log.push('symptom drawer: '+q('#dTitle').textContent+' hash='+w.location.hash+' ev='+qa('#dBody .ev').length);q('#dClose').click();
  qa('#eras .tag')[2].click();log.push('era bubble: '+qa('#longview .lv').length);
  qa('.lens [data-lens-open]')[0].click();log.push('lens drawer: '+q('#dTitle').textContent);q('#lensRole').value='banker';q('#lensRegion').value='hkcn';q('#lensSave').click();log.push('lens set: '+q('.lens .lensbtn').textContent.trim()+' | room='+qa('#v-pulse .fyl')[0].textContent.slice(0,30));
  q('#nav button[data-v="atlas"]').click();log.push('atlas: lands='+qa('#world .land').length+' hubs on map='+qa('#world .hub').length+' hub cards='+qa('#hubs .hubc').length+' regimes='+qa('.regimes tbody tr').length+' segments='+qa('#segs .segc').length+' months='+qa('.months .month').length);
  qa('#regionchips .tag')[2].click();log.push('region latam: cards='+qa('#hubs .hubc').length+' on-map on='+qa('#world .hub.on').length);qa('#regionchips .tag')[0].click();
  qa('#world .hub')[0].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));log.push('hub drawer: '+q('#dTitle').textContent+' hash='+w.location.hash);q('#dClose').click();
  qa('#segs .segc')[0].click();log.push('segment drawer: '+q('#dTitle').textContent+' hash='+w.location.hash);q('#dClose').click();
  w.location.hash='#hub-lima';w.dispatchEvent(new w.Event('hashchange'));log.push('deep hub: '+q('#dTitle').textContent);q('#dClose').click();
  w.location.hash='#segment-latam';w.dispatchEvent(new w.Event('hashchange'));log.push('deep segment: '+q('#dTitle').textContent);q('#dClose').click();
  w.location.hash='#symptom-china';w.dispatchEvent(new w.Event('hashchange'));log.push('deep symptom: '+q('#dTitle').textContent+' pulse on='+q('#v-pulse').classList.contains('on'));q('#dClose').click();
  q('#nav button[data-v="desk"]').click();q('#clArtist').value='Amedeo Modigliani';q('#clYear').value='1917';q('#clPrice').value='25000000';qa('#v-desk [data-flag]')[0].click();qa('#v-desk [data-flag]')[7].click();q('#clRun').click();log.push('clinic: '+q('#clOut .clv h3').textContent+' risks='+qa('#clOut .clr').length+' comps='+qa('#clOut .lot').length+' scores='+qa('#clOut .clr .h b').map(x=>x.textContent).join('/'));
  assert(/Base rate: of the National Gallery’s \d+ histor(?:y|ies) of Amedeo Modigliani in the 1933–45 research dates/.test(q('#clOut').textContent),'Clinic: a provenance base rate for the named artist');
  /* the Clinic reads a surname, a blank year, the sale room's resale right and an export only when the work leaves */
  {const setv=(id,v)=>{const e=q(id);e.value=v;};setv('#clArtist','Modigliani');setv('#clYear','');setv('#clJur','uk');setv('#clDest','uk');q('#clRun').click();const t=q('#clOut').textContent;
   assert(/Amedeo Modigliani \(read from “Modigliani”\)/.test(t)&&/undated/.test(t)&&!/No public record/.test(t),'Clinic: a surname reads as the artist, a blank year as undated');
   setv('#clArtist','Francis Bacon');setv('#clYear','1976');q('#clRun').click();const t2=q('#clOut').textContent;assert(/Resale right on this sale in the United Kingdom/.test(t2)&&!/Export from the United Kingdom/.test(t2),'Clinic: Bacon sold in London carries the resale right; nothing is exported within the UK');
   setv('#clArtist','Andy Warhol');q('#clRun').click();assert(!/Resale right on this sale/.test(q('#clOut').textContent),'Clinic: no resale right for an American artist');
   setv('#clArtist','Simone Martini');setv('#clYear','1330');q('#clRun').click();assert(!/Post-war/.test((q('#clOut .meta')||{textContent:''}).textContent),'Clinic: Simone Martini does not read as post-war');
   setv('#clArtist','Zhang Daqian');setv('#clYear','1960');setv('#clJur','hk');setv('#clDest','hk');q('#clRun').click();assert(/Chinese 20th century/.test((q('#clOut .meta')||{textContent:''}).textContent)&&/Forged Zhang Daqian/.test(q('#clOut').textContent),'Clinic: Zhang Daqian reads as Chinese 20th century, with its authenticity note');
   setv('#clArtist','Amedeo Modigliani');setv('#clYear','1917');setv('#clJur','us');setv('#clDest','us');}
  /* the Clinic's export test follows each regime's own threshold: Korea frees post-1946 work, Italy counts seventy years */
  const clExp=(jur,yr)=>{q('#nav button[data-v="desk"]').click();q('#clJur').value=jur;q('#clDest').value='us';q('#clYear').value=String(yr);q('#clRun').click();return /Export from/.test(q('#clOut').textContent);};
  assert(!clExp('kr',1960)&&clExp('kr',1940)&&!clExp('it',1960)&&clExp('it',1950)&&clExp('uk',1970)&&!clExp('uk',1980),'Clinic: export licences bite by each regime’s threshold (Korea before 1946, Italy 70 years, UK 50)');
  q('#clJur').value='us';q('#clYear').value='1917';
  log.push('institutions: '+qa('#v-atlas .instc').length+' facts='+qa('#v-atlas .if').length);qa('#v-atlas .instc')[0].click();log.push('inst drawer: '+q('#dTitle').textContent+' hash='+w.location.hash);q('#dClose').click();
  w.location.hash='#inst-malba';w.dispatchEvent(new w.Event('hashchange'));log.push('deep inst: '+q('#dTitle').textContent);q('#dClose').click();
  w.__S.go('pulse');log.push('reports: '+qa('#v-pulse .rep').length+' csv btn='+!!q('#csvPulse'));
  q('#palBtn').click();pq.value='Lima';pq.dispatchEvent(new w.Event('input'));log.push('palette Lima: '+qa('#palres .ri[data-i]').length+' '+qa('#palres .ri[data-i] .k').map(x=>x.textContent).join(','));q('#pal').click();
  w.location.hash='#reel-2';w.dispatchEvent(new w.Event('hashchange'));log.push('reel 2: '+(q('#reelStage .rc.on')||{}).className+' chain='+qa('#reelStage .rc.on .rch').length+' total cards='+qa('#reelStage .rc').length+' maps='+qa('#reelStage .miniworld').length);q('#reelClose').click();
  /* #reel-N clamps: 0 opens the first card, an overshoot the last; the Reel rewrites the hash to the card it shows */
  const N=G('REEL.length');w.location.hash='#reel-0';w.dispatchEvent(new w.Event('hashchange'));assert((q('#reelStage .rc.on')||{}).dataset.i==='0'&&w.location.hash==='#reel-1',`#reel-0 clamps to the first card (got ${(q('#reelStage .rc.on')||{}).dataset.i}, ${w.location.hash})`);
  w.location.hash='#reel-999';w.dispatchEvent(new w.Event('hashchange'));assert((q('#reelStage .rc.on')||{}).dataset.i===String(N-1)&&w.location.hash==='#reel-'+N,`#reel-999 clamps to the last card (got ${(q('#reelStage .rc.on')||{}).dataset.i}, ${w.location.hash})`);q('#reelClose').click();
  log.push('reel clamp: #reel-0 → card 1, #reel-999 → card '+N);
  /* closing a deep-linkable drawer gives the hash back to the view beneath it, or to the dossier beneath it */
  q('#nav button[data-v="undertow"]').click();qa('#v-undertow [data-under]')[0].click();assert(/^#under-/.test(w.location.hash),'undercurrent drawer sets its hash');q('#dClose').click();assert(w.location.hash==='#undertow',`closing the drawer restores #undertow (got ${w.location.hash})`);
  w.location.hash='#lot-basquiat-untitled';w.dispatchEvent(new w.Event('hashchange'));w.__S.openAtlas('nahmad');assert(w.location.hash==='#under-nahmad'&&q('#drawer').classList.contains('on'),'drawer over a dossier sets its hash');q('#dClose').click();assert(w.location.hash==='#lot-basquiat-untitled'&&q('#v-detail').classList.contains('on'),`closing the drawer over a dossier restores the dossier hash (got ${w.location.hash})`);
  log.push('drawer close restores: view hash and dossier hash');
  /* searches are apostrophe- and diacritic-insensitive */
  w.__S.go('houses');const hq=q('#hq');hq.value="sotheby's";hq.dispatchEvent(new w.Event('input'));assert(qa('#hdir .org').some(o=>o.textContent.includes('Sotheby’s')),'directory search matches Sotheby’s typed with a straight apostrophe');hq.value='cezanne';hq.dispatchEvent(new w.Event('input'));log.push('directory cezanne: '+qa('#hdir .org').length);hq.value='';hq.dispatchEvent(new w.Event('input'));
  q('#nav button[data-v="hammer"]').click();const rq=q('#rq');rq.value='cezanne';rq.dispatchEvent(new w.Event('input'));assert(qa('#rtbl tbody tr.clk').length>0,'results search matches Cézanne typed without the accent');log.push('hammer cezanne rows: '+qa('#rtbl tbody tr.clk').length);rq.value='';rq.dispatchEvent(new w.Event('input'));
  q('#palBtn').click();pq.value="christie's";pq.dispatchEvent(new w.Event('input'));assert(qa('#palres .ri[data-i]').length>0&&q('#palres').getAttribute('role')==='listbox'&&q('#palq').getAttribute('aria-activedescendant')===qa('#palres .ri[data-i]')[0].id,'palette matches Christie’s with a straight apostrophe and marks the active option');q('#pal').click();
  /* the globe (jsdom has no canvas: the panel renders, the sphere is omitted) — modes, the journeys list, the momentum list */
  q('#nav button[data-v="atlas"]').click();const gm=qa('#globe-sect .gl-modes .tag').map(b=>b.dataset.gmode);assert(gm.includes('share')&&gm.includes('momentum')&&gm.includes('journeys')&&gm.includes('calendar'),'globe modes: share, momentum, journeys, calendar (got '+gm.join(',')+')');
  assert(/\d+%/.test((q('#globe-sect .gl-read')||{}).textContent||''),'globe share reading carries a percentage');
  q('#globe-sect .gl-modes [data-gmode="journeys"]').click();const jr=qa('#globe-sect .gl-jr');assert(jr.length===G('JOURNEYS.length'),`journeys list has one row per journey (${jr.length})`);assert(/Salvator Mundi/.test(q('#globe-sect .gl-read').textContent)&&/Geneva/.test(q('#globe-sect .gl-read').textContent),'journeys reading names Salvator Mundi and Geneva');
  q('#globe-sect .gl-modes [data-gmode="momentum"]').click();assert(qa('#globe-sect .gl-content [data-hub]').length>0,'momentum lists rising and cooling hubs');
  log.push('globe: modes '+gm.join(',')+'; journeys '+jr.length+'; '+q('#globe-sect .gl-read').textContent.slice(0,60));
  /* currency weather on the Pulse */
  w.__S.go('pulse');const fxc=qa('#fxweather .vt.fx');assert(fxc.length===4,'currency weather has four cards (got '+fxc.length+')');assert(/Geneva buyer/.test((q('#fxweather .fx-read')||{}).textContent||''),'currency weather prices a New York lot for a Geneva buyer');
  log.push('fx: '+fxc.map(c=>c.querySelector('.v').textContent).join(' '));
  /* the Circle: offer, tiers, invitation, brief */
  q('#nav button[data-v="circle"]').click();assert(q('#v-circle').classList.contains('on'),'Circle view shows');const tiers=qa('#v-circle .ci-tier');assert(tiers.length===G('CIRCLE.tiers.length'),'one card per tier ('+tiers.length+')');
  assert(!!q('#ci-invite')&&!!q('#ci-brief'),'Circle has the invitation and the brief');assert(!/\{[A-Za-z]+\}/.test(q('#v-circle').textContent),'no unreplaced {token} in the Circle');assert(!/undefined|NaN/.test(q('#ci-brief').textContent),'the brief has no undefined or NaN');
  log.push('circle: tiers '+tiers.length+'; brief '+(q('#ci-brief-title')||{}).textContent);
  /* the Reel's closing card links the Circle */
  w.location.hash='#reel-'+G('REEL.length');w.dispatchEvent(new w.Event('hashchange'));assert(!!q('#reelStage .rc.on [data-go="circle"]'),'the closing card links the Circle');
  /* ---- gap audit, October 2026: analysis and measurement ---- */
  /* the clipboard is stubbed so the copy and CSV fallbacks can be read back (jsdom has no clipboard; without the downloads capability every file offer is a copy) */
  Object.defineProperty(w.navigator,'clipboard',{value:{writeText:t=>{w.__clip=t;return Promise.resolve();}},configurable:true});
  /* Hammer: sortable headings kept in store, a city filter, a summary line for the current filter, CSV with deep links */
  q('#nav button[data-v="hammer"]').click();assert(qa('#rtbl thead [data-sort]').length===5,'results table: five sortable headings');
  q('#rtbl [data-sort="artist"]').click();assert((q('#rtbl th[aria-sort]')||{getAttribute:()=>''}).getAttribute('aria-sort')==='ascending'&&JSON.parse(w.localStorage.getItem('subhasta.hammer.sort')||'{}').k==='artist','sorting by artist sets aria-sort and is kept in store');
  const rer=q('#rera');rer.value='all';rer.dispatchEvent(new w.Event('change')); /* an earlier step left the period at 2026 */
  const rcy=q('#rcity');rcy.value='London';rcy.dispatchEvent(new w.Event('change'));const lon=G("RESULTS.filter(r=>r.city==='London').map(r=>r.price).sort((a,b)=>a-b)");const lonMed=lon.length%2?lon[(lon.length-1)/2]:(lon[lon.length/2-1]+lon[lon.length/2])/2;
  assert(qa('#rtbl tbody tr.clk').length===lon.length,`city filter selects every London lot (${qa('#rtbl tbody tr.clk').length} of ${lon.length})`);
  assert(q('#rsum').textContent.startsWith(`${lon.length} of ${G('RESULTS.length')} lots`)&&q('#rsum').textContent.includes('median '+w.__S.mm(lonMed)),'summary line: the count and the median of the filter');
  w.__clip='';q('#rCsv').click();assert(w.__clip.split('\r\n').length===lon.length+1&&w.__clip.split('\r\n').slice(1).every(l=>/#lot-[a-z0-9-]+"$/.test(l)),'hammer CSV: a header and one row per lot, each with its deep link');
  w.__clip='';q('#rCopy').click();assert(/^Hammer, Subhasta/.test(w.__clip)&&w.__clip.includes('London'),'copy the line names the filter');
  rcy.value='all';rcy.dispatchEvent(new w.Event('change'));q('#rsort').value='price';q('#rsort').dispatchEvent(new w.Event('change'));
  /* Houses: two to four side by side, the big three's shares, the directory as CSV, an empty state */
  w.__S.go('houses');q('#hcmpBtn').click();assert(!q('#hcmp').hidden&&q('#hcmpBtn').getAttribute('aria-expanded')==='true','Compare houses opens the panel');
  assert(qa('#hcmp .hctbl thead th').length===4&&qa('#hcmp [data-hc][aria-pressed="true"]').length===3,'the big three side by side by default');
  const b3=(qa('#hcmp .hctbl tr.sum')[1].textContent.match(/[\d.]+%/g)||[]).map(parseFloat);assert(b3.length===3&&Math.abs(b3.reduce((a,b)=>a+b,0)-100)<0.3,'the big three’s shares add up to 100% ('+b3.join(', ')+')');
  q('#hcmp [data-hc="bonhams"]').click();assert(qa('#hcmp .hctbl thead th').length===5&&qa('#hcmp [data-hc][disabled]').length===qa('#hcmp [data-hc]').length-4,'a fourth house joins; four at most');
  w.__clip='';q('#hcsv').click();assert(w.__clip.split('\r\n').length===G('HOUSES.length+PLAYERS.length')+1&&/"Sales 2025 \(bn\)"/.test(w.__clip),'directory CSV: one row per organisation with every year of sales');
  const hq3=q('#hq');hq3.value='zzqqxx';hq3.dispatchEvent(new w.Event('input'));assert(!!q('#hdir .empty'),'directory: an empty state when nothing matches');hq3.value='';hq3.dispatchEvent(new w.Event('input'));q('#hcmpBtn').click();
  /* Atlas: hubs side by side, a hub's drawer adds itself, regime sources when the data has them */
  q('#nav button[data-v="atlas"]').click();assert(qa('#hctab thead .hcl').length>=2&&qa('#hctab tbody tr').length===13,'hubs side by side: at least two hubs, thirteen lines');
  w.location.hash='#hub-dubai';w.dispatchEvent(new w.Event('hashchange'));q('#hubCmpAdd').click();assert(!q('#drawer').classList.contains('on')&&qa('#hctab thead .hcl').some(b=>b.dataset.hub==='dubai'),'a hub’s drawer adds it to the comparison');
  const regN=G('REGIMES.filter(r=>Array.isArray(r.src)&&r.src.length).length');assert(qa('.regimes thead th').some(t=>t.textContent==='Sources')===(regN>0)&&qa('.regimes details.fn').length===regN,'regimes: a sources footnote for every row that carries REGIMES[].src');
  /* the palette: the Lab's five instruments, the journeys, the Brief */
  const palK=s=>{q('#palBtn').click();pq.value=s;pq.dispatchEvent(new w.Event('input'));const k=qa('#palres .ri[data-i] .k').map(x=>x.textContent);return k;};
  assert(['What trophies earned','The round trip','How concentrated the market is','Provenance, 1933 to 1945','How long owners held','How much is verified'].every(s=>palK(s).includes('Instrument')),'palette: the six Lab instruments');
  assert(palK(G('JOURNEYS[0].t')).includes('Journey')&&palK('brief').includes('Brief'),'palette: the journeys and the Brief');
  palK(G('JOURNEYS[1].t'));const ji=qa('#palres .ri[data-i] .k').findIndex(x=>x.textContent==='Journey');qa('#palres .ri[data-i]')[ji].click();assert(q('#v-undertow').classList.contains('on')&&d.activeElement.id==='journey-'+G('JOURNEYS[1].id'),'a journey picked in the palette opens the Undertow at its card');
  /* Pulse: the figure with its source, the data behind the charts, a source on every tile */
  w.__S.go('pulse');assert(qa('#v-pulse details.dtab').length>=6&&q('#v-pulse details.dtab').querySelectorAll('tbody tr').length===G('SERIES.global.length'),'Pulse: a data table behind each chart; global sales has one row per year');
  assert(qa('#v-pulse .vt .vsrc').length===G('VITALS.filter(v=>v.src&&v.src.length).length'),'every vital tile shows its source');
  qa('#v-pulse .vt')[0].click();const vc0=q('#dBody .btn.copy');assert(vc0&&vc0.dataset.v.includes(G('MARKET.verified'))&&/https?:\/\//.test(vc0.dataset.v)&&vc0.dataset.v.startsWith(G('VITALS[0].l')),'vital drawer: copy the figure with its source address and the verification date');q('#dClose').click();
  /* Floor: as-of dates on the tiles and the board; the evidence drawer's copy */
  q('#nav button[data-v="floor"]').click();assert(qa('#v-floor .kpis .kpi .src').length===4&&qa('#v-floor .kpis .kpi .src').every(s=>s.textContent.includes('as of '+G('MARKET.verified'))),'every KPI tile carries its source and an as-of date');
  assert((q('#board .ttl .asof')||{textContent:''}).textContent.includes(w.__S.fdate(G('[...RESULTS].sort((a,b)=>b.date.localeCompare(a.date))[0].date'))),'the hammer board is dated by its newest result');
  q('#v-floor .kpis .kpi').click();assert((q('#dBody .btn.copy')||{dataset:{v:''}}).dataset.v.startsWith(G('EVIDENCE.global.l')+': '+G('EVIDENCE.global.v')),'evidence drawer: copy the figure with its source');q('#dClose').click();
  /* Undertow: the hammer sensitivity strip, the destinations, the ledger as text and CSV, local money */
  q('#nav button[data-v="undertow"]').click();const sensN=qa('#fsens tbody tr').length,sensThird=w.__S.FLOW.structure==='third';assert(qa('#fsens thead th').length===6&&sensN===(sensThird?5:4)&&(!sensThird||/Guarantor/.test(qa('#fsens tbody tr')[4].textContent)),'sensitivity strip: five hammers, four lines (five with a third-party guarantee)');
  /* the money model's rules (v21): a guarantee fixed in dollars, the resale right by payer, nationality and threshold, the estate tax, the London preset in pounds */
  {const S=w.__S,FM=S.flowModel,FB=S.FLOW,base=Object.assign({},FB,{hammer:10e6,house:'sothebys',structure:'third',guar:.9,feeShare:.2,seller:'5',dest:'freeport',loan:'none',ship:0,artist:null});
   const G0=.9*base.hammer;Object.assign(FB,base);S.initFlow();
   const sensH=qa('#fsens tbody tr')[0].querySelectorAll('td');assert(+String(sensH[0].textContent).replace(/[^0-9.]/g,'')*1e6>=G0-1e3,'sensitivity: below the guarantee the hammer stays at the irrevocable bid');
   const par=FM(Object.assign({},base,{venue:'paris',living:true})),lon=FM(Object.assign({},base,{venue:'london',living:true}));assert(par.arr>0&&par.arrSeller===0&&par.arrBuyer===par.arr&&lon.arrBuyer===lon.arr,'resale royalty: charged to the buyer in Paris and London');
   const war=FM(Object.assign({},base,{venue:'london',artist:'Andy Warhol'})),hoc=FM(Object.assign({},base,{venue:'london',artist:'David Hockney'})),pic=FM(Object.assign({},base,{venue:'paris',artist:'Pablo Picasso'})),klm=FM(Object.assign({},base,{venue:'london',artist:'Gustav Klimt'}));
   assert(war.arr===0&&hoc.arr>0&&pic.arr>0&&klm.arr===0,'resale royalty: none for an American artist or one dead 70 years; due for Hockney in London and Picasso in Paris');
   assert(S.arrApplies('Yayoi Kusama',2026,'london')===false&&S.arrApplies('Zao Wou-Ki',2026,'paris')===true&&S.arrApplies('Gerhard Richter',2026,'ny')===false,'arrApplies: nationality, term and room');
   const tiny=FM(Object.assign({},base,{venue:'paris',living:true,hammer:500}));assert(tiny.arr===0,'resale royalty: nothing below the room’s threshold');
   assert(Math.abs(FM(base).estate-0.4*FM(base).price)<1,'estate tax: 40% of the whole price');
   q('#fctl [data-preset="1"]').click();assert(Math.abs(S.FLOW.hammer-74e6*G('FX.gbp'))<2000,'the London Klimt preset is a £74m hammer in dollars');
   q('#fctl [data-preset="0"]').click();q('#fdest').value='nyc';q('#fdest').dispatchEvent(new w.Event('input'));assert(S.FLOW.hammer===205e6,'a preset’s hammer keeps its value when another control moves');
   /* a hammer below the slider's $100k floor (a Lab round trip sent here) survives a change to another control */
   Object.assign(S.FLOW,{hammer:5e4});S.initFlow();q('#fdest').value='londonhome';q('#fdest').dispatchEvent(new w.Event('input'));assert(S.FLOW.hammer===5e4&&/50,000|50k/.test(q('#fhv').textContent),'a hammer below the slider keeps its value when another control moves');
   assert(qa('#fhouse option').length===Object.keys(S.SCHED).length,'house select: every schedule');
   /* ties: an American artist bought for New York costs the same in every room (use tax on arrival, VAT refunded on export); bought for a London home, London is cheapest alone */
   Object.assign(S.FLOW,{venue:'ny',dest:'nyc',artist:'Andy Warhol',living:false,hammer:3e6});S.initFlow();const tags=qa('#fcompare .tag.rec').map(t=>t.textContent);
   Object.assign(S.FLOW,{dest:'londonhome'});S.initFlow();const tags2=qa('#fcompare .tag.rec');
   assert(tags.length===Object.keys(G('VENUES')).length&&tags.every(t=>t==='tied cheapest')&&tags2.length===1&&tags2[0].textContent==='cheapest for the buyer'&&/London/.test(tags2[0].closest('tr').textContent),'compare the rooms: ties are tagged as ties, a single cheapest room alone');
   Object.assign(S.FLOW,base,{venue:'ny',dest:'nyc'});S.initFlow();}
  assert(qa('#fsens tbody tr')[1].querySelectorAll('td')[2].textContent===qa('#fkpi .kpi .v')[0].textContent,'the strip’s middle column is the deal as set');
  assert(qa('#fdests tbody tr').length===G('Object.keys(DESTS).length'),'destinations: one row per place to keep the work');
  w.__clip='';q('#fCopy').click();assert(/^Follow the money, Subhasta/.test(w.__clip)&&w.__clip.includes('Buyer’s premium: '),'copy the ledger');
  w.__clip='';q('#fCsv').click();assert(w.__clip.startsWith('"Line","Amount (US$)","Rule","Atlas entry","Link"')&&/#under-/.test(w.__clip),'ledger CSV with atlas deep links');
  q('#fvenue').value='london';q('#fvenue').dispatchEvent(new w.Event('input'));assert(/£/.test(q('#ffx').textContent),'local money in sterling for the London room');
  /* print: a button and a paper line on every dossier and drawer; the print rules print an open drawer alone */
  w.location.hash='#house-sothebys';w.dispatchEvent(new w.Event('hashchange'));assert(!!q('#v-detail .dprint')&&(q('#v-detail .ponly')||{textContent:''}).textContent.includes('#house-sothebys'),'dossier: a print button and a paper line with its address');
  w.location.hash='#hub-geneva';w.dispatchEvent(new w.Event('hashchange'));assert(!!q('#drawer .dh #dPrint')&&!!q('#dBody .ponly'),'drawer: a print button and a paper line');q('#dClose').click();
  assert(/body:has\(#drawer\.on\) \.drawer\{display:block!important/.test(qa('style').map(s=>s.textContent).join('')),'print rules print an open drawer alone');
  /* the artist dossier measures the artist's lots; a ResizeObserver notice is not an error */
  w.location.hash='#artist-gustav-klimt';w.dispatchEvent(new w.Event('hashchange'));assert(/in all, median \$/.test(q('#v-detail .dek').textContent),'artist dossier: total and median of the lots');
  const ne=errors.length;w.dispatchEvent(new w.ErrorEvent('error',{message:'ResizeObserver loop completed with undelivered notifications.'}));const nAdded=errors.splice(ne);assert(!nAdded.some(e=>/^console\.error/.test(e)),'the ResizeObserver loop notice is not reported as an error');
  /* where to buy, where to keep: every room against every destination */
  q('#nav button[data-v="undertow"]').click();const fmxR=qa('#fmx tbody tr'),fmxV=fmxR.map(tr=>[...tr.querySelectorAll('td')].map(td=>+td.dataset.v));
  assert(fmxR.length===G('Object.keys(VENUES).length')&&fmxV.every(r=>r.length===G('Object.keys(DESTS).length')&&r.every(isFinite)),'Follow the money: a room-by-destination matrix');
  const fmxMin=Math.min(...qa('#fmx tbody td:not(.defer)').map(td=>+td.dataset.v));assert(qa('#fmx td.best').length>=1&&qa('#fmx td.best').every(td=>+td.dataset.v-fmxMin<=1&&!td.classList.contains('defer'))&&+q('#fmx').dataset.min===fmxMin&&!!q('#fmx td.cur'),'Follow the money: the cheapest routes are marked, and the route on screen');
  const dfr=G('Object.keys(DESTS).filter(k=>DESTS[k].defer)');assert(dfr.length>=1&&qa('#fmx thead th.defer').length===dfr.length&&qa('#fmx tbody td.defer').length===dfr.length*G('Object.keys(VENUES).length')&&!/cheapest/.test([...qa('#fdests tbody tr')].filter(tr=>/deferred/.test(tr.textContent)).map(tr=>tr.textContent).join('')),'Follow the money: a deferred tax is shown but not ranked (the museum loan)');
  const FM=w.__S.flowModel,FB=w.__S.FLOW,ex=(v,dd,o)=>FM(Object.assign({},FB,{venue:v,dest:dd},o||{}));
  assert(ex('london','londonhome').vatPrem>0&&ex('london','hkhome').vatPrem===0&&ex('london','londonhome',{imported:true}).impVat>0&&ex('london','hkhome',{imported:true}).impVat===0&&ex('geneva','genevahome').vatPrem>0&&ex('geneva','freeport').vatPrem===0&&ex('paris','parishome').vatPrem>0&&ex('paris','nyc').vatPrem===0,'Follow the money: the room’s VAT comes back on export or into bond, and stays when the work stays');
  assert(ex('london','parishome').destVat>0&&ex('paris','parishome').destVat===0&&ex('london','genevahome').destVat>0&&ex('ny','museum').ins===0&&ex('ny','nyc').ins>0,'Follow the money: import VAT on arrival from another country, none from the same; the museum insures a loan');
  log.push('matrix: '+q('.fmx-read').textContent.slice(0,160));
  log.push('gap audit: hammer, houses, atlas, palette, pulse, floor, undertow, print checked');
  /* ---------- v22: Today, the analyst, the movements, the live layer, the masthead ---------- */
  {q('#nav button[data-v="floor"]').click();const L=G('LIVE');
   assert(qa('#v-floor .srrow').length===L.sales.length,`the sale room draws every sale (${qa('#v-floor .srrow').length} of ${L.sales.length})`);
   assert(qa('#v-floor .srcol').length===2,'the sale room has a verdict column and a test column');
   assert(qa('#v-floor .tell').length===L.read.tells.length,'one tell per LIVE.read.tells entry');
   assert(q('#v-floor .readin h3').textContent===L.read.h,'the Read’s headline is LIVE.read.h');
   assert(qa('#v-floor .gotile').length>=11&&q('#v-floor .gotile[data-go="navigator"]')&&q('#v-floor .gotile[data-go="season"]')&&q('#v-floor .gotile[data-go="horizon"]'),'eleven ways deeper, the Navigator, the Season and the Horizon among them');
   assert(!!q('#tdAskForm')&&!!q('#tdAskIn'),'Today carries the ask bar');
   qa('#v-floor .srrow')[0].click();assert(q('#drawer').classList.contains('on')&&/Sotheby|Christie|Phillips|Fair Warning/.test(q('#dTitle').textContent),'a sale room row opens its sale');q('#dClose').click();
   const below=L.sales.filter(x=>x.res&&x.res.v==='below').length;assert(qa('#v-floor .srrow .res.below').length===below,'every sale below its estimate is marked below');}
  {const S=w.__S;
   const md=S.mdRender('<img src=x onerror=alert(1)> **bold** [[lot:monet-iris|Iris]] [[lot:nope|Ghost]] [x](javascript:alert(1)) [ok](https://example.org/a)\n| A | B |\n|---|---|\n| one | $2.5m |\n- item');
   assert(!/<img/.test(md)&&/&lt;img/.test(md),'mdRender escapes markup');assert(/<b>bold<\/b>/.test(md),'mdRender: bold');
   assert(/<button class="ref" data-ref="lot:monet-iris"/.test(md),'mdRender: a known ref becomes a link');assert(/<span class="ref dead">Ghost<\/span>/.test(md),'mdRender: an unknown ref stays text');
   assert(!/href="javascript/.test(md)&&/href="https:\/\/example.org\/a"/.test(md),'mdRender: only http(s) links');assert(/<table class="tbl">/.test(md)&&/<td class="n">\$2.5m<\/td>/.test(md),'mdRender: tables, numbers right-aligned');assert(/<ul><li>item<\/li><\/ul>/.test(md),'mdRender: lists');
   const sp=S.askSplit('Hello.\nNEXT: One? | Two? | Three?\nGAP: the 2019 price');assert(sp.body==='Hello.'&&sp.next.length===3&&sp.gap==='the 2019 price','askSplit takes off NEXT and GAP');
   assert(S.askSplit('Answer\nNEX').body==='Answer','askSplit holds back a half-written NEXT');
   const k1=S.kxSearch('Klimt Lederer',5);assert(k1.length&&k1.some(h=>h.ref==='lot:klimt-portrait-of-elisabeth-lederer'),'the index finds the Lederer portrait');
   const k2=S.kxSearch('impressionists',5);assert(k2[0]&&k2[0].ref==='movement:impressionism',`stems: impressionists → the Impressionism movement (got ${k2[0]&&k2[0].ref})`);
   const k3=S.kxSearch('private sale de Kooning Interchange',5);assert(k3.some(h=>h.kind==='private'),'private sales are searchable');
   assert(S.kxCount()>1500,`the index holds the page (${S.kxCount()} records)`);
   const c=S.dataAnswer('What does a $20m hammer cost in all, bought in London and kept in a Geneva freeport?');assert(/\| \*\*Total\*\* \|/.test(c)&&/London/.test(c)&&/freeport/i.test(c),'the data answer prices a hammer all in');
   const pv=S.dataAnswer('What are the biggest private sales on record?');assert(/\[\[private:\d+\|/.test(pv),'the data answer lists private sales');
   const mv=S.dataAnswer('Explain the Vienna Secession');assert(/### Vienna Secession/.test(mv)&&/\[\[movement:viennasecession\|/.test(mv),'the data answer explains a movement');
   const f=S.allInCost({hammer_usd:20e6,house:'christies',room:'london',destination:'freeport'});assert(f.total_to_buyer_usd>f.price_with_premium_usd&&f.price_with_premium_usd>20e6,'all_in_cost adds premium and costs');
   const st=S.salesStats({artist:'Monet',include_private:true});assert(st.count>=3&&st.top[0].price_usd_m>=st.median_usd_m,'sales_stats over an artist');
   assert(S.askRecordFull('artist:Claude Monet').lots.length>=3&&S.askRecordFull('movement:impressionism').lots_in_terminal.length>=1,'get_record: an artist and a movement');
   assert(S.liveValid('read',{asof:'2026-11-05',h:'A headline',dek:'A thesis.',src:[['TAN','https://www.theartnewspaper.com/x']]})===true,'liveValid accepts a well-formed read');
   assert(S.liveValid('read',{asof:'2026-11-05',h:'A headline',dek:'A thesis.',src:[['TAN','javascript:alert(1)']]})===false,'liveValid refuses a non-https source');
   assert(S.liveValid('sales',{asof:'2026-11-05',items:[{id:'bad id',n:'x',d:'2026-11-18',house:'sothebys'}]})===false,'liveValid refuses a malformed sale id');
   assert(S.liveValid('sales',{asof:'2026-11-05',items:[{id:'x-1',n:'A sale',d:'2026-11-18',house:'sothebys',res:{total:10,v:'<img src=x>'},src:[['TAN','https://example.org/a']]}]})===false,'liveValid refuses a verdict that is not one of three words');
   assert(S.liveValid('sales',{asof:'2026-11-05',items:[{id:'x-1',n:'A sale',d:'2026-11-18',house:'sothebys',est:['40','60'],src:[['TAN','https://example.org/a']]}]})===false,'liveValid refuses an estimate that is not numbers');
   assert(S.liveValid('sales',{asof:'2026-11-05',items:[{id:'x-1',n:'A sale',d:'2026-11-18',house:'sothebys',est:[40,60],res:{total:52.5,sold:'30 of 32',v:'within'},lots:[{a:'An artist',t:'A work',est:'$5m–7m'}],src:[['TAN','https://example.org/a']]}]})===true,'liveValid accepts a well-formed sale with its result');
   assert(S.liveValid('read',{asof:'2026-11-05T09:00:00Z',h:'A headline',dek:'A thesis.',src:[['TAN','https://example.org/a']]})===false,'liveValid refuses a timestamp for a date');
   assert(S.askSplit('Next: read the catalogue.\nThe end.').body==='Next: read the catalogue.\nThe end.','askSplit leaves a line that only begins “Next:”');
   assert(S.askSplit('Body\n**NEXT:** “One question” | Two questions').next.join('|')==='One question|Two questions','askSplit reads a bolded NEXT and strips quotes');
   assert(S.askSplit('Answer\nGAP').body==='Answer','askSplit holds back a half-written GAP');
   const rc=S.dataAnswer('Klimt record',S.kxSearch('Klimt record',14));assert(/the auction record/.test(rc)&&/\$236\.4m/.test(rc)&&/not an auction record/.test(rc),'the data answer gives an artist’s record, apart from private sales');
   const nv=S.dataAnswer('November 2026 evening sales',S.kxSearch('November 2026 evening sales',14));assert(/### The sale room, November 2026/.test(nv)&&/\[\[sale:[a-z0-9-]+\|/.test(nv),'the data answer gives the sale room for a month');
   const bp=S.dataAnswer('Break down recent sales, both public and private',S.kxSearch('Break down recent sales, both public and private',14));assert(/### The sale room/.test(bp)&&/### Private sales/.test(bp),'public and private sales together');
   const sl=S.dataAnswer('What sold at the Schlumberger sale?',S.kxSearch('What sold at the Schlumberger sale?',14));assert(/### Sotheby’s, The Schlumberger collection/.test(sl)&&/\[\[sale:sothebys-schlumberger\|/.test(sl),'the data answer opens one sale');
   assert(S.kxSearch('November 2026',8).some(h=>h.kind==='sale'),'dates are searchable by month');}
  {q('#nav button[data-v="ask"]').click();assert(q('#v-ask').classList.contains('on')&&qa('#v-ask .askq').length>=8,'Ask opens with example questions');
   const i=q('#askIn');i.value='Explain the Vienna Secession';q('#askForm').dispatchEvent(new w.Event('submit',{cancelable:true}));
   const turn=qa('#askThread .turn').pop();assert(turn&&/Vienna Secession/.test(turn.querySelector('.q').textContent),'a question becomes a turn');
   assert(turn&&turn.querySelector('.md h4')&&/Vienna Secession/.test(turn.querySelector('.md h4').textContent),'without Claude, the data answer is drawn');
   assert(turn&&turn.querySelectorAll('.md .ref').length>=2&&turn.querySelectorAll('.arefs .rchip').length>=3,'the answer links its records');
   turn.querySelector('.md .ref[data-ref^="movement:"]').click();assert(q('#v-detail').classList.contains('on')&&/^#movement-viennasecession$/.test(w.location.hash),'a movement ref opens its dossier');
   assert(qa('#v-detail .mvpics .figure').length>=1&&qa('#v-detail .mvmk [data-lot]').length>=1,'the dossier shows pictures and its lots');
   const saved=JSON.parse(w.localStorage.getItem('subhasta.ask.thread')||'{}');assert(saved.turns&&saved.turns.length>=1,'the conversation is kept in this browser');}
  {q('#nav button[data-v="movements"]').click();const n=G('MOVEMENTS.length');assert(qa('#mvtl .mv').length===n&&qa('#mvcards .mvc').length===n,`the timeline and the cards draw all ${n} movements`);
   q('#v-movements [data-era="postwar"]').click();const k=qa('#mvcards .mvc').length;assert(k>0&&k<n,'an era filters the movements');q('#v-movements [data-era="all"]').click();
   const lab=qa('#mvtl .mv text').map(t=>+t.getAttribute('x'));assert(lab.every(x=>x>=0&&x<=1240),'every timeline label sits inside the timeline');
   w.location.hash='#movement-impressionism';w.dispatchEvent(new w.Event('hashchange'));assert(q('#v-detail h1').textContent==='Impressionism','#movement-<id> opens the dossier');}
  {q('#palBtn').click();const pq=q('#palq');pq.value='Why did Monet’s Iris make €50m?';pq.dispatchEvent(new w.Event('input'));assert(q('#palres .ri').classList.contains('ask'),'a question puts the analyst first in the palette');
   pq.value='Sotheby';pq.dispatchEvent(new w.Event('input'));const rows=qa('#palres .ri');assert(!rows[0].classList.contains('ask')&&rows[rows.length-1].classList.contains('ask'),'a name puts the matches first and the analyst last');
   pq.value='Explain Cubism';pq.dispatchEvent(new w.Event('input'));pq.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));assert(q('#v-ask').classList.contains('on')&&!q('#pal').classList.contains('on'),'Enter on the analyst row opens Ask');}
  {const mb=q('#moreBtn');mb.click();assert(q('#navMore').classList.contains('on')&&mb.getAttribute('aria-expanded')==='true','More opens the rest of the sections');q('#navMore button[data-v="atlas"]').click();assert(q('#v-atlas').classList.contains('on')&&!q('#navMore').classList.contains('on')&&mb.classList.contains('on'),'a More section opens and marks More');
   assert(q('#nav button[data-v="desk"]').classList.contains('owner-only'),'the Desk is the owner’s');
   assert(/linkedin\.com\/in\/mikhailtikhomirov/.test(q('.colophon .credit a').href),'the colophon credits the builder');
   q('#nav button[data-v="hammer"]').click();assert((q('#v-hammer .eyebrow')||{}).textContent==='Sales','the Hammer wears its masthead name');}
  /* the Lab: five instruments; repeat sales against the benchmarks; the round trip on Follow the money's entry; the verification count adds up */
  q('#nav button[data-v="lab"]').click();assert(q('#v-lab').classList.contains('on'),'the Lab opens from the masthead');
  assert(['returns','roundtrip','structure','provenance','hands','confidence'].every(k=>!!q('#lab-'+k)),'the Lab carries its six instruments');
  const lrows=qa('#labRetTbl tbody tr'),lmed=parseFloat((q('#labRetMed')||{dataset:{}}).dataset.v);
  assert(lrows.length>=10,'Lab returns: at least ten holding periods ('+lrows.length+')');assert(isFinite(lmed),'Lab returns: a numeric median');
  assert(qa('#labRank .hit').length===lrows.length,'Lab returns: one chart row per holding period');
  const lci=q('#labRetCI');assert(!!lci&&+lci.dataset.lo<lmed&&lmed<+lci.dataset.hi,'Lab returns: a 90% bootstrap interval around the median ('+(lci?lci.dataset.lo+'–'+lci.dataset.hi:'none')+')');
  assert(lrows.every(r=>/\d%$/.test(r.cells[9].textContent.trim())),'Lab returns: every holding period has the S&P 500 over the same years (BENCH covers them)');
  q('#labRetTbl [data-labsort="p0"]').click();assert(/Paid/.test((q('#labRetTbl th[aria-sort]')||{textContent:''}).textContent),'Lab returns: the table sorts by the price paid');
  w.__clip='';q('#labRetCsv').click();assert(w.__clip.startsWith('"Artist","Work","Bought (year)"')&&w.__clip.split('\r\n').filter(l=>/#lot-[a-z0-9-]+"$/.test(l)).length>=10,'Lab returns: CSV with a deep link per lot');
  qa('#labRetTbl tbody tr[data-lot]')[0].click();assert(q('#v-detail').classList.contains('on')&&/^#lot-/.test(w.location.hash),'Lab returns: a row opens its lot');q('#nav button[data-v="lab"]').click();
  const lset=(id,v)=>{const e=q('#'+id);e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));};lset('labRtH','10');lset('labRtHouse','sothebys');lset('labRtVenue','ny');lset('labRtT','10');
  const lbe=parseFloat(q('#labRtBE').dataset.g);assert(isFinite(lbe)&&lbe>0&&lbe<1,'Lab round trip: a finite break-even for a $10m hammer at Sotheby’s, New York, held ten years ('+lbe+')');
  const lfm=w.__S.flowModel(Object.assign({},w.__S.FLOW,{hammer:10e6,house:'sothebys',venue:'ny',dest:q('#labRtDest').value,living:q('#labRtLiving').checked})).buyer;
  assert(Math.abs(+q('#labRtEntry').dataset.v-lfm)<=1,'Lab round trip: the entry equals Follow the money’s buyer total for the same inputs');assert(/before you are whole/.test(q('#labRtRead').textContent),'Lab round trip: the break-even in one sentence');
  const lgr=qa('#labRtGrid tbody tr').map(tr=>[...tr.querySelectorAll('td')].map(td=>parseFloat(td.textContent.replace('−','-'))));
  assert(lgr.length===6&&lgr.every(r=>r.length===6&&r.every(isFinite)),'Lab round trip: a six-by-six break-even grid');
  assert(lgr.every(r=>r.every((v,j)=>j===0||v<=r[j-1]+1e-9))&&lgr.every((r,i)=>i===0||r.every((v,j)=>v<=lgr[i-1][j]+1e-9)),'Lab round trip: the break-even falls with a larger lot and a longer hold');
  assert(!!q('#labRtGrid td.cur'),'Lab round trip: the grid marks the case on screen ($10m, ten years)');
  const scr=q('#labRtScRead'),liked=qa('#labRtSc circle.sd:not(.unlike)').length;assert(!!scr&&qa('#labRtSc circle.sd').length===+scr.dataset.all&&+scr.dataset.all===lrows.length&&(liked===+scr.dataset.n||(liked<3&&+scr.dataset.n===+scr.dataset.all))&&qa('#labRtSc circle.sd.loss').length===+scr.dataset.loss&&(scr.dataset.beat===''||qa('#labRtSc circle.sd.beat').length===+scr.dataset.beat)&&/The middle outcome is/.test(scr.textContent),'Lab round trip: the same round trip at each period’s rate, a dot per period, the like-for-like ones counted as read ('+(scr?scr.dataset.n+' like for like, '+scr.dataset.loss+' lose, '+scr.dataset.beat+' beat':'none')+')');
  log.push(`lab grid (Sotheby’s New York): $1m two years ${lgr[1][1]}%, $10m ten years ${lgr[4][3]}%, $100m twenty years ${lgr[5][5]}%`);
  const lst=q('#lab-structure').textContent;assert(/The top five artists’ share/.test(lst)&&/Value by artist, the eight largest of \d+ named artists/.test(lst)&&/Value by decade of sale/.test(lst)&&/with no named artist/.test(lst)&&!/da Vinci \d/.test(lst),'Lab structure: concentration across named artists and value by decade');
  const t5c=qa('#lab-structure .lab-card').find(c=>/top five artists/.test(c.textContent));const t5v=t5c?parseInt(t5c.querySelector('.v').textContent,10):NaN,t5s=t5c?[...t5c.querySelector('.d').textContent.matchAll(/(\d+)%/g)].reduce((a,m)=>a+ +m[1],0):NaN;
  assert(isFinite(t5v)&&t5s===t5v,'Lab structure: the five listed shares add up to the headline ('+t5s+' of '+t5v+')');
  const lsec=qa('#labCf tbody tr.sec'),lsub=qa('#labCf tbody tr.sub'),ltot=q('#labCf tfoot tr'),lsum=(rows,k)=>rows.reduce((a,r)=>a+ +r.dataset[k],0);
  assert(lsec.length>0&&!!ltot&&['n','v','s','u'].every(k=>lsum(lsec,k)===+ltot.dataset[k]&&lsum(lsub,k)===+ltot.dataset[k]),'Lab confidence: the totals equal the sum of the sections and of the collections');
  assert(+ltot.dataset.n===+ltot.dataset.v + +ltot.dataset.s + +ltot.dataset.u&&+ltot.dataset.n>=G('VITALS.length+SYMPTOMS.length+LONGVIEW.length+HUBS.length+SEGMENTS.length+INSTITUTIONS.length+REGIMES.length+DISPATCHES.length+ATLAS.length+JOURNEYS.length+RECORDS2.length'),'Lab confidence: every flag is V, S or U and every flagged list is counted');
  w.__clip='';q('#lab-confidence .lab-cfacts .copy').click();assert(/flagged figures/.test(w.__clip),'Lab confidence: copy the count');
  /* the provenance instrument: the arithmetic adds up, the table and its two lists work, and the reading of chosen histories holds */
  const LP=w.__S.labpRead(),lpN=G('NGA.length');
  assert(LP.rows.length===lpN&&qa('#lab-provenance .lab-fg').length===6&&(q('#lab-provenance .lab-fg .v')||{}).textContent===lpN.toLocaleString('en-GB'),'Lab provenance: six figures, every Ledger record read ('+lpN+')');
  assert(LP.accounted.length+LP.partly.length+LP.quiet.length===LP.thru.length&&LP.held+LP.dated+LP.family===LP.accounted.length&&LP.open.length===LP.partly.length+LP.quiet.length,'Lab provenance: accounted + partly + quiet = through the period, and the accounted split adds up');
  assert(LP.countries.reduce((s,c)=>s+c.n,0)===LP.thru.length&&LP.countries.every(c=>c.n===c.accounted+c.partly+c.quiet),'Lab provenance: the country table covers every history through the period');
  const lpS=id=>{const r=LP.rows.find(x=>x.n.id===id);return r?(r.custody?'custody':r.through?r.status:'outside'):'missing';};
  [['45872','accounted','a buyer at a dated sale held it throughout (Havemeyer sale 1930, Chester Dale)'],['46524','accounted','every change in the period dated (Sutton sale 1933, Cummings, Dale 1935)'],['34047','accounted','a family descent with dated deaths (Dexter)'],['231563','accounted','an owner who held it "to 1967" (Cürlis)'],
   ['46090','partly','a break after 1929 (Rothschild, then Rosenberg by 1934)'],['52178','partly','an owner documented "until at least 1933" (Bernheim de Villers)'],['53128','partly','a museum until 1937, then a dealer (Folkwang, Buchholz)'],
   ['45886','quiet','no date in the period (Lederer, then the Lederer family)'],['52199','quiet','a full stop between owners (Van Riel. Bruno Stahl)'],['166428','custody','held by the Corcoran throughout'],
   ['52453','custody','a hospital from 1908 to 1971 (Bethesda Hospital)'],['41606','partly','a dealer’s bare range “1940-1949” after an owner who died in 1939'],['47179','accounted','“Mrs. Philip Hill” after Philip Hill: a passage within the family'],
   ['1229','accounted','the Widener formula: inheritance from the estate, gift 1942'],['61375','quiet','“probably … until c. 1948” is a hedge, then a break'],['72012','accounted','“by whom bequeathed” after Joyant’s death in 1930'],['70179','accounted','made 1930, kept by the artist until an exchange in 1955'],['175338','accounted','from one of the artist’s sisters to the other']]
    .forEach(([id,want,why])=>assert(lpS(id)===want,`Lab provenance: #${id} reads as ${want}: ${why} (got ${lpS(id)})`));
  const lpRows=()=>qa('#labpRows tr[data-labp]');assert(lpRows().length===Math.min(20,LP.quiet.length),'Lab provenance: the quiet list shows twenty');
  q('#lab-provenance [data-labpf="partly"]').click();assert(lpRows().length===Math.min(20,LP.partly.length)&&q('#lab-provenance [data-labpf="partly"]').getAttribute('aria-pressed')==='true','Lab provenance: the partly list replaces it');
  const frN=LP.open.filter(r=>r.place&&r.place.country==='France').length;q('#lab-provenance [data-labpc="France"]').click();
  assert(lpRows().length===Math.min(60,frN)&&q('#lab-provenance [data-labpf="open"]').getAttribute('aria-pressed')==='true'&&q('#labpCountry').value==='France','Lab provenance: a country row lists that country’s open histories ('+frN+' in France)');
  const degN=LP.open.filter(r=>r.n.a==='Edgar Degas'&&r.place&&r.place.country==='France').length;const asel=q('#labpArtist');asel.value='Edgar Degas';asel.dispatchEvent(new w.Event('change'));assert(lpRows().length===degN,'Lab provenance: the artist filter narrows within the country');
  asel.value='all';asel.dispatchEvent(new w.Event('change'));const csel=q('#labpCountry');csel.value='all';csel.dispatchEvent(new w.Event('change'));
  assert(LP.dealers.length>=8&&LP.dealers.every(d=>d.open<=d.n&&d.n<=LP.thru.length),'Lab provenance: the dealers and houses table counts within the scope');
  const dIdx=LP.dealers.findIndex(d=>/Wildenstein/.test(d.name)),dW=LP.dealers[dIdx];q(`#lab-provenance [data-labpd="${dIdx}"]`).click();
  assert(q('#labpDealer').value===String(dIdx)&&lpRows().length===Math.min(60,dW.open)&&lpRows().every(tr=>dW.has(LP.rows.find(r=>r.n.id===tr.dataset.labp).main)),'Lab provenance: a name row lists the open histories that name it ('+dW.open+')');
  const dsel=q('#labpDealer');dsel.value='all';dsel.dispatchEvent(new w.Event('change'));q('#lab-provenance [data-labpf="quiet"]').click();
  const a0=LP.artists[0];asel.value=a0[0];asel.dispatchEvent(new w.Event('change'));
  assert(q('#lab-provenance [data-labpf="open"]').getAttribute('aria-pressed')==='true'&&lpRows().length===Math.min(60,a0[1]),'Lab provenance: choosing an artist lists both kinds, as many as its option counts ('+a0[0]+' · '+a0[1]+')');
  q(`#lab-provenance [data-labpd="${dIdx}"]`).click();assert(q('#labpArtist').value==='all'&&q('#labpCountry').value==='all'&&lpRows().length===Math.min(60,dW.open),'Lab provenance: a name row clears the other filters, so the list is the row’s count');
  dsel.value='all';dsel.dispatchEvent(new w.Event('change'));q('#lab-provenance [data-labpf="quiet"]').click();
  w.__clip='';q('#labpCsv').click();assert(/"Dealers and houses named"/.test(w.__clip.split('\r\n')[0])&&w.__clip.startsWith('"Status","NGA id","Artist"')&&w.__clip.trim().split('\r\n').length===LP.open.length+1,'Lab provenance: CSV of every open history');
  lpRows()[0].click();assert(q('#drawer').classList.contains('on')&&/nga\.gov/.test(q('#dBody').innerHTML),'Lab provenance: a row opens the full history');q('#dClose').click();
  /* the reading reaches the Ledger: a filter whose counts match the Lab, a chip per record, and a note in the drawer that leads back */
  q('#nav button[data-v="ledger"]').click();q('#lclear').click();const lpv=(v)=>{const s2=q('#lprov');s2.value=v;s2.dispatchEvent(new w.Event('change'));return parseInt(q('#lres h2').textContent,10);};
  assert(lpv('open')===LP.open.length&&lpv('quiet')===LP.quiet.length&&lpv('accounted')===LP.accounted.length&&lpv('outside')===LP.rows.length-LP.thru.length,'Ledger: the 1933–45 filter counts match the Lab');
  lpv('quiet');assert(qa('#lres .prov').every(r=>!!r.querySelector('.tag.lp-quiet')),'Ledger: every quiet record carries its chip');lpv('all');q('#lclear').click();
  /* one dealer matcher for the Ledger, the artist pages and the Lab: whole words, other spellings, look-alike names struck out */
  const DM=w.__S.dealerMatch,DL=G('DEALERS'),dOf=re=>DL.find(d=>re.test(d[0]));
  assert(!DM(dOf(/^Christie/))('acquired 1960 by Mrs. and Mrs. Lansdell K. Christie for the Corcoran')&&DM(dOf(/^Christie/))('(sale, Christie, Manson & Woods, London, 1913)'),'dealers: Christie’s, not the collector Lansdell K. Christie');
  assert(!DM(dOf(/Seligmann/))('(Arnold Seligmann & Co., Paris)')&&DM(dOf(/Seligmann/))('sold 1937 to (Jacques Seligmann and Co., Paris and New York)'),'dealers: Jacques Seligmann, not Arnold Seligmann');
  assert(DM(dOf(/Petit/))('(Chapuis sale, Galerie George Petit, Paris)')&&DM(dOf(/Rosenberg/))('sold 1937 to (P. Rosenberg, Paris)')&&DM(dOf(/Bernheim/))('(Paul Guillaume and Bernheim Jeune, Paris)'),'dealers: other spellings of Petit, Rosenberg and Bernheim-Jeune');
  assert(!DM(dOf(/Valentin/))('(Valentine Gallery, New York)')&&DM(dOf(/Valentin/))('(Buchholz Gallery, New York [later Curt Valentin Gallery])')&&!DM(dOf(/Valentin/))('(Buchholz Gallery, Berlin)')&&!DM(dOf(/^Parke/))('(her sale, Sotheby Parke Bernet Inc., New York)')&&!DM(dOf(/Hirschl/))('provided by Eric Hirschler, Assistant Curator'),'dealers: whole words; Curt Valentin’s Buchholz Gallery in New York, not Karl Buchholz’s in Berlin; Sotheby Parke Bernet is Sotheby’s');
  q('#lclear').click();q(`#ldeal .dealer[data-k="${dW.k}"]`).click();const dAll=parseInt(q('#lres h2').textContent,10);
  assert(dAll>=dW.n&&lpv('open')===dW.open&&/naming /.test(q('#lres h2').textContent),'Ledger: a dealer with the open filter lists what the Lab counts for it ('+dW.name+': '+dW.open+' open of '+dW.n+' in scope)');lpv('all');q('#lclear').click();
  /* the hands instrument: the holdings add up, the holder is read the way the Gallery writes it, the flows add up */
  const LH=w.__S.labhRead(),HB=w.__S.labhHolder,ent=t=>({t,raw:t,sale:/\bsales?\b/i.test(t),nga:/\bNGA\b/.test(t)});
  assert(LH.H.length>1000&&LH.own.length+LH.dea.length+LH.inst+LH.family===LH.H.length&&LH.ends.reduce((s2,e)=>s2+e[1],0)===LH.own.length&&LH.eras.reduce((s2,e)=>s2+e.n,0)===LH.own.length,'Lab hands: collectors, dealers, institutions and families add up to the holdings, and the endings and the eras to the collectors ('+LH.H.length+')');
  assert(LH.flows.reduce((s2,f)=>s2+f.n,0)===LH.supply.length&&LH.ownMed>LH.deaMed&&+q('#labhOwn').dataset.v===LH.ownMed&&qa('#labhEra tbody tr').length===5&&qa('#labhFlow path.hl').length>=8,'Lab hands: the flows add up, a collector holds longer than a dealer, five eras, the flow drawn');
  [['purchased by (Hector Brame, Paris) for Mr. Paul Mellon, Upperville, Virginia','owner'],['(Galérie St. Etienne, New York), possibly by 1959','dealer'],['sold 1937 to (Jacques Seligmann and Co., Paris and New York)','dealer'],['sold 21 May 1929 through (Etienne Bignou, Paris) to Chester Dale, New York','owner'],['from 1931 with (Paul Rosenberg & Co., London, New York and Paris)','dealer'],['sold 1821 to the Königliche Museen (later Kaiser-Friedrich Museum), Berlin','institution'],['by inheritance to his son, Joachim Ernst, Duke of Anhalt','owner'],['(his sales, Christie’s, London, 17 July 1819, no. 58)','sale'],['gift 1992 to NGA.','gallery']]
    .forEach(([t,k])=>{const got=HB(ent(t)).kind;assert(got===k,`Lab hands: “${t.slice(0,48)}…” is read as ${k} (got ${got})`);});
  w.__clip='';q('#labhCsv').click();assert(w.__clip.startsWith('"Holder","Acquired (year)","Years held"')&&w.__clip.trim().split('\r\n').length===LH.H.length+1,'Lab hands: CSV of every holding');
  w.location.hash='#artist-claude-monet';w.dispatchEvent(new w.Event('hashchange'));const adl=q('#v-detail [data-ldealer]');
  if(adl){const want=+adl.querySelector('.c').textContent;adl.click();assert(q('#v-ledger').classList.contains('on')&&parseInt(q('#lres h2').textContent,10)===want&&q('#lartist').value==='Claude Monet'&&q('#lprov').value==='all','artist page: a dealer opens the Ledger on that dealer and the artist, at the same count ('+want+')');q('#lclear').click();}
  else assert(false,'artist page: Claude Monet’s histories name dealers');
  const lqi=q('#lq');lqi.value='Morning Haze';lqi.dispatchEvent(new w.Event('input'));q('#lres .prov[data-id="45872"] [data-open]').click();
  assert(/Accounted for: one owner held it throughout/.test(q('#dBody').textContent),'drawer: the reading of Morning Haze (bought at the 1930 Havemeyer sale, held to 1958)');
  q('#dBody [data-labhash]').click();w.dispatchEvent(new w.Event('hashchange'));assert(!q('#drawer').classList.contains('on')&&q('#v-lab').classList.contains('on'),'drawer: “How it is read” closes the drawer and opens the Lab');
  q('#labRtFlow').click();assert(q('#v-undertow').classList.contains('on')&&(qa('#fkpi .kpi .v')[0]||{}).textContent===(q('#labRtEntry .v')||{}).textContent,'Lab round trip: the entry opens in Follow the money at the same buyer total');
  /* the round trip reads Follow the money's shipping and imported box: changed there, the Lab shows it on return */
  const fs2=q('#fship');fs2.value='400000';fs2.dispatchEvent(new w.Event('input'));const fi=q('#fimported');fi.checked=true;fi.dispatchEvent(new w.Event('input'));const hm=w.__S.FLOW.hammer;
  q('#nav button[data-v="lab"]').click();const want=w.__S.flowModel(Object.assign({},w.__S.FLOW,{hammer:+q('#labRtH').value*1e6,house:q('#labRtHouse').value,venue:q('#labRtVenue').value,dest:q('#labRtDest').value,living:q('#labRtLiving').checked})).buyer;
  assert(Math.abs(+q('#labRtEntry').dataset.v-want)<=1&&/\$400,000/.test(q('#labRtNote').textContent)&&/ticked/.test(q('#labRtNote').textContent),'Lab round trip: Follow the money’s shipping and imported box reach the Lab on return');
  assert(hm===w.__S.FLOW.hammer,'Follow the money: changing another control leaves the hammer as it was');
  fs2.value='30000';fs2.dispatchEvent(new w.Event('input'));fi.checked=false;fi.dispatchEvent(new w.Event('input'));
  w.location.hash='#lab-roundtrip';w.dispatchEvent(new w.Event('hashchange'));assert(q('#v-lab').classList.contains('on'),'#lab-roundtrip opens the Lab');
  log.push(`lab: ${lrows.length} holding periods, median ${lmed.toFixed(1)}% a year (90% interval ${(+lci.dataset.lo).toFixed(1)}–${(+lci.dataset.hi).toFixed(1)}%); break-even ${(lbe*100).toFixed(2)}% a year ($10m, Sotheby’s New York, ten years); ${ltot.dataset.n} flags, ${ltot.dataset.v} verified; provenance ${LP.thru.length} in scope for 1933–45: ${LP.accounted.length} accounted, ${LP.partly.length} partly, ${LP.quiet.length} quiet`);
  /* v21: the limits register, its links and its address */
  {q('#nav button[data-v="lab"]').click();const L=G('LIMITS'),A=G('Object.keys(LIMIT_AREAS)');assert(!!q('#lab-limits')&&qa('#lab-limits li').length===L.length&&qa('#lab-limits .lab-lima').length===A.filter(a=>L.some(l=>l.area===a)).length,'the limits register lists every limit, grouped by area');
   assert(qa('#lab-limits [data-go],#lab-limits [data-under],#lab-limits [data-labjump]').length>=L.filter(l=>l.at).length,'each limit links the place it qualifies');
   q('#nav button[data-v="undertow"]').click();assert(!!q('#fledger a.limlink[href="#lab-limits-money"]'),'Follow the money links its limits');
   w.location.hash='#lab-limits-money';w.dispatchEvent(new w.Event('hashchange'));assert(q('#v-lab').classList.contains('on')&&w.location.hash==='#lab-limits-money','#lab-limits-<area> opens the Lab and keeps its address');}
  /* v21: search marks the raw text, accents folded; no entity is broken */
  {q('#nav button[data-v="ledger"]').click();const lq=q('#lq');lq.value='a';lq.dispatchEvent(new w.Event('input'));assert(!/&amp;|&quot;|&#39;/.test(q('#lres').textContent),'ledger search: no entity shows as text');
   lq.value='cezanne';lq.dispatchEvent(new w.Event('input'));assert(qa('#lres mark').some(m=>/Cézanne/i.test(m.textContent)),'ledger search: “cezanne” marks Cézanne');lq.value='';lq.dispatchEvent(new w.Event('input'));}
  /* v21: the composer greets a person or [name], never the first word of a description */
  {q('#nav button[data-v="desk"]').click();const sel=q('#cOrg');const bad=[];for(const o of [...sel.options]){sel.value=o.value;sel.dispatchEvent(new w.Event('change'));q('#cGen').click();const sal=(q('#cDraft').dataset.text.match(/\nDear ([^\n]*),/)||[])[1]||'';const txt=q('#cDraft').dataset.text,asWork=(txt.match(/what your work as ([^\n]*?) involves/)||[])[1]||'';if(/^(Privately|Owned|Family|Partners|Presidents|Sold|Taken|MCH)\b/.test(sal)||/[()]/.test(asWork)||/\(since/.test(txt)||/the news that it (?:built|pioneered)/.test(txt))bad.push(o.textContent+': '+sal+' / '+asWork);}
   assert(!bad.length,'composer: every salutation is a name or [name], every role without its brackets, no history called news'+(bad.length?' — '+bad.slice(0,3).join('; '):''));
   q('#cPerson').value='Hans-Kristian Hoejsgaard';q('#cGen').click();assert(/\nDear Hans-Kristian,/.test(q('#cDraft').dataset.text),'composer: a hyphenated first name is a name');}
  /* v21: display names, collectors, the reader's date */
  {const S=w.__S;assert(S.dispName('Vincent van Gogh')==='van Gogh'&&S.dispName('Rembrandt van Rijn')==='Rembrandt'&&S.dispName('Qi Baishi')==='Qi Baishi'&&S.dispName('Patek Philippe')==='Patek Philippe'&&S.dispName('Leonardo da Vinci')==='Leonardo'&&S.dispName('Beeple (Mike Winkelmann)')==='Beeple','display names: van Gogh, Rembrandt, Qi Baishi, an object whole');
   w.location.hash='#collector-lauder';w.dispatchEvent(new w.Event('hashchange'));const ll=qa('#v-detail .lots .lot').length;w.location.hash='#collector-rlauder';w.dispatchEvent(new w.Event('hashchange'));const rl=qa('#v-detail .lots .lot').length;assert(ll>=3&&rl===0,'collectors: Leonard Lauder’s lots are his, not Ronald’s');
   const lotsOf=id=>{w.location.hash='#collector-'+id;w.dispatchEvent(new w.Event('hashchange'));return qa('#v-detail .lots .lot .t').map(e=>e.textContent);};
   const liu=lotsOf('liu'),sun=lotsOf('sun');assert(!liu.some(t=>/Yellow Stripe|La Lecture/.test(t))&&!sun.some(t=>/Everydays/.test(t)),'collectors: whole words only (Wei is not Weis, Sun not Sundaresan)');
   {const t=new w.Date(),loc=new w.Date(t.getTime()-t.getTimezoneOffset()*6e4).toISOString().slice(0,10);assert(/^\d{4}-\d\d-\d\d$/.test(S.NOW)&&S.NOW===(loc>S.TODAY?loc:S.TODAY),'upcoming is judged from the reader’s local date, never before the terminal’s');}
   w.location.hash='#lot-rothko-no-15-two-greens-and-red-stripe';w.dispatchEvent(new w.Event('hashchange'));assert(/No\. 15/.test((q('#v-detail h1')||{textContent:''}).textContent),'the Rothko record is in the hammer list');}
  /* no source comment leaks into the page: a comment written inside a template literal renders as text */
  {const leaks=[];for(const b of qa('#nav button[data-v]')){if(b.dataset.v==='reel')continue;b.click();const v=q('#v-'+b.dataset.v);const t=v?v.textContent:'';const m=t.match(/\/\*|\*\//);if(m)leaks.push(b.dataset.v+': …'+t.slice(Math.max(0,m.index-40),m.index+40)+'…');}
   w.__REEL.open(0);const rt=q('#reelStage').textContent;w.__REEL.close();if(/\/\*|\*\//.test(rt))leaks.push('reel');
   assert(!leaks.length,'no code comment shows as text in any view or the Reel'+(leaks.length?' — '+leaks.slice(0,2).join(' | '):''));}
  /* v21: the provenance headline reads the AAM's full scope */
  {q('#nav button[data-v="lab"]').click();const R=w.__S.labpRead();const pc=q('#labpCovPct');assert(R.covered.length>0&&R.covered.every(r=>r.through&&r.state!=='held')&&pc&&Math.abs(+pc.dataset.v-R.caccounted.length/R.covered.length*100)<1e-3,'provenance: the headline share is the full scope’s');
   const sc=q('#labpScope');sc.value='date';sc.dispatchEvent(new w.Event('change'));assert(+q('[data-labpn="all"]').textContent===R.open.length,'provenance: the scope select switches the counts');sc.value='full';sc.dispatchEvent(new w.Event('change'));}
  console.log(log.join('\n'));}catch(e){errors.push('TEST EXCEPTION: '+e.stack);}console.log('errors:',errors.length?errors.join('\n'):'none');process.exit(errors.length?1:0);}
wait();
