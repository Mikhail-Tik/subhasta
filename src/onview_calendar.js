/* City calendar. Coordinates and address belong to the building. A loan or an
   event points to a building without changing the collection's address. */
const ovRussia=['Moscow','Saint Petersburg'];
/** @type {Record<string,string>} */
const ovSlugs=Object.fromEntries(Object.keys(OV_TIME_ZONES).map(city=>[city,city.toLowerCase().replaceAll(' ','-')]));
// Share one instant across an entire render, even at midnight.
/** @type {Map<string,string>} */
const ovDays=new Map();
let ovDayMinute=-1;
function ovRefreshDays(){
  const at=new Date(),minute=Math.floor(+at/60000);
  if(ovDayMinute===minute)return false;
  ovDayMinute=minute;
  let changed=false;
  const dates=new Map();
  for(const [city,zone] of Object.entries(OV_DISPLAY_TIME_ZONES)){
    const day=dates.get(zone)||ovVenueDay(city,at);
    dates.set(zone,day);
    if(ovDays.get(city)!==day)changed=true;
    ovDays.set(city,day);
  }
  return changed;
}
// One alarm per visible calendar, catalogue or detail screen. Reuse it for
// the optional clock. Browser restoration and a normal tab wake share a path.
let ovStopDayWatch=()=>{};
/** @param {HTMLElement} anchor @param {()=>void} refresh @param {()=>void} [tick] */
function ovWatchDays(anchor,refresh,tick){
  ovStopDayWatch();
  let timer=0;
  const pause=()=>{clearTimeout(timer);timer=0;};
  function schedule(){
    // All current venues cross midnight on an integral UTC hour. The
    // programme clock additionally needs to check every local minute.
    const cadence=tick?60000:3600000;
    if(!document.hidden)timer=window.setTimeout(wake,cadence+100-Date.now()%cadence);
  }
  function wake(){
    pause();
    if(!anchor.isConnected){ovStopDayWatch();return;}
    if(document.hidden||!anchor.closest('#v-onview.on'))return;
    if(ovRefreshDays())refresh();
    else tick?.();
    schedule();
  }
  window.addEventListener('pageshow',wake);
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',wake);
  ovStopDayWatch=()=>{
    pause();
    window.removeEventListener('pageshow',wake);
    window.removeEventListener('pagehide',pause);
    document.removeEventListener('visibilitychange',wake);
    ovStopDayWatch=()=>{};
  };
  schedule();
}
// Stable keys survive local-date resorting. Leave the search controls and
// any surviving focus untouched. An expired session falls back to the date.
/** @param {HTMLElement} el @param {()=>void} refresh */
function ovRefreshListing(el,refresh){
  const active=document.activeElement;
  const event=ovDiary.event,feature=$('#ov-feature',el);
  const panels=feature?$$('details',feature).map(p=>p.hasAttribute('open')):[];
  const focused=active instanceof HTMLElement&&el.contains(active)?active:undefined;
  const inside=focused?.closest('#ov-day-plan');
  const attrs=['data-ov-work','data-ov-programme','data-ov-building','data-ov-meet','href','value'];
  const attr=attrs.find(k=>focused?.hasAttribute(k));
  const selector=focused?.id?'#'+CSS.escape(focused.id):focused&&attr?
    '['+attr+'="'+CSS.escape(focused.getAttribute(attr)||'')+'"]':'';
  const index=feature&&focused?$$('summary',feature).indexOf(focused):-1;
  refresh();
  if(feature&&event===ovDiary.event){
    $$('details',feature).forEach((p,i)=>{if(i<panels.length)p.toggleAttribute('open',panels[i]);});
  }
  if(!focused||focused.isConnected||document.activeElement!==document.body)return;
  const back=selector?$(selector,el):index>=0&&event===ovDiary.event?$$('summary',feature)[index]:null;
  focusEl(back||$(inside?'#ov-event-day':'#ov-event-search,#ov-q',el));
}
/** @type {Record<string,OnViewText>} */
const ovCategories={
  all:['Все события','All events'],exhibition:['Выставки','Exhibitions'],
  performance:['Спектакли','Theatre'],concert:['Концерты','Concerts'],tour:['Экскурсии','Guided tours'],workshop:['Мастерские','Workshops'],
  premiere:['Музейные премьеры','Museum premieres'],auction:['Аукционы и ярмарки','Auctions & fairs'],
  date:['Культурные и исторические даты','Cultural & historical dates'],lecture:['Лекции и симпозиумы','Lectures & symposia']
};
/** @param {OnViewMuseum["collection"]} collection */
function ovCollectionOwner(collection){
  return collection.institutionId!==undefined?OV_COLLECTION_OWNERS[collection.institutionId]:ovVenue(collection.venueId);
}
/** @param {OnViewPin|undefined} w */
function ovOrigin(w){
  if(!w)return '';
  if('origin' in w)return w.origin;
  if('venueId' in w)return ovVenue(w.venueId).city;
  return w.sale?w.sale.city:ovCollectionOwner(w.collection).city;
}
// Historical lots can have three distinct places. The arc joins sale to
// display. The collection city stays separately searchable and countable.
/** @param {OnViewPin|undefined} w */
function ovRouteStart(w){
  return w&&'collection' in w&&w.collection?.historicSale?w.collection.historicSale.city:ovOrigin(w);
}
/** @param {OnViewPin|undefined} w */
const ovDestination=w=>w&&'destination' in w?w.destination:w&&'show' in w?w.show?.city||'':'';
/* v67 ON VIEW: Russian names for works and holders that carry no titleRu in the validated records (src/data_onview*.js stays as
   validated). #v-onview is outside the page dictionary (data-l10n="no"), so the map is read here. Titles translated by the editors. */
