/* setka/index.ts — «Сетка»: таблица элементов как вход в химию и дороги от вещи к вещи через все предметы.
   Картина ящика нарисована один раз (tools/setka/case.py) тёмной и зажжённой; страница только открывает зажжённую под нужными клетками.
   Ни WebGL, ни покадрового цикла: двигаются слои, неподвижная страница не рисует ничего.
   Виды: таблица → семья → вещь → сцена. Куда бы ни ушёл, «назад» возвращает туда, откуда пришёл, и кнопка браузера тоже. */
import './setka.css';
import '../ui/styles/fonts.css';
import { card } from '../znat/card';
import { kaliy } from '../znat/kaliy';
import { litiy } from '../znat/litiy';
import { natriy } from '../znat/natriy';
import type { Thing } from '../znat/thing';
import { nb } from '../klass/html';
import { CELLS, type Cell, cellBy, kin, nearest, outer } from './table';
import { allRoads, groupOf, isGroup, members, MOST, NET, node, type Node, nodeOf, type Road, roads, sourcesOf, TABLE } from './net';
import { TRENDS } from './trend';
import { door, DOORS } from './door';
import { lowBy, TIER } from './yarus';
import seats from './case.json';
import lDark from './plates/l-dark.webp';
import lLit from './plates/l-lit.webp';
import pDark from './plates/p-dark.webp';
import pLit from './plates/p-lit.webp';
import tray from './plates/tray.webp';

const CARDS: Readonly<Record<string, Thing>> = { natriy, litij: litiy, kalij: kaliy };
const PLATES = { l: { ...seats.l, dark: lDark, lit: lLit }, p: { ...seats.p, dark: pDark, lit: pLit } };
type View = { at: 'table'; sign?: string } | { at: 'family'; id: string; own?: string } | { at: 'thing'; id: string } | { at: 'tier'; own?: string };
type Box = { x: number; y: number; w: number };

const ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const SIGNS: Readonly<Record<string, string>> = {
  человек: '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20.5c.5-4.600 3.400-6.800 7.200-6.800s6.700 2.200 7.200 6.800"/>',
  закон: '<path d="M5 19c3-13 5-13 7-6.500S17 19 19 5"/><path d="M4 21.500h16" opacity=".5"/>',
  место: '<path d="M12 21s-6.500-6.300-6.500-11.200a6.500 6.500 0 0 1 13 0C18.500 14.700 12 21 12 21z"/><circle cx="12" cy="9.800" r="2.200"/>',
  тема: '<path d="M5 4.500h10.500A3.500 3.500 0 0 1 19 8v11.500H8.500A3.500 3.500 0 0 1 5 16z"/><path d="M9 9h6M9 12.500h6" opacity=".6"/>',
  вещь: '<path d="M12 3.500 19.500 8v8L12 20.500 4.500 16V8z"/><path d="M4.500 8 12 12.300 19.500 8M12 12.300v8.200" opacity=".6"/>',
};
/** клетка: дерево, латунь, знак. Одна на все виды, поэтому может лететь из вида в вид */
const brass = (c: { sign: string; number: number }): string => `<i>${c.number}</i><b>${c.sign}</b>`;
const tile = (n: Node, mass = ''): string => `<span class="st-tile" data-tile="${n.id}">${n.cell ? `${brass(n.cell)}${mass && `<small>${mass}</small>`}` : isGroup(n) ? `<b class="st-roman">${n.group?.split(' ')[0] ?? 'd'}</b>` : `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[n.kind]}</svg>`}</span>`;
/** слоёв столько, какой период; на последнем столько точек, какая группа. Круги в одном масштабе: ниже в столбце атом больше */
function shells(c: Cell): string {
  const r = (i: number): number => 5 + i * 5.6, last = r(c.period), n = outer(c);
  return `<svg class="st-atom" viewBox="-50 -50 100 100" aria-hidden="true"><circle class="core" r="3.400"/>${Array.from({ length: c.period }, (_, i) => `<circle class="ring${i + 1 === c.period ? ' out' : ''}" r="${r(i + 1).toFixed(1)}"/>`).join('')}${Array.from({ length: n }, (_, k) => { const a = -Math.PI / 4 + (k * 2 * Math.PI) / n; return `<circle class="dot" cx="${(last * Math.cos(a)).toFixed(1)}" cy="${(last * Math.sin(a)).toFixed(1)}" r="4"/>`; }).join('')}</svg>`;
}
const calm = (): boolean => matchMedia('(prefers-reduced-motion:reduce)').matches;
const EASE = 'cubic-bezier(.3,.05,.15,1)';

