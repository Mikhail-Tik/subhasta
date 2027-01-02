/* klass/index.ts — «8 класс»: класс, четверть, предмет, урок. Обычная страница из текста и картинок: ни WebGL, ни покадрового цикла.
   Глобус, лента и фильм отсюда не загружаются; сцена урока открывается, только когда ученик нажал «Начать», и уходит целиком (stage.ts).
   Виды по адресу: каталог, `urok-<id>`, `scena-<id>` (сцена), `delo-<код>` (сцена и задания по коду учителя), `list-<id>`, `zadaniya-<id>`, `uchitel`, `kod`, `poryadok-<правки>`. */
import './klass.css';
import { PRODUCT_NAME } from '../brand';
import { KLASS, klassAt } from '../open/places';
import { klassPath, to } from './address';
import { inside, prepCode, readNumber, readResult, resultCode, type SceneEnd, type Work, workAt } from './codes';
import { dragRows } from './drag';
import { count, esc, t } from './html';
import { byId, isLesson, LESSONS, type Lesson, type Plan, PROGRAMME, type Quarter, SUBJECTS } from './lessons';
import { arrange, type Move, moved, type Order, packMoves, unpackMoves } from './order';
import { onShelf, playable, sceneOf } from './scenes';
import { stage } from './stage';
import { load, save } from './store';

const historyCases:Readonly<Record<string,string>>={nalog:'work/france/8',verf:'work/yards/38',ekaterina:'work/coast/73'};
const historyYear='<a class="kl-year" href="#istoria"><b>История · 8 класс</b><span>Все 102 урока, мастерская и карта 1812 года →</span></a>';
const QUARTERS: readonly Quarter[] = [1, 2, 3, 4];
const ALL = 'Все';
/** Честная строка вместо сцены, которой нельзя править пальцем. */
const ON_DESK = 'Пока на компьютере';
const S = { q: 4 as Quarter, subject: ALL as string, edit: false, shared: undefined as Move[] | undefined, undo: [] as { moves: Move[]; q: Quarter }[], open: '' };

