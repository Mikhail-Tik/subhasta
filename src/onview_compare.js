/* The scale drawing compares recorded dimensions. It does not reconstruct a
   frame, supply a missing reproduction or infer that the works are versions. */
/** @type {[OnViewMuseum,OnViewMuseum]|undefined} */
let ovPair;
const ovFlat=OV_COLLECTION.filter(w=>{
  const d=ovDimensions(w.size);
  return d&&d.panels===1&&!d.depth;
});
// A cross-artist comparison requires a specific editorial pair. Sharing
// an exhibition alone is not a reason to treat any two works as related.
const ovScaleShows=OV_EVENTS.filter(e=>e.scalePair);
/** @param {OnViewEvent} e */
function ovShowPair(e){
  if(!e.scalePair)return '';
  const works=e.scalePair.map(id=>ovWorks.get(id));
  const label=works.map(w=>w?ovTitle(w):'').join(' / ');
  return `<a class="ov-pair-entry" href="#onview/compare/${e.scalePair.join('/')}">
    <span>${ovText('Сравнить в одном масштабе','Compare at the same scale')} →</span>${esc(label)}</a>`;
}
/** @param {OnViewMuseum} w */
function ovCounterparts(w){
  if(!ovFlat.includes(w))return [];
  /** @param {OnViewMuseum} other */
  function priority(other){
    if(w.comparisonUrl===other.collection.url)return 0;
    if(w.collection.url===other.comparisonUrl)return 1;
    if(w.artist!==other.artist)return ovScaleShows.some(e=>e.scalePair?.includes(w.id)&&e.scalePair.includes(other.id))?4:5;
    return w.title===other.title?2:3;
  }
  return ovFlat.filter(o=>w!==o&&priority(o)<5).sort((a,b)=>priority(a)-priority(b));
}
/** @param {OnViewMuseum} w */
function ovCompareLink(w){
  const second=ovCounterparts(w)[0];
  if(!second)return '';
  return `<a class="oc-entry" href="#onview/compare/${w.id}/${second.id}">${ovText('Сравнить в одном масштабе','Compare at the same scale')} →</a>`;
}
/** @param {string} path */
function ovOpenPair(path){
  ovPair=undefined;
  const [layer,first,next,extra]=path.split('/');
  if(layer!=='compare'||extra!==undefined)return;
  const w=ovWorks.get(first),other=ovWorks.get(next);
  if(w?.collection&&other?.collection&&ovCounterparts(w).includes(other))ovPair=[w,other];
}
/** @param {[OnViewMuseum,OnViewMuseum]} pair */
function ovScaleNote(pair){
  const t=ovText;
  const labels=pair.map((w,i)=>ovUnitUnprinted(w)?'0'+(i+1):'').filter(Boolean).join(t(' и ',' and '));
  if(!labels)return '';
  return `<p class="ov-size-note">* ${t('В каталоге не указана единица измерения для '+labels+'. Шкала и расчёты исходят из того, что размеры даны в сантиметрах.',
    'No unit is given for '+labels+'. The scale and calculations assume centimetres.')}</p>`;
}
/** @param {OnViewMuseum[]} works @param {boolean} overlap */
function ovSilhouettes(works,overlap){
  const t=ovText;
  const dims=works.map(w=>/** @type {NonNullable<ReturnType<typeof ovDimensions>>} */(ovDimensions(w.size)));
  const widest=Math.max(...dims.map(d=>d.width)),tallest=Math.max(...dims.map(d=>d.height));
  const k=Math.min((overlap?550:278)/widest,242/tallest);
  const scale=[200,100,50,20,10,5,2,1,.5].find(n=>n*k<=110)||.1;
  const assumed=works.some(ovUnitUnprinted);
  const title=assumed?t('Общий масштаб при условии, что размеры даны в сантиметрах','Shared scale assuming measurements in centimetres'):
    t('Контуры произведений в общем масштабе','Outlines drawn to the same scale');
  return `<svg class="oc-stage" viewBox="0 0 660 358" role="img" aria-label="${title}">
    <defs>
      <pattern id="oc-weave" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 2H4M2 0V4" fill="none" stroke="#403c36" opacity=".13" stroke-width=".7"/>
      </pattern>
      <pattern id="oc-grid" width="33" height="33" patternUnits="userSpaceOnUse">
        <path d="M0 33V0H33" fill="none" stroke="#cadae0" opacity=".12"/>
      </pattern>
    </defs>
    <rect width="660" height="358" fill="url(#oc-grid)"/>
    <path d="M18 285H642" stroke="#c7bc9a" stroke-opacity=".55" fill="none"/>
    ${dims.map(({width,height},i)=>{
      const w=width*k,h=height*k;
      const x=(overlap?330:i?490:170)-w/2,y=285-h;
      const colour=i?'#a6ded2':'#f4d59a';
      return `<g data-oc-size="${i}">
        <text x="${i?490:170}" y="27" text-anchor="middle" fill="${colour}">0${i+1}${ovYear(works[i]).length<15?' · '+esc(ovYear(works[i])):''}</text>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${overlap?colour:'#e8dec9'}" fill-opacity="${overlap?0.12:1}"
          stroke="${colour}" stroke-width="${overlap?2:1.5}" stroke-dasharray="${overlap&&i?'6 4':'none'}"/>
        ${overlap?'':`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#oc-weave)"/>`}
      </g>`;
    }).join('')}
    <path d="M20 319v8h${scale*k}v-8" stroke="#f4d59a" stroke-width="2" fill="none"/>
    <text x="${30+scale*k}" y="332" fill="#f4d59a">${scale} ${t('см','cm')}${assumed?'*':''}</text>
    <text x="634" y="332" text-anchor="end" fill="#e8dec9">${t('Высота × ширина','Height × width')}</text>
  </svg>`;
}
/** @param {HTMLElement} el @param {[OnViewMuseum,OnViewMuseum]} pair */
function ovCompareView(el,pair){
  const t=ovText,[a,b]=pair;
  const alternatives=ovCounterparts(a),scaleNote=ovScaleNote(pair);
  const common=ovScaleShows.filter(e=>e.scalePair?.includes(a.id)&&e.scalePair.includes(b.id));
  const ds=pair.map(w=>/** @type {NonNullable<ReturnType<typeof ovDimensions>>} */(ovDimensions(w.size)));
  /** @param {'width'|'height'} key */
  function difference(key){
    const d=Math.abs(ds[0][key]-ds[1][key]);
    return d.toLocaleString(t('ru-RU','en-GB'),{maximumFractionDigits:3})+t(' см',' cm');
  }
  // Compare bounding widths only. This does not imply a reconstruction
  // of a frame, an installation or the area of an irregular support.
  const smaller=ds[0].width<ds[1].width?0:1;
  const narrow=ds[smaller].width,wide=ds[1-smaller].width;
  const total=Math.floor(wide/narrow+1e-10);
  const locale=t('ru-RU','en-GB');
  /** @param {number} x */
  const cm=x=>x.toLocaleString(locale,{maximumFractionDigits:4})+t(' см',' cm');
  const guesses=total>=2?[...new Set([total,Math.max(1,Math.floor(total*.65)),Math.ceil(total*1.4)])].sort((x,y)=>x-y):[];
  // Rotate the positions without changing them on reload or language change.
  guesses.push(...guesses.splice(0,(a.id.length+b.id.length)%3));
  const left='0'+(smaller+1),right='0'+(2-smaller);
  const challenge=guesses.length?`<details class="oc-game"><summary>${t('Задание для двоих · На глаз','For two · Judge by eye')}</summary>
      <p>${t('Один оценивает на глаз, второй проверяет по каталогам. Возьмите за мерку ширину работы ',
        'One person estimates, the other checks the catalogues. How many times does the full width of work ')}${left}${t('. Сколько раз мерка целиком уместится по ширине работы ',' fit across work ')}${right}?</p>
      <div>${guesses.map(n=>`<button data-oc-guess="${n}" aria-pressed="false">${n}</button>`).join('')}</div>
      <p role="status"></p></details>`:'';
  el.innerHTML=`<article class="oc">
    <nav class="ov-rail"><a href="#onview/${a.id}">← ${t('К первой работе','First work')}</a><a href="#onview">ON VIEW</a></nav>
    <h1>${t('В одном масштабе','At the same scale')}</h1>
    ${common.map(e=>
      `<div class="oc-origin"><span>${t('Обе работы в программе','Both works in the exhibition')}</span>
        <a href="#onview/events/${e.id}">${esc(t(...e.title))} · ${esc(ovPeriod(e))} →</a>
        ${ovSource(e.url,t('Документ организатора','Organiser’s record'))}</div>`).join('')}
    <div class="oc-choose"><div class="ov-modes"><button data-oc-mode="0" aria-pressed="true">${t('Рядом','Side by side')}</button>
      <button data-oc-mode="1" aria-pressed="false">${t('Наложить контуры','Overlay outlines')}</button></div>
      ${alternatives.length>1?`<label>${t('Вторая работа','Second work')}<select id="oc-other">${alternatives.map(o=>`<option value="${o.id}"${o===b?' selected':''}>${esc([ovYear(o),o.collection.inventory||ovSize(o),ovTitle(o),ovArtist(o)].join(' · '))}</option>`).join('')}</select></label>`:''}
    </div>
    ${scaleNote}
    <div class="oc-figure">${ovSilhouettes(pair,false)}</div>
    <p class="oc-delta" role="status"></p>
    ${challenge}<div class="oc-pair">${pair.map((w,i)=>`<section>
      <div class="ov-caption">0${i+1} · ${esc(ovArtist(w))}</div>
      <h2><a href="#onview/${w.id}">${esc(ovTitle(w))}&nbsp;→</a></h2>
      <p>${esc(ovYear(w))} · ${esc(t(...w.medium))}</p>
      <strong>${esc(ovSize(w))}${ovUnitUnprinted(w)?'*':''}</strong>
      <p>${esc(ovVenueName(ovCollectionOwner(w.collection)))}${w.collection.inventory?' · '+esc(w.collection.inventory):''}</p>
      <div>${ovSource(w.collection.url,t('Музейная запись','Museum record'))} · ${ovChecked(w)}</div>
      ${ovDimensionArchive(w)?ovSource(ovDimensionArchive(w),t('Размеры в архиве музея','Measurements in the museum archive')):''}
      ${common.map(e=>{
        const label=w.eventSources?.[e.id]||(e.url===w.show?.url?w.show.extraUrl:'');
        return label?ovSource(label,t('Выставочный документ','Exhibition record')+' · '+(w.collection.inventory||ovTitle(w))):'';
      }).join('')}
      <p>${esc(t(...w.note))}</p>
    </section>`).join('')}</div>
    <p>${t('Схема построена по размерам из каталога. Сходство названий или контуров не доказывает, что перед нами одно произведение. Сверьте даты, материалы и номера двух музейных записей.',
      'The outlines use catalogue dimensions. Similar titles or outlines cannot establish identity. Compare dates, materials and accession numbers in both records.')}</p>
    <a class="oc-entry" href="#school/onview-russia">${t('The School · Отличить этюд от картины','The School · Tell a study from a painting')} →</a>
  </article>`;
  /** @param {boolean} overlay */
  function describe(overlay){
    const legend=overlay?t('01 — сплошной контур, 02 — пунктир. ','01 is solid, 02 is dashed. '):'';
    $('.oc-delta',el).textContent=legend+(scaleNote?t('Предполагаем, что размеры даны в сантиметрах. ','Assuming centimetres. '):'')+t('Разница по высоте ','Height difference ')+difference('height')+t(' · по ширине ',' · width difference ')+difference('width');
  }
  describe(false);
  const buttons=$$('[data-oc-guess]',el);
  for(const button of buttons)button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const exact=Number(button.dataset.ocGuess)===total;
    const remaining=Math.max(0,wide-total*narrow);
    $('.oc-game [role=status]',el).textContent=(exact?t('Верно. ','Correct. '):t('Проверим. ','Let’s check. '))+
      (scaleNote?t('Предполагаем, что размеры даны в сантиметрах. ','Assuming centimetres. '):'')+total+' × '+cm(narrow)+' = '+cm(total*narrow)+t(' из ',' out of ')+cm(wide)+'. '+
      (remaining>1e-8?t('Остаётся ','Left over ')+cm(remaining)+'.':t('Без остатка.','An exact fit.'));
  };
  $$('[data-oc-mode]',el).forEach(button=>button.onclick=()=>{
    const overlay=button.dataset.ocMode==='1';
    $$('[data-oc-mode]',el).forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
    $('.oc-figure',el).innerHTML=ovSilhouettes(pair,overlay);
    describe(overlay);
  });
  const select=$('#oc-other',el);
  if(select instanceof HTMLSelectElement)select.onchange=()=>{
    location.hash='onview/compare/'+a.id+'/'+select.value;
  };
}

