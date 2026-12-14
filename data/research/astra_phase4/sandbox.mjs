/* Optional research inspector. Mount in an empty div. No global handlers,
 * external assets or implicit publication. The host decides how to focus the map. */
import {dateLabel,kinds} from './atlas.mjs';
import {basisLabel} from './date-basis.mjs';
import {hasScale} from './object-scale.mjs';
import {mountScale,compareStyles} from './scale-compare.mjs';

export function mountSandbox(container, atlas, options={}) {
  const lang=options.lang==='en'?'en':'ru', t=(ru,en)=>lang==='ru'?ru:en;
  const labels=t(['Люди','Предметы','Места','Институции','События','Провенанс','Маршруты','Экзамены','Дуэли источников','Квесты','Музейные этикетки'],
                 ['People','Objects','Places','Institutions','Events','Provenance','Routes','Exams','Source duels','Quests','Museum labels']);
  const node=(p,tag,text='',cls='')=>{
    const e=document.createElement(tag);
    if (text) e.textContent=text;
    if (cls) e.className=cls;
    p.append(e);
    return e;
  };
  function button(p,text,action,cls='',label) {
    const b=node(p,'button',text,cls);
    b.type='button';
    if(label)b.setAttribute('aria-label',label);
    b.onclick=action;
    return b;
  }
  const parent=node(container,'div'), root=parent.attachShadow({mode:'open'});
  node(root,'style',`
    :host{display:block;color:#f5ecda;--ink:#ebc484;--edge:#efe4cb30;font:15px/1.5 Manrope,Arial,sans-serif;color-scheme:dark}
    *{box-sizing:border-box}section{background:#10161c;max-width:100%;overflow-wrap:anywhere}
    header,nav,footer,.line{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
    header,nav,main,footer{padding:13px 19px}header{justify-content:space-between;padding-bottom:0}
    header,small{font-size:12px;letter-spacing:.07em;color:var(--ink)}
    main{overflow:auto;max-height:var(--sandbox-height,68vh);overscroll-behavior:contain;scrollbar-width:thin}
    nav,article,footer,.row{border-bottom:1px solid var(--edge)}article{padding:15px 0}
    button,input,select,textarea{font:inherit;color:inherit;background:none;border:1px solid var(--edge);border-radius:4px;padding:7px 10px}
    button{cursor:pointer;text-align:left;line-height:1.32}button:hover{background:#efdcb113}button:disabled{opacity:.45;cursor:auto}
    button[aria-pressed=true],.accent{background:var(--ink);color:#181813}
    main>small{display:block;margin:13px 0 3px}main>a{display:block;margin-top:8px}main>button.accent{display:block;margin:10px 0}footer span a+a{margin-left:8px}.row{display:flex;align-items:baseline;width:100%;justify-content:space-between;gap:12px;border-width:0 0 1px;padding:13px 0;border-radius:0}
    .collection{margin:20px 0 12px}
    .visit{padding:16px 18px;margin:9px 0 18px;background:linear-gradient(112deg,#203640,#18242e);border-left:2px solid #85c5c2}
    .visit a{display:inline-block;padding:8px 10px}.visit small{color:#a6d4d3}.visit .meta{color:#c6d5dd}.visit h3{font-size:24px}
    .holding{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--edge)}
    .holding .object{flex:1 1 180px;border:0;padding:4px 0}.object small{display:block;letter-spacing:.025em;margin-top:4px}
    .holding a{white-space:nowrap;padding:7px 0}.collection details{border-top:1px solid var(--edge)}
    .voices{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));margin:14px 0}
    .voices article{padding:13px;border-top:2px solid #e5bb78;background:#1c242c}
    .voices article+article{border-color:#85c5c2}.voices article+article small{color:#a6d4d3}
    .voices small{display:block;letter-spacing:.015em;font-variant-numeric:tabular-nums}
    .voices h3{line-height:1.16;font-size:21px}.voices p{font-size:14px;line-height:1.55}
    .verdict{border:1px solid var(--edge);padding:14px;margin:12px 0 18px}.verdict summary{font-size:15px}
    .pick{display:flex;width:100%;align-items:baseline;gap:9px;margin:6px 0;padding:10px 11px;border-color:#e5daba42}
    .pick::before{content:attr(data-n);color:var(--ink);font-size:13px;font-variant-numeric:tabular-nums}
    .pick[data-checked=true]{border-color:#75c3a2;background:#21332f;color:#ceefdd}
    .pick[data-checked=false]{border-color:#db937c;background:#381f1b;color:#ffccb5}
    .feedback{font-size:14px;color:var(--ink);margin-top:10px}.evidence{border-left:2px solid #bb9656;padding:0 0 0 14px;margin:16px 0}
    .filters{margin-top:11px;display:flex;gap:6px;flex-wrap:wrap}.filters button{font-size:13px}
    :focus-visible{outline:2px solid var(--ink);outline-offset:2px}input,textarea{width:100%;min-width:0}select{max-width:100%}option{background:#10161c}
    p,summary,.meta{margin:8px 0 12px}p{max-width:65ch}summary{cursor:pointer}small,.meta,summary,footer,a{color:var(--ink)}
    footer,summary,.meta,a,.ref{font-size:13px}.ref{padding:5px 0;color:#d9d4c8}.answer{padding-left:12px;border-left:2px solid var(--ink)}
    h2,h3{font:normal 28px/1.12 'Cormorant Garamond',Georgia,serif;margin:10px 0}h3{font-size:22px}
    .line input{flex:1 1 140px}label{display:block;margin:12px 0 6px}
    .object-scale{margin:16px 0 8px;padding:10px 14px;background:radial-gradient(ellipse at 36% 45%,#223640,#182630 54%,#14212a);border:1px solid #a8d4cf38;font-variant-numeric:tabular-nums}
    .object-scale svg{display:block;width:100%;height:auto;max-height:270px;margin:4px auto 8px}
    .scale-title{display:block;font-size:12px;letter-spacing:.085em;color:#a8d4cf;text-transform:uppercase}
    .object-scale figcaption{border-top:1px solid #a8d4cf38;padding-top:7px}
    .dimensions{display:block;font:normal 22px/1.25 'Cormorant Garamond',Georgia,serif;color:#f2ca87}
    .dimensions.second{color:#a8d4cf;margin-top:5px}.measures{display:inline-block}
    ${compareStyles}
    @media(max-width:360px){.object-scale{padding:10px 6px}}
    .axes,.material,.scale-key{font-size:13px;color:#d7dfe0}
    .material::before{content:' · '}.scale-key{display:block;color:#a9c3c6;margin-top:4px}
    .display{border-left:2px solid #84b8bf;padding-left:12px;margin:16px 0}
    .display-label{margin:4px 0}.display-note{margin:4px 0 6px;color:#c6d5dd;font-size:14px}
    .object-trail{display:block;margin:12px 0;border-color:#7b9ea4;color:#bde1dc}
    .object-trail small{display:block;letter-spacing:normal}
    .out::after{content:'';display:inline-block;width:.43em;height:.43em;border-top:1px solid;border-right:1px solid;margin-left:.35em;vertical-align:.19em;background:linear-gradient(135deg,transparent 43%,currentColor 45%,currentColor 55%,transparent 57%)}
    @media(max-width:420px){header,nav,main,footer{padding:10px 12px}:host{font-size:14px}.row{display:block}.row small{display:block;margin-top:4px}}
  `);
  const base=node(root,'section');base.lang=lang;
  const head=node(base,'header',t('САБХАСТА   /   ПЕСОЧНИЦА','SUBHASTA   /   SANDBOX'));
  node(head,'span',t('Исследовательский режим','Research mode'));
  const nav=node(base,'nav'), main=node(base,'main'), notice=node(base,'footer');
  notice.setAttribute('role','status');
  main.tabIndex=-1;
  // Opt in at the host boundary. No WebGL context or world import for the
  // catalogue on its own. The same reader, itinerary and camera survive a visit.
  const slot=options.world?node(root,'div'):null;
  let world,disposed=false;
  function read(){
    if(world){world.pause();slot.hidden=true;base.hidden=false;}
    main.focus({preventScroll:true});
  }
  function openWorld(patch){
    if(!slot||disposed)return null;
    slot.hidden=false;base.hidden=true;
    try{
      if(!world)world=options.world(slot,{lang,initial:patch,onClose:read,
        onRecord:id=>{atlas.get(id);read();if(state.path.at(-1)?.id!==id)show(id);}});
      else{if(patch)world.set(patch);world.resume();}
      return world;
    }catch(error){
      slot.hidden=true;base.hidden=false;
      if(error instanceof RangeError)throw error;
      message(t('Для прогулки нужен WebGL 2. Каталог остаётся доступен.',
        'The walk requires WebGL 2. You can still use the catalogue.'));
      return null;
    }
  }
  const draft=atlas.compose(), state={tab:'shelf',kind:'quest_hooks',term:'',filter:'',path:[]};
  const meta=r=>[labels[kinds.indexOf(atlas.kind(r.id))],dateLabel(r.date,lang),r.inventory,r.grade].filter(Boolean).join(' · ');
  const stepTitle=(i,n)=>String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  function message(s) {
    notice.textContent=s;
    const rights=node(notice,'span');
    for(const [text,url] of [['© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'],['GeoNames · CC BY 4.0','https://www.geonames.org/']]){
      const a=node(rights,'a',text);a.href=url;a.rel='noopener noreferrer';a.target='_blank';
      rights.append('  ');
    }
  }
  function show(id){
    const current=state.path.at(-1);
    if(current)current.top=main.scrollTop;
    state.path.push({id});
    render();
  }
  function cite(p,items) {
    if(!items.length)return;
    const box=node(p,'details');node(box,'summary',t('Источники','Sources')+' · '+items.length);
    for(const s of items){
      const row=node(box,'div','','ref');
      const a=node(row,'a',s.title);a.href=s.url;a.rel='noreferrer noopener';a.target='_blank';
      node(row,'div',s.locator);
    }
  }
  const examLabel=key=>({ege:t('ЕГЭ','EGE'),oge:t('ОГЭ','OGE'),vpr:t('ВПР','VPR')})[key];
  const identifierLabel=key=>({inventory:t('Инвентарный номер','Inventory number'),
    accession:t('Номер поступления','Accession number'),shelfmark:t('Шифр хранения','Shelfmark'),
    'archival-reference':t('Архивный шифр','Archival reference'),'museum-number':t('Музейный номер','Museum number'),
    'collection-reference':t('Шифр собрания','Collection reference'),group:t('Общий шифр','Group reference')})[key]
    ??t('Тип номера не указан','Identifier type not recorded');
  const skillLabel=key=>({source:t('Работа с источником','Read the record'),culture:t('Атрибуция','Attribution'),
    sync:t('Россия и мир','Russia and the world'),chronology:t('Хронология','Chronology'),map:t('Карта','Maps')})[key];
  function challenge(box,i,options){
    const group=node(box,'div');
    group.setAttribute('role','group');group.setAttribute('aria-label',t('Выберите вывод','Choose a conclusion'));
    const feedback=node(box,'div','','feedback');feedback.setAttribute('role','status');
    const controls=options.map((text,number)=>{
      const b=button(group,text,()=>{
        const result=draft.assess(i,number,lang);
        for(const opt of controls)delete opt.dataset.checked;
        b.dataset.checked=String(result.ok);
        feedback.textContent=result.ok?t('Верно. ','Correct. ')+result.explanation:
          t('Проверьте источник и попробуйте ещё раз.','Check the source and try again.');
      },'pick');
      b.dataset.n=String(number+1).padStart(2,'0');return b;
    });
  }
  function point(p,pt,linkGrade){
    if(!pt)return;
    // One object may have distinct places of production, use and display.
    // A verified building alone does not verify the object's link to it.
    if(linkGrade==='U' || (linkGrade==='S' && pt.grade==='V'))pt={...pt,grade:linkGrade};
    const location=atlas.get(pt.id);
    const scale={building:t('здание','building'),site:t('территория','site'),city:t('город','city'),
      region:t('регион','region'),sea:t('акватория','sea')};
    node(p,'div',[location.address,pt.lat+'°, '+pt.lng+'°',scale[pt.precision]??pt.precision,pt.grade].join(' · '),'meta');
    if(location.locationEvidence){
      const proof=location.locationEvidence;
      const what=proof.scope==='address'?t('Документ об адресе','Address record'):t('Источник координат','Coordinate source');
      const a=node(p,'a',what+' · '+proof.grade,'out');
      a.href=atlas.source(proof.source).url;a.rel='noopener noreferrer';a.target='_blank';
    }
    if(location.positionNote)node(p,'div',location.positionNote[lang],'meta');
    if(options.onFocus) button(p,t('Показать на глобусе','Show on globe'),()=>options.onFocus(pt));
  }
  function peek(p,r){
    const b=button(p,r.title[lang],()=>show(r.id),'row');
    node(b,'small',meta(r));
  }
  function shelf(){
    const line=node(main,'div','','line');
    const select=node(line,'select');select.setAttribute('aria-label',t('Раздел','Section'));
    for(const [i,k] of kinds.entries()){
      const op=node(select,'option',labels[i]+' · '+atlas.list(k).length);
      op.value=k; op.selected=k===state.kind;
    }
    const input=node(line,'input'); input.type='search';
    input.placeholder=t('Имя, название, номер','Name, title, number');
    input.setAttribute('aria-label',input.placeholder); input.value=state.term;
    const filters=node(main,'div','','filters'),target=node(main,'div');
    function filter(){
      if(state.kind!==select.value){state.filter='';state.term=input.value='';}
      state.term=input.value;state.kind=select.value;
      target.replaceChildren();filters.replaceChildren();
      const measured=['measured',t('С размерами','With dimensions'),hasScale];
      const byGroup={
        artifacts:[measured],
        institutions:[['holdings',t('С номером','With references'),r=>atlas.showcase(r.id).inventory.some(o=>o.inventory)],
          ['walks',t('С маршрутами','Linked routes'),r=>atlas.showcase(r.id).routes.length>0]],
        catalogue:[['v',t('Проверено V','Verified V'),r=>r.grade==='V'],['s',t('По описанию S','Catalogue S'),r=>r.grade==='S'],measured],
        quest_hooks:[['base',t('Уроки','Lessons'),r=>r.id.startsWith('sandbox-')],
          ['cases',t('Расследования','Source forensics'),r=>r.id.startsWith('forensic-')],
          ...['source','culture','sync','chronology','map'].map(k=>[k,skillLabel(k),r=>r.skill===k])],
        walking_routes:[['msk',t('Москва','Moscow'),r=>r.city==='moscow'],
          ['spb',t('Петербург','St Petersburg'),r=>r.city==='petersburg'],
          ['regional',t('Регионы','Regions'),r=>r.id.startsWith('region-')]],
        duels:[['opposed',t('Прямые противоречия','Conflicting claims'),r=>r.relation==='contradiction'],
          ['other',t('Другие расхождения','Other differences'),r=>r.relation!=='contradiction']],
        mappings:[...['ege','oge','vpr'].map(k=>[k,examLabel(k),r=>r.exam===k]),
          ['history',t('История','History'),r=>r.subject==='history'],
          ['literature',t('Литература','Literature'),r=>r.subject==='literature'],
          ['arts',t('МХК · тема','Art history · theme'),r=>r.arts===true],
          ['numbered',t('ЕГЭ и ОГЭ · с номером задания','EGE & OGE · numbered tasks'),r=>r.exam!=='vpr'&&Number.isInteger(r.task)],
          ['museum',t('Из музейных витрин','From museum showcases'),r=>r.id.startsWith('map-collection-')]]
      };
      const options=byGroup[state.kind]??[], pool=atlas.list(state.kind);
      const groups=options.length ? [['',t('Все','All'),()=>true],...options.filter(([, ,test])=>pool.some(test))] : [];
      for (const [k,label,accept] of groups){
        const total=pool.filter(accept).length;
        const b=button(filters,label+' · '+total,()=>{state.filter=k;filter();});
        b.setAttribute('aria-pressed',String(k===state.filter));
      }
      const predicate=groups.find(([k])=>k===state.filter)?.[2];
      const results=atlas.search(state.term,lang,state.kind).filter(r=>!predicate || predicate(r));
      results.forEach(r=>peek(target,r));
      if(!results.length)node(target,'p',t('В этом разделе совпадений нет.','No matching records in this section.'));
    }
    input.oninput=select.onchange=filter;filter();
  }
  function go(tab){state.tab=tab;state.path=[];render();}
  const notes=new Map();
  function duel(r){
    const sides=node(main,'div','','voices');
    for(const [i,voice] of [r.official,r.witness].entries()){
      const panel=node(sides,'article');
      node(panel,'small',String.fromCharCode(65+i)+' · '+voice.grade+' · '+dateLabel(voice.date,lang));
      node(panel,'h3',voice.title[lang]);node(panel,'p',voice.text[lang]);
      cite(panel,voice.sources.map(atlas.source));
    }
    const title=node(main,'label',r.prompt[lang]);title.htmlFor='conclusion';
    const text=node(main,'textarea');text.id='conclusion';text.maxLength=2000;text.rows=3;
    text.value=notes.get(r.id)??'';
    text.placeholder=t('Ваш вывод и подтверждающая деталь','Your conclusion and one supporting detail');
    text.oninput=()=>notes.set(r.id,text.value);
    node(main,'small',t('Заметка остаётся в панели до её закрытия.','This note lasts until the panel closes.'));
    const verdict=node(main,'details','','verdict');
    node(verdict,'summary',t('Сопоставить с разбором','Compare with the analysis'));
    const reason={scope:t('Разные границы наблюдения','Different scopes of observation'),
      contradiction:t('Прямое расхождение','Conflicting claims'),interpretation:t('Разные толкования','Different interpretations'),
      exclusion:t('Кого исключает формулировка','Who the wording excludes')}[r.relation];
    node(verdict,'h3',reason);
    node(verdict,'p',r.answer[lang]);node(verdict,'p',r.limit[lang],'meta');
  }
  function collection(r) {
    const data=atlas.showcase(r.id), study=data.visit;
    const section=node(main,'div','','collection');
    node(section,'small',t('Коллекция на карте','Collection on the map'));
    const focus=atlas.get(study.focus), peer=atlas.get(study.peer);
    const intro=node(section,'div','','visit');
    node(intro,'small',t('Прогулка и каталог · ','Walk and catalogue · ')+(focus.inventory??t('без номера','unconfirmed number'))+' · '+focus.grade);
    node(intro,'h3',focus.title[lang]);
    node(intro,'div',t('Отправная точка · ','Start · ')+atlas.get(study.walk[0]).title[lang],'meta');
    if(study.related) node(intro,'div',t('Связанное собрание · ','Related collection · ')+atlas.get(focus.holder).title[lang],'meta');
    node(intro,'p',study.steps[2].prompt[lang]);
    node(intro,'div',t('Сравнить на глобусе · ','Compare on the globe · ')+peer.title[lang],'meta peer');
    const start=button(intro,draft.references().length?t('Заменить маршрут этим визитом','Replace itinerary with this visit'):t('Начать визит','Start visit'),()=>{
      draft.restore(atlas.compose(r.id).export());go('draft');
    },'accent');
    start.dataset.visit=r.id;
    if(focus.catalog){
      const a=node(intro,'a',t('Открыть источник','Open source'),'out');
      a.href=atlas.source(focus.catalog).url;a.target='_blank';a.rel='noreferrer noopener';
    }
    node(section,'div',t('Две местные точки · около ','Two local stops · about ')+study.separationM+
      t(' м по прямой. 15 минут на задания, время в пути отдельно. Проверьте доступ заранее.',' m apart in a straight line. Allow 15 minutes for the activities plus travel. Check access ahead.'),'meta');
    node(section,'h3',t('В собрании','Collection records')+' · '+data.inventory.length);
    if(!data.inventory.length){
      node(section,'p',t('В этом выпуске нет собственных предметов учреждения с подтверждённым хранением.',
        'This release has no documented holdings for this institution.'),'meta');
      peek(section,focus);
    }else{
      node(section,'div',t('Перед визитом проверьте текущую экспозицию.','Check the current display before visiting.'),'meta');
    }
    for(const row of data.inventory){
      const item=atlas.get(row.id), tile=node(section,'div','','holding');
      tile.dataset.holding=row.id;
      const showItem=button(tile,item.title[lang],()=>show(row.id),'object');
      node(showItem,'small',identifierLabel(row.identifierType)+' · '+
        (row.inventory||t('Номер не установлен','No confirmed number'))+' · '+row.grade);
      if(row.url){
        const link=node(tile,'a',t('Источник','Source'),'out');
        link.rel='noopener noreferrer';link.target='_blank';link.href=row.url;
        link.setAttribute('aria-label',t('Источник · ','Source · ')+item.title[lang]);
      }
      if(row.custodian)node(tile,'small',t('Хранение · ','In the care of ')+atlas.get(row.custodian).title[lang]);
    }
    for(const [title,ids] of [[t('На хранении','In this institution’s care'),data.custody],
      [t('Прогулки и маршруты','Walks and itineraries'),data.routes.map(w=>w.id)],
      [t('История владения','Provenance'),data.trails]]) {
      if(!ids.length)continue;
      const box=node(section,'details');
      node(box,'summary',title+' · '+ids.length);
      for(const id of ids)peek(box,atlas.get(id));
    }
    return new Set([study.focus,...data.inventory.map(x=>x.id),...data.custody,...data.routes.map(w=>w.id),...data.trails]);
  }
  function displayRecord(record){
    const d=record.display;
    if(!d || !(d.label || d.room || d.place || d.note || d.sources?.length || d.status))return;
    const box=node(main,'div','','display');
    const heading=d.status==='by-appointment'?t('По предварительной записи','By appointment'):
      t('Сведения об экспозиции','Display information');
    node(box,'small',[heading,dateLabel(d.date,lang),d.grade].filter(Boolean).join(' · '));
    const label=d.label?.[lang] || (d.room && t('Зал ','Room ')+d.room);
    if(label)node(box,'p',label,'display-label');
    if(d.note)node(box,'p',d.note[lang],'display-note');
    else node(box,'p',t('Перед визитом уточните условия доступа.','Check access before visiting.'),'meta');
    if(d.place && d.place!==record.holder)point(box,atlas.pin(d.place),d.grade);
    cite(box,(d.sources??[]).map(atlas.source));
  }
  const dateQualifications=new Map([
    ['circa',t('Приблизительная датировка','Approximate date')],
    ['attributed',t('Предполагаемая датировка','Attributed date')],
    ['catalogue-range',t('Интервал по каталогу','Catalogue date range')],
    ['production',t('Год постановки','Year of the production')],
    ['programme-start',t('Первый день программы','First day of the programme')],
    ['accession',t('Год поступления в музей','Accession year')]
  ]);
  function detail(r){
    button(main,t('← Назад','← Back'),()=>{state.path.pop();render();});
    node(main,'div',meta(r),'meta');node(main,'h2',r.title[lang]);
    const basis=basisLabel(r.dateBasis,lang);
    if(basis)node(main,'div',basis,'meta date-basis');
    const qualifier=r.dateQualifier?.[lang] ?? dateQualifications.get(r.dateQualifier);
    if(qualifier)node(main,'div',qualifier,'meta date-qualifier');
    node(main,'p',r.text[lang]);
    if(r.dimensionsCm)mountScale(main,r,lang,atlas,show,state.path.at(-1));
    if(atlas.kind(r.id)==='duels')duel(r);
    if (r.exam) {
      const level=r.class && (t('Класс ','Grade ')+r.class);
      const lit=r.subject==='literature';
      const label=lit?t('Литература','Literature'):t('История','History');
      const code=r.code && ((lit?t('Позиция ','Entry '):t('Тема ','Topic '))+r.code);
      const item=r.task && (t('Задание ','Task ')+r.task);
      node(main,'small',[examLabel(r.exam),label,r.year,level,code,item,r.arts&&t('Тема МХК','Art history topic')].filter(Boolean).join(' · '));
      if(r.official)node(main,'p',r.official[lang],'evidence');
      node(main,'p',t('Авторская связь с материалами экзамена. Сверьте класс и год по документу.',
        'Editorial alignment. Check the grade and edition in the linked specification.'),'meta');
    }
    if(slot){
      const city=['near-demidov','walk-dostoevsky','letters-crime','letters-sennaya'].includes(r.id)?'spb':
        ['inst-tretyakov','walk-tolmachi','walk-kadashi','walk-zamoskvorechye'].includes(r.id)?'moscow':null;
      if(city)button(main,t('Прогулка по району · 3D · U','Walk the neighbourhood · 3D · U'),()=>openWorld({city}),'accent');
    }
    if (r.geo)point(main,atlas.pin(r.id));
    const presented=atlas.kind(r.id)==='institutions'?collection(r):new Set();
    if (r.verifiedScope)node(main,'p',r.verifiedScope[lang],'evidence');
    if (r.manufacturerNumber)node(main,'div',t('Заводское обозначение · ','Factory mark · ')+r.manufacturerNumber,'meta');
    if(['artifacts','catalogue'].includes(atlas.kind(r.id))){
      for(const trail of atlas.nearby(r.id,'provenance_trails')){
        if(trail.artifact!==r.id)continue;
        const jump=button(main,t('История предмета','Object history'),()=>show(trail.id),'object-trail');
        jump.dataset.trail=trail.id;
        node(jump,'small',trail.title[lang]+' · '+trail.steps.length);
        presented.add(trail.id);
      }
    }
    if (r.place && r.place!==r.creation)point(main,atlas.pin(r.place),r.locationGrade);
    if (r.creation) {
      node(main,'small',t('Место создания','Creation site')+(r.creationGrade?' · '+r.creationGrade:''));
      peek(main,atlas.get(r.creation));
      point(main,atlas.pin(r.creation),r.creationGrade);
    }
    if (r.creationNote)node(main,'p',r.creationNote[lang],'meta creation-note');
    if (r.holder)node(main,'small',t('Собрание','Collection'));
    if (r.holder)peek(main,atlas.get(r.holder));
    if (r.catalog) {
      const a=node(main,'a',t('Источник атрибуции','Identification source'),'out');a.href=atlas.source(r.catalog).url;
      a.rel='noopener noreferrer';a.target='_blank';
    }
    if(r.custodian){
      node(main,'small',t('Хранение','Custody'));
      peek(main,atlas.get(r.custodian));
    }
    displayRecord(r);
    const rec=atlas.evidence(r.id);
    if(rec){
      const box=node(main,'div','','evidence');
      node(box,'small',t('Сверка провенанса','Provenance review')+' · '+rec.grade);
      node(box,'p',rec.text[lang]);node(box,'p',rec.gap[lang],'meta');
      cite(box,rec.sources.map(atlas.source));
    }
    if(r.gaps?.[lang] && r.gaps[lang]!==rec?.gap?.[lang])node(main,'p',r.gaps[lang],'meta gaps');
    if (r.city && r.past && r.bridge){
      node(main,'small',r.minutes+t(' мин · городская прогулка',' min · city walk'));
      node(main,'h3',t('Как представить это место в 1876 году','Reconstructing this place in 1876'));
      node(main,'p',r.past[lang]);cite(main,r.pastSources.map(atlas.source));
      node(main,'h3',t('Мост на выставку','From the street to the collection'));
      node(main,'p',r.bridge[lang]);peek(main,atlas.get(r.exhibit));
      node(main,'p',t('Перед выходом уточните часы, вход и наличие предмета в экспозиции.',
        'Before visiting, confirm opening hours, entrance and display status.'),'meta');
    }
    cite(main,r.sources.map(atlas.source));
    const matches=atlas.examLinks(r.id).filter(x=>x.mapping);
    if(!r.exam && (r.skill || matches.length)){
      if(r.skill)node(main,'small',skillLabel(r.skill)+t(' · авторская практика',' · original exercise'));
      if(matches.length){
        const box=node(main,'details');
        node(box,'summary',t('Связанные темы экзамена','Related exam topics')+' · '+matches.length);
        for(const {mapping:m} of matches)peek(box,m);
      }
    }
    if (atlas.kind(r.id)==='walking_routes' && atlas.canCompose(r.id)){
      button(main,draft.view().length?t('Заменить текущий маршрут','Replace current route'):(r.city?t('Начать прогулку','Start the walk'):t('Начать маршрут','Start route')),()=>{
        draft.restore(atlas.compose(r.id).export());go('draft');
      },'accent');
    }
    if (atlas.kind(r.id)==='quest_hooks'){
      node(main,'small',r.minutes+t(' мин · сценарий автора',' min · authored scenario'));
      const has=draft.view().length>0;
      button(main,has?t('Заменить маршрут этим квестом','Replace my route with this quest'):t('Начать квест','Start quest'),()=>{
        draft.restore(atlas.compose(r.id).export()); go('draft');
      },'accent');
      if(r.outcome)node(main,'p',r.outcome[lang]);
    }else{
      if (r.steps) for(const {i,step:s,pin,sources} of atlas.stops(r.id)){
        const part=node(main,'article');
        node(part,'small',[stepTitle(i,r.steps.length),dateLabel(s.date,lang),s.grade].filter(Boolean).join(' · '));
        node(part,'h3',s.title[lang]);node(part,'p',s.text[lang]);
        if (s.prompt)node(part,'p',s.prompt[lang],'answer');
        if (s.place)point(part,pin);
        cite(part,sources);
      }
      const label=node(main,'label',t('Задание на остановке','Question for this stop'));
      label.htmlFor='question';
      const input=node(main,'textarea'); input.id='question';input.rows=2;input.maxLength=1000;
      button(main,t('Добавить в маршрут','Add to route'),()=>{
        if(!input.value.trim()){message(t('Добавьте вопрос.','Add a question.'));input.focus();return;}
        if(draft.view().length>=50){message(t('В маршруте уже 50 остановок.','Route already has 50 stops.'));return;}
        draft.add(r.id,input.value);go('draft');
      },'accent');
    }
    const links=atlas.nearby(r.id).filter(x=>!presented.has(x.id)&&x.id!==r.creation&&x.id!==r.holder&&x.id!==r.exhibit&&!matches.some(m=>m.mapping.id===x.id));
    if (links.length) {node(main,'h3',t('Связанные записи','Related records'));links.forEach(x=>peek(main,x));}
  }
  function edit(){
    const items=draft.view(lang,!!options.teacher);
    const steps=draft.references();
    const topic=steps.length && steps.every(x=>x.template===steps[0].template) && steps[0].template;
    node(main,'h2',topic?atlas.get(topic).title[lang]:t('Мой маршрут','My itinerary'));
    if(topic && atlas.kind(topic)==='institutions')node(main,'p',t('Первые две точки относятся к прогулке. Затем откройте каталог и перейдите к сравнению на глобусе. Доступ и путь проверьте заранее.','Start with two local stops. Next, use the catalogue and compare on the globe. Check access and routing in advance.'),'meta');
    const line=node(main,'div','','line');
    button(line,t('Добавить остановку','Add a stop'),()=>{state.kind='artifacts';state.term='';state.filter='';go('shelf');});
    const download=button(line,t('Скачать JSON','Export JSON'),()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify(draft.export(),null,2)],{type:'application/json'}));
      const a=node(line,'a');a.href=url;a.download='subhasta-route.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });
    download.disabled=items.length<2;
    const file=node(line,'input');file.type='file';file.accept='.json,application/json';file.hidden=true;
    button(line,items.length?t('Заменить из файла','Replace from file'):t('Открыть JSON','Open JSON'),()=>file.click());
    file.onchange=async()=>{
      const f=file.files[0]; if(!f)return;
      try{if(f.size>512000)throw Error();draft.restore(JSON.parse(await f.text()));render();}
      catch{message(t('Не удалось прочитать маршрут. Текущие остановки сохранены.','Invalid route. The current stops are unchanged.'));file.value='';}
    };
    if(!items.length)node(main,'p',t('Начните с квеста или выберите предмет и задайте свой вопрос. Для экспорта нужны две остановки.','Start with a quest or select an object and add a question. Export requires two stops.'));
    items.forEach((item,i)=>{
      const box=node(main,'article');
      const minutes=item.minutes;
      node(box,'small',stepTitle(i,items.length)+(minutes?' · '+minutes+t(' мин',' min'):''));button(box,item.title,()=>show(item.target),'row');
      if(item.instructions){
        node(box,'h3',item.stopTitle);
        if(item.pin)point(box,item.pin);
        node(box,'p',item.instructions);
      }
      node(box,'p',item.prompt);cite(box,item.sources);
      if(item.choices)challenge(box,i,item.choices);
      if(item.answer){const a=node(box,'details');node(a,'summary',t('Ключ преподавателя','Teacher key'));node(a,'p',item.answer,'answer');}
      const actions=node(box,'div','','line');
      button(actions,'↑',()=>{draft.move(i,i-1);render(i-1);},'',t('Выше','Move up')).disabled=i===0;
      button(actions,'↓',()=>{draft.move(i,i+1);render(i+1);},'',t('Ниже','Move down')).disabled=i===items.length-1;
      button(actions,t('Убрать','Remove'),()=>{draft.remove(i);render(Math.max(0,i-1));});
    });
  }
  function render(scroll){
    nav.replaceChildren();main.replaceChildren();main.scrollTop=0;
    const tab=(text,key)=>button(nav,text,()=>go(key)).setAttribute('aria-pressed',String(state.tab===key && !state.path.length));
    tab(t('Каталог','Catalogue'),'shelf');tab(t('Мой маршрут','My itinerary')+' · '+draft.view().length,'draft');
    if(slot)button(nav,t('День в городе · 3D','A day in town · 3D'),()=>openWorld());
    message(t('V — проверенный документ или музейная запись с номером · S — справочный источник · U — реконструкция или авторский материал',
      'V — verified document or numbered museum record · S — reference source · U — reconstruction or authored material'));
    const current=state.path.at(-1);
    if(current){
      detail(atlas.get(current.id));
      main.scrollTop=current.top??0;
    }else if(state.tab==='shelf')shelf();else edit();
    if(Number.isInteger(scroll))main.querySelectorAll('article')[scroll]?.scrollIntoView({block:'nearest'});
  }
  render();
  return {openWorld,open(id){atlas.get(id);if(world)read();show(id);},exportRoute:()=>draft.export(),
    loadRoute(data){draft.restore(data);if(world)read();go('draft');},dispose(){disposed=true;world?.dispose();notes.clear();parent.remove();}};
}
