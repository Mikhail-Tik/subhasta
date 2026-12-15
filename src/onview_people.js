/* These edges carry a documented role. Sharing an artist, place or date
   alone never creates a connection. */
/** @typedef {OnViewPerson['links'][number]} OnViewConnection */
/** @type {{person:OnViewPerson,link:OnViewConnection}|undefined} */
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
  const [layer,id,work,rest]=path.split('/');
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
