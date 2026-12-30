/* ui/room.ts — the reading room of the epoch.

   The film shows one place at a time; the room holds everything the cartridge knows, and every line in it opens further. A day's
   page answers «what else was happening at this moment» — the documents, witnesses and replies from every region, who was where,
   what was fought — and each of its items opens the item's own page: a document in full with its edition and page, a person with
   his posts and his road through the year, a unit with its commanders, its strength by every source and its uniforms, a weapon
   drawn to its dimensions beside its counterpart, a battle with its hours. Pages link to one another and to the globe: show a
   place, follow a person or a column, go down onto a field, go to a day of the film. A page has its own address (#p-kutuzov), so
   a link to it can be sent. On a wide screen the room stands at the right and the globe keeps answering at the left; on a phone
   it takes the screen. Nothing is typed here that is not read from the cartridge. The room is a part of its own, with its styles:
   the first frame does not wait for it (main.ts reads it on first use or when the browser is idle; roomdoor.ts answers the
   address and the pins before it comes). */
import { fate1812 } from '../core/fates-1812';
import { formatDual, formatMonths, formatSpan, isoToJdn, jdnToIso } from '../core/calendar';
import type { EraIndex } from '../core/era';
import { type EpochRef, passagesOf, threadsOf } from '../core/epoch';
import { SHELF_NAMES, type ShelfName } from '../core/shelves';
import type { Frame } from '../core/frame';
import type { PinSpec } from '../globe/pins';
import type {
  Certainty, ChronicleEvent, EquipmentItem, EvidenceForm, EvidenceKind, ForceUnit, Lens, Person, Provenance, SourceType,
  StrengthFigure, SynchronyNode, TacticalBattle, UniformPlate, UniformPartName,
} from '../types/chronoglobe';
import { uniformSvg, weaponSvg } from './drawings';
import { type IndexKind, type Route, hashOf, pinsOf, routeOfHash } from './roomdoor';
export type { Route } from './roomdoor';
import { leadOf } from './lead';
import { lifeText } from './lifetext';
import { sourceButton } from './source';
import { type DayStory, type StoryStop, storyOf } from '../data/eras/1812/daystory';
import './styles/room.css';



/** What the room may ask of the globe and the film. */
export interface RoomActions {
  glance(lat: number, lng: number): void;
  inset(right: number, bottom: number): void;
  pins(specs: PinSpec[], active: string | null): void;
  touched(): void;
  /** The film to a day (Julian day number). */
  seekDay(day: number): void;
  /** The camera follows a person or a column; null lets go. */
  follow(target: { kind: 'person' | 'line'; id: string } | null): void;
  /** A person's road drawn on the globe; null takes it away. */
  route(points: { lat: number; lng: number }[] | null): void;
  /** Down onto a battlefield at an hour. */
  battle(id: string, time?: string): void;
  /** 2.3 — a lesson on the ground: the battle, the hour, whose eyes */
  ground?(battleId: string, time: string, eyes: string): void;
  /** where the page's archive copies are */
  textures?: string;
  /** «Пройти по глобусу» of a day's story as a film over the whole screen (ui/storyfilm.ts), from its picture `from` */
  storyFilm?(story: DayStory, from: number): void;
}

const LENSES: readonly Lens[] = ['geopolitics', 'literature', 'arts', 'everyday'];
const LENS_NAME: Record<Lens, string> = { geopolitics: 'Власть и война', literature: 'Слово', arts: 'Образ', everyday: 'Быт', exam: 'Экзамен' };
const KIND_NAME: Record<EvidenceKind, string> = { official: 'Документ', witness: 'Свидетель', reflection: 'Отклик', context: 'Справка' };
const FORM_NAME: Record<EvidenceForm, string> = {
  order: 'приказ', report: 'донесение', letter: 'письмо', diary: 'дневник', memoir: 'воспоминания', bulletin: 'бюллетень', manifesto: 'манифест',
  broadsheet: 'афиша', newspaper: 'газета', record: 'запись', poem: 'стихи', fable: 'басня', song: 'песня', prose: 'проза', print: 'гравюра',
  painting: 'картина', drawing: 'рисунок', portrait: 'портрет', medal: 'медальон', object: 'вещь', building: 'зал',
};
export const SOURCE_NAME: Record<SourceType, string> = {
  memoir: 'Воспоминания и письма', archival_doc: 'Документ эпохи', academic_monograph: 'Исследование, справочник', encyclopedia: 'Энциклопедия', web_page: 'Страница музея или портала', fipi_codifier: 'ФИПИ',
  museum_catalog: 'Музей', literary_work: 'Академическое издание', state_standard: 'Программа и стандарт', map_dataset: 'Карта и данные',
};
export const MARK_NAME: Record<Certainty, string> = { V: 'сверено по изданию', S: 'по надёжному изданию', U: 'ещё не сверено' };
const LEVEL_NAME: Record<ForceUnit['level'], string> = {
  army: 'армия', corps: 'корпус', 'cavalry-corps': 'кавалерийский корпус', division: 'дивизия', brigade: 'бригада', regiment: 'полк', guard: 'гвардия',
  detachment: 'отряд', militia: 'ополчение',
};
const WEAPON_KIND: Record<EquipmentItem['kind'], string> = {
  musket: 'ружьё', rifle: 'штуцер', carbine: 'карабин', pistol: 'пистолет', sabre: 'сабля', sword: 'палаш', sidearm: 'тесак', lance: 'пика', bayonet: 'штык',
  cannon: 'пушка', unicorn: 'единорог', howitzer: 'гаубица', mortar: 'мортира',
};
const WEAPON_GROUP: [string, EquipmentItem['kind'][]][] = [
  ['Артиллерия', ['cannon', 'unicorn', 'howitzer', 'mortar']], ['Огнестрельное оружие', ['musket', 'rifle', 'carbine', 'pistol']],
  ['Холодное оружие', ['sabre', 'sword', 'sidearm', 'lance', 'bayonet']],
];
const ARM_GROUP: [string, string[]][] = [
  ['Пехота', ['infantry', 'light-infantry', 'grenadiers', 'guard']], ['Кавалерия', ['cavalry', 'heavy-cavalry', 'light-cavalry']],
  ['Казаки и ополчение', ['cossacks', 'militia']], ['Артиллерия и инженеры', ['artillery', 'horse-artillery', 'engineers']], ['Генералы и штаб', ['staff']],
];
const PART_NAME: Record<UniformPartName, string> = {
  coat: 'Мундир', collar: 'Воротник', cuffs: 'Обшлага', lapels: 'Лацканы', turnbacks: 'Отвороты фалд', piping: 'Выпушка', 'shoulder-straps': 'Погоны',
  epaulettes: 'Эполеты', buttons: 'Пуговицы', waistcoat: 'Жилет', trousers: 'Панталоны', headgear: 'Головной убор', plume: 'Султан', cords: 'Шнуры',
  plate: 'Знак', belts: 'Перевязи', 'cartridge-box': 'Сума', footwear: 'Обувь', 'rank-marks': 'Знаки различия', armour: 'Кираса', other: 'Прочее',
};
/* five shelves, one row: what is happening now, the school's textbook and programme, the scholars, the archive, the atlas of everything */
const SECTIONS: [IndexKind | 'day', string][] = [
  ['day', 'Сейчас'], ['lessons', 'Уроки'], ['textbook', 'Учебник'], ['articles', 'Статьи'], ['archive', 'Архив'], ['home', 'Атлас'],
];
const SHELF_NAME: Partial<Record<IndexKind, string>> = {
  home: 'Атлас', people: 'Люди', forces: 'Войска', weapons: 'Оружие', uniforms: 'Мундиры', battles: 'Сражения', chronicle: 'Хроника',
  docs: 'Документы', sources: 'Источники', textbook: 'Учебник', articles: 'Статьи', archive: 'Архив', lessons: 'Уроки', epoch: 'Эпоха',
};
const MAX_TABS = 6;
const TABS_KEY = 'cg-room-tabs';
const WEEKDAY = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
/** Parts of a citation set as sentences: each begins with a capital and ends with one full stop. */
export function sentences(...parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).map((p) => (/[.!?…]$/.test(p) ? p : `${p}.`)).join(' ');
}
const LOC_NAME: Record<string, string> = { point: 'точка', quarter: 'квартал', district: 'часть города', city: 'город целиком', unknown: 'неизвестно' };
const thousands = (n: number): string => n.toLocaleString('ru-RU').replace(/ /g, ' ');

export class Room {
  private readonly panel = el('aside', 'cg-panel cg-room');
  private readonly nav = el('nav', 'cg-r-nav');
  private readonly backBtn = el('button', 'cg-link cg-r-back', '← Назад');
  private readonly close = el('button', 'cg-link cg-close', 'Закрыть');
  private readonly body = el('div', 'cg-r-body');
  private readonly count = el('b', '');
  private history: Route[] = [];
  private route: Route = { kind: 'day' };
  /* the open pages, as tabs: a link opens a page beside the one it was read on; × closes it; kept for this viewer */
  private tabs: Route[] = [{ kind: 'day' }];
  private cur = 0;
  private readonly strip = el('div', 'cg-r-tabs');
  private chapter = -1; private key = -1; private day = 0;
  private refs: Map<string, number> | null = null;
  /** «Пройти по глобусу» of a day's story: the timer of its next picture, stopped by any other page or touch */
  private walkTimer = 0;
  /** Told whenever the room opens, closes or turns to another page: the main window's strip marks its tab (ui/dock.ts). */
  onState: (open: boolean, route: Route) => void = () => {};

