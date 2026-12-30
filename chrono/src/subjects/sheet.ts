/* subjects/sheet.ts — the sheet on the desk of a pupil of today, and the notebook the sheets come together in. The very line that came
   out of the trial, in the pupil's hand, and one task under it made after the exam's own; one touch goes back into the trial, another
   prints them. The equations and the tasks are the record's (data/research/chemistry/sheets.json, reckoned by tests/chemistry.test.ts). */
import record from '../../../data/research/chemistry/sheets.json';
import { hand, seedOf } from './hand';
import type { Stop, Trial } from './list';

export interface Sheet { id: string; grade: number; title: string; seen: string; equation: string; /** what falls out ↓ or flies off ↑, by its formula on the right side */ marks?: Record<string, string>; /** what the equation does not say, where the trial shows more than it */ note?: string; exam: string[]; task: string; ask: string; answer: number; unit: string }
export const sheetOf = (id: string | undefined): Sheet | undefined => (record.sheets as Sheet[]).find((s) => s.id === id);
/** the line as a pupil writes it, with the arrows of a sediment and of a gas: the same as on Lomonosov's leaf */
export const written = (s: Pick<Sheet, 'equation' | 'marks'>): string => { const [left, right] = s.equation.split(' = '); return `${left} = ${right!.split(' + ').map((t) => t + (s.marks?.[t.replace(/^\d+/, '')] ?? '')).join(' + ')}`; };
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
export const press = (text: string, cls: string, act: () => void): HTMLButtonElement => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', act); return b; };
/** «m(CuO)» with the numbers let down */
const formula = (f: string): HTMLElement => { const s = el('span'); for (const p of f.split(/(\d+)/)) if (p) s.append(/\d/.test(p) ? el('sub', '', p) : p); return s; };
/** a number and its unit stay on one line */
const tied = (t: string): string => t.replace(/(\d) (г|л|%)(?=[\s.,)?]|$)/g, '$1\u00a0$2');
/** «4,9», «4.90», « 4,9 г»: the same answer; the exam takes it as reckoned, to a hundredth of it */
export const answers = (s: Sheet, said: string): boolean => { const n = Number(said.replace(/[^\d.,-]/g, '').replace(',', '.')); return said.trim() !== '' && Number.isFinite(n) && Math.abs(n - s.answer) <= s.answer * .01 + 1e-9; };

/** seconds in which a new line is written before the eyes */
const WRITE = 2.6;
/** One sheet of paper. `slow`: the line is written before the eyes. */
function paper(s: Sheet, desk: string, back: (() => void) | null, slow = 0): HTMLElement {
  const p = el('article', 'sj-paper sj-sheet'), head = el('header'); head.append(el('span', '', s.title), el('span', '', desk));
  const line = el('div', 'sj-line'); line.append(hand(written(s), seedOf(`${s.id} on the desk`), slow));
  const task = el('div', 'sj-task'), row = el('label', 'sj-answer'), box = el('input'), says = el('p', 'sj-says');
  const letter = s.unit === 'л' ? 'V' : 'm';
  box.type = 'text'; box.inputMode = 'decimal'; box.autocomplete = 'off'; box.setAttribute('aria-label', `Ответ, ${s.unit}`);
  says.setAttribute('role', 'status');
  const name = el('span'); name.append(`${letter}(`, formula(s.ask), ') =');
  const check = (): void => {
    if (!box.value.trim()) { says.textContent = ''; return; }
    const right = answers(s, box.value);
    says.textContent = right ? 'Сошлось.' : 'Пока не сходится. Сколько это моль? Числа перед формулами подскажут, во сколько раз.';
    p.classList.toggle('sj-right', right);
  };
  box.addEventListener('change', check);
  box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') check(); });
  row.append(name, box, el('span', '', s.unit));
  task.append(el('p', '', tied(s.task)), row, says);
  if (slow > 0) task.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: slow * 1000 + 250, fill: 'backwards', easing: 'ease-out' });
  const foot = el('footer'); foot.append(el('span', '', `По образцу: ${s.exam.join(', ')}`)); if (back) foot.append(press('Вернуться в опыт', 'sj-plain', back));
  p.append(head, line, el('p', 'sj-seen', s.seen), ...(s.note ? [el('p', 'sj-aside', s.note)] : []), task, foot);
  return p;
}

