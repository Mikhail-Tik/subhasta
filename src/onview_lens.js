/* A walk's stop (formerly City Lens). v67: the bearing sonar (dial, azimuth, compass, camera) is retired from the screen; the stop shows
   the venue, the way on foot (≈ minutes, straight line) and the tasks. The city at large is the navigator (pl_city_streets.js).
   A bearing is a line of sight, never a walking instruction.
   Only public venue keys enter the address. Sensor state is scoped to this view. */
/** @typedef {{lat:number,lon:number}} OvPosition */
/** @param {OvPosition} from @param {OvPosition} to */
function ovBearing(from,to){
  const a=from.lat*ovRad,b=to.lat*ovRad,d=(to.lon-from.lon)*ovRad;
  const h=Math.sin((b-a)/2)**2+Math.cos(a)*Math.cos(b)*Math.sin(d/2)**2;
  const angle=Math.atan2(Math.sin(d)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d));
  return {metres:12742000*Math.asin(Math.sqrt(Math.min(1,h))),bearing:(angle/ovRad+360)%360};
}
/** @param {OnViewVenue} v @param {string} lensId */
function ovThrough(v,lensId){
  // The topics come from exhibition programmes and venue histories.
  // A legacy venue without tags remains visible through the city history lens.
  return v.lensIds?v.lensIds.includes(lensId):lensId==='history';
}
/** @param {string} city @returns {OvPosition} */
function ovSimOrigin(city){
  const [lon,lat]=ovLL(city);
  return {lat,lon};
}
/** @type {{active:boolean,guest:boolean,point?:boolean,eventId?:string,workId?:string,city:string,lensId:string,target:string,heading:number,local:boolean,route?:OnViewPlan,stop?:()=>void}} */
const ovField={active:false,guest:false,city:'Moscow',lensId:'art',target:'',heading:0,local:false};
// Retain only expansion flags and a return link while this tab is open.
// A passage through an event card never needs the user's position or answers.
/** @type {Map<string,Set<string>>} */
const ovTipPanels=new Map();
/** @type {{key:string,href:string,at:number}|undefined} */
let ovTipReturn;
// One explicit trip from the last stop to the challenges. A normal Back
// or a link opened in another tab keeps the walk's ordinary landing position.
let ovChallengeReturn='';
/** @param {HTMLElement} tip @param {string} key */
function ovTipRestore(tip,key){
  const groups=Array.from(tip.querySelectorAll('details'));
  const links=Array.from(tip.querySelectorAll('a[href^="#onview/"]'));
  for(const panel of groups){
    const kind=panel.classList.contains('ol-listing')?'listing':'route';
    panel.open=!!ovTipPanels.get(key)?.has(kind);
    panel.ontoggle=()=>{
      if(!panel.isConnected)return;
      const open=ovTipPanels.get(key)||new Set();
      if(panel.open)open.add(kind);else open.delete(kind);
      ovTipPanels.delete(key);
      if(open.size)ovTipPanels.set(key,open);
      if(ovTipPanels.size>32)ovTipPanels.delete([...ovTipPanels.keys()][0]);
    };
  }
  links.forEach((link,at)=>link.addEventListener('click',event=>{
    if(!(link instanceof HTMLAnchorElement)||!link.closest('details')||!(event instanceof MouseEvent)||
      event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button)return;
    ovTipReturn={key,href:link.hash,at};
  }));
  const pending=ovTipReturn;
  ovTipReturn=undefined;
  if(!pending||pending.key!==key)return;
  const back=links[pending.at];
  if(!(back instanceof HTMLAnchorElement)||back.hash!==pending.href)return;
  const panel=back.closest('details');
  if(panel)panel.open=true;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!back.isConnected||!back.getClientRects().length)return;
    focusEl(back);
    const r=back.getBoundingClientRect();
    if(r.top<92||r.bottom>innerHeight-16)back.scrollIntoView({block:'center',behavior:'instant'});
  }));
}
/** @param {string} path */
function ovFieldOpen(path){
  const [mode,slug,lens,target,code,role,rest]=path.split('/');
  ovSourceReturn=ovField.active&&mode!=='lens'?(ovField.eventId||ovField.workId||''):'';
  ovField.active=mode==='lens';
  if(ovChallengeReturn!=='#onview/'+path)ovChallengeReturn='';
  if(!ovField.active&&ovTipReturn?.href!=='#onview/'+path)ovTipReturn=undefined;
  if(!ovField.active)return false;
  ovField.city=Object.keys(ovSlugs).find(c=>ovSlugs[c]===slug)||'Moscow';
  ovField.lensId=ovLens(lens).lensId;
  ovField.target=ovVenues.get(target)?.city===ovField.city?target:'';
  ovField.heading=0;
  const chosen=ovVenues.get(ovField.target);
  ovField.point=code==='point'||path==='lens/point';
  if(ovField.point&&(!chosen||ovSlugs[chosen.city]!==slug||!ovThrough(chosen,ovField.lensId)))ovField.target='';
  ovField.eventId=(code==='event'||ovField.point)&&ovField.target!==''&&rest===undefined&&chosen&&ovThrough(chosen,ovField.lensId)&&
    ovEventIndex.get(role)?.venueId===chosen.venueId?role:undefined;
  ovField.workId=code==='work'&&rest===undefined&&chosen&&ovThrough(chosen,ovField.lensId)&&
    ovLensVenue(ovWorks.get(role))===chosen.venueId?role:undefined;
  const route=ovDecode(code);
  // A public guest route never carries a host copy ID. Reject extra segments,
  // mismatched stop IDs and malformed plans before rendering any group controls.
  const validRole=role===undefined||role==='guest'&&!route?.copyId;
  ovField.route=route&&validRole&&rest===undefined&&ovSlugs[ovField.city]===slug&&
    route.stops.includes(ovField.target)&&ovVenue(route.stops[0]).city===ovField.city?route:undefined;
  if(code&&code!=='point'&&code!=='event'&&code!=='work'&&!ovField.route){
    ovField.point=true;
    ovField.target='';
  }
  ovField.local=!!ovField.route||ovField.point;ovField.guest=!!ovField.route&&role==='guest';
  ovTrip.plan=undefined;ovState.work=undefined;
  return true;
}
// Never infer an entrance from an institution or a city alone.
/** @param {OnViewItem|undefined} w */
function ovLensVenue(w){return w?.collection&&(w.show?.venueId||w.collection.venueId);}
// Only an explicit activation skips the city overview. No sensor is started.
let ovFastLens='',ovSourceReturn='';
/** @param {HTMLElement} el @param {string} id */
function ovLensShortcut(el,id){
  const a=el.querySelector('.ov-event-lens,.ov-work-lens');
  if(!(a instanceof HTMLAnchorElement))return;
  a.onclick=e=>{
    if(!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)ovFastLens=a.hash;
  };
  if(ovSourceReturn!==id)return;
  ovSourceReturn='';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!a.isConnected||!a.getClientRects().length)return;
    focusEl(a);
    const r=a.getBoundingClientRect();
    if(r.top<90||r.bottom>innerHeight-16)a.scrollIntoView({block:'center',behavior:'instant'});
  }));
}
/** @param {OnViewVenue} v */
function ovVenueLens(v){
  const lens=ovThrough(v,'art')?'art':v.lensIds?.[0]||'history';
  return 'onview/lens/'+ovSlugs[v.city]+'/'+lens+'/'+v.venueId;
}
/** @param {OnViewEvent} e */
function ovEventLens(e){
  return ovVenueLens(ovVenue(e.venueId))+'/event/'+e.id;
}
/** @param {string} id */
function ovFieldPlan(id,view=ovField){
  return {...ovStart(id+'~'+(view.eventId||view.workId||'')),lensId:view.lensId};
}
// A shared stop is a public catalogue reference. Never serialise a plan or a sensor.
/** @param {OnViewVenue} v @param {OnViewEvent} [e] */
function ovPointPath(v,e){
  return ovVenueLens(v)+'/point'+(e?.venueId===v.venueId?'/'+e.id:'');
}
/** Public stops contain no agreed day. Never borrow one from the sender,
 * this device's calendar, the first session or the recipient's other plans.
 * @param {OnViewVenue} v @param {OnViewEvent} [record] */
