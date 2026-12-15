/* ui/links.ts — the panel «Связи»: a thing of the epoch and what it is tied to.

   For the chosen person, place, battle or record: a line or two of who or what it is on the day the film stands on, then the six
   to eight most telling ties, the rest under «ещё». A touch on a tie goes there — the day, the place, the plan — and the panel
   turns to that thing, so the reader walks the cartridge from one record to the next; «назад» keeps the way back. Under the list,
   the basis of the tie in hand: the record it was read from and that record's source. Nothing is drawn that core/links.ts did not
   read from the cartridge. The panel is a narrow museum label on the left; the globe keeps the screen. */
import './styles/links.css';
import { formatDual, formatDualDay, jdnToIso } from '../core/calendar';
import type { EraIndex } from '../core/era';
import { type Arc, type Entity, type EntityKind, type EntityRef, type Link, arcsOf, entityOf, keyOf, linksOf, shortList } from '../core/links';
import type { LatLng } from '../core/math';
import { sourceButton } from './source';

export interface LinksActions {
  /** Go to the other end of a tie: the page decides how (a day, a place, a plan, the ground). `false`: the page took the screen. */
  go(to: EntityRef, link: Link, entity: Entity): boolean;
  /** The hair lines on the globe from the chosen thing; `null` takes them away. */
  arcs(from: LatLng | null, arcs: Arc[]): void;
  /** Open the reading room's own page of the thing, where it has one. */
  read?(ref: EntityRef): void;
  touched(): void;
}
export interface LinksOptions {
  /** The small «Связи» door on the film's edge; a page with its own tab passes `false`. */
  launcher?: boolean;
  /** What the door opens on: the thing of the moment. */
  subject?(): EntityRef | null;
}
export interface LinksPanel {
  readonly element: HTMLElement;
  readonly current: EntityRef | null;
  /** How many hair lines the panel has asked for. */
  readonly arcCount: number;
  show(ref: EntityRef, keepTrail?: boolean): void;
  hide(): void;
  toggle(): void;
  /** The day the film stands on (Julian day number): the list and the lines follow it. */
  update(day: number): void;
}

