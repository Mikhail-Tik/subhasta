import { Vector3, type Camera } from 'three';
import { sourceDrawer, streetCard } from '../../ui/street';
import { parisStreets } from '../../data/eras/europe/streets';
import { judgeHost } from '../../core/whitelist';
import { notes, sources } from './evidence';
import { maxMarkers, worldMarkers } from './markers';
import { details, views, type View } from './views';
import { controlsOf } from '../shared/keys';

interface Actions {
  go(view: View): void;
  paused: boolean;
  hour(value: number): void;
  wet(on: boolean): void;
  pause(on: boolean): void;
  sound(on: boolean): void;
}

const icons = {
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
  wet: 'M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13z M9 15q0 2 2 3',
  book: 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',
  pins: 'M4 10a8 8 0 1 1 16 0c0 5-8 12-8 12S4 15 4 10z M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0z',
  pause: 'M8 5v14M16 5v14', play: 'M7 4l12 8-12 8z',
  back: 'M20 12H4m7-7-7 7 7 7', close: 'M5 5l14 14M19 5 5 19',
};
const icon = (name: keyof typeof icons) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const toggle = (key: keyof typeof icons, title: string, on?: boolean) =>
  `<button data-act="${key}" title="${title}" aria-label="${title}" ${on === undefined ? '' : `aria-pressed="${on}"`}>${icon(key)}</button>`;
const badges = { V: 'сверено', S: 'по источнику', U: 'реконструкция' };
const labels: Record<string, string> = {
  plan: 'Восемь башен', wage: 'Каменщик · 60 су', sentry: 'Караул', horse: 'Упряжка', bread: 'Хлеб · 14½ су', guard: 'Гарнизон · 114',
  hulin: 'Улен', thuriot: 'Тюрио', water: 'Ров', artillery: 'Артиллерия',
  rose: 'Роза', cathedral: 'Западный портал', nave: 'Свет в нефе', seine: 'Сена',
  crowd: 'Число осаждавших', air: 'Дым', weather: '15,3–22,3 °C', launay: 'Лоне', desmoulins: 'Демулен',
};

