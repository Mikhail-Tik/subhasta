/* Optional research inspector. Mount in an empty div. No global handlers,
 * external assets or implicit publication. The host decides how to focus the map. */
import {dateLabel,kinds} from './atlas.mjs';

export function mountSandbox(container, atlas, options={}) {
  const lang=options.lang==='en'?'en':'ru', t=(ru,en)=>lang==='ru'?ru:en;
  const labels=t(['Люди','Предметы','Места','Институции','События','Провенанс','Маршруты','Квесты'],
                 ['People','Objects','Places','Institutions','Events','Provenance','Routes','Quests']);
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
    :focus-visible{outline:2px solid var(--ink);outline-offset:2px}input,textarea{width:100%;min-width:0}select{max-width:100%}option{background:#10161c}
    p,summary,.meta{margin:8px 0 12px}p{max-width:65ch}summary{cursor:pointer}small,.meta,summary,footer,a{color:var(--ink)}
    footer,summary,.meta,a,.ref{font-size:13px}.ref{padding:5px 0;color:#d9d4c8}.answer{padding-left:12px;border-left:2px solid var(--ink)}
    h2,h3{font:normal 28px/1.12 'Cormorant Garamond',Georgia,serif;margin:10px 0}h3{font-size:22px}
    .line input{flex:1 1 140px}label{display:block;margin:12px 0 6px}
    @media(max-width:420px){header,nav,main,footer{padding:10px 12px}:host{font-size:14px}.row{display:block}.row small{display:block;margin-top:4px}}
  `);
  const base=node(root,'section');base.lang=lang;
  const head=node(base,'header',t('САБХАСТА   /   ПЕСОЧНИЦА','SUBHASTA   /   SANDBOX'));
  node(head,'span',t('Исследовательский режим','Research mode'));
  const nav=node(base,'nav'), main=node(base,'main'), notice=node(base,'footer');
  notice.setAttribute('role','status');
  main.tabIndex=-1;
  const draft=atlas.compose(), state={tab:'shelf',kind:'quest_hooks',term:'',path:[]};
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
  function show(id){state.path.push(id);render();}
  function cite(p,items) {
    if(!items.length)return;
    const box=node(p,'details');node(box,'summary',t('Источники','Sources')+' · '+items.length);
    for(const s of items){
      const row=node(box,'div','','ref');
      const a=node(row,'a',s.title);a.href=s.url;a.rel='noreferrer noopener';a.target='_blank';
      node(row,'div',s.locator);
    }
  }
  function point(p,id,uncertain=false){
    const pt=atlas.pin(id); if(!pt)return;
    const location=atlas.get(id);
    if(uncertain)pt.grade='U';
    node(p,'div',[location.address,pt.lat+'°, '+pt.lng+'°',pt.precision,pt.grade].join(' · '),'meta');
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
    const target=node(main,'div');
    function filter(){
      state.term=input.value;state.kind=select.value;
      target.replaceChildren();
      const results=atlas.search(state.term,lang,state.kind);
      results.forEach(r=>peek(target,r));
      if(!results.length)node(target,'p',t('В этом разделе совпадений нет.','No matching records in this section.'));
    }
    input.oninput=select.onchange=filter;filter();
  }
  function go(tab){state.tab=tab;state.path=[];render();}
  function detail(r){
    button(main,t('← Назад','← Back'),()=>{state.path.pop();render();});
    node(main,'div',meta(r),'meta');node(main,'h2',r.title[lang]);node(main,'p',r.text[lang]);
    if (r.geo)point(main,r.id);
    if (r.place)point(main,r.place);
    if (r.creation) {
      node(main,'small',t('Место создания','Creation site')+(r.creationGrade?' · '+r.creationGrade:''));
      peek(main,atlas.get(r.creation));
      point(main,r.creation,r.creationGrade==='U');
    }
    if (r.holder)node(main,'small',t('Собрание','Collection'));
    if (r.holder)peek(main,atlas.get(r.holder));
    if (r.catalog) {
      const a=node(main,'a',t('Запись учреждения ↗','Collection record ↗'));a.href=atlas.source(r.catalog).url;
      a.rel='noopener noreferrer';a.target='_blank';
    }
    if(r.custodian){
      node(main,'small',t('Хранение','Custody'));
      peek(main,atlas.get(r.custodian));
    }
    const display=r.display;
    if(display?.label || display?.room){
      const label=display.label?.[lang] ?? (t('Зал ','Room ')+display.room);
      node(main,'p',label+' · '+t('по каталогу, уточните перед посещением','listed, check before a visit'),'meta');
      if(display.place && display.place!==r.holder)point(main,display.place);
      cite(main,(display.sources??[]).map(atlas.source));
    } else if(display?.note) node(main,'p',display.note[lang],'meta');
    if(r.gaps?.[lang]) node(main,'p',r.gaps[lang],'meta');
    cite(main,r.sources.map(atlas.source));
    if (atlas.kind(r.id)==='quest_hooks'){
      node(main,'small',r.minutes+t(' мин · сценарий автора',' min · authored scenario'));
      const has=draft.view().length>0;
      button(main,has?t('Заменить маршрут этим квестом','Replace my route with this quest'):t('Начать квест','Start quest'),()=>{
        draft.restore(atlas.compose(r.id).export()); go('draft');
      },'accent');
      if(r.outcome)node(main,'p',r.outcome[lang]);
    }else{
      if (r.steps) for(const [i,s] of r.steps.entries()){
        const part=node(main,'article');
        node(part,'small',[stepTitle(i,r.steps.length),dateLabel(s.date,lang),s.grade].filter(Boolean).join(' · '));
        node(part,'h3',s.title[lang]);node(part,'p',s.text[lang]);
        if (s.place)point(part,s.place,s.grade==='U');
        cite(part,s.sources.map(atlas.source));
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
    const links=atlas.nearby(r.id).filter(x=>x.id!==r.creation&&x.id!==r.holder);
    if (links.length) {node(main,'h3',t('Связанные записи','Related records'));links.forEach(x=>peek(main,x));}
  }
  function edit(){
    const items=draft.view(lang,!!options.teacher);
    const first=draft.view(lang)[0];
    const steps=first && items.length>=2 ? draft.export().steps : [];
    const topic=steps.length && steps.every(x=>x.template===steps[0].template) && steps[0].template;
    node(main,'h2',topic?atlas.get(topic).title[lang]:t('Мой маршрут','My itinerary'));
    const line=node(main,'div','','line');
    button(line,t('Добавить остановку','Add a stop'),()=>{state.kind='artifacts';state.term='';go('shelf');});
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
      const task=steps[i];const minutes=task?.template && atlas.get(task.template).steps[task.index].minutes;
      node(box,'small',stepTitle(i,items.length)+(minutes?' · '+minutes+t(' мин',' min'):''));button(box,item.title,()=>show(item.target),'row');
      node(box,'p',item.prompt);cite(box,item.sources);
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
    message(t('V — первоисточник · S — справочные данные · U — авторский материал или реконструкция','V — primary record · S — reference · U — authored or reconstructed'));
    if(state.path.length)detail(atlas.get(state.path.at(-1)));
    else if(state.tab==='shelf')shelf();else edit();
    if(Number.isInteger(scroll))main.querySelectorAll('article')[scroll]?.scrollIntoView({block:'nearest'});
  }
  render();
  return {open(id){atlas.get(id);show(id);},exportRoute:()=>draft.export(),
    loadRoute(data){draft.restore(data);go('draft');},dispose(){parent.remove();}};
}
