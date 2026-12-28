import { drachms, grains, grams } from './chemistry';
import type { Entry } from './trial';

/* What is known and what is ours, one line at a time (key I). */
export const LINES = [
  'В отчёте за 1756 год Ломоносов пишет, что нагревал металлы в запаянных сосудах: прибавляется ли вес от одного жара.',
  'Лаборатория на Васильевском острове, осень 1756 года. Он руководил ею до 1757 года.',
  'Какой это был металл, в отчёте не сказано. Медь взяли мы. Ваши числа считает уравнение 2Cu + O₂ = 2CuO.',
  'В лабораторном журнале 1751 года он весит гранами и драхмами. Граммы здесь — перевод на сегодня: гран это 62,2 мг.',
  'У огня время идёт в девяносто раз быстрее. Насколько горячая чашка кажется легче, оценили мы.',
  'Зал, стол, вещи на нём, рубаха, жаровня и погода — реконструкция. Точные весы держали подальше от огня.',
  'М. В. Ломоносов. Полное собрание сочинений. Т. 10, с. 392. Т. 9, с. 34–43. Т. 2, с. 371–438. По электронному изданию ФЭБ.',
  'Ломоносов: краткий энциклопедический словарь, 1999, с. 215. Рубаха: музей Виктории и Альберта, O13939, 1740–1780.',
];

