import { Vector3 } from 'three';
import type { EraIndex } from '../core/era';
import type { GroundRoute } from '../data/eras';
import type { FieldView } from '../field3d/view';
import { formatDualDay, isoToJdn } from '../core/calendar';
import { knownOf } from '../field3d/when';
import { judgeHost } from '../core/whitelist';
import { streets } from '../data/eras/europe/streets';
import { moscowMoment, sourceDrawer, streetCard } from './street';
import { panels } from './keepout';
import './styles/europe.css';
import './styles/street.css';

type Screen = 'read' | 'film' | 'century' | 'day';
import { isBattle } from './battles';
export { isBattle };
const study = (id: string) => id === 'bastille' ? 'bastille-1789' : id;
const years: [string, string, string][] = [
  ['austerlitz','1805','Аустерлиц'], ['tilsit','1807','Тильзит'], ['borodino','1812','Бородино'],
  ['paris','1814','Париж'], ['vienna','1814–15','Вена'], ['senate-1825','1825','Сенатская площадь'],
  ['sevastopol','1854–55','Севастополь'], ['emancipation','1861','Отмена крепостного права'],
];
type Spot = [string, number, number, number, string?]; // x, height above ground, z, source feature
const places: Record<string, Spot[]> = {
  petersburg: [['Шпиль',46,39,2,'admiralty'],['Утро на площади',58,2,99],['Нева',-302,2,-4],['Собор',490,95,-1364,'peter-paul-cathedral']],
  moscow: [['Спасская башня',190,37,-121,'kremlin'],['Обоз',182,2,-231],['Торговые ряды',160,6,-177,'trading-rows']],
  'senate-1825': [['Памятник Петру',-310,2.6,60,'peter-monument-square'],['У каре',-318,2.9,82,'insurgent-square'],['Сенат',-359,11,111,'senate']],
  austerlitz: [['На склоне',-893,3,-657,'pratzen-front']],
  borodino: [['Утица',938,4,1652,'utitsa']], smolensk: [['У ворот',21,9,-898,'dnieper-gate']],
  'paris-1812': [['Лувр',884,17,-102,'louvre']],
};
const model = 'Условная реконструкция. Положение людей и повозок, одежда, звук и освещение выбраны для сцены.';
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, value?: string, css?: string) => {
  const n = document.createElement(tag);
  if (css) n.className = css;
  if (value) n.textContent = value;
  parent.append(n);
  return n;
};
function button(parent: HTMLElement, label: string, fn: () => void, key: string) {
  const b = el('button', parent, label);
  b.type = 'button';
  b.dataset.eu = key;
  b.onclick = fn;
  return b;
}

