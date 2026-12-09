/* globe/personcard.ts — a person's card over the globe, and the medallion a head of state is marked with.

   The card is the short answer to «who is this, where is he today, what is he doing»: the title, the role, the place of the
   film's day by his record (or, for a head of state without a record for the day, the seat of his court — said to be that and
   no more), what the chronicle has of him on this day, what the sources say of his look, the museum's record of a portrait
   (a record, not a picture), and the source under every line. Its sheet is `cg-person-card`; the look of the sheet is the
   interface's (ui/styles), only its bones are set here.

   The medallion is a cameo drawn from the same record of the look as the figure on the ground (schema 2.4): the hat's shape,
   the coat's colour where a source names it, hatching where none does. It is a sign, not a likeness. */
import type { EraIndex } from '../core/era';
import { formatDualDay, isoToJdn, jdnToIso } from '../core/calendar';
import type { Evidence, PersonFigure, Provenance } from '../types/chronoglobe';
import { scenesOf, scenesRead, type SceneFile } from '../core/scenes';
import './personcard.css';

const EV: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
/** the kinds of the chronicle's events that make a man's main scenes: fights, treaties, decisions */
const MOMENT = new Set(['battle', 'combat', 'siege', 'diplomacy', 'decision']);
const LETTER = 'A-Za-zА-Яа-яЁё';
/** How a side's list of commanders names a person: a sovereign by his name and number («Наполеон I»), anyone else by his surname
    («Раевский» in «Н. Н. Раевский (7-й корпус)»), with the initials where two of the roster share it (the Tuchkovs). */
function namer(short: string, roster: Iterable<{ short: string }>): RegExp {
  const surname = (x: string): string => (x.split(' ').filter((w) => !w.endsWith('.')).find((w) => /^[А-ЯЁA-Z]/.test(w)) ?? x).split('-')[0]!;
  const regnal = /\s[IVX]+$/.test(short);
  const twins = !regnal && [...roster].filter((q) => surname(q.short) === surname(short)).length > 1;
  const key = regnal || twins ? short : surname(short);
  return new RegExp(`(?<![${LETTER}])${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![${LETTER}])`, 'u');
}
const PART: Record<string, string> = { coat: 'Мундир', waistcoat: 'Жилет и штаны', trousers: 'Панталоны', headgear: 'Головной убор', overcoat: 'Верхнее платье', sash: 'Шарф', orders: 'Ордена', hair: 'Волосы', build: 'Рост и сложение', horse: 'Конь', face: 'Лицо', other: 'При нём' };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const col = (c?: string): string | null => (!c || c === 'unknown' ? null : c.split('/')[0] ?? null);

/** The cameo of a person: bust, hat and coat by his record; `id` keeps the hatching's pattern apart from other medallions'. */
export function cameo(p: { figure?: Pick<PersonFigure, 'drawing' | 'over' | 'hair' | 'stars'> }, id: string): string {
  const f = p.figure, d = f?.drawing;
  const hatch = `url(#h-${id})`;
  const coat = col(f?.over?.colour) ?? col(d?.coat) ?? hatch, hatC = col(d?.headgearColour) ?? hatch, collar = col(d?.collar ?? d?.facing);
  const kind = d?.headgear ?? 'none';
  const hat = kind === 'bicorne' ? `<path d="M5 15.5c4-6.5 9-9 15-9s11 2.5 15 9c-5-2-10-3-15-3s-10 1-15 3z" fill="${hatC}" stroke="#0b0d11" stroke-width=".6"/>`
    : kind === 'forage-cap' ? `<path d="M11.5 14.5c0-2 .5-3.6 1-4.6-1.2-1.2 2-3.4 7.5-3.4s8.700 2.200 7.500 3.400c.5 1 1 2.600 1 4.600z" fill="${hatC}" stroke="#0b0d11" stroke-width=".6"/>`
    : kind === 'none' ? '' : `<rect x="12.500" y="5" width="15" height="10" rx="2" fill="${hatC}" stroke="#0b0d11" stroke-width=".6"/>`;
  const hair = col(f?.hair?.colour) && kind === 'none' ? `<path d="M12.600 17c0-6 3.200-9 7.400-9s7.400 3 7.400 9c-2-3-4.400-4.200-7.400-4.200S14.600 14 12.600 17z" fill="${col(f?.hair?.colour)}"/>` : '';
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><pattern id="h-${id}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="3" fill="#b9b3a6"/><rect width="1" height="3" fill="#6f6a60"/></pattern><clipPath id="c-${id}"><circle cx="20" cy="20" r="18.500"/></clipPath></defs>`
    + `<circle cx="20" cy="20" r="18.500" fill="#10141b"/><g clip-path="url(#c-${id})">`
    + `<path d="M4 41c0-9 6-13.500 16-13.500S36 32 36 41z" fill="${coat}" stroke="#0b0d11" stroke-width=".6"/>`
    + (collar ? `<path d="M15 28.500c1.500 1.600 3.200 2.300 5 2.300s3.500-.7 5-2.300l-.6-2.700h-8.800z" fill="${collar}"/>` : '')
    + (f?.stars ? '<circle cx="13.500" cy="34" r="1.700" fill="#d9d9d2"/>' : '')
    + `<ellipse cx="20" cy="19.500" rx="6.600" ry="8.200" fill="#c79f82"/>${hair}${hat}</g></svg>`;
}

