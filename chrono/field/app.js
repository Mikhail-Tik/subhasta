const app = document.getElementById('app');
const nav = document.getElementById('themes');
const dialog = document.getElementById('archive-dialog');
const allScenes = themes.flatMap(theme => theme.scenes.map(scene => ({theme,scene})));
const $ = id => document.getElementById(id);
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kindNames = {place:'Место',person:'Человек',object:'Предмет',terrain:'Местность'};
const views = {ground:'С земли',plan:'План',world:'Глобус'};
const tabs = {voices:'Перспективы',sources:'Архив',lesson:'Вопрос урока'};
function button(key,value,label,active=false,extra='') {
  return '<button type="button" data-' + key + '="' + escape(value) + '" aria-pressed="' + active + '" ' + extra + '>' + label + '</button>';
}
function readState() { return parseFieldRoute(allScenes,location.hash,plates); }
let state = readState();
let sourceToOpen = null;
function go(patch,replace=false) {
  const next = {...state,...patch};
  const hash = fieldHash(next);
  if(location.hash !== hash) {
    if(replace) history.replaceState(null,'',hash);
    else history.pushState(null,'',hash);
  }
  render();
}
function pickScene(id,keepTime=false) {
  const found = allScenes.find(({scene}) => scene.id === id);
  if(!found) return;
  stopClock();
  const view = state.view === 'world' ? 'ground' : state.view;
  if(keepTime && found.scene === state.scene) { go({view}); return; }
  go({...found,view,plate:null,point:found.scene.map.points[0],voice:-1,beat:null,source:null,timeAnchor:state.period ? (keepTime ? state.timeAnchor : id) : null});
}
function pickPoint(id,voice=-1) {
  const point = state.scene.map.points.find(p => p.id === id);
  if(point) { stopClock(); go({point,voice}); }
}
let clock = null;
function stopClock() { clearInterval(clock); clock = null; }
function selectBeat(index,replace=false) {
  const beat = state.scene.beats[index] || null;
  const point = state.scene.map.points.find(p => p.id === beat?.point) || state.scene.map.points[0];
  go({beat,point,voice:-1},replace);
}
function toggleClock() {
  if(clock) { stopClock(); render(); return; }
  const steps = state.scene.beats;
  let i = steps.indexOf(state.beat);
  if(i === steps.length-1) i = -1;
  const advance = () => {
    i++;
    if(i >= steps.length-1) stopClock();
    selectBeat(i, i > 0);
  };
  clock = setInterval(advance,9000);
  advance();
}
function timeBar() {
  const {scene,beat} = state;
  const steps = scene.beats, i = steps.indexOf(beat);
  return '<div class="beatbox"><button id="play-steps" data-play="1" aria-pressed="' + Boolean(clock) + '">' + (clock ? 'Ⅱ Пауза' : '▷ По шагам') + '</button>' +
    '<input id="time-step" type="range" min="0" max="' + steps.length + '" step="1" value="' + (i+1) + '" aria-label="Шаг хронологии" aria-valuetext="' + escape(beat ? beat.when + ' · ' + beat.title : 'Обзор эпизода') + '"><span class="beatcurrent">' + (beat ? (i+1) + ' / ' + steps.length : 'Обзор') + '</span>' +
    (beat ? '<div class="beattext"><b>' + escape(beat.when) + ' · ' + escape(beat.title) + '</b> ' + escape(beat.text) + ' ' + showSources(beat.sources) + '</div>' : '') + '</div>';
}
function showSources(ids) {
  return ids.map(id => {
    const index = state.scene.sources.findIndex(source => source.id === id);
    return '<button class="citebtn" data-source="' + escape(id) + '" aria-label="Открыть источник ' + (index+1) + '">[' + (index+1) + ']</button>';
  }).join(' ');
}
function showArchive() {
  const {scene} = state;
  const images = plates.filter(p => p.scenes.includes(scene.id));
  const figures = images.map(plate => '<button class="plate" data-plate="' + plates.indexOf(plate) + '"><img src="' + plate.image + '" alt="' + escape(plate.title) + '"><span><small>Рассмотреть лист</small>' + escape(plate.title) + '</span></button>').join('');
  return (images.length ? '<div class="plategrid">' + figures + '</div>' : '') + '<div class="sourcelist">' + scene.sources.map((source,i) =>
    '<details id="source-' + escape(source.id) + '"><summary><span class="refno">[' + (i+1) + ']</span><span><small>' + escape(source.kind) + ' · ' + escape(source.date) + '</small>' + escape(source.title) + '</span><span class="unfold" aria-hidden="true">+</span></summary><div class="sourcebody"><p>' + escape(source.reading) + '</p><div class="locator">' + escape(source.institution) + ' · ' + escape(source.locator) + '</div><a target="_blank" rel="noopener noreferrer" href="' + escape(source.url) + '">Открыть запись архива</a></div></details>'
  ).join('') + '</div>';
}
document.addEventListener('fieldinspect', () => {
  if(!clock) return;
  stopClock();
  const play = $('play-steps');
  play.setAttribute('aria-pressed','false');
  play.textContent = '▷ По шагам';
});

