/* austerlitz/book.ts — BOARD AU-2: the book beside the sky. The line itself is drawn by the sky's shader (lines.ts); here is what the hand meets: a clear button that lies where
   the line stands (so touch, mouse, keyboard and a screen reader all find it), and the page it opens: whose words these are, the whole passage, and who was there in truth. */
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import { AIR, BOOK, hang, LEADING, set, TRACK, type Line, type Told } from './lines';
import type { Look } from './look';

const FACE = '"Cormorant Garamond"';
/** the rows of a line, white on black, with air round them; and their size in ems. The recorder sets them the same way (tools/austerlitz/record.py). */
export function letters(line: Line, aspect: number, height: number): { picture: HTMLCanvasElement; size: [number, number] } {
  const { rows, em } = set(line.text, aspect), px = Math.round(Math.min(150, Math.max(56, em * height * 1.6))), c = document.createElement('canvas'), d = c.getContext('2d')!, font = `italic 600 ${px}px ${FACE}, Georgia, serif`;
  const pen = (): void => { d.font = font; if ('letterSpacing' in d) d.letterSpacing = `${TRACK * px}px`; }; pen(); const long = (s: string): number => s ? d.measureText(s).width : 0, wide = rows.map(long);
  c.width = Math.ceil(Math.max(...wide) + 2 * AIR * px); c.height = Math.ceil((rows.length * LEADING + 2 * AIR) * px);
  d.fillStyle = '#000'; d.fillRect(0, 0, c.width, c.height); d.fillStyle = '#fff'; pen(); d.textBaseline = 'alphabetic';
  rows.forEach((r, i) => d.fillText(r, (c.width - wide[i]! - long(hang(r)[0]) + long(hang(r)[1])) / 2, (AIR + LEADING * i + 0.98) * px));
  return { picture: c, size: [c.width / px, c.height / px] };
}
/** the letters have to be there before the first line comes */
export const ready = (): Promise<unknown> => Promise.all([document.fonts.load(`italic 600 90px ${FACE}`, 'Как же'), document.fonts.load(`italic 600 90px ${FACE}`, '…?')]).catch(() => undefined);

/** where on the screen the line stands now: its middle and its size, in parts of the window */
export function onScreen(l: Look, w: Told): { x: number; y: number; w: number; h: number } | null {
  const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!, z = dot(w.wordAhead, l.ahead); if (z < 0.2) return null;
  return { x: 0.5 + dot(w.wordAhead, l.right) / z / l.wide[0] / 2, y: 0.5 - dot(w.wordAhead, l.up) / z / l.wide[1] / 2, w: w.word[0] / l.wide[0], h: w.word[1] / l.wide[1] };
}

const KEY = 'austerlitz.lines';
export function wanted(): boolean { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
function want(on: boolean): void { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* a closed store: the choice holds for this visit */ } }

const css = (e: HTMLElement, s: Partial<CSSStyleDeclaration>): void => { Object.assign(e.style, s); };
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, s: Partial<CSSStyleDeclaration>, text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); css(e, s); e.textContent = text; return e; };
const PRESS: Partial<CSSStyleDeclaration> = { minHeight: '44px', padding: '8px 0', font: '500 16px Manrope, system-ui, sans-serif', color: '#efe9df', background: 'none', border: '0', textDecoration: 'underline', textUnderlineOffset: '5px', textDecorationColor: 'rgba(239,233,223,.4)', cursor: 'pointer' };

