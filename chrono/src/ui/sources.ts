/* ui/sources.ts — where every number on the screen comes from. The list is read from the package; nothing is typed here twice. */
import { PRODUCT_NAME } from '../brand';
import type { EraIndex } from '../core/era';

const MARK: Record<string, string> = { V: 'сверено по изданию источника', S: 'по надёжной вторичной литературе', U: 'ещё не сверено' };
const KIND: Record<string, string> = { primary: 'Первоисточник', monograph: 'Справочное издание', textbook: 'Учебник', standard: 'Стандарт', dataset: 'Данные', map: 'Карта' };

export class Sources {
  private readonly panel = document.createElement('aside');
  private opener: HTMLElement | null = null;

  constructor(host: HTMLElement, ix: EraIndex) {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    this.panel.className = 'cg-sources'; this.panel.hidden = true;
    this.panel.setAttribute('role', 'dialog'); this.panel.setAttribute('aria-label', 'Источники');
    const close = el('button', 'cg-link cg-close', 'Закрыть'); close.type = 'button';
    close.addEventListener('click', () => this.toggle(false));
    const head = el('div', 'cg-sources-head'); head.append(el('div', 'cg-kick', 'Источники'), close);
    const note = el('p', 'cg-sources-note',
      `Это рабочий прототип: ${PRODUCT_NAME}, Фаза 1. Титры опираются на даты, места и последовательность событий; со страницами учебника они ещё не сверены. ` +
      'Ширина красной ленты — численность по Минару (1869). Золотые линии — маршруты русских армий по опорным пунктам, без масштаба численности.');
    const list = el('ol', 'cg-sources-list');
    for (const b of ix.pkg.bibliography) {
      const li = el('li');
      const c = b.citation;
      const where = [c.editor, c.place, c.year ? String(c.year) : '', c.volume, c.pages, c.archive].filter(Boolean).join(', ');
      li.append(el('span', 'cg-src-kind', `${KIND[b.kind] ?? b.kind} · ${b.certainty} — ${MARK[b.certainty]}`));
      li.append(el('span', 'cg-src-title', where ? `${c.title}. ${where}.` : c.title));
      if (c.url) { const a = el('a', 'cg-src-url', c.url.replace(/^https:\/\//, '')); a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); }
      if (b.note) li.append(el('span', 'cg-src-note', b.note));
      list.append(li);
    }
    const credits = el('p', 'cg-sources-note',
      'Рельеф и реки — Natural Earth, общественное достояние. Шрифты Cormorant Garamond, Manrope и JetBrains Mono — SIL Open Font License. Трёхмерная графика — three.js, лицензия MIT.');
    this.panel.append(head, note, list, credits);
    host.append(this.panel);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !this.panel.hidden) { this.toggle(false); e.preventDefault(); } });
  }

  get open(): boolean { return !this.panel.hidden; }

  toggle(on = this.panel.hidden, opener?: HTMLElement): void {
    if (opener) this.opener = opener;
    this.panel.hidden = !on;
    if (on) (this.panel.querySelector('.cg-close') as HTMLElement).focus(); else this.opener?.focus();
  }
}
