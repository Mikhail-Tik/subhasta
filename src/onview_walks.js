/* Walk URLs contain public catalogue keys, a civil time and the group size.
   No visitor names, answers, sensor readings or arbitrary URLs are accepted. */
const ovWalkKey='subhasta.ov.walks.v1';
const ovEventIndex=new Map(OV_EVENTS.map(e=>[e.id,e]));
/** @param {string} lensId */
const ovLens=lensId=>OV_LENSES.find(l=>l.lensId===lensId)||OV_LENSES[0];
/** @param {OnViewPlan} p */
const ovRouteId=p=>OV_WALKS.find(r=>r.stops.join('.')===p.stops.join('.'))?.routeId||'via-'+p.stops.join('.');
/** @param {OnViewPlan} p @param {string} venueId @returns {OnViewBridge} */
function ovBridge(p,venueId){
  const {lat,lon}=ovVenue(venueId);
  return {venueId,lat,lon,lensId:p.lensId,routeId:ovRouteId(p)};
}
/** @param {OnViewPlan} p */
const ovEncode=p=>[p.stops.join('.'),p.lensId,p.capacity,p.when,p.subject].join('~');
/** @param {string} code @returns {OnViewPlan|undefined} */
function ovDecode(code){
  if(typeof code!=='string'||code.length>480)return;
  const [path,lensId,n,when,subject]=code.split('~'),capacity=Number(n);
  const stops=path.split('.');
  if(stops.length<2||stops.length>4||new Set(stops).size!==stops.length||!stops.every(id=>ovVenues.has(id)))return;
  if(stops.some((id,i)=>i&&(!OV_FOOT[stops[i-1]]?.[id]||ovVenue(id).city!==ovVenue(stops[0]).city)))return;
  if(ovLens(lensId).lensId!==lensId||!Number.isInteger(capacity)||capacity<2||capacity>10)return;
  if(when&&(!/^\d{4}-\d\d-\d\dT[0-2]\d:[0-5]\d$/.test(when)||!Number.isFinite(Date.parse(when+'Z'))||new Date(when+'Z').toISOString().slice(0,16)!==when))return;
  if(subject&&!ovWorks.has(subject)&&!ovEventIndex.has(subject))return;
  const plan={stops,lensId,capacity,when,subject};
  return ovEncode(plan)===code?plan:undefined;
}
/** @param {string} id */
function ovNeighbours(id){
  return Object.keys(OV_FOOT[id]||{}).sort((a,b)=>OV_FOOT[id][a][0]-OV_FOOT[id][b][0]);
}
/** @param {string} arg @returns {OnViewPlan} */
function ovStart(arg){
  const [key,subject='']=arg.split('~');
  const template=OV_WALKS.find(r=>r.routeId===key)||OV_WALKS[0];
  const stops=ovVenues.has(key)&&ovNeighbours(key).length?[key,ovNeighbours(key)[0]]:template.stops.slice();
  return {stops,lensId:template.lensId,capacity:4,when:'',subject:ovEventIndex.has(subject)||ovWorks.has(subject)?subject:''};
}
/** @param {OnViewItem} w */
function ovWorkWalk(w){
  const match=OV_VENUES.find(v=>v.city===w.show?.city&&v.name[1]===w.show.venue);
  const id=w.show?.venueId||w.collection?.venueId||match?.venueId||
    OV_VENUES.find(v=>v.city===(w.show?.city||ovOrigin(w)))?.venueId||'volkhonka';
  return `<a class="ov-walk-link" href="#onview/plan/${id}~${w.id}">${ovText('Собрать прогулку по мотивам работы','Plan a walk inspired by this work')} →</a>`;
}
/** @type {{plan?:OnViewPlan,invite:boolean,invalid:boolean}} */
const ovTrip={invite:false,invalid:false};
/** @param {string} path */
function ovWalkOpen(path){
  const [key,arg='']=path.split('/');
  ovTrip.invite=key==='join';
  ovTrip.invalid=false;
  ovTrip.plan=key==='plan'?ovStart(arg):key==='walk'||ovTrip.invite?ovDecode(arg):undefined;
  if((key==='walk'||ovTrip.invite)&&!ovTrip.plan){
    ovTrip.invalid=true;ovTrip.plan=ovStart('');ovTrip.invite=false;
  }
  return !!ovTrip.plan;
}
function ovWalkHash(){
  return 'onview/'+(ovTrip.invite?'join/':'walk/')+ovEncode(/** @type {OnViewPlan} */(ovTrip.plan));
}
/** @param {string} key */
function ovLocal(key){
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    return /** @type {string[]} */(Array.isArray(data)?data.filter(s=>typeof s==='string'):[]);
  }catch{return [];}
}
/** @param {string} key @param {string[]} data */
function ovKeep(key,data){
  try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}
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
  return 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+p.stops.map(id=>{
    const v=ovVenue(id);return v.lat+','+v.lon;
  }).join('|').replace(/\|([^|]+)$/,'&destination=$1').replace('|','&waypoints=').replace('|','%7C');
}
/** @param {OnViewPlan} p */
function ovWalkMap(p){
  const t=ovText,first=ovVenue(p.stops[0]);
  const inset=ovInset(p.stops,first.venueId,new Set(p.stops),true);
  return `<div class="ow-chart">
    <div class="ow-row"><span>${esc(ovCity(first.city))}</span><span>${first.lat.toFixed(4)}° · ${first.lon.toFixed(4)}°</span></div>
    ${inset}
    <div class="ow-row"><span>${t('Схема остановок','Stop diagram')}</span>${ovSource('https://www.openstreetmap.org/copyright','OSRM · © OpenStreetMap')}</div>
    <div class="ow-meet"><span>01 · ${t('Встреча у входа','Meet at the entrance')}</span>
      <h3>${esc(ovVenueName(first))}</h3>${ovSource('https://www.openstreetmap.org/?mlat='+first.lat+'&mlon='+first.lon+'#map=18/'+first.lat+'/'+first.lon,t(...first.address)+' →')}</div>
  </div>`;
}
/** @param {OnViewPlan} p */
function ovSubject(p){
  const e=ovEventIndex.get(p.subject),w=ovWorks.get(p.subject),t=ovText;
  if(e)return `<p class="ow-subject"><a href="#onview/events/${e.id}">${esc(t(...e.title))} →</a> · ${ovPeriod(e)} · ${ovEventLabel(e)}
    ${p.when&&(p.when.slice(0,10)<e.from||p.when.slice(0,10)>e.to)?t('Дата встречи вне программы.','The meeting falls outside the programme.'):''}</p>`;
  if(w)return `<p class="ow-subject"><a href="#onview/${w.id}">${esc(ovArtist(w))} · ${esc(ovTitle(w))} →</a> · ${ovBadge(w)}
    <small>${t('Работа задаёт тему. Маршрут не гарантирует её присутствия в зале.','A theme for the walk. A stop does not guarantee the work is on view.')}</small></p>`;
  return '';
}
/** @param {OnViewPlan} p */
function ovInviteText(p){
  const v=ovVenue(p.stops[0]),t=ovText;
  const link=location.origin+location.pathname+'#onview/join/'+ovEncode(p);
  return {title:'ON VIEW · '+ovWalkTitle(p),text:[ovCity(v.city)+' · '+ovTime(p),t(...v.address),p.stops.map(id=>ovVenueName(ovVenue(id))).join(' → '),ovDistance(p)+' · '+t('до ','up to ')+p.capacity+t(' человек',' people'),t('Подтверди участие ответом в чат.','Reply in the chat to confirm.')].join('\n'),url:link};
}
/** @param {ShareData} data @param {HTMLElement} root */
async function ovSend(data,root){
  const say=$('.ow-notice',root);
  if(navigator.share){
    try{await navigator.share(data);return;}catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
  }
  const text=[data.title,data.text,data.url].filter(Boolean).join('\n');
  try{
    await navigator.clipboard.writeText(text);
    say.textContent=ovText('Текст и ссылка скопированы.','Text and link copied.');
  }catch{
    const field=/** @type {HTMLTextAreaElement} */($('textarea',root));
    field.value=text;field.hidden=false;field.select();
    say.textContent=ovText('Скопируйте выделенный текст.','Copy the selected text.');
  }
}

