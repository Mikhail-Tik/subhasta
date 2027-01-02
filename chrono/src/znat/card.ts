import type { Chapter, Thing } from './thing';
import './card.css';
import { KNOTS } from '../setka/knots';

/* znat/card.ts — карточка вещи поверх живой сцены. Сама не открывается: её зовёт нажатие на вещь, и тем же движением она уходит.
     const k = card(root, { open: () => …сцена отодвигается…, close: () => …сцена возвращается… });
     k.show(natriy, от-чего-открыли)
   Стоя карточка занимает низ экрана, лёжа — правый край: `k.side`. Сцена решает сама, как показать себя в оставшемся месте. */
const el = (html: string): HTMLElement => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

/** соседи, у которых есть место в сетке («Сетка», ?all#setka): дверь в узел, а не в тупик */
const next = (t: Thing): string => { const list = t.near.filter((n) => KNOTS[n.id]); return list.length ? `<section class="zn-next"><h3>Дальше по сетке</h3>${list.map((n) => `<a class="zn-to" href="${location.pathname}${location.search}#setka/${KNOTS[n.id]}" target="_blank" rel="noopener"><span>${n.name}</span>${n.why}${ON}</a>`).join('')}</section>` : ''; };
/** электроны по слоям: последний слой светлый, это он работает */
export function atom(shells: readonly number[]): string {
  const step = 40 / (shells.length + .6);
  return `<svg class="zn-atom" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="5.5" class="zn-core"/>${shells.map((n, i) => { const r = step * (i + 1.35), last = i === shells.length - 1; return `<g class="${last ? 'is-last' : ''}" style="--t:${14 + i * 9}s"><circle r="${r.toFixed(1)}" class="zn-orbit"/>${Array.from({ length: n }, (_, k) => { const a = 2 * Math.PI * k / n - 1.1; return `<circle cx="${(r * Math.cos(a)).toFixed(2)}" cy="${(r * Math.sin(a)).toFixed(2)}" r="${last ? 3.6 : 2.3}"/>`; }).join('')}</g>`; }).join('')}</svg>`;
}
export const cellOf = (t: Thing): string => (t.cell ? `<span class="zn-cell"><i>${t.cell.number}</i><b>${t.cell.sign}</b><small>${t.cell.mass}</small></span>` : '');

const terms = {
  '2K': { key: 'K', label: 'Показать калий' },
  '2KOH': { key: 'KOH', label: 'Показать щёлочь, гидроксид калия' },
  'H₂↑': { key: 'H2', label: 'Показать пузырьки водорода' },
} as const;
type FormulaKey = typeof terms[keyof typeof terms]['key'];

