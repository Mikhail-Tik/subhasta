/* Walk URLs contain public catalogue keys, a civil time and the group size.
   No visitor names, answers, sensor readings or arbitrary URLs are accepted. */
/** @type {Map<string,string[]>} */
const ovSession=new Map();
let ovBudget=30;
const ovWalkKey='subhasta.ov.walks.v1';
const ovListingPrefix=ovWalkKey+'.listing.';
// Update the open journal without replacing a host's editor or a guest's draft.
/** @type {WeakMap<HTMLElement,(key:string)=>void>} */
const ovJournalSync=new WeakMap();
// Preferences are a private draft. Only the chosen pair enters a new walk.
/** @typedef {{first:string,second:string,open:boolean,friends:boolean,pinned:boolean,keep?:string,budget:number,offset:number,choices:Record<string,string>}} OvMatchDraft */
/** @type {Map<string,OvMatchDraft>} */
const ovMatchDrafts=new Map();
/** A small tab-local back stack. No calendar time, location or link
 * identifier is sent elsewhere. A guest view never reads or writes it.
 * @param {string} code @param {OvMatchDraft} state */
function ovRememberMatch(code,state){
  ovMatchDrafts.delete(code);
  ovMatchDrafts.set(code,{...state,choices:{...state.choices}});
  if(ovMatchDrafts.size>24)ovMatchDrafts.delete([...ovMatchDrafts.keys()][0]);
}
// Do not replace a draft while a field is being edited. The action handlers
// also read the latest list and group size at the time of the click.
let ovPendingWalk=false;
function ovRefreshWalk(){
  const view=document.getElementById('v-onview');
  if(!ovTrip.plan||!view?.querySelector('.ow-ticket')||!view.getClientRects().length)return;
  if(view.querySelector('.ow-change[open]')||document.activeElement?.matches('.ow :is(select,input,textarea)')){
    ovPendingWalk=true;return;
  }
  const open=view.querySelector('#ow-journal:not([hidden])');
  ovWalkView(view,ovTrip.plan);
  if(open)$('[data-ow="journal"]',view).click();
}
window.addEventListener('storage',event=>{
  if(event.key?.startsWith(ovListingPrefix)){
    const journal=document.getElementById('ow-journal');
    if(journal)ovJournalSync.get(journal)?.(event.key);
    return;
  }
  if(event.key?.startsWith(ovWalkKey+'.leads.')){
    // A host checking an item in another tab should never replace a guest
    // reply, an open form, the current keyboard focus or an unsent draft.
    const view=document.getElementById('v-onview');
    if(view&&ovTrip.plan&&!ovTrip.invite)ovRefreshLeads(view,ovTrip.plan);
    return;
  }
  if(event.key===ovResumeKey){
    const panel=document.getElementById('ow-bookmark');
    if(panel&&ovTrip.plan)ovShowBookmark(panel,ovTrip.plan);
    return;
  }
  if(event.key===null||event.key.startsWith(ovWalkKey))ovRefreshWalk();
});
document.addEventListener('focusout',()=>{
  if(ovPendingWalk)window.setTimeout(()=>{if(ovPendingWalk)ovRefreshWalk();},150);
});
/** @param {string[]} ids @param {string} lens */
const ovTaskKey=(ids,lens)=>ovWalkKey+'.'+ids.join('.')+'.'+lens;
const ovEventIndex=new Map(OV_EVENTS.map(e=>[e.id,e]));
// The documents in these six games can be read from either end. This
// permission applies to the questions only, never to streets or itinerary IDs.
const ovBidirectionalQuizzes=new Set(['ostozhenka','msk-arbat-fable','spb-suitcase','spb-poem-score','spb-fan-dream','kzn-symbols']);
/** Keep the original indices for stored answers and the one journal stamp.
 * @param {string[]} ids */
function ovQuizGuide(ids){
  const direct=ovQuizRoute(ids);
  const source=direct||(ids.length===2&&(ovSections(ids)[0]?.length||0)>1
    ?OV_WALKS.find(r=>ovBidirectionalQuizzes.has(r.routeId)&&r.stops.length===2&&r.stops[0]===ids[1]&&r.stops[1]===ids[0])
    :undefined);
  if(!source)return;
  const quiz=OV_QUIZZES[source.routeId];
  const stops=direct?source.stops:ids;
  if(!direct&&(quiz?.length!==3||quiz.some(q=>q.works.length||!q.events?.length||
    q.events.some(id=>!stops.includes(ovEventIndex.get(id)?.venueId||'')))))return;
  const slots=ovTaskSlots(stops.length);
  const sites=quiz.map((q,i)=>{
    const places=(q.events||[]).map(id=>ovEventIndex.get(id)?.venueId);
    // A comparison follows the last of its documents in the visitor's order.
    if(places.length>1&&(!direct||i===quiz.length-1))return stops.filter(id=>places.includes(id)).pop();
    return places[0]||stops[slots[i]];
  });
  const order=quiz.map((_,i)=>i);
  if(!direct){
    if(!stops.every(id=>sites.includes(id)))return;
    order.sort((a,b)=>ids.indexOf(sites[a]||'')-ids.indexOf(sites[b]||''));
  }
  return {source,quiz,sites,order,reverse:!direct};
}
/** @param {string} lensId */
const ovLens=lensId=>OV_LENSES.find(l=>l.lensId===lensId)||OV_LENSES[0];
/** @param {Pick<OnViewPlan,'stops'>} p */
const ovRouteId=p=>OV_WALKS.find(r=>r.stops.join('.')===p.stops.join('.'))?.routeId||'via-'+p.stops.join('.');
/** @param {OnViewPlan} p @param {string} venueId @returns {OnViewBridge} */
function ovBridge(p,venueId){
  const {lat,lon}=ovVenue(venueId);
  return {venueId,lat,lon,lensId:p.lensId,routeId:ovRouteId(p)};
}
/** @param {OnViewPlan} p */
function ovProgrammeKeys(p){
  const chosen=new Map();
  const primary=ovEventIndex.get(p.subject)?.venueId;
  for(const id of p.programmes||[]){
    const e=ovEventIndex.get(id);
    if(e&&e.venueId!==primary)chosen.set(e.venueId,id);
  }
  return p.stops.flatMap(id=>chosen.has(id)?[String(chosen.get(id))]:[]);
}
/** @param {OnViewPlan} p @param {string} id */
function ovStopProgramme(p,id){
  return [p.subject,...(p.programmes||[])].map(k=>ovEventIndex.get(k)).find(e=>e?.venueId===id);
}
/** A programme can publish a separate full record for each date. A calendar
 * that lists times but omits the programme text must never replace the record.
 * Resolve the date at this stop, not at the meeting, and leave shared data alone.
 * @param {OnViewPlan} plan @param {OnViewEvent} e */
function ovWalkDocument(plan,e){
  if(!plan.when||!e.fullRecordsByDay||!e.startUrls||
    ovStopProgramme(plan,e.venueId)?.id!==e.id)return e;
  const visit=ovWalkArrivals(plan).find(row=>row.venueId===e.venueId);
  const url=visit?.starts?.length&&e.startUrls[visit.day];
  return url&&url!==e.url?{...e,url}:e;
}
/** @param {OnViewPlan} p @param {string} stop @param {string} key */
function ovSetStopProgramme(p,stop,key){
  if(!p.stops.includes(stop)||key&&ovEventIndex.get(key)?.venueId!==stop)return;
  if(ovEventIndex.get(p.subject)?.venueId===stop)p.subject=key;
  else{
    p.programmes=ovProgrammeKeys(p).filter(id=>ovEventIndex.get(id)?.venueId!==stop);
    if(key)p.programmes.push(key);
  }
  p.programmes=ovProgrammeKeys(p);
  ovPruneSessions(p);
}
/** @param {OnViewPlan} p */
function ovProgramCode(p){
  const ids=ovProgrammeKeys(p);
  return ids.length?'~p1:'+ids.join('.'):'';
}
/** @param {OnViewPlan} p */
function ovSessions(p){
  if(!p.sessionChoice)return [];
  return ovWalkArrivals(p).flatMap((row,i)=>{
    if(!row.agreed)return [];
    const e=ovStopProgramme(p,row.venueId);
    return e?[{e,i,at:row.agreed,day:row.day}]:[];
  });
}
/** Only explicit choices on a valid arrival day are serialised. @param {OnViewPlan} p */
function ovSessionCode(p){
  const entries=ovSessions(p).map(r=>(r.i+1)+'-'+r.day.replaceAll('-','')+'-'+r.at.replace(':',''));
  return entries.length?'~s1:'+entries.join('.'):'';
}
/** @param {OnViewPlan} p */
function ovPruneSessions(p){
  if(!p.sessionChoice)return false;
  const kept=ovSessions(p),removed=kept.length<Object.keys(p.sessionChoice).length;
  if(kept.length)p.sessionChoice=Object.fromEntries(kept.map(r=>[r.e.id,r.day+'T'+r.at]));
  else delete p.sessionChoice;
  return removed;
}
/** @param {OnViewPlan} p */
function ovSessionSummary(p){
  return ovSessions(p).map(r=>ovText(...r.e.title)+' · '+ovDate(r.day)+' · '+ovSlotText(r.e,r.day,r.at)).join(' / ');
}
/** @param {OnViewPlan} p */
const ovEncode=p=>[p.stops.join('.'),p.lensId,p.capacity,p.when,p.subject].join('~')+(p.copyId?'~'+p.copyId:'')+ovProgramCode(p)+ovSessionCode(p);
/** @param {string} code @returns {OnViewPlan|undefined} */
function ovDecode(code){
  if(typeof code!=='string'||code.length>480)return;
  const parts=code.split('~');
  const sessions=parts.at(-1)?.startsWith('s1:')?parts.pop()?.slice(3).split('.'):undefined;
  const suffix=parts.at(-1);
  let programmes;
  if(suffix?.startsWith('p1:')){
    parts.pop();programmes=suffix.slice(3).split('.');
    if(programmes.length>4)return;
  }
  const [path,lensId,n,when,subject,copyId]=parts,capacity=Number(n);
  if(copyId&&!/^[a-f0-9]{16}$/.test(copyId))return;
  const stops=path.split('.');
  if(stops.length<2||stops.length>4||new Set(stops).size!==stops.length||!stops.every(id=>ovVenues.has(id)))return;
  if(stops.some((id,i)=>i&&(!OV_FOOT[stops[i-1]]?.[id]||ovVenue(id).city!==ovVenue(stops[0]).city)))return;
  if(ovLens(lensId).lensId!==lensId||!Number.isInteger(capacity)||capacity<2||capacity>10)return;
  if(when&&(!/^\d{4}-\d\d-\d\dT[0-2]\d:[0-5]\d$/.test(when)||!Number.isFinite(Date.parse(when+'Z'))||new Date(when+'Z').toISOString().slice(0,16)!==when))return;
  if(subject&&!ovWorks.has(subject)&&!stops.includes(ovEventIndex.get(subject)?.venueId||''))return;
  /** @type {OnViewPlan} */
  const plan={stops,lensId,capacity,when,subject,copyId,programmes};
  if(sessions){
    if(!when||sessions.length>stops.length)return;
    plan.sessionChoice={};
    for(const encoded of sessions){
      const m=/^([1-4])-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)$/.exec(encoded);
      if(!m)return;
      const e=ovStopProgramme(plan,stops[Number(m[1])-1]);
      if(!e||plan.sessionChoice[e.id])return;
      plan.sessionChoice[e.id]=m[2]+'-'+m[3]+'-'+m[4]+'T'+m[5]+':'+m[6];
    }
    // Re-encoding also verifies the source document, clock, date, order and stop.
  }
  return ovEncode(plan)===code?plan:undefined;
}
/** @param {string} id */
function ovNeighbours(id){
  return Object.keys(OV_FOOT[id]||{}).sort((a,b)=>OV_FOOT[id][a][0]-OV_FOOT[id][b][0]);
}
/** @param {string} arg @returns {OnViewPlan} */
function ovStart(arg){
  const [key,subject='',extra]=arg.split('~');
  const route=OV_WALKS.find(r=>r.routeId===key);
  const next=ovVenues.has(key)&&ovNeighbours(key)[0];
  const template=route||OV_WALKS.find(r=>r.routeId==='volkhonka')||OV_WALKS[0];
  const stops=next?[key,next]:template.stops.slice();
  const work=ovWorks.get(subject);
  // A named route can have any theme. A specific building requires a match.
  const matches=work?!!route||!!next&&[work.sale?.venueId,work.show?.venueId,work.collection?.venueId].includes(key):
    !!next&&ovEventIndex.get(subject)?.venueId===key;
  return {stops,lensId:template.lensId,capacity:4,when:'',subject:extra===undefined&&matches?subject:''};
}
const ovCopyId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
/** Only append a documented venue to an editable host plan. A new copy gets
 * its own attendance key. Do not silently change links already sent to guests.
 * @param {string} venueId @param {string} [subject] */
function ovExtendWalk(venueId,subject=''){
  const t=ovText,venue=ovVenue(venueId);
  const links=ovLocal(ovWalkKey).map(code=>{
    const p=ovDecode(code);
    if(!p||p.stops.length>=4||p.stops.includes(venueId)||ovVenue(p.stops[0]).city!==venue.city)return '';
    const last=p.stops[p.stops.length-1],leg=OV_FOOT[last]?.[venueId];
    if(!leg||ovMeetingIssue(p))return '';
    const programmes=ovProgrammeKeys(p);
    // When a work sets the theme, a new event belongs to its own stop.
    const keepTheme=ovWorks.has(p.subject)&&ovEventIndex.has(subject);
    if(keepTheme)programmes.push(subject);
    else if(subject&&ovEventIndex.has(p.subject))programmes.push(p.subject);
    const next=ovEncode({...p,stops:[...p.stops,venueId],subject:keepTheme?p.subject:subject||p.subject,programmes,copyId:ovCopyId()});
    return `<a href="#onview/walk/${next}">${esc(ovWalkTitle(p))} · ${esc(ovTime(p))}
      <span>${esc(ovVenueName(ovVenue(last)))} → ${esc(ovVenueName(venue))} · +${ovLeg(leg)}</span></a>`;
  }).join('');
  return links?`<details class="ow-extend"><summary>${t('Добавить к сохранённой прогулке','Add to a saved walk')}</summary>
    <span>${t('Откроется копия с прежним временем и размером группы. Сохраните её и пригласите друзей заново.','Opens a copy with the same time and group size. Save it and invite friends again.')}</span>${links}</details>`:'';
}
// Reuse a single set of starts at the documents. A jump from the title
// leaves the work URL, the catalogue return path and City Lens intact.
function ovWalkJump(){
  return `<button type="button" class="ow-entry-toggle" aria-controls="ow-work-starts">${ovText('Прогулка с друзьями','Walk with friends')} ↓</button>`;
}
/** @param {HTMLElement} record */
function ovBindWalkJump(record){
  const panel=$('#ow-work-starts',record);
  $('.ow-entry-toggle',record).onclick=()=>{
    panel.querySelector('.ow-themed')?.setAttribute('open','');
    focusEl(panel);scrollToEl(panel);
  };
}
/** @param {OnViewPlan} plan */
function ovWalkPreview(plan){
  const t=ovText,places=plan.stops.map(ovVenue);
  const day=ovDays.get(places[0].city)||NOW;
  const warnings=places.flatMap(v=>{
    if(!ovClosedDays.get(v.venueId)?.has(day))return [];
    return [`<span>${esc(ovVenueName(v))} · ${ovVisitWarning(v,day)}</span>`];
  });
  return `<span class="ow-leg-preview">
    <span>${esc(places.map(ovVenueName).join(' → '))}</span>
    <span>${ovDistance(plan)} · ${t('только пешком','walking only')}</span>${warnings.join('')}
  </span>`;
}
// An institution's thematic route is never a building attribution. Retain
// a documented display first and offer a distinct home-city start when known.
/** @param {OnViewMuseum} w */
function ovMuseumStarts(w){
  const m=w.collection,show=w.show?.venueId;
  const home=m.venueId||(m.institutionId&&OV_COLLECTION_OWNERS[m.institutionId].routeId);
  /** @type {Array<{key:string,kind:'show'|'collection'|'theme',plan:OnViewPlan}>} */
  const choices=[];
  for(const key of [show,home]){
    if(!key)continue;
    const plan=ovStart(key+'~'+w.id);
    if(plan.subject!==w.id||choices.some(c=>c.plan.stops[0]===plan.stops[0]))continue;
    choices.push({key,kind:key===show?'show':m.venueId?'collection':'theme',plan});
  }
  return choices;
}
/** @param {OnViewItem} w */
function ovWorkWalk(w){
  const t=ovText,heading=t('Прогулка по мотивам работы','Walk inspired by this work');
  const status=ovStatus(w);
  const display=status==='ended'?t('Прошлый показ','Past display'):
    status==='snapshot'?t('На дату сверки','At last check'):
    status==='upcoming'?t('Будущий показ','Future display'):t('Место показа','Display venue');
  const top=`<section id="ow-work-starts" class="ow-origins" tabindex="-1" aria-labelledby="ow-work-heading">
    <h2 id="ow-work-heading" class="ov-caption">${heading}</h2>`;
  if(w.sale){
    // An address only starts a walk. Keep the two documents and dates separate.
    const gallery=w.show?.venueId,auction=w.sale.venueId;
    const starts=[gallery,auction].map((id,i)=>{
      if(!id||!ovNeighbours(id).length)return '';
      const v=ovVenue(id);
      const proof=i?w.sale?.venueUrl:w.show?.venueUrl;
      const year=i?w.sale?.date.slice(0,4):w.show?.from?.slice(0,4);
      const role=i?t('От места торгов','From the auction venue'):display;
      return `<div data-start-kind="${i?'sale':'show'}">
        <a class="ov-walk-link" href="#onview/plan/${id}~${w.id}">${role} · ${esc(ovCity(v.city))} →</a>
        <small>${esc(ovVenueName(v))}${year?' · '+year:''} · ${esc(t(...v.address))}
        ${proof?ovSource(proof,t('Источник','Source')):''}</small>
        ${ovWalkPreview(ovStart(id+'~'+w.id))}${ovExtendWalk(id,w.id)}</div>`;
    }).join('');
    const note=w.show&&!gallery?
      ovCity(w.show.city)+' · '+t('У места показа пока нет проверенного пешеходного маршрута.','No verified walking route starts at the display venue yet.'):
      !starts?t('Адрес старта по источникам не подтверждён.','The sources do not establish a starting address.'):'';
    const options=starts?'':`<details class="ow-themed"><summary>${t('Выбрать город и тематическую прогулку','Choose a city and a themed walk')}</summary>
      ${[...new Set(OV_VENUES.map(v=>v.city))].sort((a,b)=>ovCity(a).localeCompare(ovCity(b),L10N.lang)).map(city=>{
        const routes=OV_WALKS.filter(r=>ovVenue(r.stops[0]).city===city);
        return routes.length?`<details><summary>${esc(ovCity(city))} · ${routes.length}</summary>
          ${routes.map(r=>`<a class="ov-walk-link" href="#onview/plan/${r.routeId}~${w.id}">${esc(t(...r.title))} →</a>`).join('')}</details>`:'';
      }).join('')}</details>`;
    return `${top}
      <small>${note?esc(note)+' ':''}${t('Прогулка не подтверждает, что работа сейчас здесь.','The walk does not establish the work’s current location.')}</small>
      ${starts}${options}</section>`;
  }
  const owner=ovCollectionOwner(w.collection);
  const links=ovMuseumStarts(w).map(({key,kind,plan})=>{
    const theme=kind==='theme',show=kind==='show';
    const v=ovVenue(plan.stops[0]);
    const label=show?display:theme?t('Маршрут по теме','Themed walk'):t('Адрес собрания','Collection venue');
    const note=theme?t('Точка встречи выбрана по теме. Адрес работы в собрании не установлен.','This meeting point fits the theme. The collection record does not establish the work’s location.'):
      t(...v.address);
    const url=show&&w.show?w.show.url:w.collection.url;
    return `<div data-start-kind="${kind}">
      <a class="ov-walk-link" href="#onview/plan/${key}~${w.id}">${label} · ${esc(ovCity(v.city))} →</a>
      <small>${theme?esc(ovVenueName(owner))+' · ':''}${esc(note)} ${ovSource(url,t('Источник','Source'))}</small>
      ${ovWalkPreview(plan)}${theme?'':ovExtendWalk(key,w.id)}</div>`;
  });
  return `${top}<small>${t('Выберите место встречи. Уточните в музее, где сейчас работа и открыт ли зал.',
    'Choose a meeting point. Check the work’s current location and gallery access with the museum.')}</small>${links.join('')}</section>`;
}

