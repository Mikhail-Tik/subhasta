/* ui/sources.ts — the library every fact on the screen points into. The list is read from the cartridge; nothing is typed here
   twice. Each record says what kind of source it is, who stands behind it, and how many places of the film rest on it. */
import { PRODUCT_NAME } from '../brand';
import type { EraIndex } from '../core/era';
import type { Provenance } from '../types/chronoglobe';
import { MARK_NAME, SOURCE_NAME } from './inspector';

/** Every provenance of the cartridge, wherever it stands. */
function everyProvenance(ix: EraIndex): Provenance[] {
  const out: Provenance[] = [];
  const pkg = ix.pkg;
  for (const c of pkg.chapters) {
    for (const b of c.narrativeBeats) out.push(...b.provenance);
    for (const v of c.vectors) out.push(v.provenance);
    if (c.sensorySummary.weatherRecord) out.push(c.sensorySummary.weatherRecord.provenance);
    out.push(...(c.fgosMarker.provenance ?? []), ...(c.fgosMarker.curriculumRefs ?? []).map((r) => r.provenance));
  }
  for (const v of pkg.vectors ?? []) out.push(v.provenance);
  for (const n of pkg.synchrony) out.push(n.provenance);
  for (const a of pkg.artworks) out.push(a.provenance);
  for (const r of pkg.regions) out.push(...(r.state ?? []).map((s) => s.provenance));
  return out;
}

export class Sources {
  private readonly panel = document.createElement('aside');
  private opener: HTMLElement | null = null;

  constructor(host: HTMLElement, ix: EraIndex) {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    this.panel.className = 'cg-panel cg-sources'; this.panel.hidden = true;
    this.panel.setAttribute('role', 'dialog'); this.panel.setAttribute('aria-label', 'Источники');
    const close = el('button', 'cg-link cg-close', 'Закрыть'); close.type = 'button';
    close.addEventListener('click', () => this.toggle(false));
    const head = el('div', 'cg-sources-head'); head.append(el('div', 'cg-kick', 'Источники'), close);

    const all = everyProvenance(ix);
    const marks = { V: 0, S: 0, U: 0 };
    const uses = new Map<string, number>();
    for (const p of all) { marks[p.certainty]++; uses.set(p.sourceId, (uses.get(p.sourceId) ?? 0) + 1); }
    const note = el('p', 'cg-sources-note',
      `${PRODUCT_NAME}, рабочая сборка. У каждого титра, числа и выдержки есть происхождение: род источника, автор или учреждение, издание и место в нём. ` +
      `Всего ссылок — ${all.length}: ${marks.V} сверено по изданию, ${marks.S} — по надёжному изданию, ${marks.U} ещё ждут сверки. ` +
      'Краудсорсинговые пересказы источником не служат.');
    this.panel.append(head, note);
    for (const line of ix.pkg.methodNotes ?? []) this.panel.append(el('p', 'cg-sources-note cg-sources-method', line));

    const list = el('ol', 'cg-sources-list');
    for (const s of ix.pkg.sources) {
      const li = el('li');
      const n = uses.get(s.id) ?? 0;
      li.append(el('span', 'cg-src-kind', `${SOURCE_NAME[s.sourceType]}${n ? ` · ссылок: ${n}` : ''}`));
      li.append(el('span', 'cg-src-title', `${s.authorOrInstitution}. ${s.title}${/[.!?»]$/.test(s.title) ? '' : '.'}`));
      if (s.url) { const a = el('a', 'cg-src-url', s.url.replace(/^https:\/\//, '')); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); }
      if (s.note) li.append(el('span', 'cg-src-note', s.note));
      list.append(li);
    }
    const legend = el('p', 'cg-sources-note', `Отметки: V — ${MARK_NAME.V}; S — ${MARK_NAME.S}; U — ${MARK_NAME.U}.`);
    const credits = el('p', 'cg-sources-note',
      'Рельеф и реки — Natural Earth, общественное достояние. Шрифты Cormorant Garamond, Manrope и JetBrains Mono — SIL Open Font License. Трёхмерная графика — three.js, лицензия MIT.');
    this.panel.append(list, legend, credits);
    host.append(this.panel);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !this.panel.hidden) { this.toggle(false); e.preventDefault(); } });
  }

  get open(): boolean { return !this.panel.hidden; }

  toggle(on: boolean = !this.open, opener?: HTMLElement): void {
    if (opener) this.opener = opener;
    this.panel.hidden = !on;
    if (on) (this.panel.querySelector('.cg-close') as HTMLElement).focus(); else this.opener?.focus();
  }
}