export function card(root: HTMLElement, act: { open?: () => void; close?: () => void; formula?: (key: FormulaKey) => void } = {}) {
  const box = el('<aside class="zn" role="dialog" aria-label="Что нужно знать" hidden></aside>'); root.append(box);
  let now: Thing | undefined, from: HTMLElement | undefined, shown = false;
  const source = (t: Thing, k: string): string => `<a class="zn-src" href="${t.sources[k]!.url}" target="_blank" rel="noopener">${t.sources[k]!.name}</a>`;
  const head = (t: Thing, back: boolean): string => `<div class="zn-head">${back ? `<button class="zn-back" aria-label="Назад, нужно знать">${BACK}</button>` : cellOf(t)}<div><h2 tabindex="-1">${back ? 'Узнать больше' : t.name}</h2><p>${back ? t.name : t.kind}</p></div><button class="zn-x" aria-label="Закрыть, назад к опыту">${X}</button></div>`;

  function must(t: Thing): void {
    const { figures, formula, lines } = t.must;
    const equation = t.id === 'kaliy' && act.formula ? formula?.text.split(' ').map((part) => {
      const term = terms[part as keyof typeof terms];
      return term ? `<button data-formula="${term.key}" aria-label="${part}. ${term.label}">${part}</button>` : part;
    }).join(' ') : formula?.text;
    box.dataset.layer = 'must'; box.classList.remove('has-src');
    box.innerHTML = `${head(t, false)}<div class="zn-body">
      <div class="zn-figures">${figures.map((f) => `<div><b>${f.value}</b><i>${f.unit}</i><p>${f.means}</p>${source(t, f.src)}</div>`).join('')}</div>
      ${formula ? `<div class="zn-formula"><b>${equation}</b><p>${formula.means}</p>${source(t, formula.src)}</div>` : ''}
      <dl>${lines.map((l) => `<div><dt>${l.what}</dt><dd><span>${l.is}</span>${source(t, l.src)}</dd></div>`).join('')}</dl>${t.cell ? atom(t.cell.shells) : ''}</div>
      <div class="zn-foot"><button class="zn-more">Узнать больше${ON}</button><button class="zn-from" aria-pressed="false">Откуда числа</button></div>`;
    box.querySelector<HTMLElement>('.zn-more')!.onclick = () => more(t);
    for (const term of box.querySelectorAll<HTMLButtonElement>('[data-formula]')) {
      term.onclick = () => act.formula?.(term.dataset.formula as FormulaKey);
    }
    const src = box.querySelector<HTMLElement>('.zn-from')!; src.onclick = () => src.setAttribute('aria-pressed', String(box.classList.toggle('has-src')));
    ready();
  }
  function door(t: Thing, to: Chapter['to']): string {
    if (!to) return '';
    const text = `<span>${to.name}</span>${to.why}`;
    let item = `<p>${text}</p>`;
    if (to.hash) {
      // При переходе из калия убираем его параметр. У натрия и калия общий адрес после #.
      const search = t.id === 'kaliy' ? '?all' : location.search;
      /* в рамке урока новая вкладка: чужая сцена не займёт место опыта */
      const target = to.id === 'natriy' && parent === window ? '' : ' target="_blank" rel="noopener"';
      item = `<a class="zn-to" href="${location.pathname}${search}#${to.hash}"${target}>${text}${ON}</a>`;
    }
    return to.src ? `<div class="zn-near">${item}${source(t, to.src)}</div>` : item;
  }
  const chapter = (t: Thing, c: Chapter): string => `<section><h3>${c.title}</h3><p>${c.text}</p>${c.table ? `<table><thead><tr>${c.table.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${c.table.rows.map((r, i) => `<tr${i === c.table!.own ? ' class="is-own"' : ''}>${r.map((x, j) => (j ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table>` : ''}
      ${door(t, c.to)}
      <p class="zn-srcs">${[...new Set([...(c.table ? [c.table.src] : []), ...c.src])].filter((k) => k !== c.to?.src).map((k) => source(t, k)).join('')}</p></section>`;
  function more(t: Thing): void {
    box.dataset.layer = 'more'; box.classList.remove('has-src');
    box.innerHTML = `${head(t, true)}<div class="zn-body" tabindex="0">${t.cell ? atom(t.cell.shells) : ''}${t.more.map((c) => chapter(t, c)).join('')}${next(t)}</div>`;
    box.querySelector<HTMLElement>('.zn-back')!.onclick = () => must(t);
    ready();
  }
  function ready(): void { box.querySelector<HTMLElement>('.zn-x')!.onclick = hide; box.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true }); }
  function hide(): void {
    if (!shown) return; shown = false; box.classList.remove('is-on'); act.close?.(); from?.focus({ preventScroll: true });
    void Promise.allSettled(box.getAnimations().map((a) => a.finished)).then(() => { if (!shown) { box.hidden = true; box.innerHTML = ''; } });
  }
  const key = (e: KeyboardEvent): void => { if (shown && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (box.dataset.layer === 'more' && now) must(now); else hide(); } };
  addEventListener('keydown', key, true);
  return {
    box,
    get shown() { return shown; },
    get side(): 'down' | 'right' { return root.clientWidth < root.clientHeight ? 'down' : 'right'; },
    show(t: Thing, by?: HTMLElement): void { now = t; from = by; const was = shown; shown = true; box.hidden = false; must(t); void box.offsetWidth; box.classList.add('is-on'); if (!was) act.open?.(); },
    more(): void { if (now && shown) more(now); },
    hide,
    dispose(): void { removeEventListener('keydown', key, true); box.remove(); },
  };
}