/** @type {{plan?:OnViewPlan,invite:boolean,invalid:boolean}} */
const ovTrip={invite:false,invalid:false};
/** @param {string} path */
function ovWalkOpen(path){
  const [key,arg='',tail]=path.split('/');
  ovTrip.invite=key==='join';
  ovTrip.invalid=false;
  if(key==='plan'){
    const [start,subject='',extra]=arg.split('~');
    const plan=ovStart(arg);
    ovTrip.invalid=tail!==undefined||extra!==undefined||arg.endsWith('~')||subject!==plan.subject||!!start&&
      !OV_WALKS.some(r=>r.routeId===start)&&!(ovVenues.has(start)&&ovNeighbours(start).length>0);
    ovTrip.plan=ovTrip.invalid?ovStart(''):plan;
    return true;
  }
  ovTrip.plan=key==='walk'||ovTrip.invite?ovDecode(arg):undefined;
  if((key==='walk'||ovTrip.invite)&&(tail!==undefined||!ovTrip.plan||ovTrip.invite&&ovTrip.plan.copyId)){
    ovTrip.invalid=true;ovTrip.plan=ovStart('');ovTrip.invite=false;
  }
  return !!ovTrip.plan;
}
function ovWalkHash(){
  return 'onview/'+(ovTrip.invite?'join/':'walk/')+ovEncode(/** @type {OnViewPlan} */(ovTrip.plan));
}
// Opt-in, in memory only. A different invitation (even for the same game)
// starts empty. The host's editable plan and a guest link are separate.
/** @typedef {Map<string,string[]>} OvRound */
/** @type {{code:string,answers:OvRound}|undefined} */
let ovRound;
/** @param {OnViewPlan} plan @param {boolean} guest @param {boolean} [fresh] */
function ovRoundFor(plan,guest,fresh=false){
  if(!ovRound&&!fresh)return;
  const code=(guest?'join/':'walk/')+ovEncode(plan);
  if(fresh||ovRound?.code!==code)ovRound={code,answers:new Map()};
  return ovRound.answers;
}
/** @param {string} key @param {OvRound} [round] */
function ovPlayRead(key,round){
  return round?[...(round.get(key)||[])]:ovLocal(key);
}
/** @param {string} key @param {string[]} data @param {OvRound} [round] */
function ovPlayWrite(key,data,round){
  if(!round)return ovKeep(key,data);
  round.set(key,[...data]);
  return true;
}
/** @param {HTMLElement} el @param {OnViewPlan} plan */
function ovFinishRound(el,plan){
  const t=ovText,dialog=document.createElement('dialog');
  dialog.className='ow-change';
  dialog.setAttribute('aria-labelledby','ow-round-end');
  dialog.setAttribute('aria-describedby','ow-round-info');
  dialog.innerHTML=`<h2 id="ow-round-end">${t('Завершить партию?','End this round?')}</h2>
    <p id="ow-round-info">${t('Ответы этой компании исчезнут. На экране появится ваш личный дневник.',
      'This group’s answers will disappear. Your personal journal will be visible.')}</p>
    <form method="dialog" class="ow-actions"><button value="stay" autofocus>${t('Продолжить игру','Keep playing')}</button>
      <button value="end">${t('Открыть мой дневник','Open my journal')}</button></form>`;
  dialog.onclose=()=>{
    if(!dialog.isConnected)return;
    dialog.remove();
    if(dialog.returnValue!=='end')return;
    ovRound=undefined;
    ovWalkView(el,plan);
    $('[data-ow="journal"]',el).click();
    const journal=$('#ow-journal',el);
    journal.tabIndex=-1;focusEl(journal);scrollToEl(journal);
  };
  $('.ow',el).append(dialog);dialog.showModal();
}
// Read the latest state on every interaction, even if a storage event
// arrived while the meeting time was being edited in another control.
/** @param {string} key @param {OvRound} [round] */
const ovObservations=(key,round)=>new Set(ovPlayRead(key,round).filter(i=>['0','1','2'].includes(i)));
/** @param {string} key @param {string} i @param {boolean} on @param {OvRound} [round] */
function ovMark(key,i,on,round){
  const next=ovObservations(key,round);
  if(on)next.add(i);else next.delete(i);
  return ovPlayWrite(key,[...next],round);
}
/** @param {string} key */
function ovLocal(key){
  if(ovSession.has(key))return [...(ovSession.get(key)||[])];
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    return /** @type {string[]} */(Array.isArray(data)?data.filter(s=>typeof s==='string'):[]);
  }catch{return [];}
}
/** @param {string} key @param {string[]} data */
function ovKeep(key,data){
  try{localStorage.setItem(key,JSON.stringify(data));ovSession.delete(key);return true;}catch{ovSession.set(key,[...data]);return false;}
}
/** @param {OnViewPlan} p */
function ovWalkTitle(p){
  const route=OV_WALKS.find(r=>r.routeId===ovRouteId(p));
  return route?ovText(...route.title):ovCity(ovVenue(p.stops[0]).city)+' · '+ovText(...ovLens(p.lensId).name);
}
/** @param {number} metres */
function ovLength(metres){
  return metres<1000?Math.round(metres)+ovText(' м',' m'):(metres/1000).toLocaleString(ovText('ru-RU','en-GB'),{maximumFractionDigits:2})+ovText(' км',' km');
}
/** @param {number[]} leg */
function ovLeg(leg){return ovLength(leg[0])+' · '+leg[1]+ovText(' мин',' min');}
/** @param {OnViewPlan} p */
function ovLegs(p){return p.stops.slice(1).map((id,i)=>OV_FOOT[p.stops[i]][id]);}
/** @param {OnViewPlan} p */
function ovDistance(p){return ovLeg(ovLegs(p).reduce(([d,t],[m,n])=>[d+m,t+n],[0,0]));}
/** @param {OnViewPlan} p */
function ovTime(p){return p.when?ovDate(p.when.slice(0,10))+' · '+p.when.slice(11):ovText('Время согласуем в чате','Time to be agreed in chat');}
/** @param {OnViewPlan} p */
function ovWalkingURL(p){
  const venice=ovVenue(p.stops[0]).city==='Venice';
  const coords=p.stops.flatMap((id,i)=>{
    const v=ovVenue(id);
    const crossing=venice&&[id,p.stops[i-1]].sort().join('.')==='venice-accademia.venice-palazzo-grassi';
    return [...(crossing?['45.4316777,12.328942']:[]),v.lat+','+v.lon];
  });
  const middle=coords.slice(1,-1);
  return 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+coords[0]+
    '&destination='+coords[coords.length-1]+(middle.length?'&waypoints='+middle.join('%7C'):'')+(venice?'&avoid=ferries':'');
}
/** @param {OnViewPlan} p */
function ovTrailKey(p){
  const t=ovText;
  const legs=ovSections(p.stops);
  const key=legs.every(Boolean)?t('Путь по улицам · пунктир до здания','Street path · dotted line to venue'):
    legs.some(Boolean)?t('Сплошная линия по улицам. Штрихами соединены точки без трека.','Solid street paths. Dashed sections only connect stops.'):
    t('Схема остановок · без пути','Stops only · no street path');
  return `<div class="ow-row ow-key"><span>${key}</span>${ovSource('https://www.openstreetmap.org/copyright','OSRM · © OpenStreetMap')}</div>`;
}
/** @param {OnViewPlan} p */
function ovWalkMap(p){
  const t=ovText,first=ovVenue(p.stops[0]);
  const inset=ovInset(p.stops,first.venueId,new Set(p.stops),true);
  return `<div class="ow-chart">
    <div class="ow-row"><span>${esc(ovCity(first.city))}</span><span>${first.lat.toFixed(4)}° · ${first.lon.toFixed(4)}°</span></div>
    ${inset}
    ${ovTrailKey(p)}
    <div class="ow-meet"><span>01 · ${first.outdoorStop?t('Встреча снаружи','Meet outside'):t('Встреча у входа','Meet at the entrance')}</span>
      <h3>${esc(ovVenueName(first))}</h3>${ovSource('https://www.openstreetmap.org/?mlat='+first.lat+'&mlon='+first.lon+'#map=18/'+first.lat+'/'+first.lon,t(...first.address)+' →')}</div>
  </div>`;
}
// Keep one map and one route URL. Move the same nodes at the single-column
// breakpoint so keyboard order follows the visual order, without rerendering forms.
const ovWalkNarrow=typeof matchMedia==='function'?matchMedia('(max-width:800px)'):undefined;
function ovPlaceWalkMap(){
  const panel=document.querySelector('#v-onview .ow-layout');
  const chart=panel?.querySelector('.ow-chart'),enter=panel?.querySelector('.ol-enter');
  const stops=panel?.querySelector('section > .ow-lenses,section > ol'),ticket=panel?.querySelector('.ow-ticket');
  if(!chart||!enter||!stops||!ticket)return;
  const focused=document.activeElement;
  if(ovWalkNarrow?.matches)stops.before(enter,chart);
  else ticket.before(chart,enter);
  if(focused instanceof HTMLElement&&(focused===enter||chart.contains(focused)))focusEl(focused);
}
ovWalkNarrow?.addEventListener('change',ovPlaceWalkMap);
/** @param {OnViewPlan} p */
function ovWalkOrigin(p){
  const t=ovText,w=ovWorks.get(p.subject);
  if(!w?.sale)return '';
  if(w.sale.venueId===p.stops[0])return [t('Место торгов','Auction venue'),w.sale.house,ovCity(w.sale.city),t('Продажа ','Sale on ')+ovDate(w.sale.date)].join(' · ');
  const x=w.show;
  return x&&x.venueId===p.stops[0]?[t('Место показа','Display venue'),ovCity(x.city),x.permanent?t('Постоянная экспозиция','Permanent display'):t('Показ ','Exhibition dates ')+ovDates(x)].join(' · '):'';
}
/** @param {OnViewPlan} p */
function ovSubject(p){
  const e=ovEventIndex.get(p.subject),w=ovWorks.get(p.subject),t=ovText;
  const at=e&&p.when?ovWalkArrivals(p).find(row=>row.venueId===e.venueId)?.day:undefined;
  if(e)return `<p class="ow-subject"><a href="#onview/events/${e.id}">${esc(t(...e.title))} →</a> · ${ovPeriod(e)} · ${ovEventLabel(e)}
    ${ovEventStatus(e)==='ended'?t('Событие завершилось. Для прогулки остаются его тема и адрес.','This event has ended. Its theme and venue are the starting point for the walk.'):
      p.when&&!ovOnDay(e,at||p.when.slice(0,10))?t('На эту дату сеанс не подтверждён.','No session confirmed on this date.'):e.category==='exhibition'?ovOpeningCaveat():''}</p>`;
  const startRole=ovWalkOrigin(p);
  const otherCity=w&&![ovOrigin(w),ovDestination(w)].includes(ovVenue(p.stops[0]).city);
  if(w)return `<p class="ow-subject">${startRole?`<small>${esc(startRole)}</small>`:''}${otherCity?`<small>${ovTrip.invite?t('Тематическая прогулка в другом городе. Откройте копию для выбора города.','A themed walk in a different city. Open an editable copy to choose a city.'):t('Тематическая прогулка в другом городе.','A themed walk in a different city.')}</small>`:''}<a href="#onview/${w.id}">${esc(ovArtist(w))} · ${esc(ovTitle(w))} →</a> · ${w.sale&&w.show?esc(ovCity(w.show.city))+' · ':''}${ovBadge(w)}
    <small>${t('Работа задаёт тему. Маршрут не гарантирует её присутствия в зале.','A theme for the walk. A stop does not guarantee the work is on view.')}</small></p>`;
  return '';
}
/** A later advertised performance is still an open choice.
 * @param {OvArrival} row @param {OvVisitBound|undefined} bound */
function ovWaitShiftsSession(row,bound){
  return !!bound?.limit&&!!row.starts&&row.starts.length>1&&row.status!=='after-start'&&
    row.starts.find(at=>at>=row.time)!==bound.limit;
}
/** @param {OvArrival} row @param {OvVisitBound} [bound] */
function ovArrivalLabel(row,bound){
  const t=ovText,h=row.hours;
  if(row.starts&&ovWaitShiftsSession(row,bound))return t('Сеансы ','Performances ')+row.starts.join(' / ');
  if(row.agreed){
    const chosen=t('Выбрано ','Selected ')+row.agreed;
    return chosen+(row.status==='after-start'?t(' · После начала',' · Already started'):
      row.status==='at-start'?t(' · Запаса нет',' · No margin'):'');
  }
  switch(row.status){
    case 'before-open':return t('Открытие в ','Opens at ')+h?.open;
    case 'within-hours':return h?.lastEntry?t('Последний вход в ','Last entry at ')+h.lastEntry:t('Закрытие в ','Closes at ')+h?.close;
    case 'at-last-entry':return t('Время последнего входа. Запаса нет.','Right at last entry. No margin.');
    case 'after-last-entry':return t('Позже последнего входа в ','After last entry at ')+h?.lastEntry;
    case 'at-close':return t('Время закрытия','At closing time');
    case 'after-close':return t('После закрытия в ','After closing at ')+h?.close;
    case 'venue-closed':return row.note?t(...row.note):t('Нет обычного входа','No general admission');
    case 'event-closed':return t('Выставка закрыта','Exhibition closed');
    case 'unconfirmed':return t('Программа на эту дату не подтверждена','Programme unconfirmed for this date');
    case 'before-start':{
      const next=row.starts?.find(at=>at>row.time);
      return (row.starts?.length===1?t('Начало в ','Starts at '):t('Ближайший сеанс в ','Next performance at '))+next;
    }
    case 'at-start':return t('К началу в ','Starts at ')+row.time+t('. Запаса нет.','. No margin.');
    case 'after-start':return t('После начала в ','Already started at ')+row.starts?.at(-1);
    case 'special':return row.note?t(...row.note):t('Сверьте начало сеанса','Check the session time');
    case 'outdoor':return t('На улице','Outdoors');
    default:return t('Уточните часы работы','Check opening hours');
  }
}
/** @param {{day:string,time:string}} row @param {string} day */
const ovArrivalClock=(row,day)=>(row.day!==day?ovDate(row.day)+' · ':'')+row.time;
/** Keep time on foot and the earliest possible time after waiting distinct.
 * The recorded event date stays fixed even if the walk crosses midnight.
 * @param {OvVisitBound} bound @param {OvArrival[]} rows */
