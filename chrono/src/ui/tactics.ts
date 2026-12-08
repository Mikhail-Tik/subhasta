/* ui/tactics.ts — «Тактика сверху»: the panel of the layer that opens over a battle's plan (and over its ground at 1:1) and
   closes again (×, Esc, the same button).

   One thought at a time. The panel opens on the summary — who, where, when, how it ended, with the source of the ending — and
   keeps the depth one step away, a page at a time: «Замысел» (each side's plan, side by side), «Ход» (the phases in the order
   of their hours with the numbers of their arrows; a touch moves the battle's clock there and lights those arrows), «Сравнение»
   (formation, technique, strength, loss — side by side, each line with its source). Everything is core/tactics.ts's reading of
   the cartridge's records: the panel writes no fact of its own.

   The page mounts it with `mountTactics`; a window with a strip of tabs takes `sheet()` instead of the panel's own button. */
import './styles/tactics.css';
import { formatDual } from '../core/calendar';
import type { EraIndex } from '../core/era';
import { phaseAt, readTactics, type Move, type SideStory, type Tactics, type Term } from '../core/tactics';
import type { BattlePhase, Evidence, Provenance, TacticalBattle } from '../types/chronoglobe';
import { men } from './format';

export interface TacticsHooks {
  /** the layer goes on or off: the page draws it on the plan and, where the ground is open, turns the ground's eye straight down */
  layer(on: boolean): void;
  /** a phase is picked (an index into the tactics' phases, -1 for none): the plan lights its arrows */
  focus(phase: number): void;
  /** the battle's clock goes to a minute */
  seek(minutes: number): void;
}
export interface TacticsPanel {
  readonly element: HTMLElement;
  readonly open: boolean;
  /** offered now: a battle is on the screen and its records hold a move or a plan */
  readonly available: boolean;
  set(battle: TacticalBattle | null): void;
  toggle(on?: boolean): void;
  /** the battle's clock moved: the phase it stands in is marked */
  update(minutes: number): void;
  /** for a window with tabs (ui/dock.ts): the panel as one sheet; the panel's own button steps aside */
  sheet(): { id: string; label: string; hint: string; panel: HTMLElement; shown(): boolean; open(): void; close(): void; order: number };
  dispose(): void;
}

const EVIDENCE: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
const PAGES = [['summary', 'Сводка'], ['plan', 'Замысел'], ['course', 'Ход'], ['compare', 'Сравнение']] as const;
type PageId = (typeof PAGES)[number][0];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const hhmm = (m: number): string => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