export function guide(host: HTMLElement, signal: AbortSignal, actions: Actions) {
  host.insertAdjacentHTML('beforeend', `
    <div class="cg-grade"></div>
    <header>
      <a href="#ground-bastille" title="К историческому плану Парижа" aria-label="К историческому плану Парижа">${icon('back')}</a>
      <div><div class="pg-date"></div><h1></h1><div class="pg-sub"></div></div>
    </header>
    <div class="pg-tools">
      ${toggle('sound','Звук',false)}
      ${toggle('wet','Вода и мокрый камень · реконструкция',true)}
      ${toggle('pins','Метки',true)}
      <button data-act="index" aria-label="Путеводитель и источники">${icon('book')}<span>Путеводитель</span></button>
    </div>
    <div class="pg-pins"></div>
    <div class="eu-story"></div>
    <footer>
      <div class="pg-bar">
        ${toggle('pause','Пауза',actions.paused)}
        <output for="pg-day">15:30</output>
        <input id="pg-day" type="range" min="360" max="1260" step="15" value="930" aria-label="Время суток в реконструкции">

      </div>
      <nav aria-label="Ракурсы Парижа">${views.map(v => `<button data-view="${v.id}">${v.name}</button>`).join('')}</nav>
    </footer>
    <dialog aria-label="Путеводитель"><div class="pg-head">
      <button data-act="index">Путеводитель</button>${toggle('close','Закрыть')}</div>
      <article></article>
    </dialog>`);
  const get = <T extends HTMLElement = HTMLElement>(sel: string) => host.querySelector<T>(sel)!;
  const sheet = get<HTMLDialogElement>('dialog'), article = get('article'), pins = get('.pg-pins');
  let view = views[0];
  const raised = new Set(['launay', 'thuriot', 'hulin', 'desmoulins', 'sentry', 'horse', 'press', 'carrier']);
  const list = notes.map(n => {
    const b = document.createElement('button');
    b.hidden = true;
    b.dataset.note = n.id;
    b.setAttribute('aria-label', n.title);
    b.title = n.title;
    const text = document.createElement('span');
    text.textContent = labels[n.id] ?? n.title;
    b.append(text);
    pins.append(b);
    return { n, b, raised: raised.has(n.id), x: NaN, y: NaN };
  });
  function line(tag: string, copy: string, target: HTMLElement = article) {
    const el = document.createElement(tag);
    el.textContent = copy;
    target.append(el);
    return el;
  }
  function references(note: typeof notes[number], drawer: HTMLElement) {
    for (const ref of note.sourceIds) {
      const s = sources.find(x => x.id === ref)!;
      const text = s.authorOrInstitution + '. ' + s.title;
      if (s.url && judgeHost(s.url) === 'trusted') {
        const a = line('a', text + ' ↗', drawer) as HTMLAnchorElement;
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else line('p', text, drawer);
      if (s.note) line('p', s.note, drawer).className = 'pg-ref';
    }
  }
  function open(id?: string) {
    article.replaceChildren();
    const note = notes.find(n => n.id === id);
    if (note) {
      line('small', note.category);
      line('h2', note.title);
      line('strong', note.brief);
      // Keep the original annotated text, including every uncertainty, in the drawer.
      const lead = note.text.split(/ [VSU] · /)[0];
      if (lead !== note.text && !/^[VSU] · /.test(lead)) line('p', lead);
      const shot = details.find(v => v.id === note.id) ?? views.find(v => v.id === ({
        bread: 'bread', water: 'moat', rose: 'organ', sentry: 'bridge', crowd: 'square', guard: 'bridge',
      } as Record<string,string>)[note.id]) ?? views.find(v => v.pins.includes(note.id));
      if (shot && view.id !== shot.id) line('button', 'Показать · ' + shot.name).dataset.view = shot.id;
      const drawer = sourceDrawer(article);
      line('small', note.evidence + ' · ' + badges[note.evidence], drawer);
      if (lead === note.text || /^[VSU] · /.test(lead)) line('p', note.text, drawer);
      else line('p', note.text.slice(lead.length).trim(), drawer);
      references(note, drawer);
    } else {
      line('small', 'Париж · от плана к улице');
      line('h2', 'Что мы знаем');
      line('p', 'V — сверено по документу. S — сведения из публикации или косвенная оценка. U — реконструкция. Метка указывает на сюжет. Точные места людей, звуки, погода и ход дня условны.',sourceDrawer(article));
      const painting = line('a', 'Сравнить с гравюрой Приёра и Берто →') as HTMLAnchorElement;
      painting.href = '#scene-bastille-1789';
      for (const category of new Set(notes.map(n => n.category))) {
        line('h3', category);
        for (const n of notes.filter(n => n.category === category))
          line('button', n.title).dataset.note = n.id;
      }
      /* «Управление»: the keys and the gestures of this place, from the page's one table (field3d/shared/keys.ts) */
      line('h3', 'Управление');
      for (const [what, how] of controlsOf('pilot', matchMedia('(pointer: coarse)').matches)) line('p', `${what}: ${how}.`);
      line('p', 'Капля переключает влажный и сухой варианты.');
    }
    if (!sheet.open) sheet.showModal();
    article.scrollTop = 0;
    get('dialog [data-act="close"]').focus({ preventScroll: true });
  }
  const clock = get<HTMLInputElement>('#pg-day');
  clock.addEventListener('input', () => {
    const t = clock.valueAsNumber;
    const formatted = new Date(t * 60000).toISOString().slice(11, 16);
    get('output').textContent = formatted;
    clock.setAttribute('aria-valuetext', formatted);
    actions.hour(t / 60);
  }, { signal });
  const pause = get('[data-act="pause"]');
  function playing(stop: boolean) {
    pause.innerHTML = icon(stop ? 'play' : 'pause');
    pause.title = stop ? 'Продолжить' : 'Пауза';
    pause.setAttribute('aria-label', pause.title);
    pause.setAttribute('aria-pressed', String(stop));
    actions.pause(stop);
  }
  if (actions.paused) playing(true);
  host.addEventListener('click', e => {
    const target = e.target as Element;
    if (target === sheet && e.clientX < sheet.getBoundingClientRect().left) sheet.close();
    const b = target.closest('button');
    if (!b) return;
    const { act, note, view: id } = b.dataset;
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (note || act === 'index') open(note);
    if (act === 'close') sheet.close();
    if (id) {
      sheet.close();
      actions.go([...views, ...details].find(v => v.id === id)!);
    }
    if (act === 'pause') playing(on);
    if (act === 'wet') actions.wet(on);
    if (act === 'pins') pins.hidden = !on;
    if (act === 'sound') {
      try {
        if (on && pause.getAttribute('aria-pressed') === 'true') playing(false);
        actions.sound(on);
      } catch {
        b.disabled = true;
        b.title = 'Звук недоступен';
        return;
      }
    }
    if (act && ['sound', 'wet', 'pins'].includes(act)) b.setAttribute('aria-pressed', String(on));
  }, { signal });
  const markers = worldMarkers(signal);
  const pos = new Vector3(), projected = new Vector3();
  const byId = new Map(list.map(item => [item.n.id, item]));
  // Reuse the visible pins for hit testing and skip unchanged DOM transforms.
  const placed = new Array<typeof list[number]>(maxMarkers);
  function overlaps(count: number, x: number, y: number) {
    for (let i = 0; i < count; i++) {
      const other = placed[i];
      if (Math.abs(other.x - x) < 120 && Math.abs(other.y - y) < 65) return true;
    }
    return false;
  }
  return {
    attach: markers.attach,
    show(next: View) {
      markers.reset();
      view = next;
      const church = view.place === 'cathedral';
      const story = get('.eu-story');
      const page = parisStreets[view.id];
      if (page) {
        const next = views[(views.indexOf(view) + 1) % views.length];
        const source = streetCard(story, page, [
          [next.name, () => { actions.go(next); story.querySelector('summary')?.focus({preventScroll:true}); }],
          ['Путеводитель', () => open()],
        ]);
        const note = notes.find(n => n.id === page[3])!;
        line('p', 'U · Расстановка людей, погода и освещение в выбранный час условны.', source);
        line('p', note.evidence + ' · ' + note.title, source);
        references(note, source);
      } else {
        story.replaceChildren();
        const back = line('button', 'К улице', story);
        back.dataset.view = 'street';
      }
      get('.pg-date').textContent = church ? 'Париж   /   1789–1793' : 'Париж   /   14 июля 1789';
      get('h1').textContent = church ? 'Нотр-Дам' : 'Бастилия';
      get('.pg-sub').textContent = (church ? 'Остров Сите' : 'Сент-Антуан') + '   ·   1:1';
      for (const b of host.querySelectorAll<HTMLElement>('nav button')) {
        b.setAttribute('aria-current', String(b.dataset.view === view.id));
        if (b.dataset.view === view.id) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      list.forEach(({ b }) => { b.hidden = true; });
    },
    project(camera: Camera, anchors: Record<string, Vector3>, moving: boolean) {
      markers.reset();
      if (pins.hidden) return;
      const w = host.clientWidth, h = host.clientHeight;
      let count = 0;
      for (const id of view.pins) {
        const pin = byId.get(id);
        if (!pin) continue;
        const { b } = pin;
        if (moving || !anchors[id] || count >= (w < 660 ? 3 : maxMarkers)) {
          if (!b.hidden) b.hidden = true;
          continue;
        }
        pos.copy(anchors[id]);
        // Keep the hit circle clear of the face, rose glass and basket itself.
        if (pin.raised) pos.y += .62;
        if (id === 'sentry') pos.x += .75;
        if (id === 'rose') pos.x -= 6.6;
        if (id === 'bread') pos.z -= .71;
        projected.copy(pos).applyMatrix4(camera.matrixWorldInverse);
        const depth = -projected.z;
        if (depth <= 0) { if (!b.hidden) b.hidden = true; continue; }
        projected.applyMatrix4(camera.projectionMatrix);
        const x = Math.round((1 + projected.x) * w * .5), y = Math.round((1 - projected.y) * h * .5);
        const hidden = Math.abs(projected.z) > 1 || y < (x < 350 ? 153 : 110) || y > h - 125 || x < 28 || x > w - 28 ||
          overlaps(count, x, y);
        if (b.hidden !== hidden) b.hidden = hidden;
        if (hidden) continue;
        markers.add(camera, pos, depth, h);
        b.classList.toggle('pg-labelled', count < (w < 660 ? 1 : 2) && x > 89 && x < w - 89);
        if (pin.x !== x || pin.y !== y) {
          pin.x = x;
          pin.y = y;
          b.style.transform = `translate(${x}px,${y}px)`;
        }
        placed[count++] = pin;
      }
    },
  };
}