export class PersonCard {
  readonly el = el('section', 'cg-person-card');
  private id = '';
  private dayKey = -1;
  private waiting = '';
  private lastDay = 0;

  /** the scenes after paintings (core/scenes.ts): a person's «главные сцены» on his card */
  private scenes: SceneFile | null = null;

  constructor(root: HTMLElement, private readonly ix: EraIndex, private readonly page: (id: string) => void, private readonly scene: (id: string) => void = () => undefined, private readonly moment: (id: string) => void = () => undefined) {
    void scenesRead(ix.pkg.eraId).then((f) => { this.scenes = f; if (f?.scenes.length && !this.el.hidden) { this.dayKey = -1; this.fill(this.lastDay); } });
    this.el.hidden = true;
    this.el.setAttribute('role', 'dialog');
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.el.addEventListener('click', (e) => e.stopPropagation());
    this.el.addEventListener('wheel', (e) => e.stopPropagation());
    root.append(this.el);
  }

  get open(): string { return this.el.hidden ? '' : this.id; }

  show(id: string, day: number, x: number, y: number, width: number, height: number): void {
    this.id = id; this.dayKey = -1;
    this.el.hidden = false;
    this.fill(day);
    const w = Math.min(380, width - 24), h = Math.min(this.el.offsetHeight || 420, height - 24);
    const left = x + 24 + w > width ? Math.max(12, x - 24 - w) : x + 24, top = Math.max(12, Math.min(height - h - 12, y - 60));
    this.el.style.transform = `translate3d(${left.toFixed(0)}px, ${top.toFixed(0)}px, 0)`;
  }
  hide(): void { this.el.hidden = true; }