function ovWaitText(bound,rows){
  const t=ovText,origin=rows[bound.from],dest=rows[bound.index];
  const next=bound.day!==origin.day?ovDate(bound.day)+' · ':'';
  const time=next+bound.time;
  const prefix=bound.finish?
    t('Если остаться до конца сеанса ','If you stay for the full session ')+bound.finish.start+'–'+(bound.finish.day?ovDate(bound.finish.day)+' · ':'')+bound.since+
      t(' в точке ',' at stop ')+'0'+(bound.from+1)+t(', здесь не раньше ',', here no earlier than ')+time:
    t('Если дождаться ','Waiting until ')+bound.since+t(' в точке ',' at stop ')+
    '0'+(bound.from+1)+t(', здесь не раньше ',', here no earlier than ')+time;
  const limit=bound.limit?(bound.day!==dest.day?ovDate(dest.day)+' · ':'')+bound.limit:'';
  const issue=bound.status==='after-start'?t('Позже начала в','After the start'):
    bound.status==='after-close'?t('После закрытия в','After closing at'):
    bound.status==='after-last-entry'?t('После последнего входа в','After last entry at'):
    bound.status==='at-start'||bound.status==='at-close'||bound.status==='at-last-entry'?t('Без запаса','No margin'):
    bound.status==='before-start'&&dest.starts&&dest.starts.length>1?t('Следующий сеанс в','Next performance at'):'';
  return prefix+(issue?' · '+issue+' '+limit:'');
}
/** @param {OvVisitBound|undefined} bound @param {OvArrival[]} rows */
function ovWaitLine(bound,rows){
  if(!bound)return '';
  const url=bound.finish?.url||rows[bound.from].url;
  return `<small class="ow-bound" data-bound="${bound.status}">${esc(ovWaitText(bound,rows))}
    ${url?ovSource(url,ovText('Время в точке ','Time at stop ')+'0'+(bound.from+1)+' →'):''}</small>`;
}
/** @param {number} index @param {OvArrival[]} rows @param {OvVisitBound[]} bounds @param {boolean} [field] */
function ovDepartureLine(index,rows,bounds,field=false){
  const transfer=ovDeparture(index,rows,bounds);
  const dest=rows[index];
  if(!transfer||!dest.url)return '';
  const {leave,minutes,start,unknownEnd,clockChange}=transfer;
  const t=ovText,showDate=leave.day!==dest.day||dest.day!==rows[0].day;
  return `<div class="ow-leave" data-leave-to="${dest.venueId}" role="group" aria-label="${t('Переход к сеансу без запаса','Walk to the next start with no margin')}">
    ${field?`<strong>${ovSource(dest.url,ovVenueName(ovVenue(dest.venueId))+' →')}</strong>`:''}
    <div>${t('Выход из точки ','Leave stop ')}0${index} <time datetime="${leave.day}T${leave.time}">${leave.time}</time>${showDate?ovDate(leave.day):''}</div>
    <span aria-hidden="true">→</span>
    <div>${t('Начало в точке ','Start at stop ')}0${index+1} <time datetime="${dest.day}T${start}">${start}</time>${showDate?ovDate(dest.day):''}</div>
    <small>${minutes} ${t('мин пешком · ровно к началу, без запаса.','min on foot · right at the start, with no margin.')}
      ${clockChange?t('В пути переводят часы.','Clocks change during this walk.'):''}
      ${unknownEnd?t('Для одной из предыдущих программ время окончания не указано.','An earlier programme has no listed end time.'):''}
      ${t('Учтите время на посещение и вход.','Allow extra time for visits and entry.')}</small>
  </div>`;
}
/** @param {OnViewPlan} plan @param {OvArrival[]} rows */
function ovArrivalPanel(plan,rows){
  if(!rows.length)return '';
  const bounds=ovVisitBounds(plan,rows);
  const departures=rows.map((_,i)=>ovDepartureLine(i,rows,bounds));
  const t=ovText,risk=rows.some(ovEntryRisk)||bounds.some(ovEntryRisk);
  const shift=bounds.some(b=>ovWaitShiftsSession(rows[b.index],b));
  const title=risk?t('Проверьте время входа','Check admission times'):shift?
    t('Сверьте сеанс после ожидания','Check the performance after waiting'):departures.some(Boolean)?
    t('Во сколько выйти к следующему сеансу','When to leave for the next session'):t('Время у каждой остановки','Arrival times');
  const last=rows[rows.length-1];
  const bound=bounds.find(b=>b.index===rows.length-1);
  const later=bound&&ovArrivalClock(bound,rows[0].day);
  const after=bound?.finish?t('Если остаться до конца сеанса','If you stay for the full session'):t('С учётом ожидания','With the wait');
  return `<details class="ow-arrivals"${risk||shift?' open':''}>
    <summary>${title}
      <span>${t('Только пешком','Walking only')} · ${rows[0].time} → ${ovArrivalClock(last,rows[0].day)}</span>
      ${later?`<span class="ow-later">${after} · ${t('у последней точки не раньше ','at the final stop no earlier than ')}${later}</span>`:''}</summary>
    <p>${t('От встречи до каждого адреса только пешком. Добавьте время на залы, ожидание и очереди.','Walking from the meeting point only. Allow additional time for visits, waits and queues.')}</p>
    ${rows.map((row,i)=>`<div class="ow-arrival" data-arrival="${row.status}"${ovEntryRisk(row)||bounds.some(b=>b.index===i&&ovEntryRisk(b))?' data-risk':''}>
      <time datetime="${row.day}T${row.time}">${row.time}</time>
      <div>${row.day!==rows[0].day?`<small>${ovDate(row.day)}</small>`:''}0${i+1} · ${esc(ovVenueName(ovVenue(row.venueId)))}
        <small>${row.url?ovSource(row.url,ovArrivalLabel(row,bounds.find(b=>b.index===i))+' →'):esc(ovArrivalLabel(row))}</small>${ovWaitLine(bounds.find(b=>b.index===i),rows)}</div>
    </div>${departures[i]}`).join('')}
  </details>`;
}
/** @param {OnViewPlan} p */
function ovPlanNotices(p){
  if(!p.when)return [];
  const rows=ovWalkArrivals(p);
  const bounds=ovVisitBounds(p,rows);
  const notes=rows.flatMap((row,i)=>{
    const bound=bounds.find(b=>b.index===i);
    const v=ovVenue(row.venueId);
    const note=ovVisitNotice(v,row.day,ovStopProgramme(p,v.venueId));
    const alert=ovEntryRisk(row)||row.status==='before-open';
    const overnight=row.day!==p.when.slice(0,10);
    if(!note&&!alert&&!overnight&&!row.starts&&!bound)return [];
    const text=[ovVenueName(v),ovArrivalClock(row,p.when.slice(0,10)),note?.text];
    if(!note||row.starts||alert&&row.status!=='venue-closed'&&row.status!=='event-closed')text.push(ovArrivalLabel(row,bound));
    if(bound)text.push(ovWaitText(bound,rows));
    return [text.filter(Boolean).join(' · ')];
  });
  if(notes.length)notes.unshift(ovText('Расчёт по времени ходьбы, без посещений и очередей.','Walking estimates exclude visits and queues.'));
  return notes;
}
/** @param {OnViewPlan} p */
function ovProgramLines(p){
  const t=ovText,work=ovWorks.get(p.subject);
  const lines=work?[t('Тема прогулки, без гарантии показа','Walk theme, display not guaranteed')+' · '+ovArtist(work)+' · '+ovTitle(work)]:[];
  const arrivals=ovWalkArrivals(p);
  const origin=ovWalkOrigin(p);
  if(origin)lines.push(origin);
  let checkTickets=false;
  const programme=p.stops.flatMap((id,i)=>{
    const e=ovStopProgramme(p,id);
    if(!e)return [];
    const label=ovProvisional(e)?t(' · Предварительный список',' · Provisional checklist'):
      e.bySchedule||p.when&&!ovOnDay(e,arrivals[i]?.day||p.when.slice(0,10))?t(' · Сеанс не подтверждён',' · Session unconfirmed'):'';
    const at=arrivals[i]?.day;
    const times=at&&e.starts?.[at];
    const picked=arrivals[i]?.agreed;
    const period=times?ovDate(at)+' · '+(picked?t('Выбрано ','Selected ')+ovSlotText(e,at,picked):times.map(time=>ovSlotText(e,at,time)).join(' / ')):ovPeriod(e);
    const listing='0'+(i+1)+' · '+ovVenueName(ovVenue(id))+' · '+t(...e.title)+' · '+period;
    if(ovEventStatus(e)==='ended')return [listing+t(' · Прошедшее событие, тема прогулки',' · Past event, walk theme')];
    checkTickets=true;
    const entry=e.entrance&&(!at||ovOnDay(e,at))?' · '+t(...e.entrance):'';
    const access=ovAccessText(e,at);
    return [listing+label+entry+(access?' · '+access:'')];
  });
  lines.push(...programme);
  if(checkTickets)lines.push(t('Уточните сеансы и билеты у организаторов.','Check times and tickets with each organiser.'));
  return lines;
}
/** Equivalent invitations have the same meeting identity regardless of
 * whether the first programme came from an event card or the editor.
 * Keep the legacy single-event UID when there is no artwork theme.
 * @param {OnViewPlan} p */
function ovMeetingProgramme(p){
  const work=ovWorks.has(p.subject)?p.subject:'';
  const events=p.stops.map(id=>ovStopProgramme(p,id)?.id).filter(Boolean);
  const legacy=!work&&events.length===1?events[0]||'':work+(events.length?'~p1:'+events.join('.'):'');
  return legacy+ovSessionCode(p);
}
/** @param {OnViewPlan} p */
function ovInviteText(p){
  const v=ovVenue(p.stops[0]),t=ovText;
  const link=location.origin+location.pathname+'#onview/join/'+ovEncode({...p,copyId:undefined});
  return {title:'ON VIEW · '+ovWalkTitle(p),text:[...ovProgramLines(p),ovCity(v.city)+' · '+ovTime(p)+(p.when?' · '+OV_TIME_ZONES[v.city]:''),t(...v.address),p.stops.map(id=>ovVenueName(ovVenue(id))).join(' → '),...p.stops.map(ovVenue).flatMap(x=>x.outdoorStop?[ovVenueName(x)+' · '+t(...x.outdoorStop)]:[]),
    ...ovPlanNotices(p),ovDistance(p)+' · '+t('до ','up to ')+p.capacity+t(' человек',' people'),t('Подтверди участие ответом в чат.','Reply in the chat to confirm.')].filter(Boolean).join('\n'),url:link};
}
// A return from City Lens or a work record decodes a fresh plan object.
// Keep just the prompt index for the last 24 invitations edited in this tab.
// No storage, URL field or host state. Just joining forgets the offer.
/** @type {Map<string,number>} */
const ovVolunteer=new Map();
/** @param {OnViewPlan} p */
const ovOfferChoice=p=>ovVolunteer.get('join/'+ovEncode(p));
/** @param {OnViewPlan} p @param {number} choice */
function ovChooseOffer(p,choice){
  const key='join/'+ovEncode(p);
  ovVolunteer.delete(key);
  if(!Number.isInteger(choice)||choice<0||choice>2||p.copyId)return;
  ovVolunteer.set(key,choice);
  if(ovVolunteer.size>24)ovVolunteer.delete([...ovVolunteer.keys()][0]);
}
/** @param {OnViewPlan} p @param {number} i */
function ovLeadLabel(p,i){
  const v=ovVenue(p.stops[ovTaskSlots(p.stops.length)[i]]);
  return '0'+(i+1)+' · '+ovVenueName(v);
}
// Chat apps can omit both the link title and preview. Keep the public
// meeting recognisable in the text. A decline never includes a role offer.
/** @param {OnViewPlan} p @param {boolean} [decline] */
function ovReplyText(p,decline=false){
  const i=decline?undefined:ovOfferChoice(p),lens=ovLens(p.lensId),t=ovText;
  const route=p.stops.map(id=>ovVenueName(ovVenue(id))).join(' → ');
  const work=ovWorks.get(p.subject),chosen=ovSessions(p);
  const programme=p.stops.flatMap(id=>{
    const e=ovStopProgramme(p,id);
    if(!e)return [];
    const slot=chosen.find(s=>s.e.id===e.id);
    const archive=ovEventStatus(e)==='ended'?t('Архив · ','Past event · '):'';
    return [archive+t(...e.title)+(slot?' · '+ovDate(slot.day)+' · '+ovSlotText(e,slot.day,slot.at):'')];
  });
  return [decline?t('Спасибо за приглашение! Не смогу прийти. Если место за мной, освободи его, пожалуйста.',
      'Thanks for inviting me! I can’t make it. If you’re holding a spot for me, please release it.'):
      t('Я иду! Подтверди, пожалуйста, моё место.','I’m in! Please confirm my spot.'),
    [ovTime(p),ovCity(ovVenue(p.stops[0]).city),route].join(' · '),
    work?t('Тема · ','Theme · ')+ovTitle(work):'',
    programme.length?t('В плане · ','In the plan · ')+programme.join(' / '):'',
    i===undefined?'':t('Могу провести наблюдение ','I can lead observation ')+
      ovLeadLabel(p,i)+' · '+t(...lens.name)+'\n'+t(...lens.prompts[i])].filter(Boolean).join('\n');
}
/** @param {OnViewPlan} p */
function ovOffer(p){
  const t=ovText;
  const choice=ovOfferChoice(p)??-1;
  const prompts=ovLens(p.lensId).prompts;
  return `<details class="ow-offer ow-roles"${choice>=0?' open':''}>
    <summary>${t('Могу провести задание','Offer to lead an observation')}</summary>
    <fieldset><legend>${t('Предложение попадёт только в ответ «Я иду». Для сброса черновика в этой вкладке выберите «Просто приду».','Only a “Count me in” reply includes your offer. Select “Just joining” to clear the draft in this tab.')}</legend>
    ${[-1,0,1,2].map(i=>`<label><input type="radio" name="ow-lead" value="${i}"${i===choice?' checked':''}>
      <span>${i<0?t('Просто приду','Just joining'):esc(ovLeadLabel(p,i))+`<small>${esc(t(...prompts[i]))}</small>`}</span>
    </label>`).join('')}</fieldset>
  </details>`;
}
// A copy fallback is also a draft. Changing the offer invalidates it.
/** @param {HTMLElement} root */
function ovResetReply(root){
  const field=/** @type {HTMLTextAreaElement} */($('.ow-ticket textarea',root));
  field.value='';field.hidden=true;
  $('.ow-notice',root).textContent='';
}
/** @param {ShareData} data @param {HTMLElement} root @param {()=>boolean} [current] */
async function ovSend(data,root,current=()=>true){
  const say=$('.ow-notice',root);
  if(navigator.share){
    try{await navigator.share(data);return;}catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
  }
  if(!say.isConnected||!current())return;
  const text=[data.title,data.text,data.url].filter(Boolean).join('\n');
  try{
    await navigator.clipboard.writeText(text);
    if(!say.isConnected||!current())return;
    say.textContent=ovText('Текст и ссылка скопированы.','Text and link copied.');
  }catch{
    if(!say.isConnected||!current())return;
    const field=/** @type {HTMLTextAreaElement} */($('.ow-ticket textarea',root));
    field.value=text;field.hidden=false;field.select();
    say.textContent=ovText('Скопируйте выделенный текст.','Copy the selected text.');
  }
}

// A bookmark can change in another tab during an edit. Replace just the
// navigation panel so a date field, invitation or open quiz retains focus.
/** @param {HTMLElement} panel @param {OnViewPlan} p */
function ovShowBookmark(panel,p){
  if(ovRound)return;
  const t=ovText,stops=p.stops,resume=ovBookmark(p,ovTrip.invite);
  const old=panel.querySelector(':focus');
  const selector=old?.matches('.ow-continue')?'.ow-continue':old?.matches('.ow-restart')?'.ow-restart':'button';
  if(panel.dataset.index===String(resume))return;
  panel.dataset.index=String(resume);
  panel.innerHTML=resume?`<nav class="ow-resume" aria-label="${t('Последний выбор в визире','Last choice in City Lens')}">
      <a class="ow-continue" href="${ovFieldLink(p,resume)}"><small>City Lens · ${t('Продолжить с точки ','Continue from stop ')}${resume+1} / ${stops.length}</small>
      ${esc(ovVenueName(ovVenue(stops[resume])))} →</a>
      <a class="ow-restart" href="${ovFieldLink(p)}">${t('С места встречи','From the meeting point')}</a>
      <button type="button" data-bookmark-remove>${t('Забыть выбор','Forget stop')}</button>
      <small>${t('Выбрано на этом устройстве. Закладка хранится до семи дней.','Selected on this device. Bookmarks last up to seven days.')}</small></nav>`:'';
  const remove=$('[data-bookmark-remove]',panel);
  if(remove)remove.onclick=()=>{
    ovBookmark(p,ovTrip.invite,0);ovShowBookmark(panel,p);
  };
  if(old)focusEl($(selector,panel)||$('[data-ow="meet"]'));
}

/** Offer a separate meeting only for a documented closure. Keep the civil
 * time, route and every selected exhibition. Never rebook timed activities.
 * @param {OnViewPlan} p @param {OvArrival[]} [rows] @param {Date} [now] */
function ovOtherDay(p,rows=ovWalkArrivals(p),now=new Date()){
  if(!p.when||p.sessionChoice||rows.length!==p.stops.length||
    !rows.some(r=>r.status==='venue-closed'||r.status==='event-closed')||
    rows.some(r=>r.status==='unknown'||r.status==='unconfirmed')||
    p.subject&&!ovEventIndex.has(p.subject)||ovMeetingIssue(p,now))return;
  const events=p.stops.map(id=>ovStopProgramme(p,id));
  const limits=[];
  for(const [i,id] of p.stops.entries()){
    const venue=ovVenue(id),c=venue.calendar,e=events[i];
    if(venue.outdoorStop||!c?.url||!c.hours?.length)return;
    limits.push(c.through);
    if(!e)continue;
    if(e.category!=='exhibition'||e.bySchedule||e.starts||e.sessionDates||e.from===e.to||
      ovProvisional(e)||e.calendar?.hours)return;
    limits.push(e.to);
    if(e.calendar)limits.push(e.calendar.through);
  }
  // Count calendar days, then resolve each local meeting afresh across DST.
  const city=ovVenue(p.stops[0]).city,until=Date.parse(limits.sort()[0]+'T00:00:00Z');
  const midnight=Date.parse(p.when.slice(0,10)+'T00:00:00Z');
  for(let n=midnight+86400000;n<=until;n+=86400000){
    const when=new Date(n).toISOString().slice(0,10)+p.when.slice(10);
    const option={...p,when};
    const next=ovWalkArrivals(option);
    if(next.length!==p.stops.length||!next.every((row,i)=>{
      const e=events[i];
      return row.status==='within-hours'&&row.hours&&row.url&&
        (!e||ovOnDay(e,row.day)&&(!e.calendar||row.day>=e.calendar.checked&&row.day<=e.calendar.through))&&
        ovInstants(city,row.day+'T'+row.time).length===1;
    }))continue;
    return {option,rows:next};
  }
}