/** `hold` stops the scene while the page is open and lets it go on after; `lines(on)` is told when the viewer turns the lines off or on */
export function book(host: HTMLElement, does: { hold(on: boolean): void; lines(on: boolean): void }): { stand(line: Line | null, at: ReturnType<typeof onScreen>): void; open(): boolean; choice(): HTMLElement } {
  let line: Line | null = null, shown = false;
  const place = make('button', { position: 'fixed', padding: '0', border: '0', background: 'none', cursor: 'pointer', display: 'none' }); place.type = 'button';
  const page = make('div', { position: 'fixed', inset: '0', display: 'none', overflowY: 'auto', background: 'rgba(10,11,14,.74)', color: '#efe9df', cursor: 'auto' });
  page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'Откуда строка');
  host.append(place, page);
  const turn = (): HTMLButtonElement => { const b = make('button', PRESS), say = (): void => { b.textContent = wanted() ? 'Скрыть строки Толстого' : 'Показывать строки Толстого'; b.setAttribute('aria-pressed', String(wanted())); }; b.type = 'button'; say(); b.addEventListener('click', () => { want(!wanted()); say(); does.lines(wanted()); }); return b; };
  const close = (): void => { if (!shown) return; shown = false; page.style.display = 'none'; page.textContent = ''; does.hold(false); };
  const open = (): void => {
    if (!line || shown) return; shown = true; does.hold(true);
    const l = line, col = make('div', { maxWidth: '34em', margin: '0 auto', padding: 'max(9vh, 28px) 24px 48px', font: '500 17px/1.55 Manrope, system-ui, sans-serif' });
    const phrase = make('p', { margin: '0 0 1.1em', font: `italic 600 clamp(26px, 4.2vmin, 40px)/1.25 ${FACE}, Georgia, serif` }, l.text);
    const from = make('p', { margin: '0 0 .3em' }, `${BOOK.author}, ${BOOK.work}, ${BOOK.kind}`), where = make('p', { margin: '0', opacity: '.78' }, `${l.place[0]!.toUpperCase()}${l.place.slice(1)}. ${BOOK.edition}, с. ${l.page}`);
    const more = make('button', { ...PRESS, display: 'block', marginTop: '1.1em' }, 'Прочесть дальше'); more.type = 'button';
    const rest = make('div', { display: 'none' });
    rest.append(make('p', { margin: '1.4em 0', font: `600 clamp(20px, 2.9vmin, 27px)/1.42 ${FACE}, Georgia, serif` }, l.passage),
      make('p', { margin: '0 0 .7em', opacity: '.86' }, 'Князя Андрея придумал Толстой. На этой высоте в тот день был смертельно ранен настоящий офицер, граф Фердинанд Тизенгаузен, зять Кутузова. Очевидец Фёдор Глинка писал через три дня: «Когда пуля пробила ему грудь, он упал с лошади».'),
      make('p', { margin: '0 0 .7em', opacity: '.86' }, 'О знамени в его руках ранние свидетельства молчат. Впервые мы встретили его в книге А. И. Михайловского-Данилевского 1844 года.'));
    more.addEventListener('click', () => { rest.style.display = 'block'; more.remove(); back.focus({ preventScroll: true }); });
    const back = make('button', { ...PRESS, marginRight: '28px' }, 'Вернуться к небу'); back.type = 'button'; back.addEventListener('click', close);
    const foot = make('div', { marginTop: '1em' }); foot.append(back, turn()); col.append(phrase, from, where, more, rest, foot); page.append(col); page.style.display = 'block'; more.focus({ preventScroll: true });
  };
  place.addEventListener('click', open);
  page.addEventListener('click', (e) => { if (e.target === page) close(); });
  page.addEventListener('keydown', (e) => {
    e.stopPropagation(); if (e.code === 'Escape') { close(); return; } if (e.code !== 'Tab') return;
    const all = [...page.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement), to = i + (e.shiftKey ? -1 : 1); if (to < 0 || to >= all.length) { e.preventDefault(); all[(to + all.length) % all.length]?.focus(); }
  });
  page.addEventListener('keyup', (e) => e.stopPropagation());
  return {
    stand(l, at): void {
      if (l !== line) { line = l; if (l) place.setAttribute('aria-label', `${l.text} ${BOOK.author}, ${BOOK.work}. Открыть место в книге`); }
      if (!l || !at) { if (place.style.display !== 'none') place.style.display = 'none'; return; }
      /* the air round the letters belongs to the sky: there a press shuts the eyes */
      css(place, { display: 'block', left: `${(at.x - at.w * 0.41) * 100}%`, top: `${(at.y - at.h * 0.36) * 100}%`, width: `${at.w * 82}%`, height: `${at.h * 72}%` });
    },
    open: () => shown,
    choice(): HTMLElement { return turn(); },
  };
}