const OVX_RU=new Map(Object.entries({
  "Portrait of an Artist (Pool with Two Figures)":"Портрет художника (Бассейн с двумя фигурами)",
  "Meules":"Стога",
  "Jeune homme à sa fenêtre":"Молодой человек у окна",
  "Verger avec cyprès":"Фруктовый сад с кипарисами",
  "Les Distractions de Dagobert":"Забавы Дагоберта",
  "Le Parlement, soleil couchant":"Парламент. Заход солнца",
  "Portrait of a Young Man Holding a Roundel":"Портрет молодого человека с медальоном",
  "L’Estaque aux toits rouges":"Эстак с красными крышами",
  "Judith with the Head of Holofernes":"Юдифь с головой Олоферна",
  "Venice, View of the Grand Canal Looking East with Santa Maria della Salute":"Венеция. Вид на Большой канал к востоку и церковь Санта-Мария-делла-Салюте",
  "The Scream":"Крик",
  "Untitled":"Без названия",
  "La Montagne Sainte-Victoire":"Гора Сент-Виктуар",
  "Shot Sage Blue Marilyn":"Простреленная шалфейно-голубая Мэрилин",
  "Les Poseuses, Ensemble (Petite version)":"Натурщицы. Общий вид (малый вариант)",
  "Piles de romans parisiens et roses dans une verre (Romans parisiens)":"Стопки парижских романов и розы в стакане (Парижские романы)",
  "Abstraktes Bild (649-2)":"Абстрактная картина (649-2)",
  "Les canots amarrés":"Лодки у причала",
  "Triptych Inspired by the Oresteia of Aeschylus":"Триптих по мотивам «Орестеи» Эсхила",
  "Nude, Green Leaves and Bust":"Обнажённая, зелёные листья и бюст",
  "Fillette à la corbeille fleurie":"Девочка с корзиной цветов",
  "The Guilt of Gold Teeth":"Вина золотых зубов",
  "Past Times":"Былые времена",
  "Untitled (devil)":"Без названия (дьявол)",
  "Christiane und Kerstin":"Кристиана и Керстин",
  "Colmar (I–V)":"Кольмар (I–V)",
  "Propped":"Подпёртая",
  "Woman with Flowered Hat":"Женщина в шляпе с цветами",
  "Love is in the Bin":"Любовь в мусорной корзине",
  "Portrait of a Man with Arms Akimbo":"Портрет мужчины, подбоченившегося",
  "Head of a Muse":"Голова музы",
  "The Massacre of the Innocents":"Избиение младенцев",
  "Le Nez":"Нос",
  "Orange, Red, Yellow":"Оранжевый, красный, жёлтый",
  "Infinity-Nets (RAZX)":"Сети бесконечности (RAZX)",
  "Rabbit":"Кролик",
  "Balloon Dog (Orange)":"Собака из воздушного шарика (оранжевая)",
  "The Splash":"Всплеск",
  "Portrait of George Dyer Talking":"Портрет Джорджа Дайера, говорящего",
  "Flowers (10 sheets)":"Цветы (10 листов)",
  "Herr Uecker":"Господин Юккер",
  "Cabanes de bois parmi les oliviers et cyprès":"Деревянные хижины среди олив и кипарисов",
  "Maternité II":"Материнство II",
  "Nymphéas en fleur":"Цветущие кувшинки",
  "Waterloo Bridge, soleil voilé":"Мост Ватерлоо. Солнце в тумане",
  "Le Grand Canal à Venise":"Большой канал в Венеции",
  "La femme aux lilas (portrait de Nini Lopez)":"Женщина с сиренью (портрет Нини Лопес)",
  "La Moisson en Provence":"Жатва в Провансе",
  "Game Changer":"Меняющий правила игры",
  "Nurse":"Медсестра",
  "Standard Station, Ten-Cent Western Being Torn in Half":"Заправка Standard и разорванный пополам десятицентовый вестерн",
  "The Fishermen":"Рыбаки",
  "Knife Behind Back":"Нож за спиной",
  "05.06.80 – Triptyque":"05.06.80 — Триптих",
  "There’ll be bluebirds":"Будут синие птицы",
  "We Woke in Mourning Jus Tha Same":"Мы всё равно проснулись в трауре",
  "Salvator Mundi":"Спаситель мира",
  "Head of a Bear":"Голова медведя",
  "Venice, the Return of the Bucintoro on Ascension Day":"Венеция. Возвращение Бучинторо в день Вознесения",
  "Still Life with Oranges, Nuts and Spices, Boxes of Sweetmeats, a Jug, and a Cask":"Натюрморт с апельсинами, орехами и пряностями, коробками сладостей, кувшином и бочонком",
  "Portrait of a gentleman, half-length, in black, his right hand resting on a book":"Поясной портрет господина в чёрном, правая рука на книге",
  "L’empire des lumières":"Империя света",
  "Nu couché":"Лежащая обнажённая",
  "Les femmes d’Alger (Version “O”)":"Алжирские женщины (версия «O»)",
  "Birch Forest":"Берёзовая роща",
  "Léda et le cygne":"Леда и лебедь",
  "La Clairière (Composition avec neuf figures)":"Поляна (Композиция с девятью фигурами)",
  "Bildnis Elisabeth Lederer (Portrait of Elisabeth Lederer)":"Портрет Элизабет Ледерер",
  "Dame mit Fächer":"Дама с веером",
  "Femme à la montre":"Женщина с часами",
  "Sankthansnatt (Midsummer Night)":"Иванова ночь",
  "Untitled 4 (two windows)":"Без названия 4 (два окна)",
  "Sally and Miu-Miu":"Салли и Мю-Мю",
  "Flower Market":"Цветочный рынок",
  "Matthew":"Мэттью",
  "Lost Boys - AKA Black Tony":"Потерянные мальчики — он же Чёрный Тони",
  "Mumbaphilia (J.E.)":"Мумбафилия (Дж. Э.)",
  "Black Allegiance to the Cunning":"Чёрная преданность хитроумию",
  "In the Service of Others":"На службе другим",
  "Portrait of Mikey Piñero at Ridge Street and Stanton":"Портрет Майки Пиньеро на углу Ридж-стрит и Стэнтон",
  "The Italian Version of Popeye has no Pork in his Diet":"В итальянской версии Попай не ест свинины",
  "Public Domain":"Общественное достояние",
  "The Met":"Метрополитен-музей",
  "The Metropolitan Museum of Art":"Метрополитен-музей",
  "Tate Modern":"Тейт Модерн",
  "Musée d’Orsay":"Музей Орсе",
  "Royal Academy of Arts":"Королевская академия художеств",
  "National Portrait Gallery":"Национальная портретная галерея",
  "Fondation Beyeler":"Фонд Бейелер",
  "Fondation Louis Vuitton":"Фонд Louis Vuitton",
  "Seattle Art Museum":"Художественный музей Сиэтла",
  "J. Paul Getty Museum":"Музей Пола Гетти",
  "Pola Museum of Art":"Художественный музей Пола",
  "Jordan Schnitzer Museum of Art":"Художественный музей Джордана Шницера",
  "Art Gallery of Ontario":"Художественная галерея Онтарио",
  "Grand Palais":"Гран-Пале",
  "Institut Giacometti":"Институт Джакометти",
  "Museum of Contemporary Art, Taipei":"Музей современного искусства, Тайбэй",
  "National Museum of Art, Japan · The National Museum of Western Art, Tokyo, P.2024-0005":"Национальный музей западного искусства, Токио, P.2024-0005",
  "Museum Barberini":"Музей Барберини",
  "National Museum of Art, Japan · The National Museum of Western Art, Tokyo":"Национальный музей западного искусства, Токио"
}));
/** @param {string} s */
const ovxRu=s=>ovText(OVX_RU.get(s)||s,s);
/** @param {OnViewItem} w */
const ovTitle=w=>ovText(w.titleRu||OVX_RU.get(w.title)||w.title,w.title);
/** @param {OnViewShow} x */
const ovShowName=x=>ovText(x.titleRu||x.title,x.title);
/** @param {OnViewShow} x */
const ovHall=x=>x.venueId?ovText(...ovVenue(x.venueId).name):ovText(x.venueRu||OVX_RU.get(x.venue)||x.venue,x.venue);
/** @param {OnViewEvent} event */
function ovEventStatus(event){
  const day=ovDays.get(ovOrigin(event))||NOW;
  if(day<event.from)return 'upcoming';
  return day>event.to?'ended':ovOnDay(event,day)?'current':'scheduled';
}
// Dates and start times retain their original keys in old invitations.
/** @param {OnViewEvent} event @param {string} day @param {string} at */
function ovSlotText(event,day,at){
  const finish=event.finishes?.[day]?.[at];
  return finish?at+'–'+(finish.day?ovDate(finish.day)+' · ':'')+finish.at:at;
}
/** @param {OnViewEvent} event */
function ovPeriod(event){
  if(event.starts){
    const days=Object.keys(event.starts).sort();
    if(event.cast&&days.length>4){
      const n=Object.values(event.starts).flat().length;
      return ovText('Сеансов по афише · ','Listed performances · ')+n+' · '+ovDate(event.from)+' … '+ovDate(event.to);
    }
    const list=days.map(day=>ovDate(day)+' · '+event.starts?.[day].map(at=>ovSlotText(event,day,at)).join(' / ')).join(' · ');
    const spans=Object.values(event.finishes||{}).some(times=>Object.values(times).some(end=>end.day===event.to));
    return days.at(-1)===event.to||spans?list:list+ovText(' · окончание ',' · ends ')+ovDate(event.to);
  }
  if(event.sessionDates)return event.sessionDates.map(d=>ovDate(d)).join(' · ');
  if(event.from===event.to)return ovDate(event.from);
  return ovDate(event.from,event.from.slice(0,4)===event.to.slice(0,4))+' — '+ovDate(event.to);
}
/** @param {OnViewEvent} event @param {string} [day] */
function ovCastList(event,day=''){
  const {cast,startUrls}=event,t=ovText;
  if(!cast||!startUrls||day&&!cast[day])return '';
  const days=day?[day]:Object.keys(cast).sort();
  const count=days.reduce((n,d)=>n+Object.keys(cast[d]).length,0);
  return `<details class="ov-artlist ov-cast"${day?' open':''}>
    <summary>${t('Состав по сеансам','Cast by performance')} · ${count}</summary>
    <div class="ov-cast-list" tabindex="0">
      <small>${t('По афише на ','As listed on ')}${ovDate(event.checked)}. ${t('Возможны замены.','Cast subject to change.')}</small>
      ${days.map(d=>`<div>
        ${ovSource(startUrls[d],ovDate(d)+' · '+t('Афиша театра →','Theatre calendar →'))}
        ${Object.entries(cast[d]).sort(([a],[b])=>a.localeCompare(b)).map(([at,names])=>
          `<p data-ov-cast="${d}T${at}"><time datetime="${d}T${at}">${at}</time> · ${esc(t(...names))}</p>`).join('')}
      </div>`).join('')}
    </div></details>`;
}
/** @param {OnViewVenue} v @param {string} day @param {OnViewEvent} [event] */
function ovVisitNotice(v,day,event){
  const t=ovText;
  if(ovClosedDays.get(v.venueId)?.has(day)){
    const special=v.calendar?.exceptions?.find(x=>x.day===day);
    return special?{text:t(...special.note),url:special.url}:
      {text:t('По расписанию выходной.','Scheduled closure.'),url:v.calendar?.dateSources?.[day]||v.calendar?.url||v.url};
  }
  if(event?.venueId===v.venueId&&event.calendar?.closedDates.includes(day))
    return {text:t('В этот день выставка закрыта. У других залов своё расписание.','This exhibition is closed on this date. Other galleries have separate hours.'),url:event.calendar.url||event.url};
  const interval=v.calendar?.hours?.find(r=>r.from<=day&&day<=r.to);
  if(interval&&(!event||v.venueId!==event.venueId||event.category==='exhibition')){
    const entry=interval.lastEntry?t(' · вход до ',' · last entry ')+interval.lastEntry:'';
    return {hours:true,text:t('Часы посещения ','Visiting hours ')+interval.open+'–'+interval.close+entry,url:v.calendar?.dateSources?.[day]||v.calendar?.url||v.url};
  }
}
/** @param {OnViewVenue} v @param {string} day @param {OnViewEvent} [event] */
function ovVisitWarning(v,day,event){
  const note=ovVisitNotice(v,day,event);
  return note?`<small class="${note.hours?'ov-special-hours':'ov-day-off'}">${ovDate(day)} · ${esc(note.text)} ${ovSource(note.url,ovText('Часы работы →','Opening hours →'))}</small>`:'';
}
const ovOpeningCaveat=()=>ovText('Указан период выставки. Проверьте часы работы и выходные у организатора.','Dates show the exhibition period. Check opening hours and closure days with the organiser.');
/** @param {OnViewEvent} event */
function ovEventLabel(event){
  if(ovProvisional(event))return `<span class="ov-badge upcoming">${ovText('Предварительный список','Provisional checklist')}</span>`;
  const status=ovEventStatus(event);
  const closed=status==='scheduled'&&ovDayOff(event,ovDays.get(ovOrigin(event))||NOW);
  const label=closed?ovText('Нет обычного входа','No general admission'):status==='scheduled'?ovText('По расписанию','Selected dates'):status==='current'&&event.starts?ovText('По расписанию','Scheduled sessions'):status==='current'?ovText('Идёт сейчас','On now'):status==='upcoming'?ovText('Впереди','Coming up'):ovText('Архив','Archive');
  return `<span class="ov-badge ${status}">${label}</span>`;
}
/** @param {OnViewVenue} v */
function ovAddress(v,subject='',walk=true,preview=false){
  const t=ovText;
  const event=subject&&ovEventIndex.get(subject);
  const archive=event&&ovEventStatus(event)==='ended';
  return `<span class="ov-address" data-ov-venue="${v.venueId}">${esc(t(...v.address))}
    ${walk?`<a class="ov-walk-link" href="#onview/plan/${v.venueId}${subject?'~'+subject:''}">${archive?t('Прогулка от места прошедшего события','Walk from this past event’s venue'):t('Начать прогулку здесь','Start a walk here')} →</a>`:''}
    ${walk&&preview&&archive?ovWalkPreview(ovStart(v.venueId+'~'+subject)):''}</span>`;
}
// Programme terms have their own source. A session calendar or a
// building entrance cannot substitute for the programme document.
/** Date-dependent terms never travel with a programme to a different day.
 * @param {OnViewEvent} e @param {string} [day] */
function ovDatedAccess(e,day){
  const rule=e.datedAccess;
  return day&&rule?.days.includes(day)&&ovOnDay(e,day)?rule.text:undefined;
}
/** @param {OnViewEvent} e @param {string} [day] */
function ovAccessText(e,day){
  const dated=ovDatedAccess(e,day),base=e.access?ovText(...e.access):'';
  return dated?(base?base+' ':'')+ovText(...dated):base;
}
/** @param {OnViewEvent} e @param {boolean} [link] @param {string} [day] */
function ovProgrammeTerms(e,link=false,day){
  const text=ovAccessText(e,day);
  if(!text)return '';
  const proof=link?ovProgrammeSource(e,ovText('Условия у организатора →','Organiser’s terms →')):'';
  return `<small class="ov-terms" data-terms="${e.id}">${esc(text)}${proof?' '+proof:''}</small>`;
}
/** A programme may use a side entrance. Never move the shared venue marker.
 * @param {OnViewEvent} e @param {string} [day] */