/** @param {NonNullable<ReturnType<typeof ovOtherDay>>} result */
function ovOtherDayPanel(result){
  const t=ovText,{option,rows}=result;
  const weekday=new Intl.DateTimeFormat(t('ru-RU','en-GB'),{weekday:'long',timeZone:'UTC'})
    .format(new Date(rows[0].day+'T12:00:00Z'));
  return `<details class="ow-other-day">
    <summary>${t('Сверить другой день','Check another day')}
      <time datetime="${option.when}">${weekday} · ${esc(ovTime(option))}</time></summary>
    <p>${t('По часам площадок это ближайший вариант с тем же временем встречи. Расчёт учитывает только ходьбу. Проверьте билеты и оставьте время на посещение.',
      'This is the next date that fits the published hours at the same meeting time. Estimates cover walking only. Check tickets and allow time for visits.')}</p>
    ${rows.map(row=>{
      const event=ovStopProgramme(option,row.venueId),hours=row.hours;
      if(!hours||!row.url)return '';
      const entry=hours.lastEntry?t(' · Последний вход ',' · Last entry ')+hours.lastEntry:'';
      return `<div><time datetime="${row.day}T${row.time}">${ovArrivalClock(row,rows[0].day)}</time>
        <strong>${esc(ovVenueName(ovVenue(row.venueId)))}</strong>
        ${ovSource(row.url,t('Часы ','Hours ')+hours.open+'–'+hours.close+entry+' →')}
        ${event?ovSource(event.url,t(...event.title)+' →')+ovProgrammeTerms(event,false,row.day):''}</div>`;
    }).join('')}
    <button id="ow-other-day" data-ow="other-day" aria-haspopup="dialog">${t('Сравнить даты','Compare dates')}</button>
  </details>`;
}

/** A local headcount applies to one time, route, copy and programme.
 * Preserve existing storage keys, including those made before p1.
 * @param {OnViewPlan} p */
const ovMeetingKey=p=>[p.stops.join('.'),p.when,p.subject].join('~')+(p.copyId?'~'+p.copyId:'')+ovProgramCode(p)+ovSessionCode(p);
// Attendance is independent of lens and capacity. Leading an observation
// applies to exactly this local meeting and lens, never to a shared link.
/** @param {OnViewPlan} p */
const ovAttendanceKey=p=>ovWalkKey+'.group.'+ovMeetingKey(p);
/** @param {OnViewPlan} p */
const ovLeadKey=p=>ovWalkKey+'.leads.'+ovMeetingKey(p)+'.'+p.lensId;
/** @param {OnViewPlan} p */
function ovHostLeads(p){
  const t=ovText,lens=ovLens(p.lensId);
  return `<details class="ow-host-leads ow-roles">
    <summary>${t('Ведущие заданий','Observation leaders')} · <span role="status"></span></summary>
    <fieldset><legend>${esc(t(...lens.name))} · ${t('Отметьте задания, у которых уже есть ведущий из чата. Отметки видны только в этом браузере. Участие и прогресс считаются отдельно.',
      'Tick the prompts someone offered to lead in chat. Marks stay in this browser. Attendance and progress are separate.')}</legend>
    ${lens.prompts.map((prompt,i)=>`<label><input type="checkbox" data-ow-led="${i}">
      <span>${t('Есть ведущий','Leader agreed')} · ${esc(ovLeadLabel(p,i))}<small>${esc(t(...prompt))}</small></span>
    </label>`).join('')}</fieldset>
    <small class="ow-lead-note" role="status"></small>
  </details>`;
}
/** @param {HTMLElement} el @param {OnViewPlan} p */
function ovRefreshLeads(el,p){
  const box=$('.ow-host-leads',el);
  if(!box)return;
  const key=ovLeadKey(p),marks=ovObservations(key);
  $$('[data-ow-led]',box).forEach(input=>{
    if(input instanceof HTMLInputElement)input.checked=marks.has(input.dataset.owLed||'');
  });
  $('summary span',box).textContent=marks.size+' / 3';
  $('.ow-lead-note',box).textContent=ovSession.has(key)?
    ovText('Хранилище недоступно. Отметки останутся в этой вкладке до перезагрузки.','Storage unavailable. Marks last in this tab until reload.'):'';
  const tip=$('#ow-lens-note',el),picker=$('.ow-lenses[role=group]',el);
  tip.hidden=!(Number(ovLocal(ovAttendanceKey(p))[0])>1||OV_LENSES.some(l=>ovObservations(ovLeadKey({...p,lensId:l.lensId})).size));
  if(tip.hidden)picker.removeAttribute('aria-describedby');
  else picker.setAttribute('aria-describedby',tip.id);
}
/** Show only the fields that changed. Nothing about answers or attendance
 * goes in the new link, and an old invitation must keep working as sent.
 * @param {HTMLElement} el @param {OnViewPlan} before @param {OnViewPlan} after
 * @param {number} count @param {string} focus */
