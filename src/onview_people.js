/* These edges carry a documented role. Sharing an artist, place or date
   alone never creates a connection. */
/** @typedef {OnViewPerson['links'][number]} OnViewConnection */
/** @type {{person:OnViewPerson,link:OnViewConnection,story?:{to:OnViewPerson,index:number}}|undefined} */
let ovPerson;
/** @type {Record<string,OnViewText>} */
const ovRelationLabels={
  artist:['Автор работы','Artist'],designer:['Сценография','Stage design'],
  composer:['Музыка','Music'], 'literary-author':['Автор текста','Writer'],
  depicted:['На изображении','Depicted'],critic:['Критика','Criticism'],
  monument:['Памятник','Monument'],interpretation:['Интерпретация','Interpretation'],
  namesake:['В честь писателя','Namesake'],theatre:['Театр','Theatre'],
  'backstage-access':['За кулисами','Backstage'],'exhibition-context':['Контекст выставки','Exhibition context'],
  'production-context':['Контекст постановки','Production context'],
  donor:['Дар музею','Museum gift']
};
/** @param {string} path */
function ovOpenPerson(path){
  ovPerson=undefined;
  const [layer,id,work,rest,extra]=path.split('/');
  if(layer==='connections'&&extra===undefined){
    const person=OV_PEOPLE.find(p=>p.id===id),to=OV_PEOPLE.find(p=>p.id===work);
    if(!person||!to||person===to)return;
    const length=ovConnection(id,work)?.length||1;
    const index=rest&&/^[1-9][0-9]?$/.test(rest)&&Number(rest)<=length?Number(rest)-1:0;
    ovPerson={person,link:person.links[0],story:{to,index}};
    return;
  }
  if(layer!=='people'||rest!==undefined)return;
  const person=OV_PEOPLE.find(p=>p.id===id);
  const link=work?person?.links.find(l=>l.workId===work):person?.links[0];
  if(person&&link)ovPerson={person,link};
}
/** @param {string} work @param {string} [exclude] */
function ovPeopleLinks(work,exclude=''){
  return OV_PEOPLE.filter(p=>p.id!==exclude&&p.links.some(l=>l.workId===work)).map(p=>
    `<a class="oc-entry" href="#onview/people/${p.id}/${work}">${ovText('Связи','Connections')} · ${esc(ovText(...p.name))} →</a>`).join('');
}
/** @param {HTMLElement} el @param {OnViewPerson} person @param {OnViewConnection} active */
function ovPersonView(el,person,active){
  const t=ovText;
  const candidates=[...OV_PEOPLE].sort((a,b)=>t(...a.name).localeCompare(t(...b.name),L10N.lang));
  const total=person.links.length;
  /** @param {number} n */
  const label=n=>String(n).padStart(2,'0');
  el.innerHTML=`<article class="op">
    <nav class="ov-rail"><a href="#onview">← ON VIEW</a><span>${t('Люди и произведения','People & works')}</span></nav>
    <header class="op-top"><div><div class="ov-caption">${esc(t(...person.role))} · ${t('Связей','Connections')} ${total}</div>
      <h1>${esc(t(...person.name))}</h1></div>
      <label>${t('Выбрать имя','Choose a name')} · ${candidates.length}<select id="op-name">${candidates.map(p=>
        `<option value="${p.id}"${p===person?' selected':''}>${esc(t(...p.name))} · ${esc(t(...p.role))}</option>`).join('')}</select></label>
    </header>
    ${ovConnectionEntry(person.id)}
    <div class="op-graph">
      <div class="op-branches" id="op-branches">${person.links.map((edge,i)=>{
        const work=/** @type {OnViewMuseum} */(ovWorks.get(edge.workId));
        return `<button data-op-work="${edge.workId}" aria-pressed="${edge===active}">
          <span>${label(i+1)} · ${t(...ovRelationLabels[edge.kind])}</span>
          <strong>${esc(ovTitle(work))}</strong>
          <small>${esc(ovArtist(work))} · ${esc(ovYear(work))}${work.collection.inventory?' · '+esc(work.collection.inventory):''}</small>
        </button>`;
      }).join('')}</div>
      <section class="op-display" aria-label="${t('Текущая работа','Selected work')}">
        <div class="op-steps">
          <button data-op-step="-1" aria-label="${t('Предыдущая работа','Previous work')}">←</button>
          <span class="ov-caption" id="op-position"></span>
          <button data-op-step="1" aria-label="${t('Следующая работа','Next work')}">→</button>
        </div>
        <div class="op-focus" aria-live="polite"></div>
        <button class="op-list-link">${t('Все связи','All connections')} · ${total} ↓</button>
      </section>
    </div>
    <aside class="op-others"><h2>${t('Продолжить знакомство','Explore another name')}</h2>
      <div>${OV_PEOPLE.filter(p=>p!==person).map(p=>`<a href="#onview/people/${p.id}">${esc(t(...p.name))}</a>`).join('')}</div></aside>
  </article>`;
  /** @param {OnViewConnection} edge */
  function choose(edge){
    const w=/** @type {OnViewMuseum} */(ovWorks.get(edge.workId));
    const position=person.links.indexOf(edge)+1;
    ovPerson={person,link:edge};
    $('#op-position',el).textContent=label(position)+' / '+label(total);
    $$('[data-op-work]',el).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.opWork===edge.workId)));
    $('.op-focus',el).innerHTML=`<div class="op-illustration">${ovFrame(w)}${ovCredit(w)}</div>
      <div class="op-text">
        <div class="ov-caption">${label(position)} · ${t(...ovRelationLabels[edge.kind])}</div>
        <p>${esc(t(...edge.relation))}</p>
        <div>${ovSource(edge.url,(edge.url===w.show?.extraUrl?t('Документ выставки','Exhibition record'):t('Проверить по музею','Museum evidence'))+' →')} · ${ovChecked(w)}</div>
        <h2><a href="#onview/${w.id}">${esc(ovTitle(w))} →</a></h2>
        <small>${esc(ovArtist(w))} · ${esc(ovYear(w))} · ${esc(ovSize(w))}${w.collection.inventory?' · '+esc(w.collection.inventory):''}</small>
        ${edge.kind==='donor'?`<blockquote class="op-gift">${esc(t(...w.collection.provenance))}</blockquote>`:''}
        <div class="op-more">${ovPeopleLinks(w.id,person.id)}${ovCompareLink(w)}${ovWorkWalk(w)}</div>
      </div>`;
  }
  choose(active);
  const selected=()=>$('.op-branches [aria-pressed=true]',el);
  function reveal(){
    const list=$('.op-branches',el),choice=selected();
    if(innerWidth<=800||list.scrollHeight<=list.clientHeight)return;
    const box=choice.getBoundingClientRect(),rect=list.getBoundingClientRect();
    if(box.top<rect.top||box.bottom>rect.bottom)list.scrollTop+=box.top-rect.top-(rect.height-box.height)/2;
  }
  reveal();
  $$('[data-op-step]',el).forEach(b=>b.onclick=()=>{
    const next=(person.links.indexOf(ovPerson?.link||active)+Number(b.dataset.opStep)+total)%total;
    choose(person.links[next]);setHash(ovHash());reveal();
  });
  $('.op-list-link',el).onclick=()=>{focusEl(selected());scrollToEl(selected());};
  $$('[data-op-work]',el).forEach(button=>button.onclick=()=>{
    const edge=person.links.find(l=>l.workId===button.dataset.opWork);
    if(edge){
      choose(edge);setHash(ovHash());
      if(innerWidth<=800){
        const focus=$('.op-display',el);
        focus.tabIndex=-1;focusEl(focus);scrollToEl(focus);
      }
    }
  });
  const menu=/** @type {HTMLSelectElement} */($('#op-name',el));
  menu.onchange=()=>{location.hash='onview/people/'+menu.value;};
}

