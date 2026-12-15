/* ---------- THE SCHOOL (v29): ground under the feet ----------
   The educational section: what a person entering the art market needs to stand on — the archives and the data, where the money
   moves, the sanctions and the trade rules — and the tools to improve their own skills. Five learning paths of ten lessons, each
   with an exercise the terminal’s own engines check and an answer from an opened page; the drills (the Eye); the archives and
   datasets with their access and cost; the terminal’s own syllabus of money and law (the Undertow, the Transformation, the Navigator,
   the Walls, the Currents); the skills by role as the houses advertise them; the courses with the price where a primary page states
   it; the reading; what the trade says the education on offer lacks. Data: SCHOOL in data_school.js (tools/gen_research.py from the
   v29 research). Progress is kept on this device (store school.done). Exposed: window.__SCHOOL={open, paths, done}. */
const scS=()=>(typeof SCHOOL==='object'&&SCHOOL?SCHOOL:{});
const scDone=()=>{const d=store.get('school.done',{});return d&&typeof d==='object'?d:{};};
const scKey=(p,i)=>`${p}.${i}`;
const scSrcs=(S,cap)=>typeof navSrcs==='function'?navSrcs(S,cap):'';
const scFlag=v=>v?`<span class="tag flag" title="${v==='V'?'read on the primary page':v==='S'?'read in a secondary source':'unconfirmed'}">${esc(v)}</span>`:'';
/* the terminal’s own syllabus: where each ground is taught inside the terminal */
const SC_GROUND=[
  {n:'The money: who pays whom',what:'The buyer’s premium, the seller’s commission, the guarantee and the irrevocable bid, the enhanced hammer, the settlement at 45 days; what the house nets and what the consignor receives.',tools:[['deal','The Deal Room'],['lexicon','The Lexicon'],['hammer','The Hammer']]},
  {n:'The money: how it moves',what:'From cash to a bank balance to a hammer to a vault and back: the Transformation’s stages, the Undertow’s flow of a price across a border, the freeports and what they do and do not hide.',tools:[['transform','The Transformation'],['undertow','The Undertow'],['collectors','The Collectors and their vaults']]},
  {n:'The trade rules: export, import, tax',what:'The export licence and the national treasure, the import VAT and the margin scheme, the duty, the resale right, the apostille, the lead times; 32 jurisdictions side by side.',tools:[['navigator','The Navigator'],['atlas','The Atlas of regimes'],['playbooks','The Playbooks']]},
  {n:'The sanctions and the money-laundering rules',what:'A designated person and a politically exposed one are two different things; the lists, the thresholds (£10,000 and €10,000), the beneficial owner, the duty to refuse and report; the cases where the controls caught the pattern.',tools:[['walls','The Walls'],['currents','The Currents'],['cases','The cases']]},
  {n:'The provenance and the title',what:'The 1933–45 gap and the 1970 gap, the Art Loss Register, the Getty Provenance Index, the museum record, the forgery as the museum catalogues it.',tools:[['ledger','The Ledger'],['walls','The Walls'],['eye','The Eye: the forger round']]},
  {n:'The market as it is now',what:'The tides and the temperatures of the rooms, the whispers and their outcomes, the week ahead, what the houses themselves are worth and where the value is left on the table.',tools:[['tides','The Tides'],['whispers','The Whispers'],['circle','The Circle: the company model']]}];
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
function renderSchool(){const el=$('#v-school');if(!el)return;const S=scS();const D=scDone();const paths=S.paths||[];const total=paths.reduce((a,p)=>a+(p.lessons||[]).length,0);const done=Object.keys(D).filter(k=>D[k]).length;
  const kinds=[...new Set((S.courses||[]).map(c=>c.kind).filter(Boolean))];const akinds=[...new Set((S.archives||[]).map(a=>a.kind).filter(Boolean))];
  const previousWorkshop=$('#sc-onview',el),previousRussia=$('#sc-onview-ru',el);
  el.innerHTML=`<h1 id="h-school">The School</h1>
  <details id="sc-onview" data-l10n="no"></details>
  <details id="sc-onview-ru" data-l10n="no"></details>
  <p class="lead">Ground under the feet. A person entering the art market needs to know where the records are, where the money moves, what the sanctions and the trade rules forbid and allow, and how the trade itself judges skill. This section teaches it with the terminal’s own engines: five paths of ten lessons, each with an exercise and an answer from an opened page; the daily drills of the Eye; the archives and the datasets with their access and cost; the skills the houses advertise; the courses with the price where the school itself states it; and what the trade says the education on offer lacks. ${S.asof?`Research of ${esc(fdate(S.asof))}.`:''}</p>
  <div class="sc-prog"><b>${done}</b> of ${total} lessons marked done on this device${done?` <button class="lk" id="scReset">reset</button>`:''}</div>
  <nav class="sc-nav" aria-label="The School’s sections">${[['paths','The paths'],['drills','The drills'],['ground','The ground'],['archives','The archives and the data'],['skills','The skills by role'],['courses','The courses'],['reading','The reading'],['critique','What the trade says']].map(x=>`<a href="#school" data-sc-jump="${x[0]}">${x[1]}</a>`).join('')}</nav>
  <section class="sc-sec" id="sc-paths"><h2>The paths</h2><p class="faint">Each lesson names the tool to use, sets an exercise and holds the answer from the page that states it. Mark a lesson done when your number matches.</p>
   <div class="sc-paths">${paths.map(p=>`<details class="sc-path" ${paths.indexOf(p)===0?'open':''}><summary><b>${esc(p.n)}</b> <span class="faint">${esc(p.for||'')}</span> <span class="sc-cnt">${(p.lessons||[]).filter((l,i)=>D[scKey(p.id,i)]).length}/${(p.lessons||[]).length}</span></summary><ol class="sc-lessons">${(p.lessons||[]).map((l,i)=>`<li class="sc-lesson${D[scKey(p.id,i)]?' done':''}"><div class="sc-lh"><label class="sc-done"><input type="checkbox" data-sc-done="${esc(scKey(p.id,i))}"${D[scKey(p.id,i)]?' checked':''}> <b>${esc(l.n)}</b></label>${l.tool?`<button class="lk" data-sc-tool="${esc(l.tool)}">${esc(l.tool)}</button>`:''}</div><div class="sc-aim">${esc(l.aim||'')}</div>${l.exercise?`<div class="sc-ex"><span class="l">Exercise</span> ${esc(l.exercise)}</div>`:''}${l.answer?`<details class="sc-ans"><summary>The answer</summary><p>${esc(l.answer)}</p>${l.reading?`<p class="faint">Reading: ${esc(l.reading)}</p>`:''}${l.course?`<p class="faint">Course: ${esc(l.course)}</p>`:''}${(l.src||[]).length?`<div class="src">${scSrcs(l.src,3)}</div>`:''} ${scFlag(l.vf)}</details>`:''}</li>`).join('')}</ol></details>`).join('')}</div></section>
  <section class="sc-sec" id="sc-drills"><h2>The drills</h2><p>Four tests a day in <button class="lk" data-sc-tool="the Eye">the Eye</button>: where and when a work was made, whose hand it is, what a lot fetched, and which of two objects the museum calls a forgery. The scoring forgives a near miss inside a big country and an old date more than a recent one; the card after every round teaches from the museum’s own record. A streak is kept here; members compete in the week’s league.</p></section>
  <section class="sc-sec" id="sc-ground"><h2>The ground</h2><p class="faint">Where each ground is taught inside the terminal.</p><div class="sc-ground">${SC_GROUND.map(g=>`<div class="sc-g"><h3>${esc(g.n)}</h3><p>${esc(g.what)}</p><div class="sc-gt">${g.tools.map(t=>`<button class="lk" data-go="${esc(t[0])}">${esc(t[1])}</button>`).join(' · ')}</div></div>`).join('')}</div></section>
  <section class="sc-sec" id="sc-archives"><h2>The archives and the data</h2><p class="faint">${(S.archives||[]).length} archives and datasets: what each holds, how it is reached, what it costs.</p><div class="oc-filters" role="group" aria-label="Filter by kind"><button class="lk on" data-sc-ak="">all</button>${akinds.map(k=>`<button class="lk" data-sc-ak="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="sc-arch" id="scArch">${scArchives('')}</div></section>
  <section class="sc-sec" id="sc-skills"><h2>The skills by role</h2><p class="faint">As the houses advertise them in their own postings; the posting is the source.</p><div class="sc-skills">${(S.skills||[]).map(r=>`<details class="sc-role"><summary><b>${esc(r.role)}</b>${r.where?` <span class="faint">${esc(r.where)}</span>`:''}</summary><ul>${(r.skills||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${(r.src||[]).length?`<div class="src">${scSrcs(r.src,3)}</div>`:''} ${scFlag(r.vf)}</details>`).join('')}</div></section>
  <section class="sc-sec" id="sc-courses"><h2>The courses</h2><p class="faint">${(S.courses||[]).length} courses and credentials; the price only where the school’s own page states it (V), else the trade press (S) or unconfirmed (U).</p><div class="oc-filters" role="group" aria-label="Filter by kind"><button class="lk on" data-sc-ck="">all</button>${kinds.map(k=>`<button class="lk" data-sc-ck="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="sc-courses" id="scCourses">${scCourses('')}</div></section>
  <section class="sc-sec" id="sc-reading"><h2>The reading</h2><ul class="sc-reading">${(S.reading||[]).map(r=>`<li><b>${esc(r.n)}</b>${r.author?`, ${esc(r.author)}`:''}${r.year?` (${esc(r.year)})`:''}${r.teaches?`<div>${esc(r.teaches)}</div>`:''}${r.cited_by?`<div class="faint">Cited by: ${esc(r.cited_by)}</div>`:''}${(r.src||[]).length?`<div class="src">${scSrcs(r.src,2)}</div>`:''} ${scFlag(r.vf)}</li>`).join('')}</ul></section>
  <section class="sc-sec" id="sc-critique"><h2>What the trade says the education lacks</h2><div class="sc-crit">${(S.critique||[]).map(c=>`<div class="sc-c"><h3>${esc(c.n)}</h3><p>${esc(c.what)}</p><p class="faint">${esc(c.who||'')}</p>${(c.src||[]).length?`<div class="src">${scSrcs(c.src,2)}</div>`:''} ${scFlag(c.vf)}</div>`).join('')}</div>
   ${(S.unconfirmed||[]).length?`<details class="sc-unc"><summary>What could not be confirmed (${S.unconfirmed.length})</summary><ul>${S.unconfirmed.map(u=>`<li>${esc(u)}</li>`).join('')}</ul></details>`:''}</section>`;
  scOnViewLesson($('#sc-onview',el),previousWorkshop);
  scOnViewRussia($('#sc-onview-ru',el),previousRussia);
  el.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.scDone){const d=scDone();d[t.dataset.scDone]=t.checked;store.set('school.done',d);const li=t.closest('.sc-lesson');if(li)li.classList.toggle('done',t.checked);const det=t.closest('.sc-path');if(det){const c=det.querySelector('.sc-cnt');const n=det.querySelectorAll('input[data-sc-done]:checked').length,N=det.querySelectorAll('input[data-sc-done]').length;if(c)c.textContent=`${n}/${N}`;}const pr=$('.sc-prog b',el);if(pr)pr.textContent=String(Object.values(scDone()).filter(Boolean).length);}});
  if(!el.__scBound){el.__scBound=1;el.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;
    if(t.dataset.scJump){e.preventDefault();const s=$('#sc-'+t.dataset.scJump,el);if(s)scrollToEl(s);return;}
    if(t.id==='scReset'){store.set('school.done',{});renderSchool();return;}
    if(t.dataset.go){go(t.dataset.go);return;}
    if(t.dataset.scTool){scOpenTool(t.dataset.scTool);return;}
    if(t.dataset.scAk!=null){$$('[data-sc-ak]',el).forEach(b=>b.classList.toggle('on',b===t));$('#scArch',el).innerHTML=scArchives(t.dataset.scAk);return;}
    if(t.dataset.scCk!=null){$$('[data-sc-ck]',el).forEach(b=>b.classList.toggle('on',b===t));$('#scCourses',el).innerHTML=scCourses(t.dataset.scCk);return;}});}}