function ovMeetingChange(el,before,after,count,focus){
  const t=ovText,dialog=document.createElement('dialog');
  dialog.className='ow-change';
  dialog.setAttribute('aria-labelledby','ow-change-title');
  dialog.setAttribute('aria-describedby','ow-change-note');
  /** @param {OnViewPlan} v */
  const programme=v=>v.stops.flatMap(id=>{
    const a=ovStopProgramme(v,id);
    if(!a)return [];
    const other=v===before?after:before;
    const value=v.sessionChoice?.[a.id];
    const same=a.id===ovStopProgramme(other,id)?.id;
    if(same&&value===other.sessionChoice?.[a.id])return [];
    return [t(...a.title)+(value?' · '+ovDate(value.slice(0,10))+' · '+value.slice(11):
      same?t(' · Без выбора',' · No preference'):'')];
  }).join(' · ');
  /** @param {OnViewPlan} v */
  const route=v=>v.stops.flatMap((id,i)=>
    id===(v===before?after:before).stops[i]?[]:[String(i+1)+' · '+ovVenueName(ovVenue(id))]).join(' → ');
  const updates=[[ovTime(before),ovTime(after)],[route(before),route(after)],[programme(before),programme(after)]]
    .filter(([a,b])=>a!==b);
  const empty='—';
  const otherDay=focus==='#ow-other-day';
  dialog.innerHTML=`<h2 id="ow-change-title">${otherDay?t('Назначить отдельную встречу?','Plan a separate meeting?'):t('У друзей прежний план','Your friends have the previous plan')}</h2>
    <p id="ow-change-note">${t('Подтвердили участие','Confirmed')} · ${count} / ${before.capacity}.
      ${t('Для новой встречи согласуйте изменения в чате. Ответы останутся у прежней встречи.',
      'Check the changes with friends in the chat. Replies stay with the original meeting.')}</p>
    <div class="ow-diff" tabindex="0" role="region" aria-label="${t('Изменения встречи','Meeting changes')}">
    ${updates.map(([a,b])=>`<div><small>${t('Было','Original')}</small>${esc(a||empty)}
      <small>${t('Предложение','Proposed')}</small>${esc(b||empty)}</div>`).join('')}</div>
    <div class="ow-actions"><button autofocus data-keep>${t('Оставить прежний план','Keep previous plan')}</button>
      <button data-fork>${t('Создать новую встречу','Start a new meeting')} · 1 / ${after.capacity}</button></div>`;
  $('.ow',el).append(dialog);
  dialog.onclose=()=>{
    if(!dialog.isConnected)return;
    dialog.remove();
    if(dialog.returnValue==='new'){
      const next=ovEncode({...after,copyId:ovCopyId()});
      const taste=ovMatchDrafts.get(ovEncode(before));
      if(taste&&(otherDay||focus==='#ow-when'))ovRememberMatch(next,taste);
      location.hash='onview/walk/'+next;
    }else{
      if(ovPendingWalk)ovWalkView(el,before);
      if(otherDay)$(focus,el)?.closest('details')?.setAttribute('open','');
      focusEl(focus&&$(focus,el)||$('#ow-start',el)||$('[data-ow="save"]',el));
    }
  };
  $('[data-keep]',dialog).onclick=()=>dialog.close();
  $('[data-fork]',dialog).onclick=()=>dialog.close('new');
  dialog.showModal();
}
/** @param {HTMLElement} el @param {OnViewPlan} p */
function ovWalkView(el,p){
  ovPendingWalk=false;
  const t=ovText,code=ovEncode(p),join=ovTrip.invite;
  const stops=p.stops,first=ovVenue(stops[0]),city=first.city,lens=ovLens(p.lensId);
  const entry=join?'join/'+code:code;
  const previous=join?undefined:ovMatchDrafts.get(code);
  /** @type {OvMatchDraft} */
  const ovTaste=previous?{...previous,choices:{...previous.choices}}:{first:'art',second:'books',open:false,friends:false,pinned:true,budget:ovBudget,offset:0,choices:{}};
  const clone=join?ovEncode({...p,copyId:ovCopyId()}):'';
  const currentList=()=>ovLocal(ovWalkKey).filter(s=>ovDecode(s.replace(/^join\//,'')));
  const round=ovRoundFor(p,join);
  const saved=round?[]:currentList(),isSaved=saved.includes(entry);
  const progressKey=ovTaskKey(stops,p.lensId);
  const guide=ovQuizGuide(stops),core=guide?.source,quiz=guide?.quiz;
  const quizKey=ovWalkKey+'.quiz.'+core?.routeId;
  const done=ovObservations(progressKey,round);
  const legs=ovLegs(p),last=stops[stops.length-1];
  const list=ovNeighbours(last).filter(id=>!stops.includes(id));
  const available=[...new Set(OV_VENUES.map(v=>v.city))];
  const options=OV_VENUES.filter(v=>v.city===city);
  const day=ovDays.get(city)||NOW;
  const timeIssue=ovMeetingIssue(p),arrivals=ovWalkArrivals(p);
  const another=join||round?undefined:ovOtherDay(p,arrivals);
  const slotsKey=ovAttendanceKey(p);
  const latestCount=()=>Math.max(1,Math.min(10,Math.trunc(Number(ovLocal(slotsKey)[0]))||1));
  const confirmed=latestCount();
  // Ignore a delayed copy fallback once a different reply has been requested.
  let replyAttempt=0;
  /** @param {string} action @param {string} label @param {string} [attrs] */
  const btn=(action,label,attrs='')=>`<button data-ow="${action}" ${attrs}>${label}</button>`;
  const ticketActions=[
    !round&&btn('save',isSaved?t('Убрать из моих','Unsave'):join?t('Сохранить встречу','Save meeting'):t('Сохранить','Save')),
    !join&&btn('share',t('Пригласить друзей','Invite friends'),'class="ow-primary"'+(timeIssue||confirmed>=p.capacity?' disabled':'')),
    !join&&btn('postcard',t('Открытка · QR','Postcard · QR'),'aria-expanded="false" aria-controls="ow-postcard"'+(timeIssue||confirmed>=p.capacity?' disabled':'')),
    p.when&&!timeIssue&&btn('ical',t('В календарь · .ics','Add to calendar · .ics'))
  ].filter(Boolean).join('');
  /** @param {string} id @param {string} label @param {string} selected */
  const opt=(id,label,selected)=>`<option value="${id}"${id===selected?' selected':''}>${esc(label)}</option>`;
  // An event can be the subject or belong to any of the chosen stops.
  // Keep this choice local to the matching panel, never the guest URL.
  const fixedEvents=stops.flatMap(id=>{
    const e=ovStopProgramme(p,id);
    return e?[e]:[];
  });
  const keep=ovTaste.keep??(ovEventIndex.has(p.subject)?p.subject:'');
  const title=ovWalkTitle(p);
  const visit=p.when.slice(0,10)||day;
  const programme=OV_EVENTS.filter(e=>ovVenue(e.venueId).city===city&&ovOnDay(e,visit));
  const onRoute=stops.flatMap((id,i)=>ovVisitOptions(id,arrivals[i]?.day||visit));
  /** @param {string} id */
  function stopChoice(id){
    const selected=ovStopProgramme(p,id);
    const stopDay=arrivals[stops.indexOf(id)]?.day||visit;
    const candidates=ovVisitOptions(id,stopDay);
    if(!selected&&(join||!candidates.length))return '';
    const menu=selected&&!candidates.includes(selected)?[selected,...candidates]:candidates;
    const row=arrivals[stops.indexOf(id)];
    const times=selected&&row?.starts&&selected.starts?.[stopDay];
    const group='ow-time-'+id;
    const sessions=selected&&times&&times.length>1?join?
      row.agreed?`<strong class="ow-agreed">${t('Выбрано ','Selected ')}${ovSlotText(selected,stopDay,row.agreed)} · ${esc(ovDate(stopDay))}</strong>`:'':
      `<fieldset class="ow-sessions"><legend>${t('Сеанс','Performance')} · ${esc(ovDate(stopDay))}</legend>
        <div>${['',...times].map((time,i)=>`<label><input type="radio" name="${group}" id="${group}-${i}"
          data-session-at="${id}" value="${time}"${time===(row.agreed||'')?' checked':''}>
          <span>${time?ovSlotText(selected,stopDay,time):t('Без выбора','No preference')}</span></label>`).join('')}</div></fieldset>`:'';
    const accessDay=row?.day;
    const selectedTerms=selected&&ovProgrammeTerms(selected,true,accessDay);
    const entry=selected?`<div class="ow-selected" data-selected-event="${selected.id}">
      <a href="#onview/events/${selected.id}">${esc(t(...selected.title))} →</a>
      <small>${esc(times?ovDate(stopDay)+' · '+times.map(at=>ovSlotText(selected,stopDay,at)).join(' / '):ovPeriod(selected))} · ${ovProgrammeSource(ovWalkDocument(p,selected),t('Организатор →','Organiser →'))}</small>
      ${selectedTerms?`<div id="ow-access-${id}">${selectedTerms}</div>`:''}${ovDoor(selected,p.when?stopDay:'')}
      ${sessions}${ovProvisional(selected)?ovEventLabel(selected):''}
      ${p.when&&!ovOnDay(selected,stopDay)?`<small class="ow-unconfirmed">${t('На дату посещения не подтверждено.','Not confirmed for the visit date.')}</small>`:''}
    </div>`:'';
    if(join)return entry;
    const extra=menu.filter(e=>e!==selected&&ovAccessText(e,accessDay));
    const terms=extra.length?`<details class="ow-terms">
      <summary id="ow-more-${id}">${t('Условия участия','Before you choose')} · ${extra.length}</summary>
      ${extra.map(e=>`<div>${esc(t(...e.title))}${ovProgrammeTerms(e,true,accessDay)}</div>`).join('')}
    </details>`:'';
    const hints=[selectedTerms?'ow-access-'+id:'',extra.length?'ow-more-'+id:''].filter(Boolean).join(' ');
    return entry+terms+`<select id="ow-show-${id}" class="ow-show" data-show-at="${id}" ${hints?'aria-describedby="'+hints+'" ':''}aria-label="${t('Событие','Event')} · ${esc(ovVenueName(ovVenue(id)))}">
      <option value="">${selected?t('Убрать из программы','Remove from plan'):t('Выбрать событие','Choose an event')} · ${ovDate(stopDay)}</option>
      ${menu.map(e=>opt(e.id,t(...e.title),selected?.id||'')).join('')}</select>`;
  }
  el.innerHTML=ovHeader()+`<div class="ow">
    ${ovTrip.invalid?`<p role="alert">${t('Ссылка повреждена. Открыт пример прогулки.','Invalid link. Showing a sample walk.')}</p>`:''}
    <div id="ow-bookmark"></div>
    <div class="ow-bar"><span class="ov-caption">${join?t('Приглашение в группу','Group invitation'):t('Прогулки с друзьями','Walks with friends')}</span>
      ${join?`<a href="#onview/walk/${clone}">${t('Изменить копию','Edit a copy')} →</a>`:`<select id="ow-city" aria-label="${t('Город прогулки','Walk city')}">${available.sort((a,b)=>Number(ovRussia.includes(b))-Number(ovRussia.includes(a))).map(c=>opt(c,ovCity(c),city)).join('')}</select>
      <select id="ow-template" aria-label="${t('Готовые прогулки','Curated walks')}"><option value="">${t('Выбрать маршрут','Choose itinerary')} · ${OV_WALKS.length}</option>${OV_WALKS.map(r=>opt(r.routeId,ovCity(ovVenue(r.stops[0]).city)+' · '+t(...r.title),ovRouteId(p))).join('')}</select>`}
    </div>
    ${join?'':`<details class="ow-find"><summary>${t('Подобрать по времени и интересам','Find a walk by time and interests')} · ${esc(ovCity(city))}</summary>
      <div class="ow-match-mode">
        <button data-find="routes" aria-pressed="true">${t('Готовые прогулки','Curated walks')}</button>
        <button data-find="friends" aria-pressed="false">${t('Два интереса','Two interests')}</button>
      </div>
      <div id="ow-friends" hidden>
        <div class="ow-controls">${(['first','second'].map((side,i)=>`<label>${i?t('Друг выбирает вторую остановку','Your friend’s second stop'):t('Я выбираю первую остановку','Your first stop')}
          <select id="ow-${side}" data-taste>${OV_LENSES.map(l=>opt(l.lensId,t(...l.name),i?ovTaste.second:ovTaste.first)).join('')}</select></label>`)).join('')}</div>
        <small>${t('Сначала пары с афишей в обоих местах. Откройте афишу и нажмите на название, чтобы добавить событие. Повторное нажатие снимет выбор. Уточните сеансы и билеты.','Pairs with listings at both stops come first. Open Listings and select a title to add it. Select again to remove it. Check times and tickets separately.')}</small>
        ${p.programmes?.length?`<div class="ow-controls ow-keep">
          <label>${t('Сохранить в подборе','Keep in every option')}
            <select id="ow-keep" data-taste>
              ${opt('',t('Без закрепления','No fixed event'),keep)}
              ${fixedEvents.map(e=>opt(e.id,'0'+(stops.indexOf(e.venueId)+1)+' · '+t(...e.title),keep)).join('')}
            </select></label>
          <small id="ow-keep-info" role="status"></small></div>`:
          ovEventIndex.has(p.subject)?`<label class="ow-pin"><input type="checkbox" id="ow-pin" data-taste checked>${t('Оставить событие и его площадку','Keep this event and its venue')}</label>`:''}
      </div>
      <div class="ow-lenses">${[15,30,60,0].map(n=>`<button data-budget="${n}">${n?t('До '+n+' мин','Up to '+n+' min'):t('Любая длина','Any length')}</button>`).join('')}</div>
      <small>${t('Только переходы пешком. Афиша на ','Walking time only. Listings for ')}${ovDate(visit)}</small><div class="ow-results" aria-live="polite"></div>
    </details>`}
    <div class="ow-jumps">${btn('meet',t('К встрече','Meeting'))}${btn('play',t('Задания','Challenges'))}${round?btn('finish',t('Вернуться к дневнику','Return to journal')):
        btn('journal',t('Полевой дневник','Field journal'),'aria-expanded="false" aria-controls="ow-journal"')+
        btn('fresh',t('Сыграть с друзьями без подсказок','Play with friends without hints'))}${saved.length?btn('saved',t('Мои прогулки','My walks')):''}</div>
    <section id="ow-journal" hidden></section>
    <div class="ow-layout">
      <section><div class="ow-row"><span>${t('Пешком','On foot')} · ${ovDistance(p)}</span><button class="ow-to-stops" data-ow="stops">${t('Остановки','Stops')} · 0${stops.length} ↓</button></div>
        <h2>${esc(title)}</h2>${ovSubject(p)}
        ${join?`<p>${esc(ovTime(p))} · ${t('До ','Up to ')}${p.capacity} ${t('чел.','people')} · ${t(...lens.name)}</p>`:
          `<div class="ow-lenses" role="group" aria-label="${t('Линза заданий','Observation lens')}">${OV_LENSES.map(l=>btn('lens',t(...l.name),`aria-pressed="${l===lens}" data-id="${l.lensId}"`)).join('')}</div>
          <small id="ow-lens-note" hidden>${t('Смена линзы меняет задания. Число участников сохранится, а у каждой линзы свои ведущие. Согласуйте смену в чате. В старой ссылке останутся прежние задания.',
          'Changing the lens changes the prompts. Attendance stays the same. Each lens has its own leaders. Check with your group in chat. The old link keeps the original prompts.')}</small>`}
        <ol>${stops.map((id,i)=>{
          const v=ovVenue(id),name=ovVenueName(v);
          return `<li><b>0${i+1}</b><div>${ovSource(v.url,name+' →')}<small>${esc(t(...v.address))}</small>
          ${p.when?ovVisitWarning(v,arrivals[i]?.day||visit,ovStopProgramme(p,id)):''}
          ${stopChoice(id)}
          ${v.outdoorStop?`<small>${esc(t(...v.outdoorStop))}</small>`:''}
          ${i<legs.length?`<span class="ow-transfer">↓ ${ovLeg(legs[i])}</span>`:''}</div>
          ${join?'':`<div class="ow-edit">${i?btn('up','↑',`data-i="${i}" aria-label="${t('Поднять','Move up')} · ${esc(name)}"`):''}
          ${stops.length>2?btn('remove','×',`data-i="${i}" aria-label="${t('Убрать','Remove')} · ${esc(name)}"`):''}</div>`}</li>`;
        }).join('')}</ol>
        ${join?'':`<div class="ow-controls">
          ${list.length&&stops.length<4?`<select id="ow-add" aria-label="${t('Добавить остановку','Add a stop')}"><option value="">＋ ${t('Добавить остановку','Add a stop')}</option>${list.map(id=>opt(id,ovLeg(OV_FOOT[last][id])+' · '+ovVenueName(ovVenue(id)),'')).join('')}</select>`:''}
          <select id="ow-start" aria-label="${t('Начать у другой площадки','Start from another venue')}"><option value="">${t('Выбрать новую точку старта','Pick a new starting point')}</option>${options.map(v=>opt(v.venueId,ovVenueName(v),'')).join('')}</select></div>`}
        ${p.programmes?.length?`<small class="ow-note">${t('Сверьте часы посещения и сеансы у каждой площадки. Время в пути не включает посещения.','Check each venue’s hours and session times. Walking time excludes visits.')}</small>`:''}
        <small class="ow-note">${t('Пешком по сети улиц, без времени на посещение. Проверьте входы, часы работы и билеты.','Estimates follow pedestrian paths and exclude visits. Check entrances, opening times and tickets.')} ${ovSource(ovWalkingURL(p),t('Открыть путь на карте →','Walking directions →'))}</small>
        ${onRoute.length?`<details class="ow-find ow-agenda"><summary>${t('По пути','Along the way')} · ${ovDate(visit)}${arrivals.some(a=>a.day!==visit)?' – '+ovDate(arrivals[arrivals.length-1].day):''} · ${onRoute.length}</summary>
          <small>${t('Уточните часы работы в этот день у площадки.','Check opening hours for your date with the venue.')}</small>
          ${onRoute.map(e=>`<div><a href="#onview/events/${e.id}">${esc(t(...e.title))}</a><small>${ovSource(ovWalkDocument(p,e).url,ovVenueName(ovVenue(e.venueId))+' →')}</small>
            ${ovProgrammeTerms(e,false,arrivals[stops.indexOf(e.venueId)]?.day)}</div>`).join('')}</details>`:''}
      </section>
      <div>${ovWalkMap(p)}<a class="ol-enter" href="${ovFieldLink(p)}">City Lens · ${t("Карта и визир","Map and viewfinder")} →</a>
        <div class="ow-ticket">
          ${join?'':`<div class="ow-controls"><label>${t('Время в городе встречи','Local meeting time')}<input id="ow-when" type="datetime-local" min="${day}T00:00" value="${p.when}"></label>
            <label>${t('Человек','Group size')}<select id="ow-size">${Array.from({length:9},(_,i)=>opt(String(i+2),String(i+2),String(p.capacity))).join('')}</select></label></div>`}
          ${p.when?`<small>${esc(ovTime(p))} · ${esc(ovCity(city))} · ${esc(OV_TIME_ZONES[city])}</small>`:''}
          ${timeIssue?`<p role="alert">${timeIssue} ${join?t('Уточните время у организатора.','Ask the host to confirm the time.'):t('Выберите другое время.','Choose another time.')}</p>`:''}
          ${ovArrivalPanel(p,arrivals)}
          ${another?ovOtherDayPanel(another):''}
          ${join&&!timeIssue?ovOffer(p):''}
          ${join?`<div class="ow-actions" role="group" aria-label="${t('Ответ в чат','Reply in chat')}" aria-describedby="ow-reply-note">
            ${btn('share',t('Я иду · ответить','Count me in · reply'),'class="ow-primary"'+(timeIssue?' disabled':''))}
            ${btn('decline',t('Не смогу · ответить','Can’t make it · reply'),timeIssue?'disabled':'')}</div>
            <small id="ow-reply-note">${t('Группа до ','Invitation for up to ')}${p.capacity}${t(' человек, включая организатора. Ответьте за себя в чате встречи. Организатор подтверждает и освобождает места вручную.',
              ' people including the host. Reply for yourself in the group chat. The host confirms and releases spots manually.')}</small>`:''}
          ${ticketActions?`<div class="ow-actions">${ticketActions}</div>`:''}
          ${join?'':`<small>${t('Согласуйте участие в чате. Отмечайте ответы здесь. Счётчик виден только вам, отправленные ссылки не обновляются.','Confirm attendance in chat. Track replies on this device. The count is private and sent links do not update.')}</small>`}
          ${join||round?'':`<div class="ow-attend"><span>${t('Подтвердили в чате, со мной','Confirmed in chat, including me')}</span>${btn('minus','−','aria-label="'+t('На одного меньше','One fewer')+'"'+(confirmed<=1?' disabled':''))}<output>${confirmed} / ${p.capacity}</output>${btn('plus','+','aria-label="'+t('На одного больше','One more')+'"'+(confirmed>=p.capacity?' disabled':''))}</div>`}
          ${!join&&confirmed>p.capacity?`<p role="alert">${t('Ответов больше, чем мест. Увеличьте группу или уточните число участников.','More replies than places. Increase capacity or review the count.')}</p>`:''}
          ${!join&&confirmed===p.capacity?`<small>${t('Группа набрана. Счётчик доступен только вам.','Group full. Only you see this count.')}</small>`:''}
          ${join?'':(round?'':ovHostLeads(p))+`<div id="ow-postcard" hidden></div>`}
          <p role="status" class="ow-notice"></p><textarea hidden readonly aria-label="${join?t('Ответ для чата','Chat reply'):t('Приглашение','Invitation')}"></textarea>
        </div>
      </div>
    </div>
    ${round?`<section id="ow-round" tabindex="-1" aria-labelledby="ow-round-title">
      <h3 id="ow-round-title">${t('Партия с друзьями','Playing with friends')}</h3>
      <p>${t('Ответы и наблюдения остаются в этой вкладке, без записи в дневник. При смене плана партия начнётся заново. После перезагрузки вернутся личные результаты.',
        'Answers and observations stay in this tab, outside your journal. A different plan starts a new round. Reloading restores your personal results.')}</p>
      <a class="ow-round-start" href="${ovFieldLink(p)}">City Lens · ${t('К первой остановке','Go to the first stop')} →</a>
      <div class="ow-actions">${btn('fresh',t('Новая партия','New round'))}${btn('finish',t('Вернуться к дневнику','Return to journal'))}</div>
    </section>`:''}
    <section class="ow-play" aria-labelledby="ow-play-title"><div class="ow-bar"><h3 id="ow-play-title">${t('Задания на внимательность','Look closer')}</h3><span role="status" id="ow-score"></span></div>
      <div>${lens.prompts.map((prompt,i)=>btn('task',`<span>0${i+1}</span>${esc(t(...prompt))}`,`data-i="${i}" aria-pressed="${done.has(String(i))}"`)).join('')}</div>
    </section>
    ${core&&core.stops.length<stops.length?`<p class="ow-note">${t('Вопросы и ответы сохранены для части маршрута «','Questions and answers follow the original walk “')}${esc(t(...core.title))}${t('».','”.')}</p>`:''}
    ${guide?ovQuizMarkup(guide,p):''}${ovEventQuestions(p)}
    ${saved.length?`<div class="ow-saved"><h3>${t('Мои прогулки','My walks')}</h3>${saved.map(s=>{
      const incoming=s.startsWith('join/');
      const a=/** @type {OnViewPlan} */(ovDecode(s.replace(/^join\//,'')));
      const event=ovEventIndex.get(a.subject),work=ovWorks.get(a.subject);
      const theme=event?t(...event.title):work?ovTitle(work):'';
      const chosen=ovProgrammeKeys(a).map(id=>ovEventIndex.get(id)).map(e=>e?t(...e.title):'');
      const meta=[t(...ovLens(a.lensId).name),t('мест ','capacity ')+a.capacity,theme,...chosen,ovSessionSummary(a),
        a.copyId?t('копия ','copy ')+a.copyId.slice(0,4).toUpperCase():''].filter(Boolean).join(' · ');
      return `<div><a href="#onview/${incoming?'':'walk/'}${s}">${incoming?t('Приглашение · ','Invitation · '):''}${esc(ovWalkTitle(a))} · ${esc(ovTime(a))} · ${ovDistance(a)} →<small>${esc(meta)}</small></a>${btn('delete',t('Удалить','Remove'),'data-key="'+s+'" aria-label="'+esc([t('Удалить','Remove'),ovWalkTitle(a),ovTime(a),meta].join(' · '))+'"')}</div>`;
    }).join('')}</div>`:''}
  </div>`;
  ovBindLayers(el);
  if(ovWalkNarrow?.matches)ovPlaceWalkMap();
  ovShowBookmark($('#ow-bookmark',el),p);
  ovDuetEntry($('.ow-play',el),ovDuetList(stops,fixedEvents.map(e=>e.id)));
  if(ovChallengeReturn&&ovChallengeReturn==='#'+ovWalkHash()){
    ovChallengeReturn='';
    const play=$('.ow-play',el);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!play.isConnected||!play.getClientRects().length)return;
      play.tabIndex=-1;focusEl(play);scrollToEl(play);
    }));
  }
  // Collapsing a long disclosure can move both the new terms and the
  // focused selector behind the masthead. Show both, prioritising focus
  // if a small screen cannot fit the full note.
  /** @param {HTMLSelectElement} field */
  function revealProgramme(field){
    requestAnimationFrame(()=>{
      if(!field.isConnected||document.activeElement!==field)return;
      const rect=field.getBoundingClientRect();
      const first=field.parentElement?.querySelector('.ow-selected .ov-terms')?.getBoundingClientRect().top??rect.top;
      const top=(document.querySelector('.mast')?.getBoundingClientRect().bottom||0)+10;
      const bottom=window.innerHeight-10;
      if(first>=top&&rect.bottom<=bottom)return;
      const delta=rect.bottom-first<=bottom-top?(first+rect.bottom-top-bottom)/2:rect.bottom-bottom;
      window.scrollBy({top:delta,behavior:'instant'});
    });
  }
  /** @param {string} [focus] */
  function update(focus=''){
    const event=ovEventIndex.get(p.subject);
    const detached=event&&!p.stops.includes(event.venueId);
    if(detached)p.subject='';
    const prior=p.programmes?.length||0;
    p.programmes=ovProgrammeKeys(p);
    const dropped=prior>p.programmes.length;
    const unset=ovPruneSessions(p);
    if(!join&&ovAttendanceKey(p)!==slotsKey&&latestCount()>1){
      const before=ovDecode(code);
      if(before){
        if(ovMatchDrafts.has(code)){
          ovTaste.open=!!$('.ow-find[open]:not(.ow-agenda)',el);
          ovRememberMatch(code,ovTaste);
        }
        ovTrip.plan=before;
        ovWalkView(el,before);
        ovMeetingChange(el,before,p,latestCount(),focus);
        return;
      }
    }
    if(!join&&ovMatchDrafts.has(code)){
      // Native details fires its toggle event asynchronously. A size or
      // time change may replace the panel before that event is delivered.
      ovTaste.open=!!$('.ow-find[open]:not(.ow-agenda)',el);
      ovRememberMatch(code,ovTaste);
      if(focus==='#ow-when'||focus==='#ow-size')ovRememberMatch(ovEncode(p),ovTaste);
    }
    setHash(ovWalkHash());ovWalkView(el,p);
    if(focus){
      const target=$(focus,el)||$('#ow-start',el)||$('.ow-actions button',el);
      focusEl(target);
      if(target instanceof HTMLSelectElement&&target.dataset.showAt)revealProgramme(target);
    }
    if(unset)notify(t('Изменился день прибытия. Выберите сеанс заново.','Arrival day changed. Choose a performance again.'));
    else if(detached||dropped)notify(t('Событие убрано, его площадки нет в маршруте.','Event removed because its venue is no longer a stop.'));
  }
  /** @param {string} text */
  const notify=text=>{$('.ow-notice',el).textContent=text;};
  const fail=()=>notify(t('Сохранено до перезагрузки. Браузер запретил постоянное хранение.','Kept until reload. Browser storage is unavailable.'));
  const journal=$('#ow-journal',el);
  function refresh(){
    if(!journal.hidden)journal.innerHTML=ovJournal(p,saved);
  }
  function score(){
    refresh();
    const current=ovObservations(progressKey,round);
    $$('[data-ow="task"]',el).forEach(b=>b.setAttribute('aria-pressed',String(current.has(b.dataset.i||''))));
    $('#ow-score',el).textContent=current.size+' / 3'+(current.size===3?t(' · Пройдено',' · Complete'):'');
  }
  score();
  if(quiz)ovQuizBind(el,quiz,quizKey,fail,refresh,round);
  const pairButton=$('[data-open-listings]',el);
  function showListings(){
    if(pairButton){
      const n=ovListingPairs(p).get(city)?.length||0;
      pairButton.textContent=t('Две афиши одного города','Two listings in one city')+' · '+n+'/2 · '+t('В дневник →','View journal →');
    }
    refresh();
  }
  const syncListings=ovBindEventQuestions(el,fail,showListings,round);
  ovJournalSync.set(journal,key=>{syncListings(key);showListings();});
  if(pairButton){
    showListings();
    pairButton.onclick=()=>{
      if(journal.hidden)$('[data-ow="journal"]',el).click();
      const heading=$('.ow-listing-diary',journal);
      heading.tabIndex=-1;focusEl(heading);scrollToEl(heading);
    };
  }
  journal.onclick=e=>{
    if(!(e.target instanceof Element)||!e.target.closest('[data-listing-return]'))return;
    const target=$('.ow-event-check',el)||$('.ow-layout',el);
    target.tabIndex=-1;focusEl(target);scrollToEl(target);
  };
  if(!join){
    ovRefreshLeads(el,p);
    const routes=OV_WALKS.filter(r=>ovVenue(r.stops[0]).city===city).map(r=>{
      const plan=ovStart(r.routeId);
      const mins=ovLegs(plan).reduce((sum,leg)=>sum+leg[1],0);
      const days=p.when?ovWalkArrivals({...plan,when:p.when}):[];
      const count=days.some(x=>x.day!==visit)?days.reduce((sum,row)=>sum+ovVisitOptions(row.venueId,row.day).length,0):
        programme.filter(e=>r.stops.includes(e.venueId)).length;
      return {r,plan,mins,count};
    }).sort((a,b)=>a.mins-b.mins);
    const filters=$$('[data-budget]',el);
    const chooser=$('#ow-friends',el);
    const panel=/** @type {HTMLDetailsElement} */($('.ow-find',el));
    panel.open=ovTaste.open;
    chooser.hidden=!ovTaste.friends;
    panel.ontoggle=()=>{
      if(!panel.isConnected)return;
      ovTaste.open=panel.open;ovRememberMatch(code,ovTaste);
    };
    const firstChoice=/** @type {HTMLSelectElement} */($('#ow-first',el));
    const secondChoice=/** @type {HTMLSelectElement} */($('#ow-second',el));
    const pin=/** @type {HTMLInputElement|null} */($('#ow-pin',el));
    const fixed=/** @type {HTMLSelectElement|null} */($('#ow-keep',el));
    /** @param {HTMLElement} results @param {number} budget */
    function friends(results,budget){
      const event=ovEventIndex.get(p.subject);
      const locked=fixed?ovEventIndex.get(fixed.value):pin?.checked?event:undefined;
      const pinned=locked?.venueId||'';
      const info=$('#ow-keep-info',el);
      if(info)info.textContent=locked?ovVenueName(ovVenue(pinned))+' · '+t(...locked.title):'';
      const {pairs:all,minimum}=ovFriendPairs(city,ovTaste.first,ovTaste.second,visit,budget,pinned,true,p.when,fixedEvents.map(e=>e.id),p.sessionChoice,p.stops[0]);
      const offset=ovTaste.offset>=all.length?0:ovTaste.offset;
      const pairs=all.slice(offset,offset+3);
      ovTaste.offset=offset;
      const pager=all.length<=3?'':`<div class="ow-pages" role="group" aria-label="${t('Страницы подбора','Results pages')}">
        <button data-ow-page="-3" aria-label="${t('Предыдущие варианты','Previous options')}"${offset?'':' disabled'}>←</button>
        <span>${t('Варианты','Options')} ${offset+1}–${offset+pairs.length} ${t('из','of')} ${all.length}</span>
        <button data-ow-page="3" aria-label="${t('Следующие варианты','Next options')}"${offset+3<all.length?'':' disabled'}>→</button>
      </div>`;
      if(!pairs.length){
        const next=[15,30,60].find(n=>n>=minimum);
        const hint=Number.isFinite(minimum)?
          t('Самый короткий переход занимает '+minimum+' мин. ','The shortest walk takes '+minimum+' min. ')+
          (next?t('Выберите лимит '+next+' мин.','Choose up to '+next+' min.'):t('Выберите «Любая длина».','Choose “Any length”.')):
          pinned?t('Для этой площадки и двух выбранных интересов нет подходящей пары.','No match for this venue and your two interests.'):
          t('На эту дату в городе нет такой пары. Выберите другой интерес или дату.','No matching pair in this city on this date. Change an interest or date.');
        // Preserve the visitor's choices. Offer a one-interest switch only
        // if the same date, walk budget and pinned programme still work.
        const options=[];
        for(const side of ['second','first']){
          for(const lens of OV_LENSES){
            const first=side==='first'?lens.lensId:ovTaste.first;
            const second=side==='second'?lens.lensId:ovTaste.second;
            if(first===second||first===ovTaste.first&&second===ovTaste.second)continue;
            const {pairs}=ovFriendPairs(city,first,second,visit,budget,pinned,false,p.when,fixedEvents.map(e=>e.id),p.sessionChoice,p.stops[0]);
            if(!pairs.length||pairs.every(x=>x.conflicts))continue;
            options.push(`<button data-switch-interest="${side}" data-interest="${lens.lensId}">${esc(t(...ovLens(first).name))} → ${esc(t(...ovLens(second).name))}</button>`);
          }
          if(options.length)break;
        }
        results.innerHTML=`<p>${esc(hint)}</p>${options.length?`<div class="ow-alternatives">
          <small>${t('Сменить один интерес и сохранить остальные условия','Change one interest and keep the other filters')}</small>
          ${options.join('')}</div>`:''}`;
        $$('[data-switch-interest]',results).forEach(b=>b.onclick=()=>{
          const control=b.dataset.switchInterest==='first'?firstChoice:secondChoice;
          control.value=String(b.dataset.interest);
          control.dispatchEvent(new Event('change'));
          const first=$('.ow-pair',results)||control;
          focusEl(first);
          scrollToEl(first);
        });
        return;
      }
      /** @type {Map<string,OnViewPlan>} */
      const plans=new Map();
      const timing=p.when?`<small>${t('Время у дверей учитывает только переходы. При одинаковом числе остановок с программой сначала показываем варианты без известного опоздания.',
        'Arrival times include walking only. For equal listing coverage, options at risk of late entry come later.')}</small>`:'';
      results.innerHTML=pager+timing+pairs.map(({stops:ids,leg,secondDay})=>{
        const tag=ids.join('.');
        const subject=event&&!ids.includes(event.venueId)?'':p.subject;
        /** @type {OnViewPlan} */
        const draft={...p,subject,stops:ids,lensId:ovTaste.first,copyId:ovCopyId()};
        // A choice in a suggestion is not an agreement to reschedule it.
        // Retain explicit programmes on the original walk and the pinned stop.
        /** @type {Map<string,OnViewEvent>} */
        const skipped=new Map();
        for(const id of ids){
          const key=tag+'/'+id;
          const day=id===ids[1]?secondDay:visit;
          const stored=ovTaste.choices[key+'/'+day]??ovTaste.choices[key];
          if(stored===undefined||id===pinned)continue;
          const candidate=ovEventIndex.get(stored);
          if(candidate&&!ovOnDay(candidate,day)){
            if(ovStopProgramme(draft,id)!==candidate)skipped.set(id,candidate);
            continue;
          }
          if(!stored||candidate)ovSetStopProgramme(draft,id,stored);
        }
        ovPruneSessions(draft);
        plans.set(tag,draft);
        const game=ovQuizGuide(ids);
        const names=ids.map((id,i)=>'ow-pair-'+tag+'-'+i);
        return `<article class="ow-pair" tabindex="-1" aria-labelledby="${names.join(' ')}">
          ${game?`<p class="ow-pair-game">${game.reverse?t('В порядке ваших остановок','In your stop order'):esc(t(...game.source.title))} · ${t('3 задания по документам','3 document challenges')}</p>`:''}
          <div class="ow-row ow-option-leg">${esc(ovLeg(leg))}
            ${ovSections(ids)[0]?`<details><summary>${t('Путь по улицам','Street route')}</summary>
              <div class="ow-chart">${ovInset(ids,ids[0],new Set(ids),true)}
                <div class="ow-row">${t('Пунктир до здания','Dotted line to venue')} ${ovSource('https://www.openstreetmap.org/copyright','OSRM · © OpenStreetMap')}</div>
              </div></details>`:`<small>${t('Без уличного трека','Street route unavailable')}</small>`}
          </div>
          ${ids.map((id,i)=>{
            const active=ovStopProgramme(draft,id);
            const day=i?secondDay:visit;
            const entries=ovVisitOptions(id,day);
            const menu=active&&!entries.includes(active)?[active,...entries]:entries;
            const missed=skipped.get(id);
            return `<div><small>0${i+1} · ${esc(t(...ovLens(i?ovTaste.second:ovTaste.first).name))}${day!==visit?' · '+ovDate(day):''}</small>
              <span id="${names[i]}">${esc(ovVenueName(ovVenue(id)))}</span>
              ${p.when?`<div class="ow-pair-time" data-eta="${id}" aria-live="polite"></div>`:''}
              ${missed?`<small class="ow-omitted">${esc(t(...missed.title))} · ${t('На эту дату нет подтверждения. Программа не добавлена.','Not confirmed for this date. This option leaves the programme out.')}</small>`:''}
              ${menu.length?`<details class="ow-pick" data-pick-at="${id}" data-pick-day="${day}">
                <summary aria-label="${t('Афиша','Listings')} · ${entries.length} · ${esc(ovVenueName(ovVenue(id)))}">${t('Афиша','Listings')} · ${entries.length}</summary>
                ${pinned===id?`<small>${fixed?t('Для замены выберите «Без закрепления».','Select “No fixed event” to change it.'):t('Для замены снимите отметку «Оставить событие».','Uncheck “Keep this event” to change it.')}</small>`:''}
                <div>${menu.map(e=>{
                  const hint=ovProgrammeTerms(e,false,p.when?day:'');
                  return `<div>
                  <button aria-pressed="${e===active}" ${hint?'aria-describedby="access-'+tag+'-'+e.id+'" ':''}data-choose-event="${e.id}" ${pinned===id?'disabled':''}>${esc(t(...e.title))}</button>
                  <small>${esc(ovPeriod(e))}${ovEventQuestionIndex.has(e.id)?t(' · Есть задание',' · Includes a question'):''} · ${ovProgrammeSource(e,t('Организатор →','Organiser →'))}</small>
                  ${hint?`<span id="access-${tag}-${e.id}">${hint}</span>`:''}
                </div>`;
                }).join('')}</div>
              </details><div class="ow-picked" aria-live="polite"></div>`:`<small>${t('В афише нет событий','No listings')}</small>`}</div>`;
          }).join('')}
          <a href="#onview/walk/${ovEncode(draft)}" data-friend-pair="${ids.join('.')}" aria-label="${t('Открыть новый план','Open new plan')} · ${esc(ids.map(id=>ovVenueName(ovVenue(id))).join(' → '))}">${t('Открыть новый план','Open new plan')} →</a></article>`;
      }).join('')+`<small>${t('В новый план перейдут время и размер группы. Линза заданий — ','The new plan keeps the time and group size. Challenge lens — ')}${esc(t(...ovLens(ovTaste.first).name))}. ${event&&!pinned?t('Событие сохранится, только если в паре есть его площадка.','The event stays only if the pair includes its venue.'):''}</small>`;
      $$('[data-ow-page]',results).forEach(b=>b.onclick=()=>{
        const next=offset+Number(b.dataset.owPage);
        if(next<0||next>=all.length)return;
        ovTaste.offset=next;
        ovRememberMatch(code,ovTaste);
        friends(results,budget);
        const target=$('[data-ow-page="'+b.dataset.owPage+'"]:enabled',results)||$('[data-ow-page]:enabled',results);
        if(target){focusEl(target);scrollToEl(target);}
      });
      $$('.ow-pair',results).forEach(box=>{
        const link=/** @type {HTMLAnchorElement} */($('[data-friend-pair]',box));
        const tag=link.dataset.friendPair||'',draft=plans.get(tag);
        if(!draft)return;
        // Repaint in place after a deliberate change, without reshuffling
        // options under the visitor's pointer or closing the disclosure.
        const paintTimes=()=>{
          if(!draft.when)return;
          const rows=ovWalkArrivals(draft),bounds=ovVisitBounds(draft,rows);
          for(const [i,row] of rows.entries()){
            const bound=bounds.find(b=>b.index===i);
            const marker=$('[data-eta="'+row.venueId+'"]',box);
            if(!marker)continue;
            const label=ovArrivalLabel(row,bound);
            marker.dataset.arrival=row.status;
            marker.toggleAttribute('data-risk',ovEntryRisk(row)||!!bound&&ovEntryRisk(bound));
            marker.innerHTML=`<time datetime="${row.day}T${row.time}">${row.time}</time>
              ${row.url?ovSource(row.url,label+' →'):esc(label)}${ovWaitLine(bound,rows)}`;
          }
        };
        paintTimes();
        $$('.ow-pick',box).forEach(picker=>{
          const id=picker.dataset.pickAt||'',day=picker.dataset.pickDay||visit;
          const caption=/** @type {HTMLElement} */(picker.nextElementSibling);
          const buttons=$$('[data-choose-event]',picker);
          const paint=()=>{
            const selected=ovStopProgramme(draft,id);
            buttons.forEach(b=>{
              b.setAttribute('aria-pressed',String(b.dataset.chooseEvent===selected?.id));
              const e=ovEventIndex.get(b.dataset.chooseEvent||'');
              const proof=b.parentElement?.querySelector('a');
              if(e?.startUrls&&proof)proof.href=ovWalkDocument(draft,e).url;
            });
            caption.innerHTML=selected?`<small>${t('В плане','In this plan')} · ${esc(t(...selected.title))}
              ${draft.sessionChoice?.[selected.id]?t(' · Выбрано ',' · Selected ')+draft.sessionChoice[selected.id].slice(11):
                p.sessionChoice?.[selected.id]?t(' · Другой день, выберите сеанс заново',' · Different day, choose the performance again'):''}
              ${ovOnDay(selected,day)?'':t(' · На эту дату не подтверждено',' · Not confirmed for this date')}</small>${ovProgrammeTerms(selected,true,draft.when?day:'')}`:'';
            link.href='#onview/walk/'+ovEncode(draft);
          };
          buttons.forEach(b=>b.onclick=()=>{
            const value=ovStopProgramme(draft,id)?.id===b.dataset.chooseEvent?'':b.dataset.chooseEvent||'';
            ovSetStopProgramme(draft,id,value);
            ovTaste.choices[tag+'/'+id]=value;
            ovTaste.choices[tag+'/'+id+'/'+day]=value;
            picker.parentElement?.querySelector('.ow-omitted')?.remove();
            ovRememberMatch(code,ovTaste);
            paintTimes();paint();
          });
          paint();
        });
      });
    }
    if(pin)pin.checked=ovTaste.pinned;
    const modes=$$('[data-find]',el);
    modes.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.find==='friends')===ovTaste.friends)));
    modes.forEach(b=>b.onclick=()=>{
      chooser.hidden=b.dataset.find!=='friends';
      modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));find(ovBudget);
    });
    [firstChoice,secondChoice,pin,fixed].forEach(input=>{
      if(input)input.onchange=()=>{
        ovTaste.offset=0;ovTaste.first=firstChoice.value;ovTaste.second=secondChoice.value;find(ovBudget);
      };
    });
    /** @param {number} budget */
    function find(budget){
      ovBudget=budget;
      Object.assign(ovTaste,{budget,pinned:pin?.checked??true,keep:fixed?.value,open:panel.open,friends:!chooser.hidden});
      if(panel.open||previous)ovRememberMatch(code,ovTaste);
      filters.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.budget)===budget)));
      const results=$('.ow-results',el);
      if(!chooser.hidden){friends(results,budget);return;}
      results.innerHTML=routes.filter(a=>!budget||a.mins<=budget).map(({r,plan,mins,count})=>
        `<button data-itinerary="${r.routeId}" data-minutes="${mins}" aria-pressed="${r.routeId===ovRouteId(p)}">
          <span>${esc(t(...r.title))}</span><small>${ovDistance(plan)} · ${t(...ovLens(r.lensId).name)}${count?t(' · В афише ',' · Events ')+count:''}${OV_QUIZZES[r.routeId]?t(' · Сверка в паре',' · Pair quiz'):''}</small>
        </button>`).join('')||`<p>${t('Коротких маршрутов пока нет. Увеличьте время или соберите свой.','No matches. Allow more time or plan your own walk.')}</p>`;
      $$('[data-itinerary]',results).forEach(button=>button.onclick=()=>{
        const route=ovStart(button.dataset.itinerary||'');
        p.stops=route.stops;p.lensId=route.lensId;update('#ow-template');
      });
    }
    filters.forEach(b=>b.onclick=()=>{ovTaste.offset=0;find(Number(b.dataset.budget));});
    find(ovTaste.budget);
  }
  $$('.ow select,.ow input',el).forEach(node=>{
    if(!(node instanceof HTMLInputElement||node instanceof HTMLSelectElement))return;
    if(node.hasAttribute('data-taste'))return;
    node.onchange=()=>{
      const key=node.value;
      if(node.dataset.sessionAt&&!join){
        const stop=node.dataset.sessionAt,e=ovStopProgramme(p,stop);
        const day=arrivals.find(r=>r.venueId===stop)?.day;
        const times=e&&day&&e.starts?.[day];
        if(!e||!day||!times||times.length<2||key&&!times.includes(key))return;
        p.sessionChoice={...p.sessionChoice};
        if(key)p.sessionChoice[e.id]=day+'T'+key;
        else delete p.sessionChoice[e.id];
        update('#'+node.id);
        return;
      }
      if(node.dataset.showAt&&!join){
        const stop=node.dataset.showAt;
        if(!stops.includes(stop)||key&&ovEventIndex.get(key)?.venueId!==stop)return;
        ovSetStopProgramme(p,stop,key);
        update('#'+node.id);
        return;
      }
      if(node instanceof HTMLInputElement&&node.dataset.owLed!==undefined&&!join){
        ovMark(ovLeadKey(p),node.dataset.owLed,node.checked);
        ovRefreshLeads(el,p);return;
      }
      if(node.name==='ow-lead'){
        replyAttempt++;ovResetReply(el);
        if(join)ovChooseOffer(p,Number(key));
        return;
      }
      if(!key&&node.id!=='ow-when')return;
      if(node.id==='ow-city'){
        const template=OV_WALKS.find(r=>ovVenue(r.stops[0]).city===key);
        const start=OV_VENUES.find(v=>v.city===key);
        if(start)p.stops=ovStart(template?.routeId||start.venueId).stops;
      }
      if(node.id==='ow-template'){
        const route=ovStart(key);
        p.stops=route.stops;p.lensId=route.lensId;
      }
      if(node.id==='ow-when')p.when=key;
      if(node.id==='ow-size'){
        if(Number(key)<latestCount()){
          node.value=String(p.capacity);
          notify(t('Уже подтвердили участие ','Already confirmed or attending ')+latestCount()+t('. Сначала уточните число участников.','. Review the count first.'));
          return;
        }
        p.capacity=Number(key);
      }
      if(node.id==='ow-add')p.stops.push(key);
      if(node.id==='ow-start'){
        if(stops.includes(key))p.stops=[key,...stops.filter(id=>id!==key)];
        else p.stops=[key,...(stops.length===4?stops.slice(1):stops)];
      }
      update('#'+node.id);
    };
  });
  $$('[data-ow]',el).forEach(b=>b.onclick=()=>{
    const {ow,i='0',id,key}=b.dataset,j=Number(i);
    if(ow==='fresh'){
      ovRoundFor(p,join,true);
      ovWalkView(el,p);
      const panel=$('#ow-round',el);focusEl(panel);scrollToEl(panel);return;
    }
    if(ow==='finish'){ovFinishRound(el,p);return;}
    if(ow==='other-day'&&another&&!join&&!round){
      const current=ovOtherDay(p);
      if(current?.option.when!==another.option.when){update('#ow-when');return;}
      ovMeetingChange(el,p,current.option,latestCount(),'#ow-other-day');
      return;
    }
    if(ow==='journal'){
      journal.hidden=!journal.hidden;
      b.setAttribute('aria-expanded',String(!journal.hidden));refresh();return;
    }
    if(ow==='play'||ow==='meet'||ow==='saved'||ow==='stops'){
      const dest=$(ow==='stops'?'.ow-layout section>ol':ow==='play'?(round?'#ow-round':'.ow-play'):ow==='meet'?'.ow-ticket':'.ow-saved',el);
      dest.tabIndex=-1;focusEl(dest);scrollToEl(dest);return;
    }
    if(ow==='minus'||ow==='plus'){
      const next=ow==='plus'?Math.max(latestCount(),Math.min(p.capacity,latestCount()+1)):Math.max(1,latestCount()-1);
      const stored=ovKeep(slotsKey,[String(next)]);
      if(!stored){update('[data-ow="save"]');return fail();}
      update('[data-ow="'+ow+'"]:not(:disabled),[data-ow="'+(ow==='plus'?'minus':'plus')+'"]:enabled');return;
    }
    if(ow==='task'){
      if(!ovMark(progressKey,i,b.getAttribute('aria-pressed')!=='true',round))fail();
      score();return;
    }
    if(ow==='ical'){
      if(ovMeetingIssue(p)){update('[data-ow="save"]');return;}
      ovCalendarFile(p);return;
    }
    if(ow==='postcard'&&!join){
      if(ovMeetingIssue(p)||latestCount()>=p.capacity){update('[data-ow="save"]');return;}
      const box=$('#ow-postcard',el);
      if(!box.hidden){
        box.replaceChildren();box.hidden=true;b.setAttribute('aria-expanded','false');return;
      }
      const card=ovPostcard(p);
      if(!card){notify(t('Открытка недоступна. Отправьте текст приглашения.','Postcard unavailable. Share the invitation text.'));return;}
      const invite=ovInviteText(p);
      card.setAttribute('role','img');
      card.setAttribute('aria-label',invite.title+' · '+invite.text);
      const actions=document.createElement('div'),download=document.createElement('a');
      actions.className='ow-actions';
      download.download='on-view-'+ovRouteId(p)+'.png';
      download.href=card.toDataURL('image/png');
      download.textContent=t('Скачать PNG','Download PNG');
      actions.append(download);
      box.replaceChildren(card,actions);
      const scan=ovScanView(p,invite.url);
      if(scan){
        const toggle=document.createElement('button');
        toggle.className='ow-zoom-qr';
        toggle.setAttribute('aria-controls','ow-scan');
        toggle.setAttribute('aria-expanded','false');
        const zoom=t('Увеличить QR-код','Enlarge QR code');
        toggle.textContent=zoom;
        scan.hidden=true;
        box.prepend(toggle,scan);
        toggle.onclick=()=>{
          if(ovMeetingIssue(p)||latestCount()>=p.capacity){update('[data-ow="save"]');return;}
          scan.hidden=!scan.hidden;
          card.hidden=!scan.hidden;
          toggle.setAttribute('aria-expanded',String(!scan.hidden));
          toggle.textContent=scan.hidden?zoom:t('К открытке','Back to postcard');
          if(!scan.hidden)scan.scrollIntoView({block:'center',behavior:'instant'});
        };
      }
      if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
        const help=document.createElement('small');
        help.textContent=t('Локальная копия. На другом устройстве потребуется тот же адрес сайта.','Local preview. Other devices need access to the same site address.');
        box.append(help);
      }
      b.setAttribute('aria-expanded','true');box.hidden=false;
      if(navigator.canShare&&navigator.share){
        const bytes=Uint8Array.from(atob(download.href.split(',')[1]),c=>c.charCodeAt(0));
        const file=new File([bytes],download.download,{type:'image/png'});
        const data={files:[file],title:invite.title};
        if(!navigator.canShare(data))return;
        const send=document.createElement('button');
        send.className='ow-share-image';
        send.textContent=t('Отправить открытку','Share postcard');
        send.onclick=async()=>{
          if(ovMeetingIssue(p)||latestCount()>=p.capacity){update('[data-ow="save"]');return;}
          try{await navigator.share(data);}
          catch(e){if(!(e instanceof Error&&e.name==='AbortError'))notify(t('Скачайте PNG и отправьте в чат.','Download the PNG to share it in chat.'));}
        };
        actions.append(send);
      }
      return;
    }
    if(ow==='share'||join&&ow==='decline'){
      if(ovMeetingIssue(p)||!join&&latestCount()>=p.capacity){update('[data-ow="save"]');return;}
      const data=ovInviteText(p);
      if(join){
        const attempt=++replyAttempt;
        ovResetReply(el);
        data.text=ovReplyText(p,ow==='decline');
        return ovSend(data,el,()=>replyAttempt===attempt);
      }
      return ovSend(data,el);
    }
    if(ow==='save'||ow==='delete'){
      const now=currentList();
      const next=key||isSaved?now.filter(s=>s!==(key||entry)):[entry,...now.filter(s=>s!==entry)];
      const persisted=ovKeep(ovWalkKey,next);
      const nearest=Math.min(saved.indexOf(key||''),next.length-1);
      update(key&&nearest>=0?'.ow-saved>div:nth-of-type('+(nearest+1)+') button':'[data-ow="save"]');
      if(!persisted)return fail();
      notify(!key&&!isSaved?t('Сохранено на этом устройстве.','Saved on this device.'):t('Удалено из моих прогулок.','Removed from your walks.'));
      return;
    }
    if(ow==='lens'&&id)p.lensId=id;
    if(ow==='up'&&j>0)[stops[j-1],stops[j]]=[stops[j],stops[j-1]];
    if(ow==='remove'&&stops.length>2)stops.splice(j,1);
    update(ow==='lens'?'[data-ow="lens"][aria-pressed="true"]':'#ow-start');
  });
}

