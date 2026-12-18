/* ON VIEW. Titles are not keys. A Hammer reference names one dated sale, not an artist. */
const ovVenues=new Map(OV_VENUES.map(v=>[v.venueId,v]));
/** @param {string} id */
const ovVenue=id=>/** @type {OnViewVenue} */(ovVenues.get(id));
const ovAll=[...ON_VIEW,...OV_COLLECTION];
const ovWorks=new Map(ovAll.map(w=>[w.id,w]));
const ovLots=new Map(ON_VIEW.filter(w=>w.hammerId).map(w=>[w.hammerId,w]));
/** @type {{work?: OnViewItem, pick?: OnViewItem, calendar:boolean, russia:boolean, venue:string, catalogue: boolean, q: string, status: string, city: string, house: string, pilot: boolean}} */
const ovState={work:undefined,pick:undefined,catalogue:false,russia:false,venue:'',calendar:false,q:'',status:'all',city:'',house:'',pilot:false};
/** @type {(ru: string, en: string) => string} */
const ovText=(ru,en)=>L10N.lang==='ru'?ru:en;
/** @param {OnViewItem} w */
const ovArtist=w=>ovText(w.artistRu,w.artist);
/** @param {string} c */
const ovCity=c=>ovText(ON_VIEW_PLACES[c]?.ru||c,c);
/** @param {{checked:string}} w */
const ovChecked=w=>ovText('Проверено','Checked')+' '+w.checked.split('-').reverse().join('.');
/** @param {OnViewItem} w */
const ovYear=w=>w.year==='XVIII'?ovText('XVIII век','18th century'):ovText(w.yearRu||w.year.replace(/^c\. /,'ок. '),w.year);
/** @param {OnViewItem} w */
const ovUnitUnprinted=w=>!!w.collection&&w.sizeEvidence==='unit-unprinted';
/** @param {OnViewItem} w */
function ovSize(w){
  // The stored format keeps the numeric axes parsable. Print only documented units.
  const value=ovUnitUnprinted(w)?w.size.replace(/ cm$/,''):w.size;
  return ovText(value.replaceAll('.',',').replaceAll('cm','см'),value)+
    (w.collection&&w.sizeScope==='sight'?ovText(' в свету',' (sight size)'):'');
}
/** @param {OnViewMuseum} w */
function ovDimensionArchive(w){
  const m=w.collection;
  return ovUnitUnprinted(w)&&m.url.startsWith('https://www.rusimp.su/paints/')&&
    m.extraUrl?.startsWith('https://web.archive.org/web/')?m.extraUrl:'';
}
/** @param {OnViewMuseum} w */
function ovSizeNote(w){
  const t=ovText;
  if(!w.sizeEvidence)return '';
  const message=w.sizeEvidence==='axes-unlabelled'?t(
    'Музей приводит три размера без названий осей. Пропорции рамы рассчитаны по первым двум числам.',
    'The museum lists three measurements without labelling the axes. The outline uses the first two values.'):
    t('В каталоге единица измерения не указана. Рама передаёт пропорции работы.',
      'The catalogue gives no unit of measurement. The outline preserves the proportions of the work.');
  const archive=ovDimensionArchive(w);
  return `<p class="ov-size-note">${message}${archive?' '+ovSource(archive,t('Размеры в архиве музея','Measurements in the museum archive')):''}</p>`;
}
/** @param {OnViewSale} s */
const ovLot=s=>ovText('Лот ','Lot ')+s.lot;
/** @type {Map<string,Intl.DateTimeFormat>} */
const ovDateFormats=new Map();
/** @param {string} iso @param {boolean} [omitYear] */
function ovDate(iso,omitYear=false){
  const date=new Date(iso+'T12:00:00Z');
  const lang=ovText('ru-RU','en-GB'),key=lang+(omitYear?'-short':'');
  let formatter=ovDateFormats.get(key);
  if(!formatter){
    formatter=new Intl.DateTimeFormat(lang,{day:'numeric',month:'long',year:omitYear?undefined:'numeric',timeZone:'UTC'});
    ovDateFormats.set(key,formatter);
  }
  return formatter.format(date).replace(/\sг\.$/,'');
}
/** @param {OnViewShow} show */
function ovDates(show){
  if(show.galleryAsOf!==undefined)return ovText("В зале на ","In the gallery on ")+ovDate(show.galleryAsOf);
  if(show.permanent)return ovText('Без даты закрытия','No closing date announced');
  return ovDate(show.from,show.from.slice(0,4)===show.to.slice(0,4))+' — '+ovDate(show.to);
}
/** @param {OnViewSale} s */
function ovPrice(s){
  const value=s.price;
  const amount=value.toLocaleString(ovText('ru-RU','en-GB'),{maximumFractionDigits:3});
  return ({USD:'$',GBP:'£',HKD:'HK$',EUR:'€'}[s.currency]||s.currency+' ')+amount;
}
/** @type {Record<string,OnViewText>} */
const ovLabels={
  all:['Все','All'],current:['Показ идёт','On view'],upcoming:['Предстоит показ','Upcoming'],
  permanent:['Постоянная экспозиция','Permanent display'],ended:['Показ завершён','Exhibition ended'],
  snapshot:['Зал на дату сверки','Gallery at last check'],
  missing:['Подтверждённый показ не найден','No confirmed display found']
};
/** @param {string} key */
const ovLabel=key=>ovText(...ovLabels[key]);
/** @param {OnViewItem} w */
const ovStatus=w=>ovStatusAt(w.show,w.show?ovDays.get(w.show.city)||NOW:NOW);
/** A temporary exhibition in the same room can make an otherwise
 * permanent display uncertain. Keep the catalogue status visible.
 * @param {OnViewItem} w */