const KIND_NAME: Record<EntityKind, string> = {
  person: 'человек', place: 'место', battle: 'сражение', node: 'запись', source: 'источник', chapter: 'глава', region: 'регион', unit: 'соединение',
  event: 'событие', artwork: 'лист · полотно', line: 'строки', lesson: 'урок', fire: 'пожар', sheet: 'архивный лист', topic: 'программа',
};
const HOW_NAME: Record<Link['basis']['how'], string> = { id: 'запись называет прямо', name: 'по имени в записи', place: 'по месту двух записей', date: 'по дню двух записей' };
const SHORT = 8;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** Mounts the panel into the page's frame. It is hidden until `show`. */
export function mountLinks(host: HTMLElement, ix: EraIndex, act: LinksActions, opts: LinksOptions = {}): LinksPanel {
  const root = el('aside', 'cg-links');
  root.hidden = true;
  root.setAttribute('aria-label', 'Связи');
  const head = el('header', 'cg-links-head'), kick = el('p', 'cg-links-kick'), title = el('h3', 'cg-links-title'), sum = el('p', 'cg-links-sum');
  const tools = el('div', 'cg-links-tools');
  const back = el('button', 'cg-links-tool', '← назад'), read = el('button', 'cg-links-tool', 'в читальный зал'), close = el('button', 'cg-links-close', '×');
  for (const b of [back, read, close]) b.type = 'button';
  close.setAttribute('aria-label', 'Закрыть «Связи»');
  tools.append(back, read);
  head.append(kick, close, title, sum, tools);
  const list = el('ol', 'cg-links-list'), more = el('button', 'cg-links-more'), basis = el('p', 'cg-links-basis');
  more.type = 'button';
  root.append(head, list, more, basis);
  host.append(root);

  let current: EntityRef | null = null, day = Number.NaN, shownDay = Number.NaN, all = false, arcCount = 0;
  const trail: EntityRef[] = [];
  const READABLE: EntityKind[] = ['person', 'unit', 'battle', 'event', 'node'];

  const dates = (e: Entity): string => (e.from !== undefined ? formatDual(jdnToIso(e.from), e.to !== undefined && e.to !== e.from ? jdnToIso(e.to) : undefined, ' г.', ix.dual) : '');
  /** Where the thing stands on the day: a person by his route, the rest by their own place. */
  const anchor = (ref: EntityRef, e: Entity): LatLng | null => (ref.kind === 'person' && !Number.isNaN(day) ? ix.personAt(ref.id, day)?.at ?? null : e.at ?? null);
  const summary = (ref: EntityRef, e: Entity): string => {
    if (ref.kind === 'person' && !Number.isNaN(day)) {
      const fix = ix.personAt(ref.id, day), when = formatDualDay(jdnToIso(Math.floor(day)), ' г.', ix.dual);
      const where = fix ? (fix.moving ? `в пути: ${fix.stop.place.name} → ${fix.next?.place.name ?? '…'}` : `${fix.stop.place.name} — ${fix.stop.what}`) : 'записи о месте нет';
      return `${when}: ${where}${e.summary ? ` · ${e.summary}` : ''}`;
    }
    return [dates(e), e.summary].filter(Boolean).join(' · ');
  };
  /* what ties the two: the record and how, in words; the edition, the page and the marks are its «Источник» */
  const sourceLine = (l: Link): void => {
    const n = l.more.length;
    basis.replaceChildren(`${HOW_NAME[l.basis.how][0]!.toUpperCase()}${HOW_NAME[l.basis.how].slice(1)}${n ? ` · и ещё записей: ${n}` : ''} · `,
      sourceButton(ix, { about: l.label, provenance: l.basis.provenance, note: `Основание: ${l.basis.record}.` }));
  };
  const note = (l: Link, e: Entity): string => {
    const b = l.basis;
    const when = b.from !== undefined && b.from > -Infinity ? formatDual(jdnToIso(b.from), b.to !== undefined && b.to !== b.from && b.to < Infinity ? jdnToIso(b.to) : undefined, '', ix.dual) : '';
    return [when, b.note ?? (l.relation === 'cites' ? e.summary : '')].filter(Boolean).join(' · ');
  };

  const render = (): void => {
    if (!current) return;
    const e = entityOf(ix, current);
    if (!e) { hide(); return; }
    shownDay = Math.floor(day);
    const links = linksOf(ix, current, Number.isNaN(day) ? {} : { day });
    const ties = links.filter((l) => l.relation !== 'cites'), cites = links.filter((l) => l.relation === 'cites');
    const short = shortList(links, SHORT);
    kick.textContent = `Связи · ${KIND_NAME[current.kind]}`;
    title.textContent = e.title;
    sum.textContent = summary(current, e);
    back.hidden = trail.length === 0;
    read.hidden = !act.read || !READABLE.includes(current.kind);
    list.replaceChildren();
    const shown = all ? [...ties, ...cites] : short.length ? short : cites.slice(0, SHORT);
    for (const l of shown) {
      const other = entityOf(ix, l.to);
      if (!other) continue;
      const li = el('li'), b = el('button', `cg-links-row cg-links-${l.to.kind}`);
      b.type = 'button';
      const text = note(l, other);
      b.append(el('span', 'cg-links-rel', l.label), el('span', 'cg-links-name', other.title));
      if (text) b.append(el('span', 'cg-links-note', text));
      const say = (): void => { sourceLine(l); };
      b.addEventListener('pointerenter', say); b.addEventListener('focus', say);
      b.addEventListener('click', () => { act.touched(); if (act.go(l.to, l, other)) show(l.to, true); else hide(); });
      li.append(b); list.append(li);
    }
    const rest = ties.length + cites.length - shown.length;
    more.hidden = !all && rest <= 0;
    more.textContent = all ? 'короче' : `ещё ${rest}`;
    if (shown[0]) sourceLine(shown[0]); else basis.textContent = 'В пакете нет записей, которые связывают это с другим.';
    const from = anchor(current, e);
    const arcs = from ? arcsOf(ix, current, from, Number.isNaN(day) ? {} : { day }) : [];
    arcCount = arcs.length;
    act.arcs(from, arcs);
  };

  function show(ref: EntityRef, keepTrail = false): void {
    if (!entityOf(ix, ref)) return;
    if (keepTrail && current && keyOf(current) !== keyOf(ref)) { trail.push(current); if (trail.length > 24) trail.shift(); }
    if (!keepTrail) trail.length = 0;
    current = { kind: ref.kind, id: ref.id }; all = false;
    root.hidden = false;
    host.classList.add('cg-links-on');
    list.scrollTop = 0;
    render();
  }
  function hide(): void {
    if (root.hidden) return;
    root.hidden = true; current = null; trail.length = 0; arcCount = 0;
    host.classList.remove('cg-links-on');
    act.arcs(null, []);
  }
  const toggle = (): void => { if (current) hide(); else { const s = opts.subject?.(); if (s) show(s); } };

  close.addEventListener('click', () => { hide(); act.touched(); });
  more.addEventListener('click', () => { all = !all; render(); });
  back.addEventListener('click', () => { const to = trail.pop(); if (to) { current = to; all = false; render(); } });
  read.addEventListener('click', () => { if (current) act.read?.(current); });
  /* the panel scrolls by itself: its wheel is not the film's */
  root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hide(); e.stopPropagation(); } });

  if (opts.launcher !== false) {
    const door = el('button', 'cg-links-open', 'Связи');
    door.type = 'button';
    door.setAttribute('aria-label', 'Связи: с чем связано то, что на экране');
    door.addEventListener('click', () => { toggle(); act.touched(); });
    host.append(door);
  }

  return {
    element: root,
    get current() { return current; },
    get arcCount() { return arcCount; },
    show, hide, toggle,
    update(d: number): void {
      day = d;
      if (current && Math.floor(d) !== shownDay) render();
    },
  };
}