/** @param {OnViewPlan} p @param {Date} [now] */
function ovMeetingIssue(p,now=new Date()){
  if(!p.when)return '';
  const moments=ovInstants(ovVenue(p.stops[0]).city,p.when);
  if(!moments.length)return ovText('Такого местного времени нет.','This local time does not exist.');
  if(moments.length>1)return ovText('При переводе часов это время повторяется.','This time occurs twice when the clocks change.');
  return moments[0]<=now.getTime()?ovText('Время встречи прошло.','The meeting time has passed.'):'';
}
/** Export just the rendezvous. A listed session end does not fix the end of the walk.
 * @param {OnViewPlan} p */
function ovCalendarFile(p){
  const first=ovVenue(p.stops[0]),moments=ovInstants(first.city,p.when);
  if(moments.length!==1)return;
  /** @param {Date} at */
  const stamp=at=>at.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  /** @param {string} text */
  const value=text=>text.replace(/([\\;,])/g,'\\$1').replace(/\r\n?|\n/g,'\\n');
  const start=stamp(new Date(moments[0])),invite=ovInviteText(p);
  const date=stamp(new Date());
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Subhasta//ON VIEW//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT','UID:'+start+'-'+p.stops.join('.')+'-'+ovMeetingProgramme(p)+'@onview.subhasta',
    'DTSTAMP:'+date,'DTSTART:'+start,'SUMMARY:'+value(invite.title),
    'LOCATION:'+value([ovVenueName(first),ovText(...first.address),ovCity(first.city)].join(', ')),
    'DESCRIPTION:'+value([first.outdoorStop?ovText(...first.outdoorStop):ovText('Встреча у входа','Meet at the entrance'),ovTime(p),ovCity(first.city),...ovProgramLines(p),...ovPlanNotices(p),invite.url].join('\n')),
    'URL:'+invite.url,'END:VEVENT','END:VCALENDAR'];
  const blob=new Blob([lines.map(ovICalLine).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(blob);anchor.download='on-view-'+p.when.slice(0,10)+'.ics';
  const url=anchor.href;
  anchor.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
// Single-source questions keep an independent answer per programme. They
// do not earn a route stamp or populate the three-question route score.
const ovEventQuestionIndex=new Map();
for(const q of [...Object.values(OV_QUIZZES).flat(),...OV_EVENT_QUESTIONS]){
  if(!q.routeOnly&&!q.works.length&&q.events?.length===1&&!ovEventQuestionIndex.has(q.events[0]))
    ovEventQuestionIndex.set(q.events[0],q);
}
// A city with a single question venue cannot yet offer this distinction.
/** @type {Map<string,Set<string>>} */
const ovListingSites=new Map();
for(const id of ovEventQuestionIndex.keys()){
  const e=ovEventIndex.get(id);
  if(!e)continue;
  const city=ovVenue(e.venueId).city;
  const venues=ovListingSites.get(city)||new Set();
  venues.add(e.venueId);ovListingSites.set(city,venues);
}
/** @param {OnViewPlan} plan @param {string} [only] */
function ovEventQuestions(plan,only){
  const t=ovText;
  const existing=ovQuizGuide(plan.stops)?.quiz;
  const questions=plan.stops.map((id,i)=>{
    if(only&&only!==id)return '';
    const event=ovStopProgramme(plan,id);
    if(!event)return '';
    const q=/** @type {OnViewQuiz|undefined} */(ovEventQuestionIndex.get(event.id));
    if(!q||existing?.includes(q))return '';
    return `<div class="ow-question" data-check-event="${event.id}">
      <div><span class="ov-caption">0${i+1} · ${esc(ovVenueName(ovVenue(id)))}</span>
        <h4 id="ow-programme-${event.id}">${esc(t(...q.question))}</h4>
        <div class="ow-quiz-doc">${ovProgrammeSource(ovWalkDocument(plan,event),t('Документ организатора →','Organiser’s record →'))}
        <a href="#onview/events/${event.id}">${esc(t(...event.title))} · ${esc(ovPeriod(event))} →</a></div>
      </div>
      <div role="group" aria-labelledby="ow-programme-${event.id}">${q.choices.map((a,j)=>`<button data-check-choice="${j}" aria-pressed="false">${esc(t(...a))}</button>`).join('')}
        <p role="status"></p></div>
    </div>`;
  }).join('');
  if(!questions)return '';
  return `<section class="ow-quiz ow-event-check">
    <div class="ow-bar"><h3>${t('Сверка по афише','Programme questions')}</h3></div>
    <p>${t('Один читает анонс, другой отвечает. Меняйтесь ролями на каждой остановке. Эти ответы хранятся отдельно от отметок за маршрут.','One reads the listing, the other answers. Swap roles at each stop. These answers are separate from route stamps.')}</p>
    ${questions}${ovRound||only||(ovListingSites.get(ovVenue(plan.stops[0]).city)?.size||0)<2?'':'<div class="ow-jumps"><button data-open-listings aria-controls="ow-journal" aria-live="polite"></button></div>'}</section>`;
}
/** @param {HTMLElement} el @param {()=>void} fail @param {()=>void} [onAnswer] @param {OvRound} [round] */
function ovBindEventQuestions(el,fail,onAnswer,round){
  const t=ovText;
  const rows=$$('[data-check-event]',el);
  /** @param {string|null} [changed] */
  function render(changed){
    for(const row of rows){
      const id=row.dataset.checkEvent||'',key=ovListingPrefix+id;
      if(changed&&key!==changed)continue;
      const q=/** @type {OnViewQuiz} */(ovEventQuestionIndex.get(id));
      const value=ovPlayRead(key,round)[0],right=value===String(q.correct);
      $$('[data-check-choice]',row).forEach(b=>{
        const option=b.dataset.checkChoice||'';
        b.setAttribute('aria-pressed',String(option===value));
        b.onclick=()=>{
          if(!ovPlayWrite(key,ovPlayRead(key,round)[0]===option?[]:[option],round))fail();
          render(key);onAnswer?.();
        };
      });
      const answer=$('p',row);
      answer.textContent=!value?'':(right?t('Верно. ','Correct. '):t('Сверьте ещё раз. ','Check again. '))+t(...q.why);
      answer.classList.toggle('right',right);
    }
  }
  render();return render;
}
/** @param {NonNullable<ReturnType<typeof ovQuizGuide>>} guide @param {OnViewPlan} plan @param {number[]} [subset] */
function ovQuizMarkup(guide,plan,subset){
  const t=ovText,{quiz,order,source,reverse}=guide;
  // The walk and its sources are fixed even when a guest chooses another listing.
  const otherProgramme=quiz.some((q,i)=>(!subset||subset.includes(i))&&q.events?.some(id=>{
    const event=ovEventIndex.get(id);
    const choice=event&&ovStopProgramme(plan,event.venueId);
    return choice&&choice.id!==id;
  }));
  return `<section class="ow-quiz">
    <div class="ow-bar"><h3>${t('Сверка в паре','Compare in pairs')}</h3><output id="ow-quiz-score"></output></div>
    ${reverse?`<p class="ow-note" data-quiz-source="${source.routeId}">${t('Вопросы из игры «','Questions from “')}${esc(t(...source.title))}${t('» идут в вашем порядке. На этом устройстве ответы общие для обоих направлений.','” follow your stop order. Both directions share answers on this device.')}</p>`:''}
    ${otherProgramme?`<p class="ow-route-note">${t('В этой игре встречается другая афиша. Откройте документ под вопросом. Ваша встреча и выбранные события остаются в плане.','This game also uses a different listing. Use the source under each question. Your meeting and selected events stay in the plan.')}</p>`:''}
    ${quiz.some(q=>q.works.length)?`<small>${t('Для сверки откройте музейные карточки. Работа может находиться в другом городе.','Use the museum records for comparison. The work may be in a different city.')}</small>`:''}
    <p>${t('Один читает документ, другой отвечает. После каждого вопроса меняйтесь ролями. Играть можно с улицы.','One person reads the record, the other answers. Swap roles after each question. You can play outdoors.')}</p>
    ${order.map((i,position)=>{
      if(subset&&!subset.includes(i))return '';
      const q=quiz[i];
      return `<div class="ow-question" data-question="${i}">
      <div><span class="ov-caption">0${position+1}</span><h4 id="ow-question-${i}">${esc(t(...q.question))}</h4>
        ${(q.events||[]).map(id=>{
          const e=ovEventIndex.get(id);
          if(!e)return '';
          return `<div class="ow-quiz-doc">${ovSource(ovWalkDocument(plan,e).url,ovVenueName(ovVenue(e.venueId))+' →')}
            <a href="#onview/events/${e.id}">${esc(t(...e.title))} · ${esc(ovPeriod(e))} →</a></div>`;
        }).join('')}
        ${q.works.map(id=>{
          const w=ovWorks.get(id);
          if(!w?.collection)return '';
          const details=w.eventSources?.['flv-paris-morozov']||[w.show?.url,w.show?.extraUrl].find(url=>url?.includes('#page='))||w.show?.extraUrl||w.show?.url;
          const study=w.id==='ru-repin-barge-haulers'&&w.collection.extraUrl;
          return `<div>${ovSource(w.collection.url,ovArtist(w)+' · '+w.collection.inventory+' →')}
            ${study?ovSource(study,t('Эскиз · Ж-7928 →','Study · Ж-7928 →')):''}${details?ovSource(details,t('Показ →','Display →')):''}<a href="#onview/${w.id}">${t('Карточка','Work record')} →</a></div>`;
        }).join(' ')}</div>
      <div role="group" aria-labelledby="ow-question-${i}">${q.choices.map((a,j)=>`<button data-answer="${j}" aria-pressed="false">${esc(t(...a))}</button>`).join('')}<p role="status"></p></div>
    </div>`;
    }).join('')}
    ${subset?'':`<div class="ow-actions"><button id="ow-retry">${ovRound?t('Повторить три вопроса','Retry these three questions'):t('Начать заново','Play again')}</button>
      ${ovRound?'':`<button data-ow="fresh">${t('Сыграть с друзьями без подсказок','Play with friends without hints')}</button>`}</div>`}
  </section>`;
}
/** @param {HTMLElement} el @param {OnViewQuiz[]} quiz @param {string} key @param {()=>void} fail @param {()=>void} refresh @param {OvRound} [round] */
function ovQuizBind(el,quiz,key,fail,refresh,round){
  const t=ovText;
  const solved=$('[data-quiz-source]',el)?t(' · Документы сверены',' · Documents checked'):t(' · Знатоки маршрута',' · Route experts');
  function show(){
    const answers=ovPlayRead(key,round);
    const score=quiz.filter((q,i)=>answers[i]===String(q.correct)).length;
    $$('[data-question]',el).forEach(row=>{
      const i=Number(row.dataset.question),q=quiz[i],value=answers[i];
      const right=value===String(q.correct);
      $$('[data-answer]',row).forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(String(j)===value));
        b.onclick=()=>{
          const next=ovPlayRead(key,round);
          while(next.length<i)next.push('');
          next[i]=String(j);persist(next);
        };
      });
      const out=$('p',row);
      out.textContent=!value?'':right?t('Верно. ','Correct. ')+t(...q.why):t('Проверьте подпись ещё раз. ','Check the caption again. ')+t(...q.why);
      out.classList.toggle('right',right);
      // No spoilers in a blank round, even in the disclosure's accessible text.
      const revealed=$('.ow-extract',row);
      if(!value)revealed?.remove();
      else if(!revealed&&q.extracts?.length){
        const label=q.extracts.length===1?t('Строка из документа','Read the source'):t('Сопоставить два фрагмента','Compare the two passages');
        out.insertAdjacentHTML('afterend',`<details class="ow-extract"><summary>${label}</summary>
          ${q.extracts.map(([id,original,translation])=>{
            const e=ovEventIndex.get(id);
            if(!e)return '';
            return `<figure>
              <figcaption>${ovSource(e.url,t(...e.title)+' →')}</figcaption>
              <blockquote lang="ru">${esc(original)}</blockquote>
              ${t('',`<div lang="en"><small>Editorial translation</small>${esc(translation)}</div>`)}
            </figure>`;
          }).join('')}</details>`);
      }
    });
    $('#ow-quiz-score',el).textContent=score+' / 3'+(score===3?solved:'');
  }
  /** @param {string[]} answers */
  function persist(answers){if(!ovPlayWrite(key,answers,round))fail();show();refresh();}
  const reset=$('#ow-retry',el);
  if(reset)reset.onclick=()=>{persist([]);focusEl($('[data-answer]',el));};
  show();return show;
}