const ovCaution=w=>!!w.checkAccess&&OV_EVENTS.some(e=>e.id===w.checkAccess&&ovEventStatus(e)==='current');
/** @param {OnViewItem} w */
function ovDisplayClosed(w){
  const x=w.show;
  if(!x?.venueId||!['current','permanent'].includes(ovStatus(w)))return false;
  const day=ovDays.get(x.city)||NOW;
  // A dated one-off opening overrides the normal building calendar.
  if(x.from&&x.from===x.to)return false;
  if(ovClosedDays.get(x.venueId)?.has(day))return true;
  return !!x.from&&ovDisplayExceptions.some(e=>e.venueId===x.venueId&&e.from===x.from&&
    e.to===x.to&&e.workIds.includes(w.id)&&ovDayOff(e,day));
}
// These exceptions apply to a particular show, never to every object in the building.
const ovDisplayExceptions=OV_EVENTS.filter(e=>e.category==='exhibition'&&e.calendar?.closedDates.length);
/** @param {OnViewItem} w */
const ovAvailable=w=>!ovCaution(w)&&['current','permanent'].includes(ovStatus(w))&&!ovDisplayClosed(w);
/** @param {OnViewItem} w */
const ovDisplayLabel=w=>ovDisplayClosed(w)?ovText('Сегодня закрыто','Closed today'):ovLabel(ovStatus(w));
/** @param {{id: string, artist: string, title: string, year: string, date: string}} r */
function ovHammerLink(r){
  const w=ovLots.get(r.id);
  if(!w||w.artist!==r.artist||(w.hammerTitle||w.title)!==r.title||(r.year&&!r.year.startsWith(w.hammerYear||w.year))||!r.date||!w.sale.date.startsWith(r.date))return '';
  return `<a class="ov-hammer" data-l10n="no" href="#onview/${w.id}">
    ${esc(ovLot(w.sale))} · ${ovDisplayLabel(w)}
    <span>${ovText('Открыть историю показа','View exhibition history')} →</span></a>`;
}
/** @param {string} url @param {string} label */
function ovSource(url,label){
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
/** @param {OnViewSale} s */
function ovSaleDocuments(s){
  // Ketterer publishes this lot in the catalogue and its price in a press release.
  if(s.house==='Ketterer Kunst'&&s.url.includes('/downloads/press/')&&s.extraUrl?.includes('/downloads/KettererKunst-')){
    return {lot:s.extraUrl,result:s.url};
  }
  // Some Sotheby’s records cite the price in an index, article or video.
  const reversed=s.house==='Sotheby’s'&&s.extraUrl&&!/\/en\/(buy\/auction|auctions)\//.test(s.url);
  const lot=reversed&&s.extraUrl?s.extraUrl:s.url;
  const result=s.priceUrl||(s.house==='Sotheby’s'&&s.extraUrl&&!reversed?s.extraUrl:s.url);
  return {lot,result};
}
/** @param {OnViewWork} w */
function ovSaleLinks(w){
  const s=w.sale,t=ovText,{lot,result}=ovSaleDocuments(s);
  const links=[ovSource(lot,lot===result?t('Результат торгов','Auction result'):t('Лот '+s.house,s.house+' lot'))];
  if(lot!==result)links.push(ovSource(result,result.includes('/search?')?t('Индекс результатов','Results index'):t('Итоги торгов','Sale results')));
  if(s.extraUrl&&s.previousLot){
    const p=s.previousLot;
    links.push(ovSource(s.extraUrl,t('Предыдущие торги','Earlier sale')+' · '+p.house+' · '+ovDate(p.date)+t(' · лот ',' · lot ')+p.lot));
  }else if(s.extraUrl&&lot!==s.extraUrl&&result!==s.extraUrl){
    links.push(ovSource(s.extraUrl,w.id==='hockney-pool'?t('Таблица результатов, с. 1','Results sheet, p. 1'):t('Материалы торгов','Sale documents')));
  }
  return links.join(' ');
}
/** @param {OnViewItem} [w] */
function ovMethod(w){
  const t=ovText;
  const sale=w?.collection?t(...w.collection.provenance):w?t(`Сверьте номер ${w.sale.lot}, дату и сумму в итогах ${w.sale.house}. Цена включает комиссию покупателя.`,
    `Check lot ${w.sale.lot}, the date and the price in the ${w.sale.house} results. The price includes the buyer’s premium.`):
    t('Для музейной вещи сверьте фонд и инвентарный номер. Для лота найдите дату торгов, номер лота и цену с комиссией покупателя в результатах аукционного дома.',
      'For a museum object check the collection and accession number. For a lot find the date, lot number and price including the buyer’s premium in the auction house’s results.');
  const display=w?.collection&&w.show?.from&&w.show.url===w.collection.url?t(
    'В разделе Exhibition History музейной карточки указаны конкретная выставка, её город и даты. Отдельного документа организатора в этой подборке нет.',
    'The Exhibition History section of this museum record identifies the show, its city and its dates. No separate organiser document is included here.'):
    w?.collection&&!w.show?t('Каталожная запись подтверждает принадлежность собранию. Для визита нужен список экспонатов или указание зала.', 'A collection record establishes the holding. Look for a gallery listing or a checklist before planning a visit.'):w?.show?.galleryAsOf?t('Музей указал зал на дату проверки. Начало и конец показа не опубликованы. Перед визитом проверьте карточку ещё раз.','The museum listed a gallery on the day of the check. No start or closing date is given. Recheck the record before visiting.'):w?.show?.permanent?t(`${ovHall(w.show)} указывает эту работу в постоянной экспозиции. Перед визитом проверьте доступность зала.`,`${w.show.venue} lists this work on permanent display. Check the gallery before visiting.`):w?.show?t(`${ovHall(w.show)} называет эту работу в материалах экспозиции. Даты относятся к выставке в целом.`,
    `${w.show.venue} identifies the work in its exhibition records. The dates refer to the exhibition as a whole.`):
    t('Ищем конкретную работу в каталоге, пресс-релизе или списке экспонатов организатора после торгов. Фамилии на афише недостаточно.',
      'Look for this work in the organiser’s catalogue, press release or checklist after the sale. A surname on a poster is insufficient.');
  const match=w?t(...w.note):t('Сверяем автора, полное название, год, технику и размеры. Если остаётся сомнение, оставляем показ неподтверждённым.',
    'Compare the artist, full title, year, medium and dimensions. If these leave room for doubt, the display remains unconfirmed.');
  return `<details class="ov-method"><summary>${t('Как мы проверяем сведения (3 шага)','How we check the evidence (3 steps)')}</summary>
    <ol>${[[w?.collection?t('Установить собрание','Identify the collection'):w?t('Подтвердить продажу','Verify the sale'):t('Установить происхождение','Establish provenance'),sale],[t('Подтвердить показ','Verify the display'),display],
      [t('Сверить произведение','Match the work'),match]].map(([head,body],i)=>`<li><h3><b>0${i+1}</b> ${head}</h3><p>${esc(body)}</p>
        ${i===2&&w?.comparisonUrl?ovSource(w.comparisonUrl,t('Материал для сравнения','Comparison source')):''}</li>`).join('')}</ol>
    ${!w?`<p class="ov-pilot-note">${t('На глобусе отмечены города собраний, торгов и документированных показов. Перетащите глобус, нажмите на город для фильтрации или наведите курсор на работу. Дуга не доказывает маршрут перевозки. Пунктир обозначает пробел в документах.',
      'The globe marks collections, sales and documented exhibitions. Drag to rotate, choose a city to filter or hover over a work. The arc does not establish a shipping route. Dashes indicate gaps in the record.')}</p>
      <p class="ov-pilot-note">${t('Пилот включает первые десять проданных картин вечерних торгов Christie’s 14 мая 2024 года в Нью-Йорке. Все лоты с 27A по 36A остаются в каталоге независимо от результата поиска. Проверены каталоги MoMA, Tate, The Met и Whitney.',
      'The pilot covers the first ten paintings sold at Christie’s evening auction in New York on 14 May 2024. Lots 27A through 36A stay in auction order regardless of the search outcome. We checked MoMA, Tate, The Met and Whitney.')}
      ${ovSource(ON_VIEW_PILOT,'21st Century Evening Sale · № 23171')}</p>`:''}
    </details>`;
}
/** @type {ReturnType<typeof ovMakeGlobe>} */
let ovScene;
/** @type {OnViewItem[]} */
let ovVisible=[];
const ovAllCities=[...new Set(ovAll.flatMap(w=>[ovOrigin(w),ovRouteStart(w),...(w.show?[w.show.city]:[])]))];
/** @param {OnViewItem} w */
function ovBadge(w){
  if(ovDisplayClosed(w))return `<span class="ov-badge scheduled">${ovText('Сегодня закрыто','Closed today')}</span>`;
  const status=ovStatus(w);
  return `<span class="ov-badge ${status}">${ovLabel(status)}</span>`;
}
/** @param {string} icon */
function ovIcon(icon){
  /** @type {Record<string,string>} */
  const paths={
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18M8 16h3"/>',
    globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    list:'<path d="M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12"/>',
    find:'<circle cx="10.5" cy="10.5" r="6.75"/><path d="m16 16 5 5"/>',
    reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    previous:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    cross:'<path d="m6 6 12 12M18 6 6 18"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>'
  };
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[icon]}</svg>`;
}
function ovMapShell(calendar=false,museum=false){
  const t=ovText;
  return `<div class="ov-map">
    <canvas tabindex="0" role="img" aria-label="${t('Глобус. Вращайте мышью или стрелками. Плюс и минус меняют масштаб.','Globe. Drag or use arrow keys to rotate. Plus and minus zoom.')}"></canvas>
    <div class="ov-pins"></div><span class="ov-pulse"></span><span class="ov-pulse show"></span>
    <div class="ov-legend"><span>${calendar?t('События','Events'):museum?t('Собрание','Collection'):t('Торги или собрание','Sale or collection')}</span>${calendar?'':`<span>${t('Показ','Display')}</span>`}</div>
    <div class="ov-zoom">
      ${[['+',t('Приблизить','Zoom in'),'plus'],['-',t('Отдалить','Zoom out'),'minus'],['Home',t('Вернуть вид','Reset view'),'reset']].map(([action,label,icon])=>
        `<button type="button" aria-label="${label}" title="${label}" data-ov-move="${action}">${ovIcon(icon)}</button>`).join('')}
    </div>
    <span class="ov-attribution">Natural Earth</span>
  </div>`;
}
function ovAtlas(calendar=false){
  return `<section class="ov-atlas${calendar?' ov-calendar':''}" aria-label="${ovText('География показов','Exhibition map')}">
    ${ovMapShell(calendar)}<div class="ov-story">
      <div class="ov-step"><span class="ov-number" aria-live="polite" aria-atomic="true"></span>
        <button data-ov-step="-1" aria-label="${calendar?ovText('Предыдущее событие','Previous event'):ovText('Предыдущая работа','Previous work')}">${ovIcon('previous')}</button>
        <button data-ov-step="1" aria-label="${calendar?ovText('Следующее событие','Next event'):ovText('Следующая работа','Next work')}">${ovIcon('next')}</button>
      </div>
      <div id="ov-feature"></div>
    </div>
  </section>`;
}
/** @param {OnViewItem|undefined} w @param {boolean} [fromMap] */
function ovPick(w,fromMap=false){
  const t=ovText;
  const old=ovState.pick;
  ovState.pick=w;
  if(ovState.catalogue)return;
  ovScene?.set(w,fromMap?ovState.city:'',ovState.city);
  if(old)$('#ov-'+old.id)?.classList.remove('selected');
  if(w)$('#ov-'+w.id)?.classList.add('selected');
  const n=w?ovVisible.indexOf(w)+1:0;
  $('.ov-number').textContent=t('Произведение','Artwork')+'  '+String(n).padStart(2,'0')+' / '+ovVisible.length;
  $$('.ov-step button').forEach(btn=>{if(btn instanceof HTMLButtonElement)btn.disabled=ovVisible.length<2;});
  const wrap=$('#ov-feature');
  if(!w){wrap.innerHTML=`<h2>${t('Ничего не найдено','No matching works')}</h2>`;return;}
  if(w.collection){wrap.innerHTML=ovMuseumStory(w);return;}
  const x=w.show,s=w.sale;
  wrap.innerHTML=`<h2>${esc(ovArtist(w))}</h2><p class="ov-feature-title"><i>${esc(ovTitle(w))}</i>, ${esc(ovYear(w))}</p>
    <div class="ov-journey"><div>${esc(ovCity(s.city))} <em>${s.date.slice(0,4)}</em>
      <small>${esc(s.house)} · ${esc(ovLot(s))}</small></div>
      <p>${w.location?t('История хранения неполна','Storage history incomplete'):t('Место хранения не установлено','Storage location unknown')}</p>
      ${x?`<div>${esc(ovCity(x.city))} <em>${x.from?.slice(0,4)||''}</em>
        <small>${esc(x.venue)}</small></div>`:''}
    </div>
    <div class="ov-end">${ovBadge(w)}<a href="#onview/${w.id}">${t('Открыть карточку','View work')} ${ovIcon('next')}</a></div>`;
}
/** @param {OnViewItem} w @param {boolean} [hideArtist] */
function ovFrame(w,hideArtist=false){
  const dim=ovDimensions(w.size);
  if(!dim)return '';
  const {panels,ratio}=dim;
  const label=esc(hideArtist?ovTitle(w):[ovArtist(w),ovTitle(w),ovYear(w)].join(' · '));
  const image=w.image?`<img alt="${label}" loading="lazy" decoding="async" src="img/onview/${w.image.file}">`:'';
  const plate=w.collection?`<span class="ov-plate ov-inventory"><span>${esc(ovCity(ovOrigin(w)))}</span><b>${esc(w.collection.inventory||ovYear(w)).replaceAll('_','_<wbr>')}</b><span>${esc(ovSize(w))}</span></span>`:`<span class="ov-plate"><span>${esc(w.sale.house)}</span><b>${esc(ovLot(w.sale))}</b><span>${esc(ovSize(w))}</span></span>`;
  return `<span class="ov-room ${image?'ov-picture':'ov-model'}" style="--ratio:${ratio};--pieces:${panels}">
    <span class="ov-frame">${image||`<span class="ov-linen" role="img" aria-label="${ovText('Макет в пропорциях работы',w.collection&&w.sizeEvidence?'Proportional outline':'Scale model')} · ${esc(ovSize(w))}">
      ${Array.from({length:panels},()=>'<span></span>').join('')}${plate}</span>`}</span>
  </span>`;
}
/** @param {OnViewItem} w @param {boolean} [large] */
function ovCredit(w,large=false){
  /* v67 images: on a work's page, the museum's open image of the object or the artist's other works in open collections (src/data_images.js) */
  if(large&&!ovCredit.pl&&typeof plImgOvPanel==='function'){ovCredit.pl=1;try{return ovCredit(w,true)+plImgOvPanel(w);}finally{ovCredit.pl=0;}}
  const t=ovText,img=w.image;
  if(img){
    const record=w.collection?.inventory?t('Музейная запись','Museum record')+' · '+w.collection.inventory:
      t('Источник о работе','Source for this work');
    return `<small class="ov-credit">${ovSource(img.rights,img.credit)} · ${ovSource(img.licenseUrl,ovxRu(img.license))}${img.caption?' · '+esc(t(...img.caption)):''}${large?' · '+ovSource(img.url,record):''}</small>`;
  }
  const model=t('Пропорции работы','Proportional model');
  if(w.collection)return `<small class="ov-credit">${model} · ${ovSource(w.collection.url,large?t('Музейный каталог','Museum catalogue'):ovVenueName(ovCollectionOwner(w.collection)))}</small>`;
  const source=w.show?.url;
  return `<small class="ov-credit">${model} · ${large?ovSource(source||ovSaleDocuments(w.sale).lot,
      source?t('Работа у организатора','Organiser’s record'):t('Аукционный каталог','Auction catalogue')):source?ovSource(source,ovxRu(w.show?.venue||'')):esc(ovSize(w))}</small>`;
}
/** @param {OnViewItem} w */
function ovRow(w){
  const x=w.show;
  const sale=w.collection?`${esc(ovVenueName(ovCollectionOwner(w.collection)))}<small>${esc(ovCity(ovOrigin(w)))} · ${esc(w.collection.inventory||ovSize(w))}</small>`:`${esc(w.sale.house)} · ${esc(ovLot(w.sale))}<small>${esc(ovCity(w.sale.city))} · ${w.sale.date.slice(0,4)}${w.pilot?ovText(' · Пилот',' · Pilot'):''}</small>`;
  const status=`${ovBadge(w)}<small>${x?esc(ovCity(x.city))+' · '+esc(x.permanent?ovHall(x):x.galleryAsOf!==undefined?ovShowName(x):x.from.slice(0,4)):ovChecked(w)}</small>`;
  return `<li id="ov-${w.id}"><a class="ov-row" data-ov-work="${w.id}" href="#onview/${w.id}">
    ${ovState.catalogue?'':ovFrame(w)}
    <span class="ov-work"><span class="ov-caption">${esc(ovArtist(w))}${w.pilot&&!ovState.catalogue?ovText(' · Пилот',' · Pilot'):''}</span><i>${esc(ovTitle(w))}</i> <small>${esc(ovYear(w))}</small></span>
    <span class="ov-sale">${sale}</span><span class="ov-situation">${status}</span>
    <span class="ov-arrow" aria-hidden="true">${ovIcon('next')}</span></a>
    ${ovState.catalogue?'':ovCredit(w)}</li>`;
}
function ovFilters(){
  const t=ovText;
  /** @param {'city'|'status'|'house'} name @param {string} label @param {string[][]} entries */
  const select=(name,label,entries)=>`<select aria-label="${label}" name="${name}" id="ov-${name}">
    ${entries.map(([k,v])=>`<option value="${esc(k)}"${k===ovState[name]?' selected':''}>${esc(v)}</option>`).join('')}</select>`;
  const houses=[...new Set(ON_VIEW.map(w=>w.sale.house))];
  const pills=[['all',t('Все работы','All works')],['current',t('Можно увидеть сейчас','On view now')],
    ['permanent',ovLabel('permanent')],['ended',ovLabel('ended')],['missing',t('Показ не найден','No display found')],
    ['images',t('С изображением','With images')],['pilot',t('Пилот Christie’s 2024','Christie’s 2024 pilot')]];
  if(ovAll.some(w=>ovStatus(w)==='snapshot'))pills.splice(3,0,['snapshot',ovLabel('snapshot')]);
  if(ovAll.some(w=>ovStatus(w)==='upcoming'))pills.splice(3,0,['upcoming',ovLabel('upcoming')]);
  return `<form class="ov-filters" role="search">
    <div class="ov-pills"><a class="op-open" href="#onview/people/nikolai-gogol">${t('Люди и произведения','People & works')} →</a><a class="op-open-game" href="#onview/roles/stage">${t('Игра «Кто здесь кто?»','Play Who’s who?')} →</a>${pills.map(([key,title])=>`<button type="button" data-ov-filter="${key}">${title}</button>`).join('')}</div>
    <div class="ov-line">
      <label>${ovIcon('find')}<input type="search" name="q" id="ov-q" value="${esc(ovState.q)}" aria-label="${t('Поиск','Search')}" placeholder="${t('Художник или название','Artist or title')}"></label>
      ${select('city',t('Город собрания, торгов или показа','Collection, sale or exhibition city'),[['',t('Все города','All cities')],...ovAllCities.map(c=>[c,ovCity(c)]).sort((a,b)=>a[1].localeCompare(b[1],L10N.lang))])}
      ${select('house',t('Аукционный дом','Auction house'),[['',t('Все аукционные дома','All auction houses')],...houses.map(h=>[h,h])])}
      <span role="status" id="ov-count"></span>
      <button type="reset">${ovIcon('reset')} ${t('Сбросить','Reset')}</button>
    </div>
  </form>`;
}
/** @type {WeakMap<OnViewItem,string>} */
const ovTerms=new WeakMap();
/** @param {OnViewItem} w */
function ovIndex(w){
  const cached=ovTerms.get(w);
  if(cached)return cached;
  const text=norm([w.artist,w.artistRu,w.title,w.titleRu,w.year,w.yearRu,...w.medium,w.sale?.lot,w.collection?.historicSale?.lot,w.show?.venue,w.show?.title,w.show?.titleRu,
      w.collection?.inventory,...ovLoansFor(w).flatMap(e=>{
        const {city,name}=ovLoanPlace(e);
        const historic=city==='Saint Petersburg'&&e.to<'1991-09-06'?'Ленинград Leningrad':'';
        return [...e.title,...name,e.from.slice(0,4),city,ON_VIEW_PLACES[city]?.ru,historic];
      }),...(w.collection?[...ovCollectionOwner(w.collection).name,...w.collection.provenance]:[])].join(' '));
  ovTerms.set(w,text);return text;
}
// Retain rows only for the lifetime of this list. Each search applies a
// stable subsequence, so removing 5 rows does not reconstruct the other 700.
// A local day change invalidates date-dependent badges and programme order.
/** @type {WeakMap<HTMLElement,{stamp:string,rows:Map<string,Element>}>} */
const ovListCache=new WeakMap();
// Reuse the immediately preceding work list when navigating back. Let the
// browser reclaim detached rows under memory pressure, especially on phones.
/** @type {WeakMap<HTMLElement,WeakRef<HTMLElement>>} */
const ovPreviousList=new WeakMap();
/** @template {{id:string}} T
 * @param {HTMLElement} list @param {T[]} items @param {(w:T)=>string} render @param {string} empty */
function ovRows(list,items,render,empty){
  const stamp=L10N.lang+'|'+[...ovDays.values()].join('|');
  let cache=ovListCache.get(list);
  if(cache&&cache.stamp!==stamp&&list.id==='ov-list'&&cache.stamp.startsWith(L10N.lang+'|')){
    // Only the status varies by day in a work row. Keep its image and link.
    for(const [id,row] of cache.rows){
      const work=ovWorks.get(id),badge=row.querySelector('.ov-badge');
      if(work&&badge){
        const next=ovBadge(work);
        if(badge.outerHTML!==next)badge.outerHTML=next;
      }
    }
    cache.stamp=stamp;
  }
  if(cache?.stamp!==stamp){
    cache={stamp,rows:new Map()};
    ovListCache.set(list,cache);
    list.replaceChildren();
  }
  const {rows}=cache;
  list.querySelector('.selected')?.classList.remove('selected');
  if(!items.length){list.innerHTML=empty;return;}
  // Clear in one operation when a query removes most of the list.
  if(list.childElementCount>items.length*3)list.replaceChildren();
  else{
    const desired=new Set(items.map(i=>i.id));
    for(const [id,node] of rows)if(node.parentNode===list&&!desired.has(id))node.remove();
    list.querySelector('.ov-empty')?.remove();
  }
  const missing=items.filter(item=>!rows.has(item.id));
  if(missing.length){
    const buffer=rows.size?document.createElement('ul'):list;
    buffer.innerHTML=missing.map(render).join('');
    Array.from(buffer.children).forEach((node,i)=>rows.set(missing[i].id,node));
    if(buffer===list)return;
  }
  if(!list.childElementCount){
    list.append(...items.map(item=>/** @type {Element} */(rows.get(item.id))));
    return;
  }
  let next=list.firstElementChild;
  for(const item of items){
    const node=rows.get(item.id);
    if(!node)continue;
    if(next===node)next=next.nextElementSibling;
    else{
      node.classList.remove('selected');
      list.insertBefore(node,next);
    }
  }
}
// A direct visit with Russian selected starts while the shell is fetching
// its language pack. The map, filters and complete search index stay live.
// Avoid parsing an offscreen English list just before its Russian replacement.
/** @param {HTMLElement} list @param {()=>void} render */
function ovBootRows(list,render){
  if(!('busy' in L10N&&L10N.busy)||document.body.classList.contains('booted')||
      typeof IntersectionObserver==='undefined'){
    render();return;
  }
  list.setAttribute('aria-busy','true');
  list.innerHTML='<li class="ov-empty">Loading works…</li>';
  const visible=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))ready();});
  const started=performance.now();
  let timer=0;
  function ready(){
    clearTimeout(timer);visible.disconnect();
    window.removeEventListener('keydown',ready,true);
    if(!list.isConnected||!list.hasAttribute('aria-busy'))return;
    list.removeAttribute('aria-busy');
    render();
    if(ovState.pick)$('#ov-'+ovState.pick.id,list)?.classList.add('selected');
  }
  function check(){
    if(!list.isConnected||!list.hasAttribute('aria-busy')||!('busy' in L10N&&L10N.busy)||performance.now()-started>=1200)ready();
    else timer=window.setTimeout(check,80);
  }
  visible.observe(list);
  window.addEventListener('keydown',ready,true);
  check();
}
/** @param {boolean} [fromMap] */
function ovResults(fromMap=false){
  ovRefreshDays();
  const {q,status,city,house,pilot,russia,venue}=ovState;
  const query=norm(q.trim());
  const matches=ovAll.filter(w=>(!russia||ovRussia.includes(ovOrigin(w))||ovRussia.includes(ovDestination(w)))&&(!pilot||w.pilot)&&(!house||house===w.sale?.house)
    &&(status==='images'?!!w.image:status==='current'?ovAvailable(w):status==='all'||status===ovStatus(w))
    &&(!query||ovIndex(w).includes(query)));
  const local=city?matches.filter(w=>city===w.show?.city||(status!=='current'&&(city===ovOrigin(w)||city===ovRouteStart(w)))):matches;
  ovBuildings(city,local,venue,id=>{ovState.venue=id;ovResults(true);});
  ovVisible=venue?local.filter(w=>ovBuilding(w,city)===venue):local;
  $('[data-ov-russia]').setAttribute('aria-pressed',String(russia));
  $$('[data-ov-focus]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovFocus===city&&(!!city||!russia))));
  ovScene?.filter(matches,status==='current');
  $$('.ov-pills button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovFilter===(pilot?'pilot':status))));
  $('#ov-count').textContent=ovText('Работ','Works')+' · '+ovVisible.length+' / '+ovAll.length;
  const list=$('#ov-list');
  list.removeAttribute('aria-busy');
  ovBootRows(list,()=>ovRows(list,ovVisible,ovRow,`<li class="ov-empty">${ovText('Нет работ с такими условиями. Измените поиск или сбросьте фильтры.',
    'No works match. Change your search or reset the filters.')}</li>`));
  ovPick(ovVisible.find(w=>w===ovState.pick)||ovVisible[0],fromMap);
}
/** @param {HTMLElement} el */
function ovCatalogue(el){
  const t=ovText;
  ovScene?.destroy();ovScene=undefined;
  if(ovState.calendar){ovCalendar(el);return;}
  const compact=ovState.catalogue;
  const previous=$('#ov-list',el)||ovPreviousList.get($('#ov-record',el))?.deref();
  el.innerHTML=ovHeader()+ovMethod()+`<div class="ov-controls">
    <button data-ov-russia>${t('Россия · Москва и Петербург','Russia · Moscow & St Petersburg')}</button>
    ${ovCities(ovState.city)}
    <div class="ov-modes">${[t('Глобус и витрина','Globe & gallery'),t('Каталог','Catalogue')].map((name,i)=>
      `<button aria-pressed="${compact===!!i}" data-ov-mode="${i}">${ovIcon(i?'list':'globe')} ${name}</button>`).join('')}</div>
    </div>${compact?'':ovAtlas()}<section id="ov-buildings" hidden></section>
    ${ovFilters()}<ul id="ov-list" class="${compact?'ov-table':'ov-gallery'}"></ul>`;
  const nextList=$('#ov-list',el);
  if(previous&&previous.className===nextList.className){
    const cache=ovListCache.get(previous);
    if(cache){
      // ovRows rechecks the language and local date before using the rows.
      for(const node of cache.rows.values()){
        const state=node.getAttribute('class');
        if(state==='selected'||state==='')node.removeAttribute('class');
      }
      ovListCache.set(nextList,cache);
    }
  }
  ovBindLayers(el);
  /** @param {string} city @param {boolean} russia */
  function focusRegion(city,russia){
    Object.assign(ovState,{city,russia,status:'all',q:'',pilot:false,house:'',venue:'',pick:undefined});
    for(const control of [$('#ov-q'),$('#ov-house'),$('#ov-city')]){
      if(control instanceof HTMLInputElement||control instanceof HTMLSelectElement)control.value=control.id==='ov-city'?city:'';
    }
    setHash(ovHash());ovResults(true);
  }
  $('[data-ov-russia]',el).onclick=()=>focusRegion('',!ovState.russia||!!ovState.city);
  $$('[data-ov-focus]',el).forEach(b=>b.onclick=()=>focusRegion(b.dataset.ovFocus||'',!!b.dataset.ovFocus));
  $$('[data-ov-mode]',el).forEach(b=>b.onclick=()=>{
    if(ovState.catalogue===(b.dataset.ovMode==='1'))return;
    ovState.catalogue=!ovState.catalogue;
    ovCatalogue(el);
    focusEl($('[data-ov-mode][aria-pressed="true"]',el));
  });
  const form=$('form',el);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{
    const field=e.target;
    if(field instanceof HTMLInputElement&&field.name==='q')ovState.q=field.value;
    else if(field instanceof HTMLSelectElement&&(field.name==='city'||field.name==='house'))ovState[field.name]=field.value;
    else return;
    ovState.venue='';
    if(field.name==='city'){
      if(ovState.city&&!ovRussia.includes(ovState.city))ovState.russia=false;
      setHash(ovHash());
    }
    ovResults(field instanceof HTMLSelectElement&&field.name==='city');
  });
  form.addEventListener('reset',e=>{
    e.preventDefault();
    Object.assign(ovState,{q:'',status:'all',city:'',house:'',pilot:false,pick:undefined,venue:'',russia:false});
    setHash(ovHash());
    ovCatalogue(el);
    focusEl($('#ov-q'));
  });
  $$('.ov-pills button',el).forEach(b=>b.onclick=()=>{
    const key=b.dataset.ovFilter||'all';
    if(key==='pilot'&&!ovState.pilot){
      Object.assign(ovState,{city:'',russia:false,q:'',house:'',pick:undefined});
      for(const field of $$('.ov-line input,.ov-line select',el))if(field instanceof HTMLInputElement||field instanceof HTMLSelectElement)field.value='';
      setHash(ovHash());
    }
    ovState.venue='';
    ovState.pilot=key==='pilot'&&!ovState.pilot;
    ovState.status=key==='pilot'||key===ovState.status?'all':key;
    ovResults();
  });
  if(!compact){
    ovScene=ovMakeGlobe($('.ov-map',el),ovAll,name=>{
      ovState.city=ovState.city===name?'':name;
      const select=/** @type {HTMLSelectElement} */($('#ov-city'));
      select.value=ovState.city;
      ovState.venue='';
      if(ovState.city)ovState.russia=ovRussia.includes(ovState.city);
      setHash(ovHash());
      ovResults(true);
    });
    $$('[data-ov-step]',el).forEach(btn=>btn.onclick=()=>{
      const i=ovState.pick?ovVisible.indexOf(ovState.pick):0;
      ovPick(ovVisible[(i+Number(btn.dataset.ovStep)+ovVisible.length)%ovVisible.length]);
    });
    const list=$('#ov-list');
    /** @param {Event} e */
    const select=e=>{
      if(!(e.target instanceof Element))return;
      const anchor=e.target.closest('[data-ov-work]');
      if(!(anchor instanceof HTMLElement))return;
      const next=ovWorks.get(anchor.dataset.ovWork||'');
      if(next!==ovState.pick)ovPick(next);
    };
    list.addEventListener('mouseover',select);
    list.addEventListener('focusin',select);
  }
  ovResults(!!ovState.city);
  ovWatchDays(nextList,()=>ovRefreshListing(el,()=>ovResults(!!ovState.city)));
}
/** @param {OnViewWork} w */
function ovTimeline(w){
  const s=w.sale,x=w.show,t=ovText;
  const start=s.date.slice(0,4),end=x?.from?.slice(0,4);
  const interval=end&&start!==end?start+'–'+end+' · ':'';
  return `<section class="ov-timeline"><h2 class="ov-caption">${t('Хронология','Timeline')}</h2>
    <div class="ov-track">
      <button data-ov-event="sale" aria-pressed="false">${ovDate(s.date)}<small>${esc(ovCity(s.city))} · ${t('Торги','Sale')}</small></button>
      <button class="ov-gap" data-ov-event="gap" aria-pressed="true">${interval}${t('История хранения','Storage history')}<small>${t('Сведения неполны','Incomplete record')}</small></button>
      ${x?`<button class="ov-point" data-ov-event="show" aria-pressed="false">${ovDates(x)}<small>${esc(ovCity(x.city))} · ${t('Показ','Display')}</small></button>`:''}
    </div><p class="ov-evidence" role="status"></p></section>`;
}
/** @param {HTMLElement} el @param {OnViewWork} w */
function ovEvents(el,w){
  const t=ovText,x=w.show,s=w.sale;
  const gap=w.location?t(...w.location):t('Сведений о нынешнем месте хранения в этих источниках нет.',
      'These sources do not establish where the work is kept today.');
  const unknown=x?.from?t(' Место хранения в этот период не установлено.',' Storage throughout this period is undocumented.'):'';
  /** @param {string} step */
  function select(step){
    $$('[data-ov-event]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovEvent===step)));
    $('.ov-evidence',el).textContent=step==='sale'?[s.house,ovLot(s),ovPrice(s),t('с комиссией покупателя','including buyer’s premium')].join(' · '):
      step==='show'&&x?[x.title,x.venue,ovDisplayLabel(w)].join(' · '):gap+unknown;
    ovScene?.set(w,step==='sale'?s.city:step==='show'&&x?x.city:'');
  }
  $$('[data-ov-event]',el).forEach(b=>b.onclick=()=>select(b.dataset.ovEvent||'gap'));
  select('gap');
}
/** @param {HTMLElement} el @param {OnViewWork} w */
function ovRecord(el,w){
  const t=ovText,s=w.sale,x=w.show;
  el.innerHTML=`<article id="ov-record">
    <header><div class="ov-rail"><a href="#onview">← ON VIEW · ${ovState.calendar?t('Афиша','Calendar'):t('Каталог','Catalogue')}</a>
      ${ovBadge(w)}</div>
      <p class="ov-caption">${esc(ovArtist(w))} · ${esc(ovYear(w))}</p>
      <h1>${esc(ovTitle(w))}</h1><p class="ov-medium">${esc(t(...w.medium))} · ${esc(ovSize(w))}</p>
      ${ovWalkJump()}
    </header>
    <div class="ov-diptych">
      <div class="ov-object">${ovFrame(w)}${ovCredit(w,true)}</div>
      <div class="ov-mini">${ovMapShell()}<p>${x&&x.city===s.city?t('Оба события в одном городе.','Both events took place in this city.'):x?t('Дуга связывает два события. Путь между ними неизвестен.','The arc links two events. The intervening journey is unknown.'):t('Известен только город продажи.','Only the sale city is established.')}</p></div>
    </div>
    ${ovTimeline(w)}
    <div class="ov-docs">
      <section><h2 class="ov-caption">${t('Продажа','Sale')} · ${esc(ovLot(s))}</h2>
        <h3>${esc(s.house)}, ${esc(ovCity(s.city))}</h3><p>${ovDate(s.date)}</p>
        <p class="ov-price">${ovPrice(s)}</p>
        <small>${t('с комиссией покупателя','including buyer’s premium')}</small>
        <div>${ovSaleLinks(w)}
          ${w.pilot?ovSource(ON_VIEW_PILOT,t('Все лоты торгов','Full sale')):''}</div>
      </section>
      <section><h2 class="ov-caption">${t('Публичный показ','Public display')}</h2>
        ${x?`<h3>${esc(x.title)}</h3><p>${esc(x.venue)}, ${esc(ovCity(x.city))}</p>
          <p class="ov-range">${ovDates(x)}</p><small>${ovDisplayLabel(w)}</small>
          <div>${ovSource(x.url,t('Страница организатора','Organiser’s record'))}
          ${x.extraUrl?ovSource(w.id==='hockney-pool'?x.extraUrl+'#page=2':x.extraUrl,w.id==='hockney-pool'?t('Пресс-релиз, с. 2','Press release, p. 2'):t('Материалы выставки','Exhibition material')):''}</div>`:
          `<h3>${ovLabel('missing')}</h3><p>${t('В проверенных документах нет записи, которая подтверждала бы показ этой работы после торгов. Возможно, её выставляли.',
            'The records checked do not establish a later public display of this work. It may still have been shown.')}</p>`}
      </section>
    </div>
    <div class="ov-foot"><time datetime="${w.checked}">${ovChecked(w)}</time>
      ${w.id==='hockney-pool'?`<a href="#school/onview">${t('Разбор в The School','The School workshop')} →</a>`:''}</div>
    ${ovWorkWalk(w)}${ovLinkedEvents(w)}${ovMethod(w)}
  </article>`;
  ovScene=ovMakeGlobe($('.ov-map',el),[w]);
  ovEvents(el,w);
}
// Refresh a dated record in place. Do not recreate its globe, change the
// user's selected timeline point or collapse the verification disclosures.
/** @param {HTMLElement} record @param {OnViewItem} w */
function ovRefreshRecord(record,w){
  const x=w.show;
  if(x){
    $('.ov-rail .ov-badge',record).outerHTML=ovBadge(w);
    $('.ov-docs .ov-range + small',record).textContent=w.collection?ovDisplayAdvice(w,x):ovDisplayLabel(w);
    if($('[data-ov-event="show"][aria-pressed="true"]',record)){
      const display=w.collection?[ovShowName(x),ovHall(x)]:[x.title,x.venue];
      $('.ov-evidence',record).textContent=[...display,ovDisplayLabel(w)].join(' · ');
    }
  }
  const starts=$('#ow-work-starts',record);
  if(!starts?.querySelector('[data-start-kind]'))return;
  const fresh=document.createElement('div');
  fresh.innerHTML=ovWorkWalk(w);
  $$('[data-start-kind]',starts).forEach(row=>{
    const match=$('[data-start-kind="'+row.dataset.startKind+'"]',fresh);
    if(!match)return;
    $('.ov-walk-link',row).textContent=$('.ov-walk-link',match).textContent;
    const preview=$('.ow-leg-preview',row),next=$('.ow-leg-preview',match);
    if(preview&&next&&preview.innerHTML!==next.innerHTML)preview.innerHTML=next.innerHTML;
  });
}
function renderOnView(){
  ovStopDayWatch();
  // An immediate return to EN can leave a translation frame queued after
  // the observer was disconnected. Only discard the defunct RU pass.
  if(L10N.lang==='en'&&L10N.obs===null&&L10N.raf){
    cancelAnimationFrame(L10N.raf);
    L10N.raf=0;
    L10N.queued?.clear();
  }
  ovField.stop?.();
  ovRefreshDays();
  ovScene?.destroy();ovScene=undefined;
  const el=$('#v-onview');
  const list=ovState.work&&$('#ov-list',el);
  if(ovRoleGame)ovRoleView(el,ovRoleGame.deck,ovRoleGame.index);
  else if(ovPerson?.story)ovConnectionView(el,ovPerson.person,ovPerson.story.to,ovPerson.story.index);
  else if(ovPerson)ovPersonView(el,ovPerson.person,ovPerson.link);
  else if(ovPair)ovCompareView(el,ovPair);
  else if(ovxNav.active)ovxNavView(el);
  else if(ovField.active)ovFieldView(el);
  else if(ovTrip.plan)ovWalkView(el,ovTrip.plan);
  else if(ovState.work?.collection)ovMuseumRecord(el,ovState.work);
  else if(ovState.work)ovRecord(el,ovState.work);
  else ovCatalogue(el);
  const record=$('#ov-record',el);
  if(record){
    ovBindWalkJump(record);
    const work=ovState.work;
    if(work)ovWatchDays(record,()=>ovRefreshRecord(record,work));
  }
  if(list&&record&&typeof WeakRef==='function')ovPreviousList.set(record,new WeakRef(list));
}