export async function setka(host: HTMLElement): Promise<void> {
  const root = document.createElement('section'); root.className = 'st'; root.setAttribute('aria-label', 'Сетка: химия, 8 класс');
  root.innerHTML = `<div class="st-room"><img class="st-dark" alt="" decoding="async"><div class="st-glow"></div><div class="st-field" role="application" tabindex="0" aria-label="Периодическая система элементов. Стрелки ведут по клеткам, Enter открывает."></div><button class="st-low" data-tier aria-label="Нижний ярус: лантаноиды и актиноиды"></button></div>
    <div class="st-dusk"></div><h1 class="st-hid">Периодическая система элементов</h1>
    <div class="st-say" aria-live="polite"></div><div class="st-page" hidden></div>
    <button class="st-back" hidden>${BACK}<span></span></button>`;
  host.append(root);
  const $ = <E extends HTMLElement = HTMLElement>(s: string): E => root.querySelector<E>(s)!;
  const room = $('.st-room'), dark = $<HTMLImageElement>('.st-dark'), glow = $('.st-glow'), field = $('.st-field'), say = $('.st-say'), page = $('.st-page'), back = $<HTMLButtonElement>('.st-back'), low = $('.st-low');
  const facts = card(root);

  /* ── место ящика на экране ── */
  let way: 'l' | 'p' = 'l', size = { w: 1, h: 1, x: 0, y: 0 };
  const lits = new Map<string, HTMLElement>();
  function lay(): void {
    const W = root.clientWidth, H = root.clientHeight; way = W < H ? 'p' : 'l'; root.dataset.way = way;
    const s = PLATES[way], [x0, y0, x1, y1] = s.case as [number, number, number, number], ratio = s.aspect;
    let h: number, x: number, y: number;
    if (way === 'p') {
      const top = Math.max(150, H * .2), em = parseFloat(getComputedStyle(root).fontSize), foot = em * 14.2;
      const w = Math.min(W * .965 / (x1 - x0), (H - top - foot) / (y1 - y0) * ratio); h = w / ratio;
      x = W / 2 - (x0 + x1) / 2 * w; y = top + (H - top - foot - (y1 - y0) * h) / 2 - y0 * h;
      /* нижний ярус не заходит под слова */
      y -= Math.max(0, y + s.low * h - (H - em * 14.5)); if (y > 0) y = 0;
    } else { h = Math.min(Math.max(H, W / ratio), H * 1.25, H * .97 / (s.low - y0)); x = W / 2 - h * ratio / 2; y = Math.min((H - h) * .5, H * .985 - s.low * h); }
    root.classList.toggle('is-wide', h * ratio < W - 1); root.style.setProperty('--edge', `${x + x1 * h * ratio}px`);
    size = { w: h * ratio, h, x, y };
    for (const [k, v] of Object.entries({ left: x, top: y, width: size.w, height: h })) room.style.setProperty(k, `${v}px`);
    if (dark.dataset.way !== way) { dark.dataset.way = way; dark.src = s.dark; root.style.setProperty('--lit', `url("${s.lit}")`); root.dataset.way = way; }
    /* зажжённая картина покрывает только ящик */
    glow.style.cssText = `left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%`;
    const fw = s.dx * 10, fh = s.dy * 11; field.style.cssText = `left:${(s.x - s.dx / 2) * 100}%;top:${(s.y - s.dy / 2) * 100}%;width:${fw * 100}%;height:${fh * 100}%`;
    /* нижний ярус тоньше пальца: касание берёт и рейку над ним */
    low.style.cssText = `left:${x0 * 100}%;width:${(x1 - x0) * 100}%;top:${s.low * 100}%;height:${(s.low - y1) * 100}%`;
    for (const c of CELLS) {
      let e = lits.get(c.sign); if (!e) { e = document.createElement('i'); lits.set(c.sign, e); glow.append(e); }
      const cw = s.dx / (x1 - x0), ch = s.dy / (y1 - y0), l = (s.x - s.dx / 2 - x0) / (x1 - x0) + c.col * cw, t = (s.y - s.dy / 2 - y0) / (y1 - y0) + c.row * ch;
      e.style.cssText = `left:${l * 100}%;top:${t * 100}%;width:${cw * 100}%;height:${ch * 100}%;background-size:${100 / cw}% ${100 / ch}%;background-position:${l / (1 - cw) * 100}% ${t / (1 - ch) * 100}%`;
      e.classList.toggle('is-live', live(c.sign));
    }
  }
  const live = (sign: string): boolean => { const n = nodeOf(sign); return !!n?.scene && !n.budet && n.scene in DOORS; };
  /** где клетка стоит сейчас на экране, вместе со сдвигом комнаты */
  const spot = (c: Cell): Box => { const r = lits.get(c.sign)!.getBoundingClientRect(), k = seats[way].side; return { x: r.left + r.width * (1 - k) / 2, y: r.top + r.height * (1 - k) / 2, w: r.width * k }; };

  /** где она будет стоять, когда комната вернётся на место: посреди переезда её нынешнее место неверно */
  const nest = (c: Cell): Box => { const s = PLATES[way], k = s.side, w = s.dx * size.w; return { x: size.x + (s.x + (c.col - .5) * s.dx) * size.w + w * (1 - k) / 2, y: size.y + (s.y + (c.row - .5) * s.dy) * size.h + w * (1 - k) / 2, w: w * k }; };

  /* ── таблица ── */
  let told = '';
  function light(sign: string | undefined): void {
    const c = sign ? cellBy(sign) : undefined, on = new Set(c ? kin(c).map((x) => x.sign) : []);
    root.classList.toggle('has-family', on.size > 0);
    for (const [s, e] of lits) { e.classList.toggle('is-on', on.has(s)); e.classList.toggle('is-own', s === sign); }
    if (!c) { if (told !== '-') { told = '-'; say.innerHTML = `<p class="st-call">${nb('Проведи по таблице: вспыхнет вся семья.')}</p><p>${nb('Ярче всех литий, натрий, калий и галлий: за ними уже стоит опыт.')}</p>`; } return; }
    if (told === c.sign) return; told = c.sign;
    const t = TIER.find((x) => x.after === c.sign); if (t) { say.innerHTML = `<h2>${c.name}</h2><p>${nb(`За ним в ряду ещё четырнадцать: ${t.kin}. Они лежат в нижнем ярусе.`)}</p><div class="st-go"><button class="st-main" data-tier>Нижний ярус${ON}</button></div>`; return; }
    const n = nodeOf(c.sign), g = (n && groupOf(n)) ?? (c.main ? node(`gr${c.group}`) : node('grb'));
    say.innerHTML = `<h2>${n && !groupOf(n) ? n.name : g?.name ?? c.name}</h2><p>${nb((n && !groupOf(n) ? n.one : g?.one) ?? '')}</p>
      <div class="st-go">${n ? `<button class="st-main" data-thing="${n.id}">${n.name}${ON}</button>` : `<span class="st-only">${c.name}, № ${c.number}</span>`}${g && members(g).length && (!n || groupOf(n)) ? `<button class="st-soft" data-family="${g.id}">${c.main ? 'Вся семья' : 'Побочные'}</button>` : ''}</div>`;
  }

  /* ── страницы ── */
  const sources = (src: string, also: readonly { name: string; url?: string }[] = []): string => `<details class="st-src"><summary>Откуда это</summary>${[...sourcesOf(src), ...also].map((s) => (s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>` : `<span>${s.name}</span>`)).join('')}</details>`;
  function family(g: Node, own?: string): string {
    const t = TRENDS[g.id], list = members(g);
    return `<div class="st-head"><h2 tabindex="-1">${g.name}</h2><p>${nb(g.one)}</p></div>
      <ol class="st-kin">${list.map((n) => { const r = t?.rows[n.id], c = cellBy(n.cell!.sign)!; return `<li><button data-thing="${n.id}" class="${n.id === own ? 'is-own' : ''}">${tile(n)}<span class="st-word"><b>${n.name}</b><em>${nb(r?.say ?? n.one)}</em></span>${r?.t ? `<span class="st-num">${r.t}<u>°C</u></span>` : ''}${c.main ? shells(c) : ''}</button></li>`; }).join('')}</ol>
      <p class="st-down">${t ? `${nb(t.down)}. <span>Число: ${t.what ?? 'когда плавится'}.</span>` : ''}</p>${sources(t?.src ?? g.src, t?.also)}`;
  }
  function thing(n: Node): string {
    const d = n.scene && !n.budet ? DOORS[n.scene] : undefined, c = CARDS[n.id], ways = roads(n);
    return `${d ? `<button class="st-door" data-scene="${n.scene}" aria-label="${d.go}"><img src="${d.picture}" alt="" style="object-position:${d.focus}"></button>` : ''}
      <div class="st-who">${tile(n, c?.cell?.mass)}<div><h2 tabindex="-1">${n.name}</h2><p class="st-kind">${n.subject}${n.cell ? `, ${c?.kind.split(',')[0]!.toLowerCase() ?? groupOf(n)?.name.toLowerCase() ?? 'элемент'}` : n.kind === 'человек' ? '' : `, ${n.kind}`}</p></div></div>
      <p class="st-one">${nb(n.one)}</p>
      <div class="st-go">${d ? `<button class="st-main" data-scene="${n.scene}">${d.go}${ON}</button>` : n.budet ? '<span class="st-only">Опыт скоро</span>' : ''}${c ? `<button class="st-soft" data-card="${n.id}">Нужно знать</button>` : ''}</div>
      <h3>С чем связано</h3><ul class="st-roads">${ways.map(road(n)).join('')}</ul>${allRoads(n).length > ways.length ? `<button class="st-rest" data-rest="${n.id}">Ещё связи</button>` : ''}${sources(n.src)}`;
  }
  /* нижний ярус: два выдвинутых ящика по семь клеток в ряд, под ними строка о той, что под рукой */
  const told2 = (sign?: string): string => { const c = lowBy(sign); return c ? `<h3>${c.name}, № ${c.number}</h3><p>${nb(c.one[0]!.toUpperCase() + c.one.slice(1))}</p>${c.to ? `<button class="st-soft" data-thing="${c.to}">${node(c.to)!.name}</button>` : ''}` : `<p class="st-dim">${nb('Тронь любую: расскажет о себе.')}</p>`; };
  const tier = (own?: string): string => `<div class="st-head"><h2 tabindex="-1">Лантаноиды и актиноиды</h2><p>${nb('Продолжают ряд после лантана и после актиния. По четырнадцать на одну клетку, вот им и отдали нижний ярус.')}</p></div>
      ${TIER.map((t) => `<h3>${t.title}, с ${t.cells[0]!.number} по ${t.cells.at(-1)!.number}</h3><div class="st-tray"><img src="${tray}" alt=""><div>${t.cells.map((c) => `<button data-low="${c.sign}" aria-label="${c.name}, ${c.number}" aria-pressed="${c.sign === own}"><span class="st-tile">${brass(c)}</span></button>`).join('')}</div></div>`).join('')}
      <div class="st-told" aria-live="polite">${told2(own)}</div>${sources('rsc')}`;
  function touch(sign: string): void {
    const v = now(); if (v.at !== 'tier' || v.own === sign) return; v.own = sign;
    for (const b of page.querySelectorAll<HTMLElement>('[data-low]')) b.setAttribute('aria-pressed', String(b.dataset.low === sign));
    const t = page.querySelector<HTMLElement>('.st-told')!; t.innerHTML = told2(sign); if (!calm()) t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
  }
  const road = (n: Node) => (r: Road): string => `<li><button ${isGroup(r.to) ? `data-family="${r.to.id}"` : r.to.id === TABLE ? 'data-table' : `data-thing="${r.to.id}"`}>${tile(r.to)}<span class="st-word"><b>${r.to.name}</b><em>${nb(r.why)}</em></span>${r.to.subject !== n.subject ? `<span class="st-sub">${r.to.subject}</span>` : ''}${ON}</button></li>`;
  /* следующие пять встают на место прежних: больше пяти сразу не видно */
  function rest(b: HTMLElement): void {
    const n = node(b.dataset.rest!)!, five = roads(n), all = [...five, ...allRoads(n).filter((r) => !five.some((x) => x.to.id === r.to.id))], from = (+(b.dataset.at ?? 0) + MOST) % (Math.ceil(all.length / MOST) * MOST);
    const list = page.querySelector<HTMLElement>('.st-roads')!; list.innerHTML = all.slice(from, from + MOST).map(road(n)).join(''); b.dataset.at = String(from); b.textContent = from + MOST < all.length ? 'Ещё связи' : 'Сначала';
    if (!calm()) [...list.children].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 30 * i, easing: EASE, fill: 'backwards' }));
  }

  /* ── дорога: стопка видов и стопка браузера идут вместе ── */
  const trail: View[] = [{ at: 'table' }];
  const now = (): View => trail[trail.length - 1]!;
  const nameOf = (v: View): string => (v.at === 'table' ? 'Таблица' : v.at === 'tier' ? 'Нижний ярус' : node(v.id)!.name);
  const hashOf = (v: View): string => (v.at === 'table' ? '#setka' : `#setka/${v.at === 'tier' ? 'yarus' : v.id}`);
  const tilesNow = (): Map<string, Box> => {
    const m = new Map<string, Box>();
    if (now().at === 'table' || way === 'l') for (const c of CELLS) { const n = nodeOf(c.sign); if (n && lits.get(c.sign)!.classList.contains('is-on')) m.set(n.id, spot(c)); }
    if (!page.hidden) for (const e of page.querySelectorAll<HTMLElement>('[data-tile]')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) m.set(e.dataset.tile!, { x: r.left, y: r.top, w: r.width }); }
    return m;
  };
  const fly = (e: HTMLElement, from: Box, to: Box, delay = 0): Animation => e.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.w / to.w})` }, { transform: 'none' }], { duration: 620, delay, easing: EASE, fill: 'backwards' });
  let air: HTMLElement[] = [];
  function draw(v: View, was: Map<string, Box>, homeward: boolean): void {
    for (const e of air) e.remove(); air = [];
    const own = v.at === 'table' ? v.sign : v.at === 'tier' ? undefined : v.at === 'family' ? v.own && node(v.own)?.cell?.sign : node(v.id)?.cell?.sign;
    const family0 = v.at === 'family' ? members(node(v.id)!)[0]?.cell?.sign : undefined;
    root.dataset.view = v.at; say.inert = v.at !== 'table'; light(own ?? family0);
    if (v.at === 'tier') { root.classList.add('has-family'); for (const t of TIER) lits.get(t.after)!.classList.add('is-on'); }
    if (!own && family0) lits.get(family0)!.classList.remove('is-own');
    const quiet = calm(), old = page.hidden ? undefined : (page.cloneNode(true) as HTMLElement);
    if (old && !quiet) { old.inert = true; old.classList.add('is-old'); old.classList.toggle('is-over', v.at !== 'table'); old.removeAttribute('id'); for (const e of old.querySelectorAll<HTMLElement>('[data-tile]')) e.style.visibility = 'hidden'; root.insertBefore(old, page); old.scrollTop = page.scrollTop; air.push(old); void old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => old.remove()).catch(() => {}); }
    page.hidden = v.at === 'table'; page.dataset.of = v.at;
    page.innerHTML = v.at === 'table' ? '' : v.at === 'family' ? family(node(v.id)!, v.own) : v.at === 'tier' ? tier(v.own) : thing(node(v.id)!); page.scrollTop = 0;
    const prev = trail[trail.length - 2]; back.hidden = !prev; if (prev) { back.querySelector('span')!.textContent = nameOf(prev); back.setAttribute('aria-label', `Назад: ${nameOf(prev)}`); }
    if (quiet) return;
    if (v.at !== 'table') {
      if (!old) page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
      let k = 0;
      for (const e of page.querySelectorAll<HTMLElement>('[data-tile]')) { const from = was.get(e.dataset.tile!), r = e.getBoundingClientRect(); if (from) fly(e, from, { x: r.left, y: r.top, w: r.width }, 28 * k++); else e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 220, fill: 'backwards' }); }
      /* ящики выезжают: стоя — с того места, где стояла рейка с ручками, лёжа — из-за края страницы */
      const r0 = low.getBoundingClientRect(), side = way === 'l'; /* на обратном пути они уже выдвинуты */
      if (homeward) for (const e of page.querySelectorAll<HTMLElement>('.st-tray')) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'backwards' });
      else for (const [i, e] of [...page.querySelectorAll<HTMLElement>('.st-tray')].entries()) { const r = e.getBoundingClientRect(); e.animate([{ opacity: 0, transform: side ? 'translateX(-9%)' : `translate(${r0.left - r.left}px,${r0.top - r.top}px) scale(${r0.width / r.width},${r0.height / r.height})` }, { opacity: 1, offset: side ? .6 : .25 }, { opacity: 1, transform: 'none' }], { duration: 680, delay: 70 * i, easing: EASE, fill: 'backwards' }); }
      let j = 0; for (const e of page.querySelectorAll<HTMLElement>('.st-head,.st-word,.st-num,.st-atom,.st-told,.st-who>div,.st-one,.st-go,.st-door,h3,.st-sub,.st-down,.st-rest,.st-roads button>svg,.st-src')) e.animate([{ opacity: 0, transform: `translateY(${homeward ? -8 : 10}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 170 + 18 * j++, easing: EASE, fill: 'backwards' });
    } else {
      /* клетки возвращаются в ящик */
      for (const [id, from] of was) {
        const n = node(id), c = n?.cell && cellBy(n.cell.sign); if (!c || !lits.get(c.sign)!.classList.contains('is-on')) continue;
        const to = nest(c), box = document.createElement('div'); box.className = 'st-air'; box.innerHTML = tile(n!); box.style.cssText = `left:${to.x}px;top:${to.y}px;width:${to.w}px`; root.append(box); air.push(box);
        fly(box, from, to); void box.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 760, fill: 'forwards' }).finished.then(() => box.remove()).catch(() => {});
      }
    }
  }
  const focus = (): void => { (page.hidden ? field : page.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true }); };
  /* вид таблицы без страницы: адрес тот же, выбранная клетка помнится */
  const keep = (): void => { const v = now(); if (v.at === 'table') v.sign = picked; };
  let picked: string | undefined;
  function go(v: View): void {
    if (facts.shown) facts.hide(); keep(); const was = tilesNow(); trail.push(v); history.pushState({ setka: trail.length }, '', hashOf(v)); draw(v, was, false); focus();
  }
  function home(steps = 1): void {
    if (trail.length < 2) return; if (facts.shown) facts.hide(); const was = tilesNow(); trail.length = Math.max(1, trail.length - steps); draw(now(), was, true); const v = now(); if (v.at === 'table') picked = v.sign; focus();
  }
  back.onclick = () => history.back();
  addEventListener('popstate', (e) => {
    if (leave) { leave(); return; }
    const to = (e.state as { setka?: number } | null)?.setka ?? 1;
    if (to < trail.length) home(trail.length - to); else if (to > trail.length) history.back();
  });

  /* ── сцена: картинка раскрывается на весь экран, за ней приходит опыт ── */
  let leave: (() => void) | undefined, then: Node | undefined;
  const visit = (n: Node): void => { const v = now(); if (!('id' in v) || v.id !== n.id) go(isGroup(n) ? { at: 'family', id: n.id } : { at: 'thing', id: n.id }); else if (facts.shown) facts.hide(); };
  /** ссылка карточки к соседу (к узлу `#setka/…` или к его сцене) ведёт по сетке на месте; из сцены сначала надо выйти */
  const lead = (e: MouseEvent): void => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a.zn-to'), h = a && decodeURIComponent(a.hash.slice(1)), n = h && (node(h.replace(/^setka\//, '')) ?? NET.nodes.find((x) => x.scene === h)); if (!n) return;
    e.preventDefault(); if (leave) { then = n; history.back(); } else visit(n);
  };
  root.addEventListener('click', lead);
  function enter(id: string): void {
    const from = page.querySelector<HTMLElement>('.st-door img') ?? page; history.pushState({ setka: trail.length, scene: id }, '', location.hash);
    leave = door(root, id, from, calm(), () => { leave = undefined; const n = then; then = undefined; if (n) visit(n); else page.querySelector<HTMLElement>('.st-main')?.focus({ preventScroll: true }); }, () => history.back(), lead);
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return; const d = b.dataset;
    if (d.thing) { const n = node(d.thing)!, v = now(); if (v.at === 'family') v.own = n.id; go({ at: 'thing', id: n.id }); }
    else if (d.family) go({ at: 'family', id: d.family, own: now().at === 'thing' ? (now() as { id: string }).id : picked && nodeOf(picked)?.id });
    else if ('table' in d) go({ at: 'table' });
    else if ('tier' in d) go({ at: 'tier' });
    else if (d.low) touch(d.low);
    else if (d.scene) enter(d.scene);
    else if (d.rest) rest(b);
    else if (d.card) facts.show(CARDS[d.card]!, b);
  });

  page.addEventListener('pointermove', (e) => { const b = e.pointerType === 'mouse' && (e.target as HTMLElement).closest<HTMLElement>('[data-low]'); if (b) touch(b.dataset.low!); });

  /* палец или мышь по ящику: семья вспыхивает под рукой, второе касание той же клетки открывает её */
  const under = (e: PointerEvent): Cell | undefined => { const r = field.getBoundingClientRect(); return nearest((e.clientX - r.left) / r.width * 10, (e.clientY - r.top) / r.height * 11); };
  let held = -1, before: string | undefined, moved = false;
  const pick = (c: Cell | undefined): void => { if (!c || c.sign === picked) return; picked = c.sign; light(picked); };
  field.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; held = e.pointerId; before = e.pointerType === 'mouse' ? under(e)?.sign : picked; moved = false; field.setPointerCapture(held); pick(under(e)); });
  field.addEventListener('pointermove', (e) => { if (held >= 0 ? e.pointerId === held : e.pointerType === 'mouse') { const c = under(e); if (c && held >= 0 && c.sign !== picked) moved = true; pick(c); } });
  field.addEventListener('pointerup', (e) => { if (e.pointerId !== held) return; held = -1; const c = under(e); if (!moved && c && c.sign === before) open(c); });
  field.addEventListener('pointercancel', () => { held = -1; });
  const open = (c: Cell): void => { const n = nodeOf(c.sign); if (!n) return; const g = groupOf(n); go(g ? { at: 'family', id: g.id, own: n.id } : { at: 'thing', id: n.id }); };
  field.addEventListener('keydown', (e) => {
    const c = picked ? cellBy(picked) : undefined, d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (d) { e.preventDefault(); if (!c) { pick(cellBy('Na')); return; } for (let k = 1; k < 11; k++) { const q = CELLS.find((x) => x.col === c.col + d[0] * k && x.row === c.row + d[1] * k); if (q) { pick(q); return; } } }
    else if ((e.key === 'Enter' || e.key === ' ') && c) { e.preventDefault(); open(c); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !leave && trail.length > 1) { e.preventDefault(); history.back(); } });

  /* ── начало ── */
  const first = location.hash.replace(/^#setka\/?/, '');
  const start = node(decodeURIComponent(first)), under0 = first === 'yarus';
  history.replaceState({ setka: 1 }, '', '#setka');
  lay(); addEventListener('resize', () => { lay(); });
  await Promise.all([dark.decode().catch(() => {}), (() => { const i = new Image(); i.src = PLATES[way].lit; return i.decode().catch(() => {}); })(), document.fonts.ready]);
  light(undefined); root.dataset.view = 'table'; root.dataset.ready = 'true';
  if (under0) go({ at: 'tier' });
  else if (start && start.id !== TABLE) { picked = start.cell?.sign; go(isGroup(start) ? { at: 'family', id: start.id } : { at: 'thing', id: start.id }); }
}