function ovJournalKeys(){
  const keys=new Set(ovSession.keys());
  try{Object.keys(localStorage).forEach(k=>keys.add(k));}catch{/* session only */}
  return keys;
}
// One pair per city, using only independent listing answers. Prefer the
// current plan in stop order, then use stable IDs. No extra saved award.
/** @param {OnViewPlan} plan @param {Set<string>} [keys] */
function ovListingPairs(plan,keys=ovJournalKeys()){
  /** @type {Map<string,OnViewEvent[]>} */
  const groups=new Map();
  const ids=[...keys].filter(k=>k.startsWith(ovListingPrefix)).map(k=>k.slice(ovListingPrefix.length)).sort();
  const first=plan.stops.map(stop=>ovStopProgramme(plan,stop)?.id);
  for(const id of new Set([...first,...ids])){
    if(!id)continue;
    const q=ovEventQuestionIndex.get(id),e=ovEventIndex.get(id);
    if(!e||!q)continue;
    const city=ovVenue(e.venueId).city;
    const pair=groups.get(city)||[];
    if(pair.length===2||pair.some(x=>x.venueId===e.venueId))continue;
    const answers=ovLocal(ovListingPrefix+id);
    if(answers.length!==1||answers[0]!==String(q.correct))continue;
    pair.push(e);groups.set(city,pair);
  }
  return groups;
}
/** @param {OnViewPlan} plan @param {Set<string>} keys */
function ovListingDiary(plan,keys){
  const t=ovText,city=ovVenue(plan.stops[0]).city;
  const groups=ovListingPairs(plan,keys);
  const earned=[...groups].filter(([,pair])=>pair.length===2);
  const current=groups.get(city)?.length||0,sites=ovListingSites.get(city)?.size||0;
  if(!sites&&!earned.length)return '';
  return `<section class="ow-listing-diary">
    <h4>${t('Две афиши одного города','Two listings in one city')}</h4>
    <p>${t('Ответьте верно на вопросы по двум программам разных площадок одного города. Даты могут различаться. Здесь учитываются ответы в этом браузере. Посещение и состав группы не проверяются.',
      'Answer questions correctly about programmes at two venues in one city. The dates can differ. This mark uses answers in this browser. Attendance and group play are not verified.')}</p>
    ${sites&&current<2?`<small>${esc(ovCity(city))} · ${sites===1?
      t('Вопросы пока есть только по одной площадке.','Only one venue has programme questions so far.'):
      t('Площадки','Venues')+' '+current+'/2'}</small>`:''}
    ${earned.map(([name,pair])=>`<article data-listing-award="${ovSlugs[name]}">
      <h5>${esc(ovCity(name))} · ${t('Две афиши сверены','Two listings checked')}</h5>
      <div>${pair.map(e=>`<div data-listing-source="${e.id}"><small>${esc(ovVenueName(ovVenue(e.venueId)))}</small>
        <strong>${ovSource(ovWalkDocument(plan,e).url,t(...e.title)+' →')}</strong></div>`).join('')}</div>
    </article>`).join('')}
    <button data-listing-return>${t('К текущей прогулке','Back to this walk')} →</button>
  </section>`;
}
/** Read on demand. Earned marks follow the current local answers, never GPS.
 * @param {OnViewPlan} plan @param {string[]} saved */