export interface Leaf { sheet: Sheet; trial: Trial; stop: Stop }
/** The desk with one sheet on it and the notebook beside. Closing gives the page back as it was. */
export function desk(leaves: Leaf[], first: string, on: { enter(l: Leaf): void; close(): void; fresh?: boolean; /** the line is written already and its leaf has just been laid in the book */ laid?: boolean; /** straight back to the page of the subject */ home?: { text: string; /** the desk is left standing for the one who takes it over */ go(desk: HTMLElement): void } }): { element: HTMLElement; close(): void } {
  const root = el('section', 'sj-desk'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Тетрадь'); root.tabIndex = -1;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, was = document.activeElement as HTMLElement | null;
  let at = Math.max(0, leaves.findIndex((l) => l.sheet.id === first)), fresh = !!on.fresh && !calm;
  const place = el('div', 'sj-place'), book = el('aside', 'sj-book'), list = el('ol');
  const close = (): void => { root.remove(); was?.focus?.({ preventScroll: true }); on.close(); };
  const show = (to: number, way = 0): void => {
    at = (to + leaves.length) % leaves.length;
    const l = leaves[at]!, p = paper(l.sheet, l.stop.desk ?? l.stop.name, on.home && l.sheet.id === first ? null : () => { root.remove(); on.enter(l); }, fresh ? WRITE : 0);
    fresh = false;
    place.replaceChildren(p);
    if (!calm) p.animate(way ? [{ transform: `translateX(${way * 9}rem) rotate(${way * 3}deg)`, opacity: 0 }, { transform: 'rotate(-1.2deg)', opacity: 1 }]
      : [{ transform: 'translateY(4rem) rotate(1.4deg)', opacity: 0 }, { transform: 'rotate(-1.2deg)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
    [...list.children].forEach((c, i) => c.firstElementChild!.setAttribute('aria-current', String(i === at)));
  };
  leaves.forEach((l, i) => {
    const li = el('li'), b = press('', 'sj-paper sj-small', () => show(i, i > at ? 1 : -1)), line = hand(written(l.sheet), seedOf(`${l.sheet.id} in the book ${i}`));
    b.append(line, el('span', '', l.sheet.title)); b.setAttribute('aria-label', l.sheet.title);
    /* the sheet that is being written now lies in the book empty, and is filled only when the line is done: it gives nothing away */
    if (fresh && i === at) { b.classList.add('sj-empty'); line.setAttribute('aria-hidden', 'true'); setTimeout(() => { b.classList.remove('sj-empty'); line.removeAttribute('aria-hidden'); }, (WRITE + .5) * 1000); }
    if (on.laid && i === at && !calm) b.animate([{ transform: 'translate(-38vw,-6vh) scale(2)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 700, fill: 'backwards', easing: 'cubic-bezier(.3,.05,.2,1)' });
    li.append(b); list.append(li);
  });
  const acts = el('div', 'sj-acts');
  if (leaves.length > 1) acts.append(press('Листать', 'sj-plain', () => show(at + 1, 1)));
  acts.append(press('Напечатать', 'sj-plain', () => print(leaves)));
  book.append(el('h2', '', 'Тетрадь'), list, acts);
  root.append(place, book, press(on.home ? 'К столу' : 'Закрыть', 'sj-plain sj-close', close));
  if (on.home) { const go = on.home.go; root.append(press(on.home.text, 'sj-plain sj-home', () => go(root))); }
  root.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') close();
    else if (leaves.length > 1 && e.key === 'ArrowRight') show(at + 1, 1);
    else if (leaves.length > 1 && e.key === 'ArrowLeft') show(at - 1, -1);
  });
  show(at);
  document.body.append(root);
  root.focus({ preventScroll: true });
  if (!calm) root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
  return { element: root, close };
}
/** every sheet on a page of its own, black on white, the answer left empty */
function print(leaves: Leaf[]): void {
  const out = el('div', 'sj-print'); out.append(...leaves.map((l) => paper(l.sheet, l.stop.desk ?? l.stop.name, null)));
  document.body.append(out);
  const gone = (): void => { out.remove(); removeEventListener('afterprint', gone); };
  addEventListener('afterprint', gone);
  window.print();
}