function ovPointInfo(v,record){
  const t=ovText,e=record?.venueId===v.venueId?record:undefined;
  const active=e&&ovEventStatus(e)!=='ended'?e:undefined;
  const programme=e?(active?t('В афише','Programme'):t('Архив','Archive'))+' · '+t(...e.title):'';
  const entry=active?.entrance?t(...active.entrance):v.outdoorStop?t(...v.outdoorStop):'';
  const terms=active?ovAccessText(active):'';
  const sources=active?.startUrls||{};
  const varies=new Set(Object.values(sources)).size>1;
  const days=[...new Set([...(active?.datedAccess?.days||[]),...(varies?Object.keys(sources):[])])]
    .filter(day=>active&&ovOnDay(active,day)).sort();
  const note=days.length?t('Согласуйте время в чате. По ссылке выберите дату для сверки.','Agree on a time in chat. Open the link to check details by date.'):
    t('Сверьте время в чате, а условия входа у площадки.','Check the time in the chat and admission with the venue.');
  return {e,active,programme,entry,terms,days,note};
}
/** A date selection is local to this panel and does not edit an invitation.
 * @param {HTMLElement} leg @param {OnViewVenue} v @param {OnViewEvent} [e] */
function ovPointGuide(leg,v,e){
  const t=ovText,{entry,terms,days,active}=ovPointInfo(v,e);
  const check=t('Согласуйте день и время встречи в чате.','Agree on a date and time in chat.');
  leg.innerHTML=`<div class="ol-point">
    <div id="ol-point-info">${entry?`<strong>${esc(entry)}</strong>`:''}
      ${terms?`<div>${esc(terms)}</div>`:''}
      <div>${check}</div></div>
    ${days.length?`<select aria-label="${t('Дополнительные сведения по датам','Additional details by date')}">
      <option value="">${t('Сведения по датам','Details by date')}</option>
      ${days.map(day=>`<option value="${day}">${ovDate(day)}</option>`).join('')}
    </select><div role="status"></div>`:active&&(entry||terms)?ovProgrammeSource(active,t('Условия у организатора →','Organiser’s terms →')):''}
  </div>`;
  const select=$('select',leg);
  if(active&&select instanceof HTMLSelectElement)select.onchange=()=>{
    const day=select.value,info=ovDatedAccess(active,day);
    $('[role=status]',leg).innerHTML=days.includes(day)?
      (info?esc(t(...info))+' ':'')+ovSource(active.startUrls?.[day]||active.url,t('Источник · ','Source · ')+ovDate(day)+' →'):'';
  };
}
/** @param {HTMLElement} root @param {OnViewVenue} v @param {number} index @param {OnViewEvent} [event] */
function ovPointPreview(root,v,index,event){
  const t=ovText,{e,programme,entry,terms,note}=ovPointInfo(v,event);
  const url=location.origin+location.pathname+'#'+ovPointPath(v,e);
  const title=t('Предлагаю встретиться здесь','Let’s meet here');
  const name=ovVenueName(v),address=ovCity(v.city)+' · '+t(...v.address);
  const detail=[programme,entry,terms,note].filter(Boolean);
  const text=[title,name,address,...detail].join('\n');
  const qr=/^https?:$/.test(location.protocol)&&ovQrImage(url,t('QR-код места встречи','Meeting point QR code'));
  const box=document.createElement('dialog');
  box.className='ow-change ol-preview';
  box.setAttribute('aria-labelledby','ol-preview-title');
  box.innerHTML=`<small id="ol-preview-title">${t('Сообщение · точка ','Message · stop ')}0${index+1}</small>
    <div class="ow-diff" role="region" tabindex="0" aria-labelledby="ol-preview-title">
      <div class="ol-post"><h2>${title}</h2>
        <strong>${esc(name)}</strong><div>${esc(address)}</div>
        ${detail.map(line=>`<div>${esc(line)}</div>`).join('')}
        <div class="ol-url">${esc(url)}</div></div>
      ${qr?`<div id="ol-scan" class="ow-scan" hidden>${qr}<strong>${esc(name)}</strong><div>${esc(address)}</div></div>`:''}
    </div>
    <p>${t('В ссылке только данные каталога. Дата встречи, маршрут и геопозиция останутся у вас.',
      'Only public details are linked. Your meeting date, itinerary and location stay private.')}</p>
    <div class="ow-actions"><button autofocus data-ol-cancel>${t('Закрыть','Close')}</button>
      ${qr?`<button data-ol-qr aria-controls="ol-scan" aria-expanded="false" aria-label="${t('QR-код места встречи','Meeting point QR code')}">QR</button>`:''}
      <button data-ol-copy>${t('Копировать','Copy')}</button>
      ${typeof navigator.share==='function'?`<button data-ol-send>${t('Поделиться','Share')}</button>`:''}</div>
    <div role="status"></div>`;
  root.append(box);
  box.onclose=()=>box.remove();
  $('[data-ol-cancel]',box).onclick=()=>box.close();
  const status=$('[role=status]',box);
  const toggle=$('[data-ol-qr]',box);
  if(toggle)toggle.onclick=()=>{
    const panel=$('#ol-scan',box);
    panel.hidden=!panel.hidden;
    $$('.ol-post,[data-ol-copy],[data-ol-send]',box).forEach(node=>{node.hidden=!panel.hidden;});
    status.textContent='';
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    toggle.textContent=panel.hidden?'QR':t('Текст','Text');
    toggle.setAttribute('aria-label',panel.hidden?t('QR-код места встречи','Meeting point QR code'):t('Текст сообщения','Message text'));
    $('.ow-diff',box).scrollTop=0;
  };
  $('[data-ol-copy]',box).onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text+'\n'+url);
      status.textContent=t('Адрес и ссылка скопированы.','Address and link copied.');
    }catch{
      if(!box.open)return;
      window.getSelection()?.selectAllChildren($('.ol-post',box));
      status.textContent=t('Скопируйте выделенный текст.','Copy the selected text.');
    }
  };
  const send=$('[data-ol-send]',box);
  if(send)send.onclick=async()=>{
    status.textContent='';
    try{await navigator.share({text,url});}
    catch(err){
      if(!(err instanceof Error&&err.name==='AbortError'))status.textContent=t('Скопируйте сообщение вручную.','Use Copy to share the message.');
    }
  };
  box.showModal();
}
// Preview a single public leg. No private location, guest state or group
// metadata belongs in the directions link or the distance between addresses.
/** @param {HTMLElement} root @param {HTMLElement} opener @param {OnViewPlan} route @param {number} to */
function ovLegPreview(root,opener,route,to){
  const t=ovText,ids=route.stops.slice(to-1,to+1);
  const [a,b]=ids.map(ovVenue);
  const plan={...route,stops:ids};
  const track=ovSections(ids)[0],walk=ovLeg(OV_FOOT[ids[0]][ids[1]]);
  const direct=ovLength(ovBearing(a,b).metres);
  const box=document.createElement('dialog');
  box.className='ow-change ol-preview ol-passage';
  box.setAttribute('aria-labelledby','ol-passage-title');
  box.innerHTML=`<div class="ol-passage-head">
      <h2 id="ol-passage-title">${t('Переход','Walk')} 0${to} → 0${to+1}</h2>
      <button type="button" autofocus>${t('Закрыть','Close')}</button>
    </div>
    <div class="ow-diff" role="region" tabindex="0" aria-label="${t('Между остановками','Between stops')}">
      <dl class="ol-passage-length">
        <div><dt>${t('Пешком','On foot')}</dt><dd>${walk}</dd></div>
        <div><dt>${t('По прямой','Straight line')}</dt><dd>${direct}</dd></div>
      </dl>
      ${track?`<div class="ow-chart">${ovInset(ids,ids[1],new Set(ids),true)}${ovTrailKey(plan)}</div>`:
        `<p>${t('Для этого перехода нет уличного трека. Сверьте путь с картой.','No street path is stored for this leg. Check a map before setting out.')}</p>`}
      ${[a,b].map((v,i)=>`<div class="ol-passage-stop"><span>0${to+i}</span>
        <div><strong>${esc(ovVenueName(v))}</strong>${esc(t(...v.address))}</div></div>`).join('')}
    </div>
    <div class="ol-passage-link">${ovSource(ovWalkingURL(plan),t('Открыть в Google Картах','Open in Google Maps'))}</div>`;
  // Keep the stop numbers from the full walk, even on a two-stop inset.
  box.querySelectorAll('[data-ov-marker] text').forEach((label,i)=>{label.textContent=String(to+i);});
  root.append(box);
  $('button',box).onclick=()=>box.close();
  box.onclose=()=>{box.remove();if(opener.isConnected)focusEl(opener);};
  box.showModal();
}
function ovFieldHash(){
  const s=ovField;
  if(s.point)return s.target?ovPointPath(ovVenue(s.target),ovEventIndex.get(s.eventId||'')):'onview/lens/point';
  // The field lens is personal for host and guests alike. Only the
  // editor can change the agreed challenges in a shared itinerary.
  const lens=s.route?.lensId||s.lensId;
  return 'onview/lens/'+ovSlugs[s.city]+'/'+lens+'/'+s.target+(s.route?'/'+ovEncode(s.route)+(s.guest?'/guest':''):s.eventId?'/event/'+s.eventId:s.workId?'/work/'+s.workId:'');
}
// Bookmarks are local navigation hints. Never use GPS fixes or a sensor
// reading as evidence that a guest reached a stop. Keep at most 20 for 7 days.
const ovResumeKey='subhasta.ov.bookmarks.v1';
/** @param {OnViewPlan} p @param {boolean} guest */
function ovBookmarkId(p,guest){
  // Non-security hash of the public plan. Avoid storing the invitation text.
  let code=14695981039346656037n;
  for(const c of (guest?'guest/':'host/')+ovEncode(p)){
    code=BigInt.asUintN(64,(code^BigInt(c.charCodeAt(0)))*1099511628211n);
  }
  return code.toString(16);
}
/** @param {OnViewPlan} p @param {boolean} guest @param {number} [index] */
function ovBookmark(p,guest,index){
  const key=ovBookmarkId(p,guest),now=Date.now();
  try{
    const raw=JSON.parse(localStorage.getItem(ovResumeKey)||'[]');
    const entries=Array.isArray(raw)?raw.filter(a=>Array.isArray(a)&&a.length===3&&
      typeof a[0]==='string'&&/^[a-f0-9]{1,16}$/.test(a[0])&&Number.isInteger(a[1])&&a[1]>0&&a[1]<4&&
      Number.isFinite(a[2])&&a[2]>now&&a[2]<=now+7*86400000).slice(0,20):[];
    const previous=entries.find(a=>a[0]===key)?.[1];
    if(index===undefined){
      if(entries.length!==raw?.length)localStorage.setItem(ovResumeKey,JSON.stringify(entries));
      return previous<p.stops.length?Number(previous):0;
    }
    const next=entries.filter(a=>a[0]!==key);
    if(index>0&&index<p.stops.length)next.unshift([key,index,now+7*86400000]);
    localStorage.setItem(ovResumeKey,JSON.stringify(next.slice(0,20)));
  }catch{/* A site that cannot retain a bookmark still opens at the meeting point. */}
  return 0;
}
/** @param {OnViewPlan} p @param {number} [index] */
const ovFieldLink=(p,index=0)=>'#onview/lens/'+ovSlugs[ovVenue(p.stops[0]).city]+'/'+p.lensId+'/'+p.stops[index]+'/'+ovEncode(p)+(ovTrip.invite?'/guest':'');
/** A work can have a collection address and a different exhibition venue.
 * A city, institution or thematic route alone cannot establish the building.
 * @param {string|undefined} id @param {string} venueId */
