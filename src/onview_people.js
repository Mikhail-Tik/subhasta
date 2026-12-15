/* These edges carry a documented role. Sharing an artist, place or date
   alone never creates a connection. */
/** @typedef {OnViewPerson['links'][number]} OnViewConnection */
/** @type {{person:OnViewPerson,link:OnViewConnection,story?:{to:OnViewPerson,index:number}}|undefined} */
let ovPerson;
/** @type {Record<string,OnViewText>} */
const ovRelationLabels={
  'studio-assistant':['Помощник художника','Artist’s assistant'],
  artist:['Автор работы','Artist'],designer:['Сценография','Stage design'],
  'performed-during-painting':['Музыка в мастерской','Music in the studio'],
  composer:['Музыка','Music'], 'literary-author':['Автор текста','Writer'],
  depicted:['На изображении','Depicted'],critic:['Критика','Criticism'],
  monument:['Памятник','Monument'],interpretation:['Интерпретация','Interpretation'],
  namesake:['В честь писателя','Namesake'],theatre:['Театр','Theatre'],
  'backstage-access':['За кулисами','Backstage'],'exhibition-context':['Контекст выставки','Exhibition context'],
  'production-context':['Контекст постановки','Production context'],
  donor:['Дар музею','Museum gift'],bequest:['По завещанию','Bequest'],
  'former-collection':['Прежнее собрание','Former collection']
};
/** @param {string} path */
function ovOpenPerson(path){
  ovPerson=undefined;
  ovOpenRoles(path);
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
        ${ovContextSource(edge)}
        <h2><a href="#onview/${w.id}">${esc(ovTitle(w))} →</a></h2>
        <small>${esc(ovArtist(w))} · ${esc(ovYear(w))} · ${esc(ovSize(w))}${w.collection.inventory?' · '+esc(w.collection.inventory):''}</small>
        ${['donor','bequest','former-collection'].includes(edge.kind)?`<blockquote class="op-gift">${esc(t(...w.collection.provenance))}</blockquote>`:''}
        <div class="op-more">${ovPeopleLinks(w.id,person.id)}${ovCompareLink(w)}${ovRoleLink(w.id)}${ovWorkWalk(w)}</div>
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
  ovReturnToProof(el,ovHash());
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
  const examples=/** @type {Record<string,string>} */({
    'igor-stravinsky':'ivan-bilibin','vsevolod-meyerhold':'natalia-nordman',
    'henri-de-toulouse-lautrec':'eugene-delacroix','el-greco':'claude-monet',
    'sergei-prokofiev':'alexander-blok','leon-bakst':'berthe-morisot'
  });
  const to=choices.find(([dest])=>dest===examples[id])?.[0]||choices[0][0];
  return `<a class="on-path-open" href="#onview/connections/${id}/${to}">${ovText('Связи через произведения','Connections through works')} →</a>`;
}
// The path keeps one canonical proof. Other shared objects remain distinct records.
/** @param {OvLinkStep} step @param {OnViewMuseum} current */
function ovMoreProofs(step,current){
  const other=(ovContacts().get(step.from)||[]).filter(e=>e.to===step.to&&e.workId!==step.workId);
  if(!other.length)return '';
  const t=ovText;
  const pairs=ovCounterparts(current);
  return `<details class="on-more"><summary>${t('Другие работы с обоими именами','Other works linking these names')} · ${other.length}</summary>
    <ul>${other.map(edge=>{
      const w=/** @type {OnViewMuseum} */(ovWorks.get(edge.workId));
      const m=w.collection;
      const docs=[step.from,step.to].map(id=>{
        const p=ovPersonById(id);
        const role=/** @type {OnViewConnection} */(p.links.find(l=>l.workId===w.id));
        return `<a href="#onview/people/${p.id}/${w.id}">${esc(t(...p.name))} · ${t(...ovRelationLabels[role.kind])}</a>`;
      });
      return `<li data-on-other="${w.id}">
        <div><h4><a href="#onview/${w.id}">${esc(ovTitle(w))} →</a></h4>
          <p>${esc(ovArtist(w))} · ${esc(ovYear(w))} · ${esc(t(...w.medium))} · ${esc(ovSize(w))}</p>
          <p>${esc(ovVenueName(ovCollectionOwner(m)))}${m.inventory?' · '+esc(m.inventory):''}</p>
          ${ovSource(m.url,t('Каталог музея','Museum catalogue'))}
        </div>
        <div>${docs.join('')}${pairs.includes(w)?`<a class="on-same-scale" href="#onview/compare/${current.id}/${w.id}">${t('Сравнить в одном масштабе','Compare at the same scale')} →</a>`:''}</div>
      </li>`;
    }).join('')}</ul>
  </details>`;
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
        <h3><a href="#onview/people/${id}/${w.id}">${name(id)} →</a></h3>
        <p>${esc(t(...role.relation))}</p>
        ${['donor','bequest','former-collection'].includes(role.kind)?`<details class="on-credit"><summary>${t('Как поступила работа','Acquisition record')}</summary><p>${esc(t(...w.collection.provenance))}</p></details>`:''}
        ${ovSource(role.url,role.url===w.collection.url?t('Каталог музея','Museum catalogue'):t('Документ выставки','Exhibition record'))}${ovContextSource(role)}
      </section>`;
    });
    $('.on-proof',el).innerHTML=`<header><span>${at+1} / ${route.length} · ${esc(ovArtist(w))} · ${esc(ovYear(w))}</span>
      <h2><a href="#onview/${w.id}">${esc(ovTitle(w))} →</a></h2>
      <small>${esc(ovVenueName(ovCollectionOwner(w.collection)))}${w.collection.inventory?' · '+esc(w.collection.inventory):''} · ${ovChecked(w)}</small>
    </header>
    <div class="on-docs">${parts[0]}<div class="on-object">${ovFrame(w)}${ovCredit(w)}</div>${parts[1]}</div>
    ${ovMoreProofs(step,w)}
    <div class="on-actions">${at?`<a href="${link(at-1)}" data-on-index="${at-1}">← ${t('Назад','Previous')}</a>`:''}
      ${ovRoleLink(w.id)}${ovWorkWalk(w)}${at+1<route.length?`<a href="${link(at+1)}" data-on-index="${at+1}">${t('Дальше','Next')} →</a>`:''}</div>`;
    ovReturnToProof(el,link(at).slice(1));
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

/** @type {{deck:OvRoleDeck,index:number}|undefined} */
let ovRoleGame;
/** @param {string} path */
function ovOpenRoles(path){
  ovRoleGame=undefined;
  const [layer,key,work,extra]=path.split('/');
  if(layer!=='roles'||extra!==undefined)return;
  const deck=OV_ROLE_DECKS.find(d=>d.id===key);
  if(!deck)return;
  const index=work?deck.rounds.findIndex(r=>r[0]===work):0;
  if(index>=0)ovRoleGame={deck,index};
}
/** @param {OvRoleDeck} deck @param {number} i */
function ovRolePath(deck,i){
  return 'onview/roles/'+deck.id+'/'+deck.rounds[i][0];
}
/** @param {string} work */
function ovRoleLink(work){
  const deck=OV_ROLE_DECKS.find(d=>d.rounds.some(r=>r[0]===work));
  if(!deck)return '';
  const n=deck.rounds.findIndex(r=>r[0]===work);
  return `<a class="oc-entry or-open" href="#${ovRolePath(deck,n)}">${ovText('Кто здесь кто? · Сыграть вдвоём','Who’s who? · Play together')} →</a>`;
}
// Answers are scoped to this tab. Changing either candidate or the role invalidates the old key.
/** @type {Map<string,string>} */
const ovRoleMemory=new Map();
/** @param {OvRoleDeck['rounds'][number]} round @param {string} [answer] */
function ovRoleAnswer(round,answer){
  const key='subhasta.ov.roles.'+round.slice(0,4).join('.');
  if(answer!==undefined){
    ovRoleMemory.set(key,answer);
    try{if(answer)sessionStorage.setItem(key,answer);else sessionStorage.removeItem(key);}catch{}
  }
  let saved=ovRoleMemory.get(key);
  if(saved===undefined)try{saved=sessionStorage.getItem(key)||'';}catch{}
  return saved===round[1]||saved===round[2]?saved:'';
}
/** @param {HTMLElement} el @param {OvRoleDeck} deck @param {number} index */
function ovRoleView(el,deck,index){
  const t=ovText,round=deck.rounds[index];
  const [work,correct,other,,question]=round;
  const w=/** @type {OnViewMuseum} */(ovWorks.get(work));
  const answer=ovRoleAnswer(round);
  const candidates=[correct,other].map(id=>{
    const p=ovPersonById(id);
    return {p,role:/** @type {OnViewConnection} */(p.links.find(l=>l.workId===work))};
  });
  const source=candidates[0].role.url;
  const n=deck.rounds.length;
  const answers=deck.rounds.map(r=>ovRoleAnswer(r));
  const score=deck.rounds.filter((r,i)=>r[1]===answers[i]).length;
  const left=answers.filter(a=>!a).length;
  const next=Array.from({length:n},(_,i)=>(index+i+1)%n).find(i=>!answers[i]);
  // Vary the order without moving choices when switching language.
  if((OV_ROLE_DECKS.indexOf(deck)+index+work.length)%2)candidates.reverse();
  const marks=answers.map((reply,i)=>`<a href="#${ovRolePath(deck,i)}"${index===i?' aria-current="step"':''}>
    0${i+1} · ${!reply?t('Вопрос','Question'):reply===deck.rounds[i][1]?t('Верно','Correct'):t('Разбор','Review')}</a>`).join('');
  el.innerHTML=`<article class="op or-game">
    <nav class="ov-rail"><a href="#onview">← ON VIEW</a><a href="#onview/${work}">${t('Карточка работы','Work record')} →</a></nav>
    <div class="or-top">
      <h1>${t('Кто здесь кто?','Who’s who?')}</h1>
      <label>${t('Выберите тему','Choose a theme')}<select id="or-set">${OV_ROLE_DECKS.map(d=>`<option value="${d.id}"${d===deck?' selected':''}>${esc(t(...d.title))}</option>`).join('')}</select></label>
    </div>
    <p class="or-lead">${t('Прочтите вопрос вслух. Пусть друг выберет имя, затем поменяйтесь ролями. Играть можно и одному по музейным документам.',
      'Read the question aloud. Let a friend choose a name, then swap roles. You can also play solo using museum records.')}</p>
    <nav class="or-turns" aria-label="${t('Раунды','Rounds')}">${marks}</nav>
    <div class="or-scene">
      <div class="or-work">${ovFrame(w,true)}${ovCredit(w)}
        <div>${esc(ovTitle(w))} · ${esc(ovYear(w))}</div>
        <span>${esc(ovVenueName(ovCollectionOwner(w.collection)))} · ${esc(w.collection.inventory||'')}</span>
      </div>
      <section class="or-panel">
        <div class="or-kicker">${esc(t(...deck.title))} · ${index+1} / ${n}</div>
        <h2 tabindex="-1" id="or-question">${esc(t(...question))}</h2>
        ${answer?`<section id="or-result" tabindex="-1" aria-labelledby="or-verdict">
          <h3 id="or-verdict">${answer===correct?t('Верно','Correct'):t('Посмотрим на роли','Look at the roles')} · ${esc(t(...ovPersonById(correct).name))}</h3>
          ${candidates.map(({p,role})=>`<div class="or-proof"><a href="#onview/people/${p.id}/${work}">${esc(t(...p.name))} →</a>
            <span>${t(...ovRelationLabels[role.kind])}${p.id===answer?t(' · Ваш ответ',' · Your answer'):''}</span>
            <p>${esc(t(...role.relation))}</p></div>`).join('')}
        </section>`:`<div class="or-answers" role="group" aria-labelledby="or-question">
          ${candidates.map(({p})=>`<button data-or-pick="${p.id}">${esc(t(...p.name))}</button>`).join('')}
        </div>`}
        <div class="or-evidence">${ovSource(source,source===w.collection.url?t('Сверить по каталогу','Check the catalogue'):t('Сверить по этикетке','Check the label'))} · ${ovChecked(w)}</div>
        ${answer&&next!==undefined?`<a class="or-next" href="#${ovRolePath(deck,next)}">${t('Передайте ход','Pass the turn')} →</a>`:''}
        ${!left?`<div class="or-end"><strong>${t('Общий результат','Team score')} · ${score} / ${n}</strong>
          <button id="or-again">${t('Повторить тему','Replay this set')}</button></div>`:''}
      </section>
    </div>
    <footer>${t('Ответы остаются в этой вкладке. Ссылка открывает вопрос без ваших результатов. Сведения о показе — в карточке работы.',
      'Answers stay in this tab. The link contains no scores or answers. See the work record for display information.')}</footer>
  </article>`;
  ovReturnToProof(el,ovRolePath(deck,index));
  // Text can shorten on a language change. Keep the start of the question
  // clear of the sticky header without taking focus from the language button.
  if(document.activeElement?.id==='langBtn'){
    const heading=$('#or-question',el);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!heading.isConnected)return;
      const r=heading.getBoundingClientRect();
      if(r.bottom>0&&r.top<80)heading.scrollIntoView({block:'start',behavior:'instant'});
    }));
  }
  const select=/** @type {HTMLSelectElement} */($('#or-set',el));
  select.onchange=()=>{
    const chosen=OV_ROLE_DECKS.find(d=>d.id===select.value);
    if(!chosen||chosen===deck)return;
    const start=chosen.rounds.findIndex(r=>!ovRoleAnswer(r));
    ovNextQuestion=ovRolePath(chosen,Math.max(0,start));
    location.hash=ovNextQuestion;
  };
  for(const button of $$('[data-or-pick]',el))button.onclick=()=>{
    const pick=button.dataset.orPick;
    if((pick!==correct&&pick!==other)||ovRoleAnswer(round))return;
    ovNextQuestion='';
    ovRoleAnswer(round,pick);
    ovRoleView(el,deck,index);
    const result=$('#or-result',el);
    focusEl(result);
    if(innerWidth<=600)$('#or-question',el).scrollIntoView({block:'start',behavior:'instant'});
    else scrollToEl(result);
  };
  if(!left)$('#or-again',el).onclick=()=>{
    deck.rounds.forEach((r,i)=>{
      ovRoleAnswer(r,'');
      ovProofReturns.delete(ovRolePath(deck,i));
    });
    ovNextQuestion='';
    ovRoleGame={deck,index:0};setHash(ovHash());
    ovRoleView(el,deck,0);
    const question=$('#or-question',el);
    focusEl(question);scrollToEl(question);
  };
}


/** @param {OnViewConnection} role */
function ovContextSource(role){
  const w=role.contextWorkId&&ovWorks.get(role.contextWorkId);
  return w&&w.collection?`<aside class="or-context">${ovSource(w.collection.url,ovText('Литературный контекст · другая работа','Literary context · separate work'))}</aside>`:'';
}

// A visit to a proof can itself contain a visit to a person. Keep a
// bounded return target per step, without putting UI state in a shared link.
/** @type {Map<string,string>} */
const ovProofReturns=new Map();
let ovNextQuestion='';
/** @param {HTMLElement} el @param {string} key */
function ovReturnToProof(el,key){
  const root=$('.op',el);
  const next=ovNextQuestion===key;
  ovNextQuestion='';
  // Only the history entry that opened the second label should reveal
  // it on Back. Following a fresh link to the same pair starts collapsed.
  const proof=history.state?.ovProof;
  const returned=proof?.key===key&&typeof proof.hash==='string'?proof.hash:'';
  if(returned){
    const {ovProof:consumed,...rest}=history.state;
    try{history.replaceState(Object.keys(rest).length?rest:null,'');}catch{}
  }
  const hash=returned||ovProofReturns.get(key);
  ovProofReturns.delete(key);
  root.onclick=event=>{
    if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.defaultPrevented)return;
    const a=event.target instanceof Element&&event.target.closest('a');
    if(!(a instanceof HTMLAnchorElement)||!a.hash.startsWith('#onview/'))return;
    if(!a.matches('.or-next,.or-turns a,.or-open,.or-game .ov-rail a,.or-proof a,.on-proof a,.op-more a'))return;
    const page=ovHash();
    if(a.hash==='#'+page)return;
    if(a.matches('.or-next,.or-turns a'))ovNextQuestion=a.hash.slice(1);
    ovProofReturns.delete(page);
    if(a.closest('.on-more')){
      try{
        history.replaceState({...history.state,ovProof:{key:page,hash:a.hash}},'');
        return;
      }catch{} // Fall back to the same short-lived map as the main document.
    }
    ovProofReturns.set(page,a.matches('.or-next')?'next'+a.hash:a.hash);
    if(ovProofReturns.size>32)ovProofReturns.delete([...ovProofReturns.keys()][0]);
  };
  // The next unanswered round can change while the reader is away.
  const target=next?$('#or-question',root):hash?.startsWith('next#')?$('.or-next,#or-again',root):
    hash?$$('a',root).find(a=>a.getAttribute('href')===hash):null;
  if(!target)return;
  const folded=target.closest('details.on-more');
  if(folded instanceof HTMLDetailsElement)folded.open=true;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!target.isConnected||!target.getClientRects().length)return;
    focusEl(target);
    const r=target.getBoundingClientRect();
    if(next||r.top<88||r.bottom>innerHeight-16)target.scrollIntoView({block:next?'start':'center',behavior:'instant'});
  }));
}