function scArchives(kind){const A=(scS().archives||[]).filter(a=>!kind||a.kind===kind);if(!A.length)return '<div class="empty">Nothing of this kind.</div>';return A.map(a=>`<div class="sc-a"><h3>${a.url?`<a class="rlink" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.n)}</a>`:esc(a.n)}</h3>${a.kind?`<span class="tag">${esc(a.kind)}</span> `:''}${a.cost?`<span class="tag">${esc(a.cost.length>48?a.cost.slice(0,46)+'…':a.cost)}</span>`:''}<p>${esc(a.holds||'')}</p>${a.access?`<p class="faint">Access: ${esc(a.access)}</p>`:''}${(a.src||[]).length?`<div class="src">${scSrcs(a.src,2)}</div>`:''} ${scFlag(a.vf)}</div>`).join('');}
function scCourses(kind){const C=(scS().courses||[]).filter(c=>!kind||c.kind===kind);if(!C.length)return '<div class="empty">Nothing of this kind.</div>';return C.map(c=>`<div class="sc-co"><h3>${c.url?`<a class="rlink" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.n)}</a>`:esc(c.n)}</h3><div class="faint">${esc(c.provider||'')}${c.where?` · ${esc(c.where)}`:''}</div>${c.kind?`<span class="tag">${esc(c.kind)}</span> `:''}${c.format?`<span class="tag">${esc(c.format)}</span> `:''}${c.length?`<span class="tag">${esc(c.length)}</span>`:''}${c.price?`<p><b>${esc(c.price)}</b></p>`:'<p class="faint">Price not stated on a page opened.</p>'}${c.for?`<p>${esc(c.for)}</p>`:''}${c.teaches?`<p class="faint">${esc(c.teaches)}</p>`:''}${(c.src||[]).length?`<div class="src">${scSrcs(c.src,2)}</div>`:''} ${scFlag(c.vf)}</div>`).join('');}
/* a lesson’s tool, named in words, opens the view */
function scOpenTool(name){const n=norm(name);const map=[['hammer','hammer'],['deal room','deal'],['deal','deal'],['lexicon','lexicon'],['navigator','navigator'],['transformation','transform'],['undertow','undertow'],['ledger','ledger'],['walls','walls'],['currents','currents'],['tides','tides'],['whispers','whispers'],['playbook','playbooks'],['collectors','collectors'],['vault','collectors'],['eye','eye'],['brief','brief'],['cases','cases'],['sources','sources'],['circle','circle'],['lab','lab'],['atlas','atlas'],['season','season'],['horizon','horizon'],['library','library'],['world','world'],['ask','ask'],['pulse','pulse'],['movement','movements'],['houses','houses'],['people','people']];const hit=map.find(m=>n.includes(m[0]));if(hit)go(hit[1]);else go('ask');}
window.__SCHOOL={open:()=>go('school'),paths:()=>scS().paths||[],done:scDone,tool:scOpenTool};