export async function klass(host: HTMLElement): Promise<void> {
  document.title = `8 класс — ${PRODUCT_NAME}`;
  document.documentElement.classList.add('kl-on');
  const saved = load();
  const page = document.createElement('div');
  page.className = 'kl';
  page.innerHTML = `<header><a class="kl-name" href="${KLASS}">${PRODUCT_NAME}</a><nav aria-label="Разделы">
    <a href="${KLASS}" data-n="home">Уроки</a><a href="${to('uchitel')}" data-n="uchitel">Учителю</a><a href="${to('kod')}" data-n="kod">Ввести код</a></nav></header><main tabindex="-1"></main>`;
  host.append(page);
  const m = page.querySelector('main')!;
  const $ = <T extends HTMLElement>(q: string): T => m.querySelector<T>(q)!;
  const on = (q: string, f: (e: HTMLElement) => void): void => { for (const e of m.querySelectorAll<HTMLElement>(q)) e.addEventListener('click', () => f(e)); };
  const enter = (q: string, f: () => void): void => $(q).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); f(); } });   // иначе тот же Enter нажмёт кнопку, на которую перешёл фокус
  const say = (q: string, text: string): void => { const e = m.querySelector<HTMLElement>(q); if (e) e.textContent = text; };
  const address = (path: string): string => location.href.split('#')[0] + to(path);
  const keep = (): void => { if (!save(saved)) say('[data-note]', 'Браузер не сохраняет данные. После закрытия вкладки они пропадут.'); };
  let leave = (): void => {};   // убрать открытую сцену

  async function copy(text: string, note: HTMLElement): Promise<void> {
    try { await navigator.clipboard.writeText(text); note.textContent = 'Скопировано.'; }
    catch { note.innerHTML = `Скопируйте сами: <input readonly value="${esc(text)}" aria-label="Текст для копирования">`; note.querySelector('input')!.select(); }
  }

  /* ── каталог ── */
  const base = PROGRAMME.map(({ id, q }) => ({ id, q }));
  const order = (): Order => arrange(base, S.shared ?? saved.moves);
  const find = (id: string): Lesson | Plan => byId(id)!;

  function home(): void {
    const { slots, hidden } = order(), edit = S.edit && !S.shared;
    const here = slots.filter((s) => s.q === S.q).map((s) => find(s.id)).filter((x) => S.subject === ALL || x.subject === S.subject);
    /* на телефоне первым стоит то, что на нём открывается */
    const ready = here.filter((x) => onShelf(x)).sort((a, b) => +playable(sceneOf(b)) - +playable(sceneOf(a))), later = here.filter((x) => !onShelf(x));
    const pills = QUARTERS.map((n) => `<button data-q="${n}" aria-pressed="${n === S.q}">${n}-я четверть</button>`).join('');
    const tabs = [ALL, ...SUBJECTS].map((s) => `<button data-s="${s}" aria-pressed="${s === S.subject}">${s}</button>`).join('');
    const cards = ready.map((x) => `<a class="kl-card" href="${to(`urok-${x.id}`)}"><img src="${x.picture}" alt="${esc(x.alt)}"><h3>${t(x.title)}</h3><p class="dim small">${x.subject}. ${t(x.you)}</p>${playable(sceneOf(x)) ? '' : `<p class="small">${ON_DESK}</p>`}</a>`).join('');
    const rowsFor = (enabled:boolean) => later.filter(x=>Boolean(historyCases[x.id])===enabled).map((x) => `<a class="kl-row" href="${to(`urok-${x.id}`)}"><span class="dim">${x.subject}</span><span>${t(x.title)}</span><span class="dim small">${historyCases[x.id]?'Открыть сюжет':x.state}</span></a>`).join('');
    const rows=rowsFor(false), now=rowsFor(true);
    const list = edit ? editor(here, hidden)
      : `${cards ? `<div class="kl-cards">${cards}</div>` : ''}${now ? `<div class="kl-plan"><h2>История</h2>${now}</div>` : ''}${rows ? `<div class="kl-plan"><h2>${cards || now ? 'Позже в этой четверти' : 'Эту четверть соберём позже'}</h2>${rows}</div>` : ''}`;
    m.innerHTML = `<div class="kl-top"><h1>8 класс</h1><div class="kl-quarters" role="group" aria-label="Четверть">${pills}</div>
      <div class="kl-line"><div class="kl-subjects" role="group" aria-label="Предмет">${tabs}</div>${S.shared ? '' : `<button class="kl-quiet" data-edit>${edit ? 'Готово' : 'Изменить порядок'}</button>`}</div>
      ${S.shared ? '<div class="kl-line"><p class="dim">Порядок вашего учителя</p><button class="kl-quiet" data-drop>Обычный порядок</button><button class="kl-quiet" data-take>Оставить у себя</button></div>' : ''}</div>
      ${!edit && (S.subject === 'История' || (S.subject===ALL&&!S.shared)) ? historyYear : ''}${list}${here.length || edit ? '' : `<p class="kl-none dim">По этому предмету в ${S.q}-й четверти уроков пока нет.</p>`}`;
    on('.kl-quarters [data-q]', (e) => { S.q = +e.dataset.q! as Quarter; S.open = ''; home(); $(`[data-q="${S.q}"]`).focus({ preventScroll: true }); });
    on('[data-s]', (e) => { S.subject = e.dataset.s!; S.open = ''; home(); $(`[data-s="${S.subject}"]`).focus({ preventScroll: true }); });
    on('[data-edit]', () => { S.edit = !S.edit; S.open = ''; home(); $('[data-edit]').focus({ preventScroll: true }); });
    on('[data-drop]', () => { S.shared = undefined; home(); });
    on('[data-take]', () => { S.undo.push({ moves: saved.moves, q: S.q }); saved.moves = S.shared!; S.shared = undefined; S.edit = true; keep(); home(); });
    if (edit) editing(here);
  }

  /* ── порядок учителя ── */
  function editor(here: readonly (Lesson | Plan)[], hidden: readonly string[]): string {
    const row = (x: Lesson | Plan): string => {
      const open = S.open === x.id;
      return `<li data-row="${x.id}"><span class="kl-grip" aria-hidden="true"></span><span class="kl-what"><b>${t(x.title)}</b><span class="dim small">${x.subject}${onShelf(x) ? '' : `. ${x.state}`}</span></span>
        <button class="kl-small" data-move="${x.id}" aria-expanded="${open}">Перенести</button>${open ? panel(x) : ''}</li>`;
    };
    return `<div class="kl-editor"><div class="kl-line"><p class="dim">Перетащите урок в списке или на другую четверть.</p><span class="kl-acts">
        <button class="kl-small" data-undo ${S.undo.length ? '' : 'disabled'}>Отменить</button>
        <button class="kl-small" data-reset ${saved.moves.length ? '' : 'disabled'}>Вернуть как в программе</button>
        <button class="kl-small" data-share ${saved.moves.length ? '' : 'disabled'}>Ссылка для класса</button></span></div>
      <p class="small dim" data-note role="status"></p><ol class="kl-list">${here.map(row).join('')}</ol>${here.length ? '' : '<p class="kl-none dim">Здесь пусто. Перетащите сюда урок из другой четверти.</p>'}
      ${hidden.length ? `<div class="kl-plan"><h2>Скрытые</h2>${hidden.map((id) => `<div class="kl-hid"><span>${t(find(id).title)}</span><button class="kl-small" data-back="${id}">Вернуть</button></div>`).join('')}</div>` : ''}</div>`;
  }
  const places = (q: Quarter, id: string): string => {
    const list = order().slots, at = list.findIndex((s) => s.id === id), there = list.filter((s) => s.q === q && s.id !== id), prev = list[at]?.q === q ? list.slice(0, at).filter((s) => s.q === q).at(-1)?.id ?? '' : there.at(-1)?.id ?? '';
    return `<option value="">Первым</option>${there.map((s) => `<option value="${s.id}" ${s.id === prev ? 'selected' : ''}>После «${t(find(s.id).title)}»</option>`).join('')}`;
  };
  const panel = (x: Lesson | Plan): string => `<div class="kl-panel"><label><span class="dim small">Четверть</span><select data-pq>${QUARTERS.map((n) => `<option value="${n}" ${n === S.q ? 'selected' : ''}>${n}-я</option>`).join('')}</select></label>
    <label class="kl-wide"><span class="dim small">Место</span><select data-pa>${places(S.q, x.id)}</select></label><button class="kl-small kl-main" data-put>Поставить</button><button class="kl-small" data-hide>Скрыть</button></div>`;

  function change(next: Move[], text: string, focus = '', q = S.q): void {
    const was = new Map([...m.querySelectorAll<HTMLElement>('[data-row]')].map((r) => [r.dataset.row, r.getBoundingClientRect().top]));
    S.undo.push({ moves: saved.moves, q: S.q });
    if (S.undo.length > 50) S.undo.shift();
    saved.moves = next;
    S.q = q;
    S.open = '';
    home();
    keep();
    if (!m.querySelector('[data-note]')?.textContent) say('[data-note]', text);
    slide(was);
    if (focus) m.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
  }
  /* соседние строки не прыгают, а подвигаются */
  function slide(was: Map<string | undefined, number>): void {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    for (const r of m.querySelectorAll<HTMLElement>('[data-row]')) {
      const y = was.get(r.dataset.row), d = y === undefined ? 0 : y - r.getBoundingClientRect().top;
      if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3,0,.2,1)' });
    }
  }
  const put = (id: string, q: Quarter, after: string | undefined): void => {
    const x = find(id), next = moved(base, saved.moves, { id, q, ...(after !== undefined && { after }) });
    if (JSON.stringify(arrange(base, next)) === JSON.stringify(order())) { S.open = ''; home(); return; }
    change(next, q === S.q ? 'Порядок изменён.' : `«${x.title}» теперь в ${q}-й четверти.`, `[data-move="${id}"]`, q);
  };
  function editing(here: readonly (Lesson | Plan)[]): void {
    dragRows($('.kl-list'), $('.kl-quarters'), (id, d) => put(id, S.q, d.after), (id, q) => { if (q !== S.q) put(id, q as Quarter, undefined); });
    on('[data-move]', (e) => { S.open = S.open === e.dataset.move ? '' : e.dataset.move!; home(); $(S.open ? '[data-pq]' : `[data-move="${e.dataset.move}"]`).focus({ preventScroll: true }); });
    on('[data-undo]', () => { const was = S.undo.pop()!; saved.moves = was.moves; S.q = was.q; S.open = ''; home(); keep(); say('[data-note]', 'Отменено.'); });
    on('[data-reset]', () => change([], 'Порядок снова как в программе.', '[data-undo]'));
    on('[data-share]', () => void copy(address(`poryadok-${packMoves(saved.moves)}`), $('[data-note]')));
    on('[data-back]', (e) => {
      const id = e.dataset.back!, next = saved.moves.filter((v) => !(v.id === id && v.hide)), q = arrange(base, next).slots.find((v) => v.id === id)!.q;
      change(next, `«${find(id).title}» снова в ${q}-й четверти.`, `[data-move="${id}"]`, q);
    });
    const x = here.find((l) => l.id === S.open);
    if (!x) return;
    const q = $<HTMLSelectElement>('[data-pq]'), a = $<HTMLSelectElement>('[data-pa]');
    q.addEventListener('change', () => { a.innerHTML = places(+q.value as Quarter, x.id); });
    on('[data-put]', () => put(x.id, +q.value as Quarter, a.value));
    on('[data-hide]', () => change(moved(base, saved.moves, { id: x.id, hide: true }), `«${x.title}» скрыт из каталога.`, '[data-undo]'));
  }

  /* ── урок ── */
  const back = (q: Quarter): string => `<a class="kl-back" href="${KLASS}">← 8 класс, ${q}-я четверть</a>`;
  function lesson(x: Lesson | Plan): void {
    S.q = order().slots.find((s) => s.id === x.id)?.q ?? x.q;
    if (!isLesson(x) && historyCases[x.id]) {
      m.innerHTML = `${back(S.q)}<div class="kl-stack"><p class="dim">История</p><h1>${t(x.title)}</h1>
      <p class="kl-lead">${t(x.goal)}</p><a class="kl-btn kl-main" href="#istoria/${historyCases[x.id]}">Начать</a>${historyYear}</div>`;
      return;
    }
    if (!isLesson(x)) {
      m.innerHTML = `${back(S.q)}<div class="kl-stack"><p class="dim">${x.subject}</p><h1>${t(x.title)}</h1><p class="kl-lead">${t(x.goal)}</p><p class="dim">${x.state}. Задать этот урок пока нельзя.</p></div>`;
      return;
    }
    const facts: [string, string][] = [['Одна мысль', x.goal], ['После урока ученик умеет', x.can], ['Место в программе', x.place],
      ['Сколько идёт', `Сцена ${x.minutes}. Потом, по желанию, ${count(x.tasks.length, 'задание', 'задания', 'заданий')}`], ['Состояние сегодня', x.state]];
    const scene = sceneOf(x), hero = `<img class="kl-hero" src="${x.picture}" alt="${esc(x.alt)}">`, live = playable(scene);
    m.innerHTML = `${back(S.q)}${live ? `<a href="${to(`scena-${x.id}`)}" tabindex="-1" aria-hidden="true">${hero}</a>` : hero}<div class="kl-two"><div class="kl-stack"><p class="dim">${x.subject}</p><h1>${t(x.title)}</h1><p class="kl-lead">${t(x.you)}</p>
      ${live ? '' : `<p>${scene ? ON_DESK : x.state}</p>`}<div class="kl-acts">${live ? `<a class="kl-btn kl-main" href="${to(`scena-${x.id}`)}">Начать</a>` : ''}<button data-give>Задать классу</button>${x.paper ? `<a class="kl-btn" href="${to(`list-${x.id}`)}">Лист учителя</a>` : ''}</div><div data-given></div>${x.id==='gonets'?'<a class="kl-year" href="#istoria/94">Карта, донесение и газета →</a>':''}</div>
      <dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></div>`;
    on('[data-give]', () => give($('[data-given]'), x.code, `Урок «${x.title}»`));
  }
  function give(at: HTMLElement, code: string, what: string): void {
    if (!saved.given.includes(code)) saved.given.unshift(code);
    at.innerHTML = `<div class="kl-box"><p>Напишите код на доске</p><div class="kl-code">${code}</div><div class="kl-acts"><button data-copy>Скопировать для чата класса</button><a class="kl-btn" href="${to(`delo-${code}`)}">Посмотреть глазами ученика</a></div>
      <p class="small dim" data-note role="status">Ученику не нужен вход, имя никто не спрашивает.</p></div>`;
    at.querySelector('[data-copy]')!.addEventListener('click', () => void copy(`${what}. Код ${code}: ${address(`delo-${code}`)}`, at.querySelector('[data-note]')!));
    save(saved);
    at.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ── ученик: сцена, задания, код ── */
  const RUN = 'cg-8-klass-delo';
  const recall = (code: string, n: number): { i: number; bits: number } | undefined => {
    try { const x = JSON.parse(sessionStorage.getItem(RUN) ?? '') as { code: string; i: number; bits: number }; return x.code === code && Number.isInteger(x.i) && x.i >= 0 && x.i < n && Number.isInteger(x.bits) ? x : undefined; } catch { return undefined; }
  };
  const remember = (x?: { code: string; i: number; bits: number }): void => { try { if (x) sessionStorage.setItem(RUN, JSON.stringify(x)); else sessionStorage.removeItem(RUN); } catch { /* вкладка не хранит: начнём сначала */ } };

  /** `code` — работу дал учитель: после сцены идут задания. Без кода задания по желанию. */
  function play(w: Work, code: boolean): void {
    const x = w.lesson, scene = x && sceneOf(x), n = w.tasks.length, was = code ? recall(w.code, n) : undefined;
    const up = x ? `<a class="kl-back" href="${to(`urok-${x.id}`)}">← ${t(x.title)}</a>` : '';
    let i = was?.i ?? 0, bits = was?.bits ?? 0, end: SceneEnd | undefined;
    const intro = (): void => {
      m.innerHTML = `<div class="kl-stack"><h1>${t(w.title)}</h1><p class="kl-lead">${t(x ? x.you : 'Задания по пройденным урокам, без новых тем.')}</p>
        ${x ? `<p>${scene ? 'Сцена пока на компьютере, здесь задания.' : 'Сцены ещё нет, здесь задания.'}</p>` : ''}<button class="kl-main" data-go>${x ? 'К заданиям' : 'Начать'}</button></div>`;
      on('[data-go]', step);
    };
    const show = (): void => {
      const tasks = (r?: SceneEnd): void => { end = r; step(); }, home = (): void => { location.hash = to(`urok-${x!.id}`); };
      m.innerHTML = '';
      leave = stage(x!, scene!, code ? tasks : home, code ? [{ label: 'К заданиям', go: tasks }] : [{ label: 'К заданиям', go: tasks }, { label: 'Закрыть урок', go: home }]);
    };
    const step = (): void => {
      if (i >= n) { finish(); return; }
      if (code) remember({ code: w.code, i, bits });
      const { task, from } = w.tasks[i]!, echo = i === 0 && end && from.echo?.(end.data);
      let tries = 0, pick = -1;
      const note = from.note && (i === 0 || w.tasks[i - 1]!.from !== from) ? from.note : '';
      m.innerHTML = `${up}<div class="kl-stack kl-task">${echo ? `<p class="kl-lead">${t(echo)}</p>` : ''}<p class="dim">${x ? '' : `${t(from.title)}. `}Задание ${i + 1} из ${n}</p><h2>${t(task.q)}</h2>${note ? `<p class="dim small">${t(note)}</p>` : ''}
        ${task.o ? `<div class="kl-opt" role="group" aria-label="Ответы">${task.o.map((o, k) => `<button data-o="${k}" aria-pressed="false">${t(o)}</button>`).join('')}</div>`
        : '<label class="kl-num"><span class="dim small">Твой ответ, число</span><input data-a inputmode="decimal" autocomplete="off" maxlength="12"></label>'}
        <button class="kl-main" data-check>Проверить</button><div data-say role="status"></div><div data-next></div></div>`;
      const line = (cls: string, text: string): void => { $('[data-say]').innerHTML = `<p class="${cls}">${t(text)}</p>`; };
      on('[data-o]', (e) => {
        if ($<HTMLButtonElement>('[data-check]').hidden) return;
        pick = +e.dataset.o!;
        for (const b of m.querySelectorAll('[data-o]')) b.setAttribute('aria-pressed', String(b === e));
      });
      const check = (): void => {
        if ($('[data-check]').hidden) return;
        const v = task.a && readNumber($<HTMLInputElement>('[data-a]').value);
        if (task.o ? pick < 0 : v === undefined) { line('', task.o ? 'Сначала выбери ответ.' : 'Впиши число.'); return; }
        const ok = task.o ? pick === task.r : inside(v!, task.a!);
        if (!ok && !tries++) { line('kl-bad', `Пока нет. ${task.hint} Попробуй ещё раз.`); m.querySelector<HTMLInputElement>('[data-a]')?.select(); return; }
        if (ok) bits += 2 ** i;
        $('[data-check]').hidden = true;
        const input = m.querySelector<HTMLInputElement>('[data-a]');
        if (input) input.readOnly = true;
        if (task.o) m.querySelector(`[data-o="${task.r}"]`)!.setAttribute('data-right', '');
        line(ok ? 'kl-good' : '', `${ok ? 'Верно.' : task.o ? 'Верный ответ отмечен.' : 'Не так.'} ${task.why}`);
        i++;
        if (code) remember({ code: w.code, i, bits });
        $('[data-next]').innerHTML = `<button class="kl-main">${i < n ? 'Дальше' : 'Закончить'}</button>`;
        const next = $('[data-next] button');
        next.addEventListener('click', step);
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      on('[data-check]', check);
      if (task.a) enter('[data-a]', check);
      m.querySelector<HTMLElement>('[data-a]')?.focus({ preventScroll: true });
      scrollTo(0, 0);
    };
    const finish = (): void => {
      const code = resultCode(w.code, bits), right = w.tasks.filter((_, k) => Math.floor(bits / 2 ** k) % 2).length;
      if (code) remember();
      m.innerHTML = `${up}<div class="kl-stack"><h1>Готово</h1><p class="kl-lead">Верно ${right} из ${n}.</p><div class="kl-box"><p>Отдай этот код учителю</p><div class="kl-code kl-long">${code}</div>
        <div class="kl-acts"><button data-copy>Скопировать</button></div><p class="small dim" data-note role="status">В нём только ответы, без имени.</p></div><button data-again>Пройти ещё раз</button></div>`;
      on('[data-copy]', () => void copy(code, $('[data-note]')));
      on('[data-again]', () => { i = bits = 0; end = undefined; begin(); });
      scrollTo(0, 0);
    };
    const begin = (): void => { if (playable(scene)) show(); else intro(); };
    if (was) step(); else begin();
  }

  /* ── ввести код ── */
  function door(): void {
    m.innerHTML = `<div class="kl-stack"><h1>Код урока</h1><p class="dim">Его написал учитель.</p><div class="kl-ask"><label><span class="dim small">Четыре цифры</span><input data-a class="kl-big" inputmode="numeric" autocomplete="off" maxlength="4"></label><button class="kl-main" data-go>Открыть</button></div><p data-say role="status"></p></div>`;
    const go = (): void => { const v = $<HTMLInputElement>('[data-a]').value.trim(); if (workAt(v)) location.hash = to(`delo-${v}`); else say('[data-say]', 'Такого урока нет. Проверь цифры на доске.'); };
    on('[data-go]', go);
    enter('[data-a]', go);
    $('[data-a]').focus({ preventScroll: true });
  }

  /* ── учитель ── */
  function teacher(note = '', prep: readonly string[] = []): void {
    const block = (code: string): string => {
      const w = workAt(code)!, r = saved.res[code] ?? [];
      const bars = w.tasks.map(({ task }, k) => { const ok = r.filter((b) => Math.floor(b / 2 ** k) % 2).length; return `<div class="kl-q"><p class="small">${t(task.q)}</p><div class="kl-bar"><i style="width:${(ok / r.length) * 100}%"></i></div><p class="small dim">Верно ${ok} из ${r.length}</p></div>`; }).join('');
      return `<article class="kl-two kl-given"><div class="kl-stack"><h2>${t(w.title)}</h2><p class="dim">${w.lesson ? `${w.lesson.subject}, код урока` : `${count(w.tasks.length, 'задание', 'задания', 'заданий')}, код`} ${code}</p>${r.length ? bars : '<p>Кодов пока нет.</p>'}</div>
        <div class="kl-stack">${r.length ? `<div><div class="kl-count">${r.length}</div><p class="dim">${r.length === 1 ? 'ученик дошёл' : 'дошли'} до конца</p></div>` : ''}<div class="kl-acts">${w.lesson ? `<a class="kl-btn" href="${to(`urok-${w.lesson.id}`)}">Открыть урок</a>` : `<a class="kl-btn" href="${to(`delo-${code}`)}">Открыть задание</a>`}
        ${r.length ? `<button data-pop="${code}">Убрать последний код</button>` : `<button data-off="${code}">Убрать из списка</button>`}</div></div></article>`;
    };
    const ticks = LESSONS.map((x) => `<label class="kl-tick"><input type="checkbox" value="${x.id}" ${prep.includes(x.id) ? 'checked' : ''}><span>${t(x.title)} <span class="dim small">${x.subject}</span></span></label>`).join('');
    m.innerHTML = `<section><h1>Учителю</h1><a class="kl-year" href="#istoria/teacher"><b>История</b><span>Планы занятий и листы для класса →</span></a><p class="dim kl-under">Имён здесь нет, они остаются в вашем журнале. Всё хранится только в этом браузере.</p>
      <div class="kl-box"><h3>Коды учеников</h3><div class="kl-ask"><label><span class="dim small">Один или сразу несколько</span><input data-a autocomplete="off" placeholder="${resultCode(LESSONS[0]!.code, 31)}"></label><button class="kl-main" data-add>Добавить</button></div><p class="small" data-note role="status">${esc(note)}</p></div>
      ${saved.given.length ? saved.given.map(block).join('') : `<p class="kl-none">Пока ничего не задано. <a href="${KLASS}">Выбрать урок</a></p>`}</section>
      <section><h2>Подготовка к контрольной</h2><p class="dim kl-under">Отметьте пройденные уроки. Из их заданий соберётся одно.</p><div>${ticks}</div><button class="kl-main" data-make>Собрать задание</button><p class="small" data-say role="status"></p><div data-prep></div></section>`;
    const again = (text: string): void => { const y = scrollY; keep(); teacher(text, checked()); scrollTo(0, y); };
    const checked = (): string[] => [...m.querySelectorAll<HTMLInputElement>('.kl-tick input:checked')].map((e) => e.value);
    const add = (): void => {
      const parts = $<HTMLInputElement>('[data-a]').value.replace(/\s*[-–—‑]\s*/g, '-').split(/[\s,;]+/).filter(Boolean), bad: string[] = [];
      let good = 0;
      for (const p of parts) {
        const r = readResult(p);
        if (!r) { bad.push(p); continue; }
        (saved.res[r.work.code] ??= []).push(r.bits);
        if (!saved.given.includes(r.work.code)) saved.given.unshift(r.work.code);
        good++;
      }
      if (!parts.length) { say('[data-note]', `Код из конца урока выглядит так: ${resultCode(LESSONS[0]!.code, 31)}.`); return; }
      again([good ? `Добавлено: ${good}.` : '', bad.length ? `Не подошли: ${bad.join(', ')}. Проверьте цифры.` : ''].filter(Boolean).join(' '));
      $('[data-a]').focus({ preventScroll: true });
    };
    on('[data-add]', add);
    enter('[data-a]', add);
    on('[data-pop]', (e) => { saved.res[e.dataset.pop!]!.pop(); again('Последний код убран.'); });
    on('[data-off]', (e) => { saved.given = saved.given.filter((c) => c !== e.dataset.off); again(''); });
    on('[data-make]', () => {
      const list = checked().map(byId).filter((x): x is Lesson => !!x && isLesson(x));
      if (!list.length) { say('[data-say]', 'Отметьте хотя бы один урок.'); $('[data-prep]').innerHTML = ''; return; }
      say('[data-say]', '');
      give($('[data-prep]'), prepCode(list), 'Подготовка к контрольной');
    });
  }

  /* ── лист учителя и листок ученику, оба для печати ── */
  function sheet(x: Lesson, paper: NonNullable<Lesson['paper']>, pupil: boolean): void {
    const s = paper.sheet, right = (k: number): string => { const a = x.tasks[k]!; return a.o ? a.o[a.r!]! : a.a![0] === a.a![1] ? String(a.a![0]) : `${a.a![0]}–${a.a![1]}`; };
    const tasks = x.tasks.map((a, k) => `<li><p>${t(a.q)}</p>${a.o ? `<p class="${pupil ? '' : 'dim small'}">${a.o.map((o, j) => `${'АБВГ'[j]}) ${t(o)}`).join('; ')}</p>` : ''}${pupil ? '<p class="kl-write"></p>' : `<p class="small"><b>${t(right(k))}.</b> ${t(a.why)}</p>`}</li>`).join('');
    const control = paper.control.map((c) => `<li><p>${pupil ? '' : `<b>${t(c.title)}.</b> `}${t(c.q)}</p>${c.parts.length ? `<ol>${c.parts.map((p) => `<li>${t(p)}</li>`).join('')}</ol>` : ''}${pupil ? '<p class="kl-write"></p>' : `<p class="small"><b>Ответ:</b> ${t(c.answer)} ${t(c.score)}</p>`}</li>`).join('');
    const part = (h: string, body: string): string => `<section><h2>${h}</h2>${body}</section>`;
    const head = `<a class="kl-back" href="${to(`urok-${x.id}`)}">← ${t(x.title)}</a><div class="kl-line"><h1>${t(x.title)}</h1><span class="kl-acts kl-noprint"><button data-print>Распечатать</button><a class="kl-btn" href="${to(pupil ? `list-${x.id}` : `zadaniya-${x.id}`)}">${pupil ? 'Лист учителя' : 'Листок ученику'}</a></span></div>`;
    m.innerHTML = `<div class="kl-sheet">${head}${pupil
      ? `${x.note ? `<p class="dim">${t(x.note)}</p>` : ''}${part('Задания', `<ol>${tasks}</ol>`)}${part('Контрольная', `<ol>${control}</ol>`)}`
      : `<p class="kl-lead">${t(s.aim)}</p>${part('40 минут', `<table>${s.plan.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${t(b)}</td></tr>`).join('')}</table>`)}
        ${part('Обсудить', `<ol>${s.talk.map((q) => `<li>${t(q)}</li>`).join('')}</ol>`)}
        ${part('Частая ошибка', `<p>${t(s.mistake)}</p><p>${t(s.fix)}</p>${s.never ? `<p><b>Не говорить:</b> ${t(s.never)}</p>` : ''}`)}
        ${part('Задания и ответы', `${x.note ? `<p class="dim small">${t(x.note)}</p>` : ''}<ol>${tasks}</ol>`)}${part('Для контрольной', `<ol>${control}</ol>`)}
        ${part('Если нет интернета', `<p>${t(s.offline)}</p>`)}${part('Где это сегодня', `<p>${t(s.today)}</p>`)}${part('Что известно, а что наша догадка', `<p>${t(s.honest)}</p><p>${t(s.guess)}</p>`)}
        ${part('Источники', `<ul class="small">${s.sources.map((q) => `<li>${t(q)}</li>`).join('')}</ul>`)}`}</div>`;
    on('[data-print]', () => print());
  }

  /* ── адрес ── */
  function route(): void {
    leave();
    if (!klassAt(location.hash)) { location.reload(); return; }
    const p = klassPath(location.hash), k = p.indexOf('-'), kind = k < 0 ? p : p.slice(0, k), rest = k < 0 ? '' : p.slice(k + 1);
    const x = byId(rest), w = kind === 'delo' ? workAt(rest) : undefined;
    let tab = 'home';
    if (kind === 'urok' && x) lesson(x);
    else if (w) { tab = 'kod'; play(w, true); }
    else if (kind === 'scena' && x && onShelf(x) && playable(sceneOf(x))) play(workAt(x.code)!, false);
    else if (kind === 'scena' && x) { history.replaceState(null, '', to(`urok-${x.id}`)); lesson(x); }
    else if (kind === 'list' && x && isLesson(x) && x.paper) sheet(x, x.paper, false);
    else if (kind === 'zadaniya' && x && isLesson(x) && x.paper) sheet(x, x.paper, true);
    else if (p === 'uchitel') { tab = 'uchitel'; teacher(); }
    else if (p === 'kod') { tab = 'kod'; door(); }
    else {
      if (kind === 'poryadok') {
        const moves = unpackMoves(rest);
        S.shared = moves.length && JSON.stringify(moves) !== JSON.stringify(saved.moves) ? moves : undefined;
      }
      home();
    }
    for (const a of page.querySelectorAll<HTMLElement>('nav a')) if (a.dataset.n === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    scrollTo(0, 0);
  }
  addEventListener('hashchange', () => { route(); if (!m.contains(document.activeElement)) m.focus({ preventScroll: true }); });
  route();
}