function ovJournal(plan,saved){
  const t=ovText;
  const templates=OV_WALKS.map(r=>ovStart(r.routeId));
  const personal=saved.map(s=>ovDecode(s.replace(/^join\//,''))).filter(p=>!!p);
  const all=[plan,...personal,...templates];
  const stops=new Map(all.map(p=>[p.stops.join('.'),p.stops]));
  // Recover marked custom itineraries from existing task keys, without
  // persisting a second copy of the plan, its time or its invitation.
  const keys=ovJournalKeys();
  for(const key of keys){
    if(!key.startsWith(ovWalkKey+'.'))continue;
    const parts=key.slice(ovWalkKey.length+1).split('.');
    const lens=parts.pop(),path=parts.join('.');
    if(stops.has(path)||!lens||parts.length<2||parts.length>4)continue;
    const candidate=ovDecode(path+'~'+lens+'~4~~');
    if(candidate)stops.set(path,candidate.stops);
  }
  /** @type {string[]} */
  const pages=[];
  const cities=new Set(),topics=new Set();
  let complete=0,solved=0;
  for(const ids of stops.values()){
    const id=ovRouteId({stops:ids}),test=OV_QUIZZES[id];
    const answers=test?ovLocal(ovWalkKey+'.quiz.'+id):[];
    const right=test?test.filter((q,i)=>String(q.correct)===answers[i]).length:0;
    if(right===3)solved++;
    const city=ovVenue(ids[0]).city;
    const canonical=OV_WALKS.find(r=>r.routeId===id);
    for(const lens of OV_LENSES){
      const progress=ovLocal(ovTaskKey(ids,lens.lensId));
      const n=['0','1','2'].filter(i=>progress.includes(i)).length;
      const questions=!!test&&canonical?.lensId===lens.lensId;
      if(!n&&!(questions&&answers.length))continue;
      if(n===3){cities.add(city);topics.add(lens.lensId);complete++;}
      const route={stops:ids,lensId:lens.lensId,when:'',capacity:4,subject:''};
      const award=n===3||questions&&right===3;
      pages.push(`<a class="ow-stamp" data-earned="${award}" href="#onview/walk/${ovEncode(route)}">
        <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="18" stroke-dasharray="1 3"/>
          <path d="M14 34L20 20L34 14L28 28ZM20 20L28 28M14 34L34 14"/></svg>
        <span><small>${esc(ovCity(city))} · ${esc(t(...lens.name))}</small>
          <strong>${esc(ovWalkTitle(route))} →</strong>
          ${canonical?'':`<small>${esc(ids.map(v=>ovVenueName(ovVenue(v))).join(' → '))}</small>`}
          <small>${t('Наблюдения','Observations')} ${n}/3${questions?t(' · Сверка ',' · Quiz ')+right+'/3':''}</small>
        </span></a>`);
    }
  }
  return `<h3>${t('Полевой дневник','Field journal')}</h3>
    <div class="ow-totals">${[t('Серии наблюдений','Observation sets'),t('Линзы','Lenses'),t('Города','Cities'),t('Сверки в паре','Pair quizzes')].map((label,i)=>`<span>${label}<b>${[complete,topics.size,cities.size,solved][i]}</b></span>`).join('')}</div>
    <p>${t('Отметьте три наблюдения или верно ответьте на все вопросы, чтобы получить золотой оттиск. Здесь видны и свои маршруты с отметками на этом устройстве. Сверка относится к исходной линзе маршрута. Отметки не подтверждают посещение.',
      'Complete three observations or answer every question correctly to earn a gold stamp. Includes custom walks marked on this device. Quizzes belong to the original itinerary lens. Marks do not verify attendance.')}</p>
    ${ovListingDiary(plan,keys)}
    ${pages.length?`<p>${t('Откройте маршрут для новой встречи.','Open an itinerary to plan a new meeting.')}</p><div class="ow-stamps">${pages.join('')}</div>`:''}`;
}

// Each work must be traceable to this particular show. Never select by artist,
// venue or an unlabelled size. A broken or ambiguous deck has no entry point.
/** @param {OvDuet} set */
function ovDuetDeck(set){
  const event=ovEventIndex.get(set.eventId);
  if(!event||event.category!=='exhibition'||ovProvisional(event)||!event.url||set.ids.length!==4)return;
  const cards=[];
  for(const id of set.ids){
    const w=ovWorks.get(id);
    if(!w?.collection?.inventory||!w.collection.url||!w.checked||!event.workIds.includes(id))return;
    const direct=w.show?.url===event.url&&w.show.venueId===event.venueId;
    const label=w.eventSources?.[event.id]||(direct?w.show?.extraUrl:undefined);
    if(!direct&&!label)return;
    // Both translations have to select the same two documents.
    const matches=set.terms.map(pair=>pair.map((words,i)=>
      words.split('|').some(word=>!!word&&w.collection.provenance[i].includes(word))));
    const first=matches.findIndex(pair=>pair.every(Boolean));
    if(first<0||matches[1-first].some(Boolean))return;
    let second;
    if(set.axis==='year'){
      if(!/^\d{4}$/.test(w.year)||w.yearRu&&w.yearRu!==w.year||!set.cut)return;
      second=Number(+w.year>=set.cut);
    }else{
      const d=ovDimensions(w.size);
      if(w.sizeEvidence||w.sizeScope||!d||d.depth||d.panels!==1)return;
      if(set.axis==='width'&&set.cut)second=Number(d.width>=set.cut);
      else if(set.axis==='shape'&&d.width!==d.height)second=Number(d.width>d.height);
      else return;
    }
    cards.push({w,label,number:w.collection.inventory,sides:[first,second]});
  }
  if(new Set(cards.map(c=>c.number)).size!==4||new Set(cards.map(c=>c.sides.join())).size!==4)return;
  return {event,cards,set};
}
/** @typedef {NonNullable<ReturnType<typeof ovDuetDeck>>} OvDuetDeck */
/** @param {OvDuetDeck} deck @param {number} variant */
function ovDuetClues(deck,variant){
  const {set,cards}=deck,t=ovText,first=variant%2,second=Math.floor(variant/2)%2;
  const words=t(...set.terms[first]).split('|').map(s=>t('«'+s+'»','“'+s+'”')).join(t(' или ',' or '));
  const titles=[t('Найдите в записях ','Look for ')+words,
    set.axis==='year'?t('Работы, созданные ','Works made ')+(second?t('в '+set.cut+' году или позже','in '+set.cut+' or later'):t('до '+set.cut+' года','before '+set.cut)):
    set.axis==='width'?t('Ширина ','Width ')+(second?t('от '+set.cut+' см включительно','of '+set.cut+' cm or more'):t('меньше '+set.cut+' см','under '+set.cut+' cm')):
    second?t('Ширина больше высоты','Wider than tall'):t('Высота больше ширины','Taller than wide')];
  const pairs=[first,second].map((v,k)=>cards.filter(card=>card.sides[k]===v));
  const match=pairs[0].filter(c=>pairs[1].includes(c))[0];
  return {titles,pairs,match};
}
/** @param {string[]} stops @param {string[]} [preferred] @param {string} [only] */
function ovDuetList(stops,preferred=[],only=''){
  const decks=[];
  for(const set of OV_DUETS){
    const v=ovEventIndex.get(set.eventId)?.venueId;
    if(!v||!stops.includes(v)||only&&only!==set.eventId)continue;
    const deck=ovDuetDeck(set);
    if(deck)decks.push(deck);
  }
  return decks.sort((a,b)=>Number(preferred.includes(b.event.id))-Number(preferred.includes(a.event.id))||
    Number(ovEventStatus(a.event)==='ended')-Number(ovEventStatus(b.event)==='ended')||
    stops.indexOf(a.event.venueId)-stops.indexOf(b.event.venueId));
}
/** @param {HTMLElement} anchor @param {OvDuetDeck[]} decks @param {boolean} [before] */
function ovDuetEntry(anchor,decks,before=false){
  if(!decks.length)return;
  const t=ovText,b=document.createElement('button');
  b.type='button';b.className='od-play';b.setAttribute('aria-haspopup','dialog');
  b.innerHTML='<span>'+t('Одна работа на двоих','One work, two clues')+'</span>'+
    '<span>'+t('Игра на одном телефоне','Pass and play')+' →</span>';
  b.onclick=()=>ovPlayDuet(b,decks);
  if(before)anchor.before(b);else anchor.after(b);
}
// A single dialog owns all answers. No URL, storage, journal or group changes.
/** @param {HTMLButtonElement} opener @param {OvDuetDeck[]} decks */
function ovPlayDuet(opener,decks){
  const t=ovText,box=document.createElement('dialog');
  box.className='od-game';box.setAttribute('aria-labelledby','od-heading');
  let deck=decks[0],variant=0;
  /** @type {Set<string>[]} */
  const picks=[new Set(),new Set()];
  const title=t('Одна работа на двоих','One work, two clues');
  const labels=[t('История поступления','Acquisition history'),t('Этикетка','Object label')];
  /** @param {string} label @param {string} body @param {string} action @param {()=>void} next */
  function page(label,body,action,next){
    box.innerHTML=`<div class="od-head"><span>${title}</span><button type="button" id="od-close">${t('Закрыть','Close')}</button></div>
      <div class="od-page"><h2 id="od-heading" tabindex="-1" autofocus>${esc(label)}</h2>${body}</div>
      <div class="od-foot"><span id="od-notice" role="status"></span><button type="button" id="od-next">${action}</button></div>`;
    $('#od-close',box).onclick=()=>box.close();
    $('#od-next',box).onclick=next;
    box.scrollTop=0;
    if(box.open)focusEl($('#od-heading',box));
  }
  function intro(){
    variant=0;
    const {event}=deck;
    page(t('Четыре номера, одна работа','Four numbers, one work'),
      `<p>${t('Один читает историю поступления, другой сверяет этикетки. Выберите по два инвентарных номера и найдите общий.',
        'One of you reads acquisition records, the other checks object labels. Pick two inventory numbers each and find the one in common.')}</p>
      ${decks.length===1?`<strong>${esc(t(...event.title))}</strong>`:`<label>${t('Выставка','Exhibition')}
        <select id="od-show">${decks.map(d=>`<option value="${d.event.id}"${d===deck?' selected':''}>${esc(t(...d.event.title))}</option>`).join('')}</select></label>`}
      <div id="od-from"></div>
      <small>${t('Играть можно с улицы. Выставочные документы не гарантируют доступ в зал. Закроете игру — ответы исчезнут.',
        'Play from the street. Exhibition records cannot guarantee access. Closing the game clears your choices.')}</small>`,
      t('Первый ход','First turn'),()=>turn(0));
    const summary=()=>{
      const e=deck.event;
      $('#od-from',box).innerHTML=`${esc(ovVenueName(ovVenue(e.venueId)))}<br>${ovEventStatus(e)==='ended'?t('Архив · ','Archive · '):''}${esc(ovPeriod(e))}`;
    };
    summary();
    const select=$('#od-show',box);
    if(select instanceof HTMLSelectElement)select.onchange=()=>{
      deck=decks.find(d=>d.event.id===select.value)||decks[0];summary();
    };
  }
  /** @param {number} who */
  function turn(who){
    const {titles}=ovDuetClues(deck,variant),mine=picks[who];
    const label=t('Игрок ','Player ')+(who+1)+' · '+labels[who];
    const instruction=t('Выберите 2 из 4.','Pick 2 of 4.')+(who&&deck.set.axis!=='year'?t(' Высота × ширина.',' Height × width.'):'');
    // Different reading orders. Neither the other player's choices nor the
    // solution are rendered until the phone is back with both readers.
    const cards=[...deck.cards].sort((a,b)=>a.number.localeCompare(b.number,'en'));
    if(who)cards.reverse();
    page(titles[who],`<p class="od-turn">${label} · ${instruction}</p>
      <div class="od-cards">${cards.map(({w,number},i)=>`<button type="button" data-od-card="${i}" aria-pressed="false">
        <b>${esc(number)}</b><span>${esc(who?(deck.set.axis==='year'?ovYear(w):ovSize(w)):t(...w.collection.provenance))}</span></button>`).join('')}</div>`,
      who?t('Сравнить вместе','Compare together'):t('Скрыть и передать','Hide and pass'),()=>{
        if(mine.size!==2)return;
        if(who)compare();
        else page(t('Передайте телефон','Pass the phone'),`<p>${t('Первый выбор скрыт. Второму игроку достанутся те же четыре номера с другой частью записи.',
          'The first selection is hidden. The next reader sees the same four numbers with different information.')}</p>`,
          t('Второй ход','Second turn'),()=>turn(1));
      });
    const buttons=$$('[data-od-card]',box);
    function mark(){
      buttons.forEach((b,i)=>{
        const chosen=mine.has(cards[i].number);
        b.setAttribute('aria-pressed',String(chosen));
        b.setAttribute('aria-disabled',String(!chosen&&mine.size===2));
      });
      $('#od-notice',box).textContent=t('Выбрано ','Selected ')+mine.size+' / 2';
      $('#od-next',box).toggleAttribute('disabled',mine.size!==2);
    }
    buttons.forEach((b,i)=>b.onclick=()=>{
      const n=cards[i].number;
      if(mine.has(n))mine.delete(n);else if(mine.size<2)mine.add(n);
      mark();
    });
    mark();
  }
  function compare(){
    const common=[...picks[0]].filter(n=>picks[1].has(n));
    page(t('Какой номер общий?','Which number do you share?'),
      `<div class="od-pairs">${picks.map((picked,i)=>`<div>${labels[i]}<b>${[...picked].map(esc).join(' · ')}</b>
        <button type="button" data-od-edit="${i}">${t('Изменить выбор ','Change picks ')}0${i+1}</button></div>`).join('')}</div>
        <p>${common.length===1?t('Прочтите общий номер вслух и вместе откройте этикетку.','Read the matching number aloud and reveal the label together.'):
          common.length?t('Совпали оба номера. Пересмотрите выбор или откройте разбор.','Both numbers match. Check your picks or see the records.'):
            t('Нет совпадений. Пересмотрите выбор или откройте разбор.','No shared numbers. Check your picks or see the records.')}</p>`,
      t('Сверить с музеем','Check the records'),reveal);
    $$('[data-od-edit]',box).forEach((b,i)=>b.onclick=()=>turn(i));
  }
  function clear(){picks.forEach(s=>s.clear());}
  function reveal(){
    const {titles,pairs,match}=ovDuetClues(deck,variant),{event,cards,set}=deck;
    const exact=pairs.map((pair,i)=>pair.every(c=>picks[i].has(c.number)));
    const correct=exact.every(Boolean);
    const records=[match,...cards.filter(c=>c!==match)];
    page((correct?t('Нашли вместе · ','Found together · '):t('По документам · ','The records point to · '))+match.number,
      `<div class="od-answer"><div>${ovFrame(match.w)}${ovCredit(match.w)}</div>
        <div><strong>${esc(ovTitle(match.w))}</strong><p>${esc(ovArtist(match.w))} · ${esc(ovYear(match.w))}</p>
          <p>${esc(t(...set.together))}</p></div></div>
        ${pairs.map((pair,i)=>`<div class="od-reason">${esc(titles[i])}
          <b>${pair.map(c=>esc(c.number)).join(' · ')}</b>
          <span>${exact[i]?t('Выбор совпал','Your choices match'):t('Вы выбрали ','You chose ')+[...picks[i]].map(esc).join(' · ')}</span></div>`).join('')}
        <div class="od-event">${ovSource(event.url,t(...event.title))}<p>${esc(ovPeriod(event))} · ${ovChecked(event)}</p></div>
        ${records.map(({number,w,label},i)=>`<details${i?'':' open'}><summary>${esc(number)} · ${esc(ovTitle(w))}</summary>
          <p>${esc(ovArtist(w))} · ${esc(ovYear(w))} · ${esc(t(...w.medium))}${set.axis==='year'?'':' · '+esc(ovSize(w))}</p>
          <p>${esc(t(...w.collection.provenance))}</p>
          ${ovSource(w.collection.url,ovVenueName(ovCollectionOwner(w.collection))+' →')}
          ${label&&label!==event.url?ovSource(label,t('Документ выставки →','Exhibition record →')):''}
          <small>${ovChecked(w)}</small></details>`).join('')}
        ${decks.length>1?`<button type="button" id="od-menu">${t('Другая выставка','Another exhibition')}</button>`:''}`,
      t('Поменяться ролями','Swap roles'),()=>{
        variant=(variant+1)%4;clear();turn(0);
      });
    const menu=$('#od-menu',box);
    if(menu)menu.onclick=()=>{clear();intro();};
  }
  $('#v-onview').append(box);
  box.onclose=()=>{clear();box.remove();if(opener.isConnected)focusEl(opener);};
  intro();box.showModal();
}