/** @param {HTMLElement} el @param {OnViewPlan} p */
function ovWalkView(el,p){
  const t=ovText,code=ovEncode(p),join=ovTrip.invite;
  const stops=p.stops,first=ovVenue(stops[0]),city=first.city,lens=ovLens(p.lensId);
  const saved=ovLocal(ovWalkKey).filter(s=>ovDecode(s)),isSaved=saved.includes(code);
  const progressKey=ovWalkKey+'.'+code;
  const done=new Set(ovLocal(progressKey).filter(s=>['0','1','2'].includes(s)));
  const legs=ovLegs(p),last=stops[stops.length-1];
  const list=ovNeighbours(last).filter(id=>!stops.includes(id));
  const available=[...new Set(OV_VENUES.map(v=>v.city))];
  const options=OV_VENUES.filter(v=>v.city===city);
  const day=ovDays.get(city)||NOW;
  const expired=!!p.when&&p.when.slice(0,10)<day;
  /** @param {string} action @param {string} label @param {string} [attrs] */
  const btn=(action,label,attrs='')=>`<button data-ow="${action}" ${attrs}>${label}</button>`;
  /** @param {string} id @param {string} label @param {string} selected */
  const opt=(id,label,selected)=>`<option value="${id}"${id===selected?' selected':''}>${esc(label)}</option>`;
  const title=ovWalkTitle(p);
  el.innerHTML=ovHeader()+`<div class="ow">
    ${ovTrip.invalid?`<p role="alert">${t('Ссылка повреждена. Открыт пример прогулки.','Invalid link. Showing a sample walk.')}</p>`:''}
    <div class="ow-bar"><span class="ov-caption">${join?t('Приглашение в группу','Group invitation'):t('Прогулки с друзьями','Walks with friends')}</span>
      ${join?`<a href="#onview/walk/${code}">${t('Изменить копию','Edit a copy')} →</a>`:`<select id="ow-city" aria-label="${t('Город прогулки','Walk city')}">${available.sort((a,b)=>Number(ovRussia.includes(b))-Number(ovRussia.includes(a))).map(c=>opt(c,ovCity(c),city)).join('')}</select>
      <select id="ow-template" aria-label="${t('Готовые прогулки','Curated walks')}"><option value="">${t('Выбрать маршрут','Choose itinerary')} · ${OV_WALKS.length}</option>${OV_WALKS.map(r=>opt(r.routeId,ovCity(ovVenue(r.stops[0]).city)+' · '+t(...r.title),ovRouteId(p))).join('')}</select>`}
    </div>
    <div class="ow-layout">
      <section><div class="ow-row"><span>${t('Пешком','On foot')} · ${ovDistance(p)}</span><span>${t('Остановки','Stops')} · 0${stops.length}</span></div>
        <h2>${esc(title)}</h2>${ovSubject(p)}
        ${join?`<p>${esc(ovTime(p))} · ${t('До ','Up to ')}${p.capacity} ${t('чел.','people')} · ${t(...lens.name)}</p>`:
          `<div class="ow-lenses">${OV_LENSES.map(l=>btn('lens',t(...l.name),`aria-pressed="${l===lens}" data-id="${l.lensId}"`)).join('')}</div>`}
        <ol>${stops.map((id,i)=>{
          const v=ovVenue(id),name=ovVenueName(v);
          return `<li><b>0${i+1}</b><div>${ovSource(v.url,name+' →')}<small>${esc(t(...v.address))}</small>
          ${i<legs.length?`<span class="ow-transfer">↓ ${ovLeg(legs[i])}</span>`:''}</div>
          ${join?'':`<div class="ow-edit">${i?btn('up','↑',`data-i="${i}" aria-label="${t('Поднять','Move up')} · ${esc(name)}"`):''}
          ${stops.length>2?btn('remove','×',`data-i="${i}" aria-label="${t('Убрать','Remove')} · ${esc(name)}"`):''}</div>`}</li>`;
        }).join('')}</ol>
        ${join?'':`<div class="ow-controls">
          ${list.length&&stops.length<4?`<select id="ow-add" aria-label="${t('Добавить остановку','Add a stop')}"><option value="">＋ ${t('Добавить остановку','Add a stop')}</option>${list.map(id=>opt(id,ovLeg(OV_FOOT[last][id])+' · '+ovVenueName(ovVenue(id)),'')).join('')}</select>`:''}
          <select id="ow-start" aria-label="${t('Начать у другой площадки','Start from another venue')}"><option value="">${t('Выбрать новую точку старта','Pick a new starting point')}</option>${options.map(v=>opt(v.venueId,ovVenueName(v),'')).join('')}</select></div>`}
        <small class="ow-note">${t('Пешком по сети улиц, без времени на посещение. Проверьте входы, часы работы и билеты.','Estimates follow pedestrian paths and exclude visits. Check entrances, opening times and tickets.')} ${ovSource(ovWalkingURL(p),t('Открыть путь на карте →','Walking directions →'))}</small>
      </section>
      <div>${ovWalkMap(p)}<a class="ol-enter" href="${ovFieldLink(p)}">City Lens · ${t("Открыть визир маршрута","Open route viewfinder")} →</a>
        <div class="ow-ticket">
          ${join?'':`<div class="ow-controls"><label>${t('Время в городе встречи','Local meeting time')}<input id="ow-when" type="datetime-local" min="${day}T00:00" value="${p.when}"></label>
            <label>${t('Человек','Group size')}<select id="ow-size">${Array.from({length:9},(_,i)=>opt(String(i+2),String(i+2),String(p.capacity))).join('')}</select></label></div>`}
          ${expired?`<p role="alert">${t('Дата встречи прошла. Выберите новую дату.','This date has passed. Choose another date.')}</p>`:''}
          <div class="ow-actions">${btn('save',isSaved?t('Убрать из моих','Unsave'):join?t('Сохранить встречу','Save meeting'):t('Сохранить','Save'))}
            ${btn('share',join?t('Я иду · ответить','Count me in · reply'):t('Пригласить друзей','Invite friends'),'class="ow-primary"'+(expired?' disabled':''))}</div>
          <small>${join?t('Отправьте ответ организатору в чат. Место подтверждает организатор.','Share your reply in the group chat. The host confirms your spot.'):t('Ссылка открывает приглашение. Участие согласуйте в чате. Планы хранятся на этом устройстве.','The link opens an invitation. Confirm attendance in chat. Plans are stored on this device.')}</small>
          <p role="status" class="ow-notice"></p><textarea hidden readonly aria-label="${t('Приглашение','Invitation')}"></textarea>
        </div>
      </div>
    </div>
    <section class="ow-play"><div class="ow-bar"><h3>${t('Задания на внимательность','Look closer')}</h3><span role="status" id="ow-score"></span></div>
      <div>${lens.prompts.map((prompt,i)=>btn('task',`<span>0${i+1}</span>${esc(t(...prompt))}`,`data-i="${i}" aria-pressed="${done.has(String(i))}"`)).join('')}</div>
    </section>
    ${saved.length?`<div class="ow-saved"><h3>${t('Мои прогулки','My walks')}</h3>${saved.map(s=>{
      const a=/** @type {OnViewPlan} */(ovDecode(s));
      return `<div><a href="#onview/walk/${s}">${esc(ovWalkTitle(a))} · ${esc(ovTime(a))} · ${ovDistance(a)} →</a>${btn('delete',t('Удалить','Remove'),'data-key="'+s+'"')}</div>`;
    }).join('')}</div>`:''}
  </div>`;
  ovBindLayers(el);
  /** @param {string} [focus] */
  function update(focus=''){
    setHash(ovWalkHash());ovWalkView(el,p);
    if(focus&&$(focus,el))focusEl($(focus,el));
  }
  /** @param {string} text */
  const notify=text=>{$('.ow-notice',el).textContent=text;};
  const fail=()=>notify(t('Браузер не разрешил сохранить данные.','Browser storage is unavailable.'));
  function score(){
    $('#ow-score',el).textContent=done.size+' / 3'+(done.size===3?t(' · Пройдено',' · Complete'):'');
  }
  score();
  $$('.ow select,.ow input',el).forEach(node=>{
    if(!(node instanceof HTMLInputElement||node instanceof HTMLSelectElement))return;
    node.onchange=()=>{
      const key=node.value;
      if(!key&&node.id!=='ow-when')return;
      if(node.id==='ow-city'){
        const template=OV_WALKS.find(r=>ovVenue(r.stops[0]).city===key);
        const start=OV_VENUES.find(v=>v.city===key);
        if(start)p.stops=ovStart(template?.routeId||start.venueId).stops;
      }
      if(node.id==='ow-template')Object.assign(p,ovStart(key));
      if(node.id==='ow-when')p.when=key;
      if(node.id==='ow-size')p.capacity=Number(key);
      if(node.id==='ow-add')p.stops.push(key);
      if(node.id==='ow-start')p.stops=ovStart(key).stops;
      update('#'+node.id);
    };
  });
  $$('[data-ow]',el).forEach(b=>b.onclick=()=>{
    const {ow,i='0',id,key}=b.dataset,j=Number(i);
    if(ow==='task'){
      done.has(i)?done.delete(i):done.add(i);
      if(!ovKeep(progressKey,[...done]))fail();
      b.setAttribute('aria-pressed',String(done.has(i)));score();return;
    }
    if(ow==='share'){
      const data=ovInviteText(p);
      if(join)data.text=t('Я иду! Подтверди, пожалуйста, моё место.','I’m in! Please confirm my spot.')+'\n'+ovTime(p);
      return ovSend(data,el);
    }
    if(ow==='save'||ow==='delete'){
      const next=key||isSaved?saved.filter(s=>s!==(key||code)):[code,...saved];
      if(!ovKeep(ovWalkKey,next))return fail();
      update('[data-ow="save"]');
      notify(next.length>saved.length?t('Сохранено на этом устройстве.','Saved on this device.'):t('Удалено из моих прогулок.','Removed from your walks.'));
      return;
    }
    if(ow==='lens'&&id)p.lensId=id;
    if(ow==='up'&&j>0)[stops[j-1],stops[j]]=[stops[j],stops[j-1]];
    if(ow==='remove'&&stops.length>2)stops.splice(j,1);
    update(ow==='lens'?'[data-ow="lens"][aria-pressed="true"]':'#ow-start');
  });
}