  /** The card follows the film: a new day, a new «where he is today». */
  fill(day: number): void {
    if (this.el.hidden) return;
    this.lastDay = day;
    const key = Math.floor(day + 0.5);
    if (key === this.dayKey) return;
    this.dayKey = key;
    const p = this.ix.people.get(this.id);
    if (!p) {
      /* his record stands on the people's shelf: one line while it is read, the card when it is in */
      const entry = this.ix.roster.get(this.id), id = this.id;
      if (!entry) { this.hide(); return; }
      this.dayKey = -1;
      if (this.waiting === id) return;
      this.waiting = id;
      this.el.replaceChildren(el('p', 'cg-pc-wait', `${entry.short} — запись загружается…`));
      this.ix.need('people', 'battles').then(() => { if (this.waiting === id) { this.waiting = ''; this.fill(day); } })
        .catch(() => { if (this.waiting === id) { this.waiting = ''; this.el.replaceChildren(el('p', 'cg-pc-wait', 'Запись не загрузилась: проверьте соединение и откройте карточку снова.')); } });
      return;
    }
    const ix = this.ix, iso = jdnToIso(key), dual = ix.dual;
    /* the source of a line in the layer of knowledge, one touch away (the owner's decision of 8 December 2026) */
    const src = (pv: Provenance): HTMLElement => {
      const s = ix.provenance(pv), d = el('details', 'cg-pc-src');
      d.append(el('summary', '', 'Источник'), el('small', '', `${s.author_or_institution ? `${s.author_or_institution}. ` : ''}${s.title.split(' — ')[0]}. ${s.citation_detail} · ${s.certainty}`));
      return d;
    };
    const line = (head: string, text: string, pv?: Provenance, ev?: Evidence): HTMLElement => {
      const row = el('p', 'cg-pc-line');
      row.append(el('b', '', `${head} `), text);
      if (ev) row.append(el('i', `cg-ev cg-ev-${ev}`, EV[ev]));
      if (pv) row.append(src(pv));
      return row;
    };
    const x = el('button', 'cg-pc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Закрыть'); x.addEventListener('click', () => this.hide());
    const head = el('header', 'cg-pc-head');
    const medal = el('span', 'cg-pc-medal'); medal.innerHTML = cameo(p, `card-${p.id}`);
    const names = el('div');
    names.append(el('h3', '', p.name), el('p', 'cg-pc-rank', [p.realm ? `${p.realm.title} · ${p.realm.realm}` : p.rank, p.nameOriginal].filter(Boolean).join(' · ')));
    head.append(medal, names, x);
    const body = el('div', 'cg-pc-body');
    /* where he is on the film's day */
    const fix = ix.personAt(p.id, day);
    const today = el('section', 'cg-pc-today');
    today.append(el('p', 'cg-pc-kick', `Сегодня · ${formatDualDay(iso, ' г.', dual)}`));
    if (fix) today.append(line(fix.moving ? 'В пути:' : `${fix.stop.place.name}.`, fix.moving ? `${fix.stop.place.name} → ${fix.next?.place.name ?? '…'}` : fix.stop.what ?? '', fix.stop.provenance));
    else if (p.realm) today.append(line(`${p.realm.seat.name}.`, 'Столица двора. Где был он сам в этот день, записи пакета не говорят.', undefined, 'reconstruction'));
    else today.append(line('', 'На этот день записи пакета о нём молчат.'));
    for (const e of ix.chronicle) {
      if (!(e.personIds ?? []).includes(p.id)) continue;
      const a = isoToJdn(e.date.start), b = isoToJdn(e.date.end ?? e.date.start);
      if (key >= a && key <= b) today.append(line(`${e.title}.`, e.text, e.provenance));
    }
    for (const b of ix.battles.values()) {
      const a = isoToJdn(b.date.start), z = isoToJdn(b.date.end ?? b.date.start);
      if (key < a || key > z) continue;
      for (const h of b.hq) if (h.personId === p.id) today.append(line(`${b.name}, ${h.timeLabel ?? h.time}.`, h.place, h.provenance, h.evidence));
    }
    body.append(today, line('Роль.', p.role, p.roleProvenance));
    /* his main scenes: first where a painting of the time shows him, or the men he leads, or the town he was in that day (a scene
       set up after the sheet); then the film's moments where the chronicle names him — a touch takes the film there */
    const mine = scenesOf(this.scenes, p.id);
    const named = namer(p.short, ix.roster.values());
    const moments = ix.chronicle.filter((e) => MOMENT.has(e.kind) && ((e.personIds ?? []).includes(p.id) || (e.sides ?? []).some((sd) => (sd.commanders ?? []).some((c) => named.test(c)))));
    if (mine.length || moments.length) {
      const sc = el('section', 'cg-pc-scenes');
      sc.append(el('p', 'cg-pc-kick', 'Главные сцены'));
      for (const { scene, role } of mine) {
        const b = el('button', 'cg-pc-scene'); b.type = 'button';
        b.append(el('b', '', scene.title), el('span', '', `по картине · ${formatDualDay(scene.date, ' г.', dual)} · ${role}`));
        b.addEventListener('click', () => this.scene(scene.id));
        sc.append(b);
      }
      if (moments.length) {
        const ol = el('ol', 'cg-pc-moments');
        /* in the order of the days; the one of the film's day lit; past eight, the rest behind one touch */
        const SHOW = 8;
        moments.forEach((e, i) => {
          const a = isoToJdn(e.date.start), z = isoToJdn(e.date.end ?? e.date.start);
          const li = el('li', key >= a && key <= z ? 'cg-pc-now' : '');
          const b = el('button', 'cg-pc-moment'); b.type = 'button';
          b.append(el('span', '', e.date.start.slice(0, 4)), el('b', '', e.title), el('small', '', e.place?.name ?? ''));
          b.title = `${formatDualDay(e.date.start, ' г.', dual)}${e.place ? ` · ${e.place.name}` : ''}`;
          b.addEventListener('click', () => this.moment(e.id));
          if (i >= SHOW) li.hidden = true;
          li.append(b); ol.append(li);
        });
        sc.append(el('p', 'cg-pc-sub', 'В фильме'), ol);
        if (moments.length > SHOW) {
          const all = el('button', 'cg-pc-all', `Ещё ${moments.length - SHOW}`); all.type = 'button';
          all.addEventListener('click', () => { for (const li of ol.children) (li as HTMLElement).hidden = false; all.remove(); });
          sc.append(all);
        }
      }
      body.append(sc);
    }
    const f = p.figure;
    if (f) {
      const look = el('section', 'cg-pc-look');
      look.append(el('p', 'cg-pc-kick', 'Облик по источникам'));
      for (const q of f.parts) look.append(line(`${PART[q.part] ?? 'Деталь'}.`, q.text, q.provenance, q.evidence));
      body.append(look);
    } else body.append(line('Облик.', 'Описания с изданием и страницей в пакете нет: знак не раскрашен.', undefined, 'reconstruction'));
    if (p.portrait) body.append(line('Портрет (запись музея).', `${p.portrait.maker}. ${p.portrait.title}${p.portrait.date ? `, ${p.portrait.date}` : ''}. ${p.portrait.collection}${p.portrait.inventory ? `, ${p.portrait.inventory}` : ''}.`, p.portrait.provenance));
    const more = el('button', 'cg-pc-more', 'Вся страница: путь, должности, документы'); more.type = 'button';
    more.addEventListener('click', () => { this.hide(); this.page(p.id); });
    this.el.replaceChildren(head, body, more);
    this.el.setAttribute('aria-label', p.name);
  }

  dispose(): void { this.el.remove(); }
}