function ovFieldMuseum(id,venueId){
  const w=id?ovWorks.get(id):undefined;
  return w?.collection&&(w.collection.venueId===venueId||w.show?.venueId===venueId)?w:undefined;
}
/** @param {OnViewMuseum} w @param {string} venueId */
function ovFieldRecord(w,venueId){
  const t=ovText,m=w.collection,x=w.show,owner=ovCollectionOwner(m);
  const display=x?.venueId===venueId,collection=m.venueId===venueId;
  const role=display&&collection?t('Собрание и показ','Collection and display'):
    display?t('Адрес показа','Display venue'):t('Адрес собрания','Collection venue');
  const caution=ovDisplayClosed(w)?'':ovCaution(w)?t('В зале временная выставка. Уточните доступность.','Temporary exhibition in this room. Check access.'):
    x?.permanent?t('Сверьте доступность зала перед визитом.','Check gallery access before visiting.'):'';
  return `<div data-ol-work="${w.id}" data-ol-site="${display?(collection?'both':'display'):'collection'}">
    <span class="ov-caption">${role}</span>
    <a href="#onview/${w.id}">${esc(ovArtist(w))} · ${esc(ovTitle(w))}, ${esc(ovYear(w))} →</a>
    <small>${esc(ovVenueName(owner))}${m.inventory?' · '+t('Инв. ','Inv. ')+esc(m.inventory):''}</small>
    <p>${esc(t(...m.provenance))}</p>${ovSource(m.url,t('Музейный каталог →','Museum record →'))}
    ${x?`<p>${esc(ovCity(x.city))} · ${esc(ovShowName(x))} · ${esc(ovDates(x))}</p>${ovBadge(w)}
      ${caution?`<p>${caution}</p>`:''}
      ${ovSource(x.url,t('Сведения о показе →','Display record →'))}`:ovBadge(w)}
    <small>${esc(ovChecked(w))}</small>
  </div>`;
}
/** @param {OnViewVenue} v @param {OnViewPlan} [plan] @param {string} [day] @param {boolean} [point] */
function ovFieldNote(v,plan,day,point=false){
  const t=ovText;
  const all=OV_EVENTS.filter(e=>e.venueId===v.venueId);
  const order={current:0,scheduled:1,upcoming:2,ended:3};
  const picked=plan&&ovStopProgramme(plan,v.venueId);
  const visit=day||plan?.when.slice(0,10);
  const options=visit?ovVisitOptions(v.venueId,visit):[];
  const e=picked||(visit?options[0]:all.sort((a,b)=>order[ovEventStatus(a)]-order[ovEventStatus(b)]||(ovEventStatus(a)==='ended'?b.to.localeCompare(a.to):a.from.localeCompare(b.from)))[0]);
  const linked=e?.workIds.map(id=>ovWorks.get(id)).find(w=>w?.collection&&w.show?.venueId===v.venueId);
  const theme=plan?.subject?ovWorks.get(plan.subject):undefined;
  const source=theme?.sale?theme:undefined;
  const atSale=source?.sale?.venueId===v.venueId;
  const atDisplay=source?.show?.venueId===v.venueId;
  const subject=ovFieldMuseum(plan?.subject,v.venueId);
  const match=subject||linked||ovAll.find(w=>w.show?.venueId===v.venueId&&ovAvailable(w)&&w.collection)||
    ovAll.find(w=>w.collection?.venueId===v.venueId);
  return `<div class="ol-facts">
    ${source?.sale&&(atSale||atDisplay)?`<div class="ol-lot">
      <span class="ov-caption">${atSale?t('Место торгов','Auction venue'):t('Место показа','Display venue')}</span>
      <a href="#onview/${source.id}">${esc(ovArtist(source))} · ${esc(ovTitle(source))} →</a>
      ${atSale?`<p>${ovDate(source.sale.date)} · ${esc(ovLot(source.sale))} · ${ovPrice(source.sale)} ${t('с комиссией покупателя','including buyer’s premium')}</p>
        ${ovSource(ovSaleDocuments(source.sale).result,t('Результат торгов','Auction result'))}`:source.show?`<p>${esc(ovShowName(source.show))} · ${ovDates(source.show)} · ${ovDisplayLabel(source)}</p>
        ${ovSource(source.show.url,t('Документ показа','Display record'))}`:''}</div>`:''}
    ${subject?ovFieldRecord(subject,v.venueId):!atSale&&!atDisplay&&match?.collection?`<div><span class="ov-caption">${t('Провенанс','Provenance')}</span>
      <a href="#onview/${match.id}">${esc(ovArtist(match))} · ${esc(ovTitle(match))} →</a>
      <p>${esc(t(...match.collection.provenance))}</p>${match.show?esc(ovCity(match.show.city))+' · '+esc(ovHall(match.show))+' · ':''}${ovBadge(match)}</div>`:''}
    ${e?`<div><span class="ov-caption">${ovEventLabel(e)} · ${ovPeriod(e)}</span>
      <a href="#onview/events/${e.id}">${esc(t(...e.title))} →</a>
      ${!point&&(picked||visit)?`<p>${picked?(ovField.eventId?t('Выбрано в афише','Calendar selection'):t('Выбрано для прогулки','Walk selection')):t('В день посещения','Visit day')}${visit?' · '+ovDate(visit)+' · '+(ovOnDay(e,visit)?t('В программе. Уточните время.','Listed. Check the time.'):t('Сеанс не подтверждён.','Session unconfirmed.')):''}</p>`:''}
      ${point?'':ovProgrammeTerms(e,true,visit)+ovDoor(e,visit)}
      <p>${esc(t(...e.description[0]))}</p>
      ${e.category==='exhibition'&&ovEventStatus(e)!=='ended'?`<p>${ovOpeningCaveat()}</p>`:''}</div>`:''}
    ${visit&&options.some(x=>x!==e)?`<div><span class="ov-caption">${t('Ещё в день посещения','Also on the visit day')} · ${ovDate(visit)}</span>
      ${options.filter(x=>x!==e).map(x=>`<a href="#onview/events/${x.id}">${esc(t(...x.title))} →</a>`).join('')}</div>`:''}
    ${visit&&!options.length?`<div>${ovDate(visit)} · ${t('Подтверждённых сеансов нет.','No confirmed sessions.')} ${ovSource(v.url,t('Сверить у площадки →','Check with the venue →'))}</div>`:''}
    ${!visit&&!match&&!e?`<p>${t('Программы с подтверждёнными датами пока нет. Сверьте время визита с площадкой.','No dated programme in this edition. Check visiting hours with the venue.')}</p>`:''}
  </div>`;
}
/** @param {HTMLElement} el */
function ovFieldView(el){
  const t=ovText;
  // A location-based preview is isolated from the address bar, browser
  // history and layer links. Only an explicit venue choice promotes it.
  let s=ovField;
  if(s.point&&!s.target){
    ovFastLens='';
    el.innerHTML=ovHeader()+`<div class="ow ol"><h2>${t('Не нашли место встречи','Meeting point unavailable')}</h2>
      <p>${t('Попросите прислать адрес ещё раз.','Ask for the address again.')}</p></div>`;
    ovBindLayers(el);
    return;
  }
  const directions=t('С СВ В ЮВ Ю ЮЗ З СЗ','N NE E SE S SW W NW').split(' ');
  const cities=[...new Set(OV_VENUES.map(v=>v.city))].sort((a,b)=>ovCity(a).localeCompare(ovCity(b),L10N.lang));
  const pins=OV_VENUES.map(v=>({origin:v.city,destination:''}));
  let origin=ovSimOrigin(s.city),accuracy=0;
  /** @type {OnViewVenue[]} */
  let local=[];
  /** @type {OnViewVenue|undefined} */
  let target;
  el.innerHTML=ovHeader()+`<div class="ow ol">
    <div class="ow-bar">
      <select id="ol-city" aria-label="${t('Город','City')}">${cities.map(c=>`<option value="${c}">${esc(ovCity(c))}</option>`).join('')}</select>
      <div class="ow-lenses">${OV_LENSES.map(l=>`<button data-ol-lens="${l.lensId}">${t(...l.name)}</button>`).join('')}</div>
      <div class="ol-tabs"><button data-ol-layer="globe">${t('Глобус','Globe')}</button><button data-ol-layer="map">${t('План города','City map')}</button></div>
    </div>
    <div id="ol-choice" role="status" aria-atomic="true"></div>
    <div id="ol-route"></div>
    <div class="ol-stage">
      <div class="ol-left">${ovMapShell(true)}<div id="ol-map" class="ow-chart" hidden></div></div>
      <section class="ol-scope" aria-label="${t('Остановка','Stop')}">
        <video id="ol-video" muted playsinline hidden></video>
        <div class="ol-reticle">
          <div class="ow-row"><span>${t('Остановка прогулки','Walk stop')}</span><span id="ol-mode"></span></div>
          <div class="ol-radar">
            <svg viewBox="-150 -122 300 244" aria-hidden="true">
              <path d="M-142 0H142M0-113V113" stroke="currentColor" opacity=".22"/>
              <circle r="88"/><circle r="58" stroke-dasharray="1 4"/><circle r="27" opacity=".38"/>
              <path d="M0 0L-43 -77A88 88 0 0 1 43 -77Z" fill="#edcc8515" stroke="#efd09855"/>
              <g id="ol-dial">
                ${Array.from({length:72},(_,i)=>`<path transform="rotate(${i*5})" d="M0 -88V-${i%9===0?98:i%3===0?94:91}" opacity="${i%9===0?1:.55}"/>`).join('')}
              </g>
              <g id="ol-cardinals"></g>
              <g id="ol-dots"></g>
              <g id="ol-pointer"><path id="ol-spread" fill="#efd09845" stroke="#efd09899" stroke-width=".75"/><path d="M0-86L6-70L0-73L-6-70Z" fill="currentColor"/><path d="M0 -67V-16" stroke-dasharray="2 3"/></g>
              <circle r="5" fill="#b8e4cf" stroke="none"/>
            </svg>
          </div>
          <div class="ol-target-nav"><button data-ol-step="-1" aria-label="${t('Предыдущая цель','Previous target')}">←</button><div id="ol-target" role="status" aria-atomic="true"></div><button data-ol-step="1" aria-label="${t('Следующая цель','Next target')}">→</button></div>
          <div id="ol-street"></div>
          <a id="ol-back" hidden></a>
          <div id="ol-leg" class="ow-row"></div>
          <button id="ol-meet" type="button" aria-haspopup="dialog" hidden>${t('Поделиться адресом','Share this stop')}</button>
          <div id="ol-arrival" role="status"></div>
          <div id="ol-reference"></div>
          <div class="ow-row ol-readout"><span id="ol-angle"></span><strong id="ol-delta"></strong><span id="ol-range" aria-describedby="ol-reference"></span></div>
          <div id="ol-precision"></div>
          <label class="ol-heading">${t('Азимут','Heading')} <input id="ol-heading" type="range" min="0" max="359" step="1" value="${s.heading}"><output for="ol-heading"></output></label>
          <div class="ol-switches">
            <button id="ol-geo" aria-pressed="false">${t('Геопозиция','Location')}</button>
            <button id="ol-compass" aria-pressed="false">${t('Компас','Compass')}</button>
            <button id="ol-camera" aria-pressed="false">${t('Камера','Camera')}</button>
          </div>
          <div class="ol-message" role="status"></div>
        </div>
      </section>
    </div>
    <div id="ol-tip"></div>
    <div class="ol-policy"><span id="ol-origin"></span> ${t('Расстояния по прямой. Включайте датчики только на остановке. Данные остаются на устройстве.','Straight-line distances. Stop walking before using sensors. Readings stay on this device.')}</div>
    <div class="ol-lower"><aside><div class="ow-row"><span>${t('Рядом','Nearby')}</span><span id="ol-count"></span></div><div id="ol-list"></div></aside><div id="ol-place"></div></div>
  </div>`;
  ovBindLayers(el);
  const city=/** @type {HTMLSelectElement} */($('#ol-city',el));
  const slider=/** @type {HTMLInputElement} */($('#ol-heading',el));
  const dial=$('#ol-dial',el),pointer=$('#ol-pointer',el),dots=$('#ol-dots',el);
  const video=/** @type {HTMLVideoElement} */($('#ol-video',el));
  const notice=$('.ol-message',el);
  const geo=$('#ol-geo',el),compass=$('#ol-compass',el),camera=$('#ol-camera',el);
  const heading=$('output',el),delta=$('#ol-delta',el),angle=$('#ol-angle',el),range=$('#ol-range',el);
  let alive=true,generation=0,frame=0,watch=-1,usingCompass=false,headingSeen=false,compassTimer=0;
  /** @type {MediaStream|undefined} */
  let stream;
  /** @param {HTMLElement} b @param {boolean} on */
  const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
  // The simulation starts at the previous waypoint in itinerary order,
  // even after a reload or a backwards step. A GPS fix takes precedence.
  const departure=()=>Math.max(0,(s.route?.stops.indexOf(s.target)??0)-1);
  const site=()=>s.route?ovVenue(s.route.stops[departure()]):ovSimOrigin(s.city);
  origin=site();
  /** @param {OnViewVenue} v */
  const distance=v=>ovBearing(origin,v);
  /** @param {number} n */
  const degrees=n=>String(Math.round(n)%360).padStart(3,'0')+'°';
  const mode=$('#ol-mode',el),cardinals=$('#ol-cardinals',el);
  cardinals.innerHTML=directions.map((n,i)=>i%2?'':'<text>'+n+'</text>').join('');
  const labels=Array.from(cardinals.children);
  /** @param {HTMLElement} node @param {string} value */
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  // Only project() changes the target or the observer's position. Compass
  // frames rotate that projection at full precision, including sub-degree turns.
  let dialHeading=NaN,bearing=0,stationary='';
  function turn(){
    const h=s.heading;
    if(h!==dialHeading){
      dialHeading=h;
      const value=String(Math.round(h)%360);
      if(slider.value!==value)slider.value=value;
      write(heading,degrees(h));
      const rotation='rotate('+(-h)+')';
      dial.setAttribute('transform',rotation);
      dots.setAttribute('transform',rotation);
      labels.forEach((label,i)=>{
        const a=(i*90-h)*ovRad;
        label.setAttribute('transform','translate('+(111*Math.sin(a))+' '+(-111*Math.cos(a))+')');
      });
    }
    const d=ovWrap(bearing-h);
    if(!stationary)pointer.setAttribute('transform','rotate('+d+')');
    write(delta,stationary||(Math.abs(d)<4?t('Прямо','Ahead'):(d<0?'← ':'')+Math.round(Math.abs(d))+'°'+(d>0?' →':'')));
    write(mode,[accuracy?'GPS':t('Модель','Simulated'),headingSeen?t('компас','compass'):t('вручную','manual')].join(' · '));
  }
  function project(){
    // Angle subtended by the reported location uncertainty on a local
    // tangent plane. This is not a measurement of compass accuracy.
    const cone=$('#ol-spread',el),caption=$('#ol-precision',el);
    const arrow=target?distance(target):null;
    const metres=arrow?.metres||0;
    bearing=arrow?.bearing||0;
    stationary=!arrow?t('Нет точек','No stops'):metres>Math.max(5,accuracy)?'':
      accuracy?t('В пределах точности','Within accuracy'):s.route&&s.target===s.route.stops[0]?t('Старт','Start'):t('У цели','At target');
    pointer.style.visibility=stationary?'hidden':'visible';
    write(angle,stationary?'':directions[Math.round(bearing/45)%8]+' '+degrees(bearing));
    write(range,!arrow?'':metres<20?(stationary||t('У цели','At target')):ovxWalk(metres)+t(' пешком',' on foot')+' · '+ovLength(metres));
    cone.removeAttribute('d');caption.textContent='';
    if(target&&accuracy){
      if(metres<=Math.max(5,accuracy)){
        caption.textContent=t('Точка в пределах погрешности. Сверьте адрес с табличкой на здании.',
          'Inside the location margin. Check the street number on the building.');
      }else if(metres<50000){
        const spread=Math.asin(accuracy/metres),dx=85*Math.sin(spread),dy=-85*Math.cos(spread);
        cone.setAttribute('d','M0 0 L'+(-dx)+' '+dy+' A85 85 0 0 1 '+dx+' '+dy+'Z');
        const label='±'+Math.ceil(spread/ovRad)+'°';
        caption.textContent=t('Разброс из-за GPS около ','Estimated GPS bearing margin ')+label+
          t('. Погрешность компаса отдельно.',' · excludes compass error.');
      }else caption.textContent=t('До цели больше 50 км. Проверьте город.','Target over 50 km away. Check the city.');
    }
    const max=Math.max(1,...local.map(v=>distance(v).metres));
    dots.innerHTML=local.map(v=>{
      const {metres,bearing}=distance(v),r=80*Math.sqrt(metres/max);
      return `<circle cx="${r*Math.sin(bearing*ovRad)}" cy="${-r*Math.cos(bearing*ovRad)}" r="${v===target?5:2.3}" fill="${v===target?'#ffe6aa':'#b8e4cf'}" opacity="${v===target?1:.7}"/>`;
    }).join('');
    const from=String(departure()+1).padStart(2,'0');
    $('#ol-reference',el).textContent=!target?'':accuracy?t('По прямой от вас · GPS ± ','Straight line from you · GPS ± ')+ovLength(accuracy):
      s.route?t('По прямой от точки ','Straight line from stop ')+from:t('По прямой от центра города','Straight line from city centre');
    $('#ol-origin',el).textContent=accuracy?t('Моя позиция','My location')+' ± '+ovLength(accuracy)+'.':s.route?t('Симуляция от точки ','Simulated from stop ')+from+' · '+ovVenueName(ovVenue(s.route.stops[departure()]))+'.':t('Расстояния — от центра города.','Distances from the city centre.')+' ';
    $$('[data-ol-id]',el).forEach(b=>{
      if(b.dataset.olId&&b.lastElementChild)b.lastElementChild.textContent=ovLength(distance(ovVenue(b.dataset.olId)).metres);
    });
    // A queued compass frame will use this projection. Keep its handle so
    // a simultaneous GPS fix cannot enqueue a second turn or evade cancellation.
    if(!frame)turn();
  }
  function showMap(){
    const map=$('#ol-map',el);
    $('.ol-left .ov-map',el).hidden=s.local;map.hidden=!s.local;
    pressed($('[data-ol-layer=globe]',el),!s.local);pressed($('[data-ol-layer=map]',el),s.local);
    if(!s.local){ovScene?.showCity(s.city);return;}
    const focused=map.contains(document.activeElement)?document.activeElement?.getAttribute('data-ov-marker'):'';
    const ids=local.map(v=>v.venueId);
    map.innerHTML=`<div class="ow-row"><span>${esc(ovCity(s.city))}</span><span>${t('Схема','Diagram')} · ${ids.length}</span></div>${ovInset(ids,s.target,new Set(ids),!!s.route,true)||
      `<p>${target?esc(ovVenueName(target)):t('Смените линзу или город.','Try another lens or city.')}</p>`}
      <div class="ow-row">${target?`${ids.length>12?(ids.indexOf(s.target)+1)+' · ':''}${esc(ovVenueName(target))}`:''}</div>${s.route?ovTrailKey(s.route):''}`;
    // A single Tab stop for the whole diagram. Arrow keys move focus in
    // numbered order. A venue is selected only on Enter or Space.
    const markers=Array.from(map.querySelectorAll('g[data-ov-marker]'));
    const graphic=map.querySelector('svg.ov-inset');
    if(!graphic||!markers.length)return;
    graphic.setAttribute('role','group');
    graphic.setAttribute('aria-label',t('Площадки. Стрелки для перехода, Enter для выбора.','Venues. Arrow keys to move, Enter to select.'));
    const cursor=focused&&ids.includes(focused)?focused:s.target;
    /** @param {number} at */
    function moveTo(at){
      const point=markers[(at+markers.length)%markers.length];
      markers.forEach(m=>m.setAttribute('tabindex',m===point?'0':'-1'));
      if(point instanceof SVGElement)point.focus({preventScroll:true});
    }
    markers.forEach((g,i)=>{
      const id=ids[i];
      g.setAttribute('role','button');
      g.setAttribute('aria-label',(i+1)+' · '+ovVenueName(local[i]));
      g.setAttribute('aria-pressed',String(id===s.target));
      g.setAttribute('tabindex',cursor===id?'0':'-1');
      g.addEventListener('click',()=>choose(id));
      g.addEventListener('keydown',e=>{
        if(!(e instanceof KeyboardEvent)||e.metaKey||e.ctrlKey||e.altKey)return;
        const key=e.key;
        if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End','Enter',' '].includes(key))return;
        e.preventDefault();e.stopPropagation();
        if(key==='Enter'||key===' '){choose(id);return;}
        moveTo(key==='Home'?0:key==='End'?markers.length-1:i+(key==='ArrowRight'||key==='ArrowDown'?1:-1));
      });
    });
    if(focused&&ids.includes(focused))moveTo(ids.indexOf(focused));
  }
  /** @type {((key:string|null)=>void)|undefined} */
  let syncTip;
  /** @param {StorageEvent} event */
  const syncProgress=event=>syncTip?.(event.key);
  window.addEventListener('storage',syncProgress);
  // A stop change replaces the question DOM. Keep only disclosure flags
  // for the duration of this view, never answers or excerpts.
  /** @type {Set<string>} */
  const openPassages=new Set();
  function detail(){
    syncTip=undefined;
    const panel=$('#ol-place',el);
    $$('[data-ol-step]',el).forEach(b=>{if(b instanceof HTMLButtonElement)b.disabled=local.length<2;});
    const v=target;
    const leg=$('#ol-leg',el),tip=$('#ol-tip',el);
    $$('[data-question]',tip).forEach(row=>{
      const id=row.dataset.question;
      if(id===undefined)return;
      if($('.ow-extract[open]',row))openPassages.add(id);else openPassages.delete(id);
    });
    leg.textContent=tip.textContent='';
    const meet=$('#ol-meet',el);
    meet.hidden=true;meet.onclick=null;
    if(s.point&&v){
      ovPointGuide(leg,v,ovEventIndex.get(s.eventId||''));
      slider.setAttribute('aria-describedby','ol-street ol-point-info');
    }else slider.removeAttribute('aria-describedby');
    if(s.route&&v){
      const ids=s.route.stops,idx=ids.indexOf(v.venueId);
      // Preview is an explicit choice of this stop, never a nearby GPS suggestion.
      if(s===ovField&&idx>=0){
        const event=ovStopProgramme(s.route,v.venueId);
        meet.hidden=false;
        meet.onclick=()=>ovPointPreview($('.ol',el),v,idx,event);
      }
      leg.innerHTML=`<span>${idx+1} / ${ids.length}</span>${idx>0?
        `<button type="button" data-ol-leg-open aria-haspopup="dialog">
          <b>${ovSections(ids)[idx-1]?t('Схема','Map'):t('Переход','Leg')} 0${idx} → 0${idx+1}</b>
          ${t('Пешком','On foot')} · ${ovLeg(OV_FOOT[ids[idx-1]][ids[idx]])}</button>`:
        `<span>${t('Место встречи','Meeting point')}</span>`}`;
      const route=s.route,preview=$('[data-ol-leg-open]',leg);
      if(preview)preview.onclick=()=>ovLegPreview($('.ol',el),preview,route,idx);
      const round=ovRoundFor(s.route,s.guest);
      const key=ovTaskKey(ids,s.lensId),done=ovObservations(key,round);
      const tasks=ovLens(s.lensId).prompts;
      // The final stop always has the last prompt. For two stops the first
      // has one and the last has two. Four stops leave the meeting point free.
      const slots=ovTaskSlots(ids.length);
      const guide=ovQuizGuide(ids),quiz=guide?.quiz;
      const subset=guide?.order.filter(i=>guide.sites[i]===v.venueId);
      const listing=ovEventQuestions(s.route,v.venueId);
      tip.innerHTML=`<h2 class="ol-tasks-heading">${t('Задания на остановке','At this stop')}</h2>
        ${round?`<p>${t('Партия с друзьями · без записи в дневник','Playing with friends · outside your journal')}</p>`:''}
        <div class="ow-row"><span>${t('Наблюдения','Observations')}</span><output>${done.size} / 3</output></div>
        ${slots.map((at,i)=>at!==idx?'':`<button data-ol-task="${i}" aria-pressed="${done.has(String(i))}"><span>0${i+1}</span> ${esc(t(...tasks[i]))}</button>`).join('')}
        ${guide&&subset?.length?`<details class="ol-quiz"><summary>${t('Разобрать источник','Read the source')} · ${subset.length}</summary>${ovQuizMarkup(guide,s.route,subset)}</details>`:''}
        ${listing?`<details class="ol-quiz ol-listing"><summary>${t('Задание на этой остановке','Challenge at this stop')}</summary>${listing}</details>`:''}
        ${idx+1<ids.length?`<button data-ol-next>${t('Дальше','Next')} · ${esc(ovVenueName(ovVenue(ids[idx+1])))} · ${ovLeg(OV_FOOT[v.venueId][ids[idx+1]])} →</button>`:
          `<a href="#onview/${s.guest?'join':'walk'}/${ovEncode(s.route)}">${t('К заданиям прогулки','Back to challenges')} →</a>`}`;
      ovTipRestore(tip,(s.guest?'guest/':'host/')+ovEncode(s.route)+'/'+v.venueId);
      $$('[data-ol-task]',tip).forEach(b=>b.onclick=()=>{
        const i=b.dataset.olTask||'0';
        if(!ovMark(key,i,b.getAttribute('aria-pressed')!=='true',round))notice.textContent=t('Прогресс сохранится до перезагрузки.','Progress lasts until reload.');
        syncTip?.(key);
      });
      const quizKey=ovWalkKey+'.quiz.'+guide?.source.routeId;
      const syncQuiz=quiz&&subset?.length?ovQuizBind(tip,quiz,quizKey,()=>{
        notice.textContent=t('Ответы сохранятся до перезагрузки.','Answers last until reload.');
      },()=>{},round):undefined;
      for(const id of openPassages){
        const passage=tip.querySelector('[data-question="'+id+'"] .ow-extract');
        if(passage instanceof HTMLDetailsElement)passage.open=true;
      }
      const syncListing=listing?ovBindEventQuestions(tip,()=>{
        notice.textContent=t('Ответ сохранится до перезагрузки.','Your answer lasts until reload.');
      },undefined,round):undefined;
      syncTip=changed=>{
        syncListing?.(changed);
        if(!changed||changed===quizKey)syncQuiz?.();
        if(changed&&changed!==key)return;
        const current=ovObservations(key,round);
        $$('[data-ol-task]',tip).forEach(b=>pressed(b,current.has(b.dataset.olTask||'')));
        $('output',tip).textContent=current.size+' / 3';
      };
      const challenges=$(':scope > a',tip);
      if(challenges instanceof HTMLAnchorElement)challenges.onclick=e=>{
        if(!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)ovChallengeReturn=challenges.hash;
      };
      const next=$('[data-ol-next]',tip);
      if(next)next.onclick=()=>{choose(ids[idx+1]);focusEl(slider);scrollToEl($('.ol-scope',el));};
    }
    $('#ol-arrival',el).textContent='';
    $('#ol-street',el).textContent=v?t(...v.address):'';
    const source=$('#ol-back',el);
    const event=s.eventId?ovEventIndex.get(s.eventId):undefined;
    const work=ovFieldMuseum(s.workId||s.route?.subject,s.target);
    source.hidden=!event&&!work;
    source.textContent='';
    if(event||work){
      source.setAttribute('href','#onview/'+(event?'events/'+event.id:work?.id));
      const label=s.route?t('Тема прогулки','Walk theme'):t('К работе','Work');
      const name=event?t('К событию','Event')+' · '+t(...event.title):work?label+' · '+ovTitle(work):'';
      const status=event?ovEventLabel(event):work?esc(work.show?.venueId===s.target&&!ovCaution(work)?
        ovDisplayLabel(work):t('Доступ к работе не подтверждён','Access to this work is unconfirmed')):'';
      source.innerHTML=`<span>← ${esc(name)}</span><small>${status}</small>`;
      source.title=name;
    }else{source.removeAttribute('href');source.removeAttribute('title');}
    $('#ol-target',el).textContent=v?ovVenueName(v):t('Выберите другую линзу','Try another lens');
    if(!v){
      panel.innerHTML=`<h2>${t('У этой линзы пока нет адресов в городе','No venues for this lens in this city yet')}</h2><button id="ol-all">${t('Все площадки города','All city venues')}</button>`;
      $('#ol-all',el).onclick=()=>{
        changeLens('history');
        focusEl($('[data-ol-lens="history"]',el));
        scrollToEl($('.ol .ow-bar',el));
      };
      return;
    }
    const p=s.route||ovFieldPlan(v.venueId,s);
    const bridge=ovBridge({...p,lensId:s.lensId},v.venueId);
    const times=ovWalkArrivals(p),at=times.findIndex(row=>row.venueId===v.venueId);
    const arrival=times[at],bounds=ovVisitBounds(p,times),bound=bounds.find(b=>b.index===at);
    // Show the departure deadline before the action that leaves this stop.
    if(s.route&&at>=0)tip.querySelector('[data-ol-next]')?.insertAdjacentHTML('beforebegin',ovDepartureLine(at+1,times,bounds,true));
    if(bound&&(ovEntryRisk(bound)||ovWaitShiftsSession(arrival,bound))){
      $('#ol-arrival',el).textContent=ovWaitText(bound,times);
    }else if(arrival&&(ovEntryRisk(arrival)||arrival.starts)){
      $('#ol-arrival',el).textContent=t('По плану ','Planned ')+ovArrivalClock(arrival,p.when.slice(0,10))+' · '+ovArrivalLabel(arrival);
    }
    // Keep the calendar day in this tab. A shared point has no visit date.
    const visit=arrival?.day||(!s.route&&!s.point&&event&&ovDiary.event===event?ovDiary.day||ovDays.get(v.city)||NOW:'');
    panel.innerHTML=`<article data-venue-id="${bridge.venueId}" data-route-id="${bridge.routeId}" data-lens-id="${bridge.lensId}" data-lat="${bridge.lat}" data-lon="${bridge.lon}">
      <div class="ow-row"><span>${esc(ovCity(v.city))}</span><span>${esc(ovxDistrictOf(v.venueId)?.name||ovxKind(v.venueId))}</span></div>
      <h2>${esc(ovVenueName(v))}</h2>${ovSource(v.url,t(...v.address)+' →')}
      ${s.point?'':ovVisitWarning(v,visit||p.when.slice(0,10)||ovDays.get(v.city)||NOW,s.eventId?ovEventIndex.get(s.eventId):ovStopProgramme(p,v.venueId))}
      ${ovWaitLine(bound,times)}
      ${arrival&&ovEntryRisk(arrival)?`<p class="ow-unconfirmed">${t('Пешком без остановок','Walking without stops')} · ${esc(ovArrivalClock(arrival,p.when.slice(0,10)))} · ${esc(ovArrivalLabel(arrival))}</p>`:''}
      ${v.outdoorStop&&!s.point?`<p>${esc(t(...v.outdoorStop))}</p>`:''}
      <div class="ol-links">${s.point?'':`<a href="#onview/${s.guest?'join':'walk'}/${ovEncode(p)}" >${s.route?t('К прогулке','Back to walk'):t('Собрать прогулку','Plan a walk')} →</a>`}
        <a href="${ovxHref(v)}">${t('Площадка на плане города','The venue on the city plan')} →</a>
        ${ovxScene(v)?plSceneLink(ovxScene(v).id,L10N.lang==='ru'):''}</div>
      ${s.route||s.point?'':ovExtendWalk(v.venueId,s.eventId||s.workId)}${s.point&&!event?'':ovFieldNote(v,p,visit,!!s.point)}
    </article>`;
    if(!s.point)ovDuetEntry($('.ol-links',panel),ovDuetList([v.venueId],[event?.id||ovStopProgramme(p,v.venueId)?.id||'']));
  }
  function explainChoice(){
    const choice=$('#ol-choice',el);
    const personal=s.route&&s.lensId!==s.route.lensId;
    choice.innerHTML=personal&&s.route?`<span class="ol-personal">${t('Личная линза. В ссылке останется «','Personal lens. The link keeps “')}${esc(t(...ovLens(s.route.lensId).name))}${t('». Отметки сохранятся у вас.','”. Marks stay on this device.')}</span>`:
      s!==ovField?`<span>${t('Выбор по GPS виден только вам.','GPS preview is private.')}</span>${target?` <button id="ol-pin">${t('Закрепить эту площадку в ссылке','Put this venue in the link')}</button>`:''}`:'';
    if(s!==ovField&&target)$('#ol-pin',choice).onclick=()=>{
      choose(s.target);
      focusEl($('[data-ol-lens][aria-pressed="true"]',el));
    };
    $$('[data-ol-lens]',el).forEach(button=>{
      if(choice.textContent)button.setAttribute('aria-describedby','ol-choice');
      else button.removeAttribute('aria-describedby');
    });
  }
  // Scroll only the venue rail, never the page. Preserve keyboard focus
  // when GPS changes the order beneath a reader.
  const rail=$('#ol-list',el);
  let followSelection=true,railWidth=rail.clientWidth;
  // An intentional scroll away from the selection must survive reflow.
  rail.onscroll=()=>{
    if(rail.clientWidth!==railWidth)return;
    const row=$('[aria-pressed="true"]',rail);
    if(!row)return;
    const view=rail.getBoundingClientRect(),item=row.getBoundingClientRect();
    followSelection=item.top>=view.top-1&&item.bottom<=view.bottom+1;
  };
  const railResize=new ResizeObserver(()=>{
    if(rail.clientWidth===railWidth||!rail.clientWidth)return;
    railWidth=rail.clientWidth;
    if(alive&&followSelection)revealVenue();
  });
  railResize.observe(rail);
  function revealVenue(){
    const list=$('#ol-list',el),row=$('[aria-pressed="true"]',list);
    if(!row||!list.clientHeight||list.contains(document.activeElement)&&document.activeElement!==row)return;
    const view=list.getBoundingClientRect(),item=row.getBoundingClientRect();
    if(item.top<view.top)list.scrollTop+=Math.floor(item.top-view.top);
    else if(item.bottom>view.bottom)list.scrollTop+=Math.ceil(item.bottom-view.bottom);
  }
  /** @param {string} id */
  function choose(id,manual=true){
    target=local.find(v=>v.venueId===id)||local[0];
    if(s.point&&s.target!==target?.venueId)s.point=false;
    s.target=target?.venueId||'';
    $$('[data-ol-id]',el).forEach(b=>pressed(b,b.dataset.olId===s.target));
    if(s.eventId&&ovEventIndex.get(s.eventId)?.venueId!==s.target)s.eventId=undefined;
    if(s.workId&&ovLensVenue(ovWorks.get(s.workId))!==s.target)s.workId=undefined;
    if(s.route&&!accuracy)origin=site();
    if(manual&&s.route&&!ovRound)ovBookmark(s.route,s.guest,s.route.stops.indexOf(s.target));
    if(manual&&s!==ovField&&target){
      Object.assign(ovField,s);
      s=ovField;
    }
    explainChoice();
    if(s===ovField)setHash(ovFieldHash());
    followSelection=true;
    showMap();detail();project();revealVenue();
    requestAnimationFrame(()=>{if(alive)revealVenue();});
  }
  function populate(){
    city.value=s.city;
    const lens=ovLens(s.lensId);
    $$('[data-ol-lens]',el).forEach(b=>pressed(b,b.dataset.olLens===lens.lensId));
    const sites=s.route?s.route.stops.map(ovVenue):OV_VENUES.filter(v=>ovThrough(v,s.lensId));
    ovScene?.filter(sites.map(v=>({origin:v.city,destination:''})));
    local=s.route?s.route.stops.map(ovVenue):sites.filter(v=>v.city===s.city).sort((a,b)=>distance(a).metres-distance(b).metres);
    $('#ol-count',el).textContent=String(local.length);
    $('#ol-list',el).innerHTML=local.map((v,i)=>`<button data-ol-id="${v.venueId}"><span>${String(i+1).padStart(2,'0')}</span><span>${esc(ovVenueName(v))}</span><span>${ovLength(distance(v).metres)}</span></button>`).join('');
    $$('[data-ol-id]',el).forEach(b=>b.onclick=()=>{
      choose(b.dataset.olId||'');
      if(innerWidth<=800){focusEl(slider);scrollToEl($('.ol-scope',el));}
    });
    const bar=$('#ol-route',el);$('#ol-tip',el).textContent='';
    bar.innerHTML=s.route?`<a href="#onview/${s.guest?'join':'walk'}/${ovEncode(s.route)}" >← ${esc(ovWalkTitle(s.route))}</a><button>${t('Показать весь город','Explore the city')}</button>`:'';
    if(s.route)$('button',bar).onclick=()=>{s.route=undefined;s.guest=false;changeLens(s.lensId);};
    if(local.length){
      bar.insertAdjacentHTML('beforeend',`<button id="ol-jump">${t('К остановке','To the stop')} ↓</button>`);
      $('#ol-jump',bar).onclick=()=>{focusEl(slider);scrollToEl($('.ol-scope',el));};
    }
    choose(s.target,false);
  }
  /** @param {string} lensId */
  function changeLens(lensId){
    if(!s.route&&s.lensId!==lensId){
      // Keep the chosen venue across compatible lenses. A live location
      // preview remains local even if the suggested venue fits both lenses.
      const compatible=s.target&&ovThrough(ovVenue(s.target),lensId);
      if(accuracy&&(!(s.eventId||s.workId)||!compatible))s={...s};
      if(!compatible)s.target='';
    }
    s.lensId=lensId;
    if(!accuracy)origin=site();
    populate();
  }
  /** @param {string} name */
  function selectCity(name){
    if(s.city===name)return;
    stopGeo();s.city=name;s.route=undefined;s.guest=false;s.target='';
    changeLens(s.lensId);
  }
  ovScene=ovMakeGlobe($('.ol-left .ov-map',el),pins,selectCity);
  $('.ol-left .ov-legend',el).textContent=t('Площадки','Venues');
  city.onchange=()=>selectCity(city.value);
  $$('[data-ol-lens]',el).forEach(b=>b.onclick=()=>changeLens(b.dataset.olLens||'art'));
  $$('[data-ol-layer]',el).forEach(b=>b.onclick=()=>{s.local=b.dataset.olLayer==='map';showMap();});
  $$('[data-ol-step]',el).forEach(b=>b.onclick=()=>{
    if(!target||local.length<2)return;
    choose(local[(local.indexOf(target)+Number(b.dataset.olStep)+local.length)%local.length].venueId);
  });
  slider.oninput=()=>{stopCompass();s.heading=Number(slider.value);turn();};
  populate();
  if(s.point||ovFastLens==='#'+ovFieldHash()){
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!slider.isConnected||!slider.getClientRects().length)return;
      focusEl(slider);
      $('.ol-scope',el).scrollIntoView({behavior:'instant',block:'center'});
    }));
  }
  ovFastLens='';

  // Revoke late permission results as well as active tracks. The host hides
  // rather than unmounts inactive views, including on browser Back.
  const available=()=>alive&&!document.hidden&&el.classList.contains('on')&&s.active;
  let geoEpoch=0,compassEpoch=0,located=false;
  /** Only reorder real movements or a materially better fix. Small GPS
   * changes must not pull a focused control away from a visitor.
   * @type {{position:OvPosition,accuracy:number}|undefined} */
  let ranked;
  function stopGeo(){
    geoEpoch++;
    if(watch!==-1)navigator.geolocation.clearWatch(watch);
    s=ovField;
    watch=-1;accuracy=0;located=false;ranked=undefined;origin=site();pressed(geo,false);
  }
  function rejectGeo(){
    stopGeo();notice.textContent=t('Позиция недоступна. Включена симуляция.','Location unavailable. Using simulation.');populate();
  }
  geo.onclick=()=>{
    notice.textContent='';
    if(watch!==-1){stopGeo();populate();return;}
    if(!navigator.geolocation)return rejectGeo();
    const ticket=++geoEpoch;
    try{
      pressed(geo,true);
      watch=navigator.geolocation.watchPosition(({coords})=>{
        if(ticket!==geoEpoch||!available())return;
        const {latitude,longitude}=coords;
        if(![latitude,longitude,coords.accuracy].every(Number.isFinite)||Math.abs(latitude)>90||
           Math.abs(longitude)>180||coords.accuracy<0)return;
        origin={lat:latitude,lon:longitude};
        accuracy=Math.max(1,Math.ceil(coords.accuracy));
        // Never discard a chosen programme or itinerary. A broad first fix
        // cannot decide the city, even if its centre happens to be nearby.
        if(!located&&!s.route&&accuracy<=1000){
          located=true;
          if(!s.point&&!s.eventId&&!s.workId){
            const nearest=OV_VENUES.reduce((a,b)=>distance(a).metres<distance(b).metres?a:b);
            if(distance(nearest).metres+accuracy<50000&&s.city!==nearest.city){
              s={...s,city:nearest.city,target:''};ranked={position:origin,accuracy};populate();return;
            }
          }
        }
        if(!s.route&&(!ranked||accuracy*2<ranked.accuracy||
            ovBearing(ranked.position,origin).metres>Math.max(10,ranked.accuracy,accuracy))){
          ranked={position:origin,accuracy};
          const list=$('#ol-list',el),focus=document.activeElement;
          const elements=new Map($$('[data-ol-id]',list).map(b=>[b.dataset.olId,b]));
          const active=focus instanceof HTMLElement&&list.contains(focus)?focus:undefined;
          const previous=local.slice();
          local.sort((a,b)=>distance(a).metres-distance(b).metres);
          if(local.some((v,i)=>v!==previous[i])){
            local.forEach((v,i)=>{
              const b=elements.get(v.venueId);
              if(b&&b.firstElementChild){b.firstElementChild.textContent=String(i+1).padStart(2,'0');list.append(b);}
            });
            if(active){active.focus({preventScroll:true});active.scrollIntoView({block:'nearest'});}
            if(!active)revealVenue();
            if(s.local)showMap();
          }
        }
        // Refresh just the readings. Preserve the target, focus and globe angle.
        project();
      },()=>{if(ticket===geoEpoch&&available())rejectGeo();},{enableHighAccuracy:true,timeout:12000,maximumAge:5000});
    }catch{rejectGeo();}
  };
  /** @param {DeviceOrientationEvent & {webkitCompassHeading?:number,webkitCompassAccuracy?:number}} event */
  function orient(event){
    if(!usingCompass||!available())return;
    const apple=event.webkitCompassHeading;
    const a=typeof apple==='number'&&(event.webkitCompassAccuracy??0)>=0?apple:
      event.absolute&&event.alpha!==null?360-event.alpha:NaN;
    if(!Number.isFinite(a)||a<0||a>360)return;
    const next=(a+(screen.orientation?.angle||0)+360)%360;
    if(headingSeen&&s.heading===next)return;
    if(!headingSeen){headingSeen=true;clearTimeout(compassTimer);}
    s.heading=next;
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;turn();});
  }
  function stopCompass(){
    compassEpoch++;usingCompass=headingSeen=false;
    clearTimeout(compassTimer);cancelAnimationFrame(frame);frame=0;
    window.removeEventListener('deviceorientation',orient);
    window.removeEventListener('deviceorientationabsolute',/** @type {EventListener} */(orient));
    pressed(compass,false);compass.removeAttribute('aria-busy');
  }
  function rejectCompass(){
    stopCompass();turn();notice.textContent=t('Нет абсолютного азимута. Поверните шкалу вручную.','No absolute heading. Use the slider.');
  }
  compass.onclick=async()=>{
    notice.textContent='';
    if(compass.getAttribute('aria-pressed')==='true'){stopCompass();turn();return;}
    const ticket=++compassEpoch;
    pressed(compass,true);
    compass.setAttribute('aria-busy','true');
    try{
      if(typeof DeviceOrientationEvent==='undefined')return rejectCompass();
      const api=/** @type {typeof DeviceOrientationEvent & {requestPermission?:(absolute?:boolean)=>Promise<string>}} */(DeviceOrientationEvent);
      if(api.requestPermission&&await api.requestPermission(true)!=='granted')throw Error();
      if(ticket!==compassEpoch||!available())return;
      usingCompass=true;compass.removeAttribute('aria-busy');
      window.addEventListener('deviceorientation',orient);
      window.addEventListener('deviceorientationabsolute',/** @type {EventListener} */(orient));
      compassTimer=window.setTimeout(()=>{if(!headingSeen)rejectCompass();},4500);
    }catch{if(ticket===compassEpoch&&available())rejectCompass();}
  };
  function stopCamera(){
    generation++;
    const old=stream;stream=undefined;
    old?.getTracks().forEach(track=>track.stop());
    video.pause();video.srcObject=null;video.hidden=true;pressed(camera,false);
  }
  camera.onclick=async()=>{
    notice.textContent='';
    if(camera.getAttribute('aria-pressed')==='true'){stopCamera();return;}
    const ticket=++generation;pressed(camera,true);
    try{
      const result=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      if(ticket!==generation||!available()){result.getTracks().forEach(track=>track.stop());return;}
      stream=result;video.srcObject=result;video.hidden=false;
      for(const track of result.getTracks())track.onended=()=>{if(ticket===generation)stopCamera();};
      await video.play();
    }catch{
      if(ticket!==generation||!available())return;
      stopCamera();notice.textContent=t('Камера недоступна. Визир работает без видео.','Camera unavailable. You can still use the dial.');
    }
  };
  function suspend(){
    stopGeo();stopCompass();stopCamera();
    if(available())populate();
  }
  const visibility=()=>{if(document.hidden)suspend();else if(available())populate();};
  const observer=new MutationObserver(()=>{if(!el.classList.contains('on'))suspend();});
  observer.observe(el,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',suspend);
  s.stop=()=>{
    el.querySelector('dialog.ol-preview')?.remove();
    alive=false;suspend();observer.disconnect();railResize.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',suspend);
    window.removeEventListener('storage',syncProgress);
    s.stop=undefined;
  };
}