export function europe(host: HTMLElement, ix: EraIndex, routes: GroundRoute[], ops: {
  readonly minute: number;
  visit: (route: GroundRoute, action?: Screen) => void;
  film: () => void; above: () => void; walk: (view?: NonNullable<GroundRoute['views']>[number]) => void; sound: (on: boolean) => void;
  address: (route?: string) => void;
  seek: (min: number) => void; clear: () => void; layout: () => void;
}) {
  const bar = el('nav', host, '', 'eu-bar'), marks = el('div', host, '', 'eu-marks');
  const panel = el('aside', host, '', 'eu-panel');
  panel.setAttribute('aria-label','История места и источники');
  bar.setAttribute('aria-label','Россия и Европа');
  panel.hidden = bar.hidden = true;
  let aligned = false;
  let active = '', seq = 0, audio = false, current = '', mode: Screen | undefined;
  const route = (id: string) => routes.find(r => r.id === id);
  const story = el('div', host, '', 'eu-story');
  const modes = el('div', host, '', 'eu-modes');
  modes.setAttribute('role','group');
  modes.setAttribute('aria-label','Режим просмотра');
  const street = button(modes, 'Современник', () => setMode(false), 'street');
  const studyMode = button(modes, 'Исследователь', () => setMode(true), 'study');
  let researcher = false;
  function setMode(on: boolean) {
    if (researcher !== on) ops.clear();
    researcher = on;
    host.classList.toggle('eu-immersive', !on && !modes.hidden);
    street.setAttribute('aria-pressed', String(!on));
    studyMode.setAttribute('aria-pressed', String(on));
    ops.layout();
  }
  modes.hidden = true;
  const upper = el('header', panel);
  const back = button(upper, '← К сцене', () => close(), 'close');
  const tabs = el('div', upper);
  const content = el('article', panel);
  const u = new Vector3();
  const points: { pos: Spot; b: HTMLButtonElement }[] = [];
  function close() {
    ++seq;
    panel.hidden = true;
    const previous = mode;
    mode = undefined;
    if (previous) ops.address();
    if (active && panel.contains(document.activeElement)) {
      (host.classList.contains('eu-immersive') ? host.querySelector<HTMLElement>('.eu-card summary') ?? street : read).focus();
    }
  }
  function cite(grade: string, text: string, url?: string, target = content) {
    const source = target instanceof HTMLDetailsElement ? target : sourceDrawer(target);
    const box = el('div', source, '', 'eu-cite');
    el('b', box, grade).dataset.level = grade;
    if (url?.startsWith('https://') && judgeHost(url) === 'trusted') {
      const a = el('a', box, text + ' ↗');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    } else el('span', box, text);
  }
  function ground(id: string, how?: Screen) {
    const g = route(id);
    if (g) { close(); ops.visit(g, how); }
  }
  function row(id: string, label: string, date: string) {
    const line = el('div', content, '', 'eu-row');
    const b = button(line, label, () => void open(id, 'read'), 'read-' + id);
    const year = document.createElement('small'); year.textContent = date; b.prepend(year);
    if (route(id)) button(line, '1:1  →', () => ground(id), 'visit-' + id);
  }
  function actions(id: string, where: HTMLElement) {
    if (route(id)) {
      button(where, 'На землю 1:1', () => {
        if (id === active && !aligned) { close(); ops.walk(); } else ground(id);
      }, 'enter');
    }
    if (isBattle(id)) button(where, '▷ Сражение', () => {
      if (!aligned && active === id) { close(); ops.film(); } else ground(id, 'film');
    }, 'battle');
  }
  async function open(id: string, screen: Screen, spot?: Spot) {
    const nonce = ++seq;
    current = study(id); mode = screen;
    ops.clear();
    if (screen === 'read' || screen === 'film') ops.address('#' + screen + '-' + current);
    panel.hidden = false;
    content.replaceChildren(); tabs.replaceChildren();
    back.textContent = active ? '← 1:1' : '← Глобус';
    for (const [key, title] of [['read','История'],['film','Ход'],['day','Один день'],['century','XIX век']] as const) {
      const tab = button(tabs, title, () => void open(current, key), 'tab-' + key);
      tab.setAttribute('aria-pressed', String(key === screen));
    }
    content.scrollTop = 0;
    if (screen === 'century') {
      el('small',content,'Россия и Европа');
      el('h2',content,'От коалиций к реформе');
      el('p',content,'Выберите событие для чтения или войдите на землю там, где есть реконструкция.');
      for (const [key, date, title] of years) row(key, title, date);
      return;
    }
    try {
      if (screen === 'day') {
        const { sameDay } = await import('../data/eras/europe/sameday');
        if (seq !== nonce) return;
        el('small',content,'В один день · новый стиль');
        el('h2',content,'7 сентября 1812');
        el('p',content,'Что происходило в этот час на улицах городов и на поле сражения?');
        el('p',sourceDrawer(content),'10 утра по Гринвичу. На земле часы показывают приближённое местное солнечное время. Датировки документов указаны отдельно.');
        for (const [key, entry] of Object.entries(sameDay)) {
          const d = el('section',content);
          el('h3',d,entry.title); el('p',d,entry.text);
          cite(entry.grade,entry.source,entry.url,d);
          const g = route(key);
          if (g?.year === 1812) button(d, '7 сентября · 1:1', () => ground(key, 'day'), 'visit-' + key);
          button(d,'История',() => void open(key,'read'),'read-' + key);
        }
        return;
      }
      const { readings, portraits } = await import('../data/eras/europe/reading');
      if (seq !== nonce) return;
      const entry = readings[current];
      if (!entry) { el('p',content,'Для этой точки нет очерка.'); return; }
      panel.dataset.place = current;
      if (current === 'paris-1812' && screen === 'read') el('p', sourceDrawer(content),'Вид города · 7 сентября 1812. Документ относится к октябрю.', 'eu-method');
      el('small',content,screen === 'film' && current === 'paris-1812' ? '7 сентября 1812' : entry.date);
      el('h2',content,entry.title);
      const links = el('div',content,'','eu-actions');
      actions(current,links);
      const field = ix.battles.get(current);
      if (spot) {
        el('h3',content,spot[0]);
        const source = sourceDrawer(content);
        const feature = field?.features.find(f => f.id === spot[4]);
        if (feature) {
          const p = feature.provenance, doc = ix.source(p.sourceId);
          cite(p.certainty,[doc?.title, p.citationDetail].filter(Boolean).join(' · '),doc?.url,source);
        }
        cite('U', model, undefined, source);
      }
      if (screen !== 'film' || !field) el('p',content,entry.subtitle,'eu-sub');
      if (screen === 'film' && field?.phases.length) {
        el('p',sourceDrawer(content),field.method,'eu-method');
        for (const p of field.phases) {
          const doc = ix.source(p.provenance.sourceId);
          const mins = (isoToJdn(p.date ?? field.date.start) - isoToJdn(field.date.start)) * 1440
            + Number(p.time.slice(0,2)) * 60 + Number(p.time.slice(-2));
          const when = (knownOf(p) !== 'month' && p.date && p.date !== field.date.start ? formatDualDay(p.date,'',false) + ' · ' : '') + (p.timeLabel || p.time);
          const section = el('section',content);
          if (active === current && !aligned) button(section, when + '  ↗', () => { ops.seek(mins); }, 'phase-' + mins);
          else el('small',section,when);
          el('h3',section,p.title); el('p',section,p.text);
          cite(p.provenance.certainty,[doc?.title,p.provenance.citationDetail].filter(Boolean).join(' · '),doc?.url,section);
        }
        return;
      }
      if (screen === 'film') el('small',content,'Хронология · документы и контекст');
      for (const item of entry.sections) {
        const section = el('section',content);
        if (screen === 'film') el('small',section,`Эпизод ${entry.sections.indexOf(item) + 1} из ${entry.sections.length}`);
        el('h3',section,item.title); el('p',section,item.text);
        cite(item.grade,item.source,item.url,section);
      }
      for (const key of entry.people) {
        const item = portraits[key];
        if (!item) continue;
        const figure = el('figure',content);
        if (item.image) { const im = el('img',figure); im.src = item.image; im.alt = item.name; im.loading = 'lazy'; }
        const cap = el('figcaption',figure);
        el('h3',cap,item.name);
        cite('S',item.title,item.url,cap);
      }
      const key = sourceDrawer(content);
      if (route(current) && !spot) cite('U',model,undefined,key);
      el('small',key,'V · сверено   /   S · по источнику   /   U · допущение');
      el('h3',content,'Сцены 1812 года');
      for (const g of routes.filter(r => r.year === 1812)) row(g.id,g.title,'1812');
    } catch {
      if (nonce === seq) el('p',content,'Материал не загрузился. Откройте вкладку ещё раз.');
    }
  }
  const caption = el('small',bar);
  const read = button(bar,'История', () => void open(active,'read'), 'read');
  const moment = button(bar, 'Синхронно · 7 сентября', () => ground(active, aligned ? undefined : 'day'), 'moment');
  const movie = button(bar,'', () => { if (aligned) void open(active, 'day'); else if (isBattle(active)) { close(); ops.film(); } else void open(active,'film'); }, 'film');
  const top = button(bar,'Тактика', () => { close(); ops.above(); }, 'above');
  button(bar,'XIX век', () => void open(active,'century'), 'century');
  const sound = button(bar,'Звук', () => {
    audio = !audio;
    sound.setAttribute('aria-pressed', String(audio)); ops.sound(audio);
  }, 'audio');
  sound.setAttribute('aria-label','Звук');
  const walk = button(bar,'К началу', () => { close(); ops.walk(); const here = route(active); if (here) showStreet(here); }, 'walk');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  },true);
  let updateMoment: (() => void) | undefined;
  function showStreet(here: GroundRoute, view?: NonNullable<GroundRoute['views']>[number]) {
    const book = streets[here.id];
    const page = book?.[view?.title ?? 'start'];
    if (!page) return;
    const views = here.views ?? [];
    const next = views[view ? views.indexOf(view) + 1 : 0];
    const links: [string, () => void][] = [];
    if (views.length) links.push([next?.title ?? book.start[0], () => {
      ops.walk(next);
      showStreet(here, next);
      story.querySelector('summary')?.focus({preventScroll:true});
    }]);
    links.push(['История', () => void open(here.id, 'read')]);
    const source = streetCard(story, page, links);
    const field = ix.battles.get(here.id), arrival = here.arrival;
    if (here.id === 'moscow' && field && arrival) {
      const body = source.parentElement!, lines = body.querySelectorAll('p');
      const now = el('div', body), when = el('p', now), title = el('strong', now), text = el('p', now);
      const past = sourceDrawer(body);
      past.querySelector('summary')!.textContent = 'Площадь вечером 4 (16) сентября';
      for (const line of lines) past.append(line);
      body.querySelector('summary')!.after(now, past);
      let shown = NaN, previous: typeof field.phases[number] | undefined;
      const evidence = el('details', now, '', 'eu-source');
      el('summary', evidence, 'Источник о событиях');
      updateMoment = () => {
        const minute = Math.floor(ops.minute);
        if (shown === minute) return;
        shown = minute;
        const current = moscowMoment(field, arrival, minute);
        now.hidden = !current;
        if (!current) {
          for (const line of lines) past.before(line);
          past.hidden = true;
          return;
        }
        if (past.hidden) {
          for (const line of lines) past.append(line);
          past.hidden = false;
        }
        when.textContent = current.when;
        if (previous === current.phase) return;
        previous = current.phase;
        past.open = false;
        title.textContent = current.phase.title;
        text.textContent = current.phase.text;
        const p = current.phase.provenance, doc = ix.source(p.sourceId);
        evidence.querySelector('.eu-cite')?.remove();
        cite(p.certainty, [doc?.title, p.citationDetail].filter(Boolean).join(' · '), doc?.url, evidence);
      };
      updateMoment();
    }
    cite('U', 'Облик улицы, прохожие и звуки воссозданы художниками. Свет рассчитан по местному солнечному времени.', undefined, source);
    // The archive is a separate chunk, fetched only if the viewer asks for it.
    source.addEventListener('toggle', async () => {
      if (!source.open || source.dataset.loaded) return;
      source.dataset.loaded = 'true';
      try {
        const { readings } = await import('../data/eras/europe/reading');
        if (!source.isConnected) return;
        source.querySelector('.eu-method')?.remove();
        const ref = readings[here.id].sections.find(section => section.title === page[3]);
        if (ref) cite(ref.grade, ref.source, ref.url, source);
      } catch {
        delete source.dataset.loaded;
        source.querySelector('.eu-method') ?? el('p',source,'Архив недоступен. Откройте источник ещё раз.', 'eu-method');
      }
    });
  }

  function select(id: string, comparison = false, walking = true) {
    aligned = comparison;
    active = id; close();
    audio = false; sound.setAttribute('aria-pressed','false');
    points.length = 0; marks.replaceChildren();
    const here = route(id);
    /* a 1:1 scene of the time machine carries its own titles and its own «Источник +» (field3d/room) */
    bar.hidden = !here || here.engine === 'room';
    updateMoment = undefined;
    story.replaceChildren();
    modes.hidden = !here || !walking || aligned || !(streets[id] || here.engine === 'paris');
    host.classList.toggle('eu-city', !modes.hidden);
    setMode(researcher);
    if (here && !modes.hidden) showStreet(here);
    caption.textContent = here ? here.title + ' · ' + (comparison ? '07.09.1812' : here.year) : '';
    moment.hidden = here?.year !== 1812;
    moment.textContent = aligned ? 'К событию' : 'Синхронно · 7 сентября';
    moment.title = aligned ? 'К дате местной сцены' : 'Сравнить пять мест в один момент · 7 сентября 1812';
    moment.setAttribute('aria-pressed',String(aligned));
    bar.querySelectorAll('[data-eu=vista]').forEach(b => b.remove());
    for (const v of here?.views ?? []) button(bar,v.title,() => { close(); ops.walk(v); showStreet(here!,v); },'vista');
    top.hidden = aligned || !isBattle(id);
    sound.hidden = walk.hidden = id === 'bastille-1789';
    movie.textContent = aligned ? 'Один день' : isBattle(id) ? '▷ Сражение' : 'Хронология';
    for (const spot of places[id] ?? []) {
      if (aligned && spot[0] === 'Обоз') continue;
      const b = button(marks, spot[0], () => void open(id,'read',spot), 'spot');
      b.setAttribute('aria-label',spot[0]);
      b.hidden = true;
      points.push({pos:spot,b});
    }
  }
  const taken: number[] = [];
  /* a place button's size, read once it has one: a frame reads no layout for it (A-32) */
  const sizes = new WeakMap<HTMLElement, [number, number]>();
  const sizeOf = (b: HTMLElement): [number, number] => { let z = sizes.get(b); if (!z && !b.hidden && b.offsetWidth) { z = [b.offsetWidth, b.offsetHeight]; sizes.set(b, z); } return z ?? [Math.max(60, 26 + (b.textContent?.length ?? 6) * 7.2), 28]; };
  function project(world: FieldView['projection'] | undefined, hidden: boolean) {
    updateMoment?.();
    const hide = hidden || !world || !panel.hidden;
    if (marks.hidden !== hide) marks.hidden = hide;
    if (marks.hidden || !world?.relief) return;
    taken.length = 0;
    const mb = marks.getBoundingClientRect(), shut = panels().map(r => ({ x: r.x - mb.left, y: r.y - mb.top, w: r.w, h: r.h }));
    const w = marks.clientWidth, h = marks.clientHeight;
    const right = host.classList.contains('eu-immersive') ? 34 : 140;
    for (const {pos:[,x,lift,z],b} of points) {
      u.set(x,world.relief.heightAt(x,z)+lift,z).project(world.camera);
      const a = (u.x+1)*w/2, t = (1-u.y)*h/2;
      let skip = Math.hypot(world.camera.position.x-x, world.camera.position.z-z)>1300 || Math.abs(u.z) > 1 || a < 34 || a > w - right || t < 138 || t > h - 95;
      for (let i = 0; !skip && i < taken.length; i += 2) skip = Math.abs(a-taken[i]) < 150 && Math.abs(t-taken[i+1]) < 55;
      /* A-32: nor under a panel (the city's bar, the switch, the door to the links) */
      if (!skip) { const [bw, bh] = sizeOf(b); skip = shut.some(r => a < r.x + r.w && a + bw > r.x && t < r.y + r.h && t + bh > r.y); }
      if (b.hidden !== skip) b.hidden = skip;
      if (!skip) { b.style.transform = `translate(${Math.round(a)}px,${Math.round(t)}px)`; taken.push(a,t); }
    }
  }
  return { select, project, open, close, get reading() { return mode !== undefined; } };
}