function ovDoor(e,day){
  if(!e.entrance||day&&!ovOnDay(e,day))return '';
  const source=day&&e.startUrls?.[day]||e.url;
  return `<small class="ov-door">${esc(ovText(...e.entrance))} ${ovSource(source,ovText('Указания организатора →','Organiser’s entrance details →'))}</small>`;
}
// Focus only on a routed entry. Search, language and timer refreshes can
// render this calendar again without moving the reader to a different control.
/** @type {'heading'|'walk'|'submit'|undefined} */
let ovEventFocus;
/** @type {{event:OnViewEvent,path:string}|undefined} */
let ovWalkBackToEvent;
/** @param {string} [path] */
function ovOpen(path=''){
  ovEventFocus=undefined;
  const back=ovWalkBackToEvent;
  const fromLink=back?.path===path&&back.event===ovDiary.event&&
    !ovTrip.invite&&ovTrip.plan?.subject===back.event.id;
  if(back&&path!=='plan/'+back.event.venueId+'~'+back.event.id)ovWalkBackToEvent=undefined;
  const fromDay=ovDayDraft?.back===path&&ovDayDraft.event===ovDiary.event&&
    !ovTrip.invite&&ovTrip.plan?.subject===ovDayDraft.event.id;
  ovOpenPair(path);
  ovOpenPerson(path);
  // v67: the city navigator (pl_city_streets.js) answers #onview/navigator/… and City Lens's old venue addresses
  if(ovxOpen(path)){
    ovField.active=false;ovTrip.plan=undefined;ovState.work=undefined;ovState.calendar=false;
    return;
  }
  if(ovFieldOpen(path))return;
  if(ovWalkOpen(path)){ovState.work=undefined;return;}
  const fromWork=!!ovState.work;
  ovState.work=ovWorks.get(path);
  if(fromWork&&!path)return;
  if(ovState.work)return;
  const [layer,slug]=path.split('/');
  if(layer==='city'||layer==='compare'&&!ovPair){
    const city=ovAllCities.find(c=>ovSlugs[c]===slug)||'';
    Object.assign(ovState,{calendar:false,q:'',city,house:'',venue:'',russia:false,status:'all',pilot:false,pick:undefined,catalogue:false});
    return;
  }
  if(layer==='events'||layer==='russia'){
    if(layer==='events'&&(fromLink||fromDay)){
      ovEventFocus=fromLink?'walk':'submit';
      ovState.calendar=true;return;
    }
    // Returning from this event's own viewfinder keeps the visitor's filters
    // in the current tab. The public event URL contains no search terms.
    if(layer==='events'&&ovSourceReturn&&ovDiary.event?.id===ovSourceReturn&&
        (slug===ovSourceReturn||(slug||'')===(ovSlugs[ovDiary.city]||''))){
      ovState.calendar=true;ovDiary.direct=slug===ovSourceReturn;
      return;
    }
    ovDiary.day='';ovDiary.query='';
    if(layer==='events'&&slug){
      const entry=OV_EVENTS.find(e=>e.id===slug);
      if(entry){
        if(ovSourceReturn!==entry.id)ovEventFocus='heading';
        ovState.calendar=true;
        Object.assign(ovDiary,{event:entry,direct:true,live:false,city:ovOrigin(entry),category:'all',venue:''});
        return;
      }
    }
    const city=(layer==='events'?Object.keys(ovSlugs):ovRussia).find(c=>ovSlugs[c]===slug)||'';
    if(layer==='events'){
      ovState.calendar=true;
      ovDiary.direct=false;ovDiary.live=false;ovDiary.city=city;
      ovDiary.category='all';ovDiary.venue='';ovDiary.event=undefined;
    }else{
      ovState.calendar=false;
      Object.assign(ovState,{q:'',city,house:'',venue:'',russia:true,status:'all',pilot:false,pick:undefined,catalogue:false});
    }
  }else if(!path){
    ovState.calendar=false;
    if(!ovState.russia)return;
    ovState.russia=false;ovState.city='';ovState.venue='';
  }
}
function ovHash(){
  if(ovRoleGame)return ovRolePath(ovRoleGame.deck,ovRoleGame.index);
  if(ovPerson?.story)return 'onview/connections/'+ovPerson.person.id+'/'+ovPerson.story.to.id+'/'+(ovPerson.story.index+1);
  if(ovPerson)return 'onview/people/'+ovPerson.person.id+'/'+ovPerson.link.workId;
  if(ovPair)return 'onview/compare/'+ovPair.map(w=>w.id).join('/');
  if(ovxNav.active)return ovxNavHash();
  if(ovField.active)return ovFieldHash();
  if(ovTrip.plan)return ovWalkHash();
  if(ovState.work)return 'onview/'+ovState.work.id;
  if(ovState.calendar&&ovDiary.event&&ovDiary.direct)return 'onview/events/'+ovDiary.event.id;
  const slug=ovSlugs[ovState.calendar?ovDiary.city:ovState.city];
  const layer=ovState.calendar?'/events':ovState.russia?'/russia':slug?'/city':'';
  return 'onview'+layer+(layer&&slug?'/'+slug:'');
}
/** @param {Pick<OnViewVenue,"name">} v */
const ovVenueName=v=>ovText(...v.name);
/** @param {string} city */
function ovCities(city){
  const t=ovText;
  return `<div class="ov-places">${ovRussia.map(name=>`<button type="button" data-ov-focus="${name}" aria-pressed="${city===name}">${ovCity(name)}</button>`).join('')}
    <button type="button" data-ov-focus="" aria-pressed="${!city&&!ovState.russia}">${t('Весь мир','Worldwide')}</button></div>`;
}
function ovHeader(){
  const t=ovText,calendar=ovState.calendar;
  return `<header class="ov-head"><div><h1>ON VIEW</h1><p>${t('Собрания, торги и выставки','Collections, auctions and exhibitions')}</p></div>
    <div class="ov-modes">${[t('Маршруты работ','Artwork routes'),t('Афиша и события городов','City calendar')].map((name,i)=>
      `<button aria-pressed="${!ovxNav.active&&!ovField.active&&!ovTrip.plan&&calendar===!!i}" data-ov-layer="${i}">${ovIcon(i?'calendar':'globe')} ${name}</button>`).join('')}<button data-ov-layer="2" aria-pressed="${!ovxNav.active&&(!!ovTrip.plan||ovField.active)}">${t('Прогулки','Walks')}</button><button data-ov-layer="3" aria-pressed="${ovxNav.active}">${t('Навигатор по городу','City navigator')}</button></div></header>`;
}
/** @param {HTMLElement} el */
function ovBindLayers(el){
  $$('[data-ov-layer]',el).forEach(b=>b.onclick=()=>{
    const calendar=b.dataset.ovLayer==='1';
    if(b.dataset.ovLayer==='3'){
      // v67: the city navigator replaces City Lens's bearing finder
      if(ovxNav.active)return;
      const stop=ovField.active?ovVenues.get(ovField.target):ovTrip.plan?ovVenues.get(ovTrip.plan.stops[0]):undefined;
      const event=!ovTrip.plan&&ovState.calendar?ovDiary.event:undefined;
      const venue=stop||(event?ovVenues.get(event.venueId):undefined);
      const city=venue?.city||(ovField.active?ovField.city:(ovState.calendar?ovDiary.city:ovState.city))||'Moscow';
      location.hash='onview/navigator/'+ovxSlug(OV_VENUES.some(v=>v.city===city)?city:'Moscow')+(venue?'/'+venue.venueId:'');
      return;
    }
    if(ovxNav.active){
      const city=ovxNav.city,slug=ovxSlug(city),v=ovVenues.get(ovxNav.venue);
      if(b.dataset.ovLayer==='2'){
        const route=OV_WALKS.find(r=>ovVenue(r.stops[0]).city===city);
        location.hash='onview/plan/'+(v?.venueId||route?.routeId||OV_VENUES.find(x=>x.city===city)?.venueId||'volkhonka');return;
      }
      if(calendar){location.hash=OV_EVENTS.some(e=>ovOrigin(e)===city)?'onview/events/'+slug:'onview/events';return;}
      location.hash=ovRussia.includes(city)?'onview/russia/'+slug:ovAllCities.includes(city)?'onview/city/'+slug:'onview';
      return;
    }
    if(ovField.active){
      const city=ovSlugs[ovField.city];
      if(ovField.eventId&&calendar){location.hash='onview/events/'+ovField.eventId;return;}
      if(b.dataset.ovLayer==='2'){
        if(ovField.route){
          location.hash=(ovField.guest?'onview/join/':'onview/walk/')+ovEncode(ovField.route);
        }else{
          const id=ovField.target||OV_VENUES.find(v=>v.city===ovField.city)?.venueId||'volkhonka';
          location.hash='onview/walk/'+ovEncode(ovFieldPlan(id));
        }
        return;
      }
      location.hash=calendar?'onview/events/'+city:ovRussia.includes(ovField.city)?'onview/russia/'+city:ovAllCities.includes(ovField.city)?'onview/city/'+city:'onview';
      return;
    }
    if(b.dataset.ovLayer==='2'){
      if(ovTrip.plan)return;
      const dayPlan=$('#ov-day-plan',el);
      if(dayPlan&&ovState.calendar&&ovDiary.direct){focusEl(dayPlan);scrollToEl(dayPlan);return;}
      if(ovState.calendar&&ovDiary.direct&&ovDiary.event){
        location.hash='onview/plan/'+ovDiary.event.venueId+'~'+ovDiary.event.id;return;
      }
      const city=ovState.calendar?ovDiary.city:ovState.city;
      const route=OV_WALKS.find(r=>ovVenue(r.stops[0]).city===city);
      const venue=OV_VENUES.find(v=>v.city===city);
      location.hash='onview/plan/'+(route?.routeId||venue?.venueId||'volkhonka');
      return;
    }
    if(calendar===ovState.calendar&&!ovTrip.plan)return;
    const city=ovTrip.plan?ovVenue(ovTrip.plan.stops[0]).city:calendar?ovState.city:ovDiary.city;
    ovTrip.plan=undefined;
    if(calendar){
      if(!city||OV_EVENTS.some(e=>ovOrigin(e)===city))Object.assign(ovDiary,{city,category:'all',event:undefined,venue:'',live:false,direct:false,day:'',query:''});
    }else if(ovAllCities.includes(city)){
      Object.assign(ovState,{city,russia:ovRussia.includes(city),venue:'',q:'',house:'',status:'all',pilot:false,pick:undefined,catalogue:false});
    }else{
      Object.assign(ovState,{city:'',russia:false,venue:''});
    }
    ovState.calendar=calendar;
    setHash(ovHash(),true);
    ovCatalogue(el);
    focusEl($('[data-ov-layer][aria-pressed=true]',el));
  });
}
/** @param {OnViewPin} pin @param {string} city */
function ovBuilding(pin,city){
  if('origin' in pin)return '';
  if('venueId' in pin)return pin.venueId;
  return pin.show?.city===city&&pin.show.venueId?pin.show.venueId:ovOrigin(pin)===city?pin.collection?.venueId:'';
}
/** @param {string} city @param {OnViewPin[]} records @param {string} selected @param {(id:string)=>void} apply */
function ovBuildings(city,records,selected,apply){
  const el=$('#ov-buildings'),t=ovText;
  const counts=new Map();
  for(const record of records){
    if('origin' in record)continue;
    const id=ovBuilding(record,city);
    if(!id)continue;
    const group=counts.get(id)||{total:0,live:0};
    group.total++;
    if('venueId' in record?ovEventStatus(record)==='current':record.show?.city===city&&ovAvailable(record))group.live++;
    counts.set(id,group);
  }
  el.hidden=!counts.size;
  if(!counts.size){el.innerHTML='';el.classList.toggle('ovx-street',false);return;}
  const groups=[...counts].sort((a,b)=>b[1].live-a[1].live||b[1].total-a[1].total);
  const active=groups.reduce((sum,[,v])=>sum+v.live,0);
  // v67: Moscow and St Petersburg open on their street plan (pl_city_streets.js), above the globe
  if(ovxStreetCity(city)&&groups.length>1){
    const liveSet=new Set(groups.filter(([,g])=>g.live).map(([id])=>id));
    el.classList.toggle('ovx-street',true);
    if(!el.querySelector(':scope > .ovx-embed'))el.innerHTML='<div class="ovx-embed-head"></div><div class="ovx-embed"></div><div class="ov-venues ovx-embed-list"></div>';
    $('.ovx-embed-head',el).innerHTML=`<h2>${esc(ovCity(city))}</h2><small>${t('Площадок','Venues')} · ${groups.length} <span>${t('Сейчас','On now')} · ${active}</span></small>
      <a class="ovx-go" href="#onview/navigator/${ovxSlug(city)}${selected?'/'+selected:''}">${t('Навигатор по городу','City navigator')} →</a>`;
    $('.ovx-embed-list',el).innerHTML=groups.map(([id,count])=>{
      const v=ovVenue(id);
      return `<button type="button" class="${count.live?'live':''}" data-ov-building="${id}" aria-pressed="${selected===id}" title="${esc(t(...v.address))}">
        ${esc(ovVenueName(v))} <b>${count.total}</b>${count.live?`<small>${t('Сейчас','On now')} · ${count.live}</small>`:''}</button>`;
    }).join('');
    const atlas=el.parentElement?.querySelector(':scope > .ov-atlas');
    if(atlas&&(atlas.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))atlas.before(el);
    ovxBuildingsPlan(el,city,groups.map(([id])=>id),selected,liveSet,apply);
    $$('[data-ov-building]',el).forEach(b=>b.onclick=()=>{
      const id=b.dataset.ovBuilding||'';
      apply(id===selected?'':id);
      const next=$('[data-ov-building="'+id+'"]',el);
      if(next)focusEl(next);
    });
    return;
  }
  el.classList.toggle('ovx-street',false);
  const inset=ovInset(groups.map(([id])=>id),selected,new Set(groups.filter(([,g])=>g.live).map(([id])=>id)));
  el.innerHTML=`<div><h2>${esc(ovCity(city))}</h2><small>${t('Площадок','Venues')} · ${groups.length} <span>${t('Сейчас','On now')} · ${active}</span></small>${inset}</div>
    <div class="ov-venues">${groups.map(([id,count],i)=>{
      const v=ovVenue(id);
      return `<button type="button" class="${count.live?'live':''}" data-ov-building="${id}" aria-pressed="${selected===id}" title="${esc(t(...v.address))}">
        ${inset?`<span>${i+1}</span>`:''}${esc(ovVenueName(v))} <b>${count.total}</b>${count.live?`<small>${t('Сейчас','On now')} · ${count.live}</small>`:''}</button>`;
    }).join('')}</div>`;
  // Each number has a keyboard-accessible counterpart in the venue list.
  el.querySelectorAll('[data-ov-marker]').forEach(mark=>mark.addEventListener('click',()=>{
    const id=mark.getAttribute('data-ov-marker');
    $('[data-ov-building="'+id+'"]',el).click();
  }));
  $$('[data-ov-building]',el).forEach(b=>b.onclick=()=>{
    const id=b.dataset.ovBuilding||'';
    apply(id===selected?'':id);
    const next=$('[data-ov-building="'+id+'"]',el);
    if(next)focusEl(next);
  });
}
/** @type {{city:string,category:string,venue:string,direct?:boolean,live?:boolean,next?:boolean,day:string,query:string,event?:OnViewEvent}} */
const ovDiary={city:'',category:'all',venue:'',day:'',query:''};
/** @param {OnViewEvent} event */
function ovConnections(event){
  if(!event.workIds.length)return '';
  const t=ovText;
  return `<div class="ov-links"><span>${event.category==='auction'?t('Лоты торгов','Auction lots'):t('Работы в каталоге','Related works')} · ${event.workIds.length}</span>
    ${event.workIds.map(id=>{
      const work=ovWorks.get(id);
      return work?`<a href="#onview/${id}">${esc(ovArtist(work))} · <i>${esc(ovTitle(work))}</i>${event.sourceKind&&work.collection?.inventory?' · '+esc(work.collection.inventory):''} →</a>`:'';
    }).join('')}</div>`;
}
// A private draft belongs to this event and local date only. A walk URL is
// created on submit, from the times the visitor actually chose.
/** @type {{event:OnViewEvent,day:string,time:string,slot:string,back?:string}|undefined} */
let ovDayDraft;
/** @param {OnViewEvent} e @param {string} day */
function ovDayStarts(e,day){
  return day&&e.starts?.[day]&&day>=(ovDays.get(ovOrigin(e))||NOW)&&ovOnDay(e,day)?e.starts[day]:undefined;
}
/** @param {OnViewEvent} e @param {string} day @param {string} slot @param {string} time
 * @param {Date} [now] @returns {{error:string}|{plan:OnViewPlan}} */