export function card(host: HTMLElement) {
  document.title = 'Лаборатория Ломоносова · 1756';
  const style = document.createElement('style');
  style.textContent = `
    .lm { position:absolute; inset:0; pointer-events:none; color:#f4ead6; font-family:'Cormorant Garamond',Georgia,serif; font-weight:600; text-shadow:0 1px 3px #0b0806,0 0 14px #0b0806cc; user-select:none; -webkit-user-select:none }
    .lm::before { content:''; position:absolute; inset:auto 0 0; height:15vh; background:linear-gradient(#0b080600,#0b0806a6) }
    .lm button { font:inherit; color:inherit; background:none; border:0; padding:.4em .6em; cursor:pointer; pointer-events:auto; text-shadow:inherit }
    .lm button:focus-visible { outline:1px solid #e8c98a; outline-offset:2px }
    .lm-line { position:absolute; left:50%; bottom:4.4vh; transform:translateX(-50%); width:max-content; max-width:min(92vw,46em); font-size:clamp(18px,1.55vw,38px); letter-spacing:.012em; line-height:1.25; text-align:center; transition:opacity .45s }
    .lm-keys { position:absolute; left:50%; bottom:1.1vh; transform:translateX(-50%); width:max-content; max-width:92vw; text-align:center; font-size:clamp(14px,1vw,24px); opacity:.86; transition:opacity 1.2s }
    .lm-i { position:absolute; right:1.2vw; top:1.6vh; font-size:clamp(17px,1.3vw,32px); min-width:44px; min-height:44px }
    .lm-tag,.lm-name { position:absolute; left:0; top:0; white-space:nowrap; text-align:center; font-size:clamp(17px,1.36vw,34px); font-variant-numeric:lining-nums tabular-nums; line-height:1.15; will-change:transform; transition:opacity .3s }
    .lm-tag small { display:block; font-size:.74em; opacity:.9; letter-spacing:.03em }
    .lm-tag::before,.lm-name::before { content:''; position:absolute; z-index:-1; inset:-.35em -1.1em; background:radial-gradient(closest-side,#0b0806c4,#0b080600) }
    .lm-name { font-size:clamp(16px,1.2vw,30px) } .lm-name b { font-weight:600; color:#f0cf93 }`;
  const box = document.createElement('div');
  box.className = 'lm';
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag); e.className = name; e.textContent = text; box.append(e); return e;
  };
  const left = add('div', 'lm-tag'), right = add('div', 'lm-tag'), pot = add('div', 'lm-tag'), name = add('div', 'lm-name');
  const line = add('div', 'lm-line'), keys = add('div', 'lm-keys'), about = add('button', 'lm-i', 'Что здесь известно');
  line.setAttribute('aria-live', 'polite');
  about.type = 'button';
  keys.textContent = matchMedia('(pointer: coarse)').matches ? 'Ведите пальцем, чтобы смотреть. Коснитесь вещи, чтобы взять. Коснитесь пола, чтобы подойти.'
    : 'Нажмите на вещь, чтобы взять. Тяните мышью, чтобы осмотреться. W A S D, чтобы ходить. Колесо, чтобы наклониться.';
  let story = '', fact = -1, timer = 0;
  const show = (s: string): void => {
    if (line.textContent === s) return;
    line.style.opacity = '0';
    clearTimeout(timer);
    timer = window.setTimeout(() => { line.textContent = s; line.style.opacity = '1'; }, line.textContent ? 380 : 0);
  };
  const next = (): void => { fact = fact + 1 < LINES.length ? fact + 1 : -1; show(fact < 0 ? story : LINES[fact]!); about.textContent = fact < 0 ? 'Что здесь известно' : 'Дальше'; };
  about.addEventListener('click', next);
  addEventListener('keydown', (e) => { if (e.code === 'KeyI' && !e.repeat) next(); });
  host.append(style, box);
  const set = (e: HTMLElement, at: [number, number] | null, html: string, dy = '.35em'): void => {
    e.style.opacity = at && html ? '1' : '0';
    if (!at || !html) return;
    if (e.dataset.t !== html) { e.dataset.t = html; e.innerHTML = html; }
    /* never down into the line at the foot, never off the side */
    const w = e.offsetWidth / 2 + 12, y = Math.min(at[1], innerHeight * .885 - e.offsetHeight * 1.4), x = Math.max(w, Math.min(innerWidth - w, at[0]));
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${dy})`;
  };
  return {
    /** the line that leads; facts called up by the viewer stand over it until they are turned through */
    say(s: string): void { if (s === story) return; story = s; if (fact < 0) show(s); },
    left: (at: [number, number] | null, small = '', big = '') => set(left, at, at ? `<small>${small}</small>${big}` : ''),
    right: (at: [number, number] | null, small = '', big = '') => set(right, at, at ? `<small>${small}</small>${big}` : ''),
    pot: (at: [number, number] | null, small = '', big = '') => set(pot, at, at ? `<small>${small}</small>${big}` : ''),
    name: (at: [number, number] | null, what = '', act = '') => set(name, at, at ? `${what}${act ? ` <b>${act}</b>` : ''}` : '', '-2.1em'),
    quiet(): void { keys.style.opacity = '0'; },
  };
}

/** the page of the journal where the viewer's own weighings are written: ink that comes letter by letter */
export function page() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1440;
  const g = c.getContext('2d')!, lines: string[] = [];
  let shown = 0, dirty = true;
  const total = (): number => lines.reduce((s, l) => s + l.length, 0);
  return {
    canvas: c,
    write(e: Entry, first: Entry | undefined): void {
      const what = e.burnt ? (e.hot ? 'из огня, горячая' : 'из огня') : 'медь';
      lines.push(`${what}:  ${drachms(e.grains)}`);
      if (first && e.burnt && !e.hot) lines.push(e.grains > first.grains ? `прибыло ${grains(e.grains - first.grains)}` : e.grains < first.grains ? `убыло ${grains(first.grains - e.grains)}` : 'сколько было, столько и есть');
      while (lines.length > 9) shown -= lines.shift()!.length;
    },
    /** true when the page has changed */
    step(dt: number): boolean {
      const all = total();
      if (shown < all) { shown = Math.min(all, shown + dt * 17); dirty = true; }
      if (!dirty) return false;
      dirty = false;
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = 'rgba(46,28,15,.93)';
      g.font = "italic 600 72px 'Cormorant Garamond', Georgia, serif";
      let left = shown;
      lines.forEach((l, i) => { const n = Math.max(0, Math.floor(left)); left -= l.length; g.save(); g.translate(92, 720 + i * 80); g.rotate(-.012 + .006 * Math.sin(i * 2.3)); g.fillText(l.slice(0, n), 0, 0); g.restore(); });
      return true;
    },
    get writing(): boolean { return shown < total(); },
  };
}
export const both = (g: number): string => `${grains(g)} · ${grams(g)}`;
