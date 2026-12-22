/* ui/pictures.ts — «Картины»: the chapter's pictures from museums and libraries, large (v70).

   A tool on the top strip says how many pictures the chapter on the screen has; a touch opens them over the globe, as large as
   the screen allows, with a museum label under each: the title, the maker and the date, the collection and the rights line in the
   collection's own words. The object's page and the full-resolution original are one touch away under «Источник». Arrows, a
   swipe or the strip of thumbnails move between the pictures; Escape or × closes. The globe goes on under it. */
import { instOf, makerOf, titleOf, type MuseumPicture } from '../core/pictures';
import './styles/pictures.css';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const link = (text: string, href: string): HTMLAnchorElement => {
  const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a;
};
/** «3 картины», «1 картина», «5 картин» */
const pictures = (n: number): string => {
  const a = n % 100, b = n % 10;
  return `${n} ${a > 10 && a < 20 ? 'картин' : b === 1 ? 'картина' : b >= 2 && b <= 4 ? 'картины' : 'картин'}`;
};

export class PictureViewer {
  /** The tool on the top strip: hidden while the chapter has no picture. */
  readonly button = el('button', 'cg-tool cg-pic-btn');
  private readonly box = el('section', 'cg-pics');
  private readonly img = el('img', 'cg-pics-img');
  private readonly label = el('figcaption', 'cg-pics-cap');
  private readonly strip = el('div', 'cg-pics-strip');
  private readonly count = el('span', 'cg-pics-n');
  private list: MuseumPicture[] = [];
  private shown = 0;
  private x0: number | null = null;

  constructor(host: HTMLElement, private readonly textures: string, private readonly chapterTitle: () => string) {
    this.button.type = 'button';
    this.button.hidden = true;
    this.button.addEventListener('click', (e) => { e.stopPropagation(); this.open(0); });
    const b = this.box;
    b.hidden = true;
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Картины главы');
    const x = el('button', 'cg-pics-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Закрыть картины');
    x.addEventListener('click', () => this.close());
    const prev = el('button', 'cg-pics-go cg-pics-prev', '‹'), next = el('button', 'cg-pics-go cg-pics-next', '›');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Предыдущая картина'); next.setAttribute('aria-label', 'Следующая картина');
    prev.addEventListener('click', () => this.go(-1)); next.addEventListener('click', () => this.go(1));
    const fig = el('figure', 'cg-pics-fig');
    this.img.decoding = 'async';
    this.img.draggable = false;
    fig.append(this.img, this.label);
    const head = el('header', 'cg-pics-head');
    head.append(el('span', 'cg-pics-kick', 'Картины главы'), this.count);
    b.append(head, x, prev, fig, next, this.strip);
    for (const ev of ['pointerdown', 'wheel', 'click', 'dblclick'] as const) b.addEventListener(ev, (e) => e.stopPropagation());
    b.addEventListener('click', (e) => { if (e.target === b) this.close(); });
    b.addEventListener('touchstart', (e) => { this.x0 = e.touches[0]?.clientX ?? null; }, { passive: true });
    b.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      if (this.x0 !== null && t && Math.abs(t.clientX - this.x0) > 48) this.go(t.clientX < this.x0 ? 1 : -1);
      this.x0 = null;
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (b.hidden) return;
      if (e.key === 'Escape') { e.stopPropagation(); this.close(); }
      else if (e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); this.go(1); }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); this.go(-1); }
    }, true);
    host.append(b);
  }

  get open_(): boolean { return !this.box.hidden; }

  /** The chapter's list as it stands: for the scene's own picture under the film's line (main.ts). */
  get pictures(): readonly MuseumPicture[] { return this.list; }

  /** The chapter on the screen changed: its pictures (the chapter's own first, then its events'). */
  set(list: MuseumPicture[]): void {
    this.list = list;
    this.button.hidden = !list.length;
    this.button.textContent = list.length ? `Картины · ${list.length}` : '';
    this.button.title = list.length ? `${pictures(list.length)} из музеев и библиотек: открыть крупно` : '';
    if (!this.box.hidden && !list.length) this.close();
    else if (!this.box.hidden) this.open(0);
  }

  open(i: number): void {
    if (!this.list.length) return;
    this.box.hidden = false;
    this.button.setAttribute('aria-pressed', 'true');
    this.strip.replaceChildren(...this.list.map((p, k) => {
      const t = el('button', 'cg-pics-th'); t.type = 'button';
      t.title = titleOf(p); t.setAttribute('aria-label', `Открыть: ${titleOf(p)}`);
      const im = el('img'); im.src = this.textures + (p.th ?? p.src); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      t.append(im);
      t.addEventListener('click', () => this.show(k));
      return t;
    }));
    this.show(i);
  }

  close(): void { this.box.hidden = true; this.button.setAttribute('aria-pressed', 'false'); }

  private go(d: number): void { this.show(this.shown + d); }

  private show(i: number): void {
    const n = this.list.length;
    const k = ((i % n) + n) % n, p = this.list[k]!;
    this.shown = k;
    this.img.src = this.textures + p.src;
    this.img.alt = [titleOf(p), makerOf(p)].filter(Boolean).join('. ');
    if (p.w && p.h) { this.img.width = p.w; this.img.height = p.h; }
    this.count.textContent = `${this.chapterTitle()} · ${k + 1} из ${n}`;
    /* the museum label: what, who and when, where it is kept, on what terms; the rest under «Источник» */
    const src = el('details', 'cg-pics-src'), sum = el('summary', '', 'Источник');
    src.append(sum);
    if (p.title && p.title !== titleOf(p)) src.append(el('p', '', p.title));
    if (p.medium) src.append(el('p', '', p.medium));
    if (p.id) src.append(el('p', '', `Шифр: ${p.id}`));
    const terms = el('p'); terms.append('Права: ', p.lic); src.append(terms);
    const links = el('p'); links.append(link('Карточка предмета', p.page));
    if (p.u) links.append(' · ', link(`Оригинал${p.w0 && p.h0 ? ` (${p.w0} × ${p.h0})` : ''}`, p.u));
    src.append(links);
    this.label.replaceChildren(
      ...(p.event ? [el('span', 'cg-pics-event', p.event)] : []),
      el('b', '', titleOf(p)),
      ...(makerOf(p) ? [el('span', '', makerOf(p))] : []),
      el('span', 'cg-pics-coll', `${instOf(p)} · ${shortLic(p.lic)}`),
      src);
    this.strip.querySelectorAll('.cg-pics-th').forEach((t, j) => t.classList.toggle('cg-on', j === k));
    (this.strip.children[k] as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }
}

/** The rights line, short for the label: the full line stays under «Источник». */
export function shortLic(lic: string): string {
  if (/\bCC0\b|publicdomain\/zero/i.test(lic)) return 'CC0';
  if (/public domain mark|publicdomain\/mark/i.test(lic)) return 'общественное достояние (PDM)';
  if (/CC BY-SA/i.test(lic)) return 'CC BY-SA';
  if (/CC BY/i.test(lic)) return 'CC BY';
  if (/no known restrictions|unaware of any copyright|free to use and reuse/i.test(lic)) return 'без известных ограничений';
  if (/no copyright\s*[-–]\s*united states/i.test(lic)) return 'без авторских прав в США';
  if (/no copyright|public domain|not in copyright/i.test(lic)) return 'общественное достояние';
  return lic.replace(/[.;,\s]+$/, '').slice(0, 60);
}