function ovDayWalk(e,day,slot,time,now=new Date()){
  const t=ovText,times=ovDayStarts(e,day);
  const error=t('Сверьте дату и сеанс в афише.','Check the date and time in the listing.');
  if(!times||!times.includes(slot))return {error};
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return {error:t('Укажите время встречи.','Enter the meeting time.')};
  const plan=ovStart(e.venueId+'~'+e.id);
  if(plan.subject!==e.id||plan.stops[0]!==e.venueId)return {error};
  plan.when=day+'T'+time;
  const issue=ovMeetingIssue(plan,now);
  if(issue)return {error:issue};
  if(times.length>1)plan.sessionChoice={[e.id]:day+'T'+slot};
  const [row]=ovWalkArrivals(plan);
  if(row?.day!==day||row.time!==time||!row.starts?.includes(slot)||times.length>1&&row.agreed!==slot)return {error};
  return {plan};
}
/** @param {OnViewEvent} e @param {string} day @param {string[]} times */
function ovDayPanel(e,day,times){
  const t=ovText,v=ovVenue(e.venueId);
  const draft=ovDayDraft||={event:e,day,time:'',slot:times.length===1?times[0]:''};
  return `<form id="ov-day-plan" aria-labelledby="ov-day-title" autocomplete="off" novalidate tabindex="-1">
    <div id="ov-day-title">${esc(ovCity(v.city))} · ${ovDate(day)}</div>
    ${times.length>1?`<fieldset><legend>${t('Выберите сеанс','Choose a session')}</legend>
      ${times.map(at=>`<label><input type="radio" name="ov-slot" value="${at}" required${draft.slot===at?' checked':''}><span>${ovSlotText(e,day,at)}</span></label>`).join('')}
    </fieldset>`:`<div>${t('Сеанс','Session')} · ${ovSlotText(e,day,times[0])}</div>`}
    <div class="ov-day-proof">${ovSource(e.startUrls?.[day]||e.url,t('Начало по афише →','Listed start →'))}<span></span></div>
    <label class="ov-day-time">${t('Встреча у входа по местному времени','Meet at the entrance, local time')}
      <input type="time" id="ov-meet-time" required value="${esc(draft.time)}" aria-describedby="ov-day-note"></label>
    <div role="status" id="ov-day-note"></div>
    <button type="submit">${t('Собрать прогулку','Plan a walk')} →</button>
    <a class="ov-walk-link" href="#onview/plan/${v.venueId}~${e.id}">${t('Открыть без даты и сеанса','Continue without a date or session')}</a>
  </form>`;
}
/** @param {HTMLElement} panel */
function ovBindDayPlan(panel){
  const form=$('#ov-day-plan',panel),draft=ovDayDraft,t=ovText;
  if(!form||!draft)return;
  const {day,event:e}=draft;
  const time=/** @type {HTMLInputElement} */($('#ov-meet-time',form));
  const slots=/** @type {HTMLInputElement[]} */($$('input[name=ov-slot]',form));
  const status=$('#ov-day-note',form);
  function read(){
    if(!draft)return;
    if(slots.length)draft.slot=slots.find(s=>s.checked)?.value||'';
    draft.time=time.value;
    const at=draft.slot,finish=e.finishes?.[day]?.[at];
    if(e.cast)$$('[data-ov-cast]',panel).forEach(el=>el.setAttribute('aria-current',String(el.dataset.ovCast===day+'T'+at)));
    $('.ov-day-proof span',form).innerHTML=finish&&finish.url!==(e.startUrls?.[day]||e.url)?
      ovSource(finish.url,t('Окончание по афише →','Listed finish →')):'';
    // A device can show AM/PM. Echo the local meeting in the listing's clock.
    status.textContent='';
    if(!at||!draft.time)return;
    const city=ovOrigin(e),meet=ovInstants(city,day+'T'+draft.time),start=ovInstants(city,day+'T'+at);
    if(meet.length!==1||start.length!==1)return;
    const margin=(start[0]-meet[0])/60000;
    status.textContent=t('Встреча в ','Meet at ')+draft.time+' · '+(margin>0?
      margin+t(' мин до начала',' min before the start'):margin<0?t('Позже начала в ','After the start at ')+at:
      t('В момент начала. Запаса нет.','At the start. No margin.'));
    status.toggleAttribute('data-risk',margin<=0);
  }
  form.oninput=read;
  read();
  form.onsubmit=ev=>{
    ev.preventDefault();
    if(draft!==ovDayDraft||!form.isConnected)return;
    read();
    if(!draft.slot){
      status.textContent=t('Выберите сеанс.','Choose a session.');
      focusEl(slots[0]);return;
    }
    const result=ovDayWalk(e,day,draft.slot,draft.time);
    if('error' in result){status.textContent=result.error;focusEl(time);return;}
    draft.back=ovHash().slice('onview/'.length);
    location.hash='onview/walk/'+ovEncode(result.plan);
  };
}

// This panel uses published instants. Exhibition periods and ordinary opening
// hours stay in the calendar and never stand in for a performance time.
/** @typedef {{event:OnViewEvent,day:string,at:string,
 * state:'next'|'running'|'started'|'ended'|'overnight'|'uncertain'}} OvClockSlot */
/** @param {string} city @param {string} date @param {OnViewEvent[]} events @param {number} [now] */
function ovClockSlots(city,date,events,now=Date.now()){
  const local=ovWalkClock(city,now)(0),day=date||local.day;
  const midnight=Date.parse(day+'T00:00Z');
  if(!Number.isFinite(midnight))return {local,day,rows:[],dateOnly:0};
  const previous=new Date(midnight-86400000).toISOString().slice(0,10);
  /** @type {OvClockSlot[]} */
  const rows=[];
  let dateOnly=0;
  for(const event of events){
    if(ovOrigin(event)!==city)continue;
    if(!event.starts){
      if(ovOnDay(event,day))dateOnly++;
      continue;
    }
    for(const startDay of [day,previous]){
      const times=event.starts[startDay];
      if(!times||!ovOnDay(event,startDay))continue;
      for(const at of times){
        const end=event.finishes?.[startDay]?.[at];
        const carry=startDay!==day;
        if(carry&&(!end||end.day!==day||end.at==='00:00'))continue;
        const a=ovInstants(city,startDay+'T'+at);
        const b=end?ovInstants(city,(end.day||startDay)+'T'+end.at):[];
        // A skipped or repeated hour cannot prove a unique order.
        const state=a.length!==1||end&&(b.length!==1||b[0]<=a[0])?'uncertain':
          now<a[0]?carry?'overnight':'next':!end?'started':now<b[0]?'running':'ended';
        rows.push({event,day:startDay,at,state});
      }
    }
  }
  const order={next:0,running:1,overnight:2,started:3,ended:4,uncertain:5};
  rows.sort((a,b)=>order[a.state]-order[b.state]||
    ((a.day+a.at).localeCompare(b.day+b.at))*(a.state==='next'?1:-1));
  return {local,day,rows,dateOnly};
}
/** @param {OvClockSlot} row @param {string} day */
function ovClockRow(row,day){
  const {event:e,day:startDay,at,state}=row,t=ovText;
  const labels={next:t('Предстоит','Upcoming'),running:t('Идёт по расписанию','Underway per listing'),
    started:t('Начало прошло. Время окончания неизвестно.','Start time passed. End time unknown.'),
    ended:t('Завершён по расписанию','Scheduled end has passed'),overnight:t('Начало накануне','Starts the previous day'),
    uncertain:t('Уточните местное время','Check the local time')};
  const end=e.finishes?.[startDay]?.[at],url=e.startUrls?.[startDay]||e.url;
  const when=(day!==startDay?ovDate(startDay,true)+' · ':'')+ovSlotText(e,startDay,at);
  const key=e.id+'~'+startDay+'~'+at;
  return `<li data-ov-clock="${key}" data-state="${state}">
    <div><time datetime="${startDay}T${at}">${esc(when)}</time><small>${labels[state]}</small></div>
    <div>${esc(t(...e.title))}<small>${esc(ovVenueName(ovVenue(e.venueId)))}</small>${ovProgrammeTerms(e,true,startDay)}</div>
    <div>${ovSource(url,t('Афиша →','Listing →'))}
      ${end&&end.url!==url?ovSource(end.url,t('Окончание →','Finish →')):''}</div>
    ${state==='next'?`<button type="button" data-ov-next="${key}" aria-label="${esc(t('Выбрать сеанс','Choose session')+' · '+t(...e.title)+' · '+at)}">${t('Выбрать','Choose')} →</button>`:''}
  </li>`;
}
/** @param {HTMLElement} el @param {(e:OnViewEvent)=>boolean} matches
 * @param {(row:OvClockSlot)=>void} choose */