const notebookMemory = new Map();
function readNotebook(key) {
  if(notebookMemory.has(key)) return notebookMemory.get(key);
  try { return localStorage.getItem(key) || ''; } catch { return ''; }
}
function writeNotebook(key,value) {
  notebookMemory.set(key,value);
  try { localStorage.setItem(key,value); return true; } catch { return false; }
}
function comparison(scene) {
  let ids;
  try { ids = JSON.parse(readNotebook('subhasta-field-evidence-' + scene.id)); } catch { ids = []; }
  const pair = scene.sources.filter(source => Array.isArray(ids) && ids.includes(source.id)).slice(0,2);
  const choices = scene.sources.map(source => {
    const checked = pair.includes(source);
    return '<label><input type="checkbox" name="evidence" value="' + escape(source.id) + '" ' +
      (checked ? 'checked' : pair.length === 2 ? 'disabled' : '') + '> ' + escape(source.title) + '</label>';
  }).join('');
  const cards = pair.map(source => '<article><small>' + escape(source.kind + ' · ' + source.date) + '</small><h4>' +
    escape(source.title) + '</h4><p>' + escape(source.reading) + '</p><a target="_blank" rel="noopener noreferrer" href="' +
    escape(source.url) + '">' + escape(source.institution + ' · ' + source.locator) + ' ↗</a></article>').join('');
  return '<fieldset class="source-choices"><legend>Выберите два свидетельства для сравнения</legend>' + choices +
    '</fieldset><div class="source-comparison">' + cards + '</div>';
}
function teach(theme) {
  const path = teaching[theme.id];
  if(!path) return '';
  return '<details class="teacher-path"><summary>Маршрут для учителя · ' + escape(path.grade) + '</summary><h4>' +
    escape(path.topic) + '</h4><p>' + escape(path.task) + '</p><p>' + escape(path.assessment) +
    '</p><a href="' + escape(path.url) + '" target="_blank" rel="noopener noreferrer">Раздел школьной программы ↗</a></details>';
}
function renderWorld(isHome,heldScene) {
  const {scene,period} = state;
  const shown = period ? themes.map(t => ({...t,scenes:t.scenes.filter(s => overlaps(s,heldScene))})).filter(t => t.scenes.length) : themes;
  const cards = shown.map(t => {
    const plate = plates.find(p => p.theme === t.id && t.scenes.some(s => p.scenes.includes(s.id)));
    return '<button type="button" class="route-card" data-route="' + escape(t.scenes[0].id) + '">' +
      (plate ? '<img loading="lazy" src="' + plate.image + '" alt="' + escape(plate.title) + '">' : '') +
      '<span><small>' + escape(t.period) + '</small><strong>' + escape(t.title) + '</strong><span>' + escape(t.inquiry) + '</span></span></button>';
  }).join('');
  document.title = 'Глобус исторических маршрутов · Subhasta';
  nav.innerHTML = '';
  app.innerHTML = '<main class="world-home" id="lesson-main" tabindex="-1"><header class="world-heading"><div><h1>Глобус исторических маршрутов</h1>' +
    '<p>Выберите место на глобусе или в указателе, чтобы спуститься на землю.</p></div>' +
    (isHome ? '' : button('view','ground','Вернуться к эпизоду')) + '</header>' +
    (isHome ? '' : '<div class="worldfilter">' + button('time','all','Все эпохи',!period) + button('time','period','В период эпизода',period) + '<small>' + escape(heldScene.date) + '</small></div>') +
    '<div id="field-stage" class="stage stage-world"></div>' +
    (period ? '<p class="interval-caption">Совпадение по годам относится к интервалу эпизода. Даты создания и находки предметов указаны в архиве.</p>' : '') +
    '<section aria-label="Маршруты по темам" class="route-cards">' + cards + '</section></main>';
  FieldMap.world($('field-stage'),shown,isHome ? null : scene.id,id => pickScene(id,!isHome));
}