/** @param {string} id */
function ovPersonById(id){
  return /** @type {OnViewPerson} */(OV_PEOPLE.find(p=>p.id===id));
}
/** @param {string} id */
function ovConnectionEntry(id){
  const choices=[...ovReachable(id)].sort((a,b)=>Math.abs(3-a[1].length)-Math.abs(3-b[1].length));
  if(!choices.length)return '';
  const to=id==='igor-stravinsky'?'ivan-bilibin':choices[0][0];
  return `<a class="on-path-open" href="#onview/connections/${id}/${to}">${ovText('Связи через произведения','Connections through works')} →</a>`;
}
/** @param {HTMLElement} el @param {OnViewPerson} from @param {OnViewPerson} to @param {number} index */
function ovConnectionView(el,from,to,index){
  const t=ovText;
  const route=ovConnection(from.id,to.id)||[];
  const list=[...OV_PEOPLE].sort((a,b)=>t(...a.name).localeCompare(t(...b.name),L10N.lang));
  /** @param {OnViewPerson} active @param {string} omit */
  const options=(active,omit)=>list.filter(v=>v.id!==omit).map(v=>
    `<option value="${v.id}"${v===active?' selected':''}>${esc(t(...v.name))}</option>`).join('');
  /** @param {string} id */
  const name=id=>esc(t(...ovPersonById(id).name));
  /** @param {number} at */
  const link=at=>'#onview/connections/'+from.id+'/'+to.id+'/'+(at+1);
  const destinations=ovReachable(from.id);
  const reachable=list.filter(p=>destinations.has(p.id));
  el.innerHTML=`<article class="op on-path">
    <nav class="ov-rail"><a href="#onview/people/${from.id}">← ${t('Люди и произведения','People & works')}</a>
      <a href="#onview">ON VIEW</a></nav>
    <h1>${t('Связи через произведения','Connections through works')}</h1>
    <p class="on-intro">${t('Каждый шаг связывает два имени через музейную запись об одной и той же работе. Личное знакомство из этого не следует.',
      'Each step links two people through records for the same work. This does not establish that they met.')}</p>
    <div class="on-endpoints">
      <label>${t('От кого','From')}<select id="on-first">${options(from,to.id)}</select></label>
      <a class="on-flip" href="#onview/connections/${to.id}/${from.id}/${Math.max(1,route.length-index)}" aria-label="${t('Поменять имена местами','Swap names')}">⇄</a>
      <label>${t('К кому','To')}<select id="on-last">${options(to,from.id)}</select></label>
    </div>
    ${route.length?`<ol class="on-names">${[from.id,...route.map(e=>e.to)].map((id,i)=>
      `<li>${i?'<span aria-hidden="true">→</span>':''}<a href="#onview/people/${id}/${route[Math.max(0,i-1)].workId}">${name(id)}</a></li>`).join('')}</ol>
      <section class="on-steps" aria-label="${t('Работы по порядку','Works in sequence')}">
        <div class="on-tabs">${route.map((step,i)=>{
          const work=/** @type {OnViewMuseum} */(ovWorks.get(step.workId));
          return `<a href="${link(i)}" data-on-index="${i}"><small>0${i+1} · ${ovYear(work)}</small>${esc(ovTitle(work))}</a>`;
        }).join('')}</div>
        <div class="on-proof" aria-live="polite"></div>
      </section>`:`<p class="on-unlinked" role="status">${t('В этих записях пока нет цепочки между выбранными именами.','No path between these names is documented in these records yet.')}</p>`}
    ${reachable.length?`<details class="on-options"${route.length?'':' open'}><summary>${t('Доступные связи','Documented paths')} · ${reachable.length}</summary>
      <div>${reachable.map(p=>`<a href="#onview/connections/${from.id}/${p.id}">${name(p.id)} · ${destinations.get(p.id)?.length}</a>`).join('')}</div>
    </details>`:''}
  </article>`;
  for(const id of ['on-first','on-last']){
    const select=/** @type {HTMLSelectElement} */($('#'+id,el));
    select.onchange=()=>{location.hash='onview/connections/'+(id==='on-first'?select.value:from.id)+'/'+(id==='on-last'?select.value:to.id);};
  }
  if(!route.length)return;
  /** @param {number} at */
  function show(at){
    const step=route[at];
    const w=/** @type {OnViewMuseum} */(ovWorks.get(step.workId));
    const parts=[step.from,step.to].map(id=>{
      const role=/** @type {OnViewConnection} */(ovPersonById(id).links.find(edge=>edge.workId===w.id));
      return `<section><span>${t(...ovRelationLabels[role.kind])}</span>
        <h3><a href="#onview/people/${id}/${w.id}">${name(id)} →</a></h3>
        <p>${esc(t(...role.relation))}</p>
        ${ovSource(role.url,role.url===w.collection.url?t('Каталог музея','Museum catalogue'):t('Документ выставки','Exhibition record'))}
      </section>`;
    });
    $('.on-proof',el).innerHTML=`<header><span>${at+1} / ${route.length} · ${esc(ovArtist(w))} · ${esc(ovYear(w))}</span>
      <h2><a href="#onview/${w.id}">${esc(ovTitle(w))} →</a></h2>
      <small>${esc(ovVenueName(ovCollectionOwner(w.collection)))}${w.collection.inventory?' · '+esc(w.collection.inventory):''} · ${ovChecked(w)}</small>
    </header>
    <div class="on-docs">${parts[0]}<div class="on-object">${ovFrame(w)}${ovCredit(w)}</div>${parts[1]}</div>
    <div class="on-actions">${at?`<a href="${link(at-1)}" data-on-index="${at-1}">← ${t('Назад','Previous')}</a>`:''}
      ${ovWorkWalk(w)}${at+1<route.length?`<a href="${link(at+1)}" data-on-index="${at+1}">${t('Дальше','Next')} →</a>`:''}</div>`;
    $$('[data-on-index]',el).forEach(a=>{
      const next=Number(a.dataset.onIndex);
      if(at===next)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
      a.onclick=e=>{
        if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||e.button||!ovPerson?.story)return;
        e.preventDefault();
        ovPerson.story.index=next;
        setHash(ovHash());
        show(next);
        const active=$('.on-tabs [aria-current]',el);
        focusEl(active);scrollToEl(active);
      };
    });
  }
  show(index);
}