function ovBindNext(el,matches,choose){
  const panel=/** @type {HTMLDetailsElement} */($('#ov-next',el));
  const body=$('.ov-next-list',panel),head=$('summary',panel),t=ovText;
  let last='';
  function update(){
    const {city,day,venue,live}=ovDiary;
    panel.hidden=!city||!!live||!!day&&!Number.isFinite(Date.parse(day+'T00:00Z'));
    if(!panel.isConnected||panel.hidden||!panel.open)return;
    const candidates=OV_EVENTS.filter(e=>ovOrigin(e)===city&&(!venue||e.venueId===venue)&&matches(e));
    const result=ovClockSlots(city,day,candidates);
    const date=result.day,local=result.local;
    $('.ov-next-now',panel).textContent=ovCity(city)+' · '+ovDate(local.day)+' · '+local.time;
    const count=result.rows.filter(r=>r.state==='next').length;
    const title=(date===local.day?t('Сегодня','Today'):ovDate(date))+' · '+
      t('Всего ','Total ')+result.rows.length+' · '+t('Впереди ','Upcoming ')+count;
    const html=`<div class="ov-next-total">${title}</div>
      <div class="ov-next-note">${t('Время местное. Наличие билетов и вход уточните у организатора.','Local times. Check tickets and entry with the organiser.')}</div>
      ${result.rows.length?`<ol>${result.rows.map(r=>ovClockRow(r,date)).join('')}</ol>`:
        `<div>${t('В этой выборке нет сеансов с точным временем.','No timed sessions in these results.')}</div>`}
      ${result.dateOnly?`<div class="ov-next-note">${t('События без времени начала','Listings without a start time')} · ${result.dateOnly}</div>`:''}`;
    if(last===html)return;
    last=html;
    const active=document.activeElement;
    const old=active?.closest('[data-ov-clock]');
    const key=old?.getAttribute('data-ov-clock');
    const href=active?.getAttribute('href');
    body.innerHTML=html;
    if(old&&key){
      const row=$('[data-ov-clock="'+key+'"]',body);
      const target=row&&(href?$$('a',row).find(a=>a.getAttribute('href')===href):$('button',row));
      focusEl(target||head);
    }
    $$('[data-ov-next]',body).forEach(b=>b.onclick=()=>{
      const row=result.rows.find(r=>r.event.id+'~'+r.day+'~'+r.at===b.dataset.ovNext);
      // A tab can be suspended across the start or midnight. Recheck before
      // handing off. Never substitute another session or book a meeting.
      if(!row||ovClockSlots(city,day,[row.event]).rows.find(r=>r.day===row.day&&r.at===row.at)?.state!=='next'){
        update();return;
      }
      choose(row);
    });
  }
  panel.open=!!ovDiary.next;
  panel.ontoggle=()=>{if(panel.isConnected){ovDiary.next=panel.open;update();}};
  return update;
}