function currentPanel() {
  const {scene,point,voice,theme,tab} = state;
  if(tab === 'sources') return showArchive();
  if(tab === 'lesson') return '<div class="inquiry"><p class="sectioncap">' + escape(theme.title) + '</p><h3>' + escape(scene.question) + '</h3>' + comparison(scene) + '<label for="notebook">Мой вывод по источникам</label><textarea id="notebook" placeholder="Какое свидетельство подтверждает ваш вывод?" rows="3"></textarea><span id="notestatus" role="status"></span><details class="model"><summary>Сопоставить с разбором</summary><p>' + escape(scene.answer) + '</p></details></div>';
  return '<div class="voices">' + scene.voices.map((v,i) => '<article class="voice ' + (voice === i ? 'chosen' : '') + '"><button data-voice="' + i + '" aria-pressed="' + (voice === i) + '"><span class="voiceglyph" aria-hidden="true">◈</span><span>' + escape(v.label) + '</span><span aria-hidden="true">↗</span></button><p>' + escape(v.text) + ' ' + showSources(v.sources) + '</p></article>').join('') + '</div>';
}
function render() {
  const prevFocus = document.activeElement;
  const mapFocus = prevFocus?.getAttribute('data-field-point');
  const focusData = prevFocus?.dataset ? Object.entries(prevFocus.dataset).filter(([k]) => ['theme','scene','point','view','tab','voice','time','order'].includes(k))[0] : null;
  if(typeof FieldMap.dispose === 'function') FieldMap.dispose();
  state = readState();
  if(dialog.open && !state.plate) dialog.close();
  const {theme,scene,point,view,tab,ordered} = state;
  const heldScene = allScenes.find(r => r.scene.id === state.timeAnchor)?.scene || scene;
  if(view === 'world') {
    renderWorld(!location.hash || location.hash === '#world' || location.hash === '#',heldScene);
    if(prevFocus?.dataset.time) document.querySelector('[data-time="' + CSS.escape(prevFocus.dataset.time) + '"]')?.focus({preventScroll:true});
    return;
  }
  const list = ordered ? [...allScenes].sort((a,b) => a.scene.startYear - b.scene.startYear || a.scene.endYear-b.scene.endYear) : theme.scenes.map(scene => ({theme,scene}));
  const currentIndex = list.findIndex(r => r.scene.id === scene.id);
  const themePlates = plates.filter(p => p.scenes.includes(scene.id));
  const firstPlate = FieldGround.plateForPoint(scene,point,themePlates);
  const besideGround = view === 'ground' && firstPlate;
  const archiveSheet = besideGround ? '<button class="evidence-sheet" data-plate="' + plates.indexOf(firstPlate) + '"><span class="sheet-image"><img src="' + firstPlate.image + '" alt="' + escape(firstPlate.title) + '"></span><span class="sheet-caption"><small>Архивный лист</small><strong>' + escape(firstPlate.title) + '</strong><span>Рассмотреть</span></span></button>' : '';
  document.title = scene.place + ' · ' + scene.date + ' | Полевой атлас Subhasta';
  nav.innerHTML = '<div class="navinner">' + themes.map(t => button('theme', t.id, escape(t.title), t === theme)).join('') + '</div>';
  const mobileMenu = '<label class="mobilepicker">Эпизод <select id="scene-picker">' + themes.map(t =>
    '<optgroup label="' + escape(t.title) + '">' + t.scenes.map(s => '<option value="' + escape(s.id) + '" ' + (s === scene ? 'selected' : '') + '>' + escape(s.place + ' · ' + s.date) + '</option>').join('') + '</optgroup>').join('') + '</select></label>';
  app.innerHTML = '<div class="layout"><aside class="rail" aria-label="Навигация по уроку"><p class="sectioncap">Раздел истории</p><h2>' + escape(theme.title) + '</h2><div class="period">' + escape(theme.period) + '</div><p class="themeintro">' + escape(theme.intro) + '</p><div class="order">' + button('order','theme','По разделу',!ordered) + button('order','all','Все даты',ordered) + '</div><nav class="stops" aria-label="Хронология эпизодов">' + list.map(r => '<button data-scene="' + escape(r.scene.id) + '" ' + (r.scene === scene ? 'aria-current="step"' : '') + '><span class="stopdot"></span><span><small>' + escape(r.scene.date) + '</small><strong>' + escape(r.scene.place) + '</strong></span></button>').join('') + '</nav><details class="themeask"><summary>Вопрос раздела</summary><p>' + escape(theme.inquiry) + '</p></details></aside>' +
  '<main id="lesson-main" tabindex="-1">' + mobileMenu + '<div class="scenemeta"><span class="seal"></span>' + escape(scene.date) + '<i></i>' + escape(scene.place) + '</div><h1>' + escape(scene.title) + '</h1>' +
  '<div class="instrument"><div class="tools"><div class="modes" aria-label="Режим карты">' + Object.entries(views).map(([id,label]) => button('view',id,escape(label),view === id)).join('') + '</div><button data-share="1" class="share">Ссылка на сцену</button></div><div id="share-feedback" role="status"></div>' +
  '<div class="' + (besideGround ? 'groundpair' : 'stageframe') + '"><div id="field-stage" class="stage stage-' + view + '"></div>' + archiveSheet + '</div>' +
  timeBar() + '<div class="stagecaption">' + (view === 'ground' ? '<strong>Образ места.</strong> Условный рисунок к выбранной точке. Положение фигур и облик построек обобщены.' : view === 'plan' ? '<strong>' + escape(scene.map.title) + '.</strong> ' + escape(scene.map.caption) + ' ' + showSources(scene.map.sources) : '<strong>Места уроков на современной физической карте.</strong> ' + (state.period ? 'Показаны эпизоды, интервалы которых пересекаются по годам.' : 'Выберите метку или название, чтобы перейти к эпизоду.')) + '</div></div>' +
  '<p class="lede scene-summary">' + escape(scene.summary) + '</p>' +
  '<section class="observations" aria-label="Точки наблюдения"><div class="pointnav">' + scene.map.points.map(p => button('point',p.id,escape(p.label),p === point)).join('') + '</div><div class="observed"><div><span class="sectioncap">' + escape(kindNames[point.kind]) + '</span><h3>' + escape(point.label) + '</h3></div><p>' + escape(point.detail) + ' ' + showSources(point.sources) + '</p></div></section>' +
  '<div class="paneltabs" aria-label="Материалы урока">' + Object.entries(tabs).map(([key,label]) => button('tab',key,escape(label) + (key === 'sources' ? ' <small>' + scene.sources.length + '</small>' : ''),key===tab)).join('') + '</div><section class="material" id="material">' + currentPanel() + (tab === 'lesson' ? teach(theme) : '') + '</section>' +
  '<details class="accuracy"><summary>Точность дат и привязки к карте</summary><p>' + escape(scene.precision) + '</p></details>' +
  '<div class="pager"><button data-step="-1" ' + (!currentIndex ? 'disabled' : '') + '>← Назад</button><span>' + (currentIndex+1) + ' / ' + list.length + '</span><button data-step="1" ' + (currentIndex===list.length-1 ? 'disabled' : '') + '>Следующий эпизод →</button></div></main></div>';
  $('scene-picker').onchange = e => { pickScene(e.target.value); $('scene-picker').focus({preventScroll:true}); };
  $('time-step').oninput = event => {
    const value = Number(event.currentTarget.value);
    stopClock(); selectBeat(value-1,true); $('time-step').focus({preventScroll:true});
  };
  const container = $('field-stage');
  if(view === 'plan') FieldMap.ground(container,scene,point.id,pickPointFromMap);
  else FieldGround.render(container,theme,scene,point,state.voice>=0 ? scene.voices[state.voice] : null,themePlates,pickPointFromMap,openPlate);
  if(state.plate) displayPlate(plates.find(p => p.file.split('.')[0] === state.plate));
  if(tab === 'lesson') {
    $('notebook').value = readNotebook('subhasta-field-notes-' + scene.id);
    $('notebook').oninput = e => {
      $('notestatus').textContent = writeNotebook('subhasta-field-notes-' + scene.id,e.target.value) ? 'Сохранено в этом браузере' : 'Доступно в этой вкладке';
    };
  }
  if(focusData) {
    const [key,value] = focusData;
    document.querySelector('[data-' + key + '="' + CSS.escape(value) + '"]')?.focus({preventScroll:true});
  }
  if(mapFocus) container.querySelector('[data-field-point="' + CSS.escape(mapFocus) + '"]')?.focus({preventScroll:true});
  if(tab === 'sources') {
    const selected = state.source ? $('source-' + state.source) : null;
    if(selected) selected.open = true;
    document.querySelectorAll('.sourcelist details').forEach(item => item.addEventListener('toggle',() => {
      if(!item.isConnected || state.tab !== 'sources') return;
      const id = item.id.slice(7);
      if(!item.open && state.source !== id) return;
      state.source = item.open ? id : null;
      history.replaceState(null,'',fieldHash(state));
    }));
  }
  if(sourceToOpen) {
    const item = $('source-' + sourceToOpen);
    if(item) { item.open = true; item.scrollIntoView({block:'nearest'}); item.querySelector('summary').focus({preventScroll:true}); }
    sourceToOpen = null;
  }
}
function openPlate(p) {
  if(!p || !p.scenes.includes(state.scene.id)) return;
  stopClock();
  state.plate = p.file.split('.')[0];
  history.replaceState(null,'',fieldHash(state));
  displayPlate(p);
}
let activePlateIndex = -1;
function displayPlate(p) {
  activePlateIndex = plates.indexOf(p);
    $('archive-content').innerHTML = '<button class="zoomplate" data-zoom="1" aria-pressed="false">Увеличить лист</button><div id="archive-viewport" tabindex="0" aria-label="Изображение архивного листа"><img src="' + p.image + '" alt="' + escape(p.title) + '"></div><h2>' + escape(p.title) + '</h2><p>' + escape(p.reading) + '</p><p class="locator">' + escape(p.credit) + ' · ' + escape(p.license) + (p.rightsUrl ? ' · <a target="_blank" rel="noopener noreferrer" href="' + escape(p.rightsUrl) + '">Условия использования</a>' : '') + '</p><a target="_blank" rel="noopener noreferrer" href="' + escape(p.url) + '">Карточка оригинала ↗</a>';
  if(!dialog.open) dialog.showModal();
}
function pickPointFromMap(id) { pickPoint(id); }
document.addEventListener('change',e => {
  if(e.target.name !== 'evidence') return;
  const selected = [...document.querySelectorAll('input[name=evidence]:checked')].map(input => input.value);
  writeNotebook('subhasta-field-evidence-' + state.scene.id,JSON.stringify(selected));
  const id = e.target.value;
  render();
  document.querySelector('input[name=evidence][value="' + CSS.escape(id) + '"]')?.focus({preventScroll:true});
});
async function share() {
  go({},true);
  const target = $('share-feedback');
  try {
    const offline = location.protocol === 'file:';
    await navigator.clipboard.writeText(offline ? location.hash : location.href);
    target.textContent = offline ? 'Метка скопирована. Добавьте её к адресу этого же HTML-файла на другом компьютере.' : 'Ссылка на выбранную точку скопирована.';
  } catch {
    const field = document.createElement('input');
    field.readOnly = true; field.value = location.protocol === 'file:' ? location.hash : location.href; field.setAttribute('aria-label','Ссылка на выбранную точку');
    target.append(field); field.select();
  }
}
document.addEventListener('click',e => {
  const el = e.target.closest('button');
  if(!el || el.disabled) return;
  const d = el.dataset;
  if(d.route) pickScene(d.route,state.period);
  else if(d.theme) { const t = themes.find(t => t.id === d.theme); if(t && t !== state.theme) pickScene(t.scenes[0].id); }
  else if(d.scene) pickScene(d.scene);
  else if(d.play) { toggleClock(); $('play-steps').focus({preventScroll:true}); }
  else if(d.view) { stopClock(); go({view:d.view}); $('lesson-main')?.focus({preventScroll:true}); }
  else if(d.point) pickPoint(d.point);
  else if(d.voice !== undefined) { const i = Number(d.voice); pickPoint(state.scene.voices[i].point,i); $('field-stage').scrollIntoView({block:'nearest'}); }
  else if(d.tab) { stopClock(); go({tab:d.tab}); }
  else if(d.source) { stopClock(); sourceToOpen = d.source; go({tab:'sources',source:d.source}); }
  else if(d.time) go({period:d.time === 'period',timeAnchor:d.time === 'period' ? state.scene.id : null});
  else if(d.order) go({ordered:d.order === 'all'});
  else if(d.share) share();
  else if(d.step) { const entries = Array.from(document.querySelectorAll('.stops button')); const i=entries.findIndex(b=>b.getAttribute('aria-current') === 'step'); const next=entries[i+Number(d.step)]; if(next){pickScene(next.dataset.scene); $('lesson-main').scrollIntoView({block:'start'});} }
  else if(d.zoom) {
    const image = $('archive-viewport');
    const zoom = image.classList.toggle('zoomed');
    el.textContent = zoom ? 'Уместить целиком' : 'Увеличить лист';
    el.setAttribute('aria-pressed',String(zoom));
    if(!zoom) image.scrollTo(0,0);
  }
  else if(d.plate !== undefined) openPlate(plates[Number(d.plate)]);
});
dialog.addEventListener('close', () => {
  if(!state.plate || dialog.open) return;
  delete state.plate;
  history.replaceState(null,'',fieldHash(state));
  const selector = '[data-plate="' + activePlateIndex + '"]';
  const target = document.querySelector('.plate' + selector) || document.querySelector('.evidence-sheet') || $('lesson-main');
  target?.focus({preventScroll:true});
});
$('close-archive').onclick = () => dialog.close();
dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
document.querySelector('.skip').onclick = event => {
  event.preventDefault(); $('lesson-main').focus(); $('lesson-main').scrollIntoView({block:'start'});
};
const originParams = new URLSearchParams(location.search);
const terminalYear = Number(originParams.get('year'));
if(!/\/field\/(index\.html)?$/.test(location.pathname)) {
  $('return-atlas').href = 'https://mikhail-tik.github.io/subhasta/chrono/';
} else if(originParams.get('from') === 'terminal' && /^-?\d+$/.test(originParams.get('year') || '') && terminalYear >= -43000 && terminalYear <= 2022 && terminalYear !== 0) {
  const site = allScenes.find(record => record.scene.id === originParams.get('site'));
  $('return-atlas').href = '../../#world-year-' + terminalYear + (site ? '-at-' + site.scene.id : '');
  $('return-atlas').textContent = '← Глобус · ' + (terminalYear < 0 ? -terminalYear + ' до н. э.' : terminalYear);
}
window.addEventListener('hashchange',() => { stopClock(); render(); });
render();