  /** `button`: the tab «В это же время», which carries the count of the moment's documents. The main window opens and closes
   *  the room (its tabs and its one sheet, ui/dock.ts); the room frames nothing itself. */
  constructor(host: HTMLElement, private readonly button: HTMLButtonElement, private readonly ix: EraIndex, private readonly act: RoomActions) {
    this.panel.hidden = true;
    this.panel.setAttribute('role', 'complementary'); this.panel.setAttribute('aria-label', 'Читальный зал эпохи');
    this.backBtn.type = 'button'; this.close.type = 'button';
    const head = el('header', 'cg-r-head');
    head.append(this.backBtn, this.nav, this.close);
    this.strip.setAttribute('role', 'tablist'); this.strip.setAttribute('aria-label', 'Открытые страницы');
    head.append(this.strip);
    this.restoreTabs();
    this.body.tabIndex = 0;
    this.panel.append(head, this.body);
    host.append(this.panel);
    button.append(this.count);
    this.close.addEventListener('click', () => this.toggle(false));
    this.backBtn.addEventListener('click', () => this.back());
    /* a link inside the room: the address changes, the page is drawn here */
    this.panel.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest('a[data-r]');
      if (!a) return;
      e.preventDefault();
      const r = routeOfHash(a.getAttribute('href') ?? '');
      if (r) this.go(r);
    });
    addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape' && this.open) { this.toggle(false); e.preventDefault(); }
      else if (e.key === 'Backspace' && this.open && this.history.length) { this.back(); e.preventDefault(); }
      else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') { this.toggle(undefined, button, { kind: 'day' }); e.preventDefault(); }
    });
  }

  get open(): boolean { return !this.panel.hidden; }
  /** The room's own panel, for the main window to frame as its sheet. */
  get element(): HTMLElement { return this.panel; }
  /** The room's box, for the names on the globe to keep clear of. */
  get rect(): DOMRect | null { return this.open ? this.panel.getBoundingClientRect() : null; }

  /** Opens or closes the room; `opener` stays in the signature for the callers that name the door they came by. */
  toggle(on: boolean = !this.open, _opener?: HTMLElement, route?: Route): void {
    if (on && route && (!this.open || hashOf(route) !== hashOf(this.route))) { this.history = []; this.place(route); }
    if (on === this.open) { if (on) this.render(); return; }
    this.panel.hidden = !on;
    this.act.touched();
    if (on) this.render();
    else { this.history = []; this.act.route(null); this.setHash(null); this.onState(false, this.route); }
    this.sendPins();
  }
  /** Opens a page, remembering the one it came from. */
  go(r: Route, push = true): void {
    if (this.open && push && hashOf(r) !== hashOf(this.route)) this.history.push(this.route);
    this.place(r);
    if (!this.open) { this.toggle(true); return; }
    this.render();
  }
  /** Where a page goes among the tabs: an open one is brought forward; a shelf (Сейчас, Учебник, Статьи, Архив, Атлас) takes the
   *  tab it was chosen in; any other page opens a new tab beside it, the oldest giving way past six. */
  private place(r: Route): void {
    const h = hashOf(r), at = this.tabs.findIndex((t) => hashOf(t) === h);
    if (at >= 0) this.cur = at;
    else if (r.kind === 'day' || r.kind === 'index' || r.kind === 'exam' || !this.open) this.tabs[this.cur] = r;
    else {
      this.tabs.splice(this.cur + 1, 0, r); this.cur++;
      while (this.tabs.length > MAX_TABS) { const drop = this.cur === 0 ? 1 : 0; this.tabs.splice(drop, 1); if (drop < this.cur) this.cur--; }
    }
    this.route = this.tabs[this.cur]!;
    this.saveTabs();
  }
  private closeTab(i: number): void {
    this.tabs.splice(i, 1);
    if (!this.tabs.length) { this.tabs = [{ kind: 'day' }]; this.cur = 0; this.route = this.tabs[0]!; this.saveTabs(); this.toggle(false); return; }
    if (i < this.cur || this.cur >= this.tabs.length) this.cur = Math.max(0, this.cur - 1);
    this.route = this.tabs[this.cur]!;
    this.history = [];
    this.saveTabs();
    this.render();
  }
  private saveTabs(): void { try { localStorage.setItem(TABS_KEY, JSON.stringify({ t: this.tabs.map(hashOf), c: this.cur })); } catch { /* not kept */ } }
  private restoreTabs(): void {
    try {
      const v = JSON.parse(localStorage.getItem(TABS_KEY) ?? 'null') as { t: string[]; c: number } | null;
      const tabs = (v?.t ?? []).map((h) => routeOfHash(`#${h}`)).filter((r): r is Route => !!r).slice(0, MAX_TABS);
      if (tabs.length) { this.tabs = tabs; this.cur = Math.min(Math.max(0, v!.c | 0), tabs.length - 1); this.route = this.tabs[this.cur]!; }
    } catch { /* a fresh room */ }
  }
  /** A tab's name: short enough for six in a row. */
  private tabName(r: Route): string {
    const cut = (t: string): string => (t.length > 22 ? `${t.slice(0, 21).trimEnd()}…` : t);
    switch (r.kind) {
      case 'day': return 'Сейчас';
      case 'exam': return 'Экзамен';
      case 'index': return SHELF_NAME[r.what] ?? 'Атлас';
      case 'doc': { const n = this.ix.nodes.get(r.id); return cut(n?.excerpt?.speaker ?? n?.headline ?? 'Документ'); }
      case 'person': return cut(this.ix.people.get(r.id)?.short ?? 'Человек');
      case 'unit': return cut(this.ix.forces.get(r.id)?.name ?? 'Часть');
      case 'battle': return cut(this.ix.battles.get(r.id)?.name ?? 'Сражение');
      case 'event': return cut(this.ix.chronicle.find((e) => e.id === r.id)?.title ?? 'Событие');
      case 'weapon': return cut(this.ix.equipment.get(r.id)?.name ?? 'Оружие');
      case 'uniform': return cut(this.ix.uniforms.get(r.id)?.name ?? 'Мундир');
    }
  }
  private drawTabs(): void {
    this.strip.replaceChildren();
    this.strip.hidden = this.tabs.length < 2;
    this.tabs.forEach((t, i) => {
      const tab = el('span', `cg-r-tab${i === this.cur ? ' cg-r-tab-on' : ''}`);
      const b = el('button', 'cg-r-tab-go', this.tabName(t));
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === this.cur));
      b.addEventListener('click', () => { this.cur = i; this.route = t; this.history = []; this.saveTabs(); this.render(); });
      const x = el('button', 'cg-r-tab-x', '×');
      x.type = 'button'; x.setAttribute('aria-label', `Закрыть вкладку «${this.tabName(t)}»`);
      x.addEventListener('click', (e) => { e.stopPropagation(); this.closeTab(i); });
      tab.append(b, x);
      this.strip.append(tab);
    });
  }
  back(): void {
    const r = this.history.pop();
    if (!r) return;
    const at = this.tabs.findIndex((t) => hashOf(t) === hashOf(r));
    if (at >= 0) this.cur = at; else this.tabs[this.cur] = r;
    this.route = this.tabs[this.cur]!;
    this.saveTabs(); this.render();
  }
  /** From a pin on the globe: the day's page at that region. */
  /** after the story's film: the sheet open on the picture it stood at */
  showStop(stopId: string): void {
    requestAnimationFrame(() => this.body.querySelector<HTMLElement>(`[data-stop="${CSS.escape(stopId)}"]`)?.scrollIntoView({ block: 'center' }));
  }
  openAt(regionId: string): void {
    /* a pin of the day's story (C-32) turns to its picture on the page, not to a region */
    if (regionId.startsWith('story-')) { this.body.querySelector<HTMLElement>(`[data-stop="${CSS.escape(regionId.slice(6))}"] .cg-r-stop-go`)?.click(); return; }
    this.go({ kind: 'day', region: regionId });
  }
  /** From the words on the main stage: their document. */
  openNode(nodeId: string): void { if (this.ix.nodes.has(nodeId)) this.go({ kind: 'doc', id: nodeId }); }

  /** Follows the film: another chapter brings another day's page; the day moves the mark of «now». */
  update(frame: Frame): void {
    /* the day's page follows the date (a day is its Julian number with the hour as a fraction: the date is its whole part) */
    const date = Math.floor(frame.day) !== Math.floor(this.day);
    this.day = frame.day;
    if (date && this.open && this.route.kind === 'day' && frame.chapterIndex === this.chapter && frame.key.index === this.key) this.render();
    if (frame.chapterIndex !== this.chapter) {
      this.chapter = frame.chapterIndex; this.key = -1;
      const n = this.ix.gridOf(this.chapter).length;
      this.count.textContent = n ? String(n) : '';
      this.button.classList.toggle('cg-dt-empty', n === 0);
      this.sendPins();
      if (this.open && this.route.kind === 'day') this.render();
    }
    if (frame.key.index !== this.key) {
      this.key = frame.key.index;
      if (this.open && this.route.kind === 'day') this.render();
    }
  }

  private setHash(r: Route | null): void {
    const chapter = this.ix.chapters[this.chapter];
    const h = r ? `#${hashOf(r)}` : chapter ? `#${chapter.id}` : '';
    try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* a page that may not touch its address still works */ }
  }

  private sendPins(): void {
    this.act.pins(pinsOf(this.ix, this.chapter), this.open && this.route.kind === 'day' ? this.route.region ?? null : null);
  }

  /* ───────── drawing a page ───────── */
  private render(): void {
    window.clearTimeout(this.walkTimer); this.walkTimer = 0;
    const r = this.route;
    /* the records of a page stand on the cartridge's shelves (core/shelves.ts): the shelves its page and its open tabs need are read
       first, with one line in the page meanwhile */
    const want = [...new Set([r, ...this.tabs].flatMap(shelvesOf))];
    if (!this.ix.has(...want)) {
      this.body.replaceChildren(el('p', 'cg-r-wait', 'Загружается…'));
      this.ix.need(...want).then(() => { if (this.route === r && this.open) this.render(); })
        .catch(() => { if (this.route === r) this.body.replaceChildren(el('p', 'cg-r-wait', 'Страница не загрузилась: проверьте соединение и откройте её снова.')); });
      return;
    }
    this.backBtn.hidden = !this.history.length;
    this.nav.replaceChildren();
    this.drawTabs();
    for (const [what, name] of SECTIONS) {
      const target: Route = what === 'day' ? { kind: 'day' } : { kind: 'index', what };
      const a = this.link(name, target, 'cg-r-sec');
      a.dataset.shelf = '';
      const here = what === 'day' ? r.kind === 'day' : sectionOf(r) === what;
      if (here) a.setAttribute('aria-current', 'page');
      this.nav.append(a);
    }
    this.body.replaceChildren();
    this.body.scrollTop = 0;
    this.act.route(null);
    switch (r.kind) {
      case 'day': this.pageDay(r.region, r.lens ?? 'all'); break;
      case 'doc': this.pageDoc(r.id); break;
      case 'person': this.pagePerson(r.id); break;
      case 'unit': this.pageUnit(r.id); break;
      case 'weapon': this.pageWeapon(r.id, r.with); break;
      case 'uniform': this.pageUniform(r.id, r.with); break;
      case 'battle': this.pageBattle(r.id); break;
      case 'event': this.pageEvent(r.id); break;
      case 'exam': this.pageExam(); break;
      case 'index': this.pageIndex(r.what); break;
    }
    this.setHash(r);
    this.sendPins();
    this.onState(true, r);
  }

  private link(text: string, r: Route, cls = 'cg-a'): HTMLAnchorElement {
    const a = el('a', cls, text);
    a.href = `#${hashOf(r)}`; a.dataset.r = '';
    return a;
  }
  private action(text: string, fn: () => void, cls = 'cg-r-act'): HTMLButtonElement {
    const b = el('button', `cg-link ${cls}`, text);
    b.type = 'button';
    b.addEventListener('click', () => { fn(); this.act.touched(); });
    return b;
  }
  private head(kicker: string, title: string, sub?: string): void {
    const h = el('header', 'cg-r-title');
    h.append(el('p', 'cg-r-kick', kicker), el('h1', '', title));
    if (sub) h.append(el('p', 'cg-r-sub', sub));
    this.body.append(h);
  }
  /** a page's first words: a sentence or two at a glance, the rest under «Подробнее» (ui/lead.ts) — the whole text stays */
  private lead(text: string): HTMLElement[] {
    const { lead, rest } = leadOf(text);
    const first = el('p', 'cg-r-text', lead);
    if (!rest) return [first];
    const more = el('details', 'cg-r-more');
    more.append(el('summary', '', 'Подробнее'), el('p', 'cg-r-text', rest));
    return [first, more];
  }
  private section(title: string, cls = ''): HTMLElement {
    const s = el('section', `cg-r-sect ${cls}`.trim());
    s.append(el('h2', '', title));
    this.body.append(s);
    return s;
  }
  private mark(c: Certainty): HTMLElement {
    const m = el('i', `cg-mark cg-mark-${c}`, c);
    m.title = MARK_NAME[c]; m.setAttribute('aria-label', MARK_NAME[c]);
    return m;
  }
  private source(p: Provenance, full = false): HTMLElement {
    /* under a line of the story: one touch, unfolding under it (решение автора проекта 8 декабря 2026 г.); the full lines stand
       only in a page's own «Источники» */
    if (!full) { const line = el('p', 'cg-card-src'); line.append(sourceButton(this.ix, { provenance: [p] })); return line; }
    const s = this.ix.provenance(p), line = el('p', 'cg-card-src');
    line.append(el('b', '', SOURCE_NAME[s.source_type]), document.createTextNode(sentences(s.author_or_institution, s.title, s.citation_detail)), this.mark(s.certainty));
    if (full && s.url) { const a = el('a', 'cg-a cg-r-out', 'Где прочитано'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; line.append(a); }
    return line;
  }
  private side(id: string): string { return this.ix.pkg.factions.find((f) => f.id === id)?.label ?? (id === 'civil' ? 'Мирные жители' : id); }
  private dateText(d: { start: string; end?: string; precision: string }): string {
    if (d.precision === 'year') return `${d.start.slice(0, 4)} г.`;
    if (d.precision === 'month' || d.precision === 'season') return formatMonths(d.start, d.end, ' г.', this.ix.dual);
    return formatDual(d.start, d.end, ' г.', this.ix.dual);
  }
  private seekTo(iso: string): void { this.act.seekDay(isoToJdn(iso) + 0.5); }

  /* ───────── the day ───────── */
  private pageDay(regionId: string | undefined, lens: Lens | 'all'): void {
    const chapter = this.ix.chapters[this.chapter];
    if (!chapter) return;
    const iso = jdnToIso(Math.floor(this.day)), beat = this.ix.beats[Math.max(0, this.key)];
    const weekday = WEEKDAY[new Date(`${iso}T12:00:00Z`).getUTCDay()]!;
    this.head('В это же время', formatDual(iso, undefined, ' г.', this.ix.dual), `${beat?.what ?? chapter.title} · ${weekday}`);
    /* a day told as a story first, where one is told (data/eras/1812/daystory.ts): the pictures of the day from place to place; the
       lists below stay whole, «Кто где» folded under its own title */
    const story = storyOf(chapter.id, iso);
    if (story) this.body.append(this.dayStory(story));
    /* who was where on this day, what was fought, and the field to go down onto */
    const here = el('section', 'cg-r-now');
    const people = [...this.ix.people.values()].map((p) => ({ p, fix: this.ix.personAt(p.id, this.day) })).filter((x) => x.fix);
    if (people.length) {
      const ul = el('ul', 'cg-r-where');
      for (const { p, fix } of people.slice(0, 14)) {
        const li = el('li', '');
        li.append(this.link(p.short, { kind: 'person', id: p.id }), el('span', '', fix!.moving ? `в пути: ${fix!.stop.place.name} → ${fix!.next?.place.name ?? '…'}` : `${fix!.stop.place.name} · ${fix!.stop.what}`));
        ul.append(li);
      }
      if (story) {
        const fold = el('details', 'cg-r-fold');
        fold.append(el('summary', '', `Кто где · ${Math.min(14, people.length)}`), ul);
        here.append(fold);
      } else here.append(el('h2', '', 'Кто где'), ul);
    }
    const d = Math.floor(this.day);
    const fights = this.ix.chronicle.filter((e) => (e.kind === 'battle' || e.kind === 'combat' || e.kind === 'siege') && isoToJdn(e.date.start) <= d && isoToJdn(e.date.end ?? e.date.start) >= d - 1);
    if (fights.length) {
      here.append(el('h2', '', 'Бои этих дней'));
      const ul = el('ul', 'cg-r-where');
      for (const e of fights) { const li = el('li', ''); li.append(this.link(e.title, { kind: 'event', id: e.id }), el('span', '', e.place?.name ?? '')); ul.append(li); }
      here.append(ul);
    }
    const field = [...this.ix.fields.values()].find((b) => b.chapterId === chapter.id);
    if (field) here.append(this.action(`Спуститься на поле: ${field.name}`, () => this.act.battle(field.id), 'cg-r-cta'));
    if (here.childElementCount) this.body.append(here);

    /* the grid of the chapter, region by region, through the chosen lens */
    const all = this.ix.nodesOf(this.chapter);
    const lenses = el('nav', 'cg-r-lenses');
    const lensLink = (l: Lens | 'all', name: string, n: number): void => {
      const b = this.action(n ? `${name} ${n}` : name, () => this.go({ kind: 'day', ...(regionId ? { region: regionId } : {}), lens: l }, false), 'cg-r-lens');
      b.setAttribute('aria-pressed', String(lens === l));
      if (!n) b.disabled = true;
      lenses.append(b);
    };
    lensLink('all', 'Всё', all.length);
    for (const l of LENSES) lensLink(l, this.ix.pkg.lensLabels?.[l] ?? LENS_NAME[l], all.filter((n) => n.lens === l).length);
    this.body.append(lenses);
    const shown = all.filter((n) => lens === 'all' || n.lens === lens);
    let focus: HTMLElement | null = null;
    for (const r of this.ix.regions) {
      const items = shown.filter((n) => n.regionId === r.id);
      if (!items.length) continue;
      const place = this.ix.regionPlace(r.id, this.chapter);
      const s = this.section(place && place.name !== r.name ? `${r.name} · ${place.name}` : r.name, 'cg-r-region');
      if (r.id === regionId) { s.classList.add('cg-r-region-on'); focus = s; }
      for (const n of items) s.append(this.item(n));
    }
    if (!shown.length) this.body.append(el('p', 'cg-r-empty', 'Здесь пока ничего нет. В сетку попадает только то, что прочитано дважды по изданию: пустое место честнее пересказа.'));
    const foot = el('p', 'cg-r-foot');
    foot.append(this.link('Экзамен по главе: даты, имена, понятия', { kind: 'exam' }));
    this.body.append(foot);
    if (focus) requestAnimationFrame(() => focus!.scrollIntoView({ block: 'start' }));
  }
  /** «Рассказ дня»: the day's pictures in order, each a touch away from its place on the globe; «Пройти по глобусу» turns the globe
   *  from one to the next. A picture's tie says whether a source links it to the field or it is only the same day. */
  private dayStory(story: DayStory): HTMLElement {
    const box = el('section', 'cg-r-story');
    box.append(el('h2', '', 'Рассказ дня'), el('p', 'cg-r-story-lede', story.lede));
    const cards: HTMLElement[] = [];
    /* the day's places stand on the globe beside the regions' pins while the page is open, numbered as the pictures are */
    const storyPins = (): PinSpec[] => [...pinsOf(this.ix, this.chapter), ...story.stops.map((s, j): PinSpec =>
      ({ id: `story-${s.id}`, name: s.place.split(',')[0]!, count: 0, badge: String(j + 1), lat: s.lat, lng: s.lng }))];
    const show = (stop: StoryStop, i: number): void => {
      cards.forEach((c, j) => c.classList.toggle('cg-r-stop-on', j === i));
      cards[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      this.act.pins(storyPins(), `story-${stop.id}`);
      this.act.glance(stop.lat, stop.lng);
    };
    const card = (stop: StoryStop, i: number, list: HTMLElement[]): HTMLElement => {
      const li = el('li', `cg-r-stop cg-r-stop-${stop.tie.kind}`);
      li.dataset.stop = stop.id;
      const go = el('button', 'cg-r-stop-go');
      go.type = 'button';
      go.append(el('span', 'cg-r-stop-where', `${stop.place} · ${stop.when}`), el('b', 'cg-r-stop-line', stop.line), el('span', 'cg-r-stop-tie', stop.tie.text));
      go.addEventListener('click', () => { window.clearTimeout(this.walkTimer); this.walkTimer = 0; if (list === cards) show(stop, i); else this.act.glance(stop.lat, stop.lng); this.act.touched(); });
      const more = el('details', 'cg-r-more');
      const src = story.sources.find((x) => x.id === stop.source);
      const line = el('p', 'cg-card-src');
      if (src) {
        line.append(document.createTextNode(`${src.author}. ${src.title}. ${stop.page}`), this.mark(stop.certainty));
        const a = el('a', 'cg-a cg-r-out', 'Где прочитано'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; line.append(a);
      }
      more.append(el('summary', '', 'Подробнее'), ...(stop.note ? [el('p', 'cg-r-text', stop.note)] : []), el('p', 'cg-r-text', stop.words), line);
      li.append(go, more);
      list.push(li);
      return li;
    };
    const walk = this.action('Пройти по глобусу', () => {
      window.clearTimeout(this.walkTimer);
      if (this.act.storyFilm) { this.act.storyFilm(story, 0); return; }
      const step = (i: number): void => {
        if (!this.open || i >= story.stops.length) { this.walkTimer = 0; return; }
        show(story.stops[i]!, i);
        this.walkTimer = window.setTimeout(() => step(i + 1), 4200);
      };
      step(0);
    }, 'cg-r-cta cg-r-story-walk');
    box.append(walk);
    const ol = el('ol', 'cg-r-stops');
    story.stops.forEach((stop, i) => ol.append(card(stop, i, cards)));
    box.append(ol);
    if (story.more.length) {
      const fold = el('details', 'cg-r-fold');
      const extra: HTMLElement[] = [];
      const ul = el('ol', 'cg-r-stops cg-r-stops-more');
      story.more.forEach((stop, i) => ul.append(card(stop, i, extra)));
      fold.append(el('summary', '', `Ещё в эти дни · ${story.more.length}`), ul);
      box.append(fold);
    }
    return box;
  }
  /** One line of the day's page: date, kind, headline, the first words, who to whom. Opens the document. */
  private item(n: SynchronyNode): HTMLElement {
    const a = this.link('', { kind: 'doc', id: n.id }, `cg-r-item cg-r-item-${n.kind}`);
    const now = Math.floor(this.day), from = isoToJdn(n.date.start), to = isoToJdn(n.date.end ?? n.date.start);
    if (!n.later && now >= from - 1 && now <= to + 1) a.classList.add('cg-r-now-item');
    a.append(el('span', 'cg-r-meta', `${this.whenOf(n)} · ${KIND_NAME[n.kind]} · ${FORM_NAME[n.form]}`), el('b', 'cg-r-hl', n.headline));
    const words = n.excerpt ? (n.excerpt.translation?.text ?? n.excerpt.text) : n.context;
    a.append(el('span', 'cg-r-lede', words.length > 150 ? `${words.slice(0, 148).replace(/\s+\S*$/, '')}…` : words));
    const who = n.excerpt ? [n.excerpt.speaker, n.excerpt.addressee].filter(Boolean).join(' → ') : '';
    if (who) a.append(el('span', 'cg-r-by', who));
    return a;
  }
  private whenOf(n: SynchronyNode): string {
    if (!n.later) return this.dateText(n.date);
    const c = this.ix.chapters.find((x) => x.id === n.chapterId), end = c ? (c.date.end ?? c.date.start) : n.date.start;
    return n.date.start > end ? `позже: ${this.dateText(n.date)}` : `${this.dateText(n.date)} · записано позже`;
  }

  /* ───────── a document ───────── */
  private pageDoc(id: string): void {
    const n = this.ix.nodes.get(id);
    if (!n) return this.missing();
    const region = this.ix.regions.find((r) => r.id === n.regionId);
    this.head(`${KIND_NAME[n.kind]} · ${FORM_NAME[n.form]}`, n.headline, `${region?.name ?? ''} · ${this.whenOf(n)}`);
    if (n.excerpt) {
      const q = el('blockquote', 'cg-card-quote cg-r-quote');
      q.lang = n.excerpt.lang;
      q.append(el('p', '', n.excerpt.text));
      if (n.excerpt.translation) { const t = el('p', 'cg-card-tr', n.excerpt.translation.text); t.lang = 'ru'; q.append(t, el('small', '', n.excerpt.translation.translator)); }
      const who = [n.excerpt.speaker, n.excerpt.addressee].filter(Boolean).join(' → ');
      if (who) q.append(el('footer', '', who));
      this.body.append(q);
    }
    const art = n.artworkId ? this.ix.pkg.artworks.find((a) => a.id === n.artworkId) : undefined;
    if (art) {
      const l = art.label, plate = el('p', 'cg-card-plate');
      plate.append(el('b', '', l.maker), document.createTextNode(` ${sentences(l.title, l.dateLabel, l.medium, l.dimensions ?? '', `${l.collection}${l.inventory ? `, инв. ${l.inventory}` : ''}`)}`));
      this.body.append(plate);
    }
    this.body.append(...this.lead(n.context));
    const src = this.section('Издание');
    src.append(this.source(n.provenance, true));
    /* the people behind the text */
    const people = this.peopleOf(n);
    if (people.length) { const s = this.section('Люди'); for (const p of people) s.append(this.personLine(p)); }
    this.passages({ kind: 'node', id: n.id });
    const acts = el('div', 'cg-r-acts');
    const place = n.place ?? this.ix.regionPlace(n.regionId, this.ix.chapters.findIndex((c) => c.id === n.chapterId));
    if (place) acts.append(this.action(`Показать на глобусе: ${place.name}`, () => this.act.glance(place.coord.lat, place.coord.lng)));
    if (!n.later) acts.append(this.action('Фильм — к этому дню', () => this.seekTo(n.date.start)));
    this.body.append(acts);
    const same = this.ix.pkg.synchrony.filter((x) => x.id !== n.id && x.provenance.sourceId === n.provenance.sourceId);
    if (same.length) { const s = this.section('Из того же издания'); for (const x of same.slice(0, 12)) s.append(this.item(x)); }
    const d = isoToJdn(n.date.start);
    const near = this.ix.pkg.synchrony.filter((x) => x.id !== n.id && !x.later && !n.later && Math.abs(isoToJdn(x.date.start) - d) <= 2 && x.provenance.sourceId !== n.provenance.sourceId);
    if (near.length) { const s = this.section('В те же дни'); for (const x of near.slice(0, 12)) s.append(this.item(x)); }
  }
  private peopleOf(n: SynchronyNode): Person[] {
    const out = new Map<string, Person>();
    for (const id of n.people ?? []) { const p = this.ix.people.get(id); if (p) out.set(p.id, p); }
    const said = [n.excerpt?.speaker, n.excerpt?.addressee].filter(Boolean).join(' ');
    if (said) for (const p of this.ix.people.values()) { const surname = p.short.split(' ').pop() ?? ''; if (surname.length > 3 && said.includes(surname)) out.set(p.id, p); }
    return [...out.values()];
  }
  private personLine(p: Person): HTMLElement {
    const row = el('p', 'cg-r-row');
    row.append(this.link(p.short, { kind: 'person', id: p.id }), el('span', '', p.rank ?? this.side(p.side)));
    return row;
  }

  /* ───────── a person ───────── */
  private pagePerson(id: string): void {
    const p = this.ix.people.get(id);
    if (!p) return this.missing();
    this.head(p.side === 'civil' ? 'Современники эпохи' : this.side(p.side), p.name, [p.nameOriginal, p.rank].filter(Boolean).join(' · ') || undefined);
    const life = [p.born && `род. ${lifeText(p.born)}`, p.died && `ум. ${lifeText(p.died)}`].filter(Boolean).join(' — ');
    if (life) {
      const row = el('p', 'cg-r-life', life);
      /* the dates as the research reads them, with where they were read and where sources part: behind «Источник» */
      if (lifeText(p.born ?? '') !== (p.born ?? '') || lifeText(p.died ?? '') !== (p.died ?? '')) {
        row.append(' ', sourceButton(this.ix, { about: p.name, provenance: [p.roleProvenance], note: [p.born && `Рождение: ${p.born}.`, p.died && `Смерть: ${p.died}.`].filter(Boolean).join(' ') }));
      }
      this.body.append(row);
    }
    const fix = this.ix.personAt(p.id, this.day);
    const acts = el('div', 'cg-r-acts');
    if (fix) {
      this.body.append(el('p', 'cg-r-nowline', `${formatDual(jdnToIso(Math.floor(this.day)), undefined, '', this.ix.dual)}: ${fix.moving ? `в пути — ${fix.stop.place.name} → ${fix.next?.place.name ?? ''}` : `${fix.stop.place.name}, ${fix.stop.what}`}`));
    }
    if (p.stops?.length) {
      acts.append(this.action('Следовать за ним', () => this.act.follow({ kind: 'person', id: p.id }), 'cg-r-cta'));
      acts.append(this.action('Весь путь на глобусе', () => this.act.route(p.stops!.map((s) => s.place.coord))));
    }
    if (acts.childElementCount) this.body.append(acts);
    this.body.append(...this.lead(p.role), this.source(p.roleProvenance));
    /* H-24: what became of him after the war, and the book it is read in */
    const fate = fate1812(p.id);
    if (fate) {
      const box = el('div', 'cg-r-fate'), src = el('p', 'cg-card-src', fate.source + '. ');
      box.dataset.fate = fate.id;
      const a = el('a', 'cg-a cg-r-out', 'Где прочитано'); a.href = fate.url; a.target = '_blank'; a.rel = 'noopener'; src.append(a);
      const more = el('details', 'cg-r-more'); more.append(el('summary', '', 'Источник'), src);
      box.append(el('p', 'cg-r-fate-k', 'Чем кончилось'), el('p', 'cg-r-text', fate.text), more);
      this.body.append(box);
    }
    if (p.posts?.length) {
      const s = this.section('Должности и командование');
      for (const q of p.posts) {
        const row = el('div', 'cg-r-line');
        const when = [q.from && formatDual(q.from, undefined, '', this.ix.dual), q.to && formatDual(q.to, undefined, '', this.ix.dual)].filter(Boolean).join(' — ');
        row.append(el('span', 'cg-r-date', when));
        const what = el('span', '');
        const unit = q.unitId ? this.ix.forces.get(q.unitId) : undefined;
        if (unit) what.append(document.createTextNode(`${q.post}: `), this.link(unit.name, { kind: 'unit', id: unit.id }));
        else what.textContent = q.post;
        row.append(what, this.mark(q.provenance.certainty));
        s.append(row);
      }
    }
    if (p.stops?.length) {
      const s = this.section('Путь');
      for (const st of p.stops) {
        const row = el('button', 'cg-r-line cg-r-stop');
        row.type = 'button';
        row.append(el('span', 'cg-r-date', st.to && st.to !== st.from ? formatDual(st.from, st.to, '', this.ix.dual) : formatDual(st.from, undefined, '', this.ix.dual)),
          el('span', '', `${st.place.name}${st.place.modernName ? ` (${st.place.modernName})` : ''} — ${st.what}`), this.mark(st.provenance.certainty));
        row.addEventListener('click', () => { this.seekTo(st.from); this.act.glance(st.place.coord.lat, st.place.coord.lng); this.act.touched(); });
        row.title = this.ix.provenance(st.provenance).title;
        s.append(row);
      }
    }
    const docs = this.ix.nodesOfPerson(p.id).concat(this.ix.pkg.synchrony.filter((n) => !(n.people ?? []).includes(p.id) && this.peopleOf(n).some((x) => x.id === p.id)));
    if (docs.length) { const s = this.section('Его слова и слова о нём'); for (const n of docs) s.append(this.item(n)); }
    const units = [...this.ix.forces.values()].filter((u) => u.commanders.some((c) => c.personId === p.id));
    if (units.length) { const s = this.section('Командовал'); for (const u of units) s.append(this.unitLine(u)); }
    const fields = [...this.ix.battles.values()].filter((b) => b.hq.some((h) => h.personId === p.id) || b.units.some((u) => u.commanderId === p.id));
    if (fields.length) { const s = this.section('На поле боя'); for (const b of fields) { const r = el('p', 'cg-r-row'); r.append(this.link(b.name, { kind: 'battle', id: b.id }), el('span', '', this.dateText(b.date))); s.append(r); } }
    if (p.portrait) {
      const s = this.section('Портрет');
      const t = p.portrait;
      s.append(el('p', 'cg-r-text', sentences(t.maker, t.title, t.date ?? '', `${t.collection}${t.inventory ? `, инв. ${t.inventory}` : ''}`)));
      if (t.url) { const a = el('a', 'cg-a cg-r-out', 'Открыть портрет на сайте музея'); a.href = t.url; a.target = '_blank'; a.rel = 'noopener'; s.append(a); }
      s.append(el('p', 'cg-r-note', 'Изображение не копируется: оно принадлежит собранию музея.'), this.source(t.provenance));
    }
    const s = this.section('Источники');
    for (const q of p.provenance) s.append(this.source(q, true));
  }

  /* ───────── a unit ───────── */
  private unitLine(u: ForceUnit): HTMLElement {
    const row = el('p', 'cg-r-row');
    const f = u.strength.find((x) => x.men);
    row.append(this.link(u.name, { kind: 'unit', id: u.id }), el('span', '', [LEVEL_NAME[u.level], u.commanders[0]?.name, f?.men ? `${thousands(f.men)} чел.` : ''].filter(Boolean).join(' · ')));
    return row;
  }
  private pageUnit(id: string): void {
    const u = this.ix.forces.get(id);
    if (!u) return this.missing();
    this.head(`${this.side(u.side)} · ${LEVEL_NAME[u.level]}`, u.name, u.nameOriginal && u.nameOriginal !== u.name ? u.nameOriginal : undefined);
    const parent = u.parentId ? this.ix.forces.get(u.parentId) : undefined;
    if (parent) { const p = el('p', 'cg-r-life'); p.append(document.createTextNode('В составе: '), this.link(parent.name, { kind: 'unit', id: parent.id })); this.body.append(p); }
    const line = [...(this.ix.pkg.vectors ?? []), ...this.ix.chapters.flatMap((c) => c.vectors)].find((v) => 'unitId' in v && v.unitId === u.id);
    if (line) { const acts = el('div', 'cg-r-acts'); acts.append(this.action('Следовать за колонной', () => this.act.follow({ kind: 'line', id: line.id }), 'cg-r-cta')); this.body.append(acts); }
    if (u.commanders.length) {
      const s = this.section('Командиры');
      for (const c of u.commanders) {
        const row = el('div', 'cg-r-line');
        const when = [c.from && formatDual(c.from, undefined, '', this.ix.dual), c.to && formatDual(c.to, undefined, '', this.ix.dual)].filter(Boolean).join(' — ');
        row.append(el('span', 'cg-r-date', when));
        const p = c.personId ? this.ix.people.get(c.personId) : undefined;
        row.append(p ? this.link(c.name, { kind: 'person', id: p.id }) : el('span', '', c.name), this.mark(c.provenance.certainty));
        s.append(row);
      }
    }
    if (u.composition) this.body.append(el('p', 'cg-r-text', `Состав: ${u.composition}`));
    if (u.strength.length) { const s = this.section('Численность — по каждому источнику'); s.append(this.figures(u.strength)); }
    const kids = this.ix.childrenOf(u.id);
    if (kids.length) { const s = this.section('В составе'); for (const k of kids) s.append(this.unitLine(k)); }
    const plates = (u.uniformIds ?? []).map((x) => this.ix.uniforms.get(x)).filter((x): x is UniformPlate => !!x);
    if (plates.length) { const s = this.section('Мундиры'); s.append(this.gallery(plates)); }
    const fields = [...this.ix.battles.values()].filter((b) => b.units.some((x) => x.unitId === u.id));
    if (fields.length) { const s = this.section('На поле боя'); for (const b of fields) { const r = el('p', 'cg-r-row'); r.append(this.link(b.name, { kind: 'battle', id: b.id }), el('span', '', this.dateText(b.date))); s.append(r); } }
    const s = this.section('Источник');
    s.append(this.source(u.provenance, true));
  }
  /** Each figure with its source, and a bar to compare them: the sources are not averaged. */
  private figures(list: (StrengthFigure & { side?: string })[]): HTMLElement {
    const box = el('div', 'cg-r-figs');
    const max = Math.max(1, ...list.map((f) => f.men ?? 0));
    for (const f of list) {
      const row = el('div', 'cg-r-fig');
      const bar = el('i', 'cg-r-bar');
      bar.style.width = `${(((f.men ?? 0) / max) * 100).toFixed(1)}%`;
      const src = this.ix.provenance(f.provenance);
      row.append(el('span', 'cg-r-figwhat', [f.side ? this.side(f.side) : '', f.what, f.date ? formatDual(f.date, undefined, '', this.ix.dual) : ''].filter(Boolean).join(' · ')),
        el('b', '', [f.men !== undefined ? `${thousands(f.men)} чел.` : '', f.guns !== undefined ? `${thousands(f.guns)} ор.` : ''].filter(Boolean).join(', ')), bar,
        el('small', '', sentences(src.author_or_institution, src.title, src.citation_detail)), this.mark(src.certainty));
      box.append(row);
    }
    return box;
  }

  /* ───────── a weapon ───────── */
  private pageWeapon(id: string, withId?: string): void {
    const w = this.ix.equipment.get(id);
    if (!w) return this.missing();
    const other = withId ? this.ix.equipment.get(withId) : undefined;
    this.head(`${w.sides.map((s) => this.side(s)).join(', ')} · ${WEAPON_KIND[w.kind]}`, w.name, [w.nameOriginal, w.system, w.year].filter(Boolean).join(' · ') || undefined);
    /* two weapons are drawn to one scale */
    const a = weaponSvg(w), b = other ? weaponSvg(other) : null;
    const scale = b ? Math.max(a.mmPerPx, b.mmPerPx) : a.mmPerPx;
    const fig = el('figure', `cg-r-plate cg-r-plate-wide${other ? ' cg-r-pair' : ''}`);
    for (const x of other ? [w, other] : [w]) {
      const one = el('div', 'cg-r-draw');
      one.innerHTML = weaponSvg(x, scale).svg;
      if (other) one.append(el('p', 'cg-r-cap', x.name));
      fig.append(one);
    }
    fig.append(el('figcaption', '', 'Схема по размерам, записанным в источнике; не изображение подлинного предмета.'));
    this.body.append(fig);
    this.body.append(...this.lead(w.description));
    if (w.usedBy) this.body.append(el('p', 'cg-r-text', `Кто им воевал: ${w.usedBy}`));
    const s = this.section(other ? 'Характеристики рядом' : 'Характеристики');
    const table = el('table', 'cg-r-table');
    const whats = [...new Set([...w.specs.map((x) => x.what), ...(other?.specs ?? []).map((x) => x.what)])];
    if (other) { const tr = el('tr', ''); tr.append(el('th', '', ''), el('th', '', w.name), el('th', '', other.name)); table.append(tr); }
    for (const what of whats) {
      const tr = el('tr', '');
      tr.append(el('th', '', what));
      for (const x of other ? [w, other] : [w]) {
        const sp = x.specs.find((q) => q.what === what), td = el('td', '');
        if (sp) { td.append(document.createTextNode(`${sp.value}${sp.unit ? ` ${sp.unit}` : ''} `), this.mark(sp.provenance.certainty)); td.title = this.ix.provenance(sp.provenance).title; }
        else td.textContent = '—';
        tr.append(td);
      }
      table.append(tr);
    }
    const wrap = el('div', 'cg-r-scroll'); wrap.append(table); s.append(wrap);
    if (w.museumObject) {
      const m = this.section('В музее');
      const o = w.museumObject;
      m.append(el('p', 'cg-r-text', sentences(o.title, o.museum, o.inventory ? `инв. ${o.inventory}` : '')));
      if (o.url) { const l = el('a', 'cg-a cg-r-out', 'Открыть на сайте музея'); l.href = o.url; l.target = '_blank'; l.rel = 'noopener'; m.append(l); }
    }
    const peers = [...this.ix.equipment.values()].filter((x) => x.id !== w.id && sameFamily(x.kind, w.kind));
    if (peers.length) {
      const c = this.section('Сравнить с');
      for (const x of peers) { const r = el('p', 'cg-r-row'); r.append(this.link(x.name, { kind: 'weapon', id: w.id, with: x.id }), el('span', '', x.sides.map((sd) => this.side(sd)).join(', '))); c.append(r); }
    }
    const src = this.section('Источник');
    src.append(this.source(w.provenance, true));
  }

  /* ───────── a uniform ───────── */
  private gallery(list: UniformPlate[]): HTMLElement {
    const g = el('div', 'cg-r-gallery');
    for (const u of list) {
      const a = this.link('', { kind: 'uniform', id: u.id }, 'cg-r-thumb');
      const fig = el('span', 'cg-r-fig-svg'); fig.innerHTML = uniformSvg(u.drawing, u.name);
      a.append(fig, el('span', 'cg-r-cap', u.name), el('span', 'cg-r-capsub', u.army));
      g.append(a);
    }
    return g;
  }
  private pageUniform(id: string, withId?: string): void {
    const u = this.ix.uniforms.get(id);
    if (!u) return this.missing();
    const other = withId ? this.ix.uniforms.get(withId) : undefined;
    this.head(`${u.army} · ${u.year}`, u.name, u.rank);
    const fig = el('figure', `cg-r-plate${other ? ' cg-r-pair' : ''}`);
    for (const x of other ? [u, other] : [u]) {
      const one = el('div', 'cg-r-draw cg-r-draw-tall');
      one.innerHTML = uniformSvg(x.drawing, x.name);
      if (other) one.append(el('p', 'cg-r-cap', `${x.name} · ${x.army}`));
      fig.append(one);
    }
    fig.append(el('figcaption', '', 'Реконструкция по описанию источника, а не изображение подлинника. Раскрашено только то, цвет чего источник называет; штриховка — цвет не назван.'));
    this.body.append(fig);
    for (const x of other ? [u, other] : [u]) {
      const s = this.section(other ? x.name : 'Описание');
      for (const q of x.parts) {
        const row = el('div', 'cg-r-line');
        row.append(el('span', 'cg-r-date', PART_NAME[q.part]), el('span', '', q.text), this.mark(q.provenance.certainty));
        row.title = this.ix.provenance(q.provenance).title;
        s.append(row);
      }
      s.append(this.source(x.provenance, true));
    }
    const peers = [...this.ix.uniforms.values()].filter((x) => x.id !== u.id && armGroup(x.arm) === armGroup(u.arm));
    if (peers.length) {
      const c = this.section('Сравнить с');
      const g = el('div', 'cg-r-gallery cg-r-gallery-small');
      for (const x of peers) {
        const a = this.link('', { kind: 'uniform', id: u.id, with: x.id }, 'cg-r-thumb');
        const f = el('span', 'cg-r-fig-svg'); f.innerHTML = uniformSvg(x.drawing, x.name);
        a.append(f, el('span', 'cg-r-cap', x.name), el('span', 'cg-r-capsub', x.army));
        g.append(a);
      }
      c.append(g);
    }
    const units = [...this.ix.forces.values()].filter((x) => (x.uniformIds ?? []).includes(u.id));
    if (units.length) { const s = this.section('Носили'); for (const x of units) s.append(this.unitLine(x)); }
  }

  /* ───────── a battle and an event ───────── */
  private pageBattle(id: string): void {
    const b = this.ix.battles.get(id);
    if (!b) return this.missing();
    const chapter = this.ix.chapters.find((c) => c.id === b.chapterId);
    this.head(this.dateText(b.date), b.name, chapter?.title);
    const acts = el('div', 'cg-r-acts');
    acts.append(this.action('Спуститься на поле', () => this.act.battle(b.id), 'cg-r-cta'));
    this.body.append(acts);
    if (b.strengths.length) { const s = this.section('Силы — по каждому источнику'); s.append(this.figures(b.strengths)); }
    if (b.losses.length) { const s = this.section('Потери — по каждому источнику'); s.append(this.figures(b.losses)); }
    if (b.phases.length) {
      const s = this.section('Ход сражения');
      for (const ph of b.phases) {
        const row = el('button', 'cg-r-line cg-r-stop');
        row.type = 'button';
        const text = el('span', '');
        text.append(el('b', '', ph.title), document.createTextNode(` ${ph.text}`));
        /* where the source names the hour only in words, the words stand — the hour behind them only orders the phases */
        row.append(el('span', ph.timeLabel ? 'cg-r-date cg-r-date-words' : 'cg-r-date', ph.timeLabel ?? ph.time), text, this.mark(ph.provenance.certainty));
        row.addEventListener('click', () => { this.act.battle(b.id, ph.time); this.act.touched(); });
        s.append(row);
      }
    }
    for (const side of [...new Set(b.units.map((u) => u.side))]) {
      const s = this.section(`Части: ${this.side(side)}`);
      for (const u of b.units.filter((x) => x.side === side)) {
        const row = el('p', 'cg-r-row');
        const unit = u.unitId ? this.ix.forces.get(u.unitId) : undefined;
        row.append(unit ? this.link(u.name, { kind: 'unit', id: unit.id }) : el('span', 'cg-r-strong', u.name));
        const cmd = u.commanderId ? this.ix.people.get(u.commanderId) : undefined;
        const tail = el('span', '');
        if (cmd) tail.append(this.link(cmd.short, { kind: 'person', id: cmd.id })); else if (u.commander) tail.textContent = u.commander;
        row.append(tail);
        s.append(row);
      }
    }
    if (b.hq.length) {
      const s = this.section('Ставки');
      for (const h of b.hq) {
        const row = el('p', 'cg-r-row');
        const p = h.personId ? this.ix.people.get(h.personId) : undefined;
        row.append(p ? this.link(h.who, { kind: 'person', id: p.id }) : el('span', 'cg-r-strong', h.who), el('span', '', `${h.timeLabel ?? h.time} · ${h.place}`));
        s.append(row);
      }
    }
    this.body.append(el('p', 'cg-r-note', b.method));
    const s = this.section('Источники');
    for (const q of b.provenance) s.append(this.source(q, true));
  }
  private pageEvent(id: string): void {
    const e = this.ix.chronicle.find((x) => x.id === id);
    if (!e) return this.missing();
    this.head(this.dateText(e.date), e.title, e.place?.name);
    this.body.append(...this.lead(e.text));
    for (const sd of e.sides ?? []) {
      const s = this.section(this.side(sd.side));
      if (sd.commanders?.length) s.append(el('p', 'cg-r-text', `Командовали: ${sd.commanders.join(', ')}`));
      const figs = [...(sd.forces ?? []).map((f) => ({ ...f, what: `силы: ${f.what}` })), ...(sd.losses ?? []).map((f) => ({ ...f, what: `потери: ${f.what}` }))];
      if (figs.length) s.append(this.figures(figs));
    }
    const links = el('div', 'cg-r-acts');
    if (e.place) links.append(this.action(`Показать на глобусе: ${e.place.name}`, () => this.act.glance(e.place!.coord.lat, e.place!.coord.lng)));
    links.append(this.action('Фильм — к этому дню', () => this.seekTo(e.date.start)));
    if (e.battleId) links.append(this.action('Спуститься на поле', () => this.act.battle(e.battleId!), 'cg-r-cta'));
    this.body.append(links);
    this.passages({ kind: 'event', id: e.id });
    const people = (e.personIds ?? []).map((x) => this.ix.people.get(x)).filter((x): x is Person => !!x);
    if (people.length) { const s = this.section('Люди'); for (const p of people) s.append(this.personLine(p)); }
    const units = (e.unitIds ?? []).map((x) => this.ix.forces.get(x)).filter((x): x is ForceUnit => !!x);
    if (units.length) { const s = this.section('Войска'); for (const u of units) s.append(this.unitLine(u)); }
    const s = this.section('Источник');
    s.append(this.source(e.provenance, true));
  }

  /* ───────── the exam ───────── */
  private pageExam(): void {
    const c = this.ix.chapters[this.chapter];
    if (!c) return;
    const g = c.fgosMarker;
    this.head('Экзамен', c.title, c.dateDisplay);
    const block = (title: string, items: string[]): void => {
      if (!items.length) return;
      const s = this.section(title);
      const ul = el('ul', 'cg-r-list');
      for (const i of items) ul.append(el('li', '', i));
      s.append(ul);
    };
    block('Даты', g.datesToMemorize); block('Имена', g.keyFigures); block('Понятия', g.terms);
    if (g.causeEffect?.length) {
      const s = this.section('Причины и следствия');
      for (const x of g.causeEffect) { const p = el('p', 'cg-r-text'); p.append(el('b', '', `${x.cause} → `), document.createTextNode(x.effect)); s.append(p); }
    }
    this.passages({ kind: 'chapter', id: c.id });
    const out = this.section('Вывод');
    out.append(el('p', 'cg-r-text', g.examTakeaway));
    for (const p of g.provenance ?? []) out.append(this.source(p));
    if (g.curriculumRefs?.length) {
      const s = this.section('В документах экзамена и программы');
      for (const r of g.curriculumRefs) {
        const tag = [r.exam, r.subject, r.code].filter(Boolean).join(' · ');
        if (tag) s.append(el('p', 'cg-r-kick', tag));
        s.append(el('p', 'cg-r-text', r.wording), this.source(r.provenance));
      }
    }
    const t = this.section('Учебник');
    for (const r of g.textbookRefs) {
      const where = [r.paragraph, r.pages].filter(Boolean).join(', ');
      t.append(el('p', 'cg-r-text', `${r.textbook}${where ? `. ${where}` : ''}.`), el('p', 'cg-r-note', r.verified ? 'Сверено со страницей учебника.' : 'Со страницей учебника ещё не сверено: формулировки учебника здесь не приводятся.'));
    }
  }

  /* ───────── the indexes ───────── */
  private pageIndex(what: IndexKind): void {
    const pkg = this.ix.pkg;
    switch (what) {
      case 'textbook': {
        this.head('Учебник и программа', 'Что из этого проходят в школе', 'Номер класса, учебник из федерального перечня, пункты программы и кодификаторов ФИПИ. Формулировки учебника — только после сверки со страницей.');
        /* the textbooks the chapters name, once each, with the chapters that lean on them */
        const books = new Map<string, { grade: number; verified: boolean; where: Map<string, { paragraph: string; pages: string; chapters: string[] }>; chapters: string[] }>();
        for (const ch of this.ix.chapters) for (const r of ch.fgosMarker.textbookRefs) {
          const b = books.get(r.textbook) ?? { grade: r.grade, verified: true, where: new Map(), chapters: [] as string[] };
          b.verified &&= r.verified;
          /* one row per paragraph, with the chapters that lean on it: a reader looks up a paragraph, not a run-on line */
          if (r.paragraph || r.pages) {
            const k = `${r.paragraph ?? ''}|${r.pages ?? ''}`;
            const w = b.where.get(k) ?? { paragraph: r.paragraph ?? '', pages: r.pages ?? '', chapters: [] as string[] };
            if (!w.chapters.includes(ch.title)) w.chapters.push(ch.title);
            b.where.set(k, w);
          }
          if (!b.chapters.includes(ch.title)) b.chapters.push(ch.title);
          books.set(r.textbook, b);
        }
        if (books.size) {
          const s = this.section('Учебник');
          for (const [title, b] of books) {
            s.append(el('p', 'cg-r-kick', `${b.grade} класс`), el('p', 'cg-r-text cg-r-book', title));
            if (b.where.size) {
              const list = el('ul', 'cg-r-paras');
              for (const w of b.where.values()) {
                const li = el('li', '');
                li.append(el('span', 'cg-r-para-name', w.paragraph), el('span', 'cg-r-para-pages', w.pages), el('span', 'cg-r-para-ch', w.chapters.join(' · ')));
                list.append(li);
              }
              s.append(list);
            }
            s.append(el('p', 'cg-r-note cg-r-muted', b.verified ? 'Сверено со страницами учебника.' : b.where.size
              ? 'Параграфы — по оглавлению; формулировки учебника появятся после сверки со страницами законного экземпляра.'
              : `Со страницами учебника ещё не сверено: параграфы и формулировки появятся после сверки по законному экземпляру. Главы фильма: ${b.chapters.join(', ')}.`));
          }
        }
        const c = this.ix.chapters[this.chapter];
        if (c) {
          const g = c.fgosMarker, s = this.section(`Эта глава · ${c.title}`);
          const line = (name: string, items: string[]): void => { if (items.length) { const p = el('p', 'cg-r-text'); p.append(el('b', '', `${name}: `), document.createTextNode(items.join('; '))); s.append(p); } };
          line('Даты', g.datesToMemorize); line('Имена', g.keyFigures); line('Понятия', g.terms);
          if (g.examTakeaway) s.append(el('p', 'cg-r-text cg-r-take', g.examTakeaway));
          const acts = el('div', 'cg-r-acts'); acts.append(this.link('Экзамен по главе: даты, имена, понятия', { kind: 'exam' }, 'cg-a cg-r-cta-link')); s.append(acts);
        }
        /* the programme, the standard and the exams' codifiers: each line once, in the words of the document */
        const seen = new Set<string>();
        const refs = this.ix.chapters.flatMap((ch) => ch.fgosMarker.curriculumRefs ?? []).filter((r) => { const k = `${r.exam ?? ''}|${r.code ?? ''}|${r.wording}`; if (seen.has(k)) return false; seen.add(k); return true; });
        const groups: [string, (r: (typeof refs)[number]) => boolean][] = [
          ['Федеральная рабочая программа и стандарт', (r) => !r.exam && r.subject !== 'литература'],
          ['ОГЭ: кодификатор ФИПИ', (r) => r.exam === 'ОГЭ'], ['ЕГЭ: кодификатор ФИПИ', (r) => r.exam === 'ЕГЭ'],
          ['Литература в школе', (r) => !r.exam && r.subject === 'литература'],
        ];
        for (const [name, test] of groups) {
          const list = refs.filter(test);
          if (!list.length) continue;
          const s = this.section(name);
          for (const r of list) { if (r.code) s.append(el('p', 'cg-r-kick', `код ${r.code}`)); s.append(el('p', 'cg-r-text', r.wording), this.source(r.provenance)); }
        }
        const words = pkg.synchrony.filter((n) => n.lens === 'literature').sort((a, b) => a.date.start.localeCompare(b.date.start));
        if (words.length) { const s = this.section('Стихи и проза эпохи — к уроку литературы'); for (const n of words) s.append(this.item(n)); }
        return;
      }
      case 'articles': {
        this.head('Статьи и исследования', 'Что пишут учёные и музеи', 'Энциклопедия, исследования, монографии и музейные каталоги, по которым сверено всё на экране. Каждая строка открывает само издание.');
        const refs = this.references(), seen = new Set<string>();
        const all = pkg.sources.filter((x) => (x.sourceType === 'academic_monograph' || x.sourceType === 'encyclopedia' || x.sourceType === 'web_page' || x.sourceType === 'museum_catalog') && !seen.has(x.url ?? x.title) && !!seen.add(x.url ?? x.title));
        const groups: [string, (x: (typeof all)[number]) => boolean][] = [
          ['Исследования и монографии', (x) => x.sourceType === 'academic_monograph'],
          ['Энциклопедии', (x) => x.sourceType === 'encyclopedia'],
          ['Страницы музеев, фондов и порталов', (x) => x.sourceType === 'web_page'],
          ['Музеи и их каталоги', (x) => x.sourceType === 'museum_catalog'],
        ];
        groups.forEach(([name, test], i) => {
          const list = all.filter(test).sort((a, b) => (refs.get(b.id) ?? 0) - (refs.get(a.id) ?? 0) || a.title.localeCompare(b.title, 'ru'));
          if (!list.length) return;
          const d = el('details', 'cg-r-shelf'); d.open = i === 0;
          const sum = el('summary', ''); sum.append(el('span', '', name), el('b', '', String(list.length))); d.append(sum);
          for (const x of list) d.append(this.sourceRow(x, refs.get(x.id) ?? 0));
          this.body.append(d);
        });
        return;
      }
      case 'lessons': { this.pageLessons(); return; }
      case 'archive': {
        this.head('Архив', 'Документы, свидетели, карты, образы', 'Подлинные тексты эпохи — с изданием и страницей; карты и планы, по которым поставлено поле; полотна и гравюры с музейным титром.');
        const kinds: [EvidenceKind, string][] = [['official', 'Документы эпохи: приказы, донесения, манифесты'], ['witness', 'Свидетели: письма, дневники, воспоминания'], ['reflection', 'Отклики: стихи, проза, гравюры']];
        kinds.forEach(([k, name], i) => {
          const list = pkg.synchrony.filter((n) => n.kind === k).sort((a, b) => a.date.start.localeCompare(b.date.start));
          if (!list.length) return;
          const d = el('details', 'cg-r-shelf'); d.open = i === 0;
          const sum = el('summary', ''); sum.append(el('span', '', name), el('b', '', String(list.length))); d.append(sum);
          for (const n of list) d.append(this.item(n));
          this.body.append(d);
        });
        const refs = this.references();
        const maps = pkg.sources.filter((x) => x.sourceType === 'map_dataset' || /\bплан\b|карт[аы]|французск\w+ план|plan\b|carte/i.test(x.title));
        if (maps.length) {
          const d = el('details', 'cg-r-shelf');
          const sum = el('summary', ''); sum.append(el('span', '', 'Карты и планы'), el('b', '', String(maps.length))); d.append(sum);
          for (const x of maps) d.append(this.sourceRow(x, refs.get(x.id) ?? 0));
          this.body.append(d);
        }
        if (pkg.artworks.length) {
          const d = el('details', 'cg-r-shelf');
          const sum = el('summary', ''); sum.append(el('span', '', 'Полотна, гравюры, скульптура'), el('b', '', String(pkg.artworks.length))); d.append(sum);
          for (const a of pkg.artworks) {
            const row = el('div', 'cg-r-art');
            const l = a.label;
            row.append(el('p', 'cg-r-text', `${l.maker}. «${l.title}». ${l.dateLabel}`), el('p', 'cg-r-note', [l.medium, l.dimensions, l.collection, l.inventory ? `инв. ${l.inventory}` : ''].filter(Boolean).join(' · ')));
            row.append(el('p', 'cg-r-note', a.image ? `Изображение: ${a.image.credit} (${a.image.licence}).` : 'Изображение не показывается: для продукта нужно разрешение музея; титр — по записи собрания.'));
            row.append(this.source(a.provenance, true));
            d.append(row);
          }
          this.body.append(d);
        }
        return;
      }
      case 'home': {
        this.head('Атлас эпохи', pkg.title, 'Всё, что знает картридж: каждая строка открывается дальше.');
        const g = el('div', 'cg-r-tiles');
        const tile = (name: string, n: number, r: Route, note: string): void => { if (!n) return; const a = this.link('', r, 'cg-r-tile'); a.append(el('b', '', String(n)), el('span', '', name), el('small', '', note)); g.append(a); };
        tile('Люди', this.ix.people.size, { kind: 'index', what: 'people' }, 'кто где был день за днём');
        tile('Соединения', this.ix.forces.size, { kind: 'index', what: 'forces' }, 'состав, командиры, численность');
        tile('Оружие', this.ix.equipment.size, { kind: 'index', what: 'weapons' }, 'чертежи и характеристики');
        tile('Мундиры', this.ix.uniforms.size, { kind: 'index', what: 'uniforms' }, 'кто во что был одет');
        tile('Сражения', this.ix.battles.size, { kind: 'index', what: 'battles' }, 'поле по часам');
        tile('Эпоха', this.ix.epoch?.threads.length ?? 0, { kind: 'index', what: 'epoch' }, 'линии и переходы «привело к»');
        tile('Хроника', this.ix.chronicle.length, { kind: 'index', what: 'chronicle' }, 'день за днём');
        tile('Документы', pkg.synchrony.length, { kind: 'index', what: 'docs' }, 'дословно, с изданием и страницей');
        tile('Источники', pkg.sources.length, { kind: 'index', what: 'sources' }, 'по чему всё это сверено');
        this.body.append(g);
        return;
      }
      case 'people': {
        this.head('Атлас эпохи', 'Люди', 'Полководцы, государи, свидетели; у главных — путь по дням.');
        const sides = [...new Set([...this.ix.people.values()].map((p) => p.side))];
        for (const sd of sides) {
          const s = this.section(this.side(sd));
          for (const p of [...this.ix.people.values()].filter((x) => x.side === sd)) {
            const row = el('p', 'cg-r-row');
            row.append(this.link(p.short, { kind: 'person', id: p.id }), el('span', '', [p.rank, p.stops?.length ? `путь: ${p.stops.length}` : ''].filter(Boolean).join(' · ')));
            s.append(row);
          }
        }
        return this.emptyIf(this.ix.people.size);
      }
      case 'forces': {
        this.head('Атлас эпохи', 'Войска', 'Армии, корпуса и дивизии: командиры и численность по каждому источнику.');
        const tops = [...this.ix.forces.values()].filter((u) => !u.parentId || !this.ix.forces.has(u.parentId));
        for (const sd of [...new Set(tops.map((u) => u.side))]) {
          const s = this.section(this.side(sd));
          const tree = (u: ForceUnit, depth: number): void => {
            const row = this.unitLine(u); row.style.paddingLeft = `${depth * 1.1}rem`; s.append(row);
            for (const k of this.ix.childrenOf(u.id)) tree(k, depth + 1);
          };
          for (const u of tops.filter((x) => x.side === sd)) tree(u, 0);
        }
        return this.emptyIf(this.ix.forces.size);
      }
      case 'weapons': {
        this.head('Атлас эпохи', 'Оружие', 'Чертёж по размерам источника и характеристики; у каждого — пара для сравнения.');
        for (const [name, kinds] of WEAPON_GROUP) {
          const list = [...this.ix.equipment.values()].filter((x) => kinds.includes(x.kind));
          if (!list.length) continue;
          const s = this.section(name);
          for (const x of list) { const r = el('p', 'cg-r-row'); r.append(this.link(x.name, { kind: 'weapon', id: x.id }), el('span', '', x.sides.map((sd) => this.side(sd)).join(', '))); s.append(r); }
        }
        return this.emptyIf(this.ix.equipment.size);
      }
      case 'uniforms': {
        this.head('Атлас эпохи', 'Мундиры', 'Рядом — армии, которые встретились в 1812 году. Рисунки — реконструкция по описаниям источников.');
        for (const [name, arms] of ARM_GROUP) {
          const list = [...this.ix.uniforms.values()].filter((x) => arms.includes(x.arm));
          if (!list.length) continue;
          this.section(name).append(this.gallery(list));
        }
        return this.emptyIf(this.ix.uniforms.size);
      }
      case 'battles': {
        this.head('Атлас эпохи', 'Сражения', 'Поле по часам — там, где источники позволяют; остальные бои — в хронике.');
        if (this.ix.battles.size) {
          const s = this.section('Поле крупным планом');
          for (const b of this.ix.battles.values()) { const r = el('p', 'cg-r-row'); r.append(this.link(b.name, { kind: 'battle', id: b.id }), el('span', '', this.dateText(b.date))); s.append(r); }
        }
        const fights = this.ix.chronicle.filter((e) => e.kind === 'battle' || e.kind === 'combat' || e.kind === 'siege');
        if (fights.length) { const s = this.section('Все бои кампании'); for (const e of fights) s.append(this.eventLine(e)); }
        return this.emptyIf(this.ix.battles.size + fights.length);
      }
      case 'epoch': {
        const ep = this.ix.epoch;
        this.head('Атлас эпохи', 'Эпоха 1789–1815', 'Линии через всю эпоху — от революции до Священного союза. Каждый переход «привело к» стоит на словах источника.');
        for (const t of ep?.threads ?? []) {
          const s = this.section(t.title);
          t.items.forEach((r, i) => {
            s.append(this.epochRow(r));
            /* the passage to the next step of the same line, where the epoch has one */
            const next = t.items[i + 1];
            const k = next ? passagesOf(ep, r).out.find((p) => p.to.kind === next.kind && p.to.id === next.id) : undefined;
            if (k) { const p = el('p', 'cg-r-note cg-r-passage'); p.append(document.createTextNode(`↓ ${k.text} `), sourceButton(this.ix, { provenance: k.provenance })); s.append(p); }
          });
        }
        return this.emptyIf(ep?.threads.length ?? 0);
      }
      case 'chronicle': {
        this.head('Атлас эпохи', 'Хроника', 'День за днём: бои, решения, люди.');
        let month = '';
        let s: HTMLElement | null = null;
        for (const e of this.ix.chronicle) {
          const m = formatMonths(e.date.start, undefined, ' г.', this.ix.dual);
          if (m !== month || !s) { month = m; s = this.section(m); }
          s.append(this.eventLine(e));
        }
        return this.emptyIf(this.ix.chronicle.length);
      }
      case 'docs': {
        this.head('Атлас эпохи', 'Документы', 'Каждая выдержка прочитана дважды по изданию; глава за главой.');
        this.ix.chapters.forEach((c, i) => {
          const list = this.ix.nodesOf(i);
          if (!list.length) return;
          const s = this.section(`${c.title} · ${c.dateDisplay}`);
          for (const n of list) s.append(this.item(n));
        });
        return;
      }
      case 'sources': {
        this.head('Атлас эпохи', 'Источники', 'Всё на экране ссылается на эти издания — с томом, страницей или инвентарным номером.');
        const refs = this.references();
        const marks = { V: 0, S: 0, U: 0 };
        for (const m of JSON.stringify(pkg).matchAll(/"certainty":"([VSU])"/g)) marks[m[1] as Certainty]++;
        const sum = el('p', 'cg-r-life');
        sum.textContent = `Ссылок на источники: ${thousands(marks.V + marks.S + marks.U)} — сверено по изданию ${thousands(marks.V)}, по надёжному изданию ${thousands(marks.S)}, ещё не сверено ${thousands(marks.U)}.`;
        this.body.append(sum);
        for (const note of pkg.methodNotes ?? []) this.body.append(el('p', 'cg-r-note', note));
        const kinds = [...new Set(pkg.sources.map((s) => s.sourceType))];
        for (const k of kinds) {
          const s = this.section(SOURCE_NAME[k]);
          for (const r of pkg.sources.filter((x) => x.sourceType === k)) {
            const p = el('p', 'cg-card-src');
            p.append(el('b', '', r.authorOrInstitution), document.createTextNode(` ${sentences(r.title, r.note ?? '')} Ссылок: ${refs.get(r.id) ?? 0}.`));
            if (r.url) { const a = el('a', 'cg-a cg-r-out', 'Где прочитано'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; p.append(a); }
            s.append(p);
          }
        }
        return;
      }
    }
  }
  /** A book, an article or a museum's record, as one line of a shelf: who, what, how often the screen leans on it, and the way to it. */
  /* ───────── 2.3: lessons ───────── */
  private pageLessons(): void {
    const pkg = this.ix.pkg, sheets = pkg.archive ?? [], fires = pkg.fires ?? [];
    this.head('Уроки', 'Урок за три минуты', 'Вид с земли → другой взгляд в тот же час → оригинал → вывод учеников. Каждая строка — с изданием и страницей.');
    for (const l of pkg.lessons ?? []) {
      const s = this.section(l.title, 'cg-r-lesson');
      const q = el('div', 'cg-r-lq');
      q.append(el('p', '', `Средняя школа: ${l.questions.middle}`), el('p', '', `Старшие классы: ${l.questions.senior}`));
      if (l.kind === 'ground' && l.battleId) {
        const time = l.minute ?? '10:00';
        s.append(el('p', 'cg-r-sub', `Бородино, ${time}: встаньте на землю и смените взгляд — час останется тем же.`));
        const row = el('div', 'cg-r-acts');
        for (const p of l.perspectives ?? []) row.append(this.action(p.label, () => this.act.ground?.(l.battleId!, time, p.id)));
        s.append(row, q);
      } else {
        s.append(q);
        const pts: { lat: number; lng: number }[] = [];
        const ol = el('ol', 'cg-r-steps');
        for (const st of l.steps ?? []) {
          const li = el('li');
          const node = st.nodeId ? pkg.synchrony.find((n) => n.id === st.nodeId) : undefined;
          const f = st.fireId ? fires.find((x) => x.id === st.fireId) : undefined;
          if (node) {
            li.append(el('span', 'cg-r-meta', `${this.dateText(node.date)} · ${node.place?.name ?? ''}`), el('b', 'cg-r-hl', st.title));
            if (node.excerpt) li.append(el('q', 'cg-r-lede', node.excerpt.text));
            const src = this.ix.provenance(node.provenance);
            li.append(el('span', 'cg-r-by', `${node.excerpt?.speaker ?? ''} · ${src.title}, ${src.citation_detail} · ${src.certainty}`));
            if (node.place?.coord) pts.push(node.place.coord);
            const go = this.link('Открыть запись', { kind: 'doc', id: node.id }); li.append(go);
          } else if (f) {
            li.append(el('span', 'cg-r-meta', `${f.when.label} · ${f.kind === 'observation' ? 'наблюдение огня' : 'итоговый учёт'} · локализация: ${LOC_NAME[f.localisation]}`), el('b', 'cg-r-hl', st.title));
            li.append(el('q', 'cg-r-lede', f.observed));
            if (f.observer) { li.append(el('span', 'cg-r-by', `Откуда видел: ${f.observer.name}; ${f.observer.placed}`)); pts.push(f.observer.coord); }
            if (f.note) li.append(el('span', 'cg-r-by', f.note));
            const src = this.ix.provenance(f.provenance);
            li.append(el('span', 'cg-r-by', `${src.author_or_institution ? `${src.author_or_institution}. ` : ''}${src.title}, ${src.citation_detail} · ${src.certainty}`));
          }
          if (st.note) li.append(el('p', 'cg-r-note', st.note));
          ol.append(li);
        }
        if (pts.length > 1) s.append(this.action('Показать путь на глобусе', () => this.act.route(pts)));
        s.append(ol);
        if (l.map) {
          const m = el('div', 'cg-r-map');
          m.append(el('h3', '', `Оригинал: ${l.map.title}`));
          for (const c of l.map.copies) {
            const a = el('a', 'cg-a', `${c.holder}${c.callNumber ? `, шифр ${c.callNumber}` : ''}`) as HTMLAnchorElement;
            a.href = c.url; a.target = '_blank'; a.rel = 'noopener';
            const p = el('p', ''); p.append(a, el('span', 'cg-r-by', ` — ${c.note}`)); m.append(p);
          }
          if (l.map.status) m.append(el('p', 'cg-r-note', l.map.status));
          const tasks = el('ol', ''); for (const t of l.map.legendTasks) tasks.append(el('li', '', t));
          m.append(el('p', 'cg-r-meta', 'Чтение легенды'), tasks);
          s.append(m);
        }
      }
      for (const id of l.archive ?? []) {
        const a = sheets.find((x) => x.id === id);
        if (!a) continue;
        const fig = el('figure', 'cg-r-sheet');
        const img = el('img') as HTMLImageElement; img.src = `${this.act.textures ?? 'tex/'}${a.file}`; img.alt = `${a.title}, ${a.date}`; img.loading = 'lazy';
        const cap = el('figcaption');
        const card = el('a', 'cg-a', 'Карточка предмета') as HTMLAnchorElement; card.href = a.itemUrl; card.target = '_blank'; card.rel = 'noopener';
        cap.append(el('b', '', a.title), el('span', 'cg-r-meta', a.shot), el('span', 'cg-r-by', `${a.creator}, ${a.date} · ${a.institution} · ${a.callNumber} · ${a.rights}`), card);
        fig.append(img, cap); s.append(fig);
      }
    }
  }

  private sourceRow(x: (typeof this.ix.pkg.sources)[number], refs: number): HTMLElement {
    const p = el('p', 'cg-card-src cg-r-srcrow');
    p.append(el('b', '', x.authorOrInstitution), document.createTextNode(` ${sentences(x.title)}${refs ? ` Ссылок на экране: ${refs}.` : ''}`));
    if (x.url) { const a = el('a', 'cg-a cg-r-out', 'Открыть'); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; p.append(a); }
    return p;
  }
  /** A chapter or an event of the epoch, as one row: its date and its name, opening its page or the film at it. */
  private epochRow(r: EpochRef): HTMLElement {
    if (r.kind === 'event') { const e = this.ix.chronicle.find((x) => x.id === r.id); if (e) return this.eventLine(e); }
    if (r.kind === 'node') {
      const n = this.ix.nodes.get(r.id), row = el('p', 'cg-r-row');
      if (n) row.append(el('span', 'cg-r-date', this.whenOf(n)), this.link(n.headline, { kind: 'doc', id: n.id }));
      return row;
    }
    const c = this.ix.chapters.find((x) => x.id === r.id), row = el('p', 'cg-r-row');
    if (!c) return row;
    row.append(el('span', 'cg-r-date', formatSpan(c.date.start, c.date.end, '', this.ix.dual, c.dateStyle)), this.action(`Глава «${c.title}»`, () => this.seekTo(c.narrativeBeats[0]?.date?.start ?? c.date.start), 'cg-a'));
    return row;
  }
  /** What a thing grew from and what it led to, each passage in its own words with the source it rests on; and its lines. */
  private passages(ref: EpochRef): void {
    const ep = this.ix.epoch, { in: from, out: to } = passagesOf(ep, ref);
    const block = (title: string, list: typeof from, end: 'from' | 'to'): void => {
      if (!list.length) return;
      const s = this.section(title);
      for (const k of list) {
        s.append(this.epochRow(k[end]));
        const p = el('p', 'cg-r-note cg-r-passage'); p.append(document.createTextNode(`${k.text} `), sourceButton(this.ix, { provenance: k.provenance })); s.append(p);
      }
    };
    block('Выросло из', from, 'from');
    block('Привело к', to, 'to');
    const lines = threadsOf(ep, ref);
    if (lines.length) {
      const s = this.section('Линии эпохи');
      const acts = el('div', 'cg-r-acts');
      for (const t of lines) acts.append(this.link(t.title, { kind: 'index', what: 'epoch' }, 'cg-a'));
      s.append(acts);
    }
  }
  private eventLine(e: ChronicleEvent): HTMLElement {
    const row = el('p', 'cg-r-row');
    const d = e.date, when = d.precision === 'year' ? d.start.slice(0, 4) : d.precision === 'month' || d.precision === 'season' ? formatMonths(d.start, d.end, '', this.ix.dual) : formatDual(d.start, d.end, '', this.ix.dual);
    row.append(el('span', 'cg-r-date', when), this.link(e.title, { kind: 'event', id: e.id }));
    return row;
  }
  private references(): Map<string, number> {
    if (this.refs) return this.refs;
    const m = new Map<string, number>();
    for (const x of JSON.stringify(this.ix.pkg).matchAll(/"sourceId":"([^"]+)"/g)) m.set(x[1]!, (m.get(x[1]!) ?? 0) + 1);
    return (this.refs = m);
  }
  private emptyIf(n: number): void {
    if (!n) this.body.append(el('p', 'cg-r-empty', 'Раздел ещё пуст: в картридж попадает только сверенное по изданию.'));
  }
  private missing(): void { this.body.append(el('p', 'cg-r-empty', 'Такой страницы в картридже нет.')); }
}

/** Which of the five shelves a page belongs to. */
/** The shelves a page reads: the day and a document — the grid and the people; any other page may name anything. */
function shelvesOf(r: Route): ShelfName[] {
  return r.kind === 'day' || r.kind === 'doc' ? ['synchrony', 'people'] : SHELF_NAMES;
}
function sectionOf(r: Route): IndexKind | 'day' | null {
  switch (r.kind) {
    case 'person': case 'unit': case 'weapon': case 'uniform': case 'battle': case 'event': return 'home';
    case 'doc': return 'archive'; case 'exam': return 'textbook'; case 'day': return 'day';
    case 'index': return r.what === 'docs' ? 'archive' : r.what === 'sources' ? 'articles' : r.what === 'textbook' || r.what === 'articles' || r.what === 'archive' || r.what === 'lessons' ? r.what : 'home';
  }
}
const FAMILY: Record<EquipmentItem['kind'], string> = {
  cannon: 'gun', unicorn: 'gun', howitzer: 'gun', mortar: 'gun', musket: 'fire', rifle: 'fire', carbine: 'fire', pistol: 'pistol',
  sabre: 'blade', sword: 'blade', sidearm: 'blade', bayonet: 'bayonet', lance: 'lance',
};
const sameFamily = (a: EquipmentItem['kind'], b: EquipmentItem['kind']): boolean => FAMILY[a] === FAMILY[b];
const armGroup = (arm: string): string => ARM_GROUP.find(([, list]) => list.includes(arm))?.[0] ?? arm;
export type { TacticalBattle };