/** @type {WeakMap<OnViewEvent,string>} */
const ovProgramTerms=new WeakMap();
// The site shell settles its own heading and scroll after rendering. A
// later navigation, a new selection or a focused control wins over this jump.
/** @param {HTMLElement} el */
function ovRevealEvent(el){
  const intent=ovEventFocus,selected=ovDiary.event;
  ovEventFocus=undefined;
  if(!intent||!selected)return;
  // A masthead control can retain focus from the previous hash.
  const previous=document.activeElement?.closest('.mast button');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!ovState.calendar||ovDiary.event!==selected)return;
    const story=$('.ov-calendar .ov-story',el);
    if(!story?.getClientRects().length)return;
    const panel=$('#ov-feature',story),title=$('h2',panel),walk=$('.ov-walk-link',panel);
    const target=(intent==='walk'?walk:intent==='submit'?$('#ov-day-plan button[type=submit]',panel):title)||title;
    if(!target)return;
    const active=document.activeElement;
    if(active&&active!==previous&&active!==document.body&&active!==$('.ov-head h1',el)&&active!==target)return;
    focusEl(target);
    const top=(document.querySelector('.mast')?.getBoundingClientRect().bottom||0)+8;
    const end=(target===title&&walk?walk:target).getBoundingClientRect().bottom;
    if(story.getBoundingClientRect().top>=top&&end<=innerHeight-12)return;
    const anchor=[story,panel].find(n=>end-n.getBoundingClientRect().top<=innerHeight-top-20);
    (anchor||target).scrollIntoView({behavior:'instant',block:anchor||target===title?'start':'center'});
  }));
}
/** @param {HTMLElement} el */
function ovCalendar(el){
  const t=ovText,diary=ovDiary;
  // The initial language pack can arrive after the first paint. Preserve
  // the active control across that redraw, never override a manual switch.
  const prior=el.querySelector('#ov-feature :focus');
  if(prior&&diary.event&&!ovEventFocus){
    if(prior.matches('h2'))ovEventFocus='heading';
    if(prior.matches('.ov-walk-link'))ovEventFocus='walk';
    if(prior.matches('#ov-day-plan button[type=submit]'))ovEventFocus='submit';
  }
  const editing=el.querySelector('#ov-event-search:focus');
  const cities=[...new Set(OV_EVENTS.map(ovOrigin))].sort((a,b)=>ovCity(a).localeCompare(ovCity(b),L10N.lang));
  el.innerHTML=ovHeader()+`<div class="ov-controls">${ovCities(diary.city)}
    <select id="ov-event-city" aria-label="${t('Город события','Event city')}">
    <option value="">${t('Все города','All cities')}</option>${cities.map(c=>`<option value="${esc(c)}">${esc(ovCity(c))}</option>`).join('')}</select></div>
    <div class="ov-diary-search">
      <label>${t('Поиск по афише','Search calendar')}<input type="search" value="${esc(diary.query)}" id="ov-event-search" placeholder="${t('Выставка, театр, место или имя','Show, venue or name')}"></label>
      <label>${t('Дата в городе','Local date')}<input type="date" value="${diary.day}" id="ov-event-day"></label>
      <button data-ov-reset>${t('Сбросить','Reset')}</button>
    </div>
    <details id="ov-next" hidden><summary>${t('Ближайшие сеансы','Upcoming sessions')}<span class="ov-next-now"></span></summary>
      <div class="ov-next-list"></div></details>
    ${ovAtlas(true)}<div class="ov-pills ov-categories"><button data-ov-live>${t('Сегодня','Today')}</button>${Object.entries(ovCategories).map(([id,title])=>`<button data-ov-category="${id}">${t(...title)}</button>`).join('')}</div>
    <section id="ov-buildings" hidden></section>
    <p class="ov-schedule-note">${t('Даты обозначают период программы. Перед встречей проверьте конкретный сеанс, выходные и условия входа у организатора.','Dates cover the programme period. Check individual sessions, closing days and admission with the organiser.')}</p>
    <div class="ov-agenda-head"><h2>${t('Календарь','Calendar')}</h2><span id="ov-count" role="status"></span></div>
    <ul id="ov-agenda"></ul>`;
  ovBindLayers(el);
  const query=/** @type {HTMLInputElement} */($('#ov-event-search',el));
  const day=/** @type {HTMLInputElement} */($('#ov-event-day',el));
  // The index contains both languages. Build it only for actual text searches.
  /** @param {OnViewEvent} e */
  const terms=e=>{
    let value=ovProgramTerms.get(e);
    if(value===undefined){
      value=norm([...e.title,...ovVenue(e.venueId).name,...e.description.flat(),...(e.entrance||[]),...(e.access||[])].join(' '));
      ovProgramTerms.set(e,value);
    }
    // Keep the shared index date-independent when a user changes the filter.
    const extra=e.datedAccess&&ovDatedAccess(e,diary.day||ovDays.get(ovOrigin(e))||NOW);
    return extra?value+' '+norm(extra.join(' ')):value;
  };
  const select=/** @type {HTMLSelectElement} */($('#ov-event-city',el));
  /** @type {OnViewEvent[]} */
  let visible=[];
  /** @param {OnViewEvent|undefined} e */
  function pick(e){
    if(ovDayDraft&&(ovDayDraft.event!==e||ovDayDraft.day!==diary.day))ovDayDraft=undefined;
    diary.event=e;
    if(diary.direct)setHash(ovHash());
    ovScene?.set(e,diary.city,diary.city);
    $$('[data-ov-programme]',el).forEach(b=>{
      const selected=String(b.dataset.ovProgramme===e?.id);
      if(b.getAttribute('aria-pressed')!==selected)b.setAttribute('aria-pressed',selected);
    });
    $$('.ov-step button',el).forEach(b=>{if(b instanceof HTMLButtonElement)b.disabled=visible.length<2;});
    $('.ov-number',el).textContent=e?ovCity(ovOrigin(e))+' · '+(visible.indexOf(e)+1)+' / '+visible.length:t('Афиша','City calendar');
    const panel=$('#ov-feature',el);
    if(!e){
      panel.innerHTML=`<h2>${t('Событий не найдено','No events found')}</h2><button class="ov-clear">${t('Показать все события','Show all events')}</button>`;
      $('.ov-clear',panel).onclick=()=>{$('[data-ov-reset]',el).click();focusCity('');};
      return;
    }
    const v=ovVenue(e.venueId);
    const visit=diary.day||ovDays.get(v.city)||NOW;
    const starts=ovDayStarts(e,diary.day);
    const period=starts?ovDate(diary.day):ovPeriod(e);
    panel.innerHTML=`<p id="ov-programme-dates" class="ov-dates">${ovEventLabel(e)} · ${period}</p>
      <h2 tabindex="-1" aria-describedby="ov-programme-dates ov-programme-venue">${esc(t(...e.title))}</h2><h3 id="ov-programme-venue">${esc(ovVenueName(v))}</h3>${ovAddress(v,e.id,!starts,true)}
      ${ovProgrammeTerms(e,true,visit)}
      ${starts?ovDayPanel(e,diary.day,starts):''}
      ${ovCastList(e,diary.day)}
      <a class="ov-event-lens" href="${ovxHref(ovVenue(e.venueId))}">${t('Площадка на плане города','The venue on the city plan')} →</a>
      ${ovExtendWalk(v.venueId,e.id)}
      ${ovDoor(e,diary.day)}
      ${e.description.map(par=>`<p class="ov-blurb">${esc(t(...par))}</p>`).join('')}
      ${visit>=e.from&&visit<=e.to?ovVisitWarning(v,visit,e):''}
      ${e.category==='exhibition'&&ovEventStatus(e)!=='ended'?`<p class="ov-history-note">${ovOpeningCaveat()}</p>`:''}
      ${e.sourceKind?`<p class="ov-history-note">${t('Сверка по разделу Exhibition History в карточке каждой работы. Отдельной страницы этой выставки в нашей подборке нет.','Verified against the Exhibition History section of each object record. This edition has no separate exhibition page.')}</p>`:''}
      ${e.scheduleEntry?`<details class="ov-artlist ov-dated-listing">
        <summary>${t('Запись в афише на ','Schedule entry as of ')}${ovDate(e.checked)}</summary>
        <p class="ov-blurb" lang="${e.scheduleEntry.lang}">${esc(e.scheduleEntry.text)}</p>
        <p class="ov-history-note">${t('Организатор обновляет расписание. Сведения выше относятся к дате проверки.','The organiser updates the schedule. This entry reflects the date we checked it.')}</p>
      </details>`:''}
      ${ovShowPair(e)}
      ${e.workIds.length?`<details class="ov-artlist"><summary>${t('Связанные работы','Related works')} · ${e.workIds.length}</summary>${ovConnections(e)}</details>`:''}
      <div class="ov-end">${ovProgrammeSource(e,t('У организатора →','Organiser’s page →'))}${e.dateUrl?ovSource(e.dateUrl,e.sourceKind?t('Реестр MoMA · № 1048, CSV →','MoMA register · 1048, CSV →'):t('Афиша с датами →','Schedule →')):''}<time datetime="${e.checked}">${ovChecked(e)}</time></div>`;
    const walk=$('.ov-walk-link',panel);
    if(walk)walk.onclick=ev=>{
      if(ev.defaultPrevented||ev.button||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
      ovWalkBackToEvent={event:e,path:ovHash().slice('onview/'.length)};
    };
    ovLensShortcut(panel,e.id);
    ovDuetEntry($('.ov-end',panel),ovDuetList([e.venueId],[],e.id),true);
    ovBindDayPlan(panel);
  }
  let q='';
  /** @param {OnViewEvent} e */
  const matchesText=e=>(!q||terms(e).includes(q))&&(diary.category==='all'||e.category===diary.category);
  const updateClock=ovBindNext(el,matchesText,row=>{
    const previous=ovDayDraft;
    day.value=diary.day=row.day;diary.event=row.event;diary.direct=true;
    ovDayDraft={event:row.event,day:row.day,slot:row.at,
      time:previous?.event===row.event&&previous.day===row.day?previous.time:''};
    refresh();
    const form=$('#ov-day-plan',el);
    if(form){focusEl(form);scrollToEl(form);}
  });
  function refresh(){
    ovRefreshDays();
    select.value=diary.city;
    $$('[data-ov-category]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovCategory===diary.category)));
    $$('[data-ov-focus]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovFocus===diary.city)));
    $('[data-ov-live]',el).setAttribute('aria-pressed',String(!!diary.live));
    q=norm(diary.query);
    updateClock();
    const matches=OV_EVENTS.filter(e=>matchesText(e)&&(!diary.day||ovOnDay(e,diary.day))&&(!diary.live||ovEventStatus(e)==='current'));
    ovScene?.filter(matches);
    const local=matches.filter(e=>!diary.city||ovOrigin(e)===diary.city);
    ovBuildings(diary.city,local,diary.venue,id=>{diary.venue=id;refresh();});
    const order={current:0,scheduled:1,upcoming:2,ended:3};
    visible=local.filter(e=>!diary.venue||e.venueId===diary.venue).sort((a,b)=>{
      const aState=ovEventStatus(a),bState=ovEventStatus(b);
      return order[aState]-order[bState]||(aState==='ended'?b.to.localeCompare(a.to):aState==='current'?a.to.localeCompare(b.to):a.from.localeCompare(b.from));
    });
    $('#ov-count',el).textContent=visible.length+' / '+OV_EVENTS.length;
    const agenda=$('#ov-agenda',el);
    if(agenda.dataset.day!==diary.day){ovListCache.delete(agenda);agenda.dataset.day=diary.day;}
    ovRows(agenda,visible,e=>{
      const v=ovVenue(e.venueId),starts=ovDayStarts(e,diary.day);
      return `<li><div>${ovEventLabel(e)}<p>${starts?ovDate(diary.day)+' · '+starts.map(at=>ovSlotText(e,diary.day,at)).join(' / '):ovPeriod(e)}</p></div>
        <div><span class="ov-caption">${t(...ovCategories[e.category])}</span>
          <button data-ov-programme="${e.id}">${esc(t(...e.title))} ${ovIcon('next')}</button>
          ${ovProgrammeTerms(e,false,diary.day||ovDays.get(v.city)||NOW)}${ovConnections(e)}</div><div>${esc(ovCity(v.city))} · ${esc(ovVenueName(v))}${ovAddress(v,e.id,!starts)}
          ${starts?`<button class="ov-walk-link" data-ov-meet="${e.id}">${t('Назначить встречу','Plan a meeting')} →</button>`:''}
          ${ovProgrammeSource(e,t('Страница события →','Event page →'))}${e.dateUrl?' · '+ovSource(e.dateUrl,t('Даты →','Dates →')):''}</div></li>`;
    },`<li class="ov-empty">${t('Попробуйте другой город или категорию.','Try a different city or category.')}</li>`);
    pick(visible.find(e=>e===diary.event)||visible[0]);
  }
  /** @param {string} city */
  function focusCity(city){
    diary.direct=false;diary.city=city;diary.venue='';diary.event=undefined;
    setHash(ovHash());refresh();
  }
  $('#ov-agenda',el).onclick=event=>{
    const b=event.target instanceof Element?event.target.closest('[data-ov-programme],[data-ov-meet]'):null;
    if(!(b instanceof HTMLElement))return;
    diary.direct=true;pick(visible.find(e=>e.id===(b.dataset.ovMeet||b.dataset.ovProgramme)));
    const form=$('#ov-day-plan',el);
    if(b.dataset.ovMeet&&form){focusEl(form);scrollToEl(form);return;}
    const target=$('#ov-feature',el);
    target.tabIndex=-1;focusEl(target);scrollToEl(innerWidth<=800?target:$('.ov-atlas',el));
  };
  select.onchange=()=>focusCity(select.value);
  query.oninput=()=>{diary.query=query.value;diary.venue='';refresh();};
  day.onchange=()=>{diary.day=day.value;diary.live=false;diary.venue='';refresh();};
  $('[data-ov-reset]',el).onclick=()=>{
    diary.query=query.value='';diary.day=day.value='';diary.live=false;diary.category='all';diary.venue='';refresh();
  };
  $('[data-ov-live]',el).onclick=()=>{diary.day=day.value='';diary.live=!diary.live;diary.venue='';refresh();};
  $$('[data-ov-focus]',el).forEach(b=>b.onclick=()=>focusCity(b.dataset.ovFocus||''));
  $$('[data-ov-step]',el).forEach(b=>b.onclick=()=>{
    const index=diary.event?visible.indexOf(diary.event):0;
    pick(visible[(index+Number(b.dataset.ovStep)+visible.length)%visible.length]);
  });
  $$('[data-ov-category]',el).forEach(b=>b.onclick=()=>{
    diary.category=b.dataset.ovCategory||'all';diary.venue='';
    if(diary.category==='all')diary.live=false;
    refresh();
  });
  ovScene=ovMakeGlobe($('.ov-map',el),OV_EVENTS,name=>focusCity(name===diary.city?'':name));
  refresh();
  ovWatchDays($('#ov-agenda',el),()=>ovRefreshListing(el,refresh),updateClock);
  if(!ovEventFocus&&editing instanceof HTMLInputElement&&editing.value===query.value){
    focusEl(query);
    query.setSelectionRange(editing.selectionStart,editing.selectionEnd);
    requestAnimationFrame(()=>{
      if(document.activeElement!==query)return;
      const box=query.getBoundingClientRect();
      if(box.top<(document.querySelector('.mast')?.getBoundingClientRect().bottom||0)||box.bottom>innerHeight)
        query.scrollIntoView({behavior:'instant',block:'center'});
    });
  }else ovRevealEvent(el);
}

/** @param {OnViewEvent} e @param {string} primary */
function ovProgrammeSource(e,primary){
  if(e.url.startsWith('https://spbcult.ru/'))return ovSource(e.url,ovText('Афиша «Культуры Петербурга» →','St Petersburg city listings →'));
  return ovSource(e.url,e.sourceKind==='exhibitionHistory'?ovText('История выставок в каталоге →','Catalogue exhibition history →'):primary);
}
// Loans without a documented building cannot enter the visit planner.
/** @param {OnViewItem} w */
const ovLoansFor=w=>w.collection?OV_ARCHIVE_LOANS.filter(event=>Object.hasOwn(event.numbers,w.id)):[];
/** @param {OnViewArchiveLoan} event @returns {Pick<OnViewInstitution,'city'|'name'>} */
const ovLoanPlace=event=>OV_ARCHIVE_HOSTS[event.receivingInstitution];
/** @param {OnViewArchiveLoan} event */
const ovLoanCity=event=>ovLoanPlace(event).city==='Saint Petersburg'&&event.to<'1991-09-06'?
  ovText('Ленинград','Leningrad'):ovCity(ovLoanPlace(event).city);
/** @param {OnViewArchiveLoan} event */
const ovLoanDates=event=>ovDate(event.from,event.from.slice(0,4)===event.to.slice(0,4))+' — '+ovDate(event.to);
/** @param {OnViewMuseum} w @param {OnViewArchiveLoan} e */
function ovLoanStop(w,e){
  const t=ovText,city=ovLoanCity(e),label=esc(t(...e.title));
  const others=Object.keys(e.numbers).filter(id=>id!==w.id).sort((a,b)=>Number(e.numbers[a])-Number(e.numbers[b]));
  return `<div class="ov-stop ov-archive-stop" data-archive-id="${e.id}">
    <div><span>${ovLoanDates(e)}</span><b>${esc(city)}</b><small>${t('Архив','Archive')} · ${t('Кат. № ','Cat. no. ')}${esc(String(e.numbers[w.id]))}</small></div>
    <div><strong>${label}</strong><small>${esc(t(...ovLoanPlace(e).name))}</small>
      <small>${t('В архиве указан город. Адрес входа не подтверждён.','The archive identifies the city. It gives no visitor entrance.')}</small>
      <div>${ovSource(w.collection.url,t('История выставок в The Met','Exhibition history at The Met'))}</div>
      ${others.length?`<details><summary>${t('Ещё работы с этого показа','More from this show')} · ${others.length}</summary>
        ${others.map(key=>{
          const other=ovWorks.get(key);
          return other?`<a href="#onview/${key}"><span>№ ${esc(String(e.numbers[key]))}</span>${esc(ovArtist(other))} · <i>${esc(ovTitle(other))}</i></a>`:'';
        }).join('')}</details>`:''}
    </div>
    <button data-ov-archive="${e.id}" aria-pressed="false" aria-label="${t('На глобусе','On globe')+' · '+esc(city)+' · '+label}">${t('На глобусе','On globe')} →</button>
  </div>`;
}
/** @param {OnViewItem} w */
function ovLinkedEvents(w){
  const events=OV_EVENTS.filter(e=>e.workIds.includes(w.id)).sort((a,b)=>a.from.localeCompare(b.from));
  const loans=ovLoansFor(w);
  if(!events.length&&!loans.length)return '';
  if(w.collection&&(loans.length||events.some(e=>e.category==='exhibition'))){
    const t=ovText;
    const history=[...events,...loans].sort((a,b)=>a.from.localeCompare(b.from));
    /** @param {OnViewEvent|OnViewArchiveLoan} item */
    const checklist=item=>'venueId' in item&&ovProvisional(item);
    return `<section class="ov-related ov-history">
      <h2 class="ov-caption">${loans.length?t('История показов и афиша','Exhibition history and calendar'):t('В афише','In the calendar')} · ${history.length}</h2>
      ${history.map((e,i)=>{
        const previous=history[i-1];
        const gap=previous&&!checklist(previous)&&!checklist(e)&&Date.parse(e.from)-Date.parse(previous.to)>86400000;
        const pause=gap?`<small class="ov-unknown">${t('Место хранения между показами не установлено','Whereabouts between shows unknown')}</small>`:'';
        if('receivingInstitution' in e)return pause+ovLoanStop(w,e);
        const supplement=e.sourceKind?undefined:w.eventSources?.[e.id];
        const city=ovCity(ovOrigin(e));
        return `${pause}
          <div class="ov-stop">
            <div><span>${ovPeriod(e)}</span><b>${esc(city)}</b>${ovProvisional(e)?ovEventLabel(e):''}</div>
            <div><a href="#onview/events/${e.id}">${esc(t(...e.title))} →</a><small>${esc(ovVenueName(ovVenue(e.venueId)))}</small>
            <div>${e.sourceKind?ovSource(w.collection.url,t('История выставок в каталоге','Catalogue exhibition history')):ovProgrammeSource(e,t('Организатор','Organiser'))}${e.sourceKind&&e.dateUrl?ovSource(e.dateUrl,t('Реестр MoMA · № 1048, CSV','MoMA register · 1048, CSV')):''}${supplement?ovSource(supplement,supplement===w.collection.url?t('История выставок в каталоге','Catalogue exhibition history'):t('Документ о работе','Object documentation')):''}</div></div>
            ${history.length>1&&!ovProvisional(e)?`<button data-ov-visit="${e.id}" aria-label="${esc(t('Показать на глобусе','Show on globe')+' · '+city+' · '+t(...e.title))}">${t('На глобусе','On globe')} →</button>`:''}
          </div>`;
      }).join('')}</section>`;
  }
  return `<section class="ov-related"><h2 class="ov-caption">${ovText('В афише','In the calendar')}</h2>
    ${events.map(e=>`<a href="#onview/events/${e.id}">${esc(ovCity(ovOrigin(e)))} · ${esc(ovText(...e.title))} · ${e.from.slice(0,4)} →</a>`).join('')}</section>`;
}
/** @param {OnViewMuseum} w */
function ovMuseumStory(w){
  const t=ovText,v=ovCollectionOwner(w.collection),x=w.show,sale=w.collection.historicSale;
  return `<h2>${esc(ovArtist(w))}</h2><p class="ov-feature-title"><i>${esc(ovTitle(w))}</i>, ${esc(ovYear(w))}</p>
    <div class="ov-journey"><div>${sale?`${esc(ovCity(sale.city))} <em>${sale.date.slice(0,4)}</em>
      <small>${esc(t(...sale.label))} · ${t('Лот ','Lot ')}${esc(sale.lot)}</small>`:
      `${esc(ovCity(v.city))} <em>${t('Собрание','Collection')}</em><small>${esc(ovVenueName(v))}</small>`}</div>
      ${x?`<p>${ovDisplayClosed(w)?ovDisplayLabel(w):ovCaution(w)?t('В зале временная выставка. Уточните доступность.','Temporary exhibition in this room. Check access.'):x.permanent?t('Сверьте доступность зала перед визитом','Check gallery access before visiting'):ovDates(x)}</p>
        <div>${esc(ovCity(x.city))}<small>${esc(ovShowName(x))}</small></div>`:`<p>${t('Место в экспозиции не подтверждено','Gallery display unconfirmed')}</p>`}
    </div>
    <div class="ov-end">${ovBadge(w)}<a href="#onview/${w.id}">${t('Открыть карточку','View work')} ${ovIcon('next')}</a></div>`;
}
/** @param {OnViewMuseum} w @param {OnViewShow} x */
function ovDisplayAdvice(w,x){
  const t=ovText;
  return ovDisplayClosed(w)?ovDisplayLabel(w):ovCaution(w)?t(...w.note):x.galleryAsOf?t('Зал указан только на дату проверки. Уточните, где работа сегодня.','Gallery recorded only on the date checked. Verify the current display.'):x.permanent?t('Музей может временно снять работу с экспозиции. Проверьте зал перед визитом.','Works can be temporarily removed. Check the gallery before visiting.'):ovLabel(ovStatus(w));
}
/** @param {HTMLElement} el @param {OnViewMuseum} w */
function ovMuseumRecord(el,w){
  const t=ovText,x=w.show,m=w.collection,v=ovCollectionOwner(m),sale=m.historicSale;
  const gap=t('В документах есть пробелы. Музейный адрес сам по себе не подтверждает, где работа находится сегодня.',
    'The record has gaps. A museum address alone does not establish the work’s whereabouts today.');
  const museum=esc(ovVenueName(v)),city=esc(ovCity(v.city));
  const exhibition=x?.venueId?ovVenue(x.venueId):undefined;
  const site=ovLensVenue(w);
  const address=exhibition?ovAddress(exhibition,'',false):'';
  const link=ovState.calendar?'events':ovState.russia?'russia':'';
  const back=link?'#onview/'+link:'#onview';
  el.innerHTML=`<article id="ov-record">
    <header><div class="ov-rail"><a href="#onview">← ON VIEW · ${ovState.calendar?t('Афиша','Calendar'):t('Каталог','Catalogue')}</a>
      ${ovBadge(w)}</div>
      <p class="ov-caption">${esc(ovArtist(w))} · ${esc(ovYear(w))}</p>
      <h1>${esc(ovTitle(w))}</h1><p class="ov-medium">${esc(t(...w.medium))} · ${esc(ovSize(w))}${m.inventory?' · '+t('Инв. ','Inv. ')+esc(m.inventory):''}</p>
      ${ovSizeNote(w)}
      <div class="ow-entry-line">${ovWalkJump()}
      ${site?`<a class="ov-work-lens" href="${ovxHref(ovVenue(site))}">${exhibition?t('Место показа на плане города','The display venue on the city plan'):t('Собрание на плане города','The collection on the city plan')} →</a>`:''}</div>
    </header>
    <div class="ov-diptych">
      <div class="ov-object">${ovFrame(w)}${ovCredit(w,true)}</div>
      <div class="ov-mini">${ovMapShell(false,!sale)}<p>${sale?t('Архивные торги и музейный показ. Маршрут перевозки неизвестен.','Historic auction and museum display. Transport route unknown.'):t('Город собрания и документированные показы. Перед визитом уточните доступность зала.','Collection and confirmed displays. Check gallery access before visiting.')}</p></div>
    </div>
    <div class="op-related">${ovCompareLink(w)}${ovPeopleLinks(w.id)}${ovRoleLink(w.id)}</div>
    <section class="ov-timeline"><h2 class="ov-caption">${t('История произведения','Object history')}</h2>
      <div class="ov-track">
        <button data-ov-event="source">${sale?ovDate(sale.date):city}<small>${sale?esc(ovCity(sale.city))+' · '+esc(t(...sale.label)):museum}</small></button>
        <button data-ov-event="gap" class="ov-gap">${t('История хранения','Storage history')}<small>${t('Сведения неполны','Incomplete record')}</small></button>
        ${x?`<button data-ov-event="show" class="ov-point">${x.permanent?ovLabel('permanent'):ovDates(x)}<small>${esc(ovCity(x.city))}</small></button>`:''}
      </div><p class="ov-evidence" role="status"></p></section>
    <div class="ov-docs">
      <section><h2 class="ov-caption">${t('Собрание и провенанс','Collection and provenance')}</h2>
        <h3>${museum}, ${city}</h3>${m.venueId?ovAddress(ovVenue(m.venueId),'',false):`<p class="ov-owner-note">${m.catalogueWing?
          t('В каталоге указан ','The catalogue lists the ')+esc(t(...m.catalogueWing))+t('. Перед визитом уточните вход и расположение работы.','. Check the entrance and the work’s location before visiting.'):
          x?.venueId?t('У собрания здесь нет отдельного адреса корпуса. Адрес показа приведён отдельно.','The collection record has no building address. See the display record for its venue.'):
          t('В записи собрания нет проверенного адреса для начала прогулки.','The collection record has no verified starting address for a walk.')}</p>`}<p>${esc(t(...m.provenance))}</p>
        ${sale?`<small>${t('Архивные торги','Historical sale')} · ${esc(t(...sale.label))} · ${t('Лот ','Lot ')}${sale.lot} · ${ovDate(sale.date)}. ${t('Сведения о комиссии отсутствуют.','Buyer’s premium undocumented.')}</small>`:''}
        ${m.url.startsWith('https://yarartmuseum.ru/about/collections/')?`<p class="ov-owner-note ov-find-record">${t(
          'В каталоге ЯХМ откройте изображение под названием «'+esc(w.titleRu)+'». В карточке можно сверить технику и размеры.',
          'On the museum page, open the image labelled “'+esc(w.titleRu)+'” to check the medium and measurements.')}</p>`:''}
        <div>${ovSource(m.url,t('Музейный каталог','Museum record'))}
          ${ovSource(v.url,'venueId' in v?t('Площадка и адрес','Venue and address'):t('Музей','Museum'))}
          ${m.extraUrl&&!ovDimensionArchive(w)?ovSource(m.extraUrl,w.id==='ru-serov-europa'?t('Для сравнения · этюд Sotheby’s','Compare · Sotheby’s study'):t('Дополнительный источник','Supporting record')):''}
          ${sale&&sale.url!==m.url?ovSource(sale.url,t(...sale.label)+' · '+t('Лот ','Lot ')+sale.lot):''}</div>
      </section>
      <section><h2 class="ov-caption">${t('Публичный показ','Public display')}</h2>
        ${x?`<h3>${esc(ovShowName(x))}</h3><p>${esc(ovHall(x))}, ${esc(ovCity(x.city))}</p>${address}
          <p class="ov-range">${ovDates(x)}</p><small>${esc(ovDisplayAdvice(w,x))}</small>
          <div>${ovSource(x.url,x.from&&x.url===m.url?t('Каталог музея · история выставок','Museum catalogue · exhibition history'):t('Сведения о показе','Display record'))}${x.extraUrl?ovSource(x.extraUrl,t('Материалы показа','Supporting documents')):''}</div>`:
          `<h3>${ovLabel('missing')}</h3><p>${t('Музей включил работу в каталог. Отдельного подтверждения показа в зале у нас пока нет.','The museum catalogues this work. We have yet to verify a gallery display.')}</p>`}
      </section>
    </div>
    <div class="ov-foot"><time datetime="${w.checked}">${ovChecked(w)}</time>${w.id==='ru-serov-europa'?`<a href="#school/onview-russia">${t('Разбор в The School','The School workshop')} →</a>`:''}</div>
    ${ovWorkWalk(w)}${ovLinkedEvents(w)}${ovMethod(w)}
  </article>`;
  ovLensShortcut(el,w.id);
  const route=sale?{origin:sale.city,destination:x?.city||v.city}:w;
  const visits=OV_EVENTS.filter(e=>e.category==='exhibition'&&e.workIds.includes(w.id));
  const loans=ovLoansFor(w);
  const scenes=[route,...loans.map(e=>({origin:ovLoanPlace(e).city,destination:''})),...visits.filter(e=>ovOrigin(e)!==ovDestination(route)).map(e=>({origin:v.city,destination:ovOrigin(e)}))];
  ovScene=ovMakeGlobe($('.ov-map',el),scenes);
  ovScene?.filter([route]);
  const mapNote=$('.ov-mini p',el),caption=mapNote.textContent;
  /** @param {string} step */
  function select(step){
    mapNote.textContent=caption;
    ovScene?.filter([route]);
    $$('[data-ov-visit],[data-ov-archive]',el).forEach(b=>b.setAttribute('aria-pressed','false'));
    $$('[data-ov-event]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovEvent===step)));
    $('.ov-evidence',el).textContent=step==='source'?t(...m.provenance):step==='show'&&x?[ovShowName(x),ovHall(x),ovDisplayLabel(w)].join(' · '):gap;
    ovScene?.set(route,step==='source'?sale?.city||v.city:step==='show'&&x?x.city:'');
  }
  $$('[data-ov-event]',el).forEach(b=>b.onclick=()=>select(b.dataset.ovEvent||'gap'));
  $$('[data-ov-archive]',el).forEach(b=>b.onclick=()=>{
    const loan=loans.find(e=>e.id===b.dataset.ovArchive);
    if(!loan)return;
    const city=ovLoanPlace(loan).city;
    const point={origin:city,destination:''};
    $$('[data-ov-visit],[data-ov-event],[data-ov-archive]',el).forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
    const label=ovLoanCity(loan);
    const place=label===ovCity(city)?label:label+' ('+ovCity(city)+')';
    const text=place+' · '+t(...loan.title)+' · '+ovLoanDates(loan);
    mapNote.textContent=text;
    $('.ov-evidence',el).textContent=text+'. '+gap;
    ovScene?.filter([point]);
    ovScene?.set(point,city);
    const box=$('.ov-mini',el);
    box.tabIndex=-1;focusEl(box);scrollToEl(box);
  });
  $$('[data-ov-visit]',el).forEach(b=>b.onclick=()=>{
    const e=visits.find(v=>v.id===b.dataset.ovVisit);
    if(!e)return;
    const destination=ovOrigin(e),point={origin:v.city,destination};
    $$('[data-ov-visit],[data-ov-event],[data-ov-archive]',el).forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
    const text=ovCity(destination)+' · '+t(...e.title)+' · '+ovPeriod(e);
    mapNote.textContent=text;
    $('.ov-evidence',el).textContent=text+'. '+gap;
    ovScene?.filter([point]);
    ovScene?.set(point,destination);
    const box=$('.ov-mini',el);
    box.tabIndex=-1;focusEl(box);scrollToEl(box);
  });
  select(sale?'gap':'source');
}

// Local tangent-plane diagram in kilometres. Keep the anchor at the true
// coordinate, then move overlapping number labels onto short leaders.
/** @param {string[]} ids @param {string} selected @param {Set<string>} live */
function ovInset(ids,selected,live,route=false,indexed=false){
  if(ids.length<2)return '';
  const sites=ids.map(ovVenue),track=route?OV_PATHS[ovRouteId({stops:ids})]:undefined;
  const segments=route&&!track?ovSections(ids):[];
  const line=track?.line||segments.flatMap(s=>s||[]),north=Math.max(...sites.map(v=>v.lat),...line.map(p=>p[1]));
  const west=Math.min(...sites.map(v=>v.lon),...line.map(p=>p[0]));
  const points=sites.map(v=>({id:v.venueId,x:(v.lon-west)*111.32*Math.cos(north*ovRad),y:(north-v.lat)*111.13}));
  /** @param {number[]} pos */
  const project=([lon,lat])=>({x:(lon-west)*111.32*Math.cos(north*ovRad),y:(north-lat)*111.13});
  const path=line.map(project);
  const bounds=[...points,...path];
  const dx=Math.max(...bounds.map(p=>p.x)),dy=Math.max(...bounds.map(p=>p.y));
  const dense=points.length>12;
  // In a dense viewfinder, put the numbered index clockwise outside the
  // projection. Only the selected address needs a line to its true position.
  const rim=indexed&&dense&&!route;
  const rows=Math.max(9,Math.ceil((points.length-20)/2)+2);
  const height=rim?36+(rows-1)*28:dense?Math.max(240,Math.ceil(points.length/8)*30+58):170;
  const cy=rim?height/2:(height-14)/2;
  const k=rim?Math.min(192/(dx||1),(height-140)/(dy||1)):Math.min(244/(dx||1),(height-58)/(dy||1));
  // Dense districts get independent, non-overlapping label slots. The
  // leader still terminates at the true location, even in a shared courtyard.
  const slots=Array.from({length:8*Math.floor((height-34)/30)},(_,i)=>[27+i%8*33,19+Math.floor(i/8)*30]);
  /** @type {number[][]} */
  const occupied=[];
  const scale=[2,1,.5,.2,.1,.05,.01].find(d=>k*d<84)||.001;
  /** @type {string[]} */
  const leaders=[];
  /** @param {{x:number,y:number}} point */
  const xy=point=>[150+(point.x-dx/2)*k,cy+(point.y-dy/2)*k].map(n=>+n.toFixed(2)).join(',');
  const trail=track?`<polyline class="ow-trail" points="${path.map(xy).join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    ${track.via.map((j,i)=>`<path d="M${xy(path[j])}L${xy(points[i])}" stroke="currentColor" stroke-dasharray="1 2"/>`).join('')}`:
    segments.map((seg,i)=>{
      const a=xy(points[i]),b=xy(points[i+1]);
      if(!seg)return `<polyline class="ow-guide" points="${a} ${b}" fill="none" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.4"/>`;
      const trace=seg.map(project).map(xy);
      return `<polyline class="ow-trail" points="${trace.join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M${a}L${trace[0]}M${b}L${trace[trace.length-1]}" stroke="currentColor" stroke-dasharray="1 2"/>`;
    }).join('');
  let callout='';
  const labels=points.map(({x,y,id},i)=>{
    x=150+(x-dx/2)*k;y=cy+(y-dy/2)*k;
    let a=x,b=y;
    if(rim){
      // One label per slot. Keep the existing keyboard and list order.
      const side=rows-2,m=20+side*2,j=Math.floor(i*m/points.length);
      if(j<10){a=19.5+j*29;b=18;}
      else if(j<10+side){a=280.5;b=18+(j-9)*28;}
      else if(j<20+side){a=280.5-(j-10-side)*29;b=height-18;}
      else{a=19.5;b=18+(m-j)*28;}
    }else if(dense){
      const closest=slots.reduce((best,[u,v],j)=>Math.hypot(u-x,v-y)<Math.hypot(slots[best][0]-x,slots[best][1]-y)?j:best,0);
      [a,b]=slots.splice(closest,1)[0];
    }else for(let j=1;j<=600;j++){
      if(a>13&&a<268&&b>13&&b<136&&occupied.every(([u,v])=>Math.hypot(a-u,b-v)>26))break;
      const angle=j*2.4;
      a=x+Math.cos(angle)*8*Math.sqrt(j);b=y+Math.sin(angle)*8*Math.sqrt(j);
    }
    occupied.push([a,b]);
    if(rim){
      leaders.push(`<circle class="ol-site" cx="${x}" cy="${y}" r="2.25" fill="currentColor"/>`);
      if(id===selected){
        // Enter through the nearest frame edge, clear of adjacent labels.
        const elbow=[ovLimit(a,40,260),ovLimit(b,40,height-40)];
        callout=`<path fill="none" d="M${x} ${y}L${elbow.join(' ')}L${a} ${b}" stroke="currentColor" stroke-dasharray="2 2" stroke-width="1.6"/>
        <circle class="ol-fix" cx="${x}" cy="${y}" r="7" stroke="currentColor" stroke-width="1.6" fill="none"/>
        <circle cx="${x}" cy="${y}" r="3" fill="white" stroke="var(--ov-night)"/>`;
      }
    }else leaders.push(`<path d="M${x} ${y}L${a} ${b}" stroke="currentColor" stroke-dasharray="2 2"/>
      <circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`);
    return `<g data-ov-marker="${id}" class="${live.has(id)?'live':''} ${selected===id?'picked':''}"><title>${esc(ovVenueName(sites[i]))}</title>
      <circle class="ov-hit" cx="${a}" cy="${b}" r="14" fill="transparent"/><circle class="ov-locator" cx="${a}" cy="${b}" r="11.5"/><text x="${a}" y="${b+(rim?5:4)}">${i+1}</text></g>`;
  });
  return `<svg viewBox="0 0 300 ${height}" class="ov-inset${dense?' ov-dense':''}${rim?' ol-indexed':''}" role="img" aria-label="${ovText('Схема площадок, север сверху','Venue map, north up')}">
    ${rim?`<path class="ov-grid" d="M37 38H263V${height-38}H37ZM37 ${cy}H263M150 38V${height-38}"/>
    ${leaders.join('')}${callout}
    <path fill="var(--ov-night)" d="M227 40h34v18h-34Z"/>
    <path d="M251 55v-12l-4 6m4-6 4 6" stroke="currentColor" fill="none"/>
    <text x="237" y="54">${ovText('С','N')}</text>
    <path fill="var(--ov-night)" d="M43 ${height-60}h${55+k*scale}v18H43Z"/>
    <path class="ov-ruler" d="M45 ${height-55}v5h${k*scale}v-5" stroke="currentColor" fill="none"/>
    <text class="ov-scale" x="${53+k*scale}" y="${height-47}">${ovLength(scale*1000)}</text>`:`
    <path class="ov-grid" d="M0 42.5H300M0 85H300M0 127.5H300M75 0V${height}M150 0V${height}M225 0V${height}"/>
    <path d="M283 29v-17l-4 6m4-6 4 6" stroke="currentColor" fill="none"/>
    <path class="ov-ruler" d="M12 ${height-21}v5h${k*scale}v-5" stroke="currentColor" fill="none"/>
    <text x="283" y="41">${ovText('С','N')}</text><text class="ov-scale" x="${21+k*scale}" y="${height-13}">${ovLength(scale*1000)}</text>
    ${trail}${leaders.join('')}`}${labels.join('')}</svg>`;
}
