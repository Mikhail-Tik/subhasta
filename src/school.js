/* ---------- THE SCHOOL (v29; v67: for pupils) ----------
   v67: the School is for pupils. #school opens six subjects of the school programme (History, Geography, Literature, Social studies,
   Art and world culture, Natural sciences: data_school_subjects.js, engine pl_school_subjects.js) with tasks in the exams' formats
   and bridges to the 1:1 scenes, the globe and the Eye. What the School taught before — the five professional paths of ten lessons,
   the archives and datasets, the terminal's own syllabus of money and law, the skills by role, the courses, the reading, what the
   trade says the education lacks, and the two ON VIEW source workshops — is the separate tab «Арт-рынок и провенанс»
   (#school/art-market; #school/onview and #school/onview-russia open it at their workshop). Data: SCHOOL in data_school.js
   (tools/gen_research.py from the v29 research, English); in Russian its texts are read from the Russian pack (ui-v67-school.json),
   whole, without the interface dictionary's 260-character limit. Progress of the paths is kept on this device (store school.done).
   Exposed: window.__SCHOOL={open, route, paths, done, subjects}. */
const scS=()=>(typeof SCHOOL==='object'&&SCHOOL?SCHOOL:{});
const scDone=()=>{const d=store.get('school.done',{});return d&&typeof d==='object'?d:{};};
const scKey=(p,i)=>`${p}.${i}`;
const scSrcs=(S,cap)=>typeof navSrcs==='function'?navSrcs(S,cap):'';
/* a text of the research in the reader's language: the Russian pack, matched whole (its numbers written # as a fallback) */
function scTr(s){if(s==null)return '';s=String(s);if(typeof L10N!=='object'||L10N.lang!=='ru')return s;const U=L10N.pack&&L10N.pack.ui;if(!U)return s;
  const t=s.replace(/\s+/g,' ').trim();let r=U[t];if(r==null&&typeof L10N_NUM!=='undefined'){const nums=t.match(L10N_NUM);if(nums){const k=t.replace(L10N_NUM,'#');const x=U[k];if(x!=null){let i=0;r=x.replace(/#/g,()=>i<nums.length?nums[i++]:'#');}}}return r==null?s:r;}
const scRu=()=>typeof L10N==='object'&&L10N.lang==='ru';
const scW=(ru,en)=>scRu()?ru:en;
const scFlag=v=>v?`<span class="tag flag" title="${v==='V'?scW('сверено по первоисточнику','read on the primary page'):v==='S'?scW('по надёжному вторичному источнику','read in a secondary source'):scW('не подтверждено','unconfirmed')}">${esc(v)}</span>`:'';
/* the sources of a row, folded: the page shows the story, «Источник +» the record */
const scSrcFold=(src,cap,vf)=>(src||[]).length||vf?`<details class="sc-srcx"><summary>${scW('Источник +','Source +')}</summary><div class="src">${scSrcs(src,cap)}</div> ${scFlag(vf)}</details>`:'';
/* the terminal’s own syllabus: where each ground is taught inside the terminal */
const SC_GROUND=[
  {n:['Деньги: кто кому платит','The money: who pays whom'],what:['Комиссия покупателя и комиссия продавца, гарантия и безотзывная ставка, «усиленный молоток», расчёт через 45 дней; что остаётся аукционному дому и что получает владелец вещи.','The buyer’s premium, the seller’s commission, the guarantee and the irrevocable bid, the enhanced hammer, the settlement at 45 days; what the house nets and what the consignor receives.'],tools:[['deal','The Deal Room'],['lexicon','The Lexicon'],['hammer','The Hammer']]},
  {n:['Деньги: как они движутся','The money: how it moves'],what:['От наличных к банковскому счёту, к удару молотка, к хранилищу и обратно: этапы «Превращения», путь цены через границу в «Подводном течении», свободные склады — что они скрывают и чего не скрывают.','From cash to a bank balance to a hammer to a vault and back: the Transformation’s stages, the Undertow’s flow of a price across a border, the freeports and what they do and do not hide.'],tools:[['transform','The Transformation'],['undertow','The Undertow'],['collectors','The Collectors']]},
  {n:['Правила торговли: вывоз, ввоз, налоги','The trade rules: export, import, tax'],what:['Лицензия на вывоз и национальное достояние, НДС при ввозе и маржинальная схема, пошлина, право следования, апостиль, сроки; 32 юрисдикции рядом.','The export licence and the national treasure, the import VAT and the margin scheme, the duty, the resale right, the apostille, the lead times; 32 jurisdictions side by side.'],tools:[['navigator','The Navigator'],['atlas','Atlas'],['playbooks','The Playbooks']]},
  {n:['Санкции и правила против отмывания денег','The sanctions and the money-laundering rules'],what:['Лицо под санкциями и публичное должностное лицо — разные вещи; списки, пороги (10 000 фунтов и 10 000 евро), бенефициарный владелец, обязанность отказать и сообщить; случаи, где проверка распознала схему.','A designated person and a politically exposed one are two different things; the lists, the thresholds (£10,000 and €10,000), the beneficial owner, the duty to refuse and report; the cases where the controls caught the pattern.'],tools:[['walls','The Walls'],['currents','The Currents'],['cases','Worked cases']]},
  {n:['Провенанс и право собственности','The provenance and the title'],what:['Пробелы 1933—1945 и 1970 годов, Art Loss Register, Getty Provenance Index, музейная запись, подделка — как её описывает музей.','The 1933–45 gap and the 1970 gap, the Art Loss Register, the Getty Provenance Index, the museum record, the forgery as the museum catalogues it.'],tools:[['ledger','The Ledger'],['walls','The Walls'],['eye','The Eye']]},
  {n:['Рынок сегодня','The market as it is now'],what:['Приливы и температура залов, слухи и чем они кончились, неделя вперёд, сколько стоят сами аукционные дома и где остаются недополученные деньги.','The tides and the temperatures of the rooms, the whispers and their outcomes, the week ahead, what the houses themselves are worth and where the value is left on the table.'],tools:[['tides','The Tides'],['whispers','The Whispers'],['circle','The Circle']]}];
/* Source exercise. The School and ON VIEW share the sale, press release and final exhibition record. */
function scOpenOnView(russia=false){
  const panel=$(russia?'#sc-onview-ru':'#sc-onview');
  panel.open=true;
  focusEl($('summary',panel));
  scrollToEl(panel);
}
function scOnViewLesson(panel,previous){
  const ru=L10N.lang==='ru';
  const t=(en,ruText)=>ru?ruText:en;
  const {sale,show}=ON_VIEW.find(w=>w.id==='hockney-pool');
  const source=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
  const price='$'+sale.price.toLocaleString(ru?'ru-RU':'en-US');
  const date=s=>new Date(s+'T00:00Z').toLocaleDateString(ru?'ru-RU':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const questions=[
    {
      prompt:t(`Which document confirms the price of ${price}?`,`Какой документ подтверждает цену ${price}?`),
      options:[t('The Christie’s results','Итоги торгов Christie’s'),t('The Fondation’s press release','Пресс-релиз фонда')],
      key:0,
      why:t('The first page of the results lists the price for lot 9C. The heading says the buyer’s premium is included.',
            'На первой странице итогов торгов найдите строку 9C. В шапке таблицы указано, что цена включает комиссию покупателя.')
    },
    {
      prompt:t('How can we identify lot 9C in the exhibition?', 'Как узнать лот 9C среди экспонатов?'),
      options:[t('Look for a pool by Hockney','Найти бассейн у Хокни'),t('Compare the full catalogue entries','Сверить полные описания работ')],
      key:1,
      why:t('The artist, motif and medium fit both paintings. Only the 1972 Portrait matches the full title, year and size of the lot. Both sources give 84 × 120 inches.',
            'У обеих картин один автор, похожий сюжет и одна техника. Полное название, год и размеры лота совпали только с портретом 1972 года. В обоих источниках указано 84 × 120 дюймов.')
    },
    {
      prompt:t('Can you see the painting in Paris today?', 'Можно ли увидеть картину в Париже сегодня?'),
      options:[t('Yes, the Fondation lists it','Да, она есть на сайте фонда'),t('These sources cannot tell us','По этим источникам неизвестно')],
      key:1,
      why:t(`The February release announced a closing date of 31 August. The exhibition page confirms that the show ended on ${date(show.to)}. A visit today would require a current listing naming this painting.`,
            `В февральском анонсе фонд указал 31 августа. По данным страницы выставки, показ завершился ${date(show.to)} Чтобы планировать визит, нужна актуальная афиша с названием картины.`)
    }
  ];
  panel.open=previous?previous.open:location.hash==='#school/onview';
  panel.innerHTML=`
    <summary>
      <span class="sc-ov-cap">${t('Source workshop · 3 questions','Практикум по работе с источниками · 3 вопроса')}</span>
      <span class="sc-ov-title">${t('ON VIEW: The sale and the exhibition in separate sources','ON VIEW: Продажа и показ в разных источниках')}</span>
    </summary>
    <div class="sc-ov-body">
      <div class="sc-ov-docs">
        <article>
          <h2>Christie’s · ${t('New York','Нью-Йорк')}</h2>
          <p>${date(sale.date)} · ${t('Lot','Лот')} ${sale.lot} · ${price}</p>
          <blockquote lang="en">David Hockney (b. 1937)<br><i>Portrait of an Artist (Pool with Two Figures)</i><br>acrylic on canvas<br>84 x 120 in. (213.5 x 305 cm.)<br>Painted in 1972.</blockquote>
          ${source(sale.url,t('Catalogue, Details','Каталог, раздел Details'))}
          ${source(sale.extraUrl,t('Results, p. 1','Итоги торгов, с. 1'))}
        </article>
        <article>
          <h2>Fondation Louis Vuitton · ${t('Paris','Париж')}</h2>
          <p>David Hockney 25 · ${t('9 April – 1 September 2025','9 апреля — 1 сентября 2025')}</p>
          <blockquote lang="en">“… A Bigger Splash, 1967 and Portrait of An Artist (Pool with Two Figures), 1972.”</blockquote>
          ${source(show.extraUrl+'#page=2',t('Press release, 19 February 2025, p. 2','Пресс-релиз, 19.02.2025, с. 2'))}
          ${source(show.url,t('Exhibition dates and captions','Даты выставки и подписи'))}
        </article>
        <aside>
          <h3>${t('Two pools, two canvases','Два бассейна, два холста')}</h3>
          ${t('Both are acrylic on canvas. The Fondation gives 84 × 120 inches for the Portrait and 96 × 96 for A Bigger Splash.',
             'Обе работы написаны акрилом на холсте. Фонд указывает для портрета 84 × 120 дюймов, для A Bigger Splash — 96 × 96.')}
        </aside>
      </div>
      <div class="sc-ov-quiz">
        ${questions.map((q,i)=>`<fieldset>
          <legend><span class="sc-ov-cap">0${i+1}</span> ${q.prompt}</legend>
          ${q.options.map((label,j)=>`<label><input type="radio" name="sc-ov-${i}" value="${j}">${label}</label>`).join('')}
          <p role="status"></p>
        </fieldset>`).join('')}
        <a href="#onview/hockney-pool">${t('Read the ON VIEW record','Открыть карточку ON VIEW')} →</a>
      </div>
    </div>`;
  $$('fieldset',panel).forEach((group,i)=>{
    const q=questions[i];
    const explain=()=>{
      const correct=+($('input:checked',group).value)===q.key;
      const result=$('[role="status"]',group);
      result.classList.toggle('correct',correct);
      result.textContent=(correct?t('Correct. ','Верно. '):t('Look again. ','Проверьте ещё раз. '))+q.why;
    };
    group.addEventListener('change',explain);
    // Keep answers through a language switch without adding them to the 50-lesson progress count.
    const old=previous&&$(`[name="sc-ov-${i}"]:checked`,previous);
    if(old){$(`input[value="${old.value}"]`,group).checked=true;explain();}
  });
}
/* Compare a collection accession and an auctioned study. The lot must
   never be inserted into the ownership history of the museum canvas. */
function scOnViewRussia(panel,previous){
  const t=ovText,w=OV_COLLECTION.find(item=>item.id==='ru-serov-europa'),m=w.collection;
  const portraits=['ru-serov-yusupov-father','ru-serov-sumarokov-son'].map(id=>OV_COLLECTION.find(item=>item.id===id));
  const tasks=[
    [t('Что именно выставили на торги?', 'What did the auction house offer?'),
      [t('Холст из Третьяковской галереи','The Tretyakov canvas'),t('Этюд фигуры Европы','A study for the figure of Europa')],1,
      t('В лоте 54 указаны сангина и бумага. У музейной картины другая основа и другие размеры. В каталоге Sotheby’s ищите размеры листа без рамы.',
        'Lot 54 is a red chalk drawing on paper. The museum painting has a different support and dimensions. Use the unframed measurements at Sotheby’s.')],
    [t('Встретилось авторское повторение. Совпали автор, сюжет и год. Можно объединить записи?', 'An artist repeated the composition in the same year. Can you merge the records?'),
      [t('Нет, сверю инвентарный номер и провенанс','No, check the accession number and provenance'),t('Да, Серов повторил собственную работу','Yes, Serov repeated his own work')],0,
      t('У авторского повторения своя история владения. В ГТГ полотно № 1535 поступило в 1911 году от О. Ф. Серовой. Для рисунка Sotheby’s указывает в провенансе Евгения Левитина.',
        'An autograph repetition has its own ownership history. The gallery acquired no. 1535 from O. F. Serova in 1911. Sotheby’s lists Evgeny Levitin in the drawing’s provenance.')],
    [t('Как подтвердить выставочный экземпляр?', 'How can you identify the version in a show?'),
      [t('Найти фамилию на афише','Find Serov’s name on the poster'),t('Сверить лист экспонатов с карточкой ГТГ','Compare the checklist with the museum record')],1,
      t('Ищите в списке экспонатов номер 1535, музей, технику и размеры. По этим двум документам показ именно этого холста установить нельзя.',
        'Look for no. 1535, the lender, medium and dimensions in the exhibition checklist. These two records alone cannot establish a display of this canvas.')],
    [t('Какой из двух портретов Феликса Феликсовича поступил из Детскосельских дворцов-музеев?', 'Which portrait of Felix Felixovich came from the palace museums in Detskoye Selo?'),
      portraits.map(p=>p.collection.inventory),1,
      t('Ж-4304 — сын с французским бульдогом. Ж-4303 — отец. Его портрет поступил через Петроградский филиал Государственного музейного фонда. Оба произведения поступили в 1921 году.',
        'Ж-4304 shows the son with a French bulldog. Ж-4303 depicts the father and came via the Petrograd branch of the State Museum Fund. Both entered the museum in 1921.')]
  ];
  panel.open=previous?previous.open:location.hash==='#school/onview-russia';
  panel.innerHTML=`<summary>
    <span class="sc-ov-cap">${t('Практикум · Российские собрания · 4 вопроса','Workshop · Russian collections · 4 questions')}</span>
    <span class="sc-ov-title">${t('ON VIEW · Серов. Что продали на торгах?','ON VIEW · Serov. Which work went to auction?')}</span>
    </summary>
    <div class="sc-ov-body">
    <div class="sc-ov-docs"><article><h2>${t('Третьяковская галерея','Tretyakov Gallery')}</h2>
      <p>${t('Инв. ','Inv. ')}${esc(m.inventory)} · ${t('Москва','Moscow')}</p>
      <blockquote>${esc(ovArtist(w))} · <i>${esc(ovTitle(w))}</i>, ${esc(w.year)}<br>${esc(t(...w.medium))} · ${esc(ovSize(w))}</blockquote>
      <p>${esc(t(...m.provenance))}</p>${ovSource(m.url,t('Каталог ГТГ','Museum catalogue'))}</article>
      <article><h2>Sotheby’s · ${t('Лондон','London')}</h2>
      <p>${ovDate('2025-11-25')} · ${t('Лот 54','Lot 54')}</p>
      <blockquote lang="en">Valentin Alexandrovich Serov · <i>Nude, Study for The Rape of Europe</i>, 1910<br>sanguine on paper laid on card · 42.5 × 26.5 cm</blockquote>
      <p>${t('Сангина на бумаге, наклеенной на картон. Размер в раме 63,5 × 49,5 см.','The framed drawing measures 63.5 × 49.5 cm.')}</p>
      ${ovSource(m.extraUrl,t('Каталог и провенанс лота','Lot and provenance'))}</article>
      <aside><h3>${t('Один замысел, несколько вещей','One composition, several objects')}</h3>
        ${t('Третьяковская галерея описывает работу над эскизами, а Sotheby’s упоминает несколько вариантов композиции. Определите, какой документ относится к каждому предмету.',
          'The gallery describes Serov’s preparatory sketches. Sotheby’s mentions several versions of the composition. Match each document to its object.')}</aside>
      <aside class="sc-ov-portraits"><h3>${t('Отец и сын. Два портрета Серова','Father and son. Two Serov portraits')}</h3>
        <p>${t('Совпадают инициалы, год и размеры. Откройте раздел о поступлении каждой работы в каталоге Русского музея.','The initials, year and dimensions match. Read the acquisition history in each Russian Museum record.')}</p>
        ${portraits.map(p=>`<p>${ovSource(p.collection.url,p.collection.inventory+' →')} · <i>${esc(ovTitle(p))}</i><br>${esc(ovYear(p))} · ${esc(t(...p.medium))} · ${esc(ovSize(p))}</p>`).join('')}
        <a href="#onview/compare/${portraits[0].id}/${portraits[1].id}">${t('Наложить контуры и сверить провенанс','Compare outlines and provenance')} →</a>
      </aside>
    </div><div class="sc-ov-quiz">
      ${tasks.map(([question,answers],i)=>`<fieldset><legend><span class="sc-ov-cap">0${i+1}</span> ${esc(question)}</legend>
        ${answers.map((answer,j)=>`<label><input type="radio" name="sc-ov-ru-${i}" value="${j}">${esc(answer)}</label>`).join('')}
        <p role="status"></p></fieldset>`).join('')}
      <a href="#onview/${w.id}">${t('К музейной записи','Museum record')} →</a>
      <a href="#onview/ru-gauguin-nave-nave-moe">${t('Сравнить с подтверждённой продажей Гогена','Compare with Gauguin’s documented sale')} →</a>
    </div></div>`;
  $$('fieldset',panel).forEach((group,i)=>{
    const explain=()=>{
      const right=+($('input:checked',group).value)===tasks[i][2],p=$('[role="status"]',group);
      p.classList.toggle('correct',right);
      p.textContent=(right?t('Верно. ','Correct. '):t('Проверьте ещё раз. ','Look again. '))+tasks[i][3];
    };
    group.addEventListener('change',explain);
    const old=previous&&$(`[name="sc-ov-ru-${i}"]:checked`,previous);
    if(old){$(`input[value="${old.value}"]`,group).checked=true;explain();}
  });
}
/* the School's view: the pupils' pages (pl_school_subjects.js), or the art-market tab */
function renderSchool(){const el=$('#v-school');if(!el)return;
  const st=typeof scxState==='object'&&scxState?scxState:{page:'home'};
  if(st.page!=='market'&&typeof scxRender==='function'){scxRender(el);return;}
  scMarket(el);}
/* the art-market tab: the School as it was before v67, for those who work with art professionally */
function scMarket(el){const S=scS();const D=scDone();const paths=S.paths||[];const total=paths.reduce((a,p)=>a+(p.lessons||[]).length,0);const done=Object.keys(D).filter(k=>D[k]).length;
  const kinds=[...new Set((S.courses||[]).map(c=>c.kind).filter(Boolean))];const akinds=[...new Set((S.archives||[]).map(a=>a.kind).filter(Boolean))];
  const previousWorkshop=$('#sc-onview',el),previousRussia=$('#sc-onview-ru',el);const T=scTr,am=typeof PL_ART_MARKET==='object'?PL_ART_MARKET:{ru:'Арт-рынок и провенанс',en:'Art market and provenance'};
  const asof=S.asof?new Date(S.asof+'T00:00Z').toLocaleDateString(scRu()?'ru-RU':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
  el.dataset.scxPage='market';
  el.innerHTML=`<nav class="scx-crumbs" data-l10n="no"><a href="#school">${scW('Школа','The School')}</a><i>/</i><span>${scW('Дополнительно','Further')}</span></nav>
  <h1 id="h-school" data-l10n="no">${esc(scRu()?am.ru:am.en)}</h1>
  <p class="lead sc-mlead" data-l10n="no">${scW('Для тех, кто работает с искусством профессионально: где лежат записи, куда движутся деньги, что запрещают и разрешают санкции и правила торговли, как сам рынок оценивает мастерство. Пять путей по десять уроков с упражнением и ответом со страницы источника, архивы и базы данных, курсы и чтение.','For those who work with art professionally: where the records are, where the money moves, what the sanctions and the trade rules forbid and allow, and how the trade itself judges skill. Five paths of ten lessons, each with an exercise and an answer from an opened page; the archives and datasets, the courses and the reading.')}${asof?` ${scW('Исследование от','Research of')} ${esc(asof.replace(/\.$/,''))}.`:''}</p>
  <details id="sc-onview" data-l10n="no"></details>
  <details id="sc-onview-ru" data-l10n="no"></details>
  <div class="sc-prog" data-l10n="no">${scW(`<b>${done}</b> из ${total} уроков отмечено на этом устройстве`,`<b>${done}</b> of ${total} lessons marked done on this device`)}${done?` <button class="lk" id="scReset">${scW('сбросить','reset')}</button>`:''}</div>
  <nav class="sc-nav" aria-label="${scW('Разделы','Sections')}" data-l10n="no">${[['paths',scW('Пути','The paths')],['drills',scW('Упражнения','The drills')],['ground',scW('Основы','The ground')],['archives',scW('Архивы и данные','The archives and the data')],['skills',scW('Навыки по ролям','The skills by role')],['courses',scW('Курсы','The courses')],['reading',scW('Что читать','The reading')],['critique',scW('Что говорит рынок','What the trade says')]].map(x=>`<a href="#school/art-market" data-sc-jump="${x[0]}">${x[1]}</a>`).join('')}</nav>
  <div data-l10n="no">
  <section class="sc-sec" id="sc-paths"><h2>${scW('Пути','The paths')}</h2><p class="faint">${scW('Каждый урок называет инструмент, даёт упражнение и хранит ответ со страницы, где он указан. Отмечайте урок пройденным, когда ваше число совпадёт.','Each lesson names the tool to use, sets an exercise and holds the answer from the page that states it. Mark a lesson done when your number matches.')}</p>
   <div class="sc-paths">${paths.map(p=>`<details class="sc-path" ${paths.indexOf(p)===0?'open':''}><summary><b>${esc(T(p.n))}</b> <span class="faint">${esc(T(p.for||''))}</span> <span class="sc-cnt">${(p.lessons||[]).filter((l,i)=>D[scKey(p.id,i)]).length}/${(p.lessons||[]).length}</span></summary><ol class="sc-lessons">${(p.lessons||[]).map((l,i)=>`<li class="sc-lesson${D[scKey(p.id,i)]?' done':''}"><div class="sc-lh"><label class="sc-done"><input type="checkbox" data-sc-done="${esc(scKey(p.id,i))}"${D[scKey(p.id,i)]?' checked':''}> <b>${esc(T(l.n))}</b></label>${l.tool?`<button class="lk" data-sc-tool="${esc(l.tool)}">${esc(T(l.tool))}</button>`:''}</div><div class="sc-aim">${esc(T(l.aim||''))}</div>${l.exercise?`<div class="sc-ex"><span class="l">${scW('Упражнение','Exercise')}</span> ${esc(T(l.exercise))}</div>`:''}${l.answer?`<details class="sc-ans"><summary>${scW('Ответ','The answer')}</summary><p>${esc(T(l.answer))}</p>${l.reading?`<p class="faint">${scW('Читать','Reading')}: ${esc(T(l.reading))}</p>`:''}${l.course?`<p class="faint">${scW('Курс','Course')}: ${esc(T(l.course))}</p>`:''}${(l.src||[]).length?`<div class="src">${scSrcs(l.src,3)}</div>`:''} ${scFlag(l.vf)}</details>`:''}</li>`).join('')}</ol></details>`).join('')}</div></section>
  <section class="sc-sec" id="sc-drills"><h2>${scW('Упражнения','The drills')}</h2><p>${scW(`Четыре теста в день в <button class="lk" data-sc-tool="the Eye">Глазе</button>: где и когда создана работа, чья это рука, за сколько ушёл лот и какой из двух предметов музей называет подделкой. Счёт прощает промах внутри большой страны и для старой даты больше, чем для недавней; карточка после каждого раунда учит по записи самого музея.`,`Four tests a day in <button class="lk" data-sc-tool="the Eye">the Eye</button>: where and when a work was made, whose hand it is, what a lot fetched, and which of two objects the museum calls a forgery. The scoring forgives a near miss inside a big country and an old date more than a recent one; the card after every round teaches from the museum’s own record.`)}</p></section>
  <section class="sc-sec" id="sc-ground"><h2>${scW('Основы','The ground')}</h2><p class="faint">${scW('Где внутри терминала учат каждой из основ.','Where each ground is taught inside the terminal.')}</p><div class="sc-ground">${SC_GROUND.map(g=>`<div class="sc-g"><h3>${esc(scRu()?g.n[0]:g.n[1])}</h3><p>${esc(scRu()?g.what[0]:g.what[1])}</p><div class="sc-gt">${g.tools.map(t=>`<button class="lk" data-go="${esc(t[0])}">${esc(T(t[1]))}</button>`).join(' · ')}</div></div>`).join('')}</div></section>
  <section class="sc-sec" id="sc-archives"><h2>${scW('Архивы и данные','The archives and the data')}</h2><p class="faint">${scW(`${(S.archives||[]).length} архивов и наборов данных: что в каждом, как до него добраться, сколько он стоит.`,`${(S.archives||[]).length} archives and datasets: what each holds, how it is reached, what it costs.`)}</p><div class="oc-filters" role="group" aria-label="${scW('Отбор по виду','Filter by kind')}"><button class="lk on" data-sc-ak="">${scW('все','all')}</button>${akinds.map(k=>`<button class="lk" data-sc-ak="${esc(k)}">${esc(T(k))}</button>`).join('')}</div><div class="sc-arch" id="scArch">${scArchives('')}</div></section>
  <section class="sc-sec" id="sc-skills"><h2>${scW('Навыки по ролям','The skills by role')}</h2><p class="faint">${scW('Так, как их называют сами аукционные дома в своих вакансиях; источник — вакансия.','As the houses advertise them in their own postings; the posting is the source.')}</p><div class="sc-skills">${(S.skills||[]).map(r=>`<details class="sc-role"><summary><b>${esc(T(r.role))}</b>${r.where?` <span class="faint">${esc(T(r.where))}</span>`:''}</summary><ul>${(r.skills||[]).map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul>${scSrcFold(r.src,3,r.vf)}</details>`).join('')}</div></section>
  <section class="sc-sec" id="sc-courses"><h2>${scW('Курсы','The courses')}</h2><p class="faint">${scW(`${(S.courses||[]).length} курсов и программ; цена — только там, где её называет страница самой школы (V), иначе отраслевая пресса (S) или не подтверждено (U).`,`${(S.courses||[]).length} courses and credentials; the price only where the school’s own page states it (V), else the trade press (S) or unconfirmed (U).`)}</p><div class="oc-filters" role="group" aria-label="${scW('Отбор по виду','Filter by kind')}"><button class="lk on" data-sc-ck="">${scW('все','all')}</button>${kinds.map(k=>`<button class="lk" data-sc-ck="${esc(k)}">${esc(T(k))}</button>`).join('')}</div><div class="sc-courses" id="scCourses">${scCourses('')}</div></section>
  <section class="sc-sec" id="sc-reading"><h2>${scW('Что читать','The reading')}</h2><ul class="sc-reading">${(S.reading||[]).map(r=>`<li>${T(r.n)!==r.n||!scRu()?`<b>${esc(T(r.n))}</b>`:`<b><i lang="en">${esc(r.n)}</i></b>`}${r.author?`, ${esc(T(r.author))}`:''}${r.year?` (${esc(T(r.year))})`:''}${r.teaches?`<div>${esc(T(r.teaches))}</div>`:''}${r.cited_by?`<div class="faint">${scW('Рекомендует','Cited by')}: ${esc(T(r.cited_by))}</div>`:''}${scSrcFold(r.src,2,r.vf)}</li>`).join('')}</ul></section>
  <section class="sc-sec" id="sc-critique"><h2>${scW('Чего, по словам рынка, не хватает обучению','What the trade says the education lacks')}</h2><div class="sc-crit">${(S.critique||[]).map(c=>`<div class="sc-c"><h3>${esc(T(c.n))}</h3><p>${esc(T(c.what))}</p><p class="faint">${esc(T(c.who||''))}</p>${scSrcFold(c.src,2,c.vf)}</div>`).join('')}</div>
   ${(S.unconfirmed||[]).length?`<details class="sc-unc"><summary>${scW(`Что не удалось подтвердить (${S.unconfirmed.length})`,`What could not be confirmed (${S.unconfirmed.length})`)}</summary><ul>${S.unconfirmed.map(u=>`<li>${esc(T(u))}</li>`).join('')}</ul></details>`:''}</section>
  </div>`;
  scOnViewLesson($('#sc-onview',el),previousWorkshop);
  scOnViewRussia($('#sc-onview-ru',el),previousRussia);
  if(!el.__scBound){el.__scBound=1;
   el.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.scDone){const d=scDone();d[t.dataset.scDone]=t.checked;store.set('school.done',d);const li=t.closest('.sc-lesson');if(li)li.classList.toggle('done',t.checked);const det=t.closest('.sc-path');if(det){const c=det.querySelector('.sc-cnt');const n=det.querySelectorAll('input[data-sc-done]:checked').length,N=det.querySelectorAll('input[data-sc-done]').length;if(c)c.textContent=`${n}/${N}`;}const pr=$('.sc-prog b',el);if(pr)pr.textContent=String(Object.values(scDone()).filter(Boolean).length);}});
   el.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;
    if(t.dataset.scJump){e.preventDefault();const s=$('#sc-'+t.dataset.scJump,el);if(s)scrollToEl(s);return;}
    if(t.id==='scReset'){store.set('school.done',{});renderSchool();return;}
    if(t.dataset.go){go(t.dataset.go);return;}
    if(t.dataset.scTool){scOpenTool(t.dataset.scTool);return;}
    if(t.dataset.scAk!=null){$$('[data-sc-ak]',el).forEach(b=>b.classList.toggle('on',b===t));$('#scArch',el).innerHTML=scArchives(t.dataset.scAk);return;}
    if(t.dataset.scCk!=null){$$('[data-sc-ck]',el).forEach(b=>b.classList.toggle('on',b===t));$('#scCourses',el).innerHTML=scCourses(t.dataset.scCk);return;}});}}
function scArchives(kind){const T=scTr;const A=(scS().archives||[]).filter(a=>!kind||a.kind===kind);if(!A.length)return `<div class="empty">${scW('Ничего такого вида.','Nothing of this kind.')}</div>`;return A.map(a=>{const cost=a.cost?T(a.cost):'';return `<div class="sc-a"><h3>${a.url?`<a class="rlink" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(T(a.n))}</a>`:esc(T(a.n))}</h3>${a.kind?`<span class="tag">${esc(T(a.kind))}</span> `:''}${cost?`<span class="tag">${esc(cost.length>48?cost.slice(0,46)+'…':cost)}</span>`:''}<p>${esc(T(a.holds||''))}</p>${a.access?`<p class="faint">${scW('Доступ','Access')}: ${esc(T(a.access))}</p>`:''}${scSrcFold(a.src,2,a.vf)}</div>`;}).join('');}
function scCourses(kind){const T=scTr;const C=(scS().courses||[]).filter(c=>!kind||c.kind===kind);if(!C.length)return `<div class="empty">${scW('Ничего такого вида.','Nothing of this kind.')}</div>`;return C.map(c=>`<div class="sc-co"><h3>${c.url?`<a class="rlink" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(T(c.n))}</a>`:esc(T(c.n))}</h3><div class="faint">${esc(T(c.provider||''))}${c.where?` · ${esc(T(c.where))}`:''}</div>${c.kind?`<span class="tag">${esc(T(c.kind))}</span> `:''}${c.format?`<span class="tag">${esc(T(c.format))}</span> `:''}${c.length?`<span class="tag">${esc(T(c.length))}</span>`:''}${c.price?`<p><b>${esc(T(c.price))}</b></p>`:`<p class="faint">${scW('Цена не указана на открытых страницах.','Price not stated on a page opened.')}</p>`}${c.for?`<p>${esc(T(c.for))}</p>`:''}${c.teaches?`<p class="faint">${esc(T(c.teaches))}</p>`:''}${scSrcFold(c.src,2,c.vf)}</div>`).join('');}
/* a lesson’s tool, named in words, opens the view */
function scOpenTool(name){const n=norm(name);const map=[['hammer','hammer'],['deal room','deal'],['deal','deal'],['lexicon','lexicon'],['navigator','navigator'],['transformation','transform'],['undertow','undertow'],['ledger','ledger'],['walls','walls'],['currents','currents'],['tides','tides'],['whispers','whispers'],['playbook','playbooks'],['collectors','collectors'],['vault','collectors'],['eye','eye'],['brief','brief'],['cases','cases'],['sources','sources'],['circle','circle'],['lab','lab'],['atlas','atlas'],['season','season'],['horizon','horizon'],['library','library'],['world','world'],['ask','ask'],['pulse','pulse'],['movement','movements'],['houses','houses'],['people','people']];const hit=map.find(m=>n.includes(m[0]));if(hit)go(hit[1]);else go('ask');}
window.__SCHOOL={open:()=>go('school'),route:sub=>scxRoute(sub||''),paths:()=>scS().paths||[],done:scDone,tool:scOpenTool,subjects:()=>typeof SCX_SUBJECTS!=='undefined'?SCX_SUBJECTS:[]};
