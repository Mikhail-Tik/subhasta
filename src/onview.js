/* ON VIEW. Titles are not keys. A Hammer reference names one dated sale, not an artist. */
const ovWorks=new Map(ON_VIEW.map(w=>[w.id,w]));
const ovLots=new Map(ON_VIEW.filter(w=>w.hammerId).map(w=>[w.hammerId,w]));
/** @type {{work?: OnViewWork, q: string, status: string, city: string, house: string, pilot: boolean}} */
const ovState={work:undefined,q:'',status:'all',city:'',house:'',pilot:false};
/** @type {(ru: string, en: string) => string} */
const ovText=(ru,en)=>L10N.lang==='ru'?ru:en;
/** @param {OnViewWork} w */
const ovArtist=w=>ovText(w.artistRu,w.artist);
/** @type {Record<string,string>} */
const ovCities={
  'New York':'Нью-Йорк',London:'Лондон',Paris:'Париж',Seattle:'Сиэтл',Potsdam:'Потсдам',
  'Los Angeles':'Лос-Анджелес',Hakone:'Хаконе','Buenos Aires':'Буэнос-Айрес',Riehen:'Риен',
  'Hong Kong':'Гонконг'
};
/** @param {string} c */
const ovCity=c=>ovText(ovCities[c]||c,c);
/** @param {OnViewWork} w */
const ovChecked=w=>ovText('Проверено','Checked')+' '+w.checked.split('-').reverse().join('.');
/** @param {OnViewWork} w */
const ovYear=w=>ovText(w.year.replace(/^c\. /,'ок. '),w.year);
/** @param {OnViewWork} w */
const ovSize=w=>ovText(w.size.replaceAll('.',',').replace('cm','см'),w.size);
/** @param {OnViewSale} s */
const ovLot=s=>ovText('Лот ','Lot ')+s.lot;
/** @param {string} iso */
function ovDate(iso,omitYear=false){
  const date=new Date(iso+'T12:00:00Z');
  return date.toLocaleDateString(ovText('ru-RU','en-GB'),{
    day:'numeric',month:'long',year:omitYear?undefined:'numeric',timeZone:'UTC'
  }).replace(/\sг\.$/,'');
}
/** @param {OnViewShow} show */
function ovDates(show){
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
  missing:['Подтверждённый показ не найден','No confirmed display found']
};
/** @param {string} key */
const ovLabel=key=>ovText(...ovLabels[key]);
/** @param {OnViewWork} w */
const ovStatus=w=>ovStatusAt(w.show,NOW);
/** @param {{id: string, artist: string, title: string, year: string, date: string}} r */
function ovHammerLink(r){
  const w=ovLots.get(r.id);
  if(!w||w.artist!==r.artist||w.title!==r.title||!r.year?.startsWith(w.year)||!r.date||!w.sale.date.startsWith(r.date))return '';
  return `<a class="ov-hammer" data-l10n="no" href="#onview/${w.id}">
    ${esc(ovLot(w.sale))} · ${ovLabel(ovStatus(w))}
    <span>${ovText('Открыть историю показа','View exhibition history')} →</span></a>`;
}
/** @param {string} url @param {string} label */
function ovSource(url,label){
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
/** @param {OnViewWork} [w] */
function ovMethod(w){
  const t=ovText;
  const sale=w?t(`Сверьте номер ${w.sale.lot}, дату и сумму в итогах ${w.sale.house}. Цена включает комиссию покупателя.`,
    `Check lot ${w.sale.lot}, the date and the price in the ${w.sale.house} results. The price includes the buyer’s premium.`):
    t('Найдите дату торгов, номер лота и цену с комиссией покупателя в результатах аукционного дома.',
      'Find the date, lot number and price including the buyer’s premium in the auction house’s results.');
  const display=w?.show?t(`${w.show.venue} называет эту работу в материалах экспозиции. Даты относятся к выставке в целом.`,
    `${w.show.venue} identifies the work in its exhibition records. The dates refer to the exhibition as a whole.`):
    t('Ищем конкретную работу в каталоге, пресс-релизе или списке экспонатов организатора после торгов. Фамилии на афише недостаточно.',
      'Look for this work in the organiser’s catalogue, press release or checklist after the sale. A surname on a poster is insufficient.');
  const match=w?t(...w.note):t('Сверяем автора, полное название, год, технику и размеры. Если остаётся сомнение, оставляем показ неподтверждённым.',
    'Compare the artist, full title, year, medium and dimensions. If these leave room for doubt, the display remains unconfirmed.');
  return `<details class="ov-method"><summary>${t('Как мы проверяем сведения (3 шага)','How we check the evidence (3 steps)')}</summary>
    <ol>${[[t('Подтвердить продажу','Verify the sale'),sale],[t('Подтвердить показ','Verify the display'),display],
      [t('Сверить произведение','Match the work'),match]].map(([head,body],i)=>`<li><h3><b>0${i+1}</b> ${head}</h3><p>${esc(body)}</p>
        ${i===2&&w?.comparisonUrl?ovSource(w.comparisonUrl,t('Материал для сравнения','Comparison source')):''}</li>`).join('')}</ol>
    ${!w?`<p class="ov-pilot-note">${t('Пилот включает первые десять проданных картин вечерних торгов Christie’s 14 мая 2024 года в Нью-Йорке. Все лоты с 27A по 36A остаются в каталоге независимо от результата поиска. Проверены каталоги MoMA, Tate, The Met и Whitney.',
      'The pilot covers the first ten paintings sold at Christie’s evening auction in New York on 14 May 2024. Lots 27A through 36A stay in auction order regardless of the search outcome. We checked MoMA, Tate, The Met and Whitney.')}
      ${ovSource(ON_VIEW_PILOT,'21st Century Evening Sale · № 23171')}</p>`:''}
    </details>`;
}
function ovFilters(){
  const t=ovText;
  /** @param {'city'|'status'|'house'} name @param {string} label @param {string[][]} entries */
  const select=(name,label,entries)=>`<label>${label}<select name="${name}" id="ov-${name}">
    ${entries.map(([k,v])=>`<option value="${esc(k)}"${k===ovState[name]?' selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  const cities=[...new Set(ON_VIEW.flatMap(w=>w.show?[w.sale.city,w.show.city]:[w.sale.city]))];
  const houses=[...new Set(ON_VIEW.map(w=>w.sale.house))];
  return `<form class="ov-filters" role="search">
    <label>${t('Поиск','Search')}<input name="q" id="ov-q" type="search" value="${esc(ovState.q)}" placeholder="${t('Художник или название','Artist or title')}"></label>
    ${select('status',t('Статус показа','Display status'),Object.keys(ovLabels).map(k=>[k,k==='current'?t('Показ идёт / В музее','On view / In a museum'):ovLabel(k)]))}
    ${select('city',t('Город торгов или показа','Sale or exhibition city'),[['',t('Все города','All cities')],...cities.map(c=>[c,ovCity(c)]).sort((a,b)=>a[1].localeCompare(b[1],L10N.lang))])}
    ${select('house',t('Аукционный дом','Auction house'),[['',t('Все дома','All houses')],...houses.map(h=>[h,h])])}
    <div class="ov-tools"><label><input name="pilot" type="checkbox" ${ovState.pilot?'checked':''}> ${t('Только пилот','Pilot only')} · Christie’s 2024 · 27A–36A</label>
      <span role="status" id="ov-count"></span><button type="reset">${t('Сбросить','Reset')}</button></div>
    </form>`;
}
function ovResults(){
  const {q,status,city,house,pilot}=ovState;
  const query=norm(q.trim());
  const list=ON_VIEW.filter(w=>(!pilot||w.pilot)&&(!house||house===w.sale.house)
    &&(!city||city===w.show?.city||city===w.sale.city)&&(status==='all'||status===ovStatus(w)||(status==='current'&&w.show?.permanent))
    &&norm([w.artist,w.artistRu,w.title,w.sale.lot].join(' ')).includes(query));
  $('#ov-count').textContent=ovText('Работ','Works')+' · '+list.length+' / '+ON_VIEW.length;
  $('#ov-list').innerHTML=list.map(w=>{
    const s=w.sale,x=w.show;
    return `<li><a class="ov-row" href="#onview/${w.id}">
      <span class="ov-work"><span class="ov-caption">${esc(ovArtist(w))}</span><i>${esc(w.title)}</i> <small>${esc(ovYear(w))}</small></span>
      <span class="ov-sale">${esc(s.house)} · ${esc(ovLot(s))}<small>${esc(ovCity(s.city))} · ${s.date.slice(0,4)}${w.pilot?ovText(' · Пилот',' · Pilot'):''}</small></span>
      <span class="ov-situation">${ovLabel(ovStatus(w))}<small>${x?esc(ovCity(x.city))+' · '+(x.permanent?esc(x.venue):x.from.slice(0,4)):ovChecked(w)}</small></span>
      <span class="ov-arrow" aria-hidden="true">→</span></a></li>`;
  }).join('')||`<li class="ov-empty">${ovText('Нет работ с такими условиями. Измените поиск или сбросьте фильтры.',
    'No works match. Change your search or reset the filters.')}</li>`;
}
/** @param {HTMLElement} el */
function ovCatalogue(el){
  const t=ovText;
  el.innerHTML=`<header class="ov-lead"><h1>ON VIEW</h1>
    <div><h2>${t('Где увидеть искусство после аукциона','Where to see art after the auction')}</h2>
    <p>${t('Сопоставляем результаты торгов с документами музеев и фондов. В каталоге остаются и работы, для которых показ пока не удалось подтвердить.',
      'We compare auction results with records from museums and foundations. Works stay in the catalogue even when we cannot verify a later display.')}</p></div>
    </header>${ovMethod()}${ovFilters()}<ul id="ov-list"></ul>`;
  const form=$('form',el);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{
    const field=e.target;
    if(field instanceof HTMLInputElement && field.name==='pilot')ovState.pilot=field.checked;
    else if(field instanceof HTMLInputElement && field.name==='q')ovState.q=field.value;
    else if(field instanceof HTMLSelectElement &&
      (field.name==='city'||field.name==='house'||field.name==='status'))ovState[field.name]=field.value;
    else return;
    ovResults();
  });
  form.addEventListener('reset',e=>{
    e.preventDefault();
    Object.assign(ovState,{q:'',status:'all',city:'',house:'',pilot:false});
    ovCatalogue(el);
    focusEl($('#ov-q'));
  });
  ovResults();
}
/** @param {OnViewWork} w */
function ovTimeline(w){
  const s=w.sale,x=w.show,t=ovText;
  const start=s.date.slice(0,4),end=x?.from?.slice(0,4);
  const interval=end&&start!==end?start+'–'+end+' · ':'';
  return `<section class="ov-timeline"><h2 class="ov-caption">${t('Хронология','Timeline')}</h2>
    <div class="ov-track">
      <div>${ovDate(s.date)}<small>${esc(ovCity(s.city))} · ${t('Торги','Sale')}</small></div>
      <div class="ov-gap">${interval}${w.location?esc(t(...w.location)):t('Сведений о нынешнем месте хранения в этих источниках нет.',
        'These sources do not establish where the work is kept today.')}
        ${x&&end?`<small>${t('Место хранения в этот период не установлено.',
          'These sources do not document storage throughout this interval.')}</small>`:''}</div>
      ${x?`<div class="ov-point">${ovDates(x)}<small>${esc(ovCity(x.city))} · ${t('Показ','Display')}</small></div>`:''}
    </div></section>`;
}
/** @param {HTMLElement} el @param {OnViewWork} w */
function ovRecord(el,w){
  const t=ovText,s=w.sale,x=w.show;
  el.innerHTML=`<article id="ov-record">
    <header><div class="ov-rail"><a href="#onview">← ON VIEW · ${t('Каталог','Catalogue')}</a>
      <span>${ovLabel(ovStatus(w))}</span></div>
      <p class="ov-caption">${esc(ovArtist(w))} · ${esc(ovYear(w))}</p>
      <h1>${esc(w.title)}</h1><p class="ov-medium">${esc(t(...w.medium))} · ${esc(ovSize(w))}</p>
    </header>
    <div class="ov-docs">
      <section><h2 class="ov-caption">${t('Продажа','Sale')} · ${esc(ovLot(s))}</h2>
        <h3>${esc(s.house)}, ${esc(ovCity(s.city))}</h3><p>${ovDate(s.date)}</p>
        <p class="ov-price">${ovPrice(s)}</p>
        <small>${t('с комиссией покупателя','including buyer’s premium')}</small>
        <div>${ovSource(s.url,t('Результат торгов','Auction result'))}
          ${s.extraUrl?ovSource(s.extraUrl,w.id==='hockney-pool'?t('Таблица результатов, с. 1','Results sheet, p. 1'):s.extraUrl.includes('/search?')?t('Индекс результатов','Results index'):t('Материалы торгов','Sale documents')):''}
          ${w.pilot?ovSource(ON_VIEW_PILOT,t('Все лоты торгов','Full sale')):''}</div>
      </section>
      <section><h2 class="ov-caption">${t('Публичный показ','Public display')}</h2>
        ${x?`<h3>${esc(x.title)}</h3><p>${esc(x.venue)}, ${esc(ovCity(x.city))}</p>
          <p class="ov-range">${ovDates(x)}</p><small>${ovLabel(ovStatus(w))}</small>
          <div>${ovSource(x.url,t('Страница организатора','Organiser’s record'))}
          ${x.extraUrl?ovSource(w.id==='hockney-pool'?x.extraUrl+'#page=2':x.extraUrl,w.id==='hockney-pool'?t('Пресс-релиз, с. 2','Press release, p. 2'):t('Материалы выставки','Exhibition material')):''}</div>`:
          `<h3>${ovLabel('missing')}</h3><p>${t('В проверенных документах нет записи, которая подтверждала бы показ этой работы после торгов. Возможно, её выставляли.',
            'The records checked do not establish a later public display of this work. It may still have been shown.')}</p>`}
      </section>
    </div>
    ${ovTimeline(w)}
    <div class="ov-foot"><time datetime="${w.checked}">${ovChecked(w)}</time>
      ${w.id==='hockney-pool'?`<a href="#school/onview">${t('Разбор в The School','The School workshop')} →</a>`:''}</div>
    ${ovMethod(w)}
  </article>`;
}
function renderOnView(){
  const el=$('#v-onview');
  if(ovState.work)ovRecord(el,ovState.work);
  else ovCatalogue(el);
}