export function mountTactics(host: HTMLElement, ix: EraIndex, hooks: TacticsHooks): TacticsPanel {
  const panel = el('section', 'cg-tactics');
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Тактика сверху');
  const button = el('button', 'cg-tactics-open');
  button.type = 'button'; button.hidden = true;
  button.innerHTML = '<svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 9.5h12M9 4l6 5.5L9 11" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M17 2.5v7" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 1.6"/></svg><span>Тактика сверху</span>';
  button.title = 'Стрелки атак и отходов, линии развёртывания, замысел сторон (T). Закрыть — ещё раз, × или Esc.';
  button.setAttribute('aria-pressed', 'false');
  host.append(button, panel);

  let battle: TacticalBattle | null = null, tactics: Tactics | null = null;
  let open = false, docked = false, page: PageId = 'summary', picked = -1, now = 0, current = -2;

  /* `brief`: the place in the edition without the quotation (the words stand beside it already) */
  const cite = (p: Provenance, evidence?: Evidence, brief = false): HTMLElement => {
    const s = ix.provenance(p), line = el('small', 'cg-tc-src');
    const detail = brief ? s.citation_detail.split(/[:;]?\s*[«“"]/)[0]! : s.citation_detail;
    line.textContent = `${s.author_or_institution ? `${s.author_or_institution}. ` : ''}${s.title}. ${detail}`;
    line.append(el('b', '', ` · ${s.certainty}`));
    if (evidence) line.append(el('i', `cg-tc-ev cg-tc-${evidence}`, EVIDENCE[evidence]));
    return line;
  };
  const colour = (side: string): string => `var(--${ix.pkg.factions.find((f) => f.id === side)?.color ?? 'parchment'})`;
  const phaseBlock = (p: BattlePhase, head?: string): HTMLElement => {
    const box = el('div', 'cg-tc-text');
    if (head) box.append(el('h4', '', head));
    box.append(el('p', '', p.text), cite(p.provenance, p.evidence));
    return box;
  };
  const none = (text: string): HTMLElement => el('p', 'cg-tc-none', text);
  const sideHead = (s: SideStory): HTMLElement => {
    const h = el('h3', 'cg-tc-side');
    h.style.setProperty('--side', colour(s.side));
    h.append(el('span', '', s.label));
    if (s.chiefs.length) h.append(el('em', '', s.chiefs.join(', ')));
    return h;
  };
  const columns = (t: Tactics, fill: (s: SideStory) => HTMLElement[]): HTMLElement => {
    const grid = el('div', 'cg-tc-cols');
    for (const s of t.sides) { const col = el('div', 'cg-tc-col'); col.append(sideHead(s), ...fill(s)); grid.append(col); }
    return grid;
  };
  const figures = (list: SideStory['strengths'], empty: string): HTMLElement[] => list.length ? list.map((f) => {
    const row = el('div', 'cg-tc-fig');
    row.append(el('b', '', f.men ? men(f.men) : '—'), el('span', '', f.guns ? `${f.what}; орудий — ${f.guns}` : f.what), cite(f.provenance));
    return row;
  }) : [none(empty)];
  const termRows = (terms: Term[], kind: Term['kind'], empty: string): HTMLElement[] => {
    const list = terms.filter((x) => x.kind === kind);
    return list.length ? list.map((x) => { const row = el('div', 'cg-tc-term'); row.append(el('b', '', x.label), el('q', '', x.words), cite(x.source, undefined, true)); return row; }) : [none(empty)];
  };
  const moveLine = (m: Move): HTMLElement => {
    const li = el('li', `cg-tc-move cg-tc-${m.kind}`);
    li.style.setProperty('--side', colour(m.unit.side));
    li.append(el('b', '', String(m.order)), el('span', '', `${m.from ? `${hhmm(m.start)}–` : ''}${hhmm(m.end)} · ${m.unit.name}${m.unit.commander ? ` (${m.unit.commander})` : ''} — ${m.kind === 'attack' ? (m.from ? 'атака' : 'атака; откуда шла часть, записи не говорят') : 'отход'}${m.terms.length ? ` · ${m.terms.map((x) => x.label).join(', ')}` : ''}`));
    return li;
  };

  const pages: Record<PageId, (t: Tactics) => HTMLElement[]> = {
    /* who, where, when, how it ended */
    summary: (t) => {
      const b = t.battle, out: HTMLElement[] = [];
      const who = el('p', 'cg-tc-who');
      t.sides.forEach((s, i) => {
        if (i) who.append(el('i', '', ' против '));
        const one = el('span'); one.style.setProperty('--side', colour(s.side));
        one.textContent = s.chiefs.length ? s.chiefs.join(', ') : s.label;
        who.append(one);
      });
      out.push(who);
      const facts = el('dl', 'cg-tc-facts');
      const fact = (k: string, v: string): void => { facts.append(el('dt', '', k), el('dd', '', v)); };
      fact('Когда', formatDual(b.date.start, b.date.end, ' г.', ix.dual));
      const places = b.features.filter((f) => f.kind === 'town' || f.kind === 'village').slice(0, 3).map((f) => f.name.replace(/\s*\([^)]*\)/g, ''));
      fact('Где', `${places.length ? `${places.join(', ')} · ` : ''}${b.centre.lat.toFixed(3)}° с. ш., ${b.centre.lng.toFixed(3)}° в. д.`);
      for (const s of t.sides) if (s.strengths[0]?.men) fact(s.label, `${men(s.strengths[0].men)} — ${s.strengths[0].what}`);
      out.push(facts);
      out.push(...(t.outcome.length ? t.outcome.map((p) => phaseBlock(p, 'Чем кончилось')) : [none('Записи итога с источником в пакете пока нет.')]));
      const more = el('p', 'cg-tc-more');
      const n = t.moves.length, a = t.moves.filter((m) => m.from).length;
      more.textContent = `На плане: ${n ? `${n} ${n === 1 ? 'запись' : 'записей'} атак и отходов (стрелок — ${a})` : 'записей атак и отходов нет'}${t.lines.length ? ', линии развёртывания в начале и в конце боя' : ''}. Дальше — «Замысел», «Ход», «Сравнение».`;
      out.push(more);
      return out;
    },
    plan: (t) => [columns(t, (s) => s.plans.length ? s.plans.map((p) => phaseBlock(p, p.title)) : [none('Записи замысла с источником в пакете пока нет.')])],
    /* the phases in the order of their hours, each with its arrows */
    course: (t) => {
      const list = el('ol', 'cg-tc-phases');
      t.phases.forEach((p, k) => {
        const li = el('li'), head = el('button', 'cg-tc-phase');
        head.type = 'button'; head.dataset.phase = String(k);
        /* the hour as the source says it, where its words are short; else the clock's (the words stand under the title once picked) */
        const said = p.phase.timeLabel && p.phase.timeLabel.length <= 11 ? p.phase.timeLabel : hhmm(p.minute);
        const time = el('time', '', said);
        if (p.phase.timeLabel) time.title = p.phase.timeLabel;
        head.append(time, el('span', '', p.phase.title));
        if (p.moves.length) head.append(el('i', '', p.moves.map((m) => m.order).join(' · ')));
        li.append(head);
        if (k === picked) {
          li.classList.add('cg-tc-picked');
          li.append(phaseBlock(p.phase));
          if (p.moves.length) { const ul = el('ul', 'cg-tc-moves'); ul.append(...p.moves.map(moveLine)); li.append(ul); }
        }
        list.append(li);
      });
      const key = el('p', 'cg-tc-key');
      key.innerHTML = '<svg viewBox="0 0 30 10" aria-hidden="true"><path d="M1 5h20" stroke="currentColor" stroke-width="2.4"/><path d="M29 5l-9-4v8z" fill="currentColor"/></svg> атака по двум записям части '
        + '<svg viewBox="0 0 30 10" aria-hidden="true"><path d="M1 5h22" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M21 1l7 4l-7 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg> отход '
        + '<svg viewBox="0 0 30 10" aria-hidden="true"><path d="M9 1l7 4l-7 4M16 1l7 4l-7 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg> атака у места одной записи';
      const note = el('p', 'cg-tc-more', 'Стрелка идёт по прямой от одной записи части к следующей: источники говорят, где часть была, а не каким путём шла. Линии — места частей в начале боя (сплошная) и по последним записям (пунктир).');
      return [t.phases.length ? list : none('Фаз в записях нет.'), key, note];
    },
    /* formation, technique, strength, loss — side by side */
    compare: (t) => {
      const row = (title: string, fill: (s: SideStory) => HTMLElement[]): HTMLElement[] => [el('h4', 'cg-tc-row', title), columns(t, fill)];
      const blocks = [
        ...row('Строй', (s) => termRows(s.terms, 'formation', 'Источники записей строя не называют.')),
        ...row('Приём', (s) => termRows(s.terms, 'technique', 'Источники записей приёма не называют.')),
        ...row('Силы', (s) => figures(s.strengths, 'Числа с источником в пакете нет.')),
        ...row('Потери', (s) => figures(s.losses, 'Числа с источником в пакете нет.')),
      ];
      /* the columns' heads are said once, over the first row */
      blocks.forEach((b, i) => { if (i > 1) b.classList.add('cg-tc-bare'); });
      return [...blocks, el('h4', 'cg-tc-row', 'Итог'), ...(t.outcome.length ? t.outcome.map((p) => phaseBlock(p)) : [none('Записи итога с источником в пакете пока нет.')])];
    },
  };

  const draw = (): void => {
    if (!tactics || !battle) { panel.replaceChildren(); return; }
    const head = el('header', 'cg-tc-head');
    const x = el('button', 'cg-tc-x', '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Закрыть «Тактику сверху» (Esc)'); x.title = 'Закрыть (Esc)';
    x.addEventListener('click', () => toggle(false));
    head.append(el('p', 'cg-tc-kick', 'Тактика сверху'), el('h2', '', battle.name));
    if (!docked) head.append(x);
    const tabs = el('nav', 'cg-tc-tabs');
    for (const [id, label] of PAGES) {
      const t = el('button', '', label);
      t.type = 'button'; t.setAttribute('aria-pressed', String(id === page));
      t.addEventListener('click', () => { page = id; draw(); });
      tabs.append(t);
    }
    const body = el('div', `cg-tc-body cg-tc-${page}`);
    body.append(...pages[page](tactics));
    body.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-phase]');
      if (!b || !tactics) return;
      const k = Number(b.dataset.phase);
      picked = picked === k ? -1 : k;
      hooks.focus(picked);
      if (picked >= 0) hooks.seek(tactics.phases[k]!.minute);
      draw();
    });
    panel.replaceChildren(head, tabs, body);
    mark();
  };
  /** the phase the clock stands in */
  const mark = (): void => {
    for (const b of panel.querySelectorAll<HTMLElement>('[data-phase]')) b.classList.toggle('cg-tc-now', Number(b.dataset.phase) === current);
  };
  const toggle = (on: boolean = !open): void => {
    if (on && !available()) return;
    if (on === open) return;
    open = on;
    panel.hidden = !on;
    button.setAttribute('aria-pressed', String(on));
    host.classList.toggle('cg-tactics-on', on);
    if (on) { page = 'summary'; picked = -1; draw(); } else if (picked >= 0) { picked = -1; }
    hooks.focus(picked);
    hooks.layer(on);
  };
  const available = (): boolean => !!tactics && (tactics.moves.length > 0 || tactics.sides.some((s) => s.plans.length > 0));
  const onKey = (e: KeyboardEvent): void => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement | null)?.closest?.('input,textarea,select')) return;
    const k = e.key.toLowerCase();
    if (k === 'escape' && open && !docked) { e.preventDefault(); e.stopImmediatePropagation(); toggle(false); }
    else if ((k === 't' || k === 'е') && available() && !docked) { e.preventDefault(); e.stopImmediatePropagation(); toggle(); }
  };
  addEventListener('keydown', onKey, true);
  button.addEventListener('click', () => toggle());

  return {
    element: panel,
    get open() { return open; },
    get available() { return available(); },
    set(b) {
      if (b?.id === battle?.id) return;
      if (open) toggle(false);
      battle = b; tactics = b ? readTactics(b, ix) : null;
      current = -2;
      button.hidden = docked || !available();
    },
    toggle,
    update(minutes) {
      now = minutes;
      const k = tactics ? phaseAt(tactics, now) : -1;
      if (k !== current) { current = k; if (open) mark(); }
    },
    sheet() {
      docked = true; button.hidden = true;
      return { id: 'tactics', label: 'Тактика', hint: 'Тактика сверху: стрелки атак и отходов, замысел сторон, сравнение', panel, shown: available, open: () => toggle(true), close: () => toggle(false), order: 40 };
    },
    dispose() { removeEventListener('keydown', onKey, true); button.remove(); panel.remove(); },
  };
}
